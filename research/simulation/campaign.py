#!/usr/bin/env python3
"""Run and archive the independent TURBINE ZERO solver campaign."""
from __future__ import annotations

import csv
import json
import math
from dataclasses import replace
from pathlib import Path

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

from model import CONFIGS, SCENARIOS, available_power, betz_cp, integrate, reference, wake_model
from panel import grid_study

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'research' / 'simulation' / 'results'
FIG = ROOT / 'research' / 'simulation' / 'figures'
PRIMARY_DT = .0025
DURATION = 120.0
BURN = 20.0


def write_csv(path, rows):
    path.parent.mkdir(parents=True, exist_ok=True)
    if not rows:
        raise ValueError('no rows')
    with path.open('w', newline='', encoding='utf-8') as handle:
        writer = csv.DictWriter(handle, fieldnames=list(rows[0]), lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def run(config, scenario, dt=PRIMARY_DT, slope=2 * math.pi):
    if config.id == 'TZ-003':
        return wake_model(config, scenario, dt=dt, duration=DURATION, burn=BURN)
    return integrate(config, scenario, dt=dt, duration=DURATION, burn=BURN, slope=slope)


def plot_scenarios(rows):
    scenarios = ['default', 'high_wind', 'low_wind']
    ids = list(CONFIGS)
    x = list(range(len(ids)))
    width = .23
    fig, ax = plt.subplots(figsize=(10, 5))
    for i, scenario in enumerate(scenarios):
        values = [next(r['net_power_w'] for r in rows if r['id'] == cid and r['scenario'] == scenario) for cid in ids]
        ax.bar([v + (i - 1) * width for v in x], values, width, label=scenario.replace('_', ' '))
    ax.set_xticks(x, ids)
    ax.set_ylabel('Signed net power (W)')
    ax.set_title('Independent reduced-order wind models: scenario comparison')
    ax.legend()
    ax.grid(axis='y', alpha=.25)
    fig.tight_layout()
    FIG.mkdir(parents=True, exist_ok=True)
    fig.savefig(FIG / 'scenario_power.png', dpi=160)
    plt.close(fig)


def plot_traces(traces):
    fig, axes = plt.subplots(3, 1, figsize=(10, 8), sharex=True)
    for ax, cid in zip(axes, ['TZ-002', 'TZ-004', 'TZ-005']):
        samples = [s for s in traces[(cid, 'default')] if s[0] >= DURATION - 20]
        if not samples:
            continue
        ax.plot([s[0] for s in samples], [s[1] for s in samples], linewidth=.8)
        ax.set_ylabel('x / angle')
        ax.set_title(cid)
        ax.grid(alpha=.25)
    axes[-1].set_xlabel('time (s)')
    fig.suptitle('Last 20 s of post-burn state traces; synthetic gusts, not measured data')
    fig.tight_layout()
    fig.savefig(FIG / 'state_traces.png', dpi=160)
    plt.close(fig)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    rows = []
    traces = {}
    for config in CONFIGS.values():
        for scenario in SCENARIOS:
            result, samples = run(config, scenario)
            rows.append(result)
            traces[(config.id, scenario.name)] = samples
            trace_rows = [{'t_s': s[0], 'state': s[1], 'velocity': s[2], 'force_or_delta': s[3], 'pto_or_net_w': s[4]} for s in samples]
            if trace_rows:
                write_csv(OUT / 'traces' / f"{config.id}_{scenario.name}.csv", trace_rows)
    rows.extend(reference(s) for s in SCENARIOS)
    write_csv(OUT / 'scenarios.csv', rows)
    write_csv(ROOT / 'TURBINE_ZERO_SIMULATION.csv', rows)

    convergence = []
    for config in CONFIGS.values():
        for dt in (.01, .005, .0025, .00125):
            result, _ = run(config, SCENARIOS[1], dt=dt)
            convergence.append({'id': config.id, 'dt_s': dt, 'scenario': 'high_wind',
                               'net_power_w': result['net_power_w'],
                               'energy_balance_error_w': result['energy_balance_error_w'],
                               'switches': result['switches']})
    for row in convergence:
        finest = next(r['net_power_w'] for r in convergence if r['id'] == row['id'] and r['dt_s'] == .00125)
        row['relative_change_from_finest'] = abs(row['net_power_w'] - finest) / max(1e-9, abs(finest))
    write_csv(OUT / 'convergence.csv', convergence)

    sensitivity = []
    for config in CONFIGS.values():
        if config.id == 'TZ-003':
            for crack in (0., 2., 5.):
                extra = (config.extra[0], config.extra[1], config.extra[2], config.extra[3], crack)
                result, _ = run(replace(config, extra=extra), SCENARIOS[0])
                sensitivity.append({'id': config.id, 'parameter': 'cracking_pressure_pa', 'value': crack,
                                    'net_power_w': result['net_power_w'], 'cp_capture': result['cp_capture']})
            continue
        for factor in (.5, 1., 2.):
            result, _ = run(replace(config, pto_damping=config.pto_damping * factor), SCENARIOS[0])
            sensitivity.append({'id': config.id, 'parameter': 'pto_damping_multiplier', 'value': factor,
                                'net_power_w': result['net_power_w'], 'cp_capture': result['cp_capture']})
    for pitch in (20., 30., 40.):
        config = CONFIGS['TZ-005']
        extra = (config.extra[0], config.extra[1], math.radians(pitch), config.extra[3], config.extra[4])
        result, _ = run(replace(config, extra=extra), SCENARIOS[0])
        sensitivity.append({'id': config.id, 'parameter': 'pitch_degrees', 'value': pitch,
                            'net_power_w': result['net_power_w'], 'cp_capture': result['cp_capture']})
    for energy in (.0001, .0005, .002):
        config = CONFIGS['TZ-001']
        result, _ = run(replace(config, switch_energy=energy), SCENARIOS[0])
        sensitivity.append({'id': config.id, 'parameter': 'switch_energy_j', 'value': energy,
                            'net_power_w': result['net_power_w'], 'cp_capture': result['cp_capture']})
    write_csv(OUT / 'sensitivity.csv', sensitivity)

    panel = grid_study()
    write_csv(OUT / 'panel_grid.csv', panel)

    default = [r for r in rows if r['scenario'] == 'default' and r['id'] in CONFIGS]
    default.sort(key=lambda r: (-r['net_power_w'], r['id']))
    simulation_ranking = []
    for i, r in enumerate(default, 1):
        high = next(x for x in rows if x['id'] == r['id'] and x['scenario'] == 'high_wind')
        gate = 'hold: no sustained rectification under assumed switch cost; residual is negligible at default' if r['id'] == 'TZ-001' else 'model-only; validate in wind tunnel'
        if r['id'] == 'TZ-005': gate = 'reference only; prior art and prescribed pitch/limiters; not a novelty claim'
        if r['id'] == 'TZ-025': gate = 'model-only; opposed sails and hydraulic extraction have prior art; not a winner claim'
        simulation_ranking.append({'rank_default': i, 'id': r['id'], 'name': r['name'], 'net_default_w': r['net_power_w'],
                                   'net_high_w': high['net_power_w'], 'cp_capture_default': r['cp_capture'],
                                   'cp_envelope_default': r['cp_envelope'], 'storage_rate_default_w': r['storage_rate_w'], 'gate': gate})
    write_csv(OUT / 'simulation_ranking.csv', simulation_ranking)
    write_csv(ROOT / 'TURBINE_ZERO_SIMULATION_RANKING.csv', simulation_ranking)

    plot_scenarios(rows)
    plot_traces(traces)
    summary = {'primary_dt_s': PRIMARY_DT, 'duration_s': DURATION, 'burn_s': BURN,
               'scenarios': [s.__dict__ for s in SCENARIOS], 'candidate_ids': list(CONFIGS),
               'betz_cp': betz_cp(), 'max_abs_energy_balance_error_w': max(abs(r['energy_balance_error_w']) for r in rows),
               'panel_max_no_penetration_residual': float(max(r['max_no_penetration_residual'] for r in panel)),
               'panel_n': [8,16,32,64,128,256], 'panel_angles_deg': [2.,5.,8.],
               'primary_scenario_rows': len(rows), 'sensitivity_rows': len(sensitivity),
               'convergence_rows': len(convergence), 'panel_rows': len(panel),
               'notes': ['Not CFD, FSI, measured wind, patent novelty or commercial output.',
                         'Synthetic gusts are deterministic and shared across candidates.',
                         'Capture area and 10 m² envelope are separate; no ranking is based on browser Cp inputs.']}
    (OUT / 'summary.json').write_text(json.dumps(summary, indent=2), encoding='utf-8')
    print(json.dumps(summary, indent=2))
    print('simulation ranking:', [(r['id'], round(r['net_default_w'], 6)) for r in simulation_ranking])


if __name__ == '__main__':
    main()
