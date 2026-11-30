(function () {
  'use strict';
  var SRC = (document.currentScript && document.currentScript.src) || '';
  var VER = (SRC.match(/[?&]v=([^&]+)/) || [])[1] || '1';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasG = !!window.gsap;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var smooth = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  var WA_BASE = 'https://wa.me/77058167611?text=';

  /* ---------- язык ---------- */
  var RU = {}, lang = 'ru', split = null;
  var WA_RU = {
    'wa.form': 'Здравствуйте! Заявка с сайта MasterPro. Имя: {name}. Телефон: {phone}. Техника: {tech}. Что случилось: {msg}.'
  };
  $$('[data-i18n]').forEach(function (el) { var k = el.getAttribute('data-i18n'); if (!(k in RU)) RU[k] = el.innerHTML; });
  $$('[data-wa]').forEach(function (a) { var k = a.getAttribute('data-wa'); if (!(k in WA_RU)) WA_RU[k] = decodeURIComponent(a.href.split('text=')[1] || ''); });
  function t(k) { var d = lang === 'kk' && window.SITE_KK ? window.SITE_KK : null; return (d && d[k] != null) ? d[k] : (RU[k] != null ? RU[k] : WA_RU[k]); }
  function applyLang(l) {
    lang = l;
    if (split) { split.revert(); split = null; }
    $$('[data-i18n]').forEach(function (el) { var v = t(el.getAttribute('data-i18n')); if (v != null) el.innerHTML = v; });
    $$('[data-wa]').forEach(function (a) { a.href = WA_BASE + encodeURIComponent(t(a.getAttribute('data-wa'))); });
    document.documentElement.lang = l;
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === l)); });
    fitH1();
    if (S) measure(true);
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }
  function setLang(l, save) {
    if (save) { try { localStorage.setItem('lang', l); } catch (e) {} }
    if (l === 'kk' && !window.SITE_KK) {
      var s = document.createElement('script');
      s.src = 'assets/lang/kk.js?v=' + VER;
      s.onload = function () { applyLang('kk'); };
      document.head.appendChild(s);
    } else applyLang(l);
  }
  $$('.lang button').forEach(function (b) { b.addEventListener('click', function () { setLang(b.getAttribute('data-lang'), true); }); });

  function fitH2() {
    $$('.h2').forEach(function (e) {
      e.style.fontSize = '';
      var fs = parseFloat(getComputedStyle(e).fontSize), n = 0;
      while (e.scrollWidth > e.clientWidth + 1 && n++ < 14) { fs *= .95; e.style.fontSize = fs + 'px'; }
    });
  }
  function fitH1() {
    fitH2();
    var h = $('#h1'); if (!h) return;
    h.style.fontSize = '';
    if (window.innerWidth <= 720) return;
    var box = h.clientWidth, fs = parseFloat(getComputedStyle(h).fontSize), n = 0;
    var wide = function () { return $$('span.l1,span.l2', h).some(function (s) { var r = document.createRange(); r.selectNodeContents(s); return r.getBoundingClientRect().width > box - fs * .2; }); };
    while (wide() && n++ < 14) { fs *= .95; h.style.fontSize = fs + 'px'; }
  }

  /* ---------- меню ---------- */
  var burger = $('.burger'), mnav = $('#mnav');
  function menu(open) {
    mnav.hidden = !open; document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    if (lenis) { open ? lenis.stop() : lenis.start(); }
  }
  burger.addEventListener('click', function () { menu(mnav.hidden); });
  $$('a', mnav).forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });

  /* ---------- плавная прокрутка ---------- */
  var lenis = null;
  if (window.Lenis && !RM) {
    lenis = new window.Lenis({ duration: 1.15, smoothWheel: true });
    if (hasG && window.ScrollTrigger) {
      lenis.on('scroll', window.ScrollTrigger.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(ts) { lenis.raf(ts); requestAnimationFrame(raf); })(0);
    }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    var id = a.getAttribute('href'); var el = id.length > 1 ? $(id) : null; if (!el) return;
    e.preventDefault();
    /* якорь ведёт на кикер или заголовок секции, а не на её верхний отступ */
    if (id !== '#top') el = $('.kick', el) || $('.h2', el) || el;
    var off = id === '#top' ? 0 : -(hdr.offsetHeight + 24);
    if (lenis) lenis.scrollTo(id === '#top' ? 0 : el, { offset: off, duration: 1.4 });
    else window.scrollTo({ top: id === '#top' ? 0 : el.getBoundingClientRect().top + window.scrollY + off, behavior: RM ? 'auto' : 'smooth' });
  });
  var hdr = $('#hdr');
  function onScr() { hdr.classList.toggle('scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', onScr, { passive: true }); onScr();

  /* ---------- сцена героя ---------- */
  var scene = $('#scene'), fg = $('#fg'), hero = $('#hero');
  var S = null, lastW = 0, state = { p: 0, r0: 0 }, ptr = { x: 0, y: 0 };
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function prepCanvas(c) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.round(S.W * dpr); c.height = Math.round(S.H * dpr);
    var x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, S.W, S.H); return x;
  }
  function drawStars() {
    var x = prepCanvas($('#cvStars')), r = rng(42), n = S.m ? 90 : 190, i;
    for (i = 0; i < n; i++) {
      var px = r() * S.W, py = Math.pow(r(), 1.5) * S.H * (S.m ? .42 : .5), sz = .35 + r() * 1.05;
      x.globalAlpha = .15 + r() * .75; x.fillStyle = r() > .85 ? '#FFE3BC' : '#DCE6F2';
      x.beginPath(); x.arc(px, py, sz, 0, 6.3); x.fill();
    }
  }
  function drawCity() {
    var x = prepCanvas($('#cvCity')), r = rng(7);
    var yh = S.m ? 822 : 694, yb = S.m ? 1510 : 1056, cx = S.m ? 400 : 960, vw = S.vw;
    var X = function (u) { return (u - S.bx) * S.s; }, Y = function (u) { return (u - S.by) * S.s; };
    var cols = ['#F4B56A', '#FFD9A0', '#FFC98A', '#FFE9C8', '#9DB7D6', '#C9DAF0', '#F4B56A'];
    function dot(u, v, sz, a, c) {
      var px = X(u), py = Y(v); if (px < -10 || px > S.W + 10) return;
      sz *= S.s * (S.m ? 1.9 : 1);
      if (sz > 1.25) { var g = x.createRadialGradient(px, py, 0, px, py, sz * 3.4); g.addColorStop(0, c); g.addColorStop(1, 'rgba(244,181,106,0)'); x.globalAlpha = a * .32; x.fillStyle = g; x.beginPath(); x.arc(px, py, sz * 3.4, 0, 6.3); x.fill(); }
      x.globalAlpha = a; x.fillStyle = c; x.beginPath(); x.arc(px, py, Math.max(sz, .45), 0, 6.3); x.fill();
    }
    var lo = S.bx - 60, span = S.bw + 120, i, tt, n = S.m ? 620 : 1250;
    for (i = 0; i < n; i++) {
      tt = Math.pow(r(), 1.9);
      dot(lo + r() * span, yh + 4 + tt * (yb - yh), (.55 + tt * 1.7) * (.6 + r() * .8), .3 + r() * .7, cols[(r() * cols.length) | 0]);
    }
    [.05, .11, .19, .3, .44, .62, .84].forEach(function (rt) {
      var y = yh + rt * (yb - yh), step = 9 + rt * 64, u = lo - r() * step;
      for (; u < lo + span; u += step * (.8 + r() * .4)) { if (r() < .16) continue; dot(u, y + (r() - .5) * 3, .7 + rt * 1.9, .55 + r() * .45, r() > .2 ? '#FFC98A' : '#FFF1DA'); }
    });
    [-2.3, -1.25, -.45, .5, 1.35, 2.4].forEach(function (k) {
      for (var a = .03; a < 1; a += .012 + a * .05) { dot(cx + k * a * vw * .42 + (r() - .5) * 2, yh + a * (yb - yh), .6 + a * 1.9, .5 + r() * .5, '#FFD9A0'); }
    });
    x.globalAlpha = 1;
    var tw = $('#tw'); if (!tw) { tw = document.createElement('div'); tw.id = 'tw'; tw.className = 'ly'; $('#cvCity').after(tw); }
    tw.innerHTML = '';
    for (i = 0; i < 16; i++) {
      var d = document.createElement('i'); tt = Math.pow(r(), 1.5); var star = i > 11;
      d.className = 'tw' + (star ? ' s' : '');
      d.style.left = (r() * 100) + '%';
      d.style.top = star ? (r() * 30 + 4) + '%' : (Y(yh + 8 + tt * (yb - yh) * .8) / S.H * 100) + '%';
      d.style.animationDuration = (1.6 + r() * 3.4) + 's'; d.style.animationDelay = (-r() * 4) + 's';
      tw.appendChild(d);
    }
  }
  function measure(force) {
    if (!scene) return;
    var W = hero.clientWidth, H = hero.clientHeight;
    if (!force && W === lastW) return; lastW = W;
    var m = W / H < .8, vw = m ? 800 : 1920, vh = m ? 1600 : 1080, s = m ? Math.max(W / vw, H / vh) : Math.max(H / vh, W / 2400);
    S = { W: W, H: H, m: m, s: s, vw: vw, vh: vh, bw: W / s, bh: H / s };
    S.bx = (vw - S.bw) / 2; S.by = vh - S.bh;
    /* телефон: сцена уходит вниз, чтобы крыша дома не упиралась в кнопки; метка маршрута остаётся над липкой панелью */
    if (m) {
      var hb = $('.hero-btns'), bb = hb ? hb.offsetTop + hb.offsetHeight : 0;
      var want = bb + 22 - (1006 - S.by) * s, room = H - (W <= 760 ? 64 : 12) - (1442 - S.by) * s;
      var sh = clamp(Math.min(want, room), 0, H * .2);
      S.by -= sh / s;
    } else {
      /* ноутбук: дом отъезжает вправо, если кнопки героя подходят к нему вплотную */
      var hr = hero.getBoundingClientRect(), lb = $('.hero-btns .btn:last-child'), br = lb ? lb.getBoundingClientRect().right - hr.left : 0;
      var wantX = br + 32 - (1392 - S.bx) * s, roomX = W - 16 - (1788 - S.bx) * s;
      /* широкий низкий экран: вторая строка заголовка не должна заходить на крышу и антенну */
      var l2 = $('#h1 .l2');
      if (l2) {
        var rg = document.createRange(); rg.selectNodeContents(l2); var lr = rg.getBoundingClientRect();
        if (lr.bottom - hr.top + 12 > (460 - S.by) * s) wantX = Math.max(wantX, lr.right - hr.left + 32 - (1440 - S.bx) * s);
      }
      var sx = clamp(Math.min(wantX, roomX), 0, W * .1);
      S.bx -= sx / s;
    }
    scene.classList.toggle('is-m', m);
    $$('svg.ly', scene).forEach(function (v) { v.setAttribute('viewBox', S.bx.toFixed(1) + ' ' + S.by.toFixed(1) + ' ' + S.bw.toFixed(1) + ' ' + S.bh.toFixed(1)); });
    scene.style.setProperty('--hz', ((S.by + S.bh - (m ? 822 : 694)) * s / H * 100).toFixed(2) + '%');
    scene.style.setProperty('--gx', (((m ? 406 : 1182) - S.bx) * s / W * 100).toFixed(2) + '%');
    var g = $(m ? 'g.m' : 'g.d', fg), w = g.getAttribute('data-win').split(',').map(Number);
    S.g = g; S.wx = w[0]; S.wy = w[1];
    S.route = $('.route', g); S.glow = $('.route-glow', g); S.car = $('.car', g); S.len = S.route.getTotalLength();
    S.sw = parseFloat(S.route.getAttribute('stroke-width')); S.gw = parseFloat(S.glow.getAttribute('stroke-width'));
    S.z = m ? 2.5 : 3.3; S.fx = m ? .5 : .68; S.fy = m ? .56 : .52;
    S.px = (S.wx - S.bx) * s; S.py = (S.wy - S.by) * s;
    drawStars(); drawCity();
    S.bg = [['.ly-far', .1], ['.ly-mid', .17], ['.ly-hills', .26], ['.ly-city', .42], ['#tw', .42], ['.ly-traffic', .42], ['.ly-haze', .3], ['.ly-cloud.c1', .08], ['.ly-cloud.c2', .14], ['.ly-cloud.c3', .2]].map(function (a) { var el = $(a[0], scene); if (el && a[0].indexOf('cloud') < 0) el.style.transformOrigin = S.px + 'px ' + S.py + 'px'; return [el, a[1]]; });
    render();
    scene.classList.add('ready');
  }
  var txt = $('.hero-txt'), end = $('.hero-end'), sc = $('.hero-scroll');
  function render() {
    if (!S) return;
    var p = state.p;
    var r = Math.max(state.r0, smooth((p - .02) / .56));
    S.route.style.strokeDasharray = '1'; S.glow.style.strokeDasharray = '1';
    S.route.style.strokeDashoffset = 1 - r; S.glow.style.strokeDashoffset = 1 - r;
    var pt = S.route.getPointAtLength(r * S.len);
    S.car.setAttribute('cx', pt.x); S.car.setAttribute('cy', pt.y);
    S.car.style.opacity = r > .995 ? 0 : 1;
    var e = smooth((p - .5) / .42), z = Math.pow(S.z, e), w = S.bw / z, h = S.bh / z;
    var cx0 = S.bx + S.bw / 2, cy0 = S.by + S.bh / 2;
    var cx1 = S.wx - (S.fx - .5) * (S.bw / S.z), cy1 = S.wy - (S.fy - .5) * (S.bh / S.z);
    var cx = cx0 + (cx1 - cx0) * e - ptr.x * 10 / S.s, cy = cy0 + (cy1 - cy0) * e - ptr.y * 5 / S.s;
    var k = Math.pow(z, -.7); S.route.setAttribute('stroke-width', (S.sw * k).toFixed(2)); S.glow.setAttribute('stroke-width', (S.gw * k).toFixed(2));
    fg.setAttribute('viewBox', (cx - w / 2).toFixed(2) + ' ' + (cy - h / 2).toFixed(2) + ' ' + w.toFixed(2) + ' ' + h.toFixed(2));
    var dx = (S.fx * S.W - S.px) * e, dy = (S.fy * S.H - S.py) * e;
    for (var i = 0; i < S.bg.length; i++) {
      var el = S.bg[i][0], d = S.bg[i][1]; if (!el) continue;
      el.style.transform = 'translate3d(' + (dx * d * 1.6 + ptr.x * 26 * d).toFixed(1) + 'px,' + (dy * d * 1.6 + ptr.y * 12 * d + p * 30 * d).toFixed(1) + 'px,0) scale(' + Math.pow(z, d * 1.15).toFixed(4) + ')';
    }
    var a = smooth((p - .6) / .14);
    scene.classList.toggle('arrived', p > .6 || RM);
    (S.hl || (S.hl = $$('.hatch-light', S.g))).forEach(function (n) { n.style.opacity = RM ? 1 : a; });
    var to = RM ? 1 : 1 - smooth(p / .2);
    txt.style.opacity = to; txt.style.transform = RM ? 'none' : 'translate3d(0,' + (-(1 - to) * 70).toFixed(1) + 'px,0)'; txt.style.pointerEvents = to < .3 ? 'none' : '';
    if (sc) sc.style.opacity = to;
    end.style.opacity = smooth((p - .8) / .14);
    var mk = S.mk || (S.mk = $('.mark', S.g)); if (mk) mk.style.opacity = 1 - e;
  }
  if (scene) {
    measure(true);
    window.addEventListener('resize', function () { measure(false); fitH1(); });
    if (!RM) {
      window.addEventListener('pointermove', function (ev) {
        if (ev.pointerType !== 'mouse' || !hasG || window.scrollY > window.innerHeight * 3) return;
        gsap.to(ptr, { x: ev.clientX / window.innerWidth - .5, y: ev.clientY / window.innerHeight - .5, duration: 1.2, ease: 'power2.out', overwrite: true, onUpdate: render });
      }, { passive: true });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        var on = en[0].isIntersecting; scene.classList.toggle('paused', !on);
        $$('svg.ly', scene).forEach(function (v) { try { on ? v.unpauseAnimations() : v.pauseAnimations(); } catch (e) {} });
      }).observe(hero);
    }
  }

  /* ---------- вне экрана бесконечные анимации стоят ---------- */
  var TOUCH = window.matchMedia('(max-width:860px),(hover:none)').matches;
  if ('IntersectionObserver' in window) {
    var offIo = new IntersectionObserver(function (en) { en.forEach(function (x) { x.target.classList.toggle('off', !x.isIntersecting); }); }, { rootMargin: '200px 0px' });
    $$('.sec,.zeros,.ftr').forEach(function (el) { offIo.observe(el); });
  }

  /* ---------- появление ---------- */
  $$('.tr').forEach(function (el) {
    var ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'), r = document.createElementNS(ns, 'rect');
    s.setAttribute('class', 'trc'); s.setAttribute('aria-hidden', 'true');
    r.setAttribute('width', '100%'); r.setAttribute('height', '100%'); r.setAttribute('pathLength', '1');
    s.appendChild(r); el.appendChild(s);
  });
  $$('.wrap,.zeros-in,.promo-g,.docs,.faq-l,.shots').forEach(function (w) {
    $$(':scope > .rv, :scope > .tr, :scope > div > .rv', w).forEach(function (el, i) { el.style.setProperty('--d', i % 6); });
  });
  var seen = $$('.rv,.tr,.draw,.schema,.price-big,.docs,.kick');
  if ('IntersectionObserver' in window && !RM) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add(x.target.classList.contains('kick') ? 'on' : 'in'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -14% 0px', threshold: .12 });
    seen.forEach(function (el) { io.observe(el); });
  } else seen.forEach(function (el) { el.classList.add('in', 'on'); });

  /* ---------- схема узлов ---------- */
  var schema = $('#schema');
  if (schema) {
    var order = ['bear', 'pump', 'ubl', 'board', 'ten', 'all'], cur = -1, hold = false, timer;
    var act = function (n) { $$('[data-n]', schema).forEach(function (el) { el.classList.toggle('act', el.getAttribute('data-n') === n); }); };
    var next = function () { if (hold) return; cur = (cur + 1) % order.length; act(order[cur]); };
    $$('.schema-l li', schema).forEach(function (li) {
      var n = li.getAttribute('data-n');
      var on = function () { hold = true; cur = order.indexOf(n); act(n); }, off = function () { hold = false; };
      li.addEventListener('pointerenter', on); li.addEventListener('focus', on); li.addEventListener('click', on);
      li.addEventListener('pointerleave', off); li.addEventListener('blur', off);
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) {
      clearInterval(timer); if (en[0].isIntersecting && !RM) { next(); timer = setInterval(next, 2200); }
    }, { threshold: .25 }).observe(schema); else act('bear');
    if (RM) act('bear');
  }

  /* ---------- свет под курсором ---------- */
  $$('.spot').forEach(function (c) {
    c.addEventListener('pointermove', function (e) { var b = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - b.left) + 'px'); c.style.setProperty('--my', (e.clientY - b.top) + 'px'); });
  });

  /* ---------- форма ---------- */
  var form = $('#lead');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements, ok = true;
    [f.name, f.phone].forEach(function (i) { var bad = !i.value.trim() || (i === f.phone && i.value.replace(/\D/g, '').length < 10); i.classList.toggle('err', bad); i.setAttribute('aria-invalid', String(bad)); if (bad && ok) { i.focus(); ok = false; } });
    if (!ok) return;
    var tech = t('l.' + f.tech.value);
    var msg = t('wa.form').replace('{name}', f.name.value.trim()).replace('{phone}', f.phone.value.trim()).replace('{tech}', tech).replace('{msg}', f.msg.value.trim() || '-');
    window.open(WA_BASE + encodeURIComponent(msg), '_blank', 'noopener');
    $('.form-ok', form).hidden = false;
  });

  /* ---------- движение от прокрутки ---------- */
  function initMotion() {
    if (!hasG || !window.ScrollTrigger || RM) {
      if (RM && S) { state.p = .58; state.r0 = 1; render(); txt.style.opacity = 1; txt.style.transform = 'none'; }
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    var E = 'cubic-bezier(.2,.7,.2,1)';
    try { if (window.CustomEase) E = 'power3.out'; } catch (e) {}
    E = 'power3.out';
    /* вход героя */
    var h1 = $('#h1'), tl = gsap.timeline({ delay: .15 });
    if (window.SplitText && lang === 'ru' && (!document.fonts || document.fonts.status === 'loaded')) {
      gsap.registerPlugin(SplitText);
      try { split = new SplitText($$('.l1,.l2', h1), { type: 'words,chars', charsClass: 'ch' }); } catch (e) { split = null; }
    }
    tl.from('.hero-kick', { opacity: .01, y: 14, duration: .9, ease: E }, 0);
    if (split) tl.from(split.chars, { opacity: .01, y: 26, filter: 'blur(8px)', duration: 1.1, ease: E, stagger: .022, onComplete: function () { if (split) { split.revert(); split = null; fitH1(); } } }, .1);
    else tl.from(h1, { opacity: .01, y: 26, duration: 1.1, ease: E }, .1);
    tl.from('.hero-lead', { y: 14, duration: 1, ease: E }, .2)
      .from('.hero-btns .btn', { opacity: .01, y: 18, duration: .9, ease: E, stagger: .09 }, .9)
      .to(state, { r0: .13, duration: 2.4, ease: 'power2.inOut', onUpdate: render }, 1.1);
    /* сцена: маршрут и наезд на окно */
    gsap.to(state, { p: 1, ease: 'none', onUpdate: render,
      scrollTrigger: { trigger: hero, start: 'top top', end: function () { return '+=' + Math.round(window.innerHeight * (S && S.m ? 1.35 : 1.7)); }, pin: true, pinSpacer: hero.parentNode.classList.contains('hero-pin') ? hero.parentNode : undefined, scrub: .7, anticipatePin: 1, invalidateOnRefresh: true } });
    /* нить маршрута */
    var flow = $('#flow'), tf = $('.thread-f'), th = $('.thread-h');
    var setF = gsap.quickSetter(tf, 'scaleY'), setH = gsap.quickSetter(th, 'y', 'px');
    ScrollTrigger.create({ trigger: flow, start: 'top 62%', end: 'bottom 62%', scrub: .5, onUpdate: function (self) { var H = flow.offsetHeight; setF(self.progress); setH(self.progress * H); } });
    /* шаги */
    var steps = $('#steps');
    var stepEls = steps ? $$('.step', steps) : [];
    if (steps) ScrollTrigger.create({ trigger: steps, start: 'top 78%', end: 'bottom 55%', scrub: .5, onUpdate: function (self) {
      var p = self.progress; steps.style.setProperty('--p', p.toFixed(3));
      stepEls.forEach(function (s, i) { var on = p > i * .25 + .02; if (s._on !== on) { s._on = on; s.classList.toggle('on', on); } });
    } });
    /* параллакс кадров */
    $$('[data-par]').forEach(function (el) { var v = parseFloat(el.getAttribute('data-par')); gsap.fromTo(el, { y: -v }, { y: v, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: .6 } }); });
    if (!TOUCH) $$('.topo').forEach(function (el) { gsap.fromTo(el, { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } }); });
    $$('.svc-art>svg').forEach(function (el) { gsap.fromTo(el.parentNode, { y: 46 }, { y: -46, ease: 'none', scrollTrigger: { trigger: el.parentNode, start: 'top bottom', end: 'bottom top', scrub: .6 } }); });
    /* счётчик цены */
    $$('.cnt').forEach(function (el) {
      var to = +el.getAttribute('data-to'), o = { v: 0 };
      ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: function () {
        gsap.to(o, { v: to, duration: 1.8, ease: 'power3.out', onUpdate: function () { el.textContent = String(Math.round(o.v / 100) * 100).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); } });
      } });
    });
    /* бегущая строка откликается на скорость */
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }

  /* ---------- старт ---------- */
  var q = (location.search.match(/[?&]lang=(ru|kk)/) || [])[1], saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  var start = q || (saved === 'kk' ? 'kk' : 'ru');
  fitH1();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitH1(); if (scene) measure(true); });
  if (start === 'kk') setLang('kk', false);
  initMotion();
  if (!hasG || RM) seen.forEach(function (el) { if (RM) el.classList.add('in', 'on'); });
})();
