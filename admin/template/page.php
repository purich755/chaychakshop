<?php
/**
 * Шаблон страницы. $c — content/site.json, $vis — видимые товары (id → товар).
 * Правите разметку — правьте здесь, а не в index.html: он собирается из этого файла.
 */
$k = $c['contacts'];
$phone = $k['phone'];
$tel = '+' . digits($phone);
$waLink = e(wa($c));
$tgLink = e($k['telegram']);
$addr = $k['city'] . ', ' . $k['street'];
$ico = fn(string $id) => '<svg class="ico" aria-hidden="true"><use href="#i-' . $id . '"/></svg>';
$n = $c['nav'];
$nav = ['katalog' => $n['katalog'], 'sunduki' => $n['sunduki']];
if ($c['gift']['show']) $nav['podarok'] = $n['podarok'];
$nav['kak-doyti'] = $n['doyti'];
if ($c['treat']['show']) $nav['ugoshchenie'] = $n['ugoshchenie'];
$channels = [];
foreach (['maxChannel' => 'Max', 'tgChannel' => 'Telegram', 'vk' => 'ВКонтакте'] as $key => $name) {
    if ($k[$key] !== '') $channels[] = '<a href="' . e($k[$key]) . '" target="_blank" rel="noopener">' . $name . '</a>';
}
$channels = implode(' · ', $channels);
$tone = fn(int $i, array $set = TONES) => $set[$i % count($set)];
$heroD = $c['hero']['photo'];
$heroM = $c['hero']['photoMobile'] ?: $heroD;
$heroDB = img_big($heroD);
$heroMB = img_big($heroM);
?>
<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= e($c['seo']['title']) ?></title>
<meta name="description" content="<?= e($c['seo']['description']) ?>">
<meta name="theme-color" content="#2F4426">
<meta property="og:type" content="website">
<meta property="og:locale" content="ru_RU">
<meta property="og:title" content="<?= e($c['seo']['title']) ?>">
<meta property="og:description" content="<?= e($c['seo']['ogText']) ?>">
<?php $url = $c['seo']['url'] !== '' ? rtrim($c['seo']['url'], '/') . '/' : ''; $og = img_big($c['seo']['image']); if ($url): ?>
<meta property="og:url" content="<?= e($url) ?>">
<?php endif ?>
<meta property="og:image" content="<?= e($url . $og[0]) ?>">
<meta property="og:image:width" content="<?= $og[1] ?>">
<meta property="og:image:height" content="<?= $og[2] ?>">
<link rel="icon" href="img/brand/favicon-64.png" type="image/png">
<link rel="apple-touch-icon" href="img/brand/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Literata:ital,opsz,wght@0,7..72,300..600;1,7..72,300..500&family=PT+Sans:ital,wght@0,400;0,700;1,400&family=IBM+Plex+Mono:wght@400;500&display=swap&subset=cyrillic,cyrillic-ext">
<link rel="preload" as="image" href="<?= e($heroDB[0]) ?>" imagesrcset="<?= srcset($heroD) ?>" imagesizes="80vw" media="(min-width: 1024px)" fetchpriority="high">
<link rel="preload" as="image" href="<?= e($heroMB[0]) ?>" imagesrcset="<?= srcset($heroM) ?>" imagesizes="100vw" media="(max-width: 1023px)" fetchpriority="high">
<link rel="stylesheet" href="<?= asset('css/style.css') ?>">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<?php readfile(__DIR__ . '/sprite.html') ?>

<a class="skip" href="#main">К содержанию</a>

<!-- Шапка -->
<header class="hdr" data-hdr>
  <div class="hdr__in">
    <a class="hdr__brand" href="#top" aria-label="<?= e($c['brand']['name']) ?> — наверх">
      <img src="<?= e(img_set($c['brand']['logo'])[0][0] ?? $c['brand']['logo']) ?>" width="40" height="40" alt="">
      <span><?= str_replace("\n", '<br> ', e($c['brand']['header'])) ?></span>
    </a>
    <nav class="hdr__nav" aria-label="Разделы">
<?php foreach ($nav as $id => $t): ?>
      <a href="#<?= $id ?>"><?= e($t) ?></a>
<?php endforeach ?>
    </nav>
    <div class="hdr__side">
      <span class="status status--mini" data-status><i class="status__dot"></i><span class="status__text"><?= e(explode(',', hours_line($c['hours']))[0]) ?></span></span>
      <a class="btn btn--brand btn--sm" href="<?= $waLink ?>" target="_blank" rel="noopener"><?= e($n['write']) ?></a>
      <button class="burger" type="button" aria-expanded="false" aria-controls="menu" data-burger><span></span><span></span><span class="sr">Меню</span></button>
    </div>
  </div>
</header>

