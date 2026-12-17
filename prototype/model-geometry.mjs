import * as THREE from './vendor/three.module.min.js';

const TAU = Math.PI * 2;

function material(color = '#6f807b', opacity = 1, wire = false) {
  return new THREE.MeshStandardMaterial({ color, roughness: .58, metalness: .15, transparent: opacity < 1, opacity, wireframe: wire, side: THREE.DoubleSide });
}

function geometryFor(node) {
  const s = node.s || [];
  switch (node.type) {
    case 'box': return new THREE.BoxGeometry(s[0] ?? 1, s[1] ?? 1, s[2] ?? 1);
    case 'cyl': return new THREE.CylinderGeometry(s[0] ?? .3, s[0] ?? .3, s[1] ?? 1, 28);
    case 'cone': return new THREE.ConeGeometry(s[0] ?? .3, s[1] ?? 1, 28);
    case 'sphere': return new THREE.SphereGeometry(s[0] ?? .3, 24, 16);
    case 'torus': return new THREE.TorusGeometry(s[0] ?? .5, s[1] ?? .06, 10, 40);
    case 'foil': {
      const [chord = 1.3, span = 1, thickness = .1] = s;
      const shape = new THREE.Shape();
      shape.moveTo(-chord/2, 0); shape.quadraticCurveTo(-chord*.16, thickness, chord/2, 0); shape.quadraticCurveTo(-chord*.16, -thickness*.55, -chord/2, 0);
      const geometry = new THREE.ExtrudeGeometry(shape, { depth: span, bevelEnabled: true, bevelSize: .025, bevelThickness: .02, bevelSegments: 2, steps: 1, curveSegments: 12 });
      geometry.translate(0, 0, -span/2); return geometry;
    }
    case 'sheet': {
      const [width = 1, height = 1, wave = .1] = s;
      const cols = 14, rows = 8, positions = [], indices = [];
      for (let j=0;j<=rows;j++) for (let i=0;i<=cols;i++) {
        const u=i/cols, v=j/rows;
        positions.push(-width/2+width*u, -height/2+height*v, Math.sin(u*Math.PI*2)*wave*(.25+.75*Math.abs(v-.5)*2));
      }
      for(let j=0;j<rows;j++) for(let i=0;i<cols;i++) { const a=j*(cols+1)+i,b=a+1,c=a+cols+1,d=c+1; indices.push(a,b,d,a,d,c); }
      const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3)); geometry.setIndex(indices); geometry.computeVertexNormals(); return geometry;
    }
    case 'tube': {
      const points = (node.points || []).map(p=>new THREE.Vector3(...p));
      if(points.length<2) return null;
      const curve = points.length === 2 ? new THREE.LineCurve3(points[0],points[1]) : new THREE.CatmullRomCurve3(points, false, 'centripetal');
      return new THREE.TubeGeometry(curve, Math.max(12, points.length*6), node.radius ?? .06, 10, false);
    }
    default: return null;
  }
}

function lineObject(node) {
  const points=(node.points||[]).map(p=>new THREE.Vector3(...p));
  if(points.length<2) return null;
  const geometry=new THREE.BufferGeometry().setFromPoints(points);
  const mat=node.dashed ? new THREE.LineDashedMaterial({color:node.c||'#1e7777',dashSize:.12,gapSize:.08,transparent:true,opacity:.85}) : new THREE.LineBasicMaterial({color:node.c||'#1e7777',transparent:true,opacity:.9});
  const line=new THREE.Line(geometry,mat); if(node.dashed) line.computeLineDistances(); line.userData.modelNode=node; return line;
}

export function buildGroup(spec) {
  const root = new THREE.Group(); root.name = spec.id;
  const animated = [];
  const visit = (node, parent) => {
    let object;
    if(node.type === 'group') object = new THREE.Group();
    else if(node.type === 'line') object = lineObject(node);
    else { const geometry=geometryFor(node); if(!geometry) return; object=new THREE.Mesh(geometry,material(node.c,node.a??1,node.wire??false)); object.castShadow=true; object.receiveShadow=true; }
    if(!object) return;
    object.name=node.id || `${spec.id}-${node.type}-${parent.children.length}`;
    object.position.set(...(node.p||[0,0,0])); object.rotation.set(...(node.r||[0,0,0]));
    object.userData.modelNode=node; object.userData.basePosition=object.position.clone(); object.userData.baseRotation=object.rotation.clone(); object.userData.baseScale=object.scale.clone();
    if(node.motion) animated.push(object);
    parent.add(object);
    if(node.type==='group') (node.children||[]).forEach(child=>visit(child,object));
  };
  (spec.nodes||[]).forEach(node=>visit(node,root));
  root.userData.animated=animated; root.userData.spec=spec;
  return root;
}

