// What stands on the grounds of Horsley Park round the ring: the pavilions of the judges on the sand, lamps and flags behind the
// stand, the kiosk, and up on the left road the lorries of whoever rides today.
import {group} from '../mesh'
import {lorries} from './lorries'
import {Body,type P3} from './body'
import type {Stage,Wall} from './real/stage'
import {masts} from './real/masts'
import {vehicles,type Car} from './real/vehicles'
import {room} from './ring-plan'
import {paint,settle} from './surfaces'
import {roadAt} from './sydney-bank'
import type {Signs} from './sydney-signs'

const {PI,sin,cos,hypot,max,round,floor}=Math
const hash=(a:number,b=0)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-floor(s)}
// ---------------------------------------------------------------- the pavilions
// Hexagonal, white timber, a grey hipped roof with a cap, rails crossed below and a board cut in curves under the eave.
function pavilion(s:Stage,q:Signs,x:number,z:number,yaw:number,seed:number){
 const {low}=s,b=new Body(),root=group(s.root,x,0,z);root.rotation.y=yaw;root.name='Pavilion'
 const white=paint('steel',0xe9e7df),tile=paint('sheet',seed?0x70756f:0x6a706e),dark=paint('render',0x2a2c2b),R=2.12,E=2.85,y0=.3,eave=2.62,top=4.02,p=(i:number,r:number,y:number):P3=>[r*sin(i*PI/3+PI/6),y,r*cos(i*PI/3+PI/6)]
 const mix=(a:P3,c:P3,t:number):P3=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t,a[2]+(c[2]-a[2])*t]
 for(let i=0;i<6;i++){
  const A=p(i,R,0),C=p(i+1,R,0),up=(o:P3,y:number):P3=>[o[0],y,o[2]]
  // It stands on a skid, so that a tractor can draw it away.
  b.quad(white,up(A,.06),up(C,.06),up(C,y0),up(A,y0));b.tri(paint('timber',0x8f8877),[0,y0,0],up(A,y0),up(C,y0));b.bar(white,up(A,y0),up(A,eave),.11,.11,false)
  const front=i===(seed?4:1);if(!front){for(const h of [y0+.12,y0+.92])b.bar(white,up(A,h),up(C,h),.07,.07,false);b.bar(white,up(A,y0+.15),up(C,y0+.89),.045,.06,false);b.bar(white,up(C,y0+.15),up(A,y0+.89),.045,.06,false);if(!low)for(const t of [.33,.66])b.bar(white,mix(up(A,y0+.12),up(C,y0+.12),t),mix(up(A,y0+.92),up(C,y0+.92),t),.05,.05,false)}
  else for(let k=0;k<2;k++)b.bar(white,mix(up(A,.1+k*.0),up(C,.1),.12),mix(up(A,.1),up(C,.1),.88),.5-k*.2,.12+k*.1)
  // Slats under the eave and a curved bracket at each post.
  b.bar(white,up(A,eave-.38),up(C,eave-.38),.05,.06,false);b.bar(white,up(A,eave-.03),up(C,eave-.03),.09,.12,false);if(!low){for(let k=1;k<13;k++)b.bar(white,mix(up(A,eave-.36),up(C,eave-.36),k/13),mix(up(A,eave-.06),up(C,eave-.06),k/13),.03,.022,false);for(const [m,n] of [[A,C],[C,A]] as const){let o=up(m,eave-.9);for(let k=1;k<=4;k++){const t=k/4,e=mix(up(m,eave-.9),up(n,eave-.9),.2*t*t);const w:P3=[e[0],eave-.9+.5*sin(t*PI/2),e[2]];b.bar(white,o,w,.05,.05,false);o=w}}}
  // Sheet from the eave to the cap, its ribs running down, and the lining under it.
  const a=p(i,E,eave+.02),c=p(i+1,E,eave+.02),d=p(i,.34,top),e=p(i+1,.34,top),k=.9+.16*hash(i,seed);b.hue=[k,k,k];b.quad(tile,a,c,e,d,[0,1,0]);b.hue=undefined;b.quad(white,c,a,up(A,eave+.12),up(C,eave+.12));b.quad(white,mix(a,[a[0],a[1]-.14,a[2]],1),mix(c,[c[0],c[1]-.14,c[2]],1),c,a);b.bar(paint('sheet',0x7f8582),a,d,.09,.06,false)
  if(!low)for(let j=1;j<13;j++)b.bar(tile,mix(a,c,j/13),mix(d,e,j/13),.028,.05,false)
 }
 b.turn(tile,0,0,[[.44,top-.03],[.42,top+.16],[.1,top+.42],[0,top+.5]],low?6:10)
 // Two navy cloths between posts, a table, the radio, a cool box, cups. One chair stands empty.
 const cloth=(i:number)=>{const A=p(i,R+.05,0),C=p(i+1,R+.05,0),l=hypot(C[0]-A[0],C[2]-A[2]),w=.95/l,f=q.face('side'),at=(t:number,y:number):P3=>{const o=mix(A,C,t),r=group(root);r.removeFromParent();const c=cos(yaw),n=sin(yaw);return [x+o[0]*c+o[2]*n,y,z-o[0]*n+o[2]*c]};q.print.quad(at(.5-w/2,y0+.95),at(.5+w/2,y0+.95),at(.5+w/2,y0+2.02),at(.5-w/2,y0+2.02),f);q.print.quad(at(.5+w/2,y0+.95),at(.5-w/2,y0+.95),at(.5-w/2,y0+2.02),at(.5+w/2,y0+2.02),f)}
 cloth(seed?1:4);cloth(seed?2:5)
 b.slab(paint('timber',0xb7a58a),.1,y0+.74,-.35,1.5,.05,.7,'');for(const [u,v] of [[-.6,-.6],[.8,-.6],[-.6,-.1],[.8,-.1]])b.pipe(dark,[[u,y0,v],[u,y0+.72,v]],.016,4);b.slab(dark,-.2,y0+.86,-.4,.32,.18,.22,'b');b.slab(paint('fibre',0xe8e6df),.42,y0+.79,-.3,.3,.03,.22,'b');b.slab(paint('fibre',seed?0x2f6fb0:0xb33a30),1.05,y0+.2,.75,.62,.4,.4,'b');b.slab(paint('fibre',0xf1f0ea),1.05,y0+.43,.75,.64,.07,.42,'b')
 for(const [u,v,a] of [[-.5,.45,2.8],[.55,.5,3.3],[-1.2,-.5,1.2]] as const){const c=cos(a),n=sin(a),at=(m:number,h:number,o:number):P3=>[u+m*c+o*n,h,v-m*n+o*c];b.quad(dark,at(-.22,y0+.45,.2),at(.22,y0+.45,.2),at(.22,y0+.45,-.2),at(-.22,y0+.45,-.2));b.leaf(dark,at(-.22,y0+.5,-.21),at(.22,y0+.5,-.21),at(.22,y0+.92,-.27),at(-.22,y0+.92,-.27));for(const m of [-.2,.2])for(const o of [-.19,.19])b.pipe(paint('zinc',0xa9adad),[at(m,y0,o),at(m,y0+.45,o)],.012,3)}
 b.into(root);settle(root)
 // Two judges sit, somebody of the crew leans at the rail and looks at the next fence.
 const who=(u:number,v:number,sit:boolean,turn:number)=>{const c=cos(yaw),n=sin(yaw);s.guests.push({x:x+u*c+v*n,y:y0,z:z-u*n+v*c,yaw:yaw+turn,size:.96+.08*hash(u,seed),width:.95,kind:floor(hash(u,v)*8),shirt:floor(hash(v,u)*3),phase:hash(u,3)*6.28,lean:0,shade:.95,row:0,seated:sit})};who(-.5,.4,true,2.9);if(seed)who(.55,.45,true,3.2);else who(-1.35,.2,false,-1.2)
}
// Where the pavilions stand on a day with this course: as near as it lets them to where the photos show them.
const places=[[-9,22,.35],[14.6,-29,-2.5]] as const
function spots(s:Stage){
 const free=room(s.c),out:{x:number,z:number,yaw:number}[]=[]
 for(const [x0,z0,yaw] of places){let best=1e9,at:readonly [number,number]|undefined;for(let i=0;i<900;i++){const r=.62*Math.sqrt(i),a=i*2.39996,x=x0+r*cos(a),z=z0+r*sin(a);if(Math.abs(x)>33||Math.abs(z)>50||r>=best||out.some(o=>hypot(o.x-x,o.z-z)<16)||free.free({x,z,r:2.9,h:4})<.4)continue;best=r;at=[x,z]}if(at)out.push({x:at[0],z:at[1],yaw})}
 return out
}
// ---------------------------------------------------------------- poles
const lamps:readonly (readonly [number,number,number])[]=[[72.2,-41,-1],[72.3,-14,-1],[72.4,10.5,-1],[72,36,-1],[-79.4,-46,1],[-79.6,-8,1],[-79.4,30,1],[-34,-101,1],[31,-100,1]]
function flags(b:Body,low:boolean){
 // Navy cloth that the west wind holds half open. Two are the same as the state gave out, the third is newer.
 for(const [i,[x,z]] of ([[71.8,-37],[72.1,-3.4],[72,15.5],[72.2,27.6]] as const).entries()){const y=roadAt(x),h=8.6,pole=paint('zinc',0xd9dcdc);b.pipe(pole,[[x,y,z],[x,y+h,z]],.055,low?4:7,.035);b.turn(pole,x,z,[[.07,y+h],[.07,y+h+.1],[0,y+h+.14]],6);const m=paint('canvas',i===2?0xc23b2e:[0x22306b,0x2a3c80,0,0x1f2b5c][i]),n=low?2:7,at=(u:number,v:number):P3=>{const a=.9+.25*sin(i*3+u*2.4),l=1.75*u;return [x+l*sin(a)*.72,y+h-.12-1.02*v-.55*u*u-.12*sin(u*5+i),z+l*cos(a)*.9+.12*sin(u*8+i)]};for(let k=0;k<n;k++)b.leaf(m,at(k/n,1),at((k+1)/n,1),at((k+1)/n,0),at(k/n,0))}
}
// ---------------------------------------------------------------- the road on the left
const lot=[{make:'coach',z:12.2,yaw:PI/2,paint:0xe9e9e4,band:0x7c8a92},{make:'trailer',z:2.4,yaw:PI/2+.06,paint:0xdfe0dc,band:0x9a4a38},{make:'van',z:-9.2,yaw:PI/2-.05,paint:0xe7e8e6,band:0xe7e8e6},{make:'gooseneck',z:-34.6,yaw:-PI/2+.03,paint:0xe5e6e2,band:0x4c6f8c},{make:'continental',z:-48.6,yaw:PI/2-.03,paint:0xe2e4e3,band:0x30424f},{make:'trailer',z:-58.4,yaw:PI/2,paint:0x3a4248,band:0x9aa3a6}] as const
// Utes, estates and off-roaders: white and silver most of them, with the dust of a dry road up to the doors.
const day:readonly (readonly [Car['kind'],number,number,number,number,number,number?])[]=[
 ['SUV',-19.4,-101.8,.10,0x16181a,.35],['Pickup',.6,-103.4,1.48,0x2a2d30,.5],['Wagon',5.1,-103.1,1.61,0xb9bec0,.3],['Pickup',24.6,-101.5,.04,0xe9e9e6,.45],['SUV',31.2,-101.2,3.09,0xe6e7e5,.3],['Hatchback',40.7,-98.8,3.2,0xeceeee,.2],['Sedan',47.2,-97.2,3.34,0x3a4654,.3],
 ['Offroad',-55.4,-99.8,.42,0x6d6a55,.7],['Pickup',-81.4,-21.6,1.60,0xdcdedd,.5],['SUV',-81.9,-25.4,1.52,0x7b1f1f,.35],['Wagon',-81.6,24.8,1.66,0x2f4a3c,.4],['Pickup',-82.1,39.6,1.55,0xf0f0ee,.55],['Offroad',-81.7,44.1,-1.50,0xcfc6ae,.65],['SUV',81.2,-10.4,1.62,0xd3d6d7,.3],['Wagon',81.5,6.6,-1.55,0x1d2226,.25],['Hatchback',81.1,14.8,1.51,0xa8322b,.3]]
