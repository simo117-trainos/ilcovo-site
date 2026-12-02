// @ts-check
import { defineConfig } from 'astro/config';

// Sito statico: ogni pagina diventa un file nome.html nella root di dist/
// (es. src/pages/prezzi.astro -> dist/prezzi.html), come prima della migrazione.
// Il .htaccess di produzione serve /prezzi da prezzi.html e redireziona *.html -> URL pulito.
export default defineConfig({
  site: 'https://ilcovocrossfitivrea.com',
  output: 'static',
  trailingSlash: 'ignore',
  build: {
    format: 'file',
    // nessuna cartella _astro: le pagine non usano CSS/JS gestiti dal bundler
    inlineStylesheets: 'never',
  },
  // HTML non compresso: gli spazi tra elementi inline restano identici all'originale
  // (comprimerli cambierebbe di qualche pixel l'impaginazione).
  compressHTML: false,
  devToolbar: { enabled: false },
});
