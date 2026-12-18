import { Children, isValidElement, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Minus, Plus, Loader2, ChevronDown, Check } from 'lucide-react';
import { money } from './api.js';

export function SlidingNav({ children, preview = true, ...props }) {
  const marker = useRef(null);
  const hovered = useRef(null);

  useLayoutEffect(() => {
    const bar = marker.current;
    const row = bar.parentElement;
    const items = [...row.querySelectorAll(':scope > a, :scope > details > summary')];
    function measure() {
      const focused = preview && items.find(item => item.matches(':focus-visible'));
      const active = items.find(item => item.matches('.on, .active'));
      const item = focused || (items.includes(hovered.current) && hovered.current) || active;
      const target = item?.querySelector('.tab-ic') || item;
      const rect = target?.getBoundingClientRect();
      if (!rect?.width) {
        bar.style.opacity = '0';
        return;
      }
      // Work in the row's scroll coordinates so the marker moves with the chips.
      const bounds = row.getBoundingClientRect();
      const x = rect.left - bounds.left - row.clientLeft + row.scrollLeft;
      bar.style.top = (rect.top - bounds.top - row.clientTop) + 'px';
      bar.style.height = rect.height + 'px';
      bar.style.transform = `translateX(${x}px) scaleX(${rect.width / bar.offsetWidth})`;
      bar.style.opacity = '1';
    }
    function hover(event) {
      if (event.pointerType === 'touch') return;
      hovered.current = items.find(item => item.contains(event.target));
      measure();
    }
    function leave() {
      hovered.current = null;
      measure();
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    items.forEach(item => observer.observe(item));
    row.addEventListener('scroll', measure, { passive: true });
    if (preview) {
      row.addEventListener('pointerover', hover);
      row.addEventListener('pointerleave', leave);
      row.addEventListener('focusin', measure);
      row.addEventListener('focusout', measure);
    }
    return () => {
      observer.disconnect();
      row.removeEventListener('scroll', measure);
      row.removeEventListener('pointerover', hover);
      row.removeEventListener('pointerleave', leave);
      row.removeEventListener('focusin', measure);
      row.removeEventListener('focusout', measure);
    };
  }, [children, preview]);

  return <nav {...props}><span ref={marker} className="nav-marker" aria-hidden="true" />{children}</nav>;
}

/* ---------- Photo: the product's picture from /menu/, or a drawn cup in the
   product colour when there is none (or it fails to load). ---------- */
const broken = new Set();
export function Photo({ p, size = 160, className = '' }) {
  const [, redraw] = useState(0);
  const file = p?.image_file;
  if (file && !broken.has(file)) {
    return <img className={'photo' + (/\.svg$/.test(file) ? '' : ' real') + ' ' + className} src={`/menu/${file}`} alt={p.name || ''} width={size} height={size} loading="lazy" decoding="async" draggable="false"
      onError={() => { broken.add(file); redraw(n => n + 1); }} />;
  }
  return <Drawn hex={p?.accent_hex || '#8B5A2B'} size={size} label={p?.name} className={className} />;
}
function Drawn({ hex, size, label, className }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg className={'photo drawn ' + className} viewBox="0 0 200 240" width={size * 0.83} height={size} role="img" aria-label={label || 'Product'}>
      <defs>
        <linearGradient id={`f${id}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={hex} stopOpacity=".75" /><stop offset="1" stopColor={hex} /></linearGradient>
      </defs>
      <ellipse cx="100" cy="222" rx="62" ry="8" fill="#3b2416" opacity=".15" />
      <path d="M48 76 L152 76 L140 206 Q139 214 130 214 L70 214 Q61 214 60 206 Z" fill={`url(#f${id})`} />
      <path d="M48 76 L152 76 L140 206 Q139 214 130 214 L70 214 Q61 214 60 206 Z" fill="#fff" fillOpacity=".18" stroke="#fff" strokeWidth="2.5" />
      <rect x="42" y="64" width="116" height="16" rx="8" fill="#fffaf2" />
      <path d="M64 90 L72 200" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".5" />
      <path d="M84 52 c-8 -10 8 -16 0 -28 M116 52 c-8 -10 8 -16 0 -28" fill="none" stroke={hex} strokeWidth="4" strokeLinecap="round" opacity=".45" />
    </svg>
  );
}

export function VisuallyHiddenHeading({ children }) {
  return <h2 className="visually-hidden">{children}</h2>;
}

/* ---------- Availability (C2: "see whether they are available") ---------- */
export function Availability({ stock, level = 5, compact }) {
  if (stock <= 0) return <span className="avail out">{compact ? 'Sold out' : 'Out of stock'}</span>;
  if (stock < level || stock <= 3) return <span className="avail low">Only {stock} left</span>;
  return <span className="avail ok">In stock</span>;
}

/* ---------- Odometer numbers ---------- */
export function Odometer({ value, format = v => String(v) }) {
  const t = format(value);
  return (
    <span className="odo" aria-label={t}>
      {t.split('').map((ch, i) => /\d/.test(ch)
        ? <Digit key={t.length - i} d={+ch} delay={i * 40} />
        : <span key={'s' + (t.length - i)} aria-hidden>{ch}</span>)}
    </span>
  );
}
function Digit({ d, delay }) {
  const [v, setV] = useState(0);
  useEffect(() => { const x = setTimeout(() => setV(d), 40); return () => clearTimeout(x); }, [d]);
  return (
    <span className="odo-d" aria-hidden>
      <span style={{ transform: `translateY(${-v * 10}%)`, transitionDelay: `${delay}ms` }}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => <span key={n}>{n}</span>)}
      </span>
    </span>
  );
}

