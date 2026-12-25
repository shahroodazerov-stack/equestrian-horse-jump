// The nearest guests leave their cards and become figures. Everybody is there
// exactly once, as a card, as a figure, or as so much of one and the rest of
// the other. And what a figure does follows from the ride alone.
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import * as T from 'three'
import {schooling} from '../../content/courses'
import {visit} from '../../content/circuit'
import {invite,pairFrom} from '../../web/people/crowd-parties'
import {actor,bearing,natures,railActs,seatedActs,standingActs} from '../../web/people/crowd-acting'
import {eachPicture,near,neighbourhood,share,type Lens} from '../../web/people/crowd-near'
import {railKit,seatedKit} from '../../web/people/crowd-wardrobe'
import {others,poseOf,restAt,rests} from '../../web/people/crowd-rest'
import {carrier,heads,unit,unpack} from '../../web/people/crowd-pack'
import {slim} from '../../web/people/crowd-figures'
import {packed} from '../../web/view/packed'
import {feel} from '../../web/people/crowd-mood'
import {reservation} from '../../web/seating'
import {rand} from '../../web/mesh'
import type {Person} from '../../web/crowd'

const people:Person[]=[],r=rand(9)
for(let b=0;b<9;b++)for(const {row,col} of reservation(14,15,196,b+3))people.push({x:49.1+row*.84,y:1.59+row*.386,z:(b-4)*10.5-4.6+col*.614,yaw:-Math.PI/2+(r()-.5)*.3,size:1,phase:r()*6.283,shade:1})
for(let z=-55;z<55;z+=.7+1.6*r()*r())people.push({x:46.9,y:0,z,yaw:-Math.PI/2,size:1,phase:r()*6.283,shade:1,stand:true})
const list=invite(people,visit(schooling,1,0,false)),choose=neighbourhood(list)
const eye=new T.PerspectiveCamera(),m=new T.Matrix4(),f=new T.Frustum()
function lens(from:number[],to:number[],fov:number):Lens{
 eye.fov=fov;eye.aspect=16/9;eye.updateProjectionMatrix();eye.position.fromArray(from);eye.lookAt(to[0],to[1],to[2]);eye.updateMatrixWorld();f.setFromProjectionMatrix(m.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse))
 const planes=new Float32Array(16);f.planes.slice(0,4).forEach((p,i)=>planes.set([p.normal.x,p.normal.y,p.normal.z,p.constant],i*4))
 return {x:from[0],y:from[1],z:from[2],zoom:2.7475/eye.projectionMatrix.elements[5],planes,tall:1080}
}
const point=new T.Vector3(),away=(i:number,l:Lens)=>Math.hypot(list[i].x-l.x,list[i].y+.8-l.y,list[i].z-l.z)*l.zoom
let last=NaN,most=0,slowest=0
for(let k=0;k<=400;k++){
 // Along the rail, in to the front row, and once with a long lens from far across.
 const u=k/400,l=k<200?lens([41+4*u,2.4,-40+80*u],[52,3.5,-36+80*u],42):lens([-30+76*(u-.5)*2,2.2,-6],[52,3.6,-8],12+60*(u-.5))
 const t=performance.now(),q=choose(l,near.most);slowest=Math.max(slowest,k>40?performance.now()-t:0)
 assert(q.count<=near.most+6,'Too many figures: '+q.count);most=Math.max(most,q.count)
 const figure=new Map<number,number>();for(let j=0;j<q.count;j++){assert(!figure.has(q.who[j]),'Someone is there twice');figure.set(q.who[j],share(q.distance[j],q.edge,q.band))}
 for(let i=0;i<list.length;i++){
  // What the card leaves out, as crowd.ts works it out on the graphics card.
  const gone=Math.min(1,Math.max(0,(q.edge-away(i,l))/q.band)),there=figure.get(i)??0
  if(there>0||gone===0)assert(Math.abs(there-gone)<2e-3,'Guest '+i+' is '+there+' of a figure and '+(1-gone)+' of a card')
  else assert(!f.containsPoint(point.set(list[i].x,list[i].y+.8,list[i].z)),'Guest '+i+' is neither card nor figure')
 }
 if(k&&k!==200)assert(Math.abs(q.edge-last)<1.3,'The edge jumps from '+last+' to '+q.edge);last=q.edge
}
assert(most>.95*near.most);assert.equal(choose(lens([0,6000,0],[1,7000,0],50),near.most).count,0)
// The quickest of ten rounds: what it costs, and not what else the machine is doing at the moment.
{const l=lens([43,2.4,-6],[52,3.6,-8],42);let ms=1e9;for(let k=0;k<10;k++){const t=performance.now();for(let i=0;i<20;i++)choose(l,near.most);ms=Math.min(ms,(performance.now()-t)/20)}assert(ms<.3,'Choosing takes '+ms.toFixed(2)+' ms');console.log({figures:most,choosing:+ms.toFixed(3),slowest:+slowest.toFixed(2)})}
// The file.
const raw=readFileSync('public/crowd/near.bin'),pack=await unpack(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length) as ArrayBuffer)
assert(statSync('public/crowd/near.bin').size<4.5e6)
// One layer of the three sheets for everybody, in the order of the file.
assert.equal(pack.people.size,heads);assert.deepEqual([...pack.people.values()].map(p=>p.layer).sort((a,b)=>a-b),Array.from({length:heads},(_,i)=>i))
for(const [name,size,mb] of [['figures',512,6],['figures-slope',256,8],['figures-far',128,.7]] as const){assert.deepEqual(packed['crowd/'+name]?.slice(0,3),[size,size,heads],name);assert(statSync(`public/crowd/${name}.ktx2`).size<mb*1e6,name)}
assert.equal(carrier.length,26);carrier.forEach((c,i)=>assert(c<i))
for(const [kind,n] of [['seated',41],['standing',32],['rail',24]] as const)for(let i=0;i<n;i++){
 const q=pack.people.get(kind+i);assert(q,'No figure for '+kind+' '+i);const {shape:s}=q
 assert(s.full.length/3<4200&&s.lite.length<s.full.length*.75,kind+i+' has '+s.full.length/3+' triangles');for(const k of s.full)assert(k<s.n);for(const k of s.lite)assert(k<s.n);assert(s.poses[0]===0)
 assert(s.far.index.length/3>=300&&s.far.index.length/3<=500&&s.far.n<800,kind+i+' has '+s.far.index.length/3+' triangles far away');for(const k of s.far.index)assert(k<s.far.n);for(let v=0;v<s.far.n;v++)assert(s.far.skin[v*8]<26&&s.far.skin[v*8+3]>=8)
 // Far away a hand is no lump as large as a face. The rest of the figure stays where it was.
 {
  const to=new Int16Array(s.far.position);slim(s.far,s.joints,to,0);let wide=0,was=0,moved=0
  for(let v=0;v<s.far.n;v++){
   let b=0;for(let e=1;e<3;e++)if(s.far.skin[v*8+4+e]>s.far.skin[v*8+4+b])b=e
   const bone=s.far.skin[v*8+b],hand=bone>=12&&bone<=19;if(!hand){for(let e=0;e<3;e++)if(to[v*4+e]!==s.far.position[v*4+e])moved++;continue}
   const J=(k:number)=>[0,1,2].map(e=>s.joints[k*3+e]*unit),c=J(12+(bone&1)),f=J(16+(bone&1)).map((x,e)=>x-c[e]),l=Math.hypot(...f),off=(q:ArrayLike<number>)=>{const d=[0,1,2].map(e=>q[v*4+e]-c[e]),t=d.reduce((n,x,e)=>n+x*f[e]/l,0);return Math.hypot(...d.map((x,e)=>x-t*f[e]/l))/unit}
   wide=Math.max(wide,off(to));was=Math.max(was,off(s.far.position))
  }
  assert(!moved&&wide<.09&&wide<was*.65,kind+i+': a hand of '+wide.toFixed(3)+' m')
 }
 // Whoever laughs lifts the corners of the mouth, and whoever takes fright lets them hang. A mouth that only opens is a snarl.
 {
  let up=0,down=0,wide=0
  for(let v=0;v<s.n;v++){const [x,y,z]=[0,1,2].map(e=>s.position[v*4+e]/unit-s.joints[15+e]);if(x<.04||y>-.012||y<-.05||Math.abs(z)<.018||Math.abs(z)>.034)continue;wide++;up+=s.face[v*8+1]/2;down+=s.face[v*8+5]/2}
  assert(wide>9&&up/wide>4&&down/wide<-1.5,`${kind+i}: the corners of the mouth go ${(up/wide).toFixed(1)} mm up in joy and ${(down/wide).toFixed(1)} mm in fright`)
 }
 let tall=0;for(let v=0;v<s.n;v++)tall=Math.max(tall,s.position[v*4+1]/6000-s.floor);assert(tall>1.2&&tall<2.15,kind+i+' is '+tall+' m tall')
}
assert.equal(pack.couples.size,8);assert.equal(seatedActs.length,41);assert.equal(standingActs.length,32);assert.equal(railActs.length,24);assert.equal(railKit.length,pairFrom+8);assert.equal(seatedKit.length,41);assert.equal(rests.length,41)
// Behaviour: a function of the ride at one tick, and different people do different things.
{
 const all=natures(list),act=actor(pack.poses),mood=feel(schooling),s=new Float32Array(200),o=bearing(),g=schooling.g[2];s[19]=-1;s[24]=3;s[4]=6;s[1]=g.p[0];s[2]=g.p[1]
 const at=(tick:number,rail:number,over=Infinity)=>{s[0]=tick;s[64+2]=rail;s[24]=Number.isFinite(over)?schooling.g.length-1:3;const m_=mood.read(s,over);return all.map(n=>{act(n,tick/120,m_,1,o);let best=0,sum=0;const w:number[]=[];for(let i=0;i<o.count;i++){sum+=o.weight[i];w[o.pose[i]]=(w[o.pose[i]]??0)+o.weight[i]}for(const k in w)if(w[k]>(w[best]??0))best=+k;assert(Math.abs(sum-1)<1e-5&&o.weight.every(x=>x>=0&&Number.isFinite(x)));return pack.poses[best]+(o.dismay>.15?' dismay':'')+(o.cheer>.5?' cheer':'')})}
 // How they have settled: four ways side by side, nobody like everybody else, and each way is a pose the figure knows.
 const sat=all.filter(n=>n.seated&&n.rest),ways=[0,1,2,3].map(k=>sat.filter(n=>restAt(n.guest.phase,25,0,...n.guest.rest!).is===k).length/sat.length);console.log('Upright, forwards, back, away:',ways.map(v=>Math.round(100*v)+'%').join(' '))
 assert(sat.length>.9*all.filter(n=>n.seated).length&&ways.every(v=>v>.08&&v<.5),'They all sit alike: '+ways)
 for(let i=0;i<rests.length;i++)if(i<28||i>=others)for(const k of [1,2,3])assert(pack.people.get('seated'+i)!.shape.poses[pack.poses.indexOf(poseOf(i,k))]>=0,'seated'+i+' does not know '+rests[i][k-1])
 // In the approach most of those who chat turn to the ring, each at a moment of their own, and a few never do.
 {const talk=sat.filter(n=>restAt(n.guest.phase,25,0,...n.guest.rest!).is===3),left=[.2,.4,.6,.8,1].map(h=>talk.filter(n=>restAt(n.guest.phase,25,h,...n.guest.rest!).is===3).length/talk.length);assert(left[0]===1&&left[4]>.02&&left[4]<.3&&left[1]>left[2]&&left[2]>left[3],'They turn as one: '+left)}
 const count=(l:string[],w:string)=>l.filter(x=>x.includes(w)).length/l.length
 const quiet=at(3000,0),fall=at(3090,3000),clear=at(3000,0,3.2),late=at(3000,0,30);assert.deepEqual(at(3000,0),quiet,'A second look found other people')
 assert(new Set(quiet).size>8,'Everybody sits alike');assert(count(fall,'dismay')>.4&&count(quiet,'dismay')===0);assert(count(clear,'cheer')>.8&&count(clear,'watch')<.2&&count(late,'cheer')<.1)
 assert(all.filter(n=>n.side).length>.5*all.length);for(const n of all)if(n.side)assert.equal(all.filter(q=>q.pair===n.pair).length,2)
 const show=(l:string[])=>Object.entries(l.reduce((a,x)=>{a[x]=(a[x]??0)+1;return a},{} as Record<string,number>)).sort((a,b)=>b[1]-a[1]).slice(0,9).map(([k,v])=>k+' '+v).join(', ')
 // Nobody may take a pose that their figure has not learned: nothing would be left of them.
 for(let t=0;t<9000;t+=333){s[0]=3000+t;s[66]=0;s[24]=3;const m_=mood.read(s);for(const n of all){const f=pack.people.get(n.guest.sheet+n.guest.who);if(!f)continue;act(n,s[0]/120,m_,1,o);let sum=0;for(let i=0;i<o.count;i++)if(f.shape.poses[o.pose[i]]>=0)sum+=o.weight[i];assert(sum>.5,n.guest.sheet+n.guest.who+' knows only '+sum.toFixed(2)+' of what they do')}}
 console.log('Waiting:',show(quiet));console.log('A rail:',show(fall));console.log('Clear:',show(clear))
}

