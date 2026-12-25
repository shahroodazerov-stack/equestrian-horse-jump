// Single hairs for the people who wear no helmet. Their hair was made as bundles, small flat strips with a picture of
// fifteen hairs on each (tools/assets/people/cast_hair.py). At the prize-giving the camera looks past the heads of two of
// them, and there strips look like feathers. So each strip is taken for what it stands for: a dozen hairs that run along
// it, spread over its width and a little beyond, no two alike in length, height and tone. They are drawn as the hairs of
// the riders are (groom.ts). The strips stay below as the thick of the hair, flatter and darker, and for whoever is far away.
import * as T from 'three'
import {groomed,readGroom} from './groom'
import {starUnit,type Star} from './cast-pack'
import {aside} from '../view/second'

// under: how much darker the strips are that lie below the hairs. White hair has no dark in it.
// curl: how far a short hair winds round itself, in metres.
// reach: from how far beyond the strips the hairs come, in metres. That closes a parting as wide as two fingers.
type Mane={many:number,root:readonly [number,number,number],tip:readonly [number,number,number],shine:number,wide:number,loose:number,ground:number,under?:number,reach?:number,curl?:number}
export const manes:Record<string,Mane>={
 madame:{many:20000,root:[.185,.132,.078],tip:[.365,.280,.180],shine:.75,wide:150,loose:.05,ground:.7},
 president:{many:15000,root:[.330,.322,.306],tip:[.560,.552,.535],shine:.70,wide:135,loose:.09,ground:.14,under:.34},
 steward:{many:16000,root:[.014,.0100,.0074],tip:[.040,.029,.021],shine:.45,wide:165,loose:.05,ground:.85},
 groom:{many:20000,root:[.062,.033,.017],tip:[.150,.086,.047],shine:.80,wide:150,loose:.07,ground:.75},
 hanneke:{many:18000,root:[.330,.318,.292],tip:[.560,.545,.508],shine:.70,wide:145,loose:.07,ground:.66,under:.28,reach:.022},
 tomek:{many:17000,root:[.058,.041,.026],tip:[.128,.092,.058],shine:.75,wide:145,loose:.07,ground:.55},
 // Cropped curls, more grey than black. As bare strips they lay on her forehead like crumbs.
 philippa:{many:30000,root:[.030,.021,.015],tip:[.235,.226,.214],shine:.35,wide:150,loose:.05,ground:.80,under:.30,reach:.009,curl:.0013}}
