#!/usr/bin/env python3
"""Build auditable TURBINE ZERO candidate, prior-art, ranking and rejection CSVs.

The raw brainstorm is intentionally retained. The curated records include
explicit expansion entries and exclude five weak or near-duplicate raw rows;
each excluded record has a reason in the rejection CSV.
No score, patent status or prior-art match in this script is a legal opinion.
"""
from __future__ import annotations
import csv
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RESEARCH = ROOT / 'research'
RAW = RESEARCH / 'candidates.tsv'
PRIOR = RESEARCH / 'prior_art.tsv'
WEIGHTS = {'orig': .25, 'feas': .20, 'man': .15, 'rel': .15, 'flex': .10, 'cost': .10, 'safety': .05}
SCORE_COLUMNS = list(WEIGHTS)
REJECTED_RAW = {90, 98, 99, 164, 165}
EXPANSIONS = RESEARCH / 'expansions.tsv'

# These intentionally replace generic brainstorm variants to widen the mechanism
# diversity. Raw IDs are preserved in the curated export, and the replacements
# are described explicitly in the traceability log.
REPLACEMENTS = {
    21: ('Passive variable-pitch H-Darrieus with centrifugal pitch stops', 'Rotary lift', '1.2 m diameter, 1.2 m height, three H-blades; 0.18 m chord; passive centrifugal pitch stops', 'Blade pitch changes with centrifugal and aerodynamic moments; stops prevent excessive pitch and improve starting torque', 'Pitch friction, stall and overspeed; passive geometry is already known', 'Measure starting torque and pitch angle at fixed wind speed; compare fixed pitch', 'P24;P49', 'reference', 28, 68, 70, 62, 67, 62, 72, 'Known passive-pitch H-Darrieus family retained as a control'),
    22: ('Roof-ridge crossflow rotor in a passive funnel', 'Rotary crossflow', '1.0 m long cylindrical crossflow rotor in a 0.5 m roof-ridge funnel', 'Roof flow enters a funnel and crosses a cylindrical rotor twice; a generator extracts shaft torque', 'Funnel blockage and yaw; building flow is site-specific', 'Measure inlet velocity, pressure loss and shaft torque on a scaled roof', 'P46;P25;P07', 'reference', 28, 64, 70, 62, 60, 65, 68, 'Known crossflow/roof family retained as a control'),
    23: ('Tethered kite with ground-reel traction and recovery', 'Airborne', '10 m² flexible kite; 150 m tether; ground winch and 1 kW generator', 'Crosswind kite flight reels out a tether; generator extracts tension work; recovery consumes measured work', 'Airspace, tether failure, launch/landing and recovery energy; not rooftop-safe', 'Measure traction and recovery work separately; include winch and control losses', 'P45', 'reference', 25, 50, 55, 42, 62, 48, 30, 'Known airborne ground-generation family retained as a control'),
    24: ('Magnus carriage on a constrained ground track', 'Magnus flow', 'Two 0.4 m spinning cylinders on a 3 m rail carriage; 0.1 m rack generator', 'Magnus crosswind force drives a carriage along a constrained track; end-stop return is counted', 'Spin power, track friction and end-stop return; potentially dangerous exposed track', 'Measure cylinder spin input, carriage force and net rack output', 'P01;P05;P26', 'proposal', 62, 48, 58, 45, 56, 52, 50, 'A ground track changes extraction geometry but does not eliminate spin losses'),
    25: ('Opposed-sail carousel with hydraulic ground pump', 'Aeroelastic mechanics', 'Two 1.0 m sails on opposite 1.0 m arms; 0.06 m ground hydraulic pump', 'Sails are feathered on the return stroke; a ground pump rectifies alternating pressure', 'Feathering mechanism, pump leakage and low torque', 'Measure sail torque and pump hydraulic power separately', 'P21;P31;P29', 'proposal', 57, 60, 66, 56, 64, 62, 65, 'Opposed sails can reduce base torque but the hydraulic concept is known'),
    26: ('Wind-driven cup rotor with magnetic gear pickup', 'Rotary drag', 'Four 0.25 m cups on a 0.8 m rotor; magnetic gear to a 0.08 m generator', 'Drag differential rotates cups; magnetic gearing avoids contact but introduces loss', 'Low Cp and magnetic gearing loss', 'Measure torque and magnetic-gear loss versus speed', 'P07;P24', 'reference', 30, 66, 72, 64, 68, 70, 72, 'Cup/drag rotor baseline; magnetic coupling is not a novel energy source'),
    27: ('Savonius–Darrieus hybrid on a common shaft', 'Rotary hybrid', '0.8 m Savonius core; 1.2 m H-Darrieus outer blades; common generator', 'Drag rotor starts the lift rotor; a common shaft drives a generator', 'Interference and added drag; architecture is known', 'Measure separate and combined torque curves', 'P07;P24', 'reference', 25, 68, 70, 64, 66, 62, 70, 'Known self-start/lift hybrid baseline'),
    28: ('Coaxial counter-rotating rotors with differential generator', 'Rotary hybrid', 'Two 0.8 m coaxial rotors with 0.12 m differential gearbox', 'Opposed rotor speeds drive a differential; relative speed is the generator input', 'Wake interaction and differential losses', 'Measure torque on each rotor and net generator output', 'P24;P25', 'proposal', 55, 57, 62, 53, 62, 57, 64, 'Counter-rotation is not a wind-energy gain by itself'),
    29: ('Wind-driven centrifugal pump and hydraulic motor', 'Pressure hydraulics', '1.0 m rotor drives a centrifugal pump; 0.1 m hydraulic motor and closed loop', 'Rotor drives a pump; fluid flow powers a ground motor/generator; pump and motor losses are counted', 'Pump/motor mismatch and fluid losses', 'Measure shaft input and hydraulic/electrical output separately', 'P29;P21;P31', 'reference', 28, 63, 70, 62, 62, 62, 70, 'Known wind-to-hydraulic family retained as a control'),
    30: ('Stationary vortex tower with ram-air turbine', 'Vortex flow', '0.8 m tower, tangential 0.15 m secondary inlet, and 0.12 m internal turbine', 'Tangential secondary air induces a vortex downstream of a ram-air turbine; pressure differential drives flow', 'Vortex and duct losses; pressure claims are not an energy source', 'Measure inlet/outlet mass flow and turbine torque at matched boundary conditions', 'P48;P03', 'reference', 28, 53, 62, 48, 58, 55, 65, 'Historical stationary-vortex/ram-air family retained as a control'),
}

