import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { api, money } from './api.js';
import { Link } from './app.jsx';
import './intro.css';

const TOTAL = 5.4, GAP = 1.15, FADE = 700;
const POUR = 2.4, REWIND = .9;
const CHANGE = .18;
const DOCKS = [0, 1.45, 2.7, 3.8];
const LEAVE = [.8, 2.05, 3.2, 4.4];
const LABELS = ['Whisk', 'Pour', 'Blend', 'Bake', 'Find your cup'];
const PHOTOS = ['mug-matcha', 'glass-matcha', 'glass-caramel', 'smoothie-orange', 'smoothie-berry',
  'plate-croissant', 'plate-cookie', 'plate-cinnamon'];
const PICKS = ['coconut-matcha-cooler', 'iced-caramel-macchiato', 'berry-banana-smoothie', 'butter-croissant'];
const SCROLL_KEYS = [' ', 'Home', 'End', 'PageDown', 'PageUp', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
const REDUCE = '(prefers-reduced-motion: reduce)';
const clamp = x => Math.max(0, Math.min(1, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (x, a, b) => clamp((x - a) / (b - a));
const easeInOutCubic = t => t < .5 ? 4 * t ** 3 : 1 - 4 * (1 - t) ** 3;
const easeOutCubic = t => 1 - (1 - t) ** 3;
const jump = (top = 0) => window.scrollTo({ top, behavior: 'instant' });

let finishedHere = false;
function seen() {
  try { return finishedHere || sessionStorage.getItem('cc-intro') === '1'; }
  catch { return finishedHere; }
}
function remember() {
  finishedHere = true;
  try { sessionStorage.setItem('cc-intro', '1'); } catch { /* private browsing */ }
}

export function Intro({ route, setRoute, admin, children }) {
  const [phase, setPhase] = useState('off');
  const [run, setRun] = useState(0);
  const [still, setStill] = useState(() => matchMedia(REDUCE).matches);
  const destination = useRef(null), leaving = useRef(false);
  const restoration = useRef(null);
  const home = route.path === '/' && !admin;
  const playing = home && phase === 'playing';
  const mounted = home && phase !== 'off';

  useLayoutEffect(() => {
    if (!home) {
      if (phase !== 'off') {
        remember();
        setPhase('off');
        jump();
      }
      return;
    }
    const replay = route.query.intro === '1';
    if (replay) {
      // Consume the request before another hash can push it into history.
      const { intro, ...query } = route.query;
      const rest = new URLSearchParams(query).toString();
      history.replaceState(history.state, '', '#/' + (rest ? '?' + rest : ''));
      setRoute({ path: '/', query });
    }
    if (replay || (phase === 'off' && !seen())) {
      destination.current = null;
      leaving.current = false;
      setStill(matchMedia(REDUCE).matches);
      setRun(n => n + 1);
      setPhase('playing');
    }
  }, [route, setRoute, home, phase]);

  const finish = useCallback((to = null) => {
    if (leaving.current) return; // the first choice wins
    leaving.current = true;
    remember();
    destination.current = to;
    setPhase('leaving');
  }, []);

  useLayoutEffect(() => {
    if (!mounted) {
      // Back can restore a different entry's copy of the manual setting.
      const restore = () => {
        if (restoration.current && history.scrollRestoration === 'manual') {
          history.scrollRestoration = restoration.current;
        }
      };
      addEventListener('popstate', restore);
      return () => removeEventListener('popstate', restore);
    }
    const old = history.scrollRestoration;
    restoration.current = old;
    history.scrollRestoration = 'manual';
    const preference = matchMedia(REDUCE);
    const change = () => setStill(preference.matches);
    const resume = e => { if (e.persisted) finish(); };
    preference.addEventListener('change', change);
    addEventListener('pagehide', remember);
    addEventListener('pageshow', resume);
    return () => {
      preference.removeEventListener('change', change);
      removeEventListener('pagehide', remember);
      removeEventListener('pageshow', resume);
      history.scrollRestoration = old;
    };
  }, [mounted, finish]);

  useLayoutEffect(() => {
    if (!mounted) return;
    jump();
    if (playing) {
      const escape = e => { if (e.key === 'Escape') finish(); };
      addEventListener('keydown', escape);
      return () => removeEventListener('keydown', escape);
    }
    // The store is already in flow. Also catch native inertia from an ongoing fling.
    const block = e => {
      if (e.type !== 'keydown' || SCROLL_KEYS.includes(e.key)) e.preventDefault();
    };
    const pin = () => { if (window.scrollY) jump(); };
    addEventListener('wheel', block, { passive: false });
    addEventListener('touchmove', block, { passive: false });
    addEventListener('keydown', block, true);
    addEventListener('scroll', pin);
    const timer = setTimeout(() => {
      pin();
      setPhase('off');
      if (destination.current) location.hash = destination.current;
    }, still ? 0 : FADE);
    return () => {
      clearTimeout(timer);
      removeEventListener('wheel', block);
      removeEventListener('touchmove', block);
      removeEventListener('keydown', block, true);
      removeEventListener('scroll', pin);
    };
  }, [mounted, playing, run, still, finish]);

  return <>
    <div className={playing ? 'intro-held' : 'intro-released'} inert={playing ? '' : undefined} aria-hidden={playing || undefined}>
      {children}
    </div>
    {mounted && <Stage key={run} still={still} playing={playing} finish={finish} />}
  </>;
}

function Stage({ playing, still, finish }) {
  const stage = useRef(null), track = useRef(null), engine = useRef(null);
  useLayoutEffect(() => {
    if (!playing) return;
    const root = stage.current;
    root.querySelector('.intro-skip').focus({ preventScroll: true });
    const film = still ? null : startFilm(root, track.current, finish);
    engine.current = film;
    window.__intro = {
      get state() { return film?.state || { s: 0, beat: 'Still', pour: 0 }; },
      finish: () => finish()
    };
    return () => {
      film?.stop();
      engine.current = null;
      delete window.__intro;
    };
  }, [playing, still, finish]);

  function follow(e) {
    const link = e.target.closest('a');
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
    finish(link.hash);
  }
  return <>
    {playing && !still && <div className="intro-track" aria-hidden="true" ref={track} />}
    <div className={'intro-stage' + (playing ? '' : ' intro-out')} ref={stage}
      inert={playing ? undefined : ''} aria-hidden={!playing || undefined} onClick={follow}>
      <div className="intro-light" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="intro-bar">
        <div className="wordmark">
          <svg className="logo" viewBox="0 0 32 32" aria-hidden="true">
            <defs><linearGradient id="intro-bean" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#4a2c19" /><stop offset="1" stopColor="#2b1a10" /></linearGradient></defs>
            <rect width="32" height="32" rx="10" fill="url(#intro-bean)" />
            <ellipse cx="16" cy="16" rx="7" ry="10" transform="rotate(30 16 16)" fill="#c98a4b" />
            <path d="M12 9q8 7 8 14" stroke="#2b1a10" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          </svg>
          <span>Crumb <em>&amp;</em> Cream</span>
        </div>
        <button className="intro-skip glass btn btn-ghost" onClick={() => finish()}>Skip intro <ArrowRight size={15} /></button>
      </div>
      <div className="intro-frame">
        {still ? <div className="intro-still">
          <h1 className="intro-title">Slow sips,<br /><em>warm crumbs.</em></h1>
          <p>Fresh coffee and warm bakes from Alexandria.</p>
          <Mug finish={finish} still />
          <Enter finish={finish} />
        </div> : <>
          <nav className="intro-nav" aria-label="Intro scenes">
            {DOCKS.map((s, i) => <button key={s} onClick={() => engine.current?.seek(s)}>{LABELS[i]}</button>)}
          </nav>
          <div className="intro-world">
            <div className="intro-scene intro-whisk">
              <h1 className="intro-title"><span>Slow</span> <em>sips</em></h1>
              <p className="intro-copy">Ceremonial matcha, whisked to order. Small-batch coffee. Bakes out of the oven at 6 am.</p>
              <p className="intro-title intro-order" aria-hidden="true">Whisked<br /><em>to order</em></p>
              <div className="intro-cue eyebrow">Scroll to pour</div>
            </div>
            <div className="intro-scene intro-pour">
              <p className="intro-title">Poured<br /><em>slowly</em></p>
              <p className="intro-copy">Espresso over cold milk and ice, made the moment you order.</p>
              <Category id={2}>See the coffee</Category>
            </div>
            <div className="intro-scene intro-blend">
              <p className="intro-title">Whole<br /><em>fruit</em></p>
              <p className="intro-copy">Blended the same morning, with no added sugar unless you ask.</p>
              <Category id={3}>See the smoothies</Category>
            </div>
            <div className="intro-scene intro-bake">
              <p className="intro-title"><span>Warm</span> <em>crumbs.</em></p>
              <p className="intro-copy">Croissants, cookies and cinnamon rolls, out of the oven at 6 am.</p>
              <Category id={4}>See the bakery</Category>
            </div>
          </div>
          <canvas aria-hidden="true" />
          <Mug finish={finish} />
          <div className="intro-shop">
            <p className="intro-title"><span>Find</span> <span>your</span> <em>cup</em>
              <svg viewBox="0 0 340 20" aria-hidden="true"><path pathLength="1" d="M4 17 Q130 -6 336 10 Q257 9 230 16" /></svg>
            </p>
            <Cards />
            <div className="intro-action"><Enter finish={finish} /><p>or keep scrolling</p></div>
          </div>
        </>}
      </div>
    </div>
  </>;
}

function Category({ id, children }) {
  return <Link className="btn btn-ghost" to={'/shop?category=' + id}>{children}<ArrowRight size={16} /></Link>;
}
function Enter({ finish }) {
  return <button className="btn btn-solid btn-lg" onClick={() => finish()}>Enter the café <ArrowRight size={17} /></button>;
}
function Mug({ still, finish }) {
  const mug = useRef(null);
  useEffect(() => {
    if (!still || mug.current.naturalWidth) return;
    const timer = setTimeout(() => { if (!mug.current?.naturalWidth) finish(); }, 4000);
    return () => clearTimeout(timer);
  }, [still, finish]);
  return <div className="intro-mug"><img ref={mug} src="/intro/mug-flat-white.webp" alt={still ? 'Flat white' : ''} onError={() => finish()} /></div>;
}
function Cards() {
  const [cards, setCards] = useState([]);
  useEffect(() => {
    let live = true;
    // Someone who skips never needs these, so wait for the first scroll.
    const load = () => api('/products').then(items => {
      if (live) setCards(PICKS.map(file => items.find(p => p.image_file === file + '.jpg')).filter(Boolean));
    }).catch(() => {});
    addEventListener('scroll', load, { once: true, passive: true });
    return () => { live = false; removeEventListener('scroll', load); };
  }, []);
  return <div className="intro-cards">
    {cards.map(p => <Link className="intro-card glass" key={p.product_id} to={'/p/' + p.product_id}>
      <img src={'/menu/' + p.image_file} alt="" draggable="false" />
      <strong>{p.name}</strong><span>{money(p.price)} <ArrowRight size={14} /></span>
    </Link>)}
  </div>;
}

/* ---------- Native scroll and camera ---------- */
function startFilm(root, track, finish) {
  const frame = root.querySelector('.intro-frame');
  const canvas = frame.querySelector('canvas');
  const ctx = canvas.getContext?.('2d');
  if (!ctx) { finish(); return; }
  const view = { ctx, images: {}, ...makeSprites() };
  const scenes = frame.querySelectorAll('.intro-scene');
  const lights = root.querySelectorAll('.intro-light i');
  const nav = frame.querySelectorAll('.intro-nav button');
  const slow = frame.querySelector('h1 span'), sips = frame.querySelector('h1 em');
  const copy = frame.querySelector('.intro-copy'), cue = frame.querySelector('.intro-cue');
  const order = frame.querySelector('.intro-order'), shop = frame.querySelector('.intro-shop');
  const mug = frame.querySelector('.intro-mug');
  const portrait = matchMedia('(max-width: 820px), (orientation: portrait), (max-height: 540px)');
  const landscape = matchMedia('(orientation: landscape) and (max-height: 540px)');
  const touch = matchMedia('(pointer: coarse)');
  let s = 0, target = 0, pour = 0, active = -1, entered = false;
  let time = 0, last = 0, raf = 0, stopped = false, ready = false, bottom = false;
  let puff = 0, ripple = 0, cookie = 0, roll = 0, crumbs = 1;
  let unit = 0, previous = -1;
  shop.inert = true;
  for (const scene of scenes) scene.inert = true;
  function scroll() {
    const y = window.scrollY;
    bottom = y >= unit * TOTAL - 1;
    target = bottom ? TOTAL : Math.max(0, y / unit);
  }
  function resize() {
    const mobile = portrait.matches;
    const w = frame.clientWidth, h = frame.clientHeight;
    const ratio = Math.min(devicePixelRatio, 1.5);
    const u = Math.min(w / 1440, h / 900);
    const old = unit;
    unit = touch.matches ? root.querySelector('.intro-light').clientHeight : innerHeight;
    if (w === view.w && h === view.h && mobile === view.mobile && ratio === view.ratio && old === unit) {
      scroll();
      return;
    }
    track.style.height = 'calc(100dvh + ' + Math.round(unit * TOTAL) + 'px)';
    if (!old || old !== unit) jump(old ? target * unit : 0);
    scroll();
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    frame.style.setProperty('--u', u + 'px');
    frame.style.setProperty('--v', h / 100 + 'px');
    const glass = Math.min(874, mobile ? Math.min(h * .46, w * 1.14) : 640 * u);
    const plate = mobile ? Math.min(w * .88, h * .69) : 620 * u;
    Object.assign(view, {
      w, h, u, mobile, short: landscape.matches, ratio, count: mobile ? 70 : 160, step: h * GAP,
      mug: mobile ? Math.min(w * .78, h * .48) : 520 * u,
      mugY: mobile ? h * .68 : h / 2 + 52 * u,
      glass, glassY: mobile ? h * .97 - glass / 2 : h / 2 + 20 * u,
      coffeeX: w / 2 + (mobile ? 0 : 180 * u), juiceX: w / 2 - (mobile ? 0 : 180 * u),
      plate, plateY: mobile ? h * .96 - plate * .325 : h / 2 + 10 * u
    });
    previous = -1;
  }

  function words(camera, rise, dissolve) {
    const beat = entered ? 4 : Math.round(camera);
    if (beat !== active) {
      active = beat;
      for (let i = 0; i < 4; i++) {
        if (i === beat) nav[i].setAttribute('aria-current', 'step');
        else nav[i].removeAttribute('aria-current');
      }
    }
    for (let i = 0; i < 4; i++) {
      const offset = (i - camera) * view.step * .92;
      const vanish = seg(-offset / view.h, view.mobile ? 0 : .1, view.mobile ? .09 : .29);
      const opacity = (1 - vanish) * seg(offset / view.h, .82, .12) * (i === 3 ? 1 - dissolve : 1);
      const layer = scenes[i].style;
      layer.opacity = opacity;
      scenes[i].inert = opacity < .5;
      if (opacity) {
        layer.transform = 'translate3d(0,' + offset + 'px,0)';
        if (i === 3) layer.filter = blur(9 * dissolve);
      }
      lights[i].style.opacity = clamp(1 - Math.abs(i - camera));
    }
    if (camera < 1) {
      const apart = easeInOutCubic(seg(s, 0, .34));
      const drift = view.w * .068 * apart;
      appear(slow, time, 0, -drift, 1 - apart);
      appear(sips, time, .15, drift, 1 - apart);
      appear(copy, time, .23, 0, 1 - apart);
      cue.style.opacity = seg(time, .46, .85) * seg(s, .21, 0);
      order.style.opacity = seg(s, .28, .48);
      order.style.transform = 'translateY(' + (1 - rise) * view.h * .61 + 'px)';
    }
    canvas.style.opacity = 1 - dissolve;
    canvas.style.filter = blur(9 * dissolve);
    mug.style.opacity = dissolve;
    mug.style.filter = blur(10 * (1 - dissolve));
    mug.style.transform = 'translate(-50%,-50%) scale(' + lerp(1.04, 1, dissolve) + ')';
  }

  function tick(now) {
    if (stopped) return;
    // A slow frame must not skip the opening fade or the pour.
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0;
    time += dt;
    last = now;
    s += (target - s) * (1 - Math.exp(-dt * 20));
    if (Math.abs(s - target) < .0001) s = target;
    if (bottom && s >= TOTAL - .012) { finish(); return; }

    const a = seg(s, LEAVE[0], DOCKS[1]), b = seg(s, LEAVE[1], DOCKS[2]), c = seg(s, LEAVE[2], DOCKS[3]);
    const camera = easeInOutCubic(a) + easeInOutCubic(b) + easeInOutCubic(c);
    const rise = easeOutCubic(seg(s, .28, .8));
    const fade = seg(s, LEAVE[3], 4.85);
    if (entered ? fade < .35 : fade > .55) {
      entered = !entered;
      shop.classList.toggle('intro-arrived', entered);
      shop.inert = !entered;
    }
    if (s < DOCKS[1] - .002) pour = Math.max(0, pour - dt / REWIND);
    else pour = Math.min(1, Math.max(pour + dt / POUR, easeOutCubic(seg(b, 0, .48))));
    if (a < .9) puff = 0;
    else puff = clamp(puff + dt / .55);
    if (b < .9) ripple = 0;
    else ripple = clamp(ripple + dt / .68);
    // A stopped scroll must never leave two translucent pastries on the plate.
    const nextCookie = clamp(cookie + (s >= 3.99 ? dt : -dt) / CHANGE);
    const nextRoll = clamp(roll + (s >= 4.19 ? dt : -dt) / CHANGE);
    const changing = cookie !== nextCookie || roll !== nextRoll;
    if ((cookie < .5) !== (nextCookie < .5) || (roll < .5) !== (nextRoll < .5)) crumbs = 0;
    cookie = nextCookie;
    roll = nextRoll;
    const baking = changing || crumbs < 1;
    crumbs = clamp(crumbs + dt / .52);
    if (previous !== s || time < 1) words(camera, rise, easeInOutCubic(fade));

    if (s !== previous || s < 3.8 || baking) {
      ctx.clearRect(0, 0, view.w, view.h);
      const y = -camera * view.step;
      if (a < 1) drawMug(view, y, s, time, a);
      if (a > 0 && b < 1) drawGlass(view, y + view.step, time, pour, false);
      if (b > 0 && c < 1) drawGlass(view, y + 2 * view.step, time, seg(s, 2.7, 3.2), true);
      if (c > 0 && fade < 1) drawPlate(view, y + 3 * view.step, c, cookie, roll, crumbs);
      if (a > 0 && (a < 1 || puff < 1)) transfer(view, y, 0, a, puff);
      if (b > 0 && (b < 1 || ripple < 1)) transfer(view, y + view.step, 1, b, ripple);
      if (c > 0 && c < 1) transfer(view, y + 2 * view.step, 2, c, 0);
    }
    previous = s;
    raf = requestAnimationFrame(tick);
  }
  function visibility() {
    cancelAnimationFrame(raf);
    last = 0;
    if (!document.hidden && ready && !stopped) raf = requestAnimationFrame(tick);
  }
  resize();
  addEventListener('resize', resize);
  addEventListener('scroll', scroll, { passive: true });
  document.addEventListener('visibilitychange', visibility);
  const timeout = setTimeout(() => { if (!ready) finish(); }, 4000);
  for (const name of PHOTOS) {
    const image = new Image();
    image.onload = async () => {
      // Unpack the photo now, off the main thread, so its first appearance never stutters.
      const bitmap = await createImageBitmap(image).catch(() => image);
      if (stopped) return;
      view.images[name] = bitmap;
      previous = -1;
      if (name === 'mug-matcha') {
        ready = true;
        clearTimeout(timeout);
        visibility();
      }
    };
    image.onerror = () => { if (!stopped) finish(); };
    image.src = '/intro/' + name + '.webp';
  }
  return {
    get state() { return { s, beat: LABELS[active] || LABELS[0], pour }; },
    seek(at) { window.scrollTo({ top: Math.round(at * unit), behavior: 'smooth' }); },
    stop() {
      stopped = true;
      clearTimeout(timeout);
      cancelAnimationFrame(raf);
      removeEventListener('resize', resize);
      removeEventListener('scroll', scroll);
      document.removeEventListener('visibilitychange', visibility);
    }
  };
}

function blur(px) { return px ? 'blur(' + px + 'px)' : 'none'; }
function appear(el, time, delay, x, opacity) {
  const t = easeOutCubic(seg(time, delay, delay + .58));
  el.style.opacity = opacity * t;
  el.style.transform = 'translate3d(' + x + 'px,' + (1 - t) * 30 + 'px,0)';
}

/* ---------- Canvas artwork, in each cutout's own coordinate system ---------- */
const { PI, sin, cos } = Math;
function sprite(size, center, mid, edge) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = size;
  const g = tile.getContext('2d');
  const r = size / 2;
  const paint = g.createRadialGradient(r, r, 0, r, r, r);
  paint.addColorStop(0, center);
  paint.addColorStop(.52, mid);
  paint.addColorStop(1, edge);
  g.fillStyle = paint;
  g.fillRect(0, 0, size, size);
  return tile;
}

function makeSprites() {
  makeFront();
  let seed = 731;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const grains = Array.from({ length: 160 }, () => ({
    x: random() * 2 - 1, offset: random(), speed: .7 + random() * .65,
    size: 1.2 + random() ** 2 * 4.7, tone: Math.floor(random() * 3)
  }));
  return {
    grains,
    shade: sprite(256, '#351607bd', '#52220857', '#75361400'),
    mist: sprite(96, '#fffef5ef', '#fffcf679', '#fffbf000'),
    vapor: sprite(96, '#98744046', '#a28b5914', '#b6aa7200'),
    dust: [
      sprite(24, '#496027', '#617a27ea', '#64832700'),
      sprite(24, '#a4b956', '#8faa3bdb', '#96a73b00'),
      sprite(24, '#647728', '#829133eb', '#a9be5600')
    ],
    flake: [
      sprite(28, '#80401a', '#9a531bee', '#9f5d2900'),
      sprite(28, '#e8b561', '#d88c3de6', '#f1b35400'),
      sprite(28, '#ad6123', '#cb7b3aeb', '#af622400')
    ]
  };
}
function shadow(v, x, y, radius) {
  const g = v.ctx;
  g.drawImage(v.shade, x - radius * 1.14, y - radius * .23, radius * 2.65, radius * .5);
  g.drawImage(v.shade, x - radius, y - radius * .14, radius * 2, radius * .26);
}
function drawMug(v, y, s, time, fall) {
  const g = v.ctx;
  const enter = easeOutCubic(seg(time, .08, .68));
  const lift = easeInOutCubic(seg(s, 0, .8));
  const scale = v.mug / 660 * (1 + .12 * lift);
  const center = v.mugY - lift * v.mug * .14 + (1 - enter) * 50;
  g.save();
  g.translate(v.w / 2 - 313 * scale, y + center - 252 * scale);
  g.scale(scale, scale);
  g.globalAlpha = enter;
  shadow(v, 313, 477 + 38 * lift, 315);
  const twist = seg(s, .04, .49);
  const fade = enter * (1 - seg(fall, 0, .52));
  // Depth comes from the two halves of the helix bracketing the photo.
  const n = Math.floor(v.count * .68);
  for (let pass = 0; pass < 2; pass++) {
    if (pass) {
      g.globalAlpha = enter;
      g.drawImage(v.images['mug-matcha'], 0, 0);
    }
    for (let i = 0; i < n; i++) {
      const p = v.grains[i];
      const t = (time * .21 * p.speed + p.offset + .5 * s) % 1;
      const angle = t * PI * 3.6 + s * 6 + time * .4;
      const z = sin(angle);
      if ((z < 0 && twist > 0 ? 0 : 1) !== pass) continue;
      const x = 312 + lerp(p.x * 154 + 18 * sin(time + 8 * t), cos(angle) * (324 + p.x * 38), twist);
      const py = lerp(68 - (1 - t) * 410 + p.x * 12, 440 - t * 590 + p.x * 26, twist);
      const d = p.size * (1.26 + twist * (.64 + z * .38));
      g.globalAlpha = fade * Math.min(1, t * 8, (1 - t) * 11) * (.75 + .24 * z);
      g.drawImage(v.dust[p.tone], x, py, d, d * p.speed);
    }
  }
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 26; j++) {
      const t = j / 26;
      const width = 24 + t * 72;
      const x = 210 + i * 95 + (10 + 30 * t) * sin(t * 7 - time * 1.2 + i * 2);
      g.globalAlpha = .31 * fade * sin(PI * t) * (.7 + .3 * cos(time * 2 - t * 10));
      g.drawImage(v.vapor, x - width * .73, 44 - t * 290, width * 1.08, width * 1.5);
      g.drawImage(v.mist, x - width / 2, 44 - t * 290, width, width * 1.45);
    }
  }
  g.restore();
}

