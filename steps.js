// What each step shows, and what comes one after the other. The words are in words.js.
//
// The order is the point: what Alibi is, how it works in one look, then each part of it, in the app itself, with what one does there;
// then privacy, and her life to try. The window (show.js) stays from one step to the next: only what is in it changes.
//
// A step: { id, lay, enter(d), leave(d), size(d) }. `lay`: "full" (the picture under the words) or "side" (beside them). `window`: it
// shows Alibi's window. `free`: one click always goes on, whatever still plays.
// `d` is the walk (demo.js): d.map, d.show, d.words, d.thing (an empty place for this step alone), d.room() and d.side() (where a
// picture goes), d.later and d.tween for whatever moves, d.done() when it has all played, d.wide (a laptop, not a phone), d.W and d.H.
"use strict";
window.STEPS = (() => {
  const D = window.LUCIA;
  /** An element: el("p.when", "words", …children). */
  function el(what, ...inside) {
    const [tag, ...names] = what.split("."), e = document.createElement(tag || "div");
    if (tag === "button") e.type = "button";
    if (names.length) e.className = names.join(" ");
    e.append(...inside.filter((x) => x != null));
    return e;
  }
  const put = (e, x, y, w, h) => { e.style.left = x + "px"; e.style.top = y + "px"; if (w != null) e.style.width = w + "px"; if (h != null) e.style.height = h + "px"; return e; };
  const first = (name) => name.split(" ")[0];
  const english = (id) => (window.WORDS.english[id]).replace(/\bI /g, "I\u00a0");   // no line ends in "I"
  const dash = " · ";
  /** "17 Jun 2023" → "17 June 2023". */
  const long = (day) => new Date(day + " 12:00 UTC").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  /** "477 messages, 2014 to 2026: 52% yours." */
  const counted = (c) => c.counted.replace(/, most in.*$/, "").replace(/\.+$/, "") + ".";

  /** A step's picture, under the words. */
  function board(d, name, ...inside) { const b = el("div.board." + name, ...inside); d.thing.append(b); place(d, b); return b; }
  function place(d, b) { const r = d.room(); put(b, r.x, r.y, r.w, r.h); }
  /** One after the other, each `gap` ms after the one before; with the last, all has played. */
  function beats(d, list, start, gap) { list.forEach((one, i) => d.later(() => { one(); if (i === list.length - 1) d.done(); }, start + i * gap)); }
  const on = (e) => e.classList.add("on");
  /** The orbs of the map, all there, however one came to this step. */
  function ready(d, stage, look) {
    d.map.stage(stage, d.map.arrived() && !d.quick);
    d.map.fade(1);
    if (!d.map.arrived()) d.map.arrive(false);
    if (d.map.risen()) d.map.rise(false);
    d.map.sweep(null);
    d.map.look(look);
  }
  /** Her people alone, and under each what goes on between them. */
  function herPeople(d, stage) {
    const w = d.stepWords("yours");
    d.map.people(true, d.wide ? [] : w.far);   // a phone has no room for everyone's words
    d.map.says(w.says, w.called);
    ready(d, stage, "close");
  }
  /** A message of hers or of someone's, as a chat shows it. */
  const said = (id) => el(D.lines[id].mine ? "p.mine" : "p.theirs", english(id));

  // ───────── what it is: the words, and the app

  const hello = {
    id: "hello", window: true, free: true,
    where: (d) => { if (!d.wide) return { x: 12, y: 64, w: d.W - 24, h: d.sayTop() - 64 - 22 }; const x = Math.round(d.W * 0.43), w = d.W - x - 32, h = Math.round(w / 1.62) + 44; return { x, y: Math.round((d.H - h) / 2), w, h }; },
    enter(d) {
      d.map.fade(0, true);
      d.show.place(this.where(d), !d.wide);
      d.show.view({ pic: "map3d", at: [0.5, 0.42, 1], tab: "Map" }, true);
      window.AlibiShow.bring(["connect", "map", "person"]);
      d.done();
    },
    size(d) { d.show.place(this.where(d), !d.wide); },
  };

  // ───────── how it works, in one look

  const how = {
    id: "how",
    enter(d) {
      const w = d.words, shots = [["connect", [0.72, 0.4, 1.45]], ["map3d", [0.5, 0.42, 1.1]], ["person", [0.7, 0.55, 1.35]]], frames = shots.map(() => el("div.shot"));
      d.map.fade(0);
      this.cols = w.steps.map(([name, says], i) => el("section", frames[i], el("div", el("h2", el("b", String(i + 1)), name), el("p", says))));
      this.box = board(d, "how", ...this.cols);
      this.aims = shots.map(([pic, at], i) => window.AlibiShow.still(frames[i], pic, at));
      beats(d, this.cols.map((c) => () => on(c)), 500, 900);
    },
    size(d) { place(d, this.box); this.aims.forEach((again) => again()); },
  };

  // ───────── each part of the app: at the left what one does there, at the right the app doing it

  /** A point is shown by `pic` and `at` (show.js), or `node`, made once. `play(d, quick)` moves what is in it. */
  function part(id, views, more = {}) {
    return {
      id, lay: "side", window: !more.phones, free: true,
      where: (d) => {
        if (!d.wide) { const y = Math.round(document.getElementById("say").getBoundingClientRect().bottom) + 12; return { x: 12, y, w: d.W - 24, h: d.foot() - 14 - y }; }
        const say = document.getElementById("say").getBoundingClientRect(), x = Math.round(say.right + Math.min(56, d.W * 0.032)), w = d.W - x - 32, h = Math.min(Math.round(w / 1.75) + 44, d.H - 150);
        return { x, y: Math.max(84, Math.round((d.H - h) / 2) - 6), w, h };
      },
      enter(d) {
        d.map.fade(0);
        this.nodes = {};
        this.points = d.words.points.map((p, i) => { const b = el("button", p); b.onclick = () => { d.still(); this.go(d, i); }; return el("li", b); });
        d.more(el("ul.points", ...this.points));
        this.lay2(d);
        this.go(d, 0);
        const stay = more.stay || [];
        let at = 0;
        views.slice(1).forEach((v, i) => { at += stay[i] || 3600; d.later(() => this.go(d, i + 1), at); });
        d.done();
        window.AlibiShow.bring(views.filter((v) => v.pic).map((v) => v.pic));
      },
      lay2(d) { const r = this.where(d); document.body.style.setProperty("--y", r.y + "px"); if (more.phones) this.phones(d, r); else d.show.place(r, !d.wide); },
      go(d, i) {
        this.points.forEach((p, n) => { p.classList.toggle("now", n === i); if (n <= i) p.classList.add("on"); });
        this.now = i;
        const v = views[i];
        if (more.phones) return this.hands?.forEach((h, n) => h.classList.toggle("now", n === i));
        if (v.make) this.nodes[v.make] = this.nodes[v.make] || MAKE[v.make](d);
        d.show.view(v.make ? { ...v, node: this.nodes[v.make].node } : v, d.calm);
        if (v.make) this.nodes[v.make].go?.(d, v.step || 0);
      },
      phones(d, r) {
        this.hands = this.hands?.[0].isConnected ? this.hands : views.map((v) => { const i = el("img"); i.src = `app-${v.pic}.webp`; i.alt = ""; const h = el("div.phone", i); d.thing.append(h); return h; });
        const n = d.wide ? 2 : 1, h = Math.min(r.h + (d.wide ? 60 : 0), d.H - (d.wide ? 130 : 0)), w = Math.min(Math.round(h * 0.4506), (r.w - 40) / n), H = Math.round(w / 0.4506), gap = d.wide ? Math.round(w * 0.22) : 0, x0 = r.x + (r.w - n * w - (n - 1) * gap) / 2, y0 = d.wide ? Math.round((d.H - H) / 2) + 14 : r.y;
        this.hands.forEach((e, i) => put(e, d.wide ? x0 + i * (w + gap) : x0, y0, w, d.wide ? H : Math.min(H, r.h)));
      },
      size(d) { this.lay2(d); },
      leave() { document.body.style.removeProperty("--y"); },
    };
  }

  /** What the page draws in the window itself: `node`, and `go(d, step)`. */
  const MAKE = {
    /** What came in, app by app. */
    brought(d) {
      const w = d.words;
      return { node: el("div.sheet.brought", el("h3", w.brought), el("ul", ...D.apps.map((a) => el("li", el("b", a.name), el("span", a.what))))) };
    },
    /** Talk: the question is typed, sent and answered. */
    talk(d) {
      const w = d.words, q = el("p.q", w.ask), words = w.answer.split(" ").map((x) => el("span", x + " ")), typed = el("span.typed");
      const from = el("ul", ...[[12717, 12718], [475], [12783, 12784]].map((ids) => el("li", el("small", `${long(D.lines[ids[0]].day)}, ${ids[0] === 475 ? w.notes : w.mum}`), ...ids.map(said))));
      const answer = el("div.a", el("small.by", w.alibi), el("p", ...words), el("small.from", w.from), from), field = el("div.field", el("div.box", typed), el("div.send", w.send));
      const node = el("div.sheet.talk", el("div.turns", q, answer), field);
      typed.dataset.empty = w.field;
      let asked = false, answered = false;
      const send = () => { asked = true; typed.textContent = ""; q.classList.add("on"); };
      return {
        node,
        go(d, step) {
          if (step === 0 && !asked) d.tween(d.calm ? 0.01 : 1.5, (k) => { if (!asked) typed.textContent = w.ask.slice(0, Math.round(k * w.ask.length)); }, () => d.later(send, 350), 0.5);
          if (step === 1) {
            if (!asked) send();
            if (answered) return;
            answered = true;
            on(answer);
            let n = 0;
            d.tween(d.calm ? 0.01 : words.length * 0.05, (k) => { const to = Math.ceil(k * words.length); while (n < to) on(words[n++]); }, () => node.classList.add("all"), 0.4);
          }
        },
      };
    },
    /** A chat, and under a message what it means. */
    lines(d) {
      const w = d.words, means = [];
      const one = (id) => { const l = D.lines[id], m = w.reads[id] && el("div.means", el("small", w.means), el("p", w.reads[id])); if (m) means.push(m); return [el("small.day", long(l.day)), said(id), m]; };
      const node = el("div.sheet.chat", el("header", el("i", w.with[0]), el("b", w.with), el("span", "WhatsApp")), el("div.turns", ...[...one(12847), said(12848), ...one(12849)].filter(Boolean)));
      return { node, go(d) { means.forEach((m, i) => d.later(() => on(m), 700 + i * 1100)); } };
    },
  };

  const CARD = [0.7, 0.68, 1.55], CARD_PHONE = [0.8075, 0.68, 0.375];
  const connect = part("connect", [
    { pic: "connect", at: [0.68, 0.42, 1.3], phone: [0.7725, 0.42, 0.375] },
    { make: "brought" },
  ]);
  const map = part("map", [
    { pic: "map", at: [0.5, 0.47, 2.5], phone: [0.5, 0.47, 0.3], tab: "Map" },
    { pic: "map", at: [0.5, 0.49, 1.45], phone: [0.5, 0.49, 0.43], tab: "Map" },
    { pic: "map", at: [0.5, 0.5, 1], tab: "Map" },
    { pic: "map3d", at: [0.5, 0.5, 1], tab: "Map" },
  ]);
  const people = part("people", [
    { pic: "person", at: CARD, phone: CARD_PHONE, tab: "Map" },
    { pic: "person", at: [0.34, 0.5, 1.5], phone: [0.37, 0.54, 0.38], tab: "Map" },
  ], { stay: [5200] });
  const you = part("you", [
    { pic: "owner", at: CARD, phone: CARD_PHONE, tab: "Map" },
    { pic: "alone", at: [0.7, 0.36, 1.55], phone: [0.8075, 0.36, 0.375], tab: "Map" },
    { pic: "alone", at: [0.7, 0.9, 1.55], phone: [0.8075, 0.9, 0.375], tab: "Map" },
    { pic: "joy", at: [0.8, 0.26, 1.75], phone: [0.843, 0.3, 0.315], tab: "Map" },
  ], { stay: [5000, 5000, 3200] });
  const talk = part("talk", [
    { make: "talk", step: 0, tab: "Talk" },
    { make: "talk", step: 1, tab: "Talk" },
    { pic: "call", at: [0.42, 0.62, 1.2], phone: [0.4, 0.8, 0.42], tab: "Map" },
  ], { stay: [2900, 7000] });
  const chats = part("chats", [
    { pic: "chats", at: [0.2, 0.4, 1.3], phone: [0.2, 0.4, 0.42], tab: "Chats" },
    { make: "lines", tab: "Chats" },
    { pic: "chats", at: [0.8, 0.3, 1.45], phone: [0.82, 0.3, 0.37], tab: "Chats" },
  ], { stay: [3600, 5600] });
  const diary = part("diary", [
    { pic: "days", at: [0.47, 0.1, 1.2], phone: [0.44, 0.3, 0.565], white: true, tab: "Apps" },
    { pic: "diary", at: [0.55, 0.3, 1.25], phone: [0.54, 0.3, 0.68], white: true, tab: "Apps" },
  ]);
  const year = part("year", [
    { pic: "year1", at: [0.5, 0.55, 1.2], phone: [0.5, 0.5, 0.4] },
    { pic: "year2", at: [0.5, 0.62, 1.3], phone: [0.5, 0.6, 0.4] },
    { pic: "year3", at: [0.5, 0.55, 1.2], phone: [0.5, 0.55, 0.4] },
  ], { stay: [2600, 3800] });
  const apps = part("apps", [
    { pic: "agenda", at: [0.5, 0.5, 1], phone: [0.24, 0.4, 0.5], white: true, tab: "Apps" },
    { pic: "tasks", at: [0.5, 0.45, 1], phone: [0.5, 0.35, 0.46], white: true, tab: "Apps" },
    { pic: "trip", at: [0.5, 0.45, 1], phone: [0.31, 0.4, 0.58], white: true, tab: "Apps" },
    { pic: "apps", at: [0.36, 0.6, 1.25], phone: [0.26, 0.5, 0.48], white: true, tab: "Apps" },
  ], { stay: [2800, 2800, 2800] });
  const phone = part("phone", [{ pic: "phone-map" }, { pic: "phone-chats" }], { phones: true });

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
      d.more(...[tries, el("p.key", ...d.dotted(d.words.key)), el("p.small", w.small), her && el("p.small", her, " ", w.fictionNote)].filter(Boolean));
      herPeople(d, this.stage(d));
      const play = d.calm ? null : el("button", w.play), askIt = d.app || window.WORDS.get ? el("button", w.ask) : null, risen = el("button", d.map.risen() ? w.flat : w.risen);
      risen.onclick = () => {
        d.map.rise(!d.map.risen()); risen.textContent = d.map.risen() ? w.flat : w.risen;
        // Risen, a phone has room for the names alone.
        const p = d.words; if (!this.playing) d.map.says(d.map.risen() && !d.wide ? null : p.says, p.called);
      };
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
      d.map.light([key]);
      document.body.classList.add("reading");
    },
    shut(d) { document.getElementById("card").hidden = true; document.body.classList.remove("reading"); d.map.stage(this.stage(d)); },
    play(d) {
      this.shut(d); d.map.reset(); d.map.turn(false);
      this.playing = true;
      d.map.people(false); d.map.says(null); d.map.look("years");
      this.playButton.textContent = d.words.stop;
      const [a, b] = d.map.range(), year = d.words.year;
      let was = 0;
      d.tween(14, (k) => { if (!this.playing) return; const at = a + (b - a) * Math.min(0.9999, k), when = d.map.dateAt(at); d.map.sweep(at); if (when && when.year !== was) { was = when.year; d.title(String(was), "year"); d.say(year[was], true); } }, () => this.stop(d));
    },
    stop(d) { if (!this.playing) return; this.playing = false; this.playButton.textContent = d.words.play; d.map.sweep(null); herPeople(d, this.stage(d)); d.title(d.words.title); d.say(d.words.line, true); },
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
      d.map.look("close"); d.map.turn(false);
    },
    unask(d) { this.sheet?.remove(); this.sheet = null; document.body.classList.remove("asking"); document.activeElement?.blur(); d.map.reset(); d.map.stage(this.stage(d)); d.map.look("close"); },
    escape(d) { if (this.sheet) this.unask(d); else if (!document.getElementById("card").hidden) { this.shut(d); d.map.reset(); } else if (this.playing) this.stop(d); else return false; return true; },
    leave(d) { d.map.people(false); d.map.says(null); this.playing = false; this.sheet = null; document.getElementById("card").hidden = true; document.body.classList.remove("reading", "asking"); d.map.turn(false); d.map.sweep(null); },
    size(d) { if (this.sheet) this.unask(d); this.shut(d); d.map.reset(); d.map.stage(this.stage(d), false); d.map.settle(0); },
  };

  return [hello, how, connect, map, people, you, talk, chats, diary, year, apps, phone, names, yours];
})();
