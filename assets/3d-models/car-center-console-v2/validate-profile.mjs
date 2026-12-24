import fs from 'node:fs';
const [oldPath,newPath]=process.argv.slice(2);
function mesh(path){let v=[],f=[];for(const s of fs.readFileSync(path,'utf8').split(/\r?\n/)){const [k,...a]=s.trim().split(/\s+/);if(k==='v')v.push(a.slice(0,3).map(Number));if(k==='f')f.push(a.map(i=>parseInt(i,10)-1));} return {v,f};}
function slice({v,f},y){const p=[];for(const face of f)for(let i=0;i<face.length;i++){let a=v[face[i]],b=v[face[(i+1)%face.length]];if(Math.abs(a[1]-y)<1e-8)p.push(a);if((a[1]-y)*(b[1]-y)<0){let t=(y-a[1])/(b[1]-a[1]);p.push(a.map((q,j)=>q+(b[j]-q)*t));}} if(!p.length)return null;return [0,2].map(i=>{let a=p.map(q=>q[i]);return [Math.min(...a),Math.max(...a)];}).flat();}
const old=mesh(oldPath),now=mesh(newPath);
let outline=0;for(let y=-185;y<=185;y+=5){let a=slice(old,y),b=slice(now,y);if(!a||!b)throw Error('missing slice '+y);outline=Math.max(outline,Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]));}if(outline>.5)throw Error('top outline drift '+outline);
const bounds=[0,1,2].map(i=>now.v.reduce((x,q)=>Math.max(x,q[i]),-Infinity)-now.v.reduce((x,q)=>Math.min(x,q[i]),Infinity));if(bounds.some((q,i)=>Math.abs(q-[290,380,75][i])>.2))throw Error('dimensions '+bounds);
let profiles=[160,140,100,60,20,0,-20,-40,-80,-120,-160].map(y=>({y,old:slice(old,y),new:slice(now,y)}));
const p=JSON.parse(fs.readFileSync('parameters.json','utf8'));if(!(p.shellThickness>=3.0&&p.shellThickness<=3.4))throw Error('nominal wall changed');
const prior=JSON.parse(fs.readFileSync('validation.json','utf8'));if(prior.mirror_ray_count_mismatches!==0||prior.mirror_vertical_max_mm>.05)throw Error('symmetry drift');for(const [k,hits] of Object.entries(prior.ray_hits_mm)){for(const h of hits){if(k==='center cutout'){if(h.length)throw Error('cutout blocked');}else if(h.length!==2||h[1]-h[0]<2.7)throw Error('recess bottom missing or thin at '+k+' '+h);}}
function rayX(y,z){
 let hits=[];for(let [i,j,k] of now.f){let a=now.v[i],b=now.v[j],c=now.v[k],u=b.map((x,i)=>x-a[i]),w=c.map((x,i)=>x-a[i]),d=u[1]*w[2]-u[2]*w[1];if(Math.abs(d)<1e-12)continue;let py=y-a[1],pz=z-a[2],r=(py*w[2]-pz*w[1])/d,s=(u[1]*pz-u[2]*py)/d;if(r>=-1e-7&&s>=-1e-7&&r+s<=1+1e-7)hits.push(+((a[0]+r*u[0]+s*w[0]).toFixed(4)))}return [...new Set(hits)].sort((a,b)=>a-b);
}
const cupWallSamples=[];for(let y of [-119,-118,-117])for(let z of [20,30,40]){let r=rayX(y,z);for(let x of [-100.5,100.5]){let l=r.filter(q=>q<x).slice(-2),h=r.filter(q=>q>x).slice(0,2);if(l.length!==2||h.length!==2)throw Error('cup wall ray incomplete');cupWallSamples.push({y,z,x,left:l[1]-l[0],right:h[1]-h[0]})}}
let minCup=Math.min(...cupWallSamples.flatMap(s=>[s.left,s.right]));if(minCup<2.7)throw Error('thin cup wall sample '+minCup);
let result={bounds,outlineMaxDelta_mm:outline,profiles,nominalWall_mm:p.shellThickness,minSampledCupWall_mm:minCup,minSampledFloor_mm:Math.min(...Object.entries(prior.ray_hits_mm).filter(([k])=>k!=='center cutout').flatMap(([,hs])=>hs.map(h=>h[1]-h[0]))),cupWallSamples,status:'provisional visual geometry; no mounting inferred; sampled thickness only'};
fs.writeFileSync('validation-profile.json',JSON.stringify(result,null,2));console.log('PROFILE_PASS',JSON.stringify({bounds,outline,minCup,floor:result.minSampledFloor_mm,waist:profiles.filter(x=>[60,20,0,-20,-40].includes(x.y)).map(x=>[x.y,x.old[3]-x.old[2],x.new[3]-x.new[2]])}))