# The initial brainstorm scores are preliminary. These overrides correct strong
# overlap and add explicitly conservative values to the highest-priority ideas.
OVERRIDES = {
    1: {'orig': 72, 'feas': 60, 'man': 72, 'rel': 65, 'flex': 64, 'cost': 64, 'safety': 76, 'prior': 'P21;P29;P31;P32'},
    2: {'orig': 68, 'feas': 66, 'man': 74, 'rel': 66, 'flex': 63, 'cost': 67, 'safety': 78, 'prior': 'P21;P29;P31;P12'},
    3: {'orig': 70, 'feas': 53, 'man': 62, 'rel': 54, 'flex': 65, 'cost': 61, 'safety': 75, 'prior': 'P02;P17;P20;P28'},
    4: {'orig': 58, 'feas': 60, 'man': 65, 'rel': 58, 'flex': 61, 'cost': 58, 'safety': 70, 'prior': 'P08;P17;P21;P33'},
    5: {'orig': 40, 'feas': 62, 'man': 64, 'rel': 60, 'flex': 62, 'cost': 60, 'safety': 70, 'prior': 'P08;P09;P36;P37', 'status': 'reference'},
    6: {'orig': 25, 'prior': 'P12', 'status': 'reference'},
    7: {'orig': 25, 'prior': 'P13;P14', 'status': 'reference'},
    8: {'orig': 55, 'feas': 40, 'prior': 'P41;P10'},
    9: {'orig': 53, 'feas': 38, 'prior': 'P41;P10'},
    10: {'orig': 25, 'prior': 'P15;P18', 'status': 'reference'},
    11: {'orig': 25, 'prior': 'P03;P30', 'status': 'reference'},
    12: {'orig': 55, 'prior': 'P08;P17;P21;P31'},
    13: {'orig': 59, 'prior': 'P12;P21;P29'},
    14: {'orig': 53, 'prior': 'P21;P29;P31'},
    15: {'orig': 50, 'prior': 'P21;P29;P31'},
    16: {'orig': 30, 'prior': 'P47;P27', 'status': 'reference'},
    17: {'orig': 42, 'prior': 'P13;P14;P15'},
    18: {'orig': 48, 'prior': 'P02;P20;P27;P47'},
    19: {'orig': 48, 'prior': 'P21;P29;P31'},
    20: {'orig': 48, 'prior': 'P21;P29;P31'},
    31: {'orig': 50, 'prior': 'P12;P21;P27'},
    32: {'orig': 48, 'prior': 'P21;P29;P31'},
    33: {'orig': 46, 'prior': 'P21;P29'},
    34: {'orig': 45, 'prior': 'P21;P29'},
    35: {'orig': 45, 'prior': 'P03;P48'},
    36: {'orig': 32, 'prior': 'P48;P03', 'status': 'reference'},
    37: {'orig': 42, 'prior': 'P48;P03'},
    38: {'orig': 42, 'prior': 'P48;P03;P27'},
    39: {'orig': 48, 'prior': 'P48;P03'},
    40: {'orig': 45, 'prior': 'P17;P20;P02'},
    41: {'orig': 48, 'prior': 'P02;P17;P27'},
    42: {'orig': 43, 'prior': 'P13;P14;P27;P47'},
    43: {'orig': 43, 'prior': 'P13;P14;P12'},
    44: {'orig': 43, 'prior': 'P13;P14'},
    45: {'orig': 43, 'prior': 'P13;P14;P27'},
    46: {'orig': 43, 'prior': 'P13;P14;P48'},
    47: {'orig': 43, 'prior': 'P13;P14'},
    48: {'orig': 43, 'prior': 'P13;P14;P16'},
    49: {'orig': 43, 'prior': 'P13;P14;P20'},
    50: {'orig': 43, 'prior': 'P13;P14;P47'},
    111: {'orig': 25, 'status': 'reference'}, 115: {'orig': 25, 'status': 'reference'},
    121: {'orig': 25, 'status': 'reference'}, 131: {'orig': 25, 'status': 'reference'},
}


