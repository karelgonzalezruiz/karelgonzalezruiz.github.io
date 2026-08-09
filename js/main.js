const body = document.body;
const themeToggle = document.querySelector(".theme-toggle");
const themeToggleText = document.querySelector(".theme-toggle__text");
const logoButton = document.querySelector(".site-logo");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Theme (light / dark) ---------- */
const savedTheme = localStorage.getItem("theme");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

function applyTheme(theme) {
  const isDark = theme === "dark";
  body.classList.toggle("dark-mode", isDark);
  themeToggleText.textContent = isDark ? "Modo claro" : "Modo oscuro";
  themeToggle.setAttribute("aria-pressed", String(isDark));
}

applyTheme(savedTheme || (prefersDark ? "dark" : "light"));

themeToggle.addEventListener("click", () => {
  const next = body.classList.contains("dark-mode") ? "light" : "dark";
  localStorage.setItem("theme", next);
  applyTheme(next);
});

/* ---------- Índice fijo: sección activa ---------- */
const sectionLinks = [...document.querySelectorAll("[data-section-link]")];
const sectionNav = document.querySelector(".section-nav");

if (sectionLinks.length && "IntersectionObserver" in window) {
  const sections = sectionLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function setActiveSection(sectionId) {
    sectionLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${sectionId}`;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "location");
        const targetLeft = link.offsetLeft - (sectionNav.clientWidth - link.offsetWidth) / 2;
        sectionNav.scrollTo({
          left: targetLeft,
          behavior: reduceMotion ? "auto" : "smooth",
        });
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveSection(visible.target.id);
    },
    { rootMargin: "-30% 0px -55%", threshold: [0, 0.15, 0.4] }
  );

  sections.forEach((section) => sectionObserver.observe(section));
}

/* ---------- Logo → scroll to top (solo cuando es botón, no enlace) ---------- */
if (logoButton && logoButton.tagName === "BUTTON") {
  logoButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });
}

/* ---------- Descargas (CV, certificado): forzar descarga, no abrir pestaña ---------- */
document.querySelectorAll("[data-download]").forEach((trigger) => {
  trigger.addEventListener("click", async (event) => {
    // En file:// el navegador ignora la descarga: abrimos en otra pestaña para no
    // reemplazar el portafolio. En http(s) (sitio en vivo) sí se fuerza la descarga.
    if (location.protocol === "file:") {
      event.preventDefault();
      window.open(trigger.href, "_blank", "noopener");
      return;
    }
    event.preventDefault();
    const filename = trigger.getAttribute("download") || "";
    try {
      const response = await fetch(trigger.href);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      window.location.href = trigger.href;
    }
  });
});

/* ---------- Cursor glow (fondo que sigue el mouse) ---------- */
const glow = document.querySelector(".cursor-glow");
const finePointer = window.matchMedia("(pointer: fine)").matches;

if (glow && finePointer && !reduceMotion) {
  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let currentX = targetX;
  let currentY = targetY;
  let running = false;

  function animateGlow() {
    currentX += (targetX - currentX) * 0.12;
    currentY += (targetY - currentY) * 0.12;
    glow.style.transform = `translate(${currentX}px, ${currentY}px) translate(-50%, -50%)`;
    requestAnimationFrame(animateGlow);
  }

  window.addEventListener("mousemove", (event) => {
    targetX = event.clientX;
    targetY = event.clientY;
    if (!running) {
      running = true;
      glow.style.opacity = "1";
      animateGlow();
    }
  });
}

/* ---------- Reveal sections on scroll ---------- */
const revealItems = document.querySelectorAll(".reveal");

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((el) => el.classList.add("is-visible"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealItems.forEach((el) => observer.observe(el));
}
