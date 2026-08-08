/**
 * BuildProof Landing Page
 * Fully offline — open index.html directly in Chrome (file://)
 */

/* Optional: set if you later run a local prototype */
const DEMO_URL = ""; // e.g. "http://localhost:3000" — leave empty for offline

/* ============================================================
   Sections
   ============================================================ */
const sections = Array.from(document.querySelectorAll(".section[data-section]"));

function getCurrentSectionIndex() {
  const mid = window.innerHeight * 0.35;
  let best = 0;
  let bestDist = Infinity;
  sections.forEach((section, i) => {
    const rect = section.getBoundingClientRect();
    const dist = Math.abs(rect.top - mid);
    if (rect.top <= mid + 40 && dist < bestDist) {
      bestDist = dist;
      best = i;
    }
  });
  if (bestDist === Infinity) {
    for (let i = sections.length - 1; i >= 0; i--) {
      if (sections[i].getBoundingClientRect().top <= mid) return i;
    }
  }
  return best;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function scrollToSection(index) {
  const clamped = Math.max(0, Math.min(sections.length - 1, index));
  const el = sections[clamped];
  if (!el) return;
  el.scrollIntoView({
    behavior: prefersReducedMotion() ? "auto" : "smooth",
    block: "start",
  });
}

/* ============================================================
   Navigation + mobile menu
   ============================================================ */
const nav = document.getElementById("nav");
const navMenu = document.getElementById("nav-menu");

function updateNavScroll() {
  if (!nav) return;
  nav.classList.toggle("is-scrolled", window.scrollY > 12);
}

navMenu?.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  navMenu.setAttribute("aria-expanded", open ? "true" : "false");
  navMenu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
});

nav?.querySelectorAll(".nav__links a, .nav__links button").forEach((el) => {
  el.addEventListener("click", () => {
    nav.classList.remove("is-open");
    navMenu?.setAttribute("aria-expanded", "false");
  });
});

/* ============================================================
   Section indicator
   ============================================================ */
const dots = Array.from(document.querySelectorAll(".section-indicator__dot"));

function updateSectionIndicator() {
  const idx = getCurrentSectionIndex();
  const activeId = sections[idx]?.dataset.section;
  dots.forEach((dot) => {
    dot.classList.toggle("is-active", dot.dataset.section === activeId);
  });
}

dots.forEach((dot) => {
  dot.style.cursor = "pointer";
  dot.addEventListener("click", () => {
    const target = sections.find((s) => s.dataset.section === dot.dataset.section);
    target?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  });
});

/* ============================================================
   Keyboard: next / previous section
   ============================================================ */
let keyCooldown = false;

document.addEventListener("keydown", (e) => {
  const tag = (e.target && e.target.tagName) || "";
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.target?.isContentEditable) {
    return;
  }

  const modal = document.getElementById("demo-modal");
  if (modal && !modal.hidden && e.key !== "Escape") return;

  const nextKeys = ["ArrowDown", "PageDown", " "];
  const prevKeys = ["ArrowUp", "PageUp"];

  if (!nextKeys.includes(e.key) && !prevKeys.includes(e.key)) return;
  if (e.key === " " && (tag === "BUTTON" || tag === "A")) return;

  e.preventDefault();
  if (keyCooldown) return;
  keyCooldown = true;
  setTimeout(() => {
    keyCooldown = false;
  }, 450);

  const current = getCurrentSectionIndex();
  if (nextKeys.includes(e.key)) {
    scrollToSection(current + 1);
  } else {
    scrollToSection(current - 1);
  }
});

/* ============================================================
   Scroll-triggered reveals
   ============================================================ */
function initReveals() {
  const reveals = document.querySelectorAll(".reveal");

  if (prefersReducedMotion()) {
    reveals.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
  );

  reveals.forEach((el) => observer.observe(el));
}

/* ============================================================
   Number count-in for stats
   ============================================================ */
function animateCount(el) {
  const target = parseFloat(el.dataset.count);
  if (Number.isNaN(target)) return;

  const suffix = el.dataset.suffix || "";
  const decimals = parseInt(el.dataset.decimals || "0", 10);
  const duration = 1100;
  const start = performance.now();

  function frame(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const value = target * eased;
    el.textContent =
      (decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString()) + suffix;
    if (t < 1) requestAnimationFrame(frame);
    else
      el.textContent =
        (decimals > 0 ? target.toFixed(decimals) : Math.round(target).toString()) + suffix;
  }

  if (prefersReducedMotion()) {
    el.textContent =
      (decimals > 0 ? target.toFixed(decimals) : Math.round(target).toString()) + suffix;
    return;
  }
  requestAnimationFrame(frame);
}

function initCounters() {
  const counters = document.querySelectorAll("[data-count]");
  if (!counters.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  counters.forEach((el) => observer.observe(el));
}

/* ============================================================
   Demo CTA — no network; optional URL only
   ============================================================ */
const demoModal = document.getElementById("demo-modal");

function openModal() {
  if (!demoModal) return;
  demoModal.hidden = false;
  document.body.style.overflow = "hidden";
  demoModal.querySelector(".modal__close")?.focus();
}

function closeModal() {
  if (!demoModal) return;
  demoModal.hidden = true;
  document.body.style.overflow = "";
}

function handleDemoClick(e) {
  e.preventDefault();
  if (DEMO_URL) {
    window.open(DEMO_URL, "_blank", "noopener,noreferrer");
  } else {
    openModal();
  }
}

document.querySelectorAll(".demo-trigger").forEach((btn) => {
  btn.addEventListener("click", handleDemoClick);
});

demoModal?.querySelectorAll("[data-close-modal]").forEach((el) => {
  el.addEventListener("click", closeModal);
});

document.getElementById("demo-open-attempt")?.addEventListener("click", () => {
  if (DEMO_URL) window.open(DEMO_URL, "_blank", "noopener,noreferrer");
  else closeModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && demoModal && !demoModal.hidden) closeModal();
});

/* ============================================================
   In-page anchors
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", (e) => {
    const id = anchor.getAttribute("href");
    if (!id || id === "#") return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  });
});

/* ============================================================
   Scroll listener
   ============================================================ */
let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    updateNavScroll();
    updateSectionIndicator();
    ticking = false;
  });
}

window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll, { passive: true });

/* ============================================================
   Init
   ============================================================ */
function init() {
  updateNavScroll();
  updateSectionIndicator();
  initReveals();
  initCounters();
  document.querySelectorAll("#hero .reveal").forEach((el) => {
    el.classList.add("is-visible");
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
