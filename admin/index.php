<?php
/** Оболочка админки. Само содержимое строит assets/admin.js по admin/schema.json. */
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';

send_security_headers();
start_session();
if (!is_logged_in()) {
    header('Location: login.php');
    exit;
}
$v = substr(md5((string) @filemtime(__DIR__ . '/assets/admin.js') . @filemtime(__DIR__ . '/assets/admin.css')), 0, 8);
?><!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="csrf" content="<?= h(csrf_token()) ?>">
<title>Админка — Дом татарской продукции</title>
<link rel="icon" href="../img/brand/favicon-64.png" type="image/png">
<link rel="stylesheet" href="assets/admin.css?v=<?= $v ?>">
</head>
<body>
<div class="app">
  <header class="side">
    <div class="side__cloth" aria-hidden="true"></div>
    <a class="side__name" href="#products"><img src="../img/brand/logo-160.webp" alt=""><span>Управление сайтом</span></a>
    <nav class="tabs" id="tabs" aria-label="Разделы"></nav>
    <div class="side__foot">
      <a class="btn" href="../index.html" target="_blank" rel="noopener">Сайт ↗</a>
      <form method="post" action="login.php">
        <input type="hidden" name="csrf" value="<?= h(csrf_token()) ?>">
        <input type="hidden" name="action" value="logout">
        <button class="btn" type="submit">Выйти</button>
      </form>
    </div>
  </header>
  <main class="page" id="page"><p class="empty">Загружаем данные…</p></main>
</div>

<div class="savebar" id="savebar" hidden>
  <p>Есть несохранённые правки</p>
  <button class="btn btn--ghost" type="button" id="discardBtn">Отменить</button>
  <button class="btn btn--main" type="button" id="saveBtn">Сохранить на сайте</button>
</div>
<div class="toast" id="toast" role="status" hidden></div>
<div class="modal" id="modal" hidden>
  <div class="modal__box" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
    <h2 class="modal__title" id="modalTitle"></h2>
    <p class="modal__text" id="modalText"></p>
    <div class="modal__btns">
      <button class="btn btn--ghost" type="button" id="modalNo">Не надо</button>
      <button class="btn btn--main" type="button" id="modalYes">Да</button>
    </div>
  </div>
</div>
<script src="assets/admin.js?v=<?= $v ?>"></script>
</body>
</html>
