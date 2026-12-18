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
