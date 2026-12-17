import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SUBSYSTEMS, FACTORS, CAVEATS, STAGES, CP_BARS,
  torqueTaus, netTorque, meanNetTorque,
  grossPower, spinPower, structureDrag, controlPower, energyBreakdown,
  caricatureSVG, torqueSVG, factorScatterSVG, cpChartSVG,
} from '../prototype/magnus-graphics.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('study datasets are complete and internally consistent', () => {
  assert.equal(SUBSYSTEMS.length, 10);
  assert.equal(FACTORS.length, 32);
  assert.equal(CAVEATS.length, 8);
  assert.equal(STAGES.length, 6);
  assert.equal(CP_BARS.length, 5);
  assert.equal(new Set(SUBSYSTEMS.map(s => s.id)).size, 10);
  assert.equal(new Set(FACTORS.map(f => f.id)).size, 32);
  assert.deepEqual([...new Set(SUBSYSTEMS.map(s => s.n))].sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  for (const f of FACTORS) {
    assert.ok(['up', 'down', 'unknown'].includes(f.dir), f.id);
    assert.ok(f.evi >= 0 && f.evi <= 3, f.id);
    assert.ok(f.impact >= 1 && f.impact <= 5, f.id);
    assert.ok(f.note && f.fix, f.id);
  }
  assert.ok(FACTORS.filter(f => f.dir === 'down').length >= 10);
  assert.ok(FACTORS.filter(f => f.dir === 'up').length >= 5);
  assert.ok(FACTORS.filter(f => f.dir === 'unknown').length >= 8);
  assert.deepEqual(STAGES.map(s => s.id), [0, 1, 2, 3, 4, 5]);
  for (const s of STAGES) assert.ok(s.kill && s.method && s.goal, `stage ${s.id}`);
});

test('torque symmetry: uniform and swirl average to zero, converging flow drives', () => {
  for (let i = 0; i < 40; i++) {
    const phi = (i * Math.PI) / 20;
    assert.ok(Math.abs(netTorque(phi, 'uniform')) < 1e-9, `uniform net at ${phi}`);
    assert.equal(netTorque(phi, 'swirl'), 0);
    assert.ok(netTorque(phi, 'conv') > 4.99);
  }
  assert.ok(Math.abs(meanNetTorque('uniform')) < 1e-9);
  assert.equal(meanNetTorque('swirl'), 0);
  assert.ok(Math.abs(meanNetTorque('conv') - 5) < 1e-9);
  const taus = torqueTaus(1.1, 'uniform');
  assert.equal(taus.length, 5);
});

test('energy bookkeeping is finite and behaves like the editorial §2.7 model', () => {
  assert.ok(Math.abs(grossPower(8.5) - 2162.2) < 1.5);
  assert.equal(grossPower(0), 0);
  assert.equal(grossPower(1.0), 0);
  assert.equal(grossPower(30), 0);
  assert.ok(grossPower(15) > 0 && grossPower(15) < grossPower(12.3));
  assert.equal(spinPower(8.5, 0), 0);
  assert.ok(spinPower(8.5, 5) > spinPower(8.5, 3) * 2);
  assert.ok(structureDrag(8.5, { fair: true }) < structureDrag(8.5, { fair: false }));
  assert.ok(controlPower(8.5) > 1000 && controlPower(8.5) < 1150);
  const base = energyBreakdown(8.5, 3);
  assert.ok(base.gross > base.net && base.net > 0);
  assert.ok(base.net < base.control);
  const fairPassive = energyBreakdown(8.5, 3, { fair: true, passive: true });
  assert.ok(fairPassive.net > base.net);
  assert.ok(fairPassive.net > fairPassive.control);
  const idle = energyBreakdown(0.5, 3);
  assert.equal(idle.idle, true);
  assert.equal(idle.net, 0);
  for (const v of [0, 3, 8.5, 12.3, 15, 27.5]) {
    const e = energyBreakdown(v, 4);
    for (const value of Object.values(e)) assert.ok(Number.isFinite(value) || typeof value === 'boolean');
  }
});

test('graphics are pure SVG with interactive hooks and no raster references', () => {
  const car = caricatureSVG('carousel');
  assert.ok(car.startsWith('<svg'));
  assert.equal((car.match(/data-mag-part=/g) || []).length, 10);
  assert.equal((car.match(/class="mag-part/g) || []).length, 10);
  for (const id of SUBSYSTEMS.map(s => s.id)) assert.ok(car.includes(`data-part="${id}"`), id);
  assert.ok(!/<img|\.png|\.jpg|\.svg"/.test(car));
  const tq = torqueSVG();
  assert.ok(tq.includes('mag-face-0') && tq.includes('mag-dot') && tq.includes('mag-curve'));
  const sc = factorScatterSVG({ dir: 'all', q: '', selected: 'f4' });
  assert.equal((sc.match(/data-mag-factor=/g) || []).length, 32);
  assert.ok(sc.includes('is-selected'));
  const dimmed = factorScatterSVG({ dir: 'up', q: '', selected: 'f1' });
  assert.ok(dimmed.includes('is-dim'));
  const cp = cpChartSVG();
  assert.ok(cp.includes('0.576') && cp.includes('0.593'));
});

test('the frontend wires every study view and interaction', () => {
  const app = fs.readFileSync(path.join(root, 'prototype/app.js'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'prototype/index.html'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'prototype/styles.css'), 'utf8');
  assert.match(html, /data-tab="magnus"/);
  for (const token of ['data-mag-view', 'data-mag-part', 'data-mag-flow', 'data-mag-play', 'data-mag-tog', 'data-mag-dir', 'data-mag-factor', 'data-mag-flip', 'data-mag-stage', 'renderMagPhysics', 'startMagnusAnim', 'updateEnergyLab', 'updateTorqueLab', 'magnus-graphics.mjs']) {
    assert.ok(app.includes(token), token);
  }
  assert.match(css, /\.mag-flip/);
  assert.match(css, /\.mag-seg-btn/);
  assert.match(css, /\.en-row/);
});
