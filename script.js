//////// Mobile menu Interaction //////////

const burger = document.querySelector(".navbar_burger");
const menu = document.querySelector(".mobile_menu");
const closeButton = document.querySelector(".mobile_menu-close");
const menuLinks = menu.querySelectorAll("a");

let lastFocusedElement = null;

function isMenuOpen() {
  return document.body.classList.contains("menu-open");
}

function openMenu() {
  lastFocusedElement = document.activeElement;
  document.body.classList.add("menu-open");
  document.documentElement.classList.add("menu-open");
  burger.setAttribute("aria-expanded", "true");
  menu.inert = false;
  closeButton.focus();
}

function closeMenu({ restoreFocus = true } = {}) {
  document.body.classList.remove("menu-open");
  document.documentElement.classList.remove("menu-open");
  burger.setAttribute("aria-expanded", "false");
  menu.inert = true;

  if (restoreFocus && lastFocusedElement instanceof HTMLElement) {
    lastFocusedElement.focus();
  }
}

burger.addEventListener("click", () => {
  if (isMenuOpen()) {
    closeMenu();
  } else {
    openMenu();
  }
});

closeButton.addEventListener("click", () => closeMenu());

menuLinks.forEach((link) => {
  link.addEventListener("click", () => closeMenu({ restoreFocus: false }));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && isMenuOpen()) {
    closeMenu();
  }
});

window
  .matchMedia("(min-width: 1025px)")
  .addEventListener("change", (event) => {
    if (event.matches && isMenuOpen()) {
      closeMenu({ restoreFocus: false });
    }
  });

///////////////////