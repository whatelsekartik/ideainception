# TURBINE ZERO — final research report

**Branch:** `arena/b6232a74-ideainception`

**Base:** `4c6b25627527ecc8d634b72b44e90826a792f8db`

**Report date:** 2026-12-15 UTC

**Status:** Research artifacts and independent reduced-order simulation complete; physical validation, legal novelty/freedom-to-operate and a literal 10-hour elapsed campaign are not claimed.

This is the final report, distinct from the pre-existing partial `TURBINE_ZERO.md`. The application was not edited during this mission. Its pre-existing tracked changes remain untouched; the original and session-start snapshots are archived separately.

## 1. Executive conclusion

- The baseline simulator is an algebraic, hand-assumed-Cp application, not a fluid solver. `Cp` is an input, so the app's rankings are not physical performance evidence.
- The research archive contains **180 raw brainstorm rows**, **175 curated `TZ-001`–`TZ-175` records** and **5 explicitly archived raw rows**. Of the 175 curated records, **153 are proposal/shortlist records**, **18 are known reference controls**, and **4 are rejected wind-only concepts**. The 25 expansion rows replace generic raw variants with explicit geometry/mechanism records and retain raw-ID traceability. This is not a claim of 175 independently novel inventions.
- The prior-art key contains **49 rows: 30 patents, 15 papers, 1 defensive publication, 1 thesis, 1 technical report and 1 company profile**. Every curated candidate has explicit prior-art keys; every rejection/archival decision has a reason.
- A separate solver campaign ran **6 candidates plus an ideal Betz control across 6 scenarios** (42 rows), with 24 timestep-convergence rows, 24 sensitivity rows and 18 panel-grid rows. It is independent of the browser model and reports capture-area and 10 m² envelope Cp separately.
- **Recommended bench candidates:** TZ-002 (diaphragm pump) and TZ-004 (pendulum cam), subject to prior-art and wind-tunnel validation. **Hold TZ-001** under the assumed passive valve cost: it did not switch and its residual output is negligible. **TZ-005 and TZ-025 are model/reference controls, not novelty winners.**
- No CFD/FSI, measured wind, prototype, patent claim chart, legal status opinion, commercial power guarantee or literal 10-hour wall-clock campaign is claimed.

## 2. Baseline preservation and audit

The untouched HEAD and session-start files were copied under `research/baseline/`, with SHA-256 hashes, patch, reproducible Node runner, CSV/JSON, Chromium screenshots/logs and a formal audit. The HEAD HTML hash is `a787b8591545e44921b746f4006dca45ccb8fd1daf16e8036399b28ca9cddcf1`; the session-start HTML hash is `bf8ec3e4c4ba7d3e359010a5fba00fa0fb362525947b92cb20df2be05ae6cda5`.

| Snapshot | Scenario | Rank #1 | Wind W | PV W | Total W | Total AEP kWh/yr |
|---|---|---|---:|---:|---:|---:|
| Original (15 archetypes) | 8.5 m/s, 12% TI | Plate 15, rejected reference | 2,162.224 | 115 | 2,277.224 | 24,495.014 |
| Session start (16 archetypes) | 8.5 m/s, 12% TI | Plate 16 AeroLens | 2,024.571 | 183.6 | 2,208.171 | 25,736.242 |
| Original | 15 m/s, 5% TI | Plate 15, rejected reference | 6,565.139 | 115 | 6,680.139 | 40,455.864 |
| Session start | 15 m/s, 5% TI | Plate 16 AeroLens | 7,621.020 | 183.6 | 7,804.620 | 43,270.196 |

