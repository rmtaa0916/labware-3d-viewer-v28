import fs from 'node:fs';
let v=[],f=[];
for(let l of fs.readFileSync('console-shell.obj','utf8').split('\n')){if(l.startsWith('v '))v.push(l.slice(2).split(' ').map(Number));if(l.startsWith('f '))f.push(l.slice(2).split(' ').map(x=>+x-1))}
const triangles=f.map(([a,b,c])=>{let A=v[a],B=v[b],C=v[c],u=B.map((x,i)=>x-A[i]),w=C.map((x,i)=>x-A[i]);return {A,u,w,d:u[0]*w[1]-u[1]*w[0],minX:Math.min(A[0],B[0],C[0]),maxX:Math.max(A[0],B[0],C[0]),minY:Math.min(A[1],B[1],C[1]),maxY:Math.max(A[1],B[1],C[1])}});
function ray(x,y){let hit=[];for(let {A,u,w,d,minX,maxX,minY,maxY} of triangles){if(x<minX-1e-7||x>maxX+1e-7||y<minY-1e-7||y>maxY+1e-7||Math.abs(d)<1e-10)continue;let px=x-A[0],py=y-A[1],r=(px*w[1]-py*w[0])/d,s=(u[0]*py-u[1]*px)/d;if(r>=-1e-7&&s>=-1e-7&&r+s<=1+1e-7)hit.push(+((A[2]+r*u[2]+s*w[2]).toFixed(4)))}return [...new Set(hit)].sort((a,b)=>a-b)}
let p=JSON.parse(fs.readFileSync('parameters.json'));
let points={'center cutout':[[0,-25],[-20,-25],[20,-25],[0,-60],[0,10]],'left cup':[[-100.5,-118],[-110.5,-118],[-90.5,-118]],'right cup':[[100.5,-118],[110.5,-118],[90.5,-118]],'large pocket':[[0,143],[20,143],[-20,143]],'small pocket':[[0,-146],[15,-146],[-15,-146]]};
let checks=Object.fromEntries(Object.entries(points).map(([k,ps])=>[k,ps.map(q=>ray(...q))]));
for(let [k,h] of Object.entries(checks)){if(!h.every(q=>k==='center cutout'?q.length===0:q.length>=2))throw Error(k+JSON.stringify(h))}
let diffs=[],scans=0,mismatch=0;
for(let x=2;x<145;x+=5)for(let y=-185;y<186;y+=5){let a=ray(x,y),b=ray(-x,y);if(a.length!==b.length){mismatch++;continue}if(a.length){scans++;diffs.push(Math.max(...a.map((q,i)=>Math.abs(q-b[i]))))}}
diffs.sort((a,b)=>a-b);
let ext=[0,1,2].map(i=>Math.max(...v.map(q=>q[i]))-Math.min(...v.map(q=>q[i])));
let result={dimensions_mm:ext,ray_hits_mm:checks,mirror_samples:scans,mirror_ray_count_mismatches:mismatch,mirror_vertical_p95_mm:diffs[Math.floor(diffs.length*.95)],mirror_vertical_max_mm:diffs.at(-1),parameters:p};
fs.writeFileSync('validation.json',JSON.stringify(result,null,2));
console.log('RAY_PASS',Object.fromEntries(Object.entries(checks).map(([k,h])=>[k,h[0]])));
console.log('MIRROR',scans,mismatch,result.mirror_vertical_p95_mm,result.mirror_vertical_max_mm);
