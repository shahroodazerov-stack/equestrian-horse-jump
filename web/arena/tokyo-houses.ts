// The houses round the ring of Baji Koen, finished in 2019: the main office behind the far end, the riding hall behind the
// gate end, the operation centre at its side and the small house of the judges at the corner. Dark walls, long thin roofs on
// black ribs, balconies of glass, louvres of cedar.
import * as T from 'three'
import {group} from '../mesh'
import {pane} from '../glazing'
import {Body,type P3} from './body'
import {clear} from './parts'
import type {Stage} from './real/stage'
import {paint,settle} from './surfaces'

const {PI,cos,sin,floor,round,min}=Math
const hash=(a:number,b=0)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-floor(s)}
// The hall is clad in dark ribbed sheet, the houses beside it in split brick, one course prouder than the next (photograph 0008).
const wall=()=>paint('brick',0x57575b),clad=()=>paint('sheet',0x43464f),deep=()=>paint('render',0x1b1d21),frame=()=>paint('steel',0x24262a),rib=()=>paint('steel',0x27221f),pale=()=>paint('render',0xc3bcb3),lid=()=>paint('sheet',0x72777b),cedar=()=>paint('timber',0xc48a4c),soffit=()=>paint('timber',0x9d9893),stone=()=>paint('concrete',0x9a978f)
export type Yard={b:Body,open:ReturnType<typeof group>,dim:ReturnType<typeof group>,rooms:ReturnType<typeof group>,panes:ReturnType<typeof group>,low:boolean,end:()=>void}
// A house in a frame of its own: x along its front, z towards the ring. Glass goes to the two groups of the whole place.
export function yard(s:Stage,x:number,z:number,yaw:number,name:string):Yard{
 const root=group(s.root,x,0,z);root.rotation.y=yaw;root.name=name;const b=new Body(),hold=(g:ReturnType<typeof group>)=>{const k=group(g,x,0,z);k.rotation.y=yaw;return k}
 return {b,open:hold(halls(s)),dim:hold(screens(s)),rooms:hold(windows(s)),panes:hold(sheets(s)),low:s.low,end(){b.into(root);settle(root,{cell:90})}}
}
const kept=new WeakMap<Stage,{w:ReturnType<typeof group>,s:ReturnType<typeof group>,d:ReturnType<typeof group>,h:ReturnType<typeof group>}>()
const both=(s:Stage)=>{let k=kept.get(s);if(!k)kept.set(s,k={w:group(s.root),s:group(s.root),d:group(s.root),h:group(s.root)});return k}
export const windows=(s:Stage)=>both(s).w,sheets=(s:Stage)=>both(s).s,screens=(s:Stage)=>both(s).d,halls=(s:Stage)=>both(s).h
// A front of glass between two heights: rooms behind it, posts every `bay` metres, a rail across at `bar`.
function front(k:Yard,x0:number,x1:number,y0:number,y1:number,z:number,bay:number,bar?:number,dark:(i:number)=>boolean=()=>false,rooms=k.rooms){
 const {b,low}=k,n=round((x1-x0)/bay),v=(x1-x0)/n,big=low?4:2
 for(let i=0;i<n;i+=big){const e=min(n,i+big),a=x0+i*v,c=x0+e*v;if(dark(i))b.quad(deep(),[a,y0,z-.3],[c,y0,z-.3],[c,y1,z-.3],[a,y1,z-.3]);else pane(rooms,0x5d747c,(a+c)/2,(y0+y1)/2,z-.06,c-a,y1-y0,.05)}
 for(let i=0;i<=n;i++)b.slab(frame(),x0+i*v,(y0+y1)/2,z,.07,y1-y0,.14,'tbk')
 for(const y of bar?[y0+.06,bar,y1-.06]:[y0+.06,y1-.06])b.slab(frame(),(x0+x1)/2,y,z+.01,x1-x0,.1,.13,'lrk')
}
// After dark there is light behind the glass: small lamps under the ceiling in rows, some of them off, and here and there a room with
// yellow light in it where the guests stand. `rows`: from, to, height of the ceiling, front of the glass, metres apart, share that burns.
type Lamps=readonly (readonly [x0:number,x1:number,y:number,z:number,step:number,share:number])[]
type Room=readonly (readonly [x0:number,x1:number,y0:number,y1:number,z:number,k:number])[]
function behind(x:number,z:number,yaw:number,to:T.Object3D,rows:Lamps,lit:Room){
 const p:number[]=[],c:number[]=[],quad=(x0:number,x1:number,y0:number,y1:number,z:number,low:P3,high:P3)=>{for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){p.push(a?x1:x0,b?y1:y0,z);c.push(...(b?high:low))}}
 for(const [x0,x1,y,z,step,share] of rows)for(let i=0;x0+i*step<x1;i++){const r=hash(i,y+z);if(r>share)continue;const w=.10+.07*hash(i,3),k=1.1+1.6*hash(i,7),X=x0+i*step+.2*hash(i,5);quad(X-w,X+w,y-.05,y+.03,z,[k,k*.80,k*.52],[k,k*.80,k*.52])}
 // A lounge seen from below: orange light on the wall behind the tables, a dark ceiling, and between two bright bays one that somebody's
 // back or a curtain keeps dark. No two bays alike.
 for(const [x0,x1,y0,y1,z,k] of lit)for(let X=x0,i=0;X<x1-.1;X+=1.019,i++){
  const knot=hash(floor(i/5),y0),q=k*(hash(i,y0)<.30+.30*knot?.10:.45+.95*hash(i,z)),h=y1-y0,m=y0+h*(.42+.34*hash(i,9)),l=X+.10+.22*hash(i,2),r=min(x1,X+.98-.26*hash(i,4)),o=.8+.4*hash(i,6)
  quad(l,r,y0+.08,m,z,[.46*q,.17*q*o,.035*q*o],[.92*q,.40*q*o,.105*q*o]);quad(l,r,m,y1-.05,z,[.30*q,.105*q*o,.022*q],[.05*q,.018*q,.006*q])
  if(hash(i,11)<.16)quad(X+.3,X+.52,y1-.42,y1-.30,z,[1.5*k,1.1*k,.62*k],[1.5*k,1.1*k,.62*k])}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));m.name='Light behind the glass';m.position.set(x,0,z);m.rotation.y=yaw;m.renderOrder=4;m.castShadow=false;m.userData.noShadow=true;m.userData.emitter=true;to.add(m)
}
// Upright slats of cedar on a dark wall.
function louvre(k:Yard,yaw:number,o:P3,w:number,h:number,gap=.24){
 const {b,low}=k,g=low?.8:gap,n=round(w/g),c=cos(yaw),s=sin(yaw),at=(u:number,v:number,d:number):P3=>[o[0]+u*c+d*s,o[1]+v,o[2]-u*s+d*c]
 b.quad(paint('timber',0x4a2f1f),at(-w/2,0,.01),at(w/2,0,.01),at(w/2,h,.01),at(-w/2,h,.01))
 for(let i=0;i<n;i++){const u=-w/2+(i+.5)*g,a=g*.3,t=.09,q=.85+.3*hash(i,o[0]+o[2]);b.hue=low?undefined:[q,q*.98,q*.95];b.quad(cedar(),at(u-a,0,t),at(u+a,0,t),at(u+a,h,t),at(u-a,h,t),[0,1,0]);if(!low){b.quad(cedar(),at(u-a,0,0),at(u-a,0,t),at(u-a,h,t),at(u-a,h,0),[0,1,0]);b.quad(cedar(),at(u+a,0,t),at(u+a,0,0),at(u+a,h,0),at(u+a,h,t),[0,1,0])}}
 b.hue=undefined
}
// A thin roof given by its line from the front edge backwards: [z, height of its top]. Below it runs the underside to the glass.
function eave(k:Yard,x0:number,x1:number,line:readonly (readonly [number,number])[],glass:number,foot:number,ribs:readonly number[],half:number,under=1,lift=0){
 const {b,low}=k,[z0,y0]=line[0],t=.34
 for(let i=1;i<line.length;i++){const [a,p]=line[i-1],[c,q]=line[i];b.quad(lid(),[x0,p,a],[x1,p,a],[x1,q,c],[x0,q,c],[0,0,1])}
 // Seams of the sheet, a gutter at the edge, the edge itself in two steps.
 if(!low)for(let x=x0+.45;x<x1;x+=.9)for(let i=1;i<line.length;i++){const [a,p]=line[i-1],[c,q]=line[i];if(a-c>14&&i>3)continue;b.quad(lid(),[x-.012,p,a],[x-.012,p+.05,a],[x-.012,q+.05,c],[x-.012,q,c]);b.quad(lid(),[x+.012,p+.05,a],[x+.012,p,a],[x+.012,q,c],[x+.012,q+.05,c])}
 b.quad(pale(),[x0,y0-t*.55,z0],[x1,y0-t*.55,z0],[x1,y0+.02,z0],[x0,y0+.02,z0],[1,0,0]);b.quad(frame(),[x0+.1,y0-t,z0-.14],[x1-.1,y0-t,z0-.14],[x1-.1,y0-t*.55,z0-.14],[x0+.1,y0-t*.55,z0-.14],[1,0,0]);b.quad(pale(),[x0,y0-t*.55,z0-.14],[x1,y0-t*.55,z0-.14],[x1,y0-t*.55,z0],[x0,y0-t*.55,z0],[1,0,0])
 b.hue=[under,under*.97,under*.94];b.quad(soffit(),[x1,y0-t,z0-.14],[x0,y0-t,z0-.14],[x0,foot+lift,glass],[x1,foot+lift,glass],[1,0,0]);if(lift)b.quad(soffit(),[-half,foot,glass+.02],[half,foot,glass+.02],[half,foot+lift,glass+.02],[-half,foot+lift,glass+.02],[1,0,0]);b.hue=undefined
 for(const x of ribs){const w=.13,A:P3=[x,y0-t+.02,z0-.3],B:P3=[x,foot+lift,glass],d=lift?lift+.03:.62;for(const s of [-1,1])b.tri(rib(),...(s>0?[[x+w/2,A[1],A[2]],[x+w/2,B[1]-d,B[2]],[x+w/2,B[1],B[2]]]:[[x-w/2,A[1],A[2]],[x-w/2,B[1],B[2]],[x-w/2,B[1]-d,B[2]]]) as [P3,P3,P3]);b.quad(rib(),[x-w/2,A[1]-.06,A[2]],[x-w/2,B[1]-d,B[2]],[x+w/2,B[1]-d,B[2]],[x+w/2,A[1]-.06,A[2]]);b.quad(rib(),[x-w/2,A[1]-.06,A[2]],[x+w/2,A[1]-.06,A[2]],[x+w/2,A[1]+.02,A[2]],[x-w/2,A[1]+.02,A[2]])}
 // The gables: the wall follows the line of the roof, its edge stands over.
 for(const s of [-1,1]){const x=s>0?x1:x0;for(let i=1;i<line.length;i++){const [a,p]=line[i-1],[c,q]=line[i],Q:P3[]=[[x,p-t*.6,a],[x,q-t*.6,c],[x,q+.02,c],[x,p+.02,a]];s>0?b.quad(pale(),Q[0],Q[1],Q[2],Q[3],[0,0,1]):b.quad(pale(),Q[1],Q[0],Q[3],Q[2],[0,0,1]);b.quad(soffit(),[s>0?half:x,p-t*.6,a],[s>0?half:x,q-t*.6,c],[s>0?x:x0+x1-half,q-t*.6,c],[s>0?x:x0+x1-half,p-t*.6,a],[0,0,1])}}
}
function balcony(k:Yard,x0:number,x1:number,y0:number,y1:number,z:number,out:number){
 const {b}=k;b.quad(pale(),[x0,y1-.38,z+out],[x1,y1-.38,z+out],[x1,y1,z+out],[x0,y1,z+out],[1,0,0]);b.quad(stone(),[x0,y1,z+out],[x1,y1,z+out],[x1,y1,z-1.7],[x0,y1,z-1.7],[1,0,0]);b.quad(pale(),[x1,y1-.38,z+out],[x0,y1-.38,z+out],[x0,y0,z],[x1,y0,z],[1,0,0])
 for(const s of [-1,1]){const x=s>0?x1:x0,Q:P3[]=[[x,y1-.38,z+out],[x,y0,z],[x,y1,z],[x,y1,z+out]];s>0?b.quad(pale(),Q[0],Q[1],Q[2],Q[3]):b.quad(pale(),Q[1],Q[0],Q[3],Q[2])}
}
function glassRail(k:Yard,x0:number,x1:number,y:number,z:number,h=1.15){
 const n=round((x1-x0)/(k.low?6:1.8)),v=(x1-x0)/n;for(let i=0;i<n;i++)clear(k.panes,x0+(i+.5)*v,y+h/2,z,v-.03,h);k.b.slab(frame(),(x0+x1)/2,y+.06,z,x1-x0,.12,.06,'')
}
export function office(s:Stage){
 const k=yard(s,0,-59.4,0,'Main office'),{b}=k,w=38.2,l=-35.6,back=-25
 // From the ground to the walk nobody sees it from the ring: the stand is before it.
 b.quad(wall(),[l,0,0],[w,0,0],[w,5.2,0],[l,5.2,0]);b.quad(wall(),[w,0,back],[l,0,back],[l,15,back],[w,15,back])
 front(k,l,w,5.2,8.68,0,1.025,7.7,i=>i%19===10||i>41&&i<55||i>58&&i<64,k.dim)
 for(let x=-32.4;x<w;x+=5.8)b.slab(pale(),x,6.95,.22,.55,3.5,.45,'tbk')
 balcony(k,-37.4,40.3,8.62,9.4,0,3.1);glassRail(k,-37.4,40.3,9.4,3.02)
 front(k,l,w,9.4,12.1,-1.5,1.025,11.55,i=>i===41||i===65);b.slab(frame(),(l+w)/2,12.2,-.7,w-l,.16,1.7,'')
 // The upper floor has grey screens down behind its glass: one even slate.
 front(k,l,w,12.27,15.12,0,1.025,undefined,()=>false,k.dim)
 eave(k,-39.4,42.2,[[3.4,16.35],[-3,17],[-12,17.35],[-22,17.1],[-27.5,16.2]],.05,15.12,Array.from({length:24},(_,i)=>l+.7+i*3.09),w)
 for(const q of [-1,1]){const Y=q*PI/2,x=q>0?w:l;const Q:P3[]=[[x,0,0],[x,0,back],[x,16.4,back],[x,15.4,0]];q>0?b.quad(wall(),Q[0],Q[1],Q[2],Q[3]):b.quad(wall(),Q[1],Q[0],Q[3],Q[2]);for(const [z,n] of [[-10.9,5.2],[-16.3,5.2],[-21.6,4.6]])louvre(k,Y,[x,5.4,z],n,9.6);b.slab(frame(),x+q*.05,10.2,-2.2,.1,9.6,1.6,'')}
 if(s.night||s.evening)behind(0,-59.4,0,s.root,[[l+.9,w,8.28,.10,3.06,.85],[l+1.4,w,11.84,-1.40,2.04,.72],[l+2,w,14.75,.10,4.08,.30]],[[l+1.2,w-2.6,9.5,11.9,-1.42,1.15],[21,30.6,5.4,8.4,.08,.55],[-13,-7,5.4,8.4,.08,.16]])
 // On the roof one short brown vent. The head of the lift stays under the ridge, no photograph from the ring shows it.
 b.slab(paint('render',0x8d7f74),22.4,17.9,-12,1.1,1.6,1.1,'b')
 k.end()
}
// What stands behind the two fronts of the riding hall, for its glass is clear. Above one long room under the slope of the roof: round white columns close to
// the panes, the rods that hold the roof going down behind them, and at the far left, as the rider sees it, the gallery stair behind boards of cedar, which the
// low sun reaches when the rest is dark. Below the foyer: plaster the colour of straw on that side, dark panels on the other.
function indoors(k:Yard,l:number,r:number,sun=1){
 const {b,low}=k,dark=()=>paint('render',0x2e2b28),white=()=>paint('render',0xd6d2ca),straw=()=>paint('render',0xc9b48c),floor_=()=>paint('timber',0x54463a),Z=-8.6,n=low?8:14
 b.quad(floor_(),[l,9.5,-.1],[r,9.5,-.1],[r,9.5,Z],[l,9.5,Z],[1,0,0]);b.quad(dark(),[l,15.9,Z],[r,15.9,Z],[r,15.95,-.1],[l,15.95,-.1],[1,0,0]);b.quad(dark(),[l,9.5,Z],[r,9.5,Z],[r,15.9,Z],[l,15.9,Z],[1,0,0])
 // Doors, a lighter panel, a lit way through: nothing in a row.
 for(const [x,w,h,c] of [[-9.6,2.1,2.5,0x14130f],[-4.2,3.4,2.9,0x4b4138],[1.4,1.1,2.2,0x14130f],[7.3,4.6,2.7,0x453d36],[14.6,2.2,2.5,0x14130f],[21.7,5.2,3.1,0x4d443b]] as const)b.quad(paint('render',c),[x-w/2,9.5,Z+.03],[x+w/2,9.5,Z+.03],[x+w/2,9.5+h,Z+.03],[x-w/2,9.5+h,Z+.03])
 for(let x=l+3.4,i=0;x<r;x+=6.2,i++){
  const post=paint('render',i<5?0x9d9990:0x57554f);b.turn(post,x,-1.9,[[.16,9.5],[.16,15.9]],n);b.turn(post,x,-1.3,[[.15,5.2],[.15,8.8]],n)
  for(const [a,d] of i>5?[]:i===3?[[1.4,3.7]]:[[.5,3.6],[2.1,3.9]])if(!low||a<1)b.pipe(paint('render',0xaaa69d),[[x+a,15.7,-1.5],[x+a+d,11.7-.3*(i%2),-5.2]],.045,low?3:5)
 }
 // The stair: slats of cedar, cut off along its flight.
 const from=l+.3,top=-17.6,foot=-13.4,g=low?.9:.27;b.hue=[.9,1.2,1.2];b.quad(paint('timber',0x7d4f2c),[from,9.5,-3.2],[foot,9.5,-3.2],[top,15.6,-3.2],[from,15.6,-3.2],[0,1,0])
 for(let x=from,i=0;x<foot-.1;x+=g,i++){const h=x<top?15.6:9.5+6.1*(foot-x)/(foot-top),q=.98+.42*hash(i,3);b.hue=[q*.90,q*1.22,q*1.30];b.quad(cedar(),[x,9.5,-3.08],[x+g*.66,9.5,-3.08],[x+g*.66,h,-3.08],[x,h,-3.08],[0,1,0]);if(!low)b.quad(cedar(),[x+g*.66,9.5,-3.08],[x+g*.66,9.5,-3.2],[x+g*.66,h,-3.2],[x+g*.66,h,-3.08],[0,1,0])}
 b.hue=undefined;for(const y of [11,12.6,14.2])b.slab(paint('timber',0x6a4426),(from+min(top,foot))/2,y,-3.05,top-from,.07,.05,'k')
 b.bar(white(),[foot+.1,9.6,-2.9],[top+.1,15.7,-2.9],.16,.10)
 // The rail of the gallery, and cloth hung against the sun at the other end.
 if(!low){b.pipe(paint('steel',0x3a3c3f),[[l,10.6,-.7],[r,10.6,-.7]],.025,4);for(let x=l+1;x<r;x+=1.55)b.pipe(paint('steel',0x3a3c3f),[[x,9.5,-.7],[x,10.6,-.7]],.014,3)}
 for(const [x,w,y] of [[29.6,1.3,10.2],[32,1.25,10.1],[34.2,1.35,10.3]] as const)b.quad(paint('canvas',0x837563),[x-w/2,y,-.6],[x+w/2,y,-.6],[x+w/2,14.7,-.6],[x-w/2,14.7,-.6],[0,1,0])
 // Foyer.
 const z=-6.2;b.quad(paint('concrete',0x8a8378),[l,5.2,-.1],[r,5.2,-.1],[r,5.2,z],[l,5.2,z],[1,0,0]);b.quad(paint('render',0x8f8779),[l,8.78,z],[r,8.78,z],[r,8.78,-.1],[l,8.78,-.1],[1,0,0])
 for(let x=l,i=0;x<r-.1;i++){const w=min(r-x,2.6+3.4*hash(i,11)),sunny=x<-1.5,q=(sunny?sun:.42)*(.72+.5*hash(i,5)),back=z+(hash(i,8)<.34?-1.6:0),m=sunny?straw():hash(i,2)<.4?paint('timber',0x6b4a30):dark();b.hue=[q,q*.96,q*.88];b.quad(m,[x,5.2,back],[x+w,5.2,back],[x+w,8.78,back],[x,8.78,back],[1,0,0])
  b.hue=undefined;if(hash(i,4)<.5)b.quad(paint('render',0x191714),[x+w*.3,5.2,back+.03],[x+w*.3+1.05,5.2,back+.03],[x+w*.3+1.05,7.4,back+.03],[x+w*.3,7.4,back+.03]);else if(hash(i,6)<.5)b.slab(paint('render',0xddd8cb),x+w*.55,6.9,back+.05,.9,1.2,.03,'k')
  x+=w}
 b.quad(dark(),[l,5.2,z-1.62],[r,5.2,z-1.62],[r,8.78,z-1.62],[l,8.78,z-1.62],[1,0,0])
 // Red and white cloth on some of the columns.
 for(const [x,y] of [[-24.4,7.5],[-18.2,7.35],[-5.8,7.4]] as const){b.slab(paint('canvas',0xe9e4dc),x,y,-.70,.44,1.5,.02,'k');for(let i=0;i<4;i++)b.slab(paint('canvas',0xb5202c),x+(i%2?.09:-.09),y-.52+.34*i,-.685,.24,.20,.02,'k')}
}
export function hall(s:Stage){
 // Its front looks up the ring, so its right hand is our left.
 const k=yard(s,0,77,PI,'Riding hall'),{b}=k,l=-38,r=38.8
 const line:[number,number][]=[[3.4,18.05],[-1.2,16.75],[-6.4,15.6],[-12.6,14.25],[-19.4,13.05],[-26.5,11.85],[-34.5,10.8],[-47,9.35],[-64,8],[-76,7.7]],mid=(l+r)/2,w=(r-l)/2
 b.quad(wall(),[l,0,0],[r,0,0],[r,5.2,0],[l,5.2,0])
 front(k,l,r,5.2,8.8,0,1.55,8,()=>false,k.open);indoors(k,l,r,s.evening?2.3:1)
 balcony(k,l-2,r+2.2,8.85,9.5,0,3.6);glassRail(k,l-2,r+2.2,9.5,3.5)
 // The upper glass leans outwards, as the roof does.
 front(k,l,r,9.5,15.12,-.1,1.55,12.2,()=>false,k.open)
 eave(k,l-2.4,r+2.6,line,-.05,15.12,Array.from({length:25},(_,i)=>l+.6+i*3.12),r,.36,1.45)
 // The rail for the blinds that runs through the ribs and catches the low sun.
 b.slab(pale(),mid,16.66,2,r-l+4,.14,.1,'tb')
 // Skylights between the seams, from the shoulder down.
 for(let i=0;i<12;i++){const x=l+5.6+i*6.1,p=line[4],q=line[8];b.quad(paint('glass',0x3b4b55),[x-.95,p[1]+.25,p[0]],[x+.95,p[1]+.25,p[0]],[x+.95,q[1]+.25,q[0]],[x-.95,q[1]+.25,q[0]],[0,0,1]);for(const e of [-1,1])b.quad(lid(),[x+e*.95,p[1]-.2,p[0]],[x+e*.95,p[1]+.25,p[0]],[x+e*.95,q[1]+.25,q[0]],[x+e*.95,q[1]-.2,q[0]])}
 for(const q of [-1,1]){const x=q>0?r:l;for(let i=1;i<line.length;i++){const [a,p]=line[i-1],[c,v]=line[i],A=min(a,0);if(c>=A)continue;const h0=p+(v-p)*(a-A)/(a-c),Q:P3[]=[[x,0,A],[x,0,c],[x,v-.2,c],[x,h0-.2,A]];q>0?b.quad(clad(),Q[0],Q[1],Q[2],Q[3]):b.quad(clad(),Q[1],Q[0],Q[3],Q[2])}
  // A joint runs along it half way up, a second one lower down.
  for(const y of [8.6,4.1])b.slab(deep(),x+q*.02,y,-38,.05,.09,76,'')}
 k.end()
}
export function centre(s:Stage){
 // The operation centre: its long front looks west over the lane, its narrow one up the ring.
 const k=yard(s,48,78,-PI/2,'Operation centre'),{b}=k,L=83,D=35,top=16.4
 b.quad(wall(),[0,0,0],[L,0,0],[L,top,0],[0,top,0]);b.quad(wall(),[0,0,-D],[0,0,0],[0,top,0],[0,top,-D])
 for(let i=0;i<13;i++){const x=.6+i*6.1;louvre(k,0,[x+2.35,10.2,0],4.6,5.6);b.slab(deep(),x+5.35,13,.02,.9,5.6,.06,'k');front(k,x+.3,x+5.3,5.5,8.4,.02,1.25)}
 for(const y of [5.05,9.6])b.slab(pale(),L/2,y,.35,L,.3,.8,'k')
 b.slab(pale(),-.3,9.6,-D/2,.8,.3,D+1,'r');for(const [z,h] of [[-14.6,11],[-14.6,6.3]])front2(k,z,h)
 louvre(k,-PI/2,[0,10.2,-30.5],3.4,5.6)
 // Two roofs, the second set back.
 b.slab(lid(),L/2,top+.35,-D/2,L+4.4,.22,D+4.4,'b');b.slab(soffit(),L/2,top+.16,-D/2,L+4.2,.16,D+4.2,'t');b.slab(pale(),L/2,top+.3,-D/2,L+4.6,.26,D+4.6,'tb')
 b.slab(wall(),L/2+4,top+1.6,-D/2,L-14,2.2,D-13,'b');b.slab(pale(),L/2+4,top+2.8,-D/2,L-11,.26,D-10,'')
 k.end()
}
const front2=(k:Yard,z:number,y:number)=>{const {b}=k;b.slab(deep(),-.02,y+1.7,z,.06,3.4,3.1,'r');for(let i=-3;i<4;i++)b.slab(frame(),-.08,y+1.7,z+i*.5,.1,3.4,.06,'r');b.slab(frame(),-.08,y+2.3,z,.1,.08,3.1,'r')}
// The house of the judges and of the timekeepers stands askew at the corner, its glass towards the ring.
export function judges(s:Stage){
 const k=yard(s,-41.97,60.38,PI-.681,'House of the judges'),{b}=k,w=6.67,d=10.2,h=8.05,plum=()=>paint('render',0x211d21)
 b.quad(plum(),[-w,0,0],[w,0,0],[w,.5,0],[-w,.5,0]);front(k,-w+.5,w-3.4,.5,3.1,-.02,1.35,undefined,()=>false,k.open);b.quad(plum(),[-w,3.1,0],[w,3.1,0],[w,4.6,0],[-w,4.6,0]);front(k,-w+1.1,w-.2,4.6,6.7,.1,2.6,undefined,()=>false,k.open);
 // The jury sits here with its backs to a dark wall: a long desk, screens, a lamp left on, blinds half down where the sun comes in.
 {const D=()=>paint('render',0x26231f);b.quad(D(),[-w+.6,4.6,-3.4],[w-.1,4.6,-3.4],[w-.1,6.75,-3.4],[-w+.6,6.75,-3.4]);b.quad(D(),[-w+.6,6.72,-3.4],[w-.1,6.72,-3.4],[w-.1,6.72,0],[-w+.6,6.72,0]);b.quad(paint('timber',0x4a3b30),[-w+.6,4.62,0],[w-.1,4.62,0],[w-.1,4.62,-3.4],[-w+.6,4.62,-3.4])
  b.slab(paint('render',0xb9b5ab),0,5.36,-.75,2*w-2.4,.04,.7);for(const [x,h] of [[-4.6,.34],[-3.2,.3],[-1.1,.36],[.6,.3],[2.5,.34],[4.4,.3]] as const)b.slab(paint('render',0x101214),x,5.4+h/2,-.62,.55,h,.04)
  for(const [x,t] of [[w-1.6,1.15],[w-3.0,.55],[-w+2.4,.42]] as const)b.slab(paint('canvas',0xd8d4c9),x,6.68-t/2,-.10,1.24,t,.02)
  b.slab(paint('render',0x5b4a3a),-2.2,5.5,-3.36,1.5,1.7,.04);b.quad(D(),[-w+.5,.5,-3],[w-3.4,.5,-3],[w-3.4,3.1,-3],[-w+.5,3.1,-3]);b.slab(paint('render',0xc8c4ba),-2.6,1.9,-2.95,1.1,.8,.03);b.slab(paint('timber',0x6b4a30),.4,1.2,-2.2,2.2,1.3,.6)}
b.quad(plum(),[-w,6.7,0],[w,6.7,0],[w,h,0],[-w,h,0]);b.quad(plum(),[w-3.4,.5,0],[w,.5,0],[w,3.1,0],[w-3.4,3.1,0])
 b.slab(plum(),-w+.55,5.65,.02,1.1,2.1,.06,'k')
 for(const q of [-1,1]){const x=q*w,Q:P3[]=[[x,0,0],[x,0,-d],[x,h-.5,-d],[x,h,0]];q>0?b.quad(plum(),Q[0],Q[1],Q[2],Q[3]):b.quad(plum(),Q[1],Q[0],Q[3],Q[2]);if(q>0)continue;const g=group(k.open);g.position.set(x+q*.03,5.65,-2.4);g.rotation.y=q*PI/2;pane(g,0x5d747c,0,0,0,4.2,2.1,.05);b.slab(frame(),x+q*.05,6.7,-2.4,.1,.1,4.3,'');b.slab(frame(),x+q*.05,4.6,-2.4,.1,.1,4.3,'')}
 b.quad(plum(),[w,0,-d],[-w,0,-d],[-w,h-.5,-d],[w,h-.5,-d])
 const o=1.5,Y=(z:number)=>h+.12+(z+d/2)*.085;b.quad(lid(),[-w-o,Y(o+.6)+.2,o+.6],[w+o,Y(o+.6)+.2,o+.6],[w+o,Y(-d-o)+.2,-d-o],[-w-o,Y(-d-o)+.2,-d-o],[0,0,1]);b.quad(pale(),[w+o,Y(o+.6),o+.6],[-w-o,Y(o+.6),o+.6],[-w-o,Y(-d-o),-d-o],[w+o,Y(-d-o),-d-o],[1,0,0])
 b.quad(pale(),[-w-o,Y(o+.6),o+.6],[w+o,Y(o+.6),o+.6],[w+o,Y(o+.6)+.2,o+.6],[-w-o,Y(o+.6)+.2,o+.6],[1,0,0]);b.quad(pale(),[w+o,Y(-d-o),-d-o],[-w-o,Y(-d-o),-d-o],[-w-o,Y(-d-o)+.2,-d-o],[w+o,Y(-d-o)+.2,-d-o],[1,0,0])
 for(const q of [-1,1]){const x=q*(w+o),Q:P3[]=[[x,Y(o+.6),o+.6],[x,Y(-d-o),-d-o],[x,Y(-d-o)+.2,-d-o],[x,Y(o+.6)+.2,o+.6]];q>0?b.quad(pale(),Q[0],Q[1],Q[2],Q[3],[0,0,1]):b.quad(pale(),Q[1],Q[0],Q[3],Q[2],[0,0,1])}
 // Floods under the eave, one lamp by the door, a down pipe.
 if(!k.low)for(const x of [-w*.6,0,w*.6])b.slab(paint('steel',0xd8dcdc),x,Y(o)-.14,o-.1,.42,.2,.26);b.pipe(frame(),[[w-.25,h,.08],[w-.25,0,.08]],.05,6)
 k.end()
}
