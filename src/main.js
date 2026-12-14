// Site behaviour. Everything here is an enhancement: every page works and reads fine without it.
(() => {
  const doc = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const sysReduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let hero = null;
  let heroRise = null;
  window.dataLayer = window.dataLayer || [];

  // ---- Analytics -------------------------------------------------------------------------------------
  // Settings come from data-* attributes on <html> (src/site.mjs -> analytics). Nothing loads on other hosts
  // (localhost, CI, the Render mirror), so tests and the mirror never send data.
  // GA4 (through GTM) and Clarity set cookies, so they load only after "Allow". Vercel's tools are cookieless.
  function startAnalytics() {
    const cfg = doc.dataset;
    const ours = location.host === cfg.host;
    const KEY = 'ff-consent';
    let choice = null;
    try { choice = localStorage.getItem(KEY); } catch {}

    // Consent Mode v2 defaults: nothing stored until the visitor agrees. Ads signals stay denied for good.
    gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    dataLayer.push({ page_type: cfg.page || 'page', product: cfg.product || undefined });

    const inject = (src) => {
      const s = document.createElement('script');
      s.async = true;
      s.src = src;
      document.head.appendChild(s);
    };
    const later = (fn) => {
      const run = () => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 4000 }) : setTimeout(fn, 1500));
      document.readyState === 'complete' ? run() : addEventListener('load', run, { once: true });
    };

    // Vercel Web Analytics + Speed Insights (first-party, cookieless)
    if (ours) later(() => {
      if (cfg.va) { window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); }; inject('/_vercel/insights/script.js'); }
      if (cfg.si) { window.si = window.si || function () { (window.siq = window.siq || []).push(arguments); }; inject('/_vercel/speed-insights/script.js'); }
    });

    if (!cfg.gtm && !cfg.clarity) return;
    let loaded = false;
    const load = () => {
      if (loaded || !ours) return;
      loaded = true;
      if (cfg.gtm) {
        dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
        inject(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(cfg.gtm)}`);
      }
      if (cfg.clarity) {
        window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
        clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
        clarity('set', 'page_type', cfg.page || 'page');
        if (cfg.product) clarity('set', 'product', cfg.product);
        inject(`https://www.clarity.ms/tag/${encodeURIComponent(cfg.clarity)}`);
      }
    };
    const grant = () => gtag('consent', 'update', { analytics_storage: 'granted' });
    const deny = () => {
      gtag('consent', 'update', { analytics_storage: 'denied' });
      if (window.clarity) clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
      // Remove the analytics cookies on this site (GA4 and Clarity both use the registrable domain)
      const host = location.hostname;
      document.cookie.split(';').map((c) => c.split('=')[0].trim()).filter((n) => /^(_ga|_gid|_gat|_clck|_clsk)/.test(n)).forEach((n) => {
        for (const d of ['', host, `.${host}`]) document.cookie = `${n}=; Max-Age=0; path=/${d ? `; domain=${d}` : ''}`;
      });
    };

    // The question: a small card, never a wall. Shown after the page has loaded.
    let card = null;
    const ask = () => {
      if (card) { card.hidden = false; card.querySelector('button').focus(); return; }
      card = document.createElement('section');
      card.className = 'consent';
      card.setAttribute('aria-label', 'Analytics consent');
      const tools = [cfg.gtm && 'Google Analytics', cfg.clarity && 'Microsoft Clarity'].filter(Boolean).join(' and ');
      card.innerHTML = `<p><b>Can we measure your visit?</b> With your OK we use ${tools} to see which pages help and where people get stuck${cfg.clarity ? ', including masked replays of visits' : ''}. No ads, nothing sold. <a href="/privacy/">Privacy</a></p><div class="consent-btns"><button class="btn btn-solid" type="button" data-c="yes">Allow</button><button class="btn" type="button" data-c="no">No thanks</button></div>`;
      card.addEventListener('click', (e) => {
        const b = e.target.closest('[data-c]');
        if (!b) return;
        const yes = b.dataset.c === 'yes';
        const was = choice;
        choice = yes ? 'granted' : 'denied';
        try { localStorage.setItem(KEY, choice); } catch {}
        card.hidden = true;
        if (yes) { grant(); load(); } else if (was === 'granted') deny();
      });
      document.body.appendChild(card);
    };
    $$('[data-consent-open]').forEach((b) => { b.hidden = false; b.addEventListener('click', ask); });

    if (choice === 'granted') { grant(); later(load); }
    else if (!choice && ours) later(ask);
  }

  // Events go to the dataLayer (GTM sends them to GA4) and to Clarity. Every push sets all the shared keys,
  // so a value from an earlier event never leaks into a later one.
  const EV_KEYS = ['label', 'location', 'link_url', 'product', 'section', 'state', 'result', 'method', 'content_type', 'content_id', 'index'];
  function gtag() { dataLayer.push(arguments); }
  function track(event, params = {}) {
    const e = { event };
    for (const k of EV_KEYS) e[k] = params[k];
    if (!e.product && doc.dataset.product) e.product = doc.dataset.product;
    dataLayer.push(e);
    if (window.clarity) clarity('event', event);
  }
  const where = (el) =>
    el.closest('.site-header') ? 'header' : el.closest('.site-footer') ? 'footer'
      : el.closest('section[id]')?.id || el.closest('[aria-labelledby]')?.getAttribute('aria-labelledby') || doc.dataset.page || 'page';

  startAnalytics();

  // Clicks: e-mail (a lead), calls to action, project pages, and links out (builds, GitHub, policies)
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href');
    const label = a.textContent.trim().replace(/\s+/g, ' ').slice(0, 80);
    const loc = where(a);
    if (href.startsWith('mailto:')) return track('generate_lead', { method: 'email', location: loc });
    const url = new URL(a.href, location.href);
    if (url.host !== location.host) return track('external_link', { label, location: loc, link_url: url.href });
    const proj = url.pathname.match(/^\/work\/([^/]+)\/$/);
    if (proj) track('select_content', { content_type: 'project', content_id: proj[1], label, location: loc });
    else if (a.matches('.btn, .hdr-cta')) track('cta_click', { label, location: loc, link_url: url.pathname + url.hash });
  });

  // Which sections people actually reach (once each, when a section crosses the middle of the screen)
  const secs = $$('main section[id]');
  if (secs.length && 'IntersectionObserver' in window) {
    const sio = new IntersectionObserver((es) => es.forEach((x) => {
      if (x.isIntersecting) { track('section_view', { section: x.target.id }); sio.unobserve(x.target); }
    }), { rootMargin: '-45% 0px -45% 0px' });
    secs.forEach((s) => sio.observe(s));
  }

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
    btn.addEventListener('click', () => { setMotion(!reduced(), true); track('motion_toggle', { state: reduced() ? 'off' : 'on' }); });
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
        if (d.t === 'live') { host.classList.add('is-live'); track('hero_3d', { result: 'live' }); }
        else if (d.t === 'fail') { canvas.remove(); wk.terminate(); track('hero_3d', { result: 'poster_no_gpu' }); }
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
  } else if (host) {
    track('hero_3d', { result: navigator.connection?.saveData ? 'poster_save_data' : 'poster_unsupported' });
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
    items.forEach((a, i) => a.addEventListener('click', (e) => {
      e.preventDefault(); show(i); dlg.showModal();
      track('view_screenshot', { index: i + 1, label: a.dataset.alt.slice(0, 80) });
    }));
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
        track('copy_email', { location: where(b) });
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
