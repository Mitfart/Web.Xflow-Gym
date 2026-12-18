const menu = document.querySelector(".menu-button");
document.querySelectorAll("img").forEach((image) => { image.draggable = false; });
document.addEventListener("dragstart", (event) => {
  if (event.target instanceof HTMLImageElement) event.preventDefault();
});
document.addEventListener("contextmenu", (event) => {
  const target = event.target;
  if (target instanceof Element && (target.matches("img, [data-background-surface]") || target.closest("[data-image-surface]"))) event.preventDefault();
});
const navigation = document.querySelector("#navigation");
let menuTransitionTimer = 0;
function finishMenuTransition() {
  clearTimeout(menuTransitionTimer);
  menuTransitionTimer = 0;
  landing.classList.remove("menu-morphing");
  if (menu.getAttribute("aria-expanded") !== "true") navigation.hidden = true;
}
function setMenu(open) {
  if (menu.getAttribute("aria-expanded") === String(open)) return;
  clearTimeout(menuTransitionTimer);
  navigation.hidden = false;
  navigation.inert = !open;
  navigation.setAttribute("aria-hidden", String(!open));
  // Seed the entry state once; no layout reads are needed during the tween.
  getComputedStyle(navigation).opacity;
  if (!open && navigation.contains(document.activeElement)) menu.focus();
  menu.setAttribute("aria-expanded", String(open));
  landing.classList.add("menu-morphing");
  landing.classList.toggle("menu-open", open);
  scheduleBentoContour();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) finishMenuTransition();
  else menuTransitionTimer = setTimeout(finishMenuTransition, 330);
}
function closeMenu() {
  setMenu(false);
}
menu.addEventListener("click", () => {
  setMenu(menu.getAttribute("aria-expanded") !== "true");
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !navigation.hidden) {
    closeMenu();
    menu.focus();
  }
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".header")) closeMenu();
});
document.querySelectorAll("[data-enquire]").forEach((button) => {
  button.addEventListener("click", () => {
    closeMenu();
    document.querySelector("#enquiry-title").textContent = button.dataset.enquire;
    document.querySelector("#enquiry").showModal();
  });
});
document.querySelector("[data-tour]").addEventListener("click", () => document.querySelector("#tour").showModal());
document.querySelectorAll("[data-close]").forEach((button) => button.addEventListener("click", () => button.closest("dialog").close()));
document.querySelector("form").addEventListener("submit", (event) => {
  event.preventDefault();
  document.querySelector(".form-status").textContent = "Форма заполнена корректно. Это демо: заявка не отправлена.";
});

// Keep the Bento gutters attached to the objects, not to a scaled artboard.
const landing = document.querySelector(".landing");
const scene = document.querySelector(".scene");
const scenePhoto = document.querySelector(".scene-photo");
const desktopContour = document.querySelector(".desktop-contour");
const mobileContour = document.querySelector(".mobile-contour");
const brand = document.querySelector(".mobile-brand");
const tagline = document.querySelector(".tagline");
const title = document.querySelector(".title");
const video = document.querySelector(".video");
const enquire = document.querySelector(".enquire");
const statistics = document.querySelector(".statistics");
const header = document.querySelector(".header");
const nativePathClip = CSS.supports("clip-path", 'path("M0 0 H1 V1 Z")');
let contourFrame = 0;
let lastContour = "";
let lastTransform = "";
let lastStatsScale = "";
let lastPhotoTransform = "";
let resizeTimer = 0;
let viewportWidth = innerWidth;
let viewportHeight = innerHeight;

