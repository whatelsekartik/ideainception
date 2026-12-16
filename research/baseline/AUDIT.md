# TURBINE ZERO — Phase 0 simulator audit

Inspection date: 2026-12-15 UTC. Current branch: `arena/b6232a74-ideainception`. The working application is `index.html`, 4,085 lines at mission start; it is a single HTML/CSS/inline JavaScript module with Three.js 0.160.0 and OrbitControls. No solver, mesh, manifest, project backend, or separate fluid-model package exists in the tracked checkout. The only tracked files at the original commit were `index.html` and `TURBINE_ZERO.md`; the prior-session untracked test is preserved. This audit does not modify the application.

## 1. Medium, equations and model inputs

| Item | Verified implementation |
|---|---|
| Medium | Air, implied by `RHO=1.225 kg/m³`; no fluid selector. No explicit temperature, viscosity, compressibility or Reynolds number. |
| Reference area | `A_REF=10.0 m²`; `R_EQ=sqrt(A_REF/π)≈1.784 m`. The app describes it as standardized frontal area, but visual geometry and per-archetype physical radii differ. |
| Turbine characteristics | 15 original archetypes; 16 at session start. `cpPeak` is a hand-assigned assumption per architecture. `tsrOpt`, `cutIn`, `rated`, `cutOut`, `yawGamma`, `radiusPhys`, optional `pvWatts`, `strouhal` and `mastDiam` are hand inputs. No geometry-to-Cp coupling. |
| Turbulence loss | `η_TI=clamp(1−yawGamma·max(0,TI−0.05)^1.12,0.42,1)`. Not a computed turbulent flow field. |
| Effective Cp | Zero at/below `cutIn` and at/above `cutOut`. Between cut-in and `cutIn+2.2`: `u²(3−2u)` ramp. Up to rated: `cpPeak·η_TI·ramp`; above rated: `cpPeak·η_TI·(rated/V)^3`. `ramp` is not used above rated. |
| Instantaneous power | `0.5·ρ·A_REF·V³·effectiveCp + pvWatts`. PV is not a wind term and does not depend on wind or daylight in the model. |
| AEP | `k=clamp(2.15−1.5TI,1.55,2.2)`, `c=V̄/Γ(1+1/k)`. Midpoint quadrature from `v=0.125` through 29.875, `dv=0.25`, up to 30 m/s; `8760 h`. `pvWatts×8760` is added. Zero-mean special case returns PV only. AEP output is Wh/year, converted to kWh in the UI/logs. |
| RPM / VIV | `ω=tsrOpt·min(V,rated·1.05)/radiusPhys`, with a startup factor between `0.65·cutIn` and `cutIn`; VIV `f=St·V_eff/D`, `St=0.20`, with an analytic lock-in amplitude envelope. These are kinematics, not torque/FSI equations. |
| Ranking | The displayed rank is AEP descending, with ties retaining input order; displayed score is `100×AEP/max(AEP)`. It is a relative score, not absolute efficiency. The sort buttons can sort AEP, Cp or instantaneous power separately, without changing numeric AEP rank. |
| Betz label | `0.593` is a reference for a bare open rotor; no universal 0.593 limit for every shrouded reference area. The code comment says `cpPeak` is referenced to frontal `A_REF`. The actual definitions and assumptions for legacy archetypes cannot be independently validated. |

## 2. Solver, boundaries, measurements and geometry

| Item | Finding |
|---|---|
| Fluid solver | None. No Navier–Stokes, continuity, momentum, energy, potential-flow, BEM or vortex-panel solver. The AEP integration is deterministic midpoint quadrature, not CFD. |
| Timestep / stability | No physical timestep or convergence criterion. Animation uses `requestAnimationFrame`, `rawDt=clamp((now−lastNow)/1000,0,0.05)`. Rotor motion is visually scaled `omegaVis=0.28·omega`; the displayed RPM is unscaled kinematics. `simTime` is accumulated only while playing. |
| Boundaries / mesh | No inlet/outlet, wall, slip, periodic, far-field or wake boundary conditions; no fluid mesh, grid refinement or wall spacing. Geometry is rendered only. |
| Flow display | Procedural `THREE.Line` paths; local functions deform paths using Gaussians, distance/deflection formulas and hand-tuned wake fields. GLSL animates dashes and VIV waves using uniforms. It does not compute velocity or pressure. |
| Measurements | Instantaneous algebraic power in W, effective Cp, RPM or VIV cycles/min, and ranked/relative AEP. No pressure taps, force/torque balance, wake velocity, CFD residuals, energy-boundary flux or experiments. |
| Geometry | `BoxGeometry`, `CylinderGeometry`, `LatheGeometry`, `ExtrudeGeometry`, `EdgesGeometry`, procedural lofts and line primitives; airfoils are NACA-like from `nacaPoints`. Geometry can depict towers, shrouds, rotating groups, struts and panels. It is not a solver mesh. |
| Moving parts | Three.js groups rotate/oscillate from kinematics. Contra-rotating rotors are assigned relative speeds; VIV is sinusoidal; no torque or dynamic constraints. `getVivPhase()` feeds shader motion only. |
| FSI / structure | No structural stiffness, mass matrix, damping, force feedback, fatigue or failure criteria; no fluid–structure interaction. Solar panels are static geometry and constant additive PV. |
| UI / controls | Wind slider 0–15 m/s step 0.1; TI 5–35% step 1. AEP rank, Cp and W sorting; playback/camera reset; 16 architecture selections. At `wind=0` it can still report PV. |
| External runtime | CDN import map for `three@0.160.0`; Tailwind browser `@4`; Google Fonts. No backend calls. Browser harness used temporary local intercepts for Three.js and Tailwind and stubbed fonts; real CDN reachability was not tested. WebGL rendering was verified via Swiftshader. |

