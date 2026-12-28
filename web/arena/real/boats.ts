// Boats in a harbour or off a beach: open day boats under their covers, cabin cruisers, fly bridges,
// yachts of three decks and a few masts. Each kind is drawn once and moored many times.
import * as T from 'three'
import {Body,type P3} from '../body'
import {lot} from '../lived'
import {paint,settle,structure} from '../surfaces'
import {group} from '../../mesh'
import type {Stage} from './stage'
import {aside} from './yard'

const {sin,cos,PI,hypot,max,min,abs}=Math
// x, z, where the bow points (0 is +z), kind, size, colour of the hull.
export type Berth={x:number,z:number,yaw:number,kind:number,size?:number,hull?:number}
const gel=0xf3f3ef,navy=0x1c2a3f
// Stations from the stern to the stem: place along the boat, half beam at the deck, height of the deck,
// half beam and height of the chine, depth of the keel. z runs to the bow.
type Station=readonly [number,number,number,number,number,number]
function hull(b:Body,s:readonly Station[],side:number,band:number|undefined,deck:number,low:boolean){
 const H=paint('steel',side),D=paint('fibre',deck),K=paint('steel',0x23303c),B=band===undefined?undefined:paint('steel',band)
 for(let i=1;i<s.length;i++){const p=s[i-1],q=s[i]
  for(const e of [-1,1]){
   const v=(o:Station,w:number,y:number):P3=>[e*w,y,o[0]],face=(m:ReturnType<typeof paint>,a:P3,c:P3,d:P3,g:P3)=>e>0?b.quad(m,a,c,d,g):b.quad(m,g,d,c,a)
   const mid=(o:Station,t:number):[number,number]=>[o[3]+(o[1]-o[3])*t**.7,o[4]+(o[2]-o[4])*t],k=B?.72:.55
   face(K,v(p,0,p[5]),v(p,p[3],p[4]),v(q,q[3],q[4]),v(q,0,q[5]))
   const [pw,py]=mid(p,k),[qw,qy]=mid(q,k)
   face(H,v(q,q[3],q[4]),v(p,p[3],p[4]),v(p,pw,py),v(q,qw,qy));face(B??H,v(q,qw,qy),v(p,pw,py),v(p,p[1],p[2]),v(q,q[1],q[2]))
   if(!low){const w=.05;face(D,v(q,q[1]+w,q[2]+.05),v(p,p[1]+w,p[2]+.05),v(p,max(0,p[1]-.12),p[2]+.05),v(q,max(0,q[1]-.12),q[2]+.05));face(D,v(q,q[1],q[2]-.05),v(p,p[1],p[2]-.05),v(p,p[1]+w,p[2]+.05),v(q,q[1]+w,q[2]+.05))}
  }
  b.quad(D,[-q[1],q[2],q[0]],[q[1],q[2],q[0]],[p[1],p[2],p[0]],[-p[1],p[2],p[0]])
 }
 const o=s[0];b.quad(H,[o[1],o[2],o[0]],[o[3],o[4],o[0]],[-o[3],o[4],o[0]],[-o[1],o[2],o[0]])
}
// A house on the deck: foot and head as [z of its back, z of its front, half width], and a band of dark glass round it.
function house(b:Body,y0:number,y1:number,foot:readonly [number,number,number],head:readonly [number,number,number],glass:readonly [number,number]|undefined,c=gel,pane=0x141b22){
 const M=paint('steel',c),G=paint('glass',pane),at=(t:number)=>[0,1,2].map(i=>foot[i]+(head[i]-foot[i])*t),cuts=glass?[0,glass[0],glass[1],1]:[0,1]
 const nose=(q:readonly number[]):P3[]=>[[-q[2],0,q[0]],[-q[2],0,q[1]-q[2]*.55],[-q[2]*.55,0,q[1]],[q[2]*.55,0,q[1]],[q[2],0,q[1]-q[2]*.55],[q[2],0,q[0]]]
 for(let j=1;j<cuts.length;j++){const A=nose(at(cuts[j-1])),C=nose(at(cuts[j])),a=y0+(y1-y0)*cuts[j-1],c=y0+(y1-y0)*cuts[j];for(let i=0;i<6;i++){const n=(i+1)%6;b.quad(j===2&&glass?G:M,[A[i][0],a,A[i][2]],[A[n][0],a,A[n][2]],[C[n][0],c,C[n][2]],[C[i][0],c,C[i][2]])}}
 const R=nose(head);for(let i=1;i<5;i++)b.tri(M,[R[0][0],y1,R[0][2]],[R[i][0],y1,R[i][2]],[R[i+1][0],y1,R[i+1][2]])
}
const rail=(b:Body,s:readonly Station[],from:number,h:number,low:boolean)=>{const m=paint('zinc',0xd5dadb),q=s.filter(o=>o[0]>=from);if(low||q.length<2)return;for(const e of [-1,1]){b.pipe(m,q.map(o=>[e*max(.02,o[1]-.07),o[2]+h,o[0]] as P3),.017,4);for(const o of q)b.pipe(m,[[e*max(.02,o[1]-.07),o[2],o[0]],[e*max(.02,o[1]-.07),o[2]+h,o[0]]],.014,3)}}
// A cover laced over a cockpit, high in the middle.
function cover(b:Body,z0:number,z1:number,w:number,y:number,rise:number,c:number){const m=paint('canvas',c),n=4,h=(t:number)=>rise*(.35+.65*sin(PI*min(1,t*1.15)));for(let i=0;i<n;i++){const a=i/n,e=(i+1)/n,A=z0+(z1-z0)*a,C=z0+(z1-z0)*e,u=(t:number)=>w*(1-.35*t*t);for(const s of [-1,1]){const p:P3[]=[[s*u(a),y,A],[0,y+h(a),A],[0,y+h(e),C],[s*u(e),y,C]];s>0?b.quad(m,p[0],p[1],p[2],p[3]):b.quad(m,p[3],p[2],p[1],p[0])}}
 b.tri(m,[-w,y,z0],[0,y+h(0),z0],[w,y,z0])}
