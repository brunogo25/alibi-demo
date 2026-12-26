// The map of orbs, on a canvas: Alibi's own dial, seen from above or risen in 3D. It comes from AlibiWin/ui/map3d.js (the
// Mac's dial written again for a browser), made smaller and with what the tour needs: the people on their circles with
// their conversations as arcs, the map arriving out of one orb, a place on the page that the dial keeps to (`stage`), the
// light that goes round the years, and the colours of an orb as the Mac paints them (Map/OrbPaint.swift: the same numbers).
//
//   const map = AlibiMap.mount(element, window.LUCIA, { onPick, onHover })
//   map.stage({x, y, w, h})        the part of the page the dial stands in; it glides there
//   map.alone(px) · map.arrive()   the owner's orb alone, that large · everyone comes out of it, in four waves
//   map.look("inner" | "close" | "near" | "people" | "years" | "all") · map.focus(key) · map.reset() · map.rise(on)
//   map.light(keys) · map.trail(keys, done, each) · map.sweep(angle | null) · map.dateAt(angle)
//   map.part("me" | "people" | "years" | "all")   one part lit, the rest dim
//   map.says({ name: [line, …] })   a few words under each name     map.people(on, [names])   the people alone, but these
//   map.moments([[key, words], …])   a few moments by name     map.mute(on)   no word at all
//   map.hold("turn" | null)            whether a hand turns it
//
// Keys: "me", "c|<card>", "s|<memory>" (a memory on the rim, or an arc round a person).
"use strict";
window.AlibiMap = (() => {
  const FOV = (34 * Math.PI) / 180, TAN = Math.tan(FOV / 2), NEAR = 0.5, TAU = 2 * Math.PI;
  const LIFT = 0.98, LIFT_RISEN = 0.6, SIDE_RISEN = 0.5, AIM_RISEN = 0.9, MIN_EL = 0.14, MAX_EL = 1.55;
  const HEX = { joy: 0xffc93c, love: 0xff6fa8, sadness: 0x3d8bff, anger: 0xff4136, fear: 0x9b6bff, disgust: 0x3fcf6b };
  const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", sans-serif';

  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const mixed = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  const out = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3));
  const inOut = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const srgb = (c) => (c <= 0 ? 0 : c >= 1 ? 1 : c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
  const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
  const grey = (v, a = 1) => { const c = Math.round(clamp(v, 0, 1) * 255); return `rgba(${c},${c},${c},${a.toFixed(3)})`; };
  const on = (r, a, y = 0) => [r * Math.sin(a), y, -r * Math.cos(a)];
  const hash = (s) => { let h = 2166136261; for (const b of new TextEncoder().encode(s)) h = Math.imul(h ^ b, 16777619) >>> 0; return h; };

  // ───────── the colours of an orb

  /** How far down a disc (0 to 1) a straight cut lies, for `share` of its area above it (PeopleLayout.swift, `cut`). */
  function cut(share) {
    if (share <= 0) return 0;
    if (share >= 1) return 1;
    let lo = 0, hi = 1;
    for (let i = 0; i < 40; i++) {
      const x = (lo + hi) / 2, d = 1 - 2 * x;
      if ((Math.acos(d) - d * Math.sqrt(1 - d * d)) / Math.PI < share) lo = x; else hi = x;
    }
    return (lo + hi) / 2;
  }

  /** The Mac's OrbPaint: paint on a ball as the eye sees it, the largest share on top, each over its share of the disc,
   *  the borders bending and melting, each orb leaning its own way. `mix`: [[emotion, share], …], the largest first. */
  const Paint = {
    ways: 16,
    way: (key) => { const h = hash(key); return ((h ^ (h >>> 13)) >>> 0) % 16; },
    height: (x, y, phase, bend) => y + bend * (0.68 * Math.sin(2.6 * x + phase + 1.5 * y) + 0.26 * Math.sin(5.3 * x + 1.7 + 1.3 * phase - 2.2 * y) + 0.06 * Math.sin(12.7 * x + 2.1 * phase + 3.1 * y)),
    tone: (hex) => [16, 8, 0].map((s) => (((hex >> s) & 255) / 255) * 0.86 + 0.14),
    make(mix, way) {
      const tilt = ((12 + Math.floor(way / 2) * 8 / 7) * Math.PI) / 180 * (way % 2 ? -1 : 1), phase = way * 2.399;
      const whole = Math.max(0.0001, mix.reduce((a, m) => a + m[1], 0)), edges = [0];
      let sum = 0;
      for (const m of mix) { sum += m[1] / whole; edges.push(2 * cut(Math.min(1, sum))); }
      const thin = Math.min(...edges.slice(1).map((e, i) => e - edges[i]));
      const bend = Math.min(0.24, 0.42 * thin), melt = Math.min(0.28, 0.6 * thin), heights = [], n = 40;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const x = (2 * (i + 0.5)) / n - 1, y = (2 * (j + 0.5)) / n - 1;
        if (x * x + y * y <= 1) heights.push(Paint.height(x, y, phase, bend));
      }
      heights.sort((a, b) => b - a);
      let above = 0;
      const borders = mix.slice(0, -1).map((m) => {
        above += m[1] / whole;
        const k = Math.min(heights.length - 1, Math.max(1, Math.floor(above * heights.length)));
        return (heights[k - 1] + heights[k]) / 2;
      });
      return { c: Math.cos(tilt), s: Math.sin(tilt), phase, bend, melt, borders, colours: mix.map((m) => Paint.tone(HEX[m[0]])) };
    },
    /** The colour at a point of the disc (right and up, -1 to 1), sRGB. */
    at(p, right, up) {
      const h = Paint.height(right * p.c + up * p.s, up * p.c - right * p.s, p.phase, p.bend), out = p.colours[0].slice();
      p.borders.forEach((b, k) => {
        const t = ease(0.5 + (b - h) / p.melt);
        for (let i = 0; i < 3; i++) out[i] += (p.colours[k + 1][i] - out[i]) * t;
      });
      return out;
    },
  };

  /** Where the light comes from, as the eye sees it: above and to the left, a little in front. */
  const LIGHT = unit([-0.42, 0.55, 0.72]);

  /** Paints a ball into a square canvas. `colour(x, y)` gives sRGB; `light` where it is lit from; `rest` how much light it
   *  has of its own. */
  function ball(canvas, colour, { light = LIGHT, ambient = 0.24, key = 0.86, shine = 0.34, rim = 0.05, wrap = 0.12, fall = 1 } = {}) {
    const size = canvas.width, g = canvas.getContext("2d"), img = g.createImageData(size, size), d = img.data, half = size / 2;
    const H = unit([light[0], light[1], light[2] + 1]);
    for (let py = 0; py < size; py++) {
      const y = 1 - (py + 0.5) / half;
      for (let px = 0; px < size; px++) {
        const x = (px + 0.5) / half - 1, rr = x * x + y * y, r = Math.sqrt(rr), cover = clamp((1 - r) * half + 0.5, 0, 1);
        if (cover <= 0) continue;
        const z = rr < 1 ? Math.sqrt(1 - rr) : 0, o = (py * size + px) * 4;
        const nl = Math.pow(clamp((x * light[0] + y * light[1] + z * light[2] + wrap) / (1 + wrap), 0, 1), fall);
        const lit = ambient + key * nl, nh = Math.max(0, x * H[0] + y * H[1] + z * H[2]);
        const gloss = shine * (Math.pow(nh, 90) * 0.8 + Math.pow(nh, 14) * 0.12) * (nl > 0 ? 1 : 0) + rim * Math.pow(1 - z, 3) * nl;
        const c = colour(x, y);
        for (let i = 0; i < 3; i++) d[o + i] = Math.round(srgb(lin(c[i]) * lit + gloss) * 255);
        d[o + 3] = Math.round(cover * 255);
      }
    }
    g.putImageData(img, 0, 0);
    return canvas;
  }
  const square = (size) => { const c = document.createElement("canvas"); c.width = c.height = size; return c; };
  const WHITE = () => [0.97, 0.97, 0.97];
  /** The owner's orb: the one pure white one. `up` 0 to 1: the light coming up over it, out of black. */
  function owner(canvas, up = 1) {
    const light = unit([-0.46 - 0.3 * (1 - up), 0.56 + 0.2 * (1 - up), mixed(-0.95, 0.74, up)]);
    return ball(canvas, WHITE, { light, ambient: 0.008 * up * up, key: Math.min(1, up * 4), shine: 0.05 * up, rim: 0.04 * up, wrap: 0.5, fall: 2.1 });
  }

  // ───────── the dial, prepared

  /** The page draws what it explains and no more: the people with a chat of their own, and what happened within two years that a feeling was
   *  found in. The app's map has all of it: those only talked about, whole archives, the grey ones, each conversation round its person. */
  const known = (c) => c.section !== "People" || (c.circle < 4 && c.mix.length > 0 && c.r > 0.2);
  const felt = (m) => m.dated && m.mix.length > 0 && m.days <= 731;

  function prepare(D) {
    const orbs = [], by = new Map(), arcs = [];
    const add = (o) => { o.state = "rest"; o.dark = 0; o.glow = 0; o.breath = 1; o.seed = (hash(o.key) % 1000) / 1000; orbs.push(o); by.set(o.key, o); return o; };
    add({ key: "me", kind: "me", p: [0, 0, 0], r: D.owner.radius, h: D.owner.height, title: D.owner.title, wave: 0 });
    for (const c of D.cards.filter(known)) {
      const person = c.section === "People", chapter = c.section === "Chapters";
      add({ key: "c|" + c.id, kind: person ? "person" : chapter ? "chapter" : "card", p: c.p, r: c.r, h: c.h, mix: c.mix, white: person ? 0.86 : 0.55, title: c.title, card: c, wave: person ? 0 : 3 });
    }
    const most = Math.max(...D.memories.map((m) => m.white));
    for (const m of D.memories.filter(felt)) add({ key: "s|" + m.id, kind: "memory", p: m.p, r: Math.max(m.r, 0.13), h: m.h, mix: m.mix, white: 0.3 + 0.24 * Math.sqrt(m.white / most), title: m.seen[0] || m.title, memory: m, dated: m.dated, talk: m.talk, wave: 2 });
    for (const o of D.orbits) {
      const host = by.get("c|" + o.card);
      if (!host) continue;
      const a = { key: "s|" + o.id, kind: "arc", host, start: o.start, end: o.end, radius: o.radius, mix: o.mix, title: o.seen[0] || o.title, memory: o, state: "rest", dark: 0, glow: 0, pts: [] };
      arcs.push(a);
      by.set(a.key, a);
      (host.arcs ||= []).push(a);
    }
    for (const o of orbs) {
      o.way = Paint.way(o.kind === "person" ? o.title : o.key);   // a person's way is their name's, as on the Mac
      // The order each comes in: from the middle out, and round.
      const a = Math.atan2(o.p[0], -o.p[2]);
      o.turn = ((a < 0 ? a + TAU : a) / TAU);
      o.angle = a < 0 ? a + TAU : a;
    }
    const people = new Map(orbs.filter((o) => o.kind === "person").map((o) => [o.title, o]));
    for (const o of people.values()) if (o.arcs) o.reach = o.r * 1.12;
    const ties = new Map(), owners = new Map();
    for (const c of D.cards.filter(known)) {
      ties.set("c|" + c.id, c.ties.map((t) => "s|" + t).filter((k) => by.has(k)));
      for (const t of c.ties) { const k = "s|" + t; if (!owners.has(k)) owners.set(k, []); owners.get(k).push("c|" + c.id); }
    }
    for (const [k, l] of owners) ties.set(k, l);
    const veins = new Map();
    for (const [card, stretch] of D.veins) { const k = "c|" + card; if (!veins.has(k)) veins.set(k, { v: 0, to: 0, list: [] }); if (by.has("s|" + stretch)) veins.get(k).list.push(by.get("s|" + stretch)); }
    return { D, orbs, by, arcs, people, ties, veins };
  }

  // ───────── on the page

  function mount(root, D, opts = {}) {
    const M = prepare(D), canvas = document.createElement("canvas"), ctx = canvas.getContext("2d", { alpha: false });
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "Lucía’s map");
    root.append(canvas);
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const calm = () => still.matches;

    let W = 0, H = 0, dpr = 1, best = 2;
    const cam = { target: [0, 0, 0], az: 0, el: LIFT, dist: 40 };
    const stage = { x: 0, y: 0, w: 100, h: 100, from: null, to: null, t0: 0 };
    let sight = D.reach, want = "all", close = 0;           // `close`: the owner alone, that many pixels in radius
    let rise = 0, riseTo = 0, riseFrom = 0, riseT0 = -1;
    let fly = null, inertia = null, turning = false, spinSpeed = TAU / 240;
    let came = 0, comeT0 = -1, fade = 1, fadeTo = 1, ownerUp = 1, upT0 = -1, words = 1, wordsTo = 1, crown = 1, crownTo = 1;
    let chosen = null, threads = [], beam = null, beamShown = 0, walk = null, hovered = null, focusOn = null;
    let mute = false, named = null, says = null, called = null, inner = false, without = [], bright = null;                                       // the part of the map whose words stay lit (`part`)
    let written = [];                                       // the people's names of the last frame, and where each lies
    let hand = null, drag = null, pinch = null, raf = 0, last = 0, gone = false, slow = 0, count = 0, drawn = 0;
    const touches = new Map();
    const now = () => performance.now() / 1000;

    // The pictures: one an orb, painted when first needed, and again larger when the eye comes near.
    const pictures = new Map();
    const picture = (o, px) => {
      if (o.kind === "me") return ownerPicture;
      const size = px > 150 ? 256 : px > 58 ? 144 : 64;
      const key = (o.mix.length ? o.mix.map((m) => m[0] + Math.round(m[1] * 40)).join() + ":" + (o.mix.length > 1 ? o.way : 0) : "w" + Math.round(o.white * 20)) + "@" + size;
      let c = pictures.get(key);
      if (!c) {
        const p = o.mix.length ? Paint.make(o.mix, o.way) : null, w = o.white;
        c = ball(square(size), p ? (x, y) => Paint.at(p, x, y) : () => [w, w, w], p ? { ambient: 0.4, key: 0.72, shine: 0.3 } : {});
        pictures.set(key, c);
      }
      return c;
    };
    let ownerPicture = owner(square(420));
    const shadow = square(64);
    ball(shadow, () => [0, 0, 0], { ambient: 0, key: 0, shine: 0, rim: 0 });

    // ── the eye
    const F = () => H / 2 / TAN;
    /** How high the eye stands: on a page taller than wide it looks from higher up, and the dial fills it. */
    const lift = () => { const b = stage.to || stage; return riseTo ? (b.w < b.h * 1.15 ? 0.66 : LIFT_RISEN) : b.w < b.h * 1.15 ? 1.16 : LIFT; };
    function fit(s = sight) {
      if (close) return (F() * D.owner.radius) / close;
      const el = lift(), box = stage.to || stage, up = riseTo ? Math.max(D.peak, 3.4) * Math.cos(el) * 0.8 : 0;
      // Nearer the eye the dial is wider: the half of it in front asks for a little more room.
      return Math.max((s * F()) / (box.w / 2) + s * Math.cos(el) * 0.22, ((s * Math.sin(el) + up) * F()) / (box.h / 2) + s * Math.cos(el) * 0.45) * (riseTo ? 1.05 : 1);
    }
    const whole = () => ({ target: [0, riseTo ? (close ? D.owner.height : AIM_RISEN) : 0, 0], az: riseTo && !close ? SIDE_RISEN : 0, el: lift(), dist: fit() });
    const place = (o, r = rise) => (o.kind === "arc" ? place(o.host, r).map((v, i) => v + on(o.radius, (o.start + o.end) / 2)[i]) : [o.p[0], o.h * r, o.p[2]]);
    function near(key) {
      const o = M.by.get(key), pts = [place(o, riseTo), ...(M.ties.get(key) || []).filter((k) => o.kind !== "person" || M.by.get(k).kind !== "arc").map((k) => place(M.by.get(k), riseTo))];
      const lo = [0, 1, 2].map((i) => Math.min(...pts.map((p) => p[i]))), hi = [0, 1, 2].map((i) => Math.max(...pts.map((p) => p[i])));
      const mid = lo.map((v, i) => (v + hi[i]) / 2), far = Math.max(...pts.map((p) => Math.hypot(...p.map((v, i) => v - mid[i]))));
      const s = Math.max(far + 0.9, o.r ? o.r * 5 + 2.4 : 3.2), k = close; close = 0;
      const dist = clamp(fit(s), fit(D.reach) * 0.3, fit(D.reach)); close = k;
      return { target: mid, az: cam.az, el: riseTo ? clamp(cam.el, 0.25, 0.75) : clamp(cam.el, 0.8, 1.25), dist };
    }
    function flyTo(v, seconds = 0.9, easing = ease) {
      inertia = null;
      if (calm() || seconds === 0) { fly = null; Object.assign(cam, { ...v, target: v.target.slice() }); return wake(); }
      let turn = v.az - cam.az;
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));   // the short way round
      fly = { t0: now(), seconds, easing, from: { ...cam, target: cam.target.slice() }, to: { ...v, az: cam.az + turn } };
      wake();
    }
    const settle = (seconds) => flyTo(focusOn ? near(focusOn) : whole(), seconds);
    function basis() {
      const ce = Math.cos(cam.el), B = [Math.sin(cam.az) * ce, Math.sin(cam.el), Math.cos(cam.az) * ce], R = unit([B[2], 0, -B[0]]);
      return [R, [B[1] * R[2] - B[2] * R[1], B[2] * R[0] - B[0] * R[2], B[0] * R[1] - B[1] * R[0]], B];
    }
    function eye() {
      const [R, U, B] = basis(), E = cam.target.map((t, i) => t + B[i] * cam.dist), f = F() * dpr, cx = (stage.x + stage.w / 2) * dpr, cy = (stage.y + stage.h / 2) * dpr;
      return { f, E, R, U, B, cx, cy, proj: (x, y, z) => {
        const a = x - E[0], b = y - E[1], c = z - E[2], depth = -(a * B[0] + b * B[1] + c * B[2]);
        return { x: cx + (f * (a * R[0] + b * R[1] + c * R[2])) / depth, y: cy - (f * (a * U[0] + b * U[1] + c * U[2])) / depth, depth };
      } };
    }

    // ── what is lit
    function set(lit, ring, pairs = [], part = null) {
      const rest = !lit.size && beam === null;
      bright = part;
      for (const o of [...M.orbs, ...M.arcs]) o.state = rest ? "rest" : o.key === ring ? "ring" : lit.has(o.key) ? "lit" : "dark";
      chosen = ring; threads = pairs;
      for (const [k, v] of M.veins) v.to = k === ring ? 1 : 0;
      wordsTo = rest ? 1 : 0.32;
      wake();
    }
    function choose(key) {
      stopWalk();
      if (!key || !M.by.has(key)) return set(new Set(), null);
      const o = M.by.get(key), ties = (M.ties.get(key) || []).filter((k) => o.kind !== "person" || M.by.get(k).kind !== "arc"), lit = new Set([key, ...ties]);
      if (o.kind === "person") for (const a of o.arcs || []) lit.add(a.key);
      if (o.kind === "arc") lit.add(o.host.key);
      for (const k of ties) if (M.by.get(k).kind === "arc") lit.add(M.by.get(k).host.key);
      set(lit, key, o.kind === "person" ? [] : ties.map((k) => [key, k]));
    }
    function stopWalk() { if (walk) { clearTimeout(walk); walk = null; } }

    // ── the hand
    const local = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    function pickAt(x, y, slack = 9) {
      let best = null, depth = Infinity, close = null, gap = slack;
      for (const o of M.orbs) {
        if (!o.sr || came < 1) continue;
        const d = Math.hypot(x * dpr - o.sx, y * dpr - o.sy) / dpr, r = o.sr / dpr;
        if (d <= r) { if (o.depth < depth) { depth = o.depth; best = o; } } else if (d - r < gap) { gap = d - r; close = o; }
      }
      if (best) return best.key;
      let arc = null, least = 6;
      for (const a of M.arcs) for (const p of a.pts) { const d = Math.hypot(x * dpr - p[0], y * dpr - p[1]) / dpr; if (d < least) { least = d; arc = a; } }
      return (arc && least < gap ? arc : close || arc)?.key ?? null;
    }
    canvas.addEventListener("pointerdown", (e) => {
      if (!hand || (e.pointerType === "mouse" && e.button)) return;
      try { canvas.setPointerCapture(e.pointerId); } catch {}
      const at = local(e);
      touches.set(e.pointerId, at);
      if (touches.size === 2 && hand === "turn") { const [a, b] = [...touches.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), dist: cam.dist }; drag = null; return; }
      fly = null; inertia = null;
      drag = { id: e.pointerId, x: at.x, y: at.y, last: at, t: now(), moved: false, vaz: 0 };
      wake();
    });
    canvas.addEventListener("pointermove", (e) => {
      const at = local(e);
      if (touches.has(e.pointerId)) touches.set(e.pointerId, at);
      if (pinch && touches.size > 1) {
        const [a, b] = [...touches.values()];
        cam.dist = clamp((pinch.dist * pinch.d) / Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), 6, fit(D.reach) * 1.4);
        return wake();
      }
      if (!drag || drag.id !== e.pointerId) { if (e.pointerType === "mouse" && hand === "turn") hover(pickAt(at.x, at.y), at); return; }
      const dx = at.x - drag.last.x, dy = at.y - drag.last.y;
      if (!drag.moved && Math.hypot(at.x - drag.x, at.y - drag.y) > 5) { drag.moved = true; turning = false; hover(null); }
      if (drag.moved) {
        const t = now(), k = 0.0058;
        cam.az -= dx * k; cam.el = clamp(cam.el + dy * k, MIN_EL, MAX_EL);
        drag.vaz = drag.vaz * 0.6 + ((-dx * k) / Math.max(1 / 240, t - drag.t)) * 0.4; drag.t = t;
      }
      drag.last = at;
      wake();
    });
    const up = (e) => {
      touches.delete(e.pointerId);
      if (pinch) { if (touches.size < 2) pinch = null; return; }
      if (!drag || drag.id !== e.pointerId) return;
      const d = drag, at = local(e); drag = null;
      if (!d.moved) { if (e.type === "pointerup") opts.onPick?.(pickAt(at.x, at.y, e.pointerType === "touch" ? 20 : 9)); }
      else if (!calm() && now() - d.t < 0.08 && Math.abs(d.vaz) > 0.05) inertia = clamp(d.vaz, -5, 5);
      wake();
    };
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("pointerleave", () => hover(null));
    canvas.addEventListener("wheel", (e) => {
      if (hand !== "turn") return;
      e.preventDefault();
      fly = null;
      cam.dist = clamp(cam.dist * Math.exp(e.deltaY * (e.deltaMode === 1 ? 16 : 1) * (e.ctrlKey ? 0.01 : 0.0015)), 6, fit(D.reach) * 1.4);
      wake();
    }, { passive: false });
    function hover(key, at) {
      canvas.style.cursor = key ? "pointer" : "";
      if (hovered !== key) { hovered = key; wake(); }
      opts.onHover?.(key ? M.by.get(key) : null, at);
    }

    // ── frames
    function wake() { if (!raf && !gone) raf = requestAnimationFrame(frame); }
    function size() {
      const r = root.getBoundingClientRect(), w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height)), d = Math.min(best, devicePixelRatio || 1);
      if (w === W && h === H && d === dpr) return;
      const first = !W;
      W = w; H = h; dpr = d;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      if (first) Object.assign(stage, { x: 0, y: 0, w: W, h: H });
      Object.assign(cam, focusOn ? near(focusOn) : whole());
      wake();
    }
    const toward = (v, to, dt, speed) => { const d = to - v; return Math.abs(d) < 0.004 ? to : v + d * (1 - Math.exp(-dt * speed)); };

    function frame() {
      raf = 0;
      if (gone) return;
      const t = now(), gap = last ? t - last : 1 / 60, dt = Math.min(0.05, gap);
      last = t;
      let busy = false;
      // A second of frames too far apart: fewer pixels.
      if (gap < 0.3) { slow += gap; if (++count === 50) { if (slow / count > 1 / 42 && best > 1) { best = best > 1.5 ? 1.5 : 1; requestAnimationFrame(size); } slow = 0; count = 0; } }
      if (stage.to) {
        const k = calm() ? 1 : (t - stage.t0) / 0.9, e = inOut(k);
        for (const n of ["x", "y", "w", "h"]) stage[n] = mixed(stage.from[n], stage.to[n], e);
        if (k >= 1) stage.to = null;
        busy = true;
      }
      if (upT0 >= 0) { const k = (t - upT0) / 1.5; ownerUp = k >= 1 ? 1 : out(k); owner(ownerPicture, ownerUp); if (k >= 1) upT0 = -1; busy = true; }
      if (comeT0 >= 0) { came = (t - comeT0) / 2.5; if (came >= 1) { came = 1; comeT0 = -1; } busy = true; }
      if (riseT0 >= 0) { const k = (t - riseT0) / 1.5; rise = mixed(riseFrom, riseTo, inOut(k)); if (k >= 1) { rise = riseTo; riseT0 = -1; } busy = true; }
      if (fly) {
        const k = (t - fly.t0) / fly.seconds, e = fly.easing(k), a = fly.from, b = fly.to;
        cam.target = a.target.map((v, i) => mixed(v, b.target[i], e));
        cam.az = mixed(a.az, b.az, e); cam.el = mixed(a.el, b.el, e); cam.dist = Math.exp(mixed(Math.log(a.dist), Math.log(b.dist), e));
        if (k >= 1) fly = null;
        busy = true;
      }
      if (inertia) { cam.az += inertia * dt; inertia *= Math.exp(-dt * 2.6); if (Math.abs(inertia) < 0.01) inertia = null; busy = true; }
      if (turning && !drag && !fly && !calm()) { cam.az -= spinSpeed * dt; busy = true; }
      const q = calm() ? 1000 : 9;
      const step = (v, to, speed = q) => { const n = toward(v, to, dt, speed); if (n !== v) busy = true; return n; };
      fade = step(fade, fadeTo, calm() ? 1000 : 4); words = step(words, wordsTo); crown = step(crown, crownTo, calm() ? 1000 : 5); beamShown = step(beamShown, beam === null ? 0 : 1);
      for (const o of [...M.orbs, ...M.arcs]) { o.dark = step(o.dark, o.state === "dark" ? 1 : 0); o.glow = step(o.glow, o.state === "ring" ? 1 : o.state === "lit" ? 0.5 : 0); }
      for (const v of M.veins.values()) v.v = step(v.v, v.to);
      if (!calm() && fade > 0.02) { for (const o of M.orbs) if (o.kind !== "memory") o.breath = 1.01 + 0.03 * Math.sin(TAU * (t / (2.6 + 2.2 * o.seed) + o.seed)); busy = true; } else for (const o of M.orbs) o.breath = 1;
      draw(t);
      drawn++;
      if (busy) wake(); else last = 0;
    }

    /** How far an orb has come out of the middle: people, their conversations, the memories, the rest. */
    const waveOf = (wave, turn) => (came >= 1 ? 1 : came <= 0 ? 0 : clamp((came * 2.5 - wave * 0.42 - turn * 0.5) / 0.75, 0, 1));

    function draw(t) {
      const { f, proj } = eye(), w = canvas.width, h = canvas.height, hair = Math.max(1, dpr * 0.75);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#000"; ctx.fillRect(0, 0, w, h);
      if (fade < 0.01) return;
      const away = cam.dist, keep = (depth) => clamp(1.12 - Math.max(0, depth - away) / (D.reach * 2.6), 0.35, 1);

      // What lies on the floor: the circles, the tracks, the years.
      const ring = (r, a0, a1, white, alpha, width = hair, c = [0, 0, 0]) => {
        if (alpha < 0.01 || r <= 0) return;
        const n = Math.max(10, Math.ceil(((a1 - a0) * r * f) / away / (7 * dpr)));
        ctx.beginPath();
        for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n, q = proj(c[0] + r * Math.sin(a), c[1], c[2] - r * Math.cos(a)); i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); }
        ctx.lineWidth = width; ctx.strokeStyle = grey(white, alpha * fade); ctx.stroke();
      };
      const w0 = ease(waveOf(0, 0.2)), w2 = inner ? 0 : ease(waveOf(2, 0.4)), w3 = ease(waveOf(3, 0.4)) * crown;
      for (const r of inner ? D.circles.slice(0, 2) : D.circles) ring(r * mixed(0.6, 1, w0), 0, TAU, 1, 0.16 * w0);
      if (!inner) ring(D.peopleEdge + 0.55, 0, TAU, 1, 0.1 * w0);
      // The years draw themselves, clockwise.
      for (const k of D.tracks) ring(k.radius, k.start, mixed(k.start, k.end, waveOf(2, 0)), 1, 0.42 * w2, Math.max(hair, (f * 0.03) / away));
      ring(D.chapterRadius, 0, TAU, 1, 0.13 * w3); ring(D.crownInner - 0.3, 0, TAU, 1, 0.11 * w3);
      ctx.lineWidth = hair;
      for (let i = 0; i + 1 < D.strokes.length; i += 2) {
        const outer = Math.hypot(D.strokes[i][0], D.strokes[i][2]) > D.chapterRadius, a = proj(...D.strokes[i]), b = proj(...D.strokes[i + 1]);
        ctx.strokeStyle = grey(1, 0.34 * (outer ? w3 : w2) * fade * mixed(0.4, 1, words)); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }

      // The light that goes round: bright at its edge, fading behind it.
      if (beam !== null || beamShown > 0.01) {
        const a1 = beam ?? 0, r0 = D.owner.radius * 1.5, r1 = D.timeOuter + 1.75, n = 34, behind = 0.5;
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < n; i++) {
          const k = (i + 0.5) / n, x = a1 - behind * (1 - i / n), y = a1 - behind * (1 - (i + 1.02) / n);
          const q = [on(r0, x), on(r1, x), on(r1, y), on(r0, y)].map((p) => proj(...p));
          ctx.fillStyle = grey(1, Math.pow(k, 2.4) * 0.2 * beamShown * fade);
          ctx.beginPath(); q.forEach((p, j) => (j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.closePath(); ctx.fill();
        }
        const a = proj(...on(r0, a1)), b = proj(...on(r1, a1));
        ctx.strokeStyle = grey(1, 0.95 * beamShown * fade); ctx.lineWidth = Math.max(1.5 * dpr, (f * 0.05) / away);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = grey(1, beamShown * fade); ctx.beginPath(); ctx.arc(b.x, b.y, 6.5 * dpr, 0, TAU); ctx.fill();
      }

      // Where each orb is now.
      const seen = [];
      for (const o of M.orbs) {
        const k = o.kind === "me" ? 1 : waveOf(o.wave, o.turn), e = out(k);
        o.k = k;
        if (k <= 0) { o.sr = 0; continue; }
        // It comes out of the owner's orb on a bend, small, and grows.
        const bend = (1 - e) * 0.9, c = Math.cos(bend), s = Math.sin(bend), x = (o.p[0] * c + o.p[2] * s) * e, z = (o.p[2] * c - o.p[0] * s) * e;
        const y = o.h * rise + (close ? 0 : 0) + Math.sin(Math.PI * e) * (o.kind === "me" ? 0 : 0.7), q = proj(x, y, z);
        o.at = [x, y, z];
        if (q.depth < NEAR + o.r) { o.sr = 0; continue; }
        o.sx = q.x; o.sy = q.y; o.depth = q.depth; o.sr = ((f * o.r) / q.depth) * o.breath * (o.kind === "me" ? 1 : mixed(0.25, 1, e));
        o.a = (o.kind === "me" ? 1 : inner && (o.kind === "memory" || without.includes(o.title)) ? 0 : ease(k * 1.6)) * (o.wave === 3 ? crown : 1);
        if (o.a > 0.01 && o.sx > -o.sr * 3 && o.sx < w + o.sr * 3 && o.sy > -o.sr * 3 && o.sy < h + o.sr * 3) seen.push(o); else o.sr = 0;
      }
      // Stems, when it has risen.
      if (rise > 0.01) {
        ctx.strokeStyle = grey(1, 0.17 * rise * fade * mixed(0.35, 1, words)); ctx.lineWidth = hair; ctx.beginPath();
        for (const o of seen) if (o.kind === "memory" || o.kind === "person" || o.kind === "me") { const a = proj(o.at[0], 0, o.at[2]), b = proj(o.at[0], o.at[1] - o.r, o.at[2]); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); }
        ctx.stroke();
      }
      // From a person to their memories.
      const colour = (o) => (o.mix.length ? HEX[o.mix[0][0]] : 0xb8b8b8), rgba = (x, a) => `rgba(${(x >> 16) & 255},${(x >> 8) & 255},${x & 255},${a.toFixed(3)})`;
      const curve = (a, b, hexA, hexB, alpha, grown = 1) => {
        const A = a.kind === "arc" ? place(a) : a.at, C = b.kind === "arc" ? place(b) : b.at;
        if (!A || !C) return;
        const p = proj(...A), q = proj(...C), up = (0.26 * Math.hypot(C[0] - A[0], C[2] - A[2]) + 0.4) * rise, m = proj((A[0] + C[0]) / 2, (A[1] + C[1]) / 2 + up, (A[2] + C[2]) / 2);
        const g = ctx.createLinearGradient(p.x, p.y, q.x, q.y);
        g.addColorStop(0, rgba(hexA, alpha * 0.7)); g.addColorStop(1, rgba(hexB, alpha));
        ctx.strokeStyle = g; ctx.beginPath(); ctx.moveTo(p.x, p.y);
        const cx = 2 * m.x - (p.x + q.x) / 2, cy = 2 * m.y - (p.y + q.y) / 2, n = Math.max(1, Math.ceil(24 * grown));
        for (let i = 1; i <= n; i++) { const s = (i / n) * grown, u = 1 - s; ctx.lineTo(u * u * p.x + 2 * u * s * cx + s * s * q.x, u * u * p.y + 2 * u * s * cy + s * s * q.y); }
        ctx.stroke();
      };
      ctx.globalCompositeOperation = "lighter"; ctx.lineWidth = Math.max(hair, 1.1 * dpr);
      for (const [key, v] of M.veins) if (v.v > 0.01 && riseT0 < 0) for (const s of v.list) curve(M.by.get(key), s, 0xcccccc, colour(s), 0.75 * v.v * fade, out(v.v));
      if (riseT0 < 0) for (const [a, b, t0] of threads) curve(M.by.get(a), M.by.get(b), 0xeeeeee, colour(M.by.get(b)), 0.75 * fade, t0 && !calm() ? out((t - t0) / 0.5) : 1);
      if (threads.some((x) => x[2] && t - x[2] < 0.5)) wake();
      ctx.globalCompositeOperation = "source-over";

      // The orbs, the far ones first, each person with their conversations round them.
      seen.sort((a, b) => b.depth - a.depth);
      for (const o of seen) {
        const r = o.sr, x = o.sx, y = o.sy, k = keep(o.depth) * o.a * fade, lit = o.glow;
        if (o.kind === "me") {
          for (const [s, v] of [[1.16, 0.85], [1.4, 0.42]]) { ctx.globalAlpha = 1; ctx.strokeStyle = grey(1, v * fade * mixed(1, 0.4, o.dark) * ease(came * 3)); ctx.lineWidth = Math.max(hair, r * 0.032); ctx.beginPath(); ctx.arc(x, y, r * s + r * 0.03, 0, TAU); ctx.stroke(); }
        }
        if (lit > 0.02) {
          // Lit: its colour spills a little.
          const c = o.mix && o.mix.length ? HEX[o.mix[0][0]] : 0xffffff, R = r * 1.5 + 9 * dpr, g = ctx.createRadialGradient(x, y, r * 0.85, x, y, R);
          g.addColorStop(0, rgba(c, 0.5 * lit * k)); g.addColorStop(0.4, rgba(c, 0.16 * lit * k)); g.addColorStop(1, rgba(c, 0));
          ctx.globalAlpha = 1; ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = "source-over";
        }
        const pic = picture(o, r * 2);
        if (k < 0.995) { ctx.globalAlpha = o.a; ctx.drawImage(shadow, x - r, y - r, 2 * r, 2 * r); }
        ctx.globalAlpha = k * mixed(1, 0.2, o.dark);
        if (o.dark > 0.01) { const a = ctx.globalAlpha; ctx.globalAlpha = o.a; ctx.drawImage(shadow, x - r, y - r, 2 * r, 2 * r); ctx.globalAlpha = a; }
        ctx.drawImage(pic, x - r, y - r, 2 * r, 2 * r);
        if (lit > 0.02 && o.kind !== "me") { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.22 * lit * k; ctx.drawImage(pic, x - r, y - r, 2 * r, 2 * r); ctx.globalCompositeOperation = "source-over"; }
        ctx.globalAlpha = 1;
        if (o.arcs) for (const a of o.arcs) a.pts = [[x, y]];
        else if (o.kind === "person") { ctx.strokeStyle = grey(1, 0.3 * k * mixed(1, 0.3, o.dark)); ctx.lineWidth = hair; ctx.beginPath(); ctx.arc(x, y, r * 1.45 + 1.5 * dpr, 0, TAU); ctx.stroke(); }
        if (o.key === chosen || (o.key === hovered && o.key !== chosen)) { ctx.strokeStyle = grey(1, (o.key === chosen ? 1 : 0.7) * fade); ctx.lineWidth = Math.max(1.25 * dpr, hair); ctx.beginPath(); ctx.arc(x, y, r * 1.22 + 4 * dpr, 0, TAU); ctx.stroke(); }
        if (o.kind === "me" && came > 0.2 && r > 9 * dpr) { ctx.globalAlpha = ease((came - 0.2) * 3) * fade * mixed(1, 0.5, o.dark); ctx.fillStyle = "#000"; ctx.font = `600 ${(r * 0.52).toFixed(1)}px ${SANS}`; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.fillText(o.title, x, y + r * 0.18); ctx.globalAlpha = 1; }
      }

      // The words, always on top.
      if (mute) { written = []; return; }
      ctx.textBaseline = "alphabetic";
      const mid = proj(0, 0, 0), flat = Math.sin(cam.el), taken = [], small = [];
      written = [];
      // No name lies on the owner's orb, on a close person's, or on another name; nor on anyone's, when there is another place.
      for (const o of seen) if (o.kind === "me" || (o.kind === "person" && o.r > 0.36)) { const r = o.sr * (o.kind === "me" ? 1.2 : 0.9); taken.push([o.sx - r, o.sy - r, o.sx + r, o.sy + r, o]); } else if (o.kind === "person") small.push([o.sx - o.sr, o.sy - o.sr, o.sx + o.sr, o.sy + o.sr, o]);
      const order = D.labels.map((l) => ({ l, own: l.kind === 3 || l.kind === 6 ? M.people.get(l.text) : null }));
      order.sort((a, b) => (b.own?.key === chosen) - (a.own?.key === chosen));
      for (const { l, own } of order) {
        if (l.kind === 5) continue;
        const person = l.kind === 3 || l.kind === 6, a = person ? ease(waveOf(0, 0.9)) : l.kind === 0 ? w2 : w3;
        if (a < 0.02) continue;
        const q = proj(l.p[0], l.p[1] + l.h * rise, l.p[2]), css = (({ 0: 0.36, 1: 0.32, 3: 0.33, 6: 0.27 }[l.kind] ?? 0.34) * f) / q.depth / dpr;
        const spaced = l.kind === 1;
        if (person && !own?.sr) continue;
        // Behind another's orb, an orb has no name: it would be read as the other's.
        if (person && taken.some((k) => k[4] && k[4] !== own && k[4].depth < own.depth && Math.hypot(k[4].sx - own.sx, k[4].sy - own.sy) < k[4].sr)) continue;
        // On a phone, too small to read, the closest people keep their first name.
        const short = W < 760 && css < 9 && own?.r > 0.36;
        const near = own?.r > 0.36;   // the closest people
        if ((css < (near ? 4.6 : person ? 7.5 : 3.2) && !short) || q.depth < NEAR) continue;
        const px = (short ? 11 : clamp(css, near ? 10.5 : spaced ? 10.8 : 9.5, person ? 17 : 15)) * dpr;
        ctx.font = `${spaced ? 600 : person ? 500 : 400} ${(spaced ? px * 0.78 : px).toFixed(1)}px ${SANS}`;
        if ("letterSpacing" in ctx) ctx.letterSpacing = spaced ? `${(px * 0.14).toFixed(1)}px` : "0px";
        const dim = own ? (own.state === "dark" ? words : 1) : spaced ? (bright === "outside" ? 1 : clamp((words - 0.32) / 0.68, 0, 1)) : bright === "years" ? 1 : words;
        ctx.fillStyle = grey(person ? 0.97 : spaced ? 0.78 : 0.6, a * fade * dim * keep(q.depth));
        const text = called?.[l.text] ?? (short || says ? l.text.split(" ")[0] : l.text), under = person && says?.[l.text], full = ctx.font;
        let wide = ctx.measureText(text).width;
        const name = wide, small2 = `400 ${(px * 0.92).toFixed(1)}px ${SANS}`, rows = under ? [].concat(under) : [];
        if (rows.length) { ctx.font = small2; wide = Math.max(wide, ...rows.map((r) => ctx.measureText(r).width)); ctx.font = full; }
        ctx.textAlign = "left";
        if (!person) {
          // Outside the dial whichever way it is turned: centred over and under it, beside it at the sides. Cut by the page's edge, it is not written.
          const dx = q.x - mid.x, side = clamp((dx / (Math.hypot(dx, q.y - mid.y) || 1)) * 1.5, -1, 1), x = q.x + (wide * (side - 1)) / 2;
          if (x < Math.max(3, stage.x * dpr) || x + wide > Math.min(w - 3, (stage.x + stage.w) * dpr)) continue;
          if (taken.some((k) => k[4] && x < k[2] && k[0] < x + wide && q.y - px * 0.4 < k[3] && k[1] < q.y + px * 0.4)) continue;   // a year, on someone's orb
          ctx.fillText(text, x, q.y + px * 0.35);
          continue;
        }
        // A name stands by its orb as the eye sees it, whichever way the map is turned: where the Mac has it, else under, over or beside.
        const out = ((own.arcs ? own.reach + 0.1 : own.r * 1.45) * f) / own.depth + 3 * dpr, tall = px * 0.36, more = rows.length * px * 1.22, places = [
          [own.sx - wide / 2, own.sy + out * flat + px * 0.8], [own.sx + out, own.sy - more / 2], [own.sx - out - wide, own.sy - more / 2], [own.sx - wide / 2, own.sy - out * flat - px * 0.8 - more]];
        const first = l.align > 0 ? 1 : l.align < 0 ? 2 : 0, tries = [first, own.slot ?? first, 0, 1, 2, 3];
        const box = (i) => [places[i][0] - 2 * dpr, places[i][1] - tall - dpr, places[i][0] + wide + 2 * dpr, places[i][1] + tall + more + dpr];
        // From the orb to the end of its name: nobody stands between the two.
        const reach = (i) => { const b = box(i); return i === 1 ? [own.sx, b[1], b[2], b[3]] : i === 2 ? [b[0], b[1], own.sx, b[3]] : b; };
        const clear = (b, list) => !list.some((k) => k[4] !== own && b[0] < k[2] && k[0] < b[2] && b[1] < k[3] && k[1] < b[3]);
        const i = tries.find((i) => clear(reach(i), taken) && clear(reach(i), small)) ?? tries.find((i) => clear(reach(i), taken)) ?? (near ? tries.find((i) => clear(box(i), taken)) : undefined);
        if (i === undefined) { own.slot = undefined; continue; }
        own.slot = i;
        const b = box(i);
        taken.push(b);
        written.push({ text, box: b.map((v) => v / dpr) });
        // Under the orb its words are centred, at its left they end by it.
        const at = (w) => places[i][0] + (i === 1 ? 0 : i === 2 ? wide - w : (wide - w) / 2);
        ctx.fillText(text, at(name), places[i][1] + tall);
        if (rows.length) { ctx.font = small2; ctx.fillStyle = grey(0.74, a * fade * dim); rows.forEach((r, n) => ctx.fillText(r, at(ctx.measureText(r).width), places[i][1] + tall + (n + 1) * px * 1.22)); }
      }
      if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
      moments(f);
    }
    /** A few moments by name, each beside its orb on the side of the middle, where there is room. */
    function moments(f) {
      if (!named || mute) return;
      const px = clamp((0.36 * f) / cam.dist / dpr, 11, 15) * dpr, mid = (stage.x + stage.w / 2) * dpr;
      ctx.font = `500 ${px.toFixed(1)}px ${SANS}`; ctx.textAlign = "left"; ctx.lineJoin = "round";
      for (const [key, text] of named) {
        const o = M.by.get(key);
        if (!o?.sr || o.state === "dark") continue;
        const wide = ctx.measureText(text).width, y = o.sy + px * 0.35, right = o.sx + o.sr + 7 * dpr, left = o.sx - o.sr - 7 * dpr - wide;
        // On the side of the middle; else outside; on a phone there is not room for all of them.
        const x = (o.sx < mid ? [right, left] : [left, right]).find((x) => x > stage.x * dpr && x + wide < (stage.x + stage.w) * dpr
          && !written.some(({ box: b }) => x < (b[2] + 3) * dpr && (b[0] - 3) * dpr < x + wide && y - px * 0.8 < b[3] * dpr && b[1] * dpr < y + px * 0.25)
          && ![...M.people.values()].some((q) => q.sr && x < q.sx + q.sr && q.sx - q.sr < x + wide && y - px * 0.8 < q.sy + q.sr && q.sy - q.sr < y + px * 0.25));
        if (x === undefined) continue;
        ctx.strokeStyle = grey(0, 0.9 * fade * o.a); ctx.lineWidth = 5 * dpr; ctx.strokeText(text, x, y);
        ctx.fillStyle = grey(0.97, fade * o.a); ctx.fillText(text, x, y);
        written.push({ text, box: [x, y - px * 0.8, x + wide, y + px * 0.25].map((v) => v / dpr) });
      }
    }

    new ResizeObserver(() => size()).observe(root);
    size();
    const timed = [...M.orbs.filter((o) => o.kind === "memory" && o.dated)];
    const SIGHTS = { inner: D.circles[0] + 1.5, close: D.circles[1] + 1.35, near: D.peopleEdge + 0.7, people: D.timeOuter + 1.7, years: D.timeOuter + 2.4, all: D.reach + 0.5 };

    return {
      paint: Paint, by: M.by, ties: M.ties,
      stage(r, animated = true) {
        if (animated && !calm()) { stage.from = { x: stage.x, y: stage.y, w: stage.w, h: stage.h }; stage.to = { ...r }; stage.t0 = now(); } else { Object.assign(stage, r); stage.to = null; }
        wake();
      },
      /** The owner's orb alone, `px` in radius. */
      alone(px, animated = false) { stopWalk(); came = 0; comeT0 = -1; close = px; focusOn = null; turning = false; set(new Set(), null); flyTo(whole(), animated ? 0.9 : 0); },
      /** The light comes up over the owner's orb. */
      dawn() { if (calm()) return; ownerUp = 0; owner(ownerPicture, 0); upT0 = now(); wake(); },
      dawned() { upT0 = -1; ownerUp = 1; owner(ownerPicture, 1); wake(); },
      arrive(animated = true) {
        close = 0;
        if (animated && !calm()) { came = 0; comeT0 = now(); flyTo(whole(), 2.1, inOut); } else { came = 1; comeT0 = -1; flyTo(whole(), 0); }
      },
      arrived: () => came >= 1,
      /** Everything where it is going, now. */
      finish() {
        if (stage.to) { Object.assign(stage, stage.to); stage.to = null; }
        if (upT0 >= 0) this.dawned();
        fade = fadeTo;
        if (comeT0 >= 0) { came = 1; comeT0 = -1; }
        if (riseT0 >= 0) { rise = riseTo; riseT0 = -1; }
        if (fly) { Object.assign(cam, { ...fly.to, target: fly.to.target.slice() }); fly = null; }
        wake();
      },
      busy: () => !!(stage.to || upT0 >= 0 || comeT0 >= 0 || riseT0 >= 0 || fly),
      look(name, seconds = 0.9) { want = name; sight = SIGHTS[name]; crownTo = name === "all" ? 1 : 0; focusOn = null; close = 0; flyTo(whole(), seconds, inOut); },
      focus(key) { turning = false; choose(key); focusOn = key; close = 0; settle(0.9); },
      choose, light(keys) { stopWalk(); set(new Set(keys.filter((k) => M.by.has(k))), null); },
      /** The people alone, without the years round them. */
      people(on, but = []) { inner = on; without = but; wake(); },
      /** Without a word on it, as a small picture of itself. */
      mute(on) { mute = on; wake(); },
      /** Under a person's name, a few words: { name: [line, …] }; null, none. */
      says(what, names = null) { says = what; called = names; for (const o of M.people.values()) o.slot = undefined; wake(); },
      /** Moments to call by name: [[key, words], …]; null, none. */
      moments(list) { named = list; wake(); },
      /** One part of the map lit, the rest dim: "me", "people" (and their conversations), "years" (the ring outside, and what is on it), "outside" (feelings, habits, parts of life), "all". */
      part(name) {
        stopWalk();
        const of = { outside: (o) => o.kind === "card", me: (o) => o.kind === "me", people: (o) => o.kind === "me" || o.kind === "person" || o.kind === "arc", years: (o) => o.kind === "memory" }[name];
        set(new Set(of ? [...M.by.values()].filter(of).map((o) => o.key) : []), null, [], name);
      },
      reset() { stopWalk(); focusOn = null; set(new Set(), null); flyTo(whole()); },
      settle,
      rise(on, seconds = 1.5) {
        riseTo = on ? 1 : 0; riseFrom = rise;
        if (calm()) { rise = riseTo; riseT0 = -1; } else riseT0 = now();
        flyTo(focusOn ? { ...near(focusOn), el: on ? 0.42 : lift() } : whole(), seconds, inOut);
      },
      risen: () => riseTo === 1,
      /** Lights these memories one after the other, a thread between each and the one before. */
      trail(keys, done, each) {
        stopWalk();
        const list = keys.filter((k) => M.by.has(k)), lit = new Set(), pairs = [];
        const next = (i) => {
          if (i >= list.length) { walk = null; return done?.(); }
          const o = M.by.get(list[i]);
          lit.add(list[i]);
          if (o.kind === "arc") lit.add(o.host.key);
          if (i && list[i] !== list[i - 1]) pairs.push([list[i - 1], list[i], now()]);
          each?.(i);
          set(new Set(lit), list[i], pairs.slice());
          if (calm()) next(i + 1); else walk = setTimeout(() => next(i + 1), 460);
        };
        next(0);
      },
      /** The light at an angle: what it has just passed is lit, and the conversations it is in. Someone lights by a conversation of
       *  their own; who has none, by a group's. A file of many years stands at its middle: it says nothing of who was there then. */
      sweep(angle) {
        stopWalk();
        beam = angle;
        if (angle === null) return set(new Set(), null);
        const lit = new Set(["me"]);
        for (const o of timed) { const d = angle - o.angle; if (d >= -0.02 && d < 0.3) { lit.add(o.key); if (o.talk) for (const c of M.ties.get(o.key) || []) { const p = M.by.get(c); if (p.kind === "person" && !p.arcs) lit.add(c); } } }
        for (const a of M.arcs) if (angle >= a.start && angle <= a.end + 0.02) { lit.add(a.key); lit.add(a.host.key); }
        const at = this.dateAt(angle);
        if (at) lit.add("c|C-" + at.year);
        set(lit, null);
      },
      beam: () => beam,
      range: () => [D.gap / 2, TAU - D.gap / 2],
      dateAt(angle) {
        const y = D.years, end = TAU - D.gap / 2;
        if (angle < y[0][1] || angle > end) return null;
        let i = y.length - 1;
        while (i > 0 && angle < y[i][1]) i--;
        const next = i + 1 < y.length ? y[i + 1][1] : end;
        return { year: y[i][0], month: Math.floor(clamp((angle - y[i][1]) / (next - y[i][1]), 0, 0.999) * 12) + 1 };
      },
      hold(kind) { hand = kind; canvas.style.touchAction = kind ? "none" : "auto"; canvas.style.cursor = ""; if (kind !== "turn") hover(null); },
      turn(on) { turning = on; wake(); },
      fade(v, now) { fadeTo = v; if (now) fade = v; wake(); },
      where(key) { const o = M.by.get(key); if (!o) return null; if (o.kind === "arc") { const p = o.pts[o.pts.length >> 1]; return p ? { x: p[0] / dpr, y: p[1] / dpr, r: 3 } : null; } return o.sr ? { x: o.sx / dpr, y: o.sy / dpr, r: o.sr / dpr } : null; },
      pickAt, names: () => written,
      state: (key) => M.by.get(key)?.state,
      eye: () => ({ ...cam, target: cam.target.slice(), rise, came, dpr, drawn }),
    };
  }

  return { mount, Paint, ball, owner, square, HEX, ease, out, inOut };
})();
