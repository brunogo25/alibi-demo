// The walk: one step at a time, forward and back, and what they all share (the title, the button, the ticks, the keys).
//
//   → Enter Space   goes on      ←   the step before      0 to 9   that step
//   End   the last one      P   hides the button and the frame (for a picture)      Esc   closes what is open
//   #talk           opens a step at once          ?words   a small arrow turns a title's other versions
//
// The button fills as a step is told, and its arrow moves when all of it has been: then one can go on without missing a thing.
// The list at the top is everything Alibi does, always in sight: a word there opens it.
// Everything on a step plays by itself: nobody has to find what to click. Whatever moves was started by `tween` or `later`: a click
// in the middle takes it all to its end, so nothing waits and nothing queues.
//
// In the Mac app `window.ALIBI_APP` is true before this runs: the page then says each step's `app` words, and speaks to the app
// with three words (`demo` message handler): "close", "fiction" (her life in the app), "map" (the person's own).
"use strict";
(() => {
  const STEPS = window.STEPS, W = window.WORDS, app = window.ALIBI_APP === true, $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)"), narrow = matchMedia("(max-width: 760px), (max-aspect-ratio: 1/1)"), editing = new URLSearchParams(location.search).has("words");
  const words = (w) => (app && w.app ? { ...w, ...w.app } : w), frame = words(W.frame);
  const tell = (what) => window.webkit?.messageHandlers?.demo?.postMessage(what);
  const variant = {};
  /** A finger taps, a pointer clicks. */
  const dotted = (t) => t.split(/(•\w+)/).map((p) => { if (p[0] !== "•") return p; const s = document.createElement("span"); s.className = "felt " + p.slice(1).toLowerCase(); s.textContent = p.slice(1); return s; });
  const finger = matchMedia("(hover: none)"), said = (t) => (finger.matches ? t.replace(/\bClick\b/g, "Tap").replace(/\bclick\b/g, "tap") : t);
  const running = new Set();
  let index = -1, over = null, timed = false;

  const d = {
    app, tell, map: null, thing: $("thing"), step: null, words: null, isDone: false, quick: false,
    get W() { return innerWidth; }, get H() { return innerHeight; }, get wide() { return !narrow.matches; }, get edge() { return innerWidth > 760 ? 44 : 22; }, get calm() { return still.matches; },
    /** Where a step's picture goes: under the words, over the button. */
    room() { const say = $("say").getBoundingClientRect(), x = say.left, y = say.bottom + (d.wide ? Math.min(56, innerHeight * 0.05) : 14); return { x, y, w: innerWidth - 2 * x, h: d.foot() - (d.wide ? 34 : 14) - y }; },
    /** Where the map goes beside the words; on a phone, under them. */
    side() { const x = Math.round(innerWidth * 0.365), y = d.wide ? 84 : $("say").getBoundingClientRect().bottom + 6; return d.wide ? { x, y, w: innerWidth - x - $("say").getBoundingClientRect().left, h: innerHeight - y - 40 } : { x: 0, y, w: innerWidth, h: d.foot() - 10 - y }; },
    stepWords: (id) => words(W.steps[id]),
    sayTop: () => $("say").getBoundingClientRect().top,
    foot: () => $("bar").getBoundingClientRect().top,
    dotted,
    /** To a step, by its name. */
    go: (id) => go(STEPS.findIndex((s) => s.id === id), true),

    // ── what moves
    tween(seconds, each, end, wait = 0) {
      const t0 = performance.now() + wait * 1000, one = { finish() { if (!running.delete(one)) return; each(1); end?.(); } };
      running.add(one);
      each(0);
      const tick = () => {
        if (!running.has(one)) return;
        const k = d.calm ? 1 : (performance.now() - t0) / (seconds * 1000);
        if (k >= 1) return one.finish();
        if (k > 0) each(k);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      return one;
    },
    /** `always`: at its own time even with less motion: a pause to read, not a movement. */
    later(what, ms, always = false) { const one = { finish() { if (!running.delete(one)) return; clearTimeout(timer); what(); }, cancel() { running.delete(one); clearTimeout(timer); } }, timer = setTimeout(() => one.finish(), d.calm && !always ? Math.min(ms, 60) : ms); running.add(one); return one; },
    /** How long what is on the page takes to be seen: the button fills in that time. Whole, with its arrow moving, nothing is left to see. */
    clock(ms) {
      const b = $("next"), end = () => { if (running.size) over = d.later(end, 120, true); else document.body.classList.add("ready"); };
      over?.cancel();
      timed = true;
      document.body.classList.remove("ready");
      b.style.setProperty("--time", ms + "ms");
      b.classList.remove("filling"); void b.offsetWidth; b.classList.add("filling");
      over = d.later(end, ms, true);
    },
    moving: () => running.size > 0 || d.map.busy(),
    hurry() {
      // What ends may start something else: that ends too, a few times over.
      for (let i = 0; i < 12 && running.size; i++) [...running].forEach((r) => r.finish());
      d.map.finish();
      // What the page itself moves gets there too.
      for (const a of document.getAnimations()) if (Number.isFinite(a.effect.getComputedTiming().endTime)) a.finish();
    },

    // ── the words
    title(t, kind = "") {
      const h = $("title"), text = Array.isArray(t) ? t[variant[d.step.id] || 0] : t;
      if (h.dataset.text === text) return;
      h.dataset.text = text;
      h.className = kind;
      h.setAttribute("aria-label", text);
      // A sentence a line, when each has room for itself; else the browser breaks them.
      let n = 0;
      h.replaceChildren(...text.replace(/([.?!]) /g, "$1\n").split("\n").map((sentence) => {
        const line = document.createElement("span");
        line.className = "sentence";
        sentence.split(" ").forEach((w, i, all) => { const s = document.createElement("span"); s.className = "w"; s.textContent = w + (i < all.length - 1 ? " " : ""); s.style.animationDelay = `${n++ * 45}ms`; line.append(s, document.createElement("wbr")); });
        return line;
      }));
      fit();
      if (editing && Array.isArray(t) && t.length > 1) {
        const b = document.createElement("button");
        b.type = "button"; b.className = "turn-words"; b.textContent = "↻ " + ((variant[d.step.id] || 0) + 1);
        b.onclick = () => { variant[d.step.id] = ((variant[d.step.id] || 0) + 1) % t.length; d.title(t); };
        h.append(b);
      }
    },
    say(text, quick) { const s = document.createElement("span"); s.replaceChildren(...dotted(said(text))); s.style.animationDelay = quick ? "0ms" : "120ms"; $("line").replaceChildren(s); },
    more(...what) { what.forEach((e, i) => { e.style.animationDelay = `${260 + i * 80}ms`; }); $("more").replaceChildren(...what); },
    /** All of this step has played. */
    done() { d.isDone = true; },
  };
  window.demo = d;

  function label() {
    const w = d.words, last = index === STEPS.length - 1, b = $("next");
    // At the end: in the app, one's own map opens; with an address, Alibi can be had; else, from the start.
    b.lastChild.textContent = !last ? w.next : app ? (window.ALIBI_MAP ? w.map : frame.close) : W.get ? W.getLabel : frame.again;
    b.classList.toggle("last", last);
    $("back").textContent = frame.back;
    $("back").hidden = index === 0;
  }

  /** A line a sentence: a little smaller when that is all it takes, else each broken on its own. */
  function fit() {
    const h = $("title"), lines = [...h.querySelectorAll(".sentence")];
    h.classList.remove("lines", "wrap");
    h.style.fontSize = "";
    if (lines.length < 2) return;
    h.classList.add("lines");
    const k = (h.clientWidth - 1) / Math.max(...lines.map((l) => l.scrollWidth));
    if (k < 0.93) h.classList.add("wrap"); else if (k < 1) h.style.fontSize = `${Math.floor(parseFloat(getComputedStyle(h).fontSize) * k * 10) / 10}px`;
  }

  function clear() { for (const r of running) { running.delete(r); } }

  function go(to, quick = false) {
    to = Math.max(0, Math.min(STEPS.length - 1, to));
    const was = index, step = STEPS[to];
    if (d.step) { clear(); d.map.finish(); d.step.leave?.(d); }
    d.map.hold(null); tip(null);
    // Only a step from the one before it is a passage; from anywhere else the step is simply there.
    d.quick = quick || to !== index + 1 || d.calm;
    index = to; d.step = step; d.words = words(W.steps[step.id]); d.isDone = false;
    document.body.dataset.step = step.id;
    document.body.dataset.lay = step.lay || "full";
    $("thing").replaceChildren();
    $("more").replaceChildren();
    delete $("title").dataset.text;
    $("part").textContent = d.words.part || "";
    d.title(d.words.title);
    d.say(d.words.line);
    $("line").firstChild.style.animationDelay = "240ms";
    label();
    [...$("ticks").children].forEach((t, i) => t.classList.toggle("on", i <= to));
    [...$("index").children].forEach((t) => { const on = t.dataset.step === step.id; t.classList.toggle("on", on); if (on) t.setAttribute("aria-current", "step"); else t.removeAttribute("aria-current"); });
    $("skip").hidden = to === STEPS.length - 1 && !app;
    $("skip").textContent = to === STEPS.length - 1 ? frame.close : frame.skip;
    timed = false;
    step.enter(d);
    // Nothing plays here: the button is whole at once.
    if (!timed) { $("next").classList.remove("filling"); document.body.classList.add("ready"); }
    // Back to a step that was seen: it is all there.
    if (to < was && !step.free) d.hurry();
    if (location.hash.slice(1) !== step.id) history.replaceState(null, "", "#" + step.id);
  }

  /** The button, and the keys that stand for it: on, whatever still plays. */
  function next() {
    if (index === STEPS.length - 1) { if (app) tell(window.ALIBI_MAP ? "map" : "close"); else if (W.get) location.href = W.get; else go(0); return; }
    if (!d.step.free) d.hurry();
    go(index + 1);
  }

  // ── the pointer
  function tip(o, at) {
    const t = $("tip"), arrow = o && d.wide && o.kind !== "me" && !(o.kind === "person" && o.sr > 20);
    t.classList.toggle("on", !!arrow);
    if (!arrow) return;
    if (t.textContent !== o.title) t.textContent = o.title;
    const w = t.offsetWidth;
    t.style.transform = `translate(${Math.round(at.x + 16 + w > innerWidth - 12 ? at.x - w - 14 : at.x + 16)}px, ${Math.round(at.y - 30)}px)`;
  }

  // ── begin
  const start = () => {
    document.body.classList.toggle("in-app", app);
    const list = STEPS.map((s) => s.id), at = list.indexOf(location.hash.slice(1));
    $("who").textContent = frame.who;
    $("upright").textContent = frame.upright;
    $("ticks").replaceChildren(...STEPS.map(() => document.createElement("i")));
    $("index").replaceChildren(...STEPS.filter((s) => W.steps[s.id].tab).map((s) => { const b = document.createElement("button"); b.type = "button"; b.dataset.step = s.id; b.textContent = W.steps[s.id].tab; b.onclick = () => go(list.indexOf(s.id), true); return b; }));
    d.map = window.AlibiMap.mount($("map"), window.LUCIA, {
      onPick: (key) => d.step.onPick?.(d, key), onHover: tip,
    });
    go(Math.max(0, at), at > 0);
    addEventListener("hashchange", () => { const i = list.indexOf(location.hash.slice(1)); if (i >= 0 && i !== index) go(i, true); });
  };
  // The second click of a double click is not another: it would do the next step's thing before anyone has seen it.
  let clicked = 0;
  $("next").onclick = (e) => { const now = performance.now(); if (e.detail > 1 && now - clicked < 400) return; clicked = now; next(); };
  $("back").onclick = () => go(index - 1);
  $("skip").onclick = () => (index === STEPS.length - 1 ? tell("close") : go(STEPS.length - 1));
  $("home").onclick = (e) => { e.preventDefault(); go(0); };
  addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const on = document.activeElement;
    if (e.repeat) { if (/^Arrow|^Page|^Enter$/.test(e.key)) e.preventDefault(); return; }   // a key held down is one key
    if (e.key === "ArrowRight" || e.key === "PageDown" || ((e.key === "Enter" || e.key === " ") && (!on || on === document.body))) { e.preventDefault(); next(); }
    else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); if (index) go(index - 1); }
    else if (e.key === "End") go(STEPS.length - 1);
    else if (e.key === "Home") go(0);
    else if (/^[0-9]$/.test(e.key)) go(Number(e.key));
    else if (e.key === "p" || e.key === "P") document.body.classList.toggle("quiet");
    else if (e.key === "Escape") { if (!d.step.escape?.(d) && app) tell("close"); }
  });
  let sized = 0;
  addEventListener("resize", () => { clearTimeout(sized); sized = setTimeout(() => { if (!d.step) return; if (!d.step.free) d.hurry(); fit(); d.step.size?.(d); }, 120); });
  start();
})();
