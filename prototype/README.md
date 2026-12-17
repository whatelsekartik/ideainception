# TURBINE ZERO — Plate 15 study frontend

A small static frontend dedicated to the **Toroidal Vortex-Magnus Lens** research (Plate 15). The wider candidate archive — 175 records, rankings, prior art, simulations, decisions and baseline evidence — stays in the repository CSVs and `research/` files; it is intentionally not surfaced here.

## Preview

```bash
python3 -m http.server 4173 --bind 0.0.0.0
```

- Atlas: `/`
- Study: `/prototype/` — deep links `#overview`, `#magnus`

Plain HTML/CSS/ES modules; no build step. The study fetches `../TURBINE_ZERO_TOROIDAL_MAGNUS_EDITORIAL.md` over HTTP and renders it, so preview over HTTP rather than `file://`.

## Sections

- **Overview** — Vortex-Magnus landing: pure-SVG hero caricature (no raster images, no hotspots), headline stats, hand-set vs. real Cₚ chart, executive verdict, links into the study.
- **Plate 15 study** (`#magnus`) — five sub-views:
  1. **Caricature** — 10 clickable system parts with note/fix panels and the no-image SVG thought bubbles.
  2. **Physics lab** — animated torque-symmetry faces (uniform → 0.00 N·m, swirl → 0.00, converging → +5.00) plus the energy waterfall with live S/V sliders, fairing and passive-generator toggles.
  3. **Factor matrix** — 32 factor bubbles with direction/evidence filters and search, 8 caveat→fix flip cards, and the 1–5 impact grid.
  4. **Test plan** — six gated stages with success signals and kill criteria.
  5. **Article** — the full `TURBINE_ZERO_TOROIDAL_MAGNUS_EDITORIAL.md` rendered with a table of contents.

All study graphics are code-drawn (inline SVG/CSS) — zero images.

## Data

This frontend reads only the editorial Markdown. Research data lives in the repository: `TURBINE_ZERO_CANDIDATES.csv` (175 rows), `TURBINE_ZERO_PRIOR_ART.csv`, `TURBINE_ZERO_REJECTIONS.csv`, `research/*.csv` and the editorial/report `.md` files. `prototype/models.mjs`, `model-geometry.mjs` and `prototype/vendor/` remain as dormant research modules with their own tests; no route serves them anymore.

## Limits

Model-only evidence: no CFD/FSI and no patent/FTO opinion. The 2,162 W figure is a hand-typed claim, not a measurement.

## Tests

```bash
node --test tests/model.test.cjs tests/prototype.test.mjs tests/models.test.mjs tests/magnus.test.mjs
```