function road(s:Stage,b:Body,low:boolean){
 // Pale rails along the edge of the parking, white once.
 const m=paint('timber',0x9d978a);for(const [z0,z1] of [[56,20],[-14,-30],[-66,-74]] as const){const n=max(1,round((z0-z1)/2.6));for(let i=0;i<=n;i++){const z=z0+(z1-z0)*i/n,y=roadAt(-78),k=.82+.3*hash(i,z0);b.hue=[k,k,k*.97];b.bar(m,[-78.6,y-.2,z],[-78.6,y+1.12,z],.11,.11);if(i<n)for(const h of [.5,.98])b.bar(m,[-78.55,y+h,z],[-78.55,y+h+.03*(hash(i,h)-.5),z+(z1-z0)/n],.035,.095,false)}}b.hue=undefined
 const y=roadAt(-80)+.03;lorries(s.root,s.site,low,[...lot.map(p=>({make:p.make,x:-82+.8*hash(p.z,2),y,z:p.z,yaw:p.yaw,paint:p.paint,band:p.band,open:p.make==='coach'})),{make:'van',x:-46,y:roadAt(0),z:-100.5,yaw:.35,paint:0xe5e6e4,band:0xc9ccd0},{make:'trailer',x:62,y:roadAt(62),z:-93,yaw:-.7,paint:0xd9dbd6,band:0x2f4a66},{make:'coach',x:80.5,y:roadAt(80),z:-32,yaw:PI/2,paint:0xe8e8e3,band:0x8a2f2c},{make:'van',x:81,y:roadAt(80),z:32,yaw:-PI/2+.05,paint:0xdadcdc,band:0x3b4a52},
  // Along the far side of the ring road stand the floats of those who came for the day, each behind its own ute.
  {make:'trailer',x:-31.5,y:roadAt(0),z:-101.4,yaw:.08,paint:0x23272a,band:0x8f979a},{make:'trailer',x:-9.6,y:roadAt(0),z:-102.2,yaw:PI-.11,paint:0xeceded,band:0x2c3f63},{make:'trailer',x:14.8,y:roadAt(14),z:-101.1,yaw:.05,paint:0x33383a,band:0xb8bdbf},{make:'gooseneck',x:-69,y:roadAt(0),z:-99.6,yaw:.52,paint:0x2a2e31,band:0x6d7579}])
 vehicles(group(s.root),day.map(([kind,x,z,yaw,paint,dust,y])=>({kind,x,z,yaw:yaw+PI/2,paint,dust,y:y??roadAt(x),far:true})),{low})
}
// The board with the time stands on a trailer at the far left corner of the road and looks down into the ring.
function board(b:Body):Wall{
 const x=-73.4,z=-65.6,yaw=1.05,y=roadAt(x),c=cos(yaw),n=sin(yaw),at=(u:number,h:number,o:number):P3=>[x+u*c+o*n,y+h,z-u*n+o*c],dark=paint('steel',0x191b1d),grey=paint('zinc',0x9ca1a3)
 b.bar(grey,at(-2.1,.62,-.5),at(2.1,.62,-.5),1.5,.16);b.bar(grey,at(2.1,.6,-.5),at(3.6,.5,-.5),.1,.1);for(const u of [-.55,.45])for(const o of [-1.25,.25])b.pipe(paint('fibre',0x1c1c1c),[at(u,.36,o-.12),at(u,.36,o+.12)],.35,10,.35,true);for(const u of [-1.9,1.9])for(const o of [-1.1,.1])b.pipe(grey,[at(u,0,o),at(u,.6,o)],.05,5);for(const u of [-.9,.9])b.bar(grey,at(u,.7,-.55),at(u,2.2,-.55),.16,.16)
 const w=4.3,h=2.45,h0=1.55;b.quad(dark,at(-w/2-.09,h0-.09,-.02),at(w/2+.09,h0-.09,-.02),at(w/2+.09,h0+h+.09,-.02),at(-w/2-.09,h0+h+.09,-.02));b.quad(dark,at(w/2+.09,h0-.09,-.34),at(-w/2-.09,h0-.09,-.34),at(-w/2-.09,h0+h+.09,-.34),at(w/2+.09,h0+h+.09,-.34));for(const e of [-1,1]){const u=e*(w/2+.09),Q=[at(u,h0-.09,-.02),at(u,h0-.09,-.34),at(u,h0+h+.09,-.34),at(u,h0+h+.09,-.02)];e>0?b.quad(dark,Q[0],Q[1],Q[2],Q[3]):b.quad(dark,Q[1],Q[0],Q[3],Q[2])}b.quad(dark,at(-w/2-.09,h0+h+.09,-.02),at(w/2+.09,h0+h+.09,-.02),at(w/2+.09,h0+h+.09,-.34),at(-w/2-.09,h0+h+.09,-.34))
 const [sx,sy,sz]=at(0,h0+h/2,.012);return {x:sx,y:sy,z:sz,yaw,w,h}
}
// White tents of whoever sells coffee and hats, behind the seats. Peaked roofs on alloy frames.
function tents(b:Body,low:boolean){
 for(const [x,z,w,yaw] of [[84,-28,6,.04],[84.4,-20.6,6,-.03],[79.6,20,3,.1],[79.8,23.4,3,.02]] as const){const y=roadAt(x),h=2.35,white=paint('canvas',0xf2f2ee),leg=paint('zinc',0xc3c7c8),c=cos(yaw),n=sin(yaw),at=(u:number,v:number,o:number):P3=>[x+u*c+o*n,y+v,z-u*n+o*c],r=w/2,k=[[-r,r],[r,r],[r,-r],[-r,-r]] as const,peak=at(0,h+w*.27,0)
  for(let i=0;i<4;i++){const [a,d]=k[i],[e,f]=k[(i+1)%4];b.pipe(leg,[at(a,0,d),at(a,h,d)],.035,low?3:5);b.tri(white,at(a,h,d),at(e,h,f),peak);b.leaf(white,at(a,h-.32,d),at(e,h-.32,f),at(e,h,f),at(a,h,d))}
  b.leaf(white,at(r-.05,0,-r+.04),at(-r+.05,0,-r+.04),at(-r+.05,h-.2,-r+.04),at(r-.05,h-.2,-r+.04));b.slab(paint('timber',0x9c8668),...at(0,.5,r-.7),w*.7,1,.6,'b')}
}
export function yard(s:Stage,q:Signs){
 const {low}=s,b=new Body(),root=group(s.root);root.name='Grounds';const at=spots(s);for(const [i,p] of at.entries())pavilion(s,q,p.x,p.z,p.yaw,i)
 flags(b,low);road(s,b,low);tents(b,low);const screen=board(b)
 // Street lamps, each with one arm; for a class under lights every second one carries two floods as well.
 const lit=s.night||s.evening;for(const [x,z,e] of lamps){const y=roadAt(x),g=paint('zinc',0x8f979a),h=14.6;b.pipe(g,[[x,y,z],[x,y+h*.5,z],[x,y+h,z]],.13,low?5:8,.07);b.pipe(g,[[x,y+h,z],[x+e*.5,y+h+.35,z],[x+e*1.7,y+h+.45,z]],.045,low?3:5);b.slab(paint('fibre',0xc5cbcc),x+e*2,y+h+.44,z,.8,.12,.3,'')}
 b.into(root);settle(root,{cell:70})
 masts(s.root,lamps.map(([x,z])=>({x,z,h:12.6,ground:roadAt(x),pole:'none',lamps:{cols:3,rows:1,gap:[.72,.6],size:.56,form:'led'},aim:[0,z*.35],plain:true})),{lit,low,level:s.night?1:.3})
 // Riders and grooms along the rail of the road, never two in step.
 for(const [x,z,yaw] of [[-76.5,16.4,1.4],[-76.2,17.3,1.9],[-75.9,-3.2,1.2],[-76.8,-22.4,1.6],[-76.3,-23.3,1.1],[-75.4,-42,1.7],[73.4,-6,-1.4],[73.9,-7.2,-2.2],[73.2,4.4,-1.7],[-20.4,62.4,3.3],[-24.6,62,2.9],[-25.3,62.7,3.4],[29.4,62.9,2.7]] as const)s.guests.push({x,y:x<-30||x>40?roadAt(x):x<-22?.89:0,z,yaw,size:.93+.12*hash(x,z),width:.9+.15*hash(z,x),kind:floor(hash(x,1)*8),shirt:floor(hash(z,1)*3),phase:hash(x,2)*6.28,lean:0,shade:.95,row:0,seated:false})
 return {screen,things:at.map(p=>({x:p.x,z:p.z,r:2.5,h:4.4}))}
}
