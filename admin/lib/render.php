<?php
/**
 * Сборка сайта из content/site.json: index.html (по шаблону admin/template/page.php)
 * и js/data/products.js (каталог и настройки для скриптов).
 * Посетителям отдаются готовые файлы: PHP на самом сайте не работает, поэтому он быстрый,
 * живёт на любом хостинге и открывается двойным кликом.
 */
declare(strict_types=1);

const TONES = ['rose', 'lime', 'sky', 'lilac', 'mint'];

/* ---------------- помощники шаблона ---------------- */

function e($s): string
{
    return htmlspecialchars((string) $s, ENT_COMPAT | ENT_SUBSTITUTE, 'UTF-8');
}

/** Текст с акцентом: *слово* → курсив, новая строка → <br>. */
function em($s, string $open = '<em>', string $close = '</em>'): string
{
    $s = preg_replace('/\*([^*\n]+)\*/u', $open . '$1' . $close, e($s));
    return str_replace("\n", '<br>', $s);
}

/** Две последних слова не разрываем: «…У нас так же.» */
function tail($s): string
{
    return preg_replace('/(\S+ \S+)$/u', '<span class="nw">$1</span>', em($s));
}

/** В татарских словах есть свои буквы — отмечаем язык для программ чтения с экрана. */
function tt($s): string
{
    return preg_match('/[әөүҗңһ]/ui', (string) $s) ? ' lang="tt"' : '';
}

function rub($n): string
{
    return preg_replace('/\B(?=(\d{3})+(?!\d))/', ' ', (string) $n) . ' ₽';
}

function digits($s): string
{
    $d = preg_replace('/\D/', '', (string) $s);
    if (strlen($d) === 11 && $d[0] === '8') $d = '7' . substr($d, 1);
    return strlen($d) === 10 ? '7' . $d : $d;
}

/** Как encodeURIComponent в браузере. */
function uric(string $s): string
{
    return strtr(rawurlencode($s), ['%21' => '!', '%27' => "'", '%28' => '(', '%29' => ')', '%2A' => '*', '%7E' => '~']);
}

function wa(array $c, string $text = ''): string
{
    return 'https://wa.me/' . digits($c['contacts']['whatsapp'] ?: $c['contacts']['phone']) . ($text !== '' ? '?text=' . uric($text) : '');
}

/** «ул. Мартына Межлаука, 6» — без разрыва после «ул.» и перед номером дома. */
function street_nb(string $s): string
{
    $s = preg_replace('/^(\S+\.) /u', '$1&nbsp;', e($s));
    return preg_replace('/, (\S+)$/u', ',&nbsp;$1', $s);
}

/** 09:00 → 9:00 */
function hm(string $t): string
{
    return ltrim(substr($t, 0, 2), '0') . substr($t, 2) ?: $t;
}

function day_text(array $d): string
{
    return empty($d['off']) ? hm($d['open']) . '–' . hm($d['close']) : 'выходной';
}

/** Часы одной строкой: «Пн–Сб 9:00–19:00, Вс 10:00–18:00». */
function hours_line(array $hours): string
{
    $names = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    $out = [];
    for ($i = 0; $i < 7; $i = $j) {
        for ($j = $i + 1; $j < 7 && day_text($hours[$j]) === day_text($hours[$i]); $j++);
        $out[] = $names[$i] . ($j - $i > 1 ? '–' . $names[$j - 1] : '') . ' ' . day_text($hours[$i]);
    }
    return implode(', ', $out);
}

/* ---------------- картинки ---------------- */

/** Путь другого размера: img/products/x.webp → img/products/large/x.webp, для загруженных — так же. */
function img_size(string $src, string $size): string
{
    return preg_replace('#^(img/products/|content/uploads/)#', '$1' . $size . '/', $src);
}

function img_wh(string $src): array
{
    static $cache = [];
    if (!isset($cache[$src])) {
        $i = @getimagesize(SITE_ROOT . '/' . $src);
        $cache[$src] = $i ? [$i[0], $i[1]] : [0, 0];
    }
    return $cache[$src];
}