const POINTS=6
// What the hair of somebody is worked out from.
export type Head=Pick<Star,'who'|'points'|'position'|'normal'|'uv'|'skin'|'full'>
// The same head of hair every time.
const dice=(n:number)=>{let a=n;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
// Every strip of hair as pairs of corners from the root to the tip.
export function strips(pack:Head){
 const up=Int32Array.from({length:pack.points},(_,i)=>i),find=(i:number)=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},hair=(i:number)=>pack.skin[i*8+3]===2
 for(let i=0;i<pack.full.length;i+=3)if(hair(pack.full[i])){const a=find(pack.full[i]);up[find(pack.full[i+1])]=a;up[find(pack.full[i+2])]=a}
 const all=new Map<number,number[]>();for(let i=0;i<pack.points;i++)if(hair(i)){const r=find(i),l=all.get(r);if(l)l.push(i);else all.set(r,[i])}
 const out:number[][]=[],curls=!!manes[pack.who]?.curl,down=(a:number,b:number)=>pack.uv[a*2+1]-pack.uv[b*2+1]||pack.uv[a*2]-pack.uv[b*2]
 for(const l of all.values())if(l.length>=4&&l.length<=10&&l.length%2===0)out.push(l.sort(down))
  // A cropped curl is one triangle: two corners at the skin and a tip.
  else if(curls&&l.length===3){l.sort(down);out.push([l[0],l[1],l[2],l[2]])}
 return out
}
// How much of the skin at each corner lies under hair, 0 to 127, in the fourth number of its slope. There the scalp has the
// colour of the roots: at the hairline and in a parting light skin showed through as if the hair had come off in patches.
export function scalp(pack:Head,{ground,reach}:Pick<Mane,'ground'|'reach'>){
 const cell=.018,at=(i:number,k:number)=>pack.position[i*4+k]/starUnit,key=(x:number,y:number,z:number)=>x*73856093^y*19349663^z*83492791,near=new Map<number,number[][]>();let front=-9
 for(const l of strips(pack))for(let s=0;s<l.length;s+=2){const p=[0,1,2].map(k=>(at(l[s],k)+at(l[s+1],k))/2);front=Math.max(front,p[0]);const q=p.map(v=>Math.floor(v/cell)),n=key(q[0],q[1],q[2]),c=near.get(n);if(c)c.push(p);else near.set(n,[p])}
 for(let i=0;i<pack.points;i++)if(pack.skin[i*8+3]===1){
  const p=[0,1,2].map(k=>at(i,k)),q=p.map(v=>Math.floor(v/cell));let far=9,next=9
  for(const a of [-1,0,1])for(const b of [-1,0,1])for(const c of [-1,0,1])for(const o of near.get(key(q[0]+a,q[1]+b,q[2]+c))??[]){const d=Math.hypot(o[0]-p[0],o[1]-p[1],o[2]-p[2]);if(d<far){next=far;far=d}else next=Math.min(next,d)}
  // The edge of the hair has one strip beside it, the middle has many. Behind the ears it grows on down, thinner.
  const behind=p[0]<front-.105&&Math.abs(p[2])<.070,t=Math.max(0,Math.min(1,((behind?.0250:.0095+.30*(reach??0))-next)/(behind?.0080:.0050)));pack.normal[i*4+3]=Math.round(127*ground*t*t*(3-2*t))
 }
}
// In the form of a file of groom.py: `head` and `neck` are the numbers of the two joints that carry it.
export function grown(pack:Head,own:Mane){
 const list=strips(pack),r=dice(list.length),each=own.many/list.length,at:number[]=[],of:number[]=[],votes=new Map<number,number>()
 const P=(i:number,k:number)=>pack.position[i*4+k]/starUnit
 for(const l of list)for(const i of l)for(const k of [0,1,2])votes.set(pack.skin[i*8+k],(votes.get(pack.skin[i*8+k])??0)+pack.skin[i*8+4+k])
 const [head,neck]=[...votes].sort((a,b)=>b[1]-a[1]).map(v=>v[0]),share=(i:number)=>{let h=0,n=0;for(const k of [0,1,2]){if(pack.skin[i*8+k]===head)h+=pack.skin[i*8+4+k];if(pack.skin[i*8+k]===neck)n+=pack.skin[i*8+4+k]}return n/Math.max(1,h+n)}
 const lo=[9,9,9],hi=[-9,-9,-9];for(const l of list)for(const i of l)for(const k of [0,1,2]){lo[k]=Math.min(lo[k],P(i,k));hi[k]=Math.max(hi[k],P(i,k))}
 const mid=lo.map((v,k)=>(v+hi[k])/2),scale=(Math.max(...hi.map((v,k)=>v-lo[k]))/2+.02)/32767
 let hairs=0
 for(const l of list){
  const n=l.length/2,c:number[][]=[],w:number[][]=[],up:number[][]=[]
  for(let s=0;s<n;s++){const a=l[2*s],b=l[2*s+1];c.push([0,1,2].map(k=>(P(a,k)+P(b,k))/2));w.push([0,1,2].map(k=>(P(b,k)-P(a,k))/2));const q=[0,1,2].map(k=>pack.normal[a*4+k]+pack.normal[b*4+k]),z=Math.hypot(...q)||1;up.push(q.map(v=>v/z))}
  const line=(row:number[][],t:number,k:number)=>{// smooth through all of them, and straight on beyond the last
   const x=Math.max(-1.4,t*(n-1)),i=Math.min(n-2,Math.max(0,Math.floor(x))),f=x-i,p1=row[i][k],p2=row[i+1][k],p0=i?row[i-1][k]:2*p1-p2,p3=i<n-2?row[i+2][k]:2*p2-p1
   return f>1?p2+(p2-p1)*(f-1):f<0?p1+(p2-p1)*f:p1+.5*f*(p2-p0+f*(2*p0-5*p1+4*p2-p3+f*(3*(p1-p2)+p3-p0)))}
  // The two sides of a strip end up as a point: its hairs come together, as wet combed ones do.
  const long=c.slice(1).reduce((q,v,i)=>q+Math.hypot(v[0]-c[i][0],v[1]-c[i][1],v[2]-c[i][2]),0),count=Math.floor(each+r()),lean=r()-.5,shade=r()
  for(let h=0;h<count;h++){
   const loose=r()<own.loose,far=r()<.28,side=(r()+r()-1)*(far?4.2:1.7)*(own.curl?1.6:1),back=(own.reach??0)*r(),from=back?-back/long:r()<.5?-.20*r():.20*r()*r(),to=(loose?.75:.80)+(loose?.75:.42)*r(),deep=r(),high=(deep-.35)*.0022+(loose?.0016:0),close=.35+.45*r(),wave=.0006+.0011*r()*(loose?2:1),turn=6.3*r()
   for(let p=0;p<POINTS;p++){
    const t=from+(to-from)*p/(POINTS-1),s=p/(POINTS-1),wide=side*(1-close*s*s)+.35*lean*s,past=Math.max(0,-t)*long,lift=high*Math.min(1,3*s+.10)-past*past/.19+(loose?.0050*s*s*r():0)
    for(let k=0;k<3;k++)at.push(Math.round(Math.max(-1,Math.min(1,(line(c,t,k)+line(w,Math.max(0,Math.min(1,t)),k)*wide+line(up,Math.max(0,Math.min(1,t)),k)*lift+wave*Math.sin(5*s+turn+2.1*k)*s+(own.curl??0)*Math.min(1,2.5*s)*Math.sin(8.4*s+turn+[0,1.57,2.6][k])-mid[k])/scale/32767))*32767))
    // What lies below the others sees less of the sky.
    at.push(Math.round(32767*(loose?1:(.34+.66*deep)*(.62+.38*Math.min(1,2.2*s)))))
   }
   const nape=Math.round(15*share(l[0])),end=Math.round(15*share(l[2*n-1]))
   of.push(Math.round(255*(.22+.30*shade+.40*r())),Math.min(255,Math.round(loose?70:own.wide*(.72+.5*r()))),loose?255:0,16*nape+end);hairs++
  }
 }
 // So that the first thousand are already a whole head: further off fewer of them are drawn.
 const order=Array.from({length:hairs},(_,i)=>i);for(let i=hairs-1;i>0;i--){const j=Math.floor(r()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 let text=JSON.stringify({hairs,points:POINTS,mid,scale});text+=' '.repeat((8-(text.length+4)%8)%8)
 const from=4+text.length,file=new ArrayBuffer(from+hairs*(8*POINTS+4)),rows=new Int16Array(file,from,4*POINTS*hairs),more=new Uint8Array(file,from+8*POINTS*hairs)
 new Uint32Array(file,0,1)[0]=text.length;new Uint8Array(file,4,text.length).set(new TextEncoder().encode(text))
 order.forEach((o,i)=>{for(let k=0;k<4*POINTS;k++)rows[i*4*POINTS+k]=at[o*4*POINTS+k];for(let k=0;k<4;k++)more[i*4+k]=of[o*4+k]})
 return {file,head,neck}
}
// Where a joint has carried what hangs on it, out of the row of the stage in which the pose lies: the same as in cast-body.ts.
export function jointAt(out:T.Matrix4,data:ArrayLike<number>,wide:number,row:number,joint:number){
 const v=(slot:number,k:number)=>data[4*(row*wide+slot)+k],b=2*joint,[x,y,z,w]=[0,1,2,3].map(k=>v(b,k)),[a,c,d,e]=[0,1,2,3].map(k=>v(b+1,k)),s=Math.sin(v(52,3)),q=Math.cos(v(52,3)),size=v(53,3)
 const t=new T.Vector3(2*(w*a-e*x+y*d-z*c),2*(w*c-e*y+z*a-x*d),2*(w*d-e*z+x*c-y*a))
 out.compose(t,new T.Quaternion(x,y,z,w),new T.Vector3(1,1,1))
 return out.premultiply(new T.Matrix4().set(size*s,0,-size*q,v(52,0),0,size,0,v(52,1),size*q,0,size*s,v(52,2),0,0,0,1))
}
// Somebody who is drawn at the gate and again beside the horse has one head of hair.
const heads=new Map<string,ReturnType<typeof grown>>()
// Both takes a sixth of a second for each of them, and they come into the picture while somebody is riding. So the
// second core does it as soon as they are loaded (view/second.ts). Whoever is wanted before that is combed on the spot.
const roots=new Map<string,Int8Array>()
export function combed(pack:Head){
 const own=manes[pack.who],hair=grown(pack,own);scalp(pack,own)
 return {...hair,under:Int8Array.from({length:pack.points},(_,i)=>pack.normal[i*4+3])}
}
export function combAhead({who,points,position,normal,uv,skin,full}:Star){
 if(manes[who]&&!heads.has(who))aside('hair',{who,points,position,normal,uv,skin,full},({under,...hair})=>{if(!heads.has(who)){heads.set(who,hair);roots.set(who,under)}})
}
// The colour of the roots on the skin, from the second core or worked out here.
export function rooted(pack:Star){
 const own=manes[pack.who],under=roots.get(pack.who);if(!own)return
 if(!under)return scalp(pack,own)
 for(let i=0;i<pack.points;i++)if(pack.skin[i*8+3]===1)pack.normal[i*4+3]=under[i]
}
export function mane(who:string,pack:Star,stage:T.IUniform<T.DataTexture>,row:T.IUniform<number>){
 const own=manes[who];if(!own)return
 if(!heads.has(who))heads.set(who,grown(pack,own))
 const {file,head,neck}=heads.get(who)!,a=new T.Bone(),b=new T.Bone(),tone=(c:readonly [number,number,number])=>new T.Color(...c),o=groomed(readGroom(file),a,b,{root:tone(own.root),tip:tone(own.tip),shine:own.shine}),was=o.onBeforeRender
 o.name='Single hairs of '+who;o.matrixAutoUpdate=false
 o.onBeforeRender=(...all)=>{const {data,width}=stage.value.image as unknown as {data:Float32Array,width:number};jointAt(a.matrix,data,width,row.value,head);jointAt(b.matrix,data,width,row.value,neck);was.apply(o,all)}
 return o
}
