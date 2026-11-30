# Bareeda Shareholder & Investor Portal — Full Project Proposal

**Prepared:** 26 November 2026
**Status:** Deep build completed 26 November 2026 from the confirmed answers A1–A20, B1, B2, B3, B8 and the integrated `RESEARCH_REGISTER.md`. The SPA, single-file HTML, full A4 PDF and EN/AM QA screenshots are in this folder. Figures that remain unanswered are shown as clearly labelled pending placeholders.
**Client:** Bareeda Injera and Foods, trade name of Dire Nuts Agro Processing Trading PLC, TIN 0106296922, Dire Dawa, Ethiopia.

---

## 1. Executive summary

This project replaces an inherited fictional shareholder demo with a real, evidence-labelled, bilingual (English/Amharic) investor portal built on the actual Bareeda ERP theme. The portal must do three things:

1. **Inform** shareholders and prospective investors with accurate company position, asset register, financials, unit economics, product pipeline, export plan and three-tier investment case.
2. **Impress** through a card-based bento dashboard and the exact sub-module structure of the inherited demo — but with Bareeda branding and no sample figures.
3. **Remain honest**: every figure is tagged Actual, Plan or Estimate; every missing input is shown as pending; nothing is invented.

The build is staged. Stage 1 (UI framework) is complete. Stage 2 (deep build) begins only after the open questions in section 11 are answered.

---

## 2. Scope and module architecture

### 2.1 Shell

- Single-page application, hash routing, no runtime dependencies.
- Sidebar navigation with five groups: **Investment case**, **Operations**, **Growth**, **Strategic (after 2 years)**.
- English/Amharic toggle with `?lang=am` direct link; Noto Sans Ethiopic typography.
- Bento dashboard on Overview; every card navigates to its module.
- ERP theme: navy `#0d2d42`, cream `#f4ede0`, gold `#bfa377`, Bebas Neue display, Bareeda UI, Playfair editorial, concentric-ring background watermark.
- Print stylesheet and a single inlined portable HTML build.

### 2.2 Modules

| Module | Purpose |
|---|---|
| **Overview** | Bento dashboard: full shareholder dashboard card, daily/monthly gross revenue, company & assets, unit economics, feasibility, investment, products, projections, customers, team, export, video reference, peanut. |
| **Shareholder dashboard** | Exact inherited demo sub-modules in ERP theme: workspace sidebar (10 sub-pages), topbar, welcome + period, four stat cards, financial-performance chart + shareholding card, three operations cards, reports table + announcements, nine detail sub-pages. Share price **ETB 1,500 per share**; ownership fields blank. Governance, audit, compliance calendar and document register folded in. |
| **Company & assets** | Legal identity plus full machinery register (Qty / Cost / Current value / Photo), photo placeholders, ERP software asset. |
| **Financial position** | Reviewed FY2018 E.C. accounts as Actual; balance sheet revised with registered asset values and depreciation under Ethiopian law. |
| **Unit economics** | Live model at 1,200/day: teff price, recipe, labour, rent, utilities, overhead, price by product, break-even, sensitivity, correction note over the old 600/day model. |
| **Feasibility summary** | Three separated businesses (injera, 6-month products, peanut), each ending with Ethiopian feasibility studies and research references. |
| **Investment required** | Three categories: immediate injera, after-6-months products, strategic peanut. Line items carry quantity, unit cost, supplier, timing and cost saving. |
| **Financial projection** | Four views: injera only, Baltena/Dabo/dried fruit, peanut, and a combined strategic profitability card. |
| **Products & pipeline** | Operating now vs next 6 months; HD image placeholders; category/type/price; 37-item Baltina price list; cultural bread list; catering; dried fruits. |
| **Customers & prospects** | Categorised: injera, Dabo/Baltena/dried food, peanut. Verified Dire Dawa prospects listed by name and location only. |
| **Team & employees** | No photos; roles from ERP including multi-role assignments; structured questionnaire to collect names. |
| **Export** | Djibouti, Somaliland, Canada, USA and others; Ethiopia's market share (last 5 years, current, forecast) and our entry gap, cited from public sources. |
| **Video reference & ERP demo** | ERP demo-only video card; Amharic voiceover card (Addis AI, 1 minute); same-business-model reference video cards and register; all links pending. |
| **Peanut processing** | Final tab, strategic after 2 years. Separate investment, feasibility, projection and customer segment. Pending 140-question scope. |

---

## 3. Confirmed data foundation

### 3.1 Production and pricing (from your answers)