// When the ground is wet the mirror in the puddles is drawn in the middle of the picture, from below. The crowd stays
// with its choice until the picture is done, or the stands are empty in the rain.
{
 const place=new T.Scene(),high=new T.PerspectiveCamera(),under=new T.PerspectiveCamera(),asked:T.Camera[]=[],r=undefined as unknown as T.WebGLRenderer
 high.position.y=2;under.position.y=-2;high.updateMatrixWorld();under.updateMatrixWorld()
 let others=0;place.onBeforeRender=()=>{others++}
 eachPicture(place,(_,eye)=>asked.push(eye))
 const begin=(eye:T.Camera)=>place.onBeforeRender(r,place,eye,null as unknown as T.WebGLRenderTarget),end=(eye:T.Camera)=>place.onAfterRender(r,place,eye)
 begin(high);begin(under);end(under);end(high);assert.deepEqual(asked,[high],'The mirror in a puddle chose the crowd anew')
 begin(high);end(high);assert.equal(asked.length,2,'The next picture did not choose')
 begin(under);end(under);assert.equal(asked.length,3,'In a valley below the ring nobody chose')
 begin(high);begin(high);end(high);assert.equal(asked.length,5,'After a picture that broke off the crowd stood still')
 assert.equal(others,6,'What others do before a picture was left out')
}
