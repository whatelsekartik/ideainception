import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCSV } from '../prototype/data.mjs';
import { buildModel, modelPreviewSVG, modelSignature, modelFamily } from '../prototype/models.mjs';
import { buildGroup, disposeGroup, exportOBJ } from '../prototype/model-geometry.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const rows=parseCSV(fs.readFileSync(path.join(root,'TURBINE_ZERO_CANDIDATES.csv'),'utf8'));
const specs=rows.map(buildModel);

function walk(nodes, visit) { for(const node of nodes){visit(node);if(node.children)walk(node.children,visit);} }

test('all 175 candidates have individually addressable, distinct concept models',()=>{
  assert.equal(specs.length,175);
  assert.equal(new Set(specs.map(spec=>spec.id)).size,175);
  assert.equal(new Set(specs.map(modelSignature)).size,175);
  const geometrySignatures=specs.map(spec=>JSON.stringify({family:spec.family,feature:spec.feature,nodes:spec.nodes.filter(node=>!String(node.id||'').startsWith('id-marker'))}));
  assert.equal(new Set(geometrySignatures).size,175);
  for(const spec of specs){assert.ok(spec.nodes.length>=10,`${spec.id} node count`);assert.ok(spec.components.length>=2,`${spec.id} components`);assert.ok(spec.family);assert.match(spec.disclaimer,/not CAD/i);}
});

test('model descriptors contain finite geometry and supported node types',()=>{
  const supported=new Set(['box','cyl','sphere','torus','cone','tube','foil','sheet','line','group']);
  for(const spec of specs) walk(spec.nodes,node=>{
    assert.ok(supported.has(node.type),`${spec.id}: ${node.type}`);
    for(const key of ['p','r','s']) if(node[key]) assert.ok(node[key].every(Number.isFinite),`${spec.id}: ${key}`);
    if(node.points) assert.ok(node.points.every(point=>point.every(Number.isFinite)),`${spec.id}: points`);
    if(node.s && node.type!=='group') assert.ok(node.s.every(value=>value>=0),`${spec.id}: size`);
  });
});

test('representative concepts expose their distinguishing geometry',()=>{
  const byId=Object.fromEntries(specs.map(spec=>[spec.id,spec]));
  assert.equal(modelFamily(rows.find(row=>row.id==='TZ-001')),'pressure');
  assert.match(byId['TZ-001'].components.map(item=>item.label).join(' '),/rectifier/i);
  assert.match(byId['TZ-002'].components.map(item=>item.label).join(' '),/diaphragm/i);
  assert.match(byId['TZ-004'].components.map(item=>item.label).join(' '),/cam/i);
  assert.match(byId['TZ-023'].family,/airborne/);
  assert.equal(byId['TZ-055'].feature,'two-phase piezo');
  assert.equal(byId['TZ-086'].feature,'magnetic detents');
  assert.equal(byId['TZ-116'].feature,'paired cross-arm');
  assert.equal(byId['TZ-134'].feature,'dry belt');
  assert.equal(byId['TZ-157'].feature,'hydraulic pulse');
  assert.equal(byId['TZ-175'].feature,'galloping bar');
});

test('every model builds a Three.js scene and has a local SVG preview',()=>{
  for(const spec of specs){
    const group=buildGroup(spec); let meshes=0;group.traverse(object=>{if(object.isMesh)meshes++;});assert.ok(meshes>=5,`${spec.id} meshes`);disposeGroup(group);
    const svg=modelPreviewSVG(spec);assert.match(svg,/<svg/);assert.match(svg,/polygon|polyline|ellipse/);assert.match(svg,/model-grid-TZ-/);
  }
});

test('the 3D engine is vendored locally and requires no CDN',()=>{
  assert.ok(fs.existsSync(path.join(root,'prototype/vendor/three.module.min.js')));
  assert.ok(fs.existsSync(path.join(root,'prototype/vendor/OrbitControls.js')));
  assert.match(fs.readFileSync(path.join(root,'prototype/vendor/OrbitControls.js'),'utf8'),/from '\.\/three\.module\.min\.js'/);
  assert.match(fs.readFileSync(path.join(root,'prototype/vendor/THREE-LICENSE.txt'),'utf8'),/MIT License/);
});

test('OBJ export includes geometry, normals, colors and a non-CAD disclaimer',()=>{
  const spec=specs.find(item=>item.id==='TZ-001'); const obj=exportOBJ(spec);
  assert.match(obj,/TURBINE ZERO TZ-001/);
  assert.match(obj,/Not CAD/);
  assert.match(obj,/^v -?\d+\.\d+ -?\d+\.\d+ -?\d+\.\d+ \d+\.\d+ \d+\.\d+ \d+\.\d+$/m);
  assert.match(obj,/^vn /m); assert.match(obj,/^f \d+\/\/\d+ /m);
});
