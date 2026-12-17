import { number, escapeHtml, statusLabel, statusTone, safeUrl } from './data.mjs?v=2';
import { SUBSYSTEMS, FACTORS, CAVEATS, STAGES, ENERGY, torqueTaus, energyBreakdown, caricatureSVG, torqueSVG, cpChartSVG, factorScatterSVG } from './magnus-graphics.mjs?v=2';

const TABS = ['overview', 'magnus'];
function parseRoute() { const [tab,id]=location.hash.slice(1).split('/'); return {tab:TABS.includes(tab)?tab:'overview',id:/^TZ-\d{3}$/.test(id||'')?id:null}; }
const initialRoute=parseRoute();
const FILES = {
  magnus: ['../TURBINE_ZERO_TOROIDAL_MAGNUS_EDITORIAL.md', 'text'],
};
const state = {
  tab: initialRoute.tab, data: {}, errors: [],
  magnus: { view: 'overview', part: 'carousel', phi: 0, playing: true, flow: 'uniform', S: 3, V: 8.5, fair: false, passive: false, dir: 'all', q: '', factor: 'f1', stage: 0, flip: {} },
};
const view = document.querySelector('#view');

function pill(status) { return `<span class="pill pill-${statusTone(status)}">${escapeHtml(statusLabel(status))}</span>`; }
function empty(message) { return `<div class="empty">${escapeHtml(message)}</div>`; }
function downloadLink(path, label) { return `<a class="button button-small" href="${escapeHtml(path)}" download>${escapeHtml(label)} ↓</a>`; }

async function loadData(refresh = false) {
  if (refresh) { document.querySelector('#loading').hidden = false; view.innerHTML = ''; }
  const results = await Promise.allSettled(Object.entries(FILES).map(async ([key, [path, type]]) => {
    const opts = { cache: 'no-store' };
    try { opts.signal = AbortSignal.timeout(8000); } catch (e) { /* no timeout support */ }
    const response = await fetch(new URL(path, location.href), opts);
    if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
    const text = await response.text();
    return [key, type === 'json' ? JSON.parse(text) : text];
  }));
  state.errors = [];
  results.forEach((result, index) => {
    const key = Object.keys(FILES)[index];
    if (result.status === 'fulfilled') state.data[key] = result.value[1];
    else { state.data[key] = ''; state.errors.push(`${key}: ${result.reason.message}`); }
  });
  document.querySelector('#loading').hidden = true;
  const warning = document.querySelector('#data-warning');
  warning.hidden = state.errors.length === 0;
  warning.textContent = state.errors.length ? `Some local files could not be loaded (${state.errors.join('; ')}). The available sections still work.` : '';
  document.querySelector('#data-status').innerHTML = `<i></i> Vortex-Magnus Lens · local study${state.errors.length ? ' · partial' : ''}`;
    render();
}

function setTab(tab, push = true) {
  if (!TABS.includes(tab)) return;
  state.tab = tab;
  const hash = `#${tab}`;
  if (push && location.hash !== hash) history.pushState(null, '', hash);
  render();
  window.scrollTo({ top: 0, behavior: 'auto' });
}


function render() {
  stopMagnusAnim();
  document.querySelectorAll('.nav-btn').forEach(button => {
    const active = button.dataset.tab === state.tab;
    button.classList.toggle('is-active', active);
    if (active) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current');
  });
  const renderers = { overview: renderOverview, magnus: renderMagnus };
  view.innerHTML = renderers[state.tab]();
  afterMagnusRender();
}















