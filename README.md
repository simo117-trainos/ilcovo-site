# Sito IL COVO CrossFit Ivrea

Sito statico generato con [Astro](https://astro.build). Il sito pubblicato è l'output della build
(`dist/`), non il contenuto di questo ramo.

## Struttura
- `src/pages/` — una pagina `.astro` per ogni pagina del sito (`prezzi.astro` → `/prezzi`).
- `src/layouts/BaseLayout.astro` — struttura comune: `<head>`, skip link, testata, footer, script comuni.
- `src/components/` — `Head`, `Header` (menu), `Footer` (unica fonte del footer, anche per /cronache/),
  `SiteFooter`, `CookieConsent`, `SkipLink`.
- `src/config.ts` — versioni `?v=` di CSS e JS. **Se modifichi un CSS/JS cambia qui la versione**
  (e a mano in `public/cronache/lib/layout.php` per le pagine Cronache).
- `public/` — file copiati così come sono: `assets/` (CSS, JS, immagini, video, font), `cronache/` (PHP),
  `.htaccess`, `robots.txt`, `sitemap.xml`, favicon.
- `dev/` — strumenti di test in locale (non pubblicati).

## Lavorare in locale
Serve Node 22 (e PHP 8 per il server di prova che emula `.htaccess`).

```
npm install          # la prima volta
npm run dev          # anteprima con ricarica automatica (http://localhost:4321)
npm run build        # genera dist/
npm run serve        # serve dist/ come in produzione (regole .htaccess, /cronache/ in PHP) su :8080
```

## Test
Con `npm run serve` attivo, in un altro terminale:

```
python3 dev/test_flussi.py http://127.0.0.1:8080   # prenotazione, menu, home senza JS, redirect
python3 dev/shots.py http://127.0.0.1:8080          # screenshot ed errori console
```

## Pubblicazione (automatica)
A ogni push su `main` il workflow `.github/workflows/deploy.yml` esegue `npm ci` + `npm run build`
e pubblica il contenuto di `dist/` sul ramo **`deploy`**. Hostinger (hPanel → Siti web → Avanzate → Git)
pubblica il ramo `deploy` in `public_html`. Si può avviare anche a mano da GitHub:
Actions → "Deploy sito" → Run workflow.

## Tornare indietro
- **Una modifica sbagliata**: `git revert` del commit su `main` e push; il sito si ripubblica da solo.
- **Tornare al sito di prima della migrazione**: in hPanel → Git rimettere come ramo di deploy il ramo
  con il sito statico di prima (`pre-astro`, creato dal commit `81045e9` con
  `git push origin 81045e9:refs/heads/pre-astro`) e avviare il deploy. Dopo il merge di Astro, `main`
  contiene i sorgenti: **non** va più usato come ramo di deploy.