export function animateGroup(group, time) {
  for(const object of group.userData.animated||[]) {
    const motion=object.userData.modelNode.motion; if(!motion) continue;
    const baseP=object.userData.basePosition, baseR=object.userData.baseRotation, baseS=object.userData.baseScale;
    const t=time*(motion.speed??1)+(motion.phase??0); const amount=motion.amount??.2;
    if(motion.type==='spin') { object.rotation[motion.axis||'y']=baseR[motion.axis||'y']+t; }
    if(motion.type==='swing'||motion.type==='flutter') { object.rotation[motion.axis||'z']=baseR[motion.axis||'z']+Math.sin(t)*amount; }
    if(motion.type==='pulse') { const scale=1+Math.sin(t)*amount; object.scale.set(baseS.x*scale,baseS.y*scale,baseS.z*scale); }
    if(motion.type==='reciprocate') { object.position[motion.axis||'x']=baseP[motion.axis||'x']+Math.sin(t)*amount; }
    if(motion.type==='heave') { object.position.y=baseP.y+Math.sin(t)*amount; }
  }
}

export function resetGroup(group) {
  for(const object of group.userData.animated||[]) { object.position.copy(object.userData.basePosition); object.rotation.copy(object.userData.baseRotation); object.scale.copy(object.userData.baseScale); }
}

export function setWireframe(group, enabled) {
  group.traverse(object=>{if(object.isMesh && object.material?.isMeshStandardMaterial) object.material.wireframe=enabled || Boolean(object.userData.modelNode?.wire);});
}

export function disposeGroup(group) {
  const geometries=new Set(), mats=new Set();
  group.traverse(object=>{if(object.geometry) geometries.add(object.geometry); if(object.material) mats.add(object.material);});
  geometries.forEach(geometry=>geometry.dispose()); mats.forEach(mat=>mat.dispose());
}

export function exportOBJ(spec) {
  const group=buildGroup(spec); group.updateMatrixWorld(true);
  const out=[`# TURBINE ZERO ${spec.id} — illustrative concept model`, `# ${spec.name}`, '# Not CAD, measured performance, or physical validation. Units are illustrative.', ''];
  let vertexOffset=1;
  group.traverse(object=>{
    if(!object.isMesh || !object.geometry) return;
    const geometry=object.geometry; const position=geometry.getAttribute('position'); const normal=geometry.getAttribute('normal'); const index=geometry.getIndex();
    if(!position) return;
    out.push(`o ${object.name.replace(/\s+/g,'_')}`);
    const hex=object.material.color.getHex(); const color=[((hex>>16)&255)/255,((hex>>8)&255)/255,(hex&255)/255];
    for(let i=0;i<position.count;i++) { const v=new THREE.Vector3().fromBufferAttribute(position,i).applyMatrix4(object.matrixWorld); out.push(`v ${v.x.toFixed(6)} ${v.y.toFixed(6)} ${v.z.toFixed(6)} ${color.map(value=>value.toFixed(4)).join(' ')}`); }
    if(normal) for(let i=0;i<normal.count;i++) { const n=new THREE.Vector3().fromBufferAttribute(normal,i).transformDirection(object.matrixWorld); out.push(`vn ${n.x.toFixed(6)} ${n.y.toFixed(6)} ${n.z.toFixed(6)}`); }
    const count=index?index.count:position.count;
    for(let i=0;i<count;i+=3) { const ids=[0,1,2].map(j=>(index?index.getX(i+j):i+j)+vertexOffset); out.push(normal?`f ${ids.map(v=>`${v}//${v}`).join(' ')}`:`f ${ids.join(' ')}`); }
    vertexOffset+=position.count;
  });
  disposeGroup(group); return out.join('\n');
}