| Input | Value |
|---|---|
| Current output | 1,200 pieces/day (trial launch ~50 pieces/day actual) |
| Baking tables | 2 tables × 3 pans = 6 pans; one additional table to reach 2,200/day |
| Output per pan | 22 pieces/hour |
| Operating days | 30 per month |
| Waste allowance | 2% maximum |
| Teff price | ERP rates confirmed: 176.88 ETB/kg white, 149.26 ETB/kg red; flat 170 ETB/kg discarded (B8) |
| Packaging | 1 ETB **per piece** (B6/b8) |
| Distribution | 1 ETB **per piece** (B6/b8) |
| Fenugreek | 200 ETB/kg |
| Water | 1 ETB/litre |
| Standard 8h capacity | 6 × 22 × 8 = 1,056 pcs/day; 1,200 needs ~9.1 h (standard + overtime) |
| 2,200 target | 9 × 22 × 8 = 1,584; ~11.1 h or higher yield required — flagged in UI |
| Labour | 120,000 ETB/month |
| Factory rent | 42,000 ETB/month |
| Electricity + water | 500 ETB/day = 15,000 ETB/month |
| Other operating costs | 300 ETB/day = 9,000 ETB/month |
| White Teff 4 pieces | 168 ETB → 42.00 ETB/piece |
| Red Teff 4 pieces | 160 ETB → 40.00 ETB/piece |
| Family 12 pieces | 504 ETB → 42.00 ETB/piece |
| HORECA 50 pieces | 2,100 ETB → 42.00 ETB/piece |
| Old 600/day model | Deleted |

### 3.2 ERP recipe evidence (read-only, for reconciliation)

| Component | ERP quantity per injera | ERP rate |
|---|---:|---:|
| Primary teff | 137.872 g | 176.88 ETB/kg white; 149.26 red |
| Teff starter | 14.035 g | same |
| Fenugreek | 2.44 g | — |
| Primary water | 166.85 ml | 1 ETB/litre |
| Secondary water | 22.931 ml | 1 ETB/litre |
| Absit water | 28.252 ml | 1 ETB/litre |
| Starter water | 26.482 ml | 1 ETB/litre |

Total teff input 151.9 g; total water 244.5 ml. This must be reconciled with your 143.3 g / 253 g figures before the model is locked.

### 3.3 Assets and capital

- ERP software current value and recorded cost both **500,000 ETB** (Data entry register, C21).
- All machinery owned; warehouse is rented and rent paid yearly.
- Fixed assets to be registered one-by-one with cost, year, current value and photo.
- Share price: **ETB 1,500 per share**; shareholder identities and percentages remain blank.
- Registered capital ETB 3.70M vs paid-in ETB 650,000 — diligence gap retained and flagged.

### 3.4 Immediate investment lines

| Line | Data supplied | Saving logic |
|---|---|---|
| Additional mitad table | 60,000 ETB (pans included? pending) | Raises capacity 1,200 → 2,200/day; lowers fixed cost per piece |
| Delivery bikes | 3 units × 40,000 ETB; rider 6,000 ETB/month each | Replaces 50–100 ETB per delivery; avg 100 orders/day |
| Electric Safi cargo three-wheel | 1,300,000 ETB | Avoids 3,000 ETB/day × 30 days = 90,000 ETB/month rental; electricity 20 ETB/day; driver 8,000 ETB/month; 10-year life, 50% resale |
| Marketing | 50,000 ETB/month, all channels, 1,900 followers (interpretation pending) | Wider reach, social media, outbound after launch |
| Contingency | 3% | — |

### 3.5 Products

- **Operating now:** White Teff, Red Teff, Family, HORECA (prices above). All other lines are *not started* — company in establishment stage.
- **Next 6 months:** አጃ ተቆራጭ ዳቦ, ገብስ ተቆራጭ ዳቦ, ጤፍ ተቆራጭ ዳቦ, ጥቁር ስንዴ, የህብስት ዳቦ, ሙልሙል, ልዩ ሙልሙል, የ አጃ ዳቦ 2 ኪሎ, ቆጮ ቀይ ዝርግ, ተቆራጭ አነባበሮ, አንባሻ, የደረቀ ፍሩት, plus catering. Pack and price to be researched; local and export prices shown separately.
- **Baltina:** 37 items with proposed price ranges supplied. Display format (range vs midpoint) pending. Brand/market-volatility notes retained as caveats, not claims.
- **Dried fruit:** deep research required on best export fruits, post-harvest loss from absent cold rooms and vehicles, and export opportunity.

---

## 4. Financial model design

### 4.1 Unit economics at 1,200/day

`Material cost per piece = teff kg × 170 + fenugreek kg × 200 + water litres × 1 + packaging + distribution`
`Monthly fixed cost = labour 120,000 + rent 42,000 + utilities 15,000 + other 9,000 + depreciation (after asset register)`
`EBITDA = pieces × days × (price − material) − fixed cost`
`Break-even pieces/day = fixed cost ÷ (days × contribution per piece)`

