<?php
/**
 * Server di sviluppo locale che riproduce le regole di .htaccess (Hostinger/Apache).
 * Uso (dalla root del repository, dopo `npm run build`):
 *   DEV_DOCROOT=dist php -S localhost:8080 -t dist dev/router.php      (oppure: npm run serve)
 * DEV_DOCROOT = cartella servita, assoluta o relativa alla root del repository
 * (predefinita: dist, l'output della build Astro). -t deve indicare la stessa cartella.
 * NON viene usato in produzione.
 */
declare(strict_types=1);

$docroot = getenv('DEV_DOCROOT') ?: 'dist';
$root = realpath(str_starts_with($docroot, '/') ? $docroot : __DIR__ . '/../' . $docroot);
if ($root === false) {
    http_response_code(500);
    exit("Cartella DEV_DOCROOT '$docroot' non trovata: esegui prima npm run build.");
}
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/';
$uri = rawurldecode($uri);
$qs = $_SERVER['QUERY_STRING'] ?? '';
$q = $qs !== '' ? '?' . $qs : '';

function redirect(string $to, int $code): never {
    header('Location: ' . $to, true, $code);
    exit;
}

/**
 * Come .htaccess (mod_deflate + Cache-Control): file di testo compressi in gzip
 * se il browser lo accetta. Disattivabile con DEV_NO_GZIP=1 per misure "senza compressione".
 */
function serve_text(string $file, string $type): never {
    $body = file_get_contents($file);
    header('Content-Type: ' . $type);
    header('Vary: Accept-Encoding');
    $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
    header('Cache-Control: ' . (in_array($ext, ['css', 'js'], true) ? 'public, max-age=31536000, immutable' : 'no-cache'));
    if (!getenv('DEV_NO_GZIP') && str_contains($_SERVER['HTTP_ACCEPT_ENCODING'] ?? '', 'gzip')) {
        header('Content-Encoding: gzip');
        $body = gzencode($body, 6);
    }
    header('Content-Length: ' . strlen($body));
    echo $body;
    exit;
}
const TEXT_TYPES = [
    'css' => 'text/css; charset=UTF-8', 'js' => 'application/javascript; charset=UTF-8',
    'html' => 'text/html; charset=UTF-8', 'svg' => 'image/svg+xml', 'json' => 'application/json',
    'xml' => 'application/xml', 'txt' => 'text/plain; charset=UTF-8',
];

// Cartelle mai accessibili dal web (come .htaccess)
if (preg_match('#^/(dev|\.claude|\.git)(/|$)#', $uri)) {
    http_response_code(403); exit('Forbidden');
}
// Stessa regola di .htaccess: per riattivare la campagna commentala anche lì.
// CAMPAGNA START EXPERIENCE GRATUITA: disattivata. Per riattivarla commenta le 2 righe sotto e aggiorna data-max-booking-date in start-experience.html
if (preg_match('#^/start-experience(\.html)?/?$#i', $uri)) {
    redirect('/prenota-prova' . $q, 302); }
// /nome/ -> /nome se esiste nome.html
if (preg_match('#^/([A-Za-z0-9_-]+)/$#', $uri, $m) && is_file("$root/{$m[1]}.html")) {
    redirect('/' . $m[1] . $q, 301);
}
// Attrezzature disattivata
if (preg_match('#^/attrezzature/?$#', $uri)) {
    redirect('/', 302);
}
// /index.html -> /
if ($uri === '/index.html') {
    redirect('/' . $q, 301);
}
// *.html -> senza estensione (esclusi components/ e assets/)
if (preg_match('#^/(.+?)\.html$#', $uri, $m) && !preg_match('#^/(components|assets)/#i', $uri)) {
    redirect('/' . $m[1] . $q, 301);
}

// Cronache (PHP con il suo .htaccess)
if (preg_match('#^/cronache(/.*)?$#', $uri, $m)) {
    $sub = ltrim($m[1] ?? '/', '/');
    if ($uri === '/cronache') { redirect('/cronache/' . $q, 301); }
    if (preg_match('#^(lib|cache|demo)(/|$)#', $sub) || preg_match('#^(config\.local\.php|README\.md)$#', $sub)) {
        http_response_code(403); exit('Forbidden');
    }
    $map = ['' => 'index.php', 'feed.xml' => 'feed.php', 'sitemap.xml' => 'sitemap.php'];
    if (isset($map[$sub])) { chdir("$root/cronache"); require "$root/cronache/{$map[$sub]}"; exit; }
    if (is_file("$root/cronache/$sub")) { return false; }
    if (preg_match('#^([a-z0-9-]+)/?$#', $sub, $mm)) {
        $_GET['slug'] = $mm[1]; chdir("$root/cronache"); require "$root/cronache/articolo.php"; exit;
    }
}

$path = $root . $uri;
if ($uri === '/' ) { serve_text("$root/index.html", TEXT_TYPES['html']); }
if (is_file($path)) {
    $ext = strtolower(pathinfo($path, PATHINFO_EXTENSION));
    if (isset(TEXT_TYPES[$ext])) { serve_text($path, TEXT_TYPES[$ext]); }
    return false;
}
// URL pulito -> file .html (solo primo livello, come in produzione)
if (preg_match('#^/([^/]+)$#', $uri, $m) && is_file("$root/{$m[1]}.html")) {
    serve_text("$root/{$m[1]}.html", TEXT_TYPES['html']);
}
http_response_code(404);
echo '404 Not Found';
