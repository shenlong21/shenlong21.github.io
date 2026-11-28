const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Dateline & year
const today = new Date();
const dateline = document.getElementById("dateline");
dateline.textContent = today.toLocaleDateString("en-GB", {
  weekday: "long", year: "numeric", month: "long", day: "numeric",
});
dateline.dateTime = today.toISOString().slice(0, 10);
document.getElementById("year").textContent = today.getFullYear();

const nav = document.querySelector(".sections");

// On narrow screens the nav scrolls sideways; keep the current page in view
const active = nav.querySelector("[aria-current]");
// wait for the web fonts, which change the width of every link
document.fonts.ready.then(() => {
  if (active && nav.scrollWidth > nav.clientWidth) {
    nav.scrollLeft = active.offsetLeft - nav.clientWidth / 2 + active.offsetWidth / 2;
  }
});

// Move through the paper: swipe on a touch screen, or use the arrow keys
const turnTo = (rel) => document.querySelector(`.pager a[rel="${rel}"]`)?.click();
// places where a sideways gesture or an arrow key already means something else
const busy = "input, textarea, select, pre, summary, .sections, [contenteditable]";

document.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.target.closest(busy)) return;
  if (event.key === "ArrowRight") turnTo("next");
  if (event.key === "ArrowLeft") turnTo("prev");
});

let swipe = null;
document.addEventListener("touchstart", (event) => {
  const [touch] = event.touches;
  swipe = event.touches.length === 1 && !event.target.closest(busy) ? { x: touch.clientX, y: touch.clientY } : null;
}, { passive: true });
document.addEventListener("touchend", (event) => {
  if (!swipe) return;
  const dx = event.changedTouches[0].clientX - swipe.x;
  const dy = event.changedTouches[0].clientY - swipe.y;
  swipe = null;
  // a clear sideways flick, so that scrolling up and down never turns the page
  if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) turnTo(dx < 0 ? "next" : "prev");
}, { passive: true });

// Browsers without cross-page view transitions (Firefox) get the same sheet slide in two halves:
// the page in hand moves before leaving, and the next page finishes the move as it arrives
if (!("PageRevealEvent" in window) && !reducedMotion) {
  const sheet = document.querySelector(".paper");
  const order = [...nav.querySelectorAll("a")].map((a) => a.dataset.page);
  const position = (href) => {
    const name = new URL(href, location.href).pathname.split("/").pop().replace(".html", "") || "index";
    return name.startsWith("blog-") ? order.indexOf("blog") + 0.5 : order.indexOf(name);
  };
  const flat = { transform: "none", filter: "none" };
  const off = { transform: "translateX(-108vw) rotate(-3deg)" };
  const dim = { filter: "brightness(.72)" };
  const timing = { duration: 220, easing: "cubic-bezier(.4, .05, .3, 1)" };
  // tilt the sheet about the middle of what is on screen, not the middle of a very long page
  const aim = () => { sheet.style.transformOrigin = `50% ${scrollY + innerHeight / 2 - sheet.offsetTop}px`; };

  let arriving = null;
  try { arriving = sessionStorage.getItem("turn"); sessionStorage.removeItem("turn"); } catch {}
  if (arriving) {
    sheet.style.animation = "none";
    aim();
    sheet.animate([arriving === "back" ? off : dim, flat], timing);
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.target) return;
    if (!/^[\w-]+\.html$/.test(link.getAttribute("href")) || link.pathname === location.pathname) return;
    event.preventDefault();
    const back = position(link.href) < position(location.href);
    try { sessionStorage.setItem("turn", back ? "back" : "forward"); } catch {}
    aim();
    const leave = () => { location.href = link.href; };
    // forward: pull this sheet off. Back: it dims as the earlier sheet is about to cover it
    sheet.animate([flat, back ? dim : off], { ...timing, fill: "forwards" }).finished.then(leave, leave);
  });

  // a page restored by the Back button must not still be slid away
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) sheet.getAnimations().forEach((animation) => animation.cancel());
  });
}

// Draw the career line as the reader scrolls through it
const timeline = document.querySelector(".timeline");
if (timeline) {
  const drawTimeline = () => {
    const rect = timeline.getBoundingClientRect();
    const progress = (window.innerHeight * 0.6 - rect.top) / rect.height;
    timeline.style.setProperty("--progress", Math.min(Math.max(progress, 0), 1));
  };
  window.addEventListener("scroll", () => requestAnimationFrame(drawTimeline), { passive: true });
  drawTimeline();
}

// The 3D portrait is an enhancement: skip it for reduced motion, data saver, or no WebGL
const saveData = navigator.connection?.saveData;
if (document.getElementById("portrait") && !reducedMotion && !saveData && document.createElement("canvas").getContext("webgl2")) {
  import("./avatar.js").catch(() => { /* the printed portrait stays in place */ });
}
