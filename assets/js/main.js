// VELCURA site scripts — no dependencies
(function () {
  // Mobile menu
  var t = document.querySelector('.menu-toggle'), n = document.querySelector('nav.main');
  if (t && n) t.addEventListener('click', function () {
    n.classList.toggle('open');
    t.setAttribute('aria-expanded', n.classList.contains('open'));
  });

  // Reveal on scroll + animate bars
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      e.target.querySelectorAll('.bar-fill[data-w]').forEach(function (b) { b.style.width = b.dataset.w + '%'; });
      io.unobserve(e.target);
    });
  }, { threshold: 0.12 }) : null;
  document.querySelectorAll('.rv').forEach(function (el) {
    if (io) io.observe(el); else {
      el.classList.add('in');
      el.querySelectorAll('.bar-fill[data-w]').forEach(function (b) { b.style.width = b.dataset.w + '%'; });
    }
  });

  // Unit toggle (in / cm) for spec tables
  document.querySelectorAll('.unit-toggle').forEach(function (tg) {
    var target = document.getElementById(tg.dataset.target);
    tg.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        tg.querySelectorAll('button').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        target.querySelectorAll('[data-in]').forEach(function (c) {
          c.textContent = b.dataset.unit === 'cm' ? c.dataset.cm : c.dataset.in;
        });
      });
    });
  });

  // Cost calculator
  var calc = document.getElementById('calc');
  if (calc) {
    var ids = ['changes', 'dispPrice', 'reuPrice', 'reuQty', 'wash', 'years'];
    var L = {
      en: { changes: ' / day', reuQty: ' pads', years: ' year(s)', lower: '% lower total cost', cheaper: 'Disposable is cheaper at these inputs', be: function (c, d) { return c + ' changes (≈ ' + d + ' days)'; }, na: 'n/a' },
      de: { changes: ' / Tag', reuQty: ' Unterlagen', years: ' Jahr(e)', lower: ' % geringere Gesamtkosten', cheaper: 'Bei diesen Werten ist Einweg günstiger', be: function (c, d) { return c + ' Wechsel (≈ ' + d + ' Tage)'; }, na: 'k. A.' },
      fr: { changes: ' / jour', reuQty: ' alèses', years: ' an(s)', lower: ' % de coût total en moins', cheaper: 'Le jetable est moins cher avec ces valeurs', be: function (c, d) { return c + ' changes (≈ ' + d + ' jours)'; }, na: 'n/d' },
      ja: { changes: ' 回/日', reuQty: ' 枚', years: ' 年', lower: '% 総コスト削減', cheaper: 'この条件では使い捨てのほうが安くなります', be: function (c, d) { return c + ' 回（約 ' + d + ' 日）'; }, na: '該当なし' },
      zh: { changes: ' 次/天', reuQty: ' 张', years: ' 年', lower: '% 总成本降低', cheaper: '在这些条件下一次性产品更便宜', be: function (c, d) { return c + ' 次更换（约 ' + d + ' 天）'; }, na: '不适用' }
    };
    var T = L[(document.documentElement.lang || 'en').slice(0, 2)] || L.en;
    var fmt = function (v) { return '$' + Math.round(v).toLocaleString('en-US'); };
    var run = function () {
      var v = {};
      ids.forEach(function (id) {
        var el = document.getElementById(id); v[id] = parseFloat(el.value);
        var o = document.querySelector('output[for="' + id + '"]');
        if (o) o.textContent = el.dataset.prefix ? el.dataset.prefix + v[id].toFixed(el.step < 1 ? 2 : 0) : v[id] + (T[id] || el.dataset.suffix || '');
      });
      var uses = v.changes * 365 * v.years;
      var disp = uses * v.dispPrice;
      // reusable: each pad rated 300 washes -> replacement sets as needed
      var sets = Math.max(1, Math.ceil(uses / (v.reuQty * 300)));
      var reu = sets * v.reuQty * v.reuPrice + uses * v.wash;
      var save = disp - reu;
      var be = v.reuQty * v.reuPrice / Math.max(0.01, (v.dispPrice - v.wash));
      document.getElementById('rDisp').textContent = fmt(disp);
      document.getElementById('rReu').textContent = fmt(reu);
      document.getElementById('rSave').textContent = save > 0 ? fmt(save) : '—';
      document.getElementById('rPct').textContent = save > 0 ? Math.round(save / disp * 100) + T.lower : T.cheaper;
      document.getElementById('rBe').textContent = v.dispPrice > v.wash ? T.be(Math.ceil(be), Math.ceil(be / v.changes)) : T.na;
      document.getElementById('rWaste').textContent = Math.round(uses * 0.07) + ' kg';
    };
    ids.forEach(function (id) { document.getElementById(id).addEventListener('input', run); });
    run();
  }

  // ===== Inquiry form -> velcura.top inquiry Worker (Cloudflare Email Routing), same as the original site =====
  // Sends straight to info@velcura.top. If the service can't be reached, falls back to the visitor's email app.
  var f = document.getElementById('rfq');
  if (f) (function () {
    var ENDPOINT = 'https://inquiry.velcura.top', INBOX = 'info@velcura.top';
    var lang = (document.documentElement.lang || 'en').slice(0, 2);
    var M = {
      en: { req: 'Please complete the required fields (*).', mail: 'Please enter a valid email address.', tel: 'Please enter a valid phone number, including country code.', sending: 'Sending…', ok: 'Thank you – your inquiry has been sent. We will reply within one business day.', fb: 'Our form service is not reachable right now. We have opened your email app with your inquiry filled in – or <a href="{h}">click here</a> to send it to ' + INBOX + '.' },
      de: { req: 'Bitte füllen Sie die Pflichtfelder (*) aus.', mail: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.', tel: 'Bitte geben Sie eine gültige Telefonnummer mit Ländervorwahl ein.', sending: 'Wird gesendet…', ok: 'Vielen Dank – Ihre Anfrage wurde gesendet. Wir antworten innerhalb eines Werktags.', fb: 'Unser Formulardienst ist gerade nicht erreichbar. Ihr E-Mail-Programm wurde mit Ihrer Anfrage geöffnet – oder <a href="{h}">klicken Sie hier</a>, um sie an ' + INBOX + ' zu senden.' },
      fr: { req: 'Veuillez remplir les champs obligatoires (*).', mail: 'Veuillez saisir une adresse e-mail valide.', tel: 'Veuillez saisir un numéro de téléphone valide, avec l\u2019indicatif du pays.', sending: 'Envoi…', ok: 'Merci – votre demande a été envoyée. Nous répondons sous un jour ouvré.', fb: 'Notre service de formulaire est momentanément indisponible. Votre messagerie s\u2019est ouverte avec votre demande – ou <a href="{h}">cliquez ici</a> pour l\u2019envoyer à ' + INBOX + '.' },
      ja: { req: '必須項目（*）をご入力ください。', mail: '有効なメールアドレスをご入力ください。', tel: '国番号を含む有効な電話番号をご入力ください。', sending: '送信中…', ok: 'ありがとうございます。お問い合わせを送信しました。1営業日以内にご返信します。', fb: '現在フォームを送信できません。お問い合わせ内容を入れたメールソフトを開きました。<a href="{h}">こちらをクリック</a>して ' + INBOX + ' へ送信することもできます。' },
      zh: { req: '请填写所有必填项（*）。', mail: '请输入有效的邮箱地址。', tel: '请输入有效的电话号码（含国家区号）。', sending: '正在发送…', ok: '谢谢！您的询盘已发送，我们将在一个工作日内回复。', fb: '表单服务暂时无法连接，已为您打开邮件程序并填好询盘内容；也可<a href="{h}">点击这里</a>发送到 ' + INBOX + '。' }
    }, T = M[lang] || M.en;
    var msg = document.getElementById('form-msg'), btn = f.querySelector('button[type="submit"]'), btnHTML = btn.innerHTML, timer;
    function el(n) { return f.elements[n]; }
    function clearOk() { if (msg.classList.contains('success')) { msg.className = 'full form-msg'; msg.textContent = ''; } }
    f.addEventListener('input', clearOk);
    f.querySelectorAll('[required]').forEach(function (x) { x.addEventListener('input', function () { x.classList.remove('invalid'); }); });
    function payload() {
      var sizes = [];
      f.querySelectorAll('.chips input:checked').forEach(function (c) { sizes.push(c.parentNode.textContent.trim()); });
      var bt = el('btype') ? el('btype').value : '';
      return { name: el('name').value.trim(), company: el('company').value.trim(), email: el('email').value.trim(), country: el('country').value.trim(),
        phone: el('phone').value.trim(), product: 'Washable underpads' + (bt ? ' – ' + bt : ''), sku: sizes.join(', '), quantity: el('quantity').value.trim(),
        message: el('message').value.trim() + '\n\nBusiness type: ' + bt + '\nSizes: ' + (sizes.join(', ') || '-') + '\nSite language: ' + lang,
        website: el('website').value.trim(), sourcePage: location.href };
    }
    function fallback(d) {
      var body = ['Name: ' + d.name, 'Company: ' + d.company, 'Email: ' + d.email, 'Country / market: ' + d.country, 'Phone / WhatsApp: ' + d.phone, 'Product: ' + d.product, 'Sizes: ' + d.sku, 'Quantity: ' + d.quantity, '', d.message].join('\n');
      var h = 'mailto:' + INBOX + '?subject=' + encodeURIComponent('Inquiry from velcura.top – ' + d.name) + '&body=' + encodeURIComponent(body);
      msg.className = 'full form-msg error'; msg.innerHTML = T.fb.replace('{h}', h); location.href = h;
    }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = null, email = el('email'), phone = el('phone');
      var telOk = function (v) { return /^[+\d\s().-]+$/.test(v) && v.replace(/\D/g, '').length >= 6; };
      f.querySelectorAll('[required]').forEach(function (x) {
        var v = x.value.trim();
        var bad = !v || (x === email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) || (x === phone && !telOk(v));
        x.classList.toggle('invalid', bad); if (bad && !first) first = x;
      });
      if (first) { msg.className = 'full form-msg error'; msg.textContent = first === email && email.value.trim() ? T.mail : first === phone && phone.value.trim() ? T.tel : T.req; first.focus(); return; }
      var d = payload();
      btn.disabled = true; btn.textContent = T.sending; msg.className = 'full form-msg'; msg.textContent = '';
      var ctrl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
      fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d), signal: ctrl ? ctrl.signal : undefined })
        .then(function (r) { return r.json().then(function (j) { return r.ok && j && j.ok; }); })
        .then(function (ok) {
          if (ok) { msg.className = 'full form-msg success'; msg.textContent = T.ok; f.reset(); clearTimeout(timer); timer = setTimeout(clearOk, 180000); }
          else fallback(d);
        })
        .catch(function () { fallback(d); })
        .then(function () { clearTimeout(t); btn.disabled = false; btn.innerHTML = btnHTML; });
    });
  })();

  var y = document.getElementById('yr'); if (y) y.textContent = new Date().getFullYear();
})();

