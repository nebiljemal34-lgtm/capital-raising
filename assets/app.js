/* ==================================================================
   BAREEDA v2 · DEEP BUILD
   Router, bilingual toggle, evidence-labelled data rendering, charts.
   All figures come from window.BAREEDA_DATA (ERP + supplied answers).
   ================================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var D = window.BAREEDA_DATA || {};

  var TITLES = {
    overview: ['Overview', 'አጠቃላይ እይታ'],
    dashboard: ['Shareholder dashboard', 'የአክሲዮን ባለቤት ዳሽቦርድ'],
    company: ['Company & assets', 'ኩባንያና ንብረቶች'],
    financials: ['Financial position', 'የፋይናንስ ሁኔታ'],
    economics: ['Unit economics', 'የክፍል ኢኮኖሚክስ'],
    feasibility: ['Feasibility summary', 'የአዋጭነት ማጠቃለያ'],
    investment: ['Investment required', 'የሚያስፈልገው ኢንቨስትመንት'],
    'investment-detail': ['Investment detail', 'የኢንቨስትመንት ዝርዝር'],
    projections: ['Financial projection', 'የፋይናንስ ትንበያ'],
    products: ['Products & pipeline', 'ምርቶችና ቀጣይ'],
    customers: ['Customers & prospects', 'ደንበኞችና ተስፋዎች'],
    team: ['Team & employees', 'ቡድንና ሠራተኞች'],
    export: ['Export', 'ወጪ ንግድ'],
    videos: ['Video reference & ERP demo', 'የቪዲዮ ማጣቀሻና የERP ማሳያ'],
    dataentry: ['Data entry', 'መረጃ ማስገባት'],
    peanut: ['Peanut · strategic expansion', 'ለውዝ · ስትራቴጂያዊ መስፋፋት']
  };
  var DEMO_TITLES = {
    'demo-overview': ['Overview', 'አጠቃላይ እይታ'],
    'demo-financial': ['Financial performance', 'የፋይናንስ አፈጻጸም'],
    'demo-ownership': ['My shareholding', 'የእኔ የአክሲዮን ድርሻ'],
    'demo-dividends': ['Dividends', 'ትርፍ ክፍፍል'],
    'demo-industrial': ['Industrial performance', 'የኢንዱስትሪ አፈጻጸም'],
    'demo-projects': ['Investments & projects', 'ኢንቨስትመንቶችና ፕሮጀክቶች'],
    'demo-governance': ['Governance & meetings', 'አስተዳደርና ስብሰባዎች'],
    'demo-updates': ['Announcements', 'ማስታወቂያዎች'],
    'demo-documents': ['Documents', 'ሰነዶች'],
    'demo-support': ['Support & inquiries', 'ድጋፍና ጥያቄዎች']
  };

  function am() { return document.body.classList.contains('lang-am'); }
  function tx(v) {
    if (v == null) return '—';
    if (typeof v === 'object') return am() ? (v.am || v.en || '—') : (v.en || v.am || '—');
    return String(v);
  }
  function fmt(n) {
    if (n == null || isNaN(n)) return '—';
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function money(n) { return fmt(n) + ' ETB'; }
  function dec(n, p) {
    if (n == null || isNaN(n)) return '—';
    return Number(n).toFixed(p == null ? 2 : p);
  }
  function setText(sel, value) {
    var el = $(sel);
    if (el) el.textContent = value;
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

  /* ------------------------------------------------------ navigation */
  function demoGo(page) {
    if (!DEMO_TITLES[page]) page = 'demo-overview';
    $$('.demo-page').forEach(function (p) { p.classList.toggle('active', p.id === page); });
    $$('.demo-nav button').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-demo-page') === page);
    });
    var t = DEMO_TITLES[page];
    setText('#demoCrumb', am() ? t[1] : t[0]);
    var holder = $('#demoScroll');
    if (holder) holder.scrollTop = 0;
  }
  window.demoGo = demoGo;

  function currentPage() {
    var a = $('.page.active');
    return a ? a.id : 'overview';
  }
  function go(page, push) {
    if (!TITLES[page]) page = 'overview';
    document.body.classList.toggle('full-dashboard', page === 'dashboard');
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.id === page); });
    var navPage = page === 'investment-detail' ? 'investment' : page;
    $$('.nav button').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-page') === navPage);
    });
    var t = TITLES[page] || TITLES.overview;
    setText('#crumb', am() ? t[1] : t[0]);
    if (push !== false) {
      try { history.replaceState(null, '', '#' + page); } catch (e) { /* file:// */ }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    closeMenu();
  }
  window.go = go;
  /* The overview deck (overview.js) reads its investment totals from the same model. */
  window.BAREEDA_INV = function () { return invModel(); };

  function applyLang(lang) {
    var isAm = lang === 'am';
    document.body.classList.toggle('lang-am', isAm);
    document.documentElement.lang = isAm ? 'am' : 'en';
    $$('[data-en]').forEach(function (node) {
      if (!node.children.length) {
        if (!('en' in node.dataset)) node.dataset.en = node.textContent;
        var text = isAm ? (node.getAttribute('data-am') || node.dataset.en) : node.dataset.en;
        if (text) node.textContent = text;
      }
    });
    $('#langEn').classList.toggle('on', !isAm);
    $('#langAm').classList.toggle('on', isAm);
    $('#langEn').setAttribute('aria-pressed', String(!isAm));
    $('#langAm').setAttribute('aria-pressed', String(isAm));
    var t = TITLES[currentPage()] || TITLES.overview;
    setText('#crumb', isAm ? t[1] : t[0]);
    var demoActive = $('.demo-page.active');
    if (demoActive && DEMO_TITLES[demoActive.id]) {
      var dt = DEMO_TITLES[demoActive.id];
      setText('#demoCrumb', isAm ? dt[1] : dt[0]);
    }
    document.title = isAm ? 'በሬዳ · የአክሲዮን ባለቤቶች ፖርታል' : 'Bareeda · Shareholder & Investor Portal';
    try { localStorage.setItem('bareeda-lang', lang); } catch (e) { /* ignore */ }
    applyEntries();
    renderAll();
    renderEntryForms();
    bindEntry();
    drawCharts();
  }

  function openMenu() { document.body.classList.add('nav-open'); $('#menuBtn').setAttribute('aria-expanded','true'); }
  function closeMenu() { document.body.classList.remove('nav-open'); $('#menuBtn').setAttribute('aria-expanded','false'); }

  /* ------------------------------------------------------ renderers */
  var E = D.ec || {}, I = D.invest || {};

  function renderHeadline() {
    setText('#dailyGross', money(E.dailyGrossWhite));
    setText('#monthlyGross', money(E.monthlyGrossWhite));
    setText('#sharePriceChip', fmt(E.sharePrice) + ' ETB / share');
  }

  function renderDashboard() {
    var e = E;
    setText('#demoNetProfit', money(e.whiteEbitda));
    setText('#demoMonthlyProduction', fmt(e.confirmedDaily * e.days));
    setText('#demoUtilisation', fmt(e.confirmedDaily / e.stdCapacity * 100) + '% of 8h standard');
    setText('#demoIndVolume', fmt(e.confirmedDaily * e.days));
    setText('#demoIndUtil', fmt(e.confirmedDaily / e.stdCapacity * 100) + '% of 8h standard');
    setText('#demoDemoBadge', am() ? 'DEMO · የቀጥታ ERP መረጃ አይደለም' : 'DEMO · static presentation · live ERP intended');
    setText('#demoSharePrice', fmt(e.sharePrice) + ' ETB');
    setText('#demoFinRevenue', money(e.monthlyGrossWhite));
    setText('#demoFinOpex', money(e.fixed));
    setText('#demoFinNet', money(e.whiteEbitda));
    setText('#demoBudget', money(I.immediateTotal));
    setText('#demoTotalAssets', money(getBalanceSheet().totalAssets));
    setText('#demoOwnershipNote', am()
      ? 'ETB 1,500 በአንድ አክሲዮን · ስሞችና መቶኛዎች ሆነ በማለት ባዶ ናቸው'
      : 'ETB 1,500 per share · names and percentages intentionally blank');
  }

  function renderMachineryGallery() {
    var g = $('#machineryGallery');
    if (!g) return;
    g.innerHTML = '';
    var notice = $('#machineryNotice');
    if (notice) {
      var nameOnly = (D.assets || []).filter(function (a) { return a.photoName && !a.photoData; });
      notice.innerHTML = nameOnly.length
        ? '<div class="callout warn" style="margin-bottom:14px"><div class="ci">!</div><div><b>' +
          (am() ? 'የተመዘገቡ ፎቶዎች ገና አልተጫኑም።' : 'Some photos were recorded by name only.') + '</b> <span>' +
          (am() ? 'ከዚህ በታች ባለው Attach / Replace photo በኩል እንደገና ይስቀሉ።' : 'Re-attach them using the Attach / Replace photo control on each card below.') +
          '</span></div></div>'
        : '';
    }
    (D.assets || []).forEach(function (a) {
      var card = el('div','machine-card');
      var shot = el('div','shot');
      shot.style.cssText = 'height:520px;display:grid;place-items:center;overflow:hidden;border-bottom:1px solid var(--border);background:repeating-linear-gradient(135deg,#eee3ce 0 10px,#f7f0e2 10px 20px)';
      if (a.photoData) {
        var img = el('img'); img.src = a.photoData; img.alt = a.photoName || tx(a.name);
        img.style.cssText = 'display:block;width:100%;height:100%;max-width:100%;max-height:100%;object-fit:contain;object-position:center;padding:12px;background:#f7f0e2;box-sizing:border-box';
        shot.appendChild(img);
      } else if (a.photoName) {
        shot.appendChild(el('span','name-only', (am() ? 'ዳግም ይስቀሉ፡ ' : 'Re-attach: ') + a.photoName));
      } else {
        shot.appendChild(el('span','ph-label', am() ? 'ፎቶ እየተጠበቀ' : 'Photo pending'));
      }
      card.appendChild(shot);
      var body = el('div','body');
      body.appendChild(el('div','mid', a.id + ' · ' + (a.custom ? (am() ? 'ተጨማሪ' : 'Added') : (am() ? 'የተመዘገበ' : 'Registered'))));
      body.appendChild(el('h4', null, tx(a.name)));
      if (a.name && a.name.am) body.appendChild(el('div','am-name', a.name.am));
      var facts = el('div','facts');
      [ [am() ? 'ብዛት' : 'Qty', am() ? a.qtyAm : a.qty],
        [am() ? 'ዓመት' : 'Year', a.year || '—'],
        [am() ? 'ዋጋ' : 'Cost', a.cost == null ? '—' : money(a.cost)],
        [am() ? 'ወቅታዊ ዋጋ' : 'Current value', a.value == null ? '—' : money(a.value)],
        [am() ? 'አቅራቢ' : 'Supplier', a.supplier || '—'],
        [am() ? 'ሁኔታ' : 'Condition', a.condition || '—']
      ].forEach(function (f) {
        var fact = el('div','fact');
        fact.appendChild(el('div','k', f[0]));
        fact.appendChild(el('div','v', f[1] || '—'));
        facts.appendChild(fact);
      });
      body.appendChild(facts);
      var up = el('label','machine-upload');
      up.appendChild(el('span', null, a.photoData ? (am() ? 'ፎቶውን ቀይር' : 'Replace photo') : (am() ? 'ፎቶ አያይዝ' : 'Attach photo')));
      var fi = document.createElement('input');
      fi.type = 'file'; fi.accept = 'image/*';
      fi.setAttribute('data-machine-photo', a.id);
      fi.addEventListener('change', function () { var f = fi.files && fi.files[0]; if (f) attachGalleryPhoto(f, a.id); });
      up.appendChild(fi);
      body.appendChild(up);
      card.appendChild(body);
      g.appendChild(card);
    });
  }

  function getMachinerySummary() {
    var assets = D.assets || [];
    var plantAssets = assets.filter(function (a) { return a.id !== 'C21'; });
    var machineryAssets = plantAssets.filter(function (a) { return a.id !== 'C20'; });
    var erpAssets = assets.filter(function (a) { return a.id === 'C21'; });
    var officeAssets = assets.filter(function (a) { return a.id === 'C20'; });
    var knownCost = assets.filter(function (a) { return a.cost != null && !isNaN(Number(a.cost)); });
    var knownValue = assets.filter(function (a) { return a.value != null && !isNaN(Number(a.value)); });
    var plantCostKnown = plantAssets.filter(function (a) { return a.cost != null && !isNaN(Number(a.cost)); });
    var plantValueKnown = plantAssets.filter(function (a) { return a.value != null && !isNaN(Number(a.value)); });
    var sum = function (list, key) {
      return list.reduce(function (s, a) { return s + (a[key] != null && !isNaN(Number(a[key])) ? Number(a[key]) : 0); }, 0);
    };
    var plantCostSum = sum(plantCostKnown, 'cost');
    var plantValueSum = sum(plantValueKnown, 'value');
    var knownCostSum = sum(knownCost, 'cost');
    var knownValueSum = sum(knownValue, 'value');
    var machineryValueSum = sum(machineryAssets, 'value');
    var erpValueSum = sum(erpAssets, 'value');
    var officeValueSum = sum(officeAssets, 'value');
    var pricedCount = assets.filter(function (a) {
      return (a.cost != null && !isNaN(Number(a.cost))) || (a.value != null && !isNaN(Number(a.value)));
    }).length;
    return {
      assets: assets,
      plantAssets: plantAssets,
      machineryAssets: machineryAssets,
      erpAssets: erpAssets,
      officeAssets: officeAssets,
      plantCostSum: plantCostSum,
      plantCostKnownCount: plantCostKnown.length,
      plantValueSum: plantValueSum,
      plantValueKnownCount: plantValueKnown.length,
      knownCostSum: knownCostSum,
      knownCostCount: knownCost.length,
      knownValueSum: knownValueSum,
      knownValueCount: knownValue.length,
      machineryValueSum: machineryValueSum,
      erpValueSum: erpValueSum,
      officeValueSum: officeValueSum,
      pricedCount: pricedCount,
      totalCount: assets.length
    };
  }

  function renderEntryTotals() {
    var ms = getMachinerySummary();
    setText('#entryMachineryValue', ms.machineryValueSum ? money(ms.machineryValueSum) : '—');
    setText('#entryKnownValue', ms.knownValueCount ? money(ms.knownValueSum) : '—');
    setText('#entryKnownCost', ms.knownCostCount ? money(ms.knownCostSum) : '—');
    setText('#entryPricedCount', fmt(ms.pricedCount) + ' / ' + fmt(ms.totalCount));
  }

  function renderAssetSummary() {
    var host = $('#assetSummaryCards');
    if (!host) return;
    host.innerHTML = '';
    var S = D.assetSummary || {};
    var ec = D.ec || {};
    var teffPerPiece = Number(ec.teffTotalG) || 151.907;
    var dailyCap = Number(ec.confirmedDaily) || 1200;

    function chip(text, cls) {
      var s = el('span', 'chip ' + (cls || 'frame'));
      s.innerHTML = '<span class="d"></span>';
      s.appendChild(document.createTextNode(text));
      return s;
    }
    function line(label, value) {
      var r = el('div', 'ac-line');
      r.appendChild(el('span', null, label));
      r.appendChild(el('b', null, value));
      return r;
    }
    function card(opts) {
      var c = el('article', 'asset-card' + (opts.span ? ' span' + opts.span : '') + (opts.status ? ' ' + opts.status : ''));
      var top = el('div', 'ac-top');
      var left = el('div');
      left.appendChild(el('div', 'ac-label', opts.label));
      top.appendChild(left);
      if (opts.icon) top.appendChild(el('div', 'ac-icon', opts.icon));
      c.appendChild(top);
      if (opts.sign) c.appendChild(opts.sign);
      if (opts.value != null) {
        var v = el('div', 'ac-value');
        v.innerHTML = opts.value;
        c.appendChild(v);
      }
      if (opts.sub) c.appendChild(el('div', 'ac-sub', opts.sub));
      if (opts.lines && opts.lines.length) {
        var ls = el('div', 'ac-lines');
        opts.lines.forEach(function (l) { ls.appendChild(l); });
        c.appendChild(ls);
      }
      if (opts.progress != null) {
        var p = el('div', 'ac-progress');
        var bar = document.createElement('span');
        bar.style.width = Math.max(0, Math.min(100, opts.progress)) + '%';
        p.appendChild(bar);
        c.appendChild(p);
      }
      if (opts.note) c.appendChild(el('div', 'ac-note', opts.note));
      var foot = el('div', 'ac-foot');
      (opts.chips || []).forEach(function (ch) { foot.appendChild(ch); });
      if (opts.source) foot.appendChild(el('div', 'ac-source', opts.source));
      if (foot.childNodes.length) c.appendChild(foot);
      return c;
    }
    function dangerSign(text) {
      var d = el('div', 'danger-sign');
      d.innerHTML = '<span class="bang">!</span>';
      d.appendChild(document.createTextNode(text));
      return d;
    }
    function warnSign(text) {
      var d = el('div', 'warn-sign');
      d.innerHTML = '<span class="bang">!</span>';
      d.appendChild(document.createTextNode(text));
      return d;
    }

    var amharic = am();
    var ms = getMachinerySummary();

    // Machinery & related assets (computed from live asset register, excl. ERP C21)
    var m = S.machinery || {};
    host.appendChild(card({
      span: 4,
      icon: '⚙',
      label: tx(m.label) || (amharic ? 'ማሽነሪዎችና ተያያዥ ንብረቶች' : 'Machinery & related assets'),
      value: fmt(ms.totalCount) + '<small>' + (amharic ? 'ንብረቶች · C1–C23' : 'assets · C1–C23') + '</small>',
      sub: amharic ? 'ከዳታ ማስገባት/የንብረት መዝገብ የተሰላ ወቅታዊ ዋጋ። C22 ተወግዷል፤ C23 ተጨምሯል።' : 'Live current-value valuation from the Data entry register. C22 removed; C23 added.',
      lines: [
        line(amharic ? 'የመዝገብ ወቅታዊ ዋጋ (ሁሉም)' : 'Register current value (all)', ms.knownValueCount ? money(ms.knownValueSum) : (amharic ? 'እየተጠበቀ' : 'Pending')),
        line(amharic ? 'የግዢ ዋጋ (ሁሉም)' : 'Purchase cost (all)', ms.knownCostCount ? money(ms.knownCostSum) : (amharic ? 'እየተጠበቀ' : 'Pending')),
        line(amharic ? 'ማሽነሪ/መሣሪያ (C20ና C21 ሳይጨምር)' : 'Machinery/equipment (excl. C20 & C21)', ms.machineryValueSum ? money(ms.machineryValueSum) : (amharic ? 'እየተጠበቀ' : 'Pending')),
        line(amharic ? 'ዋጋ የገባላቸው / ጠቅላላ' : 'Priced items / total', fmt(ms.pricedCount) + ' / ' + fmt(ms.totalCount))
      ],
      chips: [chip(amharic ? 'ቀጥታ · መዝገብ' : 'Live · Register', 'actual')],
      note: tx(m.note)
    }));

    // Prepaid rental remaining
    var pr = S.prepaidRent || {};
    host.appendChild(card({
      span: 4,
      icon: '🏢',
      label: tx(pr.label) || (am() ? 'የቀረ ቀድሞ የተከፈለ ኪራይ' : 'Prepaid rental remaining'),
      value: pr.amount != null ? fmt(pr.amount) + '<small>' + (pr.currency || 'ETB') + '</small>' : (am() ? 'እየተጠበቀ' : 'Pending'),
      sub: tx(pr.startNote) || (am() ? 'ከኪራይ መጀመሪያ የቀረ ቀድሞ ክፍያ።' : 'Remaining prepaid rental from the start of rent.'),
      lines: [
        line(am() ? 'የERP መለያ' : 'ERP account', (pr.accountCode || '1200') + ' · ' + (pr.accountName || 'Prepaid Expenses')),
        line(am() ? 'እንደ ቀን' : 'As of', pr.asOf || S.asOf || '—')
      ],
      chips: [chip(pr.evidence || (am() ? 'እውነተኛ · ERP' : 'Actual · ERP'), 'actual')],
      source: tx(pr.source)
    }));

    // Cash on hand - DANGER
    var cash = S.cashOnHand || {};
    host.appendChild(card({
      span: 4,
      status: 'danger',
      icon: '⚠',
      label: tx(cash.label) || (am() ? 'በእጅ ያለ ጥሬ ገንዘብ' : 'Cash on hand'),
      sign: dangerSign(am() ? 'አደጋ' : 'DANGER'),
      value: cash.amount != null ? fmt(cash.amount) + '<small>' + (cash.currency || 'ETB') + '</small>' : (am() ? 'እየተጠበቀ' : 'Pending'),
      sub: tx(cash.warning) || (am() ? 'በእጅ ያለ ጥሬ ገንዘብ በጣም ዝቅተኛ ነው።' : 'Cash on hand is critically low.'),
      lines: [
        line(am() ? 'የERP መለያ' : 'ERP account', (cash.accountCode || '1000') + ' · ' + (cash.accountName || 'Cash on Hand')),
        line(am() ? 'እንደ ቀን' : 'As of', cash.asOf || S.asOf || '—'),
        line(am() ? 'ሁኔታ' : 'Status', am() ? 'አደገኛ / አፋጣኝ ትኩረት' : 'Danger / immediate attention')
      ],
      chips: [chip(cash.evidence || (am() ? 'እውነተኛ · ERP' : 'Actual · ERP'), 'actual'), chip(am() ? 'አደጋ' : 'DANGER', 'est')],
      source: tx(cash.source)
    }));

    // Teff inventory
    var inv = S.inventory || {};
    var teff = inv.teff || {};
    var whiteKg = Number(teff.whiteKg) || 0;
    var redKg = Number(teff.redKg) || 0;
    var totalKg = whiteKg + redKg;
    var whitePcs = Math.floor((whiteKg * 1000) / teffPerPiece);
    var redPcs = Math.floor((redKg * 1000) / teffPerPiece);
    var totalPcs = Math.floor((totalKg * 1000) / teffPerPiece);
    var coverageDays = dailyCap > 0 ? totalPcs / dailyCap : 0;
    var lowStock = coverageDays < (Number(teff.warningThresholdDays) || 2);
    host.appendChild(card({
      span: 6,
      status: lowStock ? 'warning' : '',
      icon: '🌾',
      label: tx(teff.label) || (am() ? 'የጤፍ ክምችት' : 'Teff inventory'),
      sign: lowStock ? warnSign(am() ? 'ዝቅተኛ ክምችት' : 'LOW STOCK') : null,
      value: fmt(totalKg) + '<small>kg</small>',
      sub: am()
        ? 'ነጭ ጤፍ ' + fmt(whiteKg) + ' ኪግ + ቀይ ጤፍ ' + fmt(redKg) + ' ኪግ። ለአሁኑ የ' + fmt(dailyCap) + ' እንጀራ/ቀን አቅም በቂ አይደለም።'
        : 'White teff ' + fmt(whiteKg) + ' kg + red teff ' + fmt(redKg) + ' kg. Low for current ' + fmt(dailyCap) + ' pcs/day production capacity.',
      lines: [
        line(am() ? 'ነጭ ጤፍ እኩል እንጀራ' : 'White teff = injera pcs', fmt(whitePcs) + (am() ? ' እንጀራ' : ' pcs')),
        line(am() ? 'ቀይ ጤፍ እኩል እንጀራ' : 'Red teff = injera pcs', fmt(redPcs) + (am() ? ' እንጀራ' : ' pcs')),
        line(am() ? 'ጠቅላላ የሚመረት እንጀራ' : 'Total producible injera', fmt(totalPcs) + (am() ? ' እንጀራ' : ' pcs')),
        line(am() ? 'በ1,200/ቀን ሽፋን' : 'Coverage at 1,200/day', coverageDays.toFixed(2) + (am() ? ' ቀናት' : ' days'))
      ],
      progress: Math.max(4, Math.min(100, (coverageDays / 7) * 100)),
      chips: [chip(teff.evidence || (am() ? 'የተዘገበ · ክምችት' : 'Reported · Stock'), 'frame'), chip(am() ? '1,200/ቀን አቅም' : '1,200 pcs/day ref', 'plan')],
      note: tx(teff.note) + (lowStock ? (am() ? ' ማስጠንቀቂያ፡ ክምችቱ ዝቅተኛ ነው እና ለተሰላው የቀን ምርት ብቻ የሚበቃ ነው።' : ' Warning: stock is low and only enough for the computed day production.') : '')
    }));

    // Packaging & labels
    var pkg = inv.packaging || {};
    host.appendChild(card({
      span: 6,
      icon: '📦',
      label: tx(pkg.label) || (am() ? 'ማሸጊያና መለያዎች' : 'Packaging & labels'),
      value: fmt(Number(pkg.plasticKg) || 0) + '<small>kg</small>',
      sub: am() ? 'የማሸጊያ ፕላስቲክና የመለያ ክምችት።' : 'Packaging plastic and label stock on hand.',
      lines: [
        line(am() ? 'ፕላስቲክ ማሸጊያ' : 'Plastic packaging', fmt(Number(pkg.plasticKg) || 0) + ' kg'),
        line(am() ? 'መለያዎች' : 'Labels', fmt(Number(pkg.labelsPcs) || 0) + (am() ? ' ፍሬ' : ' pcs'))
      ],
      chips: [chip(pkg.evidence || (am() ? 'የተዘገበ · ክምችት' : 'Reported · Stock'), 'frame')],
      note: tx(pkg.note)
    }));

    // Other assets - separate cards
    var other = S.otherAssets || {};
    var groups = other.groups || [];
    groups.forEach(function (g) {
      var gAssets = (g.assetIds || []).map(function (id) { return (D.assets || []).find(function (a) { return a.id === id; }); }).filter(Boolean);
      var gValue = gAssets.reduce(function (s, a) { return s + Number(a.value || 0); }, 0);
      var gCost = gAssets.reduce(function (s, a) { return s + Number(a.cost || 0); }, 0);
      var primary;
      if (gAssets.length === 1 && gAssets[0].value != null) {
        primary = fmt(gAssets[0].value) + '<small>ETB</small>';
      } else if (gAssets.length === 1 && gAssets[0].cost != null) {
        primary = fmt(gAssets[0].cost) + '<small>ETB</small>';
      } else if (gAssets.length > 0) {
        primary = fmt(gAssets.length) + '<small>' + (am() ? 'ንብረቶች' : 'assets') + '</small>';
      } else {
        primary = am() ? 'ተመዝግቧል' : 'Recorded';
      }
      var sub = tx(g.note) || (gAssets.length ? (am() ? 'የተመዘገበ ንብረት ማጠቃለያ።' : 'Registered asset summary.') : '');
      var ls = [];
      gAssets.forEach(function (a) {
        ls.push(line(tx(a.name), a.value != null ? money(a.value) : (a.cost != null ? money(a.cost) + (am() ? ' (ዋጋ)' : ' (cost)') : (am() ? 'ዋጋ እየተጠበቀ' : 'Value pending'))));
        if (a.cost != null && a.value != null) ls.push(line(am() ? 'የግዢ ዋጋ' : 'Purchase cost', money(a.cost)));
      });
      if (!gAssets.length && tx(g.note)) {
        ls.push(line(am() ? 'ሁኔታ' : 'Status', am() ? 'ተመዝግቧል' : 'Recorded'));
      }
      host.appendChild(card({
        span: 4,
        icon: g.id === 'erp' ? '🖥' : '🏭',
        label: tx(g.label) || g.id,
        value: primary,
        sub: sub,
        lines: ls,
        chips: [chip(g.evidence || (am() ? 'እውነተኛ' : 'Actual'), g.evidence && g.evidence.indexOf('Actual') > -1 ? 'actual' : 'frame')]
      }));
    });
  }

  function renderCompany() {
    var body = $('#assetBody');
    if (!body) return;
    body.innerHTML = '';
    (D.assets || []).forEach(function (a) {
      var tr = el('tr');
      tr.appendChild(el('td','b', a.id + ' · ' + tx(a.name)));
      tr.appendChild(el('td', null, a.year || '—'));
      tr.appendChild(el('td', null, am() ? a.qtyAm : a.qty));
      tr.appendChild(el('td', null, a.cost == null ? '—' : money(a.cost)));
      tr.appendChild(el('td', null, a.value == null ? '—' : money(a.value)));
      tr.appendChild(el('td', null, a.supplier || '—'));
      tr.appendChild(el('td', null, a.condition || '—'));
      var ph = el('td');
      if (a.photoData) {
        var img = el('img','entry-thumb'); img.src = a.photoData; img.alt = a.photoName || '';
        ph.appendChild(img);
        ph.appendChild(el('span','entry-photo-name', a.photoName || ''));
      } else {
        ph.appendChild(el('span','badge warn', a.photoName ? a.photoName : (am() ? 'ፎቶ እየተጠበቀ' : 'Photo pending')));
      }
      tr.appendChild(ph);
      body.appendChild(tr);
    });
    var ownership = $('#assetOwnership');
    if (ownership) ownership.textContent = am()
      ? 'ሁሉም ንብረቶች የኩባንያው ናቸው፤ መጋዘኑ ብቻ የተከራይ ሲሆን ዓመታዊ ኪራይ ይከፈላል።'
      : 'All assets owned except the warehouse, which is rented with yearly rent paid.';
    var ms = getMachinerySummary();
    setText('#regCostTotal', money(ms.knownCostSum));
    setText('#regValueTotal', money(ms.knownValueSum));
    setText('#regMachTotal', money(ms.machineryValueSum));
    setText('#erpAssetValue', money((D.assets.find(function(a){return a.id==='C21';}) || {}).value));
    setText('#erpLicence', money((D.assets.find(function(a){return a.id==='C21';}) || {}).cost));
    setText('#sharePriceCompany', fmt(E.sharePrice) + ' ETB');
    setText('#registeredCapital', money(E.registeredCapital));
    setText('#paidInCapital', money(E.paidIn));
    renderMachineryGallery();
  }

  function getBalanceSheet() {
    var BS = D.balanceSheet || {};
    var a = BS.assets || {};
    var ms = getMachinerySummary();
    // Page 00 / financial position use the asset register CURRENT VALUE basis.
    // The old plantMachineryAtCost line is replaced by the register valuation (C22 removed, C23 added).
    var registerValue = ms.knownValueSum;
    var otherAssets = 0;
    Object.keys(a).forEach(function (k) {
      if (k !== 'plantMachineryAtCost') otherAssets += (Number(a[k]) || 0);
    });
    var totalAssets = otherAssets + registerValue;
    var liabilities = Number(BS.totalLiabilities) || 0;
    // Recompute so Assets = Equity + Liabilities always holds when portal inputs change.
    var equity = totalAssets - liabilities;
    return {
      BS: BS, assets: a, totalAssets: totalAssets, liabilities: liabilities, equity: equity,
      registerValue: registerValue, otherAssets: otherAssets,
      machineryValue: ms.machineryValueSum, erpValue: ms.erpValueSum, officeValue: ms.officeValueSum,
      plantCost: ms.plantCostSum, machinery: ms
    };
  }

  function renderFinancials() {
    var bs = getBalanceSheet();
    var a = bs.assets;
    setText('#bsCash', money((Number(a.cashOnHand) || 0) + (Number(a.mobileMoney) || 0)));
    setText('#bsPrepaid', money(a.prepaidExpenses));
    setText('#bsOtherCurrent', money(a.otherCurrentAssets));
    setText('#bsLoansShareholders', money(a.loansToShareholders));
    setText('#bsMachineryValue', money(bs.machineryValue));
    setText('#bsOfficeValue', money(bs.officeValue));
    setText('#bsErpValue', money(bs.erpValue));
    setText('#bsTotalAssets', money(bs.totalAssets));
    setText('#bsInKindMemo', money(bs.registerValue));
    setText('#bsTotalLiabilities', money(bs.liabilities));
    setText('#bsTotalEquity', money(bs.equity));
    setText('#bsValuationNote', am()
      ? 'መሠረት፡ የወቅታዊ ዋጋ (ዳታ ማስገባት፣ C22 ተወግዷል፤ C23 ተጨምሯል)። ማሽነሪዎቹ ደረሰኝ ሳይኖር የተገዙ ሲሆን በአስተዳደር ዋጋ ተገምግመዋል፤ ለዚህ ዓመት በባለቤቱ ስም የእቃ አስተዋጽኦ ለማድረግ ታቅደዋል።'
      : 'Basis: current value from Data entry (C22 removed; C23 added). Machinery bought without receipts is shown at management valuation for a planned in-kind contribution this year under the owner’s name.');
    setText('#plNote', tx((bs.BS && bs.BS.inKindNote) || {}));
    setText('#depNote', am()
      ? 'የእርጅና ቅናሽ ለዚህ የአስተዳደር ግምገማ አልተተገበረም፤ መደበኛ ካፒታላይዜሽንና የሕግ መስፈርቶች እስኪሟሉ ድረስ።'
      : 'No depreciation is applied to this management valuation; formal capitalisation and the Ethiopian tax rules apply once documentation is in place.');
  }

  function renderEconomics() {
    var e = E;
    setText('#econTeff', e.teffTotalG + ' g');
    setText('#econFen', e.fenugreekG + ' g');
    setText('#econWater', e.waterMl + ' ml');
    setText('#econBaked', e.bakedG + ' g');
    setText('#econWhiteMat', money(e.whiteMat));
    setText('#econRedMat', money(e.redMat));
    setText('#econWaste', e.wastePct + '% max');
    setText('#econStd', fmt(e.stdCapacity) + ' pcs/day');
    setText('#econHours', e.hoursForConfirmed + ' h');
    setText('#econTarget8', fmt(e.stdCapacity) + ' pcs/day (6 mitads)');
    setText('#econTargetHours', '5,000/day = ' + e.planMachineHoursPerDay + ' machine-h');
    setText('#econFixed', money(e.fixed));
    setText('#econFullCost', fmt(e.whiteMat + e.fixed / (e.confirmedDaily * e.days)) + ' ETB');
    setText('#econEbitda', money(e.whiteEbitda));
    setText('#econRedEbitda', money(e.redEbitda));
    setText('#econBE', fmt(e.whiteBE) + ' pcs/day');
    setText('#econBERed', fmt(e.redBE) + ' pcs/day');
    setText('#econContribution', fmt(e.whiteContribution) + ' ETB');
    setText('#econContributionRed', fmt(e.redContribution) + ' ETB');
    setText('#econFixedPc', dec(e.fixedPerPiece1200, 2) + ' ETB');
    setText('#econFixedPc5000', dec(e.fixedPerPiece5000, 2) + ' ETB');
    setText('#econGapHours', dec(e.planMachineHoursPerDay, 2) + ' h/day (~' + e.planHoursPerMitad + ' h per mitad)');
    setText('#econGapMitads', '~' + e.planMitadsAt8h + ' mitads at 8h');
    setText('#econCorrection', am()
      ? 'የ600/ቀን ሞዴል ተሰርዟል። 6 ሚጣዶች × 22 × 8 = 1,056/ቀን፤ 1,200 ለማግኘት ~9.1 ሰዓት ይፈለጋል። 5,000/ቀን የ6 ወር እቅድ ዒላማ ነው — አቅም ከፍተኛ ክፍተት አለ።'
      : 'The old 600/day model is deleted. 6 available mitads × 22 × 8 = 1,056/day; ~9.1 h is needed for 1,200. 5,000/day is a 6-month Plan TARGET with a flagged capacity gap; required additional mitads are to be scoped.');
    setText('#econEca', am()
      ? 'የአስተዳደር ጥናት፡ በድሬዳዋ 34 የተመዘገቡ የእንጀራ ጋጣዎች አሉ፤ ማንም የECAE የንጽሕነት ሰርተፍኬት እንዳለው አይታወቅም። የማረጋገጫ ሁኔታ፡ እየተጠበቀ። በሬዳ ሰርተፍኬት እንዳላት አይነገርም።'
      : 'Management research: 34 registered injera bakers in Dire Dawa; none are known to hold an ECAE product-purity certificate. Verification status: pending. Bareeda is NOT claimed to hold this certificate.');
  }

  function renderPlanEconomics() {
    var e = E;
    setText('#plan5000Revenue', money(e.planRevenueMonthly));
    setText('#plan5000Material', dec(e.planMaterial, 2) + ' ETB');
    setText('#plan5000Contribution', dec(e.planContribution, 2) + ' ETB/piece');
    setText('#plan5000Ebitda', money(e.planEbitdaMonthly));
    setText('#plan5000Net', money(e.planNetMonthly));
    setText('#plan5000Hours', dec(e.planMachineHoursPerDay, 2) + ' h/day');
    setText('#plan5000Gap', am()
      ? '5,000 × 42 × 30 = ' + fmt(e.planRevenueMonthly) + ' ብር/ወር። 5,000 ÷ 22 = ' + dec(e.planMachineHoursPerDay, 2) + ' የማሽን ሰዓት/ቀን፤ በ6 ሚጣዶች ~' + e.planHoursPerMitad + ' ሰዓት በእያንዳንዱ ሚጣድ ይጠይቃል (ከ8 ሰዓት በላይ)።'
      : '5,000 × 42 × 30 = ' + fmt(e.planRevenueMonthly) + ' ETB/month. At 22 pcs/hr this is ' + dec(e.planMachineHoursPerDay, 2) + ' machine-hours/day — about ' + e.planHoursPerMitad + ' h per mitad with 6 mitads, far beyond 8 h. Required additional mitads to be scoped.');
  }

  function renderFeasibility() {
    var hosts = $$('[data-research-for]');
    hosts.forEach(function (host) {
      var key = host.getAttribute('data-research-for');
      var nums = (host.getAttribute('data-nums') || '').split(',').map(Number).filter(Boolean);
      host.innerHTML = '';
      nums.forEach(function (num) {
        var r = (D.research || []).find(function (x) { return x.n === num; });
        if (!r) return;
        var li = el('li');
        if (r.url) {
          var a = el('a', null, '[' + num + '] ' + r.title);
          a.href = r.url; a.target = '_blank'; a.rel = 'noopener';
          li.appendChild(a);
        } else {
          li.appendChild(el('span', null, '[' + num + '] ' + r.title));
        }
        li.appendChild(el('span', 'note', ' · ' + r.label + (r.source ? ' · ' + r.source : '')));
        host.appendChild(li);
      });
      if (key === 'peanut') {
        host.appendChild(el('li', 'note', am()
          ? 'የለውዝ ፍጆታ ማስረጃ በለውዝ ትርፍ ላይ ይገኛል።'
          : 'Peanut consumption evidence is shown on the peanut tab.'));
      }
    });
    var N = D.notes || {};
    setText('#driedFruitNote', (N.driedFruit || []).map(function (f) { return f.label + ': ' + f.text; }).join(' '));
    setText('#driedFruitInference', N.driedInference || '');
    var pop = N.population || {};
    setText('#popCity', fmt(pop.city) + ' people');
    setText('#popAdmin', fmt(pop.admin) + ' people');
    setText('#popCityMeta', (pop.label || '') + ' · ' + pop.year);
    setText('#popAdminMeta', (pop.label || '') + ' · ' + pop.year);
    setText('#popSource', (am() ? 'ምንጭ፡ ' : 'Source: ') + (pop.source || '') + ' · ' + (pop.year || '') + (pop.url ? ' · ' : ''));
    var cf = N.cateringFeasibility || {};
    setText('#cateringFeasibilityNote', am() ? (cf.am || '') : (cf.en || ''));
    renderNoteTable('#productEvidence', N.productEvidence || []);
    renderNoteTable('#canadaEvidence', N.canada || []);
    renderNoteTable('#otherMarkets', N.otherMarkets || []);
    renderNoteTable('#peanutEvidence', N.peanut || []);
  }

  function renderNoteTable(sel, rows) {
    var host = $(sel);
    if (!host) return;
    host.innerHTML = '';
    var wrap = el('div', 'table-wrap');
    var table = el('table');
    var thead = el('thead'); var htr = el('tr');
    htr.appendChild(el('th', null, am() ? 'መለያ' : 'Evidence label'));
    htr.appendChild(el('th', null, am() ? 'ግኝት' : 'Finding'));
    thead.appendChild(htr); table.appendChild(thead);
    var tbody = el('tbody');
    rows.forEach(function (r) {
      var tr = el('tr');
      tr.appendChild(el('td', null, r.label));
      var td = el('td');
      td.appendChild(document.createTextNode(r.text + ' '));
      if (r.url) {
        var a = el('a', null, (am() ? 'ምንጭ' : 'source') + ' ↗');
        a.href = r.url; a.target = '_blank'; a.rel = 'noopener';
        td.appendChild(a);
      }
      tr.appendChild(td);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody); wrap.appendChild(table); host.appendChild(wrap);
  }

  function plannedSixCount() {
    return (D.six || []).length + (D.baltena || []).length + (D.driedFruits || []).length;
  }

  function invModel() {
    var bake = E.bakeMinutesPerInjera || 2.3;
    var pcsPerHour = 60 / bake;
    var shifts = E.shiftsPerDay || 2;
    var shiftHours = E.shiftHours || 8;
    var hours = shifts * shiftHours;
    var pcsPerMitad = pcsPerHour * hours;
    var current = E.currentDaily || 800;
    var currentMitads = E.mitadsAvailable || 6;
    var pansPerTable = I.pansPerTable || 3;
    var price = E.whitePricePerPiece || 42;
    // 1a Redline: survival only — sustain current capacity (1,200 pcs/day)
    var rlSustainedSalesMonth = current * price * 30;
    // 1b Second: target 5000/day (separately from current available)
    var targetSi = 5000;
    var addSalesDaySi = (targetSi - current) * price;
    var addSalesMonthSi = addSalesDaySi * 30;
    var mitadsNeededSi = Math.ceil(targetSi / pcsPerMitad);
    var addMitadsSi = Math.max(0, mitadsNeededSi - currentMitads);
    var addTablesSi = Math.ceil(addMitadsSi / pansPerTable);
    // Redline costs
    var rlLines = (I.workingCapital || 0) + (I.marketingMonthly || 0) + (I.bikesCost || 0) + (I.meterUpgrade || 0);
    var rlContingency = rlLines * (I.redlineContingency != null ? I.redlineContingency : (I.contingency || 0.03));
    var rlTotal = rlLines + rlContingency;
    // Second costs (for 5000 target)
    var siLines = addTablesSi * (I.mitadCost || 60000) + (I.officeDesktopPrinter || 0) + (I.scooterYadea || 0);
    var siContingency = (addTablesSi * (I.mitadCost || 60000)) * (I.contingency || 0.03);
    var siTotal = siLines + siContingency + (I.threeWheelPurchase || 0);
    var costSavedLow = (I.bikeNetLow || 0);
    var costSavedHigh = (I.bikeNetHigh || 0);
    var scenariosSi = [16,18,20].map(function(h){ var pm=pcsPerHour*h; var need=Math.ceil(targetSi/pm); return {hours:h,pcs:pm,mitads:need,add:Math.max(0,need-currentMitads)}; });
    var incNet = (E.planNetMonthly || 0) - (E.currentNetMonthly || 0);
    var paybackRl = incNet > 0 ? rlTotal / incNet : null;
    var paybackSi = incNet > 0 ? siTotal / incNet : null;
    return {
      bake: bake, pcsPerHour: pcsPerHour, hours: hours, pcsPerMitad: pcsPerMitad, current: current, currentMitads: currentMitads, pansPerTable: pansPerTable, price: price,
      rlSustainedSalesMonth: rlSustainedSalesMonth,
      targetSi: targetSi, addSalesDaySi: addSalesDaySi, addSalesMonthSi: addSalesMonthSi, mitadsNeededSi: mitadsNeededSi, addMitadsSi: addMitadsSi, addTablesSi: addTablesSi, scenariosSi: scenariosSi,
      rlLines: rlLines, rlContingency: rlContingency, rlTotal: rlTotal,
      siLines: siLines, siContingency: siContingency, siTotal: siTotal,
      costSavedLow: costSavedLow, costSavedHigh: costSavedHigh,
      paybackRl: paybackRl, paybackSi: paybackSi
    };
  }

  function renderInvestment() {
    var m = invModel();
    var totalAll = m.rlTotal + m.siTotal;
    setText('#investmentTotalChip', money(totalAll));
    // Redline (survival at current 1,200 pcs/day capacity)
    setText('#rlAddSales', money(m.rlSustainedSalesMonth));
    setText('#rlCostSaved', money(m.costSavedLow) + ' – ' + money(m.costSavedHigh));
    setText('#rlInvest', money(m.rlTotal));
    setText('#rlPayback', m.paybackRl ? m.paybackRl.toFixed(1) + (am() ? ' ወር (ግምት)' : ' months (est.)') : '—');
    // Second (target 5000)
    setText('#siAddSales', money(m.addSalesMonthSi));
    setText('#siProdGain', '+' + fmt(m.targetSi - m.current) + (am() ? ' ቁራጭ' : ' pcs'));
    setText('#siInvest', money(m.siTotal));
    setText('#siPayback', m.paybackSi ? m.paybackSi.toFixed(1) + (am() ? ' ወር' : ' months') : '—');
    setText('#sixProdGain', plannedSixCount() + (am() ? ' መስመሮች' : ' lines'));
    setText('#stProdGain', (D.peanutSkus || []).length + ' + ' + (D.nutSnacks || []).length + (am() ? ' ዓይነት' : ' SKUs'));
    setText('#erpCapitalNote', am()
      ? 'የERP ሶፍትዌር፡ 500,000 ብር ወቅታዊ ዋጋ፣ 500,000 ብር የተመዘገበ ዋጋ — ንብረት ነው፤ አዲስ የገንዘብ ፍላጎት አይደለም።'
      : 'ERP software: 500,000 ETB current value; 500,000 ETB recorded cost — already an asset, not new cash required.');
    setText('#contingencyNote', am()
      ? '3% ድንገተኛ የሚሰላው በተመዘገቡ መስመሮች ላይ ይተገበራል።'
      : '5% contingency on Redline costed lines, 3% on Second tables; see each tier for details.');
    renderInvestmentDetail(m);
  }

  function lcCard(o) {
    var card = el('div', 'line-card');
    var top = el('div', 'lc-top');
    var left = el('div');
    left.appendChild(el('h4', null, o.title));
    if (o.titleAm) left.appendChild(el('div', 'lc-am', o.titleAm));
    top.appendChild(left);
    if (o.cost) top.appendChild(el('div', 'lc-cost', o.cost));
    card.appendChild(top);
    if (o.summary) {
      var sum = el('div', 'lc-rows');
      var srow = el('div', 'lc-row');
      srow.appendChild(el('div', 't', o.summary));
      sum.appendChild(srow);
      card.appendChild(sum);
    }
    if (o.breakdown && o.breakdown.length) {
      var bWrap = el('div', 'lc-rows');
      var brow = el('div', 'lc-row');
      if (o.breakdownTitle) brow.appendChild(el('div', 'k', o.breakdownTitle));
      var ulb = el('ul', 'lc-list');
      o.breakdown.forEach(function (item) {
        var li = document.createElement('li');
        if (item && typeof item === 'object') {
          var b = document.createElement('b');
          b.textContent = item.label || '';
          li.appendChild(b);
          if (item.value) li.appendChild(document.createTextNode(': ' + item.value));
          if (item.note) li.appendChild(document.createTextNode(' ' + item.note));
        } else {
          li.textContent = String(item);
        }
        ulb.appendChild(li);
      });
      brow.appendChild(ulb);
      bWrap.appendChild(brow);
      card.appendChild(bWrap);
    }
    if (!o.breakdown) {
      var rows = el('div', 'lc-rows');
      [['Necessity', 'አስፈላጊነት', o.necessity],
       ['Efficiency', 'ቅልጥፍና', o.efficiency],
       ['Cost saving', 'ወጪ ቁጠባ', o.saving],
       ['Production impact', 'የምርት ተጽእኖ', o.impact]].forEach(function (r) {
        if (!r[2]) return;
        var row = el('div', 'lc-row');
        row.appendChild(el('div', 'k', am() ? r[1] : r[0]));
        if (Array.isArray(r[2])) {
          var ul = el('ul', 'lc-list');
          r[2].forEach(function (item) { ul.appendChild(el('li', null, item)); });
          row.appendChild(ul);
        } else {
          row.appendChild(el('div', 't', r[2]));
        }
        rows.appendChild(row);
      });
      card.appendChild(rows);
    }
    if (o.badges && o.badges.length) {
      var b = el('div', 'lc-badges');
      o.badges.forEach(function (x) { b.appendChild(el('span', 'badge ' + (x.cls || 'frame'), x.text)); });
      card.appendChild(b);
    }
    return card;
  }

  function catCard(o) {
    var card = el('div', 'cat-card');
    card.appendChild(el('h4', null, am() ? o.am : o.en));
    card.appendChild(el('div', 'cat-am', am() ? o.en : o.am));
    var total = 0;
    o.lines.forEach(function (l) {
      var row = el('div', 'cat-line');
      row.appendChild(el('span', null, l.label));
      row.appendChild(el('b', null, l.cost));
      card.appendChild(row);
      if (typeof l.value === 'number') total += l.value;
    });
    var tot = el('div', 'cat-total');
    tot.appendChild(el('span', null, am() ? 'ድምር' : 'Total'));
    tot.appendChild(el('span', null, o.pending ? (am() ? 'ይጠበቃል' : 'PENDING') : money(total)));
    card.appendChild(tot);
    return card;
  }

  function renderModelTable(m) {
    var t = document.getElementById('imModelTable');
    if (!t) return;
    var heads = am()
      ? ['አሠራር', 'ሰዓት/ቀን', 'እንጀራ/ሚጣድ/ቀን', 'የሚያስፈልጉ ሚጣዶች', 'ተጨማሪ ሚጣዶች', 'ጋጋሪዎች/ፈረቃ']
      : ['Pattern', 'Hours/day', 'Injera per mitad/day', 'Mitads needed', 'Additional mitads', 'Bakers per shift'];
    var rows = (m.scenariosSi || []).map(function (sc, i) {
      var mitads = sc.mitads;
      var add = sc.add;
      var bakers = Math.ceil(mitads / 3);
      var label = i === 0 ? (am() ? 'ቀን + ሌሊት (መሠረታዊ)' : 'Day + night (base)')
        : (am() ? 'ቀን + ሌሊት + ' + (sc.hours - 16) + 'ሰ ትርፍ ሰዓት' : 'Day + night + ' + (sc.hours - 16) + 'h overtime');
      return { label: label, hours: sc.hours, pcs: sc.pcs, mitads: mitads, add: add, bakers: bakers, base: i === 0 };
    });
    var html = '<thead><tr>' + heads.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>';
    rows.forEach(function (r) {
      html += '<tr' + (r.base ? ' class="base"' : '') + '>'
        + '<td>' + r.label + '</td>'
        + '<td>' + r.hours + ' h</td>'
        + '<td>' + fmt(r.pcs) + '</td>'
        + '<td>' + r.mitads + '</td>'
        + '<td>' + r.add + '</td>'
        + '<td>' + r.bakers + '</td>'
        + '</tr>';
    });
    html += '</tbody>';
    t.innerHTML = html;
  }



  function redlineWcModel() {
    var W = I.redlineWc || {};
    var daily = E.currentDaily || 1200;
    var kgPerPiece = (W.teffGramsPerPiece || 151.9) / 1000;
    var whiteShare = W.whiteShare == null ? 0.9 : W.whiteShare;
    var redShare = W.redShare == null ? 0.1 : W.redShare;
    var whitePcs = daily * whiteShare;
    var redPcs = daily * redShare;
    var whiteQt = whitePcs * kgPerPiece * (W.whiteStockDays || 15) / 100;
    var redQt = W.redStockQt || 5;
    var freight = W.freightPerQt || 1300;
    var whiteUnit = (W.whiteShewaPrice || 14000) + freight;
    var redUnit = (W.redShewaPrice || 12500) + freight;
    var whiteCost = Math.round(whiteQt * whiteUnit);
    var redCost = Math.round(redQt * redUnit);
    var teffTotal = whiteCost + redCost;
    var fixedOps = W.fixedOps || 506580;
    var pos = (W.posRentMonthly || 20000) * (W.posMonths || 6);
    var force = (W.forceRentalDaily || 3000) * (W.forceRentalDays || 90);
    var total = teffTotal + fixedOps + pos + force;
    var redDays = Math.round(redQt * 100 / (redPcs * kgPerPiece));
    var whitePerPiece = whiteUnit / 100 * kgPerPiece;
    var redPerPiece = redUnit / 100 * kgPerPiece;
    var mixPerPiece = whiteShare * whitePerPiece + redShare * redPerPiece;
    var directPerPiece = (W.directDireDawaPerKg || 165) * kgPerPiece;
    return {
      whitePcs: whitePcs, redPcs: redPcs, whiteQt: whiteQt, redQt: redQt,
      whiteUnit: whiteUnit, redUnit: redUnit, whiteCost: whiteCost, redCost: redCost,
      teffTotal: teffTotal, fixedOps: fixedOps, pos: pos, force: force, total: total,
      redDays: redDays, whitePerPiece: whitePerPiece, redPerPiece: redPerPiece,
      mixPerPiece: mixPerPiece, directPerPiece: directPerPiece, gapPerPiece: directPerPiece - whitePerPiece,
      whiteSale: W.whiteSalePerPiece || 42, redSale: W.redSalePerPiece || 40
    };
  }

  function renderInvestmentDetail(m) {
    renderModelTable(m);
    // ---- Redline Immediate ----
    var W = redlineWcModel();
    var rlCards = document.getElementById('rlLineCards');
    if (rlCards) {
      rlCards.innerHTML = '';
      rlCards.appendChild(lcCard({
        title: 'Working capital (ERP-based + bulk teff plan)',
        titleAm: 'የሥራ ካፒታል (ከERP + የጅምላ ጤፍ እቅድ)',
        cost: money(I.workingCapital || W.total),
        summary: am()
          ? 'የአሁኑን 1,200 ቁራጭ/ቀን አቅም ለማቆየት — የጤፍ ክምችት ' + money(W.teffTotal) + ' + የ3 ወር ቋሚ ክወና ' + money(W.fixedOps) + ' + የPOS ሱቅ 6 ወር ' + money(W.pos) + ' + የፎርስ ኪራይ 3 ወር ' + money(W.force) + ' = ' + money(W.total) + '።'
          : 'To sustain current 1,200 pcs/day — teff stock ' + money(W.teffTotal) + ' + 3 months fixed ops ' + money(W.fixedOps) + ' + 6 months POS shop ' + money(W.pos) + ' + 3 months force rental ' + money(W.force) + ' = ' + money(W.total) + '.',
        breakdownTitle: am() ? 'የሥራ ካፒታል ክፍሎች' : 'Working capital components',
        breakdown: [
          { label: am() ? 'ነጭ ጤፍ (90% · 15 ቀን)' : 'White teff (90% · 15 days)', value: dec(W.whiteQt, 2) + ' qt × (' + fmt(W.whiteUnit) + ' ETB) = ' + money(W.whiteCost), note: am() ? '1,080 pcs/day · 151.9 g/piece · 14,000 Shewa + 1,300 freight' : '1,080 pcs/day · 151.9 g/piece · 14,000 Shewa + 1,300 freight' },
          { label: am() ? 'ቀይ ጤፍ (10% · ' + W.redDays + ' ቀን)' : 'Red teff (10% · ' + W.redDays + ' days)', value: fmt(W.redQt) + ' qt × (' + fmt(W.redUnit) + ' ETB) = ' + money(W.redCost), note: '120 pcs/day · 12,500 Shewa + 1,300 freight' },
          { label: am() ? 'የ3 ወር ቋሚ ክወና' : '3 months fixed operations', value: money(W.fixedOps), note: am() ? 'የERP ደመወዝ 144,860 + መገልገያዎች 15,000 + ሌላ 9,000 በወር ×3፤ የፋብሪካ ኪራይ አስቀድሞ ተከፍሏል' : 'ERP labour 144,860 + utilities 15,000 + other 9,000 per month × 3; factory rent already prepaid' },
          { label: am() ? 'የPOS ሱቅ ኪራይ (6 ወር)' : 'POS shop rent (6 months)', value: money(W.pos), note: '20,000 × 6' },
          { label: am() ? 'የፎርስ ኪራይ (3 ወር)' : 'Force rental (3 months)', value: money(W.force), note: '3,000 × 90 days' },
          { label: am() ? 'ጠቅላላ' : 'Total', value: money(W.total) },
          { label: am() ? 'ዋጋ ክፍተት' : 'Price gap', value: am() ? 'ድሬዳዋ 165 ብር/ኪ.ግ vs ሸዋ 140 + 13 ጭነት' : 'Dire Dawa 165 ETB/kg vs Shewa 140 + 13 freight', note: am() ? 'በነጭ ጤፍ እንጀራ በአንድ ቁራጭ +' + dec(W.gapPerPiece, 2) + ' ብር' : '+' + dec(W.gapPerPiece, 2) + ' ETB per white injera' },
          { label: am() ? 'የጤፍ ዋጋ / እንጀራ' : 'Teff cost / injera', value: am() ? 'ነጭ ' + dec(W.whitePerPiece, 2) + ' · ቀይ ' + dec(W.redPerPiece, 2) + ' · ድብልቅ ' + dec(W.mixPerPiece, 2) + ' ብር' : 'White ' + dec(W.whitePerPiece, 2) + ' · red ' + dec(W.redPerPiece, 2) + ' · mix ' + dec(W.mixPerPiece, 2) + ' ETB', note: am() ? 'ፈንገስክ ለጊዜው ቀርቷል' : 'fenugreek left aside for now' }
        ]
      }));
      rlCards.appendChild(lcCard({
        title: 'Marketing (1 month)',
        titleAm: 'ግብይት (1 ወር)',
        cost: money(I.marketingMonthly || 50000),
        summary: am() ? 'የአሁኑን 1,200 ቁራጭ/ቀን ምርት ለመሸጥና ለማቆየት የ1 ወር ግብይት።' : 'One month of marketing to sell and sustain current 1,200 pcs/day output.',
        breakdownTitle: am() ? 'የወጪ ዝርዝር' : 'Cost breakdown',
        breakdown: [
          { label: am() ? 'የግብይት ኤጀንሲ' : 'Marketing agency', value: '20,000 ETB / month' },
          { label: am() ? 'TikTok ማስተዋወቂያ (USD ምዝገባ)' : 'TikTok promotion (USD subscription)', value: '5,000 ETB' },
          { label: am() ? 'Telegram ማስታወቂያዎች' : 'Telegram ads', value: '3,000 ETB' },
          { label: am() ? 'SMS ማስታወቂያዎች' : 'SMS ads', value: '4,000 ETB' },
          { label: am() ? 'Facebook/Meta ማስታወቂያዎች' : 'Facebook/Meta ads', value: am() ? '5,000 ETB (WhatsApp, Facebook, Instagram)' : '5,000 ETB (WhatsApp, Facebook, Instagram)' },
          { label: am() ? 'ፖስተር ማተም' : 'Poster printing', value: '3,000 ETB' },
          { label: am() ? 'TikTok ተጽዕኖ ፈጣሪዎች' : 'TikTok influencers', value: am() ? '10,000 ETB (የግንዛቤ ማስታወቂያ፣ ቻሌንጆች)' : '10,000 ETB (awareness, challenges)' },
          { label: am() ? 'ሌሎች የግብይት ቻናሎች' : 'Other marketing channels', value: '5,000 ETB' },
          { label: am() ? 'ጠቅላላ' : 'Total', value: money(I.marketingMonthly || 50000) },
          { label: am() ? 'የተረጋገጠ አውድ' : 'Confirmed context', value: am() ? '1,900 TikTok ተከታዮች፤ ትኩረት በድሬዳዋ HORECA እና ችርቻሮ መሪዎች' : '1,900 TikTok followers; focus on Dire Dawa HORECA and retail leads' }
        ]
      }));
      rlCards.appendChild(lcCard({
        title: 'Delivery bikes × 3',
        titleAm: 'የማድረሻ ሳይክሎች × 3',
        cost: money(I.bikesCost || 120000),
        summary: am() ? 'ለቤት ለቤት ማድረስ የሚያገለግሉ የማድረሻ ሳይክሎች፣ በተለይ ለቤተሰብ ጥቅል ምርቶቻችን።' : 'Delivery bikes for home-to-door delivery, especially for our family package products.',
        breakdownTitle: am() ? 'የወጪ ዝርዝር' : 'Cost breakdown',
        breakdown: [
          { label: am() ? 'የማድረሻ ሳይክሎች' : 'Delivery bikes', value: '3 × 40,000 ETB = ' + money(I.bikesCost || 120000) },
          { label: am() ? 'የተገመተ ወርሃዊ ቁጠባ' : 'Estimated monthly saving', value: am() ? '~132,000 ETB/ወር ከራይደር ክፍያ በኋላ (ጠንቃቃ ግምት)' : '~132,000 ETB/month after rider pay (conservative model estimate)' }
        ]
      }));
      rlCards.appendChild(lcCard({
        title: '3-phase meter upgrade: 12 kW → 24 kW',
        titleAm: 'የ3-ፋዝ ሜትር ማሻሻያ፡ 12 kW → 24 kW',
        cost: money(I.meterUpgrade || 50000),
        summary: am() ? 'ለአሁኑ 1,200 ቁራጭ/ቀን ምርት አስተማማኝ የኤሌክትሪክ አቅም ለማረጋገጥ የሜትር ማሻሻያ።' : 'Meter upgrade to support reliable electrical capacity for current 1,200 pcs/day operations.',
        breakdownTitle: am() ? 'የወጪ ዝርዝር' : 'Cost breakdown',
        breakdown: [
          { label: am() ? 'የሜትር ማሻሻያ 12 kW → 24 kW' : 'Meter upgrade 12 kW → 24 kW', value: money(I.meterUpgrade || 50000) + (am() ? ' (ግምት)' : ' (estimate)') },
          { label: am() ? 'የአሠራር ተጽእኖ' : 'Operational impact', value: am() ? 'በአሁኑ 1,200 ቁራጭ/ቀን ምርት የእረፍት ጊዜንና የትሪፕ አደጋን ይቀንሳል' : 'Reduces downtime and trip risk during current 1,200 pcs/day production' }
        ]
      }));
    }
    var rlCat = document.getElementById('rlCategories');
    if (rlCat) {
      rlCat.innerHTML = '';
      rlCat.appendChild(catCard({ en: 'Working capital', am: 'የሥራ ካፒታል', lines: [
        { label: am() ? 'የሥራ ካፒታል (15 ቀን ነጭ ጤፍ + 5 ኩንታል ቀይ ጤፍ + 3 ወር ቋሚ ክወና + POS 6 ወር + ፎርስ 3 ወር)' : 'Working capital (15-day white teff + 5 qt red teff + 3 months fixed ops + 6 months POS + 3 months force rental)', cost: money(I.workingCapital || W.total), value: I.workingCapital || W.total }
      ]}));
      rlCat.appendChild(catCard({ en: 'Marketing', am: 'ግብይት', lines: [
        { label: am() ? 'ግብይት (1 ወር)' : 'Marketing (1 month)', cost: money(I.marketingMonthly || 50000), value: I.marketingMonthly || 50000 }
      ]}));
      rlCat.appendChild(catCard({ en: 'Delivery units', am: 'የማድረሻ አሃዶች', lines: [
        { label: am() ? 'ሳይክሎች × 3' : 'Bikes × 3', cost: money(I.bikesCost || 120000), value: I.bikesCost || 120000 }
      ]}));
      rlCat.appendChild(catCard({ en: 'Utilities / meter', am: 'ኤሌክትሪክ / ሜትር', lines: [
        { label: am() ? 'ሜትር 12 kW → 24 kW' : 'Meter 12 kW → 24 kW', cost: money(I.meterUpgrade || 50000), value: I.meterUpgrade || 50000 }
      ]}));
      rlCat.appendChild(catCard({ en: 'Contingency (5%)', am: 'ድንገተኛ (5%)', lines: [
        { label: am() ? 'በWC + ግብይት + ሳይክሎች + ሜትር ላይ 5%' : '5% on WC + marketing + bikes + meter', cost: money(m.rlContingency || 0), value: m.rlContingency || 0 }
      ]}));
    }

    // ---- Second Immediate ----
    var siCards = document.getElementById('siLineCards');
    if (siCards) {
      siCards.innerHTML = '';
      siCards.appendChild(lcCard({
        title: 'Additional mitad tables × ' + m.addTablesSi + ' (adds ' + m.addMitadsSi + ' baking pans)',
        titleAm: 'ተጨማሪ የሚጣድ ጠረጴዛዎች × ' + m.addTablesSi + ' (' + m.addMitadsSi + ' ፓን ይጨምራል)',
        cost: money(m.addTablesSi * (I.mitadCost || 60000)),
        necessity: 'Second Immediate: reach 5,000 pcs/day (from 800/day). Model needs ' + m.mitadsNeededSi + ' pans total on 16h (day+night); have ' + m.currentMitads + ' pans now — +' + m.addMitadsSi + ' pans = +' + m.addTablesSi + ' tables (3 pans each, 60,000 ETB/table).',
        efficiency: fmt(m.pcsPerHour) + ' pcs/hour per pan; 1 baker per 3 pans; see 16/18/20h scenarios for 5,000/day.',
        saving: 'Fixed cost per piece falls as volume rises (model).',
        impact: '+' + fmt(m.targetSi - m.current) + ' pcs/day → +' + fmt(m.addSalesDaySi) + ' ETB/day → +' + fmt(m.addSalesMonthSi) + ' ETB/month at ' + m.price + ' ETB/piece.',
        badges: [{ text: am() ? 'ሁለተኛ' : 'Second', cls: 'warn' }]
      }));
      siCards.appendChild(lcCard({
        title: 'Desktop & printer',
        titleAm: 'ዴስክቶፕና ማተሚያ',
        cost: money(I.officeDesktopPrinter || 100000),
        necessity: 'Second Immediate: admin, orders, invoices, tracking.',
        efficiency: 'Replaces manual records.',
        saving: 'Not quantified.',
        impact: 'Supports scaling operations.',
        badges: [{ text: am() ? 'ሁለተኛ' : 'Second', cls: 'frame' }]
      }));
      siCards.appendChild(lcCard({
        title: 'Yadea electric scooter · Production Manager',
        titleAm: 'የያዴአ ስኩተር · የምርት ሥራ አስኪያጅ',
        cost: money(I.scooterYadea || 300000),
        necessity: 'Second Immediate: mobility for supervision and suppliers.',
        efficiency: 'Low running cost electric.',
        saving: 'Not quantified.',
        impact: 'Faster management across sites.',
        badges: [{ text: am() ? 'ሁለተኛ' : 'Second', cls: 'frame' }]
      }));
      siCards.appendChild(lcCard({
        title: 'Electric Safi cargo three-wheel (purchase) — if possible later',
        titleAm: 'የኤሌክትሪክ ሶስት ጎማ (ግዢ) — በኋላ ቢቻል',
        cost: money(I.threeWheelPurchase || 1300000),
        necessity: 'Moved to Second (A2): purchase only if feasible later; now use 3,000 ETB/day rental deal (Q6).',
        efficiency: 'Bulk delivery vs rental cost trade-off to be decided.',
        saving: 'Model showed ~81,400 ETB/month net vs rental in old plan — re-evaluate if purchased.',
        impact: 'Supports bulk HORECA deliveries at scale.',
        badges: [{ text: am() ? 'ሁለተኛ / ይጠበቃል' : 'Second / pending', cls: 'warn' }]
      }));
    }
    var siCat = document.getElementById('siCategories');
    if (siCat) {
      siCat.innerHTML = '';
      siCat.appendChild(catCard({ en: 'Machineries', am: 'ማሽነሪዎች', lines: [
        { label: 'Mitad tables × ' + m.addTablesSi + ' (+' + m.addMitadsSi + ' pans)', cost: money(m.addTablesSi * (I.mitadCost || 60000)), value: m.addTablesSi * (I.mitadCost || 60000) }
      ]}));
      siCat.appendChild(catCard({ en: 'Office equipment & items', am: 'የቢሮ መሣሪያና ዕቃዎች', lines: [
        { label: 'Desktop & printer', cost: money(I.officeDesktopPrinter || 100000), value: I.officeDesktopPrinter || 100000 },
        { label: 'Yadea scooter', cost: money(I.scooterYadea || 300000), value: I.scooterYadea || 300000 }
      ]}));
      siCat.appendChild(catCard({ en: 'Delivery (purchase, optional)', am: 'ማድረሻ (ግዢ፣ አማራጭ)', lines: [
        { label: 'Three-wheel purchase', cost: money(I.threeWheelPurchase || 1300000), value: I.threeWheelPurchase || 1300000 }
      ]}));
      siCat.appendChild(catCard({ en: 'Contingency (3% on mitads)', am: 'ድንገተኛ (3% በሚጣዶች)', lines: [
        { label: '3% on mitad tables', cost: money(m.siContingency || 0), value: m.siContingency || 0 }
      ]}));
    }
    var siQ = document.getElementById('siQuestions');
    if (siQ) {
      siQ.innerHTML = '';
      var siQs = [
        ['How many mitad tables (3 mitads each) are installed now? Confirm Q4: 6 mitads total (2 tables), 800 pcs/day.', 'አሁን ስንት የሚጣድ ጠረጴዛዎች (እያንዳንዱ 3 ሚጣድ) አሉ? Q4: 6 ሚጣድ (2 ጠረጴዛ)፣ 800/ቀን ያረጋግጡ።'],
        ['Measured bake time per injera (minutes)? Confirm 2.3 min assumption.', 'በእንጀራ የመጋገሪያ ጊዜ (ደቂቃ)? 2.3 ደቂቃ ይስማማል?'],
        ['Bakers: 1 per 3 mitads, how many shifts and overtime allowed?', 'ጋጋሪዎች፡ ለ3 ሚጣድ 1፣ ስንት ፈረቃና ትርፍ ሰዓት?'],
        ['Mitad table cost from Amahara manufacturing: confirm 60,000 ETB per table (3 mitads)?', 'የሚጣድ ጠረጴዛ ዋጋ (አማሃራ): 60,000 ብር በጠረጴዛ (3 ሚጣድ) ይስማማል?'],
        ['Desktop/printer needs: what specs and where to buy?', 'የዴስክቶፕ/ማተሚያ ፍላጎት፡ ዝርዝርና የት ይገዛል?'],
        ['Yadea scooter: confirm model/cost 300,000 ETB and who uses it.', 'ያዴአ ስኩተር፡ 300,000 ብርና ማን ይጠቀማል ያረጋግጡ።'],
        ['Three-wheel purchase (1.3M) vs rental 3,000 ETB/day: decision criteria and timeline?', 'የሶስት ጎማ ግዢ (1.3M) ከኪራይ (3,000/ቀን)፡ የውሳኔ መስፈርትና ጊዜ?'],
        ['Can you run 18h or 20h shifts with overtime instead of buying all mitads now?', 'ሁሉንም ሚጣዶች አሁን ከመግዛት ይልቅ 18/20 ሰዓት ትርፍ ሰዓት መሥራት ይቻላል?'],
        ['Target 5,000/day: is this tied to any signed orders or is it forecast only (Q7)?', '5,000/ቀን ኢላማ፡ የተፈረሙ ትዕዛዞች አሉ ወይስ ትንበያ ብቻ (Q7)?'],
        ['What is the maximum you can invest in Second Immediate within 2 months?', 'በ2 ወራት ውስጥ በሁለተኛ ፈጣን ምን ያህል መዋዕለ ንዋይ ማድረግ ትችላለህ?']
      ];
      var g = el('div', 'q-group');
      g.appendChild(el('h4', null, am() ? 'ሁለተኛ ፈጣን' : 'Second Immediate'));
      var ol = el('ol');
      siQs.forEach(function (pair) { ol.appendChild(el('li', null, am() ? pair[1] : pair[0])); });
      g.appendChild(ol);
      siQ.appendChild(g);
    }
    // Keep six/strategic as before (simplified: reuse existing render logic structure)
    // ---- Six month ----
    var sx = document.getElementById('sixLineCards');
    if (sx) {
      sx.innerHTML = '';
      [['Cultural bread equipment', 'የባህላዊ ዳቦ መሣሪያ', 'Ovens, moulds and work tables for dabo and cultural breads.', 'Batch baking alongside injera.'],
       ['Baltena packing & labelling', 'የባልቲና ማሸጊያና መለያ', 'Sealing, labels and shelf-ready packs for 45 Baltina items.', 'Retail-ready packs extend shelf life.'],
       ['Dried fruit sourcing & packing', 'የደረቅ ፍራፍሬ ግዥና ማሸጊያ', 'Drying, sorting and packing for 7 dried-fruit lines.', 'Longer shelf life and export potential.'],
       ['Working capital (6-month lines)', 'የሥራ ካፒታል (6-ወር መስመሮች)', 'Funds inputs and payroll for new lines.', 'Smooth ramp-up.'],
       ['Certifications (ECAE/EFDA/HACCP/Halal) + backup generator 20 kW (can run mitads)', 'የምስክር ወረቀቶች + የ20 kW ጀነሬተር', 'Export/cert costs and a 20 kW backup generator (can run mitads) — planned for 6-month/export phase (not Redline).', 'Supports export readiness and power resilience.']
      ].forEach(function (r) {
        sx.appendChild(lcCard({
          title: r[0], titleAm: r[1], cost: am() ? 'ይጠበቃል' : 'PENDING',
          necessity: r[2], efficiency: r[3], saving: am() ? 'ዋጋ ይጠበቃል' : 'PENDING — quote required',
          impact: am() ? 'ዋጋ ይጠበቃል' : 'PENDING — quote required',
          badges: [{ text: am() ? 'ይጠበቃል' : 'PENDING', cls: 'bad' }]
        }));
      });
    }
    var sc = document.getElementById('sixCategories');
    if (sc) {
      sc.innerHTML = '';
      [['Machineries', 'ማሽነሪዎች', 'Bread equipment + 20 kW generator'], ['Marketing', 'ግብይት', 'Launch marketing'], ['Working capital', 'የሥራ ካፒታል', 'Working capital'], ['Delivery units', 'የማድረሻ አሃዶች', 'Distribution'], ['Office/certifications', 'ቢሮ/ምስክር ወረቀቶች', 'Certs + office items']].forEach(function (r) {
        sc.appendChild(catCard({ en: r[0], am: r[1], pending: true, lines: [{ label: r[2], cost: am() ? 'ይጠበቃል' : 'PENDING' }] }));
      });
    }
    // ---- Strategic ----
    var st = document.getElementById('stLineCards');
    if (st) {
      st.innerHTML = '';
      [['Peanut shelling equipment', 'የለውዝ ልጣጭ መሣሪያ', 'Shelling line for 1,000 kg raw/day at ~70% yield.', 'Higher recovery.'],
       ['Roasting & processing', 'መጠበስና ማቀነባበር', 'Roasters, flavourers and Halawa line.', 'Consistent quality.'],
       ['Packaging line', 'የማሸጊያ መስመር', 'Single-serve and retail pouches.', 'Retail-ready.'],
       ['Working capital', 'የሥራ ካፒታል', 'Raw peanut procurement and payroll.', 'Smooth operation.']
      ].forEach(function (r) {
        st.appendChild(lcCard({ title: r[0], titleAm: r[1], cost: am() ? 'ይጠበቃል' : 'PENDING', necessity: r[2], efficiency: r[3], saving: am() ? 'ዋጋ ይጠበቃል' : 'PENDING', impact: am() ? 'ዋጋ ይጠበቃል' : 'PENDING', badges: [{ text: am() ? 'ይጠበቃል' : 'PENDING', cls: 'bad' }] }));
      });
    }
    var stc = document.getElementById('stCategories');
    if (stc) {
      stc.innerHTML = '';
      [['Machineries', 'ማሽነሪዎች', 'Shelling + roasting'], ['Marketing', 'ግብይት', 'Launch marketing'], ['Working capital', 'የሥራ ካፒታል', 'Working capital'], ['Delivery units', 'የማድረሻ አሃዶች', 'Distribution'], ['Office equipment & items', 'የቢሮ መሣሪያና ዕቃዎች', 'Office items']].forEach(function (r) {
        stc.appendChild(catCard({ en: r[0], am: r[1], pending: true, lines: [{ label: r[2], cost: am() ? 'ይጠበቃል' : 'PENDING' }] }));
      });
    }
    // questions for six/strategic: reuse simple sets
    ['sixQuestions','stQuestions'].forEach(function(id){
      var host = document.getElementById(id);
      if(!host) return;
      host.innerHTML='';
      var g = el('div','q-group');
      g.appendChild(el('h4', null, am() ? 'ጥያቄዎች' : 'Questions'));
      var ol = el('ol');
      [['Provide vendor quotes for all listed items.','ለሁሉም ዕቃዎች የሻጭ ዋጋ ያቅርቡ።'],
       ['Confirm volumes and timelines.','መጠንና ጊዜ ያረጋግጡ።'],
       ['Confirm working capital needs.','የሥራ ካፒታል ፍላጎት ያረጋግጡ።'],
       ['Confirm staffing plan.','የሠራተኛ እቅድ ያረጋግጡ።'],
       ['Confirm delivery/distribution plan.','የማድረሻ እቅድ ያረጋግጡ።']].forEach(function(p){ ol.appendChild(el('li',null, am()?p[1]:p[0])); });
      g.appendChild(ol); host.appendChild(g);
    });
  }

  function navigateInvestmentDetail(section) {
    if (['immediate-redline', 'immediate-second', 'six', 'strategic'].indexOf(section) === -1) section = 'immediate-redline';
    go('investment-detail');
    $$('#investment-detail .inv-panel').forEach(function (p) {
      p.style.display = p.getAttribute('data-panel') === section ? '' : 'none';
    });
    try { localStorage.setItem('investmentDetailSection', section); } catch (e) { /* ignore */ }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  window.navigateInvestmentDetail = navigateInvestmentDetail;

  /* ------------------------------------------------------ product photos
     Photos live in their own versioned storage key so a full photo library
     can never corrupt the asset/team data-entry records. Uploads are decoded,
     re-encoded through a canvas (strips EXIF/scripts), resized and stored only
     after a successful write is verified. */
  var PRODUCT_PHOTO_KEY = 'bareeda-product-photos-v1';
  var PRODUCT_PHOTO_VERSION = 1;
  var PRODUCT_PHOTO_LIMIT = 4200000;      // characters; safely below the ~5M localStorage quota
  var PRODUCT_PHOTO_MAX_CHARS = 90000;    // per-image ceiling after compression
  var productPhotoCache = null;
  // Renamed product keys keep any photo the user already attached.
  var PRODUCT_PHOTO_ALIASES = {
    'six:teff-teqorach-dabo': 'six:ef-teqorach-dabo',
    'six:hibist-dabo': 'six:tekur-dabo',
    'six:mulmul': 'six:dabo-bushneto'
  };
  // Card removed from the plan — drop any photo saved for it.
  var PRODUCT_PHOTO_REMOVE = [
    'six:gebs-baltina',
    'baltena:n5',
    'baltena:n21', 'baltena:n22',
    'baltena:n41', 'baltena:n42', 'baltena:n43', 'baltena:n44', 'baltena:n45'
  ];

  var DEFAULT_PRODUCT_PHOTOS = {
    'six:aja-teqorach-dabo': 'assets/img/aja-teqorach-dabo.png'
  };

  function photoSlug(s) {
    return String(s || '').toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'item';
  }

  function loadProductPhotos() {
    if (productPhotoCache) return productPhotoCache;
    var map = {};
    try {
      var raw = JSON.parse(localStorage.getItem(PRODUCT_PHOTO_KEY) || 'null');
      if (raw && raw.v === PRODUCT_PHOTO_VERSION && raw.photos && typeof raw.photos === 'object') {
        Object.keys(raw.photos).forEach(function (k) {
          var item = raw.photos[k];
          if (item && typeof item.data === 'string' && item.data.indexOf('data:image/') === 0) {
            map[k] = {
              data: item.data,
              name: String(item.name || '').slice(0, 120),
              ts: Number(item.ts) || 0
            };
          }
        });
      }
    } catch (e) { map = {}; }
    var migrated = false;
    PRODUCT_PHOTO_REMOVE.forEach(function (k) {
      if (map[k]) { delete map[k]; migrated = true; }
    });
    Object.keys(PRODUCT_PHOTO_ALIASES).forEach(function (to) {
      var from = PRODUCT_PHOTO_ALIASES[to];
      if (!map[to] && map[from]) {
        map[to] = map[from];
        delete map[from];
        migrated = true;
      }
    });
    if (migrated) {
      try { localStorage.setItem(PRODUCT_PHOTO_KEY, JSON.stringify({ v: PRODUCT_PHOTO_VERSION, photos: map })); }
      catch (e) { /* keep the in-memory copy for this session */ }
    }
    productPhotoCache = map;
    return map;
  }

  function saveProductPhoto(key, item) {
    var map = loadProductPhotos();
    var previous = map[key] || null;
    if (item) map[key] = item; else delete map[key];
    var json = JSON.stringify({ v: PRODUCT_PHOTO_VERSION, photos: map });
    if (json.length > PRODUCT_PHOTO_LIMIT) {
      if (previous) map[key] = previous; else delete map[key];
      window.alert(am()
        ? 'የፎቶ ማከማቻው ሙሉ ነው። እባክዎ አንዳንድ ፎቶዎችን ያስወግዱ እና እንደገና ይሞክሩ።'
        : 'Photo storage is full. Remove a few photos, then try again.');
      return false;
    }
    try {
      localStorage.setItem(PRODUCT_PHOTO_KEY, json);
      if (localStorage.getItem(PRODUCT_PHOTO_KEY) !== json) throw new Error('write verification failed');
      productPhotoCache = map;
      return true;
    } catch (err) {
      if (previous) map[key] = previous; else delete map[key];
      window.alert(am()
        ? 'ፎቶውን ማስቀመጥ አልተቻለም። የአሳሽ ማከማቻ ሙሉ ሊሆን ይችላል።'
        : 'Could not save the photo. Browser storage may be full.');
      return false;
    }
  }

  function encodeProductPhoto(img, maxDim, quality) {
    var sc = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
    var cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round((img.width || 1) * sc));
    cv.height = Math.max(1, Math.round((img.height || 1) * sc));
    var ctx = cv.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.drawImage(img, 0, 0, cv.width, cv.height);
    return cv.toDataURL('image/jpeg', quality);
  }

  function compressProductPhoto(file, done) {
    if (!file) return done(null, am() ? 'ምንም ፎቶ አልተመረጠም።' : 'No photo was selected.');
    if (!/^image\//.test(file.type || '') || /svg/i.test(file.type || '')) {
      return done(null, am() ? 'እባክዎ JPG፣ PNG ወይም WEBP ፎቶ ይምረጡ።' : 'Please choose a JPG, PNG or WEBP image.');
    }
    if (file.size > 15 * 1024 * 1024) {
      return done(null, am() ? 'ፎቶው በጣም ትልቅ ነው (ከ15 MB በላይ)።' : 'That image is too large (over 15 MB).');
    }
    var rd = new FileReader();
    rd.onerror = function () { done(null, am() ? 'ፎቶውን ማንበብ አልተቻለም።' : 'Could not read that image.'); };
    rd.onload = function () {
      var img = new Image();
      img.onerror = function () { done(null, am() ? 'ፎቶው የተበላሸ ይመስላል።' : 'That image could not be decoded.'); };
      img.onload = function () {
        try {
          var data = encodeProductPhoto(img, 640, 0.68);
          if (data.length > PRODUCT_PHOTO_MAX_CHARS) data = encodeProductPhoto(img, 520, 0.60);
          if (data.length > PRODUCT_PHOTO_MAX_CHARS) data = encodeProductPhoto(img, 420, 0.52);
          if (data.length > PRODUCT_PHOTO_MAX_CHARS) data = encodeProductPhoto(img, 340, 0.48);
          if (!data || data.indexOf('data:image/') !== 0) throw new Error('encode failed');
          done(data, null);
        } catch (e) {
          done(null, am() ? 'ፎቶውን ማዘጋጀት አልተቻለም።' : 'Could not prepare that image.');
        }
      };
      img.src = rd.result;
    };
    rd.readAsDataURL(file);
  }

  function productPhoto(section, id, alt) {
    var key = section + ':' + id;
    var own = loadProductPhotos()[key];
    var src = own ? own.data : (DEFAULT_PRODUCT_PHOTOS[key] || '');
    var ph = el('div', 'ph' + (src ? ' has-photo' : ''));
    function placeholder() {
      ph.classList.remove('has-photo');
      if (!ph.querySelector('.ph-label')) ph.appendChild(el('span', 'ph-label', am() ? 'የፎቶ ቦታ' : 'Image placeholder'));
    }
    if (src) {
      var img = document.createElement('img');
      img.className = 'prod-photo';
      img.src = src;
      img.alt = alt || '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.addEventListener('error', function () { img.remove(); placeholder(); });
      ph.appendChild(img);
    } else {
      placeholder();
    }
    var up = el('label', 'prod-photo-up');
    up.title = own ? (am() ? 'ፎቶውን ቀይር' : 'Change photo') : (am() ? 'ፎቶ አያይዝ' : 'Upload photo');
    var upText = el('span', null, own ? (am() ? 'ፎቶ ቀይር' : 'Change') : (am() ? '+ ፎቶ' : '+ Photo'));
    up.appendChild(upText);
    var fi = document.createElement('input');
    fi.type = 'file';
    fi.accept = 'image/png,image/jpeg,image/webp';
    fi.setAttribute('aria-label', up.title);
    fi.addEventListener('change', function () {
      var file = fi.files && fi.files[0];
      fi.value = '';
      if (!file) return;
      upText.textContent = am() ? 'በማዘጋጀት…' : 'Preparing…';
      compressProductPhoto(file, function (data, err) {
        upText.textContent = own ? (am() ? 'ፎቶ ቀይር' : 'Change') : (am() ? '+ ፎቶ' : '+ Photo');
        if (err) { window.alert(err); return; }
        if (saveProductPhoto(key, { data: data, name: file.name, ts: Date.now() })) renderProductAreas();
      });
    });
    up.appendChild(fi);
    ph.appendChild(up);
    if (own) {
      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'prod-photo-del';
      del.textContent = '×';
      del.title = am() ? 'ፎቶውን አስወግድ' : 'Remove photo';
      del.setAttribute('aria-label', del.title);
      del.addEventListener('click', function () {
        if (!window.confirm(am() ? 'ይህን ፎቶ ያስወግዱ?' : 'Remove this photo?')) return;
        if (saveProductPhoto(key, null)) renderProductAreas();
      });
      ph.appendChild(del);
    }
    return ph;
  }

  // Product photos appear in several separate grids; repaint all of them after a change.
  function renderProductAreas() {
    renderProducts();
    renderBaltena();
    renderDriedFruits();
    renderCatering();
    renderPeanutSkus();
    renderNutSnacks();
  }

  window.addEventListener('storage', function (ev) {
    if (ev.key === PRODUCT_PHOTO_KEY) { productPhotoCache = null; renderProductAreas(); }
  });

  function renderBaltena() {
    var grid = $('#baltenaGrid');
    if (!grid) return;
    grid.innerHTML = '';
    (D.baltena || []).forEach(function (b, i) {
      var card = el('div','prod-card');
      var ph = productPhoto('baltena', 'n' + b.n, tx(b.name));
      card.appendChild(ph);
      var inn = el('div','in');
      // Display numbers stay sequential; b.n remains the stable photo key.
      inn.appendChild(el('div','lab', String(i + 1).padStart(2,'0') + ' · ' + tx(b.group)));
      inn.appendChild(el('h4', null, tx(b.name)));
      if (b.name && b.name.am) inn.appendChild(el('div','am', b.name.am));
      inn.appendChild(el('div','cat-note', b.pack + ' · ' + tx(b.note || '')));
      inn.appendChild(el('div','price', (am() ? 'የተገመተ ዋጋ፡ ' : 'Proposed: ') + b.price));
      var meta = el('div','meta');
      meta.appendChild(el('span','badge warn', am() ? 'ገና አልጀመረም' : 'Not started'));
      meta.appendChild(el('span','badge bad', am() ? 'ግምት' : 'Estimate'));
      inn.appendChild(meta);
      card.appendChild(inn);
      grid.appendChild(card);
    });
    setText('#baltenaCount', (D.baltena || []).length + (am() ? ' ዕቃዎች' : ' items'));
  }

  function renderProducts() {
    var grid = $('#sixMonthGrid');
    if (grid) {
      grid.innerHTML = '';
      (D.six || []).filter(function (p) { return !p.category || p.category.en === 'Cultural bread'; }).forEach(function (p) {
        var card = el('div','prod-card');
        var ph = productPhoto('six', photoSlug(p.name && p.name.en), tx(p.name));
        card.appendChild(ph);
        var inn = el('div','in');
        inn.appendChild(el('div','lab', tx(p.category) + ' · ' + p.pack));
        inn.appendChild(el('h4', null, tx(p.name)));
        inn.appendChild(el('div','am', p.name.am || ''));
        inn.appendChild(el('div','am', (am() ? 'ሀገር ውስጥ፡ ' : 'Local: ') + p.local));
        inn.appendChild(el('div','am', (am() ? 'ወጪ፡ ' : 'Export: ') + p.export));
        var meta = el('div','meta');
        meta.appendChild(el('span','badge warn', am() ? 'ገና አልጀመረም' : 'Not started'));
        meta.appendChild(el('span','badge bad', p.evidence));
        meta.appendChild(el('span','badge frame', p.badge));
        inn.appendChild(meta);
        inn.appendChild(el('div','note', p.basis));
        card.appendChild(inn);
        grid.appendChild(card);
      });
    }
    var cur = [
      ['Bareeda White Teff','በሬዳ ነጭ ጤፍ','4 pieces · 168 ETB (42/piece)','4 ቁርጥር · 168 ብር (42/ቁርጥር)'],
      ['Bareeda Red Teff','በሬዳ ቀይ ጤፍ','4 pieces · 160 ETB (40/piece)','4 ቁርጥር · 160 ብር (40/ቁርጥር)'],
      ['Bareeda Family','በሬዳ ቤተሰብ','12 pieces · 504 ETB (42/piece)','12 ቁርጥር · 504 ብር (42/ቁርጥር)'],
      ['Bareeda HORECA','በሬዳ ሆቴል','50 pieces · 2,100 ETB (42/piece)','50 ቁርጥር · 2,100 ብር (42/ቁርጥር)'],
    ];
    var cgrid = $('#currentGrid');
    if (cgrid) {
      cgrid.innerHTML = '';
      var curKeys = ['white-teff', 'red-teff', 'family', 'horeca'];
      cur.forEach(function (p, i) {
        var card = el('div','prod-card');
        var ph = productPhoto('current', curKeys[i] || ('item-' + i), am() ? p[1] : p[0]);
        card.appendChild(ph);
        var inn = el('div','in');
        inn.appendChild(el('div','lab', am() ? 'እንጀራ' : 'Injera'));
        inn.appendChild(el('h4', null, am() ? p[1] : p[0]));
        inn.appendChild(el('div','am', am() ? p[3] : p[2]));
        var meta = el('div','meta');
        meta.appendChild(el('span','badge ok', am() ? 'እየሠራ' : 'Operating'));
        meta.appendChild(el('span','badge actual', am() ? 'ዋጋ ተረጋግጧል' : 'Confirmed price'));
        inn.appendChild(meta);
        card.appendChild(inn);
        cgrid.appendChild(card);
      });
    }
  }

  function renderDriedFruits() {
    var grid = $('#driedGrid');
    if (!grid) return;
    grid.innerHTML = '';
    (D.driedFruits || []).forEach(function (p) {
      var card = el('div','prod-card');
      var ph = productPhoto('dried', photoSlug(p.name && p.name.en), tx(p.name));
      card.appendChild(ph);
      var inn = el('div','in');
      inn.appendChild(el('div','lab', am() ? 'ደረቅ ፍራፍሬ' : 'Dried fruit'));
      inn.appendChild(el('h4', null, tx(p.name)));
      inn.appendChild(el('div','am', p.name.am || ''));
      inn.appendChild(el('div','cat-note', p.pack));
      inn.appendChild(el('div','am', (am() ? 'ሀገር ውስጥ፡ ' : 'Local: ') + p.local));
      inn.appendChild(el('div','am', (am() ? 'ወጪ፡ ' : 'Export: ') + p.export));
      var meta = el('div','meta');
      meta.appendChild(el('span','badge warn', p.evidence));
      meta.appendChild(el('span','badge frame', p.badge));
      inn.appendChild(meta);
      inn.appendChild(el('div','note', p.basis));
      card.appendChild(inn);
      grid.appendChild(card);
    });
  }

  function renderCatering() {
    var grid = $('#cateringGrid');
    if (!grid) return;
    grid.innerHTML = '';
    (D.catering || []).forEach(function (p) {
      var card = el('div','prod-card');
      var ph = productPhoto('catering', 'n' + p.n, tx(p.name));
      card.appendChild(ph);
      var inn = el('div','in');
      inn.appendChild(el('div','lab', (am() ? 'ፓኬጅ ' : 'Package ') + p.n + ' · ' + (am() ? p.type : p.type)));
      inn.appendChild(el('h4', null, tx(p.name)));
      inn.appendChild(el('div','am', p.name.am || ''));
      inn.appendChild(el('div','cat-note', am() ? p.contents : p.contents));
      inn.appendChild(el('div','price', (am() ? 'ዋጋ፡ ' : 'Price: ') + tx(p.price)));
      card.appendChild(inn);
      grid.appendChild(card);
    });
  }

  function renderPeanutSkus() {
    var grid = $('#peanutSkuGrid');
    if (!grid) return;
    grid.innerHTML = '';
    (D.peanutSkus || []).forEach(function (p) {
      var card = el('div','prod-card');
      var ph = productPhoto('peanut', 'n' + p.n, tx(p.name));
      card.appendChild(ph);
      var inn = el('div','in');
      inn.appendChild(el('div','lab', am() ? 'ስትራቴጂያዊ ምርት' : 'Strategic product'));
      inn.appendChild(el('h4', null, tx(p.name)));
      inn.appendChild(el('div','am', p.name.am || ''));
      inn.appendChild(el('div','price', tx(p.price)));
      var meta = el('div','meta');
      meta.appendChild(el('span','badge warn', am() ? 'ጥቅልና ዋጋ እየተጠበቁ' : 'Pack & price pending'));
      inn.appendChild(meta);
      card.appendChild(inn);
      grid.appendChild(card);
    });
  }

  function renderNutSnacks() {
    var grid = $('#nutSnackGrid');
    if (!grid) return;
    grid.innerHTML = '';
    (D.nutSnacks || []).forEach(function (p) {
      var card = el('div','prod-card');
      var ph = productPhoto('nut', 'n' + p.n, tx(p.name));
      card.appendChild(ph);
      var inn = el('div','in');
      inn.appendChild(el('div','lab', String(p.n).padStart(2,'0') + ' · ' + (am() ? 'የለውዝ ዓይነት' : 'Nut species')));
      inn.appendChild(el('h4', null, tx(p.name)));
      if (p.name && p.name.am) inn.appendChild(el('div','am', p.name.am));
      inn.appendChild(el('div','cat-note', tx(p.format)));
      inn.appendChild(el('div','cat-note', p.pack + ' · ' + p.metric));
      inn.appendChild(el('div','price', (am() ? 'የተገመተ ዋጋ (USD): ' : 'Estimated (USD): ') + p.price));
      var meta = el('div','meta');
      meta.appendChild(el('span','badge warn', am() ? 'ስትራቴጂያዊ' : 'Strategic'));
      meta.appendChild(el('span','badge bad', am() ? 'ግምት' : 'Estimate'));
      inn.appendChild(meta);
      inn.appendChild(el('div','note', tx(p.basis)));
      card.appendChild(inn);
      grid.appendChild(card);
    });
  }

  function renderCustomers() {
    var body = $('#prospectBody');
    if (!body) return;
    body.innerHTML = '';
    (D.prospects || []).forEach(function (p) {
      var tr = el('tr');
      tr.appendChild(el('td', null, p.id));
      tr.appendChild(el('td', null, p.name));
      tr.appendChild(el('td', null, p.location));
      var st = el('td');
      if (p.wants) {
        tr.className = 'prospect-win';
        var b = el('span', 'badge ok', am()
          ? 'ከእኛ ጋር መሥራት ይፈልጋል · 100 ቁራጭ/ቀን'
          : 'Wants to work with us · 100 pcs/day');
        b.style.fontWeight = '700';
        st.appendChild(b);
      } else {
        st.appendChild(el('span','badge ' + (p.test ? 'warn' : 'frame'), p.test
          ? (am() ? 'የፈተና ረድፍ · አልተገናኘም — መገናኘት አለበት' : 'Placeholder/test row · not contacted — to be contacted')
          : (am() ? 'አልተገናኘም — መገናኘት አለበት' : 'not contacted — to be contacted')));
      }
      tr.appendChild(st);
      body.appendChild(tr);
    });
    setText('#prospectCount', String((D.prospects || []).length));
    setText('#testRowCount', String((D.prospects || []).filter(function(p){return p.test;}).length));

    // Sample-outbound win: 40% want to work with us, Adotena 100 pcs/day.
    var win = $('#custWin');
    if (win) {
      win.innerHTML = '';
      var winTop = el('div', 'cust-win-top');
      winTop.appendChild(el('div', 'cust-win-pct', '40%'));
      var winTx = el('div', 'cust-win-tx');
      winTx.appendChild(el('b', null, am()
        ? 'ከተመረጡት ተስፋዎች ከእኛ ጋር መሥራት ይፈልጋሉ'
        : 'of sampled prospects want to work with us'));
      winTx.appendChild(el('span', 'cust-win-sub', am()
        ? 'የናሙና የውጭ ጉብኝት · 29 ህዳር 2026'
        : 'Sample outbound · 29 Nov 2026'));
      winTop.appendChild(winTx);
      win.appendChild(winTop);

      var winOrder = el('div', 'cust-win-order');
      winOrder.appendChild(el('span', 'badge ok', am() ? 'ከእኛ ጋር መሥራት ይፈልጋል' : 'Wants to work with us'));
      var orderTx = el('div', 'cust-win-ob');
      orderTx.appendChild(el('b', null, 'Adotena'));
      orderTx.appendChild(el('span', null, am() ? '100 ቁራጭ/ቀን ትእዛዝ' : '100 pcs/day order'));
      winOrder.appendChild(orderTx);
      win.appendChild(winOrder);
    }
  }

  

  function renderTeam() {
    var grid = $('#teamGrid');
    if (!grid) return;
    grid.innerHTML = '';
    (D.team || []).forEach(function (m) {
      var card = el('div','card');
      var ph = el('div','ph sm'); ph.appendChild(el('span','ph-label', am() ? 'ፎቶ የለም' : 'No photo'));
      card.appendChild(ph);
      var wrap = el('div','mt');
      wrap.appendChild(el('div','lab', m.id + ' · ' + (am() ? 'ሚና' : 'Role')));
      wrap.appendChild(el('h3', null, m.name && m.name !== '—' ? m.name : tx(m.role)));
      if (m.roles) wrap.appendChild(el('div','note', (am() ? 'ተጨማሪ ሚናዎች፡ ' : 'Also: ') + m.roles));
      wrap.appendChild(el('div','note', (am() ? 'ሚና፡ ' : 'Role: ') + tx(m.role) + ' · ' + (am() ? 'ደመወዝ፡ ' : 'Pay: ') + (m.pay && m.pay !== '—' ? money(Number(m.pay)) : '—') + ' · ' + (am() ? 'ሁኔታ፡ ' : 'Status: ') + (m.status || 'pending') + ' · ' + (am() ? 'ጀመረ፡ ' : 'Start: ') + (m.start && m.start !== '—' ? m.start : '—')));
      card.appendChild(wrap);
      grid.appendChild(card);
    });
  }

  function avgRange(items, field, lowKey, highKey) {
    var lows = [], highs = [];
    items.forEach(function (p) {
      var m = String(p[field]).match(/(\d[\d,]*(?:\.\d+)?)\s*[–-]\s*(\d[\d,]*(?:\.\d+)?)/);
      if (m) { lows.push(Number(m[1].replace(/,/g,''))); highs.push(Number(m[2].replace(/,/g,''))); }
    });
    if (!lows.length) return [0,0];
    return [Math.round(lows.reduce(function(a,b){return a+b;},0)/lows.length),
            Math.round(highs.reduce(function(a,b){return a+b;},0)/highs.length)];
  }

  function renderProjections() {
    var local = avgRange(D.six || [], 'local'), exp = avgRange(D.six || [], 'export');
    var P = D.peanutModel || {};
    var knownRevenue = E.monthlyGrossWhite + E.planRevenueMonthly + P.revenuePerDay * E.days;
    var netBasis = E.currentNetMonthly + E.planNetMonthly;
    setText('#sixLocalAvg', fmt(local[0]) + ' – ' + fmt(local[1]) + ' ETB / pack');
    setText('#sixExportAvg', 'USD ' + fmt(exp[0]) + ' – ' + fmt(exp[1]) + ' / pack');
    setText('#injeraDaily', money(E.dailyGrossWhite));
    setText('#injeraMonthly', money(E.monthlyGrossWhite));
    setText('#injeraTarget', money(E.planRevenueMonthly));
    setText('#injeraEbitda', money(E.whiteEbitda));
    setText('#projPeanutRev', money(P.revenuePerDay));
    setText('#projPeanutProfit', money(P.grossProfitPerMonth));
    setText('#combinedInjera', money(E.monthlyGrossWhite));
    setText('#combinedSix', money(E.planRevenueMonthly));
    setText('#combinedPeanut', money(P.revenuePerDay * E.days));
    setText('#combinedTotal', money(knownRevenue));
    setText('#combinedNet', money(netBasis));
    setText('#combinedPeanutProfit', money(P.grossProfitPerMonth));
    setText('#combinedNote', am()
      ? 'የተጣመረው ገቢ ' + fmt(knownRevenue) + ' ብር/ወር ሶስት ቁጥር ያላቸውን ክፍሎች ብቻ ያካትታል፡ የእንጀራ ዛሬ፣ የ6 ወር እንጀራና የለውዝ ግምት። የባህል/ባልቲና/ደረቅ/ኬተሪንግ መጠኖች አልተሰጡም፤ ከድምሩ ውጪ ናቸው። የለውዝ ትርፍ ጠቅላላ (ግብር አልተቀነሰም) ሲሆን ለየት ብሎ ይታያል።'
      : 'Combined revenue ' + fmt(knownRevenue) + ' ETB/month includes only the three quantified components: current injera, the 6-month injera Plan target and the peanut Estimate. Cultural/Baltina/dried/catering volumes are not supplied and are excluded. Peanut profit is a gross figure (not tax-netted) and is shown separately.');
    var body = $('#combinedBody');
    if (body) {
      body.innerHTML = '';
      var rows = [
        [['Injera current','የእንጀራ ዛሬ'], money(E.monthlyGrossWhite), fmt(E.confirmedDaily * E.days) + ' pcs', money(E.currentNetMonthly) + ' net', 'Plan'],
        [['6-month injera expansion','የ6 ወር የእንጀራ መስፋፋት'], money(E.planRevenueMonthly), fmt(E.plan5000Daily * E.days) + ' pcs · cumulative', money(E.planNetMonthly) + ' net', 'Plan target · capacity gap'],
        [['Cultural / Baltina / dried / catering','ባህላዊ / ባልቲና / ደረቅ / ኬተሪንግ'], '— volumes pending', '—', '—', 'Estimate · PENDING'],
        [['Peanut · strategic','ለውዝ · ስትራቴጂያዊ'], money(P.revenuePerDay * E.days), fmt(P.kernelKgPerDay * E.days) + ' kg kernels', money(P.grossProfitPerMonth) + ' gross', 'Estimate'],
        [['TOTAL known (quantified components only)','ድምር የታወቀ (የተለከፉ ክፍሎች ብቻ)'], money(knownRevenue), '—', money(netBasis) + ' net-basis', 'Quantified only']
      ];
      rows.forEach(function (r) {
        var tr = el('tr');
        [tx(r[0]), r[1], r[2], r[3], r[4]].forEach(function (v,i){ tr.appendChild(el('td', i===1||i===3?'r':null, v)); });
        body.appendChild(tr);
      });
    }
  }

  function renderExports() {
    var grid = $('#exportGrid');
    if (grid) {
      $$('.card', grid).forEach(function (card, idx) {
        var ex = (D.exports || [])[idx];
        if (!ex) return;
        var stat = $$('.stat-line b', card);
        if (stat[0]) stat[0].textContent = ex.share;
        if (stat[1]) stat[1].textContent = ex.gap;
        if (ex.lead) card.classList.add('gold');
      });
    }
    var body = $('#exportShareBody');
    if (body) {
      body.innerHTML = '';
      (D.notes.exportSeries || []).forEach(function (r) {
        var tr = el('tr');
        tr.appendChild(el('td', null, tx(r.product)));
        tr.appendChild(el('td', null, tx(r.period)));
        tr.appendChild(el('td', 'r', r.label.indexOf('NOT PUBLICLY VERIFIABLE') === 0 ? '— pending' : r.value));
        var td = el('td', null, r.label);
        if (r.source) {
          var a = el('a', null, ' ↗'); a.href = r.source; a.target = '_blank'; a.rel = 'noopener';
          td.appendChild(a);
        }
        tr.appendChild(td);
        body.appendChild(tr);
      });
    }
    setText('#exportSourceNote', am()
      ? 'ምንጮች፡ RESEARCH_REGISTER.md። NOT PUBLICLY VERIFIABLE የተባሉ ሕዋሶች ገበታ አይሳሉም፤ እየተጠበቁ ብለው ይታያሉ።'
      : 'Sources: RESEARCH_REGISTER.md. Cells marked NOT PUBLICLY VERIFIABLE are shown as pending and are not charted.');
    renderDestinations();
  }

  function renderDestinations() {
    var host = $('#destinationEvidence');
    if (!host) return;
    host.innerHTML = '';
    var wrap = el('div','table-wrap');
    var table = el('table');
    var htr = el('tr');
    ['Destination','Verified demand / gap','Entry requirements','Labels'].forEach(function (h) { htr.appendChild(el('th', null, h)); });
    var thead = el('thead'); thead.appendChild(htr); table.appendChild(thead);
    var tbody = el('tbody');
    (D.notes.destinations || []).forEach(function (d) {
      var tr = el('tr');
      tr.appendChild(el('td','b', d.name));
      tr.appendChild(el('td', null, d.demand));
      tr.appendChild(el('td', null, d.req));
      var td = el('td', null, d.dlabel + ' · ' + d.rlabel + ' ');
      if (d.url) { var a = el('a',null,'source ↗'); a.href=d.url; a.target='_blank'; a.rel='noopener'; td.appendChild(a); }
      tr.appendChild(td);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody); wrap.appendChild(table); host.appendChild(wrap);
    var ch = $('#canadaEvidence');
    if (ch) {
      var more = el('div','mt');
      var h = el('h3', null, am() ? 'የገበያና ሽያጭ ሰርጦች' : 'Marketing and sales channels');
      more.appendChild(h);
      (D.notes.canadaChannels || []).forEach(function (c) {
        var p = el('p','note', c.channel + ' · ' + c.label + ' ');
        if (c.url) { var a=el('a',null,'source ↗'); a.href=c.url; a.target='_blank'; a.rel='noopener'; p.appendChild(a); }
        more.appendChild(p);
      });
      ch.appendChild(more);
    }
  }

  function renderPeanutModel() {
    var P = D.peanutModel || {};
    if (!P.rawKgPerDay) return;
    setText('#peanutRawCost', money(P.rawCostPerDay));
    setText('#peanutKernel', fmt(P.kernelKgPerDay) + ' kg/day');
    setText('#peanutRevenue', money(P.revenuePerDay));
    setText('#peanutGrossMonth', money(P.grossProfitPerMonth));
    setText('#peanutProdCost', money(P.productionCostPerDay) + ' (20% of raw cost · assumption)');
    setText('#peanutGrossDay', money(P.grossProfitPerDay));
    setText('#peanutGrossYear', money(P.grossProfitPerYear));
    var host = $('#peanutYieldSource');
    if (host) {
      var note = (am() ? 'ምርት መጠን፡ ' : 'Yield source: ') + P.yieldSource + ' — ' + P.yieldPct + '% shelling yield, ' + P.yieldPct + '% of ' + fmt(P.rawKgPerDay) + ' kg unshelled raw = ' + fmt(P.kernelKgPerDay) + ' kg kernels. ' + (am() ? 'ምንጭ፡ ' : 'Source: ') + P.yieldUrl;
      if (P.scenario) note += ' ' + P.scenario + '.';
      if (P.priceBasis) note += ' ' + P.priceBasis;
      if (P.volumeBasis) note += ' ' + P.volumeBasis;
      if (P.profitBasis) note += ' ' + P.profitBasis;
      host.textContent = note;
    }
  }

  function renderFooters() {
    setText('#buildStatus', am()
      ? 'ጥልቅ ግንባታ · ማስረጃ የተሰየመ · DEMO ገጾች ለማሳያ ብቻ'
      : 'Deep build · evidence labelled · DEMO screens are presentation only');
  }

  function renderAll() {
    renderHeadline(); renderDashboard(); renderAssetSummary(); renderCompany(); renderFinancials();
    renderEconomics(); renderPlanEconomics(); renderFeasibility(); renderInvestment(); renderProducts();
    renderBaltena(); renderDriedFruits(); renderCatering(); renderPeanutSkus(); renderNutSnacks();
    renderCustomers(); renderTeam(); renderProjections(); renderPeanutModel();
    renderExports(); renderFooters(); renderEntryTotals();
  }


  /* ------------------------------------------------------ data entry framework */
  var ENTRY_KEY = 'bareeda-entry-v2';
  function blankAsset() { return {year:'',cost:'',value:'',supplier:'',condition:'',photoName:'',photoData:''}; }
  function blankMember() { return {name:'',roles:'',pay:'',status:'',start:''}; }
  function defaultEntries() {
    var o = {assets:{},team:{},customAssets:[]};
    (D.assets||[]).forEach(function(a){ if (!a.custom) o.assets[a.id] = blankAsset(); });
    (D.team||[]).forEach(function(m){ o.team[m.id] = blankMember(); });
    return o;
  }
  function nextAssetId() {
    var max = 0;
    (D.assets||[]).concat((loadRawCustom())).forEach(function(a){
      var m = String(a.id||'').match(/^C(\d+)$/);
      if (m) max = Math.max(max, Number(m[1]));
    });
    return 'C' + String(max + 1).padStart(2,'0');
  }
  function loadRawCustom() {
    try { var r = JSON.parse(localStorage.getItem(ENTRY_KEY)||'null'); return (r && Array.isArray(r.customAssets)) ? r.customAssets : []; }
    catch (e) { return []; }
  }
  function loadEntries() {
    var d = defaultEntries();
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(ENTRY_KEY) || 'null'); } catch (e) { raw = null; }
    if (!raw) return d;
    Object.keys(d.assets).forEach(function(k){ if (raw.assets && raw.assets[k]) Object.assign(d.assets[k], raw.assets[k]); });
    Object.keys(d.team).forEach(function(k){ if (raw.team && raw.team[k]) Object.assign(d.team[k], raw.team[k]); });
    if (Array.isArray(raw.customAssets)) d.customAssets = raw.customAssets.map(function(c){ return Object.assign(blankAsset(), c); });
    return d;
  }
  function storeEntries(e) {
    try { localStorage.setItem(ENTRY_KEY, JSON.stringify(e)); } catch (err) { window.alert('Browser storage full — use Export JSON instead.'); }
  }
  function numOrNull(v) { return (v === '' || v == null || isNaN(Number(v))) ? null : Number(v); }
  function applyAssetFields(a, v) {
    if (v.year) a.year = v.year;
    if (v.cost !== '' && v.cost != null) a.cost = numOrNull(v.cost);
    if (v.value !== '' && v.value != null) a.value = numOrNull(v.value);
    a.supplier = v.supplier || '';
    a.condition = v.condition || '';
    a.photoName = v.photoName || '';
    a.photoData = v.photoData || '';
  }
  function applyEntries() {
    var e = loadEntries();
    (D.assets||[]).forEach(function(a){
      var v = e.assets[a.id]; if (v) applyAssetFields(a, v);
    });
    (e.customAssets||[]).forEach(function(c){
      var a = (D.assets||[]).filter(function(x){ return x.id === c.id; })[0];
      if (!a) {
        a = {id:c.id, name:c.name || {en:'New machine',am:'አዲስ ማሽን'}, qty:c.qty || '1', qtyAm:c.qty || '1', owned:true, cost:null, value:null, note:{en:'',am:''}, custom:true};
        D.assets.push(a);
      }
      if (c.name) a.name = c.name;
      if (c.qty) { a.qty = c.qty; a.qtyAm = c.qty; }
      applyAssetFields(a, c);
    });
    (D.team||[]).forEach(function(m){
      var v = e.team[m.id]; if (!v) return;
      if (v.name) m.name = v.name;
      if (v.roles) m.roles = v.roles;
      if (v.pay && v.pay !== '' && !isNaN(Number(v.pay))) m.pay = v.pay;
      if (v.status) m.status = v.status;
      if (v.start) m.start = v.start;
    });
    return e;
  }
  function input(field, id, value, type, options) {
    var i = document.createElement('input');
    i.type = type || 'text';
    i.setAttribute('data-id', id);
    i.setAttribute('data-field', field);
    if (type === 'number') { i.step = 'any'; i.min = '0'; }
    if (value != null && value !== '—' && value !== 'pending') i.value = value;
    if (options) options.forEach(function(o){ var op = document.createElement('option'); op.value = o; op.textContent = o; i.appendChild(op); });
    return i;
  }
  function compressPhoto(file, done) {
    var rd = new FileReader();
    rd.onerror = function () { done(null); };
    rd.onload = function () {
      var img = new Image();
      img.onerror = function () { done(null); };
      img.onload = function () {
        var max = 900;
        var sc = Math.min(1, max / Math.max(img.width || 1, img.height || 1));
        var cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(img.width * sc));
        cv.height = Math.max(1, Math.round(img.height * sc));
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        done(cv.toDataURL('image/jpeg', 0.72));
      };
      img.src = rd.result;
    };
    rd.readAsDataURL(file);
  }
  function processPhoto(file, tr) {
    compressPhoto(file, function (data) {
      tr.setAttribute('data-photo-name', file.name);
      if (data) tr.setAttribute('data-photo-data', data);
      var lbl = tr.querySelector('.entry-photo-name'); if (lbl) lbl.textContent = file.name;
      var thumb = tr.querySelector('.entry-thumb'); if (thumb && data) thumb.src = data;
      storeEntries(collectEntries()); refreshAfterEntry();
    });
  }
  function attachGalleryPhoto(file, id) {
    compressPhoto(file, function (data) {
      var e = loadEntries();
      var target = e.assets[id] || (e.customAssets || []).filter(function (c) { return c.id === id; })[0];
      if (!target) return;
      target.photoName = file.name;
      if (data) target.photoData = data;
      storeEntries(e); refreshAfterEntry();
    });
  }

  function renderEntryForms() {
    var e = loadEntries();
    var ab = $('#assetEntryBody'), tb = $('#teamEntryBody');
    if (ab) {
      ab.innerHTML = '';
      (D.assets||[]).filter(function(a){return !a.custom;}).forEach(function(a){
        var v = e.assets[a.id] || blankAsset();
        var tr = el('tr'); tr.setAttribute('data-id', a.id);
        var c1 = el('td');
        c1.appendChild(el('span','row-id', a.id));
        c1.appendChild(el('span','row-name', tx(a.name)));
        tr.appendChild(c1);
        var tdy = el('td'); tdy.appendChild(input('year', a.id, v.year || a.year || '', 'number')); tr.appendChild(tdy);
        var tdc = el('td'); tdc.appendChild(input('cost', a.id, v.cost !== '' ? v.cost : (a.cost != null ? a.cost : ''), 'number')); tr.appendChild(tdc);
        var tdv = el('td'); tdv.appendChild(input('value', a.id, v.value !== '' ? v.value : (a.value != null ? a.value : ''), 'number')); tr.appendChild(tdv);
        var tds = el('td'); tds.appendChild(input('supplier', a.id, v.supplier || '')); tr.appendChild(tds);
        var c6 = el('td');
        var sel = input('condition', a.id, v.condition || '', 'select', ['','Excellent','Good','Fair','Needs service']);
        if (v.condition) sel.value = v.condition;
        c6.appendChild(sel); tr.appendChild(c6);
        var c7 = el('td');
        var f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*';
        f.setAttribute('data-id', a.id); f.setAttribute('data-field', 'photo');
        f.addEventListener('change', function(){ var file = f.files && f.files[0]; if (file) processPhoto(file, tr); });
        c7.appendChild(f);
        c7.appendChild(el('span','entry-photo-name', v.photoName || ''));
        if (v.photoData) { var im2 = el('img','entry-thumb'); im2.src = v.photoData; im2.alt = v.photoName || ''; c7.appendChild(im2); }
        tr.appendChild(c7);
        ab.appendChild(tr);
      });
      (e.customAssets||[]).forEach(function(c){
        var tr = el('tr'); tr.setAttribute('data-id', c.id); tr.setAttribute('data-custom','1');
        var c1 = el('td');
        c1.appendChild(el('span','row-id', c.id + ' · custom'));
        var ne = input('nameEn', c.id, (c.name&&c.name.en)||''); ne.className = 'entry-name-in'; ne.placeholder = 'Machine name (EN)'; c1.appendChild(ne);
        var na = input('nameAm', c.id, (c.name&&c.name.am)||''); na.className = 'entry-name-in'; na.placeholder = 'የማሽን ስም (አማርኛ)'; c1.appendChild(na);
        var qt = input('qty', c.id, c.qty||'1'); qt.className='entry-name-in'; qt.placeholder='Qty'; c1.appendChild(qt);
        var del = el('button','entry-del', am() ? 'አስወግድ' : 'Remove');
        del.type='button';
        del.addEventListener('click', function(){
          var cur = collectEntries();
          cur.customAssets = cur.customAssets.filter(function(x){return x.id!==c.id;});
          storeEntries(cur); renderEntryForms(); refreshAfterEntry();
        });
        c1.appendChild(del);
        tr.appendChild(c1);
        var tdy = el('td'); tdy.appendChild(input('year', c.id, c.year||'', 'number')); tr.appendChild(tdy);
        var tdc = el('td'); tdc.appendChild(input('cost', c.id, c.cost||'', 'number')); tr.appendChild(tdc);
        var tdv = el('td'); tdv.appendChild(input('value', c.id, c.value||'', 'number')); tr.appendChild(tdv);
        var tds = el('td'); tds.appendChild(input('supplier', c.id, c.supplier||'')); tr.appendChild(tds);
        var c6 = el('td'); var sel = input('condition', c.id, c.condition||'', 'select', ['','Excellent','Good','Fair','Needs service']);
        if (c.condition) sel.value = c.condition; c6.appendChild(sel); tr.appendChild(c6);
        var c7 = el('td');
        var f = document.createElement('input'); f.type='file'; f.accept='image/*'; f.setAttribute('data-id', c.id); f.setAttribute('data-field','photo');
        f.addEventListener('change', function(){ var file = f.files && f.files[0]; if (file) processPhoto(file, tr); });
        c7.appendChild(f); c7.appendChild(el('span','entry-photo-name', c.photoName||''));
        if (c.photoData) { var im2 = el('img','entry-thumb'); im2.src = c.photoData; c7.appendChild(im2); }
        tr.appendChild(c7);
        ab.appendChild(tr);
      });
    }
    if (tb) {
      tb.innerHTML = '';
      (D.team||[]).forEach(function(m){
        var v = e.team[m.id] || blankMember();
        var tr = el('tr'); tr.setAttribute('data-id', m.id);
        var c1 = el('td'); c1.appendChild(el('span','row-id', m.id)); c1.appendChild(el('span','row-name', tx(m.role))); tr.appendChild(c1);
        var tdn = el('td'); tdn.appendChild(input('name', m.id, v.name || (m.name !== '—' ? m.name : ''))); tr.appendChild(tdn);
        var tdr = el('td'); tdr.appendChild(input('roles', m.id, v.roles || '')); tr.appendChild(tdr);
        var tdp = el('td'); tdp.appendChild(input('pay', m.id, v.pay || (m.pay !== '—' ? m.pay : ''), 'number')); tr.appendChild(tdp);
        var c5 = el('td');
        var sel = input('status', m.id, v.status || '', 'select', ['','Active','Open','Outsourced','Pending']);
        if (v.status) sel.value = v.status; c5.appendChild(sel); tr.appendChild(c5);
        var tdst = el('td'); tdst.appendChild(input('start', m.id, v.start || (m.start !== '—' ? m.start : ''), 'date')); tr.appendChild(tdst);
        tb.appendChild(tr);
      });
    }
    updateEntryProgress(e);
  }
  function collectEntries() {
    var e = defaultEntries();
    e.customAssets = [];
    $$('#assetEntryBody tr').forEach(function(tr){
      var id = tr.getAttribute('data-id');
      if (tr.getAttribute('data-custom') === '1') {
        var c = Object.assign(blankAsset(), {id:id, name:{en:'',am:''}, qty:'1'});
        $$('[data-field]', tr).forEach(function(i){
          var f = i.getAttribute('data-field');
          if (f === 'photo') return;
          if (f === 'nameEn') c.name.en = i.value || '';
          else if (f === 'nameAm') c.name.am = i.value || '';
          else c[f] = i.value || '';
        });
        if (tr.getAttribute('data-photo-name')) c.photoName = tr.getAttribute('data-photo-name');
        if (tr.getAttribute('data-photo-data')) c.photoData = tr.getAttribute('data-photo-data');
        e.customAssets.push(c);
        return;
      }
      if (!e.assets[id]) return;
      var o = e.assets[id];
      $$('[data-field]', tr).forEach(function(i){
        var f = i.getAttribute('data-field');
        if (f === 'photo') return;
        o[f] = i.value || '';
      });
      if (tr.getAttribute('data-photo-name')) o.photoName = tr.getAttribute('data-photo-name');
      if (tr.getAttribute('data-photo-data')) o.photoData = tr.getAttribute('data-photo-data');
    });
    $$('#teamEntryBody tr').forEach(function(tr){
      var id = tr.getAttribute('data-id'); if (!e.team[id]) return;
      var o = e.team[id];
      $$('[data-field]', tr).forEach(function(i){ o[i.getAttribute('data-field')] = i.value || ''; });
    });
    return e;
  }
  function updateEntryProgress(e) {
    e = e || loadEntries();
    var ac = 0, tc = 0;
    Object.keys(e.assets).forEach(function (k) {
      var v = e.assets[k];
      if (v.year || v.cost || v.value || v.supplier || v.condition || v.photoName) ac++;
    });
    (e.customAssets || []).forEach(function (c) {
      if ((c.name && (c.name.en || c.name.am)) || c.year || c.cost || c.value || c.supplier || c.condition || c.photoName) ac++;
    });
    Object.keys(e.team).forEach(function (k) { var v = e.team[k]; if (v.name) tc++; });
    var ms = getMachinerySummary();
    setText('#progressAssets', ac + ' / ' + fmt(ms.totalCount));
    setText('#progressTeam', tc + ' / ' + Object.keys(e.team).length);
    setText('#progressValue', ms.knownValueCount ? money(ms.knownValueSum) : '—');
    renderEntryTotals();
  }
  function refreshAfterEntry() {
    applyEntries(); renderAll(); drawCharts();
    updateEntryProgress(loadEntries());
    var st = $('#progressStatus');
    if (st) st.textContent = am() ? 'ተቀምጧል' : 'Saved';
  }
  function bindEntry() {
    var addBtn = $('#assetAddRow');
    if (addBtn) addBtn.addEventListener('click', function(){
      var e = collectEntries();
      var id = nextAssetId();
      e.customAssets.push(Object.assign(blankAsset(), {id:id, name:{en:am()?'አዲስ ማሽን':'New machine',am:'አዲስ ማሽን'}, qty:'1'}));
      storeEntries(e); renderEntryForms(); refreshAfterEntry();
      var row = document.querySelector('#assetEntryBody tr[data-id="'+id+'"]');
      if (row) { row.scrollIntoView({block:'center'}); var nm = row.querySelector('[data-field="nameEn"]'); if (nm) nm.focus(); }
    });
    var save = $('#entrySave');
    if (save) save.addEventListener('click', function(){ storeEntries(collectEntries()); refreshAfterEntry(); });
    var reset = $('#entryReset');
    if (reset) reset.addEventListener('click', function(){
      if (!window.confirm(am() ? 'ሁሉንም የገቡ መረጃዎች አጽዳ?' : 'Clear all entered data?')) return;
      try { localStorage.removeItem(ENTRY_KEY); } catch (e) {}
      renderEntryForms(); refreshAfterEntry();
    });
    var exp = $('#entryExport');
    if (exp) exp.addEventListener('click', function(){
      var blob = new Blob([JSON.stringify(collectEntries(), null, 2)], {type:'application/json'});
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'bareeda-entry-data.json'; a.click();
      setTimeout(function(){ URL.revokeObjectURL(a.href); }, 1000);
    });
    var cp = $('#entryCopy');
    if (cp) cp.addEventListener('click', function(){
      var txt = JSON.stringify(collectEntries(), null, 2);
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function(){ cp.textContent = 'Copied'; }, function(){ window.prompt('Copy JSON:', txt); });
      else window.prompt('Copy JSON:', txt);
    });
    var imp = $('#entryImportBtn');
    if (imp) imp.addEventListener('click', function(){
      var ta = $('#entryImport'); if (!ta) return;
      try {
        var obj = JSON.parse(ta.value);
        var e = defaultEntries();
        Object.keys(e.assets).forEach(function(k){ if (obj.assets && obj.assets[k]) Object.assign(e.assets[k], obj.assets[k]); });
        Object.keys(e.team).forEach(function(k){ if (obj.team && obj.team[k]) Object.assign(e.team[k], obj.team[k]); });
        if (Array.isArray(obj.customAssets)) e.customAssets = obj.customAssets.map(function(c){ return Object.assign(blankAsset(), c); });
        storeEntries(e); renderEntryForms(); refreshAfterEntry();
      } catch (err) { window.alert('Invalid JSON'); }
    });
  }

  /* ------------------------------------------------------ charts */
  var NS = 'http://www.w3.org/2000/svg';
  function svgNode(tag, attrs, text) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text != null) e.textContent = text;
    return e;
  }
  function frame(host, W, H, pad) {
    var svg = svgNode('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Bareeda data chart' });
    var defs = svgNode('defs');
    var hatch = svgNode('pattern', { id: 'bh-hatch-' + host.id.replace(/[^a-z0-9]/gi,''), width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
    hatch.appendChild(svgNode('line', { x1:0, y1:0, x2:0, y2:8, stroke:'#c6b79b', 'stroke-width':3 }));
    defs.appendChild(hatch);
    svg.appendChild(defs);
    for (var g = 0; g <= 3; g++) {
      var y = pad.t + ((H - pad.t - pad.b) / 3) * g;
      svg.appendChild(svgNode('line', { x1:pad.l, y1:y, x2:W-pad.r, y2:y, stroke:'#ded2bb' }));
    }
    host.appendChild(svg);
    return svg;
  }
  function pendingChart(host, msg) {
    var svg = frame(host, 620, 210, {l:38,r:14,t:14,b:34});
    svg.appendChild(svgNode('rect', { x:60, y:40, width:500, height:120, rx:6, fill:'url(#bh-hatch-' + host.id.replace(/[^a-z0-9]/gi,'') + ')', opacity:.5, stroke:'#a08a66' }));
    svg.appendChild(svgNode('text', { x:310, y:110, 'text-anchor':'middle', fill:'#6f5c3c', 'font-size':14, 'font-family':'Bebas Neue, sans-serif', 'letter-spacing':2 }, msg));
  }
  function lineChart(host, labels, values, caption) {
    var W = 620, H = 210, pad = {l:48,r:14,t:14,b:42};
    var svg = frame(host, W, H, pad);
    var iw = W-pad.l-pad.r, ih = H-pad.t-pad.b;
    var max = Math.max.apply(null, values.concat([1])), min = Math.min.apply(null, values.concat([0]));
    if (min > 0) min = 0;
    var span = (max - min) || 1;
    function y(v) { return pad.t + ih - ((v-min)/span)*ih; }
    var pts = values.map(function (v,i) { return (pad.l + (iw/(values.length-1||1))*i) + ',' + y(v); }).join(' ');
    svg.appendChild(svgNode('polyline', { points:pts, fill:'none', stroke:'#16405a', 'stroke-width':3 }));
    values.forEach(function (v,i) {
      var x = pad.l + (iw/(values.length-1||1))*i;
      svg.appendChild(svgNode('circle', { cx:x, cy:y(v), r:4, fill:'#16405a' }));
      var lab = labels[i];
      var t = svgNode('text', { x:x, y:H-16, 'text-anchor':'middle', fill:'#6f5c3c', 'font-size':9 }, tx(lab));
      svg.appendChild(t);
      svg.appendChild(svgNode('text', { x:x, y:y(v)-8, 'text-anchor':'middle', fill:'#16405a', 'font-size':10, 'font-weight':700 }, fmt(v)));
    });
    svg.appendChild(svgNode('text', { x:W/2, y:14, 'text-anchor':'middle', fill:'#8a744f', 'font-size':10 }, tx(caption)));
  }
  function barChart(host, labels, values, caption) {
    var W = 620, H = 210, pad = {l:48,r:14,t:14,b:42};
    var svg = frame(host, W, H, pad);
    var iw = W-pad.l-pad.r, ih = H-pad.t-pad.b;
    var max = Math.max.apply(null, values.concat([1]));
    var bw = iw/(values.length*1.6);
    values.forEach(function (v,i) {
      var h = Math.max(2,(v/max)*ih), x = pad.l + bw*(i*1.6+0.3), y = pad.t+ih-h;
      svg.appendChild(svgNode('rect', { x:x, y:y, width:bw, height:h, rx:3, fill: i%2 ? '#bfa377' : '#16405a' }));
      svg.appendChild(svgNode('text', { x:x+bw/2, y:y-6, 'text-anchor':'middle', fill:'#16405a', 'font-size':10, 'font-weight':700 }, fmt(v)));
      svg.appendChild(svgNode('text', { x:x+bw/2, y:H-16, 'text-anchor':'middle', fill:'#6f5c3c', 'font-size':9 }, tx(labels[i])));
    });
    svg.appendChild(svgNode('text', { x:W/2, y:14, 'text-anchor':'middle', fill:'#8a744f', 'font-size':10 }, tx(caption)));
  }
  function pieChart(host, slices, caption) {
    var W = 620, H = 210;
    var svg = svgNode('svg', { viewBox:'0 0 ' + W + ' ' + H, role:'img', 'aria-label':'Bareeda data chart' });
    var colors = ['#16405a','#bfa377','#8fa8b4'];
    var total = slices.reduce(function(a,s){return a+s.v;},0) || 1;
    var r = 62, cx = 180, cy = H/2, sw = 26, circ = 2*Math.PI*r, off = 0;
    svg.appendChild(svgNode('circle', { cx:cx, cy:cy, r:r, fill:'none', stroke:'#e5dccb', 'stroke-width':sw }));
    slices.forEach(function (s,i) {
      var len = (s.v/total)*circ;
      svg.appendChild(svgNode('circle', { cx:cx, cy:cy, r:r, fill:'none', stroke:colors[i%3], 'stroke-width':sw,
        'stroke-dasharray': (len-3) + ' ' + (circ-len+3), 'stroke-dashoffset': -off, transform:'rotate(-90 '+cx+' '+cy+')' }));
      off += len;
      svg.appendChild(svgNode('text', { x:330, y:70+i*30, fill:'#16405a', 'font-size':12 }, tx(s.label) + ' · ' + Math.round(s.v/total*100) + '%'));
    });
    svg.appendChild(svgNode('text', { x:W/2, y:H-12, 'text-anchor':'middle', fill:'#8a744f', 'font-size':10 }, tx(caption)));
    host.appendChild(svg);
  }

  function demoChart() {
    var host = $('.demo-chart-wrap');
    if (!host || host.getAttribute('data-drawn')) return;
    host.setAttribute('data-drawn','1');
    var vols = [E.trialDaily, E.stdCapacity, E.confirmedDaily, E.plan5000Daily];
    var vals = vols.map(function (v) { return v * E.whitePrice; });
    var svg = svgNode('svg', { viewBox:'0 0 650 220', preserveAspectRatio:'none', class:'demo-chart', role:'img', 'aria-label':'Demo plan revenue chart' });
    svg.appendChild(svgNode('defs'));
    for (var g=0; g<4; g++) svg.appendChild(svgNode('line', { x1:45, y1:25+g*45, x2:630, y2:25+g*45, stroke:'#e8e0d1' }));
    var max = Math.max.apply(null, vals), minY = 175, topY = 25;
    function y(v) { return minY - (v/max)*(minY-topY); }
    var pts = vals.map(function (v,i) { return (55+i*180) + ',' + y(v); }).join(' ');
    svg.appendChild(svgNode('polyline', { points:pts, fill:'none', stroke:'#123a55', 'stroke-width':3 }));
    vals.forEach(function (v,i) {
      svg.appendChild(svgNode('circle', { cx:55+i*180, cy:y(v), r:4, fill:'#123a55' }));
      svg.appendChild(svgNode('text', { x:55+i*180, y:y(v)-8, 'text-anchor':'middle', fill:'#123a55', 'font-size':10 }, fmt(v)));
      svg.appendChild(svgNode('text', { x:55+i*180, y:199, 'text-anchor':'middle', fill:'#8a744f', 'font-size':9 }, fmt(vols[i])));
    });
    svg.appendChild(svgNode('text', { x:337, y:115, 'text-anchor':'middle', fill:'#6f5c3c', 'font-size':11, 'font-family':'Bebas Neue, sans-serif', 'letter-spacing':2 }, 'DEMO · PLAN FIGURES'));
    var old = $('svg', host);
    if (old) host.replaceChild(svg, old); else host.appendChild(svg);
  }

  function drawCharts() {
    $$('[data-chart]').forEach(function (host) {
      var id = host.getAttribute('data-chart-id') || host.getAttribute('data-chart');
      host.innerHTML = '';
      var vols = [E.trialDaily, E.stdCapacity, E.confirmedDaily, E.plan5000Daily];
      if (id === 'econ' || id === 'combined') {
        var contrib = id === 'combined' ? E.whitePrice : E.whiteContribution;
        var vals = vols.map(function (v) { return Math.round(v*contrib - E.fixed/E.days); });
        lineChart(host,
          [{en:'Trial 50',am:'ሙከራ 50'},{en:'Std 8h 1,056',am:'መደበኛ 8ሰ 1,056'},{en:'Confirmed 1,200',am:'ተረጋግጧል 1,200'},{en:'Plan 5,000',am:'የእቅድ 5,000'}],
          vals, {en:'ETB / day · white teff · Plan model',am:'ብር / ቀን · ነጭ ጤፍ · የእቅድ ሞዴል'});
      } else if (id === 'proj-injera') {
        barChart(host, [{en:'1,200/day',am:'1,200/ቀን'},{en:'5,000/day Plan',am:'5,000/ቀን እቅድ'}],
          [E.monthlyGrossWhite, E.planRevenueMonthly],
          {en:'Gross revenue / month · ETB · Plan',am:'ጠቅላላ ገቢ / ወር · ብር · እቅድ'});
      } else if (id === 'proj-six') {
        var local = avgRange(D.six||[], 'local');
        barChart(host, [{en:'Local low',am:'ሀገር ውስጥ ዝቅ'},{en:'Local high',am:'ሀገር ውስጥ ከፍ'}], local,
          {en:'Estimate · ETB per pack (avg of 10 lines)',am:'ግምት · ብር በአንድ ጥቅል'});
      } else if (id === 'proj-peanut') {
        var P = D.peanutModel || {};
        barChart(host, [{en:'Raw cost',am:'የጥሬ ዋጋ'},{en:'Sales',am:'ሽያጭ'},{en:'Gross profit',am:'ጠቅላላ ትርፍ'}],
          [P.rawCostPerDay||0, P.revenuePerDay||0, P.grossProfitPerDay||0],
          {en:'Estimate · ETB per day · 1,000 kg raw',am:'ግምት · ብር በቀን · 1,000 ኪ.ግ ጥሬ'});
      } else if (id === 'channels') {
        pieChart(host, [{label:{en:'HORECA',am:'ሆቴል/ምግብ ቤት'},v:33},{label:{en:'Retail',am:'ችርቻሮ'},v:33},{label:{en:'Home delivery',am:'ወደ ቤት ማድረሻ'},v:34}],
          {en:'Illustrative equal channel mix (Q42) · Plan',am:'ማሳያ ተመሳሳይ የሰርጥ ክፍፍል (Q42) · እቅድ'});
      } else if (id === 'assetdonut') {
        var withValue = (D.assets||[]).filter(function(a){return a.value != null && a.value > 0;});
        if (withValue.length) {
          pieChart(host, withValue.slice(0,6).map(function(a){return {label:{en:a.id+' '+tx(a.name),am:a.id+' '+tx(a.name)},v:Number(a.value)};}),
            {en:'Entered asset values · saved locally',am:'የገቡ የንብረት ዋጋዎች · በአካባቢ ተቀምጠዋል'});
        } else {
          pendingChart(host, am() ? 'PENDING — የንብረት ዋጋዎች' : 'PENDING — asset revaluation');
        }
      } else {
        pendingChart(host, 'PENDING');
      }
    });
    demoChart();
  }

  /* ------------------------------------------------------ boot */
  function boot() {
    $$('.nav button').forEach(function (b) { b.addEventListener('click', function () { go(b.getAttribute('data-page')); }); });
    $$('.demo-nav button').forEach(function (b) { b.addEventListener('click', function () { demoGo(b.getAttribute('data-demo-page')); }); });
    $$('[data-demo-go]').forEach(function (el) { el.addEventListener('click', function () { demoGo(el.getAttribute('data-demo-go')); }); });
    $$('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () {
        var sect = el.getAttribute('data-invest-section');
        if (el.getAttribute('data-go') === 'investment-detail' && sect) navigateInvestmentDetail(sect);
        else go(el.getAttribute('data-go'));
      });
    });
    $$('.invest-summary').forEach(function (c) {
      function open() { navigateInvestmentDetail(c.getAttribute('data-section')); }
      c.addEventListener('click', open);
      c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
    $$('[data-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var group = btn.getAttribute('data-tab-group');
        var val = btn.getAttribute('data-tab');
        $$('[data-tab-group="' + group + '"]').forEach(function (b) { b.classList.toggle('on', b === btn); });
        $$('[data-tabpanel-group="' + group + '"]').forEach(function (p) {
          p.style.display = p.getAttribute('data-tabpanel') === val ? '' : 'none';
        });
      });
    });
    var menu = $('#menuBtn');
    if (menu) menu.addEventListener('click', function () {
      if (document.body.classList.contains('nav-open')) closeMenu(); else openMenu();
    });
    document.addEventListener('click', function (e) {
      if (!document.body.classList.contains('nav-open')) return;
      if ($('#sidebar') && $('#sidebar').contains(e.target)) return;
      if (e.target.closest && e.target.closest('#menuBtn')) return;
      closeMenu();
    });
    $('#langEn').addEventListener('click', function () { applyLang('en'); });
    $('#langAm').addEventListener('click', function () { applyLang('am'); });
    window.addEventListener('hashchange', function () {
      var p = (location.hash || '').replace('#', '');
      if (p && TITLES[p]) go(p, false);
    });

    var qs = '';
    try { qs = location.search || ''; } catch (e) { /* ignore */ }
    if (/print=all/.test(qs)) {
      document.body.classList.add('print-all');
      $$('.page').forEach(function (p) { p.classList.add('active'); });
      $$('.demo-page').forEach(function (p) { p.classList.add('active'); });
      $$('[data-tabpanel-group]').forEach(function (p) { p.style.display = 'block'; });
    }

    var hash = (location.hash || '').replace('#', '');
    go(hash || 'overview', false);
    var stored = 'en';
    try { stored = localStorage.getItem('bareeda-lang') || 'en'; } catch (e) { /* ignore */ }
    var qlang = '';
    try { qlang = new URLSearchParams(location.search).get('lang') || ''; } catch (e) { /* ignore */ }
    applyLang((qlang || stored) === 'am' ? 'am' : 'en');
    setTimeout(function () { window.scrollTo(0, 0); }, 90);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
