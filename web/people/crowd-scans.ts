// People who were scanned: eight men and women from life, with the folds of their own clothes and their own faces.
// They work in the ring and sit where a rider comes past close by. They have the skeleton of the public
// (crowd-pack.ts), so they take their bearing, their acting and their row of the stage from there. Only the skin is
// another one, and that is one more draw for all of them together. Models: docs/assets.md. Made by
// tools/assets/people/scans.py and scans.mjs.
// Behind them comes the public: forty-odd people in photographed clothes, plainer in shape and half as sharp, who fill
// the seats round the rider (crowd-public.ts). They are a second book with a picture of their own, and one more draw.
import * as T from 'three'
import {packed} from '../view/packed'
import {only,picture} from '../view/textures'
import {Company,order} from './crowd-company'
import {at as hatAt,line} from './crowd-hats'
import {crowdLight,crowdLit} from './crowd-light'
import {fitArms} from './crowd-reach'
import {bones,carrier} from './crowd-pack'

const {max,min,hypot,abs,sin,cos,PI}=Math
export const scanNames=['eric','carla','claudia','sophia','nathan','manuel','kana','shorts'] as const
export type ScanName=(typeof scanNames)[number]|`${'f'|'m'|'p'|'w'|'b'|'g'|'k'|'s'}${0|1|2}${number}`
// What they can have on or in the hand. Each is made to the measure of whoever wears it.
export const wearable=['cap','glasses','headset','badge','radio','phone','film','cup'] as const
export type Wear=(typeof wearable)[number]
type V3=[number,number,number]
type Row={name:ScanName,light:[number,number,number],top?:number,legs?:number,joints:number[],crown:[number,number,number,number],eyes:[number,number,number,number],nod:number,tall:number,corners:number,shape:[number,number][],levels:[number,number][]}
type Scan=Row&{book:0|1,layer:number,position:Int16Array,slope:Int8Array,uv:Uint16Array,limb:Uint8Array,pull:Uint8Array,index:Uint16Array[]}
// The bearing of somebody of the public on the body of a scan. `bind` is where the joints lie in the scan as it was
// taken, `fit` turns each part of it to where it lies on ours at rest, `joints` are the places it has then.
export type ScanFrame={joints:Float32Array,bind:Float32Array,fit:Float32Array,turns:Float32Array,poses:Int16Array,floor:number,scan:number}
const unit=20000
// Fair and short: the picture took the shade on her throat for hair, and with another colour that was a beard on the neck.
const throat=new Set<ScanName>(['f05','f13','f14','w02'])
let pictures:T.Texture[][]=[]
const scans:Scan[]=[]
export const scanOf=(key:string)=>{const m=/^scan-([a-z0-9]+)/.exec(key);return m?scans.findIndex(s=>s.name===m[1]):-1}
// How large a hat has to be.
export const crownOf=(n:ScanName)=>scans.find(s=>s.name===n)?.crown[3]??1
// What a person of the public wears in the picture that was taken, above and below, and how light the hair is, from 0 to 100.
export const wornBy=(n:ScanName)=>{const s=scans.find(s=>s.name===n);return s&&{top:s.top??0xcfccc3,legs:s.legs??0x2a2d33,hair:s.light[2]}}
export const publicNames=()=>scans.filter(s=>s.book).map(s=>s.name)
export async function loadScans(){
 if(scans.length)return
 const all=await Promise.all([book(0,'scans',scanNames.length),book(1,'public',packed['crowd/public'][2]).catch(e=>{console.warn('No public: '+(e as Error).message);return undefined})]);for(const b of all)if(b){scans.push(...b.people);pictures[b.book]=b.pictures}
}
async function book(which:0|1,name:string,layers:number){
 const [file,...tiles]=await Promise.all([fetch('./crowd/'+name+'.bin'),picture('crowd/'+name,{srgb:true,layers,anisotropy:8,share:true,some:true}),picture('crowd/'+name+'-worn',{layers,anisotropy:4,share:true,some:true})]);if(!file.ok)throw Error('no '+name)
 const b=await file.arrayBuffer(),n=new DataView(b).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))) as {unit:number,people:Row[]},from=4+n;if(head.unit!==unit)throw Error(name+' was measured otherwise')
 return {book:which,pictures:tiles,people:head.people.map((r,layer):Scan=>{const [p,s,u,j,k]=r.shape;return {...r,book:which,layer,position:new Int16Array(b,from+p[0],p[1]),slope:new Int8Array(b,from+s[0],s[1]),uv:new Uint16Array(b,from+u[0],u[1]),limb:new Uint8Array(b,from+j[0],j[1]),pull:new Uint8Array(b,from+k[0],k[1]),index:r.levels.map(l=>new Uint16Array(b,from+l[0],l[1]))}})}
}

// ---------------------------------------------------------------- the skeleton
const sub=(a:V3,b:V3):V3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a:V3,b:V3):V3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a:V3,b:V3)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit_=(a:V3):V3=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]},plus=(a:V3,b:V3,k=1):V3=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]]
const turn=(q:T.Quaternion,v:V3):V3=>{const p=new T.Vector3(...v).applyQuaternion(q);return [p.x,p.y,p.z]}
const swing=(a:V3,b:V3)=>new T.Quaternion().setFromUnitVectors(new T.Vector3(...unit_(a)),new T.Vector3(...unit_(b)))
const joint=(J:ArrayLike<number>,b:number):V3=>[J[b*3],J[b*3+1],J[b*3+2]]
const B=Object.fromEntries(bones.map((b,i)=>[b,i]))
// A hand: along the fingers, out of the palm, and to the side of the thumb.
export function handOf(J:ArrayLike<number>,side:0|1){
 const h=joint(J,B.hand_l+side),x=unit_(sub(joint(J,B.fingers_l+side),h)),t=sub(joint(J,B.thumb_l+side),h),z=unit_(plus(t,x,-dot(t,x))),y=side?cross(z,x):cross(x,z)
 return {at:h,x,y,z}
}
// Whoever lent the poses sat with the feet as far apart as the hips are wide, on every one of them. In a row it was the same pair of knees forty times, and those of
// the widest stood between the legs of the next one. Women keep them closer together, and nobody takes more room than a seat has. Hands that lie on the legs stay there.
const ladies=/^(f|w|p|s)\d|^(kana|carla|sophia|claudia)$/
function closeKnees(turns:Float32Array,joints:Float32Array,at:number,share:number){
 const q=(b:number)=>new T.Quaternion().fromArray(turns,at+b*4),pos=(b:number):V3=>{const u=carrier[b];return u<0?joint(joints,b):plus(pos(u),turn(q(u),to(u,b)))},to=(a:number,b:number)=>sub(joint(joints,b),joint(joints,a)),far=(p:V3)=>hypot(p[0],p[1],p[2])
 for(const e of [0,1]){
  const thigh=B.thigh_l+e,calf=B.calf_l+e,foot=B.foot_l+e,h=pos(thigh),k=pos(calf);if(k[1]<h[1]-.2)continue
  let held=9;for(const w of [B.hand_l,B.hand_l+1]){const p=pos(w);for(const t of [.4,.7,1])held=min(held,far([p[0]-h[0]-(k[0]-h[0])*t,p[1]-h[1]-(k[1]-h[1])*t,p[2]-h[2]-(k[2]-h[2])*t]))}
  const wide=abs(k[2]),want=min(held<.24?wide:wide*share,.205),turnBy=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-Math.sign(k[2])*(want-wide)/max(.2,abs(k[0]-h[0])))
  if(wide-want>.004)for(const b of [thigh,calf,foot])turnBy.clone().multiply(q(b)).toArray(turns,at+b*4)
 }
}
type Donor={joints:Float32Array,turns:Float32Array,poses:Int16Array}
// Several of the public lend their poses: the first who knows one gives it.
export function frameOf(scan:number,donors:Donor[],names:number):ScanFrame{
 const s=scans[scan],bind=Float32Array.from(s.joints),D=donors[0].joints,C=bones.map(()=>new T.Quaternion()),to=(J:ArrayLike<number>,a:number,b:number)=>sub(joint(J,b),joint(J,a))
 for(const e of [0,1] as const){
  const [up,low,hand,fingers,tips,thumb,thigh,calf]=['upperarm','lowerarm','hand','fingers','tips','thumb','thigh','calf'].map(n=>B[n+'_l']+e)
  C[up]=swing(to(bind,up,low),to(D,up,low));C[low]=swing(turn(C[up],to(bind,low,hand)),to(D,low,hand)).multiply(C[up])
  const a=handOf(bind,e),b=handOf(D,e),m=(h:typeof a)=>new T.Matrix4().makeBasis(new T.Vector3(...h.x),new T.Vector3(...h.y).multiplyScalar(e?1:-1),new T.Vector3(...h.z))
  C[hand]=new T.Quaternion().setFromRotationMatrix(m(b)).multiply(new T.Quaternion().setFromRotationMatrix(m(a)).invert());C[fingers]=C[tips]=C[thumb]=C[hand]
  C[thigh]=swing(to(bind,thigh,calf),to(D,thigh,calf));C[calf]=swing(turn(C[thigh],to(bind,calf,calf+2)),to(D,calf,calf+2)).multiply(C[thigh])
 }
 // The shoulders hang a little lower than somebody held them who stood with the arms off the body to be scanned.
 for(const e of [0,1])C[B.clavicle_l+e].setFromAxisAngle(new T.Vector3(1,0,0),e?.13:-.13)
 C[B.head].setFromAxisAngle(new T.Vector3(0,0,1),s.nod)
 const joints=new Float32Array(78),fit=new Float32Array(104);joints.set(joint(D,0))
 bones.forEach((_,b)=>{const u=carrier[b];if(u>=0)joints.set(plus(joint(joints,u),turn(C[u],to(bind,u,b))),b*3);C[b].toArray(fit,b*4)})
 let floor=0;for(let i=0;i<s.corners;i++){const b=s.limb[i*4];if(b!==B.foot_l&&b!==B.foot_r)continue;floor=min(floor,joints[b*3+1]+s.position[i*4+1]/unit-bind[b*3+1])}
 const poses=new Int16Array(names).fill(-1),turns:number[]=[],lent:Donor[]=[]
 for(let k=0;k<names;k++)for(const d of donors)if(d.poses[k]>=0){poses[k]=turns.length/104;lent.push(d);turns.push(...d.turns.subarray(d.poses[k]*104,d.poses[k]*104+104));break}
 // Hands that touch something on the one who lends the pose touch it here as well, whatever the length of the arms.
 const all=Float32Array.from(turns);lent.forEach((d,k)=>fitArms(all,d.joints,joints,k*104))
 lent.forEach((_,k)=>closeKnees(all,joints,k*104,ladies.test(s.name)?.62:.94))
 return {joints,bind,fit,turns:all,poses,floor,scan}
}

