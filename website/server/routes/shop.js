// C2 Search, C3 Cart, C4 Checkout, C5 Orders.
import { Router } from 'express';
import { pool, query } from '../db.js';
import { HttpError, handle, requireCustomer, number, luhnValid, cardType } from '../util.js';
import { cardHolderError, expiryError, streetError, cityError, COUNTRY } from '../../shared/rules.js';
import { emailNewOrder } from '../mail.js';

const router = Router();

// Drink choices: the same lists as the CHECK constraints on the drink table.
export const SERVINGS = ['Hot', 'Iced', 'Bottled', 'Blended'];
export const MILKS = ['Whole milk', 'Oat milk', 'Almond milk', 'Coconut milk', 'No milk'];
export const SWEETNESS = ['Unsweetened', 'Light', 'Classic', 'Extra'];

/* ------------------------------------------------------------------ */
/* Catalogue                                                          */
/* ------------------------------------------------------------------ */
router.get('/catalog/meta', handle(async (req, res) => {
  const [categories, brands, [range], brandCats] = await Promise.all([
    query(`SELECT c.category_id, c.name, c.description, COUNT(p.product_id) AS products
             FROM category c LEFT JOIN product p ON p.category_id = c.category_id AND p.is_active
            GROUP BY c.category_id ORDER BY c.category_id`),
    query(`SELECT s.supplier_id, s.name, s.city, s.country, COUNT(p.product_id) AS products
             FROM supplier s JOIN product p ON p.supplier_id = s.supplier_id AND p.is_active
            GROUP BY s.supplier_id ORDER BY s.name`),
    query('SELECT MIN(price) AS min_price, MAX(price) AS max_price FROM product WHERE is_active'),
    query('SELECT supplier_id, category_id, COUNT(*) AS n FROM product WHERE is_active GROUP BY supplier_id, category_id'),
  ]);
  // How many live products each brand has in each category, so the shop
  // filter can hide brands that have nothing in the chosen categories.
  for (const br of brands) br.by_category = Object.fromEntries(brandCats.filter(r => r.supplier_id === br.supplier_id).map(r => [r.category_id, Number(r.n)]));
  res.json({ categories, brands, servings: SERVINGS, milks: MILKS, sweetness: SWEETNESS, ...range });
}));

// Columns every product card needs (product p, supplier sp, category c, drink d).
const CARD = `p.product_id, p.name, p.calories, p.description, p.image_file, p.accent_hex, p.price,
              p.stock_qty, p.reorder_level, p.is_active, p.category_id, c.name AS category,
              sp.supplier_id, sp.name AS brand,
              d.serving, d.size_ml, d.milk, d.sweetness, d.caffeine_mg`;
const FROM = `FROM product p
              JOIN supplier sp ON sp.supplier_id = p.supplier_id
              JOIN category c  ON c.category_id = p.category_id
              LEFT JOIN drink d ON d.product_id = p.product_id`;

const SORTS = {
  featured: 'sold_recent DESC, p.price DESC',
  price_asc: 'p.price ASC, p.name',
  price_desc: 'p.price DESC, p.name',
  newest: 'p.created_at DESC, p.name',
  light: 'p.calories ASC, p.name',
  name: 'p.name',
};

