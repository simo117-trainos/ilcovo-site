/* Home moderna: chip "Prossima classe", video testimonianze, barra fissa mobile,
   entrate allo scroll. Solo la home (caricato da src/pages/index.astro). */
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Prossima classe (ora di Roma, dagli orari di src/data/orari.ts) ---------- */
  const chip = document.querySelector("[data-next-class]");
  const chipText = chip?.querySelector("[data-next-class-text]");
  let orari = null;
  try { orari = chip ? JSON.parse(chip.dataset.orari || "null") : null; } catch (_) { orari = null; }

  const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
  const WEEKDAY = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  const romeNow = () => {
    const parts = {};
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Rome", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(new Date()).forEach(p => { parts[p.type] = p.value; });
    return { giorno: WEEKDAY[parts.weekday], ora: `${parts.hour}:${parts.minute}` };
  };

  const prossimaClasse = () => {
    const now = romeNow();
    if (now.giorno === undefined) return null;
    for (let offset = 0; offset < 8; offset++) {
      const giorno = (now.giorno + offset) % 7;
      const classi = (orari[giorno] || []).filter(([ora]) => offset > 0 || ora > now.ora);
      if (classi.length) {
        const [ora, tipo] = classi[0];
        const quando = offset === 0 ? "oggi" : offset === 1 ? "domani" : GIORNI[giorno];
        return `${quando} ${ora} · ${tipo}`;
      }
    }
    return null;
  };

  const aggiornaChip = () => {
    const testo = prossimaClasse();
    if (!testo) { chip.hidden = true; return; }
    chipText.textContent = `Prossima classe: ${testo}`;
    chip.hidden = false;
  };
  if (chip && chipText && orari && window.Intl) {
    try {
      aggiornaChip();
      setInterval(aggiornaChip, 60000);
    } catch (_) { chip.hidden = true; }
  }

  /* ---------- Video testimonianze: pulsante play vero, controlli dopo l'avvio ---------- */
  document.querySelectorAll(".hm-story__media").forEach(media => {
    const video = media.querySelector("video");
    const button = media.querySelector(".hm-story__play");
    if (!video || !button) return;
    video.controls = false;
    button.hidden = false;
    const avvia = () => {
      if (!video.getAttribute("poster") && video.dataset.poster) video.setAttribute("poster", video.dataset.poster);
      button.hidden = true;
      video.controls = true;
      video.focus({ preventScroll: true });
      video.play().catch(() => { /* il browser ha bloccato la riproduzione: restano i controlli */ });
    };
    button.addEventListener("click", avvia);
    video.addEventListener("click", () => { if (!video.controls) avvia(); });
    video.addEventListener("play", () => { button.hidden = true; video.controls = true; });
  });

  /* ---------- Header: CTA nascosta finché si vede quella dell'hero ---------- */
  const ctaHero = document.querySelector("[data-hero-cta]");
  if (ctaHero && "IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      document.documentElement.classList.toggle("hm-hero-cta-visibile", entry.isIntersecting);
    }).observe(ctaHero);
  }

  /* ---------- Barra fissa mobile: dopo il bottone dell'hero, nascosta sul footer ---------- */
  const bar = document.querySelector("[data-sticky-cta]");
  const heroCta = document.querySelector("[data-hero-cta]");
  if (bar && heroCta && "IntersectionObserver" in window) {
    let passatoHero = false;
    let footerVisibile = false;
    const aggiorna = () => bar.classList.toggle("is-visible", passatoHero && !footerVisibile);
    new IntersectionObserver(([entry]) => {
      passatoHero = !entry.isIntersecting && entry.boundingClientRect.top < 0;
      aggiorna();
    }).observe(heroCta);
    const footer = document.querySelector("[data-site-footer]");
    if (footer) {
      new IntersectionObserver(([entry]) => {
        footerVisibile = entry.isIntersecting;
        aggiorna();
      }, { threshold: 0.02 }).observe(footer);
    }
  }

  /* ---------- Entrate leggere allo scroll (solo elementi sotto la piega) ---------- */
  if (!reduceMotion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove("is-pending");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    const piega = window.innerHeight;
    document.querySelectorAll(".hm-reveal").forEach(el => {
      if (el.getBoundingClientRect().top < piega) return;
      el.classList.add("is-pending");
      io.observe(el);
    });
  }
})();