The browser model uses `ρ=1.225 kg/m³`, `A_REF=10 m²`, `R_EQ≈1.784 m`, a hand-set `cpPeak` per archetype, turbulence/ramp/rated roll-off formulas, and a Weibull midpoint integration to 30 m/s. It has no mesh, boundary conditions, pressure/velocity field, force/torque balance, Navier–Stokes, BEM, potential-flow, or coupled FSI solver. Streamlines and moving parts are procedural visuals. AeroLens's `Cp=.593×.95×.97×.99=.540985005` and PV `6×180×.20×.85=183.6 W` are explicit assumptions, not physical outputs. Plate 15's `Cp=.576` is hand-set and omits cylinder spin/carousel drive losses.

Validation: `node --test tests/model.test.cjs` passed 5/5, including 4,681 slider combinations; Chromium desktop/mobile runs are preserved; `git diff --check` passed. The full baseline audit is `research/baseline/AUDIT.md`.

## 3. Prior-art investigation

The key is `TURBINE_ZERO_PRIOR_ART.csv`; the rationale is `research/PRIOR_ART_AUDIT.md`. Patent jurisdictions include 21 US, 2 EP, 1 GB, 1 ES and 5 PCT records (US, Turkey, Europe and Tunisia). Scholarly sources span China, Japan, the US, Canada, France, the UK, the Netherlands and Lebanon, among others. This is targeted global coverage, not exhaustive or a legal opinion.

Key consequences:

- **Plate 15:** direct Magnus/Flettner VAWT overlap in P01/P05/P06/P26; rejected as a reference, not an invention.
- **TZ-004:** cam, follower, flywheel and one-way clutch overlap P33; a distinct passive pitch-reversal experiment is only a proposal.
- **TZ-005:** fully passive foil, pitch/heave limiters and end-stop reversal overlap P08/P09/P36/P37; reference control only. Reported water efficiencies are not wind validation.
- **TZ-001/TZ-002:** pressure capture, diaphragms, check valves and hydraulic motors overlap P12/P21/P29/P31; P32 is an adjacent 2026 defensive disclosure for liquid-inertial sail rectification.
- **TZ-011/Plate 16:** plenum/suction/internal turbine and DAWT overlap P03/P30; AeroLens remains a pre-existing concept target, not a new architecture.
- **Known controls:** Tesla disk/valve P22/P23/P40/P47; kite ground reel P45; roof crossflow/funnel P46; ram-air/vortex P48; flutter/electret/piezo/tribo P04/P13–P18/P39/P43.

Evidence caveats: P35's exact page date is unverified (qualified 2005 year); P16's additional affiliations are not fully transcribed; P45 combines direct patent metadata with a search excerpt; P31's Betz-exemption assertion is unverified. Publication, withdrawal, abandonment or expiry is not freedom-to-operate clearance. No claim chart or independent legal novelty opinion is provided.

## 4. Candidate generation, curation and rejection

The raw 180-entry brainstorm is preserved in `research/candidates.tsv`. `research/expansions.tsv` records 25 explicit geometry/mechanism expansions; `research/build_campaign.py` produces the curated CSVs and preserves raw IDs. The five raw rows excluded from the curated set are:

| Raw ID | Decision | Reason |
|---|---|---|
| RAW-090 | archived near-duplicate | Compliant nozzle is a pressure/component variant, not a separate curated concept. |
| RAW-098 | archived near-duplicate | Roof-ridge pressure splitter duplicates other pressure-bridge geometry. |
| RAW-099 | archived near-duplicate | Building-wake collector duplicates other wake-pressure collection geometry. |
| RAW-164 | rejected, non-wind input | Condensation/phase-change cycle requires an external heat/phase input. |
| RAW-165 | rejected, non-wind input | Phase-change piston requires an external thermal input. |

Four curated concepts are explicitly rejected: TZ-158 electrocaloric cycle, TZ-159 thermoelectric airflow gradient, TZ-160 evaporative cooling generator and TZ-165 Hall-effect flow-sensor generator. Plate 15 is separately logged as a rejected reference; Plate 16 is logged as a pre-existing baseline concept. The rejection/decision log has **182 rows**: 175 curated, 5 raw archival decisions and 2 app plates.

