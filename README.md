# Bareeda Shareholder & Investor Portal v2 — DEEP BUILD

**Status: deep build complete (26 November 2026).** The portal is a single-page, bilingual (English / አማርኛ) application built on the exact Bareeda ERP theme: navy `#0d2d42`, darker cream page `#e7dcc0`, gold `#bfa377`, gold-deep accent `#ba9025`, Bebas Neue, Bareeda UI, Noto Ethiopic, the concentric-ring ERP background and the bento dashboard. All 14 modules are present. The shareholder dashboard keeps the inherited demo sub-module structure exactly, restyled in the ERP theme and labelled **DEMO** (static presentation data; live ERP intended). Ownership names, share counts and percentages stay blank; the share price (ETB 1,500) is shown.

## Evidence discipline

Every figure is labelled **Actual**, **Plan**, **Estimate**, **Demo** or **PENDING**. Nothing is invented. Where an input is missing, the cell stays visibly pending. The research register (`RESEARCH_REGISTER.md`) is integrated: **VERIFIED** and **PARTIAL** findings are cited with their exact links; **ESTIMATE (planning placeholder)** prices carry a visible "no published local price — quote required" badge; **NOT PUBLICLY VERIFIABLE** cells are shown as pending and are never charted; generic 50-resource items retain "source family — exact document pending" and items #15/#35/#37/#39 remain "status unknown — pending management classification".

## What is built

