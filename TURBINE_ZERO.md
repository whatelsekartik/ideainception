# TURBINE ZERO — Research Log (Partial, Honest Status)

## Status
- Session scope completed: Phase 0 (simulator audit), a limited prior-art check, a correction to a prior candidate.
- NOT completed: the 10-hour campaign, the 150-concept generation, the solver-based simulation campaign, the full scoring matrix.
- No wall-clock time of 10 hours has elapsed. Nothing in this file should be read as that campaign's output.

## 1. Simulator audit (what actually exists)
File: `index.html` (single file, no separate project, no git branch, no baseline copy yet).

- Medium: air, implied by RHO = 1.225 kg/m³ (sea-level ISA). Not a fluid solver.
- Physics model: algebraic. Effective Cp = cpPeak × η_TI(TI) × ramp(cut-in) × rated/V cubic roll-off above rated. Power = ½ρA_ref V³ Cp + PV term.
- Turbulence: η_TI = 1 − yawGamma·(TI−0.05)^1.12, clamped [0.42, 1].
- Resource: Weibull distribution with k = 2.15 − 1.5·TI, integrated numerically in 0.25 m/s steps to 30 m/s. AEP in Wh/yr.
- Kinematics: ω = λ_opt·V/R (kinematic only, not solved). VIV frequency from Strouhal number St = 0.20.
- Solver: none. There is no Navier–Stokes, potential-flow, or RK4 integration in this simulator. (RK4 was in the earlier pendulum project, not here.)
- Streamlines: procedural curves with hand-tuned analytic deformation functions. Not computed from a flow field.
- Boundary conditions: none. No mesh, no grid, no pressure or velocity fields.
- Measurements: power, Cp, RPM, AEP score. No pressure or velocity distributions.
- Moving parts: rotations and oscillations are visual only, driven by the kinematic model. They do not feed back into the power calculation.
- Geometry: Three.js primitives plus procedural lofts. Can represent rigid bodies; cannot represent fluid–structure coupling.

**Limitation that matters most:** Cp values are inputs, not outputs. Every ranking in this app is therefore a ranking of the assumed Cp values, not of physical performance.

## 2. Correction to a prior candidate (Plate 15)
Plate 15, "Toroidal Vortex-Magnus Turbine", was added in the previous turn and set to rank #1. Problems found in this audit:

1. **Prior art overlap (fails originality):** Vertical-axis Magnus wind turbines with rotating cylinders driving a central shaft are already patented.
   - GB2471272A, "Vertical axis magnus effect wind turbine" (Redcliffe, priority 2009-06-22, withdrawn). https://patents.google.com/patent/GB2471272A/en
   - US 2011/0215586 A1 / US 9,371,661 (Grace, filed 2011-03-08), Magnus cylinders on a roof-mounted wind device. https://patents.justia.com/patent/20110215586
   - WO2008111922A2, Magnus-enhanced wind turbine with rotating cylindrical/conical rotors (priority 2007-03-14). https://patents.google.com/patent/WO2008111922A2/fr
   - Classification: **incremental modification of known Magnus-cylinder VAWT concepts combined with a known shroud**. Not original.
2. **Unsupported performance (fails feasibility):** cpPeak = 0.576 was set by hand so that it would outrank the other 14 designs. It is not derived from any model. A value this close to the 0.593 Betz limit for an unshrouded rotor needs a validated flow model, and none exists in this project.
3. **Energy accounting not closed:** Magnus cylinder spin power and carousel drive are not included in the power output. Spinning the cylinders takes energy that the model ignores.

**Action taken in this log:** Plate 15 is classified as REJECTED for originality. Its numbers should not be used for any comparison. I have not yet edited `index.html` to remove it. That edit is the first task for the next session.

## 3. Shroud / diffuser prior art (verified)
- Diffuser-augmented wind turbines (DAWT) can exceed the bare-rotor Betz limit when measured against rotor area; this is a known and studied result, not a new one.
  - ScienceDirect review of DAWT theoretical models (2020). https://www.sciencedirect.com/science/article/abs/pii/S0306261920313386
  - Gas-dynamic analysis of DAWT performance, IAS (Sadhana). https://www.ias.ac.in/article/fulltext/sadh/025/05/0453-0461
  - Theoretical analysis of shrouded HAWTs, Energies 2017, doi 10.3390/en10010038. Reports C_P ≈ 1.52 for a brimmed shroud, referenced to rotor area. https://doi.org/10.3390/en10010038
- Implication for TZ work: any candidate claiming Cp above 0.593 must state its reference area (rotor disk or duct inlet). Cp figures here are not comparable across definitions. The app's A_ref = 10 m² is a frontal reference, and its Cp values for shrouded designs are mixed-definition.
- Classification: **Wind-Lens DAWT and Shrouded Hybrid VAWT are known-architecture designs.** They are baselines, not inventions.

## 4. Confidence summary
| Item | Status | Confidence |
|---|---|---|
| Simulator model description (sections 1) | Verified by reading the code | High |
| Plate 15 prior-art overlap | Verified by search results | High |
| Shroud/DAWT Cp claims | Verified against abstracts | Medium (only abstracts read) |
| Any Cp value in the app | Not verified; assumed inputs | Low |
| Reproducible baseline run | Not performed (no browser execution) | None |

## 5. Next steps (in priority order)
1. Create `baseline/` copy of `index.html` as the untouched original, then work on a branch copy.
2. Run the baseline in a browser and record the printed values at 8.5 m/s / 12% TI and 15 m/s / 5% TI.
3. Remove or reclassify Plate 15 in the app; reorder rankings after removal.
4. Expand prior-art search to: Gorlov helical turbines, Flettner/Magnus rotors, Savonius variants, vortex-induced-vibration harvesters (Vortex Bladeless patents), piezo/flutter harvesters, electrostatic wind harvesters, tidal/hydro cross-flow turbines (for adjacent-discipline ideas).
5. Build a real reduced-order model (actuator-disk momentum theory with shroud loss terms, or a 2D vortex-panel solver) before ranking any candidate by performance.
6. Only after steps 1–5: generate candidates, each with a unique TZ-### ID and an explicit prior-art row.
