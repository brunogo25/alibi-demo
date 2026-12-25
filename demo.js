// The walk: one step at a time, forward and back, and what they all share (the title, the button, the ticks, the keys).
//
//   → Enter Space   the thing to do, then the next step      ←   the step before      0 to 9   that step      End   the free map
//   P               hides the button and the frame (for a picture)                    Esc      closes what is open
//   #bias           opens a step at once          ?words   a small arrow turns a title's other versions
//
// Whatever moves was started by `tween` or `later`: a click in the middle of a movement takes it to its end first, so
// nothing waits and nothing queues.
//
// In the Mac app `window.ALIBI_APP` is true before this runs: the page then says each step's `app` words, and speaks to the app
// with three words (`demo` message handler): "close", "fiction" (her life in the app), "map" (the person's own).
"use strict";
(() => {
  const STEPS = window.STEPS, W = window.WORDS, app = window.ALIBI_APP === true, $ = (id) => document.getElementById(id);
  const SECONDS = [10, 25, 22, 20, 25, 28, 38, 32, 22, 0];
  const still = matchMedia("(prefers-reduced-motion: reduce)"), narrow = matchMedia("(max-width: 760px), (max-aspect-ratio: 1/1)"), editing = new URLSearchParams(location.search).has("words");
  const words = (w) => (app && w.app ? { ...w, ...w.app } : w), frame = words(W.frame);
  const tell = (what) => window.webkit?.messageHandlers?.demo?.postMessage(what);
  const variant = {};
  /** A finger taps, a pointer clicks. */
  const dotted = (t) => t.split(/(•\w+)/).map((p) => { if (p[0] !== "•") return p; const s = document.createElement("span"); s.className = "felt " + p.slice(1); s.textContent = p.slice(1); return s; });
  const finger = matchMedia("(hover: none)"), said = (t) => (finger.matches ? t.replace(/\bClick\b/g, "Tap").replace(/\bclick\b/g, "tap") : t);
  const running = new Set();
  let index = -1;

  const d = {
    app, tell, map: null, dust: null, thing: $("thing"), step: null, words: null, isDone: false, acting: false, quick: false,
    get W() { return innerWidth; }, get H() { return innerHeight; }, get wide() { return !narrow.matches; }, get edge() { return innerWidth > 760 ? 44 : 22; }, get calm() { return still.matches; },
    stepWords: (id) => words(W.steps[id]),
    /** Where the words begin, on the page: on a phone the map stands above them. */
    sayTop: () => { const top = $("say").getBoundingClientRect().top; return d.wide ? top : Math.max(innerHeight * 0.5, Math.min(innerHeight * 0.64, top - 10)); },
    /** The same, by the words that are there now. */
    free: () => $("say").getBoundingClientRect().top - 14,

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
    later(what, ms) { const one = { finish() { if (!running.delete(one)) return; clearTimeout(timer); what(); } }, timer = setTimeout(() => one.finish(), d.calm ? Math.min(ms, 60) : ms); running.add(one); return one; },
    /** What a click in the middle does besides (the map's own walk, which is not a tween). */
    onHurry(what) { d.hurried = what; },
    moving: () => running.size > 0 || d.map.busy() || d.dust.busy(),
    hurry() {
      const h = d.hurried;
      d.hurried = null;
      // What ends may start something else: that ends too, a few times over.
      for (let i = 0; i < 12 && running.size; i++) [...running].forEach((r) => r.finish());
      if (h && !d.isDone) { h(); for (let i = 0; i < 6 && running.size; i++) [...running].forEach((r) => r.finish()); }
      d.dust.finish(); d.map.finish();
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
    hint(kind, x, y) { const h = $("hint"); h.className = kind && !d.calm ? kind : ""; if (kind) { h.style.left = x + "px"; h.style.top = y + "px"; } },
    /** The thing is done: the line says what came of it, the button names what comes next. */
    done(silent) {
      if (d.isDone) return;
      d.isDone = true; d.acting = false;
      d.hint();
      if (!silent && d.words.done) d.say(d.words.done);
      label();
    },
    again() { go(index, true); },
  };
  window.demo = d;

  function label() {
    const w = d.words, last = index === STEPS.length - 1, b = $("next");
    b.textContent = last ? (app ? frame.close : W.getLabel) : d.isDone ? w.next : w.act || w.next;
    b.hidden = last && !app && !W.get;
    $("back").textContent = last ? frame.again : frame.back;
    $("back").hidden = index === 0;
    if (last && app) { b.textContent = window.ALIBI_MAP ? w.map : frame.close; }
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

  function clear() { for (const r of running) { running.delete(r); } d.hurried = null; }

  function go(to, quick = false) {
    to = Math.max(0, Math.min(STEPS.length - 1, to));
    const from = STEPS[index]?.id, step = STEPS[to];
    if (d.step) { clear(); d.map.finish(); d.step.leave?.(d); }
    d.map.pulse(null); d.map.hold(null); d.hint(); tip(null);
    // Only a step from the one before it is a passage; from anywhere else the step is simply there.
    d.quick = quick || to !== index + 1 || d.calm;
    index = to; d.step = step; d.words = words(W.steps[step.id]); d.isDone = false; d.acting = false;
    if (d.quick || (step.id !== "apps" && step.id !== "map")) d.dust.clear();
    document.body.dataset.step = step.id;
    $("thing").replaceChildren();
    $("more").replaceChildren();
    delete $("title").dataset.text;
    d.title(d.words.title);
    d.say(d.words.line);
    $("line").firstChild.style.animationDelay = "240ms";
    label();
    [...$("ticks").children].forEach((t, i) => t.classList.toggle("on", i <= to));
    const left = SECONDS.slice(to).reduce((a, b) => a + b, 0);
    $("left").textContent = left > 45 ? `${Math.max(1, Math.round(left / 60))} ${frame.left}` : left ? frame.soon : "";
    $("skip").hidden = to === STEPS.length - 1 && !app;
    $("skip").textContent = to === STEPS.length - 1 ? frame.close : frame.skip;
    step.enter(d, d.quick ? null : from);
    if (location.hash.slice(1) !== step.id) history.replaceState(null, "", "#" + step.id);
  }

  /** The button, and the keys that stand for it: ends what moves, does the thing, goes on. */
  function next() {
    if (index === STEPS.length - 1) { if (app) tell(window.ALIBI_MAP ? "map" : "close"); else if (W.get) location.href = W.get; return; }
    if (d.isDone) { d.hurry(); return go(index + 1); }
    if (d.acting) { d.hurry(); return; }
    if (d.moving()) d.hurry();
    if (d.isDone) return go(index + 1);
    d.acting = true;
    if (d.step.act(d)) d.acting = false;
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
    const list = STEPS.map((s) => s.id), at = list.indexOf(location.hash.slice(1));
    $("who").textContent = frame.who;
    $("upright").textContent = frame.upright;
    $("ticks").replaceChildren(...STEPS.map(() => document.createElement("i")));
    d.map = window.AlibiMap.mount($("map"), window.LUCIA, {
      onPick: (key) => d.step.onPick?.(d, key), onTurn: (by) => d.step.onTurn?.(d, by), onBeam: (a, down, up) => d.step.onBeam?.(d, a, down, up), onHover: tip,
    });
    d.dust = window.AlibiDust.mount($("dust"), window.LUCIA.apps);
    go(Math.max(0, at), at > 0);
    addEventListener("hashchange", () => { const i = list.indexOf(location.hash.slice(1)); if (i >= 0 && i !== index) go(i, true); });
  };
  // The second click of a double click is not another: it would do the next step's thing before anyone has seen it.
  let clicked = 0;
  $("next").onclick = (e) => { const now = performance.now(); if (e.detail > 1 && now - clicked < 400) return; clicked = now; next(); };
  $("back").onclick = () => (index === STEPS.length - 1 ? go(0) : go(index - 1));
  $("skip").onclick = () => (index === STEPS.length - 1 ? tell("close") : go(STEPS.length - 1));
  $("home").onclick = (e) => { e.preventDefault(); go(0); };
  addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const on = document.activeElement;
    if (e.repeat) { if (/^Arrow|^Page/.test(e.key)) e.preventDefault(); return; }   // a key held down is one key
    if (e.key === "ArrowRight" || e.key === "PageDown" || ((e.key === "Enter" || e.key === " ") && (!on || on === document.body))) { e.preventDefault(); next(); }
    else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); if (index) go(index - 1); }
    else if (e.key === "End") go(STEPS.length - 1);
    else if (e.key === "Home") go(0);
    else if (/^[0-9]$/.test(e.key)) go(Number(e.key));
    else if (e.key === "p" || e.key === "P") document.body.classList.toggle("quiet");
    else if (e.key === "Escape") { if (!d.step.escape?.(d) && app) tell("close"); }
  });
  let sized = 0;
  addEventListener("resize", () => { clearTimeout(sized); sized = setTimeout(() => { if (!d.step) return; d.hurry(); fit(); d.step.size?.(d); }, 120); });
  start();
})();