<!-- Мобильное меню: их полотна -->
<div class="menu" id="menu" hidden data-menu data-lenis-prevent>
  <span class="cl cl--sky menu__c"><i class="cloth"></i></span>
  <span class="cl cl--rose menu__c"><i class="cloth"></i></span>
  <span class="cl cl--lime menu__c"><i class="cloth"></i></span>
  <nav class="menu__nav" aria-label="Меню">
<?php foreach ($nav as $id => $t): ?>
    <a href="#<?= $id ?>"><?= e($t) ?></a>
<?php endforeach ?>
  </nav>
  <div class="menu__foot">
    <a class="menu__phone" href="tel:<?= $tel ?>"><?= e($phone) ?></a>
    <p><a href="<?= $waLink ?>" target="_blank" rel="noopener">WhatsApp</a> · <?php if ($tgLink): ?><a href="<?= $tgLink ?>" target="_blank" rel="noopener">Telegram</a> · <?php endif ?><a href="#" data-max-text="Здравствуйте!">Max</a></p>
  </div>
</div>

<main id="main">

<!-- Первый экран: крыльцо магазина и их полотно -->
<?php $h = $c['hero'] ?>
<section class="hero hx" id="top" aria-labelledby="hero-title">
  <div class="hx__photo">
    <picture>
      <source media="(max-width: 1023px)" srcset="<?= srcset($heroM) ?>" sizes="100vw" width="<?= $heroMB[1] ?>" height="<?= $heroMB[2] ?>">
      <img src="<?= e($heroDB[0]) ?>" srcset="<?= srcset($heroD) ?>" sizes="80vw" width="<?= $heroDB[1] ?>" height="<?= $heroDB[2] ?>" alt="<?= e($h['alt']) ?>" fetchpriority="high">
    </picture>
  </div>
  <div class="hx__panel">
    <div class="hx__in">
      <p class="hx__label"><?= e($k['city'] . ' · ' . $k['street']) ?></p>
<?php if ($h['hello'] !== ''): ?>
      <p class="hx__hello"><span lang="tt"><?= e($h['hello']) ?></span></p>
<?php endif ?>
      <h1 class="hx__title" id="hero-title"><?= em($h['title']) ?></h1>
      <p class="hx__lead"><?= em($h['lead']) ?></p>
      <div class="hx__cta">
        <a class="btn hx__btn" href="#katalog"><?= e($h['btn']) ?></a>
        <a class="hx__link" href="#kak-doyti"><?= e($h['link']) ?> <?= $ico('arrow') ?></a>
      </div>
      <ul class="hx__facts">
        <?php foreach ($h['facts'] as $f): ?><li><?= e($f['t']) ?></li><?php endforeach ?>

      </ul>
    </div>
    <p class="status hx__status" data-status><i class="status__dot"></i><span class="status__text"><?= e(hours_line($c['hours'])) ?></span></p>
  </div>
</section>

<!-- Каталог «Кучтәнәч» -->
<?php $t = $c['catalog'] ?>
<section class="catalog sec ground ground--cream" id="katalog" aria-labelledby="catalog-title">
  <span class="edge" aria-hidden="true"></span>
  <div class="wrap">
    <header class="catalog__head">
      <p class="label"><?= e($t['label']) ?></p>
      <h2 class="catalog__title" id="catalog-title"><span<?= tt($t['title']) ?>><?= e($t['title']) ?></span></h2>
      <p class="lead catalog__lead"><?= em($t['lead']) ?></p>
    </header>
    <div class="tabs" role="tablist" aria-label="Категории каталога" data-tabs></div>
    <div class="shelf" data-shelf>
      <div class="shelf__boards" aria-hidden="true" data-boards></div>
      <ul class="grid" data-grid aria-live="polite"></ul>
    </div>
    <div class="catalog__end">
      <p class="catalog__more"><?= em($t['more']) ?>
      или напишите в <a href="<?= e(wa($c, $t['msg'])) ?>" target="_blank" rel="noopener">WhatsApp</a> или <a href="#" data-max-text="<?= e($t['msg']) ?>">Max</a>.</p>
    </div>
  </div>
</section>

<!-- Сундуки -->
<?php $s = $c['chest'] ?>
<section class="chest sec ground" id="sunduki" aria-labelledby="chest-title" data-chest>
  <span class="edge" aria-hidden="true"></span>
  <span class="brass brass--top" aria-hidden="true"></span><span class="brass brass--bottom" aria-hidden="true"></span>
<?php if ($s['bg']): ?>
  <div class="chest__bg" aria-hidden="true">
    <video class="chest__bgvideo" muted loop playsinline preload="none" poster="<?= e(poster($s['bg'])) ?>" data-autoplay>
      <source src="<?= e($s['bg']) ?>" type="<?= video_type($s['bg']) ?>">
    </video>
  </div>
<?php endif ?>
  <div class="wrap">
    <div class="chest__intro">
