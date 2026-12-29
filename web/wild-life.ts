// Life in the countryside: herds at grass and birds on the wing.
import * as T from 'three'
import {rand} from './mesh'
import {riverOf} from '../content/country'
import {noiseShader} from './wild-ground'
import {plainShade,ranked,shadowReach,shadeFirst} from './cells'
import type {Relief} from './wild-relief'
import {planted} from './nature/of-land'
import {wayOf} from './nature/progress'
import {wallAway,wallBeside} from './nature/walls'

// What tools/assets/animals.py wrote: one body for each kind in two sizes, and a table with a row for every
// pose. The card mixes up to four rows, so a neck comes up out of the grass and a deer bounds without bones.
type Told={from:number,points:number,near:number,far:number,at:number,poses:Record<string,number>,trot?:number,run?:number,more?:Record<string,number>}
// more: the fallow deer with its own antlers, near, afar, in a distant herd, and as what throws the shadow.
export type Body=Told&{table:T.DataTexture,size:[T.BufferGeometry,T.BufferGeometry],form:Record<string,T.BufferGeometry>}
export const bodyOf=(kind:string)=>shapes?.get(kind)
let shapes:Map<string,Body>|undefined,going:Promise<void>|undefined
export const loadAnimals=()=>going??=(async()=>{
 const [meta,blob]=await Promise.all([fetch('./wild/animals.json').then(r=>r.json() as Promise<Record<string,Told>>),fetch('./wild/animals.bin').then(r=>r.arrayBuffer())]);shapes=new Map()
 for(const [name,m] of Object.entries(meta)){
  const n=m.points,rows=Object.keys(m.poses).length,q=new Int16Array(blob,m.from,4*n),p=new Float32Array(3*n);for(let i=0;i<n;i++)for(let k=0;k<3;k++)p[3*i+k]=q[4*i+k]/8000
  const from=new Int16Array(blob,m.at,4*n*rows),to=new Float32Array(4*n*rows);for(let i=0;i<n*rows;i++){for(let k=0;k<3;k++)to[4*i+k]=from[4*i+k]/8000;to[4*i+3]=from[4*i+3]&65535}
  const table=new T.DataTexture(to,n,rows,T.RGBAFormat,T.FloatType);table.needsUpdate=true
  const pos=new T.BufferAttribute(p,3),skin=new T.InterleavedBuffer(new Uint8Array(blob,m.from+8*n,4*n),4),make=(at:number,count:number)=>{const g=new T.BufferGeometry();g.setAttribute('position',pos);g.setAttribute('part',new T.InterleavedBufferAttribute(skin,1,0));g.setAttribute('open_',new T.InterleavedBufferAttribute(skin,1,1,true));g.setIndex(new T.BufferAttribute(new Uint16Array(blob,m.from+12*n+2*at,count),1));return g}
  const form:Record<string,T.BufferGeometry>={};let start=m.near+m.far;for(const [k,count] of Object.entries(m.more??{})){form[k]=make(start,count);start+=count}
  shapes.set(name,{...m,table,size:[make(0,m.near),make(m.near,m.far)],form})
 }
})().catch(e=>{going=undefined;throw e})