/** Все размеры картинки по возрастанию ширины: [[путь, ширина, высота], …]. */
function img_set(string $src): array
{
    $files = [$src];
    if (preg_match('#^(img/products|content/uploads)/[^/]+$#', $src)) {
        $files[] = img_size($src, 'large');
        $files[] = img_size($src, 'xl');
    } else {
        // рядом лежат уменьшенные копии: hall-main.webp и hall-main-800.webp
        $base = preg_replace('/\.(webp|jpg|png)$/', '', $src);
        foreach (glob(SITE_ROOT . '/' . $base . '-*') ?: [] as $f) {
            if (preg_match('/^' . preg_quote(basename($base), '/') . '-\d{3}\.(webp|jpg|png)$/', basename($f))) $files[] = dirname($src) . '/' . basename($f);
        }
    }
    $out = [];
    foreach ($files as $f) {
        if (!is_file(SITE_ROOT . '/' . $f)) continue;
        [$w, $h] = img_wh($f);
        if ($w) $out[$w] = [$f, $w, $h];
    }
    ksort($out);
    return array_values($out);
}

function img_big(string $src): array
{
    $s = img_set($src);
    return $s ? end($s) : [$src, 0, 0];
}

function srcset(string $src): string
{
    return implode(', ', array_map(fn($s) => e($s[0]) . ' ' . $s[1] . 'w', img_set($src)));
}

/** src + srcset + размеры. $small — показать один уменьшенный файл, без srcset. */
function img_attrs(string $src, string $sizes = '', string $alt = '', bool $small = false): string
{
    $set = img_set($src);
    $big = $set ? end($set) : [$src, 0, 0];
    $first = $set[0] ?? $big;
    $a = 'src="' . e($first[0]) . '"';
    if (!$small && count($set) > 1) $a .= ' srcset="' . srcset($src) . '" sizes="' . e($sizes) . '"';
    if ($big[1]) $a .= ' width="' . $big[1] . '" height="' . $big[2] . '"';
    return $a . ' alt="' . e($alt) . '"';
}

function poster(string $video): string
{
    return preg_replace('/\.(mp4|webm|mov)$/', '.jpg', $video);
}

function video_type(string $v): string
{
    return str_ends_with($v, '.webm') ? 'video/webm' : 'video/mp4';
}

/* ---------------- данные ---------------- */

/** Товары, которые видны на сайте: id → товар. */
function visible_products(array $c): array
{
    $out = [];
    foreach ($c['products'] as $p) if (empty($p['hidden'])) $out[$p['id']] = $p;
    return $out;
}

