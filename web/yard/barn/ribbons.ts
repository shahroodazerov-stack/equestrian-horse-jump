// Rosettes of satin on the post beside the door, six at most, the newest on top.
// Two pleated rings, a button with the place, two tails with the town and the
// year in gold, and a pin through the back of it. All that hang are one piece of
// cloth, and the draught moves each of them by itself. A new one lies on the
// ledge of the door until somebody hangs it.
import * as T from 'three'
import {rand,clip,mix} from '../../mesh'
import {ease} from '../loose'
import type {Box} from './door'
import type {Rosette,Satin} from '../won'

type P=[number,number,number]
// Dyed satin as it is on a bolt, in linear light.
const dye:Record<Exclude<Satin,'blue and yellow'>,P>={red:[.215,.0055,.0085],blue:[.0075,.024,.150],yellow:[.470,.225,.010],white:[.470,.455,.415],green:[.0065,.072,.021],pink:[.420,.095,.155],orange:[.430,.080,.006],gold:[.300,.155,.026],silver:[.215,.222,.235],brown:[.062,.024,.009]}
export type Pair=[P,P]
export const satin=(s:Satin):Pair=>s==='blue and yellow'?[dye.blue,dye.yellow]:[dye[s],s==='white'?dye.silver:dye.white]
// Where the pins go in, in the frame of the box: along the post, over and under
// the iron hook, each a bit out of line.
const nails:readonly {x:number,y:number,turn:number}[]=[{x:.676,y:2.005,turn:.05},{x:.684,y:1.815,turn:-.07},{x:.673,y:1.455,turn:.09},{x:.682,y:1.270,turn:-.04},{x:.677,y:1.085,turn:-.09},{x:.683,y:.905,turn:.06}]
// The tails of one hang over the head of the next, so each stands a little
// farther off the post than the one above it. The hook lies between them.
const post=(i:number)=>.0585+.0135*(i<2?i:i-2),ledge:P=[.395,1.2320,.012]
export const spots=nails.length
const cell=128,tall=620,size_=1.17                                        // of the sheet with the writing, for each rosette
// Each has a strip of the sheet: the button above, below it the tail, and a
// white corner for the plain cloth.
function written(all:readonly Rosette[],k:number){
 const c=document.createElement('canvas');c.width=cell*Math.max(1,all.length)*k;c.height=tall*k;const x=c.getContext('2d')!;x.scale(k,k);x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height)
 all.forEach((r,i)=>{
  const left=i*cell,pale=r.satin==='white'||r.satin==='yellow'||r.satin==='silver'||r.satin==='gold'
  // White satin over card, a ring of gold printed on it, and the number.
  x.fillStyle='#e9e4d6';x.fillRect(left,0,cell,cell);x.strokeStyle='#a87a24';x.lineWidth=2.5;x.beginPath();x.arc(left+64,64,52,0,7);x.stroke();x.lineWidth=1;x.beginPath();x.arc(left+64,64,47,0,7);x.stroke()
  x.fillStyle='#8a5f14';x.textAlign='center';x.textBaseline='alphabetic';x.font='800 74px "Archivo Variable",Archivo,Arial,sans-serif';x.fillText(String(r.place),left+64,90)
  // Printed along the tail, from the button down.
  x.save();x.translate(left+42,cell+100);x.rotate(Math.PI/2);x.textAlign='left';x.textBaseline='middle';x.fillStyle=pale?'#16264f':'#f1cf78'
  const line=r.town.toUpperCase()+'  '+r.year;let size=46;do{x.font=`700 ${size}px "Archivo Variable",Archivo,Arial,sans-serif`;size-=2}while(x.measureText(line).width>358&&size>16)
  x.fillText(line,0,1);x.restore()
 })
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
type Sheet={p:number[],n:number[],c:number[],uv:number[],hang:number[],pin:number[]}
// One rosette, built round its own pin at nought. `hang` is how far down the
// tail a point is, and the button and the rings are nought.
function sew(r:Rosette,i:number,many:number):Sheet{
 const out:Sheet={p:[],n:[],c:[],uv:[],hang:[],pin:[]},wild=rand(977+31*r.at+7*r.place+i),[main,second]=satin(r.satin),blank:[number,number]=[(i*cell+118)/(cell*many),1-(tall-12)/tall]
 const grid=(rows:number,cols:number,at:(u:number,v:number)=>P,tint:(u:number,v:number)=>P,hang:(v:number)=>number,uv?:(u:number,v:number)=>[number,number])=>{
  const g=new T.PlaneGeometry(1,1,cols,rows),p=g.getAttribute('position');for(let k=0;k<p.count;k++)p.setXYZ(k,...at((k%(cols+1))/cols,Math.floor(k/(cols+1))/rows))
  g.computeVertexNormals();const q=g.getIndex()!,n=g.getAttribute('normal')
  for(let k=0;k<q.count;k++){const j=q.getX(k),u=(j%(cols+1))/cols,v=Math.floor(j/(cols+1))/rows;out.p.push(p.getX(j),p.getY(j),p.getZ(j));out.n.push(n.getX(j),n.getY(j),n.getZ(j));out.c.push(...tint(u,v));out.uv.push(...(uv?uv(u,v):blank));out.hang.push(hang(v))}
  g.dispose()
 }
 const times=(c:P,k:number):P=>[c[0]*k,c[1]*k,c[2]*k]
 // Box pleats: each fold lies flat on the next, stands up at its edge, and none
 // is as wide as its neighbour. The outer edge is cut straight and stands a
 // little off the post.
 const ring=(inner:number,outer:number,pleats:number,z:number,colour:P)=>{
  const wide=Array.from({length:pleats},()=>.78+.44*wild()),sum=wide.reduce((a,b)=>a+b,0),start:number[]=[];let s=0;for(const w of wide){start.push(s/sum);s+=w}start.push(1);const lift=wide.map(()=>.7+.6*wild())
  const steps=5,place=(u:number):[number,number,number]=>{const q=u*pleats,k=Math.min(pleats-1,Math.floor(q+1e-6)),f=clip(q-k);return [k,f,mix(start[k],start[k+1],f<.8?f*1.32:1.056-(f-.8)*.28)]}
  grid(5,pleats*steps,(u,v)=>{const [k,f,a]=place(u),R=mix(inner,outer,v)*(1+.012*Math.sin(Math.PI*f)*v),t=a*2*Math.PI;return [R*Math.sin(t),R*Math.cos(t),z+(.0008+.0060*v)*(f<.8?f/.8:1-(f-.8)/.2)*lift[k]+.0040*Math.sin(Math.PI*v*.8)-.0030*v]},
   (u,v)=>{const [,f]=place(u);return times(colour,(.20+.80*clip(f<.8?.35+f*.9:.15))*(.42+.58*clip(v*1.5)))},()=>0)
 }
 const tail=(width:number,long:number,lean:number,z:number,colour:P,text:boolean)=>{
  const curl=.003+.005*wild(),turn=2*wild(),cut=wild()<.5
  grid(26,6,(u,v)=>{
   // Cut to a swallow's tail or straight across the bias, as the maker likes.
   const x=(u-.5)*width*(1+.06*v),end=cut?.013*(1-Math.abs(2*u-1)):.014*u,y=-.010-v*(long-end*v**8),wave=curl*Math.sin(v*5.4+turn)*v+.0014*Math.cos(Math.PI*2*(u-.5))+.010*v*v
   return [x*Math.cos(lean)-y*Math.sin(lean),x*Math.sin(lean)+y*Math.cos(lean),z+wave]
  },(u,v)=>times(colour,(.55+.45*clip(v*4-.6))*(1-.16*Math.abs(2*u-1)**8)),v=>v,text?(u,v)=>[(i*cell+4+76*u)/(cell*many),1-(cell+4+(tall-cell-8)*v)/tall]:undefined)
 }
 // A bigger show has longer tails and a third one between them.
 const k=r.level>3?1.10:1
 if(r.level>3)tail(.022,.168*k,.02,.003,second,false)
 tail(.028,.150*k,.17,.0055,main,false);tail(.028,.158*k,-.10,.0080,main,true)
 ring(.017,.060*k,27,.0125,main);ring(.015,.0425*k,21,.0185,second)
 // The button: covered card, a little round, with its seam turned under.
 grid(5,40,(u,v)=>{const t=u*2*Math.PI,R=.0232*(1-v);return [R*Math.sin(t),R*Math.cos(t),.0225+.0030*Math.sqrt(Math.max(0,1-(1-v)**4))]},(_u,v)=>times([.86,.86,.86],v<.05?.35:1),()=>0,(u,v)=>{const t=u*2*Math.PI,R=(1-v)*.5;return [(i*cell+64+cell*R*Math.sin(t)*.98)/(cell*many),1-(64-cell*R*Math.cos(t)*.98)/tall]})
 return out
}
export type Ribbons=ReturnType<typeof ribbons>
// `fresh` of them, the first in the list, lie on the ledge.
export function ribbons(b:Box,list:readonly Rosette[],fresh:number,low=false){
 const root=new T.Group(),all=list.slice(0,spots),own:{dispose():void}[]=[],tick={value:0};root.name='rosettes';b.root.add(root)
 fresh=Math.min(fresh,all.length)
 const map=all.length?written(all,low?1:2):undefined;if(map)own.push(map)
 const cloth=new T.MeshPhysicalMaterial({vertexColors:true,map:map??null,side:T.DoubleSide,roughness:.36,sheen:.16,sheenRoughness:.30,sheenColor:new T.Color(.5,.5,.5)});own.push(cloth)
 // Pleats throw no shadow on themselves: for the sun the cloth lies a finger deeper.
 const deeper=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});deeper.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.z-=.013;')};own.push(deeper)
 // Each swings on its own pin, and the ends of the tails come after.
 cloth.onBeforeCompile=s=>{s.uniforms.tick=tick;s.vertexShader='attribute float hang;attribute vec3 pin;uniform float tick;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {float gust=.5+.5*sin(tick*.23+pin.y*.6),k=hang*hang,a=.020*gust*sin(tick*.93+pin.z)+.045*k*gust*sin(tick*.93+pin.z-1.1);vec2 q=transformed.xy-pin.xy;
   transformed.x+=-a*q.y;transformed.y+=a*q.x;transformed.z+=k*(.004+.0075*gust*(1.+sin(tick*1.27+pin.z*1.7)));}`)}
 cloth.customProgramCacheKey=()=>'yard-rosettes'
 const shape=(parts:{s:Sheet,at:P,turn:number,phase:number}[])=>{
  const g=new T.BufferGeometry(),p:number[]=[],n:number[]=[],pin:number[]=[]
  for(const {s,at,turn,phase} of parts){const c=Math.cos(turn),d=Math.sin(turn);for(let i=0;i<s.p.length;i+=3){const [x,y,z]=[s.p[i],s.p[i+1],s.p[i+2]];p.push((x*c-y*d)*size_+at[0],(x*d+y*c)*size_+at[1],z*size_+at[2]);n.push(s.n[i]*c-s.n[i+1]*d,s.n[i]*d+s.n[i+1]*c,s.n[i+2]);pin.push(at[0],at[1],phase)}}
  const put=(k:string,a:number[],size:number)=>g.setAttribute(k,new T.BufferAttribute(new Float32Array(a),size))
  put('position',p,3);put('normal',n,3);put('pin',pin,3);put('color',parts.flatMap(q=>q.s.c),3);put('uv',parts.flatMap(q=>q.s.uv),2);put('hang',parts.flatMap(q=>q.s.hang),1);own.push(g)
  const m=new T.Mesh(g,cloth);m.castShadow=m.receiveShadow=true;m.customDepthMaterial=deeper;return m
 }
 const sewn=all.map((r,i)=>sew(r,i,all.length)),there=sewn.slice(fresh).map((s,j)=>{const q=nails[j+fresh];return {s,at:[q.x,q.y,post(j+fresh)] as P,turn:q.turn,phase:1.7*(j+fresh)}})
 if(there.length)root.add(shape(there))
 // Those on the ledge lean against the post with their tails over the edge.
 const lying=sewn.slice(0,fresh).map((s,i)=>{const g=new T.Group();g.add(shape([{s,at:[0,0,0],turn:0,phase:1.7*i}]));root.add(g);return {g,went:-1,i}})
 const from=(i:number):{p:P,r:P}=>({p:[ledge[0]-.105*i,ledge[1]+.048,ledge[2]+.004*i],r:[-.42,.10-.16*i,.30-.55*i]}),q0=new T.Quaternion(),q1=new T.Quaternion(),e=new T.Euler()
 let up=0,asked=false,began=-1,t=0,hit=0,lips=0
 const long=.95,apart=.42
 function lay(){
  for(const q of lying){
   const a=from(q.i),n=nails[q.i],s=began<0?0:clip((t-began-q.i*apart)/long),u=ease(s),lift=.030*up*(q.i===0?1:.4)
   // Off the ledge, towards you, and in to the post. The last centimetre is the pin.
   const near=Math.sin(Math.PI*Math.min(1,s*1.08))*.16,press=s>.86?(1-(s-.86)/.14)*.020:.020*clip(s*4)
   q.g.position.set(mix(a.p[0],n.x,u),mix(a.p[1],n.y,u)+lift*(1-u),mix(a.p[2],post(q.i),u)+Math.max(0,near)+press+.012*lift/.03*(1-u))
   q0.setFromEuler(e.set(a.r[0]+.25*up*(1-u)-.16*lips*(1-u),a.r[1]+.10*lips*Math.sin(t*5.3)*(1-u),a.r[2]+(q.i?.05:.20)*lips*Math.sin(t*7.9)*(1-u)));const swing=s>=1?.16*Math.exp(-2.6*(t-began-q.i*apart-long))*Math.sin(11*(t-began-q.i*apart-long)):-.20*Math.sin(Math.PI*u);q1.setFromEuler(e.set(0,0,n.turn+swing));q.g.quaternion.copy(q0).slerp(q1,u)
  }
 }
 lay()
 return {
  root,get fresh(){return began<0?fresh:0},get hung(){return began>=0&&t-began>long+apart*(fresh-1)},
  // The place of the first one that is not up yet, for the button and for the horse.
  get middle(){const g=lying[0]?.g;return g?b.root.localToWorld(g.position.clone()):undefined},half:[.10,.11] as [number,number],
  // Where the newest is: on its nail, or on the ledge if nothing hangs yet.
  get newest(){const q=nails[fresh&&began<0&&fresh<all.length?fresh:0];return all.length?b.root.localToWorld(all.length===fresh&&began<0?new T.Vector3(ledge[0],ledge[1]+.05,ledge[2]):new T.Vector3(q.x,q.y,post(0)+.02)):undefined},
  // One presses, and it goes up. True for each pin that has just gone in.
  // After so many seconds, for whoever has to take a step up first.
  hang(after=0){if(began<0&&fresh)began=t+after},want(on:boolean){asked=on},
  // A muzzle is at it, from 0 to 1.
  tried(k:number){lips=began<0?k:0},
  step(dt:number){
   t+=dt;tick.value=t;up=clip(up+(asked&&began<0?dt:-dt)/.16);if(lying.length)lay()
   const done=began<0?0:lying.filter(q=>t-began-q.i*apart>=long*.95).length,now=done>hit;hit=done;return now
  },
  dispose(){root.removeFromParent();for(const o of own)o.dispose()}
 }
}
// One by itself, round its own pin at nought and looking along +z: on the headcollar, on the way home.
export function ribbon(r:Rosette,low=false){
 const s=sew(r,0,1),map=written([r],low?1:2),g=new T.BufferGeometry(),put=(k:string,a:number[],size:number,by=1)=>g.setAttribute(k,new T.BufferAttribute(new Float32Array(by===1?a:a.map(x=>x*by)),size))
 put('position',s.p,3,size_);put('normal',s.n,3);put('color',s.c,3);put('uv',s.uv,2)
 const cloth=new T.MeshPhysicalMaterial({vertexColors:true,map,side:T.DoubleSide,roughness:.36,sheen:.16,sheenRoughness:.30,sheenColor:new T.Color(.5,.5,.5)}),mesh=new T.Mesh(g,cloth);mesh.name='rosette';mesh.castShadow=mesh.receiveShadow=true
 return {mesh,dispose(){map.dispose();g.dispose();cloth.dispose()}}
}