/* ---------- Form bits ---------- */
export function Field({ label, hint, error, children, className = '' }) {
  return (
    <label className={'field ' + className}>
      <span className="f-label">{label}</span>
      {children}
      {hint && !error && <span className="f-hint">{hint}</span>}
      {error && <span className="f-error">{error}</span>}
    </label>
  );
}

export function Stepper({ value, min = 1, max = 10, onChange, disabled }) {
  return (
    <span className="stepper">
      <button type="button" aria-label="One less" disabled={disabled || value <= min} onClick={() => onChange(value - 1)}><Minus size={15} /></button>
      <span aria-live="polite">{value}</span>
      <button type="button" aria-label="One more" disabled={disabled || value >= max} onClick={() => onChange(value + 1)}><Plus size={15} /></button>
    </span>
  );
}

export const Spinner = ({ label = 'Loading' }) => (
  <div className="spinner" role="status"><Loader2 size={20} className="spin" /> {label}…</div>
);

export const Empty = ({ title, children, action }) => (
  <div className="empty-state glass">
    <h3>{title}</h3>
    {children && <p>{children}</p>}
    {action}
  </div>
);

export const ErrorNote = ({ children }) => children ? <p className="error-note" role="alert">{children}</p> : null;

/* ---------- Side sheet (a bottom sheet on phones) ---------- */
export function Sheet({ open, title, onClose, children, wide }) {
  useEffect(() => {
    if (!open) return;
    const k = e => e.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    const html = document.documentElement; const was = html.style.overflow; html.style.overflow = 'hidden';
    return () => { removeEventListener('keydown', k); html.style.overflow = was; };
  }, [open, onClose]);
  return createPortal(
    <div className={'sheet-wrap' + (open ? ' open' : '')} aria-hidden={!open} inert={open ? undefined : ''}>
      <div className="sheet-scrim" onClick={onClose} />
      <aside className={'sheet' + (wide ? ' wide' : '')} role="dialog" aria-modal="true" aria-label={title}>
        <header><h2>{title}</h2><button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button></header>
        <div className="sheet-body">{open && children}</div>
      </aside>
    </div>, document.body);
}

/* ---------- Toasts ---------- */
export function Toasts({ items, dismiss }) {
  return (
    <div className="toasts" aria-live="polite">
      {items.map(t => (
        <div key={t.id} className={'toast' + (t.kind === 'error' ? ' err' : '')}>
          <span>{t.message}</span>
          <button className="toast-x" aria-label="Dismiss" onClick={() => dismiss(t.id)}><X size={14} /></button>
        </div>
      ))}
    </div>
  );
}

