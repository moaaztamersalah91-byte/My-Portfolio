/* =========================================================
   ANIMATIONS LAYER — loader, hero text, particles, cursor,
   tilt cards, magnetic buttons, scroll reveals, counters,
   marquee, and page transitions. No libraries needed.
   ========================================================= */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  /* ---------- 1. Intro loader ---------- */
  function startLoader() {
    return new Promise(function (resolve) {
      if (reduce) { root.classList.remove('fx-loading', 'fx-arrive'); return resolve(); }
      if (!root.classList.contains('fx-loading')) {
        // arriving from another page (wipe) or already seen
        var wait = root.classList.contains('fx-arrive') ? 260 : 0;
        setTimeout(function () { root.classList.add('fx-go'); resolve(); }, wait);
        setTimeout(function () { root.classList.remove('fx-arrive'); }, 1000);
        return;
      }
      try { sessionStorage.setItem('fxSeen', '1'); } catch (e) {}
      var el = d.createElement('div');
      el.className = 'fx-loader';
      el.innerHTML = '<div class="fx-panel t"></div><div class="fx-panel b"></div><div class="fx-loader-grid"></div>' +
        '<div class="fx-loader-core"><div class="fx-loader-mark">M</div><div class="fx-loader-bar"><i></i></div><div class="fx-loader-pct">0%</div></div>' +
        '<div class="fx-loader-name">' + (root.lang === 'ar' ? '\u0645\u0639\u0627\u0630 \u062a\u0627\u0645\u0631' : 'Moaaz Tamer') + ' · Portfolio</div>';
      d.body.appendChild(el);
      var bar = $('.fx-loader-bar i', el), pct = $('.fx-loader-pct', el);
      var t0 = performance.now(), dur = 1400;
      (function tick(now) {
        var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        pct.textContent = Math.round(e * 100) + '%';
        bar.style.transform = 'scaleX(' + e + ')';
        if (p < 1) return requestAnimationFrame(tick);
        el.classList.add('out');
        root.classList.remove('fx-loading');
        root.classList.add('fx-go');
        resolve();
        setTimeout(function () { el.remove(); }, 1100);
      })(t0);
    });
  }

  /* ---------- 2. Hero title (Moaaz Tamer / معاذ تامر): letter-by-letter, words for Arabic ---------- */
  function splitInto(h, whole) {
    var i = 0;
    Array.prototype.slice.call(h.querySelectorAll('*')).concat([h]).forEach(function (host) {
      Array.prototype.slice.call(host.childNodes).forEach(function (n) {
        if (n.nodeType !== 3) return;
        var frag = d.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(d.createTextNode(' ')); return; }
          var w = d.createElement('span');
          w.className = 'fx-word'; w.setAttribute('aria-hidden', 'true');
          (whole ? [part] : Array.prototype.slice.call(part)).forEach(function (ch) {
            var c = d.createElement('span');
            c.className = 'fx-char'; c.textContent = ch; c.style.setProperty('--i', whole ? i++ * 4 : i++);
            w.appendChild(c);
          });
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      });
    });
  }
  function heroName() {
    var h = $('.hero h1');
    if (!h) return;
    var ar = root.lang === 'ar';
    h.innerHTML = ar ? '\u0645\u0639\u0627\u0630 <span class="fx-accent">\u062a\u0627\u0645\u0631</span>' : 'Moaaz <span class="fx-accent">Tamer</span>';
    h.setAttribute('aria-label', h.textContent.trim());
    if (!reduce) splitInto(h, ar);
  }
  var NAME_RE = /Moaaz Tamer|\u0645\u0639\u0627\u0630 \u062a\u0627\u0645\u0631/g;
  function swapNames() {
    var ar = root.lang === 'ar', to = ar ? '\u0645\u0639\u0627\u0630 \u062a\u0627\u0645\u0631' : 'Moaaz Tamer';
    $$('.brand,.site-footer,.fx-loader-name').forEach(function (el) {
      var tw = d.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
      while ((n = tw.nextNode())) if (NAME_RE.test(n.nodeValue)) { NAME_RE.lastIndex = 0; n.nodeValue = n.nodeValue.replace(NAME_RE, to); } else NAME_RE.lastIndex = 0;
    });
    $$('img[alt]').forEach(function (img) { if (/Moaaz Tamer|\u0645\u0639\u0627\u0630 \u062a\u0627\u0645\u0631/.test(img.alt)) img.alt = to; });
    var br = $('.brand[aria-label]');
    if (br) br.setAttribute('aria-label', ar ? '\u0645\u0639\u0627\u0630 \u062a\u0627\u0645\u0631 \u2014 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629' : 'Moaaz Tamer home');
  }
  function watchLang() {
    var last = root.lang;
    new MutationObserver(function () {
      if (root.lang === last) return;
      last = root.lang; swapNames(); heroName();
    }).observe(root, { attributes: true, attributeFilter: ['lang'] });
  }

  /* ---------- 3. Scroll progress + header state ---------- */
  function scrollFx() {
    var bar = d.createElement('div'); bar.className = 'fx-progress'; d.body.appendChild(bar);
    var header = $('.site-header'), ticking = false;
    function update() {
      var max = root.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')';
      if (header) header.classList.toggle('fx-scrolled', scrollY > 30);
      ticking = false;
    }
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* ---------- 4. Aurora background ---------- */
  function aurora() {
    if (reduce) return;
    var a = d.createElement('div'); a.className = 'fx-aurora'; a.innerHTML = '<i></i><i></i><i></i>';
    d.body.appendChild(a);
  }

  /* ---------- 5. Cursor glow + ring ---------- */
  function cursor() {
    if (!fine || reduce) return;
    var glow = d.createElement('div'), ring = d.createElement('div'), dot = d.createElement('div');
    glow.className = 'fx-glow'; ring.className = 'fx-ring'; dot.className = 'fx-dot';
    d.body.append(glow, ring, dot);
    var tx = -100, ty = -100, rx = tx, ry = ty, gx = tx, gy = ty, started = false;
    d.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY;
      dot.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0)';
      if (!started) { started = true; rx = gx = tx; ry = gy = ty; root.classList.add('fx-on'); }
      var hot = e.target.closest && e.target.closest('a,button,input,textarea,label,.project-card,.skill-card,.contact-card');
      ring.classList.toggle('hot', !!hot);
    }, { passive: true });
    d.addEventListener('pointerdown', function () { ring.classList.add('down'); });
    d.addEventListener('pointerup', function () { ring.classList.remove('down'); });
    d.documentElement.addEventListener('mouseleave', function () { root.classList.remove('fx-on'); started = false; });
    (function loop() {
      rx += (tx - rx) * .16; ry += (ty - ry) * .16; gx += (tx - gx) * .07; gy += (ty - gy) * .07;
      ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)';
      glow.style.transform = 'translate3d(' + gx + 'px,' + gy + 'px,0)';
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- 6. Hero particle network ---------- */
  function particles() {
    var hero = $('.hero');
    if (!hero || reduce) return;
    var cv = d.createElement('canvas'); cv.className = 'fx-particles'; hero.prepend(cv);
    var ctx = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2);
    var w = 0, h = 0, pts = [], mouse = { x: -999, y: -999 }, visible = true, frame = 0, color = '#55e6c1';
    function readColor() { color = getComputedStyle(root).getPropertyValue('--accent').trim() || color; }
    function size() {
      var r = hero.getBoundingClientRect(); w = r.width; h = r.height;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.min(80, Math.floor(w * h / 15000));
      pts = Array.from({ length: n }, function () {
        return { x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4, r: Math.random() * 1.7 + .6 };
      });
    }
    readColor(); size();
    addEventListener('resize', size);
    hero.addEventListener('pointermove', function (e) { var r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; }, { passive: true });
    hero.addEventListener('pointerleave', function () { mouse.x = mouse.y = -999; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(hero);
    (function draw() {
      requestAnimationFrame(draw);
      if (!visible || d.hidden) return;
      if (++frame % 90 === 0) readColor();
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color; ctx.strokeStyle = color;
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i], dx = p.x - mouse.x, dy = p.y - mouse.y, dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) { p.x += dx / dist * 1.4; p.y += dy / dist * 1.4; }
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = w; else if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h; else if (p.y > h) p.y = 0;
        ctx.globalAlpha = .6; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], ax = p.x - q.x, ay = p.y - q.y, ad = ax * ax + ay * ay;
          if (ad < 14400) { ctx.globalAlpha = (1 - ad / 14400) * .28; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
        if (dist < 180) { ctx.globalAlpha = (1 - dist / 180) * .5; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      }
    })();
  }

  /* ---------- 7. Card tilt + glare, hero parallax, magnetic buttons ---------- */
  function interactions() {
    if (!fine || reduce) return;
    var TILT = '.project-card,.skill-card,.contact-card,.value-card';
    var MAG = '.btn,.icon-btn,.brand-mark';
    d.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || !e.target.closest) return;
      var c = e.target.closest(TILT);
      if (c) {
        var k = root.classList.contains('fx-3d') ? 1.9 : 1, r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--rx', ((.5 - y) * 7 * k).toFixed(2) + 'deg');
        c.style.setProperty('--ry', ((x - .5) * 9 * k).toFixed(2) + 'deg');
        c.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      }
      var m = e.target.closest(MAG);
      if (m) {
        var b = m.getBoundingClientRect();
        m.style.translate = ((e.clientX - b.left - b.width / 2) * .22).toFixed(1) + 'px ' + ((e.clientY - b.top - b.height / 2) * .32).toFixed(1) + 'px';
      }
    }, { passive: true });
    d.addEventListener('pointerout', function (e) {
      if (!e.target.closest) return;
      var c = e.target.closest(TILT);
      if (c && !c.contains(e.relatedTarget)) { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); }
      var m = e.target.closest(MAG);
      if (m && !m.contains(e.relatedTarget)) m.style.translate = '';
    });
    var hero = $('.hero'), vis = $('.hero-visual');
    if (hero && vis) {
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        vis.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        vis.style.setProperty('--my', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      }, { passive: true });
      hero.addEventListener('pointerleave', function () { vis.style.setProperty('--mx', 0); vis.style.setProperty('--my', 0); });
    }
  }

  /* ---------- 8. Button ripple ---------- */
  function ripples() {
    d.addEventListener('pointerdown', function (e) {
      var b = e.target.closest && e.target.closest('.btn');
      if (!b) return;
      var r = b.getBoundingClientRect(), s = Math.max(r.width, r.height), el = d.createElement('span');
      el.className = 'fx-ripple';
      el.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (e.clientX - r.left - s / 2) + 'px;top:' + (e.clientY - r.top - s / 2) + 'px';
      b.appendChild(el); setTimeout(function () { el.remove(); }, 750);
    });
  }

  /* ---------- 9. Auto scroll-reveal (also for cards rendered by JS) ---------- */
  var AUTO = {
    up: '.section-label,.section-heading,.split-heading>*,.about-copy>*,.skill-note>*,.contact-bottom>*,.home-cta>*,.message-intro>*,.page-hero>*,.project-toolbar,.group-head,.about-quote blockquote,.project-total,.project-detail-hero>*,.contact-form label,.contact-form button,.site-footer>*',
    zoom: '.value-card,.skill-card,.contact-card,.skill-pill,.detail-cover',
    left: '.about-avatar',
    right: ''
  };
  var io = null, seen = new WeakSet();
  function scan() {
    if (reduce || !('IntersectionObserver' in window)) return;
    if (!io) io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add(en.target.classList.contains('reveal') ? 'is-visible' : 'fx-in');
        io.unobserve(en.target);
      });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    Object.keys(AUTO).forEach(function (type) {
      if (!AUTO[type]) return;
      $$(AUTO[type]).forEach(function (el) {
        if (seen.has(el) || el.classList.contains('reveal') || el.closest('.hero')) return;
        seen.add(el);
        var sibs = el.parentElement ? Array.prototype.filter.call(el.parentElement.children, function (s) { return s.matches(AUTO[type]); }) : [el];
        el.style.setProperty('--d', Math.min(sibs.indexOf(el) * .07, .45) + 's');
        el.classList.add('fx'); el.dataset.fx = type;
        io.observe(el);
      });
    });
    // cards re-rendered by portfolio.js (filters etc.) that are not yet visible
    $$('.reveal:not(.is-visible)').forEach(function (el) {
      if (seen.has(el)) return;
      seen.add(el); io.observe(el);
    });
  }
  function watchDom() {
    var pending = false;
    new MutationObserver(function () {
      if (pending) return; pending = true;
      requestAnimationFrame(function () { pending = false; scan(); counters(); });
    }).observe(d.body, { childList: true, subtree: true });
  }

  /* ---------- 10. Counters ---------- */
  var counted = new WeakSet();
  function counters() {
    $$('#projectCount,.project-total strong').forEach(function (el) {
      if (counted.has(el)) return;
      var n = parseInt(el.textContent, 10);
      if (!(n > 0)) return;
      counted.add(el);
      if (reduce) return;
      var t0 = performance.now(), dur = 1400;
      (function tick(now) {
        var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 4);
        el.textContent = Math.round(n * e);
        if (p < 1) requestAnimationFrame(tick); else el.textContent = n;
      })(t0);
    });
  }

  /* ---------- 11. Tech marquee (home page) ---------- */
  function marquee() {
    var hero = $('.hero');
    if (!hero || d.body.dataset.page !== 'home') return;
    var items = ['HTML', 'CSS', 'JavaScript', 'Firebase', 'Responsive', 'UI Animations', 'React', 'Bootstrap', 'Git', 'Web Creator'];
    var group = items.map(function (t) { return '<span>' + t + '</span>'; }).join('');
    var m = d.createElement('div');
    m.className = 'fx-marquee'; m.setAttribute('aria-hidden', 'true');
    m.innerHTML = '<div class="fx-track">' + group + group + '</div>';
    hero.after(m);
  }

  /* ---------- 12. Page transitions ---------- */
  function transitions() {
    if (reduce) return;
    var wipe = null;
    d.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
      if (u.origin !== location.origin || !/^https?:$/.test(u.protocol)) return;
      if (u.pathname === location.pathname && u.search === location.search) return;
      e.preventDefault();
      wipe = wipe || d.body.appendChild(Object.assign(d.createElement('div'), { className: 'fx-wipe', innerHTML: '<span>M</span>' }));
      requestAnimationFrame(function () { wipe.classList.add('on'); });
      try { sessionStorage.setItem('fxNav', '1'); } catch (x) {}
      setTimeout(function () { location.href = u.href; }, 560);
    });
    addEventListener('pageshow', function (e) {
      if (e.persisted && wipe) { wipe.classList.remove('on'); try { sessionStorage.removeItem('fxNav'); } catch (x) {} }
    });
  }

  /* ---------- boot ---------- */
  function boot() {
    heroName();
    swapNames();
    watchLang();
    scrollFx();
    transitions();
    startLoader().then(function () { scan(); counters(); watchDom(); });
    scan(); // start observing right away (animations are held while the loader is up)
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
})();
