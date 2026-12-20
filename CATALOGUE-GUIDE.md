# Business Catalogues — Demo Mode, Production Lock & Customisation Guide

> Written 2026-12-19. Records how the catalogue demo was built, how one catalogue
> (Dental) replaced another (Books & Stationery), and how the app was locked to a
> single customer-chosen design ("Classic") for the production look. All changes
> were **not committed to git** at the time of writing (per request) — review with
> `git status` before committing.

## 1. What exists today

Static pages under `src/main/resources/static/catalogue/` (served by Spring Boot
with no backend/controller changes):

| Page | Catalogue | Default design (demo mode) |
|------|-----------|----------------------------|
| `index.html` | Hub — links to all 7 catalogues + 6 design previews | — |
| `electronics.html` | Electronics & Gadgets (`ELE-001…006`) | Classic Grid |
| `fashion.html` | Fashion & Apparel (`FAS-001…006`) | Editorial Featured |
| `home-living.html` | Home & Living (`HOME-001…006`) | Gallery |
| `beauty.html` | Beauty & Wellness (`BEA-001…006`) | Minimal Soft |
| `sports.html` | Sports & Outdoors (`SPO-001…006`) | Dark Premium |
| `food.html` | Food & Grocery (`FOO-001…006`) | Price List |
| `dental.html` | Dental Care (`DEN-001…006`) — replaced Books & Stationery | Minimal Soft |

Each catalogue has **6 products** and can be shown in **6 web designs**:

| # | Design id (`?design=`) | Name | Look |
|---|------------------------|------|------|
| 1 | `classic` | Classic Grid | Clean 3-column cards |
| 2 | `editorial` | Editorial Featured | First item large, magazine style |
| 3 | `gallery` | Gallery | Big visuals, 2 columns |
| 4 | `minimal` | Minimal Soft | Calm, rounded, spacious |
| 5 | `dark` | Dark Premium | Dark background, orange accents |
| 6 | `price-list` | Price List | Compact rows, like a menu |

Key files:

- `catalogue.js` — **the only file you normally edit.** Holds `BUSINESS`
  (name, phone, WhatsApp, email, currency), `CATALOGUES` (all products),
  `DESIGNS`, `DEFAULT_DESIGN`, `FIXED_DESIGN`, and all rendering/filter/enquire logic.
- `catalogue.css` — themes (`body[data-theme=…]`) and layouts (`body[data-layout=…]`)
  that the 6 designs map to.
- `<catalogue>.html` — identical skeleton per page; only `data-category`, title,
  meta description and search placeholder differ. Products/nav are rendered by JS.
- `src/main/resources/templates/fragments/layout.html` — "Catalogues" link in the
  site header (`data-testid="nav-catalogue"`).
- `src/main/resources/templates/index.html` — home-page card listing the catalogues
  by name (update the names here by hand if you rename a catalogue).

## 2. How demo mode resolves the design

`resolveDesign(cat)` in `catalogue.js` picks the design in this order:

1. `FIXED_DESIGN` (production lock — see §3; currently `"classic"`)
2. `?design=<id>` URL parameter
3. Visitor's saved choice in `localStorage` (`catalogue-design`)
4. `DEFAULT_DESIGN[cat.id]`, falling back to `classic`

So in demo mode a customer can click any of the 6 design buttons at the top of a
catalogue page, and the choice is remembered across catalogues.

## 3. Production lock — what was done for the fixed "Classic" choice

Goal: customer picked **Classic**; production site must show Classic only —
no design buttons, and `?design=dark` links must not change it.
All changes are in `catalogue.js` only (no HTML/CSS edits), and are reversible.

**Step 1 — add the lock constant** just after `DEFAULT_DESIGN`:

```js
/* Production lock: when set, every catalogue is forced to this one design and
   the design switcher / hub preview are hidden. Set to null to demo all 6 again. */
const FIXED_DESIGN = "classic";
```

**Step 2 — make it win over URL param and saved choice**, first line inside `resolveDesign(cat)`:

```js
if (FIXED_DESIGN) return FIXED_DESIGN;
```

**Step 3 — hide the design buttons** on catalogue pages, first lines inside `renderDesignSwitcher()`:

```js
const picker = document.querySelector('[data-testid="design-switcher"]');
if (FIXED_DESIGN) { if (picker) picker.hidden = true; return; }
```

**Step 4 — hide the hub preview section**, first lines inside `renderDesignGrid()`:

```js
const section = document.querySelector('[data-testid="hub-designs"]');
if (FIXED_DESIGN) { if (section) section.hidden = true; return; }
```

