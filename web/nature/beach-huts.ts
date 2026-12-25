// Norfolk, behind the harbour: a street of beach huts on their stilts, each painted by another family. The salt has taken
// the paint off the side towards the sea, one has lost its steps, and somebody has hung out towels.
import * as T from 'three'
import {rand} from '../mesh'
import {houseMaterial,Kit,L,type C,type P} from '../wild-houses'
import type {Relief} from '../wild-relief'
import {clearOf,hides,sightsOf} from './rooms'
import {wayOf} from './progress'
import type {Keep} from './moments/cue'

// From and to in metres along the course, how far to the side the front of the row stands, metres from hut to hut.
export const streets:Record<string,readonly (readonly [from:number,to:number,off:number,gap:number])[]>={shore:[[1198,1260,-10.6,4.15]]}
const paints:readonly C[]=[[.10,.23,.34],[.58,.56,.50],[.24,.36,.27],[.56,.40,.12],[.46,.105,.060],[.38,.52,.56],[.60,.42,.40],[.13,.19,.24],[.50,.52,.36]]
const white:C=[.62,.605,.56],grey:C=[.215,.200,.172],felt:C=[.115,.118,.120]
type Hut={x:number,v:number,turn:number,y:number,low:number,n:number,w:number,m:number}
export function hutsOf(r:Relief):Hut[]{
 const out:Hut[]=[],list=streets[r.c.land??''];if(!list)return out
 const way=wayOf(r),clear=clearOf(r),sights=sightsOf(r.c),p:[number,number,number]=[0,0,0]
 for(const [from,to,off,gap] of list){const q=rand(640);let n=0;for(let m=from;m<to;m+=gap+(q()<.16?gap*.8:.35*q())){
  const side=Math.sign(off);way.point(m,off+side*(1.5+.5*(q()-.5)),p);const [x,v,t]=p;if(clear(x,v)<9.4||sights.some(s=>hides(s,x,v,2.4)))continue
  const hs=[[-1,-1.4],[1,-1.4],[-1,1.4],[1,1.4]].map(([a,b])=>r.height(x+a,v+b))
  out.push({x,v,turn:t+(side<0?-Math.PI/2:Math.PI/2)+.09*(q()-.5),y:Math.max(...hs)+.42+.12*q(),low:Math.min(...hs),n:n++,w:2.2+.35*q(),m})}}
 return out
}
export function claimHuts(r:Relief,keep:Keep[]){for(const h of hutsOf(r))keep.push({x:h.x,v:h.v,r:3.6})}
export function beachHuts(root:T.Object3D,r:Relief,low:boolean){
 const huts=hutsOf(r);if(!huts.length)return
 const all=new Kit()
 for(const h of huts){
  // Built with its door towards +z, then turned to the way and set down.
  const k=new Kit(),q=rand(77*h.n+5),{w}=h,d=2.7,high=2.12,t=paints[(h.n*4+1)%paints.length],worn=.82+.3*q(),c=t.map(v=>v*worn) as unknown as C,trim=q()<.75?white:c,top=high+.74,foot=h.low-h.y-.25
  for(const a of [-1,0,1])for(const b of [-1,1])k.box(a*(w/2-.12),foot/2,b*(d/2-.2),.13,-foot,.13,L.boards,grey)
  k.box(0,.05,.30,w+.10,.14,d+.75,L.boards,grey)
  if(low)k.box(0,.12+high/2,0,w,high,d,L.siding,c)
  else{// Board over board, no two quite of one colour, a little open where the sun has pulled them.
   const n=11;for(let i=0;i<n;i++){const y=.12+high*(i+.5)/n,f=.86+.26*q(),s:C=[c[0]*f,c[1]*f,c[2]*f];for(const e of [-1,1])k.box(e*w/2,y,0,.045,high/n+.022,d,L.boards,s,0,1);k.box(0,y,-d/2,w,high/n+.022,.045,L.boards,s);for(const e of [-1,1])k.box(e*(w/2-(w-.86)/4),y,d/2,(w-.86)/2,high/n+.022,.045,L.boards,s)}
   k.box(0,.12+high/2,0,w-.10,high,d-.10,L.plain,[.03,.028,.026])}
  const open=q()<.36
  for(const e of [-1,1])k.tri([-w/2,.12+high,e*(d/2+.02)] as P,[w/2,.12+high,e*(d/2+.02)] as P,[0,.12+top,e*(d/2+.02)] as P,L.siding,c)
  k.tri([w/2,.12+high,-(d/2+.02)],[-w/2,.12+high,-(d/2+.02)],[0,.12+top,-(d/2+.02)],L.siding,c)
  // Double doors, one of them open where somebody is in.
  for(const e of [-1,1]){if(open&&e>0)k.box(e*.43+.32,.12+.95,d/2+.36,.05,1.84,.72,L.boards,trim);else k.box(e*.215,.12+.95,d/2+.02,.41,1.84,.05,L.boards,trim)}
  for(const e of [-1,1]){k.box(e*(w/2-.02),.12+high/2,d/2+.045,.10,high,.05,L.boards,trim);k.box(e*.48,.12+.97,d/2+.045,.08,1.94,.05,L.boards,trim)}k.box(0,.12+1.96,d/2+.045,1.04,.09,.05,L.boards,trim)
  // The roof hangs over the porch, felt with battens, and white boards along the gable.
  const o=.16,z0=-d/2-.12,z1=d/2+.62,y=.12+high-.06;for(const f of [-1,1]){const a:P=[f*(w/2+o),y-o*.62,z1],b:P=[f*(w/2+o),y-o*.62,z0],e:P=[0,y+.80,z0],g:P=[0,y+.80,z1];if(f>0){k.face(a,b,e,g,L.shingle,felt);k.face(b,a,[0,y+.76,z1],[0,y+.76,z0],L.boards,grey,.5)}else{k.face(b,a,g,e,L.shingle,felt);k.face(a,b,[0,y+.76,z0],[0,y+.76,z1],L.boards,grey,.5)}
   k.beam([f*(w/2+o+.02),y-o*.62-.05,z1+.02],[0,y+.78,z1+.02],.035,L.boards,trim,.17);k.box(f*(w/2-.02),(high+.1)/2,z1-.12,.085,high-.06,.085,L.boards,trim)
   k.beam([f*(w/2-.02),.92,d/2+.06],[f*(w/2-.02),.92,z1-.12],.05,L.boards,trim,.07)}
  const steps=Math.max(1,Math.round((-foot-.25)/.21));if(h.n!==4)for(let i=0;i<steps;i++)k.box(0,.0-.21*(i+.3),z1+.16+.24*i,.92,.05,.25,L.boards,grey)
  // What the family has left on the rail.
  if(!low&&q()<.6){const u:C=[[.55,.10,.06],[.12,.28,.46],[.62,.58,.48],[.60,.42,.08]][Math.floor(4*q())] as unknown as C,f=q()<.5?-1:1;k.box(f*(w/2+.02),.68,d/2+.32,.03,.52,.46,L.plain,u);k.box(f*(w/2+.024),.55,d/2+.32,.032,.07,.465,L.plain,white)}
  const cs=Math.cos(h.turn),sn=Math.sin(h.turn);for(let i=0;i<k.p.length;i+=3){const x=k.p[i],z=k.p[i+2],nx=k.n[i],nz=k.n[i+2];k.p[i]=h.x+x*cs+z*sn;k.p[i+1]+=h.y;k.p[i+2]=-h.v-x*sn+z*cs;k.n[i]=nx*cs+nz*sn;k.n[i+2]=-nx*sn+nz*cs}
  for(const a of ['p','n','m','c'] as const)for(let i=0;i<k[a].length;i++)(all[a] as number[]).push((k[a] as number[])[i])
 }
 const g=all.geometry();g.computeBoundingSphere();const o=new T.Mesh(g,houseMaterial(.1));o.name='Beach huts';o.castShadow=o.receiveShadow=true;o.userData.far=low?260:520;root.add(o)
}
