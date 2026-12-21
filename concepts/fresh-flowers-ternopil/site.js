(function () {
  "use strict";
  var P = [[74, "Букет троянд (білий або рожевий) з оформленням", 800, "roses"], [184, "Квіткова композиція в коробці з гортензією та сезонними квітами", 1400, "hydrangea box"], [186, "Авторський букет з гортензією та французькими трояндами", 1500, "roses hydrangea"], [77, "Яскравий букет з рожевою гортензією та еустомою", 1650, "hydrangea"], [70, "Ніжний рожевий букет з трояндами та левкоями", 1700, "roses"], [44, "Яскравий букет жовто-білих тюльпанів (25 шт.)", 1750, "tulips"], [68, "Ніжний букет з гортензією та трояндами", 1800, "roses hydrangea"], [178, "Букет з 9 гілок кущових піоноподібних троянд «Chic Flow»", 2000, "roses"], [42, "Ніжний букет біло-рожевих тюльпанів (31 шт.)", 2000, "tulips"], [182, "Авторський букет з фіолетовою гортензією та дельфініумом", 2700, "hydrangea"], [171, "13 гілок рожевих кущових піоноподібних троянд", 2800, "roses"], [123, "Дофаміновий букет з гортензією та яскравими трояндами", 3000, "roses hydrangea"], [81, "Екзотичний букет з антуріумом та калами", 3500, ""], [140, "Букет із 35 троянд «Memory Lane»", 3600, "roses"], [157, "Букет із 19 гілок кущових піоноподібних троянд «Giselle»", 4000, "roses"], [168, "Букет із 51 червоної троянди", 4600, "roses"], [29, "Преміум композиція квітів у коробці в ніжно-рожевих тонах", 4800, "box"], [67, "Великий букет з 15-ти гортензій", 5700, "hydrangea"], [100, "Композиція в коробці «Серце» з троянд", 6500, "roses box"], [153, "Букет із 101 троянди сорту «Jumilia»", 7500, "roses"], [149, "Преміум букет із півоній та кущових троянд", 8500, "roses"], [190, "Розкішний букет з гортензіями та піоноподібними трояндами", 12000, "roses hydrangea"], [155, "Букет із 101 кущової піоноподібної троянди «Mervelous Bubbles»", 18500, "roses"]];
  var IMG = '~/img/';
  var PAGE = '~/buket/';
  var KEY = 'ff-cart';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var BINS = { '1': [0, 2000], '2': [2001, 4000], '3': [4001, 8000], '4': [8001, 1e9] };
  var BIN_TEXT = { '1': 'до\u00a02\u00a0000\u00a0грн', '2': '2\u00a0000–4\u00a0000\u00a0грн', '3': '4\u00a0000–8\u00a0000\u00a0грн', '4': 'від\u00a08\u00a0000\u00a0грн' };

  function byId(id) { id = Number(id); for (var i = 0; i < P.length; i++) if (P[i][0] === id) return P[i]; return null; }
  function money(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0грн'; }
  function inBin(price, b) { var r = BINS[b]; return !r || (price >= r[0] && price <= r[1]); }
  function binOf(price) { for (var k in BINS) if (inBin(price, k)) return k; return '1'; }
  function plural(n) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return 'букет';
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'букети';
    return 'букетів';
  }
  function swap(fn) {
    if (document.startViewTransition && !reduce) document.startViewTransition(fn); else fn();
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  // ---------- cart ----------
  function load() { try { return JSON.parse(sessionStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function save(c) { try { sessionStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} paintCount(); }
  function count() { return load().reduce(function (s, x) { return s + x.q; }, 0); }
  function paintCount(bump) {
    var n = count();
    document.querySelectorAll('[data-cart-count]').forEach(function (b) {
      b.textContent = n;
      b.classList.toggle('is-empty', n === 0);
      if (bump && !reduce) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
    });
  }
  function add(id, q, opt) {
    var c = load(), key = id + (opt ? '|' + opt : '');
    var row = c.filter(function (x) { return x.k === key; })[0];
    if (row) row.q += q; else c.push({ k: key, id: Number(id), q: q, o: opt || '' });
    save(c); paintCount(true);
    var p = byId(id);
    if (window.OF && OF.toast && p) OF.toast('Додано в кошик: ' + p[1] + (q > 1 ? ' × ' + q : ''));
  }
  paintCount();
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-add]');
    if (!b || b.id === 'pd-add') return;
    add(b.getAttribute('data-add'), 1, '');
  });

  // ---------- item markup for rows rendered by JS ----------
  function itemNode(p) {
    var li = el('li', 'pi'); li.setAttribute('data-id', p[0]); li.setAttribute('data-price', p[2]); li.setAttribute('data-f', p[3]);
    var a = el('a', 'pi__link'); a.href = PAGE + '?id=' + p[0];
    var img = el('img'); img.src = IMG + 'buket-' + p[0] + '.webp'; img.width = 900; img.height = 1200; img.alt = p[1]; img.loading = 'lazy'; img.decoding = 'async';
    a.appendChild(img); a.appendChild(el('span', 'pi__name', p[1]));
    var btn = el('button', 'pi__add'); btn.type = 'button'; btn.setAttribute('data-add', p[0]); btn.appendChild(el('span', null, 'У кошик'));
    li.appendChild(a); li.appendChild(el('p', 'pi__price', money(p[2]))); li.appendChild(btn);
    return li;
  }

  // ---------- home: budget ladder ----------
  var ladder = document.querySelectorAll('.ladder__btn');
  var row = document.getElementById('budget-row');
  if (ladder.length && row) {
    var all = document.getElementById('budget-all');
    var items = row.querySelectorAll('.pi');
    items.forEach(function (li) { li.style.viewTransitionName = 'pi-' + li.getAttribute('data-id'); });
    var pick = function (b, animate) {
      var apply = function () {
        ladder.forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-budget') === b ? 'true' : 'false'); });
        items.forEach(function (li) { li.hidden = !inBin(Number(li.getAttribute('data-price')), b); });
        row.scrollLeft = 0;
        if (all) { all.href = all.href.replace(/\?b=\d/, '?b=' + b); var n = 0; items.forEach(function (li) { if (!li.hidden) n++; }); all.textContent = 'Усі ' + n + ' ' + plural(n) + ' ' + (b === '2' || b === '3' ? 'за ' : '') + BIN_TEXT[b] + ' у каталозі'; }
      };
      if (animate) swap(apply); else apply();
    };
    ladder.forEach(function (x) { x.addEventListener('click', function () { pick(x.getAttribute('data-budget'), true); }); });
    pick('1', false);
  }

  // ---------- catalog: filters and sort ----------
  var grid = document.getElementById('catalog-grid');
  if (grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.pi'));
    cards.forEach(function (li) { li.style.viewTransitionName = 'pi-' + li.getAttribute('data-id'); });
    var sort = document.getElementById('sort');
    var empty = document.getElementById('cat-empty');
    var cnt = document.querySelector('[data-count]');
    var word = document.querySelector('[data-count-word]');
    var q = new URLSearchParams(location.search);
    if (q.get('b')) { var r = document.querySelector('input[name="b"][value="' + q.get('b') + '"]'); if (r) r.checked = true; }
    if (q.get('f')) q.get('f').split(',').forEach(function (f) { var c = document.querySelector('input[name="f"][value="' + f + '"]'); if (c) c.checked = true; });
    var applyF = function () {
      var b = (document.querySelector('input[name="b"]:checked') || {}).value || '0';
      var fs = Array.prototype.map.call(document.querySelectorAll('input[name="f"]:checked'), function (i) { return i.value; });
      var shown = 0;
      cards.forEach(function (li) {
        var tags = (li.getAttribute('data-f') || '').split(' ');
        var ok = (b === '0' || inBin(Number(li.getAttribute('data-price')), b)) && fs.every(function (f) { return tags.indexOf(f) > -1; });
        li.hidden = !ok; if (ok) shown++;
      });
      var dir = sort && sort.value === 'desc' ? -1 : 1;
      cards.slice().sort(function (a, c) { return dir * (Number(a.getAttribute('data-price')) - Number(c.getAttribute('data-price'))); })
        .forEach(function (li) { grid.appendChild(li); });
      if (cnt) cnt.textContent = shown;
      if (word) word.textContent = plural(shown);
      if (empty) empty.hidden = shown > 0;
      var u = new URLSearchParams();
      if (b !== '0') u.set('b', b);
      if (fs.length) u.set('f', fs.join(','));
      history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u.toString() : ''));
    };
    document.querySelectorAll('.filters input, #sort').forEach(function (i) { i.addEventListener('change', function () { swap(applyF); }); });
    var reset = document.getElementById('cat-reset');
    if (reset) reset.addEventListener('click', function () {
      document.querySelector('input[name="b"][value="0"]').checked = true;
      document.querySelectorAll('input[name="f"]').forEach(function (i) { i.checked = false; });
      swap(applyF);
    });
    applyF();
  }

  // ---------- product page ----------
  var pd = document.getElementById('product');
  if (pd) {
    var id = new URLSearchParams(location.search).get('id') || pd.getAttribute('data-default');
    var p = byId(id) || byId(pd.getAttribute('data-default'));
    var img = document.getElementById('pd-img');
    document.getElementById('pd-name').textContent = p[1];
    document.getElementById('pd-price').textContent = money(p[2]);
    img.src = IMG + 'buket-' + p[0] + '.webp'; img.alt = p[1];
    document.title = p[1] + ' — Fresh Flowers';
    var color = document.getElementById('pd-color');
    if (color) color.hidden = p[0] !== 74;
    var qn = 1, out = document.getElementById('pd-qty');
    document.querySelectorAll('[data-qty]').forEach(function (b) {
      b.addEventListener('click', function () { qn = Math.max(1, Math.min(20, qn + Number(b.getAttribute('data-qty')))); out.textContent = qn; });
    });
    var addBtn = document.getElementById('pd-add');
    addBtn.setAttribute('data-add', p[0]);
    addBtn.addEventListener('click', function () {
      var opt = '';
      if (color && !color.hidden) { var c = color.querySelector('input:checked'); opt = c ? c.value : ''; }
      add(p[0], qn, opt);
    });
    var more = document.getElementById('pd-more');
    if (more) {
      var bin = binOf(p[2]);
      var list = P.filter(function (x) { return x[0] !== p[0] && inBin(x[2], bin); }).slice(0, 4);
      if (list.length) { more.innerHTML = ''; list.forEach(function (x) { more.appendChild(itemNode(x)); }); }
    }
  }

  // ---------- cart page ----------
  var listEl = document.getElementById('cart-list');
  if (listEl) {
    var emptyEl = document.getElementById('cart-empty');
    var totalRow = document.getElementById('cart-total-row');
    var totalEl = document.getElementById('cart-total');
    var render = function () {
      var c = load(); listEl.innerHTML = ''; var sum = 0;
      c.forEach(function (x, i) {
        var p = byId(x.id); if (!p) return;
        sum += p[2] * x.q;
        var li = el('li', 'ci');
        var a = el('a', 'ci__img'); a.href = PAGE + '?id=' + p[0];
        var im = el('img'); im.src = IMG + 'buket-' + p[0] + '.webp'; im.width = 900; im.height = 1200; im.alt = p[1]; im.loading = 'lazy';
        a.appendChild(im);
        var body = el('div', 'ci__body');
        body.appendChild(el('p', 'ci__name', p[1] + (x.o ? ', ' + x.o : '')));
        body.appendChild(el('p', 'ci__price', money(p[2] * x.q)));
        var ctrl = el('div', 'qty__ctrl');
        var minus = el('button', 'qty__btn', '−'); minus.type = 'button'; minus.setAttribute('aria-label', 'Менше: ' + p[1]);
        var o = el('output', null, String(x.q));
        var plus = el('button', 'qty__btn', '+'); plus.type = 'button'; plus.setAttribute('aria-label', 'Більше: ' + p[1]);
        var del = el('button', 'ci__del', 'Прибрати'); del.type = 'button';
        minus.addEventListener('click', function () { var c2 = load(); c2[i].q = Math.max(1, c2[i].q - 1); save(c2); render(); });
        plus.addEventListener('click', function () { var c2 = load(); c2[i].q = Math.min(20, c2[i].q + 1); save(c2); render(); });
        del.addEventListener('click', function () { var c2 = load(); c2.splice(i, 1); save(c2); swap(render); });
        ctrl.appendChild(minus); ctrl.appendChild(o); ctrl.appendChild(plus);
        var line = el('div', 'ci__line'); line.appendChild(ctrl); line.appendChild(del);
        body.appendChild(line);
        li.appendChild(a); li.appendChild(body); listEl.appendChild(li);
      });
      var has = listEl.children.length > 0;
      emptyEl.hidden = has; totalRow.hidden = !has;
      totalEl.textContent = money(sum);
    };
    render();
    var addr = document.getElementById('addr-field');
    document.querySelectorAll('input[name="way"]').forEach(function (r) {
      r.addEventListener('change', function () { if (addr) addr.hidden = r.value === 'pickup' && r.checked; });
    });
    var date = document.getElementById('c-date');
    if (date) { var t = new Date(); date.min = t.toISOString().slice(0, 10); }
  }
})();
