import { useCallback, useEffect, useState } from 'react';
import {
  LayoutGrid, Package, Boxes, Truck, TicketPercent, BarChart3, Store, LogOut, Plus, Search, Pencil,
  Archive, ArchiveRestore, Trash2, Check, X, RotateCcw, ArrowRight, Pause, Play, Building2, MoreHorizontal, ImagePlus,
} from 'lucide-react';
import { api, money, num, fmtDate, fmtDateTime, toLocalInput } from './api.js';
import { useApp, go, Link } from './app.jsx';
import { Photo, Odometer, Field, Spinner, Empty, ErrorNote, Sheet, AreaChart, Bars, Select, DataTable, Chips } from './ui.jsx';

const NAV = [
  { to: '/admin', label: 'Overview', short: 'Overview', icon: LayoutGrid },
  { to: '/admin/products', label: 'Products', short: 'Products', icon: Package },
  { to: '/admin/stock', label: 'Stock', short: 'Stock', icon: Boxes },
  { to: '/admin/supplier-orders', label: 'Supplier orders', short: 'Deliveries', icon: Truck },
  { to: '/admin/promos', label: 'Promo codes', short: 'Promos', icon: TicketPercent },
  { to: '/admin/reports', label: 'Reports', short: 'Reports', icon: BarChart3 },
  { to: '/admin/suppliers', label: 'Suppliers', short: 'Suppliers', icon: Building2 },
];
const PHONE_TABS = 4; // the first four sit in the phone tab bar; the rest go under "More"
const BAKERY_CAT = 'Bakery & Chocolate Fudge';

