/* ==================================================================
   BAREEDA v2 · OVERVIEW INVESTOR DECK
   Fills the deck's figures from window.BAREEDA_DATA and the Investment
   module model (window.BAREEDA_INV), so the overview can never drift
   from the side modules. Also: chapter rail, progress bar, audience
   view toggle, reveal animation, present mode and charts.
   ================================================================== */
(function () {
  'use strict';

  var root = document.getElementById('overview');
  if (!root) return;

  var D = window.BAREEDA_DATA || {};
  var E = D.ec || {}, I = D.invest || {}, P = D.peanutModel || {};

  /* Read-only snapshot of the Bareeda ERP (bareeda-erp/data/bareeda.db),
     taken 28 Nov 2026. Cost figures are cost version v1, status Draft. */
  var ERP = {
    cost: { dailyTarget: 1000, material: 27.601848, labour: 4.82867, overhead: 1.813834, full: 34.244352 },
    labourMonthly: 144860,
    prospectCats: [['Restaurants', 149], ['Hotels', 17], ['Other', 11], ['Cafés', 8], ['Supermarkets', 5], ['Institutions', 1]]
  };
  /* Teff buying prices quoted in the Investment module's working-capital line. */
  var TEFF_QUINTAL = [['Today · small lots', 16000], ['Bulk · 50 quintals', 13000], ['Farmer-direct · target', 12000]];
  var DIRE_DAWA_POP = 566000; /* ESS mid-2024 estimate, as reported by The Reporter, 8 Mar 2025 */

  var COLORS = ['#E3A857', '#FF6B35', '#A9B97A', '#C6792B', '#9cc3d6', '#e9cf9f', '#C24A1C', '#5F6B3C', '#8c7355'];

  /* ---------------------------------------------------------- helpers */
  function $(s, r) { return (r || root).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || root).querySelectorAll(s)); }
  function num(n) { return (n == null || isNaN(n)) ? '—' : Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  /* Six-month expansion price ranges — same parsing basis as app.js avgRange. */
  function priceRange(field) {
    var lo = [], hi = [];
    (D.six || []).forEach(function (p) {
      var m = String(p[field] || '').match(/(\d[\d,]*(?:\.\d+)?)\s*[–-]\s*(\d[\d,]*(?:\.\d+)?)/);
      if (m) { lo.push(Number(m[1].replace(/,/g, ''))); hi.push(Number(m[2].replace(/,/g, ''))); }
    });
    if (!lo.length) return '—';
    function avg(a) { return num(a.reduce(function (x, y) { return x + y; }, 0) / a.length); }
    return avg(lo) + '–' + avg(hi);
  }
  function dec(n, p) { return (n == null || isNaN(n)) ? '—' : Number(n).toFixed(p == null ? 2 : p); }
  function pct(x, p) { return (x == null || isNaN(x)) ? '—' : (x * 100).toFixed(p == null ? 0 : p) + '%'; }
  function mil(n, p) { return (n == null || isNaN(n)) ? '—' : (n / 1e6).toFixed(p == null ? 1 : p) + 'M'; }
  function signedShort(n) {
    var a = Math.abs(n), s = n < 0 ? '−' : '+';
    if (a < 500) return '0';
    return s + (a >= 1e6 ? (a / 1e6).toFixed(2) + 'M' : Math.round(a / 1000) + 'k');
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function svg(tag, attrs, text) {
    var e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text != null) e.textContent = text;
    return e;
  }

  /* ------------------------------------------------------------ model */
  function investModel() {
    if (typeof window.BAREEDA_INV === 'function') return window.BAREEDA_INV();
    /* Fallback mirrors invModel() in app.js. */
    var pcsPerMitad = (60 / (E.bakeMinutesPerInjera || 2.3)) * (E.shiftsPerDay || 2) * (E.shiftHours || 8);
    var target = E.plan5000Daily || 5000, currentMitads = E.mitadsAvailable || 6;
    var mitadsNeeded = Math.ceil(target / pcsPerMitad);
    var addTables = Math.ceil(Math.max(0, mitadsNeeded - currentMitads) / (I.pansPerTable || 3));
    var c = I.contingency || 0.03;
    var rlLines = (I.workingCapital || 0) + (I.marketingMonthly || 0) + (I.bikesCost || 0) + (I.meterUpgrade || 0);
    var tables = addTables * (I.mitadCost || 60000);
    return {
      currentMitads: currentMitads, mitadsNeeded: mitadsNeeded, addTables: addTables,
      rlContingency: rlLines * c, rlTotal: rlLines * (1 + c),
      siContingency: tables * c,
      siTotal: tables * (1 + c) + (I.officeDesktopPrinter || 0) + (I.scooterYadea || 0) + (I.threeWheelPurchase || 0),
      incNet: (E.planNetMonthly || 0) - (E.currentNetMonthly || 0)
    };
  }

  function build() {
    var m = investModel();
    var capNow = E.confirmedDaily || E.currentDaily || 1200;
    var capNext = E.plan5000Daily || 5000;
    var days = E.days || 30;
    var tax = (E.planTaxPct || 30) / 100;
    var ask = (m.rlTotal || 0) + (m.siTotal || 0);
    var tablesCost = (m.addTables || 0) * (I.mitadCost || 60000);
    var cont = (m.rlContingency || 0) + (m.siContingency || 0);
    var funds = [
      ['Working capital', I.workingCapital || 0],
      ['Electric cargo three-wheeler', I.threeWheelPurchase || 0],
      ['Scooter · production manager', I.scooterYadea || 0],
      ['Delivery bikes × ' + (I.bikesQty || 3), I.bikesCost || 0],
      ['Mitad tables × ' + (m.addTables || 0), tablesCost],
      ['Desktop & printer', I.officeDesktopPrinter || 0],
      ['Meter upgrade 12 → 24 kW', I.meterUpgrade || 0],
      ['Launch marketing · 1 month', I.marketingMonthly || 0],
      ['Contingency · 5% / 3%', cont]
    ].filter(function (f) { return f[1] > 0; });
    var fundsSum = funds.reduce(function (a, f) { return a + f[1]; }, 0);
    if (Math.abs(fundsSum - ask) > 1 && window.console) console.warn('Deck: use-of-funds lines (' + fundsSum + ') do not sum to the ask (' + ask + ').');
    var capex = (I.bikesCost || 0) + (I.meterUpgrade || 0) + tablesCost + (I.officeDesktopPrinter || 0) + (I.scooterYadea || 0) + (I.threeWheelPurchase || 0);

    var revNow = E.monthlyGrossWhite, revPlan = E.planRevenueMonthly;
    var varNow = (E.whiteMat || 0) * capNow * days, varPlan = (E.planMaterial || 0) * capNext * days;
    // Fixed costs: labour scales with baker/mitad groups needed at 5,000/day; rent/utilities/other held constant.
    var pansPerTable = I.pansPerTable || 3;
    var currentMitads = E.mitadsAvailable || E.pansNow || 6;
    var currentGroups = Math.max(1, currentMitads / pansPerTable);
    var planMitadsAt8h = E.planMitadsAt8h || (capNext / ((60 / (E.bakeMinutesPerInjera || 2.3)) * (E.shiftHours || 8)));
    var planGroups = Math.max(currentGroups, Math.ceil(planMitadsAt8h / pansPerTable));
    var labourNow = E.labour || 120000;
    var planLabour = labourNow * (planGroups / currentGroups);
    var fixedNow = E.fixed || (labourNow + (E.rent || 0) + (E.utilities || 0) + (E.other || 0));
    var fixedPlan = planLabour + (E.rent || 0) + (E.utilities || 0) + (E.other || 0);
    var ebitdaNow = E.whiteEbitda != null ? E.whiteEbitda : (revNow - varNow - fixedNow);
    var ebitdaPlan = revPlan - varPlan - fixedPlan;
    var netNow = E.currentNetMonthly != null ? E.currentNetMonthly : (ebitdaNow > 0 ? ebitdaNow * (1 - tax) : ebitdaNow);
    var netPlan = ebitdaPlan > 0 ? ebitdaPlan * (1 - tax) : ebitdaPlan;
    var bePcs = Math.round(E.whiteBE || 0);
    var teffKg = (E.teffTotalG || 0) / 1000;
    var modelFull = (E.whiteMat || 0) + (E.fixed || 0) / (capNow * days);
    var pnRevMonth = (P.revenuePerDay || 0) * 30;
    var BS = D.balanceSheet || {};
    var bsAssetsObj = BS.assets || {};
    var reg = D.assets || [];
    function regValue(list) {
      return list.reduce(function (s, a) {
        return s + (a.value != null && !isNaN(Number(a.value)) ? Number(a.value) : 0);
      }, 0);
    }
    // Current-value basis: register valuation replaces the old plant-at-cost line.
    var bsRegisterValue = regValue(reg);
    var bsMachValue = regValue(reg.filter(function (a) { return a.id !== 'C21' && a.id !== 'C20'; }));
    var bsErpValue = regValue(reg.filter(function (a) { return a.id === 'C21'; }));
    var bsOfficeValue = regValue(reg.filter(function (a) { return a.id === 'C20'; }));
    var bsOtherAssets = Object.keys(bsAssetsObj).reduce(function (s, k) {
      if (k === 'plantMachineryAtCost') return s;
      return s + (Number(bsAssetsObj[k]) || 0);
    }, 0);
    var bsAssets = bsOtherAssets + bsRegisterValue;
    var bsLiabilities = Number(BS.totalLiabilities) || 0;
    // Recompute so Assets = Equity + Liabilities always holds when portal inputs change.
    var bsEquity = bsAssets - bsLiabilities;
    var bsAssetEquityRatio = bsAssets > 0 ? (bsEquity / bsAssets) : 0;
    var bsLiabilityRatio = bsAssets > 0 ? (bsLiabilities / bsAssets) : 0;
    var bsMachRatio = bsAssets > 0 ? (bsMachValue / bsAssets) : 0;
    var bsErpRatio = bsAssets > 0 ? (bsErpValue / bsAssets) : 0;
    var bsOfficeRatio = bsAssets > 0 ? (bsOfficeValue / bsAssets) : 0;
    var bsOtherRatio = bsAssets > 0 ? (bsOtherAssets / bsAssets) : 0;

    function netAt(v) {
      if (v === capNext && ebitdaPlan != null) return netPlan;
      var e = v * days * (E.whiteContribution || 0) - (E.fixed || 0);
      return e > 0 ? e * (1 - tax) : e;
    }

    return {
      m: m, capNow: capNow, capNext: capNext, ask: ask, funds: funds,
      split: [['Working capital', I.workingCapital || 0], ['Equipment & vehicles', capex], ['Launch marketing', I.marketingMonthly || 0], ['Contingency', cont]],
      unit: [['Teff & ingredients', ERP.cost.material], ['Labour', ERP.cost.labour], ['Rent & overhead', ERP.cost.overhead], ['Left for packaging, delivery, tax & profit', (E.whitePrice || 42) - ERP.cost.full]],
      volume: [[40, 'today'], [bePcs, 'break-even'], [capNow, 'installed'], [2500, ''], [capNext, 'target']].map(function (v) { return { v: v[0], tag: v[1], net: netAt(v[0]) }; }),
      recipe: [['Teff flour · dough', E.teffPrimaryG, 'g'], ['Teff flour · starter', E.starterG, 'g'], ['Fenugreek', E.fenugreekG, 'g'], ['Filtered water', E.waterMl, 'ml']],
      paidPct: (E.paidIn || 0) / (E.registeredCapital || 1),
      bsAssetEquityRatio: bsAssetEquityRatio,
      bsLiabilityRatio: bsLiabilityRatio,
      bsMachRatio: bsMachRatio,
      bsErpRatio: bsErpRatio,
      bsOfficeRatio: bsOfficeRatio,
      bsOtherRatio: bsOtherRatio,
      text: {
        capNow: num(capNow), capNext: num(capNext),
        askTotal: num(ask), askShort: mil(ask, 2), sharePrice: num(E.sharePrice),
        legal: (D.meta && D.meta.legal) || 'Dire Nuts Agro Processing Trading PLC',
        regCap: num(E.registeredCapital), paidIn: num(E.paidIn),
        paidPctTxt: pct((E.paidIn || 0) / (E.registeredCapital || 1), 1),
        totalAssets: num(bsAssets), totalEquity: num(bsEquity), totalLiabilities: num(bsLiabilities),
        bsMachValue: num(bsMachValue), bsErpValue: num(bsErpValue), bsOfficeValue: num(bsOfficeValue), bsOtherAssets: num(bsOtherAssets),
        bsMachPctTxt: pct(bsMachRatio, 1), bsErpPctTxt: pct(bsErpRatio, 1), bsOfficePctTxt: pct(bsOfficeRatio, 1), bsOtherPctTxt: pct(bsOtherRatio, 1),
        assetEquityPctTxt: pct(bsAssetEquityRatio, 1),
        assetLiabilityPctTxt: pct(bsLiabilityRatio, 1),
        prospects: num((D.prospects || []).length),
        rlTotal: num(m.rlTotal), siTotal: num(m.siTotal), wc: num(I.workingCapital),
        revYearPlan: mil(revPlan * 12, 1), revMonthPlan: mil(revPlan, 1),
        revMonthNowFull: num(revNow), revMonthPlanFull: num(revPlan),
        priceWhite: num(E.whitePrice), priceRed: num(E.redPrice),
        p4w: 'ETB ' + num(4 * E.whitePrice), p4r: 'ETB ' + num(4 * E.redPrice),
        p12: 'ETB ' + num(12 * E.familyPrice), p50: 'ETB ' + num(50 * E.horecaPrice),
        bePcs: num(bePcs), bePctCap: pct(bePcs / capNow),
        netMonthPlan: num(netPlan), netMarginPlan: pct(netPlan / revPlan, 1), netMarginNow: pct(netNow / revNow, 1),
        varNow: num(varNow), varPlan: num(varPlan), fixedMonth: num(fixedNow), fixedMonthPlan: num(fixedPlan),
        ebitdaNow: num(ebitdaNow), ebitdaPlan: num(ebitdaPlan),
        taxNow: num(ebitdaNow - netNow), taxPlan: num(ebitdaPlan - netPlan),
        netNow: num(netNow), netPlan: num(netPlan),
        payback: (netPlan - netNow) > 0 ? dec(ask / (netPlan - netNow), 1) : '—',
        shares: num(Math.ceil(ask / (E.sharePrice || 1))),
        bakedG: num(E.bakedG), bakeMin: dec(E.bakeMinutesPerInjera, 1),
        pansNow: num(m.currentMitads), pansNeed: num(m.mitadsNeeded), addTables: num(m.addTables), tablesCost: num(tablesCost),
        waterDayPlan: num(Math.round((E.waterMl || 0) * capNext / 1000 / 10) * 10),
        teffDayNow: num(teffKg * capNow), teffDayPlan: num(teffKg * capNext), teffMonthPlan: dec(teffKg * capNext * days / 1000, 1),
        whiteRate: dec(E.whiteRate), redRate: dec(E.redRate),
        teffShare: pct(teffKg * (E.whiteRate || 0) / ERP.cost.full),
        perResident: num(DIRE_DAWA_POP / capNext),
        mktMonthly: num(I.marketingMonthly), followers: num(I.followers), ordersPerDay: num(I.ordersPerDay),
        bikesCost: num(I.bikesCost), bikeSave: num(I.bikeNetLow) + '–' + num(I.bikeNetHigh),
        threeWheel: num(I.threeWheelPurchase), rentalDaily: num(I.rentalDaily), threeWheelNet: num(I.threeWheelNet),
        erpLabour: num(ERP.labourMonthly), erpLab: dec(ERP.cost.labour), labourPlan: num(E.labour),
        erpFull: dec(ERP.cost.full), modelFull: dec(modelFull),
        pnRaw: num(P.rawKgPerDay), pnRawPrice: num(P.rawPrice), pnKernel: num(P.kernelKgPerDay), pnYield: num(P.yieldPct),
        pnPrice: num(P.salesPrice), pnRevMonth: mil(pnRevMonth, 1), pnGpMonth: num(P.grossProfitPerMonth),
        pnMargin: pnRevMonth ? pct((P.grossProfitPerMonth || 0) / pnRevMonth) : '—',
        pnSkus: num((D.peanutSkus || []).length), pnSnacks: num((D.nutSnacks || []).length),
        sixLines: num((D.six || []).length + (D.baltena || []).length + (D.driedFruits || []).length),
        sixBreads: num((D.six || []).length), sixBaltina: num((D.baltena || []).length), sixDried: num((D.driedFruits || []).length),
        sixCatering: num((D.catering || []).length),
        sixLocalAvg: priceRange('local'), sixExportAvg: priceRange('export')
      }
    };
  }

  /* ----------------------------------------------------------- render */
  function fillText(M) {
    $$('[data-dk]').forEach(function (n) {
      var v = M.text[n.getAttribute('data-dk')];
      n.textContent = v == null ? '—' : v;
      n.setAttribute('data-final', n.textContent);
    });
    $$('[data-dk-width]').forEach(function (n) {
      var v = M[n.getAttribute('data-dk-width')];
      n.style.width = Math.max(0, Math.min(1, v || 0)) * 100 + '%';
    });
  }

  function hbars(host, rows, fmtFn) {
    host.innerHTML = '';
    var max = Math.max.apply(null, rows.map(function (r) { return r[1] || 0; })) || 1;
    rows.forEach(function (r) {
      var row = el('div', 'dk-hbar');
      row.appendChild(el('span', null, r[0]));
      var track = el('i'), fill = el('u');
      fill.setAttribute('data-w', Math.max(1.5, (r[1] / max) * 100));
      track.appendChild(fill); row.appendChild(track);
      row.appendChild(el('b', null, fmtFn ? fmtFn(r) : num(r[1])));
      host.appendChild(row);
    });
  }

  function stackbar(host, keysHost, rows, fmtFn) {
    var total = rows.reduce(function (a, r) { return a + r[1]; }, 0) || 1;
    host.innerHTML = ''; if (keysHost) keysHost.innerHTML = '';
    rows.forEach(function (r, i) {
      var seg = el('i'); seg.style.width = (r[1] / total) * 100 + '%'; seg.style.background = COLORS[i % COLORS.length];
      seg.title = r[0] + ' · ' + fmtFn(r[1]);
      host.appendChild(seg);
      if (keysHost) {
        var k = el('span', 'dk-key'); var sw = el('i'); sw.style.background = COLORS[i % COLORS.length];
        k.appendChild(sw); k.appendChild(document.createTextNode(r[0] + ' '));
        k.appendChild(el('b', null, fmtFn(r[1])));
        keysHost.appendChild(k);
      }
    });
  }

  function donut(host, legendHost, rows, centerTop, centerBottom) {
    var total = rows.reduce(function (a, r) { return a + r[1]; }, 0) || 1;
    var R = 78, C = 2 * Math.PI * R, off = 0;
    host.innerHTML = ''; legendHost.innerHTML = '';
    var s = svg('svg', { viewBox: '0 0 220 220', role: 'img', 'aria-label': 'Use of funds' });
    s.appendChild(svg('circle', { cx: 110, cy: 110, r: R, fill: 'none', stroke: 'rgba(128,128,128,.15)', 'stroke-width': 34 }));
    rows.forEach(function (r, i) {
      var len = (r[1] / total) * C;
      s.appendChild(svg('circle', { cx: 110, cy: 110, r: R, fill: 'none', stroke: COLORS[i % COLORS.length], 'stroke-width': 34,
        'stroke-dasharray': Math.max(0, len - 1.2) + ' ' + (C - Math.max(0, len - 1.2)), 'stroke-dashoffset': -off, transform: 'rotate(-90 110 110)' }));
      off += len;
      var row = el('div'); var sw = el('i'); sw.style.background = COLORS[i % COLORS.length];
      row.appendChild(sw); row.appendChild(el('span', null, r[0])); row.appendChild(el('b', null, num(r[1])));
      row.appendChild(el('em', null, pct(r[1] / total, 1)));
      legendHost.appendChild(row);
    });
    s.appendChild(svg('text', { x: 110, y: 104, 'text-anchor': 'middle', 'class': 'dk-t-b', style: 'font-size:11px;letter-spacing:.12em' }, centerTop));
    s.appendChild(svg('text', { x: 110, y: 128, 'text-anchor': 'middle', 'class': 'dk-t-b', style: 'font-size:24px;letter-spacing:-.03em' }, centerBottom));
    host.appendChild(s);
  }

  function volumeChart(host, pts) {
    host.innerHTML = '';
    var W = 640, H = 250, padL = 8, padR = 8, top = 26, bottom = 46;
    var max = Math.max.apply(null, pts.map(function (p) { return p.net; }));
    var min = Math.min.apply(null, pts.map(function (p) { return p.net; }).concat([0]));
    var span = (max - min) || 1, ih = H - top - bottom;
    function y(v) { return top + ih - ((v - min) / span) * ih; }
    var s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Net profit per month by injera sold per day' });
    var zero = y(0), slot = (W - padL - padR) / pts.length, bw = Math.min(74, slot * 0.6);
    s.appendChild(svg('line', { x1: padL, x2: W - padR, y1: zero, y2: zero, 'class': 'dk-axis' }));
    pts.forEach(function (p, i) {
      var cx = padL + slot * i + slot / 2, yy = y(p.net), neg = p.net < 0;
      var h = Math.max(2, Math.abs(yy - zero));
      s.appendChild(svg('rect', { x: cx - bw / 2, y: neg ? zero : yy, width: bw, height: h, rx: 6, fill: neg ? '#FF6B35' : (p.tag === 'target' ? '#E3A857' : '#C6792B'), opacity: neg ? 0.85 : 1 }));
      s.appendChild(svg('text', { x: cx, y: neg ? zero - 7 : yy - 7, 'text-anchor': 'middle', 'class': 'dk-t-b' }, signedShort(p.net)));
      s.appendChild(svg('text', { x: cx, y: H - 24, 'text-anchor': 'middle', 'class': 'dk-t-b' }, num(p.v) + '/day'));
      if (p.tag) s.appendChild(svg('text', { x: cx, y: H - 9, 'text-anchor': 'middle' }, p.tag));
    });
    host.appendChild(s);
  }

  function renderCharts(M) {
    var h;
    if ((h = $('[data-dk-chart="split"]'))) stackbar(h, $('[data-dk-chart="splitKeys"]'), M.split, function (v) { return 'ETB ' + num(v); });
    if ((h = $('[data-dk-chart="unit"]'))) stackbar(h, $('[data-dk-chart="unitKeys"]'), M.unit, function (v) { return 'ETB ' + dec(v); });
    if ((h = $('[data-dk-chart="prospects"]'))) hbars(h, ERP.prospectCats);
    if ((h = $('[data-dk-chart="recipe"]'))) hbars(h, M.recipe, function (r) { return dec(r[1], 1) + ' ' + r[2]; });
    if ((h = $('[data-dk-chart="teffPrice"]'))) hbars(h, TEFF_QUINTAL);
    if ((h = $('[data-dk-chart="volume"]'))) volumeChart(h, M.volume);
    if ((h = $('[data-dk-chart="funds"]'))) donut(h, $('[data-dk-chart="fundsLegend"]'), M.funds, 'ETB', mil(M.ask, 2));
    if ((h = $('[data-dk-chart="machines"]'))) {
      h.innerHTML = '';
      (D.assets || []).filter(function (a) { return a.owned && a.id !== 'C21' && a.id !== 'C22' && a.qty && a.qty !== '—'; }).slice(0, 22).forEach(function (a) {
        var d = el('div'); d.appendChild(el('span', null, a.name.en)); d.appendChild(el('b', null, a.qty)); h.appendChild(d);
      });
    }
    $$('[data-dk-dots]').forEach(function (host) {
      host.innerHTML = '';
      var n = parseInt(host.getAttribute('data-dk-dots'), 10) || 0, fill = host.hasAttribute('data-dk-dots-fill');
      for (var i = 0; i < n; i++) host.appendChild(el('i', fill ? 'v' : null));
    });
  }

  /* -------------------------------------------------- reveal & count-up */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var printing = /print=all/.test(location.search);

  function growBars(scope) {
    $$('.dk-hbar u', scope).forEach(function (u) { u.style.width = u.getAttribute('data-w') + '%'; });
  }
  function countUp(node) {
    var final = node.getAttribute('data-final') || node.textContent;
    var target = parseFloat(final.replace(/,/g, ''));
    if (reduce || printing || isNaN(target) || node._dkCounted) { node.textContent = final; return; }
    node._dkCounted = true;
    var t0 = null, dur = 1100;
    function step(ts) {
      if (t0 == null) t0 = ts;
      var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      node.textContent = k < 1 ? num(target * e) : final;
      if (k < 1) node._dkRaf = requestAnimationFrame(step);
    }
    node._dkRaf = requestAnimationFrame(step);
  }
  function settle() {
    $$('[data-count]').forEach(function (n) { if (n._dkRaf) cancelAnimationFrame(n._dkRaf); n.textContent = n.getAttribute('data-final') || n.textContent; });
    growBars(root);
  }
  function enter(slide) {
    if (slide.classList.contains('dk-in-view')) return;
    slide.classList.add('dk-in-view');
    growBars(slide);
    $$('[data-count]', slide).forEach(countUp);
  }
  function initReveal(slides) {
    if (!('IntersectionObserver' in window) || reduce || printing) { slides.forEach(enter); return; }
    root.classList.add('dk-anim');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { enter(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.08 });
    slides.forEach(function (s) { io.observe(s); });
  }

  /* ----------------------------------------- rail, progress, navigation */
  var slides = [], railBtns = [], current = -1;

  function slideLabel(s) { return s.getAttribute('data-dk-name') || ''; }
  function goSlide(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    slides[i].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  function buildRail() {
    var rail = document.getElementById('dkRail');
    if (!rail) return;
    rail.innerHTML = '';
    slides.forEach(function (s, i) {
      var b = el('button'); b.type = 'button';
      var no = s.getAttribute('data-dk-no');
      b.setAttribute('aria-label', slideLabel(s));
      b.appendChild(el('span', null, (no ? no + ' · ' : '') + slideLabel(s)));
      b.addEventListener('click', function () { goSlide(i); });
      rail.appendChild(b); railBtns.push(b);
    });
  }
  function onScroll() {
    if (!root.classList.contains('active') || !slides.length) return;
    var probe = window.innerHeight * 0.4, idx = 0;
    for (var i = 0; i < slides.length; i++) { if (slides[i].getBoundingClientRect().top <= probe) idx = i; }
    if (idx !== current) {
      current = idx;
      railBtns.forEach(function (b, j) { b.classList.toggle('on', j === idx); });
      var no = slides[idx].getAttribute('data-dk-no');
      var w = document.getElementById('dkWhere'), wn = document.getElementById('dkWhereNo');
      if (w) w.textContent = slideLabel(slides[idx]);
      if (wn) wn.textContent = no || '•';
    }
    var r = root.getBoundingClientRect(), scrollable = r.height - window.innerHeight;
    var prog = document.getElementById('dkProg');
    if (prog) prog.style.width = (scrollable > 0 ? Math.max(0, Math.min(1, -r.top / scrollable)) : 0) * 100 + '%';
  }

  /* ------------------------------------------------------ view & modes */
  function setView(v) {
    v = v === 'shareholder' ? 'shareholder' : 'investor';
    root.setAttribute('data-view', v);
    $$('[data-dk-view]').forEach(function (b) {
      var on = b.getAttribute('data-dk-view') === v;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
    });
    try { localStorage.setItem('bareeda-deck-view', v); } catch (e) { /* ignore */ }
  }
  function setPresent(on) {
    document.body.classList.toggle('dk-present', on);
    var label = $('#dkPresent span'); if (label) label.textContent = on ? 'Exit' : 'Present';
    try {
      if (on && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
      else if (!on && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen();
    } catch (e) { /* fullscreen is optional */ }
    setTimeout(onScroll, 60);
  }

  function boot() {
    var M = build();
    fillText(M);
    renderCharts(M);
    slides = $$('.dk-slide');
    buildRail();
    initReveal(slides);

    var qs = /[?&]view=(shareholder|investor)/.exec(location.search), stored = null;
    try { stored = localStorage.getItem('bareeda-deck-view'); } catch (e) { /* ignore */ }
    setView(qs ? qs[1] : stored);

    $$('[data-dk-view]').forEach(function (b) { b.addEventListener('click', function () { setView(b.getAttribute('data-dk-view')); onScroll(); }); });
    $$('[data-dk-jump]').forEach(function (b) {
      b.addEventListener('click', function () { var t = document.getElementById(b.getAttribute('data-dk-jump')); if (t) goSlide(slides.indexOf(t)); });
    });
    var pdf = document.getElementById('dkPdf');
    if (pdf) pdf.addEventListener('click', function () { settle(); window.print(); });
    var present = document.getElementById('dkPresent');
    if (present) present.addEventListener('click', function () { setPresent(!document.body.classList.contains('dk-present')); });
    document.addEventListener('fullscreenchange', function () {
      if (!document.fullscreenElement && document.body.classList.contains('dk-present')) setPresent(false);
    });
    document.addEventListener('keydown', function (e) {
      if (!root.classList.contains('active') || e.altKey || e.ctrlKey || e.metaKey) return;
      var t = e.target && e.target.tagName;
      if (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT') return;
      var presenting = document.body.classList.contains('dk-present');
      if (e.key === 'ArrowRight' || (presenting && (e.key === 'PageDown' || e.key === ' '))) { e.preventDefault(); goSlide(current + 1); }
      else if (e.key === 'ArrowLeft' || (presenting && e.key === 'PageUp')) { e.preventDefault(); goSlide(current - 1); }
      else if (e.key === 'Escape' && presenting) setPresent(false);
    });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('beforeprint', settle);
    /* Leaving the overview for another module always ends present mode. */
    document.addEventListener('click', function (e) {
      var go = e.target.closest && e.target.closest('[data-go],[data-page]');
      if (go && document.body.classList.contains('dk-present')) setPresent(false);
      setTimeout(onScroll, 0);
    });
    onScroll();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