/* ---------- DataTable: a table on wide screens; on phones every row turns
   into a glass card with each value labelled (data-label), so nothing has
   to scroll sideways. cols: [{ key, label, render(row), num, className, hideSm }] ---------- */
export function DataTable({ cols, rows, rowKey, rowClass, empty, className = '' }) {
  if (!rows.length && empty) return empty;
  return (
    <table className={'dt ' + className}>
      <thead><tr>{cols.map(c => <th key={c.key} className={(c.num ? 'num ' : '') + (c.className || '')}>{c.label}</th>)}</tr></thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={rowKey(r)} className={rowClass?.(r) || ''} style={{ '--i': Math.min(i, 14) }}>
            {cols.map(c => (
              <td key={c.key} data-label={c.label || undefined} className={(c.num ? 'num ' : '') + (c.className || '') + (c.hideSm ? ' hide-sm' : '')}>
                {c.render ? c.render(r) : r[c.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ---------- Charts ---------- */
export function AreaChart({ data, valueKey = 'total', labelKey = 'label', height = 220, format = money }) {
  const [hover, setHover] = useState(null);
  const gid = useId().replace(/:/g, '');
  const svgRef = useRef(null);
  if (!data.length) return null;
  const W = 640, H = height, P = { l: 8, r: 8, t: 14, b: 24 };
  const max = Math.max(...data.map(d => Number(d[valueKey])), 1) * 1.15;
  const x = i => P.l + (i * (W - P.l - P.r)) / Math.max(data.length - 1, 1);
  const y = v => P.t + (1 - Number(v) / max) * (H - P.t - P.b);
  const pts = data.map((d, i) => [x(i), y(d[valueKey])]);
  const line = pts.map((p, i) => (i ? `L${p[0]},${p[1]}` : `M${p[0]},${p[1]}`)).join(' ');
  const h = hover ?? data.length - 1;
  const pick = clientX => {
    const r = svgRef.current.getBoundingClientRect();
    const px = ((clientX - r.left) / r.width) * W;
    setHover(Math.max(0, Math.min(data.length - 1, Math.round(((px - P.l) / (W - P.l - P.r)) * (data.length - 1)))));
  };
  const every = Math.ceil(data.length / 7);
  return (
    <div className="chart">
      <div className="chart-read"><span>{data[h][labelKey]}</span><strong>{format(data[h][valueKey])}</strong>{data[h].orders != null && <em>{data[h].orders} orders</em>}</div>
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} onPointerMove={e => pick(e.clientX)} onPointerDown={e => pick(e.clientX)} onPointerLeave={() => setHover(null)} role="img" aria-label="Sales chart">
        <defs>
          <linearGradient id={`a${gid}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#c98a4b" stopOpacity=".4" /><stop offset="1" stopColor="#c98a4b" stopOpacity="0" /></linearGradient>
          <linearGradient id={`l${gid}`} x1="0" x2="1"><stop offset="0" stopColor="#5a3320" /><stop offset=".6" stopColor="#b9773d" /><stop offset="1" stopColor="#7f9f4a" /></linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map(f => <line key={f} x1={P.l} x2={W - P.r} y1={P.t + f * (H - P.t - P.b)} y2={P.t + f * (H - P.t - P.b)} className="grid" />)}
        <path d={`${line} L${x(data.length - 1)},${H - P.b} L${P.l},${H - P.b} Z`} fill={`url(#a${gid})`} />
        <path d={line} className="line draw" pathLength="1" stroke={`url(#l${gid})`} />
        {data.map((d, i) => i % every === 0 && <text key={i} x={x(i)} y={H - 6} textAnchor={i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle'} className={'axis' + (i === h ? ' on' : '')}>{d[labelKey]}</text>)}
        <line x1={x(h)} x2={x(h)} y1={P.t} y2={H - P.b} className="cross" />
        <circle cx={x(h)} cy={y(data[h][valueKey])} r="5" className="dot" />
      </svg>
    </div>
  );
}

export function Bars({ data, valueKey, labelKey, format = v => v, hexKey }) {
  const max = Math.max(...data.map(d => Number(d[valueKey])), 1);
  return (
    <ul className="hbars">
      {data.map((d, i) => (
        <li key={i}>
          <span className="hb-label">{d[labelKey]}</span>
          <span className="hb-track"><span className="hb-fill" style={{ '--w': Number(d[valueKey]) / max, background: hexKey ? d[hexKey] : undefined, animationDelay: i * 50 + 'ms' }} /></span>
          <span className="hb-val">{format(d[valueKey])}</span>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Select: a styled stand-in for <select>. Takes the same
   <option> children and calls onChange({ target: { value } }), so it drops in
   where a native select was. A hidden native select keeps `required` working. ---------- */
const textOf = n => n == null || typeof n === 'boolean' ? '' : Array.isArray(n) ? n.map(textOf).join('') : isValidElement(n) ? textOf(n.props.children) : String(n);
function readOptions(children, out = []) {
  Children.forEach(children, c => {
    if (!isValidElement(c)) return;
    if (c.type === 'option') out.push({ value: String(c.props.value ?? textOf(c.props.children)), label: c.props.children, text: textOf(c.props.children), disabled: !!c.props.disabled });
    else if (c.props?.children) readOptions(c.props.children, out);
  });
  return out;
}
export function Select({ value, onChange, children, required, disabled, className = '', id, name, 'aria-label': ariaLabel }) {
  const opts = readOptions(children);
  const val = String(value ?? '');
  const sel = opts.findIndex(o => o.value === val);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [pos, setPos] = useState(null);
  const btn = useRef(null), list = useRef(null), typed = useRef({ s: '', t: 0 });
  const uid = useId();

  const place = () => {
    const r = btn.current.getBoundingClientRect();
    const below = innerHeight - r.bottom - 12, above = r.top - 12;
    const up = below < 220 && above > below;
    setPos({ left: r.left, width: r.width, up, top: up ? undefined : r.bottom + 6, bottom: up ? innerHeight - r.top + 6 : undefined, maxH: Math.min(320, up ? above : below) });
  };
  const show = () => { if (disabled) return; place(); setActive(sel >= 0 ? sel : 0); setOpen(true); };
  const hide = (refocus = true) => { setOpen(false); if (refocus) btn.current?.focus({ preventScroll: true }); };
  const pick = i => { const o = opts[i]; if (!o || o.disabled) return; if (o.value !== val) onChange?.({ target: { value: o.value, name } }); hide(); };

  useEffect(() => {
    if (!open) return;
    const away = e => { if (!btn.current?.contains(e.target) && !list.current?.contains(e.target)) hide(false); };
    const move = e => { if (!list.current?.contains(e.target)) place(); };
    document.addEventListener('pointerdown', away);
    addEventListener('scroll', move, true); addEventListener('resize', move);
    return () => { document.removeEventListener('pointerdown', away); removeEventListener('scroll', move, true); removeEventListener('resize', move); };
  }, [open]);
  useLayoutEffect(() => {
    const el = list.current; if (!open || !el) return;
    const over = el.getBoundingClientRect().right - (innerWidth - 12);
    if (over > 0) el.style.left = Math.max(12, pos.left - over) + 'px';
  }, [open, pos]);
  useEffect(() => { if (open) list.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' }); }, [open, active]);

  const step = (from, d) => { for (let i = from + d; i >= 0 && i < opts.length; i += d) if (!opts[i].disabled) return i; return from; };
  const onKey = e => {
    const k = e.key;
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(k)) { e.preventDefault(); show(); }
      return;
    }
    if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); hide(); }
    else if (k === 'Tab') hide(false);
    else if (k === 'ArrowDown') { e.preventDefault(); setActive(a => step(a, 1)); }
    else if (k === 'ArrowUp') { e.preventDefault(); setActive(a => step(a, -1)); }
    else if (k === 'Home') { e.preventDefault(); setActive(step(-1, 1)); }
    else if (k === 'End') { e.preventDefault(); setActive(step(opts.length, -1)); }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); pick(active); }
    else if (k.length === 1) {
      const now = Date.now(), t = typed.current;
      t.s = (now - t.t > 700 ? '' : t.s) + k.toLowerCase(); t.t = now;
      const hit = opts.findIndex(o => !o.disabled && o.text.toLowerCase().startsWith(t.s));
      if (hit >= 0) setActive(hit);
    }
  };

  return (
    <span className={'sel-wrap ' + className}>
      <button type="button" ref={btn} id={id} className={'sel' + (open ? ' open' : '')} disabled={disabled}
        aria-haspopup="listbox" aria-expanded={open} aria-controls={uid + 'l'} aria-label={ariaLabel}
        aria-activedescendant={open && active >= 0 ? `${uid}o${active}` : undefined}
        onClick={() => (open ? hide() : show())} onKeyDown={onKey}>
        <span className={'sel-val' + (sel < 0 || opts[sel].value === '' ? ' placeholder' : '')}>{sel >= 0 ? opts[sel].label : opts[0]?.label}</span>
        <ChevronDown size={16} className="sel-chev" aria-hidden="true" />
      </button>
      <select className="sel-native" tabIndex={-1} aria-hidden="true" required={required} name={name} value={val} onChange={() => {}}
        onInvalid={() => btn.current?.focus()} disabled={disabled}>
        {opts.map(o => <option key={o.value} value={o.value}>{o.text}</option>)}
      </select>
      {open && pos && createPortal(
        <ul ref={list} id={uid + 'l'} role="listbox" className={'sel-pop' + (pos.up ? ' up' : '')} tabIndex={-1}
          style={{ left: pos.left, top: pos.top, bottom: pos.bottom, minWidth: pos.width, maxHeight: pos.maxH }}
          onMouseDown={e => e.preventDefault()}>
          {opts.map((o, i) => (
            <li key={o.value + i} id={`${uid}o${i}`} data-i={i} role="option" aria-selected={i === sel} aria-disabled={o.disabled || undefined}
              className={(i === sel ? 'is-sel ' : '') + (i === active ? 'is-act' : '')}
              onMouseEnter={() => !o.disabled && setActive(i)} onClick={() => pick(i)}>
              <Check size={14} className="sel-tick" aria-hidden="true" />{o.label}
            </li>
          ))}
        </ul>, document.body)}
    </span>
  );
}

/* ---------- Chips: pick none, one or several values ---------- */
export function Chips({ options, value = [], onChange, label }) {
  const on = new Set(value.map(String));
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map(o => {
        const k = String(o.value ?? o);
        const sel = on.has(k);
        return (
          <button key={k} type="button" className={'chip' + (sel ? ' on' : '')} aria-pressed={sel}
            onClick={() => onChange(sel ? value.filter(v => String(v) !== k) : [...value, k])}>
            {o.label ?? o}{o.count != null && <small>{o.count}</small>}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Feedback for the login and sign-up forms.
   storm(): wrong details, the card shakes and the screen flashes red at the edges.
   flood(): right details, bright light washes out from the card over the screen. ---------- */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export function storm(card) {
  if (!card) return;
  card.classList.remove('storm'); void card.offsetWidth; card.classList.add('storm');
  card.addEventListener('animationend', () => card.classList.remove('storm'), { once: true });
  const v = document.createElement('div'); v.className = 'fx-vignette'; document.body.append(v);
  setTimeout(() => v.remove(), 900);
}
export function flood(card) {
  const r = card?.getBoundingClientRect();
  const x = r ? r.left + r.width / 2 : innerWidth / 2, y = r ? r.top + r.height / 2 : innerHeight / 2;
  const f = document.createElement('div'); f.className = 'fx-flood'; f.style.setProperty('--fx', x + 'px'); f.style.setProperty('--fy', y + 'px');
  document.body.append(f);
  const covered = calm() ? 120 : 620;
  return new Promise(res => setTimeout(() => {
    res();
    requestAnimationFrame(() => { f.classList.add('out'); setTimeout(() => f.remove(), 900); });
  }, covered));
}