// Language dropdown: click to open/close, click outside or Esc to close
(function () {
  var dd = document.querySelector('.lang-dd'); if (!dd) return;
  var btn = dd.querySelector('.lang-btn');
  function set(open) { dd.classList.toggle('open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  btn.addEventListener('click', function (e) { e.stopPropagation(); set(!dd.classList.contains('open')); });
  document.addEventListener('click', function (e) { if (!dd.contains(e.target)) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
})();

// Product range: the absorbent-core summary opens its charts in the full-width row below
document.querySelectorAll('.core-more').forEach(function (d) {
  d.addEventListener('toggle', function () {
    var row = d.closest('tr') && d.closest('tr').nextElementSibling;
    if (row && row.classList.contains('core-row')) row.classList.toggle('on', d.open);
  });
});

// Size finder: market tabs (US inches / Europe cm / Japan), bed drawn to scale, gentle autoplay until the visitor takes over
document.querySelectorAll('.size-finder').forEach(function (sf) {
  var tabs = [].slice.call(sf.querySelectorAll('.sf-tabs button')), body = sf.querySelector('tbody');
  var rows = [].slice.call(body.rows), room = sf.querySelector('.sf-room'), bed = room.querySelector('.sf-bed');
  var pad = room.querySelector('.sf-pad'), wings = room.querySelectorAll('.sf-wing'), now = sf.querySelector('.sf-now');
  var still = window.matchMedia('(prefers-reduced-motion:reduce)').matches, market = 'us', cur = null, timer = null, auto = true; // with reduced motion the sizes still change, but without sliding (CSS)
  var W = 240, H = 224, TOP = 10; // the room in centimetres
  function box(el, x, y, w, h) { el.style.left = x / W * 100 + '%'; el.style.top = y / H * 100 + '%'; el.style.width = w / W * 100 + '%'; el.style.height = h / H * 100 + '%'; }
  function show(r) {
    if (cur) cur.classList.remove('now');
    cur = r; r.classList.add('now');
    var w = +r.dataset.w, h = +r.dataset.h, f = r.dataset.f, bw = f.indexOf('q') > -1 ? 152 : 91, bh = 203;
    var y = TOP + (bh - h) * (h > 160 ? 0.5 : 0.62), x = (W - w) / 2;
    box(bed, (W - bw) / 2, TOP, bw, bh); box(pad, x, y, w, h);
    var wing = f.indexOf('w') > -1, wh = Math.min(86, h);
    box(wings[0], wing ? x - 46 : x, y + (h - wh) / 2, 46, wh); box(wings[1], wing ? x + w : x + w - 46, y + (h - wh) / 2, 46, wh);
    room.classList.toggle('wings', wing);
    now.querySelector('b').textContent = r.querySelector('.sf-size b').textContent;
    now.querySelector('span').textContent = r.querySelector('.sf-fits').textContent;
  }
  function inMarket(r) { return r.dataset.m.split(' ').indexOf(market) > -1; }
  function setMarket(b) {
    market = b.dataset.m;
    tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t === b)); });
    sf.querySelectorAll('[data-in]').forEach(function (c) { c.textContent = b.dataset.unit === 'cm' ? c.dataset.cm : c.dataset.in; });
    rows.sort(function (a, c) {
      return (inMarket(c) - inMarket(a)) || (market === 'jp' ? a.dataset.jp - c.dataset.jp : 0) || (a.dataset.o - c.dataset.o);
    });
    rows.forEach(function (r, i) {
      r.hidden = !inMarket(r); r.classList.remove('in'); r.style.setProperty('--i', Math.min(i, 12)); body.appendChild(r);
    });
    void body.offsetWidth;
    rows.forEach(function (r) { r.classList.add('in'); });
    show(rows[0]);
  }
  function stop() { auto = false; clearInterval(timer); }
  function play() {
    clearInterval(timer);
    timer = setInterval(function () {
      if (!auto) return;
      var mine = rows.filter(inMarket); show(mine[(mine.indexOf(cur) + 1) % mine.length]);
    }, still ? 3200 : 2200);
  }
  tabs.forEach(function (b) { b.addEventListener('click', function () { setMarket(b); auto = true; play(); if (bar.classList.contains('stuck')) window.scrollTo({ top: mark.getBoundingClientRect().top + window.scrollY - navH() + 1, behavior: still ? 'auto' : 'smooth' }); }); });
  rows.forEach(function (r) {
    ['mouseenter', 'focus', 'click'].forEach(function (e) { r.addEventListener(e, function () { stop(); show(r); }); });
  });
  // tabs stay under the navigation bar while the list scrolls; a marker before them tells when they are stuck
  var bar = sf.querySelector('.sf-tabs'), mark = document.createElement('div'), head = document.querySelector('header.site');
  sf.insertBefore(mark, bar);
  function navH() { return head ? head.offsetHeight : 0; }
  function stick() { sf.style.setProperty('--nav', navH() + 'px'); bar.classList.toggle('stuck', mark.getBoundingClientRect().top < navH()); }
  window.addEventListener('scroll', stick, { passive: true }); window.addEventListener('resize', stick); stick();
  setMarket(tabs[0]);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting && auto) play(); else clearInterval(timer); }).observe(room);
});

