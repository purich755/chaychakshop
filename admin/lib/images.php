<?php
/**
 * Загрузка фото и видео. Фото проверяем по содержимому, поворачиваем по EXIF и пережимаем через GD
 * в те же размеры, что у остальных фото сайта (WebP, если GD умеет, иначе JPEG). Имя файла даём сами.
 * Пережатие заодно выбрасывает геометку телефона и всё постороннее из файла.
 */
declare(strict_types=1);

const UPLOAD_DIR = 'content/uploads';
const UPLOAD_MAX = 20 * 1024 * 1024;
/** папка → ширина: карточка, окно товара, превью, на весь экран */
const UPLOAD_SIZES = ['' => 800, 'large/' => 1400, 'thumb/' => 360, 'xl/' => 2400];
const UPLOAD_QUALITY = 82;
const VIDEO_MAX = 200 * 1024 * 1024;

function upload_error_text(int $code): string
{
    return match ($code) {
        UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE => 'Фото слишком большое для хостинга. Попробуйте другое или уменьшите его.',
        UPLOAD_ERR_PARTIAL => 'Фото загрузилось не до конца. Попробуйте ещё раз.',
        UPLOAD_ERR_NO_FILE => 'Выберите фото.',
        default => 'Не получилось загрузить фото. Попробуйте ещё раз.',
    };
}

function upload_path(string $sub = ''): string
{
    $dir = SITE_ROOT . '/' . UPLOAD_DIR . '/' . $sub;
    if (!is_dir($dir) && !@mkdir($dir, 0775, true)) throw new AppError('Нет папки для фото ' . UPLOAD_DIR . '/. Сообщите разработчику.', 500);
    if (!is_writable($dir)) throw new AppError('Нет прав на запись в папку ' . UPLOAD_DIR . '/. Сообщите разработчику.', 500);
    return rtrim($dir, '/') . '/';
}

/** Открывает присланный файл как картинку GD, уже повёрнутую как надо. Возвращает [картинка, есть ли прозрачность]. */
function open_image(array $file): array
{
    if (!extension_loaded('gd')) throw new AppError('На хостинге не включена обработка изображений (GD). Сообщите разработчику.', 500);
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) throw new AppError(upload_error_text((int) ($file['error'] ?? 4)));
    $tmp = $file['tmp_name'] ?? '';
    if (!is_uploaded_file($tmp)) throw new AppError('Не получилось загрузить фото.');
    if (filesize($tmp) > UPLOAD_MAX) throw new AppError('Фото слишком большое — до 20 МБ.');

    // тип — по содержимому файла, на имя и расширение не смотрим
    $info = @getimagesize($tmp);
    $type = $info[2] ?? 0;
    if (!in_array($type, [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true)) {
        throw new AppError('Этот файл не открывается как фото. Подойдут JPG, PNG или WebP — например, сохраните снимок заново или сделайте скриншот.');
    }
    [$w, $h] = $info;
    if ($w < 200 || $h < 200) throw new AppError('Фото слишком маленькое — нужно хотя бы 200 точек по каждой стороне.');
    if ($w * $h > 60_000_000) throw new AppError('Фото слишком большого размера в пикселях.');
    @ini_set('memory_limit', '512M');

    $img = match ($type) {
        IMAGETYPE_JPEG => @imagecreatefromjpeg($tmp),
        IMAGETYPE_PNG => @imagecreatefrompng($tmp),
        IMAGETYPE_WEBP => function_exists('imagecreatefromwebp') ? @imagecreatefromwebp($tmp) : false,
    };
    if (!$img) throw new AppError('Не получилось открыть фото — возможно, файл повреждён.');

    // фото с телефона часто «лежат на боку»: поворачиваем по EXIF
    if ($type === IMAGETYPE_JPEG && function_exists('exif_read_data')) {
        $o = (int) ((@exif_read_data($tmp) ?: [])['Orientation'] ?? 1);
        $rot = [3 => 180, 6 => -90, 8 => 90][$o] ?? 0;
        if ($rot && ($r = imagerotate($img, $rot, 0))) $img = $r;
    }
    return [$img, $type !== IMAGETYPE_JPEG];
}

function resized($img, int $width, bool $alpha)
{
    $w = imagesx($img);
    $h = imagesy($img);
    $nw = min($width, $w);
    $nh = (int) max(1, round($h * $nw / $w));
    $out = imagecreatetruecolor($nw, $nh);
    if ($alpha) {
        // логотипы на прозрачном фоне остаются прозрачными
        imagealphablending($out, false);
        imagesavealpha($out, true);
        imagefill($out, 0, 0, imagecolorallocatealpha($out, 0, 0, 0, 127));
    } else {
        imagefill($out, 0, 0, imagecolorallocate($out, 255, 255, 255));
    }
    imagecopyresampled($out, $img, 0, 0, 0, 0, $nw, $nh, $w, $h);
    return $out;
}