def read_tsv(path):
    with path.open(newline='', encoding='utf-8') as handle:
        return list(csv.DictReader(handle, delimiter='|'))


def write_csv(path, rows, columns):
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open('w', newline='', encoding='utf-8') as handle:
        writer = csv.DictWriter(handle, fieldnames=columns, lineterminator='\n', extrasaction='ignore')
        writer.writeheader()
        writer.writerows(rows)


def prior_for(n, existing):
    if 51 <= n <= 60: return 'P04;P16;P18;P39'
    if 61 <= n <= 70:
        return {61:'P08;P17;P33',62:'P17;P18;P33',63:'P17;P21;P31;P33',64:'P17;P33',65:'P17;P33',66:'P08;P17;P33',67:'P17;P33',68:'P17;P32;P33',69:'P17;P33',70:'P17;P21;P33'}[n]
    if 71 <= n <= 80: return 'P02;P17;P20;P28'
    if 81 <= n <= 90:
        return {81:'P02;P04;P17;P20',82:'P02;P17;P20',83:'P02;P17;P21',84:'P02;P17;P21',85:'P02;P13;P14;P17',86:'P02;P17;P18;P20',87:'P02;P17;P21;P32',88:'P02;P17;P20',89:'P02;P17;P21',90:'P02;P17;P21'}[n]
    if 91 <= n <= 100:
        return {91:'P08;P17;P36;P42',92:'P02;P03;P17;P48',93:'P03;P21;P31',94:'P03;P30',95:'P03;P21;P31',96:'P03;P30',97:'P03;P30',98:'P03;P30',99:'P02;P03;P17',100:'P03;P30'}[n]
    if 101 <= n <= 110:
        return {101:'P03;P30',102:'P03;P30',103:'P03;P30;P48',104:'P02;P03;P48',105:'P03;P30',106:'P03;P21;P29',107:'P03;P08;P17',108:'P08;P17;P36;P37',109:'P08;P17;P36;P37',110:'P03;P08;P17'}[n]
    if 111 <= n <= 120: return 'P01;P05;P06;P26'
    if 121 <= n <= 130: return 'P22;P23;P40'
    if 131 <= n <= 140: return 'P10;P11;P34'
    if 141 <= n <= 150: return 'P16;P18;P43'
    if 151 <= n <= 160: return 'P13;P14;P16;P18;P39'
    if 161 <= n <= 165: return 'P13;P16'
    if 166 <= n <= 171: return 'P12;P17;P18;P19'
    if 173 <= n <= 180: return 'P19;P18;P02'
    return existing