Every curated candidate includes a unique `TZ` ID, raw ID, geometry, mechanism, risk, experiment, prior-art IDs, status, novelty disclaimer and seven scores. The 175 names are unique; that does not establish independent novelty or eliminate broad family overlap.

## 5. Full scoring and subjective ranking

Weights are originality 25%, feasibility 20%, manufacturability 15%, reliability 15%, flexibility 10%, cost 10% and safety 5%. Scores are 0–100 and subjective. `TURBINE_ZERO_RANKING.csv` contains all 175 rows; `rank_all` includes references/rejects and `rank_proposal` excludes them (153 proposal ranks).

| Rank (all/proposal) | ID | Candidate | Score | Status |
|---:|---|---|---:|---|
| 1 / 1 | TZ-002 | Twin-chamber pressure-differential diaphragm pump | 68.10 | shortlist |
| 2 / 2 | TZ-001 | Wind-pressure inertial U-column rectifier | 67.15 | shortlist; simulation hold |
| 3 / 3 | TZ-003 | Wake-pressure tap combiner with compliant delay cells | 61.85 | shortlist |
| 4 / 4 | TZ-025 | Opposed-sail carousel with hydraulic ground pump | 60.40 | proposal; model control |
| 5 / 5 | TZ-004 | Passive pitch-reversal cam on a wind pendulum | 60.35 | shortlist |
| 6 / 6 | TZ-014 | Gust-pressure ratchet accumulator | 60.15 | proposal |
| 7 / 7 | TZ-013 | Wind-driven counter-phase diaphragm bridge | 59.25 | proposal |
| 8 / 8 | TZ-020 | Pressure-fed bellows with counterweight reset | 58.85 | proposal |

This ranking is not a physical power ranking. The initial shortlist was retained for traceability; simulation gates are reported separately below.

## 6. Independent solver campaign

`research/simulation/` is separate from `index.html`. It contains a lumped RK4 mechanical solver, a synthetic wake/orifice model, an ideal actuator-disk reference and a 2-D flat-plate vortex-panel reference. It does not use browser Cp values. The primary run is 120 s, 20 s burn-in, `dt=.0025 s`; six scenarios are 8.5 m/s/12% TI, 15 m/s/5%, 0 m/s/12%, 3 m/s/20%, 8.5 m/s/0% and 15 m/s/0%. The 100 s averaging window is an integer period of the deterministic synthetic gust frequencies. The synthetic gusts are not measured wind.

| Simulation rank at default | ID | Default net W | High net W | Capture Cp at default | Envelope Cp at default | Gate |
|---:|---|---:|---:|---:|---:|---|
| 1 | TZ-005 | 33.776 | 98.908 | 0.04490 | 0.00898 | reference only; direct prior art; prescribed pitch/limiters |
| 2 | TZ-025 | 21.462 | 109.335 | 0.02853 | 0.00571 | model-only; opposed sails/hydraulics have prior art |
| 3 | TZ-004 | 7.897 | 23.234 | 0.01500 | 0.00210 | model-only; validate cam and torque |
| 4 | TZ-002 | 6.750 | 30.815 | 0.01282 | 0.00179 | model-only; validate diaphragm and valve losses |
| 5 | TZ-003 | 0.181 | 1.833 | 0.00080 | 0.000048 | model-only; synthetic wake phase/coherence |
| 6 | TZ-001 | 4.09×10⁻⁷ | 1.18×10⁻⁶ | ~0 | ~0 | hold: no switch under baseline 0.002 J cost |

All six candidates produce exactly zero at zero wind. The ideal Betz control is 2,229.046 W at 8.5 m/s and 12,250 W at 15 m/s over 10 m² (`Cp=16/27`); it is theory, not a candidate or measured turbine. The simulation ranking is by default net power, not a global physical rank for 175 concepts. TZ-025 exceeds TZ-005 at high wind in this rough model, but that is not a winner or novelty claim.

