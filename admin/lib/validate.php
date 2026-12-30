<?php
/**
 * Проверка того, что пришло из админки, перед записью в content/site.json.
 * Поля и ограничения — в admin/schema.json. Сюда попадают только известные поля нужного вида,
 * ошибки — человеческим языком, с указанием места.
 */
declare(strict_types=1);

function schema(): array
{
    static $s = null;
    if ($s === null) {
        $s = json_decode((string) @file_get_contents(ADMIN_DIR . '/schema.json'), true);
        if (!is_array($s) || !isset($s['tabs'])) throw new AppError('Не найден файл admin/schema.json. Сообщите разработчику.', 500);
    }
    return $s;
}

function str_field($v, int $max, string $where, bool $required = false, bool $multiline = false): string
{
    if ($v === null) $v = '';
    if (!is_string($v) && !is_int($v)) throw new AppError("$where: неверное значение.");
    $s = str_replace("\r\n", "\n", (string) $v);
    // управляющие символы убираем; переносы строк — только там, где они нужны; неразрывные пробелы бережём
    $s = preg_replace($multiline ? '/[^\P{C}\n]/u' : '/\p{C}/u', $multiline ? '' : ' ', $s);
    if ($s === null) throw new AppError("$where: текст повреждён, введите его заново.");
    $s = trim(preg_replace($multiline ? '/ {2,}| +(?=\n)/' : '/ {2,}/', ' ', $s));
    if ($multiline) $s = preg_replace("/ ?\n ?/", "\n", $s);
    if ($required && $s === '') throw new AppError("$where: заполните это поле.");
    if (mb_strlen($s) > $max) throw new AppError("$where: слишком длинно — до $max знаков, сейчас " . mb_strlen($s) . '.');
    return $s;
}

function slug_id($v): string
{
    return (is_string($v) && preg_match('/^[a-z0-9][a-z0-9-]{0,60}$/', $v) && $v !== 'all') ? $v : 'n' . bin2hex(random_bytes(4));
}

/** Картинка: файл из img/ или загруженный в content/uploads/. */
function image_path($v, string $where): string
{
    $ok = is_string($v) && (preg_match('#^img/[a-z0-9/_-]+\.(webp|jpg|png)$#', $v) || preg_match('#^' . UPLOAD_DIR . '/ph-\d{14}-[0-9a-f]{6}\.(webp|jpg)$#', $v));
    if (!$ok || !is_file(SITE_ROOT . '/' . $v)) throw new AppError("$where: файл фото не найден. Загрузите его заново.");
    return $v;
}

function video_path($v, string $where): string
{
    $ok = is_string($v) && (preg_match('#^video/[a-z0-9-]+\.mp4$#', $v) || preg_match('#^' . UPLOAD_DIR . '/vid-\d{14}-[0-9a-f]{6}\.(mp4|webm|mov)$#', $v));
    if (!$ok || !is_file(SITE_ROOT . '/' . $v)) throw new AppError("$where: файл видео не найден. Загрузите его заново.");
    return $v;
}

function int_field($v, int $min, int $max, string $where): int
{
    if (is_string($v)) $v = str_replace([' ', "\u{00A0}"], '', trim($v));
    if (!(is_int($v) || (is_string($v) && preg_match('/^\d{1,9}$/', $v)) || (is_float($v) && floor($v) === $v))) throw new AppError("$where: нужно целое число.");
    $n = (int) $v;
    if ($n < $min || $n > $max) throw new AppError("$where: число от $min до $max.");
    return $n;
}

function hours_field($v): array
{
    $days = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'];
    if (!is_array($v) || count($v) !== 7) throw new AppError('Часы работы повреждены. Обновите страницу.');
    $out = [];
    foreach ($days as $i => $name) {
        $d = is_array($v[$i] ?? null) ? $v[$i] : [];
        $off = !empty($d['off']);
        foreach (['open', 'close'] as $k) {
            if (!is_string($d[$k] ?? null) || !preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $d[$k])) {
                if (!$off) throw new AppError("Часы работы, $name: укажите время.");
                $d[$k] = $k === 'open' ? '09:00' : '19:00';
            }
        }
        if (!$off && $d['open'] >= $d['close']) throw new AppError("Часы работы, $name: закрытие должно быть позже открытия.");
        $out[] = ['off' => $off, 'open' => $d['open'], 'close' => $d['close']];
    }
    if (count(array_filter($out, fn($d) => !$d['off'])) === 0) throw new AppError('Часы работы: хотя бы один день должен быть рабочим.');
    return $out;
}

