// What each part of Alibi looks like, drawn: orbs, words and messages, large, on black. No picture of the app's screens (Bruno, 25 Dec
// 2026, of the version that had them: "asquerosamente horrible que tenga screenshots reales"). The words are in words.js.
//
//   SCENES[id](d, scene) puts its views in `scene` and gives a function for each point of the step: called when that point is said.
//   A view is there, unseen, until `show(view)`; what comes one by one in it waits for the class `on`.
//
// Sizes are of the scene (cqw, cqh), so one drawing serves a laptop and a phone. An orb is a person or a feeling, in the map's own colours.
"use strict";
window.SCENES = (() => {
  const D = window.LUCIA, A = window.AlibiMap, TAU = 2 * Math.PI, SVG = "http://www.w3.org/2000/svg";
  /** An element: el("p.when", "words", …children). */
  function el(what, ...inside) {
    const [tag, ...names] = what.split("."), e = document.createElement(tag || "div");
    if (tag === "button") e.type = "button";
    if (names.length) e.className = names.join(" ");
    e.append(...inside.filter((x) => x != null));
    return e;
  }
  const svg = (tag, at = {}, ...inside) => { const e = document.createElementNS(SVG, tag); for (const [k, v] of Object.entries(at)) e.setAttribute(k, v); e.append(...inside); return e; };
  const on = (e) => e.classList.add("on");
  const first = (name) => name.split(" ")[0];
  const english = (id) => window.WORDS.english[id].replace(/\bI /g, "I\u00a0");   // no line ends in "I"
  /** "17 Jun 2023" → "17 June 2023". */
  const long = (day) => new Date(day + " 12:00 UTC").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  /** A message of hers or of someone's, as a chat shows it. */
  const said = (id) => el(D.lines[id].mine ? "p.mine" : "p.theirs", english(id));
  /** One after the other, each `gap` ms after the one before. */
  const beats = (d, list, start, gap) => list.forEach((e, i) => d.later(() => (typeof e === "function" ? e() : on(e)), start + i * gap));

  // ───────── orbs
  const drawn = new Map();
  /** An orb painted as the map paints it. `mix`: [[emotion, share], …]; `key` its own way of leaning. */
  function orb(mix, key, kind = "") {
    const name = mix.map((m) => m.join()).join() + key;
    if (!drawn.has(name)) { const p = mix.length ? A.Paint.make(mix, A.Paint.way(key)) : null; drawn.set(name, A.ball(A.square(300), p ? (x, y) => A.Paint.at(p, x, y) : () => [0.55, 0.55, 0.55], p ? { ambient: 0.4, key: 0.72, shine: 0.3 } : {})); }
    const c = A.square(300); c.getContext("2d").drawImage(drawn.get(name), 0, 0);
    c.className = "orb " + kind; c.setAttribute("aria-hidden", "true");
    return c;
  }
  const hers = (kind = "") => { const c = A.owner(A.square(420)); c.className = "orb hers " + kind; c.setAttribute("aria-hidden", "true"); return c; };
  const card = (name) => D.cards.find((c) => c.section === "People" && c.title === name);
  const person = (name, kind) => orb(card(name).mix, name, kind);
  const feeling = (name, kind) => orb([[name, 1]], name, kind);
  const css = (name) => "#" + A.HEX[name].toString(16).padStart(6, "0");

  /** Words typed one letter after the other into `e`. */
  const type = (d, e, text, seconds, end, wait = 0.3) => d.tween(d.calm ? 0.01 : seconds, (k) => { e.textContent = text.slice(0, Math.round(k * text.length)); }, end, wait);
  /** Words that come one by one. */
  function words(text) { const all = text.split(" ").map((x) => el("span.w1", x + " ")); return { all, come: (d, end, wait = 0, pace = 0.055) => { let n = 0; d.tween(d.calm ? 0.01 : all.length * pace, (k) => { const to = Math.ceil(k * all.length); while (n < to) on(all[n++]); }, end, wait); } }; }

  /** The views of a scene, `view("name", …children)` adds one, `show(v)` brings it. */
  function views(scene) {
    const all = [];
    return {
      view: (kind, ...inside) => { const v = el("div.v." + kind, ...inside); scene.append(v); all.push(v); return v; },
      show: (v) => all.forEach((x) => x.classList.toggle("on", x === v)),
    };
  }
  /** The first time, `once`; every time, the view. */
  const firstly = (fn) => { let done = false; return () => { if (!done) { done = true; fn(); } }; };

  // ───────── what comes in: the apps round her, and what they hold on its way to her

  function flow(names, counts = true) {
    const lines = svg("svg", { viewBox: "-50 -50 100 100", preserveAspectRatio: "none" }), box = el("div.flow", lines, hers());
    const apps = names.map((name, i) => {
      const a = (i + 0.5) / names.length * TAU - TAU / 4, x = 40 * Math.cos(a), y = 42 * Math.sin(a), app = D.apps.find((o) => o.name === name);
      lines.append(svg("line", { x1: x * 0.8, y1: y * 0.84, x2: x * 0.3, y2: y * 0.3 }));
      const e = el("div.app", el("b", name), counts && app ? el("small", app.what) : null), dots = [0, 1, 2].map((n) => { const s = el("i"); s.style.animationDelay = `${-(n * 0.9 + (i * 0.37) % 0.9)}s`; return s; });
      for (const o of [e, ...dots]) { o.style.setProperty("--x", x.toFixed(2)); o.style.setProperty("--y", y.toFixed(2)); }
      box.append(e, ...dots);
      return { name, all: [e, ...dots, lines.lastChild] };
    });
    return { box, light: (list) => { apps.forEach((o) => o.all.forEach((e) => e.classList.toggle("lit", !list || list.includes(o.name)))); } };
  }

  /** What comes out of her own orb, or of whoever looks: `list`: [[id, name, words], …]; `go(id)` when one is clicked. */
  function gives(name, list, go) {
    const lines = svg("svg", { viewBox: "-50 -50 100 100", preserveAspectRatio: "none" }), box = el("div.flow.out", lines, hers(), el("strong", name));
    const all = list.map(([id, title, says], i) => {
      const a = (i / list.length) * TAU - TAU / 4, x = 39 * Math.cos(a), y = 42 * Math.sin(a), line = svg("line", { x1: x * 0.3, y1: y * 0.3, x2: x * 0.8, y2: y * 0.84 }), dots = [0, 1, 2].map((n) => { const s = el("i"); s.style.animationDelay = `${-(n * 0.9 + (i * 0.37) % 0.9)}s`; return s; });
      const e = el("button.app", el("b", title), el("small", says));
      e.onclick = () => go(id);
      for (const o of [e, ...dots]) { o.style.setProperty("--x", x.toFixed(2)); o.style.setProperty("--y", y.toFixed(2)); }
      lines.append(line);
      box.append(e, ...dots);
      return () => [e, line, ...dots].forEach((o) => o.classList.add("lit"));
    });
    return { box, all };
  }

  const CHATS = ["WhatsApp", "Instagram", "Telegram", "Facebook", "Snapchat"];

  const S = {
    connect(d, scene) {
      const { view, show } = views(scene), v = {};
      const make = (k, names) => { v[k] = v[k] || (() => { const f = flow(names); f.view = view("connect", f.box); return f; })(); show(v[k].view); return v[k]; };
      // A laptop has room for all of them at once; a phone sees those of the point.
      const all = D.apps.map((a) => a.name).sort((a, b) => CHATS.includes(b) - CHATS.includes(a)), rest = all.filter((a) => !CHATS.includes(a));
      return [() => (d.wide ? make("all", all).light(CHATS) : make("chats", CHATS).light()), () => (d.wide ? make("all", all).light(rest) : make("rest", rest).light())];
    },

    people(d, scene) {
      const w = d.words, c = card("Marc Soler"), { view, show } = views(scene), n = c.counted.match(/^([\d,]+) messages, (\d{4}) to (\d{4})/);
      const says = words(w.says), one = view("person", el("div.face", person(c.title)), el("div.about", el("h2", c.title), el("small", `${n[1]} ${w.messages}, ${n[2]} ${w.until} ${n[3]}`), el("p", ...says.all)));
      const ring = view("ring"), talks = D.orbits.filter((o) => o.card === c.id && o.mix.length).sort((a, b) => a.start - b.start), R = (i) => 82 - i * 12;
      const pt = (r, a) => [r * Math.sin(a), -r * Math.cos(a)], arc = (r, a, b) => { const [x0, y0] = pt(r, a), [x1, y1] = pt(r, b); return `M${x0} ${y0}A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${x1} ${y1}`; };
      const dial = svg("svg", { viewBox: "-108 -108 216 216" });
      for (const [y, a] of D.years) { const [x0, y0] = pt(89, a), [x1, y1] = pt(92, a), [x, yy] = pt(100, a); dial.append(svg("line", { x1: x0, y1: y0, x2: x1, y2: y1 }), svg("text", { x, y: yy + 1.8 }, String(y))); }
      const arcs = talks.map((o, i) => o.mix.slice().reverse().map(([e, share], j, all) => { const wide = 8.4, before = all.slice(0, j).reduce((s, m) => s + m[1], 0) * wide, p = svg("path", { d: arc(R(i) - wide / 2 + before + (share * wide) / 2, o.start, o.end), pathLength: 1, stroke: css(e), "stroke-width": share * wide }); dial.append(p); return p; }));
      const list = el("ul", ...talks.map((o) => el("li", el("b", o.title.match(/^\S+/)[0]), el("span", o.seen[0].replace(/^You /, "you ").replace(/^./, (x) => x.toUpperCase())))));
      ring.append(el("div.dial", dial, person(c.title)), list);
      return [() => { show(one); go1(); }, () => { show(ring); go2(); }];
      function go1() { if (!one.done) { one.done = true; says.come(d, null, 0.7); } }
      function go2() { if (!ring.done) { ring.done = true; talks.forEach((o, i) => d.later(() => { arcs[i].forEach(on); on(list.children[i]); }, 300 + i * 650)); } }
    },

    you(d, scene) {
      const w = d.words, { view, show } = views(scene), who = words(w.who);
      const quote = view("quote", hers(), el("p", ...who.all));
      const times = w.habit.times.map(([ids, whom]) => el("li", el("small", el("b", long(D.lines[ids[0]].day)), whom), ...ids.map(said)));
      const habit = view("habit", el("h2", w.habit.name), el("p", w.habit.says), el("ul", ...times));
      const FELT = [["joy", 17], ["love", 25], ["sadness", 13], ["fear", 11], ["anger", 3]], felt = view("moods", ...FELT.map(([f, n]) => { const o = el("div", el("span", feeling(f)), el("h3", w.felt[f][0]), el("p", w.felt[f][1])); o.style.setProperty("--s", Math.sqrt(n / 25).toFixed(3)); return o; }));
      const typed = el("span.typed"), wrong = el("p.wrong", el("span", w.fix.wrong)), yours = el("p.mine", typed), right = el("p.right", w.fix.right), fix = view("fix", el("small", w.fix.before), wrong, yours, el("small.after", w.fix.after), right);
      return [
        () => { show(quote); a(); }, () => { show(habit); b(); }, () => { show(felt); c(); }, () => { show(fix); e(); },
      ];
      function a() { if (!a.done) { a.done = 1; who.come(d, null, 0.5); } }
      function b() { if (!b.done) { b.done = 1; beats(d, times, 700, 900); } }
      function c() { if (!c.done) { c.done = 1; beats(d, [...felt.children], 200, 260); } }
      function e() { if (!e.done) { e.done = 1; d.later(() => on(yours), 900); type(d, typed, w.fix.you, 1.4, () => d.later(() => { on(wrong); on(fix.querySelector(".after")); on(right); }, 500), 1.1); } }
    },

    talk(d, scene) {
      const w = d.words, { view, show } = views(scene), typed = el("span.typed"), q = el("p.mine.q", typed), answer = words(w.answer);
      const from = [[12717, 12718], [475], [12783, 12784]].map((ids) => el("li", el("small", el("b", long(D.lines[ids[0]].day)), ids[0] === 475 ? w.notes : w.mum), ...ids.map(said)));
      const one = view("ask", q, el("p.reply", ...answer.all), el("ul", ...from));
      const lines = w.call.map(([who, says]) => el("li", el("small", who), el("p", says))), marc = person("Marc Soler", "friend"), call = view("call", el("div.voice", el("i"), el("i"), el("i"), hers(), marc), el("ul", ...lines));
      let asked = false, told = false;
      return [
        () => { show(one); if (!asked) { asked = true; d.later(() => on(q), 200); type(d, typed, w.ask, 1.5, null, 0.4); } },
        () => { show(one); if (!told) { told = true; asked = true; on(q); typed.textContent = w.ask; answer.come(d, () => beats(d, from, 250, 350), 0.3); } },
        () => { show(call); if (!call.done) { call.done = true; beats(d, [lines[0], () => { on(lines[1]); on(marc); }], 700, 1700); } },
      ];
    },

    chats(d, scene) {
      const w = d.words, { view, show } = views(scene);
      const rows = w.last.map(([id, name]) => el("li", person(card(D.lines[id].with) ? D.lines[id].with : name), el("div", el("b", w.called[name] || name), el("p", english(id))), el("small", D.lines[id].app))), list = view("list", el("ul", ...rows));
      const means = Object.keys(w.reads).map((id) => el("li", el("small", el("b", w.called["Mamá"]), long(D.lines[id].day)), said(id), el("div.means", el("small", w.means), el("p", w.reads[id])))), mean = view("mean", el("ul", ...means));
      const moods = w.moods.map(([id, f]) => el("li", feeling(f), said(id), el("small", w.feel[f]))), mood = view("mood", el("ul", ...moods));
      const once = (v, list2, start, gap) => { show(v); if (!v.done) { v.done = true; beats(d, list2, start, gap); } };
      return [() => once(list, rows, 200, 260), () => once(mean, means, 200, 1500), () => once(mood, moods, 300, 700)];
    },

    diary(d, scene) {
      const w = d.words, { view, show } = views(scene), typed = el("span.typed"), before = ["Mamá", "Laia Ferrer", "Hugo Bernard", "Claire Dubois", "Inès Martin", "Jordi Puig"].map((n) => person(n));
      const today = orb([["love", 0.6], ["fear", 0.4]], "today"), row = el("div.days", ...before, today), day = view("day", el("small", w.today), el("p", typed), row), kept = el("small.kept", w.kept);
      day.append(kept);
      const now = view("matters", el("small", w.nowTitle), ...w.now.map((t) => el("p", t)));
      return [
        () => { show(day); if (!day.done) { day.done = true; type(d, typed, w.line1, 2.4, () => d.later(() => { on(today); on(kept); }, 350), 0.5); } },
        () => { show(now); if (!now.done) { now.done = true; beats(d, [...now.children], 250, 700); } },
      ];
    },

    year(d, scene) {
      const w = d.words, Y = D.year, { view, show } = views(scene), most = Y.people[0][1];
      const months = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], days = (lit) => { let n = 0; return el("div.dots", ...months.map((m, i) => el("div", el("small", w.months[i]), ...Array.from({ length: m }, () => { const at = n++; return el(lit(at) ? "i.lit" : "i"); })))); };
      const cover = view("cover", hers(), el("h2", String(Y.of)), el("p", w.cover));
      const rows = Y.people.map(([name, n]) => { const r = el("li", person(name), el("b", w.called[name] || first(name)), el("span", `${n} ${w.messages}`)); r.style.setProperty("--n", (n / most).toFixed(3)); return r; }), who = view("who", el("ul", ...rows));
      const marc = Y.people.find((p) => p[0] === "Marc Soler"), both = view("both", el("div.two", hers(), person("Marc Soler")), el("h2", w.both), el("p", w.days.replace("{n}", Y.together.length)), days((at) => Y.together.includes(at)));
      return [() => show(cover), () => { show(who); if (!who.done) { who.done = true; beats(d, rows, 200, 280); } }, () => show(both)];
    },

    apps(d, scene) {
      const w = d.words, { view, show } = views(scene);
      const cells = Array.from({ length: 35 }, (_, i) => { const n = i - 0, day = n < 1 ? 30 : n > 31 ? n - 31 : n, e = el(n < 1 || n > 31 ? "div.off" : "div", el("b", String(day))), what = n > 0 && n < 32 && w.calendar.on[n]; if (what) e.append(el("span", what)); if (n === 25) e.classList.add("today"); return e; });
      const calendar = view("calendar", el("h2", w.calendar.title), el("div.grid", ...w.calendar.days.map((x) => el("small", x)), ...cells));
      const todo = w.tasks.list.map((t) => el("li", el("i"), t)), tasks = view("tasks", el("h2", w.tasks.title), el("ul", ...todo));
      const trip = view("trip", el("h2", w.trip.title), el("p", w.trip.when), el("div.plan", ...w.trip.plan.map(([day, ...things]) => el("section", el("h3", day), ...things.map((t) => el("p", t))))));
      const typed = el("span.typed"), bars = w.make.runs.map(([day, km]) => { const b = el("div", el("b", `${km} km`), el("i"), el("small", day)); b.style.setProperty("--n", km / 12); return b; }), made = el("div.made", el("h2", w.make.title), el("div.bars", ...bars)), make = view("make", el("p.mine", typed), made);
      return [
        () => show(calendar), () => { show(tasks); if (!tasks.done) { tasks.done = true; beats(d, todo.slice(0, 2), 700, 600); } }, () => show(trip),
        () => { show(make); if (!make.done) { make.done = true; type(d, typed, w.make.ask, 1.4, () => d.later(() => { on(made); beats(d, bars, 300, 160); }, 500), 0.3); } },
      ];
    },
  };

  return { S, el, svg, on, orb, hers, person, feeling, flow, gives, said, english, long, first, CHATS };
})();
