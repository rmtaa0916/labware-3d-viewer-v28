import fs from 'node:fs';
const b=fs.readFileSync('console.glb'),n=b.readUInt32LE(12),g=JSON.parse(b.subarray(20,20+n).toString()),bin=b.subarray(28+n);const prim=g.meshes.flatMap(m=>m.primitives);
const verts=[],faces=[],weld=new Map();
function accessor(i){let a=g.accessors[i],v=g.bufferViews[a.bufferView],c={5123:2,5125:4,5126:4}[a.componentType],d={SCALAR:1,VEC3:3}[a.type],stride=v.byteStride||c*d,offset=(a.byteOffset||0)+(v.byteOffset||0);return Array.from({length:a.count},(_,j)=>Array.from({length:d},(_,k)=>{let p=offset+j*stride+k*c;return a.componentType===5126?bin.readFloatLE(p):a.componentType===5123?bin.readUInt16LE(p):bin.readUInt32LE(p)}))}
for(let p of prim){let pos=accessor(p.attributes.POSITION),idx=accessor(p.indices).flat(),map=pos.map(([x,y,z])=>{let q=[x*1000,-z*1000,y*1000],key=q.map(x=>Math.round(x*1e5)).join(',');if(!weld.has(key)){weld.set(key,verts.length);verts.push(q)}return weld.get(key)});
 for(let j=0;j<idx.length;j+=3)faces.push(idx.slice(j,j+3).map(i=>map[i]))}
const parent=verts.map((_,i)=>i),find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i},edges=new Map();
for(let [a,b,c] of faces){for(let [x,y] of [[a,b],[b,c],[c,a]]){parent[find(x)]=find(y);let k=x<y?x+':'+y:y+':'+x;edges.set(k,(edges.get(k)||0)+1)}}
let components=new Set(faces.flat().map(find)).size,bad=[...edges.values()].filter(x=>x!==2).length;
const ext=[0,1,2].map(i=>verts.reduce((a,q)=>Math.max(a,q[i]),-Infinity)-verts.reduce((a,q)=>Math.min(a,q[i]),Infinity));
function ray(x,y){let hit=[];for(let [i,j,k] of faces){let a=verts[i],b=verts[j],c=verts[k],u=b.map((x,i)=>x-a[i]),w=c.map((x,i)=>x-a[i]),d=u[0]*w[1]-u[1]*w[0];if(Math.abs(d)<1e-12)continue;let px=x-a[0],py=y-a[1],r=(px*w[1]-py*w[0])/d,s=(u[0]*py-u[1]*px)/d;if(r>=-1e-7&&s>=-1e-7&&r+s<=1+1e-7)hit.push(+((a[2]+r*u[2]+s*w[2]).toFixed(4)))}return [...new Set(hit)].sort((a,b)=>a-b)}
let hits={cutout:ray(0,-25),leftCup:ray(-100.5,-118),rightCup:ray(100.5,-118),largePocket:ray(0,143),smallPocket:ray(0,-146)};
if(components!==1||bad||hits.cutout.length||Object.entries(hits).some(([k,v])=>k!=='cutout'&&v.length!==2)||ext.some((x,i)=>Math.abs(x-[290,380,75][i])>.05))throw Error(JSON.stringify({components,bad,ext,hits}));
const result={dimensions_mm:ext,components,bad_edges:bad,triangles:faces.length,vertices_welded:verts.length,ray_hits_mm:hits};
fs.writeFileSync('glb-validation.json',JSON.stringify(result,null,2));console.log('EXPORTED_GLB_PASS',JSON.stringify(result));