def reason(row):
    n = int(row['raw_id'])
    if row['status'] == 'reject':
        return {161: 'Electrocaloric conversion requires a thermal cycle or external heat input; no wind-only gain established',
                162: 'Thermoelectric conversion requires a temperature gradient; airflow alone is not a heat source',
                163: 'Evaporative cooling requires a water/heat input and recovery accounting; no wind-only gain established',
                170: 'Hall-effect sensing is not a practical wind power source; bias and load power must be closed'}.get(n, 'External heat or phase-change input would be required; no wind-only gain established')
    if row['status'] == 'reference':
        specific = {5: 'Fully passive foil, pitch/heave limiters and end-stop reversal overlap P08/P09/P36/P37; retained as a reference',
                    6: 'Pressure-driven magnetic diaphragm and coil are directly described in P12; retained as a control',
                    7: 'Acoustic cavity/reed and piezo extraction overlap P13/P14; retained as a control',
                    10: 'Electret flutter and variable capacitance overlap P15/P18; retained as a control',
                    11: 'Airfoil plenum and internal turbine overlap P03; P30 is a DAWT reference, not a novelty claim',
                    16: 'Fixed-geometry directional flow rectification is explicitly described in Tesla P47; P27 is fluidic control',
                    21: 'Passive-pitch Darrieus and overspeed control overlap P24/P49; retained as a control',
                    22: 'Roof cross-flow rotor and funnel overlap P46; retained as a control',
                    23: 'Tethered kite ground-reel traction and recovery overlap P45; retained as a control',
                    26: 'Savonius drag rotor and magnetic coupling are known; retained as a control',
                    27: 'Savonius–Darrieus hybrid is a known self-start/lift architecture; retained as a control',
                    29: 'Wind-to-hydraulic pump and motor architecture overlaps P21/P29/P31; retained as a control',
                    30: 'Ram-air turbine and downstream vortex chamber overlap P48; retained as a control',
                    111: 'Magnus cylinder and passive spin pickup overlap P01/P05/P06; retained as a control',
                    115: 'Counter-rotating Magnus core is explicitly described in P06; retained as a control',
                    121: 'Tesla boundary-layer disk stack overlaps P22/P23/P40; retained as a control',
                    131: 'Charged-droplet EHD fence overlaps P10/P11/P34; retained as a control'}
        return specific.get(n, 'Known mechanism or direct prior-art overlap; retained as a comparison/control, not a novelty claim')
    if n == 1: return 'P32 is an adjacent defensive disclosure; valve switching cost and sustained rectification are unproven; model hold'
    if n == 2: return 'Pressure/hydraulic architecture overlaps P21/P29/P31; shortlist only for a testable diaphragm/valve layout'
    if n == 3: return 'Wake-pressure phase selection is adjacent to P02/P17/P20/P28; shortlist only for measured phase/coherence data'
    if n == 4: return 'Cam/one-way clutch overlap P33; shortlist only for a distinct passive pitch-reversal experiment, no novelty claim'
    if n == 5: return 'Fully passive foil and end-stop overlap P08/P09/P36/P37; reference control, not a novelty claim'
    if n in {8, 9}: return 'Liquid-metal MHD has low voltage, losses and material risk; retain only as a low-priority transducer concept'
    return 'Retained as a lower-priority concept; prior art is broad or adjacent and no physical performance is established'