All downstream cards — daily gross, monthly gross, break-even, sensitivity, projections — read from this one model. Two staffing views: as-costed and fully staffed.

### 4.2 Revenue views (Q41)

1. **Injera only** — local and export prices separate.
2. **Baltena + Dabo + dried fruit** — separate revenue and margin.
3. **Peanut** — separate, strategic.
4. **Combined strategic card** — all businesses, with peanut shown as pending until scoped.

Channel mix for injera: HORECA / retail / home delivery at equal share (Q42), overridden by actual data if supplied later.

### 4.3 Investment and payback

Each line: quantity × unit cost, supplier, timing, mandatory gate and saving. Category subtotals plus contingency (5% for Redline, 3% for Second). Payback computed from incremental cash flow, not from revenue.

### 4.4 Evidence labelling

- **Actual** — reviewed FY2018 E.C. accounts, legal identifiers.
- **Plan** — the 1,200/day model and 2,200 expansion.
- **Estimate** — investment lines, 6-month products, export share, peanut, research-derived figures.
- **Demo** — ERP video screens and static presentation snapshots.

---

## 5. Research workstream

| Topic | Requirement |
|---|---|
| Injera feasibility | Compile and cite the 50 study references you supplied; actual URLs/PDFs required before citation. |
| Dire Dawa / Harar / Harerge | Market studies, injera demand, and peanut consumption with qhat and sweets/halawa — deep research. |
| ECAE claim | 34 registered injera bakers in Dire Dawa, none with ECAE product-purity certificate — treat as management research, label verification status. |
| Export | Ethiopia's exports by product for last 5 years, current year and forecast; Canada demand and marketing/sales channels; destination countries. |
| Dried fruit | Best export fruits, post-harvest loss from missing cold rooms/vehicles, export opportunity, estimated prices. |
| Baltina products | Pack and price research; category structure per your 37-item list. |
| Peanut | 140-question scope (mostly outstanding). |

Research outputs go into the feasibility page as "research basis", each with a source label. No study finding is paraphrased as fact without a source.

---

## 6. Video workstream

- **ERP demo video:** 1-minute walkthrough of order → production → fermentation → inventory → sales → finance → shareholder dashboard.
- **Narration:** Amharic voice, **Addis AI** specified by management; script, voice sample and final video pending.
- **Display:** demo-only badge on every ERP screen; static presentation data labelled Demo, not live accounts.
- **Reference videos:** same-business-model awareness cards; links and sources pending; no competitor names, no endorsement implied.

---

## 7. Deliverables

1. `index.html` + `assets/` — editable SPA source (v2).
2. `Bareeda-Shareholder-Portal-v2-Framework.html` — current single-file framework.
3. Deep-build single-file portal with all real figures.
4. Full A4 PDF of all modules.
5. `PROJECT_PROPOSAL.md` — this document.
6. Rewritten `REPORT.md` / PDF — deep SWOT of the demo and business, standards assessment, three-category financials, research register, 30/60/90-day plan.
7. Asset, product, customer and assumption registers as appendix tables in the report.

---

## 8. Implementation sequence (after approval)

1. Resolve the 20 ambiguities in section 11.
2. Register machinery and assign values; run the one-by-one asset questionnaire.
3. Lock the recipe and cost model at 1,200/day; reconcile ERP vs stated weights and prices.
4. Compute immediate investment lines and savings.
5. Research 6-month products, Baltina packs/prices, dried fruit export, and export markets.
6. Build the three projection views and combined card.
7. Collect team and customer data from ERP; populate without photos.
8. Run the peanut 140-question scope; build its separate tab.
9. Populate shareholder dashboard with share price and blank ownership.
10. Load video placeholders and research citations.
11. Regenerate single file, PDF and report; QA in EN and AM, desktop and mobile.

---

## 9. Risks and controls

| Risk | Control |
|---|---|
| Unverified claims (ECAE, market share, study findings) | Label as management view or cite source; never present as fact without evidence. |
| Fictional demo data leaking back | All sample names/figures removed; framework banner until deep build. |
| Wrong recipe or weight | Dual source shown (ERP vs management) until confirmed. |
| Asset values missing | Placeholder rows, no invented book values. |
| Peanut numbers entering operating case | Isolated final tab; combined card marks peanut pending. |
| ERP screens mistaken for live accounts | "Demo · sample data" badge on every video and snapshot. |
| Ownership fabricated | Share price shown; names and percentages blank. |

---

## 10. What I need to start

Answers to the 20 ambiguities listed above, then the machinery questionnaire, then the peanut scope. Until then I will not change any figures in the portal.

---

*This proposal is a plan, not a projection. No financial figure in it should be presented to an investor as final.*
