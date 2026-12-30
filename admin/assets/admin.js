/* Админка «Дома татарской продукции».
 * Всё содержимое сайта — один файл content/site.json: правки копятся здесь и уходят на сайт кнопкой «Сохранить».
 * Формы строятся по admin/schema.json, у товаров — свой список с быстрой правкой цен.
 * Фото и видео загружаются сразу при выборе, но на сайте появляются после сохранения. */
'use strict';

(() => {
  const CSRF = document.querySelector('meta[name="csrf"]').content;
  const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const DAYS = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
  const TONES = [['rose', 'Розовое'], ['lime', 'Лаймовое'], ['sky', 'Голубое'], ['lilac', 'Сиреневое'], ['mint', 'Мятное']];
  // куда на сайте ведёт «Посмотреть на сайте» из каждого раздела админки
  const ANCHOR = { products: 'katalog', catalog: 'katalog', basket: 'sunduki', chests: 'sunduki-razmery', gift: 'podarok', hall: 'zal', treat: 'ugoshchenie', reviews: 'otzyvy', contacts: 'kak-doyti' };

  const S = {
    content: null, // то, что сейчас на экране (с несохранёнными правками)
    saved: '', // JSON последней сохранённой версии
    savedObj: null,
    rev: '',
    schema: null,
    uploadLimit: 8 << 20,
    videoLimit: 8 << 20,
    tab: 'products',
    product: null, // id открытого товара
    open: new Set(), // раскрытые пункты списков
    closed: new Set(), // свёрнутые вручную
    q: '',
    cat: '',
    only: '',
    listY: 0,
    busy: false,
  };

  const $ = (s, r = document) => r.querySelector(s);
  const page = $('#page');

  /* ---------- мелкие помощники ---------- */
  function el(tag, attrs = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (k === 'value') n.value = v;
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat(3)) if (c != null && c !== false) n.append(c.nodeType ? c : document.createTextNode(String(c)));
    return n;
  }
  const newId = () => 'n' + [...crypto.getRandomValues(new Uint8Array(4))].map((b) => b.toString(16).padStart(2, '0')).join('');
  const word = (n, one, few, many) => {
    const a = Math.abs(n) % 100, b = a % 10;
    return a > 10 && a < 20 ? many : b === 1 ? one : b >= 2 && b <= 4 ? few : many;
  };
  const plural = (n, ...w) => `${n} ${word(n, ...w)}`;
  const money = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const clean = (s) => String(s || '').replace(/\*/g, '');
  const move = (arr, i, j) => arr.splice(j, 0, arr.splice(i, 1)[0]);
  const norm = (s) => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/ә/g, 'а').replace(/ө/g, 'о').replace(/ү/g, 'у').replace(/җ/g, 'ж').replace(/ң/g, 'н').replace(/һ/g, 'х');

  const cats = () => S.content.categories;
  const catName = (id) => (cats().find((c) => c.id === id) || {}).name || 'Без раздела';
  const product = (id) => S.content.products.find((p) => p.id === id);
  const field_ = (key) => S.schema.tabs.flatMap((t) => t.blocks).find((b) => b.key === key);

  /** миниатюра: у фото товаров и загруженных есть папка thumb/, у остальных — сам файл */
  const thumb = (src) => (src ? '../' + src.replace(/^(img\/products|content\/uploads)\//, '$1/thumb/') : '');
  const posterOf = (v) => (v ? '../' + v.replace(/\.(mp4|webm|mov)$/, '.jpg') : '');

  /* ---------- сервер ---------- */
  function goLogin() {
    S.saved = JSON.stringify(S.content); // чтобы не мешало предупреждение об уходе со страницы
    location.href = 'login.php';
  }
  async function api(action, body) {
    const opt = { method: body ? 'POST' : 'GET', headers: { 'X-CSRF-Token': CSRF }, credentials: 'same-origin' };
    if (body) {
      opt.headers['Content-Type'] = 'application/json';
      opt.body = JSON.stringify(body);
    }
    let res, data;
    try {
      res = await fetch(`api.php?action=${action}`, opt);
    } catch {
      throw new Error('Нет связи с сайтом. Проверьте интернет и попробуйте ещё раз.');
    }
    try {
      data = await res.json();
    } catch {
      throw new Error('Сервер ответил непонятно. Обновите страницу и попробуйте ещё раз.');
    }
    if (res.status === 401) goLogin();
    if (!data.ok) throw new Error(data.error || 'Ошибка.');
    return data;
  }
  /** отправка файла с процентами */
  function sendFile(action, fd, onProgress) {
    return new Promise((resolve, reject) => {
      const x = new XMLHttpRequest();
      x.open('POST', `api.php?action=${action}`);
      x.setRequestHeader('X-CSRF-Token', CSRF);
      x.upload.onprogress = (e) => e.lengthComputable && onProgress && onProgress(e.loaded / e.total);
      x.onload = () => {
        let d;
        try {
          d = JSON.parse(x.responseText);
        } catch {
          return reject(new Error(x.status === 413 ? 'Файл слишком большой для хостинга.' : 'Сервер ответил непонятно. Обновите страницу и попробуйте ещё раз.'));
        }
        if (x.status === 401) goLogin();
        d.ok ? resolve(d) : reject(new Error(d.error || 'Ошибка.'));
      };
      x.onerror = () => reject(new Error('Нет связи с сайтом. Проверьте интернет и попробуйте ещё раз.'));
      x.send(fd);
    });
  }

  /* ---------- сообщения ---------- */
  let toastTimer = 0;
  function toast(msg, kind = 'ok', ms = 4200) {
    const t = $('#toast');
    t.textContent = msg;
    t.className = `toast toast--${kind}`;
    t.hidden = false;
    clearTimeout(toastTimer);
    if (ms) toastTimer = setTimeout(() => (t.hidden = true), ms);
  }
  $('#toast').addEventListener('click', () => ($('#toast').hidden = true));

  function ask(title, text, yes = 'Да', danger = false) {
    return new Promise((resolve) => {
      const m = $('#modal'), y = $('#modalYes'), no = $('#modalNo');
      $('#modalTitle').textContent = title;
      $('#modalText').textContent = text;
      y.textContent = yes;
      y.className = `btn ${danger ? 'btn--danger' : 'btn--main'}`;
      m.hidden = false;
      const prev = document.activeElement;
      y.focus();
      const done = (v) => {
        m.hidden = true;
        document.removeEventListener('keydown', key);
        prev && prev.focus && prev.focus();
        resolve(v);
      };
      const key = (e) => {
        if (e.key === 'Escape') done(false);
        if (e.key === 'Tab') {
          e.preventDefault();
          (document.activeElement === y ? no : y).focus();
        }
      };
      document.addEventListener('keydown', key);
      y.onclick = () => done(true);
      no.onclick = () => done(false);
      m.onclick = (e) => e.target === m && done(false);
    });
  }

  /* ---------- несохранённые правки ---------- */
  const dirty = () => S.content && JSON.stringify(S.content) !== S.saved;
  function sync() {
    const d = dirty();
    $('#savebar').hidden = !d;
    document.body.classList.toggle('has-savebar', d);
    // точка у тех разделов, где есть правки
    for (const t of S.schema.tabs) {
      const ch = d && t.blocks.some((b) => JSON.stringify(S.content[b.key]) !== JSON.stringify(S.savedObj[b.key]));
      const b = $(`#tabs [data-tab="${t.id}"]`);
      if (b) b.classList.toggle('is-changed', !!ch);
    }
  }
  const changed = () => (sync(), render());
  window.addEventListener('beforeunload', (e) => {
    if (dirty()) {
      e.preventDefault();
      e.returnValue = '';
    }
  });

  function apply(r) {
    S.content = r.content;
    S.saved = JSON.stringify(r.content);
    S.savedObj = JSON.parse(S.saved);
    S.rev = r.rev;
    sync();
  }
  async function save() {
    if (S.busy) return;
    S.busy = true;
    const b = $('#saveBtn');
    b.disabled = true;
    b.textContent = 'Сохраняем…';
    try {
      apply(await api('save', { content: S.content, rev: S.rev }));
      toast('Сохранено — изменения уже на сайте. Если сайт открыт в другой вкладке, обновите её.', 'ok', 6000);
      render();
    } catch (e) {
      toast(e.message, 'err', 15000);
    } finally {
      S.busy = false;
      b.disabled = false;
      b.textContent = 'Сохранить на сайте';
    }
  }
  $('#saveBtn').addEventListener('click', save);
  $('#discardBtn').addEventListener('click', async () => {
    if (!(await ask('Отменить правки?', 'Всё, что вы изменили после последнего сохранения, вернётся как было.', 'Отменить правки', true))) return;
    S.content = JSON.parse(S.saved);
    changed();
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.code === 'KeyS') {
      e.preventDefault();
      if (dirty()) save();
    }
  });

  /* ---------- фото: выбор, уменьшение в браузере, загрузка ---------- */
  function pick(accept, multiple) {
    return new Promise((resolve) => {
      const inp = el('input', { type: 'file', accept, multiple, hidden: true });
      document.body.append(inp);
      inp.onchange = () => (resolve([...inp.files]), inp.remove());
      inp.oncancel = () => (resolve([]), inp.remove());
      inp.click();
    });
  }
  const pickPhotos = (multiple) => pick('image/jpeg,image/png,image/webp,image/heic,image/heif,image/*', multiple);

  /** Телефонное фото на 5–10 МБ ужимаем прямо в браузере: хостинги часто не берут больше 2–8 МБ. */
  async function shrink(file) {
    let bmp;
    try {
      bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch {
      if (/hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name)) {
        throw new Error(`«${file.name}» — в формате HEIC, браузер его не открывает. На iPhone: Настройки → Камера → Форматы → «Наиболее совместимый», или отправьте фото себе в мессенджер и сохраните оттуда.`);
      }
      throw new Error(`«${file.name}» не открывается как фото. Подойдут JPG, PNG или WebP.`);
    }
    const k = Math.min(1, 2600 / Math.max(bmp.width, bmp.height));
    if (k === 1 && file.size <= Math.min(S.uploadLimit, 3 << 20) && /jpe?g|png|webp/.test(file.type)) return file;
    const cv = document.createElement('canvas');
    cv.width = Math.round(bmp.width * k);
    cv.height = Math.round(bmp.height * k);
    cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
    // у PNG и WebP бывает прозрачный фон — в JPEG он стал бы чёрным
    const type = /png|webp/.test(file.type) ? 'image/webp' : 'image/jpeg';
    const blob = await new Promise((r) => cv.toBlob(r, type, 0.9));
    return blob ? new File([blob], 'photo.' + blob.type.split('/')[1], { type: blob.type }) : file;
  }
  /** загружает фото по очереди, возвращает пути; об ошибке сообщает сама */
  async function upload(files) {
    const out = [];
    for (const [i, f] of files.entries()) {
      toast(files.length > 1 ? `Загружаем фото ${i + 1} из ${files.length}…` : 'Загружаем фото…', 'info', 0);
      try {
        const small = await shrink(f);
        if (small.size > S.uploadLimit) throw new Error(`«${f.name}» слишком большое для хостинга.`);
        const fd = new FormData();
        fd.append('photo', small, small.name);
        out.push((await sendFile('upload', fd)).img);
      } catch (e) {
        toast(e.message, 'err', 12000);
        return out;
      }
    }
    if (out.length) toast((out.length > 1 ? `Загружено фото: ${out.length}.` : 'Фото загружено.') + ' Чтобы оно появилось на сайте, нажмите «Сохранить».', 'ok', 5000);
    return out;
  }

  /** кадр из ролика для обложки: прямо в браузере, до загрузки */
  async function grabFrame(file) {
    const url = URL.createObjectURL(file);
    const v = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', src: url });
    const wait = (ev) => new Promise((res, rej) => {
      const t = setTimeout(() => rej(new Error('timeout')), 15000);
      v.addEventListener(ev, () => (clearTimeout(t), res()), { once: true });
      v.addEventListener('error', () => (clearTimeout(t), rej(new Error('error'))), { once: true });
    });
    try {
      await wait('loadeddata');
      v.currentTime = Math.min(1.5, (v.duration || 3) / 3);
      await wait('seeked');
      if (!v.videoWidth) return null;
      const k = Math.min(1, 1200 / Math.max(v.videoWidth, v.videoHeight));
      const cv = document.createElement('canvas');
      cv.width = Math.round(v.videoWidth * k);
      cv.height = Math.round(v.videoHeight * k);
      cv.getContext('2d').drawImage(v, 0, 0, cv.width, cv.height);
      return await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.88));
    } catch {
      return null;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  async function uploadVideo() {
    const [file] = await pick('video/mp4,video/quicktime,video/webm,video/*', false);
    if (!file) return null;
    const mb = (b) => `${Math.round(b / 1048576)} МБ`;
    if (file.size > S.videoLimit) {
      toast(`Видео весит ${mb(file.size)}, а хостинг принимает до ${mb(S.videoLimit)}. Укоротите ролик или сохраните его в меньшем качестве.`, 'err', 14000);
      return null;
    }
    toast('Готовим видео…', 'info', 0);
    const frame = await grabFrame(file);
    if (!frame && !(await ask('Браузер не смог открыть это видео', 'Скорее всего, у части посетителей оно тоже не пойдёт — так бывает с роликами iPhone в формате HEVC. Лучше сохранить ролик как MP4 (H.264): например, отправить себе в мессенджер и скачать оттуда. Всё равно загрузить?', 'Загрузить'))) {
      $('#toast').hidden = true;
      return null;
    }
    try {
      const fd = new FormData();
      fd.append('video', file, file.name);
      if (frame) fd.append('poster', frame, 'poster.jpg');
      const r = await sendFile('video', fd, (p) => toast(p < 1 ? `Загружаем видео: ${Math.round(p * 100)}% — не закрывайте страницу` : 'Сохраняем видео…', 'info', 0));
      toast('Видео загружено. Чтобы оно появилось на сайте, нажмите «Сохранить».', 'ok', 6000);
      return r.src;
    } catch (e) {
      toast(e.message, 'err', 12000);
      return null;
    }
  }

  /* ---------- поля ---------- */
  const EM = 'Слово в *звёздочках* будет выделено.';
  const hintOf = (f) => [f.hint, f.em && EM].filter(Boolean).join(' ');
  function wrapField(f, input, tag = 'label') {
    const h = hintOf(f);
    return el(tag, { class: 'field' }, f.label && el('span', { class: 'field__label' }, f.label), input, h && el('span', { class: 'field__hint' }, h));
  }
  function textInput(obj, f, ctx = {}) {
    const area = f.type === 'area';
    const n = area
      ? el('textarea', { class: 'input input--area', maxlength: f.max, placeholder: f.placeholder })
      : el('input', { class: 'input', type: f.type === 'tel' ? 'tel' : f.type === 'url' ? 'url' : 'text', maxlength: f.max, placeholder: f.placeholder, 'aria-label': ctx.aria });
    n.value = obj[f.k] ?? '';
    const fit = () => {
      if (!area) return;
      n.style.height = 'auto';
      n.style.height = Math.max(76, n.scrollHeight + 2) + 'px';
    };
    n.addEventListener('input', () => {
      obj[f.k] = n.value;
      fit();
      ctx.onTitle && ctx.onTitle();
      sync();
    });
    if (area) requestAnimationFrame(fit);
    return n;
  }
  /** цена и числа: в поле — «1 500», в данных — 1500 или null */
  function priceInput(obj, k, { cls = '', aria, placeholder = '', nullable = true } = {}) {
    const n = el('input', { class: `input ${cls}`, inputmode: 'numeric', autocomplete: 'off', placeholder, 'aria-label': aria });
    const show = () => (n.value = obj[k] == null || obj[k] === '' ? '' : money(obj[k]));
    show();
    n.addEventListener('input', () => {
      const d = n.value.replace(/\D/g, '').slice(0, 8);
      if (n.value !== d) n.value = d;
      obj[k] = d === '' ? (nullable ? null : '') : +d;
      sync();
    });
    n.addEventListener('focus', () => ((n.value = n.value.replace(/\D/g, '')), n.select()));
    n.addEventListener('blur', show);
    return n;
  }
  function check(obj, k, label, onchange) {
    return el('label', { class: 'check' }, el('input', { type: 'checkbox', checked: !!obj[k], onchange: (e) => ((obj[k] = e.target.checked), sync(), onchange && onchange()) }), el('span', {}, label));
  }
  const select = (value, options, onchange, attrs = {}) =>
    el('select', { class: 'input', ...attrs, onchange: (e) => onchange(e.target.value) }, options.map(([v, l]) => el('option', { value: v, selected: v === value }, l)));
  const iconBtn = (text, label, onclick, cls = '') => el('button', { class: `icon-btn ${cls}`, type: 'button', title: label, 'aria-label': label, disabled: !onclick, onclick: (e) => (e.preventDefault(), e.stopPropagation(), onclick()) }, text);
  function tools(arr, i, name, remove, [a, b] = ['↑', '↓']) {
    const go = (j) => () => (move(arr, i, j), S.open.clear(), S.closed.clear(), changed());
    return el('span', { class: 'tools' }, iconBtn(a, `Раньше: ${name}`, i > 0 && go(i - 1)), iconBtn(b, `Позже: ${name}`, i < arr.length - 1 && go(i + 1)), iconBtn('✕', `Удалить: ${name}`, remove, 'icon-btn--danger'));
  }

  function imageField(f, obj) {
    const src = obj[f.k];
    const load = async () => {
      const [img] = await upload((await pickPhotos(false)).slice(0, 1));
      if (img) (obj[f.k] = img), changed();
    };
    const shot = src ? el('img', { src: thumb(src), alt: '', loading: 'lazy' }) : el('span', { class: 'photo__empty' }, 'Нет фото');
    return wrapField(f, el('div', { class: 'photo' }, shot, el('div', { class: 'photo__btns' },
      el('button', { class: 'btn btn--sm btn--soft', type: 'button', onclick: load }, src ? 'Заменить фото' : 'Загрузить фото'),
      src && f.nullable && el('button', { class: 'btn btn--sm btn--ghost', type: 'button', onclick: () => ((obj[f.k] = null), changed()) }, 'Убрать'))), 'div');
  }

  function imagesField(f, obj) {
    const arr = obj[f.k];
    const add = async (files) => {
      const room = f.max - arr.length;
      if (files.length > room) toast(`Можно добавить ещё ${room} фото.`, 'err');
      const got = await upload(files.slice(0, room));
      if (got.length) arr.push(...got), changed();
    };
    const box = el('div', { class: 'shots' },
      arr.map((src, i) => el('div', { class: 'shot' },
        el('img', { src: thumb(src), alt: `Фото ${i + 1}`, loading: 'lazy' }),
        i === 0 && el('span', { class: 'shot__main' }, 'Главное'),
        tools(arr, i, `фото ${i + 1}`, () => (arr.splice(i, 1), changed()), ['←', '→']))),
      arr.length < f.max && el('button', { class: 'shot shot--add', type: 'button', onclick: async () => add(await pickPhotos(true)) }, el('b', {}, '+'), 'Добавить фото'));
    // фото можно бросить мышкой прямо в поле
    box.addEventListener('dragover', (e) => (e.preventDefault(), box.classList.add('is-over')));
    box.addEventListener('dragleave', () => box.classList.remove('is-over'));
    box.addEventListener('drop', (e) => {
      e.preventDefault();
      box.classList.remove('is-over');
      const files = [...e.dataTransfer.files].filter((x) => x.type.startsWith('image/') || /\.hei[cf]$/i.test(x.name));
      if (files.length) add(files);
    });
    return wrapField(f, box, 'div');
  }

  function videoField(f, obj) {
    const src = obj[f.k];
    const load = async () => {
      const v = await uploadVideo();
      if (v) (obj[f.k] = v), changed();
    };
    return wrapField(f, el('div', { class: 'photo' },
      src ? el('a', { class: 'photo__video', href: '../' + src, target: '_blank', rel: 'noopener', title: 'Посмотреть видео' }, el('img', { src: posterOf(src), alt: 'Кадр видео', loading: 'lazy' }), el('span', { 'aria-hidden': 'true' }, '▶')) : el('span', { class: 'photo__empty' }, 'Нет видео'),
      el('div', { class: 'photo__btns' },
        el('button', { class: 'btn btn--sm btn--soft', type: 'button', onclick: load }, src ? 'Заменить видео' : 'Загрузить видео'),
        src && f.nullable && el('button', { class: 'btn btn--sm btn--ghost', type: 'button', onclick: () => ((obj[f.k] = null), changed()) }, 'Убрать'))), 'div');
  }

  /** список товаров: выбранные сверху по порядку, ниже — что можно добавить */
  function productsField(f, obj) {
    const arr = obj[f.k];
    const can = S.content.products.filter((p) => !p.hidden && p.images.length && !arr.includes(p.id));
    const chip = (p, extra, onclick) => el(onclick ? 'button' : 'div', { class: 'pchip', type: onclick && 'button', onclick }, p.images[0] ? el('img', { src: thumb(p.images[0]), alt: '', loading: 'lazy' }) : el('i', {}), el('span', {}, p.name), extra);
    return wrapField(f, el('div', { class: 'picker' },
      el('p', { class: 'picker__t' }, `В корзине сейчас: ${arr.length}`),
      el('div', { class: 'pchips' }, arr.map((id, i) => {
        const p = product(id);
        if (!p) return null;
        const off = p.hidden || !p.images.length;
        return el('div', { class: `pwrap${off ? ' is-off' : ''}` }, chip(p, off && el('em', {}, p.hidden ? 'скрыт' : 'нет фото')), tools(arr, i, p.name, () => (arr.splice(i, 1), changed()), ['←', '→']));
      })),
      can.length > 0 && el('p', { class: 'picker__t' }, 'Нажмите, чтобы добавить'),
      el('div', { class: 'pchips pchips--add' }, can.map((p) => chip(p, el('b', { 'aria-hidden': 'true' }, '+'), () => (arr.push(p.id), changed()))))), 'div');
  }

  function toneField(f, obj) {
    return wrapField(f, el('div', { class: 'tones', role: 'radiogroup', 'aria-label': f.label }, TONES.map(([t, l]) =>
      el('button', { class: `tone tone--${t}`, type: 'button', role: 'radio', 'aria-checked': String(obj[f.k] === t), onclick: () => ((obj[f.k] = t), changed()) }, l))), 'div');
  }

  /** точки зала: номера на фото перетаскиваются мышью или пальцем, стрелки двигают на 1 % */
  function zonesField(f, obj, path) {
    const arr = obj[f.k];
    const map = el('div', { class: 'zones' }, el('img', { src: '../' + obj[f.photo], alt: 'Фото зала', draggable: 'false' }));
    arr.forEach((z, i) => {
      const dot = el('button', { class: 'zones__dot', type: 'button', title: z.title, 'aria-label': `Точка ${i + 1}: ${z.title}. Двигайте стрелками` }, String(i + 1));
      const put = (x, y) => {
        z.x = Math.round(Math.min(98, Math.max(2, x)));
        z.y = Math.round(Math.min(98, Math.max(2, y)));
        dot.style.left = z.x + '%';
        dot.style.top = z.y + '%';
      };
      put(z.x, z.y);
      dot.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        dot.focus();
        dot.setPointerCapture(e.pointerId);
        const r = map.getBoundingClientRect();
        dot.onpointermove = (m) => put(((m.clientX - r.left) / r.width) * 100, ((m.clientY - r.top) / r.height) * 100);
      });
      const stop = () => ((dot.onpointermove = null), sync());
      dot.addEventListener('pointerup', stop);
      dot.addEventListener('pointercancel', stop);
      dot.addEventListener('keydown', (e) => {
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (!d) return;
        e.preventDefault();
        put(z.x + d[0], z.y + d[1]);
        sync();
      });
      map.append(dot);
    });
    return wrapField(f, el('div', { class: 'zoneswrap' }, map, renderList(f, arr, path)), 'div');
  }

  /** одно поле схемы, привязанное к obj[f.k] */
  function renderField(f, obj, ctx) {
    const k = f.k;
    if (f.when && obj[f.when[0]] !== f.when[1]) return null;
    if (f.only && obj.category !== f.only && !obj[k]) return null;
    switch (f.type) {
      case 'text': case 'url': case 'tel': case 'area':
        return wrapField(f, textInput(obj, f, ctx));
      case 'price':
        return wrapField(f, priceInput(obj, k, { placeholder: f.required ? '' : 'не указана' }));
      case 'num':
        return f.label ? wrapField(f, priceInput(obj, k, { nullable: false })) : null;
      case 'bool':
        return check(obj, k, f.label);
      case 'select':
        return wrapField(f, select(obj[k], f.options, (v) => ((obj[k] = v), changed())));
      case 'category':
        return wrapField(f, select(obj[k], cats().map((c) => [c.id, c.name]), (v) => ((obj[k] = v), changed())));
      case 'product':
        return wrapField(f, select(obj[k], (product(obj[k]) ? [] : [['', '— выберите товар —']]).concat(S.content.products.map((p) => [p.id, p.name])), (v) => {
          obj[k] = v;
          if ('name' in obj && !obj.name) obj.name = product(v).name.replace(/^Сундук\s+/, '').replace(/[«»]/g, '');
          changed();
        }));
      case 'checks':
        return wrapField(f, el('div', { class: 'checks' }, f.options.map(([v, l]) => el('label', { class: 'chipcheck' },
          el('input', { type: 'checkbox', checked: obj[k].includes(v), onchange: (e) => ((obj[k] = f.options.map((o) => o[0]).filter((x) => (x === v ? e.target.checked : obj[k].includes(x)))), sync()) }), el('span', {}, l)))), 'div');
      case 'tone': return toneField(f, obj);
      case 'image': return imageField(f, obj);
      case 'images': return imagesField(f, obj);
      case 'video': return videoField(f, obj);
      case 'products': return productsField(f, obj);
      case 'zones': return zonesField(f, obj, `${ctx.path}.${k}`);
      case 'object':
        return el('fieldset', { class: `group${f.row ? ' group--row' : ''}` }, el('legend', {}, f.label), f.fields.map((s) => renderField(s, obj[k], { path: `${ctx.path}.${k}` })));
      case 'list':
        return wrapField(f, renderList(f, obj[k], `${ctx.path}.${k}`), 'div');
    }
    return null;
  }

  function blank(fields) {
    const o = {};
    for (const s of fields) {
      o[s.k] = { list: [], images: [], checks: [], products: [], bool: false, price: null, image: null, video: null, num: 50 }[s.type] ?? '';
      if (Array.isArray(o[s.k])) o[s.k] = [];
      if (s.type === 'image' || s.type === 'video' || s.type === 'price') o[s.k] = null;
      if (s.type === 'id') o[s.k] = newId();
      if (s.type === 'select') o[s.k] = s.options[0][0];
      if (s.type === 'tone') o[s.k] = 'rose';
      if (s.type === 'category') o[s.k] = cats()[0].id;
    }
    return o;
  }

  /** список: короткие строки в один ряд, фото — плиткой, остальное — раскрывающиеся карточки */
  function renderList(f, arr, path) {
    const box = el('div', { class: `list${f.grid ? ' list--grid' : ''}` });
    const nameOf = (item, i) => clean(f.itemLabel && item[f.itemLabel]).split('\n')[0] || clean(item.t || item.label) || `пункт ${i + 1}`;
    arr.forEach((item, i) => {
      const remove = async () => {
        if (f.min && arr.length <= f.min) return toast('Последний пункт удалить нельзя.', 'err');
        const stop = f.key === 'categories' && categoryInUse(item.id);
        if (stop) return toast(stop, 'err', 9000);
        if (!f.inline && !(await ask('Удалить?', `«${nameOf(item, i)}» исчезнет с сайта после сохранения.`, 'Удалить', true))) return;
        arr.splice(i, 1);
        S.open.clear();
        S.closed.clear();
        changed();
      };
      const t = tools(arr, i, nameOf(item, i), remove, f.grid ? ['←', '→'] : ['↑', '↓']);
      if (f.inline) {
        box.append(el('div', { class: 'line' }, f.fields.map((s) => (s.type === 'price' ? priceInput(item, s.k, { cls: 'line__price', aria: s.label, placeholder: s.label }) : textInput(item, { ...s, placeholder: s.placeholder || s.label }, { aria: s.label }))), t));
        return;
      }
      if (f.grid) {
        box.append(el('div', { class: 'item item--tile' }, f.fields.map((s) => renderField(s, item, { path: `${path}.${i}` })), t));
        return;
      }
      const key = `${path}.${i}`;
      const title = el('span', { class: 'item__name' }, nameOf(item, i));
      const imgF = f.fields.find((s) => s.type === 'image');
      const pr = item.product && product(item.product);
      const mini = imgF ? item[imgF.k] : pr && pr.images[0];
      const d = el('details', { class: 'item', open: S.open.has(key) || (arr.length <= 3 && !S.closed.has(key)) },
        el('summary', { class: 'item__sum' }, item.tone ? el('span', { class: `item__no tone--${item.tone}` }, String(i + 1)) : el('span', { class: 'item__no' }, String(i + 1)), mini && el('img', { class: 'item__mini', src: thumb(mini), alt: '', loading: 'lazy' }), title,
          f.key === 'categories' && el('span', { class: 'item__meta' }, plural(S.content.products.filter((p) => p.category === item.id).length, 'товар', 'товара', 'товаров')), t, el('span', { class: 'item__chev', 'aria-hidden': 'true' }, '▾')),
        el('div', { class: 'item__body' }, f.fields.map((s) => renderField(s, item, { path: key, onTitle: () => (title.textContent = nameOf(item, i)) }))));
      d.addEventListener('toggle', () => (d.open ? (S.open.add(key), S.closed.delete(key)) : (S.open.delete(key), S.closed.add(key))));
      box.append(d);
    });
    if (!f.max || arr.length < f.max) {
      box.append(el('button', {
        class: 'btn btn--sm btn--ghost list__add', type: 'button',
        onclick: async () => {
          const imgF = f.fields.find((s) => s.type === 'image' && s.required);
          if (f.grid && imgF) {
            const imgs = await upload((await pickPhotos(true)).slice(0, f.max - arr.length));
            for (const img of imgs) arr.push({ ...blank(f.fields), [imgF.k]: img });
            if (imgs.length) changed();
            return;
          }
          arr.push(blank(f.fields));
          S.open.add(`${path}.${arr.length - 1}`);
          changed();
          if (f.inline) { // курсор — сразу в новую строку
            const rows = document.querySelectorAll('.line');
            const mine = [...rows].filter((r) => r.parentNode.dataset.path === path).pop();
            mine && $('input', mine).focus();
          }
        },
      }, f.add || '+ Добавить'));
    }
    box.dataset.path = path;
    return box;
  }
  function categoryInUse(id) {
    const n = S.content.products.filter((p) => p.category === id).length;
    if (n) return `В этом разделе ${plural(n, 'товар', 'товара', 'товаров')}. Сначала перенесите их в другой раздел или удалите.`;
    const z = S.content.hall.zones.find((x) => x.cat === id);
    return z ? `На этот раздел ведёт точка «${z.title}» на фото зала. Сначала выберите для неё другой раздел — вкладка «Зал».` : '';
  }

  /* ================= ТОВАРЫ ================= */
  const priceText = (p) => {
    if (p.variants.length) {
      const v = p.variants.map((x) => x.price).filter((x) => x != null);
      return v.length ? (Math.min(...v) === Math.max(...v) ? `${money(v[0])} ₽` : `${money(Math.min(...v))}–${money(Math.max(...v))} ₽`) : '—';
    }
    return p.price == null ? '—' : `${money(p.price)} ₽`;
  };
  const noPrice = (p) => (p.variants.length ? false : p.price == null);
  const FILTERS = [['', 'Все'], ['nophoto', 'Без фото'], ['noprice', 'Без цены'], ['hidden', 'Скрытые']];
  const passes = (p, only) => (only === 'nophoto' ? !p.images.length : only === 'noprice' ? noPrice(p) : only === 'hidden' ? p.hidden : true);

  function renderProducts() {
    if (S.product) return renderProduct(product(S.product));
    const all = S.content.products;
    const list = el('ul', { class: 'plist' });
    const info = el('p', { class: 'plist__info', role: 'status' });
    const draw = () => {
      const words = norm(S.q).split(/\s+/).filter(Boolean);
      const shown = all.filter((p) => (!S.cat || p.category === S.cat) && passes(p, S.only) && words.every((w) => norm(`${p.name} ${p.short} ${catName(p.category)}`).includes(w)));
      info.textContent = shown.length === all.length ? '' : `Найдено: ${shown.length}`;
      list.replaceChildren(...shown.map((p, si) => row(p, shown, si)));
      if (!shown.length) list.append(el('li', { class: 'empty' }, 'Ничего не нашлось. Измените поиск или фильтр.'));
    };
    const row = (p, shown, si) => {
      const swap = (q) => q && (() => { // переставляем относительно соседа по списку, даже если между ними скрытые фильтром
        move(all, all.indexOf(p), all.indexOf(q));
        sync();
        draw();
      });
      return el('li', { class: `prow${p.hidden ? ' is-hidden' : ''}` },
        el('button', { class: 'prow__open', type: 'button', onclick: () => openProduct(p.id), 'aria-label': `Открыть: ${p.name}` },
          p.images[0] ? el('img', { src: thumb(p.images[0]), alt: '', loading: 'lazy' }) : el('span', { class: 'prow__noimg' }, 'нет фото'),
          el('span', { class: 'prow__text' }, el('b', {}, p.name || 'Без названия'), el('small', {}, catName(p.category) + (p.weight ? ` · ${p.weight}` : '') + (p.hidden ? ' · скрыт с сайта' : '')))),
        p.variants.length
          ? el('button', { class: 'prow__vars', type: 'button', onclick: () => openProduct(p.id) }, el('b', {}, priceText(p)), el('small', {}, plural(p.variants.length, 'фасовка', 'фасовки', 'фасовок')))
          : el('span', { class: 'prow__price' }, priceInput(p, 'price', { aria: `Цена: ${p.name}`, placeholder: 'нет цены' }), el('i', {}, '₽')),
        el('span', { class: 'tools' },
          iconBtn('↑', `Выше: ${p.name}`, swap(shown[si - 1])), iconBtn('↓', `Ниже: ${p.name}`, swap(shown[si + 1])),
          el('button', { class: 'btn btn--sm btn--ghost prow__eye', type: 'button', 'aria-pressed': String(!p.hidden), title: p.hidden ? 'Сейчас скрыт. Нажмите, чтобы показать на сайте' : 'Сейчас на сайте. Нажмите, чтобы скрыть', onclick: () => ((p.hidden = !p.hidden), sync(), draw()) }, p.hidden ? 'Скрыт' : 'На сайте')));
    };
    draw();
    const search = el('input', { class: 'input', type: 'search', placeholder: 'Найти товар', 'aria-label': 'Найти товар', value: S.q, oninput: (e) => ((S.q = e.target.value), draw()) });
    return el('div', {},
      head('Товары', el('button', { class: 'btn btn--main', type: 'button', onclick: addProduct }, '+ Добавить товар'), all.length),
      help('Цену можно поменять прямо здесь. Чтобы изменить название, фото или описание, нажмите на товар. Порядок такой же, как на сайте.'),
      el('div', { class: 'filters' }, search,
        select(S.cat, [['', 'Все разделы'], ...cats().map((c) => [c.id, `${c.name} (${all.filter((p) => p.category === c.id).length})`])], (v) => ((S.cat = v), draw()), { 'aria-label': 'Раздел каталога' }),
        el('div', { class: 'chips' }, FILTERS.map(([v, l]) => el('button', { class: 'chip', type: 'button', 'aria-pressed': String(S.only === v), onclick: () => ((S.only = v), render()) }, l, v && ` ${all.filter((p) => passes(p, v)).length}`)))),
      info, list);
  }

  function openProduct(id) {
    S.listY = window.scrollY;
    location.hash = `products/${id}`;
  }
  function addProduct() {
    const p = blank(field_('products').fields);
    if (S.cat) p.category = S.cat;
    // новый товар встаёт первым в своём разделе
    const i = S.content.products.findIndex((x) => x.category === p.category);
    S.content.products.splice(i < 0 ? S.content.products.length : i, 0, p);
    sync();
    openProduct(p.id);
  }
  function renderProduct(p) {
    if (!p) {
      S.product = null;
      history.replaceState(null, '', '#products');
      return renderProducts();
    }
    const F = field_('products').fields;
    const isNew = !S.savedObj.products.some((x) => x.id === p.id);
    const title = el('h1', { class: 'h1' }, p.name || 'Новый товар');
    const ctx = { path: `p.${p.id}`, onTitle: () => (title.textContent = p.name || 'Новый товар') };
    const card = (name, g, cls = '') => el('section', { class: `card ${cls}` }, el('h2', { class: 'h2' }, name), F.filter((f) => f.group === g).map((f) => renderField(f, p, ctx)));
    const back = () => (location.hash = 'products');
    return el('div', { class: 'prod' },
      el('button', { class: 'back', type: 'button', onclick: back }, '← Все товары'),
      el('div', { class: 'head' }, title, isNew && el('span', { class: 'badge badge--new' }, 'Новый — нажмите «Сохранить»'), !isNew && p.hidden && el('span', { class: 'badge' }, 'Скрыт с сайта')),
      check(p, 'hidden', 'Скрыть с сайта — например, если товар закончился', () => render()),
      card('Главное', 'main'), card('Фото и видео', 'media'), card('Цена', 'price', p.variants.length ? 'has-vars' : ''), card('Где показывать', 'show'),
      el('div', { class: 'prod__foot' },
        el('button', { class: 'btn btn--ghost', type: 'button', onclick: () => {
          const c = JSON.parse(JSON.stringify(p));
          c.id = newId();
          c.name = `${p.name} — копия`.slice(0, 90);
          c.hidden = true;
          S.content.products.splice(S.content.products.indexOf(p) + 1, 0, c);
          sync();
          openProduct(c.id);
          toast('Копия создана и пока скрыта с сайта.', 'ok');
        } }, 'Сделать копию'),
        el('button', { class: 'btn btn--danger-ghost', type: 'button', onclick: () => removeProduct(p) }, 'Удалить товар')));
  }
  async function removeProduct(p) {
    const c = S.content;
    const rows = c.chests.rows.filter((r) => r.product === p.id).length;
    const where = [c.builder.items.includes(p.id) && 'из корзины-сундука', rows && 'из таблицы размеров сундуков'].filter(Boolean);
    if (c.products.length < 2) return toast('Это последний товар — удалить его нельзя.', 'err');
    if (!(await ask('Удалить товар?', `«${p.name || 'Новый товар'}» исчезнет с сайта после сохранения${where.length ? `, в том числе ${where.join(' и ')}` : ''}. Если товар просто закончился, лучше скрыть его.`, 'Удалить', true))) return;
    c.products = c.products.filter((x) => x !== p);
    c.builder.items = c.builder.items.filter((id) => id !== p.id);
    c.chests.rows = c.chests.rows.filter((r) => r.product !== p.id);
    sync();
    location.hash = 'products';
  }

  /* ================= ЧАСЫ ================= */
  function renderHours(b) {
    const h = S.content[b.key];
    const time = (d, k, day) => el('input', { class: 'input', type: 'time', step: 300, value: d[k], disabled: d.off, 'aria-label': `${day}: ${k === 'open' ? 'открытие' : 'закрытие'}`, oninput: (e) => ((d[k] = e.target.value), sync()) });
    return el('div', { class: 'card' }, el('div', { class: 'hrs' }, h.map((d, i) => el('div', { class: `hrs__row${d.off ? ' is-off' : ''}` },
      el('b', {}, DAYS[i]), time(d, 'open', DAYS[i]), el('span', { 'aria-hidden': 'true' }, '—'), time(d, 'close', DAYS[i]),
      el('label', { class: 'hrs__off' }, el('input', { type: 'checkbox', checked: d.off, onchange: (e) => ((d.off = e.target.checked), changed()) }), 'выходной')))),
      el('button', { class: 'btn btn--sm btn--ghost', type: 'button', onclick: () => {
        for (let i = 1; i < 5; i++) h[i] = { ...h[0] };
        changed();
      } }, 'Как в понедельник — на все будни'));
  }

  /* ================= ИСТОРИЯ ================= */
  function renderHistory() {
    const list = el('ol', { class: 'hist' }, el('li', { class: 'empty' }, 'Загружаем…'));
    api('backups').then((r) => {
      list.replaceChildren();
      if (!r.backups.length) list.append(el('li', { class: 'empty' }, 'Копий пока нет — они появятся после первого сохранения.'));
      for (const b of r.backups) {
        const d = new Date(b.time * 1000);
        const when = `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
        list.append(el('li', { class: 'hist__row' }, el('b', {}, when), el('span', {}, `${plural(b.products, 'товар', 'товара', 'товаров')} · ${plural(b.categories, 'раздел', 'раздела', 'разделов')}`),
          el('button', { class: 'btn btn--sm btn--ghost', type: 'button', onclick: async () => {
            const extra = dirty() ? ' Несохранённые правки на экране пропадут.' : '';
            if (!(await ask('Вернуть эту версию?', `Сайт станет таким, каким был до сохранения ${when}. Нынешняя версия тоже попадёт в историю.${extra}`, 'Вернуть'))) return;
            try {
              apply(await api('restore', { file: b.file, rev: S.rev }));
              toast('Готово — на сайте прежняя версия.', 'ok');
              render();
            } catch (e) {
              toast(e.message, 'err', 12000);
            }
          } }, 'Вернуть')));
      }
    }).catch((e) => list.replaceChildren(el('li', { class: 'note note--err' }, e.message)));
    return el('div', {}, head('История'), help('Перед каждым сохранением админка сама делает копию сайта. Если что-то пошло не так, верните нужную версию. Хранятся последние 40 копий.'), el('div', { class: 'card' }, list));
  }

  /* ================= ПАРОЛЬ ================= */
  function renderPassword() {
    const inp = (ac) => el('input', { class: 'input', type: 'password', autocomplete: ac, minlength: ac === 'new-password' ? 8 : null, required: true });
    const cur = inp('current-password'), nx = inp('new-password'), rp = inp('new-password');
    const form = el('form', { class: 'card pass', onsubmit: async (ev) => {
      ev.preventDefault();
      if (nx.value !== rp.value) return toast('Новый пароль и повтор не совпадают.', 'err');
      try {
        await api('password', { current: cur.value, next: nx.value });
        form.reset();
        toast('Пароль изменён. В следующий раз входите с новым.', 'ok', 6000);
      } catch (e) {
        toast(e.message, 'err', 8000);
      }
    } },
    wrapField({ label: 'Текущий пароль' }, cur), wrapField({ label: 'Новый пароль', hint: 'Не короче 8 знаков. Запишите его: восстановить пароль сможет только разработчик.' }, nx), wrapField({ label: 'Новый пароль ещё раз' }, rp),
    el('button', { class: 'btn btn--main', type: 'submit' }, 'Сменить пароль'));
    return el('div', {}, head('Пароль'), form);
  }

  /* ---------- разделы ---------- */
  const help = (t) => el('p', { class: 'help' }, t);
  const head = (t, extra, count) => el('div', { class: 'head' }, el('h1', { class: 'h1' }, t, count != null && el('span', { class: 'count' }, String(count))), extra);
  function renderTab(t) {
    if (t.special === 'products') return renderProducts();
    const c = S.content;
    return el('div', {}, head(t.title, ANCHOR[t.id] && el('a', { class: 'link', href: `../index.html#${ANCHOR[t.id]}`, target: '_blank', rel: 'noopener' }, 'Посмотреть на сайте ↗')), t.blocks.map((b) => el('section', { class: 'block' },
      (t.blocks.length > 1 || b.title !== t.title) && el('h2', { class: 'h2' }, b.title), b.help && help(b.help),
      b.type === 'hours' ? renderHours(b) : b.type === 'list' ? renderList(b, c[b.key], b.key) : el('div', { class: 'card' }, b.fields.map((f) => renderField(f, c[b.key], { path: b.key }))))));
  }
  function buildTabs() {
    const btn = (id, title) => el('button', { class: 'tab', type: 'button', 'data-tab': id }, title);
    const groups = [...new Set(S.schema.tabs.map((t) => t.group))];
    $('#tabs').replaceChildren(...groups.flatMap((g) => [el('p', { class: 'tabs__g' }, g), ...S.schema.tabs.filter((t) => t.group === g).map((t) => btn(t.id, t.title))]), el('p', { class: 'tabs__g' }, 'Служебное'), btn('history', 'История'), btn('password', 'Пароль'));
  }
  const EXTRA = { history: renderHistory, password: renderPassword };
  function render() {
    const y = window.scrollY;
    const t = S.schema.tabs.find((x) => x.id === S.tab);
    page.replaceChildren(t ? renderTab(t) : EXTRA[S.tab]());
    document.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-current', b.dataset.tab === S.tab ? 'page' : 'false'));
    window.scrollTo(0, y);
  }
  /** адрес вида #products/<id> — чтобы работала кнопка «Назад» в браузере и телефоне */
  function route() {
    if (!S.content) return;
    const [tab, id] = location.hash.slice(1).split('/');
    const was = S.tab, wasP = S.product;
    S.tab = S.schema.tabs.some((t) => t.id === tab) || EXTRA[tab] ? tab : 'products';
    S.product = S.tab === 'products' && id ? id : null;
    render();
    if (was !== S.tab || wasP !== S.product) window.scrollTo(0, S.tab === 'products' && !S.product && wasP ? S.listY : 0);
    const b = $(`#tabs [data-tab="${S.tab}"]`);
    // на телефоне меню — лента: подводим открытый раздел в видимую часть, страницу не трогаем
    if (b) $('#tabs').scrollTo({ left: b.offsetLeft - 40 });
  }
  window.addEventListener('hashchange', route);
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tab]');
    if (b && S.content) location.hash = b.dataset.tab;
  });
  page.addEventListener('submit', (e) => e.preventDefault());

  (async () => {
    try {
      const r = await api('load');
      S.uploadLimit = r.uploadLimit || S.uploadLimit;
      S.videoLimit = r.videoLimit || S.uploadLimit;
      S.schema = r.schema;
      // полям блоков нужен ключ, чтобы отличать разделы каталога от остальных списков
      buildTabs();
      apply(r);
      route();
    } catch (e) {
      page.replaceChildren(el('p', { class: 'note note--err' }, e.message));
    }
  })();
})();
