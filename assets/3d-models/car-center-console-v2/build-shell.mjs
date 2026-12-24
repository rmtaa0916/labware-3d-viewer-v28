import fs from 'node:fs';
import * as T from 'three';
import {createRequire} from 'node:module';
const cdt=createRequire(new URL('./triangulation-deps/package.json',import.meta.url))('cdt2d');
const p=JSON.parse(fs.readFileSync(new URL('./parameters.json',import.meta.url)));
const {length:L,width:W,height:H,shellThickness:t,openingFillet:f,edgeFillet:e}=p;
if(!(t>0&&p.cupDepth>t&&p.cupDepth+t<H&&p.largePocketDepth+t<H&&p.smallPocketDepth+t<H))throw Error('Invalid depths/thickness');
const sy=L/380,sx=W/290;
const V=[],F=[],XY=[];const v=(x,y,z)=>{V.push([x,y,z]);return V.length-1};
const tri=(a,b,c)=>{if(a!==b&&b!==c&&a!==c)F.push([a,b,c])};
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const signed=(q)=>q.reduce((s,a,i)=>{let b=q[(i+1)%q.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2;
const orient=(q,ccw)=>((signed(q)>0)===ccw?q:q.slice().reverse());
const lerp=(a,b,u)=>a+(b-a)*u;
const bez=(a,b,c,d,u)=>{let w=1-u;return [0,1].map(i=>w*w*w*a[i]+3*w*w*u*b[i]+3*w*u*u*c[i]+u*u*u*d[i])};
let half=[[0,187]];
const segment=(b,c,d,n=12)=>{let a=half.at(-1);for(let i=1;i<=n;i++)half.push(bez(a,b,c,d,i/n))};
// Original photograph silhouette: narrow rounded shoulder, inward waist, broad circular lobes and squared tail.
segment([35,187],[69,187],[80,188]);segment([90,192],[101,190],[105,178]);
segment([110,166],[102,131],[97,105]);segment([91,73],[89,38],[89,7]);
segment([89,-17],[89,-48],[95,-63]);segment([99,-72],[108,-72],[119,-79]);
segment([136,-90],[145,-103],[145,-119]);segment([145,-140],[132,-156],[113,-160]);
segment([105,-162],[97,-161],[97,-172]);segment([97,-180],[97,-188],[95,-190],8);
segment([65,-190],[30,-190],[0,-190],10);
let outer=[...half,...half.slice(1,-1).reverse().map(q=>[-q[0],q[1]])];
const xmin=Math.min(...outer.map(x=>x[0])),xmax=Math.max(...outer.map(x=>x[0])),ymin=Math.min(...outer.map(x=>x[1])),ymax=Math.max(...outer.map(x=>x[1]));
outer=orient(outer.map(([x,y])=>[(x-(xmax+xmin)/2)*W/(xmax-xmin),(y-(ymax+ymin)/2)*L/(ymax-ymin)]),true);
const centroid=(a)=>a.reduce((s,q)=>[s[0]+q[0]/a.length,s[1]+q[1]/a.length],[0,0]);
const scaled=(a,c,dx,dy=dx)=>a.map(q=>[c[0]+(q[0]-c[0])*dx,c[1]+(q[1]-c[1])*dy]);
const inset=scaled(outer,[0,0],1-2*e/W,1-2*e/L);
function circle(cx,cy,d,n=96){return Array.from({length:n},(_,i)=>[cx+d/2*Math.cos(-2*Math.PI*i/n),cy+d/2*Math.sin(-2*Math.PI*i/n)])}
function roundRect(cx,cy,w,l,r,topW=w,n=12){
 // y+ half is narrower for tapered center cutout. Quadratic rounded corners.
 const pts=[[-w/2,-l/2],[w/2,-l/2],[topW/2,l/2],[-topW/2,l/2]].map(a=>[a[0]+cx,a[1]+cy]);
 const out=[];for(let i=0;i<4;i++){let q=pts[i],a=pts[(i+3)%4],b=pts[(i+1)%4],u=T.Vector2.prototype;let d1=Math.hypot(a[0]-q[0],a[1]-q[1]),d2=Math.hypot(b[0]-q[0],b[1]-q[1]);
 let s=[q[0]+(a[0]-q[0])*r/d1,q[1]+(a[1]-q[1])*r/d1],end=[q[0]+(b[0]-q[0])*r/d2,q[1]+(b[1]-q[1])*r/d2];
 for(let j=0;j<=n;j++){let t=j/n,k=1-t;out.push([k*k*s[0]+2*k*t*q[0]+t*t*end[0],k*k*s[1]+2*k*t*q[1]+t*t*end[1]])}
 }return orient(out,false)
}
const features=[
 {name:'left cup',cx:-p.cupCenterX*sx,cy:p.cupCenterY*sy,w:p.cupDiameter,l:p.cupDiameter,depth:p.cupDepth,kind:'cup'},
 {name:'right cup',cx:p.cupCenterX*sx,cy:p.cupCenterY*sy,w:p.cupDiameter,l:p.cupDiameter,depth:p.cupDepth,kind:'cup'},
 {name:'large pocket',cx:0,cy:p.largePocketCenterY*sy,w:p.largePocketWidth,l:p.largePocketLength,depth:p.largePocketDepth,kind:'rect'},
 {name:'small pocket',cx:0,cy:p.smallPocketCenterY*sy,w:p.smallPocketWidth,l:p.smallPocketLength,depth:p.smallPocketDepth,kind:'rect'},
 {name:'center cutout',cx:0,cy:p.cutoutCenterY*sy,w:p.cutoutCupWidth,l:p.cutoutLength,topW:p.cutoutPocketWidth,kind:'through'}
];
function profile(a,expand=0,shrink=1){let w=a.w*shrink+2*expand,l=a.l*shrink+2*expand,tw=(a.topW||a.w)*shrink+2*expand;return a.kind==='cup'?circle(a.cx,a.cy,w):roundRect(a.cx,a.cy,w,l,Math.min((a.kind==="rect"?p.pocketCornerRadius:(a.kind==="through"?p.cutoutCornerRadius:p.cornerRadius))*shrink+Math.max(0,expand),w/5,l/5),tw,p.curveSegments)}
const rimWidth=a=>a.name==="small pocket"?p.smallPocketRimWidth:f+1;
const baseLoops=[inset,...features.map(a=>profile(a,rimWidth(a)))];
// Triangulate both skins as one continuous perforated deck. Refine the constrained
// triangulation so the curved height field is sampled instead of stretched across long faces.
function splitAxis(q){return q.flatMap((a,i)=>{let b=q[(i+1)%q.length];return a[0]*b[0]<-1e-12?[a,[0,lerp(a[1],b[1],a[0]/(a[0]-b[0]))]]:[a]})}
const full=baseLoops.map(splitAxis);
const weld=new Map();function id(q){let x=Math.abs(q[0])<1e-8?0:q[0],key=Math.round(x*1e7)+':'+Math.round(q[1]*1e7);if(!weld.has(key)){weld.set(key,XY.length);XY.push([x,q[1]])}return weld.get(key)}
function rightPath(q,fromTop){
 const seam=q.map((a,i)=>({a,i})).filter(({a})=>Math.abs(a[0])<1e-8).sort((a,b)=>a.a[1]-b.a[1]),low=seam[0].i,high=seam.at(-1).i;
 let begin=fromTop?high:low,end=fromTop?low:high,out=[q[begin]],i=begin;
 while(i!==end){i=(i+1)%q.length;out.push(q[i]);if(out.length>q.length)throw Error('Invalid half path')}
 if(out.some(q=>q[0]<-1e-8))throw Error('Wrong half boundary winding');
 return out
}
const rightOuter=rightPath(full[0],false);
const centerHoles=[2,3,4].map(i=>full[i+1]).sort((a,b)=>centroid(b)[1]-centroid(a)[1]);
// The right half of each centered pocket/cutout is an indentation in the centerline,
// not an overlapping hole. The right cup is the only closed hole in the half deck.
const halfContour=[...rightOuter,...centerHoles.flatMap(q=>rightPath(q,true))];
// The centerline is an internal symmetry constraint. Sample its long straight
// intervals at deck spacing so the curved profile has no visible center crease.
const rightContour=halfContour.flatMap((a,i)=>{let b=halfContour[(i+1)%halfContour.length];if(Math.abs(a[0])>1e-8||Math.abs(b[0])>1e-8)return [a];let n=Math.max(1,Math.ceil(Math.abs(b[1]-a[1])/(p.deckGridSpacing||4)));return Array.from({length:n},(_,j)=>[0,lerp(a[1],b[1],j/n)])});
const rightCup=full[2];
let local=[...rightContour,...rightCup],constraints=[];
for(let [offset,q] of [[0,rightContour],[rightContour.length,rightCup]])for(let i=0;i<q.length;i++)constraints.push([offset+i,offset+(i+1)%q.length]);
function insidePoint(x,y,q){let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++){let a=q[i],b=q[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function boundaryDistance(x,y){let m=Infinity;for(let [a,b] of constraints){let q=local[a],r=local[b],dx=r[0]-q[0],dy=r[1]-q[1],t=Math.max(0,Math.min(1,((x-q[0])*dx+(y-q[1])*dy)/(dx*dx+dy*dy)));m=Math.min(m,Math.hypot(x-q[0]-dx*t,y-q[1]-dy*t))}return m}
const spacing=p.deckGridSpacing||4;
for(let y=-L/2+spacing/2;y<L/2;y+=spacing)for(let x=spacing/2;x<W/2;x+=spacing){if(insidePoint(x,y,rightContour)&&!insidePoint(x,y,rightCup)&&boundaryDistance(x,y)>.7)local.push([x,y])}
const rightFaces=cdt(local,constraints,{interior:true,exterior:false,delaunay:true});

let tf=[];for(let f of rightFaces){let q=f.map(i=>local[i]);if(cross(...q)<0)q.reverse();let a=q.map(id),b=q.map(q=>id([-q[0],q[1]]));tf.push(a,[b[0],b[2],b[1]])}
let loops=full.map(q=>q.map(id));
for(let j=0;j<p.subdivide;j++){
 let cache=new Map();function mid(a,b){let k=a<b?a+':'+b:b+':'+a;if(!cache.has(k)){let x=XY[a],y=XY[b];cache.set(k,XY.length);XY.push([(x[0]+y[0])/2,(x[1]+y[1])/2])}return cache.get(k)}
 tf=tf.flatMap(([a,b,c])=>{let d=mid(a,b),e=mid(b,c),f=mid(c,a);return [[a,d,f],[d,b,e],[f,e,c],[d,e,f]]});
 loops=loops.map(q=>q.flatMap((a,i)=>[a,mid(a,q[(i+1)%q.length])]));
}
// Refine only the deck interior; leave the watertight matching opening/edge
// loops unchanged. Symmetric triangle fans eliminate broad diagonal facets.
for(let pass=0;pass<0;pass++){
 const boundary=new Set();const ek=(a,b)=>a<b?a+':'+b:b+':'+a;
 for(let q of loops)for(let i=0;i<q.length;i++)boundary.add(ek(q[i],q[(i+1)%q.length]));
 const mids=new Map(),refined=[];
 function mid(a,b){let key=ek(a,b);if(!mids.has(key)){let x=XY[a],y=XY[b];mids.set(key,XY.length);XY.push([(x[0]+y[0])/2,(x[1]+y[1])/2])}return mids.get(key)}
 for(let face of tf){let q=face.flatMap((a,i)=>{let b=face[(i+1)%3];return boundary.has(ek(a,b))?[a]:[a,mid(a,b)]});let k=XY.length;XY.push([face.reduce((z,i)=>z+XY[i][0],0)/3,face.reduce((z,i)=>z+XY[i][1],0)/3]);for(let i=0;i<q.length;i++)refined.push([q[i],q[(i+1)%q.length],k])}
 tf=refined;
}
function resample(loop){loop=splitAxis(loop);for(let j=0;j<p.subdivide;j++)loop=loop.flatMap((a,i)=>{let b=loop[(i+1)%loop.length];return [a,[(a[0]+b[0])/2,(a[1]+b[1])/2]]});return loop}
function depthProfile(y){let q=y/sy;let nodes=[[-190,50],[-160,53],[-118,p.cupDepth+t+1],[-72,54],[0,46],[65,50],[110,61],[160,71],[190,70]];
 for(let i=1;i<nodes.length;i++)if(q<=nodes[i][0]){let a=nodes[i-1],b=nodes[i],u=Math.max(0,Math.min(1,(q-a[0])/(b[0]-a[0])));u=u*u*(3-2*u);return lerp(a[1],b[1],u)*H/75}
 return nodes.at(-1)[1]*H/75
}
function distContour(x,y){let min=Infinity;for(let i=0;i<outer.length;i++){let a=outer[i],b=outer[(i+1)%outer.length],dx=b[0]-a[0],dy=b[1]-a[1],u=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));min=Math.min(min,Math.hypot(x-a[0]-u*dx,y-a[1]-u*dy))}return min}
// Central channel: a continuous molded concavity inside the original raised rails.
// Smooth inward ramp preserves the outside outline; longitudinal taper isolates the cup/pocket floors.
const sstep=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
function rawHeight(x,y){
 const d=distContour(x,y),q=y/sy,rail=lerp(1.3,5.5,sstep((q+94)/56))*Math.exp(-Math.pow((d-10)/7,2));
 const side=sstep((d-p.channelSideStart*sx)/((p.channelSideEnd-p.channelSideStart)*sx));
 const long=sstep((q-p.channelLongitudinalStart)/35)*sstep((p.channelLongitudinalEnd-q)/32);
 // A continuous, separately controlled rail crest aligns with the two observed
 // molded rails in the owner's photograph; the crest fades into cup lobes.
 const railLong=sstep((q-p.railLongitudinalStart)/38)*sstep((p.railLongitudinalEnd-q)/30);
 const crest=p.railCrown*Math.exp(-Math.pow((d-p.railCrownOffset)/p.railCrownSigma,2))*railLong;
 return depthProfile(y)+rail+crest-(p.channelDepth*H/75)*side*long;
}
// Enhance reference-derived edge roll and keep precisely the requested overall height.
let raw=XY.map(([x,y])=>rawHeight(x,y)),shift=H-raw.reduce((a,b)=>Math.max(a,b),-Infinity);
const ht=(x,y)=>rawHeight(x,y)+shift;
let tops=XY.map(([x,y])=>v(x,y,ht(x,y))),bottoms=XY.map(([x,y])=>v(x,y,ht(x,y)-t));
for(let [a,b,c] of tf){tri(tops[a],tops[b],tops[c]);tri(bottoms[a],bottoms[c],bottoms[b])}
// Symmetric quad triangulation through each face center avoids diagonal bias.
function bridge(a,b,flip=false){if(a.length!==b.length)throw Error('Loop mismatch '+a.length+'/'+b.length);for(let i=0;i<a.length;i++){let j=(i+1)%a.length,q=[a[i],b[i],b[j],a[j]];if(flip)q.reverse();let c=v(...[0,1,2].map(k=>q.reduce((z,i)=>z+V[i][k],0)/4));for(let n=0;n<4;n++)tri(q[n],q[(n+1)%4],c)}}
function ring(coords,fn){return coords.map(([x,y])=>v(x,y,fn(x,y)))}
// Localized waist return. Outside the clear waist keep the original roll exactly.
let outerFull=resample(outer);
{
 const A=loops[0].map(i=>tops[i]),B=loops[0].map(i=>bottoms[i]),E=ring(outerFull,(x,y)=>Math.min(H,ht(x,y)-t/2));
 const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const nodes=p.perimeterReturnProfile;
 function depth(y){for(let k=1;k<nodes.length;k++){let a=nodes[k-1],b=nodes[k];if(y<=b[0])return lerp(a[1],b[1],smooth((y-a[0])/(b[0]-a[0])))*H/75}return nodes.at(-1)[1]*H/75}
 const paths=[];
 for(let i=0;i<A.length;i++){
  const P=V[A[i]],Q=V[B[i]],M=V[E[i]],yy=M[1]/sy,rawAlpha=smooth((yy+55)/42)*smooth((115-yy)/42),alpha=smooth((rawAlpha-.10)/.90);
  if(alpha<.015){paths.push([[0,A[i]],[.25,E[i]],[1,B[i]]]);continue}
  // Radial inward correspondence tracks exactly with the baseline deck boundary.
  let dx=Q[0]-M[0],dy=Q[1]-M[1],len=Math.hypot(dx,dy);dx/=len;dy/=len;
  const low=Math.max(t+.5,ht(M[0],M[1])-depth(yy)),topInner=Q[2]-.8;
  if(topInner<=low+t/2+.4){paths.push([[0,A[i]],[.25,E[i]],[1,B[i]]]);continue}
  const deep=[[M[0],M[1],low+t/2],[M[0]+dx*t*.5,M[1]+dy*t*.5,low],[M[0]+dx*t,M[1]+dy*t,low+t/2]];
  const u=[.48,.65,.82],path=[[0,A[i]],[.25,E[i]]];
  for(let k=0;k<u.length;k++){let frac=(u[k]-.25)/.75,shallow=M.map((x,j)=>lerp(x,Q[j],frac));path.push([u[k],v(...shallow.map((x,j)=>lerp(x,deep[k][j],alpha)))])}
  path.push([1,B[i]]);paths.push(path);
 }
 // Join corresponding cross-sections while leaving inactive original quads
 // exactly as before. At taper boundaries zipper triangles avoid extra seam edges.
 function quad(q){let c=v(...[0,1,2].map(k=>q.reduce((s,i)=>s+V[i][k],0)/4));for(let k=0;k<4;k++)tri(q[k],q[(k+1)%4],c)}
 for(let i=0;i<paths.length;i++){
  let a=paths[i],b=paths[(i+1)%paths.length],j=0,k=0;
  while(j<a.length-1||k<b.length-1){
   const ua=j<a.length-1?a[j+1][0]:Infinity,ub=k<b.length-1?b[k+1][0]:Infinity,ai=a[j][1],bi=b[k][1];
   if(Math.abs(ua-ub)<1e-8){quad([ai,a[j+1][1],b[k+1][1],bi]);j++;k++}
   else if(ua<ub){tri(ai,a[j+1][1],bi);j++}
   else {tri(ai,b[k+1][1],bi);k++}
  }
 }
}
function floorCap(ids,positive){
 // An inset planar ring confines the smooth wall-floor normal transition to
 // the actual fillet zone, preventing giant diagonal shading across flat floors.
 const c=[0,1].map(j=>ids.reduce((sum,i)=>sum+V[i][j]/ids.length,0));
 const cap=ids.map(i=>v(lerp(c[0],V[i][0],.91),lerp(c[1],V[i][1],.91),V[i][2]));
 bridge(ids,cap,!positive);
 let q=cap.map(i=>new T.Vector2(V[i][0],V[i][1]));
 for(let a of T.ShapeUtils.triangulateShape(q,[])){let ids3=a.map(i=>cap[i]);if((cross(...ids3.map(i=>V[i]))>0)!==positive)ids3.reverse();tri(...ids3)}
}
const metrics=[];
for(let k=0;k<features.length;k++){
 const a=features[k],loop=loops[k+1],A=loop.map(i=>tops[i]),B=loop.map(i=>bottoms[i]),lip= a.kind==='cup'?p.cupDepth+t+1 : ht(a.cx,a.cy);
 const open=resample(profile(a,0)),outerBlend=resample(profile(a,f+1));
 let last=A;
 const mouthZ=(x,y)=>a.kind==='cup'?lip:ht(x,y)-.5;
 const smooth=u=>u*u*(3-2*u);
 const lift=a.kind==='through'?p.cutoutRimLift:(a.kind==='cup'?p.cupRimCrown:a.name==='small pocket'?p.smallPocketRimCrown:p.pocketRimCrown);
 const probeLoop=resample(profile(a,rimWidth(a)*.99));
  for(const u of [.12,.25,.38,.50,.62,.74,.85,.94]){
  const q=resample(profile(a,rimWidth(a)*(1-u)));
  const rr=q.map(([x,y],i)=>{
    const z0=V[A[i]][2],z1=mouthZ(open[i][0],open[i][1]),delta=z1-z0;
    const probe=probeLoop[i];
    const slope=(ht(...probe)-z0)/.01;
    const m=delta===0?0:Math.sign(delta)*Math.max(0,Math.min(3*Math.abs(delta),Math.sign(delta)*slope));
    const z=lerp(z0,z1,smooth(u))+m*u*(1-u)*(1-u)+lift*Math.pow(Math.sin(Math.PI*u),2);
    return v(x,y,Math.min(H,z))
   });
  bridge(last,rr);last=rr;
 }
 const mouth=ring(open,mouthZ);bridge(last,mouth);last=mouth;
 if(a.kind==='through'){
  const depth=p.cutoutReturnDepth; if(!(depth>t&&t<rimWidth(a)))throw Error('Invalid cutout return');
   const zBase=(i)=>V[mouth[i]][2]-depth+t/2;
   const inner= open.map(([x,y],i)=>v(x,y,zBase(i)));bridge(last,inner);let lo=inner;
   for(let deg=15;deg<=180;deg+=15){
     const theta=deg*Math.PI/180,d=t/2*(1-Math.cos(theta)),q=resample(profile(a,d));
     const rr=q.map(([x,y],i)=>v(x,y,zBase(i)-t/2*Math.sin(theta)));bridge(lo,rr);lo=rr;
   }
   for(const u of [.2,.4,.6,.8]){
     const q=resample(profile(a,t+(rimWidth(a)-t)*smooth(u)));
     const rr=q.map(([x,y],i)=>v(x,y,lerp(zBase(i),V[B[i]][2],u)));bridge(lo,rr);lo=rr
   }
   bridge(lo,B);metrics.push({name:a.name,through:true,dimensions:[a.w,a.topW,a.l],returnDepth:depth});continue
 }
 // Filleted, tapered receptacles (actual depth provisional). Interior and underside are distinct surfaces.
 const floorZ=Math.max(t,lip-a.depth),taper=a.kind==='cup'?p.cupFloorScale:p.pocketFloorScale;
 // Matched-profile radii and draft: gradual lip turn, tapered wall, rounded floor.
 // Interpolate a molded lip turn, draft section and explicit quarter-circle
 // wall/floor fillet; depth and nominal aperture stay fixed.
 const blend=a.kind==='cup'?p.cupFloorBlend:p.pocketFloorBlend;
 const atFillet=taper+blend, blendDepth=Math.min(.14,blend*Math.min(a.w,a.l)/2/a.depth);
 const beginFillet=1-blendDepth, startU=.055, startScale=.969;
 const profileSteps=[[.002,.991],[.009,.983],[.023,.977],[startU,startScale]];
 for(const u of [.15,.28,.42,.56,.70,.82,beginFillet]) if(u<beginFillet+1e-8)profileSteps.push([u,lerp(startScale,atFillet,(u-startU)/(beginFillet-startU))]);
 for(const theta of [15,30,45,60,75,90]){const q=theta*Math.PI/180;profileSteps.push([beginFillet+blendDepth*Math.sin(q),taper+blend*Math.cos(q)])}

 for(const [u,scale] of profileSteps){
  const q=resample(profile(a,0,scale)),rr=q.map(([x,y],i)=>v(x,y,lerp(mouthZ(open[i][0],open[i][1]),floorZ,u)));
  bridge(last,rr);last=rr;
 }floorCap(last,true);
 let exterior=B;
 for(const [u,scale] of profileSteps){
  const q=resample(profile(a,t,scale)),rr=q.map(([x,y],i)=>v(x,y,lerp(V[B[i]][2],floorZ-t,u)));
  bridge(exterior,rr,true);exterior=rr;
 }floorCap(exterior,false);
 metrics.push({name:a.name,opening:[a.w,a.l],bottom:floorZ,outerBottom:floorZ-t,depth:a.depth})
}
// Overall height placeholder, and exactly Z=0 at bottom; shift only if needed.
const zz=V.map(v=>v[2]),zmin=zz.reduce((a,b)=>Math.min(a,b),Infinity),zmax=zz.reduce((a,b)=>Math.max(a,b),-Infinity),zs=H/(zmax-zmin);
for(let q of V)q[2]=(q[2]-zmin)*zs;
const edgeCount=new Map();let volume=0;
for(let [a,b,c] of F){let x=V[a],y=V[b],z=V[c];volume+=(x[0]*(y[1]*z[2]-y[2]*z[1])+x[1]*(y[2]*z[0]-y[0]*z[2])+x[2]*(y[0]*z[1]-y[1]*z[0]))/6;
 for(let [i,j] of [[a,b],[b,c],[c,a]]){let key=i<j?i+':'+j:j+':'+i;let q=edgeCount.get(key)||[0,0];q[0]++;q[1]+=i<j?1:-1;edgeCount.set(key,q)}
}
if(volume<0)for(let f of F)f.reverse();
let bad=[...edgeCount.values()].filter(q=>q[0]!==2||q[1]!==0).length;
if(bad)throw Error('Non-manifold or inconsistent edge count '+bad);
const extent=[0,1,2].map(i=>V.reduce((a,q)=>Math.max(a,q[i]),-Infinity)-V.reduce((a,q)=>Math.min(a,q[i]),Infinity));
let obj='# Millimeter parametric shell, reference-derived continuous manifold\n'+V.map(q=>'v '+q.map(x=>x.toFixed(7)).join(' ')).join('\n')+'\n'+F.map(q=>'f '+q.map(i=>i+1).join(' ')).join('\n')+'\n';
fs.writeFileSync('console-shell.obj',obj);
fs.writeFileSync('mesh-check.json',JSON.stringify({extent,vertices:V.length,triangles:F.length,badEdges:bad,volumeMm3:Math.abs(volume),heightScale:zs,features:metrics,parameters:p},null,2));
console.log('MESH',extent.map(x=>x.toFixed(3)),V.length,F.length,'badEdges',bad);