/** Проверка одного поля по его описанию в схеме. $ctx — id товаров и разделов. */
function by_schema(array $f, $v, string $where, array $ctx)
{
    $label = $f['label'] ?? '';
    $w = $label !== '' ? "$where → $label" : $where;
    $max = (int) ($f['max'] ?? 300);
    $req = !empty($f['required']);
    switch ($f['type']) {
        case 'text':
            $s = str_field($v, $max, $w, $req);
            if (!empty($f['digits']) && $s !== '' && !preg_match('/^\d+$/', $s)) throw new AppError("$w: только цифры.");
            return $s;
        case 'area':
            return str_field($v, $max, $w, $req, true);
        case 'url':
            $s = str_field($v, $max, $w, $req);
            if ($s !== '' && !preg_match('#^https?://[^\s<>"\']+$#iu', $s)) throw new AppError("$w: ссылка должна начинаться с https://");
            return $s;
        case 'tel':
            $s = str_field($v, 30, $w, $req);
            if ($s !== '' && (!preg_match('/^[\d\s()+-]+$/u', $s) || strlen(digits($s)) !== 11)) throw new AppError("$w: проверьте номер, например +7 (962) 552-71-98.");
            return $s;
        case 'num':
            return int_field($v, (int) ($f['min'] ?? 0), $max, $w);
        case 'price':
            if ($v === null || $v === '') {
                if ($req) throw new AppError("$w: укажите цену.");
                return null;
            }
            return int_field($v, 1, 10_000_000, $w);
        case 'bool':
            return (bool) $v;
        case 'select':
            $keys = array_column($f['options'], 0);
            return in_array($v, $keys, true) ? $v : $keys[0];
        case 'tone':
            return in_array($v, TONES, true) ? $v : TONES[0];
        case 'checks':
            return array_values(array_filter(array_column($f['options'], 0), fn($k) => in_array($k, (array) $v, true)));
        case 'category':
            if (!isset($ctx['cats'][$v])) throw new AppError("$w: выберите раздел каталога.");
            return $v;
        case 'product':
            if (!is_string($v) || !isset($ctx['prods'][$v])) throw new AppError("$w: выберите товар.");
            return $v;
        case 'products':
            // товар могли удалить — просто убираем его из списка
            return array_slice(array_values(array_unique(array_filter((array) $v, fn($id) => is_string($id) && isset($ctx['prods'][$id])))), 0, $max);
        case 'image':
            if ($v === null || $v === '') {
                if ($req) throw new AppError("$w: добавьте фото.");
                return null;
            }
            return image_path($v, $w);
        case 'images':
            $o = [];
            foreach (array_values((array) $v) as $i => $img) $o[] = image_path($img, "$w, № " . ($i + 1));
            if (count($o) > $max) throw new AppError("$w: не больше $max.");
            return $o;
        case 'video':
            return $v === null || $v === '' ? null : video_path($v, $w);
        case 'id':
            return slug_id($v);
        case 'hours':
            return hours_field($v);
        case 'object':
            if (!is_array($v)) $v = [];
            $o = [];
            foreach ($f['fields'] as $sub) $o[$sub['k']] = by_schema($sub, $v[$sub['k']] ?? null, $w, $ctx);
            return $o;
        case 'zones':
        case 'list':
            if ($v === null) $v = [];
            if (!is_array($v) || !array_is_list($v)) throw new AppError("$w: список повреждён. Обновите страницу.");
            if (count($v) > $max) throw new AppError("$w: не больше $max.");
            if (count($v) < (int) ($f['min'] ?? 0)) throw new AppError("$w: нужен хотя бы один пункт.");
            $o = [];
            foreach ($v as $i => $item) {
                if (!is_array($item)) throw new AppError("$w, № " . ($i + 1) . ': пункт повреждён.');
                $name = isset($f['itemLabel']) && is_string($item[$f['itemLabel']] ?? null) ? trim($item[$f['itemLabel']]) : '';
                $wi = $name !== '' ? "$w, «" . mb_strimwidth($name, 0, 40, '…') . '»' : "$w, № " . ($i + 1);
                $row = [];
                foreach ($f['fields'] as $sub) $row[$sub['k']] = by_schema($sub, $item[$sub['k']] ?? null, $wi, $ctx);
                $o[] = $row;
            }
            return $o;
    }
    throw new AppError("$w: неизвестный тип поля.", 500);
}

function validate_content($in): array
{
    if (!is_array($in)) throw new AppError('Данные не получены. Обновите страницу.');
    foreach (['products', 'categories'] as $k) if (!is_array($in[$k] ?? null) || !array_is_list($in[$k])) throw new AppError('Данные повреждены. Обновите страницу.');

    // id товаров и разделов: одинаковых быть не должно, на них ссылаются корзина, таблица сундуков и точки зала
    $ctx = ['cats' => [], 'prods' => []];
    foreach (['categories' => 'cats', 'products' => 'prods'] as $k => $c) {
        foreach ($in[$k] as $i => $row) {
            if (!is_array($row)) throw new AppError('Данные повреждены. Обновите страницу.');
            $id = slug_id($row['id'] ?? null);
            if (isset($ctx[$c][$id])) $id = slug_id(null);
            $in[$k][$i]['id'] = $id;
            $ctx[$c][$id] = true;
        }
    }

    $out = [];
    foreach (schema()['tabs'] as $tab) {
        foreach ($tab['blocks'] as $b) $out[$b['key']] = by_schema($b, $in[$b['key']] ?? null, $b['title'], $ctx);
    }

    // связи между разделами
    if (!visible_products($out)) throw new AppError('Все товары скрыты — каталог на сайте опустеет. Оставьте хотя бы один.');
    if ($out['gift']['mid'] <= $out['gift']['low']) throw new AppError('Подбор подарка: средняя сумма должна быть больше недорогой.');
    $names = [];
    foreach ($out['builder']['kinds'] as $kd) {
        if ($kd['clip'] === 'photo' && !$kd['photo']) throw new AppError("Корзина, сундук «{$kd['name']}»: загрузите фото или выберите ролик.");
        if (isset($names[$kd['name']])) throw new AppError("Корзина: два сундука называются «{$kd['name']}». Назовите их по-разному.");
        $names[$kd['name']] = true;
    }
    return $out;
}