// Search and browse. Admins can also see retired products (?all=1).
router.get('/products', handle(async (req, res) => {
  const { q = '', category, brand, serving, milk, sweetness, decaf, available, min, max, sort = 'featured', all } = req.query;
  const isAdmin = req.session.user?.role === 'admin';
  const where = [];
  const params = [];
  const list = v => String(v).split(',').map(s => s.trim()).filter(Boolean);
  if (!(isAdmin && all === '1')) where.push('p.is_active');
  if (String(q).trim()) {
    for (const word of String(q).trim().split(/\s+/).slice(0, 6)) {
      const like = `%${word}%`;
      where.push(`(p.name LIKE ? OR sp.name LIKE ? OR c.name LIKE ? OR p.description LIKE ?
                   OR d.serving LIKE ? OR d.milk LIKE ?)`);
      params.push(like, like, like, like, like, like);
    }
  }
  if (category) { where.push('p.category_id IN (?)'); params.push(list(category).map(Number)); }
  if (brand) { where.push('p.supplier_id IN (?)'); params.push(list(brand).map(Number)); }
  if (serving) { where.push('d.serving IN (?)'); params.push(list(serving)); }
  if (milk) { where.push('d.milk IN (?)'); params.push(list(milk)); }
  if (sweetness) { where.push('d.sweetness IN (?)'); params.push(list(sweetness)); }
  if (decaf === '1') where.push('d.caffeine_mg = 0');
  if (min && Number.isFinite(+min)) { where.push('p.price >= ?'); params.push(+min); }
  if (max && Number.isFinite(+max)) { where.push('p.price <= ?'); params.push(+max); }
  if (available === '1') where.push('p.stock_qty > 0');
  const rows = await query(
    `SELECT ${CARD},
            (SELECT COALESCE(SUM(oi.quantity), 0) FROM order_item oi
               JOIN customer_order o ON o.order_id = oi.order_id
              WHERE oi.product_id = p.product_id AND o.placed_at >= NOW() - INTERVAL 90 DAY) AS sold_recent
       ${FROM}
      ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
      ORDER BY ${SORTS[sort] || SORTS.featured}`, params);
  res.json(rows);
}));

router.get('/products/:id', handle(async (req, res) => {
  const isAdmin = req.session.user?.role === 'admin';
  const [p] = await query(
    `SELECT ${CARD}, p.reorder_qty, sp.city AS brand_city, sp.country AS brand_country, c.description AS category_description
       ${FROM} WHERE p.product_id = ?`, [Number(req.params.id)]);
  if (!p || (!p.is_active && !isAdmin)) throw new HttpError(404, 'We could not find that product.');
  p.specs = await query('SELECT label, value FROM product_spec WHERE product_id = ? ORDER BY label', [p.product_id]);
  // Related: drinks served the same way or with the same milk first, then the rest of the category.
  p.related = await query(
    `SELECT ${CARD} ${FROM}
      WHERE p.is_active AND p.product_id <> ? AND p.category_id = ?
      ORDER BY (d.serving <=> ?) + (d.milk <=> ?) + (p.supplier_id = ?) DESC, ABS(p.price - ?) LIMIT 4`,
    [p.product_id, p.category_id, p.serving, p.milk, p.supplier_id, p.price]);
  res.json(p);
}));

/* ------------------------------------------------------------------ */
/* Offers: the promo codes anyone can use right now                   */
/* ------------------------------------------------------------------ */
router.get('/offers', handle(async (req, res) => {
  const offers = await query(
    `SELECT pc.promo_id, pc.code, pc.description, pc.discount_type, pc.discount_value, pc.min_order_total,
            pc.one_per_customer, pc.first_order_only, pc.ends_at
       FROM promo_code pc JOIN v_promo_usage u ON u.promo_id = pc.promo_id
      WHERE pc.is_active AND NOW() BETWEEN pc.starts_at AND pc.ends_at
        AND (pc.max_uses IS NULL OR u.times_used < pc.max_uses)
      ORDER BY pc.discount_value DESC`);
  const cats = offers.length ? await query(
    `SELECT pc.promo_id, c.category_id, c.name FROM promo_category pc JOIN category c ON c.category_id = pc.category_id
      WHERE pc.promo_id IN (?) ORDER BY c.category_id`, [offers.map(o => o.promo_id)]) : [];
  for (const o of offers) {
    const mine = cats.filter(c => c.promo_id === o.promo_id);
    o.category_ids = mine.map(c => c.category_id);
    o.categories = mine.map(c => c.name);
  }
  res.json(offers);
}));

