import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const el=id=>document.getElementById(id),vp=el('viewport'),st=el('status');
const r=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});r.setPixelRatio(Math.max(2,Math.min(3,devicePixelRatio||2)));r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.11;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.shadowMap.autoUpdate=false;vp.prepend(r.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color('#e9e7e3');const camera=new THREE.PerspectiveCamera(35,1,.002,15);const controls=new OrbitControls(camera,r.domElement);controls.enableDamping=false;controls.minDistance=.06;controls.maxDistance=2;controls.maxPolarAngle=Math.PI;controls.minPolarAngle=0;
scene.add(new THREE.HemisphereLight('#ffffff','#8b9299',1.35));
const key=new THREE.DirectionalLight('#fffdf7',2.65);key.position.set(-.45,.9,.55);key.castShadow=true;
key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-.30,right:.30,top:.30,bottom:-.30,near:.01,far:1.5});key.shadow.camera.updateProjectionMatrix();key.shadow.intensity=.50;key.shadow.radius=4;key.shadow.bias=-.00012;key.shadow.normalBias=.0005;scene.add(key);
for(const [pos,intensity] of [[[.40,.25,-.60],1.05],[[.2,-.6,.5],1.15]]){const l=new THREE.DirectionalLight('#ffffff',intensity);l.position.set(...pos);scene.add(l)}
// Fine, restrained molded-plastic grain. The tiled texture is sampled with mipmaps
// in physical world coordinates on all three axes, with no UV seams or extra triangles.
const n=256,grainData=new Uint8Array(n*n*4);let seed=51731;
for(let i=0;i<n*n;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const g=Math.round(70+115*(seed/4294967295));grainData.set([g,g,g,255],i*4)}
const grainTex=new THREE.DataTexture(grainData,n,n,THREE.RGBAFormat);grainTex.wrapS=grainTex.wrapT=THREE.RepeatWrapping;grainTex.magFilter=THREE.LinearFilter;grainTex.minFilter=THREE.LinearMipmapLinearFilter;grainTex.generateMipmaps=true;grainTex.needsUpdate=true;
function moldedMaterial(m){
 m.onBeforeCompile=shader=>{
  shader.uniforms.moldGrain={value:grainTex};
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 moldPosition; varying vec3 moldNormal;').replace('#include <begin_vertex>','#include <begin_vertex>\nmoldPosition=(modelMatrix*vec4(position,1.0)).xyz; moldNormal=normal;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D moldGrain; varying vec3 moldPosition; varying vec3 moldNormal;').replace('#include <color_fragment>','#include <color_fragment>\nvec3 mgw=pow(abs(normalize(moldNormal)),vec3(4.0)); mgw/=max(mgw.x+mgw.y+mgw.z,.001); vec3 mgp=moldPosition*28.5714; float mg=texture2D(moldGrain,mgp.yz).r*mgw.x+texture2D(moldGrain,mgp.xz).r*mgw.y+texture2D(moldGrain,mgp.xy).r*mgw.z; diffuseColor.rgb*=.94+.12*mg;').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*(.96+.08*mg),.0,1.0);');
 };m.customProgramCacheKey=()=> 'molded-charcoal-grain-v1';m.needsUpdate=true;
}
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
new GLTFLoader().load(new URL('../console.glb?v=c3e252afe942',location.href).href,async g=>{model=g.scene;model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;for(const m of (Array.isArray(o.material)?o.material:[o.material]))moldedMaterial(m)}});scene.add(model);r.shadowMap.needsUpdate=true;box=new THREE.Box3().setFromObject(model);let d=box.getSize(new THREE.Vector3());if(Math.abs(d.x-.29)>.001||Math.abs(d.y-.075)>.001||Math.abs(d.z-.38)>.001)throw Error('Model units or orientation changed');resize();view('iso');if(r.compileAsync)await r.compileAsync(scene,camera);r.shadowMap.needsUpdate=true;renderNow();st.hidden=true},undefined,e=>{st.textContent='Model failed to load. Refresh to retry.';console.error(e)});
window.consolePreview={get ready(){return !!model},get dimensions(){return box?.getSize(new THREE.Vector3()).toArray()},get active(){return active},view,renderer:r,scene,camera,controls,get renderCount(){return renderCount},capture(){r.render(scene,camera);return r.domElement.toDataURL('image/png')}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});window.addEventListener('pagehide',event=>{if(!event.persisted){grainTex.dispose();controls.dispose();r.dispose();r.forceContextLoss()}});window.addEventListener('pageshow',()=>render());
