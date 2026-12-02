<?php
declare(strict_types=1);
require __DIR__ . '/lib/cronache.php';

$site = cronache_config()['site_url'];
header('Content-Type: application/xml; charset=UTF-8');
echo '<?xml version="1.0" encoding="UTF-8"?>', "\n";
?>
<?php
// /cronache/ va in sitemap solo se ha articoli: da vuota è noindex (vedi index.php)
$articles = cronache_articles(false);
?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<?php if ($articles): ?>
  <url><loc><?= e($site) ?>/cronache/</loc></url>
<?php endif; ?>
<?php foreach ($articles as $a): ?>
  <url><loc><?= e($site . '/cronache/' . $a['slug']) ?></loc><lastmod><?= e($a['date']) ?></lastmod></url>
<?php endforeach; ?>
</urlset>
