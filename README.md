# The Last Famine — website

A small, fast, four-page campaign website for **The Last Famine**, a flagship initiative to end famine in our lifetime.

Plain static **HTML + CSS + JavaScript**. No framework, no build step, no npm. Open `index.html` directly or serve the folder.

---

## Preview locally

**Easiest:** double-click `index.html` (it runs fine from `file://`).

**Recommended (matches production):**

```bash
cd the-last-famine
python3 -m http.server 8000
# then open http://localhost:8000
```

---

## Deploy

It's a static site — host it anywhere.

- **GitHub Pages** (current setup): push to the repo and enable Pages on the root of the `main` branch. Live at `https://lazarpopadic.github.io/the-last-famine/`.
- **Netlify / Vercel:** drag-and-drop the folder, or connect the repo. Zero config.

If you move to a custom domain, update the domain in three places:
- the `<link rel="canonical">` and `og:url` / `og:image` tags in each `.html` file,
- `sitemap.xml`,
- `robots.txt` (the `Sitemap:` line).

---

## File structure

```
the-last-famine/
├─ index.html            Home
├─ plan.html             The Plan (five pillars)
├─ about.html            About
├─ get-involved.html     Get Involved + Press Kit (#press-kit)
├─ fact-sheet.html       Printable one-page fact sheet
├─ robots.txt
├─ sitemap.xml
├─ README.md
└─ assets/
   ├─ css/styles.css     One shared stylesheet (design system)
   ├─ js/main.js         One shared script (nav, scroll-reveal, count-up, pillar accordion, share, copy-link)
   ├─ img/
   │  ├─ og-image.png    Social share image (1200×630)
   │  └─ og-image.html   Source for regenerating the PNG
   └─ downloads/
      ├─ The_Last_Famine_Manifesto.md
      ├─ The_Last_Famine_Manifesto.pdf
      ├─ The_Last_Famine_Fact_Sheet.pdf
      └─ manifesto-print.html   Source for regenerating the manifesto PDF
```

The header and footer markup is **duplicated** in each HTML file on purpose — there is no build step, and JS `fetch()` includes break on `file://`. If you edit the nav or footer, update all four pages.

---

## ⚠️ Placeholders still to fill in (TODO — needs from owner)

The site ships with clearly-marked placeholders. Search the codebase for each token and replace it.

| What | Current placeholder | Where to change |
|---|---|---|
| **Founder name** | `Founder name` | `about.html` (heading + bio), footer in all 4 pages, manifesto files |
| **Founder bio** | a one-line placeholder paragraph | `about.html` (the "Founder" section) |
| **Contact email** | `hello@thelastfamine.org` | footer + `get-involved.html` + `about.html` + fact sheet + manifesto |
| **Donate link** | `#donate` (non-functional anchor) | every "Donate" button — search `href="#donate"` |
| **Domain** | `https://lazarpopadic.github.io/the-last-famine` | canonical/OG tags, `sitemap.xml`, `robots.txt` |
| **Logo** | text wordmark "The Last Famine" | header in all 4 pages (no image needed) |

### About the Donate button (important)

The button just links out — **no payment is processed on this static site.** To make it work, point `href="#donate"` at a real platform:

- **Every.org**, **Donorbox**, **GoFundMe**, or a **Stripe Payment Link**.

⚠️ Accepting donations usually requires a **registered nonprofit or a fiscal sponsor**. Sort that out before going live — the chosen platform above typically handles the compliance side.

### About the Pledge (optional, later)

`get-involved.html` has a non-financial "I'm in" pledge that currently links to email. To turn it into a real signup form, drop an embed (Buttondown / Mailchimp / Tally / Google Form) at the clearly-commented spot in that file.

### About the manifesto

`assets/downloads/The_Last_Famine_Manifesto.md` (and the matching PDF) were **assembled from the campaign's fact-checked copy**. If you have a canonical manifesto, replace both files. To regenerate the PDF after editing `manifesto-print.html`:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless \
  --print-to-pdf=assets/downloads/The_Last_Famine_Manifesto.pdf \
  --no-pdf-header-footer assets/downloads/manifesto-print.html
```

---

## Design system — "Stark & data-driven"

The numbers do the talking. White space, minimal color, big confident type. Defined as CSS custom properties on `:root` in `assets/css/styles.css`.

- **Background** `#FFFFFF` · **Ink** `#0A0A0A` · **Secondary** `#6B7280` · **Hairlines** `#E5E7EB`
- **Accent (sparingly)** `#D81E1E` — the "scandal" numbers, the Donate button.
- **Positive (rarely)** `#0E7C5A` — solution/target figures.
- **Type:** Space Grotesk 700 (display + big stats), Inter 400/500/600 (body). Tabular figures on all stats.

**Motion.** Sections fade and rise into view on scroll (`[data-reveal]`), stat numbers count up, and the five pillars on The Plan are click-to-expand accordions (each opens *How it works*, *Methods that work*, and *What success looks like*). All of it respects `prefers-reduced-motion: reduce` — animations are skipped and content shows instantly. The reveal/count-up use a scroll + position check (not IntersectionObserver) so they fire reliably in every browser, and a tiny `<head>` failsafe guarantees content can never get stuck hidden if a script fails to load. Mobile nav is a vanilla-JS hamburger with correct ARIA.

---

## Statistics & sources

All figures are fact-checked and must stay as written. Do not invent new stats.

- Enough food for **10 billion+** (≈1.5× population) — *FAO*
- **~⅓** of food lost or wasted — *FAO*
- **700M+** hungry — *FAO, SOFI*
- **~45%** of under-5 deaths linked to malnutrition — *UNICEF*
- **~$40B/yr** to close the gap; **<1 week** of military spend (~$2.4T/yr) — *Ceres2030-range estimate; SIPRI*
- Return on anticipatory action as high as **7:1** — *anticipatory action research*
