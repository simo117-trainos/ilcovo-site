(() => {
  const mount = document.querySelector("[data-site-footer]");
  if (!mount) return;

  // Nelle pagine generate da Astro il footer è già nell'HTML: niente download.
  // Nella sezione /cronache/ (PHP) il contenitore ha solo i contatti statici: il footer
  // completo si scarica da /components/footer.html, generato dallo stesso componente
  // Footer di Astro (src/components/Footer.astro).
  const ready = mount.querySelector(".site-footer")
    ? Promise.resolve()
    : fetch(new URL("/components/footer.html?v=20261202", window.location.origin))
        // Percorso assoluto: funziona da qualsiasi pagina (anche /cronache/) senza dipendere da <base>.
        .then(response => {
          if (!response.ok) throw new Error(`Footer request failed: ${response.status}`);
          return response.text();
        })
        .then(html => {
          mount.innerHTML = html;
        });

  ready
    .then(() => {
      const bookingCta = mount.querySelector('.site-footer__cta a[href="/prenota-prova"]');
      if (bookingCta && mount.dataset.bookingCta) {
        bookingCta.textContent = mount.dataset.bookingCta;
      }

      const footer = mount.querySelector(".site-footer");
      const floatingActions = document.querySelectorAll(".intro-bottom-pill, #wa");
      if (!footer || !floatingActions.length) return;

      const footerObserver = new IntersectionObserver(([entry]) => {
        floatingActions.forEach(action => {
          action.classList.toggle("is-footer-hidden", entry.isIntersecting);
        });
      }, { threshold:.05 });

      footerObserver.observe(footer);
    })
    .catch(error => console.error("Unable to load shared footer.", error));
})();