function renderOverview() {
  return `<section class="hero"><div class="hero-copy"><p class="eyebrow">TURBINE ZERO / PLATE 15</p><h1>Vortex-Magnus<br><em>Lens, examined.</em></h1><p>An editorial and interactive investigation of the Toroidal Vortex-Magnus Turbine: how it would actually work, every factor that could kill it, and how each caveat could be fixed. All graphics are pure SVG — no images.</p><div class="hero-actions"><button class="button button-primary" data-tab="magnus">Open the study →</button><button class="button" data-mag-view="article">Read the article</button><a class="button button-quiet" href="../TURBINE_ZERO_TOROIDAL_MAGNUS_EDITORIAL.md" download>Download editorial ↓</a></div></div><div class="hero-art">${caricatureSVG(null,{markers:false})}<span class="hero-art-caption">Plate 15 · Vortex-Magnus Lens</span></div></section>
  <div class="metric-grid"><div class="metric"><div class="metric-label">Gross claim @ 8.5 m/s</div><div class="metric-value">2,162 W</div><div class="metric-note">hand-set Cₚ 0.576 · original atlas</div></div><div class="metric"><div class="metric-label">Share of Betz</div><div class="metric-value">97.0%</div><div class="metric-note">before spin, drag, bearings, generator</div></div><div class="metric"><div class="metric-label">Status</div><div class="metric-value">Rejected</div><div class="metric-note">reference · decision log PLATE-15</div></div><div class="metric"><div class="metric-label">Study contents</div><div class="metric-value">32 + 8</div><div class="metric-note">factors · caveat→fix pairs · 6 test stages</div></div></div>
  <div class="grid-2"><section class="card"><h3>Hand-set vs. real Cₚ</h3>${cpChartSVG()}<p class="muted">Every bar except the first is an input or a target — none is a measurement of Plate 15.</p></section><section class="card"><h3>Executive verdict</h3><div class="callout warn">As a research object: excellent. As a product: unproven — carrying one symmetry problem that has to be tested before anything else gets built.</div><p>Plate 15 ranked #1 in the original atlas because its Cₚ was typed highest. The day the arithmetic became transparent, AeroLens overtook it across all 4,681 slider combinations.</p><div class="row-actions"><button class="button button-primary" data-mag-view="physics">Open the physics lab →</button><button class="button" data-mag-view="factors">32-factor matrix</button></div><p class="muted" style="margin-top:10px">The wider candidate archive stays in the repository CSVs — this frontend is the study.</p></section></div>`;
}