<?php if ($s['video']): [, $vw, $vh] = img_big(poster($s['video'])); ?>
      <figure class="chest__video">
        <video muted loop playsinline preload="none" poster="<?= e(poster($s['video'])) ?>" width="<?= $vw ?: 720 ?>" height="<?= $vh ?: 1280 ?>" data-autoplay aria-label="<?= e($s['videoAlt']) ?>">
          <source src="<?= e($s['video']) ?>" type="<?= video_type($s['video']) ?>">
        </video>
      </figure>
<?php endif ?>
      <div class="chest__text">
        <p class="label label--light"><?= e($s['label']) ?></p>
        <h2 class="h2" id="chest-title" data-reveal-words><?= em($s['title']) ?></h2>
        <p class="lead"><?= em($s['lead']) ?></p>
        <ul class="chest__facts">
<?php foreach ($s['facts'] as $f): ?>
          <li><b><?= e($f['t']) ?></b><span><?= e($f['v']) ?></span></li>
<?php endforeach ?>
        </ul>
        <a class="btn btn--light" href="#sunduki-razmery"><?= e($s['btn']) ?></a>
      </div>
    </div>

<?php $s = $c['chests'] ?>
    <div class="chests" id="sunduki-razmery">
      <div class="chests__top">
        <header class="chests__head">
          <p class="label label--light"><?= e($s['label']) ?></p>
          <h3 class="h3"><?= em($s['title']) ?></h3>
          <p><?= em($s['text']) ?></p>
          <ul class="chests__terms">
<?php foreach ($s['terms'] as $f): ?>
            <li><?= em($f['t'], '<b>', '</b>') ?></li>
<?php endforeach ?>
          </ul>
        </header>
<?php foreach (['stack', 'lining'] as $fig): if ($s[$fig . 'Img']): $fw = img_wh($s[$fig . 'Img']); ?>
        <figure class="chests__<?= $fig ?>">
          <img src="<?= e($s[$fig . 'Img']) ?>" width="<?= $fw[0] ?>" height="<?= $fw[1] ?>" alt="<?= e($s[$fig . 'Text']) ?>" loading="lazy">
          <figcaption><?= e($s[$fig . 'Text']) ?></figcaption>
        </figure>
<?php endif; endforeach ?>
      </div>
      <ol class="chests__list">
<?php foreach ($s['rows'] as $r): $p = $vis[$r['product']] ?? null; if (!$p) continue; $ph = $p['images'][0] ?? ''; $phw = $ph ? img_wh(img_size($ph, 'thumb')) : null; ?>
          <li class="chests__row<?= $r['fits'] ? ' is-fits' : '' ?>">
            <button class="chests__ph" type="button" data-open-product="<?= e($p['id']) ?>" aria-label="Фото и описание: <?= e($r['name']) ?>"><span class="chests__img"><?php if ($ph): ?><img src="<?= e(img_size($ph, 'thumb')) ?>" width="<?= $phw[0] ?>" height="<?= $phw[1] ?>" alt="Сундук <?= e($r['name']) ?>" loading="lazy"><?php endif ?></span></button>
            <div class="chests__name"><b<?= tt($r['name']) ?>><?= e($r['name']) ?></b><span><?= e($p['weight']) ?></span><span class="chests__more" aria-hidden="true">Подробнее <svg class="ico"><use href="#i-arrow"/></svg></span></div>
            <p class="chests__note"><?= e($r['note']) ?></p>
            <p class="chests__price"><span>без обшивки</span><?= $p['price'] === null ? 'уточняйте' : rub($p['price']) ?></p>
            <p class="chests__price chests__price--lined"><span>с обшивкой</span><?= $p['lined'] ? rub($p['lined']) : 'уточняйте' ?></p>
          </li>
<?php endforeach ?>
      </ol>
      <div class="send chests__send">
        <a class="btn btn--light" href="<?= e(wa($c, $s['msg'])) ?>" target="_blank" rel="noopener"><?= $ico('chat') ?> Заказать в WhatsApp</a>
        <a class="btn btn--max" href="#" data-max-text="<?= e($s['msg']) ?>"><?= $ico('chat') ?> Заказать в Max</a>
      </div>
    </div>

<?php $b = $c['builder']; if ($b['show']): $k0 = $b['kinds'][0]; ?>
    <div class="builder" data-builder>
      <header class="builder__head">
        <h3 class="h3"><?= em($b['title'], '<i lang="tt">', '</i>') ?></h3>
        <p><?= em($b['text']) ?></p>
      </header>
      <div class="builder__stage">
        <div class="builder__chest" data-chest-box>
          <div class="opener" data-opener role="img" aria-label="<?= e($k0['alt']) ?>">
            <img class="opener__poster" src="<?= e($k0['clip'] === 'photo' ? img_big($k0['photo'])[0] : 'img/chest-open/' . $k0['clip'] . '/00.webp') ?>" width="480" height="706" alt="" loading="lazy" data-opener-poster>
            <canvas class="opener__canvas" width="480" height="706" data-opener-canvas></canvas>
            <div class="opener__inside" data-chest-inside aria-hidden="true"></div>
            <p class="opener__hint" data-opener-hint><?= e($b['hint']) ?></p>
          </div>
          <button class="btn btn--light opener__btn" type="button" aria-pressed="false" data-opener-btn><?= e($b['open']) ?></button>
          <p class="opener__src"><?= e($b['source']) ?></p>
        </div>
        <div class="builder__list">
          <p class="builder__count" data-chest-count><?= e($b['empty']) ?></p>
          <ol class="builder__items" data-chest-list></ol>
          <div class="builder__kind" role="radiogroup" aria-label="Какой сундук">
