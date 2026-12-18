// Admin features: A1 Products, A2 Stock, A3 Supplier orders, A4 Promo codes, A5 Reports.
import { readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Router } from 'express';
import { query, transaction } from '../db.js';
import { HttpError, handle, requireAdmin, text, number } from '../util.js';
import { emailError, cleanEmail, nameError, cleanName } from '../../shared/rules.js';
import { SERVINGS, MILKS, SWEETNESS } from './shop.js';

const router = Router();
router.use('/admin', requireAdmin);

const fail = msg => { if (msg) throw new HttpError(400, msg); };
const PLACE_RE = /^[\p{L}\p{M}]+(?:[ '’.-]+[\p{L}\p{M}]+)*$/u;
const IMAGE_RE = /^[a-z0-9]+(-[a-z0-9]+)*[.](svg|webp|png|jpg)$/;
const BAKERY_CAT = 'Bakery & Chocolate Fudge';
const squeeze = v => String(v ?? '').trim().replace(/\s+/g, ' ');

// A real date and time, as the datetime-local field sends it: 2026-12-31T23:59 (seconds optional).
function readDateTime(b, key, label) {
  const v = text(b, key, label, { max: 25 });
  const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?/.exec(v);
  const d = m && new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0));
  if (!m || d.getFullYear() !== +m[1] || d.getMonth() !== m[2] - 1 || d.getDate() !== +m[3] || +m[4] > 23 || +m[5] > 59)
    throw new HttpError(400, `${label} is not a real date and time.`);
  if (+m[1] < 2020 || +m[1] > new Date().getFullYear() + 5) throw new HttpError(400, `${label} must be within the next five years.`);
  return { sql: `${m[1]}-${m[2]}-${m[3]} ${m[4]}:${m[5]}:${m[6] || '00'}`, date: d };
}

/* ------------------------------------------------------------------ */
/* Overview                                                           */
/* ------------------------------------------------------------------ */
router.get('/admin/overview', handle(async (req, res) => {
  const [k] = await query(
    `SELECT
       (SELECT COALESCE(SUM(total), 0) FROM v_order_total WHERE DATE(placed_at) = CURDATE()) AS sales_today,
       (SELECT COUNT(*) FROM customer_order WHERE DATE(placed_at) = CURDATE()) AS orders_today,
       (SELECT COALESCE(SUM(total), 0) FROM v_order_total
         WHERE placed_at >= DATE_FORMAT(CURDATE(), '%Y-%m-01')) AS sales_month,
       (SELECT COALESCE(SUM(total), 0) FROM v_order_total
         WHERE placed_at >= DATE_FORMAT(CURDATE() - INTERVAL 1 MONTH, '%Y-%m-01')
           AND placed_at <  DATE_FORMAT(CURDATE(), '%Y-%m-01')) AS sales_prev_month,
       (SELECT COUNT(*) FROM customer_order
         WHERE placed_at >= DATE_FORMAT(CURDATE(), '%Y-%m-01')) AS orders_month,
       (SELECT COUNT(*) FROM v_product_stock WHERE stock_status <> 'ok' AND is_active) AS low_stock,
       (SELECT COUNT(*) FROM supplier_order WHERE status = 'pending') AS pending_supplier_orders,
       (SELECT COUNT(*) FROM customer) AS customers`);
  const daily = await query(
    `SELECT DATE_FORMAT(d.day, '%Y-%m-%d') AS day, COALESCE(SUM(t.total), 0) AS total, COUNT(t.order_id) AS orders
       FROM (SELECT CURDATE() - INTERVAL n DAY AS day
               FROM (SELECT a.n + b.n * 10 AS n FROM
                      (SELECT 0 n UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) a,
                      (SELECT 0 n UNION SELECT 1 UNION SELECT 2) b) nums
              WHERE n < 30) d
       LEFT JOIN v_order_total t ON DATE(t.placed_at) = d.day
      GROUP BY d.day ORDER BY d.day`);
  const recent = await query(
    `SELECT t.order_id, t.placed_at, t.total, t.items, a.first_name, a.last_name, pc.code AS promo_code
       FROM v_order_total t JOIN account a ON a.account_id = t.customer_id
       LEFT JOIN promo_code pc ON pc.promo_id = t.promo_id
      ORDER BY t.placed_at DESC LIMIT 6`);
  const low = await query(
    `SELECT product_id, product_name, brand, category, image_file, accent_hex, stock_qty, reorder_level, stock_status, pending_order_id
       FROM v_product_stock WHERE stock_status <> 'ok' AND is_active ORDER BY stock_qty, product_name`);
  const byCategory = await query(
    `SELECT c.name AS label, COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS total
       FROM category c
       LEFT JOIN product p ON p.category_id = c.category_id
       LEFT JOIN (order_item oi JOIN customer_order o ON o.order_id = oi.order_id AND o.placed_at >= NOW() - INTERVAL 30 DAY)
              ON oi.product_id = p.product_id
      GROUP BY c.category_id ORDER BY total DESC`);
  res.json({ kpi: k, daily, recent, low, byCategory });
}));