function inlineMarkdown(text) {
  const tokens = [];
  const token = value => { const key = `@@TOKEN${tokens.length}@@`; tokens.push(value); return key; };
  let value = escapeHtml(text);
  value = value.replace(/`([^`]+)`/g, (_, code) => token(`<code>${code}</code>`));
  value = value.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  value = value.replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, '<em>$1</em>');
  value = value.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
    const decoded = href.replaceAll('&amp;', '&');
    const safe = safeUrl(decoded) || (/^(\.\.?\/|\/|#)/.test(decoded) && !decoded.startsWith('//') ? decoded : '');
    return safe ? token(`<a href="${escapeHtml(safe)}">${label}</a>`) : label;
  });
  return value.replace(/@@TOKEN(\d+)@@/g, (_, index) => tokens[number(index)] ?? '');
}
function slug(text) { return text.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''); }
function renderMarkdown(markdown) {
  const lines = String(markdown ?? '').replace(/\r\n/g,'\n').split('\n');
  const out = []; const toc = [];
  for (let i=0;i<lines.length;i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    if (line.startsWith('```')) { const code=[]; i++; while(i<lines.length && !lines[i].startsWith('```')) code.push(lines[i++]); out.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`); continue; }
    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    if (heading) { const level=heading[1].length; const id=`report-${slug(heading[2])}`; if(level===2) toc.push({id,label:heading[2]}); out.push(`<h${level} id="${id}">${inlineMarkdown(heading[2])}</h${level}>`); continue; }
    if (line.startsWith('|')) { const table=[line]; while(i+1<lines.length && lines[i+1].startsWith('|')) table.push(lines[++i]); const cells=table.map(row=>row.split('|').slice(1,-1).map(cell=>cell.trim())); if(cells.length>1 && cells[1].every(cell=>/^:?-+:?$/.test(cell))) { const head=cells[0]; const body=cells.slice(2); out.push(`<div class="table-wrap"><table><thead><tr>${head.map(cell=>`<th>${inlineMarkdown(cell)}</th>`).join('')}</tr></thead><tbody>${body.map(row=>`<tr>${row.map(cell=>`<td>${inlineMarkdown(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); } continue; }
    if (/^(- |\d+\. )/.test(line)) { const ordered=/^\d+\. /.test(line); const items=[]; while(i<lines.length && (ordered ? /^\d+\. /.test(lines[i]) : /^- /.test(lines[i]))) items.push(lines[i++].replace(ordered ? /^\d+\. / : /^- /,'')); i--; out.push(`<${ordered?'ol':'ul'}>${items.map(item=>`<li>${inlineMarkdown(item)}</li>`).join('')}</${ordered?'ol':'ul'}>`); continue; }
    if (line.startsWith('>')) { const quote=[line]; while(i+1<lines.length && lines[i+1].startsWith('>')) quote.push(lines[++i]); out.push(`<blockquote>${inlineMarkdown(quote.map(item=>item.replace(/^>\s?/,'')).join(' '))}</blockquote>`); continue; }
    if (/^---+$/.test(line.trim())) { out.push('<hr>'); continue; }
    const paragraph=[line]; while(i+1<lines.length && lines[i+1].trim() && !/^(#|\||```|- |\d+\. |>)/.test(lines[i+1])) paragraph.push(lines[++i]); out.push(`<p>${inlineMarkdown(paragraph.join(' '))}</p>`);
  }
  return { html: out.join('\n'), toc };
}

function magW(w){ return Math.abs(w)>=100?`${Math.round(w).toLocaleString('en-US')} W`:`${w.toFixed(1)} W`; }
function magSeg(){ const v=state.magnus.view; const views=[['overview','Caricature'],['physics','Physics lab'],['factors','Factor matrix'],['plan','Test plan'],['article','Article']]; return `<div class="mag-seg" role="tablist" aria-label="Study views">${views.map(([id,label])=>`<button class="mag-seg-btn${v===id?' is-active':''}" data-mag-view="${id}" role="tab" aria-selected="${v===id}">${label}</button>`).join('')}</div>`; }
function magHead(){ return `<div class="page-head"><div><p class="eyebrow">PLATE 15 / EDITORIAL STUDY</p><h1 class="page-title">Toroidal Vortex–Magnus Turbine</h1><p class="page-subtitle">How Plate 15 would actually work, every factor that could kill it, and how each caveat could be fixed — a model-and-literature investigation, not CFD, measurement or patent advice.</p></div><div class="page-actions">${downloadLink('../TURBINE_ZERO_TOROIDAL_MAGNUS_EDITORIAL.md','Download Markdown')}<a class="button" href="../TURBINE_ZERO_TOROIDAL_MAGNUS_EDITORIAL.md" target="_blank" rel="noopener">Open raw ↗</a></div></div>`; }
function partPanel(){ const s=SUBSYSTEMS.find(x=>x.id===state.magnus.part)||SUBSYSTEMS[4]; return `<p class="eyebrow">Part ${s.n} / 10</p><h3>${s.label}</h3><p class="mag-role">${s.role}</p><div class="mag-note"><strong>What the research says</strong>${s.note}</div><div class="mag-fix"><strong>How to fix / test it</strong>${s.fix}</div>`; }
function factorPanel(){ const f=FACTORS.find(x=>x.id===state.magnus.factor)||FACTORS[0]; const dirLabel=f.dir==='up'?'↑ Helps':f.dir==='down'?'↓ Hurts':'? Unknown'; const evi=['none','rough estimate','literature / prior art','measured elsewhere'][f.evi]; return `<p class="eyebrow">Factor · ${dirLabel}</p><h3>${f.name}</h3><div class="tag-list" style="margin:8px 0"><span class="pill pill-neutral">Evidence: ${evi}</span><span class="pill pill-teal">Impact ${f.impact}/5</span></div><div class="mag-note"><strong>Why it matters</strong>${f.note}</div><div class="mag-fix"><strong>Fix / test</strong>${f.fix}</div>`; }
function stagePanel(){ const s=STAGES.find(x=>x.id===state.magnus.stage)||STAGES[0]; return `<div class="mag-stage-grid"><div><h3>Stage ${s.id} · ${s.name} <span class="pill pill-neutral">${s.span}</span></h3><p><strong>Goal.</strong> ${s.goal}</p><p><strong>Method.</strong> ${s.method}</p></div><div><p class="mag-kill"><strong>Kill criterion.</strong> ${s.kill}</p></div></div>`; }
function renderMagOverview(){
  const E=energyBreakdown(8.5,3);
  return `<div class="mag-cols"><section class="card"><div class="card-head"><h2>The machine, annotated</h2><span class="muted">click a number or a chip</span></div><div class="mag-figure-wrap" id="mag-figure">${caricatureSVG(state.magnus.part)}</div><div class="tag-list mag-legend" style="margin-top:10px">${SUBSYSTEMS.map(s=>`<button class="tag-btn${state.magnus.part===s.id?' is-active':''}" data-mag-part="${s.id}">${s.n}. ${s.label}</button>`).join('')}</div></section><aside class="card mag-side" id="mag-part-panel">${partPanel()}</aside></div>
  <div class="metric-grid mag-stats"><div class="metric"><div class="metric-label">Gross claim @ 8.5 m/s</div><div class="metric-value">2,162 W</div><div class="metric-note">hand-set Cₚ 0.576 · original atlas</div></div><div class="metric"><div class="metric-label">Share of Betz</div><div class="metric-value">97.0%</div><div class="metric-note">before spin, drag, bearings, generator</div></div><div class="metric"><div class="metric-label">Spin bill @ S=3</div><div class="metric-value">${magW(E.spin)}</div><div class="metric-note">five cylinders · illustrative §2.7</div></div><div class="metric"><div class="metric-label">Structure drag</div><div class="metric-value">${magW(E.drag)}</div><div class="metric-note">at the model's own TSR 3.1</div></div><div class="metric"><div class="metric-label">Prior art</div><div class="metric-value">7 / 7</div><div class="metric-note">every subsystem disclosed (P01…P48)</div></div><div class="metric"><div class="metric-label">Status</div><div class="metric-value">Rejected</div><div class="metric-note">reference · decision log PLATE-15</div></div></div>
  <div class="grid-2"><section class="card"><h3>Hand-set vs. real Cₚ</h3>${cpChartSVG()}<p class="muted">Every bar except the first is an input or a target — none is a measurement of Plate 15.</p></section><section class="card"><h3>Executive verdict</h3><div class="callout warn">As a research object: excellent. As a product: unproven — carrying one symmetry problem that has to be tested before anything else gets built.</div><p>Plate 15 ranked #1 in the original atlas because its Cₚ was typed highest. The day the arithmetic became transparent, AeroLens overtook it across all 4,681 slider combinations.</p><div class="row-actions"><button class="button button-primary" data-mag-view="physics">Open the physics lab →</button><button class="button" data-mag-view="factors">32-factor matrix</button></div></section></div>`;
}
function renderMagPhysics(){
  const modes=[['uniform','Uniform wind'],['swirl','Stator swirl'],['conv','Converging shroud']];
  const labels={gross:'Gross (as claimed)',spin:'− Spin (5 cylinders)',drag:'− Structure drag',bear:'− Bearings',after:'= After losses',drive:'− Drivetrain 18%',net:'= Net electrical',control:'Plain 3-blade · Cp 0.35'};
  return `<div class="grid-2 mag-labs"><section class="card"><div class="card-head"><h2>Torque lab</h2><button class="button button-small" id="mag-play" data-mag-play aria-pressed="${state.magnus.playing}">${state.magnus.playing?'Pause orbit':'Play orbit'}</button></div><div class="mag-torque-controls tag-list">${modes.map(([id,l])=>`<button class="tag-btn${state.magnus.flow===id?' is-active':''}" data-mag-flow="${id}">${l}</button>`).join('')}</div><div class="mag-figure-wrap" id="mag-torque-wrap">${torqueSVG()}</div><div class="mag-meter"><div class="mag-meter-track"><i id="mag-meter-bar" class="mag-meter-bar"></i></div><div class="mag-meter-read"><strong id="mag-meter-val">0.00</strong><span>net torque (normalised)</span></div></div><p class="mag-eq">τ = −ρ Γ ( r · U_air )</p><p class="muted" id="mag-torque-note"></p></section>
  <section class="card"><div class="card-head"><h2>Energy lab</h2><span class="muted">illustrative bookkeeping</span></div><div class="mag-sliders"><div class="field"><label for="mag-s">Spin ratio S <output id="mag-s-out">3.0</output></label><input id="mag-s" data-filter="mag-s" type="range" min="0" max="6" step="0.1" value="${state.magnus.S}"></div><div class="field"><label for="mag-v">Wind V <output id="mag-v-out">8.5</output> m/s</label><input id="mag-v" data-filter="mag-v" type="range" min="0" max="15" step="0.5" value="${state.magnus.V}"></div><div class="tag-list"><button class="tag-btn${state.magnus.fair?' is-active':''}" data-mag-tog="fair" aria-pressed="${state.magnus.fair}">Fair the structure (C_D 0.5→0.2)</button><button class="tag-btn${state.magnus.passive?' is-active':''}" data-mag-tog="passive" aria-pressed="${state.magnus.passive}">Passive spin (no spin bill)</button></div></div><div class="en-rows" id="en-rows">${Object.keys(labels).map(k=>`<div class="en-row en-${k}"><span class="en-label">${labels[k]}</span><div class="en-track"><i class="en-bar" id="en-${k}"></i></div><span class="en-val" id="env-${k}">—</span></div>`).join('')}</div><div class="callout" id="en-verdict"></div><p class="muted">Assumptions from editorial §2.7: C_f = 0.004, C_D = 0.5 (0.2 fair), bearings 30 W, drivetrain 18%, gross from the atlas's own hand-set Cₚ. Not a measurement.</p></section></div>`;
}
function renderMagFactors(){
  const dirs=[['all','All 32'],['up','↑ Helps'],['down','↓ Hurts'],['unknown','? Unknown']];
  return `<section class="card"><div class="card-head"><h2>32-factor matrix</h2><div class="tag-list">${dirs.map(([id,l])=>`<button class="tag-btn${state.magnus.dir===id?' is-active':''}" data-mag-dir="${id}">${l}</button>`).join('')}<input class="mag-search" data-filter="mag-q" type="search" placeholder="Search factors…" value="${escapeHtml(state.magnus.q)}"></div></div><div class="mag-factor-grid"><div id="mag-scatter-wrap">${factorScatterSVG(state.magnus)}</div><aside class="card mag-side" id="mag-factor-panel">${factorPanel()}</aside></div></section>
  <section class="card" style="margin-top:16px"><div class="card-head"><h2>Caveat → fix</h2><span class="muted">click a card to flip it</span></div><div class="mag-flip-grid">${CAVEATS.map((c,i)=>`<button class="mag-flip${state.magnus.flip[i]?' is-flipped':''}" data-mag-flip="${i}" aria-pressed="${!!state.magnus.flip[i]}"><span class="mag-flip-in"><span class="mag-flip-front"><b>${i+1}. ${c.title}</b><i>flip for the fix →</i></span><span class="mag-flip-back">${c.fix}</span></span></button>`).join('')}</div></section>`;
}
function renderMagPlan(){
  return `<section class="card"><div class="card-head"><h2>Staged plan — with kill criteria</h2><span class="muted">cheap experiments first, expensive ones last</span></div><div class="mag-steps">${STAGES.map(s=>`<button class="mag-step${state.magnus.stage===s.id?' is-active':''}" data-mag-stage="${s.id}"><span class="mag-step-n">Stage ${s.id}</span><strong>${s.name}</strong><i>${s.span}</i></button>`).join('')}</div><div class="mag-stage-panel" id="mag-stage-panel">${stagePanel()}</div><div class="callout" style="margin-top:14px"><strong>Minimum instrumentation:</strong> 6-component force balance · inline torque transducers on all five spin shafts + carousel + core · optical tachometers · multi-hole pitot or PIV at three azimuthal planes · static taps along throat and diffuser wall · DAQ ≥ 10× blade-pass frequency · a written uncertainty budget from day one.</div></section>`;
}
function renderMagArticle(){
  const study = renderMarkdown(state.data.magnus || '');
  return `<div class="callout warn" style="margin-bottom:14px">Plate 15 is a <strong>rejected reference</strong> in the decision log: hand-set Cp 0.576, direct Magnus/counter-core prior-art overlap, and spin/carousel energy losses not closed. This study lays out the symmetry question, the 32-factor matrix and a staged test plan with kill criteria. <a href="../">View Plate 15 in the 3D atlas ↗</a></div><div class="report-layout"><aside class="report-toc"><h3>Contents</h3>${study.toc.map(item=>`<button data-scroll="${escapeHtml(item.id)}">${escapeHtml(item.label)}</button>`).join('')}</aside><article class="markdown">${study.html || empty('Editorial study unavailable.')}</article></div>`;
}
function renderMagnus(){
  const bodies={overview:renderMagOverview,physics:renderMagPhysics,factors:renderMagFactors,plan:renderMagPlan,article:renderMagArticle};
  const body=(bodies[state.magnus.view]||renderMagOverview)();
  return magHead()+magSeg()+body;
}
function selectPart(id){ state.magnus.part=id; const fig=document.getElementById('mag-figure'); if(fig){ fig.querySelectorAll('.mag-part').forEach(g=>g.classList.toggle('is-active',g.dataset.part===id)); fig.querySelectorAll('.mag-marker').forEach(g=>g.classList.toggle('is-active',g.dataset.magPart===id)); } document.querySelectorAll('.mag-legend [data-mag-part]').forEach(b=>b.classList.toggle('is-active',b.dataset.magPart===id)); const panel=document.getElementById('mag-part-panel'); if(panel)panel.innerHTML=partPanel(); }
function refreshScatter(){ const wrap=document.getElementById('mag-scatter-wrap'); if(wrap)wrap.innerHTML=factorScatterSVG(state.magnus); document.querySelectorAll('[data-mag-dir]').forEach(b=>b.classList.toggle('is-active',b.dataset.magDir===state.magnus.dir)); }
function updateEnergyLab(){
  const st=state.magnus; const E=energyBreakdown(st.V,st.S,{fair:st.fair,passive:st.passive});
  const max=Math.max(E.gross,1);
  const set=(k,v)=>{ const bar=document.getElementById(`en-${k}`); const val=document.getElementById(`env-${k}`); if(!bar||!val)return; bar.style.width=`${Math.max(0,Math.min(100,(v/max)*100)).toFixed(1)}%`; val.textContent=magW(v); const row=bar.closest('.en-row'); if(row)row.classList.toggle('is-neg',v<0); };
  set('gross',E.gross); set('spin',E.spin); set('drag',E.drag); set('bear',E.bear); set('after',E.after); set('drive',E.after>0?E.after*ENERGY.drive:0); set('net',E.net); set('control',E.control);
  const sOut=document.getElementById('mag-s-out'); if(sOut)sOut.textContent=st.S.toFixed(1);
  const vOut=document.getElementById('mag-v-out'); if(vOut)vOut.textContent=st.V.toFixed(1);
  const verdict=document.getElementById('en-verdict'); if(!verdict)return;
  if(E.idle){ verdict.className='callout'; verdict.innerHTML='Below cut-in (1.2 m/s) the machine is idle: zero wind, zero drag, zero bearings. Nothing to argue about.'; }
  else if(E.net>=E.control){ verdict.className='callout'; verdict.innerHTML=`<strong>Net ${magW(E.net)}</strong> beats the plain 3-blade reference (${magW(E.control)}) in this illustrative bookkeeping — find the parameters that survive Stage 1 before believing them.`; }
  else { verdict.className='callout warn'; verdict.innerHTML=`<strong>Net ${magW(E.net)}</strong> sits below the plain 3-blade reference (${magW(E.control)}) at the same 10 m² — with ${magW(E.spin)} spinning and ${magW(E.drag)} pushing structure.`; }
}
function updateTorqueChrome(){
  const wrap=document.getElementById('mag-torque-wrap'); if(!wrap)return;
  const svg=wrap.querySelector('svg');
  if(svg){ svg.classList.toggle('mode-conv',state.magnus.flow==='conv'); svg.classList.toggle('mode-swirl',state.magnus.flow==='swirl'); }
  document.querySelectorAll('[data-mag-flow]').forEach(b=>b.classList.toggle('is-active',b.dataset.magFlow===state.magnus.flow));
  const note=document.getElementById('mag-torque-note');
  if(note)note.textContent={ uniform:'Uniform wind: each cylinder’s forward push is cancelled by the opposite side — Σ cos φ = 0 for any φ. The merry-go-round does not move.', swirl:'Stator swirl runs perpendicular to the radius — r · êφ = 0 — so visibly spinning flow still yields exactly zero net torque.', conv:'Converging shroud flow carries a radial component: every cylinder gets shoved the same way around. This is the only clean lever — if the duct actually delivers it.' }[state.magnus.flow];
}
function updateTorqueLab(){
  const wrap=document.getElementById('mag-torque-wrap'); if(!wrap)return;
  const {phi,flow}=state.magnus; const R=108,cx=210,cy=170;
  const taus=torqueTaus(phi,flow);
  taus.forEach((t,k)=>{
    const a=phi+(k*2*Math.PI)/5;
    const x=cx+R*Math.cos(a), y=cy+R*Math.sin(a);
    const face=document.getElementById(`mag-face-${k}`); if(face)face.setAttribute('transform',`translate(${x.toFixed(1)},${y.toFixed(1)})`);
    const arrow=document.getElementById(`mag-arrow-${k}`); if(!arrow)return;
    if(Math.abs(t)<0.02){ arrow.setAttribute('opacity','0'); return; }
    arrow.setAttribute('opacity','1');
    const deg=(a+Math.PI/2)*180/Math.PI+(t<0?180:0);
    arrow.setAttribute('transform',`translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${deg.toFixed(1)}) scale(${(0.4+0.6*Math.abs(t)).toFixed(2)})`);
    const col=t>0?'#1e5f63':'#b84a27';
    const line=arrow.querySelector('line'), head=arrow.querySelector('path');
    if(line)line.setAttribute('stroke',col); if(head)head.setAttribute('fill',col);
  });
  const net=taus.reduce((s,t)=>s+t,0);
  const bar=document.getElementById('mag-meter-bar');
  if(bar){ bar.style.width=`${Math.min(100,Math.abs(net)/5*100).toFixed(1)}%`; bar.classList.toggle('is-pos',net>0.5); }
  const val=document.getElementById('mag-meter-val'); if(val)val.textContent=net.toFixed(2);
  const dot=document.getElementById('mag-dot');
  if(dot){ dot.setAttribute('cx',((phi/(2*Math.PI))*420).toFixed(1)); dot.setAttribute('cy',(flow==='uniform'?35-24*Math.cos(phi):flow==='swirl'?35:11).toFixed(1)); }
  const curve=document.getElementById('mag-curve');
  if(curve){ if(!curve.dataset.base)curve.dataset.base=curve.getAttribute('d'); const d=flow==='uniform'?curve.dataset.base:flow==='swirl'?'M0,35 L420,35':'M0,11 L420,11'; if(curve.getAttribute('d')!==d)curve.setAttribute('d',d); }
}
let magRAF=0, magLast=0;
function stopMagnusAnim(){ if(magRAF){ cancelAnimationFrame(magRAF); magRAF=0; } }
function startMagnusAnim(){
  stopMagnusAnim();
  if(state.tab!=='magnus'||state.magnus.view!=='physics'||!state.magnus.playing)return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){ state.magnus.playing=false; const btn=document.getElementById('mag-play'); if(btn){btn.textContent='Play orbit'; btn.setAttribute('aria-pressed','false');} return; }
  magLast=performance.now();
  const tick=now=>{
    if(state.tab!=='magnus'||state.magnus.view!=='physics'||!state.magnus.playing){ magRAF=0; return; }
    const dt=Math.min(0.05,(now-magLast)/1000); magLast=now;
    state.magnus.phi=(state.magnus.phi+dt*0.9)%(2*Math.PI);
    updateTorqueLab();
    magRAF=requestAnimationFrame(tick);
  };
  magRAF=requestAnimationFrame(tick);
}
function afterMagnusRender(){
  if(state.tab!=='magnus'||state.magnus.view!=='physics')return;
  updateTorqueChrome(); updateTorqueLab(); updateEnergyLab();
  if(state.magnus.playing)startMagnusAnim();
}