function drawGlass(v, y, time, progress, juice) {
  const g = v.ctx, scale = v.glass / 760;
  const base = v.images[juice ? 'smoothie-orange' : 'glass-matcha'];
  const next = v.images[juice ? 'smoothie-berry' : 'glass-caramel'];
  if (!base) return;
  const top = y + v.glassY - v.glass / 2;
  g.save();
  g.translate((juice ? v.juiceX : v.coffeeX) - 198 * scale, top);
  g.scale(scale, scale);
  shadow(v, 198, 730, 195);
  if (!progress || !next) g.drawImage(base, 0, 0);
  else if (progress === 1) g.drawImage(next, 0, 0);
  else mix(g, base, next, juice, progress, time);
  if (!juice && progress > 0 && progress < 1) coffee(v, progress, time, -top / scale);
  if (juice) {
    for (let i = 0; i < 7; i++) {
      const angle = time * .42 + i * 2.69;
      const x = 198 + 250 * cos(angle);
      const py = 375 + 175 * sin(angle) + i * 21;
      g.globalAlpha = seg(Math.abs(x - 198), 167, 215) * .87;
      drop(g, x, py, 3 + i * .85, 1.35, i % 2 ? '#973a53' : '#d8781b');
    }
  }
  g.restore();
}

// The new drink is revealed through a soft, uneven front, so the two bleed into
// each other like milk and coffee instead of meeting at a line.
let layer, front;
function makeFront() {
  layer = document.createElement('canvas');
  layer.width = 400; layer.height = 760;
  front = document.createElement('canvas');
  front.width = 1; front.height = 900;
  const g = front.getContext('2d');
  const fade = g.createLinearGradient(0, 760, 0, 900);
  for (const [at, a] of [[0, 1], [.25, .86], [.5, .5], [.75, .14], [1, 0]]) fade.addColorStop(at, 'rgba(0,0,0,' + a + ')');
  g.fillStyle = fade;
  g.fillRect(0, 0, 1, 900);
}
function blend(next, y, time, up) {
  const g = layer.getContext('2d'), soft = up ? 54 : 140;
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, 400, 760);
  for (let x = 0; x < 400; x += 4) {
    const swirl = 20 * sin(x * .021 + time * .9) + 13 * sin(x * .047 - time * 1.3) + 6 * sin(x * .11 + time * 1.7);
    // Coffee sinks in fingers; a smoothie rises as one thick body.
    const edge = y + (up ? swirl * .55 : swirl + 46 * Math.max(0, sin(x * .062 + 1.2 + .3 * sin(time))) ** 3);
    g.setTransform(1, 0, 0, up ? -1 : 1, 0, edge);
    g.drawImage(front, 0, 0, 1, 760, x, -760 - soft / 2, 4, 760);
    g.drawImage(front, 0, 760, 1, 140, x, -soft / 2, 4, soft);
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-in';
  g.drawImage(next, 0, 0);
  return layer;
}
function mix(g, base, next, juice, progress, time) {
  const p = juice ? progress : seg(progress, .105, .92);
  const y = juice ? lerp(760, 195, p) : lerp(170, 840, p);
  // Only the smoothie straws have different silhouettes.
  if (juice) {
    const rim = seg(p, .68, 1);
    g.globalAlpha = 1 - rim;
    g.drawImage(base, 0, 0, 400, 158, 0, 0, 400, 158);
    g.globalAlpha = rim;
    g.drawImage(next, 0, 0, 400, 158, 0, 0, 400, 158);
    g.globalAlpha = 1;
    g.drawImage(base, 0, 158, 400, 602, 0, 158, 400, 602);
    g.globalAlpha = rim;
    g.drawImage(next, 0, 158, 400, 172, 0, 158, 400, 172);
    g.globalAlpha = 1;
  } else g.drawImage(base, 0, 0);

  g.globalAlpha = seg(p, 0, .075);
  g.drawImage(blend(next, y, time, juice), 0, 0);
  g.globalAlpha = 1;
}