<?php foreach ($b['kinds'] as $i => $kd): ?>
            <label><input type="radio" name="chestkind" value="<?= e($kd['name']) ?>"<?= $i ? '' : ' checked' ?>><span<?= tt($kd['label']) ?>><?= e($kd['label']) ?></span></label>
<?php endforeach ?>
          </div>
          <div class="send">
            <a class="btn btn--light" href="<?= $waLink ?>" target="_blank" rel="noopener" data-chest-wa aria-disabled="true"><?= $ico('chat') ?> Отправить в WhatsApp</a>
            <a class="btn btn--max" href="https://max.ru/" target="_blank" rel="noopener" data-chest-max aria-disabled="true"><?= $ico('chat') ?> Отправить в Max</a>
          </div>
          <p class="builder__note"><?= em($b['note']) ?></p>
        </div>
      </div>
      <ul class="builder__strip" data-chest-strip aria-label="Гостинцы для сундука"></ul>
    </div>
<?php endif ?>
  </div>
</section>

<?php $g = $c['gift']; if ($g['show']): ?>
<!-- Подарки: «Что привезти из Казани?» -->
<section class="gift sec ground ground--honey" id="podarok" aria-labelledby="gift-title" data-gift>
  <span class="edge" aria-hidden="true"></span>
  <div class="wrap gift__grid">
    <div class="gift__ask">
      <p class="label"><?= e($g['label']) ?></p>
      <h2 class="h2" id="gift-title" data-reveal-words><?= em($g['title']) ?></h2>
      <p class="lead"><?= em($g['lead']) ?></p>
      <fieldset class="ask">
        <legend><span class="ask__n">1</span> <?= e($g['q1']) ?></legend>
        <div class="tongues">
<?php foreach (['mom' => 'rose', 'colleague' => 'sky', 'friend' => 'lime', 'kid' => 'lilac', 'self' => 'mint'] as $id => $tn): ?>
          <label class="tongue tongue--<?= $tn ?>"><input type="radio" name="who" value="<?= $id ?>"><span><?= e($g['who'][$id]) ?></span></label>
<?php endforeach ?>
        </div>
      </fieldset>
      <fieldset class="ask">
        <legend><span class="ask__n">2</span> <?= e($g['q2']) ?></legend>
        <div class="tongues">
<?php foreach (['low' => 'lime', 'mid' => 'sky', 'high' => 'rose'] as $id => $tn): ?>
          <label class="tongue tongue--<?= $tn ?>"><input type="radio" name="budget" value="<?= $id ?>"><span><?= e($g['budget'][$id]) ?></span></label>
<?php endforeach ?>
        </div>
      </fieldset>
    </div>
    <div class="gift__result" data-gift-result>
      <div class="gift__empty" data-gift-empty>
        <p><?= em($g['empty']) ?></p>
      </div>
      <ul class="gift__items" data-gift-items></ul>
      <span class="board gift__board" aria-hidden="true"></span>
      <div class="gift__actions" data-gift-actions hidden>
        <div class="send">
          <a class="btn btn--brand" href="<?= $waLink ?>" target="_blank" rel="noopener" data-gift-wa><?= $ico('chat') ?> Подборку в WhatsApp</a>
          <a class="btn btn--max" href="https://max.ru/" target="_blank" rel="noopener" data-gift-max><?= $ico('chat') ?> В Max</a>
        </div>
        <p class="gift__note"><?= em($g['note']) ?></p>
      </div>
    </div>
  </div>
</section>

<?php endif; $r = $c['hall']; if ($r['show']): ?>
<div class="veil" aria-hidden="true" data-veil>
  <span class="cl cl--lime" style="--x:6%;--w:11%"><i class="cloth"></i></span>
  <span class="cl cl--rose" style="--x:30%;--w:9%"><i class="cloth"></i></span>
  <span class="cl cl--drape" style="--x:54%;--w:8%"><i class="cloth"></i></span>
  <span class="cl cl--sky" style="--x:76%;--w:11%"><i class="cloth"></i></span>
</div>

