/* Video hero di /crossfit e /hyrox.
   Prima si vede solo il poster (leggero, è l'elemento LCP); il video parte dopo
   l'evento load, così non contende la banda alle risorse importanti.
   - schermi stretti in verticale: versione ritagliata al centro e leggera (data-src-mobile);
   - altrimenti: versione 1280 px (data-src);
   - niente video con prefers-reduced-motion, Risparmio dati o rete 2G: resta il poster. */
(() => {
  const videos = document.querySelectorAll('video[data-hero-video]');
  if (!videos.length) return;
  const connection = navigator.connection;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = !!(connection && (connection.saveData || /(^|-)2g$/.test(connection.effectiveType || '')));
  if (reduceMotion || saveData) return;

  const start = () => {
    const narrowPortrait = window.matchMedia('(max-width: 767px) and (max-aspect-ratio: 23/20)').matches;
    videos.forEach(video => {
      const src = (narrowPortrait && video.dataset.srcMobile) || video.dataset.src;
      if (!src) return;
      video.muted = true;
      video.src = src;
      const playback = video.play();
      if (playback && playback.catch) playback.catch(() => {});
    });
  };

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once:true });
})();
