// Alibi's window, as it is: pictures of the Mac app on Lucía's life (app-*.webp), and a camera over them. The frame, the dots and
// the bar are drawn here, so that the window stays while what is in it changes.
//
//   const show = AlibiShow(element, words)
//   show.place({x, y, w, h})       where the window stands
//   show.view({ pic: "map", at: [x, y, zoom], tab: "Map" }, quick)     that picture, that part of it in the middle
//   show.view({ node: element, tab: "Talk" }, quick)                    something the page draws itself, in the window
//   show.off()                     no window
//   AlibiShow.still(element, pic, at)     a picture alone, cut to its element
//
// `at`: a point of the picture (0 to 1) and how much nearer than "all of it, cut to the window". On a phone, `phone` instead: a point, and
// how much of the picture's width is seen, so that a column of words is there whole. `white`: under the picture the page goes on, white.
"use strict";
window.AlibiShow = (() => {
  const BAR = 44, BAR_SMALL = 34, SIZES = { joy: [2360, 1108], map: [2360, 1357], map3d: [2360, 1357], connect: [2360, 1357] };
  const size = (pic) => SIZES[pic] || [2360, 1348];
  const div = (cls) => { const e = document.createElement("div"); if (cls) e.className = cls; return e; };
  /** The picture so that `at` is in the middle of w by h, and no edge of it shows (`white`: but its foot). */
  function aim(img, pic, at, w, h, wide = 0, white = false) {
    const [W, H] = size(pic), cover = Math.max(w / W, h / H), s = wide ? Math.max(w / (wide * W), white ? 0 : cover) : cover * (at[2] || 1), keep = (v, room) => Math.min(0, Math.max(room, v));
    img.style.transform = `translate(${keep(w / 2 - at[0] * W * s, w - W * s)}px, ${H * s < h ? 0 : keep(h / 2 - at[1] * H * s, h - H * s)}px) scale(${s})`;
  }
  function picture(pic) { const i = new Image(...size(pic)); i.alt = ""; i.decoding = "async"; i.src = `app-${pic}.webp`; i.draggable = false; return i; }

  function mount(root, words) {
    const win = div("window"), head = div("tabs"), body = div("inside"), pill = div("pill"), mark = document.createElement("b");
    let rect = null, now = null, view = null, narrow = false;
    mark.className = "name"; mark.textContent = "Alibi";
    head.append(document.createElement("i"), document.createElement("i"), document.createElement("i"), mark, pill);
    const tabs = words.bar.map((t) => { const s = document.createElement("span"); s.textContent = t; pill.append(s); return s; });
    win.append(head, body);
    win.setAttribute("aria-hidden", "true");
    root.append(win);
    const inside = () => [rect.w - 2, rect.h - (narrow ? BAR_SMALL : BAR) - 2];
    const point = () => { if (view?.pic) aim(now.firstChild, view.pic, (narrow && view.phone) || view.at || [0.5, 0.5, 1], ...inside(), narrow && view.phone ? view.phone[2] : 0, view.white); };
    return {
      place(r, small) {
        rect = r; narrow = small;
        Object.assign(win.style, { left: r.x + "px", top: r.y + "px", width: r.w + "px", height: r.h + "px" });
        win.classList.toggle("small", !!small);
        root.classList.add("still"); point(); void root.offsetWidth; root.classList.remove("still");
      },
      view(v, quick) {
        const same = view && now?.isConnected && (v.pic ? v.pic === view.pic : v.node === view.node);
        view = v;
        root.classList.add("on");
        tabs.forEach((t) => t.classList.toggle("on", t.textContent === v.tab));
        pill.hidden = !v.tab;
        if (!same) {
          const was = now;
          now = div(v.white ? "view white" : "view");
          now.append(v.pic ? picture(v.pic) : v.node);
          root.classList.toggle("still", !!quick);
          point();
          body.append(now);
          void now.offsetWidth;
          now.classList.add("on");
          for (const e of [...body.children]) if (e !== now) setTimeout(() => e.remove(), quick || e !== was ? 0 : 700);
          root.classList.remove("still");
        } else { root.classList.toggle("still", !!quick); point(); void root.offsetWidth; root.classList.remove("still"); }
      },
      off() { root.classList.remove("on"); view = now = null; body.replaceChildren(); },
      on: () => root.classList.contains("on"),
      seen: () => view,
    };
  }
  /** A picture alone in its element, which has a size already. */
  mount.still = (e, pic, at) => { const i = picture(pic); e.replaceChildren(i); aim(i, pic, at, e.clientWidth, e.clientHeight); return () => aim(i, pic, at, e.clientWidth, e.clientHeight); };
  /** So that they are there when their turn comes. */
  mount.bring = (pics) => pics.forEach((p) => { new Image().src = `app-${p}.webp`; });
  return mount;
})();
