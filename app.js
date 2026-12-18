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
function closeMenu() {
  menu.setAttribute("aria-expanded", "false");
  navigation.hidden = true;
}
menu.addEventListener("click", () => {
  const open = menu.getAttribute("aria-expanded") !== "true";
  menu.setAttribute("aria-expanded", String(open));
  navigation.hidden = !open;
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
const desktopContour = document.querySelector(".desktop-contour");
const mobileContour = document.querySelector(".mobile-contour");
const brand = document.querySelector(".mobile-brand");
const tagline = document.querySelector(".tagline");
const title = document.querySelector(".title");
const video = document.querySelector(".video");
const enquire = document.querySelector(".enquire");
let contourFrame = 0;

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
  let tlw, tlh, trw, trh, top = 0;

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
    const preview = video.getBoundingClientRect();
    const bottom = Math.min(preview.top, cta.top) - bounds.top - 30 * v;
    path.push(`V ${bottom + r} Q ${w} ${bottom} ${w - r} ${bottom}`,
      `H ${r} Q 0 ${bottom} 0 ${bottom + r}`);
  } else {
    const heading = title.getBoundingClientRect();
    const blw = heading.right - bounds.left + 38 * u;
    const brw = bounds.right - cta.left + 30 * u;
    const bottom = Math.min(heading.top - 60 * u, cta.top - 30 * u) - bounds.top;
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
  contour.setAttribute("transform", `scale(${1 / w} ${1 / h})`);
  contour.setAttribute("d", path.join(" "));
}

function scheduleBentoContour() {
  if (!contourFrame) contourFrame = requestAnimationFrame(updateBentoContour);
}
const contourObserver = new ResizeObserver(scheduleBentoContour);
[landing, scene, menu, brand, tagline, title, video, enquire].forEach((element) => contourObserver.observe(element));
document.fonts.ready.then(scheduleBentoContour);
window.addEventListener("resize", scheduleBentoContour);
updateBentoContour();