/* ------------------------------------------------------------------ */
/* A1 Products                                                        */
/* ------------------------------------------------------------------ */
// The pictures the shop has, for the product form's picture picker.
function listImages() {
  const dirs = ['../../client/public/menu', '../../dist/menu'].map(d => fileURLToPath(new URL(d, import.meta.url)));
  const dir = dirs.find(existsSync);
  return dir ? readdirSync(dir).filter(f => IMAGE_RE.test(f)).sort() : [];
}
router.get('/admin/images', handle(async (req, res) => res.json(listImages())));

router.get('/admin/categories', handle(async (req, res) => {
  res.json(await query('SELECT category_id, name FROM category ORDER BY category_id'));
}));

router.get('/admin/products/:id', handle(async (req, res) => {
  const id = Number(req.params.id);
  const [p] = await query(
    `SELECT p.*, d.serving, d.size_ml, d.milk, d.sweetness, d.caffeine_mg,
            (SELECT COUNT(*) FROM order_item oi WHERE oi.product_id = p.product_id) AS times_sold
       FROM product p LEFT JOIN drink d ON d.product_id = p.product_id WHERE p.product_id = ?`, [id]);
  if (!p) throw new HttpError(404, 'Product not found.');
  p.specs = await query('SELECT label, value FROM product_spec WHERE product_id = ? ORDER BY label', [id]);
  res.json(p);
}));