/** js/data/products.js: то, что нужно скриптам. */
function render_data_js(array $c): string
{
    $flags = JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG;
    $cats = [['id' => 'all', 'name' => $c['catalog']['all'], 'tone' => 'paper']];
    $vis = visible_products($c);
    foreach ($c['categories'] as $cat) {
        // пустые категории на сайте не показываем
        foreach ($vis as $p) if ($p['category'] === $cat['id']) {
            $cats[] = ['id' => $cat['id'], 'name' => $cat['name'], 'tone' => $cat['tone']];
            break;
        }
    }
    $items = [];
    foreach ($vis as $p) {
        $o = [
            'id' => $p['id'], 'category' => $p['category'], 'name' => $p['name'], 'short' => $p['short'],
            'description' => $p['description'], 'weight' => $p['weight'] !== '' ? $p['weight'] : null, 'price' => $p['price'],
        ];
        if ($p['priceFrom']) $o['priceFrom'] = true;
        $note = array_filter([$p['lined'] ? 'с внутренней обшивкой — ' . rub($p['lined']) : '', $p['priceNote']]);
        if ($note) $o['priceNote'] = implode('. ', $note);
        if ($p['variants']) {
            $o['variants'] = $p['variants'];
            if ($p['variantsWord'] !== '') $o['variantsWord'] = $p['variantsWord'];
        }
        $o['images'] = $p['images'];
        if ($p['video']) $o['video'] = $p['video'];
        if ($p['featured']) $o['featured'] = true;
        $o['for'] = $p['for'];
        if ($p['wow']) $o['wow'] = true;
        $o['gift'] = $p['gift'] !== '' ? $p['gift'] : $p['short'];
        $items[] = $o;
    }

    $hours = [];
    foreach ($c['hours'] as $i => $d) {
        $m = fn($t) => (int) substr($t, 0, 2) * 60 + (int) substr($t, 3, 2);
        $hours[($i + 1) % 7] = empty($d['off']) ? [$m($d['open']), $m($d['close'])] : null;
    }
    ksort($hours);
    $b = $c['builder'];
    $g = $c['gift'];
    $lc = fn($s) => mb_strtolower(mb_substr($s, 0, 1)) . mb_substr($s, 1);
    $site = [
        'phone' => $c['contacts']['phone'],
        'wa' => digits($c['contacts']['whatsapp'] ?: $c['contacts']['phone']),
        'maxLink' => $c['contacts']['max'],
        'mapOid' => $c['contacts']['mapOid'],
        'mapTitle' => $c['brand']['name'] . ', ' . $c['contacts']['street'],
        'tag' => $c['brand']['name'] . ' · ' . $c['contacts']['city'],
        'hours' => (object) $hours,
        'zones' => array_map(fn($z) => ['cat' => $z['cat'], 'title' => $z['title'], 'text' => $z['text']], $c['hall']['zones']),
        'shots' => array_map(fn($r) => [img_big($r['img'])[0], $r['caption']], $c['hall']['ribbon']),
        // в корзину кладём только то, что видно на сайте и имеет фото
        'strip' => array_values(array_filter($b['items'], fn($id) => isset($vis[$id]) && $vis[$id]['images'])),
        'kinds' => array_map(fn($k) => ['name' => $k['name'], 'clip' => $k['clip'], 'photo' => $k['photo'] ? img_big($k['photo'])[0] : '', 'label' => $k['alt']], $b['kinds']),
        'chest' => ['open' => $b['open'], 'close' => $b['close'], 'empty' => $b['empty']],
        'who' => (object) array_map($lc, $g['who']),
        'budget' => (object) array_map($lc, $g['budget']),
        'limits' => [$g['low'], $g['mid']],
    ];

    $list = fn($a) => "[\n" . implode('', array_map(fn($x) => '  ' . json_encode($x, $flags) . ",\n", $a)) . ']';
    return "/* Каталог и настройки сайта. Файл собирает админка из content/site.json — руками не править:\n"
        . "   при следующем сохранении он перезапишется. Собрать заново: php admin/tools/build.php */\n"
        . 'window.CATEGORIES = ' . $list($cats) . ";\n\n"
        . 'window.PRODUCTS = ' . $list($items) . ";\n\n"
        . 'window.SITE = ' . json_encode($site, $flags | JSON_PRETTY_PRINT) . ";\n";
}

/** css/style.css?v=<начало md5> — чтобы после обновления браузер не взял старый файл из кэша. */
function asset(string $file): string
{
    return $file . '?v=' . substr((string) @md5_file(SITE_ROOT . '/' . $file), 0, 8);
}

function render_page(array $c): string
{
    $vis = visible_products($c);
    ob_start();
    try {
        (static function (array $c, array $vis): void {
            require ADMIN_DIR . '/template/page.php';
        })($c, $vis);
        return (string) ob_get_contents();
    } finally {
        ob_end_clean();
    }
}

/* ---------------- сборка ---------------- */

/** Подпись всего, от чего зависит index.html, кроме содержимого: шаблон, стили, скрипты. */
function build_sign(): string
{
    $s = '';
    foreach (array_merge(glob(ADMIN_DIR . '/template/*.*') ?: [], [__FILE__], glob(SITE_ROOT . '/css/*.css') ?: [], glob(SITE_ROOT . '/js/*.js') ?: []) as $f) {
        $s .= basename($f) . md5_file($f);
    }
    return md5($s . file_rev(content_path()));
}

/** Собирает оба файла. Сначала готовим всё в памяти: если в шаблоне ошибка, сайт не тронем. */
function build_site(array $c): void
{
    $js = render_data_js($c);
    $jsFile = SITE_ROOT . '/js/data/products.js';
    $old = (string) @file_get_contents($jsFile);
    atomic_write($jsFile, $js);
    try {
        $html = render_page($c);
        if (!str_contains($html, '</html>')) throw new AppError('Страница собралась не полностью. На сайте ничего не изменилось.', 500);
        atomic_write(SITE_ROOT . '/index.html', $html);
    } catch (Throwable $e) {
        if ($old !== '') @file_put_contents($jsFile, $old);
        throw $e;
    }
    @file_put_contents(store_dir() . '/build.sig', build_sign());
}

/** После обновления файлов сайта разработчиком страница пересобирается сама при первом входе в админку. */
function build_if_stale(): void
{
    if ((string) @file_get_contents(store_dir() . '/build.sig') !== build_sign()) build_site(read_json(content_path()));
}
