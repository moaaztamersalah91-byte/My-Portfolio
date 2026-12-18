/* =========================================================
   3D MODE — navbar "3D" button turns the whole site into a
   depth-based experience: a calm crystal + particle scene
   behind the content, scroll-driven section depth, glass cards
   and mouse-driven perspective. Colors come from the site's CSS.
   ========================================================= */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var KEY = 'moaaz-3d', THREE_SRC = 'js/vendor/three.min.js';
  var isArabic = function () { return root.lang === 'ar'; };
  var state = { on: false, ready: false, loading: false, raf: 0 };
  var mouse = { x: 0, y: 0 }, mobile = matchMedia('(max-width:760px)').matches;
  var S = {}; // three objects

  function css(name, fallback) { return getComputedStyle(root).getPropertyValue(name).trim() || fallback; }

  /* ---------- button ---------- */
  var btn;
  function addButton() {
    var host = d.querySelector('.header-actions');
    if (!host || d.getElementById('fx3dBtn')) return;
    btn = d.createElement('button');
    btn.id = 'fx3dBtn'; btn.type = 'button'; btn.className = 'icon-btn fx3d-btn';
    btn.textContent = '3D'; btn.setAttribute('aria-pressed', 'false');
    btn.setAttribute('aria-label', isArabic() ? 'تفعيل وضع 3D' : 'Toggle 3D mode');
    var lang = d.getElementById('langBtn');
    host.insertBefore(btn, lang || host.firstChild);
    btn.addEventListener('click', function (e) { toggle(!state.on, e); });
  }

  function toast(msg) {
    var t = d.createElement('div'); t.className = 'fx3d-toast'; t.textContent = msg; d.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3600);
  }

  /* ---------- load three.js lazily (local copy) ---------- */
  function loadThree() {
    return new Promise(function (resolve, reject) {
      if (window.THREE) return resolve();
      var s = d.createElement('script'); s.src = THREE_SRC; s.async = true;
      s.onload = resolve; s.onerror = reject; d.head.appendChild(s);
    });
  }

  /* ---------- scene ---------- */
  function build() {
    var THREE = window.THREE;
    var canvas = d.createElement('canvas'); canvas.className = 'fx3d-canvas'; d.body.appendChild(canvas);
    var renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: !mobile, powerPreference: 'high-performance' }); }
    catch (err) { canvas.remove(); throw err; }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.4 : 1.75));
    renderer.setClearColor(0x000000, 0);
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(48, 1, .1,120); camera.position.set(0, 0, 10);
    var c1 = new THREE.Color(css('--accent', '#55e6c1')), c2 = new THREE.Color(css('--accent-2', '#55e6c1'));
    var mats = { c1: [], c2: [] };
    function m1(m) { mats.c1.push(m); return m; } function m2(m) { mats.c2.push(m); return m; }

    scene.add(new THREE.AmbientLight(0xffffff, .55));
    var p1 = new THREE.PointLight(c1, 1.5, 40); p1.position.set(5, 4, 7); scene.add(p1); mats.c1.push({ color: p1.color, isLight: true });
    var p2 = new THREE.PointLight(c2, 1.1, 40); p2.position.set(-6, -3, 5); scene.add(p2); mats.c2.push({ color: p2.color, isLight: true });

    // pivot (mouse tilt + scroll position) > crystal group (slow spin)
    var pivot = new THREE.Group(), G = new THREE.Group(); pivot.add(G); scene.add(pivot);

    var ico = new THREE.IcosahedronGeometry(2.1, 1);
    G.add(new THREE.Mesh(ico, m1(new THREE.MeshStandardMaterial({ color: c1, metalness: .55, roughness: .28, flatShading: true, transparent: true, opacity: .2, side: THREE.DoubleSide }))));
    G.add(new THREE.LineSegments(new THREE.EdgesGeometry(ico), m1(new THREE.LineBasicMaterial({ color: c1, transparent: true, opacity: .85 }))));

    var inner = new THREE.Group(); G.add(inner);
    var oct = new THREE.OctahedronGeometry(1.15, 0);
    inner.add(new THREE.Mesh(oct, m2(new THREE.MeshStandardMaterial({ color: c2, metalness: .4, roughness: .3, flatShading: true, transparent: true, opacity: .38 }))));
    inner.add(new THREE.LineSegments(new THREE.EdgesGeometry(oct), m2(new THREE.LineBasicMaterial({ color: c2, transparent: true, opacity: .95 }))));

    // thin orbit rings with a tiny satellite each
    var rings = [];
    [[3.4, .3, .2, 1], [2.9, 1.2, -.5, -1], [4.1, -.7, .9, .6]].forEach(function (cfg, i) {
      var holder = new THREE.Group(); holder.rotation.set(cfg[1], cfg[2], 0);
      var ring = new THREE.Mesh(new THREE.TorusGeometry(cfg[0], .011, 6, 200), new THREE.MeshBasicMaterial({ color: i % 2 ? c1 : c2, transparent: true, opacity: .5 }));
      mats[i % 2 ? 'c1' : 'c2'].push(ring.material);
      var sat = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 12), m1(new THREE.MeshBasicMaterial({ color: c1 })));
      var orbit = new THREE.Group(); sat.position.x = cfg[0]; orbit.add(sat);
      holder.add(ring); holder.add(orbit); G.add(holder);
      rings.push({ orbit: orbit, speed: cfg[3] * (.35 + i * .12) });
    });

    // floating wireframe cubes (data nodes)
    var nodes = [], boxG = new THREE.BoxGeometry(.4, .4, .4), boxE = new THREE.EdgesGeometry(boxG);
    var NN = mobile ? 8 : 16;
    for (var i = 0; i < NN; i++) {
      var ln = new THREE.LineSegments(boxE, m2(new THREE.LineBasicMaterial({ color: c2, transparent: true, opacity: .55 })));
      var a = Math.random() * 6.283, r = 5 + Math.random() * 6;
      ln.position.set(Math.cos(a) * r, (Math.random() - .5) * 9, Math.sin(a) * r * .55 - 2);
      ln.scale.setScalar(.6 + Math.random() * 1.2);
      scene.add(ln);
      nodes.push({ o: ln, sx: (Math.random() - .5) * .01, sy: (Math.random() - .5) * .012, ph: Math.random() * 6.28, y0: ln.position.y });
    }

    // particles
    var PN = mobile ? 320 : 800, pos = new Float32Array(PN * 3);
    for (var k = 0; k < PN; k++) {
      var rr = 7 + Math.random() * 26, th = Math.random() * 6.283, ph = Math.acos(2 * Math.random() - 1);
      pos[k * 3] = rr * Math.sin(ph) * Math.cos(th); pos[k * 3 + 1] = rr * Math.sin(ph) * Math.sin(th) * .8; pos[k * 3 + 2] = rr * Math.cos(ph) - 6;
    }
    var pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var pm = m1(new THREE.PointsMaterial({ color: c1, size: .06, transparent: true, opacity: .75, sizeAttenuation: true, depthWrite: false }));
    var points = new THREE.Points(pg, pm); scene.add(points);

    function recolor() {
      c1.set(css('--accent', '#55e6c1')); c2.set(css('--accent-2', '#55e6c1'));
      mats.c1.forEach(function (m) { m.color.copy(c1); }); mats.c2.forEach(function (m) { m.color.copy(c2); });
    }
    new MutationObserver(recolor).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    function resize() {
      var w = innerWidth, h = innerHeight;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
      mobile = w < 761;
    }
    resize(); addEventListener('resize', resize);

    S = { THREE: THREE, renderer: renderer, scene: scene, camera: camera, pivot: pivot, G: G, inner: inner, rings: rings, nodes: nodes, points: points, canvas: canvas, tx: 0, ty: 0, tz: 0, sc: 1 };
    state.ready = true;
  }

  /* ---------- frame loop ---------- */
  var sections = [];
  function frame(now) {
    state.raf = requestAnimationFrame(frame);
    if (d.hidden) return;
    var t = now / 1000, s = S, vh = innerHeight;
    var max = root.scrollHeight - vh, p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;

    // crystal: spin + mouse tilt
    s.G.rotation.y = t * .14; s.G.rotation.x = Math.sin(t * .2) * .25;
    s.inner.rotation.y = -t * .35; s.inner.rotation.z = t * .22;
    s.rings.forEach(function (r) { r.orbit.rotation.z = t * r.speed; });
    s.pivot.rotation.y += (mouse.x * .55 - s.pivot.rotation.y) * .05;
    s.pivot.rotation.x += (mouse.y * .35 - s.pivot.rotation.x) * .05;

    // scroll choreography: glides left/right behind the content as you go down the page
    var wide = innerWidth > 900;
    var tx = wide ? 3.1 * Math.cos(p * Math.PI * 3.2) : 0;
    var ty = (wide ? Math.sin(p * Math.PI * 2.4) * .9 : 2.3 - p * 1.2);
    var tz = -p * 3.5 - (wide ? 0 : 3);
    var sc = (wide ? 1 : .68) * (1 + Math.sin(t * .8) * .02);
    s.pivot.position.x += (tx - s.pivot.position.x) * .04;
    s.pivot.position.y += (ty - s.pivot.position.y) * .04;
    s.pivot.position.z += (tz - s.pivot.position.z) * .04;
    s.pivot.scale.setScalar(s.pivot.scale.x + (sc - s.pivot.scale.x) * .06);

    // camera drift + depth
    s.camera.position.x += (mouse.x * .8 - s.camera.position.x) * .04;
    s.camera.position.y += (-mouse.y * .5 + p * -1.5 - s.camera.position.y) * .04;
    s.camera.position.z = 10 - p * 2;
    s.camera.lookAt(0, -p * 1.2, 0);

    s.points.rotation.y = t * .012; s.points.rotation.x = p * 1.1;
    s.nodes.forEach(function (n) {
      n.o.rotation.x += n.sx; n.o.rotation.y += n.sy;
      n.o.position.y = n.y0 + Math.sin(t * .5 + n.ph) * .5;
    });
    s.renderer.render(s.scene, s.camera);

    // scroll-driven section depth (CSS 3D)
    var amp = mobile ? 3 : 6, zAmp = mobile ? 20 : 55;
    for (var i = 0; i < sections.length; i++) {
      var r = sections[i].getBoundingClientRect();
      if (r.bottom < -vh * .5 || r.top > vh * 1.5) continue;
      var o = Math.max(-1.2, Math.min(1.2, ((r.top + r.height / 2) - vh / 2) / vh));
      sections[i].style.setProperty('--sx', (-o * amp).toFixed(2) + 'deg');
      sections[i].style.setProperty('--sz', (-Math.abs(o) * zAmp).toFixed(1) + 'px');
    }
  }

  d.addEventListener('pointermove', function (e) {
    if (!state.on) return;
    mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = (e.clientY / innerHeight) * 2 - 1;
    root.style.setProperty('--hx', mouse.x.toFixed(3)); root.style.setProperty('--hy', mouse.y.toFixed(3));
  }, { passive: true });

  /* ---------- toggle ---------- */
  function setPressed(on) {
    if (btn) { btn.setAttribute('aria-pressed', String(on)); }
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {}
  }
  function enable(ev, silent) {
    state.on = true; setPressed(true);
    sections = Array.prototype.slice.call(d.querySelectorAll('main > section'));
    root.classList.add('fx-3d');
    if (!silent) {
      root.classList.add('fx3d-shift'); setTimeout(function () { root.classList.remove('fx3d-shift'); }, 1200);
      if (ev && ev.clientX != null && btn) {
        var r = btn.getBoundingClientRect(), pulse = d.createElement('div');
        pulse.className = 'fx3d-pulse'; pulse.style.left = (r.left + r.width / 2) + 'px'; pulse.style.top = (r.top + r.height / 2) + 'px';
        d.body.appendChild(pulse); setTimeout(function () { pulse.remove(); }, 1200);
      }
    }
    if (state.ready) { cancelAnimationFrame(state.raf); state.raf = requestAnimationFrame(frame); return; }
    if (state.loading) return;
    state.loading = true;
    loadThree().then(function () { build(); state.loading = false; if (state.on) state.raf = requestAnimationFrame(frame); })
      .catch(function () {
        state.loading = false;
        toast(isArabic() ? 'مشهد الـ 3D مش اتحمّل، اتفعّل تأثير العمق بس.' : '3D scene could not load, depth effects are on.');
      });
  }
  function disable() {
    state.on = false; setPressed(false);
    root.classList.remove('fx-3d'); root.style.removeProperty('--hx'); root.style.removeProperty('--hy');
    sections.forEach(function (s) { s.style.removeProperty('--sx'); s.style.removeProperty('--sz'); });
    setTimeout(function () { if (!state.on) cancelAnimationFrame(state.raf); }, 1100);
  }
  function toggle(on, ev) { on ? enable(ev) : disable(); }

  function init() {
    addButton();
    var saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (saved === '1') enable(null, true);
    new MutationObserver(function () { if (btn) btn.setAttribute('aria-label', isArabic() ? 'تفعيل وضع 3D' : 'Toggle 3D mode'); })
      .observe(root, { attributes: true, attributeFilter: ['lang'] });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();