/* ------------------------------------------------------------------ */
/* Cart                                                               */
/* ------------------------------------------------------------------ */
async function loadCart(customerId) {
  const items = await query(
    `SELECT ci.product_id, ci.quantity, p.name, p.price, p.stock_qty, p.is_active, p.image_file, p.accent_hex,
            p.category_id, c.name AS category, sp.name AS brand, ci.quantity * p.price AS line_total
       FROM cart_item ci
       JOIN product p   ON p.product_id = ci.product_id
       JOIN category c  ON c.category_id = p.category_id
       JOIN supplier sp ON sp.supplier_id = p.supplier_id
      WHERE ci.customer_id = ?
      ORDER BY ci.added_at, ci.product_id`, [customerId]);
  const subtotal = items.reduce((t, i) => t + Number(i.line_total), 0);
  return { items, subtotal: Math.round(subtotal * 100) / 100, count: items.reduce((t, i) => t + i.quantity, 0) };
}

router.get('/cart', requireCustomer, handle(async (req, res) => {
  res.json(await loadCart(req.session.user.id));
}));

// Add an item; adding it again raises the quantity (triggers T7/T8 check the stock).
router.post('/cart', requireCustomer, handle(async (req, res) => {
  const product = number(req.body, 'product_id', 'Product', { integer: true, min: 1 });
  const qty = number(req.body, 'quantity', 'Quantity', { integer: true, min: 1, max: 10 });
  const [exists] = await query('SELECT 1 AS ok FROM product WHERE product_id = ?', [product]);
  if (!exists) throw new HttpError(404, 'That product does not exist.');
  const [cur] = await query('SELECT quantity FROM cart_item WHERE customer_id = ? AND product_id = ?', [req.session.user.id, product]);
  if (cur && cur.quantity + qty > 10) throw new HttpError(400, `You can have at most 10 of one item in your cart (you already have ${cur.quantity}).`);
  await query(
    `INSERT INTO cart_item (customer_id, product_id, quantity) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`, [req.session.user.id, product, qty]);
  res.json(await loadCart(req.session.user.id));
}));

router.put('/cart/:product', requireCustomer, handle(async (req, res) => {
  const qty = number(req.body, 'quantity', 'Quantity', { integer: true, min: 1, max: 10 });
  const r = await query('UPDATE cart_item SET quantity = ? WHERE customer_id = ? AND product_id = ?',
    [qty, req.session.user.id, Number(req.params.product)]);
  if (!r.affectedRows) throw new HttpError(404, 'That item is not in your cart.');
  res.json(await loadCart(req.session.user.id));
}));

router.delete('/cart/:product', requireCustomer, handle(async (req, res) => {
  await query('DELETE FROM cart_item WHERE customer_id = ? AND product_id = ?', [req.session.user.id, Number(req.params.product)]);
  res.json(await loadCart(req.session.user.id));
}));

