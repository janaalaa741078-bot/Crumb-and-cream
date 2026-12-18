import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api } from './api.js';
import { Toasts, Spinner } from './ui.jsx';
import { StoreShell } from './store.jsx';
import { AdminShell } from './admin.jsx';
import { Intro } from './intro.jsx';

const AppCtx = createContext(null);
export const useApp = () => useContext(AppCtx);

/* ---------- hash router: #/path?key=value ---------- */
function parseHash() {
  const h = location.hash.slice(1) || '/';
  const [path, qs = ''] = h.split('?');
  return { path: path || '/', query: Object.fromEntries(new URLSearchParams(qs)) };
}
export function go(path, query) {
  const qs = query
    ? new URLSearchParams(Object.entries(query).filter(([, v]) => v !== '' && v != null && v !== false)).toString()
    : '';
  location.hash = path + (qs ? '?' + qs : '');
}
export function Link({ to, children, ...rest }) {
  return <a href={'#' + to} {...rest}>{children}</a>;
}

export default function App() {
  const [route, setRoute] = useState(parseHash);
  const lastPath = useRef(route.path);
  const [me, setMe] = useState(undefined); // undefined = still loading
  const [cart, setCart] = useState({ items: [], subtotal: 0, count: 0 });
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const onHash = () => {
      const r = parseHash();
      if (r.path !== lastPath.current) window.scrollTo({ top: 0 });
      lastPath.current = r.path;
      setRoute(r);
    };
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);

  const toast = useCallback((message, kind = 'ok') => {
    const id = Math.random().toString(36).slice(2);
    setToasts(t => [...t.slice(-2), { id, message, kind }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), kind === 'error' ? 6500 : 4000);
  }, []);
  const dismiss = id => setToasts(t => t.filter(x => x.id !== id));

  const refreshCart = useCallback(async (who = me) => {
    if (who?.role !== 'customer') { setCart({ items: [], subtotal: 0, count: 0 }); return; }
    try { setCart(await api('/cart')); } catch { /* ignore */ }
  }, [me]);

  useEffect(() => { api('/auth/me').then(setMe).catch(() => setMe(null)); }, []);
  useEffect(() => { if (me !== undefined) refreshCart(me); }, [me, refreshCart]);

  const logout = async () => {
    await api('/auth/logout', { method: 'POST' });
    setMe(null);
    go('/');
    toast('You are logged out.');
  };

  const ctx = { route, me, setMe, cart, setCart, refreshCart, toast, logout };
  const isAdminRoute = route.path.startsWith('/admin');

  return (
    <AppCtx.Provider value={ctx}>
      <div className="aurora" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="grain" aria-hidden="true" />
      {me === undefined ? <div className="boot"><Spinner label="Warming the oven" /></div>
        : <Intro route={route} setRoute={setRoute} admin={me?.role === 'admin'}>
            {isAdminRoute ? <AdminShell /> : <StoreShell />}
          </Intro>}
      <Toasts items={toasts} dismiss={dismiss} />
    </AppCtx.Provider>
  );
}