<!-- Зал: «Прогулка по дому» + «Только Татарстан» -->
<section class="hall sec ground ground--cream" id="zal" aria-labelledby="hall-title">
  <span class="edge" aria-hidden="true"></span>
  <div class="wrap">
    <header class="sec__head">
      <p class="label"><?= e($r['label']) ?></p>
      <h2 class="h2" id="hall-title" data-reveal-words><?= em($r['title']) ?></h2>
      <p class="lead"><?= em($r['lead']) ?></p>
    </header>

    <div class="hall__grid">
      <figure class="hall__map clothframe clothframe--sky" data-hall>
        <div class="clothframe__img">
          <img <?= img_attrs($r['photo'], '(min-width: 1024px) 46vw, 92vw', $r['alt']) ?> loading="lazy">
        </div>
<?php foreach ($r['zones'] as $i => $z): ?>
        <button class="bud" type="button" style="--x:<?= $z['x'] ?>%;--y:<?= $z['y'] ?>%" data-bud="<?= $i ?>" aria-describedby="bud-card"><svg aria-hidden="true"><use href="#o-heart"/></svg><span class="sr"><?= e($z['title']) ?></span></button>
<?php endforeach ?>
        <div class="budcard" id="bud-card" role="status" hidden data-budcard>
          <p class="budcard__title"></p>
          <p class="budcard__text"></p>
          <button class="btn btn--text budcard__go" type="button">Смотреть в каталоге <?= $ico('arrow') ?></button>
        </div>
      </figure>

      <ol class="hall__legend" data-legend>
<?php foreach ($r['zones'] as $i => $z): ?>
        <li><button type="button" data-zone="<?= $i ?>"><span class="hall__n"><?= sprintf('%02d', $i + 1) ?></span><b><?= e($z['title']) ?></b><small><?= e($z['note']) ?></small></button></li>
<?php endforeach ?>
      </ol>
    </div>

    <div class="pledge">
      <p class="label"><?= e($r['pledgeLabel']) ?></p>
      <p class="pledge__phrase" data-words><?= em($r['pledge']) ?></p>
      <ul class="tags" data-tags>
<?php foreach ($r['tags'] as $f): ?>
        <li class="tag" data-tag><span class="tag__string" aria-hidden="true"></span><span class="tag__card"><b><?= e($f['t']) ?></b><small><?= e($f['v']) ?></small></span></li>
<?php endforeach ?>
      </ul>
    </div>

<?php if ($r['ribbon']): ?>
    <div class="ribbon" data-ribbon>
      <div class="ribbon__head">
        <h3 class="h3"><?= em($r['ribbonTitle']) ?></h3>
        <p class="ribbon__hint"><?= e($r['ribbonHint']) ?></p>
      </div>
      <div class="ribbon__view" data-ribbon-view>
        <ul class="ribbon__track" data-ribbon-track>
<?php foreach ($r['ribbon'] as $i => $f): [, $iw, $ih] = img_big($f['img']); ?>
          <li><button class="ribbon__item clothframe clothframe--<?= $tone($i) ?>" type="button" data-lb="<?= $i ?>" style="--ar:<?= $iw ?>/<?= $ih ?>"><span class="clothframe__img"><img <?= img_attrs($f['img'], '', $f['caption'], true) ?> loading="lazy" draggable="false"></span></button></li>
<?php endforeach ?>
        </ul>
      </div>
      <div class="ribbon__ctrl">
        <button class="round" type="button" data-ribbon-prev aria-label="Предыдущие кадры"><svg aria-hidden="true"><use href="#i-left"/></svg></button>
        <span class="ribbon__bar" aria-hidden="true"><i data-ribbon-bar></i></span>
        <button class="round" type="button" data-ribbon-next aria-label="Следующие кадры"><svg aria-hidden="true"><use href="#i-right"/></svg></button>
      </div>
    </div>
<?php endif; $q = $c['sketch']; if ($q['show']): ?>

    <div class="sketch" data-sketch>
      <div class="sketch__text">
        <p class="label"><?= e($q['label']) ?></p>
        <h3 class="h3"><?= em($q['title']) ?></h3>
        <p><?= em($q['text']) ?></p>
      </div>
      <figure class="sketch__pair">
        <div class="sketch__draft">
          <img <?= img_attrs($q['before'], '(min-width: 1024px) 40vw, 92vw', $q['beforeAlt']) ?> loading="lazy">
          <?php /* линии обведены по их эскизу; к другой картинке они не подойдут */ if ($q['before'] === 'img/polotna/eskiz.webp') readfile(__DIR__ . '/sketch-lines.html') ?>

          <span class="sketch__tag"><?= e($q['beforeTag']) ?></span>
        </div>
        <svg class="sketch__arrow" viewBox="0 0 120 60" aria-hidden="true"><path d="M6 40 C30 8 70 8 104 30"/><path d="M92 18 L105 31 L88 36"/></svg>
        <div class="sketch__real">
          <img <?= img_attrs($q['after'], '(min-width: 1024px) 40vw, 92vw', $q['afterAlt']) ?> loading="lazy">
          <span class="sketch__tag sketch__tag--real"><?= e($q['afterTag']) ?></span>
        </div>
      </figure>
    </div>
