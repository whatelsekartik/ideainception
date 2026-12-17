// Pure SVG caricatures, infographics and data for the Plate 15 editorial study.
// No raster images: every graphic is generated markup. Values mirror the editorial.

export const SUBSYSTEMS = [
  { id: 'pv', n: 1, label: 'PV crown collar', role: '12-facet solar ring on the crown bevel; adds a flat 115 W in every atlas equation.', note: 'Legit solar — but 1,007.4 kWh/yr of the headline 24,495 is sunlight, not wind. Zero evidentiary value for the Magnus claim; never let it appear in a Cp discussion.', fix: 'Report wind-only and total in separate columns (the AeroLens rule).' },
  { id: 'slot', n: 2, label: 'Ejector suction ring', role: 'Elevated slot ring with six fins, labelled a "jet-inspired boundary-layer booster".', note: 'A passive slot can bleed the diffuser boundary layer — genuinely useful and patented (P03). But a slot that injects needs a pressure source; no plenum or bleed path is modelled.', fix: 'Measure throat and wall static pressures first, then decide whether the slot is a turbine or a hole.' },
  { id: 'brim', n: 3, label: 'Diffuser crown + 360° brim', role: 'Flared crown with a hard flange at y = 3.28–3.68, brim radius 1.80.', note: 'The one part with a real pedigree: brim vortices drop base pressure and pull 2–5× mass flow (Ohya wind-lens). But the diffuser can carry ~69% of total wind load at the 28 m/s cut-out — and no structure is modelled.', fix: 'FE storm load cases at cut-out; sweep brim height (h/D > 0.1 saturates); publish Cₚ against throat, brim and capture areas.' },
  { id: 'stator', n: 4, label: 'Ten stator vanes', role: 'Stationary cambered vanes at radius 1.34, set to impose swirl for the core.', note: 'Swirl is perpendicular to the radius, so per the symmetry derivation the stators contribute zero direct carousel torque. They only set inlet conditions for the core.', fix: 'Angle-of-attack sweep with a torque balance; A/B the core in and out at matched flow.' },
  { id: 'carousel', n: 5, label: 'Magnus carousel', role: 'Five vertical cylinders on two spoked rings; orbit radius 0.84 — the heart of the machine.', note: 'The deep question: in uniform inflow, forward-half and braking-half torques cancel exactly (τ = −ρΓ(r·U_air)). The carousel may only turn if the shroud feeds it radial flow.', fix: 'Stage-2 bench: one cylinder on a low-friction arm, uniform vs converging flow. Kill if net torque ≤ bearing friction everywhere.' },
  { id: 'cylinder', n: 6, label: 'Cylinder details', role: 'r = 0.088, h = 1.66, three "Thom" fence discs and twin helical strakes (1.6 turns).', note: 'The code says the strakes exist "so local Magnus spin reads unmistakably" — they are decoration that adds drag and tonal noise. Fences may help; nothing is measured. Re ≈ 1.0×10⁵ here: subcritical.', fix: 'Force data with and without strakes/fences at scale Reynolds number; delete what does not pay for itself.' },
  { id: 'core', n: 7, label: 'Contra-rotating core', role: 'Four-blade helical runner, r = 0.43, opposite twist, on a fixed axle.', note: 'Swirl recovery is real — but the core blocks ~18% of the throat before struts and cylinder shadows count, its reaction torque on the fixed axle is uncounted, and no torque path to the generator is modelled.', fix: 'Core in/out A/B with pressure taps; close the reaction-torque budget into the tower.' },
  { id: 'bell', n: 8, label: 'Lower Venturi bell', role: 'Converging lathe shell, inner radius ≈ 1.00, y = 0.96–1.36.', note: 'The contraction is where radial velocity lives — the only clean torque lever in the symmetry derivation. But the coded duct is vertical while the wake halo sits downstream: what inflow the shroud actually sees was never defined.', fix: 'Traverse U_r at the orbit plane, brim on vs off, before believing any carousel story.' },
  { id: 'drum', n: 9, label: 'Generator drum', role: 'Textured plinth and drum at the base — visually a generator.', note: 'There is no generator: no efficiency, no drivetrain, no bearings, no torque path. The energy bill stops exactly where the money starts.', fix: 'Instrumented dyno: torque transducers on every shaft, real generator + rectifier, a written Sankey at four wind speeds.' },
  { id: 'wake', n: 10, label: 'Wake vortex halo', role: 'Dashed toroidal callout downstream of the machine — the "toroidal vortex" of the title.', note: 'Purely decorative in the model (it breathes with wind speed). The real brim vortex sits at the crown, above the orbit — if its radial motion never reaches the cylinders, the namesake does no work.', fix: 'PIV or multi-hole traverse of the brim wake and the orbit plane; map where the radial velocity actually is.' },
];