/* ------------------------------------------------------------------ */
/* Promo code preview (the real check happens in sp_checkout + T9)    */
/* ------------------------------------------------------------------ */
router.post('/promo/check', requireCustomer, handle(async (req, res) => {
  const code = String(req.body.code || '').trim().toUpperCase();
  if (!code) throw new HttpError(400, 'Enter a promo code.');
  const customerId = req.session.user.id;
  const [p] = await query(
    `SELECT pc.*, (SELECT COUNT(*) FROM customer_order o WHERE o.promo_id = pc.promo_id) AS used,
            (SELECT COUNT(*) FROM customer_order o WHERE o.promo_id = pc.promo_id AND o.customer_id = ?) AS used_by_me,
            (SELECT COUNT(*) FROM customer_order o WHERE o.customer_id = ?) AS my_orders,
            NOW() < pc.starts_at AS not_started, NOW() > pc.ends_at AS expired
       FROM promo_code pc WHERE pc.code = ?`, [customerId, customerId, code]);
  if (!p) throw new HttpError(404, 'That promo code does not exist.');
  if (!p.is_active) throw new HttpError(400, 'This promo code is switched off.');
  if (p.not_started) throw new HttpError(400, 'This promo code has not started yet.');
  if (p.expired) throw new HttpError(400, 'This promo code has expired.');
  if (p.max_uses !== null && p.used >= p.max_uses) throw new HttpError(400, 'This promo code has reached its usage limit.');
  if (p.one_per_customer && p.used_by_me > 0) throw new HttpError(400, 'You have already used this promo code.');
  if (p.first_order_only && p.my_orders > 0) throw new HttpError(400, 'This welcome code is only for your first order.');
  const cats = await query(
    `SELECT c.category_id, c.name FROM promo_category pc JOIN category c ON c.category_id = pc.category_id
      WHERE pc.promo_id = ? ORDER BY c.category_id`, [p.promo_id]);
  const { items, subtotal } = await loadCart(customerId);
  if (!items.length) throw new HttpError(400, 'Your cart is empty.');
  const ids = cats.map(c => c.category_id);
  const eligibleItems = items.filter(i => !ids.length || ids.includes(i.category_id));
  const eligible = Math.round(eligibleItems.reduce((t, i) => t + Number(i.line_total), 0) * 100) / 100;
  if (eligible === 0) throw new HttpError(400, `This promo code only applies to: ${cats.map(c => c.name).join(', ')}.`);
  if (eligible < p.min_order_total) throw new HttpError(400, `This promo code needs at least ${p.min_order_total.toFixed(2)} EGP of eligible items.`);
  const discount = p.discount_type === 'percent'
    ? Math.round(eligible * p.discount_value) / 100
    : Math.min(p.discount_value, eligible);
  res.json({
    code: p.code, description: p.description, discount_type: p.discount_type, discount_value: p.discount_value,
    categories: cats.map(c => c.name), eligible, eligible_ids: eligibleItems.map(i => i.product_id),
    discount, subtotal, total: Math.round((subtotal - discount) * 100) / 100,
  });
}));

/* ------------------------------------------------------------------ */
/* Loyalty card: 5 stamps (orders) = 1 free coffee (v_loyalty_card)   */
/* ------------------------------------------------------------------ */
export const STAMPS_PER_REWARD = 5;
router.get('/loyalty', requireCustomer, handle(async (req, res) => {
  const customerId = req.session.user.id;
  const [card] = await query('SELECT * FROM v_loyalty_card WHERE customer_id = ?', [customerId]);
  // the coffee that would be free in today's cart: the priciest coffee drink (same rule as sp_checkout)
  const [free] = await query(
    `SELECT p.product_id, p.name, p.price, p.image_file, p.accent_hex
       FROM cart_item c JOIN product p ON p.product_id = c.product_id
       JOIN category cat ON cat.category_id = p.category_id JOIN drink d ON d.product_id = p.product_id
      WHERE c.customer_id = ? AND cat.name = 'Coffee' ORDER BY p.price DESC, p.product_id LIMIT 1`, [customerId]);
  const history = await query(
    `SELECT r.order_id, o.placed_at, p.name, oi.unit_price AS value
       FROM loyalty_reward r JOIN customer_order o ON o.order_id = r.order_id
       JOIN order_item oi ON oi.order_id = r.order_id AND oi.product_id = r.product_id
       JOIN product p ON p.product_id = r.product_id
      WHERE o.customer_id = ? ORDER BY o.placed_at DESC`, [customerId]);
  const c = card || { orders: 0, stamps: 0, stamps_on_card: 0, rewards_earned: 0, rewards_used: 0, rewards_available: 0 };
  const num = k => Number(c[k]);
  res.json({
    per_reward: STAMPS_PER_REWARD, orders: num('orders'), stamps: num('stamps'), stamps_on_card: num('stamps_on_card'),
    rewards_earned: num('rewards_earned'), rewards_used: num('rewards_used'), rewards_available: num('rewards_available'),
    free_item: free || null, history,
  });
}));