To lock a **different** design later, just change the string in Step 1
(e.g. `"editorial"`, `"dark"`, …). To go back to demo mode, set it to `null`.

### Lock only one catalogue (optional variant)

Keep `FIXED_DESIGN = null` and instead add near it:

```js
const FIXED_BY_CATALOGUE = { dental: "classic" }; // per-catalogue locks
```

In `resolveDesign(cat)`, after the `FIXED_DESIGN` line:

```js
const fixedForCat = FIXED_BY_CATALOGUE[cat.id];
if (fixedForCat) return fixedForCat;
```

In `renderDesignSwitcher()`, hide the picker only on locked pages:

```js
const fixedHere = FIXED_DESIGN || FIXED_BY_CATALOGUE[document.body.dataset.category];
if (fixedHere) { if (picker) picker.hidden = true; return; }
```

(The hub preview section stays visible in this variant, which is useful if other
catalogues are still being demoed.)

### Verify the production look

```powershell
cd C:\cs_git\Java_Playwright
mvn spring-boot:run        # restart needed: static files are copied to target/classes at startup
```

Open `http://localhost:8080/catalogue/dental.html?design=dark` — it must still
show Classic. In the browser Console (F12):

```js
document.body.dataset.design                                   // "classic"
document.querySelectorAll('[data-testid="product-card"]').length // 6
document.querySelectorAll('[data-testid="design-btn"]').length   // 0 in production, 6 in demo
```

Also check the hub (`/catalogue/index.html`): 7 catalogue cards, no
"6 web designs" preview section. If an old design still shows, hard-refresh
(`Ctrl+F5`) and make sure the server was restarted after editing `catalogue.js`.
JS syntax check anytime: `node --check src/main/resources/static/catalogue/catalogue.js`.

## 4. Changing one catalogue into another type (the Dental steps — same for any catalogue)

Yes — the steps used to turn Books & Stationery into Dental are the generic
recipe for **any** catalogue (replace one, or add a new one the same way):

1. **Edit the catalogue block in `CATALOGUES`** in `catalogue.js` (search for the
   old catalogue's `id:`). Set `id`, `file`, `title`, `icon`, `blurb`, and the 6
   `products` (`sku`, `name`, `emoji`, `price`, optional `oldPrice`/`badge`,
   `rating`, `reviews`, `stock`, `desc`). Example SKU scheme: `DEN-001…006`.
   - Dental example that was applied: `id: "dental"`, `file: "dental.html"`,
     `title: "Dental Care"`, `icon: "🦷"`, products = Check-up & Cleaning ₹999,
     Teeth Whitening ₹4,999, Braces Consultation ₹999, Root Canal ₹5,999,
     Dental Implants ₹24,999, Kids Dentistry ₹799.
2. **Create/rename the page file:** copy the old catalogue's `.html`
   (e.g. `books-stationery.html` → `dental.html`) and change only:
   `data-category="<id>"` on `<body>` (**must match the JS `id`**), `<title>`,
   meta description, search placeholder example, and optionally the favicon
   colour (`fill='%23……'`). Delete the old file when replacing, so no orphan
   page remains; `grep` the old id to confirm no leftovers.
3. **Update `DEFAULT_DESIGN`:** rename/add the key, e.g. `dental: "minimal"`
   (only matters in demo mode; ignored while `FIXED_DESIGN` is set).
4. **Nothing else to wire up:** the hub cards and the per-page catalogue
   navigation are generated from `CATALOGUES` by JS. Only the home-page card
   text in `templates/index.html` lists names manually — update it if renaming.
5. **Restart the server and hard-refresh** (`Ctrl+F5`), then verify with the
   Console checks in §3 (`product-card` count = 6, `data-design` as expected).

To **add** a catalogue instead of replacing: keep the old block/file, add a new
block plus a copied `.html` as above — it automatically appears on the hub and
in every page's navigation (8 catalogues, each still with all 6 designs in demo mode).

## 5. Everyday edits

- **Business name / phone / WhatsApp / email / currency:** top `BUSINESS` object in `catalogue.js`.
- **Prices, names, descriptions:** the product lines in `CATALOGUES` (price is a plain number; `oldPrice` adds strike-through + % badge).
- **Add/remove a product:** add/remove a line in that catalogue's `products: [...]` (pages, hub "from ₹…" price and counts update automatically).
- **Run the app:** `mvn spring-boot:run` → http://localhost:8080/catalogue/index.html
  (JDK 21 required; stop the running instance first if port 8080 is busy).
