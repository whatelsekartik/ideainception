export const MODEL_COLORS = { ink: '#252823', steel: '#6f807b', light: '#d5d8cb', paper: '#f4edda', teal: '#1e7777', cyan: '#49a7a0', sienna: '#b84a27', gold: '#d39a43', purple: '#795b91', blue: '#486d9a', red: '#b5473e', green: '#6c8b52' };
const C = MODEL_COLORS;
const ACCENTS = [C.teal, C.sienna, C.purple, C.blue, C.green, C.gold];
const TAU = Math.PI * 2;
let previewSequence=0;
const idNumber = id => Number(String(id).replace(/\D/g, '')) || 0;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function node(type, p = [0,0,0], options = {}) { return { type, p, r: [0,0,0], c: C.steel, ...options }; }
class Builder {
  constructor(id) { this.id = id; this.n = idNumber(id); this.nodes = []; this.components = []; this.accent = ACCENTS[(this.n - 1) % ACCENTS.length]; }
  add(type, p, options = {}) { const value = node(type, p, options); this.nodes.push(value); return value; }
  box(p, s, c = C.steel, options = {}) { return this.add('box', p, { s, c, ...options }); }
  cyl(p, radius, height, c = C.steel, options = {}) { return this.add('cyl', p, { s: [radius,height], c, ...options }); }
  sphere(p, radius, c = C.teal, options = {}) { return this.add('sphere', p, { s: [radius], c, ...options }); }
  torus(p, radius, tube, c = C.teal, options = {}) { return this.add('torus', p, { s: [radius,tube], c, ...options }); }
  cone(p, radius, height, c = C.sienna, options = {}) { return this.add('cone', p, { s: [radius,height], c, ...options }); }
  tube(points, radius = .06, c = C.teal, options = {}) { return this.add('tube', [0,0,0], { points, radius, c, ...options }); }
  line(points, c = C.teal, options = {}) { return this.add('line', [0,0,0], { points, c, ...options }); }
  foil(p, chord = 1.3, span = 1.1, thickness = .11, c = C.paper, options = {}) { return this.add('foil', p, { s: [chord,span,thickness], c, ...options }); }
  sheet(p, w = 1, h = 1.3, wave = .12, c = C.teal, options = {}) { return this.add('sheet', p, { s: [w,h,wave], c, ...options }); }
  group(p, children, options = {}) { return this.add('group', p, { children, ...options }); }
  component(key, label, description, color = C.teal) { if (!this.components.some(item => item.key === key)) this.components.push({ key, label, description, color }); }
  base(w = 3.2, d = 2.2) { this.box([0,.08,0],[w,.16,d],C.light,{id:'base'}); this.box([0,.18,0],[w-.35,.08,d-.3],C.paper,{id:'base-inset'}); }
  mast(p = [0,1.15,0], h = 2.05, c = C.steel) { this.cyl(p,.075,h,c,{id:'mast'}); this.box([p[0],.25,p[2]],[.62,.15,.62],C.ink); }
  generator(p = [1.2,.42,0], axis = 'x', c = C.ink) { this.cyl(p,.22,.55,c,{r: axis === 'x' ? [0,0,Math.PI/2] : axis === 'z' ? [Math.PI/2,0,0] : [0,0,0],id:'generator'}); this.cyl([p[0]+(axis==='x'?.33:0),p[1],p[2]+(axis==='z'?.33:0)],.11,.18,C.sienna,{r:axis==='x'?[0,0,Math.PI/2]:axis==='z'?[Math.PI/2,0,0]:[0,0,0]}); }
  valve(p = [0,.65,0], c = C.sienna) { this.box(p,[.3,.25,.3],c,{id:'valve'}); this.cyl([p[0],p[1]+.2,p[2]],.08,.18,C.ink); }
  pump(p = [0,.55,0], c = C.teal) { this.cyl(p,.28,.65,c,{id:'pump'}); this.cyl([p[0],p[1]+.43,p[2]],.1,.25,C.ink); }
  spring(p = [0,.75,0], h = .65, radius = .15, c = C.gold) { const points=[]; for(let i=0;i<=56;i++){const t=i/56;points.push([p[0]+Math.cos(t*TAU*5)*radius,p[1]-h/2+t*h,p[2]+Math.sin(t*TAU*5)*radius]);} this.tube(points,.025,c); }
  arrow(from, to, c = C.teal, size = .12) { this.line([from,to],c,{width:2}); const dx=to[0]-from[0],dy=to[1]-from[1],dz=to[2]-from[2]; const len=Math.hypot(dx,dy,dz)||1; const base=[to[0]-dx/len*size,to[1]-dy/len*size,to[2]-dz/len*size]; const side=[-dz/len*size*.5,0,dx/len*size*.5]; this.line([[base[0]+side[0],base[1]+side[1],base[2]+side[2]],to,[base[0]-side[0],base[1]-side[1],base[2]-side[2]]],c,{width:2}); }
  flow(y = 1.25) { const start=this.nodes.length; for(let i=0;i<3;i++) this.arrow([-2.8,y+i*.22,-.65+i*.45],[-1.75,y+i*.22,-.65+i*.45],C.cyan,.13); this.nodes.slice(start).forEach(part=>part.id='flow'); }
  rotor(p = [0,1.6,0], radius = 1, blades = 3, c = C.teal, options = {}) { const children=[]; for(let i=0;i<blades;i++){const a=i*TAU/blades; children.push(node('foil',[Math.cos(a)*radius*.48,Math.sin(a)*radius*.48,0],{s:[radius*.9,.28,.08],r:[0,0,a],c, id:`blade-${i+1}`}));} children.push(node('sphere',[0,0,0],{s:[.16],c:C.ink})); return this.group(p,children,{motion:{type:'spin',axis:'z',speed:options.speed??.65},id:'rotor'}); }
  carousel(p = [0,1.3,0], count = 2, c = C.teal) { const children=[node('cyl',[0,0,0],{s:[.09,1.6],c:C.ink})]; for(let i=0;i<count;i++){const a=i*TAU/count;const x=Math.cos(a)*1.05,z=Math.sin(a)*1.05;children.push(node('box',[x/2,0,z/2],{s:[1.1,.08,.1],r:[0,-a,0],c:C.steel}));children.push(node('sheet',[x,.25,z],{s:[.7,.9,.08],r:[0,-a,0],c}));} return this.group(p,children,{motion:{type:'spin',axis:'y',speed:.35},id:'carousel'}); }
  flag(p = [0,1.3,0], w = 1.35, h = 1.1, c = C.teal, wave = .18) { this.cyl([p[0]-w/2,p[1]-.1,p[2]],.055,h+1,C.steel); return this.sheet(p,w,h,wave,c,{motion:{type:'flutter',axis:'y',amount:.14,speed:1.5},id:'flag'}); }
  pendulum(feature = 'cam', c = C.teal) { this.mast([0,1.3,0],2.3); const g=[node('box',[.3,-.65,0],{s:[.12,1.45,.12],r:[0,0,-.25],c:C.steel}),node('sheet',[.48,-1.05,0],{s:[.75,.8,.08],c}),node('cyl',[0,0,0],{s:[.16,.28],r:[Math.PI/2,0,0],c:C.sienna})]; this.group([0,2.05,0],g,{motion:{type:'swing',axis:'z',amount:.3,speed:1.1},id:'pendulum'}); this.generator([.9,.42,0]); this.component('capture','Wind sail','Wind-facing surface and articulated arm',c); this.component('drive',`${feature[0].toUpperCase()+feature.slice(1)} mechanism`,'Illustrative rectification or control feature',C.sienna); }
}