// ---------------------------------------------------------------- what they have on
type Piece={position:number[],slope:number[],tone:number[],limb:number[],index:number[]}
const [plain,glossy,first,second]=[1,2,3,4]
// A picture has no part in these: each corner has a colour, and `code` says whether it is that of the thing or the one a person has chosen.
function piecesOf(s:Scan):Record<Wear,Piece>{
 const J=s.joints,[fx,fy,fz,size]=s.crown
 const add=(o:Piece,g:T.BufferGeometry,bone:number,colour:number|((p:V3,uv:T.Vector2)=>[number,number]),code=plain)=>{
  if(!g.attributes.normal)g.computeVertexNormals();const base=o.position.length/3,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,uv=new T.Vector2()
  for(let i=0;i<p.count;i++){const at:V3=[p.getX(i),p.getY(i),p.getZ(i)];o.position.push(...at);o.slope.push(n.getX(i),n.getY(i),n.getZ(i));if(u)uv.set(u.getX(i),u.getY(i));const [c,k]=typeof colour==='number'?[colour,code]:colour(at,uv);o.tone.push(c>>16&255,c>>8&255,c&255,k*50);o.limb.push(bone)}
  const x=g.index;for(let i=0;i<(x?x.count:p.count);i++)o.index.push(base+(x?x.getX(i):i))
  // The scan holds its head as it did on that day.
  if(bone===B.head&&s.nod){const [hx,hy]=joint(J,B.head),c=cos(s.nod),d=-sin(s.nod);for(let i=base;i<o.position.length/3;i++)for(const [l,ox,oy] of [[o.position,hx,hy],[o.slope,0,0]] as const){const u=l[i*3]-ox,v=l[i*3+1]-oy;l[i*3]=ox+u*c-v*d;l[i*3+1]=oy+u*d+v*c}}
 }
 const piece=():Piece=>({position:[],slope:[],tone:[],limb:[],index:[]}),out=Object.fromEntries(wearable.map(w=>[w,piece()])) as Record<Wear,Piece>
 const basis=(x:V3,y:V3,z:V3,at:V3)=>new T.Matrix4().makeBasis(new T.Vector3(...x),new T.Vector3(...y),new T.Vector3(...z)).setPosition(...at)
 const pipe=(way:V3[],r:number,n=6,seg=2*way.length)=>new T.TubeGeometry(new T.CatmullRomCurve3(way.map(p=>new T.Vector3(...p))),seg,r,n)
 // How far the body comes out at a height and a side: forward, or to the right.
 const at=(i:number):V3=>[s.position[i*4]/unit,s.position[i*4+1]/unit,s.position[i*4+2]/unit],trunk=new Set([B.pelvis,B.spine_01,B.spine_02,B.spine_03,B.clavicle_l,B.clavicle_r,B.neck_01]),faces:[V3,V3,V3][]=[],l=s.index[1]
 for(let i=0;i<l.length;i+=3)if([0,1,2].every(k=>trunk.has(s.limb[l[i+k]*4])))faces.push([at(l[i]),at(l[i+1]),at(l[i+2])])
 const reach=(y:number,c:number,way:0|2,side=1)=>{const o=way?0:2;let far=0;for(const [a,b,d] of faces){const x1=b[1]-a[1],y1=b[o]-a[o],x2=d[1]-a[1],y2=d[o]-a[o],n=x1*y2-x2*y1;if(abs(n)<1e-9)continue;const u=((y-a[1])*y2-(c-a[o])*x2)/n,v=((c-a[o])*x1-(y-a[1])*y1)/n;if(u>=-.01&&v>=-.01&&u+v<=1.01)far=max(far,side*(a[way]+u*(b[way]-a[way])+v*(d[way]-a[way])))}return far}
 // The cap: the same shape as on the heads of the public.
 {const rings=[0,.07,.14,.21,.28,.35,.43,.52,.60,line,.67,.78,.90,1],n=36,g=new T.BufferGeometry(),p:number[]=[],uv:number[]=[],index:number[]=[]
  rings.forEach((t,i)=>{for(let j=0;j<=n;j++){const q=j/n*2*PI,[x,y,z]=hatAt('cap',t,q);p.push(fx+x*size,fy+y*size,fz+z*size);uv.push(t,j/n);if(i&&j<n){const a=(i-1)*(n+1)+j,b=a+1,c=a+n+1;index.push(a,b,c,b,c+1,c)}}})
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);/* The crown is one point, and a corner without a face has no side of its own. */g.computeVertexNormals();for(let j=0;j<=n;j++)g.attributes.normal.setXYZ(j,0,1,0);/* How far from a seam, how far from the middle, how far to the front. */add(out.cap,g,B.head,(_,u)=>{const q=u.y*2*PI,f=cos(q);return [Math.round(255*abs(sin(3*q)))<<16|Math.round(254*u.x)<<8|Math.round(127*f+127),u.x>line&&f>.38?second:first]})
  const knob=new T.SphereGeometry(.007,8,5,0,2*PI,0,PI/2);knob.scale(1,.6,1);knob.translate(fx+hatAt('cap',0,0)[0]*size,fy+hatAt('cap',0,0)[1]*size-.001,fz);add(out.cap,knob,B.head,0xffffff,second)}
 // Dark glasses. Six shapes as they are sold on a beach and at a petrol station, each for some of them. They rest on the nose and stay clear of
 // brow and cheek: laid by a rule and not by the face, half of each glass was under the skin and what was left had ragged edges.
 {const [ex,y,ez,apart]=s.eyes,c0=cos(s.nod),d0=-sin(s.nod),[hx,hy]=joint(J,B.head),up=(p:V3):V3=>{const u=p[0]-hx,v=p[1]-hy;return [hx+u*c0+v*d0,hy-u*d0+v*c0,p[2]]},near=s.index[0],face:[V3,V3,V3][]=[]
  for(let i=0;i<near.length;i+=3){if(s.limb[near[i]*4]!==B.head)continue;const t=[up(at(near[i])),up(at(near[i+1])),up(at(near[i+2]))] as [V3,V3,V3];if(t.some(p=>abs(p[1]-y)<.045&&p[0]>fx-.03))face.push(t)}
  // How far the head comes out at a place: forward at a height and a side, or to a side at a depth and a height.
  const out_=(p:number,q:number,way:0|2,side:number)=>{const o=way?0:2;let far=-1;for(const [a,b,d] of face){if(a[1]<p&&b[1]<p&&d[1]<p||a[1]>p&&b[1]>p&&d[1]>p||a[o]<q&&b[o]<q&&d[o]<q||a[o]>q&&b[o]>q&&d[o]>q)continue;const x1=b[1]-a[1],y1=b[o]-a[o],x2=d[1]-a[1],y2=d[o]-a[o],n=x1*y2-x2*y1;if(abs(n)<1e-10)continue;const u=((p-a[1])*y2-(q-a[o])*x2)/n,v=((q-a[o])*x1-(p-a[1])*y1)/n;if(u>=0&&v>=0&&u+v<=1)far=max(far,side*(a[way]+u*(b[way]-a[way])+v*(d[way]-a[way])))}return far}
  let own=0;for(const c of s.name)own=(own*31+c.charCodeAt(0))%997;const woman=/^[fpsw]|carla|claudia|sophia|kana/.test(s.name)
  //                    half as wide, half as high, how square, wrapped round (the radius), edge, colour of the edge, of the glass above and below
  const kinds:[number,number,number,number,number,number,number,number][]=[[.0252,.0190,3.2,.125,.0034,0x15161a,0x0d0e10,0x2b2a29],[.0275,.0232,2.5,.115,.0013,0x8d7a4c,0x11130f,0x3f4330],[.0325,.0178,2.9,.078,.0009,0x1b1d22,0x0a0c12,0x1b2230],
   [.0282,.0240,2.7,.120,.0034,0x3f271a,0x1a120d,0x4e3827],[.0242,.0222,2.1,.130,.0022,0x2a2320,0x14110f,0x3a2f28],[.0262,.0186,3.8,.120,.0030,0x24304a,0x0e1014,0x2d3036]]
  const [wide,high,square,bend,rim,edge,above,below]=kinds[(woman?[3,0,4,1,3,5]:[0,2,1,5,1,2])[own%6]],pilot=wide===.0275,drop=y-.0015,n=24,mean=max(apart,wide+.0075)
  // The outline: flat along the brow, fuller below on the outside, and with the plastic ones the upper corner lifted a little.
  const line_=(j:number,k:number):[number,number]=>{const q=j/n*2*PI,u=cos(q),v=sin(q),f=1/(abs(u)**square+abs(v)**(v>0?square+.8:square))**(1/square),a=u*f,b=v*f;return [a*wide*(1-(pilot?.05:.10)*max(0,-b))*(1+k*rim/wide)+(pilot?.0022*max(0,-b):.0010*max(0,b)),b*high*(1+k*rim/high)+(rim>.003?.0022*max(0,a)*max(0,b):0)-(pilot?.0016*max(0,-a)*max(0,b):0)]}
  const curve=(z:number,b:number)=>-z*z/(2*bend)+.085*b
  let lie=ex+.0145;for(let j=0;j<n;j+=2)for(const k of [.55,1]){const [a,b]=line_(j,1),z=mean+a*k;if(z<.0135)continue;for(const e of [-1,1])lie=max(lie,out_(drop+b*k,ez+e*z,0,1)+.0028-curve(z,b*k))}
  lie=min(lie,ex+.030);const spot=(e:number,a:number,b:number,k=0):V3=>[lie+curve(mean+a,b)+k,drop+b,ez+e*(mean+a)],shell=(e:number,rings:[number,number][],closed:boolean)=>{
   const g=new T.BufferGeometry(),p:number[]=[],uv:number[]=[],index:number[]=[];if(closed){p.push(...spot(e,0,0,rings[0][1]+.0008));uv.push(0,.5)}const o=closed?1:0
   rings.forEach(([k,deep],i)=>{for(let j=0;j<n;j++){const [a,b]=line_(j,max(0,k-1)*1),m=min(1,k);p.push(...spot(e,a*m,b*m,deep));uv.push(0,.5+.5*b*m/high);const c=(j+1)%n;if(i)index.push(o+(i-1)*n+j,o+(i-1)*n+c,o+i*n+j,o+i*n+j,o+(i-1)*n+c,o+i*n+c);else if(closed)index.push(0,o+c,o+j)}})
   if(!closed===e>0)for(let i=0;i<index.length;i+=3)[index[i],index[i+1]]=[index[i+1],index[i]]
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();return g}
  const tint=(a:number,b:number,k:number)=>{let c=0;for(const h of [16,8,0])c|=Math.round((a>>h&255)*(1-k)+(b>>h&255)*k)<<h;return c}
  for(const e of [-1,1]){
   add(out.glasses,shell(e,[[.55,.0004],[1,0]],true),B.head,(_,uv)=>[tint(above,below,min(1,max(0,1.15-uv.y*1.3))),glossy])
   add(out.glasses,shell(e,[[1,.0002],[1.0001,.0016],[2,.0012],[2,-.0022]],false),B.head,edge,glossy)
   const [a,b]=line_(1.6,1),hinge=spot(e,a,b*.72,-.001),ear:V3=[fx-.016,y-.001,0],way:V3[]=[hinge];for(const t of [.16,.4,.7,1]){const x=hinge[0]+(ear[0]-hinge[0])*t,h=hinge[1]+(ear[1]-hinge[1])*t;way.push([x,h,ez+e*max((mean+a)*(1-t)+.074*size*t,min((mean+a)*(1-t)+.084*size*t,out_(h,x,2,e)+.0018))])}
   const last=way[4];way.push([last[0]-.020,last[1]-.013,last[2]-e*.002]);const arm=pipe(way,1,4,12),q=arm.attributes.position,mid=new T.CatmullRomCurve3(way.map(p=>new T.Vector3(...p)));for(let i=0;i<q.count;i++){const m=mid.getPointAt(Math.floor(i/5)/12);q.setXYZ(i,m.x+(q.getX(i)-m.x)*.0014,m.y+(q.getY(i)-m.y)*(rim>.0025?.0034:.0016),m.z+(q.getZ(i)-m.z)*.0014)}
   arm.computeVertexNormals();add(out.glasses,arm,B.head,edge,glossy)
  }
  const [ia,ib]=line_(n/2-2,1),bridge=(h:number,r:number)=>add(out.glasses,pipe([spot(-1,ia,h),[lie+curve(0,h)+.0012,drop+h+.0016,ez],spot(1,ia,h)],r,5,6),B.head,edge,glossy);bridge(ib*(pilot?.10:.45),rim>.0025?.0024:.0013);if(pilot)bridge(high*.80,.0012)}
 // A headset for whoever talks to the control van: one ear covered, one ear free, the microphone at the corner of the mouth.
 {const y=s.eyes[1]-.012,half=.088*size,top=fy+.176*size,g=pipe([[fx-.012,y+.02,fz+half],[fx-.012,y+.085*size,fz+half*.93],[fx-.010,top,fz],[fx-.012,y+.085*size,fz-half*.93],[fx-.012,y+.02,fz-half]],.0055,6,18);add(out.headset,g,B.head,0x17181b)
  for(const e of [-1,1]){const c=new T.CylinderGeometry(e>0?.034:.018,e>0?.036:.020,.020,14);c.rotateX(PI/2);c.translate(fx-.014,y,fz+e*(half+.002));add(out.headset,c,B.head,e>0?0x1d1f22:0x2a2c30)}
  const mouth=s.eyes[1]-.072;add(out.headset,pipe([[fx-.004,y-.02,fz+half+.006],[fx+.050,mouth+.012,fz+half*.84],[fx+.086*size,mouth,fz+.030]],.0021,5,10),B.head,0x17181b);const m=new T.SphereGeometry(.009,8,6);m.translate(fx+.088*size,mouth,fz+.028);add(out.headset,m,B.head,0x0e0f10)}
 // A pass on a ribbon. It hangs on the chest and swings with it.
 {const neck=joint(J,B.neck_01),low=joint(J,B.spine_03)[1]+.03,on=(y:number,z:number)=>max(reach(y,z,0),reach(y,z+.008,0),reach(y,z-.008,0))+.0045,n=9
  for(const e of [-1,1]){const g=new T.BufferGeometry(),p:number[]=[],index:number[]=[];for(let i=0;i<n;i++){const t=i/(n-1),y=neck[1]-.035+(low-neck[1]+.035)*t,z=e*(.066*(1-t)**.8+.005),x=on(y,z);p.push(x,y,z-.0065,x,y,z+.0065);if(i){const a=2*i-2;index.push(a,a+2,a+1,a+1,a+2,a+3)}}
   for(let i=2;i<n-1;i++){const k=i*6,x=max(p[k],(p[k-6]+p[k+6])/2);p[k]=p[k+3]=x}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index);add(out.badge,g,B.spine_03,0xffffff,second)}
  const x=max(on(low-.01,0),on(low-.06,.02),on(low-.06,-.02),on(low-.11,0)),card=new T.BoxGeometry(.003,.118,.082),head=new T.BoxGeometry(.004,.034,.0825);card.translate(x+.002,low-.060,0);head.translate(x+.002,low-.020,0);add(out.badge,card,B.spine_03,0xe9e8e3);add(out.badge,head,B.spine_03,0x2c3440)}
 // A radio on the belt behind the right hip, where the arm does not meet it.
 {const y=joint(J,B.pelvis)[1]+.09,z=.095,x=min(-.06,-reach(y,z,0,-1),-reach(y-.05,z,0,-1)),g=new T.BoxGeometry(.034,.115,.056);g.translate(x-.017,y-.015,z);add(out.radio,g,B.pelvis,0x191b1e);const a=new T.CylinderGeometry(.004,.0055,.11,6);a.translate(x-.017,y+.095,z+.018);add(out.radio,a,B.pelvis,0x101113)}
 {const h=handOf(J,1),g=new T.BoxGeometry(.150,.0085,.073),m=basis(h.x,h.y,h.z,plus(plus(h.at,h.x,.088),h.y,.022));g.applyMatrix4(m);add(out.phone,g,B.hand_r,0x121316,glossy)
  // Whoever takes a picture holds it by its edges, upright between the thumb and the fingers and flat to the face, not in the palm.
  {const f=basis(h.x,h.y,h.z,plus(plus(h.at,h.x,.082),h.y,.054)),b=new T.BoxGeometry(.152,.073,.0085),eye=new T.BoxGeometry(.034,.032,.0022),lens=[-1,1].map(e=>new T.CylinderGeometry(.0062,.0062,.0016,10).rotateX(PI/2).translate(.0525+.0075*e,.0165-.0065*e,0));b.applyMatrix4(f);add(out.film,b,B.hand_r,0x2b2d31,glossy);{const q=eye.clone().translate(.0525,.0165,-.0053);q.applyMatrix4(f);add(out.film,q,B.hand_r,0x1b1c1f,glossy);for(const o of lens){const r=o.clone().translate(0,0,-.0068);r.applyMatrix4(f);add(out.film,r,B.hand_r,0x07080a,glossy)}}
   // On the side of the thumb lies the glass, and on it the ring, small: sky, the stand across, the ground, and under it the black bar with the button.
   {const q=new T.PlaneGeometry(.146,.067,9,1).translate(0,0,.0046),picture=(x:number)=>x<-.050?0x0a0b0c:x<-.024?0x8d8873:x<.008?0xa39d86:x<.024?0x4a4d49:x<.040?0xa9bdcf:0x7d9fc4;q.applyMatrix4(f);const u=q.toNonIndexed(),n=u.getAttribute('position').count,X=(i:number)=>(i-4.5)*.146/9,tones:number[]=[];for(let i=0;i<9;i++)for(let j=0;j<6;j++)tones.push(picture(X(i+.5)));u.computeVertexNormals();let j=0;add(out.film,u,B.hand_r,()=>[tones[min(n-1,j++)],plain])
    const dot=new T.CircleGeometry(.0068,10).translate(-.0615,0,.0049);dot.applyMatrix4(f);add(out.film,dot,B.hand_r,0xe8e8e6)}}
  const c=new T.CylinderGeometry(.041,.030,.112,14,1,true),lid=new T.CylinderGeometry(.043,.043,.010,14);lid.translate(0,.058,0);const grip=basis(h.x,h.z,cross(h.x,h.z),plus(plus(h.at,h.x,.085),h.y,.046));for(const [q,k] of [[c,0xf2f0ea],[lid,0x2a2522]] as const){q.applyMatrix4(grip);add(out.cup,q,B.hand_r,k)}}
 return out
}

