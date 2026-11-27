# Bareeda Shareholder & Investor Portal v2 — DEEP BUILD

**Status: deep build complete (26 November 2026).** The portal is a single-page, bilingual (English / አማርኛ) application built on the exact Bareeda ERP theme: navy `#0d2d42`, darker cream page `#e7dcc0`, gold `#bfa377`, gold-deep accent `#ba9025`, Bebas Neue, Bareeda UI, Noto Ethiopic, the concentric-ring ERP background and the bento dashboard. All 14 modules are present. The shareholder dashboard keeps the inherited demo sub-module structure exactly, restyled in the ERP theme and labelled **DEMO** (static presentation data; live ERP intended). Ownership names, share counts and percentages stay blank; the share price (ETB 1,500) is shown.

## Evidence discipline

Every figure is labelled **Actual**, **Plan**, **Estimate**, **Demo** or **PENDING**. Nothing is invented. Where an input is missing, the cell stays visibly pending. The research register (`RESEARCH_REGISTER.md`) is integrated: **VERIFIED** and **PARTIAL** findings are cited with their exact links; **ESTIMATE (planning placeholder)** prices carry a visible "no published local price — quote required" badge; **NOT PUBLICLY VERIFIABLE** cells are shown as pending and are never charted; generic 50-resource items retain "source family — exact document pending" and items #15/#35/#37/#39 remain "status unknown — pending management classification".

## What is built

- **Overview bento** — daily/monthly gross revenue (Plan ETB 50,400 / 1,512,000 at 1,200 × 42), share price, and navigation to every module.
- **Shareholder dashboard** — exact inherited sub-pages (10), four stat cards, financial chart, shareholding card, operations cards, reports table, announcements; governance, audit, compliance calendar and document register folded in; **Governance & Risk tab removed**.
- **Company & assets** — C1–C22 register with Qty / Cost / Current value / Photo placeholders; ERP software ETB 300,000 capitalised + ETB 50,000 one-time licence; all owned except the rented warehouse; depreciation framework stated, no rates applied.
- **Financial position** — reviewed FY2018 E.C. accounts retained as Actual; figures pending load; no invented values.
- **Unit economics** — ERP recipe (151.9 g teff, 2.44 g fenugreek, 244.5 ml water, 253 g baked, ≤2% waste), white/red rates 176.88/149.26 ETB/kg, confirmed prices, contribution, break-even, sensitivity, capacity arithmetic (6 available mitads × 22 × 8 = 1,056/day; 1,200 needs ~9.1 h) and a second "Result · white teff anchor" card for the 6-month Plan target of 5,000/day cumulative: revenue 6,300,000 ETB/month, EBITDA 1,675,500, net 1,172,850 after 30% tax, with the ~38 h per mitad capacity gap flagged and extra mitad labour/depreciation excluded. 3-phase power available.
- **Feasibility** — three separated businesses, each ending with Ethiopian research basis from the 50 supplied resources; ECAE claim labelled management research, verification pending; dried-fruit post-harvest loss and export opportunity from VERIFIED FAO / Teferra / WUR findings, with INFERENCE clearly marked.
- **Investment required** — Immediate is split into **1a Redline Immediate** (solid red, ⚠) and **1b Second Immediate** (faded red, ⚠). Each opens its own detail page (no tabs). **Redline**: working capital **2,260,000 ETB** (ERP-based: 14 days materials at plan 29.59 ETB/piece × 5,000/day plus 30 days fixed ops labour/rent/utilities/other), marketing 50,000, delivery bikes 3×40,000, 3-phase meter upgrade 12→24 kW ~50,000 (3% contingency on those costed lines) → **Redline total 2,554,400 ETB**. **Second**: 6 additional mitad tables (60,000 each, 3 mitads/table) to reach 5,000/day, desktop/printer 100,000, Yadea scooter 300,000, three-wheel purchase 1,300,000 moved to Second (rental 3,000/day fallback noted); 3% contingency on mitads → **Second total 2,070,800 ETB**. Current production is **800 pcs/day (6 mitads / 2 tables)**; capacity model 2.3 min/injera, 1 baker per 3 mitads, 16/18/20 h scenarios. Detail pages include line cards, categories and tier-specific questions. **6-month** notes planned **certifications (ECAE/EFDA/HACCP/Halal)** and a **20 kW backup generator** (can run mitads) as pending items. Later and peanut costs remain PENDING — quote required.
- **Financial projection** — injera current (1,200/day), 6-month injera Plan (5,000/day cumulative), cultural/Baltina/dried/catering (volumes pending), peanut Estimate (14,700,000 ETB/month) and a combined card totalling only quantified components: **22,512,000 ETB/month**.
- **Products & pipeline** — four operating SKUs with confirmed prices; category headings (Cultural bread products, Baltinas, Dried fruits, Catering); Amharic names inside each product card; 45 Baltina items moved into the Next 6 months tab; 7 dried-fruit SKUs; 22 catering packages from the supplied list; 5 peanut SKUs in a "Strategic product" sub-tab; image placeholders throughout.
- **Customers & prospects** — all **191** ERP prospects retained (including placeholder/test rows), name and location only, every row marked "not contacted — to be contacted"; no phone, email or contact person.
- **Team** — D1–D16 ERP roles, multi-role note, no photos; names/pay/status/start pending.
- **Export** — Djibouti, Somaliland, Canada (lead — management recommendation), USA and others; verified entry requirements and demand from the research register; Ethiopia export fragments by product kept as separate labelled data points; unverifiable market-share cells pending and not charted.
- **Video reference** — ERP demo-only card (Demo badge, no live accounts), 1-minute Amharic Addis AI voiceover card with six-step walkthrough, four same-business-model reference cards with links pending and no competitor names.
- **Peanut tab** — final strategic tab with Estimate: 1,000 kg raw/day at 400 ETB, research-based 70% shelling yield (NIFTEM), 700 kg kernels at 700 ETB/kg, 80,000/day production cost (20% of raw cost), gross profit 10,000/day = 300,000/month = 3,600,000/year; consumption evidence strip (Jigjiga khat, Halawa in Babile/Dire Dawa/Haramaya/Harar/Jijiga, peanut butter small/urban) with VERIFIED/PARTIAL/NOT PUBLICLY VERIFIABLE labels and no market-size number.