function pressure(b, kind = 'head') {
  b.base(); b.flow(); b.component('capture','Pressure capture','Windward and/or leeward pressure interface',b.accent); b.component('transfer','Pressure transfer','Pipes, valves, diaphragms or storage shown schematically',C.teal);
  if(kind==='u') { b.tube([[-1.05,1.65,0],[-1.05,.65,0],[-.8,.4,0],[.8,.4,0],[1.05,.65,0],[1.05,1.65,0]],.13,C.teal); b.box([-1.05,1.7,0],[.75,.25,.65],C.paper); b.box([1.05,1.7,0],[.75,.25,.65],C.paper); b.cyl([0,.43,0],.18,.32,C.cyan,{r:[0,0,Math.PI/2]}); b.valve([0,.85,.15]); b.generator([1.25,.42,.35]); b.component('rectifier','Pneumatic rectifier','End-triggered valve and return-stroke routing',C.sienna); }
  else if(kind==='twin') { for(const x of [-.8,.8]) { b.cyl([x,1.05,0],.68,.18,C.paper,{r:[Math.PI/2,0,0]}); b.cyl([x,1.05,.13],.53,.08,b.accent,{r:[Math.PI/2,0,0],motion:{type:'pulse',amount:.08,speed:1.2}}); b.torus([x,1.05,.2],.58,.045,C.steel); } b.tube([[-.8,1.05,.2],[0,1.05,.2],[.8,1.05,.2]],.09,C.teal); b.box([0,.65,.12],[.85,.4,.5],C.ink); b.valve([0,.95,.2]); b.generator([1.25,.42,.25]); b.component('diaphragm','Opposed diaphragms','Linked fabric chambers and one-way bridge',b.accent); }
  else if(kind==='taps') { b.cyl([-.95,1.05,0],.48,1.3,C.ink); for(let i=0;i<6;i++){const x=-.2+i*.28; b.tube([[x,1.1,-.25],[x,.75,.1],[x,.45,.35]],.045,i%2?C.teal:C.cyan); b.cyl([x,.45,.35],.13,.42,C.paper); } b.box([.65,.35,.4],[1.7,.25,.4],C.sienna); b.component('wake','Wake taps','Six phase-separated taps and compliant cells',C.cyan); }
  else if(kind==='bellows') { b.box([-.75,1.2,0],[.35,1.6,.5],C.steel); for(let i=0;i<6;i++) b.torus([0,.6+i*.18,0],.5,.055,i%2?C.teal:C.cyan,{r:[Math.PI/2,0,0]}); b.box([0,1.75,0],[1.05,.16,.75],C.paper); b.tube([[.65,1.25,0],[1.1,.65,.15]],.06,C.steel); b.sphere([1.15,.6,.15],.22,C.sienna); b.generator([1.25,.42,.45]); b.component('bellows','Bellows / reset','Counterweight reset and ratchet output',C.sienna); }
  else if(kind==='accumulator') { if(b.n===103) b.cone([-.8,1.25,0],.45,.75,C.paper,{r:[0,0,Math.PI/2]}); else b.sheet([-.8,1.35,0],.95,1.2,.1,b.accent); b.cyl([.15,.95,0],.22,.8,C.steel,{r:[0,0,Math.PI/2]}); b.cyl([.75,.95,0],.38,.95,C.paper); b.torus([.75,.95,0],.39,.05,C.teal,{r:[0,Math.PI/2,0]}); b.valve([.75,1.55,0]); b.tube([[.75,.6,0],[1.35,.45,.1]],.08,C.teal); if(b.n===32) b.spring([.2,.65,.25],.6,.16,C.gold); if(b.n===103) b.tube([[.75,1.4,0],[1.1,1.4,.2],[1.1,.6,.2]],.055,C.sienna); b.generator([1.25,.42,.35]); b.component('storage',b.n===32?'Air spring / relief':b.n===103?'Stagnation accumulator':'Gust accumulator','Stored gust work and independent relief path',C.sienna); }
  else if(kind==='capillary') { b.box([-.9,1.25,0],[.65,.8,.65],C.paper); for(let i=0;i<7;i++) b.tube([[-.7+i*.1,1.1,0],[-.4+i*.1,1.6,0],[.3+i*.1,1.75,0]],.025,i%2?C.teal:C.cyan); b.box([.8,1.6,0],[.7,.35,.6],C.paper); b.tube([[.8,1.45,0],[1.2,.55,.15]],.07,C.teal); b.rotor([1.2,.55,.15],.32,4,C.sienna); b.component('wicking','Capillary bundle','Pressure-driven wicking and return head',C.cyan); }
  else if(kind==='diode') { b.box([-.9,1.05,0],[.6,.7,.6],C.paper); b.tube([[-.6,1.05,0],[0,1.05,0],[.6,1.05,0]],.13,C.teal); for(let i=0;i<6;i++) b.box([-.3+i*.17,1.05,0],[.07,.4,.35],C.sienna,{r:[0,0,i%2?.4:-.4]}); b.sphere([.9,1.05,0],.42,C.paper); b.component('diode','Tesla / fluidic diode','Fixed asymmetric passages select flow direction',C.sienna); }
  else if(kind==='sleeve') { b.sheet([-.8,1.35,0],.7,1.1,.08,b.accent); b.tube([[-.4,1.1,0],[0,1.25,0],[.6,1.05,0],[1.1,1.15,0]],.19,C.paper); for(let i=0;i<6;i++) b.torus([-.2+i*.22,1.13+Math.sin(i)*.07,0],.2,.035,C.teal,{r:[0,Math.PI/2,0]}); b.generator([1.2,.42,.3]); b.component('sleeve','Peristaltic sleeve','Sequential squeeze wave and check valves',C.teal); }
  else if(kind==='centrifugal') { b.rotor([-.65,1.35,0],.8,4,b.accent); b.cyl([.2,.75,0],.42,.45,C.teal,{r:[Math.PI/2,0,0]}); b.tube([[.2,.75,.2],[.8,.75,.2],[1,.4,.2],[.2,.4,.2]],.07,C.cyan); b.generator([1.1,.42,.2]); b.component('pump','Centrifugal pump','Rotor drives a closed hydraulic loop',C.teal); }
  else if(kind==='siphon') { b.box([-.9,1.45,0],[.6,.6,.6],C.paper); b.tube([[-.9,1.5,0],[-.5,1.9,0],[.3,1.9,0],[.7,1.3,0],[.7,.45,0]],.09,C.teal); b.box([.7,.35,0],[.8,.3,.7],C.paper); b.rotor([.7,.65,0],.3,4,C.sienna); b.component('siphon','Siphon / head','Elevation change and micro-turbine return',C.cyan); }
  else if(kind==='vacuum') { b.box([-.8,1.4,0],[.7,.6,.6],C.paper); b.tube([[-.6,1.4,0],[0,1.1,0],[0,.5,0]],.1,C.teal); b.cyl([.7,.65,0],.45,.75,C.paper); b.tube([[0,.8,0],[.7,.8,0]],.08,C.cyan); b.component('seal','Falling liquid seal','Entrained air and a vacuum chamber',C.cyan); }
  else if(kind==='ejector') { b.cone([-.8,1.15,0],.42,.75,C.paper,{r:[0,0,Math.PI/2]}); b.tube([[-.4,1.15,0],[.5,1.15,0],[1.1,1.15,0]],.12,C.teal); b.tube([[.8,1.15,0],[.8,.55,.3],[-.4,.55,.3],[-.4,1.05,0]],.055,C.sienna); b.component('ejector','Ejector / feedback','Secondary entrainment and feedback duct',C.sienna); }
  else if(kind==='phase') { b.box([-.9,1.2,0],[.65,.75,.65],C.paper); b.tube([[-.6,1.2,0],[0,1.2,0],[.6,1.2,0]],.09,C.teal); b.cyl([.65,1.2,0],.36,.25,C.paper,{r:[Math.PI/2,0,0]}); b.tube([[.2,1.2,0],[.2,.55,.4],[.8,.55,.4]],.06,C.sienna); b.component('phase','Phase-shift line','Compliant line and inertance tune extraction timing',C.sienna); }
  else if(kind==='plenum') { b.foil([0,1.35,0],2.1,1.15,.24,C.paper,{r:[0,0,.08]}); b.foil([0,1.05,.08],1.9,1.05,.12,C.light,{r:[0,0,-.08]}); b.rotor([.15,1.2,.18],.32,5,C.teal); b.tube([[.15,1.2,.18],[.8,.65,.25],[1.2,.45,.25]],.08,C.sienna); b.component('plenum','Opposed airfoil shells','Suction outlet and internal turbine',C.sienna); }
  else if(kind==='bridge') { for(const x of [-.8,.8]) { b.cyl([x,1.15,0],.3,.35,C.paper,{r:[Math.PI/2,0,0]}); b.tube([[x,1.15,0],[x,.65,0],[0,.65,0]],.07,C.teal); } b.box([0,.65,0],[.6,.3,.4],C.sienna); b.generator([1.2,.42,.2]); b.component('bridge','Differential bridge','Paired chambers and shuttle rectification',C.sienna); }
  else if(kind==='building') { b.box([-.9,1.1,-.35],[.65,1.9,.8],C.light); b.box([.6,1.1,-.35],[.65,1.9,.8],C.light); b.tube([[-.8,1.4,.15],[0,1.4,.15],[.8,1.4,.15]],.09,C.teal); b.cyl([0,1.4,.15],.18,.38,C.sienna,{r:[0,0,Math.PI/2]}); b.component('building','Building pressure bridge','Corner taps and sealed piston',C.sienna); }
  else if(kind==='slot') { b.box([0,.75,0],[2.1,.8,.55],C.light); b.box([0,1.2,0],[1.4,.12,.25],C.ink); b.tube([[0,1.15,0],[0,.65,.2],[1.1,.45,.2]],.1,C.teal); b.rotor([1.1,.45,.2],.28,4,C.sienna); b.component('slot','Parapet suction slot','Roof-edge slot and duct turbine',C.sienna); }
  else if(kind==='facade') { b.box([0,1.1,-.15],[1.6,1.6,.25],C.light); b.cyl([0,1.1,.08],.48,.16,C.paper,{r:[Math.PI/2,0,0]}); b.cyl([0,1.1,.19],.34,.08,b.accent,{r:[Math.PI/2,0,0]}); b.valve([.75,.65,.2]); b.component('facade','Facade pressure cell','Diaphragm and rectifying valve',b.accent); }
  else if(kind==='venturi') { b.box([0,.4,0],[1.9,.35,1.1],C.light); b.cone([0,1.15,0],.8,.9,C.paper); b.cyl([0,1.65,0],.2,.35,C.teal); b.rotor([0,1.15,.2],.3,4,C.sienna); b.component('venturi','Venturi roof cap','Converging roof flow and turbine throat',C.sienna); }
  else if(kind==='chimney') { b.cyl([0,1,0],.48,1.4,C.light); b.cone([0,1.85,0],.75,.35,C.paper); b.rotor([0,1.2,.3],.32,4,C.teal); b.tube([[0,.7,0],[1,.45,.2]],.08,C.sienna); b.component('draft','Chimney draft path','Wind-induced draft drives a turbine',C.teal); }
  else if(kind==='courtyard') { b.box([-.8,.9,0],[.4,1.3,1.3],C.light); b.box([.8,.9,0],[.4,1.3,1.3],C.light); b.cone([0,1.05,0],.55,.8,C.paper,{r:[0,0,Math.PI/2]}); b.rotor([.45,1.05,.15],.3,4,C.sienna); b.component('jet','Courtyard jet','Concentrated opening and turbine',C.sienna); }
  else if(kind==='skin') { b.foil([0,1.25,0],2.1,1.1,.18,C.paper); b.tube([[-.7,1.25,.2],[0,1.25,.2],[.8,.8,.2]],.08,C.teal); b.box([-.2,1.32,.2],[.8,.12,.4],b.accent); b.rotor([.8,.8,.2],.3,4,C.sienna); b.component('skin','Pressure skin','Pressure differential feeds an internal duct',b.accent); }
  else if(kind==='porous') { b.foil([0,1.25,0],2.1,1.1,.18,C.paper); for(let i=0;i<9;i++) b.sphere([-.8+i*.2,1.35,.18],.04,C.teal); b.tube([[0,1.25,.2],[.8,.8,.2]],.08,C.sienna); b.rotor([.8,.8,.2],.3,4,C.teal); b.component('porous','Porous suction layer','Distributed inlet and low-head turbine',C.teal); }
  else if(kind==='ejector-foil') { b.foil([0,1.25,0],2.1,1.1,.18,C.paper); b.cone([1.05,1.15,0],.3,.55,C.teal,{r:[0,0,Math.PI/2]}); b.tube([[.4,1.2,.1],[1.2,.65,.2]],.07,C.sienna); b.rotor([1.2,.65,.2],.28,4,C.teal); b.component('ejector','Trailing-edge ejector','Wake suction and internal turbine',C.sienna); }
  else { b.box([-.8,1.15,0],[.75,.8,.7],C.paper); b.tube([[-.4,1.15,0],[.25,1.15,0],[.8,.65,.15]],.1,C.teal); b.valve([.2,1.15,0]); b.generator([1.1,.42,.2]); }
}

