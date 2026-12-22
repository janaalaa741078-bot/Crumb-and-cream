# Crumb & Cream: E-Commerce Order Processing System

Alexandria National University · Faculty of Engineering · Introduction to Database Systems · Fall 2026

**Live website:** https://crumb-cream-web-production.up.railway.app/  
**Full report:** [report.pdf](report.pdf)

Crumb & Cream is an online café in Egypt. It sells 28 products from 6 suppliers (a tea garden, a coffee roaster, a drinks lab, a juice press and two bakeries) in four categories: Matcha, Coffee, Smoothies, and Bakery & Chocolate Fudge. 16 of the products are ready drinks with a drink profile: served hot, iced, bottled or blended, with their size, milk, sweetness and caffeine.

Customers search and filter the menu, fill a cart, pay by card and collect **loyalty stamps**: every 5 orders earn a free coffee. Admins manage products, stock, supplier orders, promo codes, suppliers and reports, on a computer or a phone.

**Built with:** MySQL 8 · Node.js and Express · React and Vite

![Crumb & Cream home page](screenshots/01-home.jpg)

## Contents

1. [Team, roles and contributions](#team-roles-and-contributions)
2. [Features](#features)
3. [Entity–relationship diagram](#entityrelationship-diagram)
4. [Database design](#database-design)
5. [How to run it](#how-to-run-it)
6. [Test logins, card and promo codes](#test-logins-card-and-promo-codes)
7. [Project files](#project-files)
8. [Screenshots](#screenshots)

## Team, roles and contributions

| Member | ID | Role | What they did |
|---|---|---|---|
| Joudy Mohamed | 2304050 | Database design | ER diagram, relational schema and normalization; the tables, keys and CHECK constraints in `database_DDL.sql`; the four views; report sections 3–5 |
| Jana Alaa | 2304024 | Database logic and data | The 20 triggers, the `sp_checkout` transaction and the loyalty card rules; the report queries; the sample data in `database_DML.sql`; report sections 6–7 |
| Raneem Ahmad | 2304016 | Website and testing | The Express API and the React shop and admin dashboard; the opening film; putting the site online on Railway; the screenshots, this README and report sections 2, 8 and 9 |

## Features

T1–T13 are the [triggers](#triggers) listed under Database design.

| # | Requirement | In the website | In the database |
|---|---|---|---|
| A1 | Add and update products | Dashboard → Products → New product / Edit | `product`, `drink`, `product_spec` (one transaction); T1c |
| A2 | Track stock and reorder level | Dashboard → Stock | `v_product_stock`, T2 (no negative stock) |
| A3 | Place and confirm supplier orders | Dashboard → Supplier orders → New supplier order / Confirm | T3 auto-reorder, T4–T6 (confirm adds stock) |
| A4 | Promo codes | Dashboard → Promo codes; customers see live codes on Offers | `promo_code`, `promo_category`, `v_promo_usage`, T8b, T9 |
| A5 | Reports | Dashboard → Reports | Previous month, any day, top 5 customers, top 10 best sellers, revenue by category, pending orders, promo usage |
| C1 | Sign up, log in, log out, edit account | Sign up / Log in / Account | `account`, `customer`, T1, T1b; CHECK constraints on email, phone, city and name |
| C2 | Search and browse (customers and admins) | Menu: search box, and filters for category, served, milk, sweetness, caffeine free, supplier, price and in stock | Joins over `product`, `supplier`, `category`, `drink` |
| C3 | Shopping cart | Cart | `cart_item`, T7/T8 (stock and retired-product checks) |
| C4 | Checkout, payment and promo code | Checkout | `sp_checkout`: one transaction with row locks, T9, T10, T12 |
| C5 | Past orders | Orders | `v_order_total`; T11 (orders cannot be changed or deleted) |
| + | Loyalty card: 5 orders = a free coffee | Orders / Account / Cart / Offers / Checkout | `loyalty_reward`, `v_loyalty_card`, T12 (rules), T13 (cannot be changed or removed) |

## Entity–relationship diagram

![Entity-relationship diagram](ERD.png)

The diagram uses Chen notation: rectangles are entities, diamonds are relationships and ovals are attributes, with keys underlined. PRODUCT_SPEC is a weak entity (double rectangle) with its identifying relationship HAS_SPEC (double diamond). Dashed ovals are derived attributes, double lines show total participation, and 1, N and M give the cardinality ratio. It shows the 10 entities and 15 relationships behind the 14 tables and 18 foreign keys of `cafe_store`. The M:N relationships IN_CART, CONTAINS and APPLIES_TO become the tables `cart_item`, `order_item` and `promo_category`, and FREE_COFFEE becomes `loyalty_reward`. A larger version that stays sharp when zoomed is in [ERD.svg](ERD.svg), and the editable draw.io file is [ERD.drawio](ERD.drawio).

## Database design

The database `cafe_store` has **14 tables, 4 views, 20 triggers and 1 stored procedure**.

### Relational schema

Primary keys are in **bold**; → marks a foreign key.

- `account` (**account_id**, email, password_hash, role, first_name, last_name, created_at)
- `customer` (**customer_id** → account, phone, street, city, country)
- `supplier` (**supplier_id**, name, city, country, contact_name, email, phone, lead_days)
- `category` (**category_id**, name, description)
- `product` (**product_id**, name, supplier_id → supplier, category_id → category, calories, description, image_file, accent_hex, price, stock_qty, reorder_level, reorder_qty, is_active, created_at)
- `drink` (**product_id** → product, serving, size_ml, milk, sweetness, caffeine_mg)
- `product_spec` (**product_id** → product, **label**, value)
- `supplier_order` (**supplier_order_id**, product_id → product, quantity, status, placed_at, placed_by → account, resolved_at, resolved_by → account)
- `promo_code` (**promo_id**, code, description, discount_type, discount_value, min_order_total, max_uses, one_per_customer, first_order_only, starts_at, ends_at, is_active, created_by → account, created_at)
- `promo_category` (**promo_id** → promo_code, **category_id** → category)
- `cart_item` (**customer_id** → customer, **product_id** → product, quantity, added_at)
- `customer_order` (**order_id**, customer_id → customer, placed_at, promo_id → promo_code, discount_amount, ship_street, ship_city, ship_country, card_holder, card_last4)
- `order_item` (**order_id** → customer_order, **product_id** → product, quantity, unit_price)
- `loyalty_reward` (**order_id**, product_id; (order_id, product_id) → order_item)

### Normalization

All tables are in 3NF, and also in BCNF.

- **1NF:** lists (specifications, promo categories) are split into `product_spec` and `promo_category`.
- **2NF:** order facts, product facts and order-line facts are in separate tables, so nothing depends on only part of a key.
- **3NF:** supplier, category, customer and promo details have their own tables, so there are no transitive dependencies. Loyalty stamps are not stored at all: `v_loyalty_card` counts them from the orders.

The step-by-step explanation is in section 5 of [report.pdf](report.pdf).

### Constraints and transactions

- **Constraints:** primary, foreign, unique and CHECK constraints keep values valid inside MySQL.
- **Triggers:** they stop negative stock, reorder automatically, add stock on delivery, enforce promo and loyalty rules and freeze placed orders.
- **Checkout:** `sp_checkout` writes the whole order or nothing, and locks rows so two customers cannot buy the last item and one free coffee cannot be spent twice.
- **Other transactions:** sign-up, account changes and product editing are also all-or-nothing.

### Triggers

| # | Rule |
|---|---|
| T1, T1b, T1c | Only customer accounts have a customer profile, an account cannot switch role, and a bakery item cannot have drink details |
| T2 | Stock never goes below zero |
| T3 | A sale that takes stock below the reorder level places a supplier order automatically |
| T4, T5 | One pending supplier order per product; it can be confirmed or cancelled once, by an admin |
| T6 | Confirming a supplier order adds its units to stock |
| T7, T8 | The cart cannot hold more than the stock, or a retired product |
| T8b | Only an admin can create a promo code |
| T9 | A promo code must be active, inside its dates, under its usage limit and allowed for that customer |
| T10 | Each order line takes its units out of stock |
| T11 | Placed orders and their lines cannot be changed or deleted |
| T12 | A free coffee needs 5 stamps, must be a coffee drink, cannot be used with a promo code, and only goes on the newest order |
| T13 | A free coffee that was taken cannot be changed or removed |

### Views

| View | What it gives |
|---|---|
| `v_order_total` | Items, subtotal, promo discount, free coffee value and total of each order |
| `v_loyalty_card` | Each customer's orders, stamps, and free coffees earned, used and waiting |
| `v_product_stock` | Stock and status of each product (out, low or ok) and any pending supplier order |
| `v_promo_usage` | Times used, customers, discount given and revenue of each promo code |

## How to run it

You need **MySQL 8.0.16 or newer** (older versions do not enforce CHECK constraints) and **Node.js 18 or newer**, which includes npm. Tested on MySQL 8.0.46 and Node.js 24.

**On Windows, the easy way:** see `START HERE.txt`. `1 - Run on this computer.bat` asks for your MySQL login once and starts the site; `2 - Put it online.bat` puts it on Railway; `3 - Add me as admin.bat` adds your own admin account. The steps below do the same by hand, on any system.

### 1. Create the database

Open a terminal in the project folder, the one with the `.sql` files. Run the DDL first, then the DML. Each command asks for your MySQL password.

Command Prompt, macOS or Linux:

```bash
mysql -u root -p < database_DDL.sql
mysql -u root -p cafe_store < database_DML.sql
```

Windows PowerShell:

```powershell
mysql -u root -p -e "source database_DDL.sql"
mysql -u root -p cafe_store -e "source database_DML.sql"
```

In MySQL Workbench, use **File → Open SQL Script** to open and run `database_DDL.sql`, then do the same with `database_DML.sql`.

If `mysql` is not found, use its full path, for example `"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"`.

> The DDL drops and recreates `cafe_store`, so running both files again resets the data. Use `root` or a user allowed to create triggers (with binary logging on, the MySQL 8 default, that needs the SUPER privilege).

You can also skip this step: if the website starts and finds no `cafe_store` database, it creates it from the same two files.

### 2. Connect the website

```bash
cd website
copy .env.example .env
```

On macOS or Linux use `cp .env.example .env`. Then open `.env` and put your MySQL password after `DB_PASSWORD=` (and change `DB_USER` if you don't use `root`).

### 3. Install and start

```bash
npm install
npm start
```

Open http://localhost:3030. Press `Ctrl + C` to stop. If the server cannot connect to MySQL, check step 1 and the login in `.env`.

### Other commands

Run these inside `website/`:

| Command | What it does |
|---|---|
| `npm run dev` | Starts the site with live reload at http://localhost:5210 |
| `npm run reset-db` | Resets the database to the sample data |
| `npm run add-admin` | Adds your own admin account |

### Order emails (optional)

To email admins about new orders, add a [Resend](https://resend.com) API key to `website/.env`. Without it, the site works the same and sends nothing.

```ini
RESEND_API_KEY=re_...
ORDER_EMAIL_TO=you@example.com
```

If `ORDER_EMAIL_TO` is empty, the email goes to every admin account.

## Test logins, card and promo codes

These logins are for your own copy, created from the two SQL files. The admin password on the live website may be different.

| Role | Email | Password |
|---|---|---|
| Admin | `admin@crumbandcream.test` | `Cream#Admin26` |
| Second admin | `omar.admin@crumbandcream.test` | `Cream#Admin26` |
| Customer with a free coffee waiting | `salma.nabil@gmail.com` | `Cream#2026` |
| Customer with two free coffees waiting | `mariam_adel@hotmail.com` | `Cream#2026` |

Every other sample customer in `database_DML.sql` also uses `Cream#2026`.

**Test card:** `4242 4242 4242 4242`, any future expiry date, any 3-digit code. The number is checked with the Luhn algorithm, and only the last 4 digits are stored.

| Promo code | Result |
|---|---|
| `FIRSTSIP10` | 10% off a first order (max 40 uses) |
| `MATCHA20` | 20% off matcha, coffee and smoothies (not bakery), minimum 150 EGP of those |
| `FUDGE15` | 15% off an order of 400 EGP or more, once per customer |
| `WINTER12` | Refused: not started yet |
| `EXPIRED10` | Refused: expired |

**Good to know when testing:**

- Sign up with a new account to see `FIRSTSIP10` accepted.
- Sign-up accepts only real email providers (Gmail, Yahoo, Outlook, Hotmail, iCloud and a few more, with a suggestion for typos such as `gmial.com`), an Egyptian mobile number such as `010 1234 5678`, and a city the store delivers to.
- **Loyalty card:** every order is a stamp, and 5 stamps earn a free coffee. At checkout, tick **Use my free coffee**: one unit of the priciest coffee drink in the cart becomes free. It can't be used with a promo code, and that order earns no stamp.
- The Cold Brew Espresso Bottle is sold out, and the Ceremonial Uji Matcha Tin and the Chocolate Fudge Cake Slice are low. The database has already placed supplier orders for all three (T3); confirm them under Dashboard → Supplier orders.

## Project files

| File or folder | What it is |
|---|---|
| `report.pdf` | Project report: features, ERD, schema, normalization, constraints, triggers, transactions, report queries, every screen, and team roles |
| `database_DDL.sql` | Creates the database, constraints, views, triggers and checkout procedure |
| `database_DML.sql` | Sample data: 6 suppliers, 4 categories, 28 products (16 drinks), 18 accounts, 240 past orders with 29 free coffees taken, and 5 promo codes |
| `ERD.png`, `ERD.svg`, `ERD.drawio` | Entity–relationship diagram (image, scalable version, editable draw.io file) |
| `screenshots/` | 41 screenshots of the website: 27 on a computer, 8 on a phone and 6 of the opening film |
| `website/client/` | React front end; product photos are in `website/client/public/menu/` |
| `website/server/` | Node.js + Express API |
| `website/shared/` | Validation rules used by the page and the server |
| `website/.env.example` | Template for the database settings |
| `START HERE.txt`, the `.bat` files, `scripts/` | Run the site on Windows or put it online with a double-click |

## Screenshots

### Shop and account

#### Home page
![Home page](screenshots/01-home.jpg)

#### Menu
![Menu](screenshots/02-shop.jpg)

#### Search
![Search results for matcha](screenshots/03-search.jpg)

#### Filters
![Filtered menu](screenshots/04-filter.jpg)

#### Product page
![Product page](screenshots/05-product.jpg)

#### Sold-out product
![Sold-out product](screenshots/06-sold-out.jpg)

#### Offers
![Offers and loyalty card](screenshots/07-offers.jpg)

#### Log in
![Log in](screenshots/08-login.jpg)

#### Sign up
![Sign up](screenshots/09-signup.jpg)

### Cart, checkout and orders

#### Cart
![Cart](screenshots/10-cart.jpg)

#### Refused promo code
![Refused promo code](screenshots/11-checkout-promo-refused.jpg)

#### Checkout
![Checkout](screenshots/12-checkout.jpg)

#### Order placed
![Order placed](screenshots/13-order-placed.jpg)

#### Account
![Account](screenshots/14-account.jpg)

#### Past orders and loyalty card
![Past orders with the loyalty card](screenshots/15-orders-loyalty-card.jpg)

#### Checkout with a free coffee
![Checkout with the free coffee](screenshots/16-checkout-free-coffee.jpg)

### Admin dashboard

#### Overview
![Admin overview](screenshots/17-admin-overview.jpg)

#### Products
![Products](screenshots/18-admin-products.jpg)

#### Edit a product
![Edit product](screenshots/19-admin-product-edit.jpg)

#### New product
![New product](screenshots/20-admin-product-new.jpg)

#### Stock
![Stock](screenshots/21-admin-stock.jpg)

#### Supplier orders
![Supplier orders](screenshots/22-admin-supplier-orders.jpg)

#### New supplier order
![New supplier order](screenshots/23-admin-supplier-order-new.jpg)

#### Promo codes
![Promo codes](screenshots/24-admin-promos.jpg)

#### New promo code
![New promo code](screenshots/25-admin-promo-new.jpg)

#### Reports
![Reports](screenshots/26-admin-reports.jpg)

#### Suppliers
![Suppliers](screenshots/27-admin-suppliers.jpg)

### On a phone

| Home | Menu | Product | Cart |
|---|---|---|---|
| ![Phone home](screenshots/28-phone-home.jpg) | ![Phone menu](screenshots/29-phone-shop.jpg) | ![Phone product](screenshots/30-phone-product.jpg) | ![Phone cart](screenshots/31-phone-cart.jpg) |

| Admin overview | Stock | Reports | Product editor |
|---|---|---|---|
| ![Phone overview](screenshots/32-phone-admin-overview.jpg) | ![Phone stock](screenshots/33-phone-admin-stock.jpg) | ![Phone reports](screenshots/34-phone-admin-reports.jpg) | ![Phone editor](screenshots/35-phone-admin-product-edit.jpg) |

### Opening animation

The film moves with the scroll and plays once per browser tab on the home page: a matcha is whisked, a coffee is poured, a plate comes out of the oven, and the last scene lets you pick your cup. Add `/#/?intro=1` to the site address to replay it.

#### Whisk
![Intro whisk](screenshots/36-intro-whisk.jpg)

#### Pour
![Intro pour](screenshots/37-intro-pour.jpg)

#### Bake
![Intro bake](screenshots/38-intro-bake.jpg)

#### Find your cup
![Intro find your cup](screenshots/39-intro-cup.jpg)

| Phone: whisk | Phone: pour |
|---|---|
| ![Phone intro whisk](screenshots/40-phone-intro-whisk.jpg) | ![Phone intro pour](screenshots/41-phone-intro-pour.jpg) |
