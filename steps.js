// What each step puts on the page, and what comes one after the other. The words are in words.js.
//
// The order is the point: what Alibi is worth to you, a proof, what it finds (your people, what repeats, how it felt), and only then how. Everything plays by itself; the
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
  function app(d) {
    const r = d.side();
    if (!d.wide) return r;
    const w = put(el("div.window", el("div.tabs", el("i"), el("i"), el("i"), ...["Talk", "Map", "Chats", "Diary", "Apps"].map((t) => el(t === "Map" ? "b" : "span", t)))), r.x, r.y, r.w, r.h);
    w.setAttribute("aria-hidden", "true");
    d.thing.append(w);
    return { x: r.x + 6, y: r.y + 42, w: r.w - 12, h: r.h - 48 };
  }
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
      const lines = [12718, 12717, 25685, 554, 555, 12783], box = el("div.flying", ...from.map(([x, y], i) => {
        const e = said(lines[i]);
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

  /** A message of hers or of someone's, as a chat shows it. */
  const said = (id) => el(D.lines[id].mine ? "p.mine" : "p.theirs", english(id));

  // ───────── a proof: a question about herself, two AIs

  const proof = {
    id: "proof",
    enter(d) {
      const w = d.words;
      d.map.fade(0);
      const answer = el("p.big", ...w.answer.split(" ").map((x) => el("span.word", x + " ")));
      const from = [[12717, 12718], [475], [12783, 12784]].map((ids) => el("li", el("small", `${long(D.lines[ids[0]].day)}, ${ids[0] === 475 ? w.notes : w.mum}`), ...ids.map(said)));
      const ask = el("div.ask", el("small", w.asks), el("h2", w.ask)), other = el("div.other", el("h3", w.other), el("p.big", w.cannot));
      const ours = el("div.ours", el("h3", w.ours), answer), proofs = el("div.from", el("small", w.from), el("ul", ...from));
      this.box = board(d, "proof", ask, other, ours, proofs);
      const words = [...answer.children];
      d.later(() => on(ask), 700);
      d.later(() => on(other), 1900);
      d.later(() => { on(ours); let n = 0; d.tween(d.calm ? 0.01 : words.length * 0.045, (k) => { const to = Math.ceil(k * words.length); while (n < to) on(words[n++]); }, () => { on(proofs); d.done(); }); }, 3000);
    },
    size(d) { place(d, this.box); },
  };

  // ───────── her people: what goes on between her and each

  const people = {
    id: "people", lay: "side",
    enter(d) {
      const rows = this.write(d, "c|P-7");
      d.map.people(true);
      ready(d, app(d), "close");
      d.map.hold("turn");
      if (d.quick) d.map.finish();
      d.later(() => d.map.says(d.words.says, d.words.called), 900);
      beats(d, rows.map((r) => () => on(r)), 2200, 900);
    },
    /** What Alibi found between her and someone: for her mum, the same question and answer, four times. */
    write(d, key) {
      const w = d.words, c = d.map.by.get(key).card, mum = c.id === "P-7", n = c.counted?.match(/^([\d,]+) messages?, (\d{4}) to (\d{4})/);
      const rows = mum ? [el("li", el("b", w.found)), el("li", said(12676), said(12677)), el("li", el("small", w.times), ...[12676, 12680, 12693, 12717].map((id) => el("span.day", long(D.lines[id].day))))]
        : [el("li", el("b", d.words.says[c.title]?.join(" ") || "")), el("li", el("small", (c.text.match(/^.*?[.!?](?=\s|$)/) || [c.text])[0])), n && el("li", el("small", `${n[1]} ${w.messages}, ${n[2]} ${w.until} ${n[3]}`))].filter(Boolean);
      d.more(el("p.example", `${w.example} ${mum ? w.mum : first(c.title)}`), el("ul.facts", ...rows));
      return rows;
    },
    onPick(d, key) {
      const o = key && d.map.by.get(key), host = o?.kind === "arc" ? o.host : o;
      if (host?.kind !== "person") return;
      d.hurry();
      this.write(d, host.key).forEach(on);
      if (!d.wide) d.map.stage(d.side());   // the words above it may have another height now
    },
    leave(d) { d.map.says(null); d.map.people(false); },
    size(d) { d.thing.replaceChildren(); d.map.stage(app(d), false); d.map.settle(0); },
  };

  // ───────── what repeats: two people at the left, what they have in common at the right

  const repeat = {
    id: "repeat",
    enter(d) {
      const w = d.words;
      d.map.fade(0);
      const twice = [[13319, 13318], [554, 555]].map((ids) => { const l = D.lines[ids[0]]; return el("li", el("small", el("b", first(l.with)), `, ${long(l.day)}`), ...ids.map(said)); });
      const found = el("div.found", el("small", w.found), el("h2", w.says));
      this.lines = svg("svg");
      this.box = board(d, "habit", this.lines, el("div.nights", el("ul", ...twice)), found);
      this.threads = [];
      twice.forEach((n, i) => d.later(() => on(n), 700 + i * 1500));
      d.later(() => { if (d.wide) this.threads = twice.map((n) => thread(d, this.lines, n.children[1], found.lastChild)); }, 3900);
      d.later(() => { on(found); d.done(); }, 4600);
    },
    size(d) { place(d, this.box); this.threads.forEach((t) => t.tie()); },
  };

  // ───────── how it felt: what makes her happy, what tires her

  const felt = {
    id: "felt",
    enter(d) {
      const w = d.words;
      d.map.fade(0);
      const one = ([what, id]) => el("li", el("h2", what), el("small", long(D.lines[id].day)), said(id));
      const sides = [["joy", w.happy, w.gives], ["sadness", w.tired, w.takes]].map(([e, name, list]) => el("section", el("h3", el("i.dot." + e), name), el("ul", ...list.map(one))));
      this.box = board(d, "both", ...sides);
      beats(d, [...this.box.querySelectorAll("li")].map((li, i) => () => { on(li); if (i % 2 === 0) on(li.closest("section")); }), 700, 900);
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
        el("ul.names", ...w.apps.map((n) => el("li", n))),
        el("div.little"),
        el("div.talk", el("p.mine", w.asks), el("p.theirs", w.says)),
      ];
      this.little = pictures[1];
      this.cols = w.steps.map(([name, says], i) => el("section", el("div.picture", pictures[i]), el("h2", el("b", String(i + 1)), name), el("p", says)));
      this.box = board(d, "how", ...this.cols);
      d.map.fade(0, true);
      this.stand(d);
      beats(d, this.cols.map((c, i) => () => { on(c); if (i === 1 && d.wide) d.map.fade(1); }), 700, 1250);
    },
    stand(d) {
      if (!d.wide) return;
      const r = this.little.getBoundingClientRect();
      d.map.mute(true);
      ready(d, { x: r.left - r.width * 0.1, y: r.top - r.height * 0.12, w: r.width * 1.2, h: r.height * 1.2 }, "years");
      d.map.finish();
      if (!this.cols[1].classList.contains("on")) d.map.fade(0, true);
    },
    leave(d) { d.map.mute(false); },
    size(d) { place(d, this.box); this.stand(d); if (!d.wide) d.map.fade(0); },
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
      d.more(...[tries, el("p.key", ...d.dotted(d.words.key)), el("p.small", w.small), her && el("p.small", her, " ", w.fictionNote)].filter(Boolean));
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

  return [hello, proof, people, repeat, felt, how, names, yours];
})();
