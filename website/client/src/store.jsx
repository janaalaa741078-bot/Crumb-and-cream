import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Search, ShoppingCart, User, LayoutDashboard, ArrowRight, Trash2, Tag, Lock, Check, ChevronDown, X, Menu,
  SlidersHorizontal, Plus, Truck, ShieldCheck, Sparkles, Package, LogOut, Receipt,
  Flame, Snowflake, Milk, CupSoda, Leaf, Coffee, Croissant, House, TicketPercent, Copy, Clock,
} from 'lucide-react';
import { api, money, fmtDate, fmtDateTime } from './api.js';
import { useApp, go, Link } from './app.jsx';
import { CITIES, COUNTRY, emailError, nameError, phoneError, streetError, cityError, passwordError, cardHolderError, expiryError } from '../../shared/rules.js';
import { SlidingNav, VisuallyHiddenHeading, Photo, Availability, Field, Stepper, Spinner, Empty, ErrorNote, Select, Sheet, Chips, storm, flood } from './ui.jsx';

const BAKERY = 'Bakery & Chocolate Fudge';
const SERVING_INFO = {
  Hot: { icon: Flame, tag: 'Steamed', text: 'Poured into a warm glass, with silky microfoam on top.' },
  Iced: { icon: Snowflake, tag: 'Over ice', text: 'Layered over plenty of ice. Stir before the first sip.' },
  Bottled: { icon: Milk, tag: 'Grab & go', text: 'Bottled the same morning. Keep it cold and shake it.' },
  Blended: { icon: CupSoda, tag: 'Whole fruit', text: 'Thick smoothies blended from fresh fruit, no syrups.' },
};
const CAT_ICON = { Matcha: Leaf, Coffee, Smoothies: CupSoda, [BAKERY]: Croissant };
const caffeineLevel = mg => (mg == null ? null : mg === 0 ? 'None' : mg < 90 ? 'Light' : mg < 160 ? 'Medium' : 'Strong');

/* Loyalty card: every 5 orders earn a free coffee (v_loyalty_card in the database). */
function useLoyalty(deps = []) {
  const { me } = useApp();
  const [card, setCard] = useState(null);
  useEffect(() => {
    if (me?.role !== 'customer') { setCard(null); return; }
    let current = true;
    api('/loyalty').then(data => { if (current) setCard(data); }).catch(() => { if (current) setCard(null); });
    return () => { current = false; };
  }, [me?.id, ...deps]);
  return card;
}

function LoyaltyCard({ card, compact }) {
  if (!card) return null;
  const per = card.per_reward;
  const ready = card.rewards_available;
  const left = per - card.stamps_on_card;
  const filled = ready > 0 && card.stamps_on_card === 0 ? per : card.stamps_on_card; // a full card waits to be used
  return (
    <section className={'loyalty glass-dark shine' + (compact ? ' compact' : '')} aria-label="Loyalty card">
      <div className="loy-head">
        <div>
          <span className="eyebrow">Loyalty card</span>
          <h3>{ready > 0 ? <>{ready === 1 ? 'A free coffee is' : `${ready} free coffees are`} <em>waiting</em></> : <>{left} more {left === 1 ? 'order' : 'orders'} to a <em>free coffee</em></>}</h3>
        </div>
        {!compact && <p className="muted small">Every order is a stamp. {per} stamps earn any coffee drink on us.</p>}
      </div>
      <ol className="stamps" aria-label={`${filled} of ${per} stamps`}>
        {Array.from({ length: per }, (_, i) => (
          <li key={i} className={i < filled ? 'on' : ''} style={{ '--i': i }}><Coffee size={compact ? 16 : 20} /></li>
        ))}
        <li className={'stamp-gift' + (ready > 0 ? ' on' : '')}><Sparkles size={compact ? 16 : 20} /><span>Free</span></li>
      </ol>
      {!compact && (
        <p className="loy-foot">
          {ready > 0 ? 'Tick “Use my free coffee” at checkout: your priciest coffee drink is free.' : `${card.stamps_on_card} of ${per} stamps.`}
          {card.rewards_used > 0 && <> You have enjoyed {card.rewards_used} free {card.rewards_used === 1 ? 'coffee' : 'coffees'} so far.</>}
        </p>
      )}
    </section>
  );
}

/** Mark the best sellers of a list (top 4 by units sold in the last 90 days) for the card badge. */
const withBadges = list => {
  const top = new Set([...list].filter(p => Number(p.sold_recent) > 0).sort((a, b) => b.sold_recent - a.sold_recent).slice(0, 4).map(p => p.product_id));
  return list.map(p => (top.has(p.product_id) ? { ...p, badge: 'Bestseller' } : p));
};

/* =================================================================== */
/* Shell                                                               */
/* =================================================================== */
function makeAuthLink(query) {
  const params = new URLSearchParams(query).toString();
  return path => params ? path + '?' + params : path;
}

