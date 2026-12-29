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

const heroRoot = document.querySelector("[data-hero]");
if (heroRoot) {
  const slides = [...heroRoot.querySelectorAll(".hero-media picture")];
  const dotsWrap = heroRoot.querySelector("[data-hero-dots]");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let index = 0;
  let timer;
  if (dotsWrap && slides.length) {
    dotsWrap.innerHTML = slides
      .map((_, n) => `<button type="button" class="hero-dot${n === 0 ? " is-on" : ""}" aria-label="Zdjęcie tła ${n + 1}"></button>`)
      .join("");
  }
  const loadSlide = (picture) => {
    if (!picture) return;
    const source = picture.querySelector("source");
    const img = picture.querySelector("img");
    if (source?.dataset.srcset) {
      source.srcset = source.dataset.srcset;
      delete source.dataset.srcset;
    }
    if (img?.dataset.src) {
      img.src = img.dataset.src;
      delete img.dataset.src;
    }
  };
  const show = (n) => {
    index = (n + slides.length) % slides.length;
    loadSlide(slides[index]);
    loadSlide(slides[(index + 1) % slides.length]);
    slides.forEach((slide, i) => slide.classList.toggle("is-on", i === index));
    dotsWrap?.querySelectorAll(".hero-dot").forEach((dot, i) => dot.classList.toggle("is-on", i === index));
  };
  loadSlide(slides[1]);
  const start = () => {
    clearInterval(timer);
    if (!reduced && slides.length > 1) {
      timer = setInterval(() => show(index + 1), 5500);
    }
  };
  dotsWrap?.querySelectorAll(".hero-dot").forEach((dot, n) => {
    dot.addEventListener("click", () => {
      show(n);
      start();
    });
  });
  start();
}

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const reveal = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        reveal.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  document.querySelectorAll(".reveal").forEach((el) => reveal.observe(el));
} else {
  document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in"));
}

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

document.querySelectorAll("[data-slider]").forEach((root) => {
  const track = root.querySelector("[data-track]");
  const prev = root.querySelector("[data-prev]");
  const next = root.querySelector("[data-next]");
  const dotsWrap = root.querySelector("[data-dots]");
  const countEl = root.querySelector("[data-count]");
  if (!track) return;
  const slides = [...track.querySelectorAll(".works-slide")];
  const pad = (n) => String(n).padStart(2, "0");
  const step = () => {
    const slide = slides[0];
    if (!slide) return track.clientWidth * 0.8;
    const styles = getComputedStyle(track);
    const gap = Number.parseFloat(styles.columnGap || styles.gap) || 16;
    return slide.getBoundingClientRect().width + gap;
  };
  const go = (delta) => {
    const max = Math.max(0, track.scrollWidth - track.clientWidth);
    const nextLeft = track.scrollLeft + delta * step();
    if (delta > 0 && track.scrollLeft >= max - 12) {
      track.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }
    if (delta < 0 && track.scrollLeft <= 12) {
      track.scrollTo({ left: max, behavior: "smooth" });
      return;
    }
    track.scrollTo({ left: Math.max(0, Math.min(max, nextLeft)), behavior: "smooth" });
  };
  prev?.addEventListener("click", () => go(-1));
  next?.addEventListener("click", () => go(1));
  root.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(-1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      go(1);
    }
  });
  if (dotsWrap && slides.length) {
    dotsWrap.innerHTML = slides
      .map((_, i) => `<button type="button" class="works-dot" aria-label="Zdjęcie ${i + 1}"></button>`)
      .join("");
    const dots = [...dotsWrap.children];
    const sync = () => {
      const i = Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / step())));
      dots.forEach((dot, n) => {
        dot.classList.toggle("is-on", n === i);
        if (n === i) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
      if (countEl) {
        countEl.innerHTML = `<strong>${pad(i + 1)}</strong><span> / ${pad(slides.length)}</span>`;
      }
    };
    dots.forEach((dot, n) => {
      dot.addEventListener("click", () => {
        track.scrollTo({ left: n * step(), behavior: "smooth" });
      });
    });
    track.addEventListener("scroll", sync, { passive: true });
    sync();
  }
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
      if (!img) return;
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
