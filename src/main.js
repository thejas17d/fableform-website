// Fableform Labs: the only script on the site (~2 KB). Loaded with `defer`; the site works without it.
(function () {
  'use strict';
  var root = document.documentElement;
  var KEY = 'ff-motion';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Motion toggle (persisted). Reduced-motion users start with motion off.
  var stored = null;
  try { stored = localStorage.getItem(KEY); } catch (e) {}
  var motionOn = stored ? stored === 'on' : !reduce;
  var toggle = document.querySelector('.motion-toggle');
  function applyMotion() {
    root.classList.toggle('no-motion', !motionOn);
    if (toggle) {
      toggle.setAttribute('aria-pressed', String(!motionOn));
      toggle.textContent = motionOn ? 'Turn off animation' : 'Turn on animation';
    }
  }
  applyMotion();
  if (toggle) {
    toggle.classList.add('ready');
    toggle.addEventListener('click', function () {
      motionOn = !motionOn;
      try { localStorage.setItem(KEY, motionOn ? 'on' : 'off'); } catch (e) {}
      applyMotion();
    });
  }

  // Start the hero animation once the page is loaded and the main thread is idle.
  function startAnim() { root.classList.add('anim'); }
  function whenIdle() { 'requestIdleCallback' in window ? requestIdleCallback(startAnim, { timeout: 3000 }) : setTimeout(startAnim, 1500); }
  if (document.readyState === 'complete') whenIdle(); else window.addEventListener('load', whenIdle);

  // Scroll reveals. The observer's first report tells us which blocks start below the fold, without
  // forcing a layout: only those are hidden, so nothing on screen ever flashes.
  var items = document.querySelectorAll('.reveal');
  if (motionOn && 'IntersectionObserver' in window && items.length) {
    var seen = new WeakSet();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var el = en.target;
        if (!seen.has(el)) {
          seen.add(el);
          if (!en.isIntersecting && en.boundingClientRect.top > 0) { el.classList.add('pending'); return; }
          io.unobserve(el); return;
        }
        if (en.isIntersecting) { el.classList.remove('pending'); io.unobserve(el); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  // "The proof": the honest-number demo.
  var demo = document.querySelector('[data-demo]');
  if (demo) {
    var states = JSON.parse(demo.getAttribute('data-demo'));
    var range = demo.querySelector('input[type="range"]');
    var val = demo.querySelector('.demo-value');
    var badge = demo.querySelector('.demo-badge');
    var note = demo.querySelector('.demo-note');
    var cond = demo.querySelector('.demo-cond');
    var render = function () {
      var s = states[Number(range.value)];
      val.innerHTML = s.v + (s.e ? '<small>± ' + s.e + '</small>' : '');
      badge.textContent = s.b;
      badge.setAttribute('data-level', s.l);
      note.textContent = s.n;
      cond.textContent = s.c;
      range.setAttribute('aria-valuetext', s.c);
    };
    range.addEventListener('input', render);
  }

  // Copy the e-mail address.
  var copy = document.querySelector('[data-copy]');
  if (copy && navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener('click', function () {
      navigator.clipboard.writeText(copy.getAttribute('data-copy')).then(function () {
        copy.textContent = 'Copied';
        setTimeout(function () { copy.textContent = 'Copy address'; }, 2000);
      });
    });
  }
})();
