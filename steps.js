// What each step puts on the page, and what comes one after the other. The words are in words.js.
//
// The order is the point: what Alibi is, a proof, how it works in one look, then each part of it. Everything plays by itself; the
// one button goes on. A picture always reads the same way: at the left what goes in, at the right what Alibi makes of it.
//
// A step: { id, lay, enter(d), leave(d), size(d) }. `lay`: "full" (the picture under the words) or "side" (the map beside them).
// `d` is the walk (demo.js): d.map, d.dust, d.words, d.thing (an empty place for this step alone), d.room() and d.side() (where a
// picture goes), d.later and d.tween for whatever moves (a click in the middle takes it all to its end), d.done() when it has
// all played, d.wide (a laptop, not a phone), d.W and d.H.
"use strict";
window.STEPS = (() => {
  const { ease, out, inOut } = window.AlibiMap, D = window.LUCIA;
  const SVG = "http://www.w3.org/2000/svg", MARC = "c|P-1";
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
  const first = (name) => name.split(" ")[0];
  const english = (id) => (window.WORDS.english[id]).replace(/\bI /g, "I\u00a0");   // no line ends in "I"
  const dash = " · ";
  /** "17 Jun 2023" → "17 June 2023". */
  const long = (day) => new Date(day + " 12:00 UTC").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  /** "01:05" → "1:05 a.m." */
  const hour = (at) => { const [h, m] = at.split(":"); return `${h % 12 || 12}:${m} ${h < 12 ? "a.m." : "p.m."}`; };
  /** "477 messages, 2014 to 2026: 52% yours." */
  const counted = (c) => c.counted.replace(/, most in.*$/, "").replace(/\.+$/, "") + ".";

  /** A step's picture, under the words. */
  function board(d, name, ...inside) { const b = el("div.board." + name, ...inside); d.thing.append(b); place(d, b); return b; }
  function place(d, b) { const r = d.room(); put(b, r.x, r.y, r.w, r.h); }
  /** One after the other, each `gap` ms after the one before; with the last, all has played. */
  function beats(d, list, start, gap) { list.forEach((one, i) => d.later(() => { one(); if (i === list.length - 1) d.done(); }, start + i * gap)); }
  const on = (e) => e.classList.add("on");
  /** From one place on the page to another: a thread that draws itself. */
  function thread(d, lines, from, to, kind = "") {
    const p = svg("path", { class: kind });
    lines.append(p);
    const tie = () => {
      const o = lines.getBoundingClientRect(), a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
      const x0 = a.right - o.left + 10, y0 = a.top - o.top + a.height / 2, x1 = b.left - o.left - 14, y1 = b.top - o.top + b.height / 2, m = (x1 - x0) * 0.5;
      p.setAttribute("d", `M${x0} ${y0} C${x0 + m} ${y0} ${x1 - m} ${y1} ${x1} ${y1}`);
    };
    tie();
    const all = p.getTotalLength();
    p.style.strokeDasharray = all;
    d.tween(0.6, (k) => { p.style.strokeDashoffset = all * (1 - inOut(k)); }, () => { p.style.strokeDasharray = "none"; });
    p.tie = tie;
    return p;
  }
  /** Alibi's window round the map: this is the app. Where the map stands in it. */
  function app(d, says) {
    const r = d.side();
    if (!d.wide) return r;
    const foot = says ? 40 : 0, w = put(el("div.window", el("div.tabs", el("i"), el("i"), el("i"), ...["Talk", "Map", "Chats", "Diary", "Apps"].map((t) => el(t === "Map" ? "b" : "span", t))), says && el("p", says)), r.x, r.y, r.w, r.h);
    w.setAttribute("aria-hidden", "true");
    d.thing.append(w);
    return { x: r.x + 6, y: r.y + 42, w: r.w - 12, h: r.h - 48 - foot };
  }
  /** The moments a step calls by name. */
  const moments = (d) => Object.entries(d.words.moments).map(([id, words]) => ["s|" + id, words]);
  /** The orbs of the map, all there, however one came to this step. */
  function ready(d, stage, look) {
    d.map.stage(stage, d.map.arrived() && !d.quick);
    d.map.fade(1);
    if (!d.map.arrived()) d.map.arrive(false);
    if (d.map.risen()) d.map.rise(false);
    d.map.sweep(null);
    d.map.look(look);
  }
  // ───────── what it is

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
      // Messages of hers and of her people's, one after the other, into it.
      const from = d.wide ? [[-3.1, -0.75], [2.15, -1.1], [-2.65, 0.55], [2.5, 0.5], [-2.2, -1.35], [2.9, -0.35]] : [[-0.85, -1.62], [0.62, 1.5], [0.7, -1.5], [-0.75, 1.55]];
      const said = [25685, 25683, 13372, 25686, 524, 522], box = el("div.flying", ...from.map(([x, y], i) => {
        const l = D.lines[said[i]], e = el(l.mine ? "p.mine" : "p.theirs", english(said[i]));
        put(e, o.x + x * o.r, o.y + y * o.r);
        e.style.setProperty("--x", -x * o.r + "px"); e.style.setProperty("--y", -y * o.r + "px"); e.style.animationDelay = `${1.2 + i * 1.7}s`;
        e.style.animationDuration = from.length * 1.7 + "s";
        return e;
      }));
      box.setAttribute("aria-hidden", "true");
      d.thing.replaceChildren(box);
      d.done();
    },
    size(d) { d.quick = true; this.enter(d); },
  };

  // ───────── a proof: one question, two AIs

  const proof = {
    id: "proof",
    enter(d) {
      const w = d.words;
      d.map.fade(0);
      const said = el("p.big", ...w.answer.split(" ").map((x) => el("span.word", x + " ")));
      const lines = [560, 562, 25683].map((id) => { const l = D.lines[id]; return el("li", el("small", `${long(l.day)}, ${(l.mine ? w.to : w.by).toLowerCase()} ${first(l.with)}`), el(l.mine ? "p.mine" : "p.theirs", english(id))); });
      const ask = el("div.ask", el("small", w.asks), el("h2", w.ask)), other = el("div.other", el("h3", w.other), el("p.big", w.cannot));
      const ours = el("div.ours", el("h3", w.ours), said), from = el("div.from", el("small", w.from), el("ul", ...lines));
      this.box = board(d, "proof", ask, other, ours, from);
      const words = [...said.children];
      d.later(() => on(ask), 700);
      d.later(() => on(other), 1900);
      d.later(() => { on(ours); let n = 0; d.tween(d.calm ? 0.01 : words.length * 0.045, (k) => { const to = Math.ceil(k * words.length); while (n < to) on(words[n++]); }, () => { on(from); d.done(); }); }, 3000);
    },
    size(d) { place(d, this.box); },
  };

  // ───────── how it works, in one look

  const how = {
    id: "how",
    enter(d) {
      const w = d.words;
      d.map.hold(null);
      const pictures = [
        el("ul.names", ...["WhatsApp", "Instagram", "Spotify", "Google", "TikTok"].map((n) => el("li", n))),
        el("ul.notes", ...w.notes.map(([n, v]) => el("li", el("small", n), el("span", ...d.dotted(v))))),
        el("div.little"),
      ];
      this.little = pictures[2];
      this.cols = w.steps.map(([name, says], i) => el("section", el("div.picture", pictures[i]), el("h2", el("b", String(i + 1)), name), el("p", says)));
      this.box = board(d, "how", ...this.cols);
      d.map.fade(0, true);
      this.stand(d);
      beats(d, this.cols.map((c, i) => () => { on(c); if (i === 2 && d.wide) d.map.fade(1); }), 700, 1250);
    },
    stand(d) {
      if (!d.wide) return;
      const r = this.little.getBoundingClientRect();
      d.map.mute(true);
      ready(d, { x: r.left - r.width * 0.1, y: r.top - r.height * 0.12, w: r.width * 1.2, h: r.height * 1.2 }, "years");
      d.map.finish();
      if (!this.cols[2].classList.contains("on")) d.map.fade(0, true);
    },
    leave(d) { d.map.mute(false); },
    size(d) { place(d, this.box); this.stand(d); if (!d.wide) d.map.fade(0); },
  };

  // ───────── 1, add

  const add = {
    id: "add",
    enter(d) {
      const w = d.words, most = D.apps[0].n;
      d.map.fade(0);
      // The chats first: they say the most.
      const chats = ["WhatsApp", "Instagram", "Facebook", "Telegram", "Snapchat"];
      this.order = D.apps.map((a, i) => i).sort((a, b) => { const x = chats.indexOf(D.apps[a].name), y = chats.indexOf(D.apps[b].name); return (x < 0 ? 9 : x) - (y < 0 ? 9 : y) || a - b; });
      this.rows = this.order.map((i) => { const a = D.apps[i], r = el("li", el("i"), el("b", a.name), el("small", a.what)); r.app = i; r.size = 5 + 11 * Math.sqrt(a.n / most); return r; });
      this.sum = el("b", "0");
      this.screen = el("div.screen", el("small", w.mac), el("h2", this.sum, " " + w.copied));
      this.box = board(d, "add", el("ul.apps", ...this.rows), el("div.laptop", this.screen, el("div.foot")));
      d.dust.gather(this.places(), false);
      this.got = 0;
      this.rows.forEach((r, j) => d.later(() => this.bring(d, j), 1300 + j * 190));
    },
    places() {
      const all = [];
      for (const r of this.rows) { const b = r.firstChild.getBoundingClientRect(); all[r.app] = { x: b.left + b.width / 2, y: b.top + b.height / 2, r: r.size }; }
      return all;
    },
    bring(d, j) {
      const r = this.rows[j], to = this.screen.getBoundingClientRect();
      r.classList.add("gone");
      const landed = () => { if (d.step !== this) return; on(r); this.sum.textContent = String(++this.got); if (this.got === this.rows.length) d.done(); };
      if (!d.dust.home(r.app, { x: to.left + to.width / 2, y: to.top + to.height * 0.42 }, 12, landed, 0.12)) landed();
    },
    size(d) { place(d, this.box); d.dust.move(this.places()); },
  };

  // ───────── 2, read: a chat at the left, what Alibi writes down at the right

  const read = {
    id: "read",
    enter(d) {
      const w = d.words, mine = D.lines[25685], text = window.WORDS.english[25685];
      d.map.fade(0);
      const mark = (kind, words) => { const m = el("mark." + kind, words); this[kind] = m; return m; };
      const [a, rest] = text.split(w.restsWhat), [b, c] = rest.split(w.restsFeeling);
      const head = el("header", el("div", w.to + " ", mark("who", first(mine.with))), el("div", mark("when", `${long(mine.day)}, ${hour(mine.at)}`)));
      const chat = el("div.chat", el("small", w.chat), head, el("p.mine", a, mark("what", w.restsWhat), b, mark("feeling", w.restsFeeling), c), el("p.theirs", english(25686)));
      const note = (kind, value) => el("li." + kind, el("small", w[kind]), el("b", ...(kind === "feeling" ? [el("i.dot.joy"), value] : [value])));
      const notes = [note("who", first(mine.with)), note("when", long(mine.day)), note("what", w.made), note("feeling", w.felt)];
      this.lines = svg("svg");
      this.box = board(d, "read", this.lines, chat, el("div.found", el("small", w.notes), el("ul", ...notes)));
      this.threads = [];
      beats(d, notes.map((n, i) => () => { const m = [this.who, this.when, this.what, this.feeling][i]; on(m); on(n); if (d.wide) this.threads.push(thread(d, this.lines, m, n, i === 3 ? "joy" : "")); }), 1700, 1300);
    },
    size(d) { place(d, this.box); this.threads.forEach((t) => t.tie()); },
  };

  // ───────── 3, see: the map, part by part

  const map = {
    id: "map", lay: "side",
    enter(d) {
      const rows = d.words.legend.map(([, name, says]) => el("li", el("b", name), el("span", ...d.dotted(says))));
      d.more(el("ul.legend", ...rows));
      d.map.stage(app(d), false);
      d.map.fade(1, true);
      d.map.look("years", 0);
      if (d.map.risen()) d.map.rise(false);
      d.map.sweep(null);
      d.map.arrive(!d.quick);
      d.map.hold("turn");
      d.map.moments(null);
      beats(d, d.words.legend.map(([part], i) => () => { on(rows[i]); d.map.part(part); if (part === "years") d.map.moments(moments(d)); }), d.quick ? 500 : 2700, 2300);
    },
    leave(d) { d.map.part("all"); d.map.moments(null); },
    onPick(d, key) { if (d.isDone) d.map.choose(key || null); },
    size(d) { d.thing.replaceChildren(); d.map.stage(app(d), false); d.map.settle(0); },
  };

  // ───────── see: one person

  const person = {
    id: "person", lay: "side",
    enter(d) {
      const rows = this.write(d, MARC);
      ready(d, app(d, d.words.lit), "years");
      d.map.hold("turn");
      if (d.quick) d.map.finish();
      d.later(() => { d.map.choose(MARC); d.map.moments(moments(d)); }, d.quick ? 0 : 900);
      beats(d, rows.map((r) => () => on(r)), 1900, 650);
    },
    /** What Alibi found of someone: the rows, one under the other. */
    write(d, key) {
      const w = d.words, c = d.map.by.get(key).card, [, n, since] = c.counted?.match(/^([\d,]+) messages?, (\d{4})/) || [], marc = key === MARC;
      const row = (name, ...value) => el("li", el("small", name), el("b", ...value)), felt = ([e]) => { const f = el("span", el("i.dot." + e), e); return f; };
      const mix = c.mix.slice(0, 2), sum = (c.text.match(/^.*?[.!?](?=\s|$)/) || [c.text])[0];
      const rows = [n && row(w.since, since), n && row(w.messages, n), marc && row(w.first, w.both), mix.length && row(w.feelings, w.mostly + " ", felt(mix[0]), ...(mix[1] ? [` ${w.and} `, felt(mix[1])] : [])),
        marc ? row(w.noticed, w.says) : sum && row(w.summary, sum)].filter(Boolean);
      d.more(el("p.example", `${w.example} ${c.title}`), el("ul.facts", ...rows));
      return rows;
    },
    onPick(d, key) {
      const o = key && d.map.by.get(key), host = o?.kind === "arc" ? o.host : o;
      if (host?.kind !== "person") return;
      d.hurry();
      this.write(d, host.key).forEach(on);
      if (!d.wide) d.map.stage(d.side());   // the words above it may have another height now
      const lit = d.thing.querySelector(".window p");
      if (lit) lit.textContent = d.words.lit.replace("Marc", first(host.title));
      d.map.moments(host.key === MARC ? moments(d) : null);
      d.map.choose(host.key);
    },
    leave(d) { d.map.moments(null); },
    size(d) { const lit = d.thing.querySelector(".window p")?.textContent || d.words.lit; d.thing.replaceChildren(); d.map.stage(app(d, lit), false); d.map.settle(0); },
  };

  // ───────── see: a habit. Three nights at the left, what they have in common at the right

  const habit = {
    id: "habit",
    enter(d) {
      const w = d.words;
      d.map.fade(0);
      const nights = [13372, 12467, 524].map((id) => { const l = D.lines[id]; return el("li", el("small", l.day.split(" ").pop() + ", ", el("b", hour(l.at))), el("p.mine", english(id))); });
      const found = el("div.found", el("small", w.found), el("h2", w.says));
      this.lines = svg("svg");
      this.box = board(d, "habit", this.lines, el("div.nights", el("small", w.wrote), el("ul", ...nights)), found);
      this.nights = nights; this.threads = [];
      nights.forEach((n, i) => d.later(() => on(n), 700 + i * 900));
      d.later(() => { nights.forEach((n) => on(n.firstChild)); if (d.wide) this.threads = nights.map((n) => thread(d, this.lines, n.lastChild, found.lastChild)); }, 3600);
      d.later(() => { on(found); d.done(); }, 4300);
    },
    size(d) { place(d, this.box); this.threads.forEach((t) => t.tie()); },
  };

  // ───────── privacy: the same two messages, here and there

  const names = {
    id: "names",
    enter(d) {
      const w = d.words, stand = Object.keys(w.stand).sort((a, b) => b.length - a.length);
      d.map.fade(0);
      const inside = (text) => { const all = []; let rest = text; for (;;) { const hit = stand.map((s) => [rest.indexOf(s), s]).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0] || b[1].length - a[1].length)[0]; if (!hit) return all.concat(rest); all.push(rest.slice(0, hit[0]), el("span.name", el("span", hit[1]), el("span", w.stand[hit[1]]))); rest = rest.slice(hit[0] + hit[1].length); } };
      const side = (kind, title, note) => el(`div.half.${kind}`, el("h3", title), ...[25685, 25684].map((id) => { const l = D.lines[id]; return el("div.sent", el("small", ...inside(`${w.to} ${l.with}`)), el("p.mine", ...inside(english(id)))); }), el("p.note", note));
      this.there = side("there", w.there, w.note);
      this.here = side("here", w.here, w.back);
      this.box = board(d, "names", this.here, el("div.arrow", "→"), this.there);
      d.later(() => on(this.here), 600);
      d.later(() => on(this.there), 1500);
      d.later(() => { this.there.classList.add("hidden"); }, 2600);
      d.later(() => { this.box.classList.add("said"); d.done(); }, 3600);
    },
    size(d) { place(d, this.box); },
  };

  // ───────── ask: Talk, white over the map

  /** Talk, white over the map. `box`: where it stands. */
  function sheet(d, words) {
    const s = el("div", el("h2", words.asks));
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
        d.tween(d.calm ? 0.01 : spans.length * 0.03, (k) => { const to = Math.ceil(k * spans.length); while (words_ < to) spans[words_++].classList.add("in"); }, () => { if (!s.isConnected) return; more.hidden = false; said.querySelector(".n").click(); });
      };
      d.map.look(d.wide ? "years" : "people");
      // What it reads, as it reads it: the day and the person, and that memory lights.
      d.map.trail(units, () => d.later(write, 350), (i) => { const l = D.lines[ids[i]]; reading.append(el("span", `${l.day}${dash}${first(l.with)}`)); });
    };
    list();
    return s;
  }

  // ───────── the end: her whole map, and her questions

  const yours = {
    id: "yours", lay: "side",
    stage(d) { const r = d.side(); return d.wide ? { x: d.W * 0.29, y: 48, w: d.W * 0.71 - 14, h: d.H - 48 - 74 } : { ...r, h: r.h - 40 }; },
    enter(d) {
      const w = d.words;
      d.map.hold("turn");
      d.map.turn(true);
      const tries = el("div.try", el("span", w.tries), ...w.try.map((t) => { const b = el("button", t); b.onclick = () => this.show(d, "c|" + D.cards.find((c) => c.title === t).id); return b; }));
      const her = d.app ? el("button.her", w.fiction) : null;
      if (her) { her.id = "fiction"; her.onclick = () => d.tell("fiction"); }
      d.more(...[tries, el("p.key", ...d.dotted(window.WORDS.steps.map.legend.at(-1)[2])), el("p.small", w.small), her && el("p.small", her, " ", w.fictionNote)].filter(Boolean));
      ready(d, this.stage(d), "years");
      const play = d.calm ? null : el("button", w.play), askIt = d.app || window.WORDS.get ? el("button", w.ask) : null, risen = el("button", d.map.risen() ? w.flat : w.risen);
      risen.onclick = () => { d.map.rise(!d.map.risen()); risen.textContent = d.map.risen() ? w.flat : w.risen; };
      if (play) play.onclick = () => { if (this.playing) this.stop(d); else this.play(d); };
      if (askIt) askIt.onclick = () => this.ask(d);
      this.playButton = play;
      const tools = el("div.switch", play, risen, askIt);   // else asking is the white button
      tools.id = "tools";
      d.thing.append(tools);
      d.done();
    },
    onPick(d, key) { this.stop(d); if (this.sheet) { if (!key) return; this.unask(d); } if (key && key !== "me") this.show(d, key); else { this.shut(d); d.map.reset(); } },
    show(d, key) {
      if (this.sheet) this.unask(d);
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
      const [a, b] = d.map.range(), year = d.words.year;
      let was = 0;
      d.tween(14, (k) => { if (!this.playing) return; const at = a + (b - a) * Math.min(0.9999, k), when = d.map.dateAt(at); d.map.sweep(at); if (when && when.year !== was) { was = when.year; d.title(String(was), "year"); d.say(year[was], true); } }, () => this.stop(d));
    },
    stop(d) { if (!this.playing) return; this.playing = false; this.playButton.textContent = d.words.play; d.map.sweep(null); d.title(d.words.title); d.say(d.words.line, true); },
    ask(d) {
      if (this.sheet) return;
      this.stop(d); this.shut(d);
      const s = (this.sheet = sheet(d, d.words)), x = d.wide ? d.W * 0.5 : 0, y = d.wide ? 72 : d.H * 0.34, shut = el("button.shut", "×");
      put(s, x, y, d.W - x, d.H - y);
      s.style.zIndex = 8;
      s.style.padding = d.wide ? `${Math.max(34, d.H * 0.07)}px ${d.W * 0.05}px 30px` : `22px ${d.edge}px 30px`;
      Object.assign(shut.style, { position: "absolute", right: "14px", top: "10px", width: "44px", height: "44px", fontSize: "24px" });
      shut.setAttribute("aria-label", window.WORDS.frame.close);
      shut.onclick = () => this.unask(d);
      s.append(shut);
      d.thing.append(s);
      document.body.classList.add("asking");
      d.map.reset(); d.map.stage(d.wide ? { x: 0, y: 60, w: d.W * 0.5, h: d.H - 120 } : { x: 0, y: 60, w: d.W, h: d.H * 0.34 - 60 });
      d.map.look("years"); d.map.turn(false);
    },
    unask(d) { this.sheet?.remove(); this.sheet = null; document.body.classList.remove("asking"); document.activeElement?.blur(); d.map.reset(); d.map.stage(this.stage(d)); d.map.look("years"); },
    escape(d) { if (this.sheet) this.unask(d); else if (!document.getElementById("card").hidden) { this.shut(d); d.map.reset(); } else if (this.playing) this.stop(d); else return false; return true; },
    leave(d) { this.playing = false; this.sheet = null; document.getElementById("card").hidden = true; document.body.classList.remove("reading", "asking"); d.map.turn(false); d.map.sweep(null); },
    size(d) { if (this.sheet) this.unask(d); this.shut(d); d.map.reset(); d.map.stage(this.stage(d), false); d.map.settle(0); },
  };

  return [hello, proof, how, add, read, map, person, habit, names, yours];
})();