function acoustic(b, kind) {
  b.base(); b.flow(); b.component('capture','Wind inlet','Inlet and resonant cavity',C.paper); b.component('transduction','Acoustic transduction','Reed, diaphragm or piston extracts oscillatory work',b.accent);
  if(kind==='helmholtz') { b.sphere([0,1.05,0],.72,C.paper); b.cyl([-.75,1.05,0],.22,.65,C.teal,{r:[0,0,Math.PI/2]}); b.cyl([.65,1.05,0],.13,.5,C.sienna,{r:[0,0,Math.PI/2]}); b.box([.95,1.05,0],[.15,.55,.08],b.accent,{motion:{type:'swing',axis:'z',amount:.18,speed:2}}); }
  else if(kind==='stack') { b.cyl([-.6,1.05,0],.28,.8,C.paper,{r:[0,0,Math.PI/2]}); b.box([.3,1.05,0],[.75,.75,.55],C.teal); for(let i=0;i<5;i++) b.box([.3, .8+i*.12,.3],[.55,.06,.12],i%2?C.sienna:C.gold); if(b.n===167) { b.cone([-.95,1.05,0],.35,.45,C.sienna,{r:[0,0,Math.PI/2]}); b.tube([[-.8,1.05,0],[-.4,1.35,.2],[-.1,1.05,0]],.06,C.cyan); } }
  else if(kind==='piston') { b.cyl([-.5,1.05,0],.42,.8,C.paper,{r:[0,0,Math.PI/2]}); b.cyl([.35,1.05,0],.22,.7,C.teal,{r:[0,0,Math.PI/2]}); b.cyl([.8,1.05,0],.12,.6,C.sienna,{r:[0,0,Math.PI/2],motion:{type:'reciprocate',axis:'x',amount:.15,speed:1.8}}); b.generator([1.15,.42,.2]); }
  else if(kind==='gate') { b.cyl([-.7,1.05,0],.3,.7,C.paper,{r:[0,0,Math.PI/2]}); b.box([.1,1.05,0],[.7,.22,.5],C.teal); b.box([.6,1.05,0],[.12,.8,.12],C.sienna,{motion:{type:'swing',axis:'z',amount:.25,speed:1.6}}); b.generator([1.15,.42,.2]); }
  else if(kind==='jet') { b.cone([-.55,1.05,0],.35,.7,C.paper,{r:[0,0,Math.PI/2]}); b.cyl([.4,1.05,0],.28,.18,C.teal,{r:[Math.PI/2,0,0]}); b.tube([[.4,1.05,0],[1,.65,.15]],.08,C.sienna); b.rotor([1,.65,.15],.28,4,C.teal); }
  else if(kind==='whistle') { b.torus([0,1.05,0],.52,.13,C.teal,{r:[Math.PI/2,0,0]}); b.cyl([-.8,1.05,0],.2,.5,C.paper,{r:[0,0,Math.PI/2]}); b.cyl([.75,1.05,0],.28,.15,C.sienna,{r:[Math.PI/2,0,0]}); }
  else if(kind==='horn') { b.cone([-.4,1.05,0],.65,.95,C.paper,{r:[0,0,Math.PI/2]}); b.cyl([.4,1.05,0],.23,.15,C.teal,{r:[Math.PI/2,0,0]}); b.box([.65,1.05,0],[.15,.3,.3],C.sienna); }
  else if(kind==='reeds') { b.box([0,1.05,0],[1.25,.75,.6],C.paper); for(let i=0;i<6;i++) b.box([-.5+i*.2,1.05,.36],[.09,.65,.08],i%2?C.teal:C.sienna,{motion:{type:'swing',axis:'z',amount:.12,speed:1.5+i*.1}}); }
  else if(kind==='filter') { b.cyl([-.65,1.05,0],.3,.65,C.paper,{r:[0,0,Math.PI/2]}); for(let i=0;i<5;i++) b.box([-.1+i*.2,1.05,0],[.07,.6,.5],i%2?C.teal:C.sienna); b.cyl([1,1.05,0],.28,.15,C.paper,{r:[Math.PI/2,0,0]}); }
  else if(kind==='neck') { b.sphere([0,1.05,0],.62,C.paper); b.cyl([.65,1.05,0],.13,.65,C.teal,{r:[0,0,Math.PI/2]}); b.cyl([1.05,1.05,0],.25,.15,C.sienna,{r:[Math.PI/2,0,0]}); }
  else { b.cyl([-.55,1.05,0],.3,.75,C.paper,{r:[0,0,Math.PI/2]}); b.box([.35,1.05,0],[.75,.65,.55],C.teal); b.cyl([.85,1.05,0],.28,.15,C.sienna,{r:[Math.PI/2,0,0]}); }
}

function flags(b, feature) {
  b.base(); b.flow(1.4); b.component('capture','Flutter surface','Wind-excited flexible surface',b.accent); b.component('feature',feature,'Candidate-specific extraction or control feature',C.sienna);
  if(feature==='two-phase piezo') { b.mast([-.8,1.2,0],2.05); b.sheet([-.2,1.45,0],.8,.65,.15,C.teal,{motion:{type:'flutter',axis:'y',amount:.18,speed:1.4}}); b.sheet([.7,1.1,.15],.8,.65,.15,C.sienna,{motion:{type:'flutter',axis:'y',amount:.18,speed:1.4,phase:1.4}}); for(let i=0;i<4;i++) b.box([-.4+i*.4,1.1,.2],[.12,.3,.08],i%2?C.gold:C.cyan); b.tube([[-.2,1.1,.2],[.2,.7,.2],[.7,1.1,.2]],.035,C.ink); }
  else if(feature==='hydraulic membrane') { b.sheet([0,1.05,0],1.4,.9,.18,b.accent,{motion:{type:'flutter',axis:'y',amount:.18,speed:1.4}}); b.box([0,.45,0],[1.6,.18,.7],C.steel); b.cyl([.75,.75,0],.16,.65,C.teal,{r:[0,0,Math.PI/2]}); b.tube([[.75,.75,0],[1.15,.4,.2]],.07,C.sienna); b.generator([1.15,.42,.2]); }
  else { b.flag([0,1.35,0],1.35,1.05,b.accent); if(feature==='elastic catch') { b.box([.8,.75,0],[.3,.18,.4],C.sienna); b.box([.95,.9,0],[.12,.65,.12],C.ink); b.generator([1.15,.42,.2]); }
    if(feature==='traveling clamp') { b.box([0,.55,.15],[1.8,.12,.2],C.steel); b.box([.35,.7,.15],[.25,.3,.3],C.sienna,{motion:{type:'reciprocate',axis:'x',amount:.45,speed:1.1}}); }
    if(feature==='tension pump') { b.pump([.9,.65,0],C.sienna); b.tube([[.65,1.2,0],[.9,.9,0]],.05,C.ink); }
    if(feature==='fluid trailing channel') { b.tube([[.55,1.8,.05],[.7,1.35,.15],[.55,.9,.05]],.07,C.cyan); b.rotor([1,.55,.2],.28,4,C.sienna); }
    if(feature==='bistable hinge') { b.box([.7,1.2,0],[.22,.35,.3],C.sienna); b.spring([.9,.75,0],.55,.13,C.gold); }
    if(feature==='torsional ribbon') { b.sheet([.2,1.35,0],.5,1.3,.3,C.purple,{r:[0,0,.2]}); b.cyl([.2,1.35,0],.08,1.6,C.sienna); }
    if(feature==='pneumatic pocket') { b.sphere([.6,1.1,.12],.32,C.cyan); b.valve([.8,.65,.2]); b.tube([[.6,1.1,.12],[.8,.65,.2]],.06,C.teal); }
    if(feature==='phase inverter') { b.tube([[.5,1.2,0],[.9,.8,0],[.5,.55,0],[1.1,.55,0]],.06,C.sienna); b.generator([1.2,.42,.2]); }
  }
}

function pendulum(b, feature) {
  b.base(); b.flow(1.4); b.pendulum(feature,b.accent);
  if(feature==='variable-radius cam') b.torus([.2,2.05,.2],.24,.08,C.sienna);
  if(feature==='magnetic escape') { b.box([.6,1.2,.2],[.35,.2,.3],C.sienna); b.box([.8,1.4,.2],[.2,.3,.3],C.purple); }
  if(feature==='dashpot rectifier') { b.cyl([.8,.85,.2],.18,.8,C.teal); b.valve([1.1,.65,.2]); }
  if(feature==='rolling sector') { b.torus([.7,.6,.2],.35,.08,C.sienna,{r:[Math.PI/2,0,0]}); b.box([.8,.3,.2],[1.1,.12,.3],C.ink); }
  if(feature==='counter-rotating mass') { b.sphere([-.6,1.2,.2],.28,C.sienna); b.torus([-.6,1.2,.2],.36,.04,C.teal,{motion:{type:'spin',axis:'z',speed:-.8}}); }
  if(feature==='flexible pivot') b.spring([0,2.05,.1],.35,.18,C.gold);
  if(feature==='return spring') b.spring([.8,1.15,.15],.75,.15,C.gold);
  if(feature==='liquid bob') { b.sphere([.6,.75,.15],.33,C.cyan); b.torus([.6,.75,.15],.34,.04,C.paper,{r:[Math.PI/2,0,0]}); }
  if(feature==='yaw vane') { b.sheet([-.8,1.75,.2],.65,.45,.08,C.sienna); b.torus([0,2.05,.2],.24,.04,C.teal,{r:[Math.PI/2,0,0]}); }
  if(feature==='two-stage ratchet') { b.torus([.65,.65,.2],.3,.06,C.sienna,{r:[Math.PI/2,0,0]}); b.torus([.9,.65,.2],.22,.05,C.gold,{r:[Math.PI/2,0,0]}); }
}