function readProduct(b, isNew) {
  const p = {
    name: squeeze(text(b, 'name', 'Name', { max: 90 })),
    supplier_id: number(b, 'supplier_id', 'Supplier', { integer: true, min: 1 }),
    category_id: number(b, 'category_id', 'Category', { integer: true, min: 1 }),
    calories: number(b, 'calories', 'Calories', { integer: true, min: 0, max: 2000 }),
    description: squeeze(text(b, 'description', 'Description', { max: 700 })),
    image_file: text(b, 'image_file', 'Picture', { required: false, max: 80 }),
    accent_hex: (text(b, 'accent_hex', 'Colour', { required: false, max: 7 }) || '#8B5A2B').toUpperCase(),
    price: number(b, 'price', 'Price', { min: 0.01, max: 1e7 }),
    stock_qty: isNew ? number(b, 'stock_qty', 'Opening stock', { integer: true, min: 0, max: 100000 }) : null,
    reorder_level: number(b, 'reorder_level', 'Reorder level', { integer: true, min: 0, max: 100000 }),
    reorder_qty: number(b, 'reorder_qty', 'Reorder quantity', { integer: true, min: 1, max: 1000 }),
  };
  if (!/^\d+(\.\d{1,2})?$/.test(String(b.price).trim())) throw new HttpError(400, 'Price can have at most 2 decimals.');
  if (p.name.length < 2 || !/\p{L}/u.test(p.name)) throw new HttpError(400, 'The name needs at least 2 characters, with letters.');
  if (p.description.length < 20) throw new HttpError(400, 'The description needs at least 20 characters.');
  if (!/^#[0-9A-F]{6}$/.test(p.accent_hex)) throw new HttpError(400, 'Colour must look like #8B5A2B.');
  if (p.image_file && (!IMAGE_RE.test(p.image_file) || !listImages().includes(p.image_file))) throw new HttpError(400, 'Pick a picture from the list.');
  if (p.reorder_qty <= p.reorder_level) throw new HttpError(400, 'Reorder quantity must be larger than the reorder level.');

  // Drink details (optional; never on a bakery item, checked again by trigger T1c).
  const d = b.drink && typeof b.drink === 'object' ? b.drink : null;
  if (d) {
    const pick = (key, list, label) => { if (!list.includes(d[key])) throw new HttpError(400, `Choose a ${label} from the list.`); return d[key]; };
    p.drink = {
      serving: pick('serving', SERVINGS, 'serving style'),
      milk: pick('milk', MILKS, 'milk'),
      sweetness: pick('sweetness', SWEETNESS, 'sweetness'),
      size_ml: number(d, 'size_ml', 'Cup or bottle size', { integer: true, min: 100, max: 1000 }),
      caffeine_mg: number(d, 'caffeine_mg', 'Caffeine', { integer: true, min: 0, max: 400 }),
    };
  }

  // Free specs for other items: label + value pairs.
  const specs = Array.isArray(b.specs) ? b.specs : [];
  if (specs.length > 12) throw new HttpError(400, 'Keep it to 12 details or fewer.');
  p.specs = [];
  const seen = new Set();
  for (const s of specs) {
    const label = squeeze(s?.label), value = squeeze(s?.value);
    if (!label && !value) continue;
    if (label.length < 2) throw new HttpError(400, `Every detail needs a name (at least 2 characters).`);
    if (!value) throw new HttpError(400, `“${label}” needs a value.`);
    if (label.length > 30 || value.length > 80) throw new HttpError(400, `“${label}” is too long (name up to 30, value up to 80 characters).`);
    if (seen.has(label.toLowerCase())) throw new HttpError(400, `“${label}” is listed twice.`);
    seen.add(label.toLowerCase());
    p.specs.push({ label, value });
  }
  return p;
}

/** The supplier and category must exist, and a bakery item cannot carry drink details. */
async function checkRefs(conn, p) {
  const [[s]] = await conn.query('SELECT 1 AS ok FROM supplier WHERE supplier_id = ?', [p.supplier_id]);
  if (!s) throw new HttpError(400, 'Pick a supplier from the list.');
  if ((await isBakery(conn, p.category_id)) && p.drink) throw new HttpError(400, 'A bakery item cannot have drink details. Untick “This is a ready drink”.');
}

async function isBakery(conn, categoryId) {
  const [[c]] = await conn.query('SELECT name FROM category WHERE category_id = ?', [categoryId]);
  if (!c) throw new HttpError(400, 'Pick a category from the list.');
  return c.name === BAKERY_CAT;
}

async function saveDetails(conn, id, p) {
  await conn.query('DELETE FROM drink WHERE product_id = ?', [id]);
  if (p.drink) {
    const d = p.drink;
    await conn.query(
      `INSERT INTO drink (product_id, serving, size_ml, milk, sweetness, caffeine_mg) VALUES (?, ?, ?, ?, ?, ?)`,
      [id, d.serving, d.size_ml, d.milk, d.sweetness, d.caffeine_mg]);
  }
  await conn.query('DELETE FROM product_spec WHERE product_id = ?', [id]);
  for (const s of p.specs) await conn.query('INSERT INTO product_spec (product_id, label, value) VALUES (?, ?, ?)', [id, s.label, s.value]);
}

// Add a product with its drink details and specs: one transaction.
router.post('/admin/products', handle(async (req, res) => {
  const p = readProduct(req.body, true);
  const id = await transaction(async conn => {
    await checkRefs(conn, p);
    const [r] = await conn.query(
      `INSERT INTO product (name, supplier_id, category_id, calories, description, image_file, accent_hex,
                            price, stock_qty, reorder_level, reorder_qty)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [p.name, p.supplier_id, p.category_id, p.calories, p.description, p.image_file, p.accent_hex,
       p.price, p.stock_qty, p.reorder_level, p.reorder_qty]);
    await saveDetails(conn, r.insertId, p);
    return r.insertId;
  });
  res.status(201).json({ product_id: id });
}));

// Update a product. Stock is not edited here: it only changes through
// sales and confirmed supplier orders.
router.put('/admin/products/:id', handle(async (req, res) => {
  const id = Number(req.params.id);
  const p = readProduct(req.body, false);
  await transaction(async conn => {
    await checkRefs(conn, p);
    const [r] = await conn.query(
      `UPDATE product SET name = ?, supplier_id = ?, category_id = ?, calories = ?, description = ?, image_file = ?,
              accent_hex = ?, price = ?, reorder_level = ?, reorder_qty = ? WHERE product_id = ?`,
      [p.name, p.supplier_id, p.category_id, p.calories, p.description, p.image_file, p.accent_hex,
       p.price, p.reorder_level, p.reorder_qty, id]);
    if (!r.affectedRows) throw new HttpError(404, 'Product not found.');
    await saveDetails(conn, id, p);
  });
  res.json({ product_id: id });
}));

router.patch('/admin/products/:id/active', handle(async (req, res) => {
  if (typeof req.body.is_active !== 'boolean') throw new HttpError(400, 'is_active must be true or false.');
  const r = await query('UPDATE product SET is_active = ? WHERE product_id = ?', [req.body.is_active ? 1 : 0, Number(req.params.id)]);
  if (!r.affectedRows) throw new HttpError(404, 'Product not found.');
  res.json({ ok: true });
}));

/* Suppliers */
router.get('/admin/suppliers', handle(async (req, res) => {
  res.json(await query(
    `SELECT s.*, COUNT(p.product_id) AS products
       FROM supplier s LEFT JOIN product p ON p.supplier_id = s.supplier_id
      GROUP BY s.supplier_id ORDER BY s.name`));
}));

router.post('/admin/suppliers', handle(async (req, res) => {
  const b = req.body;
  // A supplier writes from its own company domain, so any well-formed address is fine here.
  fail(emailError(b.email, { customer: false }));
  fail(nameError(b.contact_name, 'Contact name'));
  const name = squeeze(text(b, 'name', 'Name', { max: 80 }));
  if (name.length < 2 || !/\p{L}/u.test(name)) throw new HttpError(400, 'The supplier name needs at least 2 characters, with letters.');
  const place = (key, label) => {
    const v = squeeze(text(b, key, label, { max: 60 }));
    if (!PLACE_RE.test(v) || v.length < 2) throw new HttpError(400, `${label} can only use letters, spaces, dots, hyphens and apostrophes.`);
    return v;
  };
  const city = place('city', 'City'), country = place('country', 'Country');
  const phone = squeeze(text(b, 'phone', 'Phone', { max: 20 }));
  if (!/^\+\d{1,3}(?: ?\d){6,14}$/.test(phone)) throw new HttpError(400, 'Enter the supplier phone in international form, e.g. +20 3 486 2190.');
  const r = await query(
    `INSERT INTO supplier (name, city, country, contact_name, email, phone, lead_days) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [name, city, country, cleanName(b.contact_name), cleanEmail(b.email), phone,
     number(b, 'lead_days', 'Lead time', { integer: true, min: 1, max: 90 })]);
  res.status(201).json({ supplier_id: r.insertId });
}));

/* ------------------------------------------------------------------ */
/* A2 Stock and A3 Supplier orders                                    */
/* ------------------------------------------------------------------ */
router.get('/admin/stock', handle(async (req, res) => {
  const { status, q = '', category } = req.query;
  const where = ['v.is_active'];
  const params = [];
  if (status === 'attention') where.push("v.stock_status <> 'ok'");
  else if (['out', 'low', 'ok'].includes(status)) { where.push('v.stock_status = ?'); params.push(status); }
  if (category) { where.push('v.category_id = ?'); params.push(Number(category)); }
  if (String(q).trim()) { where.push('(v.product_name LIKE ? OR v.brand LIKE ?)'); params.push(`%${String(q).trim()}%`, `%${String(q).trim()}%`); }
  res.json(await query(
    `SELECT v.*, so.quantity AS pending_qty, so.placed_at AS pending_since, so.placed_by AS pending_placed_by,
            (SELECT COALESCE(SUM(oi.quantity), 0) FROM order_item oi JOIN customer_order o ON o.order_id = oi.order_id
              WHERE oi.product_id = v.product_id AND o.placed_at >= NOW() - INTERVAL 30 DAY) AS sold_30d
       FROM v_product_stock v
       LEFT JOIN supplier_order so ON so.supplier_order_id = v.pending_order_id
      WHERE ${where.join(' AND ')}
      ORDER BY FIELD(v.stock_status, 'out', 'low', 'ok'), v.stock_qty / GREATEST(v.reorder_level, 1), v.product_name`, params));
}));

router.get('/admin/supplier-orders', handle(async (req, res) => {
  const { status = 'pending' } = req.query;
  const filter = ['pending', 'confirmed', 'cancelled'].includes(status) ? status : null;
  res.json(await query(
    `SELECT so.*, p.name AS product_name, p.image_file, p.accent_hex, sp.name AS supplier, sp.lead_days, sp.email AS supplier_email,
            p.stock_qty, p.reorder_level,
            CONCAT(pa.first_name, ' ', pa.last_name) AS placed_by_name,
            CONCAT(ra.first_name, ' ', ra.last_name) AS resolved_by_name,
            DATEDIFF(NOW(), so.placed_at) AS age_days
       FROM supplier_order so
       JOIN product p ON p.product_id = so.product_id
       JOIN supplier sp ON sp.supplier_id = p.supplier_id
       LEFT JOIN account pa ON pa.account_id = so.placed_by
       LEFT JOIN account ra ON ra.account_id = so.resolved_by
      ${filter ? 'WHERE so.status = ?' : ''}
      ORDER BY so.placed_at DESC`, filter ? [filter] : []));
}));

// Reorder by hand (T4 refuses if one is already pending for that product).
router.post('/admin/supplier-orders', handle(async (req, res) => {
  const product = number(req.body, 'product_id', 'Product', { integer: true, min: 1 });
  const qty = number(req.body, 'quantity', 'Quantity', { integer: true, min: 1, max: 1000 });
  const r = await query('INSERT INTO supplier_order (product_id, quantity, placed_by) VALUES (?, ?, ?)', [product, qty, req.session.user.id]);
  res.status(201).json({ supplier_order_id: r.insertId });
}));

// Delivery arrived: confirming adds the units to stock (trigger T6).
router.post('/admin/supplier-orders/:id/:action(confirm|cancel)', handle(async (req, res) => {
  const status = req.params.action === 'confirm' ? 'confirmed' : 'cancelled';
  const r = await query('UPDATE supplier_order SET status = ?, resolved_by = ? WHERE supplier_order_id = ?',
    [status, req.session.user.id, Number(req.params.id)]);
  if (!r.affectedRows) throw new HttpError(404, 'Supplier order not found.');
  const [so] = await query(
    `SELECT so.status, so.quantity, p.stock_qty, p.name FROM supplier_order so
       JOIN product p ON p.product_id = so.product_id WHERE so.supplier_order_id = ?`, [Number(req.params.id)]);
  res.json(so);
}));

/* ------------------------------------------------------------------ */
/* A4 Promo codes                                                     */
/* ------------------------------------------------------------------ */
router.get('/admin/promos', handle(async (req, res) => {
  const promos = await query(
    `SELECT pc.*, u.times_used, u.customers, u.discount_given, u.revenue,
            CASE WHEN NOT pc.is_active THEN 'paused'
                 WHEN NOW() < pc.starts_at THEN 'scheduled'
                 WHEN NOW() > pc.ends_at THEN 'expired'
                 WHEN pc.max_uses IS NOT NULL AND u.times_used >= pc.max_uses THEN 'used up'
                 ELSE 'live' END AS state
       FROM promo_code pc JOIN v_promo_usage u ON u.promo_id = pc.promo_id
      ORDER BY FIELD(state, 'live', 'scheduled', 'used up', 'paused', 'expired'), pc.ends_at DESC`);
  const cats = await query(
    `SELECT pc.promo_id, c.category_id, c.name FROM promo_category pc JOIN category c ON c.category_id = pc.category_id
      ORDER BY c.category_id`);
  for (const p of promos) {
    const mine = cats.filter(c => c.promo_id === p.promo_id);
    p.category_ids = mine.map(c => c.category_id);
    p.categories = mine.map(c => c.name);
  }
  res.json(promos);
}));

function readPromo(b) {
  const code = text(b, 'code', 'Code', { max: 20 }).toUpperCase();
  if (!/^[A-Z0-9]{3,20}$/.test(code)) throw new HttpError(400, 'Codes use 3–20 capital letters or digits, no spaces.');
  const type = b.discount_type;
  if (!['percent', 'fixed'].includes(type)) throw new HttpError(400, 'Discount type must be percent or fixed.');
  const value = number(b, 'discount_value', 'Discount', type === 'percent' ? { integer: true, min: 1, max: 90 } : { min: 1, max: 1e6 });
  const start = readDateTime(b, 'starts_at', 'Start date');
  const end = readDateTime(b, 'ends_at', 'End date');
  if (end.date <= start.date) throw new HttpError(400, 'The end date must be after the start date.');
  const description = squeeze(text(b, 'description', 'Description', { max: 160 }));
  if (description.length < 5) throw new HttpError(400, 'The description needs at least 5 characters.');
  const min = number(b, 'min_order_total', 'Minimum spend', { required: false, min: 0, max: 1e7 }) ?? 0;
  if (type === 'fixed' && min < value) throw new HttpError(400, 'A fixed discount needs a minimum spend at least as large as the discount.');
  const cats = Array.isArray(b.category_ids) ? [...new Set(b.category_ids.map(Number))] : [];
  if (cats.some(c => !Number.isInteger(c) || c < 1)) throw new HttpError(400, 'Pick categories from the list.');
  return {
    code, type, value, starts: start.sql, ends: end.sql, description, min, cats,
    max: number(b, 'max_uses', 'Usage limit', { required: false, integer: true, min: 1, max: 1e6 }),
    once: b.one_per_customer ? 1 : 0,
    first: b.first_order_only ? 1 : 0,
  };
}

async function savePromoCats(conn, id, cats) {
  await conn.query('DELETE FROM promo_category WHERE promo_id = ?', [id]);
  for (const c of cats) await conn.query('INSERT INTO promo_category (promo_id, category_id) VALUES (?, ?)', [id, c]);
}

router.post('/admin/promos', handle(async (req, res) => {
  const p = readPromo(req.body);
  const id = await transaction(async conn => {
    const [r] = await conn.query(
      `INSERT INTO promo_code (code, description, discount_type, discount_value, min_order_total, max_uses,
                               one_per_customer, first_order_only, starts_at, ends_at, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [p.code, p.description, p.type, p.value, p.min, p.max, p.once, p.first, p.starts, p.ends, req.session.user.id]);
    await savePromoCats(conn, r.insertId, p.cats);
    return r.insertId;
  });
  res.status(201).json({ promo_id: id });
}));

router.put('/admin/promos/:id', handle(async (req, res) => {
  const p = readPromo(req.body);
  const id = Number(req.params.id);
  await transaction(async conn => {
    const [r] = await conn.query(
      `UPDATE promo_code SET code = ?, description = ?, discount_type = ?, discount_value = ?, min_order_total = ?,
              max_uses = ?, one_per_customer = ?, first_order_only = ?, starts_at = ?, ends_at = ? WHERE promo_id = ?`,
      [p.code, p.description, p.type, p.value, p.min, p.max, p.once, p.first, p.starts, p.ends, id]);
    if (!r.affectedRows) throw new HttpError(404, 'Promo code not found.');
    await savePromoCats(conn, id, p.cats);
  });
  res.json({ ok: true });
}));

router.patch('/admin/promos/:id/active', handle(async (req, res) => {
  if (typeof req.body.is_active !== 'boolean') throw new HttpError(400, 'is_active must be true or false.');
  const r = await query('UPDATE promo_code SET is_active = ? WHERE promo_id = ?', [req.body.is_active ? 1 : 0, Number(req.params.id)]);
  if (!r.affectedRows) throw new HttpError(404, 'Promo code not found.');
  res.json({ ok: true });
}));

/* ------------------------------------------------------------------ */
/* A5 Reports                                                         */
/* ------------------------------------------------------------------ */
const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '');

router.get('/admin/reports', handle(async (req, res) => {
  const day = isDate(req.query.day) ? req.query.day : null;
  const months = Math.min(Math.max(Number(req.query.months) || 3, 1), 12);

  const [prevMonth] = await query(
    `SELECT DATE_FORMAT(CURDATE() - INTERVAL 1 MONTH, '%M %Y') AS label,
            COUNT(*) AS orders, COALESCE(SUM(items), 0) AS units,
            COALESCE(SUM(subtotal), 0) AS gross, COALESCE(SUM(discount_amount), 0) AS discounts, COALESCE(SUM(total), 0) AS total
       FROM v_order_total
      WHERE placed_at >= DATE_FORMAT(CURDATE() - INTERVAL 1 MONTH, '%Y-%m-01')
        AND placed_at <  DATE_FORMAT(CURDATE(), '%Y-%m-01')`);
  const [dayRow] = await query(
    `SELECT DATE_FORMAT(COALESCE(?, CURDATE()), '%W %e %M %Y') AS label,
            COUNT(*) AS orders, COALESCE(SUM(items), 0) AS units,
            COALESCE(SUM(subtotal), 0) AS gross, COALESCE(SUM(discount_amount), 0) AS discounts, COALESCE(SUM(total), 0) AS total
       FROM v_order_total WHERE DATE(placed_at) = COALESCE(?, CURDATE())`, [day, day]);
  const byMonth = await query(
    `SELECT DATE_FORMAT(placed_at, '%Y-%m') AS month, DATE_FORMAT(MIN(placed_at), '%b') AS label,
            COUNT(*) AS orders, SUM(total) AS total, SUM(discount_amount) AS discounts
       FROM v_order_total
      WHERE placed_at >= DATE_FORMAT(CURDATE() - INTERVAL 6 MONTH, '%Y-%m-01')
      GROUP BY month ORDER BY month`);
  const topCustomers = await query(
    `SELECT a.account_id, a.first_name, a.last_name, a.email, c.city,
            COUNT(*) AS orders, SUM(t.total) AS spent, MAX(t.placed_at) AS last_order
       FROM v_order_total t
       JOIN account a  ON a.account_id = t.customer_id
       JOIN customer c ON c.customer_id = t.customer_id
      WHERE t.placed_at >= NOW() - INTERVAL ? MONTH
      GROUP BY a.account_id
      ORDER BY spent DESC LIMIT 5`, [months]);
  const bestSellers = await query(
    `SELECT p.product_id, p.name, p.image_file, p.accent_hex, sp.name AS brand, c.name AS category,
            SUM(oi.quantity) AS units, SUM(oi.quantity * oi.unit_price) AS revenue,
            COUNT(DISTINCT o.customer_id) AS buyers
       FROM order_item oi
       JOIN customer_order o ON o.order_id = oi.order_id
       JOIN product p ON p.product_id = oi.product_id
       JOIN supplier sp ON sp.supplier_id = p.supplier_id
       JOIN category c ON c.category_id = p.category_id
      WHERE o.placed_at >= NOW() - INTERVAL ? MONTH
      GROUP BY p.product_id
      ORDER BY units DESC, revenue DESC LIMIT 10`, [months]);
  const pending = await query(
    `SELECT so.supplier_order_id, so.quantity, so.placed_at, DATEDIFF(NOW(), so.placed_at) AS age_days,
            p.name AS product_name, p.stock_qty, sp.name AS supplier, sp.lead_days,
            IF(so.placed_by IS NULL, 'Automatic', CONCAT(a.first_name, ' ', a.last_name)) AS placed_by_name
       FROM supplier_order so
       JOIN product p ON p.product_id = so.product_id
       JOIN supplier sp ON sp.supplier_id = p.supplier_id
       LEFT JOIN account a ON a.account_id = so.placed_by
      WHERE so.status = 'pending'
      ORDER BY so.placed_at`);
  const promoUsage = await query(
    `SELECT u.*, pc.description, pc.first_order_only,
            (SELECT GROUP_CONCAT(c.name ORDER BY c.category_id SEPARATOR ', ')
               FROM promo_category x JOIN category c ON c.category_id = x.category_id WHERE x.promo_id = u.promo_id) AS categories
       FROM v_promo_usage u JOIN promo_code pc ON pc.promo_id = u.promo_id
      ORDER BY u.times_used DESC, u.code`);
  const reorders = await query(
    `SELECT p.name AS product_name, COUNT(*) AS times_reordered, SUM(so.quantity) AS units
       FROM supplier_order so JOIN product p ON p.product_id = so.product_id
      WHERE so.status = 'confirmed'
      GROUP BY so.product_id ORDER BY times_reordered DESC, p.name LIMIT 10`);
  const byCategory = await query(
    `SELECT c.name AS label, COALESCE(SUM(oi.quantity), 0) AS units, COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS revenue
       FROM category c
       LEFT JOIN product p ON p.category_id = c.category_id
       LEFT JOIN (order_item oi JOIN customer_order o ON o.order_id = oi.order_id AND o.placed_at >= NOW() - INTERVAL ? MONTH)
              ON oi.product_id = p.product_id
      GROUP BY c.category_id ORDER BY revenue DESC`, [months]);
  res.json({ months, day: day || null, prevMonth, dayRow, byMonth, topCustomers, bestSellers, pending, promoUsage, reorders, byCategory });
}));

export default router;