function drop(g, x, y, r, stretch, color) {
  g.beginPath();
  g.ellipse(x, y, r, r * stretch, 0, 0, PI * 2);
  g.fillStyle = color;
  g.fill();
  g.beginPath();
  g.ellipse(x - r * .33, y - r * .4, r * .23, r * stretch * .41, .12, 0, PI * 2);
  g.fillStyle = '#fff7d899';
  g.fill();
}

function coffee(v, p, time, top) {
  const g = v.ctx;
  // On narrow screens the pour starts just above the glass, clear of the words.
  const near = v.mobile && !v.short;
  const start = near ? -44 : top - 20;
  const head = lerp(start, 244, seg(p, 0, .11) ** 2);
  const tail = lerp(start, 248, seg(p, .8, .96) ** 2);
  const x = 145 + 2 * sin(time * 3);
  if (head > tail) {
    const ink = color => {
      if (!near) return color;
      const fade = g.createLinearGradient(0, start, 0, start + 96);
      fade.addColorStop(0, color + '00');
      fade.addColorStop(1, color);
      return fade;
    };
    // Ripples where the stream lands.
    const land = seg(head, 225, 244);
    for (let i = 0; i < 2; i++) {
      const r = (time * 1.3 + i * .5) % 1;
      g.globalAlpha = land * (1 - r) * .55;
      g.strokeStyle = '#f3d3a4';
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(x, 246, 12 + 40 * r, 3 + 9 * r, 0, 0, PI * 2);
      g.stroke();
    }
    g.globalAlpha = land * .85;
    g.fillStyle = '#6b3413';
    g.beginPath();
    g.ellipse(x, 245, 15, 4.5, 0, 0, PI * 2);
    g.fill();
    g.globalAlpha = 1;
    // A falling stream narrows as it speeds up.
    for (const [side, size, color] of [[0, 1, '#4a1f0a'], [-.12, .66, '#7d3d17'], [-.3, .2, '#dd9d58']]) {
      const left = [], right = [];
      for (let t = 0; t <= 32; t++) {
        const y = lerp(tail, head, t / 32), fall = clamp((y - start) / (244 - start));
        const half = lerp(9.5, 5.2, Math.sqrt(fall)) + .7 * sin(y * .045 - time * 13);
        const middle = x + 1.2 * sin(y * .02 - time * 7) * fall + side * half;
        left.push([middle - half * size, y]);
        right.unshift([middle + half * size, y]);
      }
      g.beginPath();
      for (const [px, py] of left.concat(right)) g.lineTo(px, py);
      g.fillStyle = ink(color);
      g.fill();
    }
  }
  g.globalAlpha = seg(p, .1, .15) * seg(p, 1, .92);
  for (let i = 0; i < 13; i++) {
    const grain = v.grains[i], t = (time * 2.4 + grain.offset) % 1;
    drop(g, x + grain.x * 82 * t, 240 - 145 * grain.speed * t * (1 - t),
      grain.size * .71, 1.4, i % 3 ? '#914517' : '#ffcf84');
  }
}

