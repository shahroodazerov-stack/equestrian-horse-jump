// The rest of the Real Club de Polo as it lies round the ring: courts for tennis and padel between the stand and the avenue, clay at the far end, and
// the two pools behind the clubhouse. The survey has a house of nineteen metres where the larger one is. Places and sizes from the aerial picture of
// the country (PNOA, IGN Espana, CC BY 4.0).
import type {Corner} from '../../../content/small'
import {lot,washed} from '../lived'
import type {Building} from '../../estate'
import type {Work} from '../parts'
import {Face} from '../joinery'
import {paint} from '../surfaces'
import {facing} from './bits'
import {parasol} from './marquee'
import {slabs} from './yard'
const {hypot,max,round,floor}=Math
// The first two corners run along the fence with the gates; so many courts side by side, and their colour.
type Courts={a:Corner,c:Corner,d:number,n:number,hue:number,out:number,padel?:boolean}
const courts:readonly Courts[]=[
 {a:[-83,-26.6],c:[-61.4,-26.8],d:21.6,n:2,hue:0x6f8b72,out:0x5d7a63},
 {a:[-97.6,-.8],c:[-55.4,1.6],d:20.6,n:3,hue:0x75896c,out:0x64795f},
 {a:[-111,28.2],c:[-75,49],d:20.5,n:3,hue:0x6a8a6e,out:0x587a60},{a:[-120,49.4],c:[-87,69],d:19,n:3,hue:0x73866c,out:0x607560},
 {a:[-21,-105],c:[13,-105],d:32,n:2,hue:0xb85a38,out:0xa85032},{a:[14.6,-111],c:[32,-111],d:25,n:1,hue:0xb85a38,out:0xa85032}]
