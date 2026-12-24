import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const el=id=>document.getElementById(id),vp=el('viewport'),st=el('status');
const r=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});r.setPixelRatio(Math.max(2,Math.min(3,devicePixelRatio||2)));r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.18;vp.prepend(r.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color('#e1e5e8');const camera=new THREE.PerspectiveCamera(35,1,.002,15);const controls=new OrbitControls(camera,r.domElement);controls.enableDamping=false;controls.minDistance=.06;controls.maxDistance=2;controls.maxPolarAngle=Math.PI;controls.minPolarAngle=0;
scene.add(new THREE.HemisphereLight('#ffffff','#8b9299',2.4));
for(let [pos,i,c] of [[[.4,.8,.7],3.2,'#fffdf5'],[[-.5,.4,-.4],1.6,'#ffffff'],[[.2,-.6,.5],2.25,'#ffffff']]){let l=new THREE.DirectionalLight(c,i);l.position.set(...pos);scene.add(l)}
let model,box,active='iso',pending=0,renderCount=0;
function renderNow(){pending=0;if(!document.hidden){r.render(scene,camera);renderCount++}}
function render(){if(!pending&&!document.hidden)pending=requestAnimationFrame(renderNow)}
function resize(){let w=vp.clientWidth,h=vp.clientHeight;if(!w||!h)return;r.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();render()}
new ResizeObserver(resize).observe(vp);controls.addEventListener('change',render);
const dirs={iso:[.10,1.1,.38],top:[0,1,.0001],side:[-1,.015,0],bottom:[0,-1,-.0001]},refs={iso:'three-quarter',top:'overhead',side:'side',bottom:'underside'};
function view(name){active=name;document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===name));el('reference').src=new URL('../../../3d-references/car-center-console/'+refs[name]+'.webp',location.href);el('refLabel').textContent='Reference · '+refs[name];if(!model)return;
 let center=box.getCenter(new THREE.Vector3()),radius=box.getSize(new THREE.Vector3()).length()/2,angular=Math.min(camera.fov*Math.PI/360,Math.atan(Math.tan(camera.fov*Math.PI/360)*camera.aspect));
 const d=radius/Math.sin(angular)*1.02;
 camera.position.copy(center).addScaledVector(new THREE.Vector3(...dirs[name]).normalize(),d);controls.target.copy(center);controls.update();render();
}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>view(b.dataset.view)));el('reset').onclick=()=>view('iso');function rotate(delta){if(!model)return;let off=camera.position.clone().sub(controls.target),spherical=new THREE.Spherical().setFromVector3(off);spherical.theta+=delta;camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(spherical));controls.update();render()}
function zoom(factor){if(!model)return;let off=camera.position.clone().sub(controls.target),d=THREE.MathUtils.clamp(off.length()*factor,controls.minDistance,controls.maxDistance);camera.position.copy(controls.target).addScaledVector(off.normalize(),d);controls.update();render()}
el('rotateLeft').onclick=()=>rotate(-Math.PI/12);el('rotateRight').onclick=()=>rotate(Math.PI/12);el('zoomIn').onclick=()=>zoom(.82);el('zoomOut').onclick=()=>zoom(1.22);el('refToggle').onclick=()=>el('ref').classList.toggle('show');el('closeRef').onclick=()=>el('ref').classList.remove('show');
new GLTFLoader().load(new URL('../console.glb?v=7fe6222d9e3f',location.href).href,g=>{model=g.scene;scene.add(model);box=new THREE.Box3().setFromObject(model);let d=box.getSize(new THREE.Vector3());if(Math.abs(d.x-.29)>.001||Math.abs(d.y-.075)>.001||Math.abs(d.z-.38)>.001)throw Error('Model units or orientation changed');st.hidden=true;resize();view('iso')},undefined,e=>{st.textContent='Model failed to load. Refresh to retry.';console.error(e)});
window.consolePreview={get ready(){return !!model},get dimensions(){return box?.getSize(new THREE.Vector3()).toArray()},get active(){return active},view,renderer:r,scene,camera,controls,get renderCount(){return renderCount},capture(){r.render(scene,camera);return r.domElement.toDataURL('image/png')}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});window.addEventListener('pagehide',()=>{controls.dispose();r.dispose();r.forceContextLoss()});
