#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const vm = require('node:vm');

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error('Usage: node research/baseline/run_baseline.cjs <index.html> <output-directory>');
  process.exit(2);
}

const html = fs.readFileSync(input, 'utf8');
const start = html.indexOf('    const RHO =');
const end = html.indexOf('    // 4. Three.js');
if (start < 0 || end <= start) throw new Error('Could not locate the pure model section in the HTML');
const context = {};
vm.createContext(context);
vm.runInContext(`${html.slice(start, end)}
  this.model = { RHO, A_REF, ARCHETYPES, effectiveCp, powerAt, computeAEP, rotorKinematics, evaluateAll, weibullShape };`, context);
const model = context.model;
const scenarios = [
  { id: 'default', wind_m_s: 8.5, turbulence_intensity: 0.12 },
  { id: 'high_wind', wind_m_s: 15, turbulence_intensity: 0.05 },
  { id: 'zero_wind', wind_m_s: 0, turbulence_intensity: 0.12 }
];

const rows = [];
for (const scenario of scenarios) {
  for (const result of model.evaluateAll(scenario.wind_m_s, scenario.turbulence_intensity)) {
    const arch = result.arch;
    const pv = arch.pvWatts || 0;
    rows.push({
      scenario: scenario.id,
      wind_m_s: scenario.wind_m_s,
      turbulence_intensity: scenario.turbulence_intensity,
      weibull_k: model.weibullShape(scenario.turbulence_intensity),
      id: arch.id,
      plate: arch.plate,
      name: arch.name,
      cp_peak: arch.cpPeak,
      cp_effective: result.cp,
      power_w: result.power,
      wind_power_w: result.power - pv,
      pv_w: pv,
      aep_wh: result.aep,
      aep_kwh: result.aep / 1000,
      wind_aep_kwh: (result.aep - pv * 8760) / 1000,
      pv_aep_kwh: pv * 8760 / 1000,
      rpm: result.kin.rpm,
      rank: result.rank,
      relative_score: result.score,
      model_status: arch.modelStatus || 'legacy'
    });
  }
}

const metadata = {
  source_path: input,
  source_sha256: crypto.createHash('sha256').update(html).digest('hex'),
  run_at_utc: new Date().toISOString(),
  node_version: process.version,
  medium: 'air (implied by density)',
  density_kg_m3: model.RHO,
  reference_area_m2: model.A_REF,
  aep_hours: 8760,
  aep_speed_step_m_s: 0.25,
  aep_max_speed_m_s: 30,
  evidence_type: 'algebraic baseline; not CFD, not experimental',
  scenarios
};

fs.mkdirSync(output, { recursive: true });
fs.writeFileSync(path.join(output, 'baseline.json'), JSON.stringify({ metadata, rows }, null, 2) + '\n');
const columns = Object.keys(rows[0]);
const escape = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
fs.writeFileSync(path.join(output, 'baseline.csv'), columns.join(',') + '\n' + rows.map((row) => columns.map((key) => escape(row[key])).join(',')).join('\n') + '\n');
for (const scenario of scenarios) {
  const selected = rows.filter((row) => row.scenario === scenario.id).sort((a, b) => a.rank - b.rank);
  console.log(`${scenario.id}: ${selected[0].name} rank 1; ${selected[0].aep_kwh.toFixed(2)} kWh/yr; ${selected[0].power_w.toFixed(2)} W`);
}