type Herd={kind:'cow'|'sheep'|'deer',coat:string,n:number,herds:number,size:number}
const coats:Record<string,string>={
 // Red and white Simmental beside grey-brown Swiss cattle.
 alpine:`if(seed<.55){float p=noise(at.xy*1.9+seed*41.)*.6+noise(at.zy*3.7+seed*17.+at.x)*.4;fur=mix(vec3(.52,.475,.40),vec3(.215,.092,.040),smoothstep(.43,.49,p));if(part>.5&&part<1.5)fur=vec3(.50,.455,.385);if(part>2.5&&part<3.5)fur=vec3(.44,.40,.335);}
  else{fur=mix(vec3(.205,.150,.105),vec3(.105,.074,.052),smoothstep(.75,1.4,at.x)+.4*noise(at.xy*2.));fur=mix(fur,vec3(.36,.30,.23),smoothstep(.75,.5,at.y)*.5);if(part>.5&&part<1.5)fur=vec3(.095,.07,.052);if(part>1.5&&part<2.5)fur=vec3(.38,.34,.29);}
  if(part>4.5&&part<5.5)fur=vec3(.60,.38,.31);if(part>1.5&&part<2.5&&seed<.55)fur=vec3(.55,.34,.28);if(part>3.5&&part<4.5)fur=at.y<.2?vec3(.06,.05,.045):vec3(.42,.37,.28);`,
 fleece:`fur=vec3(.45,.415,.34)*(.74+.42*noise(at.xy*9.+seed*9.))*mix(vec3(1.),vec3(.74,.66,.52),smoothstep(.55,.30,at.y));if(part>.5&&part<4.5||part>5.5&&part<6.5)fur=vec3(.46,.41,.34);if(part>1.5&&part<2.5)fur=vec3(.10,.08,.075);`,
 blackface:`fur=vec3(.42,.385,.315)*(.70+.46*noise(at.xy*9.+seed*9.))*mix(vec3(1.),vec3(.70,.62,.48),smoothstep(.55,.30,at.y));if(part>.5&&part<3.5||part>5.5&&part<6.5)fur=mix(vec3(.028,.026,.025),vec3(.45),smoothstep(.62,.70,noise(at.xy*21.+seed*5.)));if(part>3.5&&part<4.5&&at.y>.2)fur=vec3(.36,.31,.22);`,
 stag:`fur=mix(vec3(.165,.085,.042),vec3(.105,.058,.032),smoothstep(.95,1.14,at.y))*(.8+.4*noise(at.xy*6.));fur=mix(fur,vec3(.10,.066,.042),smoothstep(.40,.62,at.x)*smoothstep(1.35,.95,at.y)*.6);if(at.x<-.66&&at.y>.8)fur=vec3(.50,.42,.29);if(part>1.5&&part<2.5)fur=vec3(.03);if(part>2.5&&part<3.5)fur=vec3(.12,.075,.045);if(part>3.5&&part<4.5)fur=at.y<.1?vec3(.03):vec3(.20,.155,.10);`,
 // Fallow bucks and does of an English park in October: grey brown, darker along the back, a white seat with a black edge.
 fallow:`float dark=smoothstep(.2,.8,noise(vec2(seed*37.,2.)));fur=mix(vec3(.150,.082,.040),vec3(.052,.036,.025),dark)*(.8+.4*noise(at.xy*6.))*mix(1.16,.62,smoothstep(.90,1.12,at.y));fur=mix(fur,vec3(.34,.29,.22),smoothstep(.82,.74,at.y)*smoothstep(.38,.22,abs(at.x))*step(part,.5)*.8);if(at.x<-.655&&at.y>.80)fur=abs(at.z)>.088?vec3(.03):vec3(.60,.57,.50);if(part>6.5&&part<7.5)fur=under>.5?vec3(.62,.59,.53):vec3(.035,.028,.024);if(part>1.5&&part<2.5)fur=vec3(.03);if(part>2.5&&part<3.5)fur=vec3(.15,.11,.075);if(part>3.5&&part<4.5)fur=at.y<.1?vec3(.03):vec3(.21,.165,.115);`,
 // Whitetails in June: red brown, a pale throat, and the white flag that goes up when they leave.
 whitetail:`fur=mix(vec3(.275,.140,.062),vec3(.180,.095,.048),smoothstep(.95,1.12,at.y))*(.82+.36*noise(at.xy*6.));fur=mix(fur,vec3(.46,.41,.33),smoothstep(.82,.74,at.y)*smoothstep(.38,.22,abs(at.x))*step(part,.5)*.8);if(at.x<-.67&&at.y>.78)fur=vec3(.60,.56,.48);if(part>6.5&&part<7.5)fur=under>.5?vec3(.72,.70,.65):vec3(.20,.105,.052);if(part>1.5&&part<2.5)fur=vec3(.03);if(part>3.5&&part<4.5)fur=at.y<.1?vec3(.03):vec3(.25,.155,.085);`,
 sika:`fur=vec3(.40,.225,.105)*(.8+.35*noise(at.xy*6.));vec2 g=at.xy*12.+1.9*vec2(noise(at.xy*4.1+3.),noise(at.xy*4.1+8.));float dot_=smoothstep(.30,.14,length(fract(g)-.5+.34*(vec2(noise(floor(g)*3.1),noise(floor(g)*3.1+7.))-.5)))*step(.42,noise(floor(g)*1.7+seed*9.))*smoothstep(.86,.95,at.y)*step(part,.5)*smoothstep(.55,.35,at.x);fur=mix(fur,vec3(.62,.55,.43),dot_*.6);fur=mix(fur,vec3(.50,.42,.31),smoothstep(.84,.76,at.y)*smoothstep(.66,.74,at.y)*step(part,.5));if(at.x<-.68)fur=vec3(.62,.58,.5);if(part>1.5&&part<2.5)fur=vec3(.03);if(part>3.5&&part<4.5)fur=at.y<.1?vec3(.03):vec3(.24,.18,.12);`
}
const herds:Partial<Record<string,Herd[]>>={alps:[{kind:'cow',coat:'alpine',n:9,herds:3,size:1},{kind:'deer',coat:'whitetail',n:7,herds:2,size:1.02}],heather:[{kind:'sheep',coat:'blackface',n:11,herds:4,size:1.06},{kind:'deer',coat:'stag',n:8,herds:2,size:1.18}],autumn:[{kind:'deer',coat:'fallow',n:10,herds:1,size:1.1},{kind:'sheep',coat:'fleece',n:13,herds:3,size:1.1}],blossom:[{kind:'deer',coat:'sika',n:6,herds:4,size:.86}],lavender:[{kind:'sheep',coat:'fleece',n:12,herds:2,size:1.05}]}
type Flock={n:number,groups:number,span:number,back:number,tip:number,belly:number,beat:number,glide:number,high:readonly [number,number],wide:readonly [number,number],speed:number,near:number,vee?:boolean}
const flocks:Partial<Record<string,Flock[]>>={
 shore:[{n:11,groups:5,span:1.35,back:0x9aa2a6,tip:0x17181a,belly:0xf0efe9,beat:7.5,glide:.65,high:[5,20],wide:[10,46],speed:8,near:46}],
 jungle:[{n:4,groups:4,span:1.05,back:0xb01a10,tip:0x12408f,belly:0xc01c10,beat:13,glide:.12,high:[13,30],wide:[26,80],speed:11,near:50},{n:6,groups:3,span:1.45,back:0xefeee6,tip:0xe8e6dc,belly:0xf2f0e8,beat:8,glide:.3,high:[9,24],wide:[36,95],speed:8,near:70}],
 alps:[{n:14,groups:3,span:.36,back:0x14161c,tip:0x101114,belly:0xc9c4b8,beat:24,glide:.45,high:[3,16],wide:[10,42],speed:12,near:40},{n:1,groups:2,span:2.2,back:0x2b2015,tip:0x17120d,belly:0x3a2b1c,beat:3,glide:.97,high:[48,90],wide:[40,90],speed:10,near:110}],
 autumn:[{n:15,groups:2,span:1.65,back:0x4a4238,tip:0x1d1a17,belly:0x8a8172,beat:9,glide:.05,high:[46,80],wide:[300,420],speed:15,near:160,vee:true},{n:13,groups:3,span:.92,back:0x0c0c0e,tip:0x0b0b0d,belly:0x101013,beat:10,glide:.35,high:[12,30],wide:[14,52],speed:9,near:60}],
 blossom:[{n:5,groups:3,span:2.35,back:0xf1efe8,tip:0x0f0f10,belly:0xf3f1ea,beat:5.5,glide:.35,high:[16,36],wide:[60,150],speed:10,near:80,vee:true},{n:12,groups:3,span:.24,back:0x4b4a2c,tip:0x25251c,belly:0xa8a27c,beat:32,glide:.3,high:[3,11],wide:[7,26],speed:9,near:30}],
 lavender:[{n:13,groups:4,span:.36,back:0x14161c,tip:0x101114,belly:0xc9c4b8,beat:24,glide:.45,high:[3,17],wide:[10,42],speed:12,near:40}],
 heather:[{n:13,groups:2,span:1.6,back:0x5a5146,tip:0x201d19,belly:0x9a9080,beat:9,glide:.05,high:[40,70],wide:[260,380],speed:15,near:150,vee:true},{n:1,groups:2,span:2.3,back:0x2b2015,tip:0x17120d,belly:0x3a2b1c,beat:3,glide:.97,high:[45,85],wide:[40,90],speed:10,near:100}],
 bluegrass:[{n:14,groups:4,span:.36,back:0x14161c,tip:0x101114,belly:0xc9a47c,beat:24,glide:.45,high:[2.5,15],wide:[10,40],speed:12,near:36}]
}
export type Spot={x:number,v:number,r:number}
// A herd at its place. The timid ones know as well when they take fright, in metres along the course, and the way they go then.
export type Meadow={kind:Herd,x:number,v:number,alarm?:number,run?:{a:number,far:number}}
// Meadows where a herd can stand in sight of the track, on a side to which the ride is looking when it comes there,
// and with nothing planted between.
export function pastures(r:Relief,keep:Spot[]):Meadow[]{
 const own=herds[r.c.land!]??[]
 return planted('pastures',r,keep,keep,()=>chosen(r,keep).map(m=>({...m,kind:own.indexOf(m.kind)}))).map(m=>({...m,kind:own[m.kind]}))
}
function chosen(r:Relief,keep:Spot[]):Meadow[]{
 const {c}=r,own=herds[c.land!]??[],{f,r:river}=riverOf(c)!,q=rand(77123),R=c.route,out:Meadow[]=[],way=wayOf(r),p:[number,number,number]=[0,0,0],jumps=c.g.map(g=>way.nearest(g.p[0],g.p[1]))
 for(const kind of own)for(let h=0;h<kind.herds;h++){
  if(shy[kind.kind]){const m=crossing(r,kind,(h+.12)/kind.herds,(h+.88)/kind.herds,keep,jumps,out,q);if(m)out.push(m);continue}
  const least=28;let best:[number,number]|undefined,from=0,score=1e9
  for(let i=0;i<700;i++){
   const k=Math.floor(R.length*((h+.15+.7*q())/kind.herds)),a=q()*6.283,d=least+34*q(),x=R[k][0]+d*Math.cos(a),v=R[k][1]+d*Math.sin(a),e=r.near(x,v);if(e<least||keep.some(o=>Math.hypot(o.x-x,o.v-v)<o.r+13))continue
   const [s,t]=f.local(x,v);if(Math.abs(t-river.centre(s))<river.wide(s)+17)continue
   // Where he will be when they see him, not before a fence, and how far from the middle of his picture they stand then.
   const at=Math.max(40,e+9);let j=0;while(j<R.length-1&&(R[j][0]-x)**2+(R[j][1]-v)**2>at*at)j++;const m=way.metres[j];way.point(Math.max(0,m),0,p);const b=Math.atan2(v-p[1],x-p[0])-p[2],aside=Math.abs(Math.atan2(Math.sin(b),Math.cos(b)))
   const slope=Math.hypot(r.height(x+9,v)-r.height(x-9,v),r.height(x,v+9)-r.height(x,v-9))/18,up=r.height(x,v)-r.height(p[0],p[1]),
    w=4*crestBetween(r,p[0],p[1],x,v)+slope*5+Math.max(0,e-least-3)/14+(jumps.some(j=>j>m-10&&j<m+42)?3:0)+4*Math.max(0,aside-.42)+.12*Math.max(0,-up)+.2*q();if(w<score){score=w;best=[x,v];from=m}
  }
  if(!best)continue
  out.push({kind,x:best[0],v:best[1]});keep.push({x:best[0],v:best[1],r:13})
  // Nothing grows in his way of seeing them, from the time when they notice him until he has gone by.
  for(let m=0;m<=40;m+=11){way.point(from+m,0,p);const dx=best[0]-p[0],dv=best[1]-p[1],l=Math.hypot(dx,dv);for(let d=13;d<l-12;d+=6)keep.push({x:p[0]+dx/l*d,v:p[1]+dv/l*d,r:2.6})}
 }
 return out
}
// How much of what stands at the second place a crest between hides from a rider at the first, in metres.
const crestBetween=(r:Relief,x0:number,v0:number,x:number,v:number)=>{const y0=r.height(x0,v0),up=r.height(x,v)-y0;return [.3,.5,.65,.8,.9].reduce((m,u)=>Math.max(m,r.height(x0+(x-x0)*u,v0+(v-v0)*u)-y0-2.4-(up-1.9)*u),0)}
// Deer and sheep are there for the moment when they go. So the place, the point of the ride at which they take
// fright and the way they run are chosen together, by riding past every one of them: the best is a bend, where they
// stand beyond it and run along behind it, from one side of his picture to the other, near and in the open.
export const pace=8.2 // metres a second at which the ride comes on, jumps and turns counted in
export function watched(r:Relief,kind:Herd,x:number,v:number,alarm:number,run:{a:number,far:number}){
 const k=shy[kind.kind]!,way=wayOf(r),p:[number,number,number]=[0,0,0];let seen=0,size=0,left=1,right=-1,side=0,close=1e9
 for(let t=-1.6;t<7;t+=.4){
  way.point(alarm+pace*t,0,p);const s=gone(k,run.far,t-k.look-.3),dx=x+s*Math.cos(run.a)-p[0],dv=v+s*Math.sin(run.a)-p[1],d=Math.hypot(dx,dv),b=Math.atan2(dv,dx)-p[2],aside=Math.atan2(Math.sin(b),Math.cos(b));close=Math.min(close,d)
  if(Math.abs(aside)>.50||d>56)continue
  seen+=.4;if(t>k.look){size+=(Math.abs(aside)<.2?.16:.4)*Math.min(2.4,(27/d)**2);side+=.4*Math.abs(Math.sin(run.a-Math.atan2(dv,dx)));left=Math.min(left,aside);right=Math.max(right,aside)}
 }
 return {seen,size,sweep:Math.max(0,right-left),side:side/Math.max(1,seen),close}
}
function crossing(r:Relief,kind:Herd,from:number,to:number,keep:Spot[],jumps:number[],others:Meadow[],q:()=>number):Meadow|undefined{
 const {c}=r,{f,r:river,l}=riverOf(c)!,R=c.route,way=wayOf(r),k0=shy[kind.kind]!,sheep=kind.kind==='sheep',wide=sheep?5:5.5,off=wallAway(r),p:[number,number,number]=[0,0,0],[,az]=r.b.sun,sx=Math.sin(az*Math.PI/180),sv=Math.cos(az*Math.PI/180)
 const wet=(x:number,v:number,m:number)=>{const [s,t]=f.local(x,v);return l.strand===undefined?Math.abs(t-river.centre(s))<river.wide(s)+m:v>l.strand-30}
 // Outside the wall where there is one, and well clear of the ride everywhere.
 const known=new Map<number,boolean>(),beside=(x:number,v:number)=>{const k=Math.round(x/3)*8192+Math.round(v/3);let b=known.get(k);if(b===undefined)known.set(k,b=wallBeside(r,x,v));return b}
 const open=(x:number,v:number)=>{const e=r.near(x,v);return e>=12.6&&(!off||e>off+2.2||!beside(x,v))&&!wet(x,v,7)}
 const cloth=(x:number,v:number)=>[-wide,0,wide].every(o=>[-wide,0,wide].every(u=>open(x+o,v+u)))
 let best:Meadow|undefined,score=.4
 // First only places where he sees them for a long time. If there is none on this part of the course, a shorter look has to do.
 for(const [least,more] of [[4,0],[3.6,.22],[2.8,.1],[2.4,.2]]){if(best)break
  const u0=Math.max(.03,from-more),u1=Math.min(.95,to+more)
 for(let i=0;i<3000;i++){
  const n=Math.floor(R.length*(u0+(u1-u0)*q())),a=q()*6.283,d=15+17*q(),x=R[n][0]+d*Math.cos(a),v=R[n][1]+d*Math.sin(a),e=r.near(x,v);if(e<12.6+wide||keep.some(o=>Math.hypot(o.x-x,o.v-v)<o.r+wide+2)||!cloth(x,v))continue
  for(const near of [26,32,38,44]){
   if(near<e+4)continue
   let j=0;while(j<R.length-1&&(R[j][0]-x)**2+(R[j][1]-v)**2>near*near)j++;const alarm=way.metres[j];if(j>=R.length-20||jumps.some(m=>m>alarm-6&&m<alarm+24)||others.some(m=>Math.abs((m.alarm??-1e9)-alarm)<70))continue
   way.point(alarm,0,p);const px=p[0],pv=p[1],b=Math.atan2(v-pv,x-px)-p[2],aside=Math.atan2(Math.sin(b),Math.cos(b));if(Math.abs(aside)>.5)continue
   const hid=crestBetween(r,px,pv,x,v);if(hid>.5)continue
   // They never come towards him: across, or across and on.
   for(let o=-2.1;o<=2.11;o+=.3)for(const far of [k0.far,k0.far*.7,k0.far*.48]){
    const run={a:p[2]+o,far},w=watched(r,kind,x,v,alarm,run);if(w.seen<least||w.close<13)continue
    let ok=true,behind=0;for(let s=7;ok&&s<=far+8;s+=6)for(const u of [-wide+1,0,wide-1]){const ex=x+s*Math.cos(run.a)-u*Math.sin(run.a),ev=v+s*Math.sin(run.a)+u*Math.cos(run.a);if(!open(ex,ev)||keep.some(o=>o.r>9&&Math.hypot(o.x-ex,o.v-ev)<o.r-2)){ok=false;break}}
    if(!ok)continue
    for(const t of [.5,2,3.2]){way.point(alarm+pace*t,0,p);const g=gone(k0,far,t-k0.look),ex=x+g*Math.cos(run.a),ev=v+g*Math.sin(run.a);behind+=crestBetween(r,p[0],p[1],ex,ev);if(off&&Math.hypot(ex-p[0],ev-p[1])>off&&wallBeside(r,ex,ev))behind+=.5}
    way.point(alarm,0,p)
    const slope=Math.hypot(r.height(x+9,v)-r.height(x-9,v),r.height(x,v+9)-r.height(x,v-9))/18,lit=-((x-px)*sx+(v-pv)*sv)/near,
     g=1.7*Math.min(6,w.seen)+2.9*Math.min(7,w.size)+3.4*Math.min(.9,w.sweep)+5*w.side+.5*lit-1.4*behind-3*slope-2*hid+.2*q();if(g>score){score=g;best={kind,x,v,alarm,run}}
   }
  }
 }
 }
 if(!best)return
 keep.push({x:best.x,v:best.v,r:12})
 // They run over grass, not through trunks, and with grass behind them: a brown coat before a dark wood is not seen.
 const {a,far}=best.run!;for(let s=10;s<far+6;s+=9)keep.push({x:best.x+s*Math.cos(a),v:best.v+s*Math.sin(a),r:7})
 for(let t=-1;t<=5;t+=1){way.point(best.alarm!+pace*t,0,p);const s=gone(k0,far,t-k0.look),dx=best.x+s*Math.cos(a)-p[0],dv=best.v+s*Math.sin(a)-p[1],l=Math.hypot(dx,dv);for(let d=13;d<l-9;d+=6)keep.push({x:p[0]+dx/l*d,v:p[1]+dv/l*d,r:2.8});for(const d of [12,24])keep.push({x:p[0]+dx/l*(l+d),v:p[1]+dv/l*(l+d),r:7})}
 return best
}
// How far they go when a horse comes too near, how fast, and how long they look before they do.
const shy:Record<Herd['kind'],Shy|undefined>={cow:undefined,sheep:{far:38,pace:5.6,look:.35},deer:{far:78,pace:9.6,look:.45}}
type Shy={far:number,pace:number,look:number}
// Metres run after t seconds: they come to their pace within a second and pull up over the last quarter.
const gone=(k:Shy,far:number,t:number):number=>{if(t<=0)return 0;const on=.9,slow=far*.28,flat=far-slow-k.pace*on/2,t1=on+flat/k.pace,t2=2*slow/k.pace;return t<on?k.pace*t*t/(2*on):t<t1?k.pace*(t-on/2):t<t1+t2?far-slow+k.pace*(t-t1)*(1-(t-t1)/(2*t2)):far}
// Deer keep their distance and swing a little on their way: where one is after s metres, seen from where it stood.
const strayed=(run:{a:number},late:number,veer:number,s:number,to:[number,number])=>{const a=run.a+veer*.30,cs=Math.cos(a),sn=Math.sin(a),side=2.2*Math.sin(s*.075+late*5)*Math.min(1,s/12);to[0]=s*cs-side*sn;to[1]=s*sn+side*cs}
type Beast={x:number,z:number,turn:number,size:number,herd:number,graze:boolean,late:number,veer:number,buck:number,slot:[number,number]}
// How many of a hundred carry antlers: many in the rut, few in June, when they are short and in velvet.
const bucks:Record<string,number>={fallow:.34,stag:.34,whitetail:.12,sika:.18}
// Where the eye sits in each head.
const eyes={cow:[1.235,1.385,.135,.026],sheep:[.665,.945,.066,.017],deer:[.862,1.505,.058,.019]}
const ease=(x:number)=>{const u=Math.min(1,Math.max(0,x));return u*u*(3-2*u)}
// The material of one kind and the one for its shadow. name: a coat of the list above, or one of the caller's own with its
// words (own), and what else has to be done with the light (rim).
export function skinOf(kind:Herd['kind'],name:string,body:Body,clock:T.IUniform,own?:{fur:string,rim:string}){
 const fur=own?.fur??coats[name],uniforms={clock,rows:{value:body.table}},[ex,ey,ez,er]=eyes[kind].map(v=>v.toFixed(3)),
  posing=`attribute float part,open_;attribute vec4 row_,mix_,who_;uniform highp sampler2D rows;uniform float clock;
  vec3 facing(float w){vec2 e=vec2(floor(w/256.),mod(w,256.))/254.*2.-1.;vec3 n=vec3(e.x,1.-abs(e.x)-abs(e.y),e.y);if(n.y<0.)n.xz=(1.-abs(n.zx))*vec2(n.x<0.?-1.:1.,n.z<0.?-1.:1.);return n;}
  vec3 posed(out vec3 n){vec3 p=vec3(0.);n=vec3(0.);for(int k=0;k<4;k++){float w=mix_[k];if(w<.001)continue;vec4 t=texelFetch(rows,ivec2(gl_VertexID,int(row_[k]+.5)),0);p+=w*t.xyz;n+=w*facing(t.w);}n=normalize(n);
   // A doe has none: her antlers shrink to nothing inside her body.
   if(part>7.5&&who_.y<.5)p=vec3(0.,.6,0.);
   ${kind==='cow'?'if(position.x<-1.03)p.z+=(1.3-position.y)*.35*sin(clock*3.1+who_.x*40.)*smoothstep(-.2,.6,sin(clock*.7+who_.x*40.));':'if(part>6.5&&part<7.5)p.z+=(1.-who_.z)*.05*sin(clock*17.+who_.x*40.)*smoothstep(.90,.97,sin(clock*.9+who_.x*40.));'}return p;}\n`
 const mat=new T.MeshStandardMaterial({roughness:.86});mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms);s.vertexShader=posing+'varying vec3 body_;varying float part_,seed_,air_;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal;vec3 posed_=posed(objectNormal);').replace('#include <begin_vertex>','vec3 transformed=posed_;body_=position;part_=part;air_=open_;seed_=who_.x;')
  s.fragmentShader=`varying vec3 body_;varying float part_,seed_,air_;${noiseShader}\n`+s.fragmentShader.replace('#include <map_fragment>',`{vec3 at=body_,fur=vec3(.4);float part=floor(part_+.5),seed=seed_,under=step(-.665-(1.10-at.y)*.417,at.x);if(part>7.5)part=4.;${fur}
    float hair=noise(vec2(at.x*60.+at.z*90.,at.y*26.))*.6+noise(vec2(at.x*140.+at.z*180.,at.y*70.))*.4;diffuseColor.rgb=fur*(.80+.40*hair)*(.86+.28*fract(seed*7.31));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.006),smoothstep(${er}*1.25,${er}*.8,length(vec3(at.xy-vec2(${ex},${ey}),(abs(at.z)-${ez})*.6)))*step(part,1.5));}`)
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.55;')
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=.30+.70*air_;reflectedLight.indirectSpecular*=air_*.7;reflectedLight.directDiffuse*=.72+.28*air_;'+(own?.rim??''))}
 mat.customProgramCacheKey=()=>'herd-'+name
 const shade=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});shade.onBeforeCompile=s=>{Object.assign(s.uniforms,uniforms);s.vertexShader=posing+s.vertexShader.replace('#include <begin_vertex>','vec3 lay_;vec3 transformed=posed(lay_);')};shade.customProgramCacheKey=()=>'herd-shade-'+kind
 return {mat,shade}
}
export function wildLife(root:T.Object3D,r:Relief,meadows:readonly Meadow[],key:T.Vector3,fill:number,clock:T.IUniform,low:boolean){
 const {c}=r,q=rand(90211),levels:{kind:Herd['kind'],body:Body,mesh:{o:T.InstancedMesh,rows:ReturnType<typeof ranked>}[],all:Beast[],still:T.Matrix4[]}[]=[],left=meadows.map(()=>Infinity),way=wayOf(r),
  // Metres along the course at which he comes too near, and the way they take then.
  alarm=meadows.map(m=>m.alarm??Infinity),out=meadows.map(m=>m.run)

 // They stand behind the wall or the rails of the place, on the side to which they will go.
 const off=wallAway(r),inside=(x:number,v:number,least:number)=>{const e=r.near(x,v);return e<least||!!off&&e<off+1.6&&wallBeside(r,x,v)}
 const Y=new T.Vector3(0,1,0),n_=new T.Vector3(),P=new T.Vector3(),S=new T.Vector3(),Q=new T.Quaternion(),Q2=new T.Quaternion(),to:[number,number]=[0,0]
 const pose=(x:number,z:number,turn:number,s:number,out:T.Matrix4)=>{const v=-z,y=r.height(x,v),dx=(r.height(x+.8,v)-r.height(x-.8,v))/1.6,dz=(r.height(x,v-.8)-r.height(x,v+.8))/1.6;Q.setFromAxisAngle(Y,turn).premultiply(Q2.setFromUnitVectors(Y,n_.set(-dx*.8,1,-dz*.8).normalize()));return out.compose(P.set(x,y-.02,z),Q,S.set(s,s,s))}
 if(shapes)for(const kind of new Set(meadows.map(m=>m.kind))){
  const all:Beast[]=[]
  meadows.forEach((m,herd)=>{if(m.kind!==kind)return;const n=Math.round(kind.n*(low?.6:1)),lead=q()*6.283;for(let i=0;i<n;i++)for(let k=0;k<6;k++){
   const a=q()*6.283,d=1.4+(kind.kind==='cow'?11.5:kind.kind==='deer'?4.8:4.6)*Math.sqrt(q()),x=m.x+d*Math.cos(a)*1.25,v=m.v+d*Math.sin(a);if(inside(x,v,kind.kind==='cow'?19:12.4)||all.some(s=>Math.hypot(s.x-x,s.z+v)<(kind.kind==='cow'?2.6:1.3)))continue
   // Each of them must be able to go its own way without crossing the ride or a wall.
   const late=q(),veer=(q()-.5)*.7;if(m.run&&kind.kind==='deer'){let free=true;for(let s=0;free&&s<=m.run.far*(.86+.28*late)+2;s+=3){strayed(m.run,late,veer,s,to);free=!inside(x+to[0],v+to[1],12.4)}if(!free)continue}
   all.push({x,z:-v,turn:q()<.6?lead+(q()-.5)*1.1:q()*6.283,size:kind.size*(.88+.2*q()),herd,graze:q()<.68,late,veer,buck:Number(q()<(bucks[kind.coat]??1)),slot:[0,0]});break
  }})
  if(!all.length)continue
  // Their places in the crowd when sheep run together: close, in no order.
  const seats=meadows.map(()=>0);for(const o of all){const i=seats[o.herd]++,a=i*2.4+.5*o.late,d=1.0*Math.sqrt(i+.4)*(.9+.3*o.late);o.slot=[d*Math.cos(a)*1.25,d*Math.sin(a)]}
  const body=shapes.get(kind.kind)!,{mat,shade}=skinOf(kind.kind,kind.coat,body,clock)
  // The third form is for those that are hardly taller than twenty pixels, the last one only throws the shadow.
  const palmed=kind.coat==='fallow'&&!!body.form.fallow0,forms=palmed?[body.form.fallow0,body.form.fallow1,body.form.fallow2]:body.size,mesh=(low?[forms[1]]:forms).map((from,j)=>{
   const g=new T.BufferGeometry();for(const [n,a] of Object.entries(from.attributes))g.setAttribute(n,a);g.setIndex(from.index)
   for(const n of ['row_','mix_','who_']){const a=new T.InstancedBufferAttribute(new Float32Array(4*all.length),4);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a)}
   const o=new T.InstancedMesh(g,mat,all.length);o.name='Herd';o.castShadow=!low;o.receiveShadow=true;o.customDepthMaterial=shade;o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.count=0;o.visible=false;root.add(o)
   const rows=ranked(o,['row_','mix_','who_'].map(n=>g.getAttribute(n) as T.InstancedBufferAttribute),2.5*kind.size);if(!low&&(palmed||!j))plainShade(o,(palmed&&j?body.form.fallow3:forms[1]).index!);shadeFirst(o);return {o,rows}})
  levels.push({kind:kind.kind,body,mesh,all,still:all.map(a=>pose(a.x,a.z,a.turn,a.size,new T.Matrix4()))})
 }
 birds(root,r,key,fill,clock,low)
 const m4=new T.Matrix4(),rider=new T.Vector3(1e9,0,0),row4=new T.Vector4(),mix4=new T.Vector4();let tick=0,before=Infinity
 const parts=(row:Record<string,number>,list:[string,number][])=>{row4.set(0,0,0,0);mix4.set(0,0,0,0);let sum=0;const some=list.filter(l=>l[1]>.001).sort((a,b)=>b[1]-a[1]).slice(0,4);for(const l of some)sum+=l[1];some.forEach(([n,w],k)=>{row4.setComponent(k,row[n]);mix4.setComponent(k,w/sum)})}
 const stride=(name:string,steps:number,f:number,w:number):[string,number][]=>{const g=((f%1)+1)%1*steps,i=Math.floor(g)%steps,u=g-Math.floor(g);return [[name+i,w*(1-u)],[name+(i+1)%steps,w*u]]}
 // Where one of them is t seconds after the alarm.
 const place=(o:Beast,k:Shy,run:{a:number,far:number},kind:Herd['kind'],t:number,to:[number,number])=>{
  const m=meadows[o.herd],v=-o.z
  if(kind==='deer'){strayed(run,o.late,o.veer,gone(k,run.far*(.86+.28*o.late),t),to);to[0]+=o.x;to[1]+=v;return}
  // Sheep run together first and then go as one.
  const s=gone(k,run.far,t),w=Math.min(1,Math.max(0,t)/2.4),e=w*w*(3-2*w)
  to[0]=o.x+(m.x+o.slot[0]-o.x)*e+s*Math.cos(run.a);to[1]=v+(m.v+o.slot[1]-v)*e+s*Math.sin(run.a)
 }
 const here:[number,number]=[0,0],next:[number,number]=[0,0]
 return {
  // Every head comes up when he is near. Sheep crowd together and trot off, deer go in long bounds, cattle look.
  meet(s:Float32Array){
   way.follow(s);rider.set(s[1],0,-s[2]);const jumped=!(s[0]>=before&&s[0]-before<=120);before=tick=s[0]
   meadows.forEach((m,i)=>{if(!shy[m.kind.kind]||!out[i])return;const over=way.at-alarm[i]
    // Whoever joins in the middle of a ride finds them as far away as they would be by now.
    if(over<0)left[i]=Infinity;else if(left[i]===Infinity||jumped)left[i]=over<1.5?tick:tick-over/9*120})},
  roam(eye:T.Vector3){
   const now=clock.value as number
   for(const {kind,body,mesh,all,still} of levels){const k=shy[kind];for(const m of mesh)m.rows.begin();all.forEach((o,i)=>{
    const flee=out[o.herd],since=left[o.herd]===Infinity||!k||!flee?-1:(tick-left[o.herd])/120-.6*o.late,t=k?since-k.look:-1;let at=still[i],pace=0,total=0,turn=o.turn
    if(k&&flee&&t>0){
     place(o,k,flee,kind,t,here);place(o,k,flee,kind,t+.12,next);const dx=next[0]-here[0],dv=next[1]-here[1];pace=Math.hypot(dx,dv)/.12
     // The way each of them has made itself, or its feet would slide while they crowd together.
     total=gone(k,flee.far*(kind==='sheep'?1:.86+.28*o.late),t)+(kind==='sheep'?Math.hypot(meadows[o.herd].x+o.slot[0]-o.x,meadows[o.herd].v+o.slot[1]+o.z)*ease(t/2.4)*.6:0)
     let e=(pace>.25?Math.atan2(dv,dx):flee.a+o.veer)-o.turn;e=Math.atan2(Math.sin(e),Math.cos(e));turn=o.turn+e*ease(t/.6);at=pose(here[0],-here[1],turn,o.size,m4)}
    const e=at.elements,x=e[12],z=e[14],far=Math.hypot(x-eye.x,e[13]-eye.y,z-eye.z);if(far>(low?260:520))return
    // Heads: down in the grass and slowly to and fro, up when he comes, and after him with the eyes.
    const seed=o.late*97.3%1,sway=ease(.5+1.1*Math.sin(now*(.10+.06*seed)+seed*40)),rx=rider.x-x,rz=rider.z-z,d=Math.hypot(rx,rz),near=k?ease(since/.45):ease((48+14*seed-d)/9),idle=ease((Math.sin(now*(.07+.05*o.late)+seed*51)-(o.graze?.72:-.45))/.2),up=Math.max(near,idle)
    const cs=Math.cos(turn),sn=Math.sin(turn),a=Math.atan2(rx*sn+rz*cs,rx*cs-rz*sn),to=Math.max(-1,Math.min(1,a/1.15))*ease((Math.PI-Math.abs(a))/.7)*near+(1-near)*.7*Math.sin(now*.23+seed*30),west=Math.max(0,-to),east=Math.max(0,to),head=(w:number):[string,number][]=>[['up',w*(1-west-east)],['west',w*west],['east',w*east]]
    if(pace>.25){
     const top=k!.pace,fast=ease((pace-top*.36)/(top*.2)),trot=ease((pace-.25)/(top*.14))*(1-fast)
     parts(body.poses,[...stride('run',10,total/(body.run!*o.size)+o.late,fast),...stride('trot',8,total/(body.trot!*o.size)+o.late,trot),...(fast+trot<.999?head(1-fast-trot):[])])
    }else if(up<.5)parts(body.poses,[['left',(1-2*up)*(1-sway)],['right',(1-2*up)*sway],['half',2*up]])
    else parts(body.poses,[['half',2-2*up],...head(2*up-1)])
    const {o:body_,rows}=mesh[low||far<40?0:far<115?1:mesh.length-1],g=body_.geometry.attributes,c=rows.row(x,e[13],z,far<shadowReach);body_.setMatrixAt(c,at);(g.row_ as T.InstancedBufferAttribute).setXYZW(c,row4.x,row4.y,row4.z,row4.w);(g.mix_ as T.InstancedBufferAttribute).setXYZW(c,mix4.x,mix4.y,mix4.z,mix4.w);(g.who_ as T.InstancedBufferAttribute).setXYZW(c,seed,o.buck,Math.min(1,pace/2),0)
   });for(const m of mesh)m.rows.end()}
  }}
}
function birds(root:T.Object3D,r:Relief,key:T.Vector3,fill:number,clock:T.IUniform,low:boolean){
 const {c}=r,own=flocks[c.land!];if(!own)return
 const q=rand(4409),A:number[]=[],B:number[]=[],C:number[]=[],D:number[]=[],E:number[]=[],col=new T.Color()
 for(const k of own)for(let g=0;g<k.groups;g++){
  const p=c.route[Math.floor(c.route.length*((g+.2+.6*q())/k.groups))],a=q()*6.283,x=p[0]+k.near*Math.cos(a),v=p[1]+k.near*Math.sin(a),R0=k.wide[0]+(k.wide[1]-k.wide[0])*q(),h0=k.high[0]+(k.high[1]-k.high[0])*q(),t0=q()*6.283,way=q()<.5?-1:1,ground=Math.max(0,r.height(x,v)),n=low?Math.ceil(k.n*.6):k.n
  for(let i=0;i<n;i++){
   const wing=k.vee?(i%2?-1:1)*Math.ceil(i/2):0,R=k.vee?R0+wing*k.span*1.15:Math.max(3,R0+(q()-.5)*R0*.9),t=k.vee?t0-way*Math.abs(wing)*k.span*1.25/R0+(q()-.5)*.004:q()*6.283,h=k.vee?h0+.5*(q()-.5):h0+(q()-.5)*h0*.7
   A.push(x+(k.vee?0:(q()-.5)*14),ground+h,-v+(k.vee?0:(q()-.5)*14),R);B.push(way*k.speed/(k.vee?R0:R)*(k.vee?1:.8+.4*q()),t,k.span*(.88+.24*q()),k.beat);C.push(k.glide,q(),k.vee?.2:1,0)
   col.setHex(k.back);D.push(col.r,col.g,col.b);col.setHex(k.tip);E.push(col.r,col.g,col.b);col.setHex(k.belly);C[C.length-1]=col.g
  }
 }
 // Half a span each side: body, tail and two-part wings.
 const p=[[.30,0,0],[.12,.045,.045],[.12,-.05,.045],[-.18,.03,.04],[-.18,-.03,.04],[-.30,0,0],[-.47,.004,.085],[-.45,.004,0]],v:number[]=[],w:number[]=[],f:number[][]=[[0,1,2],[1,3,2],[3,4,2],[3,5,4],[5,6,7],[7,6,3]]
 for(const s of [1,-1]){for(const t of f)for(const j of s>0?t:[t[0],t[2],t[1]]){const [a,b,d]=p[j];v.push(a,b,d*s);w.push(0)}
  const u=[[.13,.02,.04],[-.09,.02,.04],[.17,.02,.26],[-.05,.02,.26],[.055,.02,.50],[-.02,.02,.44]];for(const t of [[0,2,1],[1,2,3],[2,4,3],[3,4,5]])for(const j of s>0?t:[t[0],t[2],t[1]]){const [a,b,d]=u[j];v.push(a,b,d*s);w.push(d*2)}}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('wing',new T.Float32BufferAttribute(w,1));const put=(n:string,a:number[],k:number)=>g.setAttribute(n,new T.InstancedBufferAttribute(new Float32Array(a),k));put('ring',A,4);put('fly',B,4);put('way',C,4);put('back',D,3);put('tips',E,3);g.instanceCount=A.length/4
 const m=new T.ShaderMaterial({name:'Birds',side:T.DoubleSide,uniforms:{clock,key:{value:key},fill:{value:fill}},vertexShader:`attribute float wing;attribute vec4 ring,fly,way;attribute vec3 back,tips;uniform float clock;varying vec3 tone_,at_;varying float under_;
   void main(){
    float a=fly.y+clock*fly.x,wob=way.z,s=sign(fly.x),R=ring.w*(1.+.22*wob*sin(a*2.3+way.y*20.)),beat=clock*fly.w+way.y*40.;float on=smoothstep(way.x-.25,way.x+.05,.5+.5*sin(clock*.55+way.y*31.));if(way.x>.9)on=0.;
    vec3 fwd=vec3(-sin(a)*s,0.,cos(a)*s),up=vec3(0.,1.,0.),out_=vec3(cos(a),0.,sin(a));vec3 c=ring.xyz+out_*R+up*(wob*(ring.y*.02+1.6)*sin(a*1.7+way.y*50.)-.05*fly.z*sin(beat)*on);
    float bank=.42*wob*(way.x>.9?.6:1.);vec3 side=normalize(cross(fwd,up));float w=abs(position.z)*2.,flap=mix(.10,.62*sin(beat),on),tip=mix(.12,.55*sin(beat-.9),on);
    vec3 q=position*fly.z;q.y+=fly.z*.5*(flap*w+(w>.5?(w-.5)*tip*1.3:0.));q.z*=mix(1.,cos(flap*.9),step(.05,wing));float lean=dot(side,out_)>0.?bank:-bank;
    vec3 sd=side*cos(lean)-up*sin(lean),u2=up*cos(lean)+side*sin(lean);vec3 p=c+fwd*q.x+u2*q.y+sd*q.z;
    tone_=mix(back,tips,smoothstep(.62,.80,wing));tone_=mix(tone_,vec3(way.w)*mix(vec3(1.),back/max(.02,max(back.r,max(back.g,back.b))),.5),wing<.02&&position.y<0.?.9:0.);at_=p;under_=way.w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec3 tone_,at_;varying float under_;uniform vec3 key;uniform float fill;void main(){vec3 n=normalize(cross(dFdx(at_),dFdy(at_)));float l=.35+.65*abs(n.y);vec3 c=tone_*.3183*(key*l*.8+fill*1.1);gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
   }`})
 m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Birds';g.boundingSphere=new T.Sphere();for(let i=0;i<A.length;i+=4){const at=new T.Sphere(new T.Vector3(A[i],A[i+1],A[i+2]),A[i+3]*1.3+4);if(i)g.boundingSphere.union(at);else g.boundingSphere.copy(at)}root.add(o)
}