export function StoreShell() {
  const { route, me, cart, logout } = useApp();
  const [q, setQ] = useState(route.query.q || '');
  const [menu, setMenu] = useState(false);
  const [cats, setCats] = useState([]);
  const [compact, setCompact] = useState(() => window.scrollY > 40);
  const [searchFocused, setSearchFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const input = useRef(null);
  const searchButton = useRef(null);
  const expanded = !compact || searchFocused || (!!q && !dismissed);
  useEffect(() => {
    let frame;
    function onScroll() {
      if (frame != null) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        setCompact(window.scrollY > 40);
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  useLayoutEffect(() => {
    if (!compact) setDismissed(false);
    else if (dismissed) searchButton.current.focus({ preventScroll: true });
  }, [compact, dismissed]);
  function openSearch() {
    setDismissed(false);
    setSearchFocused(true);
  }
  useLayoutEffect(() => {
    if (searchFocused && !input.current.form.contains(document.activeElement)) {
      input.current.focus({ preventScroll: true });
    }
  }, [searchFocused]);
  function escapeSearch(e) {
    if (e.key !== 'Escape' || !compact || !window.matchMedia('(max-width: 860px)').matches) return;
    setSearchFocused(false);
    setDismissed(true);
  }
  useEffect(() => { setQ(route.query.q || ''); }, [route.query.q]);
  useEffect(() => { api('/catalog/meta').then(m => setCats(m.categories)).catch(() => {}); }, []);
  useEffect(() => { setMenu(false); }, [route.path, route.query.category]);
  const p = route.path;
  const authLink = makeAuthLink(p === '/login' || p === '/signup' ? route.query : {});
  const productMatch = p.match(/^\/p\/(\d+)$/);

  let page;
  if (p === '/') page = <Home />;
  else if (p === '/shop') page = <Shop />;
  else if (p === '/offers') page = <Offers />;
  else if (productMatch) page = <ProductPage id={productMatch[1]} />;
  else if (p === '/login') page = <Login />;
  else if (p === '/signup') page = <Signup />;
  else if (p === '/cart') page = <NeedCustomer><Cart /></NeedCustomer>;
  else if (p === '/checkout') page = <NeedCustomer><Checkout /></NeedCustomer>;
  else if (p === '/orders') page = <NeedCustomer><Orders /></NeedCustomer>;
  else if (p === '/account') page = <NeedLogin><Account /></NeedLogin>;
  else page = <Empty title="This page does not exist." action={<Link className="btn btn-solid" to="/">Back to the shop</Link>} />;

  const search = e => { e.preventDefault(); go('/shop', { ...(p === '/shop' ? route.query : {}), q }); };
  const activeCat = p === '/shop' ? route.query.category : null;
  return (
    <div className="store">
      <div className="ticker" aria-label="News">
        <div className="ticker-track">
          {[0, 1].map(k => (
            <span key={k} aria-hidden={k === 1 || undefined}>
              <b>MATCHA20</b> 20% off matcha, coffee &amp; smoothies <i>✦</i> Croissants out of the oven at 6 am <i>✦</i> <b>FUDGE15</b> 15% off orders of 400 EGP <i>✦</i> Free delivery across Egypt <i>✦</i> New here? <b>FIRSTSIP10</b> on your first order <i>✦</i>
            </span>
          ))}
        </div>
      </div>
      <header className={'s-head' + (compact ? ' is-compact' : '') + (expanded ? '' : ' search-closed')}>
        <div className="s-head-in">
          <button className="icon-btn menu-btn" aria-label="Open the menu" onClick={() => setMenu(true)}><Menu size={20} /></button>
          <Link to="/" className="wordmark" aria-label="Crumb & Cream home"><Logo /><span>Crumb <em>&amp;</em> Cream</span></Link>
          <button type="button" ref={searchButton} className="icon-btn search-toggle" aria-label="Search"
            aria-expanded={expanded} aria-controls="store-search" onClick={openSearch}><Search size={19} /></button>
          <form id="store-search" className="s-search" role="search" onSubmit={search}
            onFocus={openSearch} onKeyDown={escapeSearch}
            onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setSearchFocused(false); }}>
            <Search size={17} strokeWidth={2} />
            <input ref={input} value={q} onChange={e => setQ(e.target.value)} placeholder="Search matcha, lattes, croissants…" aria-label="Search the shop" enterKeyHint="search" />
            {q && <button type="button" className="icon-btn sm" aria-label="Clear search" onClick={() => { input.current.focus({ preventScroll: true }); setQ(''); if (route.query.q) go('/shop', { ...route.query, q: '' }); }}><X size={15} /></button>}
          </form>
          <SlidingNav className="s-nav" aria-label="Main">
            <Link to="/shop" className={'hide-sm' + (p === '/shop' ? ' on' : '')}>Menu</Link>
            <Link to="/offers" className={'hide-sm' + (p === '/offers' ? ' on' : '')}>Offers</Link>
            {me?.role === 'customer' && <Link to="/orders" className={'hide-sm' + (p === '/orders' ? ' on' : '')}>Orders</Link>}
            {me?.role === 'admin' && <Link to="/admin" className="btn btn-sm btn-glow hide-sm"><LayoutDashboard size={15} /> Dashboard</Link>}
            {me ? <UserMenu me={me} logout={logout} /> : (
              <>
                <Link to={authLink("/login")} className={'hide-sm' + (p === '/login' ? ' on' : '')}>Log in</Link>
                <Link to={authLink("/signup")} className={'btn btn-sm btn-glow hide-sm' + (p === '/signup' ? ' on' : '')}>Sign up</Link>
              </>
            )}
            {me?.role !== 'admin' && (
              <Link to="/cart" className={'cart-btn' + (p === '/cart' ? ' on' : '')} aria-label={`Cart, ${cart.count} items`}>
                <ShoppingCart size={19} strokeWidth={2} />
                {cart.count > 0 && <span className="cart-n" key={cart.count}>{cart.count}</span>}
              </Link>
            )}
          </SlidingNav>
        </div>
      </header>
      <SlidingNav className="cat-strip" aria-label="Categories">
        <Link to="/shop" className={p === '/shop' && !activeCat ? 'on' : ''}>Everything</Link>
        {cats.map(c => <Link key={c.category_id} to={`/shop?category=${c.category_id}`} className={String(activeCat) === String(c.category_id) ? 'on' : ''}>{c.name}</Link>)}
      </SlidingNav>

      <Sheet open={menu} title="Menu" onClose={() => setMenu(false)}>
        <nav className="m-menu">
          <Link to="/">Home</Link>
          <Link to="/shop">The whole menu</Link>
          {cats.map(c => <Link key={c.category_id} to={`/shop?category=${c.category_id}`} className="sub">{c.name}<small>{c.products}</small></Link>)}
          <Link to="/offers"><TicketPercent size={17} /> Offers &amp; promo codes</Link>
          <hr />
          {me?.role === 'admin' && <Link to="/admin"><LayoutDashboard size={17} /> Admin dashboard</Link>}
          {me?.role === 'customer' && <><Link to="/cart"><ShoppingCart size={17} /> Cart{cart.count > 0 && <small>{cart.count}</small>}</Link><Link to="/orders"><Receipt size={17} /> My orders</Link></>}
          {me ? <><Link to="/account"><User size={17} /> Account details</Link><button onClick={() => { setMenu(false); logout(); }}><LogOut size={17} /> Log out</button></>
            : <><Link to={authLink("/login")}><User size={17} /> Log in</Link><Link to={authLink("/signup")} className="btn btn-solid wide">Create an account</Link></>}
        </nav>
      </Sheet>

      <main className="s-main" key={p}>{page}</main>
      <footer className="s-foot">
        <div className="s-foot-in glass-dark">
          <div>
            <Link to="/" className="wordmark sm"><Logo /><span>Crumb <em>&amp;</em> Cream</span></Link>
            <p>Ceremonial matcha, small-batch coffee, whole-fruit smoothies and a bakery that starts at dawn. Prices in Egyptian pounds, VAT included.</p>
          </div>
          <ul className="foot-facts">
            <li><Truck size={17} /> Free delivery across Egypt, packed chilled</li>
            <li><Clock size={17} /> Baked fresh every morning in Alexandria</li>
            <li><Sparkles size={17} /> FIRSTSIP10 on your first order</li>
          </ul>
          <p className="small foot-note">Alexandria National University · Introduction to Database Systems · Fall 2026</p>
        </div>
      </footer>

      {/* phones: a tab bar at the bottom, like an app */}
      <SlidingNav className="s-tabbar glass" aria-label="Shortcuts" preview={false}>
        <Link to="/" className={'tab' + (p === '/' ? ' active' : '')}><span className="tab-ic"><House size={20} /></span><span>Home</span></Link>
        <Link to="/shop" className={'tab' + (p === '/shop' || productMatch ? ' active' : '')}><span className="tab-ic"><Coffee size={20} /></span><span>Menu</span></Link>
        <Link to="/offers" className={'tab' + (p === '/offers' ? ' active' : '')}><span className="tab-ic"><TicketPercent size={20} /></span><span>Offers</span></Link>
        {me?.role === 'admin'
          ? <Link to="/admin" className="tab"><span className="tab-ic"><LayoutDashboard size={20} /></span><span>Dashboard</span></Link>
          : <Link to="/cart" className={'tab' + (p === '/cart' || p === '/checkout' ? ' active' : '')}><span className="tab-ic"><ShoppingCart size={20} />{cart.count > 0 && <span className="dock-badge">{cart.count}</span>}</span><span>Cart</span></Link>}
        <Link to={me ? '/account' : authLink('/login')} className={'tab' + (['/account', '/login', '/signup', '/orders'].includes(p) ? ' active' : '')}><span className="tab-ic"><User size={20} /></span><span>{me ? 'Account' : 'Log in'}</span></Link>
      </SlidingNav>
    </div>
  );
}

const Logo = () => (
  <svg className="logo" viewBox="0 0 32 32" aria-hidden="true">
    <defs><linearGradient id="lg-logo" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#4a2c19" /><stop offset="1" stopColor="#2b1a10" /></linearGradient></defs>
    <rect width="32" height="32" rx="10" fill="url(#lg-logo)" />
    <ellipse cx="16" cy="16" rx="7" ry="10" transform="rotate(30 16 16)" fill="#c98a4b" />
    <path d="M12 9q8 7 8 14" stroke="#2b1a10" strokeWidth="1.8" fill="none" strokeLinecap="round" />
  </svg>
);

function UserMenu({ me, logout }) {
  const ref = useRef(null);
  useEffect(() => {
    const close = e => { if (ref.current && !ref.current.contains(e.target)) ref.current.open = false; };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);
  return (
    <details className="menu hide-sm" ref={ref}>
      <summary><User size={16} /> {me.first_name} <ChevronDown size={14} /></summary>
      <div className="menu-pop glass" onClick={() => { ref.current.open = false; }}>
        <Link to="/account">Account details</Link>
        {me.role === 'customer' && <Link to="/orders">My orders</Link>}
        {me.role === 'admin' && <Link to="/admin">Dashboard</Link>}
        <button onClick={logout}>Log out</button>
      </div>
    </details>
  );
}

function NeedLogin({ children }) {
  const { me } = useApp();
  if (!me) return <Empty title="Please log in first." action={<Link className="btn btn-solid" to="/login">Log in</Link>}>You need an account to see this page.</Empty>;
  return children;
}
function NeedCustomer({ children }) {
  const { me, route } = useApp();
  if (!me) return <Empty title="Please log in to order." action={<div className="row-gap"><Link className="btn btn-solid" to={`/login?next=${encodeURIComponent(route.path)}`}>Log in</Link><Link className="btn btn-ghost" to={`/signup?next=${encodeURIComponent(route.path)}`}>Create an account</Link></div>}>Your cart and orders are saved to your account.</Empty>;
  if (me.role !== 'customer') return <Empty title="This page is for customers." action={<Link className="btn btn-solid" to="/admin">Go to the dashboard</Link>}>You are logged in as an admin.</Empty>;
  return children;
}

/* Add one item to the cart from anywhere (cards, product page). */
function useAddToCart() {
  const { me, toast, setCart } = useApp();
  const [busy, setBusy] = useState(null);
  const add = async (p, quantity = 1, customer = me) => {
    if (!customer) { go('/login', { next: `/p/${p.product_id}`, add: p.product_id, qty: quantity, name: p.name }); return false; }
    if (customer.role !== 'customer') { toast('Admins cannot order. Log in as a customer to buy.', 'error'); return false; }
    setBusy(p.product_id);
    try {
      setCart(await api('/cart', { method: 'POST', body: { product_id: p.product_id, quantity } }));
      toast(`${quantity > 1 ? quantity + ' × ' : ''}${p.name} added to your cart.`);
      return true;
    } catch (e) { toast(e.message, 'error'); return false; }
    finally { setBusy(null); }
  };
  return { add, busy };
}

/* =================================================================== */
/* Home                                                                */
/* =================================================================== */
function Home() {
  const { me } = useApp();
  const [meta, setMeta] = useState(null);
  const [items, setItems] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    Promise.all([api('/catalog/meta'), api('/products?sort=featured')])
      .then(([m, p]) => { setMeta(m); setItems(withBadges(p)); }).catch(e => setErr(e.message));
  }, []);
  if (err) return <ErrorNote>{err}</ErrorNote>;
  if (!items || !meta) return <Spinner label="Pulling the first shot" />;
  const bakeryId = meta.categories.find(c => c.name === BAKERY)?.category_id;
  const drinks = items.filter(p => p.serving);
  const inStock = p => p.image_file && p.stock_qty > 0;
  const hero = drinks.find(p => p.serving === 'Iced' && inStock(p)) || drinks[0] || items[0];
  const heroSide = [items.find(p => p.category_id === bakeryId && inStock(p)), drinks.find(p => p.serving === 'Bottled' && inStock(p))].filter(Boolean);
  const cover = c => items.find(p => p.category_id === c.category_id && p.image_file);
  const bestDrinks = drinks.slice(0, 8);
  const bakes = items.filter(p => p.category_id === bakeryId).slice(0, 8);
  const brands = meta.brands;

  return (
    <div className="home">
      <section className="hero glass-dark shine">
        <div className="hero-copy">
          <span className="eyebrow"><span className="pulse" /> Fresh every morning in Alexandria</span>
          <h1>Slow sips,<br /><em>warm crumbs.</em></h1>
          <p>Ceremonial matcha whisked to order, small-batch coffee, whole-fruit smoothies and butter croissants out of the oven at dawn. {items.length} things on the menu, delivered across Egypt.</p>
          <div className="row-gap">
            <Link to="/shop" className="btn btn-cream btn-lg">See the menu <ArrowRight size={17} /></Link>
            <Link to="/offers" className="btn btn-ghost-dark btn-lg">Today's offers</Link>
          </div>
          <ul className="hero-stats">
            <li><strong>{drinks.length}</strong><span>drinks</span></li>
            <li><strong>6 am</strong><span>out of the oven</span></li>
            <li><strong>Free</strong><span>delivery in Egypt</span></li>
          </ul>
        </div>
        {hero && (
          <div className="hero-art" style={{ '--tint': hero.accent_hex }}>
            <span className="halo" />
            <span className="ring" />
            {heroSide.map((s, i) => <Link key={s.product_id} to={`/p/${s.product_id}`} className={'hero-side s' + i} style={{ '--tint': s.accent_hex }} aria-label={s.name}><Photo p={s} size={220} /></Link>)}
            <Link to={`/p/${hero.product_id}`} className="hero-main" aria-label={hero.name}><Photo p={hero} size={420} /></Link>
            <Link to={`/p/${hero.product_id}`} className="hero-tag glass">
              <small>{hero.category} · {hero.serving}</small>
              <strong>{hero.name}</strong>
              <span>{money(hero.price)} <ArrowRight size={14} /></span>
            </Link>
            <span className="bean b1" /><span className="bean b2" /><span className="bean b3" />
          </div>
        )}
      </section>

      <section className="cats">
        {meta.categories.map((c, i) => {
          const img = cover(c);
          return (
            <Link key={c.category_id} to={`/shop?category=${c.category_id}`} className="cat-tile glass shine" style={{ '--tint': img?.accent_hex || '#8b5a2b', '--i': i }}>
              <span className="cat-img">{img && <Photo p={img} size={130} />}</span>
              <strong>{c.name}</strong>
              <span>{c.products} on the menu <ArrowRight size={14} /></span>
            </Link>
          );
        })}
      </section>

      <section className="menu-board glass">
        <header className="sec-title">
          <span className="eyebrow">The menu</span>
          <h2>Four things we do, <em>slowly.</em></h2>
          <p className="muted">Everything is made the same morning it reaches you. Pick a chapter, or browse the whole menu.</p>
        </header>
        <ul className="board">
          {meta.categories.map(c => {
            const Icon = CAT_ICON[c.name] || Coffee;
            const from = items.filter(p => p.category_id === c.category_id).reduce((m, p) => Math.min(m, p.price), Infinity);
            return (
              <li key={c.category_id}>
                <Link to={`/shop?category=${c.category_id}`}>
                  <span className="board-ic"><Icon size={20} /></span>
                  <strong>{c.name}</strong>
                  <span className="board-desc">{c.description}</span>
                  <span className="board-from">{Number.isFinite(from) ? `from ${money(from)}` : ''}</span>
                  <ArrowRight size={18} className="board-go" />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <Rail title="Most-loved drinks" sub="What our regulars ordered most over the last 90 days." link="/shop?category=1,2,3" items={bestDrinks} />

      <section className="finder glass" id="finder">
        <header className="sec-title">
          <span className="eyebrow">How do you take it?</span>
          <h2>Hot, iced, bottled <em>or blended</em></h2>
        </header>
        <div className="shape-grid">
          {Object.entries(SERVING_INFO).map(([serving, info]) => {
            const count = drinks.filter(r => r.serving === serving).length;
            const Icon = info.icon;
            return (
              <Link key={serving} to={`/shop?serving=${serving}`} className="shape-card">
                <span className="serve-ic"><Icon size={26} /></span>
                <div><strong>{serving}</strong><em>{info.tag}</em></div>
                <p>{info.text}</p>
                <span className="link">{count} {count === 1 ? 'drink' : 'drinks'} <ArrowRight size={14} /></span>
              </Link>
            );
          })}
        </div>
        <div className="level-row">
          <span className="muted">Or choose your milk:</span>
          {meta.milks.map(m => <Link key={m} to={`/shop?milk=${encodeURIComponent(m)}`} className="chip">{m}</Link>)}
          <Link to="/shop?decaf=1" className="chip">Caffeine free</Link>
        </div>
      </section>

      <section className="loyalty-band glass">
        <div className="lb-cups" aria-hidden="true">{[0, 1, 2, 3].map(i => <span key={i} className="on"><Coffee size={22} /></span>)}<span className="gift"><Sparkles size={22} /></span></div>
        <div>
          <span className="eyebrow">Loyalty card</span>
          <h2>Order 5 times, <em>the next coffee is on us.</em></h2>
          <p className="muted">Every order is a stamp on your card. At 5 stamps, tick “Use my free coffee” at checkout and your priciest coffee drink is free.</p>
        </div>
        <Link to={me ? '/orders' : '/signup'} className="btn btn-solid">{me ? 'See my card' : 'Start my card'} <ArrowRight size={16} /></Link>
      </section>

      <section className="promo-band shine">
        <div>
          <span className="eyebrow">This season</span>
          <h2>20% off every drink with <span className="code big">MATCHA20</span></h2>
          <p>Matcha, coffee and smoothies, on orders with at least 150 EGP of drinks. Spending 400 EGP? <strong>FUDGE15</strong> takes 15% off the whole order.</p>
        </div>
        <Link to="/offers" className="btn btn-cream btn-lg">All offers <ArrowRight size={17} /></Link>
      </section>

      <Rail title="Fresh from the oven" sub="Croissants, cookies and chocolate fudge, baked before we open." link={`/shop?category=${bakeryId}`} items={bakes} />

      <section className="brands">
        <h2 className="sec-h">Who makes it</h2>
        <p className="muted">The tea garden, roasters, juice press and bakers behind the menu.</p>
        <ul>
          {brands.map(b => <li key={b.supplier_id}><Link to={`/shop?brand=${b.supplier_id}`} className="brand-pill glass">{b.name}<small>{b.city}</small></Link></li>)}
        </ul>
      </section>
    </div>
  );
}

function Rail({ title, sub, link, items }) {
  return (
    <section className="rail">
      <header className="rail-head">
        <div><h2 className="sec-h">{title}</h2><p className="muted">{sub}</p></div>
        <Link to={link} className="btn btn-ghost btn-sm">See all <ArrowRight size={14} /></Link>
      </header>
      <ul className="product-grid rail-grid">{items.map((p, i) => <ProductCard key={p.product_id} p={p} i={i} />)}</ul>
    </section>
  );
}

/* =================================================================== */
/* Offers: the promo codes that work today                             */
/* =================================================================== */
function Offers() {
  const { toast } = useApp();
  const [offers, setOffers] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api('/offers').then(setOffers).catch(e => setErr(e.message)); }, []);
  const loyalty = useLoyalty();
  const copy = async code => {
    try { await navigator.clipboard.writeText(code); toast(`${code} is copied. Paste it at checkout.`); }
    catch { toast(`Type ${code} at checkout.`); }
  };
  if (err) return <ErrorNote>{err}</ErrorNote>;
  if (!offers) return <Spinner label="Finding today's offers" />;
  return (
    <div className="offers-page">
      <div className="page-head-row">
        <div><span className="eyebrow">Offers</span><h1 className="page-title">Promo codes you can use today</h1></div>
        <p className="muted">Type a code at checkout. One code per order.</p>
      </div>
      {loyalty ? <LoyaltyCard card={loyalty} /> : (
        <section className="loyalty-band glass">
          <div className="lb-cups" aria-hidden="true">{[0, 1, 2, 3].map(i => <span key={i} className="on"><Coffee size={22} /></span>)}<span className="gift"><Sparkles size={22} /></span></div>
          <div><span className="eyebrow">Always on</span><h2>Every 5 orders, <em>a free coffee.</em></h2><p className="muted">No code needed: your account keeps the stamps.</p></div>
          <Link to="/signup" className="btn btn-solid">Create an account <ArrowRight size={16} /></Link>
        </section>
      )}
      {offers.length === 0 ? <Empty title="No offers right now.">Check back soon.</Empty> : (
        <ul className="offer-grid">
          {offers.map((o, i) => (
            <li key={o.promo_id} className="offer glass shine" style={{ '--i': i }}>
              <span className="offer-val">{o.discount_type === 'percent' ? `${Number(o.discount_value)}%` : money(o.discount_value)}<small>off</small></span>
              <div className="offer-body">
                <h3>{o.description}</h3>
                <ul className="offer-rules">
                  <li>{o.categories.length ? `On ${o.categories.join(', ')}` : 'On the whole order'}</li>
                  {o.min_order_total > 0 && <li>Minimum {money(o.min_order_total)}{o.categories.length ? ' of those items' : ''}</li>}
                  {o.first_order_only ? <li>First order only</li> : o.one_per_customer ? <li>Once per customer</li> : <li>Use it as often as you like</li>}
                  <li>Until {fmtDate(o.ends_at)}</li>
                </ul>
              </div>
              <div className="offer-act">
                <button className="code big-code" onClick={() => copy(o.code)} aria-label={`Copy ${o.code}`}>{o.code} <Copy size={14} /></button>
                <Link className="link" to={o.category_ids.length ? `/shop?category=${o.category_ids.join(',')}` : '/shop'}>Shop it <ArrowRight size={14} /></Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* =================================================================== */
/* C2 Search and browse                                                */
/* =================================================================== */
const SORTS = [['featured', 'Best sellers'], ['price_asc', 'Price: low to high'], ['price_desc', 'Price: high to low'], ['light', 'Lightest first (kcal)'], ['newest', 'Newest'], ['name', 'Name A–Z']];
const LIST_KEYS = ['category', 'brand', 'serving', 'milk', 'sweetness'];
const DRINK_KEYS = ['serving', 'milk', 'sweetness', 'decaf'];
const listOf = v => (v ? String(v).split(',').filter(Boolean) : []);

function Shop() {
  const { route } = useApp();
  const query = route.query;
  const [meta, setMeta] = useState(null);
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [sheet, setSheet] = useState(false);

  useEffect(() => { api('/catalog/meta').then(setMeta).catch(e => setError(e.message)); }, []);
  const qs = new URLSearchParams(query).toString();
  useEffect(() => {
    setItems(null); setError('');
    api('/products?' + qs).then(r => setItems(withBadges(r))).catch(e => setError(e.message));
  }, [qs]);

  const set = patch => go('/shop', { ...query, ...patch });
  const active = [...LIST_KEYS, 'min', 'max', 'available', 'decaf'].filter(k => query[k]).length;
  const cats = listOf(query.category);
  const catName = id => meta?.categories.find(c => String(c.category_id) === String(id))?.name;
  const brandName = id => meta?.brands.find(b => String(b.supplier_id) === String(id))?.name;
  const title = query.q ? <>Results for “{query.q}”</>
    : cats.length === 1 ? catName(cats[0])
    : listOf(query.serving).length === 1 && !cats.length ? `${query.serving} drinks`
    : listOf(query.brand).length === 1 && !cats.length ? brandName(query.brand)
    : 'The whole menu';

  // active filters as removable pills
  const pills = [];
  for (const k of LIST_KEYS) for (const v of listOf(query[k])) {
    const label = k === 'category' ? catName(v) : k === 'brand' ? brandName(v) : k === 'sweetness' ? `${v} sweet` : v;
    pills.push({ key: k + v, label, remove: () => set({ [k]: listOf(query[k]).filter(x => x !== v).join(',') }) });
  }
  if (query.decaf) pills.push({ key: 'decaf', label: 'Caffeine free', remove: () => set({ decaf: '' }) });
  if (query.min) pills.push({ key: 'min', label: `From ${money(query.min)}`, remove: () => set({ min: '' }) });
  if (query.max) pills.push({ key: 'max', label: `Up to ${money(query.max)}`, remove: () => set({ max: '' }) });
  if (query.available) pills.push({ key: 'av', label: 'In stock only', remove: () => set({ available: '' }) });

  return (
    <div className="shop">
      <div className="shop-grid">
        <aside className="filters glass hide-sm" aria-label="Filters">
          {meta ? <Filters meta={meta} query={query} set={set} /> : <Spinner />}
        </aside>
        <section className="results">
          <div className="results-head">
            <div>
              <h1 className="page-title">{title}</h1>
              <VisuallyHiddenHeading>Menu items</VisuallyHiddenHeading>
              <p className="muted">{items ? `${items.length} ${items.length === 1 ? 'item' : 'items'}` : 'Searching…'}</p>
            </div>
            <div className="results-tools">
              <button className="btn btn-ghost show-sm" onClick={() => setSheet(true)}><SlidersHorizontal size={16} /> Filters{active > 0 && <span className="count">{active}</span>}</button>
              <label className="sort"><span className="hide-sm">Sort</span>
                <Select value={query.sort || 'featured'} onChange={e => set({ sort: e.target.value })} aria-label="Sort">
                  {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </Select>
              </label>
            </div>
          </div>
          {(pills.length > 0 || query.q) && (
            <div className="pills">
              {query.q && <button className="pill" onClick={() => set({ q: '' })}>“{query.q}” <X size={13} /></button>}
              {pills.map(p => <button key={p.key} className="pill" onClick={p.remove} aria-label={`Remove ${p.label}`}>{p.label} <X size={13} /></button>)}
              <button className="link" onClick={() => go('/shop')}>Clear all</button>
            </div>
          )}
          <ErrorNote>{error}</ErrorNote>
          {!items ? <Spinner label="Looking through the menu" /> : items.length === 0 ? (
            <Empty title="Nothing matches that." action={<button className="btn btn-ghost" onClick={() => go('/shop')}>Show everything</button>}>
              Try “matcha”, “oat”, “fudge” or “iced”, or remove a filter.
            </Empty>
          ) : (
            <ul className="product-grid">
              {items.map((p, i) => <ProductCard key={p.product_id} p={p} i={i} />)}
            </ul>
          )}
        </section>
      </div>
      <Sheet open={sheet} title="Filters" onClose={() => setSheet(false)}>
        {meta && <div className="sheet-form">
          <Filters meta={meta} query={query} set={set} />
          <div className="sheet-actions sticky"><button className="btn btn-solid wide" onClick={() => setSheet(false)}>Show {items ? items.length : '…'} {items?.length === 1 ? 'item' : 'items'}</button></div>
        </div>}
      </Sheet>
    </div>
  );
}

function Filters({ meta, query, set }) {
  const cats = listOf(query.category);
  const bakeryId = String(meta.categories.find(c => c.name === BAKERY)?.category_id);
  const showDrink = !cats.length || cats.some(c => c !== bakeryId);
  const [min, setMin] = useState(query.min || '');
  const [max, setMax] = useState(query.max || '');
  useEffect(() => { setMin(query.min || ''); setMax(query.max || ''); }, [query.min, query.max]);
  const setList = k => v => set({ [k]: v.join(',') });
  const setCats = v => {
    const patch = { category: v.join(',') };
    if (v.length && v.every(c => c === bakeryId)) for (const k of DRINK_KEYS) patch[k] = '';
    set(patch);
  };
  // With categories chosen, list only suppliers that make something in them.
  const pickedBrands = listOf(query.brand);
  const brandOptions = meta.brands
    .map(b => ({ value: b.supplier_id, label: b.name, count: cats.length ? cats.reduce((n, c) => n + (b.by_category?.[c] || 0), 0) : b.products }))
    .filter(o => o.count > 0 || pickedBrands.includes(String(o.value)));
  const price = e => { e?.preventDefault(); set({ min: min && +min > 0 ? String(+min) : '', max: max && +max > 0 ? String(+max) : '' }); };
  return (
    <div className="filter-stack">
      <div className="f-group"><h4>Category</h4>
        <Chips label="Category" value={cats} onChange={setCats} options={meta.categories.map(c => ({ value: c.category_id, label: c.name, count: c.products }))} />
      </div>
      {showDrink && <>
        <div className="f-group"><h4>Served</h4><Chips label="Served" value={listOf(query.serving)} onChange={setList('serving')} options={meta.servings} /></div>
        <div className="f-group"><h4>Milk</h4><Chips label="Milk" value={listOf(query.milk)} onChange={setList('milk')} options={meta.milks} /></div>
        <div className="f-group"><h4>Sweetness</h4><Chips label="Sweetness" value={listOf(query.sweetness)} onChange={setList('sweetness')} options={meta.sweetness} /></div>
        <label className="check">
          <input type="checkbox" checked={query.decaf === '1'} onChange={e => set({ decaf: e.target.checked ? '1' : '' })} />
          <span>Caffeine free only</span>
        </label>
      </>}
      <div className="f-group"><h4>Made by</h4>
        <Chips label="Made by" value={listOf(query.brand)} onChange={setList('brand')} options={brandOptions} />
      </div>
      <form className="f-group" onSubmit={price}><h4>Price (EGP)</h4>
        <div className="price-row">
          <input type="number" inputMode="numeric" min="0" placeholder={String(Math.floor(meta.min_price))} value={min} onChange={e => setMin(e.target.value)} onBlur={price} aria-label="Lowest price" />
          <span>–</span>
          <input type="number" inputMode="numeric" min="0" placeholder={String(Math.ceil(meta.max_price))} value={max} onChange={e => setMax(e.target.value)} onBlur={price} aria-label="Highest price" />
        </div>
      </form>
      <label className="check">
        <input type="checkbox" checked={query.available === '1'} onChange={e => set({ available: e.target.checked ? '1' : '' })} />
        <span>Only show what is in stock</span>
      </label>
    </div>
  );
}

function ProductCard({ p, i }) {
  const { me } = useApp();
  const { add, busy } = useAddToCart();
  const meta = p.serving ? `${p.serving} · ${p.size_ml} ml · ${p.milk}` : `${p.brand} · ${p.calories} kcal`;
  return (
    <li className="pcard" style={{ '--tint': p.accent_hex, '--i': Math.min(i, 12) }}>
      <Link to={`/p/${p.product_id}`} className="pcard-link glass">
        <div className="pcard-img"><span className="glow" /><Photo p={p} size={190} />{p.badge && <span className="badge">{p.badge}</span>}</div>
        <div className="pcard-body">
          <span className="pcard-brand">{p.category}</span>
          <h3>{p.name}</h3>
          <span className="pcard-meta">{meta}</span>
          <div className="pcard-foot">
            <span className="price">{money(p.price)}</span>
            <Availability stock={p.stock_qty} level={p.reorder_level} compact />
          </div>
        </div>
      </Link>
      {me?.role !== 'admin' && p.stock_qty > 0 && p.is_active !== 0 && (
        <button className="quick-add" aria-label={`Add ${p.name} to cart`} disabled={busy === p.product_id} onClick={() => add(p)}><Plus size={18} /></button>
      )}
    </li>
  );
}

/* =================================================================== */
/* Product page                                                        */
/* =================================================================== */
function ProductPage({ id }) {
  const { me } = useApp();
  const [p, setP] = useState(null);
  const [err, setErr] = useState('');
  const [qty, setQty] = useState(1);
  const { add, busy } = useAddToCart();

  useEffect(() => {
    setP(null); setErr(''); setQty(1);
    api(`/products/${id}`).then(setP).catch(e => setErr(e.message));
  }, [id]);

  if (err) return <Empty title={err} action={<Link className="btn btn-solid" to="/shop">Back to the menu</Link>} />;
  if (!p) return <Spinner />;
  const out = p.stock_qty <= 0;
  const maxQty = Math.max(1, Math.min(10, p.stock_qty));
  const d = p.serving ? p : null;

  return (
    <article className="product" style={{ '--tint': p.accent_hex }}>
      <nav className="crumbs"><Link to="/shop">Menu</Link><span>/</span><Link to={`/shop?category=${p.category_id}`}>{p.category}</Link><span>/</span><span className="cur">{p.name}</span></nav>
      <div className="product-top">
        <div className="product-stage glass shine">
          <span className="halo" />
          <Photo p={p} size={460} />
          <span className="stage-tag">{d ? `${d.serving} · ${d.size_ml} ml` : `${p.calories} kcal`}</span>
        </div>
        <div className="product-info glass">
          <Link to={`/shop?brand=${p.supplier_id}`} className="p-brand">{p.brand} <span className="muted">· {p.brand_city}, {p.brand_country}</span></Link>
          <h1>{p.name}</h1>
          <p className="p-meta">{p.category} · {p.calories} kcal{d ? ` · ${d.milk}` : ''}</p>
          <div className="p-price-row">
            <span className="p-price">{money(p.price)}</span>
            <Availability stock={p.stock_qty} level={p.reorder_level} />
          </div>
          {!p.is_active && <p className="error-note">This item is retired. Admins can still see it.</p>}
          <div className="buy">
            <Stepper value={Math.min(qty, maxQty)} max={maxQty} onChange={setQty} disabled={out} />
            <button className="btn btn-solid btn-lg grow" disabled={busy || out || me?.role === 'admin' || !p.is_active} onClick={async () => { if (await add(p, Math.min(qty, maxQty))) setQty(1); }}>
              <ShoppingCart size={18} /> {out ? 'Sold out today' : `Add to cart · ${money(p.price * Math.min(qty, maxQty))}`}
            </button>
          </div>
          {out && <p className="muted small">We have asked {p.brand} for more. Check back soon.</p>}
          {me?.role === 'admin' && <p className="muted small">You are logged in as an admin, so ordering is switched off.</p>}
          <ul className="perks">
            <li><Truck size={16} /> Free delivery across Egypt, packed chilled</li>
            <li><ShieldCheck size={16} /> Made by {p.brand}</li>
          </ul>
          <p className="p-desc">{p.description}</p>
        </div>
      </div>

      {d && (
        <section className="spec-panel glass">
          <h2>Drink profile</h2>
          <div className="spec-grid">
            <Scale label="Sweetness" steps={['Unsweetened', 'Light', 'Classic', 'Extra']} value={d.sweetness} />
            <Scale label="Caffeine" steps={['None', 'Light', 'Medium', 'Strong']} value={caffeineLevel(d.caffeine_mg)} />
            <Scale label="Size" steps={['Small', 'Regular', 'Large']} value={d.size_ml < 300 ? 'Small' : d.size_ml < 400 ? 'Regular' : 'Large'} />
          </div>
          <dl className="spec-list">
            <div><dt>Served</dt><dd>{d.serving}</dd></div>
            <div><dt>Size</dt><dd>{d.size_ml} ml</dd></div>
            <div><dt>Milk</dt><dd>{d.milk}</dd></div>
            <div><dt>Caffeine</dt><dd>{d.caffeine_mg ? `${d.caffeine_mg} mg` : 'Caffeine free'}</dd></div>
            <div><dt>Energy</dt><dd>{p.calories} kcal</dd></div>
            {p.specs.map(s => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}
          </dl>
        </section>
      )}
      {!d && (
        <section className="spec-panel glass">
          <h2>Details</h2>
          <dl className="spec-list">
            <div><dt>Energy</dt><dd>{p.calories ? `${p.calories} kcal` : 'Under 10 kcal a serving'}</dd></div>
            {p.specs.map(s => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}
          </dl>
        </section>
      )}

      {p.related.length > 0 && (
        <section className="rail">
          <h2 className="sec-h">{d ? 'You might also like' : `More ${p.category.toLowerCase()}`}</h2>
          <ul className="product-grid rail-grid">{p.related.map((x, i) => <ProductCard key={x.product_id} p={x} i={i} />)}</ul>
        </section>
      )}
    </article>
  );
}

function Scale({ label, steps, value }) {
  const i = Math.max(0, steps.indexOf(value));
  return (
    <div className="scale">
      <div className="scale-head"><span>{label}</span><strong>{value}</strong></div>
      <div className="scale-track" style={{ '--n': steps.length, '--at': i }}>
        {steps.map((s, k) => <span key={s} className={k <= i ? 'on' : ''} />)}
      </div>
      <div className="scale-ends"><span>{steps[0]}</span><span>{steps[steps.length - 1]}</span></div>
    </div>
  );
}

/* =================================================================== */
/* C3 Cart                                                             */
/* =================================================================== */
function CoffeeHint() {
  return <>Add a drink from the <Link style={{ textDecoration: 'underline' }} to="/shop?category=2">Coffee menu</Link> to use your free coffee</>;
}

function Cart() {
  const { cart, setCart, toast, refreshCart } = useApp();
  const [busy, setBusy] = useState(null);
  useEffect(() => { refreshCart(); }, []); // fresh stock numbers
  const loyalty = useLoyalty([cart.items]);
  const update = async (id, quantity) => {
    setBusy(id);
    try { setCart(await api(`/cart/${id}`, { method: 'PUT', body: { quantity } })); } catch (e) { toast(e.message, 'error'); }
    setBusy(null);
  };
  const remove = async item => {
    setBusy(item.product_id);
    try { setCart(await api(`/cart/${item.product_id}`, { method: 'DELETE' })); toast(`Removed ${item.name} from your cart.`); } catch (e) { toast(e.message, 'error'); }
    setBusy(null);
  };
  if (!cart.items.length) return <Empty title="Your cart is empty." action={<Link className="btn btn-solid" to="/shop">See the menu</Link>}>{loyalty?.rewards_available > 0 ? <CoffeeHint /> : 'Items you add stay here until you check out.'}</Empty>;
  const problems = cart.items.filter(i => i.quantity > i.stock_qty || !i.is_active);
  return (
    <div className="cart-page">
      <h1 className="page-title">Your cart</h1>
      <div className="cart-grid">
        <ul className="cart-lines glass">
          {cart.items.map(i => (
            <li key={i.product_id} className={busy === i.product_id ? 'busy' : ''} style={{ '--tint': i.accent_hex }}>
              <Link to={`/p/${i.product_id}`} className="cl-img"><Photo p={i} size={76} /></Link>
              <div className="cl-info">
                <span className="muted small">{i.category}</span>
                <Link to={`/p/${i.product_id}`}><strong>{i.name}</strong></Link>
                <span className="muted small">{money(i.price)} each</span>
                {i.quantity > i.stock_qty && <span className="avail out">{i.stock_qty === 0 ? 'Sold out since you added it' : `Only ${i.stock_qty} left: lower the quantity`}</span>}
                {!i.is_active && <span className="avail out">No longer sold: remove it to check out</span>}
              </div>
              <div className="cl-qty">
                <Stepper value={i.quantity} max={Math.max(i.quantity, Math.min(10, i.stock_qty))} onChange={v => update(i.product_id, v)} disabled={busy === i.product_id} />
                <button className="icon-btn" aria-label={`Remove ${i.name}`} onClick={() => remove(i)}><Trash2 size={16} /></button>
              </div>
              <span className="cl-total">{money(i.line_total)}</span>
            </li>
          ))}
        </ul>
        <aside className="summary glass">
          <LoyaltyCard card={loyalty} compact />
          <h2>Summary</h2>
          <dl>
            <div><dt>{cart.count} {cart.count === 1 ? 'item' : 'items'}</dt><dd>{money(cart.subtotal)}</dd></div>
            <div><dt>Delivery in Egypt</dt><dd className="free">Free</dd></div>
            <div className="sum-total"><dt>Total</dt><dd>{money(cart.subtotal)}</dd></div>
          </dl>
          <p className="muted small">{loyalty?.rewards_available > 0 ? (loyalty.free_item ? 'Use your free coffee or a promo code at checkout.' : <CoffeeHint />) : 'Have a promo code? You can add it at checkout.'}</p>
          <button className="btn btn-solid btn-lg wide" disabled={problems.length > 0} onClick={() => go('/checkout')}>Check out <ArrowRight size={16} /></button>
          {problems.length > 0 && <p className="error-note">Fix the highlighted {problems.length === 1 ? 'line' : 'lines'} first.</p>}
        </aside>
      </div>
    </div>
  );
}

/* =================================================================== */
/* C4 Checkout                                                         */
/* =================================================================== */
/* Card type from the first digits. It decides how many digits the number has and how
   long the security code is: Mastercard, Visa and Meeza use 16 digits, Amex 15. */
const cardType = d => {
  const n4 = +d.slice(0, 4);
  if (/^3[47]/.test(d)) return { name: 'American Express', len: 15, cvc: 4, groups: [4, 6, 5] };
  if (/^50780[3-8]/.test(d)) return { name: 'Meeza', len: 16, cvc: 3 };
  if (/^5[1-5]/.test(d) || (d.length >= 4 && n4 >= 2221 && n4 <= 2720)) return { name: 'Mastercard', len: 16, cvc: 3 };
  if (/^4/.test(d)) return { name: 'Visa', len: 16, cvc: 3 };
  return { name: '', len: 16, cvc: 3 };
};
const fmtCard = v => {
  const t = cardType(v.replace(/\D/g, ''));
  const d = v.replace(/\D/g, '').slice(0, t.len);
  if (t.groups) { let i = 0; return t.groups.map(g => d.slice(i, i += g)).filter(Boolean).join(' '); }
  return d.replace(/(\d{4})(?=\d)/g, '$1 ');
};
const fmtExp = v => { const d = v.replace(/\D/g, '').slice(0, 4); return d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d; };

function Checkout() {
  const { me, cart, refreshCart, toast } = useApp();
  const [f, setF] = useState({
    street: me.street || '', city: me.city || '',
    card_holder: `${me.first_name} ${me.last_name}`, card_number: '', expiry: '', cvc: '', promo_code: '',
  });
  const [promo, setPromo] = useState(null);
  const [promoErr, setPromoErr] = useState('');
  const [useReward, setUseReward] = useState(false);
  const [checking, setChecking] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const card = cardType(f.card_number.replace(/\D/g, ''));
  const ck = useChecks({
    street: () => streetError(f.street), city: () => cityError(f.city),
    card_holder: () => cardHolderError(f.card_holder), expiry: () => expiryError(f.expiry),
  });

  useEffect(() => { refreshCart(); }, []); // fresh stock numbers
  // the cart can change on another tab; a promo preview must follow it
  const cartKey = cart.items.map(i => i.product_id + 'x' + i.quantity).join(',');
  useEffect(() => { if (promo) applyPromo(); }, [cartKey]);
  const loyalty = useLoyalty([cartKey]);
  const canReward = loyalty?.rewards_available > 0 && !!loyalty.free_item;
  const reward = useReward && canReward ? Number(loyalty.free_item.price) : 0;
  if (!cart.items.length && !busy) return <Empty title="Your cart is empty." action={<Link className="btn btn-solid" to="/shop">See the menu</Link>}>{loyalty?.rewards_available > 0 && <CoffeeHint />}</Empty>;

  async function applyPromo() {
    setPromoErr(''); setPromo(null);
    if (!f.promo_code.trim()) return;
    setChecking(true);
    try { setPromo(await api('/promo/check', { method: 'POST', body: { code: f.promo_code } })); }
    catch (e) { setPromoErr(e.message); }
    setChecking(false);
  }
  const discount = promo?.discount || 0;
  const total = Math.round((cart.subtotal - discount - reward) * 100) / 100;

  const submit = async e => {
    e.preventDefault();
    setErr('');
    const bad = ck.firstError(); if (bad) return setErr(bad);
    if (f.promo_code.trim() && !promo) return setErr(promoErr || 'Press Apply to check the promo code, or clear it.');
    setBusy(true);
    try {
      const order = await api('/checkout', { method: 'POST', body: { ...f, promo_code: promo && !reward ? promo.code : '', use_reward: reward > 0 } });
      await refreshCart();
      toast(reward > 0 ? `Order #${order.order_id} is placed, with your free coffee. Thank you!` : `Order #${order.order_id} is placed. You earned a loyalty stamp!`);
      go('/orders', { placed: order.order_id });
    } catch (e2) {
      setErr(e2.message);
      setBusy(false);
      refreshCart();
    }
  };

  return (
    <form className="checkout" onSubmit={submit} noValidate>
      <h1 className="page-title">Checkout</h1>
      <div className="cart-grid">
        <div className="co-forms">
          <section className="panel glass">
            <h2>Deliver to</h2>
            <div className="grid-2">
              <Field label="Street address" className="span-2" error={ck.err('street')}><input value={f.street} onChange={set('street')} onBlur={ck.blur('street')} required maxLength={120} autoComplete="street-address" /></Field>
              <CityField value={f.city} onChange={set('city')} error={ck.err('city')} />
              <CountryField />
            </div>
          </section>
          <section className="panel glass">
            <h2><Lock size={17} /> Pay by card</h2>
            <div className="grid-2">
              <Field label="Name on card" className="span-2" error={ck.err('card_holder')}><input value={f.card_holder} onChange={set('card_holder')} onBlur={ck.blur('card_holder')} required maxLength={80} autoComplete="cc-name" /></Field>
              <Field label={card.name ? `Card number · ${card.name}` : 'Card number'} className="span-2" hint="Test card: 4242 4242 4242 4242. We keep only the last 4 digits.">
                <input value={f.card_number} onChange={e => setF({ ...f, card_number: fmtCard(e.target.value), cvc: f.cvc.slice(0, cardType(e.target.value.replace(/\D/g, '')).cvc) })} inputMode="numeric" autoComplete="cc-number" placeholder={card.len === 15 ? '1234 567890 12345' : '1234 5678 9012 3456'} maxLength={card.len + 3} required />
              </Field>
              <Field label="Expiry (MM/YY)" error={ck.err('expiry')}><input value={f.expiry} onChange={e => setF({ ...f, expiry: fmtExp(e.target.value) })} onBlur={ck.blur('expiry')} inputMode="numeric" autoComplete="cc-exp" placeholder="08/28" required /></Field>
              <Field label="Security code"><input value={f.cvc} onChange={e => setF({ ...f, cvc: e.target.value.replace(/\D/g, '').slice(0, card.cvc) })} inputMode="numeric" autoComplete="cc-csc" placeholder={card.cvc === 4 ? '1234' : '123'} maxLength={card.cvc} required /></Field>
            </div>
          </section>
        </div>
        <aside className="summary glass">
          <h2>Your order</h2>
          <ul className="co-lines">
            {cart.items.map(i => (
              <li key={i.product_id} className={promo && !promo.eligible_ids.includes(i.product_id) ? 'not-eligible' : ''}>
                <span className="co-img" style={{ '--tint': i.accent_hex }}><Photo p={i} size={40} /></span>
                <span className="co-name">{i.quantity} × {i.name}{promo && !promo.eligible_ids.includes(i.product_id) && <em>not covered by {promo.code}</em>}</span>
                <span className="co-amt">{money(i.line_total)}</span>
              </li>
            ))}
          </ul>
          {loyalty?.rewards_available > 0 && (
            <div className={'reward-box' + (reward ? ' on' : '')}>
              <label className="check">
                <input type="checkbox" checked={useReward && canReward} disabled={!canReward} onChange={e => { setUseReward(e.target.checked); if (e.target.checked) { setPromo(null); setPromoErr(''); setF({ ...f, promo_code: '' }); } }} />
                <span><strong>Use my free coffee</strong>
                  {canReward && <small>{`${loyalty.free_item.name} is on us (−${money(loyalty.free_item.price)}).`}</small>}</span>
              </label>
              {!canReward && <small><CoffeeHint /></small>}
            </div>
          )}
          <div className={'promo-box' + (reward ? ' off' : '')}>
            {reward > 0 && <p className="muted small">The free coffee cannot be combined with a promo code.</p>}
            <Field label="Promo code" error={promoErr}>
              <div className="inline">
                <input value={f.promo_code} disabled={reward > 0} onChange={e => { setF({ ...f, promo_code: e.target.value.toUpperCase().replace(/\s/g, '') }); setPromo(null); setPromoErr(''); }}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); applyPromo(); } }} placeholder="e.g. MATCHA20" aria-invalid={!!promoErr} maxLength={20} />
                <button type="button" className="btn btn-ghost" onClick={applyPromo} disabled={checking || !f.promo_code.trim() || reward > 0}><Tag size={15} /> {checking ? '…' : 'Apply'}</button>
              </div>
            </Field>
            {promo && <p className="promo-ok"><Check size={15} /> <span><strong>{promo.code}</strong>: {promo.description}{promo.categories.length > 0 && <> · applies to {money(promo.eligible)} of {promo.categories.join(', ')}</>}</span></p>}
          </div>
          <dl>
            <div><dt>Subtotal</dt><dd>{money(cart.subtotal)}</dd></div>
            {promo && <div className="disc"><dt>Discount ({promo.code})</dt><dd>−{money(discount)}</dd></div>}
            {reward > 0 && <div className="disc"><dt>Free coffee (loyalty card)</dt><dd>−{money(reward)}</dd></div>}
            <div><dt>Delivery</dt><dd className="free">Free</dd></div>
            <div className="sum-total"><dt>Total to pay</dt><dd>{money(total)}</dd></div>
          </dl>
          <ErrorNote>{err}</ErrorNote>
          <button className="btn btn-solid btn-lg wide" disabled={busy}>{busy ? 'Placing your order…' : `Pay ${money(total)}`}</button>
          <p className="muted small">If anything goes wrong, you are not charged and your cart stays as it is.</p>
        </aside>
      </div>
    </form>
  );
}

/* =================================================================== */
/* C5 Past orders                                                      */
/* =================================================================== */
function Orders() {
  const { route } = useApp();
  const placed = Number(route.query.placed) || null;
  const [orders, setOrders] = useState(null);
  const [err, setErr] = useState('');
  const [open, setOpen] = useState(placed);
  useEffect(() => { api('/orders').then(setOrders).catch(e => setErr(e.message)); }, []);
  const loyalty = useLoyalty();
  if (err) return <ErrorNote>{err}</ErrorNote>;
  if (!orders) return <Spinner label="Loading your orders" />;
  if (!orders.length) return <Empty title="No orders yet." action={<Link className="btn btn-solid" to="/shop">Start shopping</Link>}>When you check out, your orders appear here.</Empty>;
  const spent = orders.reduce((t, o) => t + Number(o.total), 0);
  return (
    <div className="orders-page">
      {placed && <div className="placed-banner glass"><Check size={22} /><div><strong>Thank you. Order #{placed} is confirmed.</strong><span>It leaves our Alexandria kitchen today, packed chilled.</span></div></div>}
      <div className="page-head-row">
        <h1 className="page-title">Your orders</h1>
        <p className="muted">{orders.length} {orders.length === 1 ? 'order' : 'orders'} · {money(spent)} in total</p>
      </div>
      <LoyaltyCard card={loyalty} />
      <ul className="order-list">
        {orders.map(o => (
          <li key={o.order_id} className={'glass' + (open === o.order_id ? ' open' : '') + (placed === o.order_id ? ' fresh' : '')}>
            <button className="ol-head" onClick={() => setOpen(open === o.order_id ? null : o.order_id)} aria-expanded={open === o.order_id}>
              <span className="ol-id">#{o.order_id}</span>
              <span className="ol-date">{fmtDateTime(o.placed_at)}</span>
              <span className="ol-thumbs">{o.lines.slice(0, 4).map(l => <span key={l.product_id} className="ol-thumb" style={{ '--tint': l.accent_hex }}><Photo p={l} size={30} /></span>)}<em>{o.items} {o.items === 1 ? 'item' : 'items'}</em></span>
              {o.promo_code ? <span className="tag">{o.promo_code}</span> : o.reward_name ? <span className="tag reward">Free coffee</span> : <span className="hide-sm" />}
              <span className="ol-total">{money(o.total)}</span>
              <ChevronDown size={17} className="ol-chev" />
            </button>
            {open === o.order_id && (
              <div className="ol-body">
                <ul className="ol-lines">
                  {o.lines.map(l => (
                    <li key={l.product_id}>
                      <span className="co-img" style={{ '--tint': l.accent_hex }}><Photo p={l} size={44} /></span>
                      <span><Link to={`/p/${l.product_id}`}><strong>{l.name}</strong></Link><small className="muted">{l.quantity} × {money(l.unit_price)}</small></span>
                      <span className="num">{money(l.quantity * l.unit_price)}</span>
                    </li>
                  ))}
                </ul>
                <div className="ol-foot">
                  <span className="muted small">Sent to {o.ship_street}, {o.ship_city}, {o.ship_country} · Card ending {o.card_last4}</span>
                  <dl>
                    <div><dt>Subtotal</dt><dd>{money(o.subtotal)}</dd></div>
                    {o.promo_discount > 0 && <div className="disc"><dt>{o.promo_code}</dt><dd>−{money(o.promo_discount)}</dd></div>}
                    {o.reward_amount > 0 && <div className="disc"><dt>Free coffee: {o.reward_name}</dt><dd>−{money(o.reward_amount)}</dd></div>}
                    <div className="sum-total"><dt>Paid</dt><dd>{money(o.total)}</dd></div>
                  </dl>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* =================================================================== */
/* C1 Account: log in, sign up, update                                 */
/* =================================================================== */
function AuthStage({ children }) {
  const [art, setArt] = useState([]);
  useEffect(() => { api('/products?sort=featured').then(r => { const a = r.filter(x => x.image_file); setArt([a.find(x => x.serving === 'Iced'), a.find(x => !x.serving && x.calories > 100), a.find(x => x.serving === 'Blended')].filter(Boolean)); }).catch(() => {}); }, []);
  return (
    <div className="auth-stage">
      <div className="auth-art" aria-hidden="true">
        {art.map((p, i) => <span key={p.product_id} className={'aa aa' + i} style={{ '--tint': p.accent_hex }}><Photo p={p} size={300} /></span>)}
        <span className="bean b1" /><span className="bean b2" />
      </div>
      {children}
    </div>
  );
}

function useAuthReturn() {
  const { setMe, route: { query }, toast } = useApp();
  const { add } = useAddToCart();
  const authLink = makeAuthLink(query);
  const name = query.name?.trim() || 'this item';
  const finish = async (me, welcome, fallback) => {
    toast(welcome);
    if (me.role === 'customer' && query.add) {
      const product_id = Number(query.add);
      const quantity = Number(query.qty ?? 1);
      if (Number.isSafeInteger(product_id) && product_id > 0 && Number.isInteger(quantity) && quantity >= 1 && quantity <= 10) {
        await add({ product_id, name }, quantity, me);
      } else {
        toast('Please choose the item and quantity again.', 'error');
      }
    }
    // Let the initial signed-in cart refresh see the completed addition.
    setMe(me);
    const next = query.next?.startsWith('/') ? query.next : fallback;
    history.replaceState(null, '', location.pathname + location.search + location.hash.split('?')[0]); // drop the pending add from history
    go(me.role === 'admin' ? '/admin' : next);
  };
  return { authLink, finish, pendingName: query.add ? name : null };
}

function Login() {
  const { authLink, finish, pendingName } = useAuthReturn();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async e => {
    e.preventDefault(); setErr(''); setBusy(true);
    const card = e.currentTarget;
    try {
      const me = await api('/auth/login', { method: 'POST', body: f });
      await flood(card);
      await finish(me, `Welcome back, ${me.first_name}.`, '/');
    } catch (e2) { setErr(e2.message); setBusy(false); storm(card); }
  };
  return (
    <AuthStage>
      <form className="auth-card glass shine" onChange={() => setErr('')} onSubmit={submit}>
        <Logo />
        <h1>Welcome back</h1>
        <p className="muted">{pendingName ? `Log in to add ${pendingName} to your cart` : 'Log in to order and collect stamps.'}</p>
        <Field label="Email"><input type="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} required autoComplete="email" inputMode="email" /></Field>
        <Field label="Password"><input type="password" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} required autoComplete="current-password" /></Field>
        <ErrorNote>{err}</ErrorNote>
        <button className="btn btn-solid btn-lg wide" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        <p className="muted small center">New here? <Link to={authLink("/signup")}>Create an account</Link></p>
      </form>
    </AuthStage>
  );
}

/* Field checks: the same rules the server uses (shared/rules.js). An error shows once the
   field has been left, or after a submit, so nobody is told off while still typing. */
function useChecks(rules) {
  const [seen, setSeen] = useState({});
  const errors = Object.fromEntries(Object.entries(rules).map(([k, r]) => [k, r()]));
  return {
    err: k => (seen[k] || seen.all ? errors[k] : ''),
    blur: k => () => setSeen(s => ({ ...s, [k]: true })),
    firstError: () => { setSeen({ all: true }); return Object.values(errors).find(Boolean) || ''; },
  };
}

const CityField = ({ value, onChange, error, className }) => (
  <Field label="City" error={error} className={className}>
    <Select value={CITIES.includes(value) ? value : ''} onChange={onChange} required aria-label="City">
      <option value="">Choose your city…</option>
      {CITIES.map(c => <option key={c}>{c}</option>)}
    </Select>
  </Field>
);
const CountryField = ({ className }) => (
  <Field label="Country" hint="We deliver inside Egypt only." className={className}><input value={COUNTRY} readOnly aria-readonly="true" tabIndex={-1} /></Field>
);

function ProfileFields({ f, set, withAddress, ck }) {
  return (
    <div className="grid-2">
      <Field label="First name" error={ck.err('first_name')}><input value={f.first_name} onChange={set('first_name')} onBlur={ck.blur('first_name')} required maxLength={50} autoComplete="given-name" /></Field>
      <Field label="Last name" error={ck.err('last_name')}><input value={f.last_name} onChange={set('last_name')} onBlur={ck.blur('last_name')} required maxLength={50} autoComplete="family-name" /></Field>
      <Field label="Email" className="span-2" error={ck.err('email')} hint={withAddress ? 'Gmail, Yahoo, Outlook, Hotmail or iCloud.' : undefined}><input type="email" inputMode="email" value={f.email} onChange={set('email')} onBlur={ck.blur('email')} required maxLength={120} autoComplete="email" /></Field>
      {withAddress && <>
        <Field label="Phone" hint="Egyptian mobile, e.g. 010 1234 5678" error={ck.err('phone')}><input type="tel" value={f.phone} onChange={set('phone')} onBlur={ck.blur('phone')} required maxLength={20} inputMode="tel" autoComplete="tel" /></Field>
        <CityField value={f.city} onChange={set('city')} error={ck.err('city')} />
        <Field label="Street address" className="span-2" hint="Building number, street and area" error={ck.err('street')}><input value={f.street} onChange={set('street')} onBlur={ck.blur('street')} required maxLength={120} autoComplete="street-address" /></Field>
        <CountryField className="span-2" />
      </>}
    </div>
  );
}
const profileRules = (f, customer) => ({
  first_name: () => nameError(f.first_name, 'First name'),
  last_name: () => nameError(f.last_name, 'Last name'),
  email: () => emailError(f.email, { customer }),
  ...(customer ? { phone: () => phoneError(f.phone), city: () => cityError(f.city), street: () => streetError(f.street) } : {}),
});

function Signup() {
  const { authLink, finish } = useAuthReturn();
  const [f, setF] = useState({ first_name: '', last_name: '', email: '', phone: '', street: '', city: 'Alexandria', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const ck = useChecks({ ...profileRules(f, true), password: () => passwordError(f.password, f.email) });
  const submit = async e => {
    e.preventDefault(); setErr('');
    const card = e.currentTarget;
    const bad = ck.firstError();
    if (bad) { setErr(bad); storm(card); return; }
    setBusy(true);
    try {
      const me = await api('/auth/signup', { method: 'POST', body: f });
      await flood(card);
      await finish(me, `Welcome to Crumb & Cream, ${me.first_name}. FIRSTSIP10 takes 10% off your first order.`, '/shop');
    } catch (e2) { setErr(e2.message); setBusy(false); storm(card); }
  };
  return (
    <AuthStage>
      <form className="auth-card glass shine wide" onSubmit={submit} noValidate>
        <Logo />
        <h1>Create your account</h1>
        <p className="muted">Your address fills in checkout, so your next latte is two taps away.</p>
        <ProfileFields f={f} set={set} withAddress ck={ck} />
        <Field label="Password" hint="At least 8 characters, with a letter and a number." error={ck.err('password')}><input type="password" value={f.password} onChange={set('password')} onBlur={ck.blur('password')} required minLength={8} maxLength={72} autoComplete="new-password" /></Field>
        <ErrorNote>{err}</ErrorNote>
        <button className="btn btn-solid btn-lg wide" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
        <p className="muted small center">Already have one? <Link to={authLink("/login")}>Log in</Link></p>
      </form>
    </AuthStage>
  );
}

function Account() {
  const { me, setMe, toast, logout } = useApp();
  const customer = me.role === 'customer';
  const loyalty = useLoyalty();
  const [f, setF] = useState({ first_name: me.first_name, last_name: me.last_name, email: me.email, ...(customer ? { phone: me.phone || '', street: me.street || '', city: me.city || '' } : {}) });
  const [pw, setPw] = useState({ current: '', next: '' });
  const [err, setErr] = useState('');
  const [pwErr, setPwErr] = useState('');
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const dirty = useMemo(() => Object.keys(f).some(k => (f[k] || '') !== (me[k] || '')), [f, me]);
  const ck = useChecks(profileRules(f, customer));
  const pwCk = useChecks({ next: () => passwordError(pw.next, me.email) });
  const save = async e => {
    e.preventDefault(); setErr('');
    const bad = ck.firstError(); if (bad) return setErr(bad);
    try { setMe(await api('/account', { method: 'PUT', body: f })); toast('Your details are saved.'); } catch (e2) { setErr(e2.message); }
  };
  const savePw = async e => {
    e.preventDefault(); setPwErr('');
    const bad = pwCk.firstError(); if (bad) return setPwErr(bad);
    try { await api('/account/password', { method: 'PUT', body: pw }); setPw({ current: '', next: '' }); toast('Your password is changed.'); } catch (e2) { setPwErr(e2.message); }
  };
  return (
    <div className="account-page">
      <div className="page-head-row">
        <div><h1 className="page-title">Account</h1><p className="muted">{me.role === 'admin' ? 'Admin' : 'Customer'} since {fmtDate(me.created_at)}</p></div>
        <button className="btn btn-ghost" onClick={logout}><LogOut size={16} /> Log out</button>
      </div>
      <div className="account-grid">
        <form className="panel glass" onSubmit={save} noValidate>
          <h2>Your details</h2>
          <ProfileFields f={f} set={set} withAddress={customer} ck={ck} />
          <ErrorNote>{err}</ErrorNote>
          <button className="btn btn-solid" disabled={!dirty}>Save changes</button>
        </form>
        <form className="panel glass" onSubmit={savePw}>
          <h2>Password</h2>
          <Field label="Current password"><input type="password" value={pw.current} onChange={e => setPw({ ...pw, current: e.target.value })} required autoComplete="current-password" /></Field>
          <Field label="New password" hint="At least 8 characters, with a letter and a number." error={pwCk.err('next')}><input type="password" value={pw.next} onChange={e => setPw({ ...pw, next: e.target.value })} onBlur={pwCk.blur('next')} required minLength={8} maxLength={72} autoComplete="new-password" /></Field>
          <ErrorNote>{pwErr}</ErrorNote>
          <button className="btn btn-ghost">Change password</button>
        </form>
        {customer && <div className="span-all"><LoyaltyCard card={loyalty} /></div>}
        {customer && <Link to="/orders" className="panel glass account-orders"><Package size={20} /><span><strong>My orders</strong><small className="muted">Everything you bought, with the promo codes you used.</small></span><ArrowRight size={18} /></Link>}
      </div>
    </div>
  );
}