export function polo(k:Work){
 const {b,low}=k,W=paint('steel',0xe9e9e2),P=paint('steel',0x2f4a3a),N=paint('fibre',0x24332b),tape=paint('canvas',0xf0f0ea)
 courts.forEach((q,i)=>{const {f,L}=facing(b,q.a,q.c),w=L/q.n,clay=q.hue===0xb85a38
  // Behind the front line of the fence lies the ground, court beside court.
  const at=(u:number,o:number):Corner=>{const p=f.at(u,0,-o);return [p[0],p[2]]}
  slabs(b,paint('render',q.out),[at(0,0),at(L,0),at(L,q.d),at(0,q.d)],.03,{w:5,d:7,yaw:f.yaw,tone:(x,y)=>{const t=.88+.16*lot([x,y,i]);return [t,t,t*.97]}})
  for(let j=0;j<q.n;j++){const m=w*(j+.5),hw=q.padel?w/2-.3:min_(w*.40,5.49),hd=q.padel?q.d/2-.4:q.d*.36,mid=q.d/2,line=(u0:number,o0:number,u1:number,o1:number)=>{const e=.035;b.quad(W,f.at(u0-(u0===u1?e:0),.062,-o0+(o0===o1?e:0)),f.at(u1+(u0===u1?e:0),.062,-o0+(o0===o1?e:0)),f.at(u1+(u0===u1?e:0),.062,-o1-(o0===o1?e:0)),f.at(u0-(u0===u1?e:0),.062,-o1-(o0===o1?e:0)))}
   b.quad(paint('render',q.hue),f.at(m-hw,.05,-mid+hd),f.at(m+hw,.05,-mid+hd),f.at(m+hw,.05,-mid-hd),f.at(m-hw,.05,-mid-hd))
   for(const e of [-1,1]){line(m-hw,mid+e*hd,m+hw,mid+e*hd);line(m-hw,mid+e*hd*.54,m+hw,mid+e*hd*.54);line(m+e*hw,mid-hd,m+e*hw,mid+hd);b.pipe(P,[f.at(m+e*(hw+.5),0,-mid),f.at(m+e*(hw+.5),1.07,-mid)],.05,5)}line(m,mid-hd*.54,m,mid+hd*.54)
   // The net hangs a hand lower in the middle.
   for(const e of [-1,1]){b.leaf(N,f.at(m,.08,-mid),f.at(m+e*(hw+.5),.08,-mid),f.at(m+e*(hw+.5),1.05,-mid),f.at(m,.92,-mid));b.leaf(tape,f.at(m,.89,-mid),f.at(m+e*(hw+.5),1.02,-mid),f.at(m+e*(hw+.5),1.08,-mid),f.at(m,.95,-mid))}
   if(!clay&&!low&&lot([i,j,96])<.5)for(const e of [-1,1])k.person(...f.at(m+e*2,.06,-mid+e*hd*.8),false,f.yaw+(e>0?Math.PI:0))}
  // Fence of dark green wire on posts, three and a half metres high behind the base lines, cloth on the lower half where the wind comes from.
  const sides:readonly (readonly [Corner,Corner])[]=[[at(0,0),at(L,0)],[at(L,0),at(L,q.d)],[at(L,q.d),at(0,q.d)],[at(0,q.d),at(0,0)]]
  sides.forEach(([a,c],s)=>{const g=facing(b,a,c),h=q.padel?3:3.6,n=max(1,round(g.L/(low?6:3)));for(let j=0;j<n;j++){const u=g.L*j/n,v=g.L*(j+1)/n;b.pipe(P,[g.f.at(u,0,0),g.f.at(u,h,0)],.035,4);if(s!==1)b.leaf(paint('canvas',0x2c4a39),g.f.at(u,.1,.02),g.f.at(v,.1,.02),g.f.at(v,1.9,.02),g.f.at(u,1.9,.02));if(!low)for(let y=2.2;y<h;y+=.42)b.pipe(P,[g.f.at(u,y,0),g.f.at(v,y,0)],.008,3)}b.pipe(P,[g.f.at(0,h,0),g.f.at(g.L,h,0)],.03,4)})})
 // Lamps over the courts, four heads to a mast.
 for(const [x,z] of [[-84,-27],[-61,-49],[-77,1],[-98,-21],[-93,38],[-104,9]] as const){b.pipe(paint('zinc',0x9ea3a2),[[x,0,z],[x,9,z]],.09,low?5:8,.06);for(const e of [-1,1])b.slab(paint('steel',0x3a3f42),x+e*.5,9,z,.55,.12,.34,'')}
 // The pavilion among the courts: white posts, a slatted roof, chairs in its shade.
 {const f=new Face(b,-66,0,15.6,.05);f.box(paint('timber',0xdedad0),-10,10,2.7,2.86,-9.4,0,'');for(const u of [-9.6,-3.2,3.2,9.6])for(const o of [-.3,-9.1])f.box(W,u-.07,u+.07,0,2.7,o-.07,o+.07,'bt');f.box(paint('render',0xd9cfbd),-5,5,0,2.6,-8.6,-5.6,'b');f.box(paint('glass',0x33434a),-4.4,4.4,.3,2.2,-5.6,-5.56,'kb')}
 // ---- the pools, brown tiles round one, lawn and parasols round both
 const pool=(p:readonly Corner[])=>{b.quad(paint('glass',0x3f9fc8),[p[0][0],.10,p[0][1]],[p[3][0],.10,p[3][1]],[p[2][0],.10,p[2][1]],[p[1][0],.10,p[1][1]]);for(let i=0;i<4;i++){const {f,L}=facing(b,p[i],p[(i+1)%4]);f.box(paint('stone',0xe9e4d6),-.3,L+.3,0,.16,-.4,.1,'b')}}
 slabs(b,paint('brick',0xb98a68),[[82,-38],[109,-36],[108,-18],[81,-20]],.03,{w:2,d:2,yaw:.05,tone:(i,j)=>{const t=.84+.24*lot([i,j,97]);return [t,t,t]}});slabs(b,paint('brick',0xb98a68),[[93,-11],[121,-9],[120,11],[92,9]],.03,{w:2,d:2,yaw:.05,tone:(i,j)=>{const t=.84+.24*lot([i,j,98]);return [t,t,t]}})
 pool([[85.6,-32.6],[106,-31.2],[105.4,-21.8],[85,-23.2]]);pool([[96.6,-7.8],[117,-6.4],[116.4,3.6],[96,2.2]]);pool([[108,4.4],[116.6,5],[116.4,8],[107.8,7.4]])
 for(let i=0;i<(low?8:24);i++){const r=(j:number)=>lot([i,j,99]),x=80+12*r(1)+(i%3===0?24*r(2):0),z=i%3===0?-15+3*r(3):-8+22*r(3);parasol(k,x,.02,z,1.2+.3*r(4),2.3,[0xeceae2,0x2f6a58,0xe4d7ba][floor(3*r(5))],i);if(!low&&r(6)<.6)washed(b,[.9,.9,.9],()=>b.slab(paint('canvas',0xdfe3e2),x+.9,.3,z+.4,.65,.1,1.9,'b'))}
}
const min_=(a:number,c:number)=>a<c?a:c
// What the survey has wrong here: two pools as houses, the hall of the centenary and the pavilion in the garden half as high again as they are.
export const clubHouses=(b:Building):Building|undefined=>{
 let x=0,z=0;const n=b.p.length/2;for(let i=0;i<n;i++){x+=b.p[2*i]/n;z+=b.p[2*i+1]/n}
 if(hypot(x-107,z)<6||hypot(x-96,z+28)<6)return undefined
 return b.n==='The Garden'?{...b,h:5.8}:b.n==='Saló del Centenari'?{...b,h:8.2}:b}