function gallop(b, feature) {
  b.base(); b.flow(1.3); b.component('capture','Galloping frame','Wind-excited bar, strip or frame',b.accent); b.component('feature',feature,'Candidate-specific tuning or extraction feature',C.sienna);
  if(feature==='helical strip') { const p=[]; for(let i=0;i<=40;i++){const t=i/40; p.push([Math.cos(t*TAU*2)*.3,.5+t*1.4,Math.sin(t*TAU*2)*.3]);} b.tube(p,.09,b.accent); b.cyl([0,1.2,0],.06,1.8,C.steel); }
  else { b.box([0,1.25,0],[.2,1.6,.2],b.accent,{motion:{type:'swing',axis:'z',amount:.18,speed:1.3},id:'galloping-bar'}); b.box([0,.4,0],[.7,.15,.7],C.steel); b.box([0,2.1,0],[.8,.12,.4],C.steel); }
  if(feature==='torsional bar') b.torus([0,.65,0],.3,.07,C.sienna,{r:[Math.PI/2,0,0]});
  if(feature==='sliding mass') b.box([.35,1.25,.15],[.35,.3,.3],C.sienna,{motion:{type:'reciprocate',axis:'y',amount:.35,speed:1.1}});
  if(feature==='magnetic limiter') { b.box([.6,1.2,0],[.25,.35,.3],C.purple); b.box([-.6,1.2,0],[.25,.35,.3],C.purple); }
  if(feature==='hydraulic brake') { b.cyl([.7,.75,.1],.22,.75,C.teal); b.valve([1,.65,.2]); }
  if(feature==='flexural stop') b.spring([.6,1.15,.1],.7,.14,C.gold);
  if(feature==='pitch flap') b.foil([.65,1.3,0],.65,.6,.08,C.sienna,{r:[0,0,.25]});
  if(feature==='counterweight arm') { b.box([.6,1.05,0],[1,.1,.12],C.steel); b.sphere([1.05,1.05,0],.25,C.sienna); }
  if(feature==='spring clutch') { b.torus([.65,.7,.15],.28,.06,C.sienna,{r:[Math.PI/2,0,0]}); b.spring([.9,.7,.15],.4,.12,C.gold); }
  if(feature==='phase coupler') b.tube([[0,1.3,0],[.6,.9,.2],[1.1,1.2,.2]],.07,C.sienna);
  b.generator([1.1,.42,.2]);
}

function wake(b, feature) {
  b.base(); b.flow(1.25); b.component('wake','Bluff body / wake','Upstream body creates shedding or pressure variation',C.ink); b.component('capture',feature,'Wake-excited extraction element',b.accent); b.cyl([-.9,1.05,0],.42,1.3,C.ink);
  if(feature==='elastic membrane') b.sheet([.5,1.15,0],.9,1.15,.18,b.accent,{motion:{type:'flutter',axis:'y',amount:.2,speed:1.4}});
  if(feature==='torsion strip') b.sheet([.5,1.15,0],.35,1.3,.24,b.accent,{r:[0,0,.15],motion:{type:'swing',axis:'y',amount:.3,speed:1.3}});
  if(feature==='hydraulic flap') { b.sheet([.5,1.2,0],.75,1,.08,b.accent,{motion:{type:'swing',axis:'z',amount:.18,speed:1.3}}); b.cyl([1,.65,.2],.18,.65,C.teal); }
  if(feature==='pneumatic bellows') { for(let i=0;i<5;i++) b.torus([.55,.65+i*.18,0],.34,.05,i%2?C.teal:C.cyan,{r:[Math.PI/2,0,0]}); b.valve([1,.65,.2]); }
  if(feature==='acoustic cavity') { b.sphere([.55,1.15,0],.55,C.paper); b.cyl([1,1.15,0],.22,.15,C.sienna,{r:[Math.PI/2,0,0]}); }
  if(feature==='magnetic detents') { b.rotor([.55,1.15,0],.6,2,b.accent); b.box([.1,1.15,.2],[.2,.25,.2],C.purple); b.box([1,1.15,.2],[.2,.25,.2],C.purple); }
  if(feature==='liquid slosh') { b.box([.55,.95,0],[.9,.8,.65],C.paper); b.sphere([.55,.9,.1],.28,C.cyan); b.cyl([.55,1.1,.1],.08,.55,C.sienna); }
  if(feature==='rotating vane') b.rotor([.55,1.15,0],.65,3,b.accent);
  if(feature==='pressure shuttle') { b.cyl([.55,1.15,0],.25,.8,C.teal,{r:[0,0,Math.PI/2]}); b.box([.55,1.15,0],[.2,.3,.3],C.sienna,{motion:{type:'reciprocate',axis:'x',amount:.22,speed:1.3}}); }
  if(feature==='rooftop catcher') { b.box([0,.65,0],[2,.35,1],C.light); b.torus([.55,1.2,0],.5,.12,b.accent,{r:[Math.PI/2,0,0]}); b.tube([[.55,1.2,0],[1,.55,.2]],.08,C.sienna); }
  b.generator([1.15,.42,.25]);
}

function vortex(b, feature) {
  b.base(); b.flow(1.3); b.component('vortex','Vortex chamber','Tangential inlet and low-pressure core',b.accent); b.component('feature',feature,'Candidate-specific collection or extraction feature',C.sienna);
  if(feature==='tower') { b.cyl([0,1.05,0],.65,1.65,C.paper); b.torus([0,1.75,0],.65,.08,C.teal,{r:[Math.PI/2,0,0]}); b.tube([[-1.2,1.1,0],[-.7,1.1,0],[0,1.1,0]],.15,C.sienna); b.rotor([0,1.05,.4],.35,4,C.teal); }
  else if(feature==='counter-rotating pair') { for(const x of [-.65,.65]) { b.torus([x,1.05,0],.48,.11,C.teal,{r:[Math.PI/2,0,0]}); b.cyl([x,1.05,0],.32,.6,C.paper); } b.tube([[-.65,1.05,0],[0,.65,.2],[.65,1.05,0]],.08,C.sienna); b.rotor([0,.65,.2],.3,4,C.teal); }
  else if(feature==='fence') { for(let i=0;i<6;i++) b.torus([-.9+i*.36,1.1,0],.22,.05,i%2?C.teal:C.cyan,{r:[Math.PI/2,0,0]}); b.box([0,.65,.2],[2,.18,.4],C.sienna); b.rotor([1,.65,.2],.3,4,C.teal); }
  else if(feature==='pneumatic clock') { b.cyl([-.7,1.05,0],.4,1.2,C.ink); b.tube([[-.4,1.05,0],[.3,.8,.2],[.8,.8,.2]],.08,C.teal); b.valve([.8,.8,.2]); b.cyl([1.1,.65,.2],.17,.5,C.sienna,{r:[0,0,Math.PI/2]}); }
  else if(feature==='tip collector') { b.foil([-.3,1.35,0],1.8,1.1,.15,C.paper); b.torus([.8,1.35,.45],.3,.07,C.teal,{r:[Math.PI/2,0,0]}); b.tube([[.8,1.35,.45],[1,.65,.2]],.08,C.sienna); b.rotor([1,.65,.2],.28,4,C.teal); }
  else { b.torus([0,1.05,0],.65,.14,C.teal,{r:[Math.PI/2,0,0]}); b.cyl([0,1.05,0],.48,.55,C.paper); b.rotor([0,1.05,.35],.32,4,C.sienna); for(let i=0;i<4;i++){const a=i*TAU/4;b.box([Math.cos(a)*.75,1.05,Math.sin(a)*.75],[.24,.12,.3],C.sienna,{r:[0,-a,0]});} if(feature==='liquid seal') b.torus([0,.65,0],.52,.08,C.cyan,{r:[Math.PI/2,0,0]}); if(feature==='expansion valve') b.valve([.8,.65,.2]); }
}