/* ------------------------------------------------------------------ */
/* Checkout: one transaction inside the stored procedure sp_checkout  */
/* ------------------------------------------------------------------ */
router.post('/checkout', requireCustomer, handle(async (req, res) => {
  const b = req.body;
  const cardNumber = String(b.card_number || '').replace(/[\s-]/g, '');
  const type = cardType(cardNumber);
  if (!/^\d+$/.test(cardNumber)) throw new HttpError(400, 'That card number is not valid. Check the digits.');
  if (cardNumber.length !== type.len) throw new HttpError(400, `A ${type.name} number has ${type.len} digits.`);
  if (!luhnValid(cardNumber)) throw new HttpError(400, 'That card number is not valid. Check the digits.');
  const check = msg => { if (msg) throw new HttpError(400, msg); };
  check(expiryError(b.expiry));
  if (!new RegExp(`^\\d{${type.cvc}}$`).test(String(b.cvc || ''))) throw new HttpError(400, `The security code is ${type.cvc} digits.`);
  check(cardHolderError(b.card_holder));
  check(streetError(b.street));
  check(cityError(b.city));
  const squeeze = v => String(v).trim().replace(/\s+/g, ' ');
  const holder = squeeze(b.card_holder), street = squeeze(b.street), city = squeeze(b.city);
  const promo = String(b.promo_code || '').trim().toUpperCase() || null;
  const useReward = b.use_reward === true;
  if (useReward && promo) throw new HttpError(400, 'The free coffee cannot be combined with a promo code.');

  const conn = await pool.getConnection();
  try {
    await conn.query('CALL sp_checkout(?, ?, ?, ?, ?, ?, ?, ?, @order_id)',
      [req.session.user.id, promo, useReward, holder, cardNumber.slice(-4), street, city, COUNTRY]);
    const [[{ order_id }]] = await conn.query('SELECT @order_id AS order_id');
    const [[order]] = await conn.query('SELECT * FROM v_order_total WHERE order_id = ?', [order_id]);
    res.status(201).json(order);
    emailNewOrder(order_id); // tell the admins; runs after the reply, never fails the order
  } finally {
    conn.release();
  }
}));

/* ------------------------------------------------------------------ */
/* Past orders                                                        */
/* ------------------------------------------------------------------ */
router.get('/orders', requireCustomer, handle(async (req, res) => {
  const orders = await query(
    `SELECT t.order_id, t.placed_at, t.items, t.subtotal, t.promo_discount, t.reward_amount, t.discount_amount, t.total,
            pc.code AS promo_code, rp.name AS reward_name,
            o.ship_street, o.ship_city, o.ship_country, o.card_last4
       FROM v_order_total t
       JOIN customer_order o ON o.order_id = t.order_id
       LEFT JOIN promo_code pc ON pc.promo_id = t.promo_id
       LEFT JOIN loyalty_reward r ON r.order_id = t.order_id
       LEFT JOIN product rp ON rp.product_id = r.product_id
      WHERE t.customer_id = ?
      ORDER BY t.placed_at DESC`, [req.session.user.id]);
  if (orders.length) {
    const lines = await query(
      `SELECT oi.order_id, oi.product_id, oi.quantity, oi.unit_price, p.name, p.image_file, p.accent_hex, sp.name AS brand
         FROM order_item oi JOIN product p ON p.product_id = oi.product_id
         JOIN supplier sp ON sp.supplier_id = p.supplier_id
        WHERE oi.order_id IN (?) ORDER BY p.name`, [orders.map(o => o.order_id)]);
    for (const o of orders) o.lines = lines.filter(l => l.order_id === o.order_id);
  }
  res.json(orders);
}));

export default router;