Energy accounting is explicit: `wind_work − PTO − damping − stop loss − switch loss − storage rate = residual`. Switch losses are paid from kinetic energy; if insufficient, the passive switch does not fire. Conversion loss is reported separately. The maximum absolute primary residual is **0.004456 W**. The primary dt `.0025` differs from the finest dt `.00125` by at most **0.0064%** in net power among the tested candidates (TZ-003). Storage-rate changes are retained, not hidden. The 2-D panel reference's no-penetration residual is below `1.1×10⁻¹⁵`; at 5° the lift coefficient is `0.547615682`, matching `2π sin(5°)` to numerical precision. The integrated circulation L2 error decreases from 0.10309 at 8 panels to 0.08143 at 256. This is potential flow, not CFD.

## 7. Recommendations and limits

1. **TZ-002:** bench-test the linked diaphragms, passive valve/port switching, cracking pressure and swept volume. The model prescribes port switching and 75% conversion; no fluid field or valve dynamics were solved.
2. **TZ-004:** instrument pivot torque, cam work, end-stop loss and generator output. P33 is direct family overlap; do not claim novelty for a cam/one-way clutch alone.
3. **TZ-003:** only advance if synchronized wake-pressure taps show usable phase/coherence and a net pressure-flow budget after leakage and cracking losses.
4. **TZ-001:** hold under the assumed 0.002 J valve cost. The model shows no sustained rectification; the tiny residual is not a useful power claim. A lower-cost valve sensitivity is recorded, but it is not validated.
5. **TZ-005/TZ-025:** retain as reference/model controls, not novelty winners. The foil model prescribes pitch and end-stop reversal; the carousel model prescribes feathering and hydraulic conversion.
6. **Plate 15:** retain as a rejected reference. **Plate 16:** retain as a pre-existing concept target. Do not promote either as a new turbine architecture or physical solver result.
7. Before any patent or prototype claim: add measured pressure/flow/torque data, close spin/valve/return losses, define capture and envelope areas, perform CFD/FSI where relevant, and obtain a claim chart and legal review.

## 8. Artifacts and reproduction

| Artifact | Contents |
|---|---|
| `TURBINE_ZERO_CANDIDATES.csv` | 175 curated candidates; geometry, mechanism, risk, experiment, prior IDs, scores and decisions |
| `TURBINE_ZERO_PRIOR_ART.csv` | 49 prior-art rows with metadata, evidence and URLs |
| `TURBINE_ZERO_RANKING.csv` | full 175-row subjective ranking and 153 proposal ranks |
| `TURBINE_ZERO_REJECTIONS.csv` | 182 decision rows with reasons, including 5 raw archives and 2 app plates |
| `TURBINE_ZERO_SIMULATION.csv` | 42 primary simulation rows |
| `TURBINE_ZERO_SIMULATION_RANKING.csv` | 6 simulated candidates ranked at default, with gates |
| `research/CAMPAIGN_AUDIT.md` | artifact integrity audit |
| `research/PRIOR_ART_AUDIT.md` | source coverage and overlap rationale |
| `research/baseline/` | original/session-start snapshots, hashes, patch, CSV/JSON, browser evidence and formal audit |
| `research/simulation/` | solver source, tests, requirements, README, convergence/sensitivity/panel CSVs and figures; raw traces are generated locally and ignored by Git |

```bash
python3 research/build_campaign.py
python3 research/validate_campaign.py
node --test tests/model.test.cjs
python3 -m pip install --target /tmp/turbine-zero-python -r research/simulation/requirements.txt
PYTHONPATH=/tmp/turbine-zero-python python3 -m unittest discover -s research/simulation -p 'test_*.py' -v
PYTHONPATH=/tmp/turbine-zero-python python3 research/simulation/campaign.py
git diff --check
```

The application and pre-existing partial log were not modified in this mission. No commit or pull request was created. No 10-hour elapsed-time claim is made; the prior log's statement remains historically accurate at its creation.
