/* 派手版の演出: 年末=金の粉がゆっくり舞う / 年始=金・白・ピンクの紙吹雪(切り替わりの瞬間に一斉に)
   動きを減らす設定の端末では止める */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* カウントダウンの数字が変わったら軽く弾ませる */
  [].forEach.call(document.querySelectorAll('[data-cd-t]'), function (box) {
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        var pk = (m.target.nodeType === 3 ? m.target.parentNode : m.target).closest('.pk');
        if (!pk) return;
        pk.classList.remove('tick'); void pk.offsetWidth; pk.classList.add('tick');
      });
    }).observe(box, { subtree: true, characterData: true, childList: true });
  });


  if (reduce) return;

  /* PC両脇にもキャンバスを置く */
  [].forEach.call(document.querySelectorAll('.rail'), function (r) {
    var c = document.createElement('canvas'); c.className = 'fx'; c.setAttribute('aria-hidden', 'true');
    r.style.isolation = 'isolate'; r.insertBefore(c, r.firstChild);
  });

  var GOLD = ['#fff1bf', '#f4d683', '#e0b04f', '#c99234'];
  var CONF = ['#f4d683', '#e0b04f', '#fff6dc', '#ffffff', '#ffb6c4'];
  var mode = document.body.classList.contains('is-ny') ? 'ny' : 'cd';
  var layers = [].map.call(document.querySelectorAll('canvas.fx'), function (c) { return { c: c, x: c.getContext('2d'), p: [], w: 0, h: 0 }; });
  /* 量の調整(per が大きいほど少ない / max=1面の上限 / burst=最初の一斉の枚数) */
  var AMT = { ny: { per: 17000, max: 45, burst: 22 }, cd: { per: 5200, max: 140 } };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };

  function make(L, burst) {
    var ny = mode === 'ny';
    return {
      x: burst ? L.w / 2 + rnd(-30, 30) : rnd(0, L.w),
      y: burst ? L.h * .28 : rnd(-L.h, L.h),
      vx: burst ? rnd(-4.5, 4.5) : rnd(-.25, .25),
      vy: burst ? rnd(-7, -2) : rnd(.35, ny ? 1.3 : .8),
      s: ny ? rnd(5, 10) : rnd(1, 2.8),
      r: rnd(0, 6.28), vr: rnd(-.12, .12),
      t: rnd(0, 6.28),
      col: ny ? CONF[(Math.random() * CONF.length) | 0] : GOLD[(Math.random() * GOLD.length) | 0],
      g: burst ? .12 : 0, once: !!burst
    };
  }
  function size(L) {
    var r = L.c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    if (!r.width) return false;
    if (L.w !== r.width || L.h !== r.height) {
      L.w = r.width; L.h = r.height; L.c.width = r.width * d; L.c.height = r.height * d; L.x.setTransform(d, 0, 0, d, 0, 0);
      var n = Math.round(r.width * r.height / AMT[mode].per);
      L.p = []; for (var i = 0; i < Math.min(n, AMT[mode].max); i++) L.p.push(make(L));
    }
    return true;
  }
  function burst() {
    layers.forEach(function (L) { if (size(L)) for (var i = 0; i < AMT.ny.burst; i++) L.p.push(make(L, true)); });
  }

  function frame() {
    layers.forEach(function (L) {
      if (!size(L)) return;
      var r = L.c.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      var x = L.x, ny = mode === 'ny';
      x.clearRect(0, 0, L.w, L.h);
      L.p = L.p.filter(function (p) {
        p.vy += p.g; if (p.g) { p.vx *= .985; if (p.vy > 1.6) { p.g = 0; p.vy = 1.4; } }
        p.x += p.vx + (ny ? Math.sin(p.t) * .6 : 0); p.y += p.vy; p.r += p.vr; p.t += .03;
        if (p.y > L.h + 12) { if (p.once) return false; p.y = -10; p.x = rnd(0, L.w); }
        x.globalAlpha = ny ? .95 : .45 + .55 * Math.abs(Math.sin(p.t * 2));
        x.fillStyle = p.col;
        if (ny) {
          x.save(); x.translate(p.x, p.y); x.rotate(p.r);
          x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2 * Math.abs(Math.cos(p.t * 3)) + 1);
          x.restore();
        } else {
          x.beginPath(); x.arc(p.x, p.y, p.s, 0, 6.28); x.fill();
        }
        return true;
      });
      x.globalAlpha = 1;
    });
    requestAnimationFrame(frame);
  }

  /* お年玉: 見えたら左右の下から紙吹雪が1回だけパーンと飛ぶ(N=片側の枚数) */
  (function () {
    var sec = document.querySelector('.sec-gift'), box = sec && sec.querySelector('.gift'), N = innerWidth < 600 ? 11 : 17;
    if (!box || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (en) {
      if (!en.some(function (e) { return e.isIntersecting; })) return;
      io.disconnect(); pop();
    }, { threshold: .5 });
    io.observe(box);
    function pop() {
      var c = document.createElement('canvas'), x = c.getContext('2d'), d = Math.min(devicePixelRatio || 1, 2);
      var w = sec.clientWidth, h = sec.clientHeight, P = [], last = 0, t0 = 0;
      c.className = 'fx-gift'; c.setAttribute('aria-hidden', 'true'); c.width = w * d; c.height = h * d; x.scale(d, d); sec.appendChild(c);
      [0, 1].forEach(function (side) {
        for (var i = 0; i < N; i++) {
          var an = rnd(.95, 1.5), v = rnd(.55, 1.15) * h * 2.3;
          P.push({ x: side ? w + 6 : -6, y: h * .86, vx: Math.cos(an) * v * (side ? -1 : 1) * Math.min(1, w / 520), vy: -Math.sin(an) * v,
            s: rnd(7, 14), r: rnd(0, 6.28), vr: rnd(-7, 7), t: rnd(0, 6.28), rd: Math.random() < .2, col: CONF[(Math.random() * CONF.length) | 0] });
        }
      });
      (function run(now) {
        var dt = last ? Math.min((now - last) / 1000, .033) : .016; last = now;
        if (!t0) t0 = now;
        var el = (now - t0) / 1000;
        x.clearRect(0, 0, w, h);
        if (el > 2.2) { c.remove(); return; } /* 1.4秒から薄くなり2.2秒で消える */
        x.globalAlpha = Math.min(1, Math.max(0, (2.2 - el) / .8));
        P = P.filter(function (p) {
          p.vx *= Math.pow(.2, dt); if (p.vy < 0) p.vy *= Math.pow(.2, dt);
          p.vy = Math.min(p.vy + 620 * dt, 130 + p.s * 7);
          p.t += dt * 5; p.x += (p.vx + Math.sin(p.t) * 26) * dt; p.y += p.vy * dt; p.r += p.vr * dt;
          if (p.y > h + 14) return false;
          x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.col;
          if (p.rd) { x.beginPath(); x.arc(0, 0, p.s / 2.6, 0, 6.28); x.fill(); }
          else { var k = p.s * .55 * Math.abs(Math.cos(p.t)) + 1.5; x.fillRect(-p.s / 2, -k / 2, p.s, k); }
          x.restore(); return true;
        });
        if (P.length) requestAnimationFrame(run); else c.remove();
      })(performance.now());
    }
  })();

  document.addEventListener('yunth:mode', function (e) {
    if (e.detail === mode) return;
    mode = e.detail;
    layers.forEach(function (L) { L.w = 0; });
    if (mode === 'ny') setTimeout(burst, 60);
  });
  if (mode === 'ny') setTimeout(burst, 300);
  requestAnimationFrame(frame);
})();
