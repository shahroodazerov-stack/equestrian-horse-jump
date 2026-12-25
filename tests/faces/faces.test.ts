// The faces: every rider a person of their own, and the moments in which a lens is on nothing else.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {castFor} from '../../web/faces/rival'
import {closeUp,hymnFace} from '../../web/faces/close-up'
import {shapes} from '../../web/people/face-shapes'
import * as T from 'three'
import {thrifty} from '../../web/lite'
const names=['elena','marcus','marta','halvard','luana','valentin'],folder=new URL('../../public/rider/',import.meta.url)
type Points={count:number,at:(i:number)=>[number,number,number]}
// The skin at rest, in metres from the middle of the eyes, and which of its points are the inside of the mouth.
function skinOf(name:string){
 const d=readFileSync(new URL(name+'.glb',folder)),size=d.readUInt32LE(12),doc=JSON.parse(d.toString('utf8',20,20+size)),blob=28+size
 const p=doc.meshes[0].primitives.find((q:{extras:{part:string}})=>q.extras.part==='skin').attributes
 const read=(key:string,bytes:number)=>{const a=doc.accessors[p[key]],v=doc.bufferViews[a.bufferView];return {count:a.count as number,from:blob+(v.byteOffset??0)+(a.byteOffset??0),step:v.byteStride??bytes}}
 const rest=read('_REST',6),tint=read('COLOR_0',4)
 const points:Points={count:rest.count,at:i=>[0,2,4].map(k=>2*d.readInt16LE(rest.from+i*rest.step+k)/32767) as [number,number,number]}
 return {points,alpha:(i:number)=>d[tint.from+i*tint.step+3]/255,red:(i:number)=>d[tint.from+i*tint.step]/255}
}
function movesOf(name:string){
 const d=readFileSync(new URL(name+'-face.bin',folder)),size=d.readUInt32LE(0),head=JSON.parse(d.toString('utf8',4,4+size)) as {rows:number,skin:number,strand:number,fold:number[],shapes:{name:string,count:number,scale:number}[]}
 let at=4+size;const rows=Array.from({length:head.skin},(_,i)=>d.readUInt16LE(at+2*i));at+=2*(head.skin+head.strand)
 const ways=new Map<string,Map<number,number[]>>()
 for(const s of head.shapes){const m=new Map<number,number[]>(),way=at+2*s.count;for(let i=0;i<s.count;i++)m.set(d.readUInt16LE(at+2*i),[0,2,4].map(k=>d.readInt16LE(way+6*i+k)*s.scale));ways.set(s.name,m);at=way+9*s.count;at+=at%2}
 return {head,way:(shape:string,i:number)=>ways.get(shape)!.get(rows[i])??[0,0,0]}
}
// How far the front of the face stands out, on a grid of 4 mm from the brow to the chin.
function relief(name:string){
 const {points,alpha}=skinOf(name),grid=new Float32Array(26*32).fill(-1)
 for(let i=0;i<points.count;i++){const [x,y,z]=points.at(i),a=alpha(i);if(a>.15&&a<.5)continue;const u=Math.floor((z+.052)/.004),v=Math.floor((y+.105)/.004);if(u>=0&&u<26&&v>=0&&v<32&&x>-.05)grid[v*26+u]=Math.max(grid[v*26+u],x)}
 return grid
}
test('six riders are six people',()=>{
 const all=names.map(relief)
 for(let a=0;a<6;a++)for(let b=a+1;b<6;b++){
  const d:number[]=[];for(let i=0;i<all[a].length;i++)if(all[a][i]>-1&&all[b][i]>-1)d.push(all[a][i]-all[b][i])
  const mean=d.reduce((s,q)=>s+q,0)/d.length,off=Math.sqrt(d.reduce((s,q)=>s+(q-mean)**2,0)/d.length)*1000
  assert.ok(d.length>400&&off>1.2,`${names[a]} and ${names[b]} are ${off.toFixed(2)} mm apart`)
 }
})
test('a smile lifts the corners of the mouth, and the teeth stay behind the lips',()=>{
 for(const name of names){
  const {points,alpha,red}=skinOf(name),m=movesOf(name);assert.deepEqual(m.head.shapes.map(s=>s.name),[...shapes],name)
  let teeth=-1,lips=-1,lift=0
  for(let i=0;i<points.count;i++){
   const p=points.at(i),w=['smileL','smileR'].map(k=>m.way(k,i)),g=m.way('grin',i),x=p[0]+.8*(w[0][0]+w[1][0])+.85*g[0],a=alpha(i),inside=a>.15&&a<.5
   if(inside){if(red(i)>.5&&Math.abs(p[2])<.012)teeth=Math.max(teeth,x)}
   else if(p[0]>0&&p[1]<-.045&&p[1]>-.09){if(Math.abs(p[2])<.012)lips=Math.max(lips,x);lift=Math.max(lift,1000*Math.max(w[0][1],w[1][1]))}
  }
  assert.ok(teeth>0&&lips-teeth>.001,`${name}: teeth ${(1000*(lips-teeth)).toFixed(1)} mm behind the lips`)
  assert.ok(lift>4&&lift<18,`${name}: the corner goes up by ${lift.toFixed(1)} mm`)
 }
})
test('a laugh pushes nothing from behind the lids through the skin, and leaves a fold beside the mouth',()=>{
 for(const name of names){
  const d=readFileSync(new URL(name+'.glb',folder)),{globe,face,eye_R}=JSON.parse(d.toString('utf8',20,20+d.readUInt32LE(12))).extras.fit as {globe:number,face:number[],eye_R:number[]}
  const {points,alpha}=skinOf(name),m=movesOf(name),ball=eye_R.map((v,k)=>v-face[k]),laugh=Object.entries({cheekR:.8,smileR:.9,grin:.6,browIn:.2});let hidden=0,out=0
  for(let i=0;i<points.count;i++){
   const p=points.at(i),far=(q:number[])=>Math.hypot(...q.map((v,k)=>v-ball[k]));if(alpha(i)<.5||p[2]<.015||far(p)>globe-.0005)continue
   const q=[...p];for(const [k,w] of laugh)m.way(k,i).forEach((v,c)=>{q[c]+=w*v});hidden++;out=Math.max(out,far(q)-globe)
  }
  assert.ok(hidden>50&&out<.0012,`${name}: ${hidden} points behind the lids, one comes out by ${(1000*out).toFixed(1)} mm`)
  const [z0,y0,z1,y1]=m.head.fold;assert.ok(z0>.012&&z0<.022&&z1>.028&&z1<.037&&y0<-.025&&y1<y0-.025,`${name}: the fold goes from ${z0} ${y0} to ${z1} ${y1}`)
 }
})
test('one name is always the same person, and never a twin of the player without need',()=>{
 for(const n of ['Saoirse Keaveney','Eoin Quill','Noora Darwish','Alix Asteri','Yuki Mori'])for(const player of [-1,0,1,2]){
  const a=castFor(n,player);assert.deepEqual(a,castFor(n,player));assert.equal(a.kit.name,n);assert.ok(+a.kit.skin>=0&&+a.kit.skin<=5)
  if(castFor(n).who!==1)assert.notEqual(a.who,player,n)
  const b=castFor(n);assert.deepEqual([a.kit.hair,a.kit.skin,a.kit.jacket],[b.kit.hair,b.kit.skin,b.kit.jacket],'Only the body may change')
 }
 assert.equal(castFor('Luana Prates').who,4)
})
test('before the jump-off the look comes up at 1.9 seconds and holds',()=>{
 for(const n of ['Saoirse Keaveney','Eoin Quill','Hugo Legrand']){
  assert.ok(closeUp(.5,n).raise<-.35&&closeUp(.5,n).nod<-.12,'It begins with a look at the reins')
  for(let t=2;t<=3;t+=.05){const f=closeUp(t,n);assert.ok(Math.abs(f.raise)<.03&&f.close<.05&&Math.abs(f.gaze)<.1,`${n} looks away at ${t}`)}
  assert.deepEqual(closeUp(1.3,n),closeUp(1.3,n))
 }
})
test('during the hymn the eyes are on the flags, and the smile comes late',()=>{
 for(const n of ['Saoirse Keaveney','Hugo Legrand']){
  for(let t=0;t<=5.6;t+=.1){const f=hymnFace(t,n);assert.ok(f.raise>.15);for(const k of shapes)assert.ok(f[k]>-.05&&f[k]<1,k)}
  const now=hymnFace(2.8,n),end=hymnFace(5.4,n),most=(f:typeof now)=>Math.max(f.smileL,f.smileR)
  assert.ok(most(now)>.10&&most(now)<.2&&most(end)>.4,'The corners of the mouth rest a little lifted, and the smile comes late')
  assert.ok(now.browOut>now.browDownL+.1&&now.browOut>now.browDownR+.1,'Nobody frowns who has won')
 }
})
test('a mesh with a shorter list keeps the work it does before it is drawn, such as the shadow of a face',()=>{
 const g=new T.BufferGeometry(),full=new T.BufferAttribute(new Uint16Array([0,1,2,2,1,3]),1),lite=new T.BufferAttribute(new Uint16Array([0,1,2]),1)
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(12),3));g.setIndex(full);g.userData.lite=lite
 const m=new T.Mesh(g);let drawn=0;m.onBeforeRender=()=>{drawn++;assert.equal(g.index,full)}
 thrifty(m);(m.onBeforeRender as ()=>void)();assert.equal(drawn,1);(m.onAfterRender as ()=>void)();assert.equal(g.index,full)
})
