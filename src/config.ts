/**
 * Versioni ?v= dei file statici in public/assets (cache del browser 1 anno "immutable",
 * vedi .htaccess). REGOLA: quando modifichi un CSS/JS cambia qui la sua versione.
 * Le pagine Cronache (public/cronache/lib/layout.php) hanno le stesse versioni scritte
 * a mano: aggiornale anche lì.
 */
export const V = '20261202f2';
/** footer.js è stato modificato nella migrazione (non scarica il footer se è già nella pagina). */
export const V_FOOTER_JS = '20261202a1';

export const SITE_URL = 'https://ilcovocrossfitivrea.com';
export const OG_IMAGE = `${SITE_URL}/assets/images/social/il-covo-og.jpg`;
/** home.css e home.js (solo la home): versione separata, non tocca le pagine Cronache. */
export const V_HOME = '20261203h1';
