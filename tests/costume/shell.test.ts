// The shell of a helmet sits close to the head (web/costume/helmet.ts). It was a bowl that stood 2 cm off the temples with the brim
// of a cap, and a critic knew our riders by it. Nothing of the head comes through it, and no two of the six are the same.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Matrix3,Mesh,Vector3,type BufferGeometry} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {lowRim} from '../../web/costume/helmet'
const loader=new GLTFLoader();loader.setMeshoptDecoder(MeshoptDecoder)
const names=['elena','marcus','luana','halvard','marta','valentin'],looks:string[]=[],mm=(x:number)=>(x*1000).toFixed(1)
for(const [who,name] of names.entries()){
 const part:Record<string,BufferGeometry>={}
 for(const f of [name,name+'-suit']){const b=readFileSync(`public/rider/${f}.glb`);(await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length) as ArrayBuffer,'')).scene.traverse(o=>{if(o instanceof Mesh)part[o.geometry.userData.part]=o.geometry})}
 const shell=part.shell,{position:p,_rest:r}=shell.attributes,n=p.count,a=new Vector3(),b=new Vector3(),mp=new Vector3(),mr=new Vector3()
 // The way from the saddle back to where it was sewn, seen from the middle of the eyes.
 for(let i=0;i<n;i++){mp.add(a.fromBufferAttribute(p,i));mr.add(b.fromBufferAttribute(r,i).multiplyScalar(2))}mp.divideScalar(n);mr.divideScalar(n)
 const pr=Array<number>(9).fill(0),pp=Array<number>(9).fill(0);for(let i=0;i<n;i++){const x=a.fromBufferAttribute(p,i).sub(mp).toArray(),y=b.fromBufferAttribute(r,i).multiplyScalar(2).sub(mr).toArray();for(let k=0;k<3;k++)for(let l=0;l<3;l++){pr[3*k+l]+=y[k]*x[l];pp[3*k+l]+=x[k]*x[l]}}
 const back=new Matrix3().fromArray(pr).transpose().multiply(new Matrix3().fromArray(pp).transpose().invert()),seen=(g:BufferGeometry,i:number)=>new Vector3().fromBufferAttribute(g.attributes.position,i).sub(mp).applyMatrix3(back).add(mr)
 // How far the shell, or the head, reaches from the middle: by the way round (0 brow, 180 nape) and the height over the eyes.
 let mid=0;{let lo=9,hi=-9;for(let i=0;i<n;i++)if(shell.attributes.color.getW(i)<.1&&shell.attributes.color.getY(i)<.05){const x=seen(shell,i).x;lo=Math.min(lo,x);hi=Math.max(hi,x)}mid=(lo+hi)/2}
 const reach=(g:BufferGeometry,which:(i:number)=>boolean)=>{const m=new Map<string,number>(),x=g.index!;for(let f=0;f<x.count;f+=3){const l=[x.getX(f),x.getX(f+1),x.getX(f+2)];if(!l.every(which))continue;const v=l.map(i=>seen(g,i));for(const [s,t] of [[0,0],[1,0],[0,1],[.5,.5],[.5,0],[0,.5],[.33,.33]]){a.copy(v[0]).multiplyScalar(1-s-t).addScaledVector(v[1],s).addScaledVector(v[2],t);const k=`${Math.round(Math.atan2(a.z,a.x-mid)*180/Math.PI/6)},${Math.floor(a.y/.006)}`;m.set(k,Math.max(m.get(k)??0,Math.hypot(a.x-mid,a.z)))}}return m}
 const colour=()=>shell.attributes.color,dome=(i:number)=>colour().getW(i)<.1&&colour().getY(i)<.05,before=reach(shell,dome),beside=lowRim(shell,part.hard,who),after=reach(shell,dome),skin=reach(part.skin,()=>true),hair=reach(part.hair,()=>true)
 let through=0,places=0;for(const [k,d] of after){const head=Math.max(skin.get(k)??0,hair.get(k)??0);if(!head)continue;places++;if(d<head+.001)through++}
 const at=(m:Map<string,number>,deg:number)=>Math.max(...[...m].filter(([k])=>{const [w,h]=k.split(',').map(Number);return Math.abs(Math.abs(w*6)-deg)<4&&h>=5&&h<=7}).map(q=>q[1])),temple=at(after,60),was=at(before,60),face=at(skin,60)
 let long=0,low=9;for(let i=0;i<colour().count;i++)if(colour().getW(i)>.9){const v=seen(shell,i);if(Math.abs(v.z)<.01){long=Math.max(long,v.x);low=Math.min(low,v.y)}}
 console.log(`${name.padEnd(9)} temple: shell ${mm(temple)} mm from the middle, it was ${mm(was)}, the skin ${mm(face)}; the brim reaches ${mm(long)} mm before the eyes and down to ${mm(low)} over them; head through the shell at ${through} of ${places} places`)
 assert.ok(was-temple>.004,'drawn in at the temple');assert.ok(temple-face<.024,'close to the head');assert.ok(through<places*.01,`${name}: the head comes through the shell`);assert.ok(low>.004,'the brim is above the eyes');looks.push(mm(long)+' '+mm(low)+' '+mm(temple))
 // A strap beside the rim goes in with it, one below the jaw stays.
 const jaw=new Vector3().copy(mp).addScaledVector(new Vector3(0,1,0),-.25);assert.ok(beside(jaw).distanceTo(jaw)<1e-6)
}
assert.equal(new Set(looks).size,6,'six helmets')