## 3. Original versus session-start

The untouched HEAD baseline is `research/baseline/original/index.html` (SHA-256 `a787b8591545e44921b746f4006dca45ccb8fd1daf16e8036399b28ca9cddcf1`). The pre-mission snapshot is `research/baseline/session-start/index.html` (`bf8ec3e4c4ba7d3e359010a5fba00fa0fb362525947b92cb20df2be05ae6cda5`). Plate 15 is in both and is labeled `REJECTED REFERENCE` in the session-start UI. It has `cpPeak=.576`, no cylinder spin or carousel drive energy losses, and now has independent prior-art overlap evidence in `TURBINE_ZERO_PRIOR_ART.csv`. Plate 16 AeroLens is present only at session start; its `cpPeak=.593×.95×.97×.99=.540985005` is an explicit concept target, not a measured/CFD output. Its solar assumption is `6 m²×180 W/m²×.20×.85=183.6 W` mean, on a separate solar apron; `6×180×.20×.85×8760=1,608,336 Wh/year`. AeroLens is not claimed as a new turbine architecture.

## 4. Reproducible execution

- `node research/baseline/run_baseline.cjs …` produces CSV and JSON for all archetypes and three scenarios (8.5 m/s/12% TI, 15 m/s/5% TI, zero wind/12% TI). It extracts the exact pure model from the snapshot in a Node VM; no coefficients are reimplemented in the runner.
- `node --test tests/model.test.cjs`: 5/5 passed; the slider sweep covers 4,681 combinations in the session-start model.
- Original snapshot: Playwright/Chromium desktop, 15 ranking rows, Plate 15 selected, rank #1, 100%, no browser console/page errors; screenshot/log preserved.
- Session snapshot: desktop and mobile 390 px, 16 rows, AeroLens selected, #1, 100%, no console/page errors; screenshots/logs preserved. The latest solar spacing z=±1.55 was included in the browser run for this mission.
- The preview `python3 -m http.server 4173 --bind 0.0.0.0` responded HTTP 200. Browser harnesses were intercepted as above; they prove UI/model rendering, not CFD validity.

## 5. Benchmark values (not experimental)

| Snapshot | Scenario | Rank #1 | Wind power W | PV W | Total W | Wind AEP kWh/yr | PV AEP kWh/yr | Total AEP kWh/yr |
|---|---|---|---:|---:|---:|---:|---:|---:|
| Original | 8.5 m/s, 12% | Plate 15, rejected reference | 2,162.224 | 115 | 2,277.224 | 23,487.614 | 1,007.400 | 24,495.014 |
| Session | 8.5 m/s, 12% | Plate 16 AeroLens | 2,024.571 | 183.6 | 2,208.171 | 24,127.906 | 1,608.336 | 25,736.242 |
| Original | 15 m/s, 5% | Plate 15, rejected reference | 6,565.139 | 115 | 6,680.139 | 39,448.464 | 1,007.400 | 40,455.864 |
| Session | 15 m/s, 5% | Plate 16 AeroLens | 7,621.020 | 183.6 | 7,804.620 | 41,661.860 | 1,608.336 | 43,270.196 |
| Original | 0 m/s, 12% | Plate 15, rejected reference | 0 | 115 | 115 | 0 | 1,007.400 | 1,007.400 |
| Session | 0 m/s, 12% | Plate 16 AeroLens | 0 | 183.6 | 183.6 | 0 | 1,608.336 | 1,608.336 |

For exact unrounded values for every archetype, see `original/results/baseline.csv` and `session-start/results/baseline.csv`. The baseline model is unsuitable to use as a physical solver for novel concepts. The new simulation work is separated under `research/simulation/`.
