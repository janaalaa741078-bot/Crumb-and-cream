-- =====================================================================
--  Crumb & Cream — Matcha, Coffee, Smoothies & Bakery · database_DML.sql
--  Sample data to demo every feature. Run AFTER database_DDL.sql:
--      mysql -u root -p cafe_store < database_DML.sql
--  All dates are relative to NOW(), so the reports always have recent data.
--  Suppliers, people and addresses are made up for the demo.
--
--  Logins (test accounts):
--    Admin     admin@crumbandcream.test       / Cream#Admin26
--    Admin     omar.admin@crumbandcream.test  / Cream#Admin26
--    Customer  salma.nabil@gmail.com          / Cream#2026   (every sample customer uses this password)
--
--  The inserts go through the same triggers as the website: every order
--  line takes stock (T10), stock falling under its reorder level places a
--  supplier order automatically (T3), promo rules are checked (T9) and
--  every free coffee from the loyalty card is checked (T12).
-- =====================================================================
USE cafe_store;
SET NAMES utf8mb4 COLLATE utf8mb4_0900_ai_ci;

-- Accounts ------------------------------------------------------------
INSERT INTO account (account_id, email, password_hash, role, first_name, last_name, created_at) VALUES
(1, 'admin@crumbandcream.test', '$2a$10$ZElFu0M98ggewiKIjm14PuGK8JnjuquVOPFozwe9FEO7qXRnr/jDu', 'admin', 'Nadine', 'Fouad', NOW() - INTERVAL 576000 MINUTE),
(2, 'omar.admin@crumbandcream.test', '$2a$10$ZElFu0M98ggewiKIjm14PuGK8JnjuquVOPFozwe9FEO7qXRnr/jDu', 'admin', 'Omar', 'Fathy', NOW() - INTERVAL 576000 MINUTE),
(3, 'salma.nabil@gmail.com', '$2a$10$XW5KP.uP.fsG2/ymx0FE8.xhcBFa0dNSpLbKqA0SLtnybuYTt5VN6', 'customer', 'Salma', 'Nabil', NOW() - INTERVAL 309600 MINUTE),
(4, 'youssefkamal95@yahoo.com', '$2a$10$XW5KP.uP.fsG2/ymx0FE8.xhcBFa0dNSpLbKqA0SLtnybuYTt5VN6', 'customer', 'Youssef', 'Kamal', NOW() - INTERVAL 305280 MINUTE),
(5, 'nour_elsayed@gmail.com', '$2a$10$XW5KP.uP.fsG2/ymx0FE8.xhcBFa0dNSpLbKqA0SLtnybuYTt5VN6', 'customer', 'Nour', 'El-Sayed', NOW() - INTERVAL 300960 MINUTE),
(6, 'karim.mostafa@outlook.com', '$2a$10$XW5KP.uP.fsG2/ymx0FE8.xhcBFa0dNSpLbKqA0SLtnybuYTt5VN6', 'customer', 'Karim', 'Mostafa', NOW() - INTERVAL 296640 MINUTE),
(7, 'hanafawzy92@gmail.com', '$2a$10$XW5KP.uP.fsG2/ymx0FE8.xhcBFa0dNSpLbKqA0SLtnybuYTt5VN6', 'customer', 'Hana', 'Fawzy', NOW() - INTERVAL 292320 MINUTE),
(8, 'mariam_adel@hotmail.com', '$2a$10$XW5KP.uP.fsG2/ymx0FE8.xhcBFa0dNSpLbKqA0SLtnybuYTt5VN6', 'customer', 'Mariam', 'Adel', NOW() - INTERVAL 288000 MINUTE),
(9, 'omar.shawky@icloud.com', '$2a$10$XW5KP.uP.fsG2/ymx0FE8.xhcBFa0dNSpLbKqA0SLtnybuYTt5VN6', 'customer', 'Omar', 'Shawky', NOW() - INTERVAL 283680 MINUTE),
(10, 'lailaibrahim89@gmail.com', '$2a$10$XW5KP.uP.fsG2/ymx0FE8.xhcBFa0dNSpLbKqA0SLtnybuYTt5VN6', 'customer', 'Laila', 'Ibrahim', NOW() - INTERVAL 279360 MINUTE),
(11, 'ahmed_tarek@yahoo.com', '$2a$10$XW5KP.uP.fsG2/ymx0FE8.xhcBFa0dNSpLbKqA0SLtnybuYTt5VN6', 'customer', 'Ahmed', 'Tarek', NOW() - INTERVAL 275040 MINUTE),
(12, 'farida.hassan@gmail.com', '$2a$10$XW5KP.uP.fsG2/ymx0FE8.xhcBFa0dNSpLbKqA0SLtnybuYTt5VN6', 'customer', 'Farida', 'Hassan', NOW() - INTERVAL 270720 MINUTE),
(13, 'mostafaragab98@outlook.com', '$2a$10$XW5KP.uP.fsG2/ymx0FE8.xhcBFa0dNSpLbKqA0SLtnybuYTt5VN6', 'customer', 'Mostafa', 'Ragab', NOW() - INTERVAL 266400 MINUTE),
(14, 'yasmin_galal@gmail.com', '$2a$10$XW5KP.uP.fsG2/ymx0FE8.xhcBFa0dNSpLbKqA0SLtnybuYTt5VN6', 'customer', 'Yasmin', 'Galal', NOW() - INTERVAL 262080 MINUTE),
(15, 'ali.samir@hotmail.com', '$2a$10$XW5KP.uP.fsG2/ymx0FE8.xhcBFa0dNSpLbKqA0SLtnybuYTt5VN6', 'customer', 'Ali', 'Samir', NOW() - INTERVAL 257760 MINUTE),
(16, 'ranakhaled95@icloud.com', '$2a$10$XW5KP.uP.fsG2/ymx0FE8.xhcBFa0dNSpLbKqA0SLtnybuYTt5VN6', 'customer', 'Rana', 'Khaled', NOW() - INTERVAL 253440 MINUTE),
(17, 'tamer_lotfy@gmail.com', '$2a$10$XW5KP.uP.fsG2/ymx0FE8.xhcBFa0dNSpLbKqA0SLtnybuYTt5VN6', 'customer', 'Tamer', 'Lotfy', NOW() - INTERVAL 249120 MINUTE),
(18, 'dina.wahba@yahoo.com', '$2a$10$XW5KP.uP.fsG2/ymx0FE8.xhcBFa0dNSpLbKqA0SLtnybuYTt5VN6', 'customer', 'Dina', 'Wahba', NOW() - INTERVAL 244800 MINUTE);

INSERT INTO customer (customer_id, phone, street, city, country) VALUES
(3, '+20 102 123 4567', 'Smouha, 14 Victor Emmanuel St', 'Alexandria', 'Egypt'),
(4, '+20 112 124 2486', '22 Fouad St, Raml Station', 'Alexandria', 'Egypt'),
(5, '+20 122 125 0405', '9 Road 233, Degla', 'Cairo', 'Egypt'),
(6, '+20 152 125 8324', '41 Abbas El Akkad St, Nasr City', 'Cairo', 'Egypt'),
(7, '+20 102 126 6243', '7 Gamal Abdel Nasser Rd, Miami', 'Alexandria', 'Egypt'),
(8, '+20 112 127 4162', '18 El Thawra St, Heliopolis', 'Cairo', 'Egypt'),
(9, '+20 122 128 2081', 'Villa 12, Marina 5', 'El Alamein', 'Egypt'),
(10, '+20 152 129 0000', '3 Saad Zaghloul Sq', 'Alexandria', 'Egypt'),
(11, '+20 102 129 7919', '56 Corniche El Nil, Maadi', 'Cairo', 'Egypt'),
(12, '+20 112 130 5838', '10 El Gaish Rd, Sidi Bishr', 'Alexandria', 'Egypt'),
(13, '+20 122 131 3757', '27 El Horreya Rd', 'Tanta', 'Egypt'),
(14, '+20 152 132 1676', 'Building 4, Hay El Ashgar, October', '6th of October', 'Egypt'),
(15, '+20 102 132 9595', '15 Port Said St', 'Port Said', 'Egypt'),
(16, '+20 112 133 7514', '8 El Nasr St, Sheraton', 'Hurghada', 'Egypt'),
(17, '+20 122 134 5433', '30 Abu Qir St, Cleopatra', 'Alexandria', 'Egypt'),
(18, '+20 152 135 3352', '5 El Bahr St', 'Mansoura', 'Egypt');

-- Suppliers and categories -------------------------------------------
INSERT INTO supplier (supplier_id, name, city, country, contact_name, email, phone, lead_days) VALUES
(1, 'Uji Hikari Tea Garden', 'Uji', 'Japan', 'Haruto Sato', 'export@ujihikari.jp', '+81 774 21 3350', 21),
(2, 'Nile Valley Roasters', 'Cairo', 'Egypt', 'Sherif Mansour', 'orders@nilevalleyroasters.com.eg', '+20 2 2735 4410', 3),
(3, 'Smouha Drinks Lab', 'Alexandria', 'Egypt', 'Karim Hegazy', 'lab@smouhadrinks.com.eg', '+20 3 425 7781', 1),
(4, 'Delta Fresh Press', 'Damanhur', 'Egypt', 'Mona Abdelaziz', 'orders@deltafreshpress.com.eg', '+20 45 331 2870', 2),
(5, 'Maison Levain Bakehouse', 'Alexandria', 'Egypt', 'Rami Gaber', 'kitchen@maisonlevain.com.eg', '+20 3 486 2190', 1),
(6, 'Cocoa Atelier Patisserie', 'Cairo', 'Egypt', 'Yara Selim', 'orders@cocoaatelier.com.eg', '+20 2 2418 6630', 2);

INSERT INTO category (category_id, name, description) VALUES
(1, 'Matcha', 'Stone-ground Japanese matcha: iced and hot lattes poured to order, plus tins and pouches to whisk at home.'),
(2, 'Coffee', 'Espresso drinks, ready-to-pour bottles and freshly roasted single-origin beans.'),
(3, 'Smoothies', 'Whole fruit blended the same morning, with no added sugar unless you ask for it.'),
(4, 'Bakery & Chocolate Fudge', 'Butter croissants, cookies and rolls baked at dawn, and dark chocolate fudge, brownies and cake.');

