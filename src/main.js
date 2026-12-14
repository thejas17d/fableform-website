// Site behaviour. Everything here is an enhancement: every page works and reads fine without it.
(() => {
  const doc = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const sysReduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let hero = null;
  let heroRise = null;

  // ---- Motion toggle: remembers the choice; the system setting is the default ----
  const btn = $('.motion-toggle');
  let stored = null;
  try { stored = localStorage.getItem('ff-motion'); } catch {}
  const reduced = () => doc.classList.contains('no-motion');
  const setMotion = (off, save) => {
    doc.classList.toggle('no-motion', off);
    if (btn) {
      btn.setAttribute('aria-pressed', String(off));
      btn.querySelector('span').textContent = off ? 'Motion off' : 'Motion on';
    }
    if (hero) hero.setReduced(off);
    if (save) try { localStorage.setItem('ff-motion', off ? 'off' : 'on'); } catch {}
  };
  setMotion(stored ? stored === 'off' : sysReduce.matches, false);
  if (btn) {
    btn.classList.add('ready');
    btn.addEventListener('click', () => setMotion(!reduced(), true));
  }

  // ---- Header: solid once scrolled, tucks away on the way down, returns on the way up ----
  const header = $('.site-header');
  let lastY = 0, ticking = false; // no layout reads at load: they force a reflow
  const onScrollFrame = () => {
    ticking = false;
    const y = scrollY;
    header.classList.toggle('scrolled', y > 24);
    header.classList.toggle('tuck', y > 480 && y > lastY && !header.contains(document.activeElement));
    lastY = y;
    if (heroRise) heroRise(y);
    parallax();
    highlight();
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScrollFrame); } }, { passive: true });

  // ---- Reveal on scroll. Only blocks that start below the fold are hidden, so nothing visible ever blinks ----
  const pend = $$('.rv');
  if ('IntersectionObserver' in window && pend.length) {
    let first = true;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          if (e.target.classList.contains('pending')) countUp(e.target);
          e.target.classList.remove('pending');
          e.target.classList.add('in');
          io.unobserve(e.target);
        } else if (first && e.boundingClientRect.top > 0) {
          e.target.classList.add('pending');
        }
      }
      first = false;
    }, { rootMargin: '0px 0px -8% 0px' });
    pend.forEach((el) => io.observe(el));
  }

  // Numbers count up from zero when their block scrolls in (only blocks that started off screen)
  function countUp(root) {
    if (reduced()) return;
    $$('[data-count]', root).forEach((el) => {
      const end = +el.dataset.count, pad = +el.dataset.pad || 0, t0 = performance.now();
      const step = (t) => {
        const k = Math.min(1, (t - t0) / 1400);
        el.textContent = String(Math.round(end * (1 - Math.pow(1 - k, 3)))).padStart(pad, '0');
        if (k < 1) requestAnimationFrame(step);
      };
      el.textContent = '0'.padStart(pad, '0');
      requestAnimationFrame(step);
    });
  }

  // ---- Parallax for marked images, only while on screen ----
  const plx = new Set();
  const plxEls = $$('[data-parallax]');
  if (plxEls.length && 'IntersectionObserver' in window) {
    const pio = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? plx.add(e.target) : plx.delete(e.target))));
    plxEls.forEach((el) => pio.observe(el));
  }
  function parallax() {
    if (reduced() || !plx.size) return;
    const vh = innerHeight;
    plx.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      const k = parseFloat(el.dataset.parallax) || 0.08;
      el.style.transform = `translate3d(0,${((r.top + r.height / 2 - vh / 2) * -k).toFixed(1)}px,0) scale(1.12)`;
    });
  }

  // ---- Statement: words light up as the paragraph scrolls through the viewport ----
  const st = $('.statement');
  const words = st ? $$('.w', st) : [];
  let stOn = false;
  if (st && 'IntersectionObserver' in window) {
    doc.classList.add('st-js');
    new IntersectionObserver(([e]) => { stOn = e.isIntersecting; if (stOn) highlight(); }).observe(st);
  }
  function highlight() {
    if (!stOn) return;
    const r = st.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  }

  // ---- The 3D hero: three.js in a Web Worker on an OffscreenCanvas, started once the page is idle ----
  // The worker gives up where WebGL would run in software, and the poster frame of the same scene stays.
  const host = $('.hero-3d');
  if (host && host.dataset.src && !navigator.connection?.saveData && 'transferControlToOffscreen' in HTMLCanvasElement.prototype) {
    const go = () => {
      const canvas = document.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      host.prepend(canvas);
      let wk;
      try {
        const off = canvas.transferControlToOffscreen();
        wk = new Worker(host.dataset.src);
        wk.postMessage({ t: 'init', canvas: off, w: host.clientWidth, h: host.clientHeight, dpr: devicePixelRatio || 1,
          reduced: reduced(), force: location.search.includes('force3d') }, [off]); // force3d: tools/make_poster.mjs
      } catch { canvas.remove(); return; }
      const send = (m) => wk.postMessage(m);
      wk.onmessage = ({ data: d }) => {
        if (d.t === 'live') host.classList.add('is-live');
        else if (d.t === 'fail') { canvas.remove(); wk.terminate(); }
      };
      let onScreen = true;
      const vis = () => send({ t: 'vis', v: onScreen && !document.hidden });
      new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; vis(); }).observe(host);
      document.addEventListener('visibilitychange', vis);
      new ResizeObserver(([e]) => send({ t: 'size', w: e.contentRect.width, h: e.contentRect.height })).observe(host);
      if (fine) addEventListener('pointermove', (e) => send({ t: 'ptr', x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 }), { passive: true });
      heroRise = (y) => send({ t: 'rise', v: Math.min(1, y / Math.max(1, innerHeight)) });
      heroRise(scrollY);
      hero = { setReduced: (v) => send({ t: 'reduced', v }) };
    };
    const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 1200));
    document.readyState === 'complete' ? idle() : addEventListener('load', idle, { once: true });
  }

  // ---- Work list: a preview image follows the cursor (mouse only) ----
  const wl = $('.wl');
  if (wl && fine) {
    const pv = $('.wl-preview');
    const img = $('img', pv);
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
    const step = () => {
      x += (tx - x) * 0.18; y += (ty - y) * 0.18;
      pv.style.transform = `translate3d(${x}px,${y}px,0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(step) : 0;
    };
    wl.addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; if (!raf) raf = requestAnimationFrame(step); });
    $$('.wl-row', wl).forEach((row) => {
      row.addEventListener('pointerenter', (e) => {
        if (!pv.classList.contains('show')) { x = tx = e.clientX; y = ty = e.clientY; step(); }
        img.src = row.dataset.img;
        pv.style.setProperty('--c', row.style.getPropertyValue('--c'));
        pv.classList.add('show');
      });
      row.addEventListener('pointerleave', () => pv.classList.remove('show'));
    });
  }

  // ---- Screenshot lightbox ----
  const dlg = $('.lightbox');
  const items = $$('.g-item');
  if (dlg && items.length && dlg.showModal) {
    const big = $('img', dlg);
    const cap = $('figcaption', dlg);
    let at = 0;
    const show = (i) => {
      at = (i + items.length) % items.length;
      const a = items[at];
      big.src = a.href;
      big.alt = a.dataset.alt;
      big.className = a.dataset.orient;
      cap.textContent = `${at + 1} / ${items.length} — ${a.dataset.alt}`;
    };
    items.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); show(i); dlg.showModal(); }));
    $('.lb-prev', dlg).addEventListener('click', () => show(at - 1));
    $('.lb-next', dlg).addEventListener('click', () => show(at + 1));
    $('.lb-close', dlg).addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(at - 1);
      if (e.key === 'ArrowRight') show(at + 1);
    });
  }

  // ---- Copy the email address ----
  $$('[data-copy]').forEach((b) => {
    if (!navigator.clipboard) return;
    b.hidden = false;
    b.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(b.dataset.copy);
        b.textContent = 'Copied';
        setTimeout(() => (b.textContent = 'Copy'), 1800);
      } catch {}
    });
  });

  // ---- Studio clock (India Standard Time) ----
  const clock = $('[data-clock]');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
    const tick = () => (clock.textContent = `${fmt.format(new Date())} IST`);
    tick();
    setInterval(tick, 30000);
  }
})();