function updateBentoContour() {
  contourFrame = 0;
  const bounds = scene.getBoundingClientRect();
  const { width: w, height: h } = bounds;
  if (!w || !h) return;
  const mobile = getComputedStyle(brand).display !== "none";
  const button = menu.getBoundingClientRect();
  const cta = enquire.getBoundingClientRect();
  // --u can be a CSS math expression, so use a measured fixed-unit object.
  const u = button.width / (mobile ? 56 : 355);
  const v = mobile ? landing.clientHeight / 956 : u;
  const r = Math.min(48 * u, 48 * v, w / 12, h / 12);
  const preview = mobile ? video.getBoundingClientRect() : null;
  const heading = mobile ? null : title.getBoundingClientRect();
  const footerTop = mobile
    ? Math.min(preview.top, cta.top) - 30 * v
    : Math.min(heading.top - 60 * u, cta.top - 30 * u);
  const availableStatsHeight = footerTop - bounds.top - 116 * u - 28 * u;
  const statsScale = mobile ? "1" : Math.max(.15, Math.min(1, availableStatsHeight / (534 * u))).toFixed(5);
  let tlw, tlh, trw, trh, top = 0;
  let photoShift = 0;

  if (mobile) {
    const logo = brand.getBoundingClientRect();
    top = 20 * v;
    tlh = trh = Math.max(logo.bottom, button.bottom) - bounds.top + 24 * v;
    tlw = logo.right - bounds.left + 21 * u;
    trw = bounds.right - button.left + 30 * u;
  } else {
    tlw = button.right - bounds.left + 35 * u;
    tlh = button.bottom - bounds.top + 30 * u;
    const note = tagline.getBoundingClientRect();
    trw = note.width ? bounds.right - note.left + 30 * u : 0;
    trh = note.height ? note.bottom - bounds.top + 30 * u : 0;
  }
  if (menu.getAttribute("aria-expanded") === "true") {
    const headerBounds = header.getBoundingClientRect();
    const panelBottom = headerBounds.top + navigation.offsetTop + navigation.offsetHeight - bounds.top;
    if (mobile) {
      const shift = Math.max(0, panelBottom + 24 * v - top);
      photoShift = shift;
      top += shift;
      tlh += shift;
      trh += shift;
    } else {
      tlh = Math.max(tlh, panelBottom + 30 * u);
    }
  }
  const leftRadius = Math.min(r, (tlh - top) / 2);
  const rightRadius = Math.min(r, (trh - top) / 2);
  const path = [`M ${tlw + leftRadius} ${top}`];
  if (trw && trh) {
    path.push(`H ${w - trw - rightRadius} Q ${w - trw} ${top} ${w - trw} ${top + rightRadius}`,
      `Q ${w - trw} ${trh} ${w - trw + rightRadius} ${trh}`,
      `H ${w - r} Q ${w} ${trh} ${w} ${trh + r}`);
  } else {
    path.push(`H ${w - r} Q ${w} ${top} ${w} ${top + r}`);
  }
  if (mobile) {
    const bottom = footerTop - bounds.top;
    path.push(`V ${bottom + r} Q ${w} ${bottom} ${w - r} ${bottom}`,
      `H ${r} Q 0 ${bottom} 0 ${bottom + r}`);
  } else {
    const blw = heading.right - bounds.left + 38 * u;
    const brw = bounds.right - cta.left + 30 * u;
    const bottom = footerTop - bounds.top;
    path.push(`V ${bottom - r} Q ${w} ${bottom} ${w - r} ${bottom}`,
      `H ${w - brw + r} Q ${w - brw} ${bottom} ${w - brw} ${bottom + r}`,
      `V ${h - r} Q ${w - brw} ${h} ${w - brw - r} ${h}`,
      `H ${blw + r} Q ${blw} ${h} ${blw} ${h - r}`,
      `V ${bottom + r} Q ${blw} ${bottom} ${blw - r} ${bottom}`,
      `H ${r} Q 0 ${bottom} 0 ${bottom - r}`);
  }
  path.push(`V ${tlh + r} Q 0 ${tlh} ${r} ${tlh}`,
    `H ${tlw - leftRadius} Q ${tlw} ${tlh} ${tlw} ${tlh - leftRadius}`,
    `Q ${tlw} ${top} ${tlw + leftRadius} ${top} Z`);
  const contour = mobile ? mobileContour : desktopContour;
  const d = path.join(" ");
  // Batch writes after measurements and skip unchanged geometry.
  if (statsScale !== lastStatsScale) {
    statistics.style.setProperty("--stats-scale", statsScale);
    lastStatsScale = statsScale;
  }
  const photoTransform = photoShift ? `translateY(${photoShift}px)` : "none";
  if (photoTransform !== lastPhotoTransform) {
    scenePhoto.style.transform = photoTransform;
    lastPhotoTransform = photoTransform;
  }
  if (d !== lastContour) {
    if (nativePathClip) scene.style.clipPath = `path("${d}")`;
    else contour.setAttribute("d", d);
    lastContour = d;
  }
  if (!nativePathClip) {
    const transform = `scale(${1 / w} ${1 / h})`;
    if (transform !== lastTransform) {
      contour.setAttribute("transform", transform);
      lastTransform = transform;
    }
  }
}

function scheduleBentoContour() {
  if (!contourFrame) contourFrame = requestAnimationFrame(updateBentoContour);
}
const contourObserver = new ResizeObserver(scheduleBentoContour);
[landing, scene, menu, brand, tagline, title, video, enquire, navigation].forEach((element) => contourObserver.observe(element));
document.fonts.ready.then(scheduleBentoContour);
window.addEventListener("resize", () => {
  if (viewportWidth === innerWidth && viewportHeight === innerHeight) return;
  viewportWidth = innerWidth;
  viewportHeight = innerHeight;
  if (landing.classList.contains("menu-morphing")) finishMenuTransition();
  if (!landing.classList.contains("is-resizing")) landing.classList.add("is-resizing");
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => landing.classList.remove("is-resizing"), 140);
  scheduleBentoContour();
});
updateBentoContour();