function rotary(b, kind) {
  b.base(); b.flow(1.4); b.component('rotor','Rotor / capture','Rotating capture geometry',b.accent); b.component('drive','Shaft / generator','Shaft torque or ground extraction',C.sienna);
  if(kind==='darrieus') { b.mast([0,1.25,0],2.15); for(let i=0;i<3;i++){const a=i*TAU/3; b.foil([Math.cos(a)*.85,1.35,Math.sin(a)*.85],.28,1.35,.08,b.accent,{r:[0,-a,Math.PI/2]}); b.box([Math.cos(a)*.42,1.8,Math.sin(a)*.42],[.85,.08,.08],C.steel,{r:[0,-a,0]}); } b.torus([0,1.8,0],.9,.04,C.sienna,{r:[Math.PI/2,0,0]}); b.generator([.7,.42,.2]); }
  else if(kind==='crossflow') { b.cone([-.65,1.1,0],.7,.8,C.paper,{r:[0,0,Math.PI/2]}); b.cyl([.45,1.1,0],.48,1.15,C.teal,{r:[Math.PI/2,0,0]}); for(let i=0;i<10;i++){const a=i*TAU/10;b.box([.45+Math.cos(a)*.48,1.1+Math.sin(a)*.48,0],[.1,.1,1.1],C.sienna,{r:[0,0,a]});} b.generator([1.15,.42,.2]); }
  else if(kind==='kite') { b.sheet([0,2,0],1.5,1,.12,b.accent,{r:[0,0,.15]}); b.tube([[-.65,1.5,0],[0,1,.2],[.7,.4,.3]],.025,C.ink); b.tube([[.65,1.5,0],[0,1,.2],[.7,.4,.3]],.025,C.ink); b.cyl([.7,.42,.3],.3,.55,C.sienna,{r:[0,0,Math.PI/2]}); b.generator([1.2,.42,.3]); }
  else if(kind==='cup') { b.mast([0,1.1,0],1.8); for(let i=0;i<4;i++){const a=i*TAU/4;b.box([Math.cos(a)*.55,1.45,Math.sin(a)*.55],[1.1,.08,.08],C.steel,{r:[0,-a,0]});b.sphere([Math.cos(a)*1.05,1.45,Math.sin(a)*1.05],.3,b.accent);} b.torus([0,1.45,0],.24,.08,C.sienna,{r:[Math.PI/2,0,0]}); b.generator([.7,.42,.2]); }
  else if(kind==='hybrid') { b.mast([0,1.2,0],2.1); b.cyl([0,1.2,0],.45,.9,C.sienna); for(let i=0;i<3;i++){const a=i*TAU/3;b.foil([Math.cos(a)*.85,1.35,Math.sin(a)*.85],.28,1.2,.08,b.accent,{r:[0,-a,Math.PI/2]});} b.generator([.7,.42,.2]); }
  else if(kind==='counter') { b.mast([0,1.2,0],2.1); b.rotor([0,1.65,0],.85,3,b.accent); b.rotor([0,.9,0],.75,3,C.sienna,{speed:-.55}); b.generator([.7,.42,.2]); }
  else if(kind==='carousel') { b.carousel([0,1.3,0],2,b.accent); b.mast([0,1.2,0],2.1); b.pump([.8,.5,0],C.sienna); }
  else if(kind==='rail') { b.box([0,.35,0],[2.6,.18,.65],C.ink); b.cyl([0,1.05,0],.3,.85,b.accent,{r:[0,0,Math.PI/2]}); b.cyl([.8,1.05,0],.3,.85,C.sienna,{r:[0,0,Math.PI/2]}); b.box([0,.7,0],[1.9,.2,.45],C.steel); b.generator([1.15,.42,.2]); }
  else if(kind==='rolling') { b.torus([0,.65,0],.8,.08,C.steel,{r:[Math.PI/2,0,0]}); b.sheet([0,1.3,0],1.1,.8,.1,b.accent,{r:[0,0,.15],motion:{type:'swing',axis:'z',amount:.2,speed:1.1}}); b.sphere([0,.8,0],.18,C.sienna); b.generator([1.1,.42,.2]); }
  else if(kind==='foil') { b.foil([0,1.35,0],1.5,1.25,.12,b.accent,{motion:{type:'swing',axis:'z',amount:.18,speed:1.2}}); b.box([0,.65,0],[1.9,.12,.3],C.steel); b.box([0,.8,0],[.2,.3,.3],C.sienna,{motion:{type:'reciprocate',axis:'x',amount:.45,speed:1.1}}); b.generator([1.1,.42,.2]); }
  else { b.rotor([0,1.35,0],.9,3,b.accent); b.mast([0,1.1,0],1.8); b.generator([.8,.42,.2]); }
}

function magnus(b, feature) {
  b.base(); b.flow(1.4); b.component('magnus','Rotating cylinder','Magnus lift and spin-drive distinction',b.accent); b.component('feature',feature,'Candidate-specific spin or flow feature',C.sienna); b.mast([0,1.2,0],2.05);
  if(feature==='paired cross-arm') { b.box([0,1.55,0],[1.8,.1,.15],C.steel); for(const x of [-.8,.8]) b.cyl([x,1.55,0],.22,1,C.teal,{motion:{type:'spin',axis:'y',speed:x<0?.7:-.7}}); b.sheet([0,2.05,.1],.55,.35,.08,C.sienna); }
  else { b.cyl([0,1.4,0],.34,1.2,b.accent,{motion:{type:'spin',axis:'y',speed:.7}}); b.torus([0,1.4,0],.35,.04,C.paper,{r:[Math.PI/2,0,0]}); if(feature==='spin pickup') b.rotor([.65,1.4,0],.3,4,C.sienna); if(feature==='windward scoop') b.cone([-.65,1.4,0],.32,.55,C.sienna,{r:[0,0,Math.PI/2]}); if(feature==='drag wheel') b.rotor([.7,1.4,0],.42,6,C.sienna); if(feature==='fluidic jet') b.tube([[-.7,1.4,0],[-.3,1.4,0]],.08,C.cyan); if(feature==='counter-rotating core') b.cyl([0,1.4,0],.15,1.25,C.sienna,{motion:{type:'spin',axis:'y',speed:-.8}}); if(feature==='vane governor') b.sheet([.7,1.4,0],.5,.4,.08,C.sienna); if(feature==='helical groove') { const p=[];for(let i=0;i<=48;i++){const t=i/48;p.push([Math.cos(t*TAU*4)*.35,.8+t*1.2,Math.sin(t*TAU*4)*.35]);}b.tube(p,.035,C.sienna); } if(feature==='compliant shell') b.torus([0,1.4,0],.4,.07,C.cyan,{r:[Math.PI/2,0,0]}); if(feature==='wake shield') b.sheet([.65,1.4,0],.3,1.15,.08,C.sienna); }
  b.generator([.8,.42,.2]);
}

function boundary(b, feature) {
  b.base(); b.flow(1.25); b.component('disk','Boundary-layer disk','Viscous transfer to a disk stack',b.accent); b.component('feature',feature,'Candidate-specific inlet, gap or control feature',C.sienna); b.mast([0,1.1,0],1.8); for(let i=0;i<5;i++) b.cyl([0,.75+i*.13,0],.62,.055,i%2?C.teal:C.cyan,{motion:{type:'spin',axis:'y',speed:.55}}); b.tube([[-1.1,1.1,.2],[-.6,1.1,.2],[0,1.1,.2]],.1,C.paper);
  if(feature==='porous rim') for(let i=0;i<12;i++){const a=i*TAU/12;b.sphere([Math.cos(a)*.63,1.05,Math.sin(a)*.63],.04,C.sienna);}
  if(feature==='spiral channel') { const p=[];for(let i=0;i<=40;i++){const t=i/40,a=t*TAU*2;p.push([Math.cos(a)*(.15+t*.45),1.35,Math.sin(a)*(.15+t*.45)]);}b.tube(p,.035,C.sienna); }
  if(feature==='compliant gap') b.torus([0,1.05,0],.65,.07,C.sienna,{r:[Math.PI/2,0,0]});
  if(feature==='vane inlet') b.sheet([-.8,1.3,.2],.5,.45,.08,C.sienna);
  if(feature==='hydraulic clutch') { b.pump([.8,.65,.2],C.sienna); b.tube([[.8,.65,.2],[1.1,.4,.2],[.2,.4,.2]],.06,C.teal); }
  if(feature==='liquid film') b.torus([0,1.05,0],.62,.07,C.cyan,{r:[Math.PI/2,0,0]});
  if(feature==='pressure chamber') b.cyl([-.8,1.1,0],.35,.6,C.paper,{r:[0,0,Math.PI/2]});
  if(feature==='wake ejector') { b.cone([-.8,1.1,0],.45,.7,C.paper,{r:[0,0,Math.PI/2]}); b.valve([.8,.65,.2]); }
  if(feature==='yaw ring') b.torus([0,1.45,0],.72,.05,C.sienna,{r:[Math.PI/2,0,0]});
  b.generator([1,.42,.2]);
}