// ---------------------------------------------------------------- the draw
const posed=`
 uniform highp sampler2D stage;
 #define SLOT(i) texelFetch(stage,ivec2(i,slot_),0)
 attribute vec4 limb,pull,tone;
 varying vec3 at_,rest_,slope_;varying vec2 on_;varying vec4 around,tone_;flat varying int slot_;flat varying float layer_;
 float arms_;
 vec3 posed(){
  slot_=int(getIndirectIndex(gl_DrawID));vec4 set_=SLOT(54);on_=uv;tone_=vec4(tone.rgb,floor(tone.a*255./50.+.5));
  rest_=position*UNIT;vec3 r_=rest_;
  vec3 skin_n=normal;
  // A leg without trousers is slimmer than they were, most above the ankle.
  {float bare_=floor(mod(SLOT(64).w,16.)/4.),y=rest_.y;if(bare_>.5&&y<-.22&&abs(rest_.z)<.25){float w=bare_-1.,hem_=-.24-.15*fract(SLOT(58).w*57.3),k_=smoothstep(hem_+.005,hem_-.02,y)*(mix(.18+.06*smoothstep(-.45,-.6,y),.14,w)+.20*smoothstep(-.60,-.76,y))*(1.-.45*smoothstep(-.80,-.86,y));vec2 mid_=vec2(mix(mix(.004,-.015,smoothstep(-.35,-.7,y)),mix(-.022,-.063,smoothstep(-.35,-.6,y)),w),sign(rest_.z)*(.099-.045*(y+.42))),o_=mix(r_.xz,mid_,k_)-mid_;
   // And it is round. The folds of the cloth they had on were left on it as wrinkles, from the knee to the ankle.
   float l_=max(length(o_),.004),round_=smoothstep(hem_,hem_-.05,y)*(1.-smoothstep(-.77,-.84,y)),thick_=(mix(.078,.057,smoothstep(-.28,-.46,y))+.005*exp(-pow((y+.59)/.085,2.))-.022*smoothstep(-.62,-.80,y))*(1.-.06*w);o_*=mix(1.,clamp(thick_/l_,.6,1.25),.7*round_);r_.xz=mid_+o_;skin_n=normalize(mix(normal,vec3(o_.x,.0,o_.y)/length(o_),.85*round_));}}
  vec4 q=vec4(0.),d=vec4(0.),lead=SLOT(int(limb.x+.5)*2);vec3 mean_=vec3(0.);float arm_=0.,trunk_=0.;
  for(int i=0;i<4;i++){float w=pull[i];if(w<=0.)continue;int b=int(limb[i]+.5);if(b==UPPER||b==UPPER+1)arm_+=w;else if(b==COLLAR||b==COLLAR+1||b==SPINE)trunk_+=w;b=b>25?68+2*(b-26):2*b;vec4 a=SLOT(b),e=SLOT(b+1);float s=dot(a,lead)<0.?-w:w;q+=a*s;d+=e*s;mean_+=w*(r_+2.*cross(a.xyz,cross(a.xyz,r_)+a.w*r_)+2.*(a.w*e.xyz-e.w*a.xyz+cross(a.xyz,e.xyz)));}
  float l=1./length(q);q*=l;d*=l;vec3 p=r_+2.*cross(q.xyz,cross(q.xyz,r_)+q.w*r_)+2.*(q.w*d.xyz-d.w*q.xyz+cross(q.xyz,d.xyz));
  // A common screw keeps a limb thick and blows up the joint, the mean of the bones does the opposite. Cloth lies between.
  // At the shoulder it is all of the mean, and a finger lower: these were photographed with the arms held out, and with the arms
  // down a common screw gave them the shoulder pads of a footballer.
  float yoke_=min(1.,5.*arm_*trunk_);arms_=min(1.,arm_*1.6);p=mix(p,mean_,mix(.55,1.,yoke_));p.y-=.014*yoke_;vec3 n=skin_n+2.*cross(q.xyz,cross(q.xyz,skin_n)+q.w*skin_n);
  at_=p;vec4 place=SLOT(52);float s=sin(place.w),c=cos(place.w),size=SLOT(53).w;p.xz*=SLOT(58).w;
  slope_=vec3(s,0.,c)*n.x+vec3(0.,n.y,0.)+vec3(-c,0.,s)*n.z*sign(size);layer_=set_.x;
  around=vec4(set_.z,set_.w,p.y,distance(cameraPosition,place.xyz));
  return place.xyz+abs(size)*(vec3(s,0.,c)*p.x+vec3(0.,p.y,0.))+size*vec3(-c,0.,s)*p.z;
 }`
