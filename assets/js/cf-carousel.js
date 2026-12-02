/* Carosello del programma CrossFit: le foto scorrono in continuo (GSAP), rallentano
   al passaggio del mouse o con il focus. Estratto da crossfit.js per la pagina moderna. */
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const story = document.querySelector('[data-carosello]');
  const viewport = document.querySelector('[data-carosello-viewport]');
  const track = document.querySelector('[data-carosello-track]');
  const programPanels = track ? [...track.querySelectorAll('[data-carosello-item]')] : [];
  if (!reduced && story && viewport && track && programPanels.length && window.gsap) {
    viewport.classList.add('is-auto');
    const originalPanels = [...programPanels];
    let programCarouselTween;
    let resizeTimer;

    const removeClones = () => {
      track.querySelectorAll('[data-cf-program-clone]').forEach(clone => clone.remove());
    };

    const buildProgramCarousel = () => {
      programCarouselTween?.kill();
      programCarouselTween = null;
      removeClones();
      gsap.set(track, { x:0 });

      const trackStyles = getComputedStyle(track);
      const gap = parseFloat(trackStyles.columnGap || trackStyles.gap) || 0;
      const sequenceWidth = originalPanels.reduce((total, panel) => total + panel.getBoundingClientRect().width, 0) + gap * Math.max(0, originalPanels.length - 1);
      if (sequenceWidth <= 0) return;

      originalPanels.forEach(panel => {
        const clone = panel.cloneNode(true);
        clone.dataset.cfProgramClone = '';
        clone.setAttribute('aria-hidden', 'true');
        track.appendChild(clone);
      });

      const duration = Math.max(22, sequenceWidth / 100);
      programCarouselTween = gsap.to(track, {
        x: -(sequenceWidth + gap),
        duration,
        ease:'none',
        repeat:-1
      });
    };

    const slowProgramCarousel = () => programCarouselTween?.timeScale(.25);
    const resumeProgramCarousel = () => programCarouselTween?.timeScale(1);

    viewport.addEventListener('mouseenter', slowProgramCarousel);
    viewport.addEventListener('mouseleave', resumeProgramCarousel);
    viewport.addEventListener('focusin', slowProgramCarousel);
    viewport.addEventListener('focusout', resumeProgramCarousel);

    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(buildProgramCarousel, 180);
    });

    if (document.readyState === 'complete') buildProgramCarousel();
    else window.addEventListener('load', buildProgramCarousel, { once:true });
    buildProgramCarousel();
  }
})();
