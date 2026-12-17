import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCSV, escapeHtml, formatNumber, formatPower, statusTone, safeUrl } from '../prototype/data.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8');

test('CSV parser preserves quoted commas, escaped quotes, multiline fields and CRLF', () => {
  const parsed = parseCSV('\uFEFFid,name,description\r\nTZ-1,"Name, with comma","line one\r\nline two with ""quotes"""\r\nTZ-2,plain,\r\n');
  assert.deepEqual(parsed, [
    { id: 'TZ-1', name: 'Name, with comma', description: 'line one\nline two with "quotes"' },
    { id: 'TZ-2', name: 'plain', description: '' },
  ]);
  assert.deepEqual(parseCSV(''), []);
});

test('research counts and joined IDs match the archived datasets', () => {
  const candidates = parseCSV(read('TURBINE_ZERO_CANDIDATES.csv'));
  const ranking = parseCSV(read('TURBINE_ZERO_RANKING.csv'));
  const prior = parseCSV(read('TURBINE_ZERO_PRIOR_ART.csv'));
  const decisions = parseCSV(read('TURBINE_ZERO_REJECTIONS.csv'));
  const simulation = parseCSV(read('TURBINE_ZERO_SIMULATION.csv'));
  assert.equal(candidates.length, 175);
  assert.equal(ranking.length, 175);
  assert.equal(ranking.filter(row => row.rank_proposal).length, 153);
  assert.equal(prior.length, 49);
  assert.equal(decisions.length, 182);
  assert.equal(simulation.length, 42);
  assert.equal(new Set(candidates.map(row => row.id)).size, 175);
  const priorIds = new Set(prior.map(row => row.id));
  assert.ok(candidates.every(row => row.prior.split(';').every(id => priorIds.has(id))));
  assert.equal(candidates.filter(row => row.status === 'shortlist').length, 4);
  assert.equal(candidates.filter(row => row.status === 'proposal').length, 149);
  assert.equal(candidates.filter(row => row.status === 'reference').length, 18);
  assert.equal(candidates.filter(row => row.status === 'reject').length, 4);
});

test('prototype references exist and the atlas link remains relative', () => {
  const html = read('prototype/index.html');
  const atlas = read('index.html');
  assert.match(html, /href="\.\/styles\.css(\?[^"]*)?"/);
  assert.match(html, /src="\.\/app\.js(\?[^"]*)?"/);
  assert.match(html, /data-tab="magnus"/);
  assert.match(atlas, /href="\.\/prototype\/"/);
  assert.match(atlas, /href="\.\/prototype\/#magnus"/);

  const source = read('prototype/app.js');
  assert.match(source, /TURBINE_ZERO_TOROIDAL_MAGNUS_EDITORIAL\.md/);
  assert.match(source, /magnus: renderMagnus/);
  const paths = [...new Set([...source.matchAll(/['"](\.\.\/[^'"]+)['"]/g)].map(match => match[1]))];
  assert.ok(paths.length > 0);
  assert.ok(paths.includes('../TURBINE_ZERO_TOROIDAL_MAGNUS_EDITORIAL.md'));
  for (const relative of paths) assert.ok(fs.existsSync(path.resolve(root, 'prototype', relative)), relative);
});

test('frontend is stripped to the study: two tabs, no archive sections, no 175/180 counts', () => {
  const html = read('prototype/index.html');
  const source = read('prototype/app.js');

  assert.equal((html.match(/data-tab="/g) || []).length, 2, 'nav should have exactly two tabs');
  assert.match(source, /const TABS = \['overview', 'magnus'\]/);

  const gone = ['data-tab="candidates"', 'data-tab="models"', 'data-tab="ranking"', 'data-tab="prior"',
    'data-tab="simulation"', 'data-tab="decisions"', 'data-tab="baseline"', 'data-tab="report"',
    'detail-dialog', 'renderCandidates', 'renderModels', 'renderRanking', 'renderPrior',
    'renderSimulation', 'renderDecisions', 'renderBaseline', 'renderReport'];
  for (const token of gone) {
    assert.ok(!html.includes(token), `index.html still references ${token}`);
    assert.ok(!source.includes(token), `app.js still references ${token}`);
  }
  for (const file of ['prototype/index.html', 'prototype/app.js', 'prototype/styles.css']) {
    const text = read(file);
    assert.ok(!text.includes('175'), `${file} still contains a 175 count`);
    assert.ok(!text.includes('180 raw'), `${file} still contains the 180-rows count`);
  }

  // the data archive itself must stay in the repo
  assert.ok(fs.existsSync(path.resolve(root, 'TURBINE_ZERO_CANDIDATES.csv')));
  assert.equal(Number(read('TURBINE_ZERO_CANDIDATES.csv').split('\n').filter(line => line.trim()).length - 1), 175);
});

test('markdown rendering supports blockquotes, italics and safe links', () => {
  const source = read('prototype/app.js');
  assert.match(source, /blockquote/);
  assert.ok(source.includes('(?<!\\*)'), 'italic emphasis regex present');
  assert.match(source, /<em>/);
  const editorial = read('TURBINE_ZERO_TOROIDAL_MAGNUS_EDITORIAL.md');
  assert.match(editorial, /^> /m);
  assert.match(editorial, /\*Editorial research/);
});

test('render helpers escape untrusted data and preserve tiny model powers', () => {
  assert.equal(escapeHtml('<script a="b">&\''), '&lt;script a=&quot;b&quot;&gt;&amp;&#39;');
  assert.equal(formatNumber('1234.5678', 2), '1,234.57');
  assert.equal(formatPower('0'), '0 W');
  assert.equal(formatPower('4.087434235566235e-7'), '4.09e-7 W');
  assert.equal(formatPower('33.776'), '33.78 W');
  assert.equal(statusTone('retained-proposal'), 'teal');
  assert.equal(statusTone('rejected-reference'), 'red');
  assert.equal(safeUrl('javascript:alert(1)'), '');
  assert.equal(safeUrl('https://example.com/x'), 'https://example.com/x');
});