// evi: 0 none · 1 rough estimate · 2 literature/prior art · 3 measured elsewhere
// impact: 1 small — 5 decisive for the net outcome. dir: up / down / unknown
export const FACTORS = [
  { id: 'f1', name: 'Carousel net torque in uniform flow', dir: 'unknown', evi: 0, impact: 5, note: 'Symmetry argument says the mean torque is ≈ 0 — untested.', fix: 'Stage-2 bench: force balance, uniform vs converging flow.' },
  { id: 'f2', name: 'Radial flow from the shroud at orbit radius', dir: 'unknown', evi: 0, impact: 5, note: 'The only clean torque lever; could be decisive either way.', fix: 'PIV / traverse of U_r at the orbit circle, brim on vs off.' },
  { id: 'f3', name: 'Spin ratio S of the five cylinders', dir: 'up', evi: 2, impact: 4, note: 'Defines C_L, C_D and the spin bill — not even an input in the atlas today.', fix: 'Make S a first-class parameter; sweep 0–6 on the Stage-1 rig.' },
  { id: 'f4', name: 'Spin power (viscous torque on spinning cylinders)', dir: 'down', evi: 3, impact: 5, note: '≈100–500 W for five cylinders at S = 3–5; every real design’s grave.', fix: 'Torque transducers on each spin shaft; publish gross and net.' },
  { id: 'f5', name: 'Spin-drive method', dir: 'unknown', evi: 2, impact: 4, note: 'Motor vs gearing vs passive pickup decides who pays the spin bill.', fix: 'TZ-108 passive pickup vs motorised head-to-head.' },
  { id: 'f6', name: 'Orbiting-structure drag', dir: 'down', evi: 1, impact: 4, note: 'Cylinders, rings and struts pushed through air at the model’s own TSR.', fix: 'C_D vs Re on the arm assembly; consider fairing.' },
  { id: 'f7', name: 'Reference-area definition', dir: 'unknown', evi: 2, impact: 4, note: 'Throat vs brim vs capture: up to ~2× in reported Cₚ.', fix: 'Publish all three areas with every number.' },
  { id: 'f8', name: 'Brim augmentation (torque-independent)', dir: 'up', evi: 3, impact: 4, note: 'Proven idea: 2–5× mass flow in wind-lens experiments.', fix: 'Stage-3 shroud-only traverse; brim-height sweep.' },
  { id: 'f9', name: 'Diffuser separation / pressure recovery', dir: 'down', evi: 2, impact: 3, note: 'A separated diffuser is a brake; aggressive cones separate.', fix: 'Wall static taps; slow the expansion; optimise rotor+diffuser together.' },
  { id: 'f10', name: 'Core blockage + swirl recovery', dir: 'unknown', evi: 1, impact: 3, note: 'Recovers swirl but blocks ~18% of the throat.', fix: 'Core in/out A/B at matched flow.' },
  { id: 'f11', name: 'Stator-imposed swirl', dir: 'unknown', evi: 1, impact: 2, note: 'Sets core inlet conditions; zero direct torque per the derivation.', fix: 'Incidence sweep with a torque balance.' },
  { id: 'f12', name: 'Cylinder-to-wall clearance (≈7 cm)', dir: 'unknown', evi: 1, impact: 3, note: 'Wall interference can shift C_L and C_D by tens of percent.', fix: 'Clearance sweep in Stage 4.' },
  { id: 'f13', name: 'Fence discs ("Thom")', dir: 'up', evi: 1, impact: 2, note: 'End-plate effect may raise effective C_L — plausible, unverified.', fix: 'A/B test with and without.' },
  { id: 'f14', name: 'Helical strakes', dir: 'down', evi: 1, impact: 2, note: 'Code admits they are visual; real strakes add drag and noise.', fix: 'Remove or justify with force data.' },
  { id: 'f15', name: 'Reynolds number (Re ≈ 1.0×10⁵)', dir: 'unknown', evi: 2, impact: 3, note: 'Subcritical; spin pushes toward the drag crisis where C_D can halve.', fix: 'Test at scale-Re or document the scale effect.' },
  { id: 'f16', name: 'Self-start at cut-in 1.2 m/s', dir: 'down', evi: 3, impact: 4, note: 'Magnus devices notoriously need a kick; five drag-heavy cylinders at rest.', fix: 'Start-torque map at 1–3 m/s, S = 0 vs S > 0.' },
  { id: 'f17', name: 'Ground / intake boundary layer', dir: 'down', evi: 1, impact: 3, note: 'Intake sits ~1 m up in a 3.9 m machine: sheared, distorted inflow.', fix: 'Ground-plane vs elevated traverse.' },
  { id: 'f18', name: 'Yaw / veering (axisymmetry)', dir: 'up', evi: 2, impact: 3, note: 'Round machine = a genuine advantage — but yawGamma 0.04 is an assumption.', fix: 'Test in sheared and veering flow; replace the hand-set gamma.' },
  { id: 'f19', name: 'Own-wake re-ingestion', dir: 'down', evi: 1, impact: 3, note: 'The carousel passes through its own disturbed air every revolution.', fix: 'Time-resolved traverse synchronised to orbit.' },
  { id: 'f20', name: 'Bearing and seal friction', dir: 'down', evi: 1, impact: 2, note: 'Five spin shafts plus carousel plus core; eats small torques first.', fix: 'Breakaway and running torque, cold and hot.' },
  { id: 'f21', name: 'Drivetrain and generator efficiency', dir: 'down', evi: 1, impact: 3, note: 'Completely unmodelled — the drum is a textured cylinder.', fix: 'Stage-4 dyno with a real generator and rectifier.' },
  { id: 'f22', name: 'Structural loads at 28 m/s cut-out', dir: 'down', evi: 3, impact: 4, note: 'The brim can carry ~69% of total wind load; storm loads dominate.', fix: 'FE load cases; storm feathering or furling.' },
  { id: 'f23', name: 'Fatigue (5×/rev load cycles)', dir: 'down', evi: 2, impact: 3, note: '10⁸-cycle regime within years — the classic VAWT problem.', fix: 'Strain gauges in Stage 4; rainflow budget.' },
  { id: 'f24', name: 'Acoustics (blade-pass + strake tones)', dir: 'down', evi: 1, impact: 2, note: '~15 Hz blade-pass with harmonics, spin-shaft tones, shedding noise.', fix: 'Spectrum survey at ≥ 10× blade-pass frequency.' },
  { id: 'f25', name: 'Icing, dust, debris', dir: 'down', evi: 1, impact: 2, note: 'Spinning cylinders ingest everything; accretion changes C_L.', fix: 'De-ice option, filtration, inspection interval.' },
  { id: 'f26', name: 'Wildlife and safety', dir: 'up', evi: 2, impact: 2, note: 'Low tip speed is a real plus; exposed rotating machinery is not.', fix: 'Guard the intake ring; document tip speeds.' },
  { id: 'f27', name: 'PV collar output (115 W)', dir: 'up', evi: 1, impact: 2, note: '4.1% of headline AEP, zero wind evidence.', fix: 'Wind-only and total reported separately.' },
  { id: 'f28', name: 'Cost and part count', dir: 'down', evi: 1, impact: 4, note: 'Five spin shafts + ten stators + core + brim vs three blades.', fix: 'BOM costing after Stage 4, not before.' },
  { id: 'f29', name: 'Maintenance access', dir: 'down', evi: 1, impact: 3, note: 'Every spin shaft is a service item; availability loss compounds.', fix: 'Sealed-for-life or scheduled-swap design.' },
  { id: 'f30', name: 'Novelty / freedom to operate', dir: 'down', evi: 3, impact: 4, note: 'All seven subsystems are disclosed (P01/P05/P06/P26/P03/P48/P30).', fix: 'Claim chart + attorney search before any patent spend.' },
  { id: 'f31', name: 'Spin-cost inflation in published Cₚ', dir: 'down', evi: 3, impact: 3, note: 'Magnus Cₚs in the literature routinely exclude spin parasitic.', fix: 'Require gross and net Cₚ from any source.' },
  { id: 'f32', name: 'Subsystem interference (2+1 coupling)', dir: 'unknown', evi: 1, impact: 4, note: 'Stator wake → cylinder → core effects do not add linearly.', fix: 'Stage-4 A/B/C isolation matrix.' },
];

