// ── Back and Home, the same on every page ───────────────
// One thin gold capsule at the top left of each page: a chevron (one step back),
// a small star, and a house (the home page, through the greater black hole).
// Change it here, and in "Back and Home" in style.css, and it changes everywhere.
// A page's own Back button keeps its job; it is only dressed the same (dressBack).
// On a phone, sliding a finger to the right does what Back does, and so does the
// phone's own back gesture.

const NAV_ICONS = {
  back: "M14.2 5.6 7.8 12l6.4 6.4",
  home: "M4.2 11.4 12 4.6l7.8 6.8M6.6 9.8V19.2h3.9v-5.1h3v5.1h3.9V9.8",
};
const navIcon = (d) => `<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function dressBack(back) {
  back.className = "nav-back";
  back.type = "button";
  back.innerHTML = navIcon(NAV_ICONS.back);
  back.setAttribute("aria-label", "Back");
  back.title = "Back";
  return back;
}
function homeButton() {
  const b = el("button", "nav-home");
  b.type = "button";
  b.innerHTML = navIcon(NAV_ICONS.home);
  b.setAttribute("aria-label", "Home");
  b.title = "Home";
  b.addEventListener("click", () => returnHome(b));
  return b;
}
// The capsule, round a page's own Back button.
function pageNav(back) {
  const nav = el("span", "page-nav"), star = el("i");
  star.setAttribute("aria-hidden", "true");
  nav.append(dressBack(back), star, homeButton());
  return nav;
}
// The pages written in index.html.
["tarotBack", "backBtn", "browseBack", "historyBack", "dataBack", "themedBack", "ownBack", "skyBack", "dreamsBack"].forEach((id) => {
  const back = $(id), at = document.createComment("");
  back.replaceWith(at);
  at.replaceWith(pageNav(back));
});

async function returnHome(btn) {
  if (swapping || swallowing) return;
  if (!$("dreams").hidden) await leaveDreams();   // (a dream being written is kept)
  // (The Tarot page is the home screen itself, so there's nothing for the hole to swallow.)
  if (btn.closest("#home")) { homeFront(); return; }
  swallowHome(btn);
}

// ── Going back by hand ──────────────────────────────────
// What "back" presses now: in the window or page in front, or null on the home page.
function backNow() {
  const front = (sel) => [...document.querySelectorAll(sel)].filter((n) => n.getClientRects().length && !n.classList.contains("closing"))
    .sort((a, b) => (+b.style.zIndex || 0) - (+a.style.zIndex || 0))[0];
  const over = front("body > .overlay:not([hidden])");
  if (over) return over;   // (a tap beside a window closes it)
  const page = front("body > .sheet:not([hidden])") || ($("table").hidden ? $("home") : $("table"));
  return [...page.querySelectorAll(".nav-back")].find((b) => b.getClientRects().length && getComputedStyle(b).visibility !== "hidden") || null;
}
let wentBack = -1e9;
function goBack() {
  if (swapping || swallowing || performance.now() - wentBack < 600) return;
  const b = backNow();
  if (!b) return;
  wentBack = performance.now();
  b.click();
}

// Sliding right. It may begin anywhere, except where sliding means something else
// (a row that scrolls sideways, a slider, words being typed) and on the pages where it
// turns to another card or part, or could end a reading by accident: there, only from the left edge.
const SLIDE = { edge: 32, far: 80, flick: 45 };
if (LITE) {
  const mark = el("div", "slide-back");
  mark.innerHTML = navIcon(NAV_ICONS.back);
  mark.setAttribute("aria-hidden", "true");
  document.body.append(mark);
  let s = null;
  const taken = (n, page) => {
    for (; n && n !== page; n = n.parentElement) {
      if (n.matches("input, textarea, select")) return true;
      if (n.scrollWidth > n.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(n).overflowX)) return true;
    }
    return false;
  };
  const show = (pull, y) => {
    mark.classList.toggle("on", pull > 0);
    mark.classList.toggle("armed", pull >= 1);
    if (y !== undefined) mark.style.top = `${y}px`;
    mark.style.transform = `translate(${(Math.min(1, pull) * 58 - 52).toFixed(1)}px, -50%)`;
  };
  const drop = () => { if (s?.on) show(0); s = null; };
  addEventListener("touchstart", (e) => {
    drop();
    if (e.touches.length !== 1 || swapping || swallowing) return;
    const t = e.touches[0], edge = t.clientX <= SLIDE.edge, page = e.target.closest?.(".sheet, .screen"), b = backNow();
    if (!page || !b || !page.contains(b)) return;
    if (!edge && (page.matches(".screen, .sideways") || taken(e.target, page))) return;
    s = { x: t.clientX, y: t.clientY, at: performance.now(), on: false, dx: 0 };
  }, { passive: true, capture: true });
  addEventListener("touchmove", (e) => {
    if (!s) return;
    if (e.touches.length !== 1) { drop(); return; }
    const t = e.touches[0], dx = t.clientX - s.x, dy = t.clientY - s.y;
    if (!s.on) {
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx) * 0.6 || dx < -12) { s = null; return; }
      if (dx < 14) return;
      s.on = true;
    }
    s.dx = dx;
    show(Math.max(0, dx) / SLIDE.far, s.y);
  }, { passive: true, capture: true });
  addEventListener("touchend", () => {
    if (!s) return;
    const go = s.on && (s.dx >= SLIDE.far || (s.dx >= SLIDE.flick && performance.now() - s.at < 260));
    drop();
    if (go) goBack();
  }, { passive: true, capture: true });
  addEventListener("touchcancel", drop, { passive: true, capture: true });

  // The phone's own back gesture or button: while a page is open there's one step of
  // history for it to take, so it goes back a page and doesn't leave the app.
  let step = false, mine = false, timer = 0;
  const keepStep = () => {
    if (swallowing || swapping) { soon(); return; }
    const open = !!backNow();
    if (open && !step) { history.pushState({ page: 1 }, ""); step = true; }
    else if (!open && step) { step = false; mine = true; history.back(); }
  };
  const soon = () => { clearTimeout(timer); timer = setTimeout(keepStep, 900); };   // (once the page has come or gone)
  addEventListener("click", soon, true);
  addEventListener("popstate", () => {
    if (mine) { mine = false; return; }
    step = false;
    goBack();
    soon();
  });
}

// ── Holding a finger down ───────────────────────────────
// Nothing is selected and no menu of the phone's comes up (see the end of style.css),
// except in the boxes you type in.
let lastTouch = false;
addEventListener("pointerdown", (e) => { lastTouch = e.pointerType !== "mouse"; }, true);
addEventListener("contextmenu", (e) => { if (lastTouch && !e.target.closest?.("input, textarea, [contenteditable]")) e.preventDefault(); });
