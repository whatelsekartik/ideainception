#!/usr/bin/env python3
"""Validate candidate/prior-art/ranking/rejection exports and write an audit."""
from __future__ import annotations

import csv
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def read(path, delimiter=','):
    with path.open(newline='', encoding='utf-8') as handle:
        return list(csv.DictReader(handle, delimiter=delimiter))


def main():
    raw = read(ROOT / 'research' / 'candidates.tsv', '|')
    prior = read(ROOT / 'TURBINE_ZERO_PRIOR_ART.csv')
    candidates = read(ROOT / 'TURBINE_ZERO_CANDIDATES.csv')
    ranking = read(ROOT / 'TURBINE_ZERO_RANKING.csv')
    log = read(ROOT / 'TURBINE_ZERO_REJECTIONS.csv')
    expansions = read(ROOT / 'research' / 'expansions.tsv', '|')
    assert len(raw) == 180 and len({r['id'] for r in raw}) == 180
    assert len(prior) == 49 and len({r['id'] for r in prior}) == 49
    assert [r['id'] for r in prior] == [f'P{i:02d}' for i in range(1, 50)]
    assert len(candidates) == 175 and len({r['id'] for r in candidates}) == 175
    assert [r['id'] for r in candidates] == [f'TZ-{i:03d}' for i in range(1, 176)]
    assert len({r['name'] for r in candidates}) == 175
    assert len(expansions) == 25 and len({r['raw_id'] for r in expansions}) == 25
    assert len(ranking) == 175 and len({r['id'] for r in ranking}) == 175
    assert len(log) == 182 and len({r['id'] for r in log}) == 182
    prior_ids = {r['id'] for r in prior}
    weights = {'orig': .25, 'feas': .20, 'man': .15, 'rel': .15, 'flex': .10, 'cost': .10, 'safety': .05}
    for r in candidates:
        assert r['prior'] and set(r['prior'].split(';')) <= prior_ids, (r['id'], r['prior'])
        assert r['decision_reason'] and r['geometry'] and r['mechanism'] and r['risk'] and r['experiment']
        assert all(0 <= int(r[k]) <= 100 for k in weights)
        weighted = sum(int(r[k]) * w for k, w in weights.items())
        assert abs(weighted - float(r['weighted_score'])) < 1e-9
    statuses = Counter(r['status'] for r in candidates)
    assert statuses == {'shortlist': 4, 'reference': 18, 'proposal': 149, 'reject': 4}, statuses
    assert len([r for r in ranking if r['rank_proposal']]) == 153
    assert len([r for r in log if r['status'] == 'archived-near-duplicate']) == 3
    assert len([r for r in log if r['status'] == 'rejected-non-wind-input']) == 2
    assert all(r['prior'] and set(r['prior'].split(';')) <= prior_ids for r in log if r['prior'])
    assert all(r['url'].startswith('https://') for r in prior)
    assert all(re.match(r'^P\d{2}$', r['id']) for r in prior)
    print('validated: raw=180, curated=175, active proposals=153, references=18, rejected=4, archived=5, prior=49, log=182')
    audit = ROOT / 'research' / 'CAMPAIGN_AUDIT.md'
    audit.write_text(f'''# TURBINE ZERO campaign artifact audit

- Raw brainstorm: 180 unique rows, preserved in `research/candidates.tsv`.
- Curated candidates: 175 unique `TZ-001`–`TZ-175` rows; 175 unique names. 153 are proposal/shortlist records, 18 are reference controls and 4 are rejected wind-only concepts.
- Five raw rows are not counted in the curated set: RAW-090/098/099 are near-duplicate pressure variants; RAW-164/165 require external phase-change or heat input.
- Twenty-five raw slots were explicitly expanded/replaced with distinct geometry/mechanism records in `research/expansions.tsv`; raw IDs remain traceable.
- Prior-art key: 49 unique `P01`–`P49` rows, 30 patents, 15 papers, 1 defensive publication, 1 thesis, 1 technical report and 1 company profile.
- Every curated candidate has at least one resolvable prior-art key; 182 rejection/decision-log rows include 175 curated records, 5 archived raw rows and 2 app plates.
- Full scoring: originality 25%, feasibility 20%, manufacturability 15%, reliability 15%, flexibility 10%, cost 10%, safety 5%. Scores are subjective, not measured or patent-legal conclusions.
- The full ranking has 175 rows; 153 have proposal ranks. `TZ-001`–`TZ-004` are the initial shortlist, not an assertion of novelty or simulated performance.
- Independent novelty, freedom-to-operate, full-claim legal analysis and physical validation are not established by this audit.
''', encoding='utf-8')


if __name__ == '__main__':
    main()