export const CAVEATS = [
  { title: 'Cₚ 0.576 is hand-set', fix: 'Wind-tunnel force balance on the subscale — or validated URANS with grid convergence. Report Cₚ against throat, brim and capture areas. Only then update any displayed number.' },
  { title: 'Energy is not closed', fix: 'Instrumented energy Sankey at four wind speeds: torque transducers on every shaft, generator DC output, PV as a separate column. If a term cannot be measured, it cannot be claimed.' },
  { title: 'Carousel torque is symmetry-fragile', fix: 'Stage-2 bench: one cylinder, low-friction arm, uniform vs converging nozzle. Kill if τ_net ≤ friction in both, or ≤ 0 in uniform flow with no recovery under measured radial velocity.' },
  { title: 'Spin ratio is not an input', fix: 'Add S as a first-class parameter everywhere — bench, solver, atlas — fed only by measured C_L(S), C_D(S), Q_spin(S) curves.' },
  { title: 'Start-up is assumed, not shown', fix: 'Start-torque vs wind-speed map at S = 0 and S > 0. Compare passive pickup (TZ-108), scoop (TZ-109) and motorised spin. If none beats friction, the 1.2 m/s cut-in is fiction.' },
  { title: '"Zero yaw lag" is geometry, not evidence', fix: 'Veering-flow and ground-effect traverses; replace hand-set yawGamma 0.04 with measured sensitivity. Axisymmetry is real — shear and own-wake are not yaw problems.' },
  { title: 'Prior art covers every subsystem', fix: 'Either accept reference status — the current, correct call — or fund a claim chart and design-around study after Stage 4 produces positive net data.' },
  { title: 'PV mixes into the wind headline', fix: 'Always publish wind-only and total columns (the AeroLens rule). The collar gets its own line, its own evidence, its own disclaimer.' },
];

