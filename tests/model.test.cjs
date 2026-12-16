const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const start = html.indexOf("    const RHO =");
const end = html.indexOf("    // 4. Three.js");
assert.ok(start >= 0 && end > start, "the pure model section must exist");

const context = {};
vm.createContext(context);
vm.runInContext(`${html.slice(start, end)}
  this.model = {
    ARCHETYPES, AEROLENS_ASSUMPTIONS, AEROLENS_CP, AEROLENS_PV,
    effectiveCp, powerAt, computeAEP, evaluateAll
  };`, context);

const {
  ARCHETYPES, AEROLENS_ASSUMPTIONS, AEROLENS_CP, AEROLENS_PV,
  effectiveCp, powerAt, computeAEP, evaluateAll
} = context.model;
const candidate = ARCHETYPES.find((arch) => arch.id === "aerolens-solar-dawt");
const previous = ARCHETYPES.find((arch) => arch.id === "toroidal-vortex-magnus");

function close(actual, expected, epsilon = 1e-8) {
  assert.ok(Math.abs(actual - expected) <= epsilon, `${actual} is not within ${epsilon} of ${expected}`);
}

test("AeroLens is registered as a unique Plate 16 with a matching builder", () => {
  assert.ok(candidate);
  assert.equal(ARCHETYPES.length, 16);
  assert.equal(new Set(ARCHETYPES.map((arch) => arch.id)).size, ARCHETYPES.length);
  assert.equal(new Set(ARCHETYPES.map((arch) => arch.plate)).size, ARCHETYPES.length);
  assert.equal(candidate.plate, "16");
  assert.equal(candidate.modelStatus, "concept");
  assert.match(html, /"aerolens-solar-dawt"\(\)/);
});

test("Cp and solar output come from explicit assumptions, not a ranking override", () => {
  const expectedCp = AEROLENS_ASSUMPTIONS.idealCp
    * AEROLENS_ASSUMPTIONS.rotorCapture
    * AEROLENS_ASSUMPTIONS.drivetrainEfficiency
    * AEROLENS_ASSUMPTIONS.ductEfficiency;
  const expectedPv = AEROLENS_ASSUMPTIONS.pvArea
    * AEROLENS_ASSUMPTIONS.meanIrradiance
    * AEROLENS_ASSUMPTIONS.pvEfficiency
    * AEROLENS_ASSUMPTIONS.pvSystemEfficiency;

  close(candidate.cpPeak, expectedCp);
  close(candidate.cpPeak, AEROLENS_CP);
  close(candidate.pvWatts, expectedPv);
  close(candidate.pvWatts, AEROLENS_PV);
  assert.ok(candidate.cpPeak < 0.593);
  assert.ok(candidate.cpPeak < previous.cpPeak);
  assert.ok(candidate.cutIn < candidate.rated && candidate.rated < candidate.cutOut);
  assert.equal(previous.modelStatus, "rejected-reference");
});

test("AeroLens is the default modeled AEP winner and the baseline is reproducible", () => {
  const results = evaluateAll(8.5, 0.12);
  const result = results.find((item) => item.arch.id === candidate.id);
  const oldResult = results.find((item) => item.arch.id === previous.id);

  assert.equal(result.rank, 1);
  assert.equal(result.score, 100);
  assert.ok(result.aep > oldResult.aep);
  close(result.aep / 1000, 25736.241669282306, 1e-6);
  close(oldResult.aep / 1000, 24495.014233761387, 1e-6);
  close(powerAt(candidate, 8.5, 0.12), 2208.1707473313304, 1e-6);
  close(effectiveCp(candidate, 8.5, 0.12), 0.5382327096757256, 1e-8);

  const highWind = evaluateAll(15, 0.05);
  const highResult = highWind.find((item) => item.arch.id === candidate.id);
  const highOld = highWind.find((item) => item.arch.id === previous.id);
  assert.equal(highResult.rank, 1);
  close(highResult.aep / 1000, 43270.19590414995, 1e-6);
  close(highOld.aep / 1000, 40455.86387079632, 1e-6);
});

test("wind and solar are separable, including at zero wind", () => {
  const pvAnnual = AEROLENS_PV * 8760;
  close(powerAt(candidate, 0, 0.12), AEROLENS_PV);
  close(computeAEP(candidate, 0, 0.12), pvAnnual);
  assert.equal(effectiveCp(candidate, 0, 0.12), 0);

  const newWindAep = computeAEP(candidate, 8.5, 0.12) - pvAnnual;
  const oldWindAep = computeAEP(previous, 8.5, 0.12) - previous.pvWatts * 8760;
  assert.ok(newWindAep > oldWindAep, "wind-only AEP also beats Plate 15 at the default, not at every wind speed");
});

test("AeroLens leads total modeled AEP across every supported slider combination", { timeout: 30000 }, () => {
  for (let windStep = 0; windStep <= 150; windStep++) {
    const wind = windStep / 10;
    for (let tiPercent = 5; tiPercent <= 35; tiPercent++) {
      const ti = tiPercent / 100;
      const results = evaluateAll(wind, ti);
      const result = results.find((item) => item.arch.id === candidate.id);
      const runnerUp = results.filter((item) => item.arch.id !== candidate.id)
        .reduce((best, item) => item.aep > best.aep ? item : best);
      if (result.rank !== 1 || result.aep <= runnerUp.aep) {
        assert.fail(`AeroLens lost at ${wind} m/s, ${tiPercent}% TI to ${runnerUp.arch.id}`);
      }
    }
  }
});