<?php endif ?>
  </div>
</section>

<?php endif ?>
<div class="veil" aria-hidden="true" data-veil>
  <span class="cl cl--sky" style="--x:6%;--w:11%"><i class="cloth"></i></span>
  <span class="cl cl--lime" style="--x:30%;--w:9%"><i class="cloth"></i></span>
  <span class="cl cl--drape" style="--x:54%;--w:8%"><i class="cloth"></i></span>
  <span class="cl cl--rose" style="--x:76%;--w:11%"><i class="cloth"></i></span>
</div>

<!-- Как дойти -->
<?php $v = $c['visit'] ?>
<section class="visit sec ground ground--sage" id="kak-doyti" aria-labelledby="visit-title">
  <span class="edge" aria-hidden="true"></span>
  <div class="wrap visit__grid">
    <div class="visit__left">
      <figure class="visit__sign clothframe clothframe--lime">
        <div class="clothframe__img"><img <?= img_attrs($v['photo'], '(min-width: 1024px) 40vw, 92vw', $v['caption']) ?> loading="lazy"></div>
        <figcaption><?= e($v['caption']) ?></figcaption>
      </figure>
      <div class="map" data-map>
        <img class="map__img" src="img/map/map.webp" width="1800" height="760" alt="Карта района: магазин на улице Мартына Межлаука, рядом Московская улица и канал Булак" loading="lazy">
        <span class="map__pin" aria-hidden="true"><svg><use href="#o-heart"/></svg><b><?= e($c['brand']['name']) ?></b></span>
        <button class="btn btn--paper map__live" type="button" data-map-live>Открыть живую карту Яндекса</button>
        <small class="map__osm">Карта © участники OpenStreetMap</small>
      </div>
    </div>
    <div class="visit__info">
      <p class="label"><?= e($v['label']) ?></p>
      <h2 class="visit__addr" id="visit-title"><?= e($k['city']) ?>, <?= street_nb($k['street']) ?></h2>
      <p class="visit__way"><?= em($v['way']) ?></p>
      <div class="visit__cols">
        <div>
          <p class="status status--big" data-status><i class="status__dot"></i><span class="status__text"><?= e(hours_line($c['hours'])) ?></span></p>
          <table class="hours" data-hours>
            <caption class="sr">Часы работы</caption>
            <tbody>
<?php foreach (['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'] as $i => $d): ?>
              <tr data-day="<?= ($i + 1) % 7 ?>"><th scope="row"><?= $d ?></th><td><?= day_text($c['hours'][$i]) ?></td></tr>
<?php endforeach ?>
            </tbody>
          </table>
        </div>
        <div class="visit__contacts">
          <a class="visit__phone" href="tel:<?= $tel ?>"><?= e($phone) ?></a>
          <p class="visit__msg"><a href="<?= $waLink ?>" target="_blank" rel="noopener">WhatsApp</a> · <?php if ($tgLink): ?><a href="<?= $tgLink ?>" target="_blank" rel="noopener">Telegram</a> · <?php endif ?><a href="#" data-max-text="<?= e($v['msg']) ?>">Max</a></p>
<?php if ($k['phone2'] !== ''): ?>
          <p class="visit__second">Второй номер: <a href="tel:+<?= digits($k['phone2']) ?>"><?= e($k['phone2']) ?></a></p>
<?php endif; if ($channels): ?>
          <p class="visit__social">Каналы: <?= $channels ?></p>
<?php endif ?>
        </div>
      </div>
<?php if ($v['tags']): ?>
      <ul class="minitags">
        <?php foreach ($v['tags'] as $f): ?><li><?= e($f['t']) ?></li><?php endforeach ?>

      </ul>
<?php endif ?>
      <div class="visit__cta">
        <a class="btn btn--brand" href="<?= e($k['route']) ?>" target="_blank" rel="noopener"><?= $ico('route') ?> Построить маршрут</a>
        <a class="btn btn--ghost" href="<?= $waLink ?>" target="_blank" rel="noopener"><?= $ico('chat') ?> WhatsApp</a>
        <a class="btn btn--max" href="#" data-max-text="<?= e($v['msg']) ?>"><?= $ico('chat') ?> Max</a>
      </div>
    </div>
  </div>
</section>

<?php $u = $c['treat']; if ($u['show']): ?>
<!-- Угощение -->
<section class="treat ground ground--cobalt" id="ugoshchenie" aria-labelledby="treat-title" data-treat>
  <span class="edge" aria-hidden="true"></span>
  <div class="treat__pin">
    <div class="treat__track" data-treat-track>
      <div class="treat__intro plate">
        <p class="label"><?= e($u['label']) ?></p>
        <h2 class="h2" id="treat-title" data-reveal-words><?= em($u['title']) ?></h2>
        <p class="lead"><?= em($u['lead']) ?></p>
      </div>