function drawPlate(v, y, arrival, cookieTime, rollTime, change) {
  const g = v.ctx, scale = v.plate / 767;
  const cookie = easeInOutCubic(cookieTime);
  const roll = easeInOutCubic(rollTime);
  const dip = sin(PI * cookie) + sin(PI * roll);
  const first = v.images['plate-croissant'];
  if (!first) return;
  g.save();
  g.translate(v.w / 2 - 383 * scale, y + v.plateY - 249 * scale + (1 - arrival) * v.plate * .16);
  g.scale(scale, scale);
  shadow(v, 383, 458, 403);
  g.translate(0, dip * 9);
  g.drawImage(first, 0, 0);
  if (cookie && v.images['plate-cookie']) {
    g.globalAlpha = cookie;
    g.drawImage(v.images['plate-cookie'], 0, 0);
  }
  if (roll && v.images['plate-cinnamon']) {
    g.globalAlpha = roll;
    g.drawImage(v.images['plate-cinnamon'], 0, 0);
  }
  if (change > 0 && change < 1) {
    for (let i = 0; i < v.count * .4; i++) {
      const p = v.grains[i];
      const t = clamp((change - p.offset * .14) / .86);
      const x = 383 + p.x * (149 + 262 * t);
      const py = 190 + p.offset * 44 - 940 * p.speed * t * (1 - t) + 240 * t;
      const d = p.size * 2.6;
      g.globalAlpha = sin(PI * t);
      g.drawImage(v.flake[p.tone], x, py, d * p.speed, d * .82);
    }
  }
  g.restore();
}