// Applications: the panel under the pointer (or keyboard focus) becomes the active one
document.querySelectorAll('.ap-row:not(.ap5)').forEach(function (row) {
  var ps = [].slice.call(row.querySelectorAll('.ap'));
  ps.forEach(function (a) {
    ['mouseenter', 'focus'].forEach(function (e) { a.addEventListener(e, function () { ps.forEach(function (x) { x.classList.toggle('on', x === a); }); }); });
  });
});

/* home hero stat cards: flip one card at a time until the visitor hovers */
(function(){
  var box=document.querySelector('.hh-stats'); if(!box) return;
  var cards=[].slice.call(box.querySelectorAll('.hs')); if(!cards.length) return;
  var i=-1, held=false;
  function step(){ if(held) return; cards.forEach(function(c){c.classList.remove('flip')}); i=(i+1)%(cards.length+1); if(i<cards.length) cards[i].classList.add('flip'); }
  setTimeout(function(){ step(); setInterval(step,2600); },1200);
  box.addEventListener('mouseenter',function(){held=true;cards.forEach(function(c){c.classList.remove('flip')});});
  box.addEventListener('mouseleave',function(){held=false;});
})();

/* series row: bring the current series into view on narrow screens */
document.querySelectorAll('.sx-in').forEach(function (row) {
  var on = row.querySelector('a.on'); if (!on) return;
  row.scrollLeft = on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2;
});

