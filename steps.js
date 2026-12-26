// What comes one after the other, and where it stands. The words are in words.js, the drawings in scenes.js.
//
// The order is the point: what Alibi is for, how it works in one look, then each part of it with what one does there; then privacy, and
// her life to try. Everything is drawn: the live map (map.js), orbs, words and messages. No picture of the app's screens.
//
// A step: { id, lay, enter(d), leave(d), size(d) }. `lay`: "full" (the drawing under the words) or "side" (beside them). `free`: one
// click always goes on, whatever still plays.
// `d` is the walk (demo.js): d.map, d.words, d.thing (an empty place for this step alone), d.room() and d.side() (where a drawing
// goes), d.later and d.tween for whatever moves, d.done() when it has all played, d.wide (a laptop, not a phone), d.W and d.H.
"use strict";
window.STEPS = (() => {
  const D = window.LUCIA, { S, el, on, flow, gives, first, english, CHATS } = window.SCENES;
  const put = (e, x, y, w, h) => { e.style.left = x + "px"; e.style.top = y + "px"; if (w != null) e.style.width = w + "px"; if (h != null) e.style.height = h + "px"; return e; };
  const dash = " · ";
  /** "477 messages, 2014 to 2026: 52% yours." */
  const counted = (c) => c.counted.replace(/, most in.*$/, "").replace(/\.+$/, "") + ".";

  /** A step's picture, under the words. */
  function board(d, name, ...inside) { const b = el("div.board." + name, ...inside); d.thing.append(b); place(d, b); return b; }
  function place(d, b) { const r = d.room(); put(b, r.x, r.y, r.w, r.h); }
  /** One after the other, each `gap` ms after the one before; with the last, all has played. */
  function beats(d, list, start, gap) { list.forEach((one, i) => d.later(() => { one(); if (i === list.length - 1) d.done(); }, start + i * gap)); }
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
    d.map.says(d.wide || d.H > 720 ? w.says : {}, w.called);   // a small one, for the names alone
    ready(d, stage, "close");
  }
  /** The whole map, risen, turning slowly, without a word on it. */
  function whole(d, stage, moving) {
    d.map.people(false); d.map.says(null); d.map.sweep(null); d.map.mute(true);
    d.map.stage(stage, false);
    if (!d.map.risen()) { d.map.rise(true, 0); d.map.finish(); }
    d.map.look("all", 0);
    if (moving) d.map.arrive(true); else if (!d.map.arrived()) d.map.arrive(false);
    d.map.fade(1, true);
    d.map.turn(true);
  }

  // ───────── what it is for: the words, and a whole life beside them

  const hello = {
    id: "hello", free: true,
    where: (d) => (d.wide ? { x: d.W * 0.36, y: -d.H * 0.22, w: d.W * 0.74, h: d.H * 1.36 } : { x: -d.W * 0.16, y: 36, w: d.W * 1.32, h: d.sayTop() - 40 }),
    enter(d) { whole(d, this.where(d), !d.quick); d.done(); d.clock(3200); },
    size(d) { d.map.stage(this.where(d), false); d.map.settle(0); },
    leave(d) { d.map.turn(false); d.map.mute(false); },
  };

  // ───────── how it works, in one look

  const how = {
    id: "how", free: true,
    enter(d) {
      const w = d.words, talk = el("div.bubbles", el("p.mine", w.ask), el("p.theirs", w.answer)), into = flow(d.wide ? ["WhatsApp", "Spotify", "Google", "Instagram", "Netflix", "Telegram"] : ["Spotify", "Google", "WhatsApp"], false);
      into.light();
      this.slot = el("div.slot");
      this.cols = w.steps.map(([name, says], i) => el("section", el("div.art", [into.box, this.slot, talk][i]), el("h2", el("b", String(i + 1)), name), el("p", says)));
      this.box = board(d, "how", ...this.cols);
      this.stand(d);
      beats(d, this.cols.map((c, i) => () => { on(c); if (i === 1) d.map.fade(1); }), 500, 1700);
      d.clock(6200);
    },
    stand(d) {
      const r = this.slot.getBoundingClientRect();
      whole(d, { x: r.left - r.width * 0.1, y: r.top - r.height * 0.25, w: r.width * 1.2, h: r.height * 1.5 }, false);
      if (!this.cols[1].classList.contains("on")) d.map.fade(0, true);
    },
    size(d) { place(d, this.box); this.stand(d); },
    leave(d) { d.map.turn(false); d.map.mute(false); },
  };

  // ───────── each part of Alibi: at the left what one does there, one thing after the other; at the right each of them, drawn

  /** `stay`: how long each point takes to be seen, in ms, the last one's too: then the button is whole. `build(d, scene)`: a function for each point (scenes.js). */
  function part(id, stay, build = S[id]) {
    return {
      id, lay: "side", free: true,
      where: (d) => {
        if (!d.wide) { const y = Math.round(document.getElementById("say").getBoundingClientRect().bottom) + 14; return { x: 22, y, w: d.W - 44, h: d.foot() - 16 - y }; }
        const x = Math.round(document.getElementById("say").getBoundingClientRect().right + d.W * 0.055), y = Math.max(78, d.H * 0.09);
        return { x, y, w: d.W - x - Math.max(40, d.W * 0.045), h: d.H - y - Math.max(48, d.H * 0.08) };
      },
      enter(d) {
        d.map.fade(0);
        this.points = d.words.points.map((p, i) => { const b = el("button", p); b.onclick = () => { this.turns.forEach((t) => t.cancel()); this.go(d, i); d.clock(stay[i]); };   // a point clicked stays
           return el("li", b); });
        d.more(el("ul.points", ...this.points));
        this.scene = el("div.scene");
        d.thing.append(this.scene);
        this.stand(d);
        this.show = build.call(this, d, this.scene);
        this.go(d, 0);
        let at = 0;
        this.turns = this.show.slice(1).map((_, i) => { at += stay[i]; return d.later(() => this.go(d, i + 1), at, true); });
        d.clock(stay.reduce((a, b) => a + b, 0));
        d.done();
      },
      stand(d) { const r = this.where(d); put(this.scene, r.x, r.y, r.w, r.h); return r; },
      go(d, i) {
        const p = this.points[i];
        // Its line fills in the time it takes; those before it are whole.
        this.points.forEach((x, n) => { x.classList.remove("now"); x.classList.toggle("seen", n < i); });
        p.style.setProperty("--time", stay[i] + "ms"); void p.offsetWidth; p.classList.add("now");
        this.now = i; this.show[i](d);
      },
      size(d) { this.stand(d); this.again?.(d); },
      leave(d) { d.map.mute(false); d.map.turn(false); d.map.people(false); d.map.says(null); d.map.part("all"); this.again = null; },
    };
  }

  const connect = part("connect", [4600, 4200]);
  const people = part("people", [7600, 6400]);
  const you = part("you", [6200, 7600, 5200, 5600]);
  const talk = part("talk", [3000, 9000, 5600]);
  const chats = part("chats", [4800, 7200, 5200]);
  const diary = part("diary", [5400, 5000]);
  const year = part("year", [3000, 4400, 4600]);
  const apps = part("apps", [3400, 3200, 4200, 4800]);

  /** The map itself: her people, then the years round them, then all that stands outside, then risen. */
  const map = part("map", [4200, 4200, 4600, 4600], function (d) {
    const far = d.wide ? [] : d.stepWords("yours").far, up = (on) => { if (d.map.risen() !== on) d.map.rise(on); }, box = () => { const r = this.where(d); return d.wide ? { x: r.x - 30, y: 60, w: r.w + 60, h: d.H - 100 } : { x: 0, y: r.y - 6, w: d.W, h: r.h + 12 }; };
    d.map.says(null); d.map.sweep(null); d.map.people(false); d.map.mute(false); d.map.turn(false);
    if (d.map.risen()) { d.map.rise(false, 0); d.map.finish(); }
    d.map.stage(box(), false);
    if (!d.map.arrived()) d.map.arrive(false);
    d.map.look("close", 0); d.map.finish(); d.map.fade(1);
    const high = () => { const b = box(); return d.wide ? { ...b, y: b.y - b.h * 0.2, h: b.h * 1.4 } : b; };   // risen it is flatter: it may come nearer
    this.again = () => { d.map.stage(d.map.risen() ? high() : box(), false); d.map.settle(0); };
    const look = (name, lit) => () => { d.map.turn(false); up(false); d.map.stage(box()); d.map.people(name === "close", far); d.map.look(name, 1.3); d.map.part(lit); };
    d.map.people(true, far);
    return [look("close", "people"), look("years", "years"), look("all", "outside"), () => { d.map.people(false); d.map.part("all"); d.map.stage(high()); d.map.look("all", 1.3); up(true); d.map.turn(true); }];
  });

  /** Her map on a phone, then a question asked there. */
  const phone = part("phone", [4200, 6000], function (d, scene) {
    const w = d.words, chat = el("div.chat", ...w.talk.map(([who, says]) => el(who ? "p.mine" : "p.theirs", says))), frame = el("div.phone", chat), glass = () => { const r = frame.getBoundingClientRect(); return { x: r.left + 6, y: r.top + r.height * 0.1, w: r.width - 12, h: r.height * 0.8 }; };
    scene.append(frame);
    d.map.says(null); d.map.sweep(null); d.map.mute(false); d.map.people(true, w.far); d.map.says({}, w.called); d.map.part("all");
    if (d.map.risen()) { d.map.rise(false, 0); d.map.finish(); }
    if (!d.map.arrived()) d.map.arrive(false);
    this.again = () => { d.map.stage(glass(), false); d.map.look("inner", 0); d.map.finish(); };
    this.again();
    d.map.fade(1);
    return [() => { frame.classList.remove("asks"); d.map.fade(1); }, () => { frame.classList.add("asks"); d.map.fade(0); beats(d, [...chat.children].map((c) => () => on(c)), 350, 900); }];
  });

  // ───────── privacy: the same two messages, here and there

  const names = {
    id: "names", free: true,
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
      d.clock(6400);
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
    stage(d) { const r = d.side(); return d.wide ? { x: d.W * 0.29, y: 48, w: d.W * 0.71 - 14, h: d.H - 48 - 74 } : { ...r, y: r.y + 22, h: r.h - 62 }; },
    enter(d) {
      const w = d.words;
      d.map.hold("turn");
      d.map.turn(true);
      const tries = el("div.try", el("span", w.tries), ...w.try.map((t) => { const b = el("button", t); b.onclick = () => this.show(d, "c|" + D.cards.find((c) => c.title === t).id); return b; }));
      const her = d.app ? el("button.her", w.fiction) : null;
      if (her) { her.id = "fiction"; her.onclick = () => d.tell("fiction"); }
      d.more(...[tries, el("p.key", ...d.dotted(d.words.key)), el("p.small", w.small), her && el("p.small", her, " ", w.fictionNote)].filter(Boolean));
      herPeople(d, this.stage(d));
      const play = d.calm ? null : el("button", w.play), askIt = el("button.pill", w.ask), risen = el("button", d.map.risen() ? w.flat : w.risen);
      risen.onclick = () => {
        d.map.rise(!d.map.risen()); risen.textContent = d.map.risen() ? w.flat : w.risen;
        // Risen, a phone has room for the names alone.
        const p = d.words; if (!this.playing) d.map.says(d.map.risen() && !d.wide ? null : d.wide || d.H > 720 ? p.says : {}, p.called);
      };
      if (play) play.onclick = () => { if (this.playing) this.stop(d); else this.play(d); };
      if (askIt) askIt.onclick = () => this.ask(d);
      this.playButton = play;
      const tools = el("div.switch", play, risen, askIt);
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

  // ───────── the last: where the apps came in, all of this comes out, and the orb is whoever looks

  const end = {
    id: "end", free: true,
    where: (d) => (d.wide ? { x: d.W * 0.42, y: d.H * 0.1, w: d.W * 0.545, h: d.H * 0.8 } : { x: 14, y: 66, w: d.W - 28, h: d.sayTop() - 66 - 26 }),
    enter(d) {
      const w = d.words, steps = window.WORDS.steps, g = gives(w.you, Object.entries(w.gives).map(([id, says]) => [id, steps[id].tab, says]), (id) => d.go(id));
      d.map.fade(0);
      this.scene = el("div.scene", g.box);
      d.thing.append(this.scene);
      this.size(d);
      beats(d, g.all, 700, 320);
      d.clock(700 + 320 * g.all.length + 900);
    },
    size(d) { const r = this.where(d); put(this.scene, r.x, r.y, r.w, r.h); },
  };

  return [hello, how, connect, map, people, you, talk, chats, diary, year, apps, phone, names, yours, end];
})();
