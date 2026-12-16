# TURBINE ZERO independent simulation

This directory is separate from `index.html`. It does not import or modify the browser model. It implements a lumped RK4 mechanical solver, a synthetic wake/orifice model, an ideal actuator-disk reference, and a 2-D flat-plate vortex-panel reference. It is not CFD, coupled FSI, measured wind, patent novelty, or a commercial power claim.

## Reproduce

```bash
python3 -m pip install --target /tmp/turbine-zero-python -r research/simulation/requirements.txt
PYTHONPATH=/tmp/turbine-zero-python python3 -m unittest discover -s research/simulation -p 'test_*.py' -v
PYTHONPATH=/tmp/turbine-zero-python python3 research/simulation/campaign.py
```

The campaign writes root CSVs and `research/simulation/results/` and `figures/`. The primary run is 120 s, with 20 s burn-in, `dt=0.0025 s`, and six scenarios: 8.5 m/s/12% TI, 15 m/s/5%, 0 m/s/12%, 3 m/s/20%, 8.5 m/s/0%, and 15 m/s/0%. The 100 s post-burn window is an integer period of the three synthetic gust frequencies (0.17, 0.43, 0.91 Hz). The deterministic seed is 1729.

## Models and assumptions

| ID | Model | Assumptions and limits |
|---|---|---|
| TZ-001 | U-column hydraulic rectifier | 0.08 m pipe diameter, 0.8 m total liquid length, 0.5 m² capture, water density, 0.002 J passive valve cost; a valve can switch only if kinetic energy covers its cost. No switch fires at the baseline cost; residual is negligible. |
| TZ-002 | Twin diaphragm pressure pump | 1.4 m² capture, 0.7 m² active diaphragm, 0.8 pressure coefficient, 0.04 m switch threshold, 0.055 m soft stop, 0.01 J switch cost, 2 N cracking loss, 75% conversion. Port switching is prescribed; it is not a solved valve or fluid field. |
| TZ-003 | Wake-pressure tap combiner | Six 0.06 m-diameter taps, 0.6 m bluff body, St=0.20, synthetic phase spread and coherence, 2 Pa cracking pressure, 50% conversion. It is an orifice model, not wake CFD. |
| TZ-004 | Wind pendulum with pitch-reversal cam | 1.4 m² capture, 1.2 m arm, 8 kg equivalent mass, ±25° switch, 0.50 rad soft stop, 0.2 J switch cost, 75% conversion. Aerodynamic force is a prescribed drag-difference model. |
| TZ-005 | Flexible foil reference | 1 m chord × 2 m span, 2 m² capture, ±30° prescribed pitch, ±0.4 m heave limit, 0.1 J switch cost, 80% conversion, lift slope 2π, `Cl` clipped to ±1.2, crude drag model. Prior art is direct; this is not a novelty claim. |
| TZ-025 | Opposed-sail carousel | 2 m² capture, 1 m active sail area, 1 m arm, 10 kg·m² inertia, 0.9 drag difference, 1 N·m static threshold, 75% conversion. Feathering and hydraulic conversion are prescribed; this is not a winner claim. |
| REF-BETZ | Ideal bare actuator disk | `Cp=16/27` at 10 m²; theory control only, not a candidate. |

The 10 m² envelope is common for reporting, but capture areas differ. `cp_capture` and `cp_envelope` are separate; no candidate is compared to the browser's hand-set `cpPeak` values. The synthetic gusts are shared across candidates and are not a measured turbulence spectrum. `net_power_w` is signed: `eta × mechanical PTO − switch loss`; `export_power_w` is clipped at zero. All zero-wind candidate runs are exactly zero.

## Energy accounting

For mechanical candidates, the post-burn balance is:

`wind_work − pto_work − damping − stop_loss − switch_loss − storage_rate = residual`.

Switch loss is removed from kinetic energy at an event; if kinetic energy is insufficient, the passive switch does not fire. Stop stiffness energy is included in stored energy. Conversion loss is reported separately as `(1−eta) × pto_work`. The primary campaign's maximum absolute residual is 0.004456 W. Storage-rate changes are retained in the CSV; they are not hidden or attributed to steady power.

## Panel reference

`panel.py` solves a 2-D steady flat-plate point-vortex panel system (quarter-chord vortices, three-quarter-chord collocation). It checks the no-penetration residual and compares lift with thin-airfoil theory. The grid is 8–256 panels at 2°, 5°, and 8°. The 5° lift is 0.547615682, matching `2π sin(5°)` to numerical precision; the small-angle `2π α` reference is 0.548311356. The integrated circulation L2 error decreases from 0.10309 at 8 panels to 0.08143 at 256. This is a potential-flow reference, not CFD or a wake/viscosity solver.

## Outputs

- `TURBINE_ZERO_SIMULATION.csv`: 42 primary rows (6 candidates plus Betz × 6 scenarios).
- `TURBINE_ZERO_SIMULATION_RANKING.csv`: 6 candidates ranked by default net power, with gates.
- `results/convergence.csv`: dt 0.01, 0.005, 0.0025, 0.00125 s at 15 m/s/5% TI.
- `results/sensitivity.csv`: 24 parameter rows (PTO damping, wake cracking, foil pitch, valve cost).
- `results/panel_grid.csv`: 18 grid/angle rows.
- `results/traces/`: generated locally for each candidate/scenario; ignored by Git to avoid committing large reproducible trace files.
- `figures/scenario_power.png`, `figures/state_traces.png`: model-only plots.
- `results/summary.json`: run parameters and validation summary.