function handleFilter(target) {
  const key=target.dataset.filter; if(!key) return;
  const value=target.value;
  if(key==='mag-s') { state.magnus.S=Number(value); updateEnergyLab(); }
  if(key==='mag-v') { state.magnus.V=Number(value); updateEnergyLab(); }
  if(key==='mag-q') { state.magnus.q=value; refreshScatter(); }
}

document.addEventListener('input', event => { if(event.target.matches('input[data-filter]')) handleFilter(event.target); });
document.addEventListener('keydown', event => { if(event.key!=='Enter'&&event.key!==' ')return; const t=event.target.closest?.('[data-mag-part],[data-mag-factor]'); if(t){ event.preventDefault(); t.dispatchEvent(new MouseEvent('click',{bubbles:true})); } });
document.addEventListener('change', event => { if(event.target.matches('select[data-filter]')) handleFilter(event.target); });
document.addEventListener('click', event => {
  const tab=event.target.closest('[data-tab]'); if(tab){setTab(tab.dataset.tab);return;}
  const magView=event.target.closest('[data-mag-view]'); if(magView){state.magnus.view=magView.dataset.magView; if(state.tab!=='magnus')setTab('magnus'); else render(); return;}
  const magPart=event.target.closest('[data-mag-part]'); if(magPart){selectPart(magPart.dataset.magPart); return;}
  const magFlow=event.target.closest('[data-mag-flow]'); if(magFlow){state.magnus.flow=magFlow.dataset.magFlow; updateTorqueChrome(); updateTorqueLab(); return;}
  const magPlay=event.target.closest('[data-mag-play]'); if(magPlay){state.magnus.playing=!state.magnus.playing; magPlay.setAttribute('aria-pressed',String(state.magnus.playing)); magPlay.textContent=state.magnus.playing?'Pause orbit':'Play orbit'; if(state.magnus.playing)startMagnusAnim(); else stopMagnusAnim(); return;}
  const magTog=event.target.closest('[data-mag-tog]'); if(magTog){const k=magTog.dataset.magTog; state.magnus[k]=!state.magnus[k]; magTog.classList.toggle('is-active',state.magnus[k]); magTog.setAttribute('aria-pressed',String(state.magnus[k])); updateEnergyLab(); return;}
  const magDir=event.target.closest('[data-mag-dir]'); if(magDir){state.magnus.dir=magDir.dataset.magDir; refreshScatter(); return;}
  const magFactor=event.target.closest('[data-mag-factor]'); if(magFactor){state.magnus.factor=magFactor.dataset.magFactor; refreshScatter(); const fp=document.getElementById('mag-factor-panel'); if(fp)fp.innerHTML=factorPanel(); return;}
  const magFlip=event.target.closest('[data-mag-flip]'); if(magFlip){const i=magFlip.dataset.magFlip; state.magnus.flip[i]=!state.magnus.flip[i]; magFlip.classList.toggle('is-flipped',state.magnus.flip[i]); magFlip.setAttribute('aria-pressed',String(!!state.magnus.flip[i])); return;}
  const magStage=event.target.closest('[data-mag-stage]'); if(magStage){state.magnus.stage=Number(magStage.dataset.magStage); document.querySelectorAll('[data-mag-stage]').forEach(b=>b.classList.toggle('is-active',Number(b.dataset.magStage)===state.magnus.stage)); const sp=document.getElementById('mag-stage-panel'); if(sp)sp.innerHTML=stagePanel(); return;}
  const scroll=event.target.closest('[data-scroll]'); if(scroll){document.getElementById(scroll.dataset.scroll)?.scrollIntoView({behavior:'smooth',block:'start'}); return;}
});
function syncRoute() { const route=parseRoute(); if(route.tab!==state.tab) setTab(route.tab,false); }
window.addEventListener('popstate',syncRoute);
window.addEventListener('hashchange',syncRoute);
loadData();
