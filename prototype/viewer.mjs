import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { buildGroup, animateGroup, resetGroup, setWireframe, disposeGroup, exportOBJ } from './model-geometry.mjs';
import { modelPreviewSVG } from './models.mjs';

export { exportOBJ } from './model-geometry.mjs';

function fallback(host, spec) {
  host.dataset.renderer='fallback';
  host.querySelector('.model-fallback').innerHTML=modelPreviewSVG(spec);
  host.querySelector('.model-fallback').hidden=false;
  host.querySelector('.model-stage-status').textContent='WebGL unavailable · isometric preview shown';
  return { fallback:true, setSpec(next){spec=next;host.querySelector('.model-fallback').innerHTML=modelPreviewSVG(next);}, setMotion(){}, setWireframe(){}, setFlow(){}, setGrid(){}, setView(){}, reset(){}, snapshot(){return '';}, dispose(){} };
}

export function createViewer(host, spec, options = {}) {
  if(!host) throw new Error('Model viewer host is required');
  const fallbackNode=host.querySelector('.model-fallback');
  const status=host.querySelector('.model-stage-status');
  let renderer;
  try { renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'}); }
  catch { return fallback(host,spec); }
  host.dataset.renderer='webgl'; fallbackNode.hidden=true; status.textContent='Drag to orbit · scroll or pinch to zoom';
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.setClearColor(0x000000,0);
  const canvas=renderer.domElement; canvas.setAttribute('aria-label',`${spec.id} interactive 3D concept model`); canvas.setAttribute('role','img'); canvas.tabIndex=0; host.append(canvas);
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(38,1,.1,100);
  const controls=new OrbitControls(camera,canvas); controls.enableDamping=true; controls.dampingFactor=.08; controls.minDistance=3.2; controls.maxDistance=14; controls.maxPolarAngle=Math.PI/2-.06; controls.enablePan=true; controls.listenToKeyEvents(canvas);
  const hemi=new THREE.HemisphereLight(0xffffff,0x8b806b,2.1); scene.add(hemi);
  const key=new THREE.DirectionalLight(0xffffff,2.6); key.position.set(4,7,5); key.castShadow=true; key.shadow.mapSize.set(1024,1024); key.shadow.camera.left=-5;key.shadow.camera.right=5;key.shadow.camera.top=5;key.shadow.camera.bottom=-5;key.shadow.normalBias=.03;scene.add(key);
  const fill=new THREE.DirectionalLight(0x9bd7d0,1.1);fill.position.set(-4,3,-3);scene.add(fill);
  const grid=new THREE.GridHelper(9,18,0xc8beaa,0xe2d9c8);grid.position.y=-.025;grid.material.transparent=true;grid.material.opacity=.42;scene.add(grid);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(18,18),new THREE.ShadowMaterial({opacity:.16}));ground.rotation.x=-Math.PI/2;ground.position.y=-.04;ground.receiveShadow=true;scene.add(ground);
  let group=buildGroup(spec); scene.add(group);
  let playing=options.playing ?? !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let wireframe=options.wireframe??false; let flow=options.flow??true; let gridVisible=options.grid??true; let elapsed=0; let frame=0; let last=performance.now(); let disposed=false; let current=spec;
  grid.visible=gridVisible;
  const box=new THREE.Box3(); const size=new THREE.Vector3(); const center=new THREE.Vector3();
  let fitDistance=7;
  function fit(view='iso') {
    box.setFromObject(group);box.getSize(size);box.getCenter(center);if(!Number.isFinite(center.x)) center.set(0,1,0);center.x=Math.max(-.4,Math.min(.4,center.x));center.y=Math.max(.75,Math.min(1.35,center.y));center.z=0;
    const aspect=Math.max(.5,host.clientWidth/Math.max(1,host.clientHeight)); fitDistance=Math.max(5.8,Math.max(size.x/aspect,size.y,size.z)*1.75);fitDistance=Math.min(10.5,fitDistance);
    controls.target.copy(center);
    if(view==='front') camera.position.set(center.x,center.y+.15,center.z+fitDistance);
    else if(view==='top') camera.position.set(center.x,center.y+fitDistance,center.z+.01);
    else camera.position.set(center.x+fitDistance*.78,center.y+fitDistance*.53,center.z+fitDistance*.82);
    camera.lookAt(center);controls.update();
  }
  function updateFlow() { group.traverse(object=>{if(object.userData.modelNode?.id==='flow') object.visible=flow;}); }
  function updateWireframe() { setWireframe(group,wireframe); }
  function resize() { const width=Math.max(1,host.clientWidth),height=Math.max(1,host.clientHeight);renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix(); }
  function render(now) { if(disposed) return; const delta=Math.min(.05,(now-last)/1000);last=now;if(playing) elapsed+=delta; if(playing) animateGroup(group,elapsed); controls.update();renderer.render(scene,camera);frame=requestAnimationFrame(render); }
  function setSpec(next) { scene.remove(group);disposeGroup(group);group=buildGroup(next);scene.add(group);current=next;elapsed=0;canvas.setAttribute('aria-label',`${next.id} interactive 3D concept model`);updateWireframe();updateFlow();fit(); }
  function dispose() { if(disposed)return;disposed=true;cancelAnimationFrame(frame);observer.disconnect();controls.dispose();disposeGroup(group);grid.geometry.dispose();grid.material.dispose();ground.geometry.dispose();ground.material.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove(); }
  const observer=new ResizeObserver(resize);observer.observe(host);resize();fit();updateFlow();updateWireframe();frame=requestAnimationFrame(render);
  return { fallback:false, setSpec, setMotion(value){playing=value;}, setWireframe(value){wireframe=value;updateWireframe();}, setFlow(value){flow=value;updateFlow();}, setGrid(value){gridVisible=value;grid.visible=value;}, setView(view){fit(view);}, reset(){elapsed=0;resetGroup(group);fit();}, snapshot(){renderer.render(scene,camera);return canvas.toDataURL('image/png');}, export(){return exportOBJ(current);}, dispose };
}
