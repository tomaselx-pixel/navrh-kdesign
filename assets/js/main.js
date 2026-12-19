(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Mobile drawer
  const toggle = document.querySelector(".nav-toggle");
  const drawer = document.getElementById("mobile-drawer");
  if (toggle && drawer) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      drawer.hidden = open;
    });
    drawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        toggle.setAttribute("aria-expanded", "false");
        drawer.hidden = true;
      });
    });
  }

  // 2. Hero Blueprint -> Photo scroll reveal
  const track = document.getElementById("uvod");
  const stage = document.getElementById("heroStage");
  const hudPhase = document.getElementById("hudPhase");
  const hudPct = document.getElementById("hudPct");
  const hudFill = document.getElementById("hudFill");

  function updateHero() {
    if (!track || !stage || reduced) return;
    const rect = track.getBoundingClientRect();
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
    track.style.setProperty("--p", progress.toFixed(4));
    stage.classList.toggle("is-wiping", progress > 0.015 && progress < 0.985);
    const pct = Math.round(progress * 100);
    if (hudPct) hudPct.textContent = pct + " %";
    if (hudFill) hudFill.style.width = pct + "%";
    if (hudPhase) {
      if (pct < 20) hudPhase.textContent = "01 / TECHNICKÝ VÝKRES";
      else if (pct < 85) hudPhase.textContent = "02 / PROMĚNA V REALIZACI";
      else hudPhase.textContent = "03 / HOTOVÁ KUCHYŇ";
    }
  }

  let ticking = false;
  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        updateHero();
        ticking = false;
      });
      ticking = true;
    }
  }
  if (!reduced) {
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateHero, { passive: true });
    updateHero();
  }

  // 3. Gallery filtering + service card jump links
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const items = Array.from(document.querySelectorAll(".gallery-item"));

  function applyFilter(cat) {
    filterBtns.forEach((btn) => {
      const active = btn.dataset.filter === cat;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    items.forEach((item) => {
      item.hidden = !(cat === "all" || item.dataset.cat === cat);
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => applyFilter(btn.dataset.filter || "all"));
  });

  document.querySelectorAll("[data-filter-jump]").forEach((link) => {
    link.addEventListener("click", () => {
      applyFilter(link.dataset.filterJump || "all");
    });
  });

  // 4. Keyboard-accessible Lightbox
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCap = document.getElementById("lbCap");
  const lbClose = document.getElementById("lbClose");
  const lbPrev = document.getElementById("lbPrev");
  const lbNext = document.getElementById("lbNext");
  let visibleItems = [];
  let currentIdx = 0;
  let lastTrigger = null;

  function renderLightbox(idx) {
    if (!visibleItems.length) return;
    currentIdx = (idx + visibleItems.length) % visibleItems.length;
    const el = visibleItems[currentIdx];
    lbImg.src = el.dataset.full || "";
    lbImg.alt = el.dataset.title || "";
    lbCap.textContent = (el.dataset.catLabel ? el.dataset.catLabel + " · " : "") + (el.dataset.title || "");
  }

  function openLightbox(el) {
    visibleItems = items.filter((it) => !it.hidden);
    const idx = visibleItems.indexOf(el);
    if (idx < 0) return;
    lastTrigger = el;
    renderLightbox(idx);
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    lbClose.focus();
  }

  function closeLightbox() {
    lb.hidden = true;
    document.body.style.overflow = "";
    if (lastTrigger) lastTrigger.focus();
  }

  items.forEach((el) => el.addEventListener("click", () => openLightbox(el)));
  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) lbPrev.addEventListener("click", () => renderLightbox(currentIdx - 1));
  if (lbNext) lbNext.addEventListener("click", () => renderLightbox(currentIdx + 1));
  if (lb) {
    lb.addEventListener("click", (e) => {
      if (e.target === lb) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (!lb || lb.hidden) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") renderLightbox(currentIdx - 1);
    else if (e.key === "ArrowRight") renderLightbox(currentIdx + 1);
  });

  // 5. Demo-only inquiry form validation
  const form = document.getElementById("inquiryForm");
  const status = document.getElementById("formStatus");
  if (form && status) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const contact = form.contact.value.trim();
      const msg = form.message.value.trim();
      if (!name || !contact || !msg) {
        status.className = "form-status is-error";
        status.textContent = "Vyplňte prosím jméno, telefon nebo e-mail a stručný popis zakázky.";
        return;
      }
      status.className = "form-status";
      status.innerHTML =
        "Formulář v této ukázce data nikam neodesílá. Pro skutečnou poptávku volejte " +
        '<a href="tel:+420777172363">+420 777 172 363</a> / <a href="tel:+420776762901">+420 776 762 901</a> ' +
        'nebo pište na <a href="mailto:hana.kovarikova@k-design.cz">hana.kovarikova@k-design.cz</a>.';
    });
  }
})();
