(function () {
  'use strict';
  var SRC = (document.currentScript && document.currentScript.src) || '';
  var VER = (SRC.match(/[?&]v=([^&]+)/) || [])[1] || '1';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WA_BASE = 'https://wa.me/77058167611?text=';
  var root = document.documentElement;

  /* ---------- язык ---------- */
  var RU = {}, RU_ALT = {}, RU_ARIA = {}, lang = 'ru';
  var WA_RU = {
    'wa.w.pm': 'Здравствуйте! Хочу узнать стоимость работы: {w}, посудомоечная машина. Пишу с сайта MasterPro.',
    'wa.w.sm': 'Здравствуйте! Хочу узнать стоимость работы: {w}, сушильная машина. Пишу с сайта MasterPro.',
    'wa.form': 'Здравствуйте! Заявка с сайта MasterPro. Имя: {name}. Телефон: {phone}. Техника: {tech}. Что случилось: {msg}.'
  };
  $$('[data-i18n]').forEach(function (el) { var k = el.getAttribute('data-i18n'); if (!(k in RU)) RU[k] = el.innerHTML; });
  $$('[data-i18n-alt]').forEach(function (el) { RU_ALT[el.getAttribute('data-i18n-alt')] = el.getAttribute('alt'); });
  $$('[data-i18n-aria]').forEach(function (el) { RU_ARIA[el.getAttribute('data-i18n-aria')] = el.getAttribute('aria-label'); });
  $$('[data-wa]').forEach(function (a) { var k = a.getAttribute('data-wa'); if (!(k in WA_RU)) WA_RU[k] = decodeURIComponent(a.href.split('text=')[1] || ''); });
  function t(k, base) {
    var d = lang === 'kk' && window.SITE_KK ? window.SITE_KK : null;
    if (d && d[k] != null) return d[k];
    base = base || RU;
    return base[k] != null ? base[k] : WA_RU[k];
  }
  function plain(html) { var d = document.createElement('div'); d.innerHTML = html; return d.textContent; }
  function applyLang(l, first) {
    lang = l;
    if (!first) root.classList.add('lang-sw');
    $$('[data-i18n]').forEach(function (el) { var v = t(el.getAttribute('data-i18n')); if (v != null && el.innerHTML !== v) el.innerHTML = v; });
    $$('[data-i18n-alt]').forEach(function (el) { var v = t(el.getAttribute('data-i18n-alt'), RU_ALT); if (v != null) el.setAttribute('alt', v); });
    $$('[data-i18n-aria]').forEach(function (el) { var v = t(el.getAttribute('data-i18n-aria'), RU_ARIA); if (v != null) el.setAttribute('aria-label', v); });
    $$('[data-wa]').forEach(function (a) { a.href = WA_BASE + encodeURIComponent(t(a.getAttribute('data-wa'), WA_RU)); });
    $$('[data-wa-w]').forEach(function (a) {
      var tpl = t('wa.w.' + a.getAttribute('data-wa-w'), WA_RU), w = plain(t(a.getAttribute('data-w')));
      a.href = WA_BASE + encodeURIComponent(tpl.replace('{w}', w));
    });
    root.lang = l;
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === l)); });
    fit();
    lanes.forEach(function (s) { s(); });
  }
  function setLang(l, save, first) {
    if (save) { try { localStorage.setItem('lang', l); } catch (e) {} }
    if (l === 'kk' && !window.SITE_KK) {
      var s = document.createElement('script');
      s.src = 'assets/lang/kk.js?v=' + VER;
      s.onload = function () { applyLang('kk', first); };
      document.head.appendChild(s);
    } else if (!(first && l === 'ru')) applyLang(l, first);
  }
  $$('.lang button').forEach(function (b) { b.addEventListener('click', function () { setLang(b.getAttribute('data-lang'), true); }); });

  /* ---------- подгонка заголовков ---------- */
  function fit() {
    var h = $('#h1');
    if (h) {
      h.style.fontSize = '';
      if (window.innerWidth > 860) {
        var fs = parseFloat(getComputedStyle(h).fontSize), n = 0;
        var wide = function () { var box = h.clientWidth; return $$('.ln>span', h).some(function (s) { return s.scrollWidth > box + 1; }); };
        while (wide() && n++ < 16) { fs *= .95; h.style.fontSize = fs + 'px'; }
      }
    }
    $$('.h2,.price-big').forEach(function (e) {
      e.style.fontSize = '';
      var f = parseFloat(getComputedStyle(e).fontSize), i = 0;
      while (e.scrollWidth > e.clientWidth + 1 && i++ < 14) { f *= .95; e.style.fontSize = f + 'px'; }
    });
  }

  /* ---------- меню ---------- */
  var burger = $('.burger'), mnav = $('#mnav'), hdr = $('#hdr');
  function menu(open) {
    mnav.hidden = !open; document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
  }
  burger.addEventListener('click', function () { menu(mnav.hidden); });
  $$('a', mnav).forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !mnav.hidden) { menu(false); burger.focus(); } });
  var mq = window.matchMedia('(min-width:1240px)');
  (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(function (e) { if (e.matches) menu(false); });

  var sc = false;
  function onScr() { var s = window.scrollY > 24; if (s !== sc) { sc = s; hdr.classList.toggle('scrolled', s); } }
  window.addEventListener('scroll', onScr, { passive: true }); onScr();

  /* ---------- ленты работ ---------- */
  var lanes = [];
  $$('.lane').forEach(function (lane) {
    var sec = lane.closest('.sec'), head = lane.parentNode.previousElementSibling;
    var prev = $('.prev', head), next = $('.next', head);
    function stepW() { var c = $('.wk', lane); return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(lane).columnGap || 14) : 300; }
    function state() {
      var max = lane.scrollWidth - lane.clientWidth, none = max <= 2;
      prev.hidden = next.hidden = none;
      prev.disabled = lane.scrollLeft <= 1;
      next.disabled = lane.scrollLeft >= max - 1;
    }
    prev.addEventListener('click', function () { lane.scrollBy({ left: -stepW(), behavior: RM ? 'auto' : 'smooth' }); });
    next.addEventListener('click', function () { lane.scrollBy({ left: stepW(), behavior: RM ? 'auto' : 'smooth' }); });
    var tick = false;
    lane.addEventListener('scroll', function () { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; state(); }); }, { passive: true });
    lane.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
    });
    state(); lanes.push(state);
    void sec;
  });
  window.addEventListener('load', function () { lanes.forEach(function (s) { s(); }); });

  /* ---------- появление ---------- */
  $$('.syms,.promo,.steps,.docs,.faq,.cont-l,.rb-l,.strip-in').forEach(function (g) {
    var cols = g.classList.contains('syms') ? 4 : 6;
    $$(':scope > .rv', g).forEach(function (el, i) { el.style.setProperty('--d', i % cols); });
  });
  var seen = $$('.rv');
  if ('IntersectionObserver' in window && !RM) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    seen.forEach(function (el) { io.observe(el); });
    var gr = $('.sec-gr');
    if (gr) new IntersectionObserver(function (en) { gr.classList.toggle('on', en[0].isIntersecting); }).observe(gr);
  } else seen.forEach(function (el) { el.classList.add('in'); });

  /* ---------- конверсии Google Ads ---------- */
  function conv(key) {
    var id = (window.MP_CONV || {})[key];
    if (!id || typeof window.gtag !== 'function') return;
    window.gtag('event', 'conversion', { send_to: id, value: 1.0, currency: 'USD', transport_type: 'beacon' });
  }
  window.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (h.indexOf('tel:') === 0) conv('phone');
    else if (h.indexOf('wa.me') > -1 || h.indexOf('whatsapp') > -1) conv('contact');
  }, true);

  /* ---------- форма ---------- */
  var form = $('#lead');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements, ok = true;
    [f.name, f.phone].forEach(function (i) {
      var bad = !i.value.trim() || (i === f.phone && i.value.replace(/\D/g, '').length < 10);
      i.classList.toggle('err', bad); i.setAttribute('aria-invalid', String(bad));
      if (bad && ok) { i.focus(); ok = false; }
    });
    if (!ok) return;
    var tech = plain(t('l.' + f.tech.value));
    var msg = t('wa.form', WA_RU).replace('{name}', f.name.value.trim()).replace('{phone}', f.phone.value.trim()).replace('{tech}', tech).replace('{msg}', f.msg.value.trim() || '-');
    conv('form');
    window.open(WA_BASE + encodeURIComponent(msg), '_blank', 'noopener');
    $('.form-ok', form).hidden = false;
  });

  /* ---------- старт ---------- */
  var rz, lastW = window.innerWidth;
  window.addEventListener('resize', function () {
    if (window.innerWidth === lastW) return; lastW = window.innerWidth;
    clearTimeout(rz); rz = setTimeout(function () { fit(); lanes.forEach(function (s) { s(); }); }, 120);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  fit();
  var q = (location.search.match(/[?&]lang=(ru|kk)/) || [])[1], saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  var start = q || (saved === 'kk' ? 'kk' : 'ru');
  if (start === 'kk') setLang('kk', false, true);
})();
