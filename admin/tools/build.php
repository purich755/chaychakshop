<?php
/**
 * Собрать сайт из content/site.json без захода в админку:
 *   php admin/tools/build.php
 * Нужно после правок шаблона, стилей или скриптов: ссылки на css и js получают новую версию.
 */
declare(strict_types=1);
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
require dirname(__DIR__) . '/lib/bootstrap.php';
ini_set('display_errors', '1');
try {
    // прогоняем через ту же проверку, что и админка: site.json могли править руками
    $c = validate_content(read_json(content_path()));
    build_site($c);
    echo 'Готово: index.html и js/data/products.js, товаров ' . count($c['products']) . "\n";
} catch (Throwable $e) {
    fwrite(STDERR, $e->getMessage() . "\n");
    exit(1);
}
