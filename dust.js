// The dots: one for each thing Lucía left in an app (26,029 of them), over the map. They wait far out in the dark, gather
// into a cloud an app, fly to her orb, and burst out of it to become the map.
//
//   const dust = AlibiDust.mount(element, window.LUCIA.apps)
//   dust.far(centre, r)                   all of them, faint, round the orb
//   dust.gather(places, animated)         a cloud an app: [{x, y, r}, …] in the order of the apps
//   dust.home(i, centre, r, landed)       one app's dots fly to the orb; `landed()` when they are in it
//   dust.become(centre, spots)            out of the orb, each to an orb of the map, wherever the eye has it by then: `centre()`
//                                         and `spots()` give {x, y, r, wave, turn} at every frame
//   dust.finish() · dust.clear()
//
// Written straight into the picture's own points: a dot is one point of light, and points of light add up.
"use strict";
window.AlibiDust = (() => {
  const { ease, out, inOut } = window.AlibiMap, TAU = 2 * Math.PI;

  function mount(root, apps) {
    const canvas = document.createElement("canvas"), g = canvas.getContext("2d");
    canvas.setAttribute("aria-hidden", "true");
    root.append(canvas);
    const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
    const N = apps.reduce((a, x) => a + x.n, 0), ax = new Float32Array(N), ay = new Float32Array(N), ox = new Float32Array(N), oy = new Float32Array(N), spot = new Uint8Array(N);
    const u = new Float32Array(N), v = new Float32Array(N), lag = new Float32Array(N), light = new Uint8Array(N);
    // The same dots at every visit.
    let seed = 20261225;
    const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const groups = [];
    let first = 0;
    for (const a of apps) { groups.push({ from: first, to: first + a.n, mode: "none", t0: 0, c: null, spin: (rnd() < 0.5 ? -1 : 1) * (0.05 + 0.05 * rnd()) }); first += a.n; }
    for (let i = 0; i < N; i++) { u[i] = rnd(); v[i] = rnd(); lag[i] = rnd(); }
    // Each app's cloud has a shape of its own: a thick middle and a few thinner wisps, never a disc.
    for (const q of groups) {
      const wisps = Array.from({ length: 5 }, () => { const a = rnd() * TAU, r = 0.3 + 0.42 * rnd(); return { x: Math.cos(a) * r, y: Math.sin(a) * r, wide: 0.2 + 0.26 * rnd(), long: 0.1 + 0.14 * rnd(), a: a + 1.2 + rnd() }; });
      for (let i = q.from; i < q.to; i++) {
        const g = Math.sqrt(-2 * Math.log(1 - 0.985 * rnd())) * 0.5, a = rnd() * TAU, w = rnd() < 0.5 ? null : wisps[Math.floor(rnd() * 5)];
        if (!w) { ox[i] = g * 0.62 * Math.cos(a); oy[i] = g * 0.62 * Math.sin(a); continue; }
        const x = g * w.wide * 1.7 * Math.cos(a), y = g * w.long * 1.7 * Math.sin(a);
        ox[i] = w.x + x * Math.cos(w.a) - y * Math.sin(w.a); oy[i] = w.y + x * Math.sin(w.a) + y * Math.cos(w.a);
      }
    }

    let W = 0, H = 0, dpr = 1, img = null, px = null, raf = 0, last = 0, far = null, slow = 0, count = 0, best = 1.5;
    const now = () => performance.now() / 1000;
    function size() {
      const r = root.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height), d = Math.min(best, devicePixelRatio || 1);
      if (w === W && h === H && d === dpr && img) return;
      W = w; H = h; dpr = d;
      canvas.width = Math.max(1, Math.round(W * dpr)); canvas.height = Math.max(1, Math.round(H * dpr));
      img = g.createImageData(canvas.width, canvas.height); px = new Uint32Array(img.data.buffer);
      wake();
    }
    new ResizeObserver(size).observe(root);

    /** Where a dot of a cloud is: the whole cloud turns, slowly, and its dots swim a little in it. */
    const inCloud = (q, i, t, p) => {
      const a = (t - q.born) * q.spin, c = Math.cos(a), s = Math.sin(a), k = q.c.r * (1 + 0.035 * Math.sin(t * (0.5 + v[i]) + u[i] * 40));
      p[0] = q.c.x + (ox[i] * c - oy[i] * s) * k; p[1] = q.c.y + (ox[i] * s + oy[i] * c) * k;
    };
    const farOut = (i, t, p) => {
      const a = u[i] * TAU + t * 0.012 * (1.4 - v[i]), r = far.r * 1.5 + Math.pow(v[i], 0.8) * Math.hypot(W, H) * 0.62;
      p[0] = far.x + r * Math.cos(a); p[1] = far.y + r * Math.sin(a) * 0.8;
    };

    function wake() { if (!raf) raf = requestAnimationFrame(frame); }
    const P = [0, 0];
    function frame() {
      raf = 0;
      if (!img) return size();
      const t = now(), w = canvas.width, h = canvas.height, gap = last ? t - last : 0;
      last = t;
      if (gap > 0 && gap < 0.3) { slow += gap; if (++count === 50) { if (slow / count > 1 / 42 && best > 1) { best = 1; size(); } slow = 0; count = 0; } }
      px.fill(0);
      let busy = false, shown = false;
      const dot = (x, y, a) => {
        const cx = (x * dpr) | 0, cy = (y * dpr) | 0;
        if (a < 1 || cx < 0 || cy < 0 || cx >= w || cy >= h) return;
        const o = cy * w + cx, b = Math.min(255, (px[o] >>> 24) + a);
        px[o] = (b << 24) | 0xffffff;
      };
      for (const q of groups) {
        if (q.mode === "none") continue;
        shown = true;
        const age = t - q.t0;
        if (q.mode === "far") {
          const k = calm() ? 1 : ease(age / 2.4);
          for (let i = q.from; i < q.to; i += 4) { farOut(i, t, P); dot(P[0], P[1], (34 + 190 * Math.pow(lag[i], 5)) * k * (0.7 + 0.3 * Math.sin(t * (0.6 + v[i]) + u[i] * 30))); }
          busy = !calm();
        } else if (q.mode === "gather") {
          const long = 1.5, done = age > long + 0.5;
          for (let i = q.from; i < q.to; i++) {
            inCloud(q, i, t, P);
            const e = done ? 1 : inOut((age - lag[i] * 0.5) / long), b = (1 - e) * 0.7, dx = ax[i] - P[0], dy = ay[i] - P[1];
            dot(P[0] + (dx * Math.cos(b) - dy * Math.sin(b)) * (1 - e), P[1] + (dx * Math.sin(b) + dy * Math.cos(b)) * (1 - e), 30 + (light[i] - 30) * (0.25 + 0.75 * e));
          }
          if (done) q.mode = "cloud";
          busy = true;
        } else if (q.mode === "cloud") {
          for (let i = q.from; i < q.to; i++) { inCloud(q, i, t, P); dot(P[0], P[1], light[i]); }
          busy ||= !calm();
        } else if (q.mode === "home") {
          // On a bend into the orb, the near ones first, as water finds a drain.
          const long = 0.95, late = 0.75;
          for (let i = q.from; i < q.to; i++) {
            const k = (age - lag[i] * late) / long;
            if (k >= 1) continue;
            const e = k <= 0 ? 0 : k * k * (1.9 - 0.9 * k), b = e * 1.5 * q.bend, dx = ax[i] - q.goal.x, dy = ay[i] - q.goal.y, s = 1 - e * (1 - q.goal.r / Math.max(q.goal.r, Math.hypot(dx, dy)));
            dot(q.goal.x + (dx * Math.cos(b) - dy * Math.sin(b)) * s, q.goal.y + (dx * Math.sin(b) + dy * Math.cos(b)) * s, Math.min(255, light[i] * (1 + e)));
          }
          if (age >= long + late) { q.mode = "none"; q.landed?.(); q.landed = null; }
          busy = true;
        } else if (q.mode === "become") {
          const long = 1.0, c = q.centre(), all = q.spots();
          for (let i = q.from; i < q.to; i++) {
            const o = all[spot[i]], k = (age - o.wave * 0.42 - o.turn * 0.5 - u[i] * 0.2) / long;
            if (k <= 0 || k >= 1.25) continue;
            const e = out(Math.min(1, k)), b = (1 - e) * 1.1, r = Math.max(2, o.r) * Math.sqrt(lag[i]) * (1.5 - 0.5 * e), a = v[i] * TAU;
            const dx = o.x + r * Math.cos(a) - c.x, dy = o.y + r * Math.sin(a) - c.y;
            dot(c.x + (dx * Math.cos(b) + dy * Math.sin(b)) * e, c.y + (dy * Math.cos(b) - dx * Math.sin(b)) * e, (90 + 130 * u[i]) * Math.min(1, k * 6) * (k > 0.72 ? 1 - (k - 0.72) / 0.53 : 1));
          }
          if (age > 2.9) q.mode = "none";
          busy = true;
        }
      }
      g.putImageData(img, 0, 0);
      if (busy) wake(); else last = 0;
      if (!shown) { last = 0; }
    }
    /** Where every dot is now, to leave from there. */
    function here(q) {
      const t = now();
      for (let i = q.from; i < q.to; i++) {
        if (q.mode === "far") farOut(i, t, P); else if (q.mode === "cloud" || q.mode === "gather") inCloud(q, i, t, P); else { P[0] = W / 2; P[1] = H / 2; }
        ax[i] = P[0]; ay[i] = P[1];
      }
    }
    size();
    return {
      n: N,
      far(c, r) { far = { ...c, r }; const t = now(); for (const q of groups) { q.mode = "far"; q.t0 = t; q.landed = null; } wake(); },
      gather(places, animated = true) {
        size();
        groups.forEach((q, j) => {
          here(q);
          q.c = places[j]; q.born = now(); q.t0 = animated && !calm() ? now() : -100; q.mode = "gather"; q.landed = null;
          // As many dots on a point of the page in a small cloud as in a large one, and never a white disc.
          const crowd = (q.to - q.from) / Math.max(1, Math.PI * q.c.r * q.c.r * dpr * dpr);
          for (let i = q.from; i < q.to; i++) light[i] = Math.min(255, (70 + 185 * u[i] * v[i] + (lag[i] > 0.96 ? 120 : 0)) * Math.min(1, 0.55 / Math.max(0.3, crowd)));
        });
        wake();
      },
      /** The clouds somewhere else (the page changed size). */
      move(places) { groups.forEach((q, j) => { if (q.mode === "cloud" || q.mode === "gather") q.c = places[j]; }); wake(); },
      home(j, c, r, landed) {
        const q = groups[j];
        if (q.mode !== "cloud" && q.mode !== "gather") return false;
        here(q);
        if (calm()) { q.mode = "none"; landed?.(); wake(); return true; }
        Object.assign(q, { goal: { x: c.x, y: c.y, r: r * 0.86 }, bend: q.c.x > c.x === q.c.y > c.y ? 1 : -1, landed, t0: now(), mode: "home" });
        const most = q.c.r * 2.1 + 1, d0 = Math.hypot(q.c.x - c.x, q.c.y - c.y) - q.c.r;
        for (let i = q.from; i < q.to; i++) lag[i] = Math.min(1, Math.max(0, (Math.hypot(ax[i] - c.x, ay[i] - c.y) - d0) / most * 0.75 + u[i] * 0.25));
        wake();
        return true;
      },
      become(centre, spots) {
        const all = spots();
        if (calm() || !all.length) return this.clear();
        // The larger an orb, the more dots make it; none is made of nothing.
        const total = all.reduce((a, p) => a + p.r * p.r + 4, 0), sum = [], t = now();
        all.reduce((a, p, i) => (sum[i] = a + (p.r * p.r + 4) / total), 0);
        for (const q of groups) {
          Object.assign(q, { centre, spots, mode: "become", t0: t, landed: null });
          for (let i = q.from; i < q.to; i++) { const x = (i * 0.61803398875) % 1; let k = 0; while (k < sum.length - 1 && sum[k] < x) k++; spot[i] = k; }
        }
        wake();
      },
      /** What is moving gets there now. */
      finish() { for (const q of groups) { if (q.mode === "gather") q.t0 = -100; if (q.mode === "home") { q.mode = "none"; q.landed?.(); q.landed = null; } if (q.mode === "become") q.mode = "none"; } wake(); },
      busy: () => groups.some((q) => q.mode === "gather" || q.mode === "home" || q.mode === "become"),
      left: () => groups.map((q, j) => (q.mode === "cloud" || q.mode === "gather" ? j : -1)).filter((j) => j >= 0),
      clear() { for (const q of groups) { q.mode = "none"; q.landed = null; } wake(); },
    };
  }
  return { mount };
})();