export const STAGES = [
  { id: 0, name: 'Desk', span: 'days', goal: 'Close the Sankey on paper; define the three areas; write the uncertainty budget.', method: 'Recompute every term from measured component data where it exists; label every assumption.', kill: 'If required net Cₚ at measured component efficiencies exceeds the Betz capture-area limit, re-scale ambition before cutting metal.' },
  { id: 1, name: 'Single cylinder', span: '1–2 weeks', goal: 'Measure C_L(S), C_D(S), Q_spin(S) at Re ≈ 10⁵ — Plate 15’s actual regime.', method: 'Uniform tunnel, force balance + torque transducer, S = 0–6.', kill: 'If L·U never exceeds Q_spin·ω + drag across S = 0–6, the Magnus conversion path is dead at this scale — regardless of shroud.' },
  { id: 2, name: 'Torque symmetry', span: '1 week · decisive', goal: 'Direct test of the τ = −ρΓ(r·U_air) derivation.', method: 'One cylinder on a low-friction arm; uniform flow, converging nozzle, swirl generator.', kill: 'If mean azimuthal torque ≤ bearing friction everywhere including converging flow, the carousel concept is dead — and the answer is worth more than a year of rendering.' },
  { id: 3, name: 'Shroud only', span: '1 week', goal: 'Does the toroidal vortex deliver radial flow where the cylinders sit?', method: 'No moving parts: traverse U_x, U_r, swirl at the orbit plane; brim on/off; slot open/closed; core in/out.', kill: 'If radial velocity at the orbit is ≈ 0, the only clean torque lever is gone.' },
  { id: 4, name: 'Coupled subscale', span: '1–2 months', goal: 'Two instrumented cylinders inside the shroud; full Sankey; isolation matrix.', method: 'A/B/C subsystem isolation; gross and net at four wind speeds.', kill: 'Net electrical < 50% of a bare 3-blade control at the same capture area across the wind range — walk away and publish the negative result.' },
  { id: 5, name: 'Field, 30+ days', span: 'one month+', goal: 'Loads, noise spectrum, start/stop statistics, icing/dust, availability, PV vs wind separation.', method: 'Subscale field trial with full instrumentation and a written uncertainty budget.', kill: 'Only now does a performance number exist that a stranger should believe.' },
];

export const CP_BARS = [
  { label: 'Betz (16/27)', value: 0.593, tone: 'muted', note: 'theory, open rotor' },
  { label: 'Plate 15 typed', value: 0.576, tone: 'sienna', note: 'hand-set input' },
  { label: 'Plate 15 effective @8.5', value: 0.5748, tone: 'sienna', note: 'after η_TI only' },
  { label: 'AeroLens target', value: 0.541, tone: 'teal', note: '0.593×.95×.97×.99' },
  { label: 'Savonius (atlas)', value: 0.195, tone: 'teal', note: 'drag rotor reference' },
];

// ── torque lab math ────────────────────────────────────────────────────────
export const N_CYL = 5;
export function torqueTaus(phi, mode) {
  const taus = [];
  for (let k = 0; k < N_CYL; k++) {
    const a = phi + (k * 2 * Math.PI) / N_CYL;
    taus.push(mode === 'uniform' ? Math.cos(a) : mode === 'swirl' ? 0 : 1);
  }
  return taus;
}
export function netTorque(phi, mode) { return torqueTaus(phi, mode).reduce((s, t) => s + t, 0); }
export function meanNetTorque(mode, samples = 720) {
  let s = 0;
  for (let i = 0; i < samples; i++) s += netTorque((i * 2 * Math.PI) / samples, mode);
  return s / samples;
}

// ── energy lab math (illustrative bookkeeping, editorial §2.7) ─────────────
export const ENERGY = { rho: 1.225, aRef: 10, r: 0.088, h: 1.66, Cf: 0.004, bear: 30, drive: 0.18, cp: 0.576, etaTi: 0.99796, cutIn: 1.2, rated: 12.3, cutOut: 28, tsr: 3.1, rPhys: 1.38, rOrb: 0.84, controlCp: 0.35, controlDriv: 0.81 };

export function grossPower(v) {
  const E = ENERGY;
  if (v <= E.cutIn || v >= E.cutOut) return 0;
  let cp = E.cp * E.etaTi;
  if (v < E.cutIn + 2.2) { const u = (v - E.cutIn) / 2.2; cp *= u * u * (3 - 2 * u); }
  else if (v > E.rated) cp *= Math.pow(E.rated / v, 3);
  return 0.5 * E.rho * E.aRef * v * v * v * cp;
}
export function spinPower(v, s, n = N_CYL) {
  const E = ENERGY;
  if (s <= 0 || v <= 0) return 0;
  const uRep = Math.sqrt(v * v + (s * s * v * v) / 2);
  const tau = 0.5 * E.rho * uRep * uRep * E.Cf;
  const area = 2 * Math.PI * E.r * E.h;
  const q = E.r * tau * area;
  const omega = (s * v) / E.r;
  return n * q * omega;
}
export function structureDrag(v, { fair = false } = {}) {
  const E = ENERGY;
  if (v <= 0) return 0;
  const cd = fair ? 0.2 : 0.5;
  const area = N_CYL * 2 * E.r * E.h + 2 * (2 * 0.026) * (2 * Math.PI * E.rOrb) + 0.12;
  const drag = 0.5 * E.rho * v * v * area * cd;
  const omega = (E.tsr * v) / E.rPhys;
  return drag * omega * E.rOrb;
}
export function controlPower(v) {
  const E = ENERGY;
  if (v <= 0) return 0;
  return E.controlCp * E.controlDriv * 0.5 * E.rho * E.aRef * v * v * v;
}
export function energyBreakdown(v, s, { fair = false, passive = false } = {}) {
  const gross = grossPower(v);
  if (gross <= 0) return { gross: 0, spin: 0, drag: 0, bear: 0, after: 0, net: 0, control: controlPower(v), idle: true };
  const spin = passive ? 0 : spinPower(v, s);
  const drag = structureDrag(v, { fair });
  const bear = ENERGY.bear;
  const after = gross - spin - drag - bear;
  const net = after > 0 ? after * (1 - ENERGY.drive) : after;
  return { gross, spin, drag, bear, after, net, control: controlPower(v), idle: false };
}