-- Products (opening stock: the history below brings it to today's level)
INSERT INTO product (product_id, name, supplier_id, category_id, calories, description, image_file, accent_hex, price, stock_qty, reorder_level, reorder_qty, is_active, created_at) VALUES
(1, 'Ceremonial Uji Matcha Tin (30g)', 1, 1, 6, 'First-harvest tencha from Uji, shade-grown for three weeks and stone-milled into a bright, sweet powder. Whisk 2 g with 70 ml of water at 80 °C for a smooth bowl with no bitterness.', 'uji-matcha-tin.jpg', '#6E8B3D', 1150.00, 1, 10, 24, TRUE, NOW() - INTERVAL 375840 MINUTE),
(2, 'Iced Vanilla Matcha Latte', 3, 1, 190, 'Ceremonial matcha whisked by hand and poured over cold milk and Madagascar vanilla syrup, so the green floats on top in a slow, layered pour.', 'iced-vanilla-matcha-latte.jpg', '#8DB255', 145.00, 19, 6, 20, TRUE, NOW() - INTERVAL 374400 MINUTE),
(3, 'Strawberry Matcha Cloud', 3, 1, 240, 'Crushed fresh strawberries at the bottom, oat milk in the middle and a cloud of whipped matcha cream on top. Stir it once and it turns soft pink-green.', 'strawberry-matcha-cloud.jpg', '#E7849A', 165.00, 40, 6, 20, TRUE, NOW() - INTERVAL 372960 MINUTE),
(4, 'Hot Ceremonial Matcha Latte', 3, 1, 150, 'A warm, velvety latte of ceremonial matcha and steamed oat milk, lightly sweetened with honey. Calm caffeine for a slow morning.', 'hot-matcha-latte.jpg', '#7FA34A', 130.00, 41, 5, 18, TRUE, NOW() - INTERVAL 371520 MINUTE),
(5, 'Coconut Matcha Cooler', 3, 1, 130, 'Matcha shaken with coconut milk, coconut water and a squeeze of lime over plenty of ice. Light, nutty and made for a hot Alexandria afternoon.', 'coconut-matcha-cooler.jpg', '#A7C77A', 150.00, 28, 5, 16, TRUE, NOW() - INTERVAL 370080 MINUTE),
(6, 'Culinary Matcha Powder Pouch (100g)', 1, 1, 6, 'A second-harvest matcha with a bolder, grassier taste that stands up to milk, flour and fruit. The one we use in our lattes, cookies and smoothies.', 'culinary-matcha-pouch.jpg', '#5E7F34', 780.00, 14, 4, 12, TRUE, NOW() - INTERVAL 368640 MINUTE),
(7, 'Spanish Latte Bottle', 2, 2, 220, 'Double espresso, cold whole milk and sweetened condensed milk, bottled the same morning. Shake it, pour it over ice, done.', 'spanish-latte-bottle.jpg', '#C79A6B', 120.00, 44, 8, 24, TRUE, NOW() - INTERVAL 367200 MINUTE),
(8, 'Iced Caramel Macchiato', 3, 2, 250, 'Vanilla milk over ice, marked with a shot of espresso and finished with a crosshatch of house-made salted caramel.', 'iced-caramel-macchiato.jpg', '#B9773D', 135.00, 42, 6, 20, TRUE, NOW() - INTERVAL 365760 MINUTE),
(9, 'Cold Brew Espresso Bottle', 2, 2, 10, 'Ethiopian and Brazilian beans steeped in cold water for 18 hours, for a smooth, chocolatey coffee with low acidity. Strong: drink it black or add your own milk.', 'cold-brew-espresso-bottle.jpg', '#3B2416', 110.00, 24, 6, 24, TRUE, NOW() - INTERVAL 364320 MINUTE),
(10, 'Hot Flat White', 3, 2, 120, 'A double ristretto under a thin layer of silky microfoam. Smaller and stronger than a latte, the way the baristas drink it.', 'hot-flat-white.jpg', '#A8744A', 95.00, 52, 6, 20, TRUE, NOW() - INTERVAL 362880 MINUTE),
(11, 'Iced Pistachio Latte', 3, 2, 260, 'Espresso over oat milk and a pistachio cream we grind from roasted Sicilian-style pistachios, with crushed nuts on top.', 'iced-pistachio-latte.jpg', '#9DB46A', 155.00, 28, 5, 16, TRUE, NOW() - INTERVAL 361440 MINUTE),
(12, 'Hot Hazelnut Mocha', 3, 2, 290, 'Espresso, dark chocolate and toasted hazelnut, steamed with almond milk. Like a warm chocolate spread in a cup.', 'hazelnut-mocha.jpg', '#7A4A2B', 125.00, 57, 5, 16, TRUE, NOW() - INTERVAL 360000 MINUTE),
(13, 'Ethiopia Yirgacheffe Coffee Beans (250g)', 2, 2, 0, 'A washed Yirgacheffe roasted light-medium in small batches in Cairo. Floral and tea-like, lovely as a pour-over or a light espresso.', 'ethiopian-beans-bag.jpg', '#5C3A21', 520.00, 13, 4, 12, TRUE, NOW() - INTERVAL 358560 MINUTE),
(14, 'Pure Pineapple & Mango Smoothie', 4, 3, 210, 'Ripe Ismailia mangoes and fresh pineapple blended with a little lime. Nothing else: no sugar, no syrup, no water.', 'pineapple-mango-smoothie.jpg', '#F2B23A', 110.00, 25, 5, 16, TRUE, NOW() - INTERVAL 357120 MINUTE),
(15, 'Mixed Berry & Banana Smoothie', 4, 3, 230, 'Strawberries, blueberries and raspberries with banana and almond milk, thick enough to need the wide straw.', 'berry-banana-smoothie.jpg', '#A23B6B', 115.00, 27, 5, 16, TRUE, NOW() - INTERVAL 355680 MINUTE),
(16, 'Green Glow Smoothie (Spinach, Apple & Ginger)', 4, 3, 160, 'Baby spinach, green apple, cucumber, ginger and mint. Fresh and sharp, with the sweetness coming only from the apple.', 'green-detox-smoothie.jpg', '#6FA84A', 115.00, 20, 4, 12, TRUE, NOW() - INTERVAL 354240 MINUTE),
(17, 'Peanut Butter & Date Smoothie', 4, 3, 380, 'Siwa dates, natural peanut butter, banana and oat milk, with a pinch of cinnamon. A breakfast in a cup after the gym.', 'peanut-date-smoothie.jpg', '#B98A55', 125.00, 21, 4, 12, TRUE, NOW() - INTERVAL 352800 MINUTE),
(18, 'Passion Fruit & Orange Smoothie', 4, 3, 180, 'Fresh-squeezed orange and passion fruit pulp blended with frozen mango for body. Tangy, bright and full of seeds.', 'passion-orange-smoothie.jpg', '#F08A24', 110.00, 26, 4, 12, TRUE, NOW() - INTERVAL 351360 MINUTE),
(19, 'Classic Butter Croissant', 5, 4, 280, 'Laminated over three days with French butter for 27 layers that shatter when you bite. Baked every morning before we open.', 'butter-croissant.jpg', '#D9A55B', 65.00, 33, 8, 30, TRUE, NOW() - INTERVAL 349920 MINUTE),
(20, 'Chocolate Fudge Cake Slice', 6, 4, 480, 'Three layers of moist cocoa sponge filled and covered with a thick dark chocolate fudge frosting. The slice everyone asks to be saved for them.', 'fudge-cake-slice.jpg', '#4A2A1A', 120.00, 58, 10, 24, TRUE, NOW() - INTERVAL 348480 MINUTE),
(21, 'Dark Chocolate Fudge Brownie', 6, 4, 390, 'Dense, fudgy and barely set in the middle, with a crackly top and chunks of 70% chocolate that melt when you warm it.', 'fudge-brownie.jpg', '#3A2014', 75.00, 48, 6, 24, TRUE, NOW() - INTERVAL 347040 MINUTE),
(22, 'Pistachio Cream Croissant', 5, 4, 410, 'Our butter croissant filled with pistachio pastry cream and topped with chopped pistachios and a little white chocolate.', 'pistachio-croissant.jpg', '#9CB45E', 95.00, 51, 5, 20, TRUE, NOW() - INTERVAL 345600 MINUTE),
(23, 'Salted Caramel Fudge Cookie', 6, 4, 320, 'A thick, chewy brown-butter cookie with pockets of soft caramel fudge and flakes of sea salt on top.', 'salted-caramel-cookie.jpg', '#C0813F', 60.00, 61, 6, 24, TRUE, NOW() - INTERVAL 344160 MINUTE),
(24, 'Cinnamon Roll with Cream Cheese Glaze', 5, 4, 420, 'Soft brioche dough rolled with brown sugar and Ceylon cinnamon, baked tight in the pan and glazed while warm.', 'cinnamon-roll.jpg', '#C99257', 70.00, 55, 5, 20, TRUE, NOW() - INTERVAL 342720 MINUTE),
(25, 'Matcha White Chocolate Cookie', 6, 4, 300, 'Made with our culinary Uji matcha and studded with white chocolate, so it is earthy and sweet at the same time.', 'matcha-white-choc-cookie.jpg', '#93B05E', 65.00, 57, 6, 24, TRUE, NOW() - INTERVAL 341280 MINUTE),
(26, 'Chocolate Fudge Box (6 Pieces)', 6, 4, 540, 'Six squares of slow-cooked chocolate fudge in three flavours, packed in a gift box. A good thing to bring to someone''s house.', 'fudge-box-6.jpg', '#5A3320', 280.00, 48, 3, 10, TRUE, NOW() - INTERVAL 339840 MINUTE),
(27, 'Blueberry Crumble Muffin', 5, 4, 360, 'A tall buttermilk muffin packed with blueberries and topped with a brown-sugar crumble that stays crunchy.', 'blueberry-muffin.jpg', '#5B6FA8', 60.00, 55, 5, 20, TRUE, NOW() - INTERVAL 338400 MINUTE),
(28, 'Regular Coffee', 3, 2, 5, 'Our everyday house coffee: freshly ground medium-roast beans brewed through a paper filter and served hot and black. Ask for milk or sugar on the side.', 'regular-coffee.jpg', '#4A2E1C', 70.00, 25, 8, 30, TRUE, NOW() - INTERVAL 2880 MINUTE);

INSERT INTO drink (product_id, serving, size_ml, milk, sweetness, caffeine_mg) VALUES
(2, 'Iced', 400, 'Whole milk', 'Classic', 70),
(3, 'Iced', 400, 'Oat milk', 'Classic', 70),
(4, 'Hot', 300, 'Oat milk', 'Light', 70),
(5, 'Iced', 400, 'Coconut milk', 'Light', 60),
(7, 'Bottled', 330, 'Whole milk', 'Extra', 120),
(8, 'Iced', 400, 'Whole milk', 'Classic', 150),
(9, 'Bottled', 250, 'No milk', 'Unsweetened', 200),
(10, 'Hot', 240, 'Whole milk', 'Unsweetened', 130),
(11, 'Iced', 400, 'Oat milk', 'Classic', 130),
(12, 'Hot', 350, 'Almond milk', 'Classic', 140),
(14, 'Blended', 400, 'No milk', 'Unsweetened', 0),
(15, 'Blended', 400, 'Almond milk', 'Light', 0),
(16, 'Blended', 400, 'No milk', 'Unsweetened', 0),
(17, 'Blended', 400, 'Oat milk', 'Light', 0),
(18, 'Blended', 400, 'No milk', 'Light', 0),
(28, 'Hot', 300, 'No milk', 'Unsweetened', 120);

INSERT INTO product_spec (product_id, label, value) VALUES
(1, 'Weight', '30 g tin'),
(1, 'Grade', 'Ceremonial, first harvest'),
(1, 'Origin', 'Uji, Kyoto, Japan'),
(1, 'Servings', 'About 15 bowls'),
(6, 'Weight', '100 g resealable pouch'),
(6, 'Grade', 'Culinary, second harvest'),
(6, 'Best for', 'Lattes, baking and smoothies'),
(13, 'Weight', '250 g, whole beans'),
(13, 'Roast', 'Light-medium'),
(13, 'Notes', 'Jasmine, bergamot, honey'),
(13, 'Origin', 'Yirgacheffe, Ethiopia'),
(19, 'Weight', '85 g'),
(19, 'Allergens', 'Gluten, milk, egg'),
(19, 'Baked', 'Every morning at 6 am'),
(20, 'Weight', '150 g slice'),
(20, 'Allergens', 'Gluten, milk, egg, soy'),
(20, 'Chocolate', '55% dark'),
(21, 'Weight', '90 g'),
(21, 'Allergens', 'Gluten, milk, egg'),
(21, 'Chocolate', '70% dark'),
(22, 'Weight', '120 g'),
(22, 'Allergens', 'Gluten, milk, egg, nuts'),
(22, 'Baked', 'Every morning at 6 am'),
(23, 'Weight', '95 g'),
(23, 'Allergens', 'Gluten, milk, egg'),
(24, 'Weight', '130 g'),
(24, 'Allergens', 'Gluten, milk, egg'),
(25, 'Weight', '90 g'),
(25, 'Allergens', 'Gluten, milk, egg, soy'),
(26, 'Pieces', '6 squares'),
(26, 'Flavours', 'Classic, sea salt, hazelnut'),
(26, 'Allergens', 'Milk, nuts, soy'),
(26, 'Keeps', '7 days in the fridge'),
(27, 'Weight', '120 g'),
(27, 'Allergens', 'Gluten, milk, egg');

-- Promo codes and the categories they cover ---------------------------
INSERT INTO promo_code (promo_id, code, description, discount_type, discount_value, min_order_total, max_uses, one_per_customer, first_order_only, starts_at, ends_at, is_active, created_by, created_at) VALUES
(1, 'FIRSTSIP10', 'Welcome: 10% off your first order', 'percent', 10.00, 0.00, 40, TRUE, TRUE, NOW() - INTERVAL 288000 MINUTE, NOW() + INTERVAL 237600 MINUTE, TRUE, 1, NOW() - INTERVAL 292320 MINUTE),
(2, 'MATCHA20', '20% off matcha, coffee and smoothies (150 EGP of drinks minimum)', 'percent', 20.00, 150.00, NULL, FALSE, FALSE, NOW() - INTERVAL 108000 MINUTE, NOW() + INTERVAL 64800 MINUTE, TRUE, 1, NOW() - INTERVAL 112320 MINUTE),
(3, 'FUDGE15', '15% off the whole order when you spend 400 EGP or more', 'percent', 15.00, 400.00, NULL, TRUE, FALSE, NOW() - INTERVAL 86400 MINUTE, NOW() + INTERVAL 86400 MINUTE, TRUE, 1, NOW() - INTERVAL 90720 MINUTE),
(4, 'EXPIRED10', 'Autumn offer: 10% off everything (ended)', 'percent', 10.00, 0.00, NULL, TRUE, FALSE, NOW() - INTERVAL 216000 MINUTE, NOW() - INTERVAL 17280 MINUTE, TRUE, 1, NOW() - INTERVAL 220320 MINUTE),
(5, 'WINTER12', 'Winter treats: 12% off bakery and fudge', 'percent', 12.00, 0.00, 100, TRUE, FALSE, NOW() + INTERVAL 25920 MINUTE, NOW() + INTERVAL 70560 MINUTE, TRUE, 1, NOW() - INTERVAL 4320 MINUTE);

INSERT INTO promo_category (promo_id, category_id) VALUES
(2, 1), (2, 2), (2, 3), (5, 4);

-- Past supplier orders: placed, then confirmed (T6 adds the units) or cancelled
INSERT INTO supplier_order (supplier_order_id, product_id, quantity, status, placed_at, placed_by) VALUES (1, 1, 12, 'pending', NOW() - INTERVAL 295200 MINUTE, 1);
UPDATE supplier_order SET status = 'confirmed', resolved_at = NOW() - INTERVAL 293753 MINUTE, resolved_by = 1 WHERE supplier_order_id = 1;
INSERT INTO supplier_order (supplier_order_id, product_id, quantity, status, placed_at, placed_by) VALUES (2, 19, 30, 'pending', NOW() - INTERVAL 292320 MINUTE, 1);
UPDATE supplier_order SET status = 'confirmed', resolved_at = NOW() - INTERVAL 290747 MINUTE, resolved_by = 2 WHERE supplier_order_id = 2;
INSERT INTO supplier_order (supplier_order_id, product_id, quantity, status, placed_at, placed_by) VALUES (3, 9, 24, 'pending', NOW() - INTERVAL 289440 MINUTE, 1);
UPDATE supplier_order SET status = 'confirmed', resolved_at = NOW() - INTERVAL 287937 MINUTE, resolved_by = 1 WHERE supplier_order_id = 3;
INSERT INTO supplier_order (supplier_order_id, product_id, quantity, status, placed_at, placed_by) VALUES (4, 21, 24, 'pending', NOW() - INTERVAL 286560 MINUTE, 1);
UPDATE supplier_order SET status = 'confirmed', resolved_at = NOW() - INTERVAL 284973 MINUTE, resolved_by = 2 WHERE supplier_order_id = 4;
INSERT INTO supplier_order (supplier_order_id, product_id, quantity, status, placed_at, placed_by) VALUES (5, 2, 20, 'pending', NOW() - INTERVAL 283680 MINUTE, 1);
UPDATE supplier_order SET status = 'confirmed', resolved_at = NOW() - INTERVAL 282226 MINUTE, resolved_by = 1 WHERE supplier_order_id = 5;
INSERT INTO supplier_order (supplier_order_id, product_id, quantity, status, placed_at, placed_by) VALUES (6, 20, 24, 'pending', NOW() - INTERVAL 280800 MINUTE, 1);
UPDATE supplier_order SET status = 'confirmed', resolved_at = NOW() - INTERVAL 279220 MINUTE, resolved_by = 2 WHERE supplier_order_id = 6;
INSERT INTO supplier_order (supplier_order_id, product_id, quantity, status, placed_at, placed_by) VALUES (7, 14, 16, 'pending', NOW() - INTERVAL 277920 MINUTE, 1);
UPDATE supplier_order SET status = 'confirmed', resolved_at = NOW() - INTERVAL 276382 MINUTE, resolved_by = 1 WHERE supplier_order_id = 7;
INSERT INTO supplier_order (supplier_order_id, product_id, quantity, status, placed_at, placed_by) VALUES (8, 13, 12, 'pending', NOW() - INTERVAL 286560 MINUTE, 1);
UPDATE supplier_order SET status = 'cancelled', resolved_at = NOW() - INTERVAL 285120 MINUTE, resolved_by = 2 WHERE supplier_order_id = 8;

-- 240 past customer orders (oldest first). Each order line takes stock via T10;
-- a product falling under its reorder level gets an automatic supplier order (T3).
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (1, 11, NOW() - INTERVAL 274469 MINUTE, 1, 33.50, '56 Corniche El Nil, Maadi', 'Cairo', 'Egypt', 'Ahmed Tarek', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (1, 24, 2, 70.00), (1, 25, 3, 65.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (2, 5, NOW() - INTERVAL 273241 MINUTE, NULL, 0.00, '9 Road 233, Degla', 'Cairo', 'Egypt', 'Nour El-Sayed', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (2, 13, 1, 520.00), (2, 21, 2, 75.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (3, 3, NOW() - INTERVAL 271722 MINUTE, 1, 51.00, 'Smouha, 14 Victor Emmanuel St', 'Alexandria', 'Egypt', 'Salma Nabil', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (3, 12, 1, 125.00), (3, 11, 1, 155.00), (3, 16, 2, 115.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (4, 17, NOW() - INTERVAL 270591 MINUTE, 1, 23.00, '30 Abu Qir St, Cleopatra', 'Alexandria', 'Egypt', 'Tamer Lotfy', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (4, 15, 2, 115.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (5, 9, NOW() - INTERVAL 269234 MINUTE, NULL, 0.00, 'Villa 12, Marina 5', 'El Alamein', 'Egypt', 'Omar Shawky', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (5, 23, 2, 60.00), (5, 26, 2, 280.00), (5, 20, 1, 120.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (6, 10, NOW() - INTERVAL 268058 MINUTE, 1, 84.50, '3 Saad Zaghloul Sq', 'Alexandria', 'Egypt', 'Laila Ibrahim', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (6, 3, 2, 165.00), (6, 24, 2, 70.00), (6, 10, 1, 95.00), (6, 26, 1, 280.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (7, 6, NOW() - INTERVAL 266743 MINUTE, 1, 53.00, '41 Abbas El Akkad St, Nasr City', 'Cairo', 'Egypt', 'Karim Mostafa', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (7, 20, 2, 120.00), (7, 2, 2, 145.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (8, 10, NOW() - INTERVAL 265369 MINUTE, NULL, 0.00, '3 Saad Zaghloul Sq', 'Alexandria', 'Egypt', 'Laila Ibrahim', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (8, 20, 2, 120.00), (8, 10, 1, 95.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (9, 3, NOW() - INTERVAL 264031 MINUTE, NULL, 0.00, 'Smouha, 14 Victor Emmanuel St', 'Alexandria', 'Egypt', 'Salma Nabil', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (9, 23, 2, 60.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (10, 5, NOW() - INTERVAL 262734 MINUTE, NULL, 0.00, '9 Road 233, Degla', 'Cairo', 'Egypt', 'Nour El-Sayed', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (10, 20, 3, 120.00), (10, 19, 3, 65.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (11, 3, NOW() - INTERVAL 261366 MINUTE, NULL, 0.00, 'Smouha, 14 Victor Emmanuel St', 'Alexandria', 'Egypt', 'Salma Nabil', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (11, 17, 2, 125.00), (11, 2, 2, 145.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (12, 4, NOW() - INTERVAL 260155 MINUTE, 1, 43.50, '22 Fouad St, Raml Station', 'Alexandria', 'Egypt', 'Youssef Kamal', '0005');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (12, 20, 3, 120.00), (12, 21, 1, 75.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (13, 16, NOW() - INTERVAL 258650 MINUTE, 1, 24.00, '8 El Nasr St, Sheraton', 'Hurghada', 'Egypt', 'Rana Khaled', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (13, 20, 2, 120.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (14, 9, NOW() - INTERVAL 257564 MINUTE, NULL, 0.00, 'Villa 12, Marina 5', 'El Alamein', 'Egypt', 'Omar Shawky', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (14, 4, 2, 130.00), (14, 20, 2, 120.00), (14, 27, 1, 60.00), (14, 22, 2, 95.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (15, 7, NOW() - INTERVAL 256246 MINUTE, 1, 48.50, '7 Gamal Abdel Nasser Rd, Miami', 'Alexandria', 'Egypt', 'Hana Fawzy', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (15, 19, 3, 65.00), (15, 27, 3, 60.00), (15, 9, 1, 110.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (16, 5, NOW() - INTERVAL 254816 MINUTE, NULL, 0.00, '9 Road 233, Degla', 'Cairo', 'Egypt', 'Nour El-Sayed', '4444');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (16, 20, 2, 120.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (17, 4, NOW() - INTERVAL 253614 MINUTE, NULL, 0.00, '22 Fouad St, Raml Station', 'Alexandria', 'Egypt', 'Youssef Kamal', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (17, 17, 2, 125.00), (17, 16, 1, 115.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (18, 6, NOW() - INTERVAL 252316 MINUTE, NULL, 0.00, '41 Abbas El Akkad St, Nasr City', 'Cairo', 'Egypt', 'Karim Mostafa', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (18, 21, 3, 75.00), (18, 2, 2, 145.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (19, 5, NOW() - INTERVAL 251116 MINUTE, NULL, 0.00, '9 Road 233, Degla', 'Cairo', 'Egypt', 'Nour El-Sayed', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (19, 5, 2, 150.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (20, 9, NOW() - INTERVAL 249693 MINUTE, NULL, 0.00, 'Villa 12, Marina 5', 'El Alamein', 'Egypt', 'Omar Shawky', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (20, 12, 2, 125.00), (20, 19, 3, 65.00), (20, 25, 3, 65.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (21, 9, NOW() - INTERVAL 248378 MINUTE, NULL, 0.00, 'Villa 12, Marina 5', 'El Alamein', 'Egypt', 'Omar Shawky', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (21, 16, 2, 115.00), (21, 26, 1, 280.00), (21, 22, 2, 95.00), (21, 4, 1, 130.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (22, 12, NOW() - INTERVAL 246978 MINUTE, 1, 22.50, '10 El Gaish Rd, Sidi Bishr', 'Alexandria', 'Egypt', 'Farida Hassan', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (22, 21, 3, 75.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (23, 15, NOW() - INTERVAL 245857 MINUTE, NULL, 0.00, '15 Port Said St', 'Port Said', 'Egypt', 'Ali Samir', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (23, 19, 1, 65.00), (23, 27, 1, 60.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (24, 11, NOW() - INTERVAL 244504 MINUTE, NULL, 0.00, '56 Corniche El Nil, Maadi', 'Cairo', 'Egypt', 'Ahmed Tarek', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (24, 23, 2, 60.00), (24, 5, 1, 150.00), (24, 20, 1, 120.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (25, 4, NOW() - INTERVAL 243131 MINUTE, NULL, 0.00, '22 Fouad St, Raml Station', 'Alexandria', 'Egypt', 'Youssef Kamal', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (25, 23, 1, 60.00), (25, 1, 1, 1150.00), (25, 3, 1, 165.00), (25, 9, 1, 110.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (26, 9, NOW() - INTERVAL 241992 MINUTE, NULL, 0.00, 'Villa 12, Marina 5', 'El Alamein', 'Egypt', 'Omar Shawky', '0005');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (26, 4, 1, 130.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (27, 5, NOW() - INTERVAL 240774 MINUTE, NULL, 0.00, '9 Road 233, Degla', 'Cairo', 'Egypt', 'Nour El-Sayed', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (27, 20, 4, 120.00), (27, 22, 2, 95.00), (27, 3, 1, 165.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (28, 3, NOW() - INTERVAL 239417 MINUTE, NULL, 0.00, 'Smouha, 14 Victor Emmanuel St', 'Alexandria', 'Egypt', 'Salma Nabil', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (28, 11, 1, 155.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (29, 8, NOW() - INTERVAL 238191 MINUTE, 1, 12.00, '18 El Thawra St, Heliopolis', 'Cairo', 'Egypt', 'Mariam Adel', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (29, 7, 1, 120.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (30, 3, NOW() - INTERVAL 236712 MINUTE, NULL, 0.00, 'Smouha, 14 Victor Emmanuel St', 'Alexandria', 'Egypt', 'Salma Nabil', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (30, 27, 3, 60.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (31, 7, NOW() - INTERVAL 235522 MINUTE, NULL, 0.00, '7 Gamal Abdel Nasser Rd, Miami', 'Alexandria', 'Egypt', 'Hana Fawzy', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (31, 8, 1, 135.00), (31, 11, 1, 155.00), (31, 26, 2, 280.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (32, 12, NOW() - INTERVAL 234161 MINUTE, NULL, 0.00, '10 El Gaish Rd, Sidi Bishr', 'Alexandria', 'Egypt', 'Farida Hassan', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (32, 20, 3, 120.00), (32, 14, 1, 110.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (33, 14, NOW() - INTERVAL 233076 MINUTE, 1, 46.00, 'Building 4, Hay El Ashgar, October', '6th of October', 'Egypt', 'Yasmin Galal', '0005');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (33, 20, 2, 120.00), (33, 14, 2, 110.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (34, 4, NOW() - INTERVAL 231641 MINUTE, NULL, 0.00, '22 Fouad St, Raml Station', 'Alexandria', 'Egypt', 'Youssef Kamal', '4444');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (34, 2, 2, 145.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (35, 13, NOW() - INTERVAL 230485 MINUTE, 1, 16.00, '27 El Horreya Rd', 'Tanta', 'Egypt', 'Mostafa Ragab', '0005');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (35, 19, 1, 65.00), (35, 22, 1, 95.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (36, 7, NOW() - INTERVAL 229245 MINUTE, NULL, 0.00, '7 Gamal Abdel Nasser Rd, Miami', 'Alexandria', 'Egypt', 'Hana Fawzy', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (36, 14, 2, 110.00), (36, 8, 1, 135.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (37, 13, NOW() - INTERVAL 227876 MINUTE, NULL, 0.00, '27 El Horreya Rd', 'Tanta', 'Egypt', 'Mostafa Ragab', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (37, 7, 1, 120.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (38, 18, NOW() - INTERVAL 226556 MINUTE, NULL, 0.00, '5 El Bahr St', 'Mansoura', 'Egypt', 'Dina Wahba', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (38, 9, 1, 110.00), (38, 20, 1, 120.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (39, 3, NOW() - INTERVAL 225148 MINUTE, NULL, 0.00, 'Smouha, 14 Victor Emmanuel St', 'Alexandria', 'Egypt', 'Salma Nabil', '0005');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (39, 4, 2, 130.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (40, 4, NOW() - INTERVAL 224031 MINUTE, NULL, 0.00, '22 Fouad St, Raml Station', 'Alexandria', 'Egypt', 'Youssef Kamal', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (40, 7, 2, 120.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (41, 3, NOW() - INTERVAL 222601 MINUTE, NULL, 0.00, 'Smouha, 14 Victor Emmanuel St', 'Alexandria', 'Egypt', 'Salma Nabil', '4444');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (41, 19, 2, 65.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (42, 4, NOW() - INTERVAL 221474 MINUTE, NULL, 0.00, '22 Fouad St, Raml Station', 'Alexandria', 'Egypt', 'Youssef Kamal', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (42, 18, 1, 110.00), (42, 20, 2, 120.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (43, 3, NOW() - INTERVAL 220204 MINUTE, NULL, 0.00, 'Smouha, 14 Victor Emmanuel St', 'Alexandria', 'Egypt', 'Salma Nabil', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (43, 9, 1, 110.00), (43, 19, 2, 65.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (44, 13, NOW() - INTERVAL 218763 MINUTE, NULL, 0.00, '27 El Horreya Rd', 'Tanta', 'Egypt', 'Mostafa Ragab', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (44, 17, 2, 125.00), (44, 2, 2, 145.00), (44, 3, 1, 165.00), (44, 15, 2, 115.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (45, 18, NOW() - INTERVAL 217635 MINUTE, NULL, 0.00, '5 El Bahr St', 'Mansoura', 'Egypt', 'Dina Wahba', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (45, 7, 2, 120.00), (45, 10, 1, 95.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (46, 6, NOW() - INTERVAL 216408 MINUTE, NULL, 0.00, '41 Abbas El Akkad St, Nasr City', 'Cairo', 'Egypt', 'Karim Mostafa', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (46, 9, 2, 110.00), (46, 16, 1, 115.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (47, 5, NOW() - INTERVAL 215168 MINUTE, NULL, 0.00, '9 Road 233, Degla', 'Cairo', 'Egypt', 'Nour El-Sayed', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (47, 25, 3, 65.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (48, 13, NOW() - INTERVAL 213927 MINUTE, 4, 30.00, '27 El Horreya Rd', 'Tanta', 'Egypt', 'Mostafa Ragab', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (48, 10, 2, 95.00), (48, 14, 1, 110.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (49, 8, NOW() - INTERVAL 212461 MINUTE, 4, 19.00, '18 El Thawra St, Heliopolis', 'Cairo', 'Egypt', 'Mariam Adel', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (49, 22, 2, 95.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (50, 15, NOW() - INTERVAL 211238 MINUTE, NULL, 0.00, '15 Port Said St', 'Port Said', 'Egypt', 'Ali Samir', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (50, 6, 1, 780.00), (50, 21, 2, 75.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (51, 7, NOW() - INTERVAL 210052 MINUTE, NULL, 0.00, '7 Gamal Abdel Nasser Rd, Miami', 'Alexandria', 'Egypt', 'Hana Fawzy', '0005');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (51, 7, 2, 120.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (52, 11, NOW() - INTERVAL 208634 MINUTE, 4, 11.00, '56 Corniche El Nil, Maadi', 'Cairo', 'Egypt', 'Ahmed Tarek', '4444');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (52, 9, 1, 110.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (53, 3, NOW() - INTERVAL 207363 MINUTE, NULL, 0.00, 'Smouha, 14 Victor Emmanuel St', 'Alexandria', 'Egypt', 'Salma Nabil', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (53, 19, 1, 65.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (54, 13, NOW() - INTERVAL 206325 MINUTE, NULL, 0.00, '27 El Horreya Rd', 'Tanta', 'Egypt', 'Mostafa Ragab', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (54, 4, 1, 130.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (55, 4, NOW() - INTERVAL 204822 MINUTE, NULL, 0.00, '22 Fouad St, Raml Station', 'Alexandria', 'Egypt', 'Youssef Kamal', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (55, 25, 1, 65.00), (55, 27, 1, 60.00), (55, 23, 3, 60.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (56, 4, NOW() - INTERVAL 203712 MINUTE, NULL, 0.00, '22 Fouad St, Raml Station', 'Alexandria', 'Egypt', 'Youssef Kamal', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (56, 12, 2, 125.00), (56, 21, 1, 75.00), (56, 8, 1, 135.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (56, 8);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (57, 5, NOW() - INTERVAL 202471 MINUTE, NULL, 0.00, '9 Road 233, Degla', 'Cairo', 'Egypt', 'Nour El-Sayed', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (57, 14, 2, 110.00), (57, 9, 1, 110.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (57, 9);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (58, 14, NOW() - INTERVAL 201166 MINUTE, NULL, 0.00, 'Building 4, Hay El Ashgar, October', '6th of October', 'Egypt', 'Yasmin Galal', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (58, 9, 1, 110.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (59, 4, NOW() - INTERVAL 199803 MINUTE, NULL, 0.00, '22 Fouad St, Raml Station', 'Alexandria', 'Egypt', 'Youssef Kamal', '0005');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (59, 12, 2, 125.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (60, 8, NOW() - INTERVAL 198717 MINUTE, NULL, 0.00, '18 El Thawra St, Heliopolis', 'Cairo', 'Egypt', 'Mariam Adel', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (60, 12, 2, 125.00), (60, 9, 1, 110.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (61, 18, NOW() - INTERVAL 197521 MINUTE, NULL, 0.00, '5 El Bahr St', 'Mansoura', 'Egypt', 'Dina Wahba', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (61, 25, 1, 65.00), (61, 6, 1, 780.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (62, 7, NOW() - INTERVAL 196087 MINUTE, 4, 13.00, '7 Gamal Abdel Nasser Rd, Miami', 'Alexandria', 'Egypt', 'Hana Fawzy', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (62, 19, 2, 65.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (63, 5, NOW() - INTERVAL 194994 MINUTE, 4, 32.50, '9 Road 233, Degla', 'Cairo', 'Egypt', 'Nour El-Sayed', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (63, 10, 1, 95.00), (63, 20, 1, 120.00), (63, 9, 1, 110.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (64, 11, NOW() - INTERVAL 193738 MINUTE, NULL, 0.00, '56 Corniche El Nil, Maadi', 'Cairo', 'Egypt', 'Ahmed Tarek', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (64, 8, 2, 135.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (65, 9, NOW() - INTERVAL 192261 MINUTE, NULL, 0.00, 'Villa 12, Marina 5', 'El Alamein', 'Egypt', 'Omar Shawky', '4444');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (65, 4, 2, 130.00), (65, 21, 3, 75.00), (65, 26, 2, 280.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (66, 7, NOW() - INTERVAL 191126 MINUTE, NULL, 0.00, '7 Gamal Abdel Nasser Rd, Miami', 'Alexandria', 'Egypt', 'Hana Fawzy', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (66, 2, 1, 145.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (67, 9, NOW() - INTERVAL 189829 MINUTE, 4, 230.00, 'Villa 12, Marina 5', 'El Alamein', 'Egypt', 'Omar Shawky', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (67, 1, 2, 1150.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (68, 13, NOW() - INTERVAL 188663 MINUTE, NULL, 0.00, '27 El Horreya Rd', 'Tanta', 'Egypt', 'Mostafa Ragab', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (68, 7, 1, 120.00), (68, 17, 1, 125.00), (68, 24, 1, 70.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (68, 7);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (69, 6, NOW() - INTERVAL 187483 MINUTE, 4, 14.50, '41 Abbas El Akkad St, Nasr City', 'Cairo', 'Egypt', 'Karim Mostafa', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (69, 2, 1, 145.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (70, 6, NOW() - INTERVAL 186230 MINUTE, NULL, 0.00, '41 Abbas El Akkad St, Nasr City', 'Cairo', 'Egypt', 'Karim Mostafa', '0005');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (70, 9, 1, 110.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (71, 5, NOW() - INTERVAL 184975 MINUTE, NULL, 0.00, '9 Road 233, Degla', 'Cairo', 'Egypt', 'Nour El-Sayed', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (71, 27, 1, 60.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (72, 4, NOW() - INTERVAL 183567 MINUTE, NULL, 0.00, '22 Fouad St, Raml Station', 'Alexandria', 'Egypt', 'Youssef Kamal', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (72, 12, 2, 125.00), (72, 4, 1, 130.00), (72, 21, 1, 75.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (73, 8, NOW() - INTERVAL 182523 MINUTE, NULL, 0.00, '18 El Thawra St, Heliopolis', 'Cairo', 'Egypt', 'Mariam Adel', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (73, 2, 1, 145.00), (73, 10, 2, 95.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (74, 14, NOW() - INTERVAL 181062 MINUTE, 4, 18.00, 'Building 4, Hay El Ashgar, October', '6th of October', 'Egypt', 'Yasmin Galal', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (74, 23, 3, 60.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (75, 13, NOW() - INTERVAL 179945 MINUTE, NULL, 0.00, '27 El Horreya Rd', 'Tanta', 'Egypt', 'Mostafa Ragab', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (75, 24, 2, 70.00), (75, 3, 1, 165.00), (75, 12, 2, 125.00), (75, 9, 2, 110.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (76, 5, NOW() - INTERVAL 178732 MINUTE, NULL, 0.00, '9 Road 233, Degla', 'Cairo', 'Egypt', 'Nour El-Sayed', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (76, 7, 3, 120.00), (76, 10, 2, 95.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (77, 9, NOW() - INTERVAL 177353 MINUTE, NULL, 0.00, 'Villa 12, Marina 5', 'El Alamein', 'Egypt', 'Omar Shawky', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (77, 21, 3, 75.00), (77, 9, 1, 110.00), (77, 14, 2, 110.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (77, 9);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (78, 10, NOW() - INTERVAL 176266 MINUTE, NULL, 0.00, '3 Saad Zaghloul Sq', 'Alexandria', 'Egypt', 'Laila Ibrahim', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (78, 18, 1, 110.00), (78, 12, 4, 125.00), (78, 11, 2, 155.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (79, 5, NOW() - INTERVAL 175064 MINUTE, NULL, 0.00, '9 Road 233, Degla', 'Cairo', 'Egypt', 'Nour El-Sayed', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (79, 15, 2, 115.00), (79, 19, 3, 65.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (80, 11, NOW() - INTERVAL 173749 MINUTE, NULL, 0.00, '56 Corniche El Nil, Maadi', 'Cairo', 'Egypt', 'Ahmed Tarek', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (80, 1, 1, 1150.00), (80, 23, 3, 60.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (81, 11, NOW() - INTERVAL 172532 MINUTE, NULL, 0.00, '56 Corniche El Nil, Maadi', 'Cairo', 'Egypt', 'Ahmed Tarek', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (81, 3, 2, 165.00), (81, 25, 1, 65.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (82, 11, NOW() - INTERVAL 171295 MINUTE, NULL, 0.00, '56 Corniche El Nil, Maadi', 'Cairo', 'Egypt', 'Ahmed Tarek', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (82, 25, 2, 65.00), (82, 20, 2, 120.00), (82, 23, 2, 60.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (83, 12, NOW() - INTERVAL 169945 MINUTE, NULL, 0.00, '10 El Gaish Rd, Sidi Bishr', 'Alexandria', 'Egypt', 'Farida Hassan', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (83, 5, 1, 150.00), (83, 24, 3, 70.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (84, 9, NOW() - INTERVAL 168875 MINUTE, NULL, 0.00, 'Villa 12, Marina 5', 'El Alamein', 'Egypt', 'Omar Shawky', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (84, 26, 2, 280.00), (84, 24, 3, 70.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (85, 6, NOW() - INTERVAL 167580 MINUTE, NULL, 0.00, '41 Abbas El Akkad St, Nasr City', 'Cairo', 'Egypt', 'Karim Mostafa', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (85, 19, 1, 65.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (86, 14, NOW() - INTERVAL 166327 MINUTE, NULL, 0.00, 'Building 4, Hay El Ashgar, October', '6th of October', 'Egypt', 'Yasmin Galal', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (86, 21, 3, 75.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (87, 17, NOW() - INTERVAL 165139 MINUTE, 4, 16.50, '30 Abu Qir St, Cleopatra', 'Alexandria', 'Egypt', 'Tamer Lotfy', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (87, 10, 1, 95.00), (87, 24, 1, 70.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (88, 3, NOW() - INTERVAL 163765 MINUTE, NULL, 0.00, 'Smouha, 14 Victor Emmanuel St', 'Alexandria', 'Egypt', 'Salma Nabil', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (88, 9, 3, 110.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (88, 9);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (89, 10, NOW() - INTERVAL 162692 MINUTE, NULL, 0.00, '3 Saad Zaghloul Sq', 'Alexandria', 'Egypt', 'Laila Ibrahim', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (89, 11, 1, 155.00), (89, 10, 2, 95.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (90, 14, NOW() - INTERVAL 161457 MINUTE, NULL, 0.00, 'Building 4, Hay El Ashgar, October', '6th of October', 'Egypt', 'Yasmin Galal', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (90, 22, 3, 95.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (91, 6, NOW() - INTERVAL 160267 MINUTE, NULL, 0.00, '41 Abbas El Akkad St, Nasr City', 'Cairo', 'Egypt', 'Karim Mostafa', '4444');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (91, 8, 1, 135.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (91, 8);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (92, 6, NOW() - INTERVAL 158918 MINUTE, NULL, 0.00, '41 Abbas El Akkad St, Nasr City', 'Cairo', 'Egypt', 'Karim Mostafa', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (92, 27, 2, 60.00), (92, 18, 1, 110.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (93, 12, NOW() - INTERVAL 157739 MINUTE, 4, 42.50, '10 El Gaish Rd, Sidi Bishr', 'Alexandria', 'Egypt', 'Farida Hassan', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (93, 9, 1, 110.00), (93, 25, 3, 65.00), (93, 7, 1, 120.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (94, 11, NOW() - INTERVAL 156612 MINUTE, NULL, 0.00, '56 Corniche El Nil, Maadi', 'Cairo', 'Egypt', 'Ahmed Tarek', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (94, 19, 1, 65.00), (94, 21, 3, 75.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (95, 6, NOW() - INTERVAL 155303 MINUTE, NULL, 0.00, '41 Abbas El Akkad St, Nasr City', 'Cairo', 'Egypt', 'Karim Mostafa', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (95, 8, 1, 135.00), (95, 10, 2, 95.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (96, 16, NOW() - INTERVAL 154235 MINUTE, 4, 54.00, '8 El Nasr St, Sheraton', 'Hurghada', 'Egypt', 'Rana Khaled', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (96, 11, 2, 155.00), (96, 16, 2, 115.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (97, 9, NOW() - INTERVAL 152984 MINUTE, NULL, 0.00, 'Villa 12, Marina 5', 'El Alamein', 'Egypt', 'Omar Shawky', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (97, 26, 3, 280.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (98, 5, NOW() - INTERVAL 151744 MINUTE, NULL, 0.00, '9 Road 233, Degla', 'Cairo', 'Egypt', 'Nour El-Sayed', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (98, 9, 2, 110.00), (98, 23, 2, 60.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (98, 9);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (99, 11, NOW() - INTERVAL 150618 MINUTE, NULL, 0.00, '56 Corniche El Nil, Maadi', 'Cairo', 'Egypt', 'Ahmed Tarek', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (99, 8, 1, 135.00), (99, 20, 1, 120.00), (99, 4, 2, 130.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (100, 9, NOW() - INTERVAL 149369 MINUTE, NULL, 0.00, 'Villa 12, Marina 5', 'El Alamein', 'Egypt', 'Omar Shawky', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (100, 22, 3, 95.00), (100, 18, 2, 110.00), (100, 23, 3, 60.00), (100, 12, 2, 125.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (101, 5, NOW() - INTERVAL 148059 MINUTE, NULL, 0.00, '9 Road 233, Degla', 'Cairo', 'Egypt', 'Nour El-Sayed', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (101, 27, 3, 60.00), (101, 10, 1, 95.00), (101, 21, 2, 75.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (102, 6, NOW() - INTERVAL 146818 MINUTE, NULL, 0.00, '41 Abbas El Akkad St, Nasr City', 'Cairo', 'Egypt', 'Karim Mostafa', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (102, 27, 2, 60.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (103, 3, NOW() - INTERVAL 145540 MINUTE, NULL, 0.00, 'Smouha, 14 Victor Emmanuel St', 'Alexandria', 'Egypt', 'Salma Nabil', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (103, 24, 2, 70.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (104, 6, NOW() - INTERVAL 144342 MINUTE, NULL, 0.00, '41 Abbas El Akkad St, Nasr City', 'Cairo', 'Egypt', 'Karim Mostafa', '0005');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (104, 11, 1, 155.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (105, 5, NOW() - INTERVAL 143146 MINUTE, NULL, 0.00, '9 Road 233, Degla', 'Cairo', 'Egypt', 'Nour El-Sayed', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (105, 25, 3, 65.00), (105, 4, 2, 130.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (106, 3, NOW() - INTERVAL 141968 MINUTE, NULL, 0.00, 'Smouha, 14 Victor Emmanuel St', 'Alexandria', 'Egypt', 'Salma Nabil', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (106, 8, 1, 135.00), (106, 19, 2, 65.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (106, 8);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (107, 9, NOW() - INTERVAL 140918 MINUTE, NULL, 0.00, 'Villa 12, Marina 5', 'El Alamein', 'Egypt', 'Omar Shawky', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (107, 20, 1, 120.00), (107, 22, 2, 95.00), (107, 9, 1, 110.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (107, 9);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (108, 16, NOW() - INTERVAL 139623 MINUTE, NULL, 0.00, '8 El Nasr St, Sheraton', 'Hurghada', 'Egypt', 'Rana Khaled', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (108, 22, 1, 95.00), (108, 16, 1, 115.00), (108, 4, 2, 130.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (109, 6, NOW() - INTERVAL 138541 MINUTE, NULL, 0.00, '41 Abbas El Akkad St, Nasr City', 'Cairo', 'Egypt', 'Karim Mostafa', '4444');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (109, 9, 1, 110.00), (109, 24, 2, 70.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (109, 9);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (110, 11, NOW() - INTERVAL 137219 MINUTE, NULL, 0.00, '56 Corniche El Nil, Maadi', 'Cairo', 'Egypt', 'Ahmed Tarek', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (110, 27, 2, 60.00), (110, 14, 1, 110.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (111, 7, NOW() - INTERVAL 136090 MINUTE, NULL, 0.00, '7 Gamal Abdel Nasser Rd, Miami', 'Alexandria', 'Egypt', 'Hana Fawzy', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (111, 4, 1, 130.00), (111, 8, 2, 135.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (112, 11, NOW() - INTERVAL 134918 MINUTE, NULL, 0.00, '56 Corniche El Nil, Maadi', 'Cairo', 'Egypt', 'Ahmed Tarek', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (112, 23, 2, 60.00), (112, 18, 1, 110.00), (112, 17, 1, 125.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (113, 3, NOW() - INTERVAL 133674 MINUTE, 4, 63.50, 'Smouha, 14 Victor Emmanuel St', 'Alexandria', 'Egypt', 'Salma Nabil', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (113, 20, 3, 120.00), (113, 8, 1, 135.00), (113, 24, 2, 70.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (114, 6, NOW() - INTERVAL 132351 MINUTE, NULL, 0.00, '41 Abbas El Akkad St, Nasr City', 'Cairo', 'Egypt', 'Karim Mostafa', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (114, 21, 3, 75.00), (114, 15, 1, 115.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (115, 10, NOW() - INTERVAL 131265 MINUTE, NULL, 0.00, '3 Saad Zaghloul Sq', 'Alexandria', 'Egypt', 'Laila Ibrahim', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (115, 22, 2, 95.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (116, 9, NOW() - INTERVAL 130034 MINUTE, NULL, 0.00, 'Villa 12, Marina 5', 'El Alamein', 'Egypt', 'Omar Shawky', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (116, 21, 2, 75.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (117, 12, NOW() - INTERVAL 128877 MINUTE, NULL, 0.00, '10 El Gaish Rd, Sidi Bishr', 'Alexandria', 'Egypt', 'Farida Hassan', '0005');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (117, 12, 1, 125.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (118, 17, NOW() - INTERVAL 127789 MINUTE, NULL, 0.00, '30 Abu Qir St, Cleopatra', 'Alexandria', 'Egypt', 'Tamer Lotfy', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (118, 5, 2, 150.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (119, 9, NOW() - INTERVAL 126455 MINUTE, NULL, 0.00, 'Villa 12, Marina 5', 'El Alamein', 'Egypt', 'Omar Shawky', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (119, 9, 2, 110.00), (119, 25, 2, 65.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (120, 13, NOW() - INTERVAL 125443 MINUTE, NULL, 0.00, '27 El Horreya Rd', 'Tanta', 'Egypt', 'Mostafa Ragab', '0005');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (120, 3, 2, 165.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (121, 11, NOW() - INTERVAL 124030 MINUTE, NULL, 0.00, '56 Corniche El Nil, Maadi', 'Cairo', 'Egypt', 'Ahmed Tarek', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (121, 13, 1, 520.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (122, 18, NOW() - INTERVAL 123053 MINUTE, NULL, 0.00, '5 El Bahr St', 'Mansoura', 'Egypt', 'Dina Wahba', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (122, 23, 4, 60.00), (122, 20, 2, 120.00), (122, 22, 3, 95.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (123, 8, NOW() - INTERVAL 121755 MINUTE, NULL, 0.00, '18 El Thawra St, Heliopolis', 'Cairo', 'Egypt', 'Mariam Adel', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (123, 24, 2, 70.00), (123, 25, 1, 65.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (124, 7, NOW() - INTERVAL 120699 MINUTE, NULL, 0.00, '7 Gamal Abdel Nasser Rd, Miami', 'Alexandria', 'Egypt', 'Hana Fawzy', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (124, 2, 2, 145.00), (124, 24, 2, 70.00), (124, 20, 1, 120.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (125, 8, NOW() - INTERVAL 119393 MINUTE, NULL, 0.00, '18 El Thawra St, Heliopolis', 'Cairo', 'Egypt', 'Mariam Adel', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (125, 23, 2, 60.00), (125, 21, 2, 75.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (126, 3, NOW() - INTERVAL 118146 MINUTE, NULL, 0.00, 'Smouha, 14 Victor Emmanuel St', 'Alexandria', 'Egypt', 'Salma Nabil', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (126, 10, 3, 95.00), (126, 12, 2, 125.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (127, 4, NOW() - INTERVAL 117131 MINUTE, 4, 74.00, '22 Fouad St, Raml Station', 'Alexandria', 'Egypt', 'Youssef Kamal', '0005');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (127, 4, 2, 130.00), (127, 14, 3, 110.00), (127, 5, 1, 150.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (128, 13, NOW() - INTERVAL 115845 MINUTE, NULL, 0.00, '27 El Horreya Rd', 'Tanta', 'Egypt', 'Mostafa Ragab', '4444');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (128, 25, 2, 65.00), (128, 14, 2, 110.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (129, 6, NOW() - INTERVAL 114815 MINUTE, NULL, 0.00, '41 Abbas El Akkad St, Nasr City', 'Cairo', 'Egypt', 'Karim Mostafa', '4444');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (129, 5, 1, 150.00), (129, 9, 1, 110.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (130, 17, NOW() - INTERVAL 113664 MINUTE, NULL, 0.00, '30 Abu Qir St, Cleopatra', 'Alexandria', 'Egypt', 'Tamer Lotfy', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (130, 26, 3, 280.00), (130, 7, 1, 120.00), (130, 20, 3, 120.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (131, 14, NOW() - INTERVAL 112308 MINUTE, NULL, 0.00, 'Building 4, Hay El Ashgar, October', '6th of October', 'Egypt', 'Yasmin Galal', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (131, 26, 4, 280.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (132, 7, NOW() - INTERVAL 111269 MINUTE, NULL, 0.00, '7 Gamal Abdel Nasser Rd, Miami', 'Alexandria', 'Egypt', 'Hana Fawzy', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (132, 7, 1, 120.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (132, 7);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (133, 7, NOW() - INTERVAL 109997 MINUTE, NULL, 0.00, '7 Gamal Abdel Nasser Rd, Miami', 'Alexandria', 'Egypt', 'Hana Fawzy', '4444');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (133, 4, 2, 130.00), (133, 19, 3, 65.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (134, 7, NOW() - INTERVAL 108818 MINUTE, NULL, 0.00, '7 Gamal Abdel Nasser Rd, Miami', 'Alexandria', 'Egypt', 'Hana Fawzy', '0005');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (134, 12, 2, 125.00), (134, 9, 3, 110.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (135, 4, NOW() - INTERVAL 107676 MINUTE, NULL, 0.00, '22 Fouad St, Raml Station', 'Alexandria', 'Egypt', 'Youssef Kamal', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (135, 8, 1, 135.00), (135, 17, 1, 125.00), (135, 23, 2, 60.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (136, 7, NOW() - INTERVAL 106530 MINUTE, NULL, 0.00, '7 Gamal Abdel Nasser Rd, Miami', 'Alexandria', 'Egypt', 'Hana Fawzy', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (136, 20, 1, 120.00), (136, 23, 1, 60.00), (136, 10, 2, 95.00), (136, 17, 1, 125.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (136, 10);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (137, 6, NOW() - INTERVAL 105402 MINUTE, 2, 54.00, '41 Abbas El Akkad St, Nasr City', 'Cairo', 'Egypt', 'Karim Mostafa', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (137, 8, 2, 135.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (138, 5, NOW() - INTERVAL 104174 MINUTE, 2, 114.00, '9 Road 233, Degla', 'Cairo', 'Egypt', 'Nour El-Sayed', '0005');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (138, 11, 2, 155.00), (138, 8, 1, 135.00), (138, 12, 1, 125.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (139, 6, NOW() - INTERVAL 103035 MINUTE, NULL, 0.00, '41 Abbas El Akkad St, Nasr City', 'Cairo', 'Egypt', 'Karim Mostafa', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (139, 25, 2, 65.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (140, 11, NOW() - INTERVAL 102046 MINUTE, 2, 86.00, '56 Corniche El Nil, Maadi', 'Cairo', 'Egypt', 'Ahmed Tarek', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (140, 4, 1, 130.00), (140, 5, 2, 150.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (141, 8, NOW() - INTERVAL 100917 MINUTE, NULL, 0.00, '18 El Thawra St, Heliopolis', 'Cairo', 'Egypt', 'Mariam Adel', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (141, 2, 1, 145.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (142, 3, NOW() - INTERVAL 99726 MINUTE, NULL, 0.00, 'Smouha, 14 Victor Emmanuel St', 'Alexandria', 'Egypt', 'Salma Nabil', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (142, 12, 1, 125.00), (142, 18, 2, 110.00), (142, 11, 1, 155.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (143, 14, NOW() - INTERVAL 98502 MINUTE, NULL, 0.00, 'Building 4, Hay El Ashgar, October', '6th of October', 'Egypt', 'Yasmin Galal', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (143, 7, 2, 120.00), (143, 23, 3, 60.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (143, 7);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (144, 9, NOW() - INTERVAL 97519 MINUTE, NULL, 0.00, 'Villa 12, Marina 5', 'El Alamein', 'Egypt', 'Omar Shawky', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (144, 26, 3, 280.00), (144, 12, 1, 125.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (145, 18, NOW() - INTERVAL 96300 MINUTE, NULL, 0.00, '5 El Bahr St', 'Mansoura', 'Egypt', 'Dina Wahba', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (145, 20, 3, 120.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (146, 5, NOW() - INTERVAL 95225 MINUTE, NULL, 0.00, '9 Road 233, Degla', 'Cairo', 'Egypt', 'Nour El-Sayed', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (146, 2, 2, 145.00), (146, 27, 2, 60.00), (146, 26, 2, 280.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (147, 3, NOW() - INTERVAL 93831 MINUTE, 2, 68.00, 'Smouha, 14 Victor Emmanuel St', 'Alexandria', 'Egypt', 'Salma Nabil', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (147, 15, 2, 115.00), (147, 22, 3, 95.00), (147, 9, 1, 110.00), (147, 26, 3, 280.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (148, 5, NOW() - INTERVAL 92758 MINUTE, NULL, 0.00, '9 Road 233, Degla', 'Cairo', 'Egypt', 'Nour El-Sayed', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (148, 19, 2, 65.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (149, 9, NOW() - INTERVAL 91636 MINUTE, NULL, 0.00, 'Villa 12, Marina 5', 'El Alamein', 'Egypt', 'Omar Shawky', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (149, 9, 2, 110.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (150, 6, NOW() - INTERVAL 90607 MINUTE, 2, 66.00, '41 Abbas El Akkad St, Nasr City', 'Cairo', 'Egypt', 'Karim Mostafa', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (150, 3, 2, 165.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (151, 16, NOW() - INTERVAL 89354 MINUTE, NULL, 0.00, '8 El Nasr St, Sheraton', 'Hurghada', 'Egypt', 'Rana Khaled', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (151, 9, 1, 110.00), (151, 8, 2, 135.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (152, 3, NOW() - INTERVAL 88245 MINUTE, NULL, 0.00, 'Smouha, 14 Victor Emmanuel St', 'Alexandria', 'Egypt', 'Salma Nabil', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (152, 27, 2, 60.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (153, 5, NOW() - INTERVAL 87087 MINUTE, NULL, 0.00, '9 Road 233, Degla', 'Cairo', 'Egypt', 'Nour El-Sayed', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (153, 11, 2, 155.00), (153, 7, 1, 120.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (153, 11);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (154, 5, NOW() - INTERVAL 86063 MINUTE, 2, 44.00, '9 Road 233, Degla', 'Cairo', 'Egypt', 'Nour El-Sayed', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (154, 14, 2, 110.00), (154, 26, 2, 280.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (155, 10, NOW() - INTERVAL 84776 MINUTE, 4, 33.00, '3 Saad Zaghloul Sq', 'Alexandria', 'Egypt', 'Laila Ibrahim', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (155, 20, 1, 120.00), (155, 24, 3, 70.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (156, 6, NOW() - INTERVAL 83895 MINUTE, NULL, 0.00, '41 Abbas El Akkad St, Nasr City', 'Cairo', 'Egypt', 'Karim Mostafa', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (156, 22, 3, 95.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (157, 8, NOW() - INTERVAL 82598 MINUTE, 3, 60.00, '18 El Thawra St, Heliopolis', 'Cairo', 'Egypt', 'Mariam Adel', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (157, 22, 2, 95.00), (157, 23, 1, 60.00), (157, 21, 2, 75.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (158, 17, NOW() - INTERVAL 81515 MINUTE, NULL, 0.00, '30 Abu Qir St, Cleopatra', 'Alexandria', 'Egypt', 'Tamer Lotfy', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (158, 24, 3, 70.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (159, 13, NOW() - INTERVAL 80522 MINUTE, 3, 69.00, '27 El Horreya Rd', 'Tanta', 'Egypt', 'Mostafa Ragab', '4444');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (159, 14, 2, 110.00), (159, 20, 2, 120.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (160, 16, NOW() - INTERVAL 79335 MINUTE, NULL, 0.00, '8 El Nasr St, Sheraton', 'Hurghada', 'Egypt', 'Rana Khaled', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (160, 27, 2, 60.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (161, 7, NOW() - INTERVAL 78295 MINUTE, 2, 38.00, '7 Gamal Abdel Nasser Rd, Miami', 'Alexandria', 'Egypt', 'Hana Fawzy', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (161, 10, 2, 95.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (162, 17, NOW() - INTERVAL 77167 MINUTE, NULL, 0.00, '30 Abu Qir St, Cleopatra', 'Alexandria', 'Egypt', 'Tamer Lotfy', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (162, 27, 3, 60.00), (162, 12, 2, 125.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (162, 12);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (163, 4, NOW() - INTERVAL 75916 MINUTE, NULL, 0.00, '22 Fouad St, Raml Station', 'Alexandria', 'Egypt', 'Youssef Kamal', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (163, 23, 3, 60.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (164, 11, NOW() - INTERVAL 75001 MINUTE, NULL, 0.00, '56 Corniche El Nil, Maadi', 'Cairo', 'Egypt', 'Ahmed Tarek', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (164, 20, 2, 120.00), (164, 8, 2, 135.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (164, 8);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (165, 3, NOW() - INTERVAL 73846 MINUTE, NULL, 0.00, 'Smouha, 14 Victor Emmanuel St', 'Alexandria', 'Egypt', 'Salma Nabil', '0005');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (165, 10, 2, 95.00), (165, 3, 1, 165.00), (165, 16, 1, 115.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (165, 10);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (166, 9, NOW() - INTERVAL 72812 MINUTE, NULL, 0.00, 'Villa 12, Marina 5', 'El Alamein', 'Egypt', 'Omar Shawky', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (166, 9, 1, 110.00), (166, 22, 1, 95.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (167, 13, NOW() - INTERVAL 71611 MINUTE, NULL, 0.00, '27 El Horreya Rd', 'Tanta', 'Egypt', 'Mostafa Ragab', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (167, 12, 2, 125.00), (167, 3, 1, 165.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (168, 7, NOW() - INTERVAL 70442 MINUTE, NULL, 0.00, '7 Gamal Abdel Nasser Rd, Miami', 'Alexandria', 'Egypt', 'Hana Fawzy', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (168, 20, 1, 120.00), (168, 27, 1, 60.00), (168, 24, 1, 70.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (169, 5, NOW() - INTERVAL 69413 MINUTE, NULL, 0.00, '9 Road 233, Degla', 'Cairo', 'Egypt', 'Nour El-Sayed', '4444');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (169, 24, 3, 70.00), (169, 21, 2, 75.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (170, 11, NOW() - INTERVAL 68194 MINUTE, NULL, 0.00, '56 Corniche El Nil, Maadi', 'Cairo', 'Egypt', 'Ahmed Tarek', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (170, 27, 1, 60.00), (170, 3, 2, 165.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (171, 7, NOW() - INTERVAL 67260 MINUTE, NULL, 0.00, '7 Gamal Abdel Nasser Rd, Miami', 'Alexandria', 'Egypt', 'Hana Fawzy', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (171, 19, 1, 65.00), (171, 25, 1, 65.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (172, 14, NOW() - INTERVAL 66081 MINUTE, NULL, 0.00, 'Building 4, Hay El Ashgar, October', '6th of October', 'Egypt', 'Yasmin Galal', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (172, 5, 2, 150.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (173, 11, NOW() - INTERVAL 65035 MINUTE, NULL, 0.00, '56 Corniche El Nil, Maadi', 'Cairo', 'Egypt', 'Ahmed Tarek', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (173, 2, 1, 145.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (174, 4, NOW() - INTERVAL 63953 MINUTE, 2, 84.00, '22 Fouad St, Raml Station', 'Alexandria', 'Egypt', 'Youssef Kamal', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (174, 2, 1, 145.00), (174, 17, 1, 125.00), (174, 5, 1, 150.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (175, 17, NOW() - INTERVAL 62923 MINUTE, 2, 131.00, '30 Abu Qir St, Cleopatra', 'Alexandria', 'Egypt', 'Tamer Lotfy', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (175, 13, 1, 520.00), (175, 25, 3, 65.00), (175, 8, 1, 135.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (176, 3, NOW() - INTERVAL 61874 MINUTE, NULL, 0.00, 'Smouha, 14 Victor Emmanuel St', 'Alexandria', 'Egypt', 'Salma Nabil', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (176, 21, 1, 75.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (177, 5, NOW() - INTERVAL 60795 MINUTE, 3, 80.25, '9 Road 233, Degla', 'Cairo', 'Egypt', 'Nour El-Sayed', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (177, 20, 1, 120.00), (177, 22, 3, 95.00), (177, 25, 2, 65.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (178, 5, NOW() - INTERVAL 59514 MINUTE, NULL, 0.00, '9 Road 233, Degla', 'Cairo', 'Egypt', 'Nour El-Sayed', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (178, 10, 1, 95.00), (178, 9, 1, 110.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (179, 4, NOW() - INTERVAL 58434 MINUTE, NULL, 0.00, '22 Fouad St, Raml Station', 'Alexandria', 'Egypt', 'Youssef Kamal', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (179, 18, 2, 110.00), (179, 4, 1, 130.00), (179, 10, 1, 95.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (179, 10);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (180, 6, NOW() - INTERVAL 57563 MINUTE, NULL, 0.00, '41 Abbas El Akkad St, Nasr City', 'Cairo', 'Egypt', 'Karim Mostafa', '0005');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (180, 15, 2, 115.00), (180, 12, 1, 125.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (180, 12);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (181, 11, NOW() - INTERVAL 56295 MINUTE, NULL, 0.00, '56 Corniche El Nil, Maadi', 'Cairo', 'Egypt', 'Ahmed Tarek', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (181, 26, 3, 280.00), (181, 8, 1, 135.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (181, 8);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (182, 12, NOW() - INTERVAL 55290 MINUTE, NULL, 0.00, '10 El Gaish Rd, Sidi Bishr', 'Alexandria', 'Egypt', 'Farida Hassan', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (182, 21, 3, 75.00), (182, 18, 1, 110.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (183, 3, NOW() - INTERVAL 54239 MINUTE, NULL, 0.00, 'Smouha, 14 Victor Emmanuel St', 'Alexandria', 'Egypt', 'Salma Nabil', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (183, 20, 2, 120.00), (183, 10, 1, 95.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (184, 17, NOW() - INTERVAL 53356 MINUTE, NULL, 0.00, '30 Abu Qir St, Cleopatra', 'Alexandria', 'Egypt', 'Tamer Lotfy', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (184, 25, 3, 65.00), (184, 12, 2, 125.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (185, 18, NOW() - INTERVAL 52149 MINUTE, NULL, 0.00, '5 El Bahr St', 'Mansoura', 'Egypt', 'Dina Wahba', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (185, 9, 2, 110.00), (185, 14, 2, 110.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (185, 9);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (186, 10, NOW() - INTERVAL 51005 MINUTE, NULL, 0.00, '3 Saad Zaghloul Sq', 'Alexandria', 'Egypt', 'Laila Ibrahim', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (186, 14, 2, 110.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (187, 4, NOW() - INTERVAL 49996 MINUTE, 3, 66.00, '22 Fouad St, Raml Station', 'Alexandria', 'Egypt', 'Youssef Kamal', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (187, 27, 1, 60.00), (187, 10, 4, 95.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (188, 3, NOW() - INTERVAL 48964 MINUTE, NULL, 0.00, 'Smouha, 14 Victor Emmanuel St', 'Alexandria', 'Egypt', 'Salma Nabil', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (188, 22, 3, 95.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (189, 5, NOW() - INTERVAL 47977 MINUTE, NULL, 0.00, '9 Road 233, Degla', 'Cairo', 'Egypt', 'Nour El-Sayed', '0005');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (189, 20, 2, 120.00), (189, 27, 1, 60.00), (189, 21, 3, 75.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (190, 5, NOW() - INTERVAL 46851 MINUTE, 2, 230.00, '9 Road 233, Degla', 'Cairo', 'Egypt', 'Nour El-Sayed', '4444');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (190, 1, 1, 1150.00), (190, 26, 1, 280.00), (190, 22, 1, 95.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (191, 8, NOW() - INTERVAL 45885 MINUTE, 2, 282.00, '18 El Thawra St, Heliopolis', 'Cairo', 'Egypt', 'Mariam Adel', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (191, 1, 1, 1150.00), (191, 24, 1, 70.00), (191, 4, 2, 130.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (192, 4, NOW() - INTERVAL 44787 MINUTE, NULL, 0.00, '22 Fouad St, Raml Station', 'Alexandria', 'Egypt', 'Youssef Kamal', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (192, 27, 2, 60.00), (192, 21, 3, 75.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (193, 6, NOW() - INTERVAL 43763 MINUTE, NULL, 0.00, '41 Abbas El Akkad St, Nasr City', 'Cairo', 'Egypt', 'Karim Mostafa', '0005');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (193, 19, 2, 65.00), (193, 25, 3, 65.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (194, 12, NOW() - INTERVAL 42714 MINUTE, NULL, 0.00, '10 El Gaish Rd, Sidi Bishr', 'Alexandria', 'Egypt', 'Farida Hassan', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (194, 19, 3, 65.00), (194, 21, 1, 75.00), (194, 27, 3, 60.00), (194, 5, 1, 150.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (195, 17, NOW() - INTERVAL 41861 MINUTE, NULL, 0.00, '30 Abu Qir St, Cleopatra', 'Alexandria', 'Egypt', 'Tamer Lotfy', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (195, 24, 3, 70.00), (195, 20, 2, 120.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (196, 15, NOW() - INTERVAL 40810 MINUTE, 2, 54.00, '15 Port Said St', 'Port Said', 'Egypt', 'Ali Samir', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (196, 8, 2, 135.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (197, 5, NOW() - INTERVAL 39747 MINUTE, NULL, 0.00, '9 Road 233, Degla', 'Cairo', 'Egypt', 'Nour El-Sayed', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (197, 8, 2, 135.00), (197, 3, 2, 165.00), (197, 26, 1, 280.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (197, 8);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (198, 4, NOW() - INTERVAL 38673 MINUTE, NULL, 0.00, '22 Fouad St, Raml Station', 'Alexandria', 'Egypt', 'Youssef Kamal', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (198, 20, 2, 120.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (199, 11, NOW() - INTERVAL 37590 MINUTE, NULL, 0.00, '56 Corniche El Nil, Maadi', 'Cairo', 'Egypt', 'Ahmed Tarek', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (199, 20, 3, 120.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (200, 4, NOW() - INTERVAL 36658 MINUTE, NULL, 0.00, '22 Fouad St, Raml Station', 'Alexandria', 'Egypt', 'Youssef Kamal', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (200, 17, 1, 125.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (201, 10, NOW() - INTERVAL 35577 MINUTE, NULL, 0.00, '3 Saad Zaghloul Sq', 'Alexandria', 'Egypt', 'Laila Ibrahim', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (201, 9, 2, 110.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (201, 9);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (202, 12, NOW() - INTERVAL 34723 MINUTE, 3, 429.00, '10 El Gaish Rd, Sidi Bishr', 'Alexandria', 'Egypt', 'Farida Hassan', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (202, 1, 2, 1150.00), (202, 26, 2, 280.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (203, 9, NOW() - INTERVAL 33833 MINUTE, 3, 68.25, 'Villa 12, Marina 5', 'El Alamein', 'Egypt', 'Omar Shawky', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (203, 4, 2, 130.00), (203, 19, 3, 65.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (204, 14, NOW() - INTERVAL 32675 MINUTE, 3, 72.00, 'Building 4, Hay El Ashgar, October', '6th of October', 'Egypt', 'Yasmin Galal', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (204, 12, 2, 125.00), (204, 15, 2, 115.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (205, 11, NOW() - INTERVAL 31845 MINUTE, NULL, 0.00, '56 Corniche El Nil, Maadi', 'Cairo', 'Egypt', 'Ahmed Tarek', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (205, 10, 1, 95.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (206, 12, NOW() - INTERVAL 30831 MINUTE, NULL, 0.00, '10 El Gaish Rd, Sidi Bishr', 'Alexandria', 'Egypt', 'Farida Hassan', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (206, 18, 1, 110.00), (206, 7, 1, 120.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (206, 7);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (207, 10, NOW() - INTERVAL 29662 MINUTE, NULL, 0.00, '3 Saad Zaghloul Sq', 'Alexandria', 'Egypt', 'Laila Ibrahim', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (207, 3, 1, 165.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (208, 14, NOW() - INTERVAL 28755 MINUTE, NULL, 0.00, 'Building 4, Hay El Ashgar, October', '6th of October', 'Egypt', 'Yasmin Galal', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (208, 12, 2, 125.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (209, 6, NOW() - INTERVAL 27844 MINUTE, 3, 114.00, '41 Abbas El Akkad St, Nasr City', 'Cairo', 'Egypt', 'Karim Mostafa', '0005');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (209, 5, 1, 150.00), (209, 26, 1, 280.00), (209, 3, 2, 165.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (210, 6, NOW() - INTERVAL 26872 MINUTE, 2, 66.00, '41 Abbas El Akkad St, Nasr City', 'Cairo', 'Egypt', 'Karim Mostafa', '4444');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (210, 3, 2, 165.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (211, 10, NOW() - INTERVAL 26037 MINUTE, NULL, 0.00, '3 Saad Zaghloul Sq', 'Alexandria', 'Egypt', 'Laila Ibrahim', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (211, 23, 1, 60.00), (211, 7, 2, 120.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (212, 7, NOW() - INTERVAL 24927 MINUTE, NULL, 0.00, '7 Gamal Abdel Nasser Rd, Miami', 'Alexandria', 'Egypt', 'Hana Fawzy', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (212, 24, 3, 70.00), (212, 9, 2, 110.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (213, 17, NOW() - INTERVAL 23924 MINUTE, NULL, 0.00, '30 Abu Qir St, Cleopatra', 'Alexandria', 'Egypt', 'Tamer Lotfy', '4444');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (213, 10, 1, 95.00), (213, 24, 2, 70.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (214, 14, NOW() - INTERVAL 23102 MINUTE, NULL, 0.00, 'Building 4, Hay El Ashgar, October', '6th of October', 'Egypt', 'Yasmin Galal', '4444');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (214, 20, 1, 120.00), (214, 21, 3, 75.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (215, 3, NOW() - INTERVAL 22004 MINUTE, 3, 68.25, 'Smouha, 14 Victor Emmanuel St', 'Alexandria', 'Egypt', 'Salma Nabil', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (215, 12, 1, 125.00), (215, 9, 2, 110.00), (215, 18, 1, 110.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (216, 8, NOW() - INTERVAL 21239 MINUTE, 2, 230.00, '18 El Thawra St, Heliopolis', 'Cairo', 'Egypt', 'Mariam Adel', '4444');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (216, 1, 1, 1150.00), (216, 20, 2, 120.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (217, 7, NOW() - INTERVAL 20246 MINUTE, NULL, 0.00, '7 Gamal Abdel Nasser Rd, Miami', 'Alexandria', 'Egypt', 'Hana Fawzy', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (217, 11, 2, 155.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (218, 10, NOW() - INTERVAL 19184 MINUTE, 3, 162.00, '3 Saad Zaghloul Sq', 'Alexandria', 'Egypt', 'Laila Ibrahim', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (218, 20, 2, 120.00), (218, 26, 3, 280.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (219, 7, NOW() - INTERVAL 18355 MINUTE, NULL, 0.00, '7 Gamal Abdel Nasser Rd, Miami', 'Alexandria', 'Egypt', 'Hana Fawzy', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (219, 25, 4, 65.00), (219, 8, 1, 135.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (219, 8);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (220, 13, NOW() - INTERVAL 17536 MINUTE, NULL, 0.00, '27 El Horreya Rd', 'Tanta', 'Egypt', 'Mostafa Ragab', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (220, 12, 3, 125.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (220, 12);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (221, 8, NOW() - INTERVAL 16646 MINUTE, NULL, 0.00, '18 El Thawra St, Heliopolis', 'Cairo', 'Egypt', 'Mariam Adel', '0005');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (221, 11, 2, 155.00), (221, 7, 1, 120.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (222, 16, NOW() - INTERVAL 15751 MINUTE, 2, 33.00, '8 El Nasr St, Sheraton', 'Hurghada', 'Egypt', 'Rana Khaled', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (222, 3, 1, 165.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (223, 9, NOW() - INTERVAL 14784 MINUTE, NULL, 0.00, 'Villa 12, Marina 5', 'El Alamein', 'Egypt', 'Omar Shawky', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (223, 19, 1, 65.00), (223, 17, 2, 125.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (224, 13, NOW() - INTERVAL 13862 MINUTE, NULL, 0.00, '27 El Horreya Rd', 'Tanta', 'Egypt', 'Mostafa Ragab', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (224, 9, 1, 110.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (225, 6, NOW() - INTERVAL 12897 MINUTE, NULL, 0.00, '41 Abbas El Akkad St, Nasr City', 'Cairo', 'Egypt', 'Karim Mostafa', '0005');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (225, 15, 2, 115.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (226, 15, NOW() - INTERVAL 12253 MINUTE, NULL, 0.00, '15 Port Said St', 'Port Said', 'Egypt', 'Ali Samir', '4444');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (226, 14, 2, 110.00), (226, 21, 2, 75.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (227, 18, NOW() - INTERVAL 11202 MINUTE, 2, 172.00, '5 El Bahr St', 'Mansoura', 'Egypt', 'Dina Wahba', '5100');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (227, 7, 1, 120.00), (227, 9, 2, 110.00), (227, 13, 1, 520.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (228, 4, NOW() - INTERVAL 10313 MINUTE, NULL, 0.00, '22 Fouad St, Raml Station', 'Alexandria', 'Egypt', 'Youssef Kamal', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (228, 3, 1, 165.00), (228, 16, 2, 115.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (229, 7, NOW() - INTERVAL 9516 MINUTE, 2, 51.00, '7 Gamal Abdel Nasser Rd, Miami', 'Alexandria', 'Egypt', 'Hana Fawzy', '4444');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (229, 2, 1, 145.00), (229, 23, 3, 60.00), (229, 14, 1, 110.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (230, 6, NOW() - INTERVAL 8751 MINUTE, NULL, 0.00, '41 Abbas El Akkad St, Nasr City', 'Cairo', 'Egypt', 'Karim Mostafa', '1881');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (230, 3, 1, 165.00), (230, 12, 2, 125.00), (230, 5, 1, 150.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (230, 12);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (231, 15, NOW() - INTERVAL 7959 MINUTE, 3, 69.00, '15 Port Said St', 'Port Said', 'Egypt', 'Ali Samir', '4444');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (231, 18, 2, 110.00), (231, 20, 2, 120.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (232, 10, NOW() - INTERVAL 7096 MINUTE, 2, 60.00, '3 Saad Zaghloul Sq', 'Alexandria', 'Egypt', 'Laila Ibrahim', '4444');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (232, 5, 2, 150.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (233, 9, NOW() - INTERVAL 6288 MINUTE, NULL, 0.00, 'Villa 12, Marina 5', 'El Alamein', 'Egypt', 'Omar Shawky', '9050');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (233, 20, 3, 120.00), (233, 27, 3, 60.00), (233, 19, 1, 65.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (234, 3, NOW() - INTERVAL 5619 MINUTE, 2, 30.00, 'Smouha, 14 Victor Emmanuel St', 'Alexandria', 'Egypt', 'Salma Nabil', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (234, 5, 1, 150.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (235, 11, NOW() - INTERVAL 4861 MINUTE, NULL, 0.00, '56 Corniche El Nil, Maadi', 'Cairo', 'Egypt', 'Ahmed Tarek', '7613');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (235, 2, 1, 145.00), (235, 22, 3, 95.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (236, 18, NOW() - INTERVAL 4031 MINUTE, 3, 117.00, '5 El Bahr St', 'Mansoura', 'Egypt', 'Dina Wahba', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (236, 6, 1, 780.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (237, 14, NOW() - INTERVAL 520 MINUTE, NULL, 0.00, 'Building 4, Hay El Ashgar, October', '6th of October', 'Egypt', 'Yasmin Galal', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (237, 4, 2, 130.00), (237, 9, 2, 110.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (237, 9);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (238, 4, NOW() - INTERVAL 426 MINUTE, NULL, 0.00, '22 Fouad St, Raml Station', 'Alexandria', 'Egypt', 'Youssef Kamal', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (238, 7, 1, 120.00), (238, 14, 2, 110.00), (238, 2, 1, 145.00);
INSERT INTO loyalty_reward (order_id, product_id) VALUES (238, 7);   -- free coffee from the loyalty card (T12)
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (239, 8, NOW() - INTERVAL 290 MINUTE, NULL, 0.00, '18 El Thawra St, Heliopolis', 'Cairo', 'Egypt', 'Mariam Adel', '4242');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (239, 26, 1, 280.00);
INSERT INTO customer_order (order_id, customer_id, placed_at, promo_id, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4) VALUES (240, 4, NOW() - INTERVAL 212 MINUTE, NULL, 0.00, '22 Fouad St, Raml Station', 'Alexandria', 'Egypt', 'Youssef Kamal', '3321');
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES (240, 20, 1, 120.00), (240, 15, 2, 115.00), (240, 27, 2, 60.00);

-- A supplier order an admin placed by hand (pending, waiting for delivery)
INSERT INTO supplier_order (product_id, quantity, status, placed_at, placed_by) VALUES (11, 16, 'pending', NOW() - INTERVAL 1640 MINUTE, 2);

-- Items waiting in some customers' carts
INSERT INTO cart_item (customer_id, product_id, quantity, added_at) VALUES
(3, 3, 1, NOW() - INTERVAL 518 MINUTE),
(3, 19, 2, NOW() - INTERVAL 192 MINUTE),
(4, 7, 2, NOW() - INTERVAL 439 MINUTE),
(6, 21, 1, NOW() - INTERVAL 564 MINUTE),
(6, 10, 1, NOW() - INTERVAL 281 MINUTE),
(10, 15, 1, NOW() - INTERVAL 275 MINUTE),
(8, 26, 1, NOW() - INTERVAL 294 MINUTE);