<?php foreach ($u['scenes'] as $i => $f): $steam = $f['img'] === 'img/hall/brand-cup.webp'; /* пар нарисован над чашкой на этом кадре */ ?>

      <article class="scene" data-scene>
        <figure class="scene__photo clothframe clothframe--<?= $tone($i, ['rose', 'lime', 'sky']) ?>">
          <div class="clothframe__img<?= $steam ? ' steam' : '' ?>"><img <?= img_attrs($f['img'], '(min-width: 1024px) 30vw, 86vw', $f['alt'] ?: $f['title']) ?> loading="lazy"><?= $steam ? '<canvas class="steam__canvas" data-steam aria-hidden="true"></canvas>' : '' ?></div>
        </figure>
        <div class="scene__text">
          <span class="scene__n"><span><?= $i + 1 ?></span></span>
          <h3 class="h3"><?= em($f['title']) ?></h3>
          <p><?= em($f['text']) ?></p>
        </div>
      </article>
<?php endforeach ?>

      <div class="treat__final">
        <p class="treat__line plate" data-reveal-words><?= tail($u['line']) ?></p>
<?php if ($u['quotes']): ?>
        <ul class="quotes" data-tags>
<?php foreach ($u['quotes'] as $f): ?>
          <li class="tag tag--quote" data-tag><span class="tag__string" aria-hidden="true"></span><blockquote class="tag__card"><p>«<?= e($f['text']) ?>»</p><cite><?= e($f['author']) ?></cite></blockquote></li>
<?php endforeach ?>
        </ul>
<?php endif ?>
      </div>
    </div>
  </div>
</section>

<?php endif; $w = $c['reviews']; if ($w['show'] && $w['items']): ?>
<!-- Отзывы -->
<section class="reviews sec ground ground--berry" id="otzyvy" aria-labelledby="reviews-title">
  <span class="edge" aria-hidden="true"></span>
  <div class="wrap">
    <p class="label"><?= e($w['label']) ?></p>
    <h2 class="h2" id="reviews-title" data-reveal-words><?= em($w['title']) ?></h2>
  </div>
  <div class="strips" data-strips>
<?php
// отзывы делим на две ленты; короткую ленту повторяем, чтобы на широком экране не было пустого места
$half = (int) ceil(count($w['items']) / 2);
foreach ([array_slice($w['items'], 0, $half), array_slice($w['items'], $half) ?: $w['items']] as $row => $items):
    for ($o = $items; count($items) < 5;) $items = array_merge($items, $o);
?>
    <div class="strips__row" data-dir="<?= $row ? 'right' : 'left' ?>">
      <ul class="strips__track">
<?php foreach ($items as $i => $f): ?>
        <li class="strip strip--<?= $tone($i, $row ? ['lime', 'rose', 'sky', 'lilac', 'mint'] : ['sky', 'rose', 'lime', 'lilac', 'mint']) ?>"<?= $i >= count($o) ? ' aria-hidden="true"' : '' ?>><p>«<?= e($f['text']) ?>»</p><cite><?= e($f['author']) ?></cite></li>
<?php endforeach ?>
      </ul>
    </div>
<?php endforeach ?>
  </div>
</section>

<?php endif; $f = $c['footer']; [, $lw, $lh] = img_big($c['brand']['logo']); ?>
<!-- Футер «Полотна закрываются» -->
<footer class="foot" id="proshchanie" aria-labelledby="foot-title" data-foot>
  <div class="foot__curtain" aria-hidden="true">
    <span class="cl cl--sky" style="--x:-1%;--w:22%"><i class="cloth"></i></span>
    <span class="cl cl--rose" style="--x:19%;--w:22%"><i class="cloth"></i></span>
    <span class="cl cl--lime" style="--x:39%;--w:22%"><i class="cloth"></i></span>
    <span class="cl cl--lilac" style="--x:59%;--w:22%"><i class="cloth"></i></span>
    <span class="cl cl--mint" style="--x:79%;--w:22%"><i class="cloth"></i></span>
  </div>
  <div class="foot__wish">
    <img class="foot__seal" src="<?= e(img_big($c['brand']['logo'])[0]) ?>" width="<?= $lw ?>" height="<?= $lh ?>" alt="Логотип: <?= e($c['brand']['name']) ?>" loading="lazy">
    <h2 class="foot__big" id="foot-title" lang="tt"><?= e($f['wish']) ?></h2>
    <p class="foot__tr"><?= e($f['wishRu']) ?></p>
  </div>
  <div class="foot__base">
  <span class="edge" aria-hidden="true"></span>
  <span class="band foot__band" aria-hidden="true"></span>
  <div class="wrap foot__bottom">
    <div>
      <p class="foot__name"><?= e($c['brand']['name']) ?></p>
      <p><?= e($addr) ?><br><?= e(hours_line($c['hours'])) ?></p>
    </div>
    <div>
      <p><a href="tel:<?= $tel ?>"><?= e($phone) ?></a></p>
      <p><a href="<?= $waLink ?>" target="_blank" rel="noopener">WhatsApp</a> · <a href="#" data-max-text="Здравствуйте!">Написать в Max</a></p>
