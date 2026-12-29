// The stables of Markopoulo on the slope behind the bank: ninety low houses of cream render under clay tiles, set round yards as
// combs, a road round all of them. Seen on the aerial photographs 0289 and 0386; the map has every outline. The horses of the great
// stand's days still live in them, so doors stand open and no two roofs have the same red.
import {placeOf} from '../estate'
import {group} from '../mesh'
import {Body,type P3} from './body'
import type {Stage} from './real/stage'
import {paint,settle} from './surfaces'

const {sin,floor,hypot,max,min,round}=Math
const hash=(a:number,b=0)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-floor(s)}
// Which houses of the map these are: the landscape leaves them to this file.
type Mat=ReturnType<typeof paint>
export const stabled=(b:{k:number})=>b.k===4
export function stables(s:Stage){
 const place=placeOf('athens');if(!place)return
 const {low}=s,b=new Body(),lime=paint('render',0xe6d9bc),foot=paint('render',0xb9a684),clay=paint('tile',0xa65f46),ridge=paint('render',0x8c4f3b),eave=paint('timber',0x6a5646),dark=paint('render',0x1c1a18),white=paint('render',0xf0ebdd),zinc=paint('zinc',0xb2b6b5),leaf=['0x5b4431','0x3f5a48','0x6d4a35'].map(c=>paint('timber',+c))
 for(const [k,q] of place.buildings.filter(stabled).entries()){
  // The long axis of the outline, and how far it reaches both ways.
  const p=q.p,n=p.length/2;let ux=1,uz=0,l=0;for(let i=0;i<n;i++){const j=(i+1)%n,x=p[2*j]-p[2*i],z=p[2*j+1]-p[2*i+1],d=hypot(x,z);if(d>l){l=d;ux=x/d;uz=z/d}}
  let a0=1e9,a1=-1e9,c0=1e9,c1=-1e9;for(let i=0;i<n;i++){const a=p[2*i]*ux+p[2*i+1]*uz,c=-p[2*i]*uz+p[2*i+1]*ux;a0=min(a0,a);a1=max(a1,a);c0=min(c0,c);c1=max(c1,c)}
  if(c1-c0>a1-a0){[ux,uz]=[-uz,ux];[a0,a1,c0,c1]=[c0,c1,-a1,-a0]}
  const A=(a1-a0)/2,C=(c1-c0)/2,ma=(a0+a1)/2,mc=(c0+c1)/2,X=ma*ux-mc*uz,Z=ma*uz+mc*ux,Y=q.y+.1,way=hypot(X,Z),near=!low&&way<300,wide=C>4.5,H=wide?3.35:2.95,rise=C*.36,over=.55,tone=.84+.30*hash(k,3)
  const at=(u:number,y:number,v:number):P3=>[X+ux*u-uz*v,Y+y,Z+uz*u+ux*v]
  for(const e of [-1,1]){
   // A long side: rows of half doors and small high windows, some open and dark, under the shade of the eaves.
   const f=(u:number,y:number,o=0):P3=>at(e*u,y,e*(C+o)),m=max(1,round(2*A/3.6)),w=2*A/m,W=(x0:number,x1:number,y0:number,y1:number,o:number,mat:Mat,h=1)=>{b.hue=h===1?undefined:[h,h,h];b.quad(mat,f(x0,y0,o),f(x1,y0,o),f(x1,y1,o),f(x0,y1,o));b.hue=undefined}
   W(-A,A,-1.6,.5,0,foot);W(-A,A,.5,H-.45,0,lime,.93+.10*hash(k,e));W(-A,A,H-.45,H,0,lime,.55)
   for(let i=0;i<m;i++){const u=-A+w*(i+.5),r=hash(i*3+k,e+5);if(r<.12)continue
    if(wide||r<.55){const o=hash(i,k+e);W(u-.62,u+.62,.02,1.28,.03,leaf[floor(hash(k,7)*3)]);W(u-.62,u+.62,1.34,2.32,.03,o<.62?dark:leaf[floor(hash(k,7)*3)]);if(near){W(u-.74,u-.62,.02,2.44,.05,white);W(u+.62,u+.74,.02,2.44,.05,white);W(u-.74,u+.74,2.32,2.44,.05,white);if(o<.62&&o>.2)W(u+.74,u+1.36,1.34,2.32,.06,leaf[floor(hash(k,7)*3)],.86)}}
    else{W(u-.55,u+.55,1.5,2.2,.03,dark);if(near){W(u-.68,u+.68,1.38,1.5,.08,white);W(u-.03,u+.03,1.5,2.2,.045,white)}}}
   // The slope above it in lengths, each a little off the next, a gutter along the edge.
   const g=(u:number,t:number,o=0):P3=>at(e*u,H-over*.36+(rise+over*.36)*t+o,e*(C+over)*(1-t)),r=low?1:max(1,round(2*A/4));for(let i=0;i<r;i++){const x0=-A-.35+(2*A+.7)*i/r,x1=-A-.35+(2*A+.7)*(i+1)/r,h=tone*(.93+.15*hash(i,k));b.hue=[h,h*(.97+.07*hash(k,i)),h*.98];b.quad(clay,g(x0,0),g(x1,0),g(x1,1),g(x0,1),[ux,0,uz])}b.hue=undefined
   b.quad(eave,g(A+.35,0,-.02),g(-A-.35,0,-.02),f(-A-.35,H-.02),f(A+.35,H-.02));if(!low)b.bar(zinc,g(-A-.35,0,-.02),g(A+.35,0,-.02),.11,.10)
   // The gable: white, a wide door on rails half open, a round hole for the air above it.
   const G=(t:number,y:number,o=0):P3=>at(e*(A+o),y,-e*t),D=(t0:number,t1:number,y0:number,y1:number,o:number,mat:Mat)=>b.quad(mat,G(t0,y0,o),G(t1,y0,o),G(t1,y1,o),G(t0,y1,o));b.hue=[.98,.98,.98];b.quad(white,G(-C,-1.6),G(C,-1.6),G(C,H),G(-C,H));b.tri(white,G(-C,H),G(C,H),G(0,H+rise));b.hue=undefined;D(-C,C,-1.6,.5,.02,foot)
   if(wide||hash(k,e+2)<.6){const d=wide?1.7:1.1,h=wide?2.75:2.25;D(-d,d,.02,h,.04,dark);D(d*(.1+.9*hash(k,e)),d*(.1+.9*hash(k,e))+d*1.1,.02,h+.06,.10,leaf[floor(hash(k,7)*3)]);if(near)b.bar(zinc,G(-d,h+.12,.12),G(d*2.1,h+.12,.12),.07,.07)}
   if(near)for(let i=0;i<6;i++){const u=i*1.0472,v=u+1.0472,y=H+rise*.36;b.tri(dark,G(0,y,.03),G(.30*Math.cos(u),y+.30*sin(u),.03),G(.30*Math.cos(v),y+.30*sin(v),.03))}
   // Barge boards along its edges.
   for(const c of [-1,1])b.quad(white,...(c>0?[G(C+over,H-over*.36-.12,.35),G(C+over,H-over*.36+.04,.35),G(0,H+rise+.04,.35),G(0,H+rise-.16,.35)]:[G(-C-over,H-over*.36+.04,.35),G(-C-over,H-over*.36-.12,.35),G(0,H+rise-.16,.35),G(0,H+rise+.04,.35)]) as [P3,P3,P3,P3])
  }
  b.bar(ridge,at(-A-.35,H+rise+.03,0),at(A+.35,H+rise+.03,0),.26,.12)
  // Cowls on the ridge of the long ones turn the air over; a tank and a mast for the lamp of the yard stand here and there.
  if(!low&&wide)for(let i=0,m=round(A/4.4);i<m;i++){const u=-A+(2*A)*(i+.5)/m;b.slab(zinc,...at(u,H+rise+.22,0),.55,.36,.55,'b');if(near)b.slab(zinc,...at(u,H+rise+.45,0),.82,.07,.82,'')}
  if(near&&hash(k,9)<.4){const [x,y,z]=at(A+3,0,C+2.2);b.pipe(zinc,[[x,y-.6,z],[x,y+6.4,z]],.06,5,.04);b.slab(paint('steel',0x8e9394),x+.3,y+6.4,z,.7,.12,.3)}
 }
 const root=group(s.root);root.name='Stables';b.into(root);settle(root,{cell:210});root.traverse(o=>{o.castShadow=o.receiveShadow=false;o.userData.noShadow=true})
}
