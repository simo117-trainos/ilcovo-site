<?php
/**
 * Server di sviluppo locale che riproduce le regole di .htaccess (Hostinger/Apache).
 * Uso:  php -S localhost:8080 -t . dev/router.php   (dalla root del repository)
 * NON viene usato in produzione.
 */
declare(strict_types=1);

$root = realpath(__DIR__ . '/..');
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/';
$uri = rawurldecode($uri);
$qs = $_SERVER['QUERY_STRING'] ?? '';
$q = $qs !== '' ? '?' . $qs : '';

function redirect(string $to, int $code): never {
    header('Location: ' . $to, true, $code);
    exit;
}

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
if ($uri === '/' ) { readfile("$root/index.html"); exit; }
if (is_file($path)) { return false; }
// URL pulito -> file .html (solo primo livello, come in produzione)
if (preg_match('#^/([^/]+)$#', $uri, $m) && is_file("$root/{$m[1]}.html")) {
    header('Content-Type: text/html; charset=UTF-8');
    readfile("$root/{$m[1]}.html");
    exit;
}
http_response_code(404);
echo '404 Not Found';