function electro(b, feature, family) {
  b.base(); b.flow(1.3); b.component('field','Electric field / transducer','Illustrative field and collection geometry',b.accent); b.component('feature',feature,'Candidate-specific carrier or transduction feature',C.sienna);
  if(family==='ehd') { b.box([-.95,1.15,0],[.16,1.4,.8],C.steel); b.box([.95,1.15,0],[.16,1.4,.8],C.steel); for(let i=0;i<5;i++) b.line([[-.8,.7+i*.2,0],[.8,.7+i*.2,0]],i%2?C.cyan:C.teal,{dashed:true}); if(feature==='droplet fence') { for(let i=0;i<15;i++) b.sphere([-.65+(i%5)*.3,.65+Math.floor(i/5)*.3,Math.sin(i)*.18],.055,C.cyan); for(let i=0;i<4;i++) b.line([[-.7,.65+i*.3,-.2],[.7,.65+i*.3,-.2]],C.steel,{width:1}); } if(feature==='droplet curtain') { b.sheet([0,1.15,0],1.3,1,.08,C.cyan,{a:.32}); for(let i=0;i<10;i++) b.sphere([-.6+i*.13,1.3+Math.sin(i)*.25,.1],.05,C.teal); } if(feature==='droplet loop') { b.tube([[-.8,.7,0],[-.8,.35,.3],[.8,.35,.3],[.8,.7,0]],.06,C.teal); } if(feature==='particle conveyor') { b.box([0,1.05,0],[1.6,.12,.5],C.paper); for(let i=0;i<8;i++) b.sphere([-.65+i*.18,1.17,0],.07,C.sienna); } if(feature==='dry belt') { b.torus([0,1.05,0],.7,.08,C.paper,{r:[Math.PI/2,0,0]}); b.tube([[-.7,1.05,0],[-.7,.6,.2],[.7,.6,.2],[.7,1.05,0]],.05,C.teal); for(let i=0;i<6;i++) b.sphere([-.6+i*.24,1.15,0],.055,C.sienna); } if(feature==='liquid jet') b.tube([[-.8,1.2,0],[0,1.1,.1],[.8,1.2,0]],.07,C.cyan); if(feature==='microchannel') { b.box([0,1.05,0],[1.4,.18,.35],C.paper); b.tube([[-.7,1.05,0],[.7,1.05,0]],.04,C.teal); } if(feature==='capillary array') for(let i=0;i<7;i++) b.cyl([-.6+i*.2,1.05,0],.04,.8,C.cyan); if(feature==='humidity isolation') b.box([0,1.05,0],[1.3,.9,.65],C.paper,{a:.35,wire:true}); if(feature==='mist separator') { b.cyl([0,1.05,0],.35,.8,C.paper); b.torus([0,1.05,0],.38,.06,C.sienna,{r:[Math.PI/2,0,0]}); } }
  else if(family==='tribo') { if(feature==='flag stack') { for(let i=0;i<4;i++) b.sheet([-.3+i*.2,1.2,0],.7,1,.12,i%2?C.teal:C.cyan,{motion:{type:'flutter',axis:'y',amount:.12,speed:1.3,phase:i*.3}}); } else if(feature==='rolling belt') { b.torus([0,1.1,0],.65,.1,C.teal,{r:[Math.PI/2,0,0]}); b.cyl([0,1.1,0],.4,.25,C.paper); b.box([.7,1.1,0],[.2,.4,.3],C.sienna); } else if(feature==='liquid slug') { b.tube([[-1,1.1,0],[0,1.1,0],[1,1.1,0]],.16,C.paper); b.cyl([0,1.1,0],.17,.4,C.cyan,{r:[0,0,Math.PI/2]}); } else if(feature==='droplet vane') { b.sheet([0,1.2,0],1,.8,.08,C.teal); for(let i=0;i<6;i++) b.sphere([-.6+i*.22,1.7,Math.sin(i)*.2],.06,C.cyan); } else if(feature==='impact oscillator') { b.box([0,1.2,0],[.25,.9,.3],C.teal,{motion:{type:'swing',axis:'z',amount:.2,speed:1.6}}); b.box([.5,1.2,0],[.2,.3,.3],C.sienna); b.spring([-.5,1.2,0],.5,.13,C.gold); } else if(feature==='flexible tube') { b.tube([[-.8,.8,0],[-.2,1.5,0],[.4,.8,0],[.9,1.2,0]],.12,C.teal); b.box([.7,1.2,.15],[.2,.3,.3],C.sienna); } else if(feature==='drum') { b.cyl([0,1.15,0],.55,.65,C.teal,{r:[Math.PI/2,0,0],motion:{type:'spin',axis:'z',speed:.6}}); for(let i=0;i<6;i++) b.box([Math.cos(i*TAU/6)*.56,1.15+Math.sin(i*TAU/6)*.56,.35],[.12,.2,.08],C.sienna); } else if(feature==='sliding vane') { b.sheet([0,1.2,0],.8,.8,.08,C.teal,{motion:{type:'reciprocate',axis:'x',amount:.3,speed:1.2}}); b.box([.7,1.2,0],[.2,.5,.3],C.sienna); b.spring([-.7,1.2,0],.5,.13,C.gold); } else if(feature==='membrane pump') { b.cyl([0,1.1,0],.6,.15,C.teal,{r:[Math.PI/2,0,0],motion:{type:'pulse',amount:.1,speed:1.3}}); b.tube([[0,1.1,0],[.8,.65,.2]],.08,C.sienna); } else if(feature==='vortex ring') { b.torus([0,1.15,0],.65,.12,C.teal,{r:[Math.PI/2,0,0]}); for(let i=0;i<8;i++){const a=i*TAU/8;b.box([Math.cos(a)*.65,1.15,Math.sin(a)*.65],[.12,.25,.12],C.sienna,{r:[0,-a,0]});} } }
  else if(family==='piezo') { if(feature==='pressure diaphragm') { b.cyl([0,1.15,0],.65,.15,C.paper,{r:[Math.PI/2,0,0]}); b.box([0,1.15,.12],[.35,.35,.08],C.sienna,{motion:{type:'pulse',amount:.1,speed:1.5}}); } else if(feature==='torsion beam') { b.box([0,1.15,0],[1.4,.13,.22],C.teal,{motion:{type:'swing',axis:'x',amount:.25,speed:1.3}}); b.box([.3,1.15,.15],[.25,.14,.08],C.sienna); } else if(feature==='shear panel') { b.sheet([0,1.15,0],1.2,.9,.02,C.teal); b.box([0,1.15,.08],[.35,.35,.08],C.sienna); } else if(feature==='bending sail') { b.sheet([0,1.2,0],1.2,1,.18,C.teal,{motion:{type:'flutter',axis:'y',amount:.2,speed:1.4}}); b.box([-.3,1.2,.12],[.2,.4,.08],C.sienna); } else if(feature==='impact reed') { b.box([0,1.15,0],[.12,1,.12],C.teal,{motion:{type:'swing',axis:'z',amount:.22,speed:1.6}}); b.box([.45,1.15,0],[.15,.3,.3],C.sienna); } else if(feature==='cam roller') { b.torus([0,1.15,0],.45,.12,C.teal,{r:[Math.PI/2,0,0]}); b.cyl([.6,1.15,.15],.2,.3,C.sienna,{r:[Math.PI/2,0,0]}); } else if(feature==='fluid tube') { b.tube([[-.8,1.15,0],[0,1.15,0],[.8,1.15,0]],.18,C.teal); b.box([0,1.15,.2],[.3,.25,.08],C.sienna); } else if(feature==='bistable beam') { b.box([0,1.15,0],[1,.12,.2],C.teal,{motion:{type:'swing',axis:'z',amount:.25,speed:1.4}}); b.box([-.6,1.15,0],[.2,.3,.3],C.purple); b.box([.6,1.15,0],[.2,.3,.3],C.purple); } else if(feature==='cam follower') { b.torus([0,1.15,0],.42,.1,C.teal,{r:[Math.PI/2,0,0]}); b.box([.65,1.15,0],[.2,.65,.2],C.sienna); } else if(feature==='hydraulic pulse') { b.cyl([-.5,1.15,0],.4,.2,C.teal,{r:[Math.PI/2,0,0]}); b.tube([[-.3,1.15,0],[.5,1.15,0]],.08,C.cyan); for(let i=0;i<4;i++) b.box([.6, .9+i*.15,0],[.35,.08,.3],i%2?C.sienna:C.gold); } }
  else if(family==='thermal') { b.box([0,1.1,0],[1.5,.75,.65],C.paper); b.box([0,1.1,.36],[.65,.45,.12],C.sienna); if(feature==='electrocaloric') b.cyl([-.8,1.1,0],.25,.5,C.teal,{r:[0,0,Math.PI/2]}); if(feature==='airflow gradient') for(let i=0;i<5;i++) b.box([-.6+i*.3,1.1,.4],[.12,.55,.08],i%2?C.teal:C.cyan); if(feature==='evaporative') { b.tube([[-.8,1.1,0],[0,1.1,0],[.8,1.1,0]],.12,C.cyan); b.sphere([.6,1.1,.2],.22,C.paper); } }
  else if(family==='electromagnetic') { b.sheet([-.6,1.3,0],.75,.9,.08,b.accent,{motion:{type:'swing',axis:'z',amount:.18,speed:1.3}}); if(feature==='field modulator') { b.torus([.5,1.1,0],.35,.08,C.teal,{r:[0,Math.PI/2,0]}); b.box([.5,1.1,0],[.2,.45,.2],C.purple); } if(feature==='eddy current') b.cyl([.5,1.1,0],.45,.12,C.sienna,{r:[Math.PI/2,0,0],motion:{type:'spin',axis:'z',speed:.7}}); if(feature==='reluctance') { b.torus([.5,1.1,0],.36,.08,C.teal,{r:[Math.PI/2,0,0]}); b.box([.5,1.1,0],[.2,.5,.2],C.sienna); } if(feature==='variable inductance') { b.cyl([.5,1.1,0],.2,.6,C.teal); b.tube([[.3,.8,0],[.3,1.4,0]],.05,C.sienna); } if(feature==='Hall sensor') b.box([.5,1.1,0],[.35,.35,.2],C.sienna); if(feature==='linear magnet') { b.tube([[-.2,1.1,0],[.8,1.1,0]],.13,C.teal); b.cyl([.3,1.1,0],.15,.35,C.sienna,{r:[0,0,Math.PI/2],motion:{type:'reciprocate',axis:'x',amount:.3,speed:1.4}}); } }
  else if(family==='magnetostrictive') { if(feature==='reed'||feature==='torsion rod'||feature==='galloping bar') { b.box([0,1.2,0],[feature==='torsion rod'?.18:feature==='galloping bar'?.32:.12,1.2,.18],b.accent,{motion:{type:'swing',axis:feature==='torsion rod'?'y':'z',amount:.2,speed:1.3}}); b.torus([0,.75,0],.3,.07,C.purple,{r:[Math.PI/2,0,0]}); if(feature==='galloping bar') b.box([0,1.85,0],[.8,.12,.25],C.sienna); } if(feature==='pressure diaphragm') { b.cyl([0,1.15,0],.6,.15,C.teal,{r:[Math.PI/2,0,0]}); b.box([0,1.15,.12],[.3,.3,.08],C.purple); } if(feature==='liquid piston') { b.cyl([0,1.15,0],.22,.8,C.teal,{r:[0,0,Math.PI/2]}); b.cyl([.3,1.15,0],.13,.4,C.purple,{r:[0,0,Math.PI/2]}); } if(feature==='flexural shell') { b.torus([0,1.15,0],.6,.1,C.teal,{r:[Math.PI/2,0,0]}); b.sheet([0,1.15,0],.8,.8,.15,C.paper); for(let i=0;i<4;i++) b.box([-.45+i*.3,1.15,.15],[.1,.3,.08],C.purple); } if(feature==='vortex sleeve') { b.torus([0,1.15,0],.55,.12,C.teal,{r:[Math.PI/2,0,0]}); b.cyl([0,1.15,0],.3,.8,C.purple); } if(feature==='wake flap') { b.sheet([0,1.2,0],.9,1,.15,C.teal,{motion:{type:'swing',axis:'z',amount:.2,speed:1.3}}); b.box([.55,1.2,0],[.2,.35,.2],C.purple); } }
  b.generator([1.15,.42,.2]);
}