// ── caricature: Plate 15 side cutaway (pure SVG) ──────────────────────────
export function caricatureSVG(active = 'carousel', { markers = true } = {}) {
  const hot = (id, x, y) => `<g class="mag-marker${active === id ? ' is-active' : ''}" data-mag-part="${id}" transform="translate(${x},${y})" role="button" tabindex="0" aria-label="${SUBSYSTEMS.find(s => s.id === id).label}"><circle r="10"/><text y="3.5">${SUBSYSTEMS.find(s => s.id === id).n}</text></g>`;
  const part = (id, inner) => `<g class="mag-part${active === id ? ' is-active' : ''}" id="part-${id}" data-part="${id}">${inner}</g>`;
  const markerList = markers ? hot('pv', 358, 66)+hot('slot', 258, 74)+hot('brim', 330, 92)+hot('stator', 258, 252)+hot('carousel', 130, 268)+hot('cylinder', 118, 176)+hot('core', 188, 282)+hot('bell', 148, 330)+hot('drum', 268, 352)+hot('wake', 414, 206) : '';
  return `<svg class="mag-figure${active ? ' is-focus' : ''}" viewBox="0 0 460 400" aria-label="Interactive cutaway caricature of the Toroidal Vortex-Magnus Turbine">
  <rect x="0" y="0" width="460" height="400" fill="#f4f0e6"/>
  <g stroke="#e7e0d3" stroke-width=".6">${Array.from({ length: 12 }, (_, i) => `<line x1="${i * 40}" y1="0" x2="${i * 40}" y2="400"/>`).join('')}${Array.from({ length: 10 }, (_, i) => `<line x1="0" y1="${i * 40}" x2="460" y2="${i * 40}"/>`).join('')}</g>
  <!-- wind -->
  <g class="mag-wind" stroke="#1e5f63" stroke-width="1.6" fill="none" stroke-dasharray="6 6">
    <path d="M18,205 H150"/><path d="M8,240 H140"/><path d="M24,172 H138"/><path d="M14,272 H132"/>
  </g>
  <g fill="#1e5f63"><path d="M150,205 l-9,-4 v8 z"/><path d="M140,240 l-9,-4 v8 z"/><path d="M138,172 l-9,-4 v8 z"/><path d="M132,272 l-9,-4 v8 z"/></g>
  <!-- ground -->
  <g stroke="#1a1917" stroke-width="1.6"><line x1="16" y1="378" x2="444" y2="378"/></g>
  <g stroke="#6e685e" stroke-width="1">${Array.from({ length: 18 }, (_, i) => `<line x1="${24 + i * 24}" y1="378" x2="${16 + i * 24}" y2="388"/>`).join('')}</g>
  ${part('drum', `<g fill="#2c2a26" stroke="#1a1917" stroke-width="1.4"><polygon points="162,352 172,344 248,344 258,352 258,374 162,374"/><rect x="186" y="322" width="48" height="24" rx="4"/></g><line x1="186" y1="334" x2="234" y2="334" stroke="#b84a27" stroke-width="3"/><g fill="#f4f0e6">${Array.from({ length: 6 }, (_, i) => `<circle cx="${172 + i * 14}" cy="358" r="2.4"/>`).join('')}</g><path d="M214,326 l-7,9 h6 l-4,8" stroke="#e3efec" stroke-width="0" fill="none"/>`)}
  ${part('bell', `<g fill="none" stroke="#1a1917" stroke-width="2.4"><path d="M150,322 C154,304 162,292 174,284"/><path d="M270,322 C266,304 258,292 246,284"/></g><g stroke="#1e5f63" stroke-width="2" fill="none"><path d="M150,322 C154,306 161,296 172,289"/><path d="M270,322 C266,306 259,296 248,289"/></g><text x="210" y="316" class="mag-think" text-anchor="middle">inflow direction?</text>`)}
  ${part('stator', `<g fill="#8fb7ae" stroke="#1a1917" stroke-width="1.2"><path d="M186,246 l14,-12 5,6 -14,12 z"/><path d="M234,246 l-14,-12 -5,6 14,12 z"/><path d="M210,258 l0,-16 6,0 0,16 z"/></g>`)}
  ${part('core', `<g stroke="#1a1917" stroke-width="2" fill="none"><line x1="210" y1="130" x2="210" y2="272"/><path d="M210,148 q16,9 0,18 q-16,9 0,18 q16,9 0,18 q-16,9 0,18" stroke="#b84a27" stroke-width="3"/></g><circle cx="210" cy="130" r="7" fill="#2c2a26" stroke="#1a1917" stroke-width="1.4"/>`)}
  ${part('carousel', `<g><ellipse cx="210" cy="238" rx="66" ry="13" fill="none" stroke="#1a1917" stroke-width="2"/><ellipse cx="210" cy="238" rx="12" ry="4" fill="#2c2a26"/></g>
    <g class="mag-spin"><g transform="translate(144,196)"><rect x="-11" y="-46" width="22" height="92" rx="10" fill="#dfe9e5" stroke="#1a1917" stroke-width="1.6"/><g fill="#1a1917"><circle cx="-4" cy="-32" r="2.6"/><circle cx="4" cy="-32" r="2.6"/></g><path d="M-4,-24 q4,4 8,0" stroke="#1a1917" stroke-width="1.4" fill="none"/><path d="M-6,4 q6,10 0,20 q-6,10 0,18" stroke="#1e5f63" stroke-width="1.6" fill="none"/><ellipse cx="0" cy="-44" rx="13" ry="4" fill="#2c2a26"/><ellipse cx="0" cy="0" rx="13" ry="4" fill="#2c2a26"/><ellipse cx="0" cy="42" rx="13" ry="4" fill="#2c2a26"/></g>
    <g transform="translate(276,196)"><rect x="-11" y="-46" width="22" height="92" rx="10" fill="#dfe9e5" stroke="#1a1917" stroke-width="1.6"/><g fill="#1a1917"><circle cx="-4" cy="-32" r="2.6"/><circle cx="4" cy="-32" r="2.6"/></g><path d="M-4,-24 q4,4 8,0" stroke="#1a1917" stroke-width="1.4" fill="none"/><path d="M6,4 q-6,10 0,20 q6,10 0,18" stroke="#1e5f63" stroke-width="1.6" fill="none"/><ellipse cx="0" cy="-44" rx="13" ry="4" fill="#2c2a26"/><ellipse cx="0" cy="0" rx="13" ry="4" fill="#2c2a26"/><ellipse cx="0" cy="42" rx="13" ry="4" fill="#2c2a26"/></g>
    <g transform="translate(188,234)"><rect x="-10" y="-42" width="20" height="84" rx="9" fill="#dfe9e5" stroke="#1a1917" stroke-width="1.6"/><g fill="#1a1917"><circle cx="-4" cy="-28" r="2.4"/><circle cx="4" cy="-28" r="2.4"/></g><path d="M-4,-20 q4,3 8,0" stroke="#1a1917" stroke-width="1.3" fill="none"/><path d="M9,-38 q7,2 6,8" stroke="#1e5f63" stroke-width="1.4" fill="none"/><circle cx="13" cy="-34" r="3" fill="#8fb7ae" stroke="#1a1917" stroke-width="1"/></g>
    <g transform="translate(232,234)"><rect x="-10" y="-42" width="20" height="84" rx="9" fill="#dfe9e5" stroke="#1a1917" stroke-width="1.6"/><g fill="#1a1917"><circle cx="-4" cy="-28" r="2.4"/><circle cx="4" cy="-28" r="2.4"/></g><path d="M-4,-20 q4,3 8,0" stroke="#1a1917" stroke-width="1.3" fill="none"/></g></g>
    <g transform="translate(304,150)"><rect x="-26" y="-17" width="52" height="26" rx="8" fill="#fcfaf5" stroke="#1a1917" stroke-width="1.4"/><path d="M-26,2 l-8,8 8,2" fill="#fcfaf5" stroke="#1a1917" stroke-width="1.4"/><text y="1" text-anchor="middle" class="mag-think">τ = ?</text></g>`)}
  ${part('cylinder', `<g stroke="#b84a27" stroke-width="1.6" fill="none"><path d="M124,168 q-10,12 0,24"/><path d="M296,168 q10,12 0,24"/></g><text x="210" y="290" class="mag-cap" text-anchor="middle">5 cylinders · S unknown · r = 0.088</text>`)}
  ${part('brim', `<g stroke="#1a1917" stroke-width="3" fill="none"><path d="M166,138 L134,98"/><path d="M254,138 L286,98"/><path d="M104,98 L140,94" stroke-width="5"/><path d="M280,94 L316,98" stroke-width="5"/></g><g stroke="#1e5f63" stroke-width="1.6" fill="none"><path d="M168,136 L138,102"/><path d="M252,136 L282,102"/></g>`)}
  ${part('pv', `<g fill="#8fb7ae" stroke="#1a1917" stroke-width="1.3"><path d="M144,110 l22,16 v10 l-22,-16 z"/><path d="M276,110 l-22,16 v10 l22,-16 z"/></g><g stroke="#1e5f63" stroke-width=".8"><line x1="150" y1="119" x2="164" y2="129"/><line x1="270" y1="119" x2="256" y2="129"/></g><g transform="translate(404,52)" stroke="#b84a27" stroke-width="1.8" fill="none"><circle r="10"/><path d="M0,-16 v-6 M0,16 v6 M-16,0 h-6 M16,0 h6 M-11,-11 l-4,-4 M11,11 l4,4 M-11,11 l-4,4 M11,-11 l4,-4"/></g>`)}
  ${part('slot', `<g fill="#2c2a26" stroke="#1a1917" stroke-width="1.3"><path d="M176,80 h68 v8 h-68 z"/></g><g stroke="#1e5f63" stroke-width="1.5" fill="none"><path d="M188,74 v-12 M210,72 v-14 M232,74 v-12"/></g><g fill="#2c2a26">${Array.from({ length: 6 }, (_, i) => `<rect x="${180 + i * 11}" y="80" width="3" height="10"/>`).join('')}</g>`)}
  ${part('wake', `<g stroke="#b84a27" stroke-width="1.8" fill="none" stroke-dasharray="5 5"><ellipse cx="366" cy="206" rx="30" ry="56"/><path d="M366,150 q14,56 0,112"/><path d="M336,206 q30,-14 60,0"/></g><path d="M366,140 q10,-6 4,-14" stroke="#b84a27" stroke-width="1.6" fill="none"/><text x="366" y="286" class="mag-cap" text-anchor="middle">wake halo</text>`)}
  ${markerList}
  <text x="16" y="26" class="mag-cap">PLATE 15 · CUTAWAY CARICATURE${markers ? ' · HOVER / TAP A NUMBER' : ''}</text>
</svg>`;
}