/** Фото из формы → путь основного файла. Остальные размеры лежат рядом: large/, thumb/, xl/. */
function process_upload(array $file): string
{
    [$img, $alpha] = open_image($file);
    $webp = function_exists('imagewebp');
    $name = sprintf('ph-%s-%s.%s', date('YmdHis'), bin2hex(random_bytes(3)), $webp ? 'webp' : 'jpg');
    $written = [];
    try {
        foreach (UPLOAD_SIZES as $sub => $width) {
            if ($sub === 'xl/' && imagesx($img) < 1700) continue; // крупнее large делать не из чего
            $out = resized($img, $width, $alpha && $webp);
            $path = upload_path($sub) . $name;
            if (!($webp ? imagewebp($out, $path, UPLOAD_QUALITY) : imagejpeg($out, $path, UPLOAD_QUALITY))) throw new AppError('Не получилось сохранить фото: на хостинге могло закончиться место.', 500);
            @chmod($path, 0664);
            $written[] = $path;
        }
    } catch (Throwable $e) {
        foreach ($written as $p) @unlink($p);
        throw $e;
    }
    return UPLOAD_DIR . '/' . $name;
}

/**
 * Видео кладём как есть: пережать его на обычном хостинге нечем. Тип проверяем по содержимому, имя даём сами.
 * Обложка — кадр, который снял браузер; лежит рядом с тем же именем и расширением .jpg.
 */
function process_video_upload(array $file, ?array $posterFile): string
{
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) throw new AppError(str_replace(['Фото', 'фото', 'большое', 'загрузилось'], ['Видео', 'видео', 'большое', 'загрузилось'], upload_error_text((int) ($file['error'] ?? 4))));
    $tmp = $file['tmp_name'] ?? '';
    if (!is_uploaded_file($tmp)) throw new AppError('Не получилось загрузить видео.');
    if (filesize($tmp) > VIDEO_MAX) throw new AppError('Видео слишком большое — до 200 МБ.');
    // смотрим на «подпись» файла: у MP4 и MOV — ftyp, у WebM — EBML
    $head = (string) file_get_contents($tmp, false, null, 0, 16);
    $ext = '';
    if (substr($head, 4, 4) === 'ftyp') $ext = str_starts_with(substr($head, 8, 4), 'qt') ? 'mov' : 'mp4';
    elseif (str_starts_with($head, "\x1A\x45\xDF\xA3")) $ext = 'webm';
    if ($ext === '') throw new AppError('Этот файл не открывается как видео. Подойдут MP4, MOV или WebM.');

    $dir = upload_path();
    $name = sprintf('vid-%s-%s', date('YmdHis'), bin2hex(random_bytes(3)));
    if ($posterFile && ($posterFile['error'] ?? 4) === UPLOAD_ERR_OK) {
        [$img] = open_image($posterFile);
        $img = resized($img, 1000, false);
    } else {
        // кадр снять не вышло — ровная зелёная обложка в цвет сайта
        $img = imagecreatetruecolor(720, 960);
        imagefill($img, 0, 0, imagecolorallocate($img, 47, 68, 38));
    }
    if (!imagejpeg($img, "$dir$name.jpg", 84)) throw new AppError('Не получилось сохранить обложку видео.', 500);
    if (!move_uploaded_file($tmp, "$dir$name.$ext")) {
        @unlink("$dir$name.jpg");
        throw new AppError('Не получилось сохранить видео.', 500);
    }
    @chmod("$dir$name.$ext", 0664);
    @chmod("$dir$name.jpg", 0664);
    return UPLOAD_DIR . "/$name.$ext";
}

/**
 * Удаляем загруженные файлы, на которые никто не ссылается — ни сайт, ни резервные копии
 * (иначе «Вернуть версию» покажет пустые картинки). Свежие, меньше суток, не трогаем:
 * их могли загрузить, но ещё не сохранить.
 */
function gc_uploads(): int
{
    $base = SITE_ROOT . '/' . UPLOAD_DIR;
    if (!is_dir($base)) return 0;
    $refs = (string) @file_get_contents(content_path());
    foreach (list_backups() as $b) $refs .= (string) @file_get_contents(store_dir() . '/' . $b['file']);
    $n = 0;
    foreach (array_keys(UPLOAD_SIZES) as $sub) {
        foreach ((array) @scandir("$base/$sub") as $f) {
            if (!is_string($f) || !preg_match('/^((?:ph|vid)-\d{14}-[0-9a-f]{6})\.(webp|jpg|mp4|webm|mov)$/', $f, $m)) continue;
            if (str_contains($refs, $m[1]) || time() - (int) @filemtime("$base/$sub$f") < 86400) continue;
            if (@unlink("$base/$sub$f")) $n++;
        }
    }
    return $n;
}