function special(b, n) {
  if(n===1) pressure(b,'u');
  if(n===2) pressure(b,'twin');
  if(n===3) pressure(b,'taps');
  if(n===4) { b.base();b.flow(1.4);b.pendulum('pitch-reversal cam',b.accent);b.torus([.2,2.05,.2],.28,.08,C.sienna);b.sheet([.75,.95,.15],.45,.45,.08,C.sienna,{r:[0,0,.25]}); }
  if(n===5) { rotary(b,'foil'); b.component('foil','Flexible foil / end stops','Passive pitch and heave limiters',C.sienna); }
  if(n===6) { b.base();b.flow();b.box([-.8,1.25,0],[.65,.75,.65],C.paper);b.cyl([0,1.15,0],.5,.2,C.teal,{r:[Math.PI/2,0,0],motion:{type:'pulse',amount:.08,speed:1.4}});b.box([0,1.15,.2],[.25,.25,.15],C.purple);b.torus([.75,1.15,0],.3,.06,C.sienna,{r:[0,Math.PI/2,0]});b.component('magnetic','Magnetic diaphragm','Pressure relaxation oscillator and stationary coil',C.purple); }
  if(n===7) acoustic(b,'helmholtz');
  if(n===8) { b.base();b.flow();b.sheet([-.8,1.3,0],.75,1,.08,b.accent);b.tube([[-.4,1.1,0],[.1,1.1,0],[.6,.65,0],[.6,.4,0],[-.2,.4,0],[-.2,.8,0]],.12,C.cyan);b.box([.2,1.1,0],[.45,.35,.4],C.purple);b.generator([1.1,.42,.2]);b.component('mhd','Liquid-metal loop','Closed conductive fluid loop through a magnetic field',C.purple); }
  if(n===9) { b.base();b.flow();b.sheet([-.8,1.3,0],.75,1,.08,b.accent);b.cyl([.3,1.1,0],.55,.65,C.paper);b.torus([.3,1.1,0],.56,.07,C.purple,{r:[Math.PI/2,0,0]});b.cyl([.3,1.1,0],.12,.8,C.cyan);b.component('mhd','Vortex MHD cartridge','Radial electrodes and axial field',C.purple); }
  if(n===10) { b.base();b.flow();b.sheet([0,1.25,0],1.3,1,.16,C.teal,{motion:{type:'flutter',axis:'y',amount:.18,speed:1.5}});b.box([0,1.25,-.3],[1.4,1.1,.08],C.paper,{a:.45,wire:true});b.box([0,1.25,.3],[1.4,1.1,.08],C.paper,{a:.45,wire:true});b.component('electret','Electret skin','Variable capacitance between electrode planes',C.purple); }
  if(n===11) pressure(b,'plenum');
  if(n===12) rotary(b,'rolling');
  if(n===13) pressure(b,'bridge');
  if(n===14) pressure(b,'accumulator');
  if(n===15) pressure(b,'capillary');
  if(n===16) pressure(b,'diode');
  if(n===17) acoustic(b,'stack');
  if(n===18) { pressure(b,'taps');b.tube([[-.8,1.05,0],[-.2,.7,.2],[.3,1.1,.2],[.8,.65,.2]],.08,C.sienna);b.component('labyrinth','Phase-selecting labyrinth','Delayed wake pressure and reed gates',C.sienna); }
  if(n===19) pressure(b,'sleeve');
  if(n===20) pressure(b,'bellows');
  if(n===21) rotary(b,'darrieus');
  if(n===22) rotary(b,'crossflow');
  if(n===23) rotary(b,'kite');
  if(n===24) rotary(b,'rail');
  if(n===25) rotary(b,'carousel');
  if(n===26) rotary(b,'cup');
  if(n===27) rotary(b,'hybrid');
  if(n===28) rotary(b,'counter');
  if(n===29) pressure(b,'centrifugal');
  if(n===30) vortex(b,'tower');
  if(n===31) pressure(b,'phase');
  if(n===32) pressure(b,'accumulator');
  if(n===33) pressure(b,'siphon');
  if(n===34) pressure(b,'vacuum');
  if(n===35) pressure(b,'ejector');
  if(n===36) vortex(b,'core turbine');
  if(n===37) vortex(b,'liquid seal');
  if(n===38) vortex(b,'expansion valve');
  if(n===39) vortex(b,'counter-rotating pair');
  if(n===40) vortex(b,'fence');
  if(n===41) vortex(b,'pneumatic clock');
  if(n===42) { pressure(b,'phase');b.tube([[-.5,1.2,0],[0,1.5,.2],[.6,1.2,0]],.08,C.sienna);b.component('branch','Branched pressure-wave duct','Asymmetric junctions and diode routing',C.sienna); }
  if(n===43) acoustic(b,'piston');
  if(n===44) acoustic(b,'gate');
  if(n===45) acoustic(b,'jet');
  if(n===46) acoustic(b,'whistle');
  if(n===47) acoustic(b,'horn');
  if(n===48) acoustic(b,'reeds');
  if(n===49) acoustic(b,'filter');
  if(n===50) acoustic(b,'neck');
}

const FLAGS = {51:'elastic catch',52:'traveling clamp',53:'tension pump',54:'fluid trailing channel',55:'two-phase piezo',56:'bistable hinge',57:'torsional ribbon',58:'pneumatic pocket',59:'hydraulic membrane',60:'phase inverter'};
const PENDULUMS = {61:'variable-radius cam',62:'magnetic escape',63:'dashpot rectifier',64:'rolling sector',65:'counter-rotating mass',66:'flexible pivot',67:'return spring',68:'liquid bob',69:'yaw vane',70:'two-stage ratchet'};
const GALLOPS = {71:'torsional bar',72:'helical strip',73:'sliding mass',74:'magnetic limiter',75:'hydraulic brake',76:'flexural stop',77:'pitch flap',78:'counterweight arm',79:'spring clutch',80:'phase coupler'};
const WAKES = {81:'elastic membrane',82:'torsion strip',83:'hydraulic flap',84:'pneumatic bellows',85:'acoustic cavity',86:'magnetic detents',87:'liquid slosh',88:'rotating vane',89:'pressure shuttle',91:'rooftop catcher'};
const MAGNUS = {108:'spin pickup',109:'windward scoop',110:'drag wheel',111:'fluidic jet',112:'counter-rotating core',113:'vane governor',114:'helical groove',115:'compliant shell',116:'paired cross-arm',117:'wake shield'};
const BOUNDARY = {118:'disk stack',119:'porous rim',120:'spiral channel',121:'compliant gap',122:'vane inlet',123:'hydraulic clutch',124:'liquid film',125:'pressure chamber',126:'wake ejector',127:'yaw ring'};
const EHD = {128:'droplet fence',129:'droplet loop',130:'droplet curtain',131:'particle conveyor',132:'liquid jet',133:'microchannel',134:'dry belt',135:'capillary array',136:'humidity isolation',137:'mist separator'};
const TRIBO = {138:'flag stack',139:'rolling belt',140:'liquid slug',141:'droplet vane',142:'impact oscillator',143:'flexible tube',144:'drum',145:'sliding vane',146:'membrane pump',147:'vortex ring'};
const PIEZO = {148:'pressure diaphragm',149:'torsion beam',150:'shear panel',151:'bending sail',152:'impact reed',153:'cam roller',154:'fluid tube',155:'bistable beam',156:'cam follower',157:'hydraulic pulse'};
const THERMAL = {158:'electrocaloric',159:'airflow gradient',160:'evaporative'};
const EM = {161:'field modulator',162:'eddy current',163:'reluctance',164:'variable inductance',165:'Hall sensor',166:'linear magnet'};
const MAGNETO = {168:'reed',169:'torsion rod',170:'pressure diaphragm',171:'liquid piston',172:'flexural shell',173:'vortex sleeve',174:'wake flap',175:'galloping bar'};

function airfoil(b, feature) {
  b.base(); b.flow(1.3); b.component('foil','Airfoil / pressure surface','Lift surface and candidate-specific extraction',b.accent); b.component('feature',feature,'Illustrative mechanism or control feature',C.sienna); b.foil([0,1.35,0],2.05,1.05,.16,C.paper);
  if(feature==='camber diaphragm') { b.cyl([0,1.35,.18],.35,.16,C.teal,{r:[Math.PI/2,0,0],motion:{type:'pulse',amount:.12,speed:1.3}}); b.tube([[0,1.35,.18],[.8,.65,.2]],.07,C.sienna); }
  if(feature==='pitch stop') { b.box([.75,1.35,.2],[.25,.3,.3],C.sienna); b.spring([.8,.85,.2],.55,.13,C.gold); }
  if(feature==='trailing flapper') b.sheet([.9,1.15,.1],.55,.65,.12,C.teal,{motion:{type:'swing',axis:'z',amount:.25,speed:1.5}});
  if(feature==='circulation slot') { b.box([-.2,1.35,.18],[.7,.12,.15],C.teal); b.tube([[-.5,1.35,.18],[.5,1.35,.18]],.05,C.sienna); }
  b.generator([1.1,.42,.2]);
}

export function modelFamily(row) {
  const n=idNumber(row.id);
  if(n<=50) return n===23?'airborne':n===24?'magnus':n===25?'carousel':n===4?'pendulum':n===5?'flexible foil':n===12?'rolling vane':n>=21&&n<=29?'rotary':n>=36&&n<=41?'vortex':[7,17,43,44,45,46,47,48,49,50].includes(n)?'acoustic':n===8||n===9?'electromagnetic fluid':n===10?'electrostatic':'pressure';
  if(n<=60) return 'flutter flag'; if(n<=70) return 'pendulum'; if(n<=80) return 'galloping'; if(n<=89||n===91) return 'wake'; if(n===90) return 'ground-effect foil';
  if(n<=100) return 'pressure architecture'; if(n===101) return 'vortex'; if(n===102) return 'wake diffuser'; if(n===103) return 'pressure storage'; if(n<=107) return 'airfoil'; if(n<=117) return 'magnus'; if(n<=127) return 'boundary layer'; if(n<=137) return 'electrohydrodynamic'; if(n<=147) return 'triboelectric'; if(n<=157) return 'piezoelectric'; if(n<=160) return 'thermal-electric'; if(n<=166) return 'electromagnetic'; if(n===167) return 'acoustic'; return 'magnetostrictive';
}

