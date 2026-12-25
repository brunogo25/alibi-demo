// What each step puts on the page, the one thing to do there, and what moves when it is done. The words are in words.js.
//
// A step: { id, enter(d), act(d), leave(d) }. `d` is the walk (demo.js): d.map, d.dust, d.words, d.thing (an empty place over
// the map, for this step alone), d.done() when the thing is done, d.tween and d.later for whatever moves (a click in the
// middle of a movement ends it: they all go to their end), d.wide (a laptop, not a phone), d.W and d.H.
"use strict";
window.STEPS = (() => {
  const { ease, out, inOut } = window.AlibiMap, D = window.LUCIA, TAU = 2 * Math.PI;
  const SVG = "http://www.w3.org/2000/svg";
  /** An element: el("p.when", "words", …children). */
  function el(what, ...inside) {
    const [tag, ...names] = what.split("."), e = document.createElement(tag || "div");
    if (tag === "button") e.type = "button";
    if (names.length) e.className = names.join(" ");
    e.append(...inside.filter((x) => x != null));
    return e;
  }
  const svg = (tag, at = {}) => { const e = document.createElementNS(SVG, tag); for (const [k, v] of Object.entries(at)) e.setAttribute(k, v); return e; };
  const put = (e, x, y, w, h) => { e.style.left = x + "px"; e.style.top = y + "px"; if (w != null) e.style.width = w + "px"; if (h != null) e.style.height = h + "px"; return e; };
  const count = (n) => Math.round(n).toLocaleString("en-US");
  const first = (name) => name.split(" ")[0];
  const english = (id) => (window.WORDS.english[id]).replace(/\bI /g, "I\u00a0");   // no line ends in "I"
  const dash = " · ";
  /** "477 messages, 2014 to 2026: 52% yours." */
  const counted = (c) => c.counted.replace(/, most in.*$/, "").replace(/\.+$/, "") + ".";

  /** Where the map stands beside the words: at the right on a laptop, above them on a phone. */
  const beside = (d) => (d.wide ? { x: d.W * 0.355, y: 58, w: d.W * 0.645 - 14, h: d.H - 58 - 18 } : { x: 0, y: 58, w: d.W, h: d.sayTop() - 58 });
  /** The orbs of the map, all there, however one came to this step. */
  function ready(d, stage = beside(d), look = d.wide ? "all" : "people") {
    d.map.stage(stage, d.map.arrived());
    d.map.fade(1);
    if (!d.map.arrived()) d.map.arrive(false);
    if (d.map.risen()) d.map.rise(false);
    d.map.sweep(null);
    d.map.look(look);
  }
  function segmented(d, flat, risen, on) {
    const a = el("button", flat), b = el("button", risen), s = el("div.switch", a, b);
    const show = (up) => { a.setAttribute("aria-pressed", String(!up)); b.setAttribute("aria-pressed", String(up)); };
    show(d.map.risen());
    a.onclick = () => { show(false); d.map.rise(false); on?.(false); };
    b.onclick = () => { show(true); d.map.rise(true); on?.(true); };
    s.show = show;
    return s;
  }

  // ───────── 0

  const hello = {
    id: "hello",
    place(d) { return { x: d.W / 2, y: d.H * (d.wide ? 0.33 : 0.34), r: Math.min(d.W, d.H) * (d.wide ? 0.135 : 0.2) }; },
    enter(d) {
      const o = this.place(d);
      d.map.fade(1, true);
      d.map.stage({ x: 0, y: o.y - 200, w: d.W, h: 400 }, false);
      d.map.alone(o.r);
      if (!d.quick) d.map.dawn();
      d.dust.far(o, o.r);
      d.done(true);
    },
    size(d) { this.enter(d); },
  };

  // ───────── 1

  /** The apps round the orb: each takes as much of the ellipse as its cloud and its name need. */
  function clouds(d) {
    const box = d.wide ? { x: d.W * 0.345, y: 74, w: d.W * 0.655 - 30, h: d.H - 74 - 30 } : { x: 0, y: 62, w: d.W, h: d.sayTop() - 62 - 8 };
    const order = [0, 9, 5, 7, 2, 11, 6, 13, 1, 12, 4, 10, 8, 3], c = { x: box.x + box.w / 2, y: box.y + box.h / 2 };
    const s = Math.min(box.w, box.h * 1.1) * (d.wide ? 0.118 : 0.142), size = (i) => Math.max(d.wide ? 7 : 4.5, s * Math.sqrt(D.apps[i].n / D.apps[0].n));
    const label = d.wide ? 40 : 19, rx = box.w / 2 - (d.wide ? Math.max(86, s * 0.8) : 44), ry = box.h / 2 - (d.wide ? Math.max(72, s * 0.72) : 42);
    // Round the ellipse in small steps; each app takes its share of the whole way.
    const steps = 720, at = (k) => { const a = (k / steps) * TAU - Math.PI * 0.86; return [Math.cos(a) * rx, Math.sin(a) * ry]; };
    const length = [0];
    for (let k = 1; k <= steps; k++) { const [a, b] = at(k - 1), [x, y] = at(k); length.push(length[k - 1] + Math.hypot(x - a, y - b)); }
    const need = order.map((i) => (d.wide ? 2 * size(i) + 46 : Math.max(2 * size(i) + 16, 56))), all = need.reduce((a, b) => a + b, 0), scale = length[steps] / all;
    const places = [];
    let run = 0;
    order.forEach((i, j) => {
      const mid = (run + need[j] / 2) * scale;
      run += need[j];
      let k = 0;
      while (k < steps && length[k] < mid) k++;
      const [x, y] = at(k), r = size(i), pull = 1 - (r / s) * (d.wide ? 0.1 : 0.12) - (r < s * 0.32 && j % 2 ? (d.wide ? 0.13 : 0.1) : 0);
      places[i] = { x: c.x + x * pull, y: c.y + y * pull - label / 2, r };
    });
    return { places, c, r: Math.min(box.w, box.h) * (d.wide ? 0.052 : 0.07), label };
  }

  const apps = {
    id: "apps",
    enter(d) {
      const { places, c, r, label } = (this.at = clouds(d));
      d.map.fade(1, d.quick);
      d.map.stage({ x: c.x - 200, y: c.y - 200, w: 400, h: 400 });
      d.map.alone(r, true);
      d.map.dawned();
      d.dust.gather(places);
      this.got = 0; this.left = new Set(D.apps.keys()); this.touched = 0;
      this.sum = put(el("div"), c.x, c.y);
      this.sum.id = "sum";
      this.names = D.apps.map((a, i) => {
        const b = el("button.app", el("b", a.name), el("small", a.what));
        b.setAttribute("aria-label", `${a.name}, ${a.what}`);
        b.onclick = () => { d.say(""); this.bring(d, i); if (++this.touched === 3) d.later(() => this.act(d), 650); };
        return b;
      });
      d.thing.append(...this.names, this.sum);
      this.lay(d);
      d.later(() => this.left.size === D.apps.length && this.names[0].classList.add("now"), 2600);
    },
    lay(d) {
      const { places, c, label } = this.at;
      this.names.forEach((b, i) => {
        const p = places[i], w = Math.max(p.r * 2.2, d.wide ? 84 : 58), h = Math.max(p.r * 2.2, d.wide ? 26 : 24);
        put(b, p.x - w / 2, p.y - h / 2, w, h + label);
        b.style.setProperty("--cy", h / 2 + "px");
        b.style.setProperty("--d", p.r * 2 + 12 + "px");
        b.style.setProperty("--ring", p.r > 30 ? 1.1 : 1.32);
      });
      this.orb();
    },
    /** How large the orb is, with what it has. */
    radius() { return this.at.r * (1 + 0.95 * Math.sqrt(this.got / 26029)); },
    orb() { put(this.sum, this.at.c.x, this.at.c.y + this.at.r * 2.9 + 8); },
    bring(d, i) {
      if (!this.left.delete(i)) return;
      this.names.forEach((n) => n.classList.remove("now"));
      this.names[i].classList.add("gone");
      const from = this.names[i];
      d.dust.home(i, this.at.c, this.radius(), () => {
        if (d.step !== this) return;
        this.got += D.apps[i].n;
        this.sum.textContent = `${D.apps.length - this.left.size} ${d.words.of}`;
        this.sum.classList.add("on");
        d.map.alone(this.radius(), true);
        if (!this.left.size && this.got === d.dust.n) { this.names.forEach((n) => n.classList.add("home")); d.say(d.words.done); d.done(true); }
      });
      from.blur();
    },
    act(d) { [...this.left].sort((a, b) => D.apps[a].n - D.apps[b].n).forEach((i, j) => d.later(() => d.step === this && this.bring(d, i), j * 110)); },
    size(d) { this.at = clouds(d); d.map.stage({ x: this.at.c.x - 200, y: this.at.c.y - 200, w: 400, h: 400 }, false); d.map.alone(this.radius()); d.dust.move(this.at.places); this.lay(d); },
  };

  // ───────── 2

  const map = {
    id: "map",
    enter(d, from) {
      const both = segmented(d, d.words.flat, d.words.risen, () => { this.own = true; d.done(); });
      this.own = false;
      d.more(both);
      const s = beside(d), orb = apps.at && from === "apps" ? apps.at.c : null;
      d.map.fade(1);
      if (d.map.arrived()) ready(d);
      else {
        d.map.stage(s);
        d.map.look(d.wide ? "all" : "people", 2.1);
        if (orb && !d.quick) d.dust.become(() => d.map.where("me") || { x: s.x + s.w / 2, y: s.y + s.h / 2 }, () => d.map.spots());
        d.map.arrive(!d.quick);
      }
      // It rises once, and lies down again.
      if (!d.quick && !d.calm) {
        d.later(() => { if (!this.own) { d.map.rise(true, 1.5); both.show(true); } }, 2900);
        d.later(() => { if (!this.own) { d.map.rise(false, 1.5); both.show(false); } }, 5600);
      }
      d.map.hold("turn");
      d.later(() => !d.isDone && d.hint("right", s.x + s.w / 2, s.y + s.h * 0.78), d.quick ? 900 : 7300);
    },
    onTurn(d, by) { this.own = true; d.hint(); if (by > 0.45) d.done(); },
    onPick(d, key) { if (key) d.map.choose(key); else d.map.choose(null); },
    act(d) { this.own = true; d.hint(); d.map.spin(1.5, 1.7); d.later(() => d.done(), 1500); },
    size(d) { d.map.stage(beside(d), false); d.map.settle(0); },
  };

  // ───────── 3

  const person = {
    id: "person",
    look: (d) => (d.wide ? "people" : "near"),
    enter(d) {
      ready(d, beside(d), this.look(d));
      d.map.hold("turn");
      d.later(() => d.map.pulse("c|P-1"), d.quick ? 300 : 1000);
    },
    onPick(d, key) {
      const o = key && d.map.by.get(key), host = o?.kind === "arc" ? o.host : o;
      if (host?.kind === "person") this.show(d, host.key);
      else if (!key) { d.map.choose(null); d.map.look(this.look(d)); }
    },
    show(d, key) {
      const c = d.map.by.get(key).card, marc = key === "c|P-1";
      d.map.pulse(null);
      d.title(marc ? d.words.named : c.title);
      d.done();
      d.say(marc ? d.words.done : c.counted ? counted(c) : "");
      d.more(...(c.text ? [el("small.by", d.words.wrote), el("p", (c.text.match(/^.*?[.!?](?=\s|$)/) || [c.text])[0])] : []));
      d.map.stage(beside(d));
      d.map.focus(key);
    },
    act(d) { this.show(d, "c|P-1"); },
    size(d) { d.map.stage(beside(d), false); d.map.settle(0); },
  };

  // ───────── 4

  const feeling = {
    id: "feeling",
    enter(d) {
      ready(d, beside(d), "people");
      d.map.focus("c|P-1");
      d.map.fade(0.055);
      const [mine, theirs] = [D.lines[25685], D.lines[25686]], w = d.words;
      const [a, b] = mine.text.split(w.rests), [ea, eb] = english(25685).split(w.restsEnglish);
      this.rest = el("span.rest", w.restsEnglish);
      this.said = el("div.said",
        el("span.when", `${mine.day}, ${mine.at}${dash}${mine.app}`),
        el("p", el("span.dimmer", ea), this.rest, eb), el("p.en", el("span.dimmer", a), el("span.rest", w.rests), b),
        el("p.theirs", `${first(theirs.with)}: ${english(25686)}`), el("p.en", theirs.text));
      this.canvas = window.AlibiMap.square(d.wide ? 300 : 200);
      this.orb = el("button.orb", this.canvas, el("span", w.feeling));
      this.orb.setAttribute("aria-label", w.feeling);
      this.orb.onclick = () => this.act(d);
      this.path = svg("path");
      const lines = svg("svg");
      lines.append(this.path);
      const box = el("div", lines, this.orb, this.said);
      box.id = "why";
      d.thing.append(box);
      this.box = box;
      this.lay(d);
      this.fill(0, 0);
      this.level = 0;
      for (const [e, k] of [[this.orb, 0], [this.said, 1]]) { e.style.opacity = 0; d.tween(0.8, (x) => { const v = out(x); e.style.opacity = v; e.style.transform = `translateY(${(1 - v) * 26}px)`; }, null, 0.15 + k * 0.18); }
      d.later(() => this.level || this.orb.classList.add("now"), 1500);
    },
    lay(d) {
      const s = beside(d);
      if (d.wide) {
        const r = Math.min(150, d.H * 0.15), x = s.x + s.w * 0.035, gap = s.w * 0.062, wide = Math.min(620, d.W * 0.96 - (x + r * 2 + gap));
        put(this.box, 0, 0, d.W, d.H);
        put(this.orb, x, d.H * 0.5 - r * 1.15, r * 2, r * 2);
        put(this.said, x + r * 2 + gap, 0, wide);
        put(this.said, x + r * 2 + gap, d.H * 0.5 - this.said.offsetHeight * 0.5, wide);
      } else {
        const r = Math.min(62, d.H * 0.066);
        put(this.box, 0, 0, d.W, d.H);
        put(this.said, d.edge, 0, d.W - 2 * d.edge);
        const top = 66 + Math.max(14, (d.sayTop() - 66 - (r * 2 + 34 + this.said.offsetHeight)) / 2);
        put(this.orb, d.edge + 10, top, r * 2, r * 2);
        put(this.said, d.edge, top + r * 2 + 34, d.W - 2 * d.edge);
      }
    },
    /** The paint in the orb: yellow, as high as `level`, its top a wave. */
    fill(level, t) {
      const joy = window.AlibiMap.Paint.tone(window.AlibiMap.HEX.joy), glass = 0.13, high = -1.12 + 2.3 * level, wave = 0.16 * Math.sin(Math.PI * Math.min(1, level * 1.02));
      window.AlibiMap.ball(this.canvas, (x, y) => {
        const h = y - high - wave * (0.7 * Math.sin(2.6 * x + t * 4.2) + 0.3 * Math.sin(5.2 * x - t * 6.1 + 1)), k = ease(0.5 - h / 0.1);
        return joy.map((v) => glass + (v - glass) * k);
      }, { ambient: 0.3, key: 0.8, shine: 0.34 });
    },
    act(d) {
      if (this.level) return;
      this.level = 1;
      this.orb.classList.remove("now");
      d.tween(1.5, (k) => this.fill(inOut(k), k * 1.5));
      const long = this.tie(d);
      this.path.style.strokeDasharray = long;
      this.path.style.strokeDashoffset = long;
      d.tween(0.7, (k) => { this.path.style.strokeDashoffset = long * (1 - inOut(k)); }, null, 0.75);
      d.later(() => this.box.classList.add("lit"), 1250);
      d.later(() => d.done(), 1500);
    },
    /** The thread between the two, where they stand now; how long it is. */
    tie(d) {
      // From the orb to the words it rests on.
      const box = this.box.getBoundingClientRect(), o = this.orb.getBoundingClientRect(), t = this.rest.getClientRects()[0];
      const r = o.width / 2 + 10, sx = o.left - box.left + o.width / 2, sy = o.top - box.top + o.height / 2, ex = t.left - box.left - 7, ey = t.top - box.top + t.height * 0.55;
      // On a phone it goes down the edge of the page, beside her words and never over them.
      const ax = sx + r, bx = sx - r * 0.72, by = sy + r * 0.72, gx = d.edge - 13;
      this.path.setAttribute("d", d.wide ? `M${ax} ${sy} C${ax + (ex - ax) * 0.55} ${sy} ${ex - (ex - ax) * 0.5} ${ey} ${ex} ${ey}` : `M${bx} ${by} C${gx + 1} ${by + 22} ${gx} ${by + 34} ${gx} ${by + 56} L${gx} ${ey - 12} Q${gx} ${ey} ${ex + 2} ${ey}`);
      this.path.style.strokeDasharray = "none";
      return this.path.getTotalLength();
    },
    size(d) { d.map.stage(beside(d), false); d.map.settle(0); this.lay(d); if (this.level) this.tie(d); },
  };

  // ───────── 5

  const years = {
    id: "years",
    enter(d) {
      ready(d, beside(d), "years");
      this.year = null; this.went = 0; this.from = null; this.playing = false;
      d.map.sweep(d.map.range()[0] + 0.001);
      d.map.hold("beam");
      d.later(() => d.map.pulse("beam"), 700);
    },
    at(d, a) {
      const [lo, hi] = d.map.range(), angle = Math.min(hi - 0.001, Math.max(lo, a)), at = d.map.dateAt(angle);
      d.map.sweep(angle);
      if (at && at.year !== this.year) {
        this.year = at.year;
        d.title(String(at.year), "year");
        d.say(d.words.year[at.year], true);
      }
    },
    onBeam(d, a, down) {
      this.playing = false;
      d.map.pulse(null);
      if (down) this.from = a;
      // Round the top the light stops, and does not jump to the other end.
      const now = d.map.beam(), jump = Math.abs(a - now) > 3.4;
      if (!jump) { this.went += Math.abs(a - now); this.at(d, a); }
      if (this.went > 1.4) d.done(true);
    },
    act(d) {
      d.map.pulse(null);
      this.playing = true;
      const a = d.map.beam() ?? d.map.range()[0], b = d.map.angleOf(2023.3);
      const start = a > b - 0.5 ? d.map.range()[0] : a;
      d.tween(d.calm ? 0.01 : 7 * Math.max(0.35, (b - start) / (b - d.map.range()[0])), (k) => this.playing && this.at(d, start + (b - start) * (k < 0.86 ? (k / 0.86) * 0.93 : 0.93 + 0.07 * out((k - 0.86) / 0.14))), () => d.done(true));
    },
    leave(d) { d.map.sweep(null); },
    size(d) { d.map.stage(beside(d), false); d.map.settle(0); },
  };

  // ───────── 6

  const NIGHTS = [[13373, 13372], [12465, 12466, 12467, 12468], [521, 522, 523, 524]].map((ids) => ({ ids, promise: ids.length === 2 ? ids[1] : ids[0] === 521 ? 524 : 12467 }));
  /** Hours since noon of the evening it began: 01:05 is 13.08. */
  const hour = (at) => { const [h, m] = at.split(":").map(Number); return h + m / 60 + (h < 12 ? 24 : 0); };
  /** The day of an evening that ran past midnight, as it began: the one before a line's. */
  const eve = (l) => { if (hour(l.at) < 24) return l.day; const t = new Date(l.day + " 12:00 UTC"); t.setUTCDate(t.getUTCDate() - 1); return `${t.getUTCDate()} ${t.toLocaleString("en-GB", { month: "short", timeZone: "UTC" })} ${t.getUTCFullYear()}`; };
  function clock() {
    const s = svg("svg", { viewBox: "-50 -50 100 100" }), h = svg("line", { class: "h", y2: -25 }), m = svg("line", { class: "m", y2: -39 });
    s.append(svg("circle", { r: 49.5 }));
    for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12, r = i % 3 ? 45.5 : 42; s.append(svg("line", { class: "tick", x1: 47.5 * Math.sin(a), y1: -47.5 * Math.cos(a), x2: r * Math.sin(a), y2: -r * Math.cos(a) })); }
    s.append(h, m);
    const box = el("span.clock", s);
    box.set = (t) => { h.style.transform = `rotate(${(t * 30) % 360}deg)`; m.style.transform = `rotate(${(t * 360) % 360}deg)`; };
    box.set(20);
    return box;
  }

  const bias = {
    id: "bias",
    enter(d) {
      d.map.hold(null);
      d.map.sweep(null);
      d.map.fade(0);
      this.opened = 0; this.met = false;
      this.box = el("div");
      put(this.box, 0, 0, d.W, d.H);
      this.nights = NIGHTS.map((n, i) => {
        const face = clock(), p = D.lines[n.promise], date = el("span", eve(D.lines[n.ids[0]]));
        const talk = el("div.talk", ...n.ids.map((id) => {
          const l = D.lines[id], near = Math.abs(n.ids.indexOf(id) - n.ids.indexOf(n.promise)) < 2 && !(n.promise === 12467 && id === 12466);
          const e = el(`div.${l.mine ? "mine" : "theirs"}${id === n.promise ? ".promise" : ""}${near ? "" : ".early"}`, english(id), el("i", l.text));
          e.line = l;
          return e;
        }));
        const time = el("span", "20:00"), e = el("button.night", face, el("span.head", el("b", first(p.with)), date, ", ", time), talk);
        e.onclick = () => this.open(d, i);
        Object.assign(e, { face, time, date, talk, promise: n.promise });
        return e;
      });
      this.box.append(...this.nights);
      d.thing.append(this.box);
      this.lay(d);
      this.nights.forEach((e, i) => { e.style.opacity = 0; d.tween(0.9, (k) => { e.style.opacity = out(k); e.style.transform = `translateY(${24 * (1 - out(k))}px)`; }, null, 0.25 + i * 0.16); });
      d.later(() => this.next()?.classList.add("now"), 1500);
    },
    next() { return this.nights.find((n) => !n.open); },
    lay(d) {
      if (d.wide) {
        const x0 = d.W * 0.39, w = d.W - x0 - Math.max(24, d.W * 0.03), col = w / 3, r = Math.min(col * 0.31, d.H * 0.105);
        this.nights.forEach((n, i) => { put(n, x0 + i * col, d.H * 0.135, col - 30); put(n.face, 0, 0, r * 2, r * 2); });
      } else {
        const top = 66, h = (d.free() - top) / 3;
        this.nights.forEach((n, i) => { put(n, d.edge, top + i * h, d.W - 2 * d.edge, h - 8); n.style.paddingLeft = "80px"; put(n.face, 0, 2, 60, 60); n.face.style.position = "absolute"; });
      }
    },
    open(d, i) {
      const n = this.nights[i];
      if (n.open || this.met) return;
      n.open = true;
      this.nights.forEach((x) => x.classList.remove("now"));
      const lines = [...n.talk.children], times = lines.map((l) => hour(l.line.at)), end = times[times.length - 1];
      // The evening runs away; each line comes at its hour.
      const long = 1.5 + 0.35 * lines.length, seen = new Set();
      d.tween(long, (k) => {
        const e = k < 0.5 ? 0.5 * Math.pow(2 * k, 1.6) : 1 - 0.5 * Math.pow(2 - 2 * k, 1.8), t = 20 + (end - 20) * e;
        n.face.set(t);
        n.date.textContent = t < 24 ? eve(lines[0].line) : lines[lines.length - 1].line.day;
        n.time.textContent = `${String(Math.floor(t + 0.001) % 24).padStart(2, "0")}:${String(Math.floor(((t + 0.001) % 1) * 60)).padStart(2, "0")}`;
        lines.forEach((l, j) => { if (!seen.has(j) && t >= times[j] - 0.02) { seen.add(j); l.classList.add("in"); } });
      }, () => {
        n.time.textContent = lines[lines.length - 1].line.at;
        this.opened++;
        if (this.opened === 3) d.later(() => this.together(d), d.quick ? 0 : 1500);
        else this.next() && d.later(() => this.next()?.classList.add("now"), 500);
      });
    },
    /** The three promises come out of their nights into one column, and the three clocks lie on one another. */
    together(d) {
      if (this.met) return;
      this.met = true;
      const list = el("ul.promises", ...this.nights.map((n) => { const l = D.lines[n.promise]; return el("li", el("small", `${first(l.with)}${dash}${l.day.split(" ").pop()}${dash}${l.at}`), english(n.promise), el("i", l.text)); }));
      const face = this.where(d);
      put(list, face.x, 0, face.w);
      this.box.append(list);
      this.list = list;
      put(list, face.x, face.mid - list.offsetHeight / 2, face.w);
      const said = this.nights.map((n) => n.talk.querySelector(".promise")), from = said.map((p) => p.getBoundingClientRect()), size = said.map((p) => parseFloat(getComputedStyle(p).fontSize));
      const faces = this.nights.map((n) => n.face.getBoundingClientRect());
      this.box.classList.add("together");
      void this.box.offsetWidth;
      this.nights.forEach((n, i) => { const c = faces[i], s = (face.r * 2) / c.width; n.face.style.transformOrigin = "0 0"; n.face.style.transform = `translate(${face.cx - face.r - c.left}px, ${face.cy - face.r - c.top}px) scale(${s})`; });
      this.hour = d.wide ? put(el("div.hour", d.words.hour), face.cx - 120, face.cy + face.r + 22, 240) : put(el("div.hour", d.words.hour), face.cx + face.r + 20, face.cy - 13, 240);
      this.box.append(this.hour);
      [...list.children].forEach((li, i) => {
        const to = li.getBoundingClientRect(), a = from[i], small = li.firstChild, s = size[i] / parseFloat(getComputedStyle(li).fontSize), up = (small.offsetHeight + parseFloat(getComputedStyle(small).marginBottom)) * s;
        d.tween(1.15, (k) => { const e = inOut(k); small.style.opacity = ease((k - 0.6) * 2.5); li.style.transform = `translate(${(a.left - to.left) * (1 - e)}px, ${(a.top - up - to.top) * (1 - e)}px) scale(${s + (1 - s) * e})`; }, () => { li.style.transform = ""; }, 0.15 + i * 0.12);
      });
      d.later(() => this.hour.classList.add("on"), 2100);
      d.later(() => d.title(d.words.done), 4100);
      d.later(() => { d.say(d.words.says); this.found(d); }, 4400);
    },
    where(d) {
      if (d.wide) { const r = Math.min(126, d.H * 0.14), x0 = d.W * 0.4; return { r, cx: x0 + r, cy: d.H * 0.47, x: x0 + r * 2 + d.W * 0.062, w: d.W - (x0 + r * 2 + d.W * 0.062) - 40, mid: d.H * 0.48 }; }
      const r = d.H < 600 ? 26 : 38, free = d.free();
      return { r, cx: d.edge + r, cy: 66 + r + 2, x: d.edge, w: d.W - 2 * d.edge, mid: 66 + r * 2 + 18 + (free - 66 - r * 2 - 18) / 2 };
    },
    /** What the map calls it: the clock becomes its orb. */
    found(d) {
      const at = this.where(d), card = D.cards.find((c) => c.id === "J-planning-fallacy"), paint = window.AlibiMap.Paint.make(card.mix, window.AlibiMap.Paint.way("c|" + card.id));
      const canvas = window.AlibiMap.ball(window.AlibiMap.square(Math.round(at.r * 2 * Math.min(2, devicePixelRatio))), (x, y) => window.AlibiMap.Paint.at(paint, x, y), { ambient: 0.4, key: 0.72, shine: 0.3 });
      const orb = put(el("div", canvas, el("span", d.words.name)), at.cx - at.r, at.cy - at.r, at.r * 2, at.r * 2), threads = svg("svg");
      orb.id = "bias-orb";
      threads.id = "threads";
      this.box.prepend(threads);
      this.box.append(orb);
      if (d.wide) [...this.list.children].forEach((li, i) => {
        const r = li.getBoundingClientRect(), y = r.top + 36, p = svg("path", { d: `M${at.cx + at.r + 9} ${at.cy} C${at.cx + at.r + 50} ${at.cy} ${r.left - 60} ${y} ${r.left - 14} ${y}` });
        threads.append(p);
        const long = p.getTotalLength();
        p.style.strokeDasharray = long; p.style.strokeDashoffset = long;
        d.tween(0.7, (k) => { p.style.strokeDashoffset = long * (1 - inOut(k)); }, null, 0.3 + i * 0.12);
      });
      void orb.offsetWidth;
      this.box.classList.add("found");
      d.done(true);
    },
    act(d) {
      const i = this.nights.findIndex((n) => !n.open);
      if (i >= 0) this.open(d, i);
      return i < 2 && i >= 0;   // there is another night to open: the button stays
    },
    leave(d) { d.map.fade(1); },
    size(d) { const was = d.isDone; d.again(); if (was) { this.nights.forEach((n, i) => this.open(d, i)); d.hurry(); } },
  };

  // ───────── 7

  /** Talk, white over the map. `box`: where it stands. */
  function sheet(d, words, { shut } = {}) {
    const s = el("div", el("h2", d.stepWords("ask").title[0]));
    s.id = "sheet";
    const body = el("div");
    s.append(body);
    const list = () => {
      body.replaceChildren(el("div.asked.now", ...words.questions.map((q, i) => { const b = el("button", el("span", q.ask)); b.onclick = () => s.ask(i); return b; })));
    };
    /** Its answer: the memories it read light one by one, then the words. */
    s.ask = (i) => {
      const q = words.questions[i], ids = [...q.answer.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1])), said = el("p"), at = el("div");
      q.answer.split(/(\[\d+\])/).forEach((part) => {
        const m = part.match(/^\[(\d+)\]$/);
        // The stop after a number stays beside it.
        if (!m) { const stop = said.lastChild && part.match(/^[.,;:]+/)?.[0]; if (stop) { said.lastChild.append(stop); part = part.slice(stop.length); } return (part.match(/ *[^ ]+ *| +/g) || []).forEach((w) => said.append(el("span", w))); }
        const id = Number(m[1]), n = ids.indexOf(id) + 1, b = el("button.n", String(n));
        b.setAttribute("aria-label", `Line ${n}`);
        b.onclick = () => { said.querySelectorAll(".n").forEach((x) => x.classList.toggle("on", x === b)); open(id); };
        said.append(el("span.at", b));
      });
      const open = (id) => {
        const l = D.lines[id], src = el("div.source", el("small", `${l.mine ? "You to " + first(l.with) : first(l.with)}${dash}${l.day}, ${l.at}${dash}${l.app}`), el("p", english(id)), el("p.en", l.text));
        at.replaceChildren(src);
        if (l.memory) d.map.light(["s|" + l.memory, ...(d.map.by.get("s|" + l.memory)?.host ? [d.map.by.get("s|" + l.memory).host.key] : [])]);
      };
      const reading = el("div.lookup"), more = el("button.another", words.more);
      more.onclick = () => { d.map.choose(null); s.classList.remove("answering"); list(); };
      more.hidden = true;
      s.classList.add("answering");
      body.replaceChildren(el("div.answer", el("h3", q.ask), reading, said, at, more));
      const units = ids.map((id) => "s|" + D.lines[id].memory), spans = [...said.children];
      let words_ = 0;
      const write = () => {
        if (!s.isConnected) return;   // closed as it was looking
        reading.classList.add("over");
        d.tween(d.calm ? 0.01 : spans.length * 0.03, (k) => { const to = Math.ceil(k * spans.length); while (words_ < to) spans[words_++].classList.add("in"); }, () => { if (!s.isConnected) return; more.hidden = false; s.answered?.(); said.querySelector(".n").click(); });
      };
      d.map.look(d.wide ? "years" : "people");
      // What it reads, as it reads it: the day and the person, and that memory lights.
      d.map.trail(units, () => d.later(write, 350), (i) => { const l = D.lines[ids[i]]; reading.append(el("span", `${l.day}${dash}${first(l.with)}`)); });
      d.onHurry(() => { if (s.isConnected) d.map.light(units); write(); });
    };
    list();
    return s;
  }

  const ask = {
    id: "ask",
    above: (d) => d.H * (d.H < 740 ? 0.2 : 0.27),   // on a phone, the map over the sheet
    stage(d) { return d.wide ? { x: 0, y: 60, w: d.W * 0.44, h: Math.max(260, d.sayTop() - 60 - 6) } : { x: 0, y: 54, w: d.W, h: this.above(d) }; },
    enter(d) {
      ready(d, this.stage(d), "years");
      d.map.hold(null);
      this.sheet = sheet(d, d.words);
      this.sheet.answered = () => d.done();
      this.lay(d);
      d.thing.append(this.sheet);
    },
    lay(d) {
      const x = d.wide ? d.W * 0.46 : 0, y = d.wide ? 72 : 54 + this.above(d);
      put(this.sheet, x, y, d.W - x, d.H - y);
      this.sheet.style.padding = d.wide ? `${Math.max(34, d.H * 0.07)}px ${Math.max(40, d.W * 0.05)}px 30px` : `22px ${d.edge}px 100px`;
    },
    act(d) { this.sheet.ask(0); },
    size(d) { d.map.stage(this.stage(d), false); d.map.settle(0); this.lay(d); },
  };

  // ───────── 8

  const names = {
    id: "names",
    enter(d) {
      const w = d.words, stand = Object.keys(w.stand).sort((a, b) => b.length - a.length);
      ready(d, beside(d), "people");
      d.map.hold(null);
      d.map.fade(0);
      const inside = (text) => { const out = []; let rest = text; for (;;) { const hit = stand.map((s) => [rest.indexOf(s), s]).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0] || b[1].length - a[1].length)[0]; if (!hit) return out.concat(rest); out.push(rest.slice(0, hit[0]), el("span.name", el("span", hit[1]), el("span", w.stand[hit[1]]))); rest = rest.slice(hit[0] + hit[1].length); } };
      const page = (kind) => el(`div.page.${kind}`, el("div.inner", el("h2", ...inside(w.question)), ...[562, 25682, 25684].map((id) => { const l = D.lines[id]; return el("div.row", el("small", ...inside(`${w.to} ${l.with}${dash}${l.day}`)), el("span", ...inside(english(id))), el("i", ...inside(l.text))); })));
      this.here = page("here"); this.there = page("there");
      this.there.setAttribute("aria-hidden", "true");
      this.labels = [el("span.label", w.here), el("span.label", w.there)];
      this.here.append(this.labels[0]); this.there.append(this.labels[1]);
      this.cut = el("div.cut", el("div.grip"));
      this.box = el("div", this.here, this.there, this.cut);
      this.box.id = "split";
      d.thing.append(this.box);
      this.lay(d);
      this.k = 1; this.least = d.wide ? 0.015 : 0.065;
      this.to(1.02);
      d.tween(0.9, (k) => { if (!this.held) this.to(1.02 - 0.09 * out(k)); }, null, 0.3);
      d.later(() => this.box.classList.add("now"), 1300);
      let far = 0;
      this.box.onpointerdown = (e) => { this.held = true; try { this.box.setPointerCapture(e.pointerId); } catch {} this.box.classList.remove("now"); this.pull(e); };
      this.box.onpointermove = (e) => { if (!this.held) return; const was = this.k; this.pull(e); far += Math.abs(this.k - was); if (far > 0.45) d.done(); };
      this.box.onpointerup = this.box.onpointercancel = () => { this.held = false; };
    },
    pull(e) { const r = this.box.getBoundingClientRect(); this.to((e.clientX - r.left) / r.width); },
    to(k) {
      this.k = Math.min(1.02, Math.max(this.least, k));
      const x = `${(this.k * 100).toFixed(2)}%`;
      this.there.style.clipPath = `inset(0 0 0 ${x})`;
      this.cut.style.left = x;
      this.labels[0].style.opacity = ease((this.k - 0.28) * 6);
      this.labels[1].style.opacity = ease((0.8 - this.k) * 6);
    },
    lay(d) {
      const x = d.wide ? d.W * 0.4 : 0, y = d.wide ? 0 : 58, w = d.W - x, h = (d.wide ? d.H : d.free() - 30) - y, pad = d.wide ? Math.max(48, w * 0.1) : Math.max(38, w * 0.065 + 14);
      put(this.box, x, y, w, h);
      // On a small phone, as many of the lines as there is room for; the last is the one with a name in it.
      const rows = [this.here, this.there].map((p) => [...p.querySelectorAll(".row")]);
      rows.flat().forEach((r) => { r.hidden = false; });
      put(this.here.querySelector(".inner"), pad, 0, w - pad * 2);
      for (let n = 0; n < 2 && !d.wide && 52 + this.here.querySelector(".inner").offsetHeight + 12 > h; n++) rows.forEach((l) => { l[n].hidden = true; });
      for (const p of [this.here, this.there]) {
        const i = p.querySelector(".inner");
        put(i, pad, 0, w - pad * 2);
        put(i, pad, d.wide ? Math.max(118, (h - i.offsetHeight) / 2) : 52, w - pad * 2);
      }
      const ly = d.wide ? h - 74 : 14;
      this.labels[0].style.cssText = `left:${pad}px;top:${ly}px`;
      this.labels[1].style.cssText = `right:${pad}px;top:${ly}px`;
    },
    act(d) { this.box.classList.remove("now"); const a = this.k; d.tween(1.5, (k) => this.to(a + (this.least - a) * inOut(k)), () => d.done()); },
    leave(d) { d.map.fade(1); },
    size(d) { this.lay(d); this.to(this.k); d.map.stage(beside(d), false); },
  };

  // ───────── 9

  const yours = {
    id: "yours",
    stage: (d) => (d.wide ? { x: d.W * 0.27, y: 48, w: d.W * 0.73 - 14, h: d.H - 48 - 74 } : { x: 0, y: 96, w: d.W, h: d.sayTop() - 96 }),
    enter(d) {
      const w = d.words;
      d.map.hold("turn");
      d.map.turn(true);
      const tries = el("div.try", el("span", w.tries), ...w.try.map((t) => { const b = el("button", t); b.onclick = () => this.show(d, "c|" + D.cards.find((c) => c.title === t).id); return b; }));
      const her = d.app ? el("button.her", w.fiction) : null;
      if (her) { her.id = "fiction"; her.onclick = () => d.tell("fiction"); }
      d.more(...[tries, el("p.small", w.small), her && el("p.small", her, " ", w.fictionNote)].filter(Boolean));
      ready(d, this.stage(d));
      d.map.look("all"); d.map.crown(true);
      const play = el("button", w.play), askIt = el("button", w.ask), both = segmented(d, w.flat, w.risen), whole = el("button", w.whole);
      whole.onclick = () => { this.shut(d); d.map.reset(); };
      play.onclick = () => { if (this.playing) this.stop(d); else this.play(d); };
      askIt.onclick = () => this.ask(d);
      this.playButton = play;
      const tools = el("div.switch", play, askIt, whole, ...both.children);
      tools.id = "tools";
      d.thing.append(tools);
      d.done(true);
    },
    onTurn() {},
    onPick(d, key) { this.stop(d); if (this.sheet) { if (!key) return; this.unask(d); } if (key && key !== "me") this.show(d, key); else { this.shut(d); d.map.reset(); } },
    show(d, key) {
      const o = d.map.by.get(key), c = o.card, m = o.memory, card = document.getElementById("card"), shut = el("button.shut", "×");
      this.stop(d);
      shut.setAttribute("aria-label", window.WORDS.frame.close);
      shut.onclick = () => { this.shut(d); d.map.reset(); };
      const texts = c ? [c.counted ? el("small", counted(c)) : c.section === "People" ? null : el("small", c.section), el("h2", c.title), c.text ? el("p", c.text) : null]
        : [el("small", m.title), el("h2", o.title), ...m.seen.slice(1).map((t) => el("p", t + "."))];
      card.replaceChildren(shut, ...texts.filter(Boolean));
      card.hidden = false;
      card.style.animation = "none"; void card.offsetWidth; card.style.animation = "";
      const s = this.stage(d);
      const x = Math.max(s.x, card.offsetLeft + card.offsetWidth + 24);
      d.map.stage(d.wide ? { ...s, x, w: d.W - x - 14 } : { ...s, h: d.H - card.offsetHeight - s.y });
      d.map.focus(key);
      document.body.classList.add("reading");
    },
    shut(d) { document.getElementById("card").hidden = true; document.body.classList.remove("reading"); d.map.stage(this.stage(d)); },
    play(d) {
      this.shut(d); d.map.reset(); d.map.turn(false);
      this.playing = true;
      this.playButton.textContent = d.words.stop;
      const [a, b] = d.map.range(), year = d.stepWords("years").year;
      let was = 0;
      this.end = d.tween(14, (k) => { if (!this.playing) return; const at = a + (b - a) * Math.min(0.9999, k), when = d.map.dateAt(at); d.map.sweep(at); if (when && when.year !== was) { was = when.year; d.title(String(was)); d.say(year[was], true); } }, () => this.stop(d));
    },
    stop(d) { if (!this.playing) return; this.playing = false; this.playButton.textContent = d.words.play; d.map.sweep(null); d.title(d.words.title); d.say(d.words.line, true); },
    ask(d) {
      this.stop(d); this.shut(d);
      if (this.sheet) return;
      const s = (this.sheet = sheet(d, d.stepWords("ask"))), x = d.wide ? d.W * 0.5 : 0, y = d.wide ? 72 : d.H * 0.34, shut = el("button.shut", "×");
      put(s, x, y, d.W - x, d.H - y);
      s.style.zIndex = 8;
      s.style.padding = d.wide ? `${Math.max(34, d.H * 0.07)}px ${d.W * 0.05}px 30px` : `22px ${d.edge}px 30px`;
      Object.assign(shut.style, { position: "absolute", right: "14px", top: "10px", width: "44px", height: "44px", fontSize: "24px" });
      shut.setAttribute("aria-label", window.WORDS.frame.close);
      shut.onclick = () => this.unask(d);
      s.append(shut);
      d.thing.append(s);
      document.body.classList.add("asking");
      d.map.reset(); d.map.stage(d.wide ? { x: 0, y: 60, w: d.W * 0.5, h: Math.max(240, d.sayTop() - 66) } : { x: 0, y: 60, w: d.W, h: d.H * 0.34 - 60 });
      d.map.look("years"); d.map.turn(false);
    },
    unask(d) { this.sheet?.remove(); this.sheet = null; document.body.classList.remove("asking"); document.activeElement?.blur(); d.map.reset(); d.map.stage(this.stage(d)); d.map.look("all"); },
    escape(d) { if (this.sheet) this.unask(d); else if (!document.getElementById("card").hidden) { this.shut(d); d.map.reset(); } else if (this.playing) this.stop(d); else return false; return true; },
    leave(d) { this.playing = false; this.sheet = null; document.getElementById("card").hidden = true; document.body.classList.remove("reading", "asking"); d.map.turn(false); d.map.sweep(null); },
    size(d) { if (this.sheet) this.unask(d); this.shut(d); d.map.reset(); d.map.stage(this.stage(d), false); d.map.settle(0); },
  };

  return [hello, apps, map, person, feeling, years, bias, ask, names, yours];
})();