## Files

| File | Purpose |
|---|---|
| `index.html` | Editable SPA source (deep build) |
| `assets/styles.css` | ERP theme, responsive + print/A4 rules |
| `assets/app.js` | Router, bilingual toggle, data rendering, real charts |
| `assets/data.js` | Generated data layer: 191 prospects, 45 Baltina items, 50 research citations, C1–C22, D1–D16, estimates, computed economics |
| `assets/fonts/` | Bebas Neue, Bareeda UI / Editorial / Ethiopic, Noto Sans Ethiopic |
| `build.py` | Inlines all assets into one portable HTML |
| `Bareeda-Shareholder-Portal-v2.html` | Single-file deep-build portal |
| `qa/Bareeda-Shareholder-Portal-v2-A4.pdf` | Full A4 PDF of every module (`?print=all`) |
| `qa/*.png` | EN/AM QA screenshots (overview, dashboard, unit economics, feasibility, investment, projections, products incl. Both tabs, peanut) |
| `RESEARCH_REGISTER.md` | Research agent's register (read-only, integrated) |
| `PROJECT_PROPOSAL.md`, `REMAINING_QUESTIONS.md` | Scope and open question log |

## Rebuild

```
python3 build.py
google-chrome --headless --no-sandbox --virtual-time-budget=20000 \
  --no-pdf-header-footer --print-to-pdf=qa/Bareeda-Shareholder-Portal-v2-A4.pdf \
  "file:///home/bareeda/bareeda-shareholder-portal-v2/Bareeda-Shareholder-Portal-v2.html?print=all"
```

## Still pending (do not invent)

Asset purchase year/cost/current value/photos (C1–C22, except ERP values and mitad cost); team names/pay/status/start dates (pop-up answers D1–D16); the 140-question peanut scope; reviewed FY2018 statement figures; local supplier quotes for the nine cultural SKUs; exact URLs for the 13 "fully linked" 50-resource items and classification of #15/#35/#37/#39; export market-share series and entry-gap numbers; video links/footage/Addis AI voice sample; five-year export series and Canada Baltina demand.