export function buildModel(row) {
  const n=idNumber(row.id); const b=new Builder(row.id); let feature='';
  if(n<=50) { feature=row.name; special(b,n); }
  else if(FLAGS[n]) { feature=FLAGS[n];flags(b,feature); }
  else if(PENDULUMS[n]) { feature=PENDULUMS[n];pendulum(b,feature); }
  else if(GALLOPS[n]) { feature=GALLOPS[n];gallop(b,feature); }
  else if(WAKES[n]) { feature=WAKES[n];wake(b,feature); }
  else if(n===90) { b.base();b.flow(1.1);b.box([0,.35,0],[2.3,.12,1.3],C.light);b.foil([0,1.1,0],1.5,1.1,.12,b.accent,{motion:{type:'heave',amount:.2,speed:1.2}});b.tube([[0,1.1,0],[.8,.65,.2]],.07,C.sienna);b.generator([1.1,.42,.2]);b.component('ground','Ground-effect foil','Foil heave above a ground plate',b.accent); }
  else if(n===92) pressure(b,'building'); else if(n===93) pressure(b,'slot'); else if(n===94) pressure(b,'facade'); else if(n===95) pressure(b,'venturi'); else if(n===96) pressure(b,'chimney'); else if(n===97) pressure(b,'courtyard'); else if(n===98) pressure(b,'skin'); else if(n===99) pressure(b,'porous'); else if(n===100) pressure(b,'ejector-foil');
  else if(n===101) vortex(b,'tip collector');
  else if(n===102) { b.base();b.flow();b.cone([-.4,1.1,0],.75,.95,C.paper,{r:[0,0,Math.PI/2]});for(let i=0;i<10;i++)b.sphere([-.8+i*.15,1.25,.2],.04,C.teal);b.rotor([.6,1.1,0],.35,5,C.sienna);b.component('diffuser','Porous wake diffuser','Porous outer surface and low-head internal turbine',C.sienna); }
  else if(n===103) pressure(b,'accumulator');
  else if(n>=104&&n<=107) { feature={104:'camber diaphragm',105:'pitch stop',106:'trailing flapper',107:'circulation slot'}[n];airfoil(b,feature); }
  else if(MAGNUS[n]) { feature=MAGNUS[n];magnus(b,feature); }
  else if(BOUNDARY[n]) { feature=BOUNDARY[n];boundary(b,feature); }
  else if(EHD[n]) { feature=EHD[n];electro(b,feature,'ehd'); }
  else if(TRIBO[n]) { feature=TRIBO[n];electro(b,feature,'tribo'); }
  else if(PIEZO[n]) { feature=PIEZO[n];electro(b,feature,'piezo'); }
  else if(THERMAL[n]) { feature=THERMAL[n];electro(b,feature,'thermal'); }
  else if(EM[n]) { feature=EM[n];electro(b,feature,'electromagnetic'); }
  else if(n===167) acoustic(b,'stack');
  else if(MAGNETO[n]) { feature=MAGNETO[n];electro(b,feature,'magnetostrictive'); }
  else { pressure(b,'head'); feature=row.category; }
  if(!b.nodes.length) pressure(b,'head');
  if(!b.components.length) b.component('concept','Concept geometry',row.geometry,b.accent);
  if(b.components.length<2) b.component('mechanism','Proposed mechanism',row.mechanism,C.sienna);
  // The small ID marker makes otherwise similar family variants visibly traceable without implying scale.
  const marker = b.n.toString(2).padStart(8,'0');
  for(let i=0;i<8;i++) if(marker[i]==='1') b.box([-1.15+i*.12,.24,1.02],[.065,.07,.08],i%2?C.sienna:C.teal,{id:`id-marker-${i}`});
  return { id:row.id, name:row.name, category:row.category, status:row.status, geometry:row.geometry, mechanism:row.mechanism, family:modelFamily(row), feature, variant:b.n, accent:b.accent, components:b.components, nodes:b.nodes, disclaimer:'Illustrative procedural concept model. Dimensions are schematic and not CAD, measured performance, or validation.' };
}

function rotatePoint(p, r = [0,0,0]) {
  let [x,y,z]=p; let [rx,ry,rz]=r;
  if(rz){const c=Math.cos(rz),s=Math.sin(rz);[x,y]=[x*c-y*s,x*s+y*c];}
  if(ry){const c=Math.cos(ry),s=Math.sin(ry);[x,z]=[x*c+z*s,-x*s+z*c];}
  if(rx){const c=Math.cos(rx),s=Math.sin(rx);[y,z]=[y*c-z*s,y*s+z*c];}
  return [x,y,z];
}
function world(p, parent = [0,0,0], rotation = [0,0,0]) { const q=rotatePoint(p,rotation); return [q[0]+parent[0],q[1]+parent[1],q[2]+parent[2]]; }
function shade(hex, amount) { const n=parseInt(hex.slice(1),16);const r=clamp(((n>>16)&255)+amount,0,255),g=clamp(((n>>8)&255)+amount,0,255),b=clamp((n&255)+amount,0,255);return `rgb(${r},${g},${b})`; }
function project(p) { const [x,y,z]=p;return [120+(x*.82-z*.62)*33,111-(y*.82-x*.28-z*.34)*33]; }
function poly(points, fill, stroke = '#343b35', opacity = 1) { return `<polygon points="${points.map(p=>project(p).map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width=".75" stroke-linejoin="round" opacity="${opacity}"/>`; }
function path(points,color,width=1.5,dashed=false) { return `<polyline points="${points.map(p=>project(p).map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dashed?' stroke-dasharray="3 3"':''}/>`; }
function circlePoints(p,r,axis='y',count=16) { const out=[];for(let i=0;i<count;i++){const a=i*TAU/count;out.push(axis==='y'?[p[0]+Math.cos(a)*r,p[1],p[2]+Math.sin(a)*r]:axis==='x'?[p[0],p[1]+Math.cos(a)*r,p[2]+Math.sin(a)*r]:[p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r,p[2]]);}return out; }
function transformNode(n, parent=[0,0,0], rotation=[0,0,0]) { const p=world(n.p||[0,0,0],parent,rotation);const r=[(rotation[0]||0)+(n.r?.[0]||0),(rotation[1]||0)+(n.r?.[1]||0),(rotation[2]||0)+(n.r?.[2]||0)];return {p,r}; }
function renderPrimitive(n,parent,rotation) {
  const {p,r}=transformNode(n,parent,rotation); const c=n.c||C.steel; const a=n.a??1; const w=(q)=>world(q,p,r);
  if(n.type==='group') return (n.children||[]).map(child=>renderPrimitive(child,p,r)).join('');
  if(n.type==='box') { const [x,y,z]=n.s;const corners=[[-x/2,-y/2,-z/2],[x/2,-y/2,-z/2],[x/2,y/2,-z/2],[-x/2,y/2,-z/2],[-x/2,-y/2,z/2],[x/2,-y/2,z/2],[x/2,y/2,z/2],[-x/2,y/2,z/2]].map(w);return poly([corners[3],corners[2],corners[6],corners[7]],shade(c,22),'#343b35',a)+poly([corners[1],corners[2],corners[6],corners[5]],shade(c,-22),'#343b35',a)+poly([corners[4],corners[5],corners[6],corners[7]],c,'#343b35',a); }
  if(n.type==='cyl'||n.type==='cone') { const radius=n.s[0],h=n.s[1];const top=circlePoints([0,h/2,0],n.type==='cone'?0:radius).map(w);const bottom=circlePoints([0,-h/2,0],radius).map(w);const side=[bottom[0],bottom[4],bottom[8],top[8],top[4],top[0]];return poly(side,shade(c,-12),'#343b35',a)+poly(top,shade(c,24),'#343b35',a)+poly(bottom,c,'#343b35',a); }
  if(n.type==='sphere') { const [x,y]=project(p);const radius=n.s[0]*30;return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${radius.toFixed(1)}" ry="${(radius*.78).toFixed(1)}" fill="${c}" stroke="#343b35" stroke-width=".75" opacity="${a}"/>`; }
  if(n.type==='torus') { const points=circlePoints([0,0,0],n.s[0],'z',28).map(w);return path([...points,points[0]],c,Math.max(1.5,n.s[1]*32)); }
  if(n.type==='tube'||n.type==='line') return path((n.points||[]).map(w),c,n.type==='tube'?Math.max(1.5,n.radius*28):n.width||1.5,n.dashed);
  if(n.type==='foil') { const [l,span,t]=n.s;const points=[[-l/2,0,-span/2],[-l*.15,t,-span/2],[l/2,0,-span/2],[l/2,0,span/2],[-l*.15,t,span/2],[-l/2,0,span/2]].map(w);return poly(points,c,'#343b35',a)+path([points[0],points[1],points[2]],shade(c,-30),1); }
  if(n.type==='sheet') { const [width,height,wave]=n.s;const points=[];for(let i=0;i<=8;i++){const x=-width/2+width*i/8;points.push(w([x,height/2,Math.sin(i/8*Math.PI*2)*wave]));}for(let i=8;i>=0;i--){const x=-width/2+width*i/8;points.push(w([x,-height/2,Math.sin(i/8*Math.PI*2)*wave]));}return poly(points,c,'#343b35',a)+path([w([0,-height/2,0]),w([0,height/2,0])],shade(c,28),.8); }
  return '';
}

export function modelPreviewSVG(spec) {
  const shapes=spec.nodes.map(n=>renderPrimitive(n,[0,0,0],[0,0,0])).join('');
  const pattern=`model-grid-${spec.id}-${++previewSequence}`;
  return `<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><defs><pattern id="${pattern}" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M14 0H0V14" fill="none" stroke="#d8d0bf" stroke-width=".45"/></pattern></defs><rect width="240" height="160" fill="#f4f0e6"/><rect width="240" height="160" fill="url(#${pattern})" opacity=".55"/><ellipse cx="120" cy="132" rx="78" ry="18" fill="#d8d0bf" opacity=".22"/>${shapes}</svg>`;
}

export function modelSignature(spec) { return JSON.stringify({id:spec.id,family:spec.family,feature:spec.feature,nodes:spec.nodes}); }