const form=(L:number,B:number,F:number):Station[]=>[[-.5,.86,.82,.74,.06,-.22],[-.28,.98,.84,.84,.05,-.30],[-.02,1,.88,.84,.06,-.34],[.20,.92,.95,.70,.10,-.32],[.36,.68,1.04,.42,.20,-.24],[.46,.32,1.12,.13,.36,-.06],[.505,.03,1.17,.01,.62,.45]].map(([z,w,y,cw,cy,k])=>[z*L,w*B/2,y*F,cw*B/2,cy*F,k*F] as const)
export const kinds:readonly ((b:Body,low:boolean,hull_:number)=>void)[]=[
 // An open boat of six and a half metres under its cover, with an outboard.
 (b,low,c)=>{const s=form(6.6,2.45,.92);hull(b,s,c,undefined,0xe9e7de,low);cover(b,-3.0,1.5,1.05,.80,.62,0x2c3d5a);b.slab(paint('steel',0x1f2326),0,.95,-3.55,.42,.7,.5,'');b.slab(paint('steel',0x2b2f33),0,.3,-3.5,.2,.8,.25,'');rail(b,s,1.2,.34,low)},
 // A day boat with a screen, a console and a sun bed: half of them lie open.
 (b,low,c)=>{const s=form(7.6,2.6,1.0);hull(b,s,c,undefined,0xd9cfb8,low);house(b,.86,1.62,[-.4,1.1,.78],[-.1,.45,.62],[.35,.92],gel);b.slab(paint('canvas',0xe8e2d2),0,1.0,-2.2,1.9,.34,1.1,'b');b.slab(paint('canvas',0xe8e2d2),0,1.12,2.0,1.2,.16,1.2,'b');if(!low){const z=paint('zinc',0xd5dadb);for(const e of [-1,1])b.pipe(z,[[e*1.05,.86,-1.2],[e*1.0,2.35,-.9],[0,2.42,-.9]],.03,4)}b.leaf(paint('canvas',0x31435f),[-1.0,2.36,.2],[1.0,2.36,.2],[1.0,2.36,-1.9],[-1.0,2.36,-1.9]);rail(b,s,1.4,.42,low);b.slab(paint('steel',0xe9e9e6),0,.95,-4.0,.45,.8,.5,'')},
 // Nine metres and a half with a cabin forward.
 (b,low,c)=>{const s=form(9.6,3.2,1.25);hull(b,s,c,undefined,0xe4e1d7,low);house(b,1.12,1.72,[-.6,3.4,1.25],[-.6,2.2,1.02],[.30,.74],gel);house(b,1.70,2.62,[-1.2,1.0,1.18],[-1.0,.1,1.0],[.10,.86],gel);cover(b,-4.4,-1.1,1.32,1.10,1.25,0xe7e2d3);rail(b,s,1.8,.55,low);if(!low)b.pipe(paint('steel',0xf0f0ec),[[0,2.6,-.8],[0,3.7,-1.1]],.03,4)},
 // Thirteen metres, two decks to steer from.
 (b,low,c)=>{const s=form(13.4,4.2,1.65);hull(b,s,c,undefined,0xdcd6c6,low);house(b,1.48,2.45,[-3.0,4.6,1.72],[-3.0,2.8,1.45],[.28,.80],gel);house(b,2.42,3.10,[-4.4,1.9,1.62],[-4.4,.9,1.45],undefined,gel);house(b,3.08,3.62,[.1,1.2,1.2],[.1,.6,1.05],[.2,1],gel,0x2a3640);const m=paint('steel',gel);for(const e of [-1,1])b.bar(m,[e*1.35,3.1,-2.9],[e*1.1,4.75,-2.3],.14,.4);b.slab(m,0,4.8,-2.2,2.5,.12,.7,'');if(!low){b.pipe(m,[[0,4.8,-2.2],[0,6.1,-2.4]],.035,4);b.turn(m,-.6,-2.2,[[.24,4.86],[.26,5.05],[.14,5.25],[0,5.3]],7)}b.slab(paint('canvas',0xe9e3d4),0,3.28,-1.6,2.3,.34,1.3,'b');b.slab(paint('timber',0xb48d5c),0,.55,-7.0,3.7,.08,.9,'');rail(b,s,-.5,.7,low)},
 // A low sports boat of eleven metres with a hard top.
 (b,low,c)=>{const s=form(11.4,3.4,1.35);hull(b,s,c,undefined,0xb48d5c,low);house(b,1.20,1.62,[-1.0,4.0,1.35],[-1.0,3.0,1.15],undefined,gel);house(b,1.60,2.55,[-1.6,1.6,1.25],[-1.9,.2,1.0],[.06,.90],gel,0x10161c);b.slab(paint('canvas',0xd9d2c2),0,1.35,-3.8,2.5,.36,1.7,'b');b.slab(paint('steel',gel),0,1.35,-5.1,2.8,.4,.6,'b');rail(b,s,1.6,.42,low)},
 // A yacht of thirty-six metres.
 (b,low,c)=>{const s=form(36,7.6,3.7);hull(b,s,c,undefined,0xc9b48d,low);const m=paint('steel',gel);house(b,3.25,5.75,[-11.5,10.5,3.35],[-11.5,8.2,3.1],[.34,.80],gel);house(b,5.70,6.0,[-15.0,8.6,3.5],[-15.0,8.4,3.5],undefined,gel);house(b,5.98,8.25,[-8.5,6.0,2.9],[-8.5,3.4,2.6],[.30,.84],gel);house(b,8.2,8.48,[-12.0,4.6,3.0],[-12.0,4.4,3.0],undefined,gel);house(b,8.46,9.15,[-4.0,1.8,2.3],[-4.0,.9,2.1],[.25,.9],gel,0x2a3640)
  for(const e of [-1,1]){b.bar(m,[e*2.5,8.45,-5.5],[e*1.8,11.0,-4.4],.3,1.1);if(!low)for(const [z,y] of [[-14.5,3.3],[-11.8,6.0]])b.pipe(m,[[e*3.2,y,z],[e*3.2,y+2.5,z]],.07,5)}b.slab(m,0,11.05,-4.2,4.0,.25,1.7,'');b.pipe(m,[[0,11.1,-4.4],[0,14.0,-4.8]],.07,5);for(const e of [-1,1])b.turn(m,e*1.2,-4.2,[[.5,11.2],[.56,11.6],[.3,12.05],[0,12.1]],low?6:10)
  b.slab(paint('timber',0xb48d5c),0,.9,-18.8,6.0,.12,2.0,'');if(!low){for(const [y,z0,z1,w] of [[6.0,-15,-8.6,3.4],[8.48,-12,-4.2,2.9]])for(const e of [-1,1]){b.pipe(paint('zinc',0xd5dadb),[[e*w,y+.95,z0],[e*w,y+.95,z1]],.025,4);for(let z=z0;z<=z1;z+=1.6)b.pipe(paint('zinc',0xd5dadb),[[e*w,y,z],[e*w,y+.95,z]],.018,3)}for(let i=0;i<4;i++)b.slab(paint('canvas',0xefe9da),-1.6+(i%2)*3.2,3.75,-13.2+i*.6,1.3,.45,.8,'b')}rail(b,s,2,1.0,low)},
 // A sailing boat with its sail under a cover on the boom.
 (b,low,c)=>{const s=form(11.8,3.5,1.25);hull(b,s,c,undefined,0xc9b28c,low);house(b,1.10,1.62,[-1.8,3.2,1.15],[-1.8,2.7,.92],[.30,.72],gel);const m=paint('zinc',0xc9cfd1);b.pipe(m,[[0,1.4,1.0],[0,16.6,.8]],.085,low?4:6,.06);b.pipe(m,[[0,2.5,.9],[0,2.45,-3.9]],.07,4);b.pipe(paint('canvas',navy),[[0,2.85,.75],[0,2.72,-1.6],[0,2.62,-3.7]],.19,5,.10);for(const y of [6.4,11.4])b.bar(m,[-.75,y,.9],[.75,y,.9],.05,.03);const w=paint('steel',0x8b9294);b.pipe(w,[[0,16.4,.8],[0,1.5,5.8]],.012,3);b.pipe(w,[[0,16.4,.8],[0,1.3,-5.7]],.012,3);for(const e of [-1,1]){b.pipe(w,[[0,16.3,.8],[e*.75,11.4,.9],[e*.78,6.4,.9],[e*1.6,1.3,.8]],.012,3)}cover(b,-4.6,-1.7,1.1,1.25,1.0,navy);rail(b,s,1.4,.6,low)},
 // A motor yacht of twenty-five metres, older, with one open deck on top.
 (b,low,c)=>{const s=form(25,6.0,2.75);hull(b,s,c,undefined,0xc4ac80,low);const m=paint('steel',gel);house(b,2.45,4.55,[-7.8,7.4,2.6],[-7.8,5.6,2.35],[.30,.82],gel);house(b,4.52,4.80,[-10.4,5.8,2.75],[-10.4,5.5,2.75],undefined,gel);house(b,4.78,5.75,[-1.4,3.2,1.9],[-1.4,2.2,1.7],[.35,1],gel,0x2a3640)
  for(const e of [-1,1])b.bar(m,[e*2.1,4.8,-5.2],[e*1.7,6.9,-4.3],.22,.8);b.slab(m,0,6.95,-4.0,3.9,.16,2.6,'');b.pipe(m,[[0,7.0,-4.2],[0,9.6,-4.7]],.06,5);b.turn(m,.9,-4.2,[[.38,7.0],[.42,7.3],[.2,7.6],[0,7.7]],low?6:9);b.slab(paint('timber',0xa88758),0,.7,-13.1,4.6,.1,1.5,'')
  b.slab(paint('canvas',0xe9e2d0),0,5.1,-8.4,3.2,.45,1.5,'b');cover(b,-8.0,-5.4,1.0,4.8,1.0,0x3a4c69);rail(b,s,2.4,.7,low);if(!low)for(const e of [-1,1])b.pipe(paint('zinc',0xd5dadb),[[e*2.65,5.7,-10.2],[e*2.65,5.7,-1.6]],.022,4)},
 // A large sailing yacht, the masts of which stand over all the rest.
 (b,low,c)=>{const s=form(27,6.2,2.05);hull(b,s,c,undefined,0xb9966a,low);house(b,1.85,2.75,[-6.5,4.8,2.0],[-6.5,3.8,1.7],[.35,.80],gel);const m=paint('zinc',0xd9dcdc),K=paint('canvas',0xe6e0d0);b.pipe(m,[[0,2.0,3.4],[0,33.5,2.8]],.17,low?4:7,.09);b.pipe(m,[[0,3.6,3.1],[0,3.4,-6.4]],.13,5);b.pipe(K,[[0,4.15,2.8],[0,3.95,-2.4],[0,3.8,-6.2]],.34,6,.16);b.pipe(K,[[0,2.4,12.4],[0,31.0,3.3]],.11,4)
  for(const y of [10.5,18,25.5])b.bar(m,[-1.5,y,3.1],[1.5,y,3.1],.07,.04);if(!low)for(const e of [-1,1]){b.pipe(m,[[e*2.9,2.0,2.4],[e*1.5,18,3.1],[0,33,2.8]],.018,3);b.pipe(m,[[e*2.6,2.0,-11],[0,33.3,2.8]],.016,3)}rail(b,s,-9,.75,low)}
]
export function boats(s:Stage,list:readonly Berth[],level:number,o:{far?:number}={}){
 const out:T.InstancedMesh[]=[],far=o.far??95,at=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),p=new T.Vector3(),z=new T.Vector3()
 const heaps=new Map<string,Berth[]>();for(const b of list){const key=b.kind+'|'+(b.hull??gel)+'|'+(hypot(b.x,b.z)>far?1:0);heaps.set(key,[...heaps.get(key)??[],b])}
 for(const [key,mine] of heaps){
  const [kind,c,away]=key.split('|').map(Number),b=new Body(),g=group(s.root);kinds[kind](b,s.low||!!away,c);b.into(g);settle(g)
  for(const m of [...g.children])if(m instanceof T.Mesh){
   const e=new T.InstancedMesh(m.geometry,structure(s.low),mine.length)
   mine.forEach((v,i)=>{const r=(j:number)=>lot([v.x,v.z,j])-.5,k=v.size??1;q.setFromAxisAngle(up,v.yaw+.05*r(1)).multiply(new T.Quaternion().setFromEuler(new T.Euler(.02*r(2),0,.05*r(3))));e.setMatrixAt(i,at.compose(p.set(v.x,level+.04*r(4),v.z),q,z.set(k*(1+.05*r(5)),k,k*(1+.07*r(6)))));const t=.90+.12*(r(7)+.5);e.setColorAt(i,new T.Color(t,t,t*(.97+.05*(r(8)+.5))))})
   e.name='Boats in the harbour';e.castShadow=!s.low&&!away;e.receiveShadow=true;e.computeBoundingSphere();aside(s).add(e);out.push(e)
  }
  s.root.remove(g)
 }
 return out
}
// Boats side by side along a line from a to c, their sterns to it: `side` 1 is to the left of the way.
export function moor(a:readonly [number,number],c:readonly [number,number],side:1|-1,o:{kinds:readonly number[],gap?:number,size?:readonly [number,number],full?:number,seed:number,away?:number}):Berth[]{
 const L=hypot(c[0]-a[0],c[1]-a[1]),dx=(c[0]-a[0])/L,dz=(c[1]-a[1])/L,nx=side*dz,nz=-side*dx,wide=[2.6,2.8,3.4,4.5,3.6,8.2,3.7,6.6,6.8],long=[6.6,7.6,9.6,13.4,11.4,36,11.8,25,27],large=(k:number)=>k===5||k>6,list:Berth[]=[];let t=.8,i=0
 while(t<L-1){const r=(j:number)=>lot([o.seed,i,j]),kind=o.kinds[Math.floor(r(1)*o.kinds.length)],k=(o.size?.[0]??.9)+((o.size?.[1]??1.12)-(o.size?.[0]??.9))*r(2),w=wide[kind]*k;i++
  if(t+w>L)break
  if(r(3)<(o.full??.92)){const d=(o.away??.7)+long[kind]*k/2+.5*r(4),m=t+w/2,bow=r(5)<.18?PI:0;list.push({x:a[0]+dx*m+nx*d,z:a[1]+dz*m+nz*d,yaw:Math.atan2(nx,nz)+bow*(large(kind)?0:1),kind,size:k,...(r(6)<(large(kind)?.34:.09)&&kind!==0?{hull:large(kind)?[navy,0x6b757c,0xd9d3c2][Math.floor(r(8)*3)]:navy}:{})})}
  t+=w+(o.gap??.45)+.5*r(7)}
 return list
}
