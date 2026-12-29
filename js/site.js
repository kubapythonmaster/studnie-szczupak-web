const RATE = 300;

const money = (value) => `${String(value).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0")}\u00a0zł`;

const metersLabel = (value) => {
  const formatted = new Intl.NumberFormat("pl-PL", { maximumFractionDigits: 1 }).format(value);
  return `${formatted} m`;
};

function clampMeters(raw) {
  const value = Number(String(raw).replace(",", "."));
  if (!Number.isFinite(value)) return null;
  return Math.min(200, Math.max(1, value));
}

function bindCalculator(root) {
  root.addEventListener("submit", (event) => event.preventDefault());
  const range = root.querySelector("[data-range]");
  const number = root.querySelector("[data-meters]");
  const output = root.querySelector("[data-price]");
  const formula = root.querySelector("[data-formula]");
  const presets = [...root.querySelectorAll("[data-preset]")];

  const render = (meters) => {
    const safe = clampMeters(meters) ?? 30;
    if (range) range.value = String(Math.min(120, safe));
    if (number && document.activeElement !== number) number.value = String(safe);
    const total = Math.round(safe * RATE);
    if (output) {
      output.value = money(total);
      output.textContent = money(total);
    }
    if (formula) formula.textContent = `${metersLabel(safe)} × 300 zł`;
    presets.forEach((button) => {
      button.setAttribute("aria-pressed", String(Number(button.dataset.preset) === safe));
    });
  };

  if (range) range.addEventListener("input", () => render(range.value));
  if (number) {
    number.addEventListener("input", () => {
      if (number.value === "") return;
      render(number.value);
    });
    number.addEventListener("blur", () => render(number.value || 30));
  }
  presets.forEach((button) => {
    button.addEventListener("click", () => render(button.dataset.preset));
  });

  render(number?.value || range?.value || 30);
}

document.querySelectorAll("[data-calculator]").forEach(bindCalculator);

const menuBtn = document.querySelector("[data-menu]");
const nav = document.querySelector("[data-nav]");
if (menuBtn && nav) {
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Zamknij menu" : "Otwórz menu");
  });
}

document.querySelectorAll("[data-drop]").forEach((drop) => {
  const button = drop.querySelector("button");
  if (!button) return;
  button.addEventListener("click", (event) => {
    if (window.matchMedia("(max-width: 980px)").matches) {
      event.preventDefault();
      drop.classList.toggle("open");
      button.setAttribute("aria-expanded", String(drop.classList.contains("open")));
    }
  });
});

const lightbox = document.querySelector("[data-lightbox]");
if (lightbox) {
  const image = lightbox.querySelector("img");
  const caption = lightbox.querySelector("p");
  const closeBtn = lightbox.querySelector("[data-close]");

  const close = () => {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
  };

  document.querySelectorAll("[data-gallery] button").forEach((button) => {
    button.addEventListener("click", () => {
      const img = button.querySelector("img");
      image.src = img.currentSrc || img.src;
      image.alt = img.alt;
      caption.textContent = button.querySelector("figcaption")?.textContent || img.alt;
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
      closeBtn.focus();
    });
  });

  closeBtn.addEventListener("click", close);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });
}

const mobileBar = document.querySelector(".mobile-bar");
if (mobileBar) {
  const syncBar = () => {
    mobileBar.classList.toggle("is-visible", window.scrollY > 280);
  };
  syncBar();
  window.addEventListener("scroll", syncBar, { passive: true });
}

const pipeForm = document.querySelector("[data-pipes]");
if (pipeForm) {
  const full = pipeForm.querySelector("[data-full]");
  const filt = pipeForm.querySelector("[data-filter]");
  const out = pipeForm.querySelector("[data-pipe-price]");
  const render = () => {
    const a = Math.max(0, Number(full.value) || 0);
    const b = Math.max(0, Number(filt.value) || 0);
    const total = a * 35 + b * 45;
    out.textContent = money(total) + " netto";
  };
  pipeForm.addEventListener("submit", (event) => event.preventDefault());
  full.addEventListener("input", render);
  filt.addEventListener("input", render);
  render();
}

const mapBtn = document.querySelector("[data-map]");
if (mapBtn) {
  mapBtn.addEventListener("click", () => {
    const frame = document.createElement("iframe");
    frame.title = "Mapa dojazdu do Pilchowic 42";
    frame.loading = "lazy";
    frame.referrerPolicy = "no-referrer-when-downgrade";
    frame.src = "https://maps.google.com/maps?q=Pilchowice%2042%2C%2059-610%20Pilchowice&z=14&output=embed";
    mapBtn.replaceWith(frame);
  });
}
