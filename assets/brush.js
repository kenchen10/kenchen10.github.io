// Gives every brushstroke underline (year labels, CV headings, album years) its own shape.
// The stylesheet's shared SVG stays as the fallback; this swaps in a stroke drawn from a
// seed made of the page, the element's position and its text, so each one differs but
// stays the same across reloads.
(function () {
  var SELECTOR = '.tl-year, .year-bar, .album-year, .cv-heading';
  var PLUM = '#8c2f5a';

  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  // mulberry32: small seeded PRNG
  function rng(seed) {
    return function () {
      seed = (seed + 0x6d2b79f5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function f(n) { return n.toFixed(2); }
  function clamp(y) { return Math.max(1, Math.min(13.4, y)); }  // stay inside the 14-unit box

  // Smooth curve through points, using midpoints as on-curve anchors
  function smooth(pts) {
    var d = '';
    for (var i = 1; i < pts.length - 1; i++) {
      var mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      d += 'Q' + f(pts[i][0]) + ' ' + f(pts[i][1]) + ' ' + f(mx) + ' ' + f(my);
    }
    var last = pts[pts.length - 1];
    return d + 'L' + f(last[0]) + ' ' + f(last[1]);
  }

  function brush(seed) {
    var r = rng(seed);
    var R = function (a, b) { return a + (b - a) * r(); };

    var x0 = R(1.5, 6), x1 = R(112, 117.5);
    var yc = R(8.3, 9.3);       // centre line height
    var tilt = R(-2.2, 1.8);    // rise or fall across the stroke
    var bow = R(-1.3, 1.3);     // sag or arch in the middle
    var thick = R(4, 5.6);      // body thickness
    var endRatio = R(0.45, 0.9); // how much it thins out at the end
    var n = 8, top = [], bot = [];

    for (var i = 0; i <= n; i++) {
      var t = i / n;
      var x = x0 + (x1 - x0) * t + (i && i < n ? R(-2, 2) : 0);
      var y = yc + tilt * (t - 0.5) + bow * Math.sin(Math.PI * t);
      var h = thick * (1 - (1 - endRatio) * t) * Math.min(1, 0.55 + t * 5) * R(0.85, 1.12);
      top.push([x, clamp(y - h / 2 + R(-0.3, 0.3))]);
      bot.push([x, clamp(y + h / 2 + R(-0.3, 0.3))]);
    }

    var bRev = bot.slice().reverse();
    var tEnd = top[n], bEnd = bot[n], tStart = top[0], bStart = bot[0];
    var body =
      'M' + f(tStart[0]) + ' ' + f(tStart[1]) + smooth(top) +
      'Q' + f(x1 + R(1, 3)) + ' ' + f((tEnd[1] + bEnd[1]) / 2 + R(-0.6, 0.6)) + ' ' + f(bEnd[0]) + ' ' + f(bEnd[1]) +
      smooth(bRev) +
      'Q' + f(x0 - R(0.5, 1.5)) + ' ' + f((tStart[1] + bStart[1]) / 2) + ' ' + f(tStart[0]) + ' ' + f(tStart[1]) + 'Z';

    // Dry-brush streaks: a darker one along the top, a pale one lower down
    function streak(off, a, b) {
      var sx = x0 + (x1 - x0) * a, ex = x0 + (x1 - x0) * b;
      var yAt = function (t) { return yc + tilt * (t - 0.5) + bow * Math.sin(Math.PI * t) + off; };
      var mt = (a + b) / 2;
      return 'M' + f(sx) + ' ' + f(yAt(a)) + 'Q' + f(x0 + (x1 - x0) * mt) + ' ' + f(yAt(mt) + R(-0.5, 0.5)) + ' ' + f(ex) + ' ' + f(yAt(b));
    }

    var svg =
      "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 14' preserveAspectRatio='none'>" +
      "<path d='" + body + "' fill='" + PLUM + "' fill-opacity='" + f(R(0.36, 0.46)) + "'/>" +
      "<path d='" + streak(-thick * R(0.1, 0.25), R(0.02, 0.12), R(0.75, 0.97)) + "' stroke='" + PLUM +
        "' stroke-opacity='" + f(R(0.22, 0.34)) + "' stroke-width='" + f(R(1.2, 2)) + "' fill='none' stroke-linecap='round'/>" +
      "<path d='" + streak(thick * R(0.12, 0.28), R(0.08, 0.25), R(0.6, 0.92)) +
        "' stroke='#fff' stroke-opacity='" + f(R(0.3, 0.5)) + "' stroke-width='" + f(R(0.4, 0.8)) + "' fill='none' stroke-linecap='round'/>" +
      '</svg>';

    return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  }

  function apply() {
    var path = location.pathname;
    document.querySelectorAll(SELECTOR).forEach(function (el, i) {
      el.style.backgroundImage = brush(hash(path + '|' + i + '|' + el.textContent.trim()));
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  else apply();
})();