- **Overview bento** — daily/monthly gross revenue (Plan ETB 50,400 / 1,512,000 at 1,200 × 42), share price, and navigation to every module.
- **Shareholder dashboard** — exact inherited sub-pages (10), four stat cards, financial chart, shareholding card, operations cards, reports table, announcements; governance, audit, compliance calendar and document register folded in; **Governance & Risk tab removed**.
- **Company & assets** — C1–C23 register (C22 removed; C23 four-tyre metal cart shelf added) with entered Qty / Cost / Current value / Photo; register purchase cost ETB 3,054,000 and current value ETB 3,292,000 (machinery/equipment ETB 2,552,000 excl C20/C21; office C20 ETB 240,000; ERP C21 ETB 500,000). ERP software current value and recorded cost are both ETB 500,000. All assets owned except the rented warehouse. Machinery bought without receipts is at management current value for a planned in-kind capital contribution this year under the owner's name; formal capitalisation pending, no depreciation applied.
- **Financial position / Page 00** — current-value basis from the asset register: total assets ETB 3,768,178.40, liabilities ETB 20,424.52, equity ETB 3,747,753.88. Reviewed FY2018 E.C. accounts remain the Actual evidence base; in-kind capitalisation pending; no invented values.
- **Unit economics** — ERP recipe (151.9 g teff, 2.44 g fenugreek, 244.5 ml water, 253 g baked, ≤2% waste), white/red rates 176.88/149.26 ETB/kg, confirmed prices, contribution, break-even, sensitivity, capacity arithmetic (6 available mitads × 22 × 8 = 1,056/day; 1,200 needs ~9.1 h) and a second "Result · white teff anchor" card for the 6-month Plan target of 5,000/day cumulative: revenue 6,300,000 ETB/month, EBITDA 1,675,500, net 1,172,850 after 30% tax, with the ~38 h per mitad capacity gap flagged and extra mitad labour/depreciation excluded. 3-phase power available.
- **Feasibility** — three separated businesses, each ending with Ethiopian research basis from the 50 supplied resources; ECAE claim labelled management research, verification pending; dried-fruit post-harvest loss and export opportunity from VERIFIED FAO / Teferra / WUR findings, with INFERENCE clearly marked.
- **Investment required** — Immediate split into **1a Redline Immediate** (solid red, ⚠, **survival at current 1,200 pcs/day capacity**; sustains ~1.512M ETB/month sales at current output, no 1,200→2,400 growth claim) and **1b Second Immediate** (faded red, ⚠, **1,200 → 5,000 pcs/day**, +3,800/day, +4.788M ETB/month). **Redline (final revision)**: WC **1,342,079 ETB** — teff-only stock (white 24.61 qt × [14,000 Shewa + 1,300 freight] = 376,499; red 5 qt × [12,500 + 1,300] = 69,000; ≈27 days at the 10% red share), 3 months fixed ops 506,580 (ERP labour 144,860 + utilities 15,000 + other 9,000 per month ×3; factory rent prepaid), POS shop rent 120,000 (20,000 × 6), force rental 270,000 (3,000 × 90 days / 3 months), with fenugreek left aside and ERP planMaterial 29.59 retained for the 5,000/day plan. Management-supplied Shewa prices; Dire Dawa 165 ETB/kg comparison shows +1.82 ETB per white injera. Plus marketing 50k, bikes 3×40k, meter 12→24 kW ~50k, with **5%** on all listed costed lines → **1,640,183 ETB**; framed strictly as survival/support for current 1,200 pcs/day operations (no extra mitads required at current capacity). **Second**: needs 12 pans total vs 6 now → **+2 mitad tables (120k)** + 3% plus desktop/printer 100k, scooter 300k, three-wheel purchase 1.3M (rental noted) → **1,823,600 ETB**. Scenarios for 5,000/day shown. 6-month lists certs + 20 kW generator pending; later/peanut PENDING.
- **Financial projection** — injera current (1,200/day), 6-month injera Plan (5,000/day cumulative), cultural/Baltina/dried/catering (volumes pending), peanut Estimate · best case (16,800,000 ETB/month) and a combined card totalling only quantified components: **24,612,000 ETB/month**.
- **Products & pipeline** — four operating SKUs with confirmed prices; category headings (Cultural bread products, Baltinas, Dried fruits, Catering); Amharic names inside each product card; 37 Baltina items moved into the Next 6 months tab; 7 dried-fruit SKUs; 22 catering packages from the supplied list; 5 peanut SKUs in a "Strategic product" sub-tab. Every product card has an **Upload / Change photo** control with a small **Remove** button; uploads are canvas-compressed and stored in their own versioned localStorage key (`bareeda-product-photos-v1`) so the data-entry records cannot be corrupted. Aja teqorach dabo ships with a built-in photo; other cards show a placeholder until a photo is attached.
- **Customers & prospects** — all **192** ERP prospects retained (including placeholder/test rows), name and location only; all rows marked "not contacted — to be contacted" except **Adotena (PR-0192)**, shown as "wants to work with us · 100 pcs/day order". A sample-outbound callout under the channel graph reports **40% of sampled prospects want to work with us**.
- **Team** — D1–D16 ERP roles, multi-role note, no photos; names/pay/status/start pending.
- **Export** — Djibouti, Somaliland, Canada (lead — management recommendation), USA and others; verified entry requirements and demand from the research register; Ethiopia export fragments by product kept as separate labelled data points; unverifiable market-share cells pending and not charted.
- **Video reference** — ERP demo-only card (Demo badge, no live accounts), 1-minute Amharic Addis AI voiceover card with six-step walkthrough, four same-business-model reference cards with links pending and no competitor names.
- **Peanut tab** — final strategic tab with an **Estimate · best case** built from the supplied ranges: 1,000 kg unshelled raw/day at 300 ETB/kg (lower end of 300–500), research-based 70% shelling yield (NIFTEM), 700 kg kernels at 800 ETB/kg (upper end of 600–800), 60,000/day production cost (assumed 20% of raw cost), gross contribution 200,000/day = 6,000,000/month = 72,000,000/year; prices are management-supplied with no written quote, volume is illustrative and sell-through unvalidated, and the result excludes labour, rent, packaging, transport, wastage, testing, fixed costs and tax. Consumption evidence strip (Jigjiga khat, Halawa in Babile/Dire Dawa/Haramaya/Harar/Jijiga, peanut butter small/urban) with VERIFIED/PARTIAL/NOT PUBLICLY VERIFIABLE labels and no market-size number.

## Files

| File | Purpose |
|---|---|
| `index.html` | Editable SPA source (deep build) |
| `assets/styles.css` | ERP theme, responsive + print/A4 rules |
| `assets/app.js` | Router, bilingual toggle, data rendering, real charts |
| `assets/data.js` | Generated data layer: 192 prospects (incl. Adotena PR-0192), 37 Baltina items, 50 research citations, C1–C23 (C22 removed), D1–D16, estimates, computed economics |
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

Asset purchase year/cost/current value/photos (C1–C23, C22 removed — all register values entered from Data entry); team names/pay/status/start dates (pop-up answers D1–D16); the 140-question peanut scope; reviewed FY2018 statement figures; local supplier quotes for the nine cultural SKUs; exact URLs for the 13 "fully linked" 50-resource items and classification of #15/#35/#37/#39; export market-share series and entry-gap numbers; video links/footage/Addis AI voice sample; five-year export series and Canada Baltina demand.