def main():
    prior = read_tsv(PRIOR)
    assert len(prior) == len({r['id'] for r in prior})
    assert all(len(r) == 14 for r in prior), [(r['id'], len(r)) for r in prior if len(r) != 14]
    prior_cols = list(prior[0])
    write_csv(ROOT / 'TURBINE_ZERO_PRIOR_ART.csv', prior, prior_cols)
    raw = read_tsv(RAW)
    assert len(raw) == 180 and len({r['id'] for r in raw}) == 180
    expansions = {int(r['raw_id']): r for r in read_tsv(EXPANSIONS)}
    assert len(expansions) == 25 and len({r['name'] for r in expansions.values()}) == 25
    assert not (set(expansions) & REJECTED_RAW)
    curated = []
    archive = []
    for original in raw:
        n = int(original['id'])
        if n in REJECTED_RAW:
            weak = n in {164,165}
            archive.append({'id': f'RAW-{n:03d}', 'raw_id': f'RAW-{n:03d}', 'name': original['name'], 'status': 'rejected-non-wind-input' if weak else 'archived-near-duplicate', 'reason': 'External heat or phase-change input would be required; no wind-only gain established' if weak else 'Near-duplicate pressure geometry or component variant; not counted as a curated concept', 'prior': prior_for(n, original['prior']), 'campaign_id': ''})
            continue
        row = dict(original)
        row['raw_id'] = f'{n:03d}'
        row['id'] = f'TZ-{len(curated)+1:03d}'
        row['prior'] = prior_for(n, row['prior'])
        if n in expansions:
            row.update({k: v for k,v in expansions[n].items() if k != 'raw_id'})
        if n in REPLACEMENTS:
            values = REPLACEMENTS[n]
            for key, value in zip(['name','category','geometry','mechanism','risk','experiment','prior','status','orig','feas','man','rel','flex','cost','safety','advantage'], values):
                row[key] = value
        for key, value in OVERRIDES.get(n, {}).items(): row[key] = value
        if n >= 51 and n <= 180 and n not in {111,115,121,131} and row['status'] == 'proposal':
            if n in range(51, 91): row['orig'] = min(int(row['orig']), 55)
            elif n in range(91, 111): row['orig'] = min(int(row['orig']), 52)
            elif n in range(111, 141): row['orig'] = min(int(row['orig']), 48)
            elif n in range(141, 181): row['orig'] = min(int(row['orig']), 48)
        if n in {1,2,3,4,5}: row['status'] = 'shortlist' if n != 5 else 'reference'
        if n in {161,162,163,170}: row['status'] = 'reject'
        if n == 170: row['feas'] = 20
        for key in SCORE_COLUMNS: row[key] = int(row[key])
        row['weighted_score'] = round(sum(row[k] * w for k,w in WEIGHTS.items()), 3)
        row['novelty_claim'] = 'none; reference control' if row['status'] == 'reference' else 'unverified; no patent claim'
        row['prior_strength'] = 'direct family' if row['status'] == 'reference' or n in {4,5,6,7,10,11,16,111,115,121,131} else 'adjacent or broad'
        if n in {161,162,163,170}: row['prior_strength'] = 'adjacent transducer only; no direct wind match'
        row['decision_reason'] = reason(row)
        row['evidence_note'] = 'Geometry and mechanisms are proposed; dimensions are concept placeholders, not CAD or measured values'
        if n in expansions: row['evidence_note'] += '; explicit expansion replaces the raw variant and is traceable by raw_id'
        curated.append(row)
    assert len(curated) == 175, len(curated)
    assert len(archive) == 5
    assert len({r['name'] for r in curated}) == len(curated)
    prior_ids = {p['id'] for p in prior}
    for row in curated:
        assert set(row['prior'].split(';')) <= prior_ids, (row['id'],row['prior'])
        assert all(0 <= int(row[k]) <= 100 for k in SCORE_COLUMNS)
    columns = ['id','raw_id','name','category','geometry','mechanism','risk','experiment','prior','prior_strength','status','novelty_claim','orig','feas','man','rel','flex','cost','safety','weighted_score','decision_reason','advantage','evidence_note']
    write_csv(ROOT / 'TURBINE_ZERO_CANDIDATES.csv', curated, columns)
    with (RESEARCH / 'candidates_curated.tsv').open('w', newline='', encoding='utf-8') as handle:
        writer = csv.DictWriter(handle, fieldnames=columns, delimiter='|', lineterminator='\n'); writer.writeheader(); writer.writerows(curated)
    ranking = sorted(curated, key=lambda r: (-r['weighted_score'], r['id']))
    for i,r in enumerate(ranking, 1): r['rank_all'] = i
    eligible = [r for r in ranking if r['status'] in {'shortlist','proposal'}]
    for i,r in enumerate(eligible, 1): r['rank_proposal'] = i
    for r in ranking: r.setdefault('rank_proposal', '')
    rank_cols = ['rank_all','rank_proposal','id','raw_id','name','category','status','prior_strength','weighted_score','orig','feas','man','rel','flex','cost','safety','prior','decision_reason']
    write_csv(ROOT / 'TURBINE_ZERO_RANKING.csv', ranking, rank_cols)
    log = []
    for r in curated:
        log.append({'id': r['id'], 'raw_id': f"RAW-{r['raw_id']}", 'name': r['name'], 'status': r['status'], 'reason': r['decision_reason'], 'prior': r['prior'], 'campaign_id': r['id']})
    log.extend(archive)
    for r in log:
        if r['status'] == 'shortlist': r['status'] = 'retained-shortlist'
        elif r['status'] == 'proposal': r['status'] = 'retained-proposal'
    log.append({'id': 'PLATE-15', 'raw_id': '', 'name': 'Toroidal Vortex-Magnus Turbine (existing app)', 'status': 'rejected-reference', 'reason': 'Magnus VAWT and counter-core overlap (P01/P05/P06); hand-set Cp 0.576; cylinder spin and carousel drive losses not closed', 'prior': 'P01;P05;P06', 'campaign_id': ''})
    log.append({'id': 'PLATE-16', 'raw_id': '', 'name': 'AeroLens Solar DAWT (session-start app)', 'status': 'reference-baseline', 'reason': 'Pre-existing concept target, not a new invention or simulation result; DAWT and solar combination have prior art (P30)', 'prior': 'P30', 'campaign_id': ''})
    log_cols = ['id','raw_id','name','status','reason','prior','campaign_id']
    write_csv(ROOT / 'TURBINE_ZERO_REJECTIONS.csv', log, log_cols)
    counts = Counter(r['status'] for r in curated)
    print('prior:', len(prior), 'curated:', len(curated), 'archived:', len(archive), 'status:', dict(counts))
    print('top proposal:', [(r['id'],r['name'],r['weighted_score']) for r in eligible[:8]])

if __name__ == '__main__': main()