// ── torque lab scaffolding (dynamic nodes updated by app.js) ───────────────
export function torqueSVG() {
  const R = 108, cx = 210, cy = 170;
  const cyls = Array.from({ length: N_CYL }, (_, k) => {
    const a = (k * 2 * Math.PI) / N_CYL;
    const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
    return `<g class="mag-tcyl" id="mag-face-${k}" transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><circle r="13" fill="#dfe9e5" stroke="#1a1917" stroke-width="1.6"/><g fill="#1a1917"><circle cx="-4" cy="-3" r="2.2"/><circle cx="4" cy="-3" r="2.2"/></g><path d="M-4,4 q4,3 8,0" stroke="#1a1917" stroke-width="1.3" fill="none"/></g><g id="mag-arrow-${k}"><line x1="0" y1="0" x2="46" y2="0" stroke="#1e5f63" stroke-width="4" stroke-linecap="round"/><path d="M46,0 l-10,-5 v10 z" fill="#1e5f63"/></g>`;
  }).join('');
  const grid = Array.from({ length: 8 }, (_, i) => `<line x1="${i * 60}" y1="0" x2="${i * 60}" y2="70" stroke="#e7e0d3" stroke-width=".6"/>`).join('');
  const cosPath = Array.from({ length: 85 }, (_, i) => {
    const phi = (i / 84) * 2 * Math.PI;
    const x = (i / 84) * 420;
    const y = 35 - 24 * Math.cos(phi);
    return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  return `<svg class="mag-torque" id="mag-torque-svg" viewBox="0 0 420 300" aria-label="Interactive torque lab plan view">
  <rect width="420" height="300" fill="#f4f0e6"/>
  <g class="mag-flow-arrows" stroke="#1e5f63" stroke-width="1.6" stroke-dasharray="6 5" fill="none"><path d="M14,60 H130"/><path d="M14,170 H120"/><path d="M14,278 H130"/></g>
  <g fill="#1e5f63"><path d="M130,60 l-9,-4 v8 z"/><path d="M120,170 l-9,-4 v8 z"/><path d="M130,278 l-9,-4 v8 z"/></g>
  <g class="mag-conv" opacity="0" stroke="#b84a27" stroke-width="2" fill="none"><path d="M210,42 v34"/><path d="M340,170 h-34"/><path d="M210,296 v-34"/><path d="M80,170 h34"/><path d="M210,76 l-6,-9 m6,9 l6,-9" /></g>
  <g class="mag-swirl" opacity="0" stroke="#b84a27" stroke-width="2" fill="none"><path d="M150,170 a60,60 0 0 1 120,0" transform="rotate(-30 210 170)"/><path d="M262,146 l10,4 -6,9"/><path d="M270,170 a60,60 0 0 1 -120,0" transform="rotate(-30 210 170)"/><path d="M158,194 l-10,-4 6,-9"/></g>
  <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#6e685e" stroke-width="1.4" stroke-dasharray="3 5"/>
  <circle cx="${cx}" cy="${cy}" r="8" fill="#2c2a26"/>
  <g>${cyls}</g>
  <text x="14" y="24" class="mag-cap">PLAN VIEW · WIND → · ARROWS = INSTANTANEOUS FORCE ON EACH CYLINDER</text>
  <g transform="translate(0,232)"><svg width="420" height="66" viewBox="0 0 420 66">${grid}<line x1="0" y1="35" x2="420" y2="35" stroke="#d8d0bf"/><path id="mag-curve" d="${cosPath}" fill="none" stroke="#1e5f63" stroke-width="2"/><circle id="mag-dot" cx="0" cy="11" r="5" fill="#b84a27"/><text x="6" y="14" class="mag-cap">single-cylinder τ(φ) · net bar below</text></svg></g>
</svg>`;
}

// ── Cₚ comparison bars ─────────────────────────────────────────────────────
export function cpChartSVG() {
  const max = 0.62, w = 400, x0 = 175;
  return `<svg class="mag-cp" viewBox="0 0 620 ${CP_BARS.length * 34 + 18}" aria-label="Power coefficient comparison">
  ${CP_BARS.map((b, i) => {
    const y = i * 34 + 8;
    const bw = (b.value / max) * w;
    const fill = b.tone === 'sienna' ? '#b84a27' : b.tone === 'teal' ? '#1e5f63' : '#a9a294';
    return `<g><text x="0" y="${y + 12}" class="mag-lbl">${b.label}</text><rect x="${x0}" y="${y}" width="${bw.toFixed(1)}" height="16" fill="${fill}" opacity=".85"/><text x="${(x0 + bw + 6).toFixed(1)}" y="${y + 13}" class="mag-val">${b.value.toFixed(3)}</text><text x="${x0}" y="${y + 28}" class="mag-sub">${b.note}</text></g>`;
  }).join('')}
  <line x1="${(x0 + (0.593 / max) * w).toFixed(1)}" y1="4" x2="${(x0 + (0.593 / max) * w).toFixed(1)}" y2="${CP_BARS.length * 34 + 4}" stroke="#1a1917" stroke-dasharray="3 4"/>
</svg>`;
}

// ── factor scatter ─────────────────────────────────────────────────────────
export function factorScatterSVG({ dir = 'all', q = '', selected = 'f1' } = {}) {
  const buckets = new Map();
  FACTORS.forEach(f => {
    const key = `${f.evi}:${f.impact}`;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(f);
  });
  const x0 = 90, dx = 165, y0 = 330, dy = 66;
  const pos = new Map();
  buckets.forEach((list, key) => {
    const [evi, impact] = key.split(':').map(Number);
    list.forEach((f, i) => {
      const col = i % 4, row = Math.floor(i / 4);
      pos.set(f.id, { x: x0 + evi * dx + (col - (Math.min(list.length, 4) - 1) / 2) * 24, y: y0 - (impact - 1) * dy - row * 26 });
    });
  });
  const needle = q.trim().toLowerCase();
  const bubbles = FACTORS.map(f => {
    const p = pos.get(f.id);
    const matchDir = dir === 'all' || f.dir === dir;
    const matchQ = !needle || f.name.toLowerCase().includes(needle) || f.note.toLowerCase().includes(needle);
    const visible = matchDir && matchQ;
    const fill = f.dir === 'up' ? '#1e5f63' : f.dir === 'down' ? '#b84a27' : '#8a8478';
    const r = 5 + f.impact * 1.7;
    return `<g class="mag-bubble${selected === f.id ? ' is-selected' : ''}${visible ? '' : ' is-dim'}" data-mag-factor="${f.id}" transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)})" role="button" tabindex="0" aria-label="${f.name}"><circle r="${r}" fill="${fill}" opacity=".82"/><circle r="${r}" fill="none" stroke="#1a1917" stroke-width="${selected === f.id ? 2 : 0.7}"/></g>`;
  }).join('');
  const xTicks = ['none', 'estimate', 'literature', 'measured'].map((t, i) => `<text x="${x0 + i * dx}" y="352" class="mag-sub" text-anchor="middle">${t}</text>`).join('');
  const yTicks = [1, 2, 3, 4, 5].map(v => `<text x="76" y="${y0 - (v - 1) * dy + 4}" class="mag-sub" text-anchor="end">${v}</text>`).join('');
  return `<svg class="mag-scatter" id="mag-scatter" viewBox="0 0 640 372" aria-label="Factor matrix scatter plot">
  <rect width="640" height="372" fill="#f4f0e6"/>
  <g stroke="#e7e0d3" stroke-width=".7">${[0, 1, 2, 3].map(i => `<line x1="${x0 + i * dx}" y1="40" x2="${x0 + i * dx}" y2="336"/>`).join('')}${[1, 2, 3, 4, 5].map(v => `<line x1="84" y1="${y0 - (v - 1) * dy}" x2="600" y2="${y0 - (v - 1) * dy}"/>`).join('')}</g>
  <text x="342" y="368" class="mag-lbl" text-anchor="middle">EVIDENCE TODAY →</text>
  <text x="18" y="190" class="mag-lbl" transform="rotate(-90 18 190)" text-anchor="middle">IMPACT ON NET →</text>
  ${xTicks}${yTicks}${bubbles}
  <g transform="translate(420,18)"><circle cx="6" cy="6" r="6" fill="#1e5f63" opacity=".82"/><text x="18" y="10" class="mag-sub">helps</text><circle cx="70" cy="6" r="6" fill="#b84a27" opacity=".82"/><text x="82" y="10" class="mag-sub">hurts</text><circle cx="140" cy="6" r="6" fill="#8a8478" opacity=".82"/><text x="152" y="10" class="mag-sub">unknown</text></g>
</svg>`;
}