/* =================================================================== */
/* Shell                                                               */
/* =================================================================== */
export function AdminShell() {
  const { me, route, logout } = useApp();
  const [badges, setBadges] = useState({});
  const [more, setMore] = useState(false);
  const p = route.path;
  const refreshBadges = useCallback(() => {
    if (me?.role === 'admin') api('/admin/overview').then(d => setBadges({ stock: d.kpi.low_stock, orders: d.kpi.pending_supplier_orders })).catch(() => {});
  }, [me]);
  useEffect(refreshBadges, [refreshBadges, p]);
  useEffect(() => setMore(false), [p]);

  if (!me || me.role !== 'admin') {
    return <div className="store"><main className="s-main"><Empty title="Admins only." action={<Link className="btn btn-solid" to="/login">Log in as an admin</Link>}>The dashboard is for the people who run the store.</Empty></main></div>;
  }
  const editMatch = p.match(/^\/admin\/products\/(\d+|new)$/);
  let page;
  if (p === '/admin') page = <Overview />;
  else if (p === '/admin/products') page = <ProductsAdmin />;
  else if (editMatch) page = <ProductEditor key={editMatch[1]} id={editMatch[1]} onChange={refreshBadges} />;
  else if (p === '/admin/stock') page = <StockAdmin onChange={refreshBadges} />;
  else if (p === '/admin/supplier-orders') page = <SupplierOrders onChange={refreshBadges} />;
  else if (p === '/admin/promos') page = <Promos />;
  else if (p === '/admin/reports') page = <Reports />;
  else if (p === '/admin/suppliers') page = <Suppliers />;
  else page = <Empty title="This page does not exist." action={<Link className="btn btn-solid" to="/admin">Back to the overview</Link>} />;

  const active = to => (to === '/admin' ? p === '/admin' : p.startsWith(to));
  const badgeOf = to => (to === '/admin/stock' ? badges.stock : to === '/admin/supplier-orders' ? badges.orders : 0);
  const current = NAV.find(n => active(n.to));
  return (
    <div className="admin">
      <nav className="dock glass" aria-label="Admin">
        <Link to="/admin" className="dock-brand" aria-label="Crumb & Cream dashboard"><span className="dock-ball" /></Link>
        <ul>
          {NAV.map(n => {
            const Icon = n.icon; const b = badgeOf(n.to);
            return (
              <li key={n.to}>
                <Link to={n.to} className={'dock-btn' + (active(n.to) ? ' active' : '')} aria-label={n.label} aria-current={active(n.to) ? 'page' : undefined}>
                  <Icon size={19} strokeWidth={1.9} />
                  {b > 0 && <span className="dock-badge">{b}</span>}
                  <span className="dock-tip">{n.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <ul className="dock-foot">
          <li><Link to="/" className="dock-btn" aria-label="View the store"><Store size={19} strokeWidth={1.9} /><span className="dock-tip">View the store</span></Link></li>
          <li><button className="dock-btn" onClick={logout} aria-label="Log out"><LogOut size={19} strokeWidth={1.9} /><span className="dock-tip">Log out</span></button></li>
        </ul>
      </nav>

      {/* phones: a title bar at the top and a tab bar at the bottom */}
      <header className="a-top glass">
        <Link to="/admin" className="a-top-brand" aria-label="Dashboard home"><span className="dock-ball" /></Link>
        <span className="a-top-title">{current?.label || 'Dashboard'}</span>
        <Link to="/" className="icon-btn" aria-label="View the store"><Store size={18} /></Link>
      </header>
      <nav className="tabbar glass" aria-label="Admin sections">
        {NAV.slice(0, PHONE_TABS).map(n => {
          const Icon = n.icon; const b = badgeOf(n.to);
          return (
            <Link key={n.to} to={n.to} className={'tab' + (active(n.to) ? ' active' : '')} aria-current={active(n.to) ? 'page' : undefined}>
              <span className="tab-ic"><Icon size={20} strokeWidth={1.9} />{b > 0 && <span className="dock-badge">{b}</span>}</span>
              <span>{n.short}</span>
            </Link>
          );
        })}
        <button className={'tab' + (NAV.slice(PHONE_TABS).some(n => active(n.to)) ? ' active' : '')} onClick={() => setMore(true)} aria-haspopup="dialog">
          <span className="tab-ic"><MoreHorizontal size={20} /></span><span>More</span>
        </button>
      </nav>
      <Sheet open={more} title="More" onClose={() => setMore(false)}>
        <nav className="m-menu">
          {NAV.slice(PHONE_TABS).map(n => { const Icon = n.icon; return <Link key={n.to} to={n.to} className={active(n.to) ? 'on' : ''}><Icon size={18} /> {n.label}</Link>; })}
          <hr />
          <Link to="/"><Store size={18} /> View the store</Link>
          <Link to="/account"><Pencil size={18} /> My account</Link>
          <button onClick={logout}><LogOut size={18} /> Log out</button>
        </nav>
      </Sheet>

      <main className="a-main" key={p}>{page}</main>
    </div>
  );
}

function Head({ title, sub, children }) {
  return (
    <div className="a-head">
      <div><h1>{title}</h1>{sub && <p className="muted">{sub}</p>}</div>
      {children && <div className="a-head-act">{children}</div>}
    </div>
  );
}

const StatusTag = ({ s }) => <span className={'status s-' + s.replace(/ /g, '-')}>{s[0].toUpperCase() + s.slice(1)}</span>;
const Thumb = ({ p, size = 42 }) => <span className="thumb" style={{ '--tint': p.accent_hex }}><Photo p={p} size={size} /></span>;
const Named = ({ p, name, sub }) => <div className="with-b"><Thumb p={p} /><div><strong>{name}</strong>{sub && <small>{sub}</small>}</div></div>;
function Segmented({ value, options, onChange, label }) {
  return (
    <div className="segmented" role="tablist" aria-label={label}>
      {options.map(([v, l]) => <button key={v} role="tab" aria-selected={value === v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>{l}</button>)}
    </div>
  );
}
function useLoad(fn, deps) {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const load = useCallback(() => { setErr(''); return fn().then(setData).catch(e => setErr(e.message)); }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [load]);
  return [data, err, load];
}

/* =================================================================== */
/* Overview                                                            */
/* =================================================================== */
function Overview() {
  const { me } = useApp();
  const [d, err] = useLoad(() => api('/admin/overview'), []);
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  if (err) return <ErrorNote>{err}</ErrorNote>;
  if (!d) return <Spinner />;
  const k = d.kpi;
  const change = k.sales_prev_month ? ((k.sales_month / k.sales_prev_month) * 100) : null;
  const daily = d.daily.map(x => ({ ...x, label: new Date(x.day + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) }));
  return (
    <div className="overview">
      <Head title={`${greet}, ${me.first_name}`} sub={new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}>
        <Link to="/admin/products/new" className="btn btn-solid"><Plus size={16} /> New product</Link>
      </Head>

      <section className="kpis" aria-label="Key figures">
        <div className="kpi glass shine k1"><span className="k-label">Sales today</span><span className="k-val"><Odometer value={Math.round(k.sales_today)} format={v => num(v)} /></span><span className="k-note">{k.orders_today} {k.orders_today === 1 ? 'order' : 'orders'} · EGP</span></div>
        <div className="kpi glass shine k2"><span className="k-label">This month so far</span><span className="k-val"><Odometer value={Math.round(k.sales_month)} format={v => num(v)} /></span><span className="k-note">{change !== null ? `${change.toFixed(0)}% of last month's ${num(Math.round(k.sales_prev_month))}` : `${k.orders_month} orders`}</span></div>
        <Link to="/admin/stock" className="kpi glass shine k3"><span className="k-label">Items running low</span><span className="k-val"><Odometer value={k.low_stock} /></span><span className="k-note">Review stock <ArrowRight size={13} /></span></Link>
        <Link to="/admin/supplier-orders" className="kpi glass shine k4"><span className="k-label">Deliveries on the way</span><span className="k-val"><Odometer value={k.pending_supplier_orders} /></span><span className="k-note">Confirm deliveries <ArrowRight size={13} /></span></Link>
      </section>

      <div className="ov-grid">
        <section className="card glass span-2">
          <header className="sec-head"><h3>Sales, last 30 days</h3><span className="muted small hide-sm">Hover or tap the line for a day</span></header>
          <AreaChart data={daily} labelKey="label" height={240} />
        </section>
        <section className="card glass">
          <header className="sec-head"><h3>Last 30 days by category</h3></header>
          <Bars data={d.byCategory} valueKey="total" labelKey="label" format={v => num(Math.round(v))} />
        </section>
        <section className="card glass">
          <header className="sec-head"><h3>Needs restocking</h3><Link className="link" to="/admin/stock">Stock <ArrowRight size={13} /></Link></header>
          {d.low.length === 0 ? <p className="muted">Everything is above its reorder level.</p> : (
            <ul className="low-list">
              {d.low.slice(0, 5).map(s => (
                <li key={s.product_id}>
                  <Thumb p={s} size={38} />
                  <div><strong>{s.product_name}</strong><span className="muted small">{s.pending_order_id ? `Delivery #${s.pending_order_id} on the way` : 'Not ordered yet'}</span></div>
                  <span className={'qty ' + s.stock_status}>{s.stock_qty}<small>/{s.reorder_level}</small></span>
                </li>
              ))}
              {d.low.length > 5 && <li className="low-more"><Link className="link" to="/admin/stock">{d.low.length - 5} more <ArrowRight size={13} /></Link></li>}
            </ul>
          )}
        </section>
        <section className="card glass span-2">
          <header className="sec-head"><h3>Latest orders</h3><Link className="link" to="/admin/reports">Reports <ArrowRight size={13} /></Link></header>
          <DataTable rowKey={o => o.order_id} rows={d.recent} cols={[
            { key: 'id', label: 'Order', render: o => <span className="mono">#{o.order_id}</span> },
            { key: 'c', label: 'Customer', render: o => <strong>{o.first_name} {o.last_name}</strong> },
            { key: 'at', label: 'Placed', render: o => fmtDateTime(o.placed_at) },
            { key: 'items', label: 'Items', num: true },
            { key: 'promo', label: 'Promo', render: o => o.promo_code ? <span className="tag">{o.promo_code}</span> : <span className="muted">—</span> },
            { key: 'total', label: 'Total', num: true, render: o => <strong>{money(o.total)}</strong> },
          ]} />
        </section>
      </div>
    </div>
  );
}

/* =================================================================== */
/* A1 Products (+ admin search, C2)                                    */
/* =================================================================== */
function ProductsAdmin() {
  const { route, toast } = useApp();
  const [q, setQ] = useState(route.query.q || '');
  const all = route.query.all !== '0';
  const cat = route.query.category || '';
  const [cats] = useLoad(() => api('/admin/categories'), []);
  const [rows, err, load] = useLoad(() => api(`/products?all=${all ? 1 : 0}&sort=name&category=${cat}&q=${encodeURIComponent(route.query.q || '')}`), [all, cat, route.query.q]);
  const set = patch => go('/admin/products', { ...route.query, ...patch });
  const toggle = async p => {
    try {
      await api(`/admin/products/${p.product_id}/active`, { method: 'PATCH', body: { is_active: !p.is_active } });
      toast(p.is_active ? `${p.name} is retired. Customers no longer see it.` : `${p.name} is back on sale.`);
      load();
    } catch (e) { toast(e.message, 'error'); }
  };
  return (
    <div>
      <Head title="Products" sub="Search the catalogue, add products and change prices, pictures or reorder rules.">
        <Link to="/admin/products/new" className="btn btn-solid"><Plus size={16} /> New product</Link>
      </Head>
      <div className="toolbar">
        <form className="a-search" onSubmit={e => { e.preventDefault(); set({ q }); }}>
          <Search size={16} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search name, supplier, milk…" aria-label="Search products" enterKeyHint="search" />
          {route.query.q && <button type="button" className="icon-btn sm" aria-label="Clear search" onClick={() => { setQ(''); set({ q: '' }); }}><X size={14} /></button>}
        </form>
        <Select value={cat} onChange={e => set({ category: e.target.value })} aria-label="Category">
          <option value="">All categories</option>
          {cats?.map(c => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}
        </Select>
        <label className="check"><input type="checkbox" checked={all} onChange={e => set({ all: e.target.checked ? '' : '0' })} /><span>Include retired</span></label>
      </div>
      <ErrorNote>{err}</ErrorNote>
      {!rows ? <Spinner /> : (
        <DataTable rowKey={p => p.product_id} rows={rows} rowClass={p => (p.is_active ? '' : 'retired')}
          empty={<Empty title="No products match.">Try another word or category.</Empty>}
          cols={[
            { key: 'name', label: 'Product', className: 'lead', render: p => <Named p={p} name={p.name} sub={p.brand} /> },
            { key: 'cat', label: 'Category', render: p => <>{p.category}{p.serving && <small>{p.serving} · {p.size_ml} ml · {p.milk}</small>}</> },
            { key: 'price', label: 'Price', num: true, render: p => money(p.price) },
            { key: 'stock', label: 'In stock', num: true, render: p => <span className={'qty ' + (p.stock_qty === 0 ? 'out' : p.stock_qty < p.reorder_level ? 'low' : 'ok')}>{p.stock_qty}<small>/{p.reorder_level}</small></span> },
            { key: 'st', label: 'Status', render: p => <StatusTag s={p.is_active ? 'active' : 'retired'} /> },
            { key: 'act', label: '', className: 'row-act', render: p => <>
              <Link to={`/admin/products/${p.product_id}`} className="btn btn-ghost btn-sm"><Pencil size={13} /> Edit</Link>
              <button className="btn btn-ghost btn-sm" onClick={() => toggle(p)}>{p.is_active ? <><Archive size={13} /> Retire</> : <><ArchiveRestore size={13} /> Restore</>}</button>
            </> },
          ]} />
      )}
    </div>
  );
}

const blankProduct = () => ({
  name: '', supplier_id: '', category_id: '', calories: 250, description: '', image_file: '', accent_hex: '#8B5A2B',
  price: '', stock_qty: 20, reorder_level: 6, reorder_qty: 24, specs: [],
  isDrink: true,
  drink: { serving: 'Iced', size_ml: 400, milk: 'Whole milk', sweetness: 'Classic', caffeine_mg: 120 },
});

function ProductEditor({ id, onChange }) {
  const { toast } = useApp();
  const isNew = id === 'new';
  const [meta, setMeta] = useState(null);
  const [f, setF] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState(false);
  useEffect(() => {
    Promise.all([api('/catalog/meta'), api('/admin/suppliers'), api('/admin/categories'), api('/admin/images')])
      .then(([m, s, c, img]) => setMeta({ ...m, suppliers: s, cats: c, images: img })).catch(e => setErr(e.message));
    if (isNew) setF(blankProduct());
    else api(`/admin/products/${id}`).then(p => {
      const b = blankProduct();
      setF({
        ...p, image_file: p.image_file || '', specs: p.specs, isDrink: !!p.serving,
        drink: p.serving ? { serving: p.serving, size_ml: p.size_ml, milk: p.milk, sweetness: p.sweetness, caffeine_mg: p.caffeine_mg } : b.drink,
      });
    }).catch(e => setErr(e.message));
  }, [id, isNew]);
  if (err && !f) return <Empty title={err} action={<Link to="/admin/products" className="btn btn-solid">Back to products</Link>} />;
  if (!f || !meta) return <Spinner />;
  const isBakery = meta.cats.find(c => String(c.category_id) === String(f.category_id))?.name === BAKERY_CAT;
  const isDrink = f.isDrink && !isBakery;
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const setD = k => e => setF({ ...f, drink: { ...f.drink, [k]: e.target.value } });
  const setSpec = (i, patch) => setF({ ...f, specs: f.specs.map((s, j) => (j === i ? { ...s, ...patch } : s)) });
  const hexOk = /^#[0-9a-f]{6}$/i.test(f.accent_hex);
  const save = async e => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      const { isDrink: _d, ...rest } = f;
      const body = { ...rest, image_file: f.image_file || null, drink: isDrink ? f.drink : null, specs: f.specs.filter(s => s.label.trim() || s.value.trim()) };
      const r = await api(isNew ? '/admin/products' : `/admin/products/${id}`, { method: isNew ? 'POST' : 'PUT', body });
      toast(isNew ? `${f.name} is added to the catalogue.` : `${f.name} is saved.`);
      onChange?.();
      go(isNew ? `/admin/products/${r.product_id}` : '/admin/products');
    } catch (e2) { setErr(e2.message); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    setBusy(false);
  };
  const preview = { ...f, image_file: f.image_file || null, accent_hex: hexOk ? f.accent_hex : '#8B5A2B' };
  return (
    <form onSubmit={save} className="editor">
      <Head title={isNew ? 'New product' : f.name} sub={isNew ? 'Add an item with its price, picture and reorder rules.' : `Sold ${f.times_sold} times. Stock changes only through sales and confirmed deliveries, so it is read-only here.`}>
        <Link to="/admin/products" className="btn btn-ghost">Cancel</Link>
        <button className="btn btn-solid" disabled={busy}>{busy ? 'Saving…' : isNew ? 'Add product' : 'Save changes'}</button>
      </Head>
      <ErrorNote>{err}</ErrorNote>
      <div className="editor-grid">
        <section className="card glass">
          <h3>Product</h3>
          <div className="grid-2">
            <Field label="Name" className="span-2"><input value={f.name} onChange={set('name')} required maxLength={90} /></Field>
            <Field label="Supplier"><Select value={f.supplier_id} onChange={set('supplier_id')} required aria-label="Supplier"><option value="">Choose…</option>{meta.suppliers.map(s => <option key={s.supplier_id} value={s.supplier_id}>{s.name}</option>)}</Select></Field>
            <Field label="Category"><Select value={f.category_id} onChange={set('category_id')} required aria-label="Category"><option value="">Choose…</option>{meta.cats.map(c => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}</Select></Field>
            <Field label="Price (EGP)"><input type="number" inputMode="decimal" min="0.01" step="0.01" value={f.price} onChange={set('price')} required /></Field>
            <Field label="Calories (kcal)"><input type="number" inputMode="numeric" min="0" max="2000" value={f.calories} onChange={set('calories')} required /></Field>
            <Field label="Description" className="span-2" hint={`${f.description.length}/700 · at least 20 characters`}><textarea rows="4" value={f.description} onChange={set('description')} required maxLength={700} /></Field>
          </div>
        </section>
        <section className="card glass photo-card" style={{ '--tint': preview.accent_hex }}>
          <h3>Picture &amp; colour</h3>
          <button type="button" className="photo-pick" onClick={() => setPicking(true)} aria-label="Choose a picture">
            <span className="halo" /><Photo p={preview} size={200} />
            <span className="photo-pick-tag"><ImagePlus size={15} /> {f.image_file ? 'Change picture' : 'Choose a picture'}</span>
          </button>
          {f.image_file && <p className="muted small center mono">{f.image_file} · <button type="button" className="link" onClick={() => setF({ ...f, image_file: '' })}>remove</button></p>}
          <Field label="Glow colour" hint="Used for the glow behind the picture."><div className="inline"><input type="color" value={hexOk ? f.accent_hex : '#8b5a2b'} onChange={set('accent_hex')} aria-label="Pick colour" /><input value={f.accent_hex} onChange={set('accent_hex')} maxLength={7} /></div></Field>
        </section>

        <section className="card glass">
          <h3>Stock and reorder rule</h3>
          <div className="grid-3">
            <Field label={isNew ? 'Opening stock' : 'In stock now'}>{isNew ? <input type="number" inputMode="numeric" min="0" value={f.stock_qty} onChange={set('stock_qty')} required /> : <input value={f.stock_qty} readOnly tabIndex={-1} />}</Field>
            <Field label="Reorder below"><input type="number" inputMode="numeric" min="0" value={f.reorder_level} onChange={set('reorder_level')} required /></Field>
            <Field label="Reorder quantity"><input type="number" inputMode="numeric" min="1" max="1000" value={f.reorder_qty} onChange={set('reorder_qty')} required /></Field>
          </div>
          <p className="muted small">When a sale takes stock below “Reorder below”, the database places a supplier order for “Reorder quantity” units by itself (trigger T3). The quantity must be larger than the level.</p>
        </section>

        <section className="card glass">
          <div className="sec-head"><h3>Drink profile</h3>
            <label className="check"><input type="checkbox" checked={isDrink} disabled={isBakery} onChange={e => setF({ ...f, isDrink: e.target.checked })} /><span>This is a ready drink</span></label>
          </div>
          {isBakery ? <p className="muted small">Bakery items have no drink profile (trigger T1c refuses one).</p>
            : !isDrink ? <p className="muted small">Tick the box for drinks. Leave it off for tins, pouches and beans.</p> : (
            <div className="grid-2">
              <Field label="Served"><Select value={f.drink.serving} onChange={setD('serving')} aria-label="Served">{meta.servings.map(s => <option key={s}>{s}</option>)}</Select></Field>
              <Field label="Milk"><Select value={f.drink.milk} onChange={setD('milk')} aria-label="Milk">{meta.milks.map(s => <option key={s}>{s}</option>)}</Select></Field>
              <Field label="Sweetness"><Select value={f.drink.sweetness} onChange={setD('sweetness')} aria-label="Sweetness">{meta.sweetness.map(s => <option key={s}>{s}</option>)}</Select></Field>
              <Field label="Size (ml)"><input type="number" inputMode="numeric" min="100" max="1000" value={f.drink.size_ml} onChange={setD('size_ml')} required /></Field>
              <Field label="Caffeine (mg)" hint="0 for caffeine free"><input type="number" inputMode="numeric" min="0" max="400" value={f.drink.caffeine_mg} onChange={setD('caffeine_mg')} required /></Field>
            </div>
          )}
        </section>

        <section className="card glass span-2">
          <div className="sec-head"><h3>Details</h3><button type="button" className="btn btn-ghost btn-sm" onClick={() => setF({ ...f, specs: [...f.specs, { label: '', value: '' }] })} disabled={f.specs.length >= 12}><Plus size={13} /> Add detail</button></div>
          {f.specs.length === 0 ? <p className="muted small">Optional facts shown on the product page, like “Origin: Uji, Kyoto” or “Pieces: 6”.</p> : (
            <div className="rows">
              {f.specs.map((s, i) => (
                <div key={i} className="row-line">
                  <input value={s.label} onChange={e => setSpec(i, { label: e.target.value })} placeholder="Name, e.g. Origin" aria-label={`Detail ${i + 1} name`} maxLength={30} />
                  <input value={s.value} onChange={e => setSpec(i, { value: e.target.value })} placeholder="Value" aria-label={`Detail ${i + 1} value`} maxLength={80} />
                  <button type="button" className="icon-btn" aria-label="Remove detail" onClick={() => setF({ ...f, specs: f.specs.filter((_, j) => j !== i) })}><Trash2 size={15} /></button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
      <div className="editor-foot">
        <Link to="/admin/products" className="btn btn-ghost">Cancel</Link>
        <button className="btn btn-solid" disabled={busy}>{busy ? 'Saving…' : isNew ? 'Add product' : 'Save changes'}</button>
      </div>

      <Sheet open={picking} title="Choose a picture" onClose={() => setPicking(false)} wide>
        <ul className="img-grid">
          <li><button type="button" className={!f.image_file ? 'on' : ''} onClick={() => { setF({ ...f, image_file: '' }); setPicking(false); }}><Photo p={{ accent_hex: preview.accent_hex }} size={90} /><span>No picture</span></button></li>
          {meta.images.map(img => (
            <li key={img}><button type="button" className={f.image_file === img ? 'on' : ''} onClick={() => { setF({ ...f, image_file: img }); setPicking(false); }}>
              <Photo p={{ image_file: img, name: img }} size={90} /><span>{img.replace(/\.(svg|webp|png|jpg)$/, '').replace(/-/g, ' ')}</span>
            </button></li>
          ))}
        </ul>
      </Sheet>
    </form>
  );
}

/* =================================================================== */
/* A2 Stock                                                            */
/* =================================================================== */
function StockAdmin({ onChange }) {
  const { toast, route } = useApp();
  const status = route.query.status || 'attention';
  const [q, setQ] = useState('');
  const [ordering, setOrdering] = useState(null);
  const [qty, setQty] = useState(0);
  const [rows, err, load] = useLoad(() => api(`/admin/stock?status=${status}&q=${encodeURIComponent(q)}`), [status, q]);
  const reorder = async s => {
    try {
      const r = await api('/admin/supplier-orders', { method: 'POST', body: { product_id: s.product_id, quantity: Number(qty) } });
      toast(`Delivery #${r.supplier_order_id}: ${qty} × ${s.product_name} from ${s.brand}.`);
      setOrdering(null); load(); onChange();
    } catch (e) { toast(e.message, 'error'); }
  };
  return (
    <div>
      <Head title="Stock" sub="Every product against the level where it is reordered." />
      <div className="toolbar">
        <Segmented label="Stock filter" value={status} onChange={v => go('/admin/stock', { status: v })}
          options={[['attention', 'Needs attention'], ['out', 'Sold out'], ['low', 'Low'], ['ok', 'Healthy'], ['all', 'All']]} />
        <div className="a-search"><Search size={16} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Filter by product or supplier" aria-label="Filter stock" /></div>
      </div>
      <ErrorNote>{err}</ErrorNote>
      {!rows ? <Spinner /> : (
        <DataTable rowKey={s => s.product_id} rows={rows}
          empty={<Empty title="Nothing here.">{status === 'attention' ? 'Everything is above its reorder level.' : 'No products match.'}</Empty>}
          cols={[
            { key: 'p', label: 'Product', className: 'lead', render: s => <Named p={s} name={s.product_name} sub={`${s.brand} · ${s.category}`} /> },
            { key: 'm', label: 'Stock vs reorder level', render: s => <div className="meter"><span className="meter-track"><span className={'meter-fill ' + s.stock_status} style={{ width: Math.min(100, (s.stock_qty / Math.max(s.reorder_level * 3, 1)) * 100) + '%' }} /><span className="meter-mark" /></span><span className="mono">{s.stock_qty} <span className="muted">/ {s.reorder_level}</span></span></div> },
            { key: 'sold', label: 'Sold, 30 days', num: true, render: s => s.sold_30d },
            { key: 'st', label: 'Status', render: s => <StatusTag s={s.stock_status === 'ok' ? 'healthy' : s.stock_status === 'out' ? 'sold out' : 'low'} /> },
            { key: 'so', label: 'Delivery', render: s => s.pending_order_id ? <span className="small">#{s.pending_order_id} · {s.pending_qty} units<small>{s.pending_placed_by ? 'by hand' : 'automatic'}, since {fmtDate(s.pending_since)}</small></span> : <span className="muted">—</span> },
            { key: 'act', label: '', className: 'row-act', render: s => s.pending_order_id ? <Link className="btn btn-ghost btn-sm" to="/admin/supplier-orders">View delivery</Link>
              : ordering === s.product_id ? (
                <span className="inline">
                  <input type="number" inputMode="numeric" min="1" value={qty} onChange={e => setQty(e.target.value)} className="qty-in" aria-label="Units to order" />
                  <button className="btn btn-solid btn-sm" onClick={() => reorder(s)} disabled={!(Number(qty) >= 1)}>Order</button>
                  <button className="icon-btn" aria-label="Cancel" onClick={() => setOrdering(null)}><X size={14} /></button>
                </span>
              ) : <button className="btn btn-ghost btn-sm" onClick={() => { setOrdering(s.product_id); setQty(s.reorder_qty); }}><RotateCcw size={13} /> Reorder</button> },
          ]} />
      )}
    </div>
  );
}

/* =================================================================== */
/* A3 Supplier orders                                                  */
/* =================================================================== */
/* Place an order by hand. A product that already has a delivery on the way
   cannot get a second one (trigger T4), so those are listed but disabled. */
function NewSupplierOrder({ onDone, onCancel }) {
  const { toast } = useApp();
  const [stock, err0] = useLoad(() => api('/admin/stock?status=all'), []);
  const [productId, setProductId] = useState('');
  const [qty, setQty] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (!stock) return err0 ? <ErrorNote>{err0}</ErrorNote> : <Spinner />;
  const list = [...stock].sort((a, b) => a.brand.localeCompare(b.brand) || a.product_name.localeCompare(b.product_name));
  const p = list.find(s => String(s.product_id) === String(productId));
  const pick = id => { setProductId(id); setErr(''); const s = list.find(x => String(x.product_id) === String(id)); setQty(s ? String(s.reorder_qty) : ''); };
  const submit = async e => {
    e.preventDefault(); setErr('');
    if (!p) return setErr('Choose a product.');
    setBusy(true);
    try {
      const r = await api('/admin/supplier-orders', { method: 'POST', body: { product_id: p.product_id, quantity: Number(qty) } });
      toast(`Delivery #${r.supplier_order_id}: ${qty} × ${p.product_name} from ${p.brand}.`);
      onDone();
    } catch (e2) { setErr(e2.message); setBusy(false); }
  };
  return (
    <form className="sheet-form" onSubmit={submit}>
      <Field label="Product" hint="Products with a delivery already on the way cannot be picked.">
        <Select value={productId} onChange={e => pick(e.target.value)} required aria-label="Product">
          <option value="">Choose a product…</option>
          {list.map(s => <option key={s.product_id} value={s.product_id} disabled={!!s.pending_order_id}>{s.brand} · {s.product_name}{s.pending_order_id ? ' (on the way)' : s.stock_qty < s.reorder_level ? ` (${s.stock_qty} left)` : ''}</option>)}
        </Select>
      </Field>
      {p && <>
        <Field label="Units to order" hint={`Suggested: ${p.reorder_qty}, this product's usual reorder quantity.`}>
          <input type="number" inputMode="numeric" min="1" max="1000" value={qty} onChange={e => setQty(e.target.value)} required />
        </Field>
        {Number(qty) > 0 && (
          <div className="order-preview glass">
            <Thumb p={p} size={54} />
            <p><strong>{qty} × {p.product_name}</strong> from {p.brand}.<br />
              <span className="muted small">Stock goes from {p.stock_qty} to {p.stock_qty + Number(qty)} when you mark it received.</span></p>
          </div>
        )}
      </>}
      <ErrorNote>{err}</ErrorNote>
      <div className="sheet-actions"><button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button><button className="btn btn-solid" disabled={busy || !p}>{busy ? 'Placing…' : 'Place order'}</button></div>
    </form>
  );
}

function SupplierOrders({ onChange }) {
  const { toast, route } = useApp();
  const status = route.query.status || 'pending';
  const [placing, setPlacing] = useState(false);
  const [rows, err, load] = useLoad(() => api(`/admin/supplier-orders?status=${status}`), [status]);
  const act = async (o, action) => {
    try {
      const r = await api(`/admin/supplier-orders/${o.supplier_order_id}/${action}`, { method: 'POST' });
      toast(action === 'confirm' ? `Received ${o.quantity} × ${o.product_name}. Stock is now ${r.stock_qty}.` : `Delivery #${o.supplier_order_id} is cancelled.`);
      load(); onChange();
    } catch (e) { toast(e.message, 'error'); }
  };
  return (
    <div>
      <Head title="Supplier orders" sub="Order stock from a supplier, then confirm it when the delivery arrives: the units are added to stock automatically.">
        <button className="btn btn-solid" onClick={() => setPlacing(true)}><Plus size={16} /> New supplier order</button>
      </Head>
      <Sheet open={placing} title="New supplier order" onClose={() => setPlacing(false)}>
        <NewSupplierOrder onDone={() => { setPlacing(false); if (status !== 'pending') go('/admin/supplier-orders', { status: 'pending' }); else load(); onChange(); }} onCancel={() => setPlacing(false)} />
      </Sheet>
      <div className="toolbar">
        <Segmented label="Delivery filter" value={status} onChange={v => go('/admin/supplier-orders', { status: v })}
          options={[['pending', 'On the way'], ['confirmed', 'Received'], ['cancelled', 'Cancelled'], ['all', 'All']]} />
      </div>
      <ErrorNote>{err}</ErrorNote>
      {!rows ? <Spinner /> : (
        <DataTable rowKey={o => o.supplier_order_id} rows={rows}
          empty={<Empty title={status === 'pending' ? 'No deliveries are waiting.' : 'No orders here.'} />}
          cols={[
            { key: 'id', label: 'Order', render: o => <span className="mono">#{o.supplier_order_id}</span> },
            { key: 'p', label: 'Product', className: 'lead', render: o => <Named p={o} name={o.product_name} sub={`${o.stock_qty} in stock · reorder below ${o.reorder_level}`} /> },
            { key: 's', label: 'Supplier', render: o => <>{o.supplier}<small>usually {o.lead_days} days</small></> },
            { key: 'q', label: 'Units', num: true, render: o => <strong>{o.quantity}</strong> },
            { key: 'at', label: 'Placed', render: o => <>{fmtDate(o.placed_at)}<small>{o.placed_by_name || 'Automatic (stock fell low)'}</small></> },
            { key: 'w', label: o => o, render: o => o.status === 'pending'
              ? <span className={o.age_days > o.lead_days ? 'hot' : ''}>{o.age_days} {o.age_days === 1 ? 'day' : 'days'}{o.age_days > o.lead_days && ' · late'}</span>
              : <><StatusTag s={o.status} /><small>{fmtDate(o.resolved_at)} · {o.resolved_by_name || '—'}</small></> },
            { key: 'act', label: '', className: 'row-act', render: o => o.status === 'pending' && <>
              <button className="btn btn-solid btn-sm" onClick={() => act(o, 'confirm')}><Check size={13} /> Mark received</button>
              <button className="btn btn-ghost btn-sm" onClick={() => act(o, 'cancel')}>Cancel</button>
            </> },
          ].map(c => (c.key === 'w' ? { ...c, label: status === 'pending' ? 'Waiting' : 'Closed' } : c))} />
      )}
    </div>
  );
}

/* =================================================================== */
/* A4 Promo codes                                                      */
/* =================================================================== */
const blankPromo = () => {
  const s = new Date(); const e = new Date(Date.now() + 30 * 864e5);
  return { code: '', description: '', discount_type: 'percent', discount_value: 10, min_order_total: 0, max_uses: '', one_per_customer: true, first_order_only: false, category_ids: [], starts_at: toLocalInput(s), ends_at: toLocalInput(e) };
};

function Promos() {
  const { toast } = useApp();
  const [rows, err0, load] = useLoad(() => api('/admin/promos'), []);
  const [cats] = useLoad(() => api('/admin/categories'), []);
  const [edit, setEdit] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const open = p => {
    setErr('');
    setEdit(p ? { ...p, max_uses: p.max_uses ?? '', starts_at: toLocalInput(p.starts_at), ends_at: toLocalInput(p.ends_at), one_per_customer: !!p.one_per_customer, first_order_only: !!p.first_order_only, category_ids: p.category_ids.map(String) } : blankPromo());
  };
  const save = async e => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      await api(edit.promo_id ? `/admin/promos/${edit.promo_id}` : '/admin/promos', { method: edit.promo_id ? 'PUT' : 'POST', body: { ...edit, category_ids: edit.category_ids.map(Number) } });
      toast(`${edit.code.toUpperCase()} is saved.`); setEdit(null); load();
    } catch (e2) { setErr(e2.message); }
    setBusy(false);
  };
  const toggle = async p => {
    try {
      await api(`/admin/promos/${p.promo_id}/active`, { method: 'PATCH', body: { is_active: !p.is_active } });
      toast(p.is_active ? `${p.code} is paused.` : `${p.code} is switched back on.`); load();
    } catch (e) { toast(e.message, 'error'); }
  };
  const set = k => e => setEdit({ ...edit, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  return (
    <div>
      <Head title="Promo codes" sub="Discounts customers type at checkout. A code can cover the whole order or only some categories. Usage is counted from real orders.">
        <button className="btn btn-solid" onClick={() => open(null)}><Plus size={16} /> New promo code</button>
      </Head>
      <ErrorNote>{err0}</ErrorNote>
      {!rows ? <Spinner /> : (
        <DataTable rowKey={p => p.promo_id} rows={rows} cols={[
          { key: 'code', label: 'Code', className: 'lead', render: p => <><span className="code">{p.code}</span><small>{p.description}</small></> },
          { key: 'd', label: 'Discount', render: p => <><strong>{p.discount_type === 'percent' ? `${Number(p.discount_value)}% off` : `${money(p.discount_value)} off`}</strong><small>{p.categories.length ? p.categories.join(', ') : 'Whole order'}{p.min_order_total > 0 ? ` · min ${money(p.min_order_total)}` : ''}{p.first_order_only ? ' · first order' : p.one_per_customer ? ' · once each' : ''}</small></> },
          { key: 'v', label: 'Valid', render: p => <>{fmtDate(p.starts_at)} → {fmtDate(p.ends_at)}</> },
          { key: 'u', label: 'Used', render: p => <div className="meter"><span className="meter-track"><span className="meter-fill ok" style={{ width: p.max_uses ? Math.min(100, (p.times_used / p.max_uses) * 100) + '%' : '0%' }} /></span><span className="mono">{p.times_used}{p.max_uses ? ` / ${p.max_uses}` : ''}</span></div> },
          { key: 'g', label: 'Discount given', num: true, render: p => money(p.discount_given) },
          { key: 's', label: 'State', render: p => <StatusTag s={p.state} /> },
          { key: 'act', label: '', className: 'row-act', render: p => <>
            <button className="btn btn-ghost btn-sm" onClick={() => open(p)}><Pencil size={13} /> Edit</button>
            <button className="btn btn-ghost btn-sm" onClick={() => toggle(p)}>{p.is_active ? <><Pause size={13} /> Pause</> : <><Play size={13} /> Resume</>}</button>
          </> },
        ]} />
      )}
      <Sheet open={!!edit} title={edit?.promo_id ? `Edit ${edit.code}` : 'New promo code'} onClose={() => setEdit(null)}>
        {edit && (
          <form className="sheet-form" onSubmit={save}>
            <Field label="Code" hint="Capital letters and digits, 3–20 characters."><input value={edit.code} onChange={e => setEdit({ ...edit, code: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '') })} required maxLength={20} className="code-in" /></Field>
            <Field label="Description"><input value={edit.description} onChange={set('description')} required maxLength={160} /></Field>
            <div className="grid-2">
              <Field label="Type"><Select value={edit.discount_type} onChange={set('discount_type')} aria-label="Type"><option value="percent">Percent off</option><option value="fixed">Fixed amount off</option></Select></Field>
              <Field label={edit.discount_type === 'percent' ? 'Percent (1–90)' : 'Amount (EGP)'}><input type="number" inputMode="decimal" min="1" max={edit.discount_type === 'percent' ? 90 : undefined} step={edit.discount_type === 'percent' ? 1 : 'any'} value={edit.discount_value} onChange={set('discount_value')} required /></Field>
              <Field label="Minimum spend (EGP)" hint="On the items the code covers."><input type="number" inputMode="decimal" min="0" value={edit.min_order_total} onChange={set('min_order_total')} /></Field>
              <Field label="Usage limit" hint="Empty = unlimited"><input type="number" inputMode="numeric" min="1" value={edit.max_uses} onChange={set('max_uses')} /></Field>
              <Field label="Starts"><input type="datetime-local" value={edit.starts_at} onChange={set('starts_at')} required /></Field>
              <Field label="Ends"><input type="datetime-local" value={edit.ends_at} onChange={set('ends_at')} required /></Field>
            </div>
            <div className="field"><span className="f-label">Applies to</span>
              <Chips label="Categories" value={edit.category_ids} onChange={v => setEdit({ ...edit, category_ids: v })} options={(cats || []).map(c => ({ value: c.category_id, label: c.name }))} />
              <span className="f-hint">{edit.category_ids.length ? 'Only items in these categories are discounted.' : 'No category picked: the code covers the whole order.'}</span>
            </div>
            <label className="check"><input type="checkbox" checked={edit.one_per_customer} onChange={set('one_per_customer')} /><span>Each customer can use it once</span></label>
            <label className="check"><input type="checkbox" checked={edit.first_order_only} onChange={set('first_order_only')} /><span>Welcome code: only on a customer's first order</span></label>
            <ErrorNote>{err}</ErrorNote>
            <div className="sheet-actions"><button type="button" className="btn btn-ghost" onClick={() => setEdit(null)}>Cancel</button><button className="btn btn-solid" disabled={busy}>{busy ? 'Saving…' : 'Save code'}</button></div>
          </form>
        )}
      </Sheet>
    </div>
  );
}

/* =================================================================== */
/* A5 Reports                                                          */
/* =================================================================== */
function Reports() {
  const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  const [day, setDay] = useState(today.toISOString().slice(0, 10));
  const [months, setMonths] = useState(3);
  const [d, err] = useLoad(() => api(`/admin/reports?day=${day}&months=${months}`), [day, months]);
  if (err) return <ErrorNote>{err}</ErrorNote>;
  if (!d) return <Spinner label="Running reports" />;
  const period = months === 1 ? 'last month' : `last ${months} months`;
  const SalesCard = ({ title, r, children }) => (
    <section className="card glass report-sales">
      <header className="sec-head"><h3>{title}</h3>{children}</header>
      <p className="rs-label">{r.label}</p>
      <p className="rs-total">{money(r.total)}</p>
      <dl className="rs-facts">
        <div><dt>Orders</dt><dd>{r.orders}</dd></div>
        <div><dt>Items</dt><dd>{r.units}</dd></div>
        <div><dt>Before discounts</dt><dd>{money(r.gross)}</dd></div>
        <div><dt>Promo discounts</dt><dd>{r.discounts > 0 ? '−' : ''}{money(r.discounts)}</dd></div>
      </dl>
    </section>
  );
  return (
    <div className="reports">
      <Head title="Reports" sub="Sales, customers, best sellers, deliveries and promo codes, straight from the database.">
        <label className="sort"><span className="hide-sm">Rankings over</span>
          <Select value={months} onChange={e => setMonths(Number(e.target.value))} aria-label="Period for rankings">
            <option value={1}>Last month</option><option value={3}>Last 3 months</option><option value={6}>Last 6 months</option><option value={12}>Last 12 months</option>
          </Select>
        </label>
      </Head>
      <div className="rep-grid">
        <SalesCard title="Previous month" r={d.prevMonth} />
        <SalesCard title="One day" r={d.dayRow}><input type="date" value={day} onChange={e => e.target.value && setDay(e.target.value)} aria-label="Pick a day" /></SalesCard>
        <section className="card glass">
          <header className="sec-head"><h3>Sales by month</h3></header>
          <Bars data={d.byMonth} valueKey="total" labelKey="label" format={v => num(Math.round(v))} />
        </section>

        <section className="card glass span-2">
          <header className="sec-head"><h3>Top 5 customers</h3><span className="muted small">by amount paid, {period}</span></header>
          <DataTable rowKey={c => c.account_id} rows={d.topCustomers} empty={<p className="muted">No orders in this period.</p>} cols={[
            { key: 'r', label: '#', className: 'rank', render: c => d.topCustomers.indexOf(c) + 1 },
            { key: 'n', label: 'Customer', className: 'lead', render: c => <><strong>{c.first_name} {c.last_name}</strong><small>{c.email}</small></> },
            { key: 'city', label: 'City' },
            { key: 'o', label: 'Orders', num: true, render: c => c.orders },
            { key: 'l', label: 'Last order', render: c => fmtDate(c.last_order) },
            { key: 's', label: 'Paid', num: true, render: c => <strong>{money(c.spent)}</strong> },
          ]} />
        </section>
        <section className="card glass">
          <header className="sec-head"><h3>Revenue by category</h3><span className="muted small">{period}</span></header>
          <Bars data={d.byCategory} valueKey="revenue" labelKey="label" format={v => num(Math.round(v))} />
        </section>

        <section className="card glass span-3">
          <header className="sec-head"><h3>Top 10 best sellers</h3><span className="muted small">units sold, {period}</span></header>
          <DataTable rowKey={b => b.product_id} rows={d.bestSellers} empty={<p className="muted">No sales in this period.</p>} cols={[
            { key: 'r', label: '#', className: 'rank', render: b => d.bestSellers.indexOf(b) + 1 },
            { key: 'n', label: 'Product', className: 'lead', render: b => <Named p={b} name={b.name} sub={`${b.brand} · ${b.category}`} /> },
            { key: 'u', label: 'Units sold', render: b => <div className="meter"><span className="meter-track wide"><span className="meter-fill ok" style={{ width: (b.units / d.bestSellers[0].units) * 100 + '%' }} /></span><span className="mono">{b.units}</span></div> },
            { key: 'b', label: 'Buyers', num: true, render: b => b.buyers },
            { key: 'rev', label: 'Revenue', num: true, render: b => <strong>{money(b.revenue)}</strong> },
          ]} />
        </section>

        <section className="card glass span-2">
          <header className="sec-head"><h3>Pending supplier orders</h3><Link className="link" to="/admin/supplier-orders">Manage <ArrowRight size={13} /></Link></header>
          <DataTable rowKey={o => o.supplier_order_id} rows={d.pending} empty={<p className="muted">No deliveries are waiting.</p>} cols={[
            { key: 'id', label: 'Order', render: o => <span className="mono">#{o.supplier_order_id}</span> },
            { key: 'p', label: 'Product', className: 'lead', render: o => <><strong>{o.product_name}</strong><small>{o.supplier}</small></> },
            { key: 'q', label: 'Units', num: true, render: o => o.quantity },
            { key: 's', label: 'In stock now', num: true, render: o => o.stock_qty },
            { key: 'at', label: 'Placed', render: o => <>{fmtDate(o.placed_at)}<small>{o.placed_by_name}</small></> },
            { key: 'w', label: 'Waiting', render: o => <span className={o.age_days > o.lead_days ? 'hot' : ''}>{o.age_days} d{o.age_days > o.lead_days ? ' · late' : ''}</span> },
          ]} />
        </section>
        <section className="card glass">
          <header className="sec-head"><h3>Most reordered</h3><span className="muted small">received deliveries</span></header>
          {d.reorders.length === 0 ? <p className="muted">No deliveries received yet.</p> : (
            <ul className="mini-list">{d.reorders.map((r, i) => <li key={i}><span>{r.product_name}</span><span className="mono">{r.times_reordered}× · {r.units} u</span></li>)}</ul>
          )}
        </section>

        <section className="card glass span-3">
          <header className="sec-head"><h3>Promo code usage</h3><Link className="link" to="/admin/promos">Manage <ArrowRight size={13} /></Link></header>
          <DataTable rowKey={p => p.promo_id} rows={d.promoUsage} cols={[
            { key: 'c', label: 'Code', className: 'lead', render: p => <><span className="code">{p.code}</span><small>{p.description}</small></> },
            { key: 'd', label: 'Discount', render: p => <>{p.discount_type === 'percent' ? `${Number(p.discount_value)}%` : money(p.discount_value)}<small>{p.categories || 'Whole order'}</small></> },
            { key: 'u', label: 'Times used', num: true, render: p => <>{p.times_used}{p.max_uses ? <span className="muted"> / {p.max_uses}</span> : ''}</> },
            { key: 'cu', label: 'Customers', num: true, render: p => p.customers },
            { key: 'g', label: 'Discount given', num: true, render: p => money(p.discount_given) },
            { key: 'r', label: 'Revenue with code', num: true, render: p => <strong>{money(p.revenue)}</strong> },
          ]} />
        </section>
      </div>
    </div>
  );
}

/* =================================================================== */
/* Brands & suppliers                                                  */
/* =================================================================== */
const blankSupplier = () => ({ name: '', city: '', country: '', contact_name: '', email: '', phone: '', lead_days: 7 });
function Suppliers() {
  const { toast } = useApp();
  const [rows, err0, load] = useLoad(() => api('/admin/suppliers'), []);
  const [f, setF] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const save = async e => {
    e.preventDefault(); setErr(''); setBusy(true);
    try { await api('/admin/suppliers', { method: 'POST', body: f }); toast(`${f.name} is added.`); setF(null); load(); }
    catch (e2) { setErr(e2.message); }
    setBusy(false);
  };
  return (
    <div>
      <Head title="Suppliers" sub="Who we buy from, how to reach them and how long a delivery usually takes.">
        <button className="btn btn-solid" onClick={() => { setErr(''); setF(blankSupplier()); }}><Plus size={16} /> New supplier</button>
      </Head>
      <ErrorNote>{err0}</ErrorNote>
      {!rows ? <Spinner /> : (
        <ul className="supplier-grid">
          {rows.map(s => (
            <li key={s.supplier_id} className="card glass">
              <div className="sup-top"><strong>{s.name}</strong><span className="tag">{s.products} {s.products === 1 ? 'product' : 'products'}</span></div>
              <p className="muted small">{s.city}, {s.country} · delivers in about {s.lead_days} days</p>
              <dl className="sup-facts">
                <div><dt>Contact</dt><dd>{s.contact_name}</dd></div>
                <div><dt>Email</dt><dd><a href={`mailto:${s.email}`} className="link">{s.email}</a></dd></div>
                <div><dt>Phone</dt><dd className="mono">{s.phone}</dd></div>
              </dl>
              {s.products > 0 && <Link to={`/admin/products?q=${encodeURIComponent(s.name)}`} className="link small">See products <ArrowRight size={13} /></Link>}
            </li>
          ))}
        </ul>
      )}
      <Sheet open={!!f} title="New supplier" onClose={() => setF(null)}>
        {f && (
          <form className="sheet-form" onSubmit={save}>
            <Field label="Name"><input value={f.name} onChange={set('name')} required maxLength={80} /></Field>
            <div className="grid-2">
              <Field label="City"><input value={f.city} onChange={set('city')} required maxLength={60} /></Field>
              <Field label="Country"><input value={f.country} onChange={set('country')} required maxLength={60} /></Field>
              <Field label="Contact name" className="span-2"><input value={f.contact_name} onChange={set('contact_name')} required maxLength={80} /></Field>
              <Field label="Email"><input type="email" inputMode="email" value={f.email} onChange={set('email')} required maxLength={120} /></Field>
              <Field label="Phone" hint="International form, e.g. +20 3 486 2190"><input type="tel" value={f.phone} onChange={set('phone')} required maxLength={20} /></Field>
              <Field label="Usual delivery time (days)"><input type="number" inputMode="numeric" min="1" max="90" value={f.lead_days} onChange={set('lead_days')} required /></Field>
            </div>
            <ErrorNote>{err}</ErrorNote>
            <div className="sheet-actions"><button type="button" className="btn btn-ghost" onClick={() => setF(null)}>Cancel</button><button className="btn btn-solid" disabled={busy}>{busy ? 'Saving…' : 'Add supplier'}</button></div>
          </form>
        )}
      </Sheet>
    </div>
  );
}
