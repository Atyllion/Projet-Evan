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

///////////// Carrousel interaction /////////////////

const carrousel = document.querySelector(".events_carrousel");

if (carrousel) {
  const track = carrousel.querySelector(".events_carrousel-track");
  const slides = [...track.querySelectorAll(".events_carrousel-slide")];
  const prevButton = carrousel.querySelector(".events_carrousel-arrow--prev");
  const nextButton = carrousel.querySelector(".events_carrousel-arrow--next");
  const dotsContainer = carrousel.querySelector(".events_carrousel-dots");

  let dots = [];

  /** Distance entre deux diapositives (largeur + espace), en pixels. */
  function getStep() {
    return slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : 0;
  }

  /** Index de la dernière vue (une vue peut contenir plusieurs diapositives). */
  function getLastIndex() {
    const step = getStep();
    if (!step) return 0;

    const perView = Math.max(1, Math.round(track.clientWidth / step));
    return Math.max(0, slides.length - perView);
  }

  /** Index de la vue affichée, arrondi à la diapositive la plus proche. */
  function getIndex() {
    const step = getStep();
    if (!step) return 0;

    return Math.min(getLastIndex(), Math.round(track.scrollLeft / step));
  }

  /** Fait défiler jusqu'à la vue demandée. */
  function goTo(index) {
    const lastIndex = getLastIndex();
    const target = Math.min(lastIndex, Math.max(0, index));

    // Le défilement fluide (et son alternative sans animation) vient du CSS.
    track.scrollTo({ left: target * getStep() });
  }

  /** Met à jour le point actif. */
  function updateDots() {
    const index = getIndex();

    dots.forEach((dot, dotIndex) => {
      if (dotIndex === index) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  }

  /** (Re)construit un point par vue et adapte les flèches. */
  function buildDots() {
    const count = getLastIndex() + 1;

    if (dots.length !== count) {
      dotsContainer.replaceChildren();
      dots = Array.from({ length: count }, (_, index) => {
        const dot = document.createElement("button");

        dot.type = "button";
        dot.className = "events_carrousel-dot";
        dot.setAttribute(
          "aria-label",
          `Aller à la vue ${index + 1} sur ${count}`,
        );
        dot.setAttribute("aria-controls", track.id);
        dot.addEventListener("click", () => goTo(index));
        dotsContainer.append(dot);

        return dot;
      });
    }

    // Une seule vue : les flèches n'ont rien à faire défiler.
    const hasSeveralViews = count > 1;
    prevButton.hidden = !hasSeveralViews;
    nextButton.hidden = !hasSeveralViews;

    updateDots();
  }

  prevButton.addEventListener("click", () => {
    const index = getIndex();
    goTo(index === 0 ? getLastIndex() : index - 1);
  });

  nextButton.addEventListener("click", () => {
    const index = getIndex();
    goTo(index === getLastIndex() ? 0 : index + 1);
  });

  // Le swipe, les flèches du clavier et la molette font défiler le conteneur
  // nativement : il suffit de suivre sa position pour synchroniser les points.
  track.addEventListener("scroll", updateDots, { passive: true });

  // Glisser le carrousel à la souris en mobile (le tactile défile nativement).
  let dragging = false;
  let startX = 0;
  let startScrollLeft = 0;

  track.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    if (window.matchMedia("(min-width: 1025px)").matches) return;

    dragging = true;
    startX = event.clientX;
    startScrollLeft = track.scrollLeft;
    track.style.scrollBehavior = "auto";
    track.style.scrollSnapType = "none";
    track.setPointerCapture(event.pointerId);
  });

  track.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    track.scrollLeft = startScrollLeft - (event.clientX - startX);
  });

  function stopDrag(event) {
    if (!dragging) return;

    dragging = false;
    track.style.scrollBehavior = "";
    track.style.scrollSnapType = "";
    if (track.hasPointerCapture(event.pointerId)) {
      track.releasePointerCapture(event.pointerId);
    }

    const step = getStep();
    if (step) goTo(Math.round(track.scrollLeft / step));
  }

  track.addEventListener("pointerup", stopDrag);
  track.addEventListener("pointercancel", stopDrag);
  track.addEventListener("dragstart", (event) => event.preventDefault());

  // Le nombre de vues change avec la largeur de l'écran.
  new ResizeObserver(buildDots).observe(track);

  // Informations utiles aux lecteurs d'écran.
  slides.forEach((slide, index) => {
    slide.setAttribute("role", "group");
    slide.setAttribute("aria-roledescription", "diapositive");
    slide.setAttribute("aria-label", `${index + 1} sur ${slides.length}`);
  });

  buildDots();
}

///////////////////