const vertex=(s:T.WebGLProgramParametersWithUniforms,stage:{value:T.DataTexture})=>{
 s.uniforms.stage=stage
 s.vertexShader=s.vertexShader.replace('#include <batching_pars_vertex>','#include <batching_pars_vertex>\n'+posed.replace('UNIT',(32767/unit).toFixed(7)).replaceAll('UPPER',String(B.upperarm_l)).replaceAll('COLLAR',String(B.clavicle_l)).replace('SPINE',String(B.spine_03)))
  .replace('#include <batching_vertex>','mat4 batchingMatrix=mat4(1.);').replace('#include <begin_vertex>','vec3 transformed=posed();').replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);')
  .replace('#include <shadowmap_vertex>',`
  #ifdef USE_SHADOWMAP
  // Hair is thin sheets over a bowl, a finger or two apart, and each laid a black band on the next. What is behind the brow takes its shadow outside of all of them.
  {vec3 k_=at_-SLOT(62).xyz;float l_=length(k_),w_=smoothstep(.06,.02,k_.x)*smoothstep(-.07,-.02,k_.y)*step(l_,.24);vec4 pl=SLOT(52);float s=sin(pl.w),c=cos(pl.w);k_/=max(l_,.01);
   // The picture of the sun is taken of a body with fewer corners. At a bent shoulder that one lies two fingers farther out, and the sleeves were black.
   worldPosition.xyz+=mix((.018+.034*arms_)*normalize(slope_),.055*(vec3(s,0.,c)*k_.x+vec3(0.,k_.y,0.)+vec3(-c,0.,s)*k_.z*sign(SLOT(53).w)),w_);}
  #endif
  #include <shadowmap_vertex>`)
}
export type Scanned=ReturnType<typeof scanned>
// `present` are the scans that come, each by its number. Both books share one Company multi-draw mesh.
export function scanned(present:number[],stage:{value:T.DataTexture},slots:number,live:Record<string,{value:unknown}>,wet:boolean){
 const one=present.length?company(present,stage,slots,live,wet):undefined,there=one?[one]:[]
 return {books:there,layer:(i:number)=>one!.layerOf[i],crown:(i:number)=>scans[present[i]].crown,
  hide(){if(one)one.mesh.visible=false},
  begin(pass:0|1){one?.begin(pass)},end(pass:0|1){one?.end(pass)},
  // `far` is how many metres it is to the eye behind the lens. A photographed body has fewer triangles to begin with. From thirty metres on one
  // of them is seventy dots high and goes with the coarse body that also makes the shadows (tools/assets/people/shade.mjs).
  draw(row:number,i:number,far:number,has:readonly Wear[]){const b=scans[present[i]].book;return one!.draw(0,row,i,b?far<5?0:far<14?1:far<29?2:3:far<6.5?0:far<20?1:far<33?2:3,has)},
  // The small picture of the sun, for all scanned people in one call. The public has its coarse body for it, made so that its
  // outline stays: on the ground nobody can tell one from the other. Who was scanned finely stands nearer and keeps the folds that shade him.
  shade(book:Company_,each:(add:(row:number,i:number)=>void)=>void){book.begin(1);each((row,i)=>{book.draw(1,row,i,scans[present[i]].book?3:1,[])});book.end(1);book.use(1)},
  fill(r:T.WebGLRenderer){one?.fill(r)}}
}
type Company_=ReturnType<typeof company>
function company(present:number[],stage:{value:T.DataTexture},slots:number,live:Record<string,{value:unknown}>,wet:boolean){
 // Two books are 125 MB, and a ring shows a part of them: only those who came are on the card.
 const own0=present.filter(i=>scans[i].book===0),own1=present.filter(i=>scans[i].book===1)
 const has0=own0.length>0,has1=own1.length>0,both=has0&&has1
 const place0=has0?pictures[0].map(t=>only(t,own0.map(i=>scans[i].layer)))[0]:undefined
 const place1=has1?pictures[1].map(t=>only(t,own1.map(i=>scans[i].layer)))[0]:undefined
 const L0=has0?scans.reduce((n,s)=>n+ +(s.book===0),0):0,L1=has1?scans.reduce((n,s)=>n+ +(s.book===1),0):0,totalLayers=Math.max(1,L0+L1)
 const team=present.map(i=>scans[i]),layerOf=team.map(s=>s.book===0?place0!(s.layer):L0+place1!(s.layer))
 const things=team.map(piecesOf),corners=team.reduce((n,s,i)=>n+s.corners+wearable.reduce((m,w)=>m+things[i][w].limb.length,0),0)
 const position=new Int16Array(corners*4),slope=new Int8Array(corners*4),uv=new Uint16Array(corners*2),limb=new Uint8Array(corners*4),pull=new Uint8Array(corners*4),tone=new Uint8Array(corners*4),index:number[]=[],runs:{levels:[number,number][],things:Partial<Record<Wear,[number,number]>>}[]=[];let v=0
 for(const [i,s] of team.entries()){
  position.set(s.position,v*4);slope.set(s.slope,v*4);uv.set(s.uv,v*2);limb.set(s.limb,v*4);pull.set(s.pull,v*4)
  const run:(typeof runs)[number]={levels:s.index.map(l=>{const from=index.length;for(const k of l)index.push(k+v);return [from*4,l.length]}),things:{}};v+=s.corners
  for(const w of wearable){const o=things[i][w],n=o.limb.length,from=index.length;for(let k=0;k<n;k++){for(let e=0;e<3;e++){position[(v+k)*4+e]=Math.round(o.position[k*3+e]*unit);slope[(v+k)*4+e]=Math.round(o.slope[k*3+e]*127)}limb[(v+k)*4]=o.limb[k];pull[(v+k)*4]=255}tone.set(o.tone,v*4);for(const k of o.index)index.push(k+v);run.things[w]=[from*4,o.index.length];v+=n}
  runs.push(run)
 }
 // Where a fold has come to a point the scan has no direction left. Such a corner looks up.
 for(let k=0;k<v;k++)if(!slope[k*4]&&!slope[k*4+1]&&!slope[k*4+2])slope[k*4+1]=127
 const g=new T.BufferGeometry(),one=(a:T.TypedArray,step:number,items:number,normal:boolean)=>new T.InterleavedBufferAttribute(new T.InterleavedBuffer(a,step),items,0,normal)
 g.setAttribute('position',one(position,4,3,true));g.setAttribute('normal',one(slope,4,3,true));g.setAttribute('uv',new T.BufferAttribute(uv,2,true));g.setAttribute('limb',new T.BufferAttribute(limb,4));g.setAttribute('pull',new T.BufferAttribute(pull,4,true));g.setAttribute('tone',new T.BufferAttribute(tone,4,true));g.setIndex(new T.BufferAttribute(new Uint32Array(index),1))
 g.boundingSphere=new T.Sphere(new T.Vector3(),1e4);g.boundingBox=new T.Box3(new T.Vector3(-1e4,-1e4,-1e4),new T.Vector3(1e4,1e4,1e4))
 // Pack per-layer mean/brim/look into a 3 x totalLayers float DataTexture so shaders stay compact and share one program across venues.
 const metaData=new Float32Array(3*totalLayers*4)
 for(let l=0;l<totalLayers;l++){metaData[l*12]=.2;metaData[l*12+1]=.2;metaData[l*12+2]=.2;metaData[l*12+3]=-1}
 const means=team.map(s=>s.light.map(l=>{const y=(l+16)/116;return max(.012,l>8?y**3:l/903.3)}))
 team.forEach((s,i)=>{
  let sole=0;for(let k=1;k<s.position.length;k+=4)sole=min(sole,s.position[k])
  const o=layerOf[i]*12
  metaData[o]=means[i][0];metaData[o+1]=means[i][1];metaData[o+2]=means[i][2];metaData[o+3]=sole/unit
  metaData[o+4]=s.joints[15];metaData[o+5]=s.joints[16];metaData[o+6]=s.nod;metaData[o+7]=(s.crown[1]+.0835*s.crown[3])*(throat.has(s.name)?-1:1)
  metaData[o+8]=s.eyes[0];metaData[o+9]=s.eyes[1];metaData[o+10]=s.eyes[2];metaData[o+11]=s.eyes[3]
 })
 const scanMeta=new T.DataTexture(metaData,3,totalLayers,T.RGBAFormat,T.FloatType);scanMeta.needsUpdate=true
 const mode=(has0?1:0)|(has1?2:0),book1Start={value:L0}
 const [tilesA,wornA]=has0?pictures[0]:pictures[1],[tilesB,wornB]=both?pictures[1]:[null,null]
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.85,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  vertex(s,stage)
  Object.assign(s.uniforms,live,{scanMeta:{value:scanMeta},book1Start,tiles0:{value:tilesA},worn0:{value:wornA}},both?{tiles1:{value:tilesB},worn1:{value:wornB}}:{})
  const sampleDecl=both
   ?'uniform mediump sampler2DArray tiles0,worn0,tiles1,worn1;\n vec4 tileLod_(vec2 u,float l,float lod,bool b1){return b1?textureLod(tiles1,vec3(u,l),lod):textureLod(tiles0,vec3(u,l),lod);}\n vec4 tileGrad_(vec2 u,float l,vec2 du,vec2 dv,bool b1){return b1?textureGrad(tiles1,vec3(u,l),du,dv):textureGrad(tiles0,vec3(u,l),du,dv);}\n vec3 wornGrad_(vec2 u,float l,vec2 du,vec2 dv,bool b1){return (b1?textureGrad(worn1,vec3(u,l),du,dv):textureGrad(worn0,vec3(u,l),du,dv)).rgb;}'
   :'uniform mediump sampler2DArray tiles0,worn0;\n vec4 tileLod_(vec2 u,float l,float lod,bool b1){return textureLod(tiles0,vec3(u,l),lod);}\n vec4 tileGrad_(vec2 u,float l,vec2 du,vec2 dv,bool b1){return textureGrad(tiles0,vec3(u,l),du,dv);}\n vec3 wornGrad_(vec2 u,float l,vec2 du,vec2 dv,bool b1){return textureGrad(worn0,vec3(u,l),du,dv).rgb;}'
  s.fragmentShader=`
 #define SLOT(i) texelFetch(stage,ivec2(i,slot_),0)
 #define MEAN(i) texelFetch(scanMeta,ivec2(0,i),0)
 #define BRIM(i) texelFetch(scanMeta,ivec2(1,i),0)
 #define LOOK(i) texelFetch(scanMeta,ivec2(2,i),0)
 uniform highp sampler2D stage,scanMeta;uniform float grain,book1Start;
 ${sampleDecl}
 varying vec3 at_,rest_,slope_;varying vec2 on_;varying vec4 tone_;flat varying int slot_;flat varying float layer_;float skin_,gloss_,shut_,lines_,hair_,cap_,within_;
 float hash_(float n){return fract(sin(n*12.9898)*43758.5453);}float lane_(float x){float i=floor(x),f=x-i;return mix(hash_(i),hash_(i+1.),f*f*(3.-2.*f));}
 vec2 sprig_(vec2 q,float who,float e){vec2 i=floor(q),f=q-i-.5;float h=hash_(i.x*1.7+i.y*57.3+who),g=hash_(i.x*37.1+i.y*9.7+who*3.);f-=(vec2(h,g)-.5)*.30;float a=h*41.,c=cos(a),d=sin(a),r=length(f);f=mat2(c,d,-d,c)*f;
  float leaf=(.17*(1.-f.x*f.x*5.)-abs(f.y))*step(abs(f.x),.45),bloom=.25+.075*cos(atan(f.y,f.x+1e-4)*5.)-r;bool open_=g>.62;float in_=smoothstep(-e*.5,e*.5,open_?bloom:leaf);
  return vec2(in_*(open_?.55+.45*smoothstep(.05,.09,r):1.-.55*smoothstep(.028,.010,abs(f.y))),open_?1.:0.);}
 // What is printed or woven into a shirt, as it lies on the body: how much of the second colour, and in y which of two.
 vec2 print_(float kind,float who,vec3 p,vec3 n,float px){
  // Round the side the cloth runs from back to front, over the shoulder it lies flat: threads that turned about the spine met at the neck like the spokes of a wheel.
  bool side_=abs(n.z)>.74;float u=side_?p.x:p.z,v_=abs(n.y)>.74?.9*p.x:p.y;
  if(kind<1.5){float s=mix(.038,.074,fract(who*7.3)),a=fract(v_/s),b=fract(u/s+.3),f=smoothstep(s*.42,s*.14,px),v=smoothstep(.0,.06,a)*smoothstep(.54,.48,a),h=smoothstep(.0,.06,b)*smoothstep(.54,.48,b),line=max(smoothstep(.05,.02,abs(a-.75)),smoothstep(.05,.02,abs(b-.75)))*smoothstep(.010,.003,px);return vec2(mix(.36,.5*(v+h)*.72+.5*line,f),line*f);}
  // Leaves and open blossoms, each turned its own way, a second lot between the first: large on a man's holiday shirt, small on a blouse.
  if(kind<2.5){float s=mix(.030,.085,fract(who*7.3)),e=px/s+.02,f=smoothstep(.55,.20,px/s);vec2 a=sprig_(vec2(u,v_)/s,who*9.,e),b=sprig_(vec2(v_,-u)/s*1.18+.5,who*17.+5.,e);return vec2(mix(.30,max(a.x,b.x),f),b.x>a.x?b.y:a.y);}
  if(kind<3.5){float s=mix(.011,.021,fract(who*7.3));return vec2(mix(.30,smoothstep(.34,.26,abs(fract(u/s)-.5)),smoothstep(s*.45,s*.15,px)),0.);}
  // On the back a ring with a word across it, or two bars bent like a stripe of rank, or three lines of words, and a line below. On the chest only that line.
  float back=step(n.x,-.15);vec2 q=back>.5?vec2(p.z,p.y-.35)/.095:vec2(p.z-.075,p.y-.375)/.040;float e=px/(back>.5?.095:.040),d=length(q),k=fract(who*11.3),low=q.y+1.32;
  float band=k<.4?abs(q.y)/.24:k<.7?9.:abs(fract(q.y/.62+.5)-.5)*2./.58+9.*step(.93,abs(q.y)),row=k<.7?0.:floor(q.y/.62+.5),wide=k<.4?.62:.95-.25*hash_(row+who*7.);
  if(back<.5||low<.25&&low>-.25){band=back<.5?abs(q.y)/.30:abs(low)/.15;row=9.;wide=back<.5?1.:.80;}
  float word=smoothstep(1.+e*3.,1.-e*3.,band)*smoothstep(wide+e,wide-e,abs(q.x))*smoothstep(-.10,.10,lane_(q.x*(row>8.?13.:8.)+row*13.+who*50.)-.30)*(1.-.75*step(band,.35)*step(.55,lane_(q.x*(row>8.?9.:5.)+row*5.+who*21.))),art=0.;
  if(back>.5&&k<.4)art=smoothstep(.085+e,.085-e,abs(d-.86));else if(back>.5&&k<.7)art=smoothstep(.16+e,.16-e,abs(abs(q.y+.62*abs(q.x)-.18)-.30))*smoothstep(.80+e,.80-e,abs(q.x));
  return vec2(max(word,art)*step(abs(p.z),.17)*step(.12,abs(n.x))*.88,art>word?1.:0.);
 }
 float grit(vec2 p){return fract(52.9829189*fract(dot(p+grain,vec2(.06711056,.00583715))));}
${crowdLight}
 float hides(vec3 p,vec3 n,vec3 a,vec3 b,float r){vec3 k=b-a,d=a+k*clamp(dot(p-a,k)/max(1e-5,dot(k,k)),0.,1.)-p;float l=length(d);return max(0.,dot(n,d)/l)*min(1.,r/l)*smoothstep(r*1.02,r*1.45,l)*smoothstep(.42,.10,l);}
`+s.fragmentShader.replace('#include <map_fragment>',`
  vec4 how=SLOT(55),own=SLOT(64);if(how.x<1.&&grit(gl_FragCoord.xy)>=how.x)discard;
  int me=int(layer_+.5);vec2 dU_=dFdx(on_),dV_=dFdy(on_);
  bool isB1=${both?'layer_>=book1Start-.5':has1?'true':'false'};float lay_=isB1?layer_-book1Start:layer_;
  vec4 seen_=tileGrad_(on_,lay_,dU_*.7071068,dV_*.7071068,isB1),meanMe=MEAN(me),brimMe=BRIM(me);
  vec3 c_=seen_.rgb,cloth=wornGrad_(on_,lay_,dU_,dV_,isB1);float code=tone_.w;skin_=0.;gloss_=0.;lines_=0.;hair_=0.;cap_=0.;within_=0.;
  if(code<.5){
   // The tips of their hair are painted on thin sheets (book 1).
   if(isB1&&seen_.a<.42)discard;
   // Under a cap there is no hair, or it would come through.
   if(SLOT(66).w>.5){vec4 o=brimMe;vec2 h=rest_.xy-o.xy;float c=cos(o.z),d=sin(o.z);if(o.y+h.x*d+h.y*c+(cloth.b>.25&&h.x<-.01?.026:0.)>abs(o.w))discard;}
   {vec4 o=brimMe;if(o.w<0.)cloth.b*=1.-smoothstep(-.045,-.03,rest_.x-o.x)*smoothstep(.0,-.02,rest_.y-o.y);}
   // Half a point of a pale hem that is not dyed shines on a navy shirt like chalk: the dye goes up to the very edge.
   cloth.rg=smoothstep(.10,.46,cloth.rg);
   float l=dot(c_,vec3(.2126,.7152,.0722)),top_=mod(floor(own.w/2.),2.),low_=mod(own.w,2.);
   // Another colour of the same cloth. The folds and the wear of the picture stay, a dark cloth shows them less.
   // The light of the studio is in the picture, and ours comes on top of it: taken as it was, cotton shone like satin.
   float fold=max(.02,l/meanMe.x),crease=max(.02,l/meanMe.y);
   // A grey sweater under a light dye: its flecks and the wear of years came out as clouds. The lighter the dye is than the cloth, the less of them is kept.
   float lift=0.;if(top_>.5&&cloth.r>.05){lift=smoothstep(1.,2.8,dot(SLOT(53).rgb,vec3(.2126,.7152,.0722))/meanMe.x);if(lift>0.){float s_=max(.004,dot(tileLod_(on_,lay_,4.5,isB1).rgb,vec3(.2126,.7152,.0722)));fold=mix(fold,max(.02,s_*pow(max(.05,l/s_),.35)/meanMe.x),lift);}}
   c_=mix(c_*mix(1.,pow(fold,-.18),cloth.r),SLOT(53).rgb*clamp(pow(fold,mix(.80,.46,lift)),.2,1.9),cloth.r*top_);c_=mix(c_*mix(1.,pow(crease,-.36),cloth.g*(1.-low_)),own.rgb*clamp(pow(crease,.60),.3,1.6),cloth.g*low_);
   // Everybody in the library wore the same pale jeans, and under lamps that blue turned to turquoise. They are dark indigo, stone washed, black,
   // bleached or grey, by the one who has them on. The seams and the worn knees stay (posed.ts does the same).
   if(low_<.5&&cloth.g>.01){float o_=fract(SLOT(58).w*31.7+.37),j_;/* Asked of the cloth round about and not of the single point, or the worn knees keep their pale blue in patches with hard edges. */{vec3 d_=tileLod_(on_,lay_,4.,isB1).rgb;j_=cloth.g*max(smoothstep(1.35,1.9,c_.b/max(c_.r,.004)),smoothstep(1.20,1.50,d_.b/max(d_.r,.004)));}
    vec3 t_=o_<.36?vec3(.034,.047,.088):o_<.62?vec3(.078,.112,.190):o_<.78?vec3(.030,.031,.036):o_<.90?vec3(.150,.195,.270):vec3(.120,.116,.106);c_=mix(c_,t_*clamp(pow(crease,o_>.62&&o_<.78||o_>=.90?.42:.62),.35,1.6),j_);
    // What is left of a washed blue lies between red and blue, or shorts of old denim are turquoise in the sun.
    c_.g=mix(c_.g,min(c_.g,mix(c_.r,max(c_.b,.94*c_.g),.36)),cloth.g*smoothstep(1.04,1.18,max(c_.g,c_.b)/max(c_.r,.004))*smoothstep(1.30,1.12,c_.g/max(c_.b,.004)));}
   // Half of any stand wears a check, a print or something on the back. The ink goes with the shirt: dark on a light one, chalk or a faded colour on a dark one.
   if(own.w>15.5&&cloth.r>.05&&around.w<60.){float who_=fract(SLOT(58).w*73.1+.21),y_=dot(SLOT(53).rgb,vec3(.2126,.7152,.0722)),px_=length(fwidth(rest_));/* Which way the cloth faces while they stand with their arms out, not where they look in the ring. */vec3 g_=normalize(cross(dFdx(rest_),dFdy(rest_))+vec3(1e-9));if(g_.x*(rest_.x+.01)+g_.z*rest_.z<0.)g_=-g_;
    vec2 w_=print_(floor(own.w/16.),who_,rest_,g_,px_);
    vec3 dark_=who_<.34?vec3(.022,.036,.095):who_<.52?vec3(.115,.022,.024):who_<.70?vec3(.030,.070,.045):who_<.86?vec3(.030,.030,.034):vec3(.150,.070,.024),pale_=who_<.5?vec3(.50,.49,.45):who_<.75?vec3(.40,.30,.16):vec3(.27,.36,.46),ink_=mix(pale_,dark_,smoothstep(.10,.20,y_)),two_=mix(ink_.gbr*vec3(1.1,.9,.8),mix(ink_,vec3(.30,.10,.10),.6),step(.5,fract(who_*13.)));
    c_=mix(c_,mix(ink_,two_,w_.y*.8)*clamp(pow(fold,.55),.35,1.5),cloth.r*w_.x*smoothstep(60.,40.,around.w));}
   // A shirt of one colour still hangs in folds: across from the arms and slack over the belt. From three metres one sees them, and closer the knit.
   if(cloth.r>.05&&around.w<14.){float w1_=lane_(dot(rest_,vec3(6.,17.,9.))+2.6*lane_(rest_.z*7.+own.x*11.)+own.x*5.),w2_=lane_(dot(rest_,vec3(-8.,26.,-14.))+2.1*lane_(rest_.y*6.+own.x*3.));
    c_*=1.+cloth.r*smoothstep(14.,5.,around.w)*(.42*(w1_*.6+w2_*.4-.5)+.10*(hash_(dot(floor(on_*1500.),vec2(1.,57.)))-.5)*smoothstep(3.2,1.6,around.w));}
   // On a hot day half of them are in shorts. Nobody in the library is, so below the hem the leg gets the skin of the face, with what is left of the folds as its shape.
   if(mod(own.w,16.)>3.5&&cloth.g>.01){float hem_=-.24-.15*fract(SLOT(58).w*57.3),k_=cloth.g*smoothstep(.007,-.007,rest_.y-hem_);if(k_>0.){vec3 f_=tileLod_(vec2(.82,.176),lay_,5.,isB1).rgb;c_=mix(c_,f_*vec3(.90,.89,.88)*clamp(pow(crease,.10),.93,1.06)*mix(vec3(1.),vec3(1.03,.94,.91),exp(-pow((rest_.y+.46)/.05,2.)))*(1.-.45*exp(-max(0.,hem_-rest_.y)/.022)),k_);cloth.g*=1.-k_;}}
   // And another colour of hair, for whoever has a double farther along the row.
   // Black curls that are dyed fair keep the shape of their locks and not the depth of the black between them.
   // The sheets have a white seam where a strand ends, and no hair is three times as light as the rest of the head.
   vec4 mane=SLOT(65);float lock_=l/meanMe.z;c_=mix(c_*mix(1.,min(1.,1.7/max(lock_,.01)),cloth.b),mane.rgb*clamp(pow(max(lock_,.02),mix(.62,.34,smoothstep(.06,.26,dot(mane.rgb,vec3(.2126,.7152,.0722))))),.55,1.4),cloth.b*mane.a);
   // Hair mirrors the sky. In photographs of a stand in the sun a brown head has 1.1 to 1.2 parts of red to one of green; the film pulls that apart,
   // and every third head was ginger. One in thirty is.
   c_=mix(c_,dot(c_,vec3(.2126,.7152,.0722))*vec3(1.02,1.,.95),cloth.b*(fract(SLOT(58).w*91.7)<.035?.30:.55));
   // Straw blond as the studio has it is the lightest thing in a ring under the sun, lighter than the sand. White hair stays white.
   {float y_=dot(c_,vec3(.2126,.7152,.0722)),yellow_=smoothstep(.12,.36,1.-c_.b/max(c_.r,1e-3));c_*=mix(1.,min(1.,(.12+.28*max(0.,y_-.12))/max(y_,1e-3)),cloth.b*yellow_);
    // Nor is it brass. In the sun it has a sixth more red than green and two thirds as much blue.
    y_=dot(c_,vec3(.2126,.7152,.0722));c_=mix(c_,y_*vec3(1.17,.99,.60),cloth.b*smoothstep(.35,.75,1.-c_.b/max(c_.r,1e-3))*smoothstep(.05,.14,y_)*.75);}
   // Single strands, from the whorl down. The library has a smooth bowl under the sheets, and that was a helmet.
   if(cloth.b>.02&&around.w<16.){vec4 o=brimMe;float a_=atan(rest_.z,o.x-.012-rest_.x),y_=rest_.y-o.y,w_=fwidth(rest_.z)+fwidth(rest_.x)+fwidth(rest_.y),s1=a_*21.+2.2*lane_(y_*17.+a_*3.),s2=a_*67.+2.*lane_(y_*31.+a_*5.);
    lines_=.62*(lane_(s1)-.5)*smoothstep(.014,.004,w_)+.55*(lane_(s2)-.5)*smoothstep(.0045,.0012,w_)
     // The broad locks lie at no even distance, or a head is a pumpkin. On fair hair every shade shows twice as much, and
     // the picture has strands of its own that run back to the ponytail: both at full strength crossed each other like a tartan.
     +.80*(lane_(a_*7.+2.3*lane_(a_*2.3+own.x*9.)+1.4*lane_(y_*11.+a_*2.)+own.x*5.)-.5)*lane_(a_*1.7+y_*4.+own.x*13.)*smoothstep(.060,.018,w_);
    c_*=1.+cloth.b*mix(1.05,.30,smoothstep(.06,.26,dot(c_,vec3(.2126,.7152,.0722))))*lines_;
    // No head of hair ends in a line. At its rim one looks past the outer strands, a lock at a time, and the edge is ragged by some millimetres. From an arm's length the scalp shows through there.
    float rim_=abs(dot((viewMatrix*vec4(slope_,0.)).xyz,normalize(vViewPosition)))/max(length(slope_),1e-3);
    if(cloth.b>.6&&rim_<(.10+.62*max(0.,lane_(s1*.83+own.x*3.)*.62+lane_(s2*.9+y_*40.)*.52-.44))*smoothstep(.0085,.003,w_)*smoothstep(1.8,2.8,around.w)*smoothstep(-.09,-.03,y_))discard;}
   float covered=max(cloth.r,max(cloth.g,cloth.b));
   skin_=(1.-covered)*smoothstep(1.25,1.7,c_.r/max(c_.b,.01));
   // Through the gap over the strap of a cap one looks into a hollow head, at the inner side of a brow with the sun on it. There is hair in there. Only there: some of them were scanned with the arms held out as high as the neck, and those are no heads.
   if(SLOT(66).w>.5&&rest_.y>brimMe.y-.06&&abs(rest_.z)<.13&&dot((viewMatrix*vec4(slope_,0.)).xyz,normalize(vViewPosition))<-.10*length(slope_)){within_=1.;covered=1.;skin_=0.;cloth=vec3(0.,0.,.04);c_=mix(vec3(1.25,.95,.70)*max(meanMe.z,.012),mane.rgb,mane.a)*(.45+.35*lane_(rest_.z*140.+3.*lane_(rest_.y*60.)));}
   // Skin gives back a third of the light and no more. In a studio it was lit until it was as light as paper, and under our sun arms were chalk.
   // How light it is there says the skin round about and not the point itself, or brows, lids and lips fade with the forehead and a face has no features at five metres.
   {const vec3 L=vec3(.2126,.7152,.0722);float y_=max(dot(c_,L),1e-3),b_=y_;if(skin_>.2&&around.w<18.)b_=mix(clamp(dot(tileGrad_(on_,lay_,dU_*8.,dV_*8.,isB1).rgb,L),y_*.5,y_*2.),y_,smoothstep(10.,18.,around.w));
    // Seventy cheeks in the sun on photographs of these rings have 201, 148 and 126, ours had 242, 173 and 135, in the shade 134, 86 and 54. What a studio
    // lamp and the curve of the film add to the red and take from the blue comes off here.
    float t_=b_<.20?1.:.30+.14/b_;vec3 k_=max(c_,vec3(1e-3)),q_=k_;float gb_=k_.g/k_.b,rg_=k_.r/k_.g,fair_=smoothstep(.03,.18,b_);
    q_.r=k_.g*mix(rg_,1.60+.55*(rg_-1.60),step(1.60,rg_));q_.b=k_.g/mix(gb_,1.24+mix(.6,.22,fair_)*(gb_-1.24),step(1.24,gb_));q_*=y_/max(dot(q_,L),1e-3);c_=mix(c_,q_*t_,skin_);}
   // Arms of the library are pink as if they had been scalded: three and a half times as much red as green, where skin in the sun has twice as much, and dark skin a little more.
   if(skin_>.1){float y_=max(dot(c_,vec3(.2126,.7152,.0722)),1e-3),most_=mix(2.75,2.05,smoothstep(.05,.22,y_)),red_=c_.r/max(c_.g,1e-3);if(red_>most_){float g_=c_.r/(most_+.22*(red_-most_));vec3 k_=vec3(c_.r,g_,min(c_.b*g_/max(c_.g,1e-3),g_/1.32));k_*=y_/max(dot(k_,vec3(.2126,.7152,.0722)),1e-3);c_=mix(c_,k_,skin_);}}
   // Lashes and the shade of the brow: from three metres on an eye is a dark mark in a face. The pictures of the library have it as light as the cheek.
   if(cloth.b<.5&&around.w<16.){vec4 o=brimMe,e=LOOK(me);vec2 h=rest_.xy-o.xy;float c=cos(o.z),d=sin(o.z);vec2 at_eye=vec2(abs(rest_.z-e.z)-e.w,o.y+h.x*d+h.y*c-e.y),lid=(at_eye-vec2(0.,.004))/vec2(.0165,.0052),ball=at_eye/vec2(.0175,.0085);
    c_*=mix(vec3(1.),vec3(.40,.36,.35),step(e.x-.05,o.x+h.x*c-h.y*d)*max(.62*exp(-dot(lid,lid)),.42*exp(-dot(ball,ball)))*smoothstep(1.7,3.2,around.w));}
   hair_=cloth.b;gloss_=max((1.-covered)*.35,cloth.b*clamp(.42+.9*lines_,.05,.85)*mix(.15,1.,smoothstep(2.,7.,around.w)));
   // Nobody has white shoes who has stood in a ring for a day: the sand sits in them, most of it along the sole.
   c_*=mix(vec3(1.),vec3(.66,.59,.50),(1.-covered)*(1.-smoothstep(.02,.125,rest_.y-meanMe.w)));
   // Pale trainers of one plain white looked like socks. The upper is grey cloth, and its rubber sole stays paler and is worn at the toe.
   {float up_=rest_.y-meanMe.w,pale_=(1.-covered)*smoothstep(.34,.52,l)*(1.-smoothstep(.100,.112,up_));c_*=mix(vec3(1.),mix(vec3(.80,.77,.71),vec3(.36,.37,.40)*(.82+.36*fract(own.x*37.+.3)),smoothstep(.021,.025,up_)),pale_);c_*=1.-.45*pale_*exp(-pow((up_-.023)/.0035,2.));}
  }else if(code<1.5)c_=tone_.rgb*tone_.rgb;
  else if(code<2.5){c_=tone_.rgb*tone_.rgb;gloss_=1.;}
  else{c_=code<3.5?SLOT(66).rgb:SLOT(67).rgb;
   // A cap is six pieces of cotton with a seam between them, a dark line where the band lies on the brow, rows of stitches on the peak and an edge that is
   // bound. It has been washed and has lain in a car: the top is bleached and nothing on it is as smooth as a helmet.
   if(tone_.g<.998&&around.w<20.){float t_=tone_.g*255./254.,near_=1.-smoothstep(5.,20.,around.w),up_=1.-smoothstep(.63,.655,t_),d_=.6*lane_(rest_.x*61.+own.x*40.+2.*lane_(rest_.z*47.))+.4*lane_(rest_.z*83.+3.*lane_(rest_.y*71.+own.x*9.));
    cap_=near_*(d_-.5)*up_;c_=mix(c_,vec3(dot(c_,vec3(.3,.5,.2)))*1.2+.010,(.10+.24*hash_(own.x*13.))*(.5+d_)*smoothstep(.62,.15,t_)*up_);c_*=1.+.30*cap_;
    c_*=1.-near_*up_*(.38*(1.-smoothstep(.03,.17,tone_.r))*smoothstep(.06,.16,t_)+.24*exp(-pow((t_-.612)/.022,2.)));
    float r_=(t_-.65)/.35*7.;c_*=1.-(1.-up_)*(.07*(1.-smoothstep(.06,.20,abs(fract(r_)-.5)))*(1.-smoothstep(4.,8.,around.w))*step(.5,r_)+.20*smoothstep(.955,.975,t_));}}
  diffuseColor.rgb=mix(c_,vec3(dot(c_,vec3(.2126,.7152,.0722))),.08*smoothstep(18.,75.,around.w))*SLOT(54).y;
  vec3 lean_=normalize(slope_)*(1.-2.*within_);if(cap_!=0.)lean_=normalize(lean_+cap_*vec3(.55,.2,-.5));
  // And it takes its light from the round of the head, not from the way each sheet happens to lie.
  if(tone_.w<.5&&cloth.b>.05){vec4 pl=SLOT(52);float s=sin(pl.w),c=cos(pl.w);vec3 k_=at_-SLOT(62).xyz;float l_=max(length(k_),.01);k_/=l_;lean_=normalize(mix(lean_,vec3(s,0.,c)*k_.x+vec3(0.,k_.y,0.)+vec3(-c,0.,s)*k_.z*sign(SLOT(53).w),.75*min(1.,cloth.b*1.4)*smoothstep(.24,.15,l_)));}
  {vec4 pl=SLOT(52);float s=sin(pl.w),c=cos(pl.w),f=sign(SLOT(53).w);vec3 n=vec3(lean_.x*s+lean_.z*c,lean_.y,f*(-lean_.x*c+lean_.z*s));
   vec4 e0=SLOT(58),w0=SLOT(59),e1=SLOT(60),w1=SLOT(61),h0=SLOT(62);shut_=(1.-.75*hides(at_,n,e0.xyz,w0.xyz,.046))*(1.-.75*hides(at_,n,e1.xyz,w1.xyz,.046))*(1.-.5*hides(at_,n,h0.xyz,h0.xyz+vec3(0.,.02,0.),.105)*step(at_.y,h0.y-.06));}
  ahead_=smoothstep(.14,.34,at_.x)*smoothstep(-.02,.12,at_.y);`)
   // A head of hair is thousands of threads and no polished ball: along its rim black hair shone white under every mast. The peak of a cap is cotton as well.
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n material.specularF90=mix(.75,.22,max(hair_,step(2.5,tone_.w)));material.specularColor*=1.-.6*max(hair_,step(2.5,tone_.w));')
   .replace('#include <roughnessmap_fragment>',`float roughnessFactor=gloss_>.9?.16:mix(.88,.56,max(skin_,gloss_));${wet?'{float w_=SLOT(56).w*(.36+.64*clamp(lean_.y*1.4+.25,0.,1.));diffuseColor.rgb*=1.-.45*w_*(1.-.6*skin_);roughnessFactor*=1.-.4*w_;}':''}`)
   .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(lean_,0.)).xyz);if(tone_.w>.5&&dot(normal,vViewPosition)<0.)normal=-normal;')
   .replace('#include <aomap_fragment>',`#include <aomap_fragment>
  #if NUM_DIR_LIGHTS>0
  // Combed hair shines in a band across the strands, white where the light glances off them and in the colour of the hair a little lower, where it
  // has been through them. Every lock breaks the band at another height. Without it dark hair was a helmet from behind.
  if(hair_>.1&&around.w<36.){
   vec3 up_=(viewMatrix*vec4(0.,1.,0.,0.)).xyz,to_=normalize(vViewPosition),half_v=normalize(to_+directionalLights[0].direction),t_=normalize(up_-normal*dot(up_,normal)+vec3(.02,0.,.01)),lit_=reflectedLight.directDiffuse/max(diffuseColor.rgb,vec3(.004));
   float o_=.10+.55*lines_+.10*(lane_(rest_.z*31.+own.x*7.)-.5),a_=dot(normalize(t_+normal*(o_-.12)),half_v),b_=dot(normalize(t_+normal*(o_+.14)),half_v),near_=1.-smoothstep(20.,36.,around.w);
   reflectedLight.directSpecular+=hair_*near_*lit_*(/* From an arm's length one sees the sheets this hair is made of, and light on them was grey paint. */vec3(mix(.040,.105,smoothstep(2.,7.,around.w)))*pow(max(0.,1.-a_*a_),46.)*clamp(.55+2.2*lines_,.10,1.5)+(diffuseColor.rgb*1.1+.012)*pow(max(0.,1.-b_*b_),11.));}
  // The brim of a hat and the peak of a cap keep the sun off a face. Where the way to the sun goes through the brim, as it lies round this head, there is shade.
  {float hat_=SLOT(67).w,big_=abs(hat_);vec3 r_=rest_-SLOT(63).xyz;if(big_>.1&&dot(r_,r_)<.16&&r_.y<.078*big_){
   vec4 pl=SLOT(52),q=SLOT(10);q.xyz=-q.xyz;float s=sin(pl.w),c=cos(pl.w);vec3 w_=(vec4(directionalLights[0].direction,0.)*viewMatrix).xyz,l_=vec3(w_.x*s+w_.z*c,w_.y,(-w_.x*c+w_.z*s)*sign(SLOT(53).w));l_+=2.*cross(q.xyz,cross(q.xyz,l_)+q.w*l_);
   if(l_.y>.05){float t_=(.078*big_-r_.y)/l_.y;vec2 h_=(r_.xz+l_.xz*t_)/big_-vec2(-.008,0.);float soft_=.03+.25*t_,e_=hat_>0.?length(h_/vec2(.183,.168)):min(length(h_/vec2(.113,.096)),h_.x>0.?max(abs(h_.y)/.092,h_.x/(.193-.055*pow(abs(h_.y)/.092,2.))):9.);
    float in_=1.-.90*(1.-smoothstep(1.-soft_,1.+soft_,e_))*smoothstep(.40,.26,t_);reflectedLight.directDiffuse*=in_;reflectedLight.directSpecular*=in_;}}}
  #endif
  ${crowdLit}
  #if NUM_DIR_LIGHTS>0
  reflectedLight.directDiffuse*=vec3(1.)+vec3(.20,.05,-.01)*skin_*exp(-5.*max(0.,dot(normal,directionalLights[0].direction)));
  #endif
  reflectedLight.indirectDiffuse*=shut_;reflectedLight.indirectSpecular*=shut_;`)
 }
 m.customProgramCacheKey=()=>'crowd-scan4'+wet+mode
 const most=slots*(1+wearable.length),mesh=new Company(g,m,most);mesh.name=has0?'Scanned people':'The public, near';mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.receiveShadow=mesh.castShadow=mesh.userData.ownShade=true;mesh.visible=false
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
 depth.onBeforeCompile=s=>{
  vertex(s,stage);if(!has1)return
  s.uniforms.tiles1={value:pictures[1][0]};s.uniforms.book1Start=book1Start
  s.fragmentShader='uniform mediump sampler2DArray tiles1;uniform float book1Start;varying vec2 on_;varying vec4 tone_;flat varying float layer_;\n'+s.fragmentShader.replace('#include <map_fragment>','vec2 dU_=dFdx(on_),dV_=dFdy(on_);if(tone_.w<.5&&layer_>=book1Start-.5&&textureGrad(tiles1,vec3(on_,layer_-book1Start),dU_,dV_).a<.42)discard;')
 }
 depth.customProgramCacheKey=()=>'crowd-scan-shadow2'+(has1?1:0);mesh.customDepthMaterial=depth
 const ids=[mesh._indirectTexture,order(most)],starts=[mesh._multiDrawStarts,new Int32Array(most)],counts=[mesh._multiDrawCounts,new Int32Array(most)],shown=[0,0],prevShown=[-1,-1],dirty=[true,true]
 const use=(pass:0|1)=>{mesh._multiDrawStarts=starts[pass];mesh._multiDrawCounts=counts[pass];mesh._multiDrawCount=shown[pass];mesh._indirectTexture=ids[pass]}
 mesh.onBeforeRender=()=>use(0);g.addEventListener('dispose',()=>{scanMeta.dispose();for(const t of [...ids,mesh._matricesTexture])t.dispose();depth.dispose()})
 return {mesh,use,layerOf,
  begin(pass:0|1){shown[pass]=0;dirty[pass]=false},
  // Whoever is beside the lens has every triangle. The things are small and go with the first two levels.
  draw(pass:0|1,row:number,i:number,level:0|1|2|3,has:readonly Wear[]){
   let tri=0;const r=runs[i],arr=ids[pass].image.data as unknown as Uint32Array
   const one=([from,n]:[number,number])=>{const k=shown[pass];if(k>=most)return;if(arr[k]!==row){arr[k]=row;dirty[pass]=true}starts[pass][k]=from;counts[pass][k]=n;shown[pass]++;tri+=n/3}
   one(r.levels[Math.min(level,r.levels.length-1)]);for(let j=0;j<has.length;j++){const w=has[j];if(level<2||w==='cap')one(r.things[w]!)}return tri
  },
  end(pass:0|1){if(dirty[pass]||shown[pass]!==prevShown[pass]){ids[pass].needsUpdate=true;prevShown[pass]=shown[pass]}if(!pass)mesh.visible=shown[0]>0;return shown[pass]},
  fill(r:T.WebGLRenderer){if(has0)for(const t of pictures[0])r.initTexture(t);if(has1)for(const t of pictures[1])r.initTexture(t)}}
}