<?php if ($channels): ?>
      <p class="foot__channels">Наши каналы: <?= $channels ?></p>
<?php endif ?>
    </div>
<?php if ($f['brandText'] !== ''): ?>
    <p class="foot__brand"><?= e($f['brandText']) ?><?php if ($f['brandLink'] !== ''): ?> <a href="<?= e($f['brandLink']) ?>" target="_blank" rel="noopener"><?= e($f['brandName']) ?></a><?php endif ?></p>
<?php endif ?>
    <p class="foot__copy">© <?= date('Y') ?> <?= e($f['copy']) ?></p>
  </div>
  </div>
</footer>
</main>

<!-- Окно товара -->
<div class="drawer" id="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title" hidden data-drawer>
  <div class="drawer__shade" data-close></div>
  <div class="drawer__panel" data-lenis-prevent tabindex="-1">
    <button class="round drawer__close" type="button" data-close aria-label="Закрыть"><svg aria-hidden="true"><use href="#i-close"/></svg></button>
    <div class="drawer__media" data-d-media></div>
    <div class="drawer__thumbs" data-d-thumbs></div>
    <div class="drawer__body">
      <p class="label" data-d-cat></p>
      <h2 class="drawer__title" id="drawer-title" data-d-title></h2>
      <p class="drawer__desc" data-d-desc></p>
      <div class="drawer__variants" data-d-variants></div>
      <p class="drawer__price"><span data-d-weight></span><b data-d-price></b></p>
      <p class="drawer__note" data-d-note></p>
      <div class="drawer__how">
        <span class="band drawer__band" aria-hidden="true"></span>
        <p class="label"><?= e($c['catalog']['howLabel']) ?></p>
        <p><?= em($c['catalog']['how']) ?></p>
      </div>
      <div class="send drawer__ask">
        <a class="btn btn--brand" href="<?= $waLink ?>" target="_blank" rel="noopener" data-d-wa><?= $ico('chat') ?> Спросить в WhatsApp</a>
        <a class="btn btn--max" href="https://max.ru/" target="_blank" rel="noopener" data-d-max><?= $ico('chat') ?> В Max</a>
      </div>
    </div>
  </div>
</div>

<!-- Подсказка после «Отправить в Max» -->
<div class="toast" role="status" aria-live="polite" hidden data-toast></div>

<!-- Отправка в Max: если у сайта нет ссылки на профиль магазина -->
<div class="maxbox" role="dialog" aria-modal="true" aria-labelledby="maxbox-title" hidden data-maxbox>
  <div class="maxbox__card">
    <button class="round maxbox__close" type="button" data-maxbox-close aria-label="Закрыть"><svg aria-hidden="true"><use href="#i-close"/></svg></button>
    <p class="label">Max</p>
    <h2 class="maxbox__title" id="maxbox-title">Напишите нам в Max</h2>
    <ol class="maxbox__steps">
      <li>Текст сообщения уже скопирован.</li>
      <li>Откройте Max и найдите магазин по номеру <button class="maxbox__phone" type="button" data-maxbox-phone><?= e($phone) ?></button></li>
      <li>Вставьте текст в чат и отправьте.</li>
    </ol>
    <pre class="maxbox__text" data-maxbox-text></pre>
    <div class="send">
      <a class="btn btn--max" href="https://max.ru/" target="_blank" rel="noopener" data-maxbox-open>Открыть Max</a>
      <button class="btn btn--ghost" type="button" data-maxbox-copy>Скопировать текст</button>
    </div>
  </div>
</div>

<!-- Лайтбокс -->
<div class="lightbox" role="dialog" aria-modal="true" aria-label="Фото зала" hidden data-lightbox>
  <div class="lightbox__stage" data-lb-stage></div>
  <p class="lightbox__count" data-lb-count></p>
  <p class="lightbox__cap" data-lb-cap></p>
  <button class="round round--light lightbox__prev" type="button" data-lb-prev aria-label="Предыдущее фото"><svg aria-hidden="true"><use href="#i-left"/></svg></button>
  <button class="round round--light lightbox__next" type="button" data-lb-next aria-label="Следующее фото"><svg aria-hidden="true"><use href="#i-right"/></svg></button>
  <button class="round round--light lightbox__close" type="button" data-lb-close aria-label="Закрыть"><svg aria-hidden="true"><use href="#i-close"/></svg></button>
</div>

<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/Flip.min.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.3.11/dist/lenis.min.js" defer></script>
<?php foreach (['js/data/products.js', 'js/main.js', 'js/polotna.js', 'js/hall.js', 'js/catalog.js', 'js/gifts.js'] as $f): ?>
<script src="<?= asset($f) ?>" defer></script>
<?php endforeach ?>
</body>
</html>
