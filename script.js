////////// Mobile menu Interaction //////////

const burger = document.querySelector(".navbar_burger");
const menu = document.querySelector(".mobile_menu");
const closeButton = document.querySelector(".mobile_menu-close");
const menuLinks = menu.querySelectorAll("a");

let lastFocusedElement = null;
let scrollPosition = 0;

function isMenuOpen() {
  return document.body.classList.contains("menu-open");
}

/**
 * Bloque le défilement de la page en conservant la position courante.
 */
function lockScroll() {
  scrollPosition = window.scrollY;

  document.body.style.position = "fixed";
  document.body.style.top = `-${scrollPosition}px`;
  document.body.style.right = "0";
  document.body.style.left = "0";
  document.body.style.width = "100%";
}

function unlockScroll() {
  document.body.style.position = "";
  document.body.style.top = "";
  document.body.style.right = "";
  document.body.style.left = "";
  document.body.style.width = "";

  // Restaure la position exacte, sans animation, même quand
  // `scroll-behavior: smooth` est actif sur <html>.
  const root = document.documentElement;
  const previousBehavior = root.style.scrollBehavior;

  root.style.scrollBehavior = "auto";
  window.scrollTo(0, scrollPosition);
  root.style.scrollBehavior = previousBehavior;
}

function openMenu() {
  lastFocusedElement = document.activeElement;
  lockScroll();

  document.body.classList.add("menu-open");
  document.documentElement.classList.add("menu-open");
  burger.setAttribute("aria-expanded", "true");
  menu.inert = false;
  closeButton.focus({ preventScroll: true });
}

function closeMenu({ restoreFocus = true } = {}) {
  document.body.classList.remove("menu-open");
  document.documentElement.classList.remove("menu-open");
  burger.setAttribute("aria-expanded", "false");
  menu.inert = true;

  unlockScroll();

  if (restoreFocus && lastFocusedElement instanceof HTMLElement) {
    lastFocusedElement.focus({ preventScroll: true });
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