// All three flights begin in one scene and end at an anchor in the next.
function transfer(v, y, index, t, impact) {
  const g = v.ctx, scale = v.glass / 760;
  const x0 = index === 0 ? v.w / 2 : index === 1 ? v.coffeeX : v.juiceX;
  const x1 = index === 0 ? v.coffeeX - 53 * scale : index === 1 ? v.juiceX : v.w / 2;
  const y0 = y + (index === 0 ? v.mugY + .18 * v.mug : v.glassY + .43 * v.glass);
  const y1 = y + v.step + (index === 2 ? v.plateY - .06 * v.plate : v.glassY - (index ? 125 : 145) * scale);
  const n = index === 0 ? Math.floor(v.count * .27) : 12;
  g.save();
  for (let i = 0; i < n; i++) {
    const p = v.grains[i];
    const u = easeInOutCubic(seg(t, p.offset * .17, .8 + p.offset * .2));
    const arc = sin(PI * u);
    const x = lerp(x0, x1, u) + (p.x * (72 + 135 * arc) + (index === 1 ? -64 : 64) * arc) * scale;
    const py = lerp(y0, y1, u);
    const d = scale * p.size * (index ? 1.85 : 1.3);
    g.globalAlpha = seg(u, 0, .08) * seg(u, 1, .975);
    if (index === 0) g.drawImage(v.dust[p.tone], x, py, d, d * 1.45);
    else if (index === 1) {
      drop(g, x, py, d, 1 + arc * 1.8, '#713314');
      g.globalAlpha *= seg(u, .24, .72);
      drop(g, x, py, d, 1 + arc * 1.8, '#e59127');
    } else {
      const crumble = seg(u, .25, .76);
      g.globalAlpha *= 1 - crumble;
      drop(g, x, py, d, 1 + arc, '#973a53');
      g.globalAlpha = crumble * seg(u, 1, .975);
      g.drawImage(v.flake[p.tone], x, py, d * 1.7, d);
    }
  }
  if (impact > 0 && impact < 1) {
    g.translate(x1, y1);
    g.scale(scale, scale);
    if (index === 0) {
      for (let i = 0; i < n; i++) {
        const p = v.grains[i], d = p.size * 2;
        g.globalAlpha = sin(PI * impact) * .85;
        g.drawImage(v.dust[p.tone], p.x * (40 + 95 * impact), -100 * impact * p.speed, d, d);
      }
    } else {
      for (let i = 0; i < 3; i++) {
        const r = seg(impact, i * .14, 1);
        g.globalAlpha = (1 - r) * .9;
        g.strokeStyle = '#ffedc6';
        g.lineWidth = 2;
        g.beginPath();
        g.ellipse(0, 0, 139 * r, 34 * r, 0, 0, PI * 2);
        g.stroke();
      }
    }
  }
  g.restore();
}