/* home picture, five equal panels: the first turns by itself every 5 s and shows the five contents in turn, the others turn under the pointer */
(function () {
  var row = document.querySelector('.ap5'); if (!row) return;
  var wide = window.matchMedia('(min-width:901px)');
  row.querySelectorAll('.ap:not(.ap-auto)').forEach(function (a) {
    ['mouseenter', 'focus'].forEach(function (e) { a.addEventListener(e, function () { a.classList.add('on'); }); });
    ['mouseleave', 'blur'].forEach(function (e) { a.addEventListener(e, function () { a.classList.remove('on'); }); });
  });
  var auto = row.querySelector('.ap-auto'), faces = [].slice.call(auto.querySelectorAll('.ap-face')), i = 0, held = false;
  auto.addEventListener('mouseenter', function () { held = true; }); auto.addEventListener('mouseleave', function () { held = false; });
  auto.addEventListener('focus', function () { held = true; }); auto.addEventListener('blur', function () { held = false; });
  function show(n) {
    faces.forEach(function (f, k) { f.classList.remove('is-off'); if (k === i) { f.classList.remove('is-on'); f.classList.add('is-off'); } });
    i = n; faces[i].classList.add('is-on'); auto.setAttribute('href', faces[i].getAttribute('data-href'));
  }
  setInterval(function () {
    if (!wide.matches) { if (i) show(0); return; }
    if (held || document.hidden) return;
    show((i + 1) % faces.length);
  }, 5000);
})();
