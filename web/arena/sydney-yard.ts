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
import {house} from './sydney-house'
import type {Signs} from './sydney-signs'

const {PI,sin,cos,hypot,max,round,floor}=Math
const hash=(a:number,b=0)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-floor(s)}
// ---------------------------------------------------------------- the pavilions
// Square, white timber, a hipped roof of grey corrugated sheet. The side with the way in has four posts, and opposite of it the last
// third stands free under the corner of the roof (photographs 0853, 0866 and 1042).
function pavilion(s:Stage,q:Signs,x:number,z:number,yaw:number,seed:number){
 const {low}=s,b=new Body(),root=group(s.root,x,0,z);root.rotation.y=yaw;root.name='Pavilion'
 const white=paint('steel',0xe9e7df),tin=paint(low?'sheet':'steel',seed?0x98938a:0x8f8c84),trim=paint('steel',0xa5a299),dark=paint('render',0x2a2c2b),chalk=paint('fibre',0xe8e6df)
 const h=1.425,wide=2*h,y0=.38,e=1.785,eave=y0+2.45,rise=1.1,top=eave+rise,low_=eave-.30
 // A place on one of the four sides: k turns from the way in to the right, u runs along it, out is how far from the middle.
 const on=(k:number,u:number,y:number,out=h):P3=>{const c=[1,0,-1,0][k],n=[0,1,0,-1][k];return [u*c+out*n,y,out*c-u*n]}
 // It stands on a skid, so that a tractor can draw it away.
 b.quad(paint('timber',0x8f8877),[-h,y0,h],[h,y0,h],[h,y0,-h],[-h,y0,-h],[1,0,0])
 for(let k=0;k<4;k++){b.bar(white,on(k,-h,y0-.11,h-.02),on(k,h,y0-.11,h-.02),.04,.2,false);b.slab(white,...on(k,-h+.05,.14,h-.05),.1,.28,.1,'tb');if(!low)b.slab(paint('timber',0x6f6a5e),...on(k,0,.12,h-.4),.12,.24,.12,'tb')}
 b.slab(paint('timber',0x5c574d),0,.1,h+.24,.95,.05,.34);for(const u of [-.4,.4])b.slab(dark,u,.05,h+.24,.05,.1,.3,'tb')
 const back=-h+.05,deep=-h+.30*wide,posts:readonly (readonly [number,number,readonly P3[]])[]=[[back,-back,[[1,0,0],[0,0,-1]]],[-back,-back,[[-1,0,0],[0,0,-1]]],[-h+.27*wide,-back,[[1,0,0],[-1,0,0]]],[-h+.73*wide,-back,[[1,0,0],[-1,0,0]]],[back,deep,[[0,0,1],[0,0,-1]]],[-back,deep,[[0,0,1],[0,0,-1]]]]
 for(const [u,v,ways] of posts){
  b.bar(white,[u,y0,v],[u,eave-.02,v],.095,.095,false);if(low)continue
  b.slab(white,u,low_-.33,v,.145,.05,.145);b.slab(white,u,y0+.07,v,.125,.14,.125,'b')
  for(const w of ways){let o:P3=[u,low_-.31,v];for(let i=1;i<=4;i++){const a=i/4,r=.30*(1-cos(a*PI/2)),n:P3=[u+w[0]*r,low_-.31+.31*sin(a*PI/2),v+w[2]*r];b.bar(white,o,n,.045,.05,false);o=n}}
 }
 // Slats under the eave all round. Where a corner has no post the frame ends in a turned drop.
 for(let k=0;k<4;k++){b.bar(white,on(k,-h,eave-.05,h-.05),on(k,h,eave-.05,h-.05),.05,.07,false);b.bar(white,on(k,-h,low_,h-.05),on(k,h,low_,h-.05),.05,.06,false);if(!low)for(let i=0;i<17;i++){const u=-h+wide*(i+.5)/17;b.bar(white,on(k,u,low_+.02,h-.05),on(k,u,eave-.08,h-.05),.055,.02,false)}}
 for(const u of [back,-back]){b.slab(white,u,low_+.06,back,.075,.32,.075);b.turn(white,u,back,[[0,low_-.2],[.035,low_-.165],[.02,low_-.12],[.03,low_-.1]],low?4:7);b.slab(white,u,y0+.49,back,.085,.98,.085,'b')}
 // Rails with crosses between the posts.
 const rail=(k:number,u0:number,u1:number,n:number)=>{const at=(u:number,y:number)=>on(k,u,y0+y,h-.05);b.bar(white,at(u0,.92),at(u1,.92),.075,.05,false);b.bar(white,at(u0,.15),at(u1,.15),.05,.06,false);for(let i=0;i<n;i++){const a=u0+(u1-u0)*i/n,c=u0+(u1-u0)*(i+1)/n;b.bar(white,at(a,.17),at(c,.89),.035,.055,false);b.bar(white,at(c,.17),at(a,.89),.035,.055,false);if(i)b.bar(white,at(a,.15),at(a,.92),.05,.06,false)}}
 rail(0,-h,-h+.27*wide,1);rail(0,-h+.73*wide,h,1);rail(1,-h,h-.3*wide,2);rail(1,h-.3*wide,h,1);rail(3,-h,-h+.3*wide,1);rail(3,-h+.3*wide,h,2);rail(2,-h,h,3)
 // The roof: sheet with its waves running down, a flashing on each hip, white boards and a gutter at the edge.
 const slope=hypot(e,rise),n=low?2:76
 for(let k=0;k<4;k++){
  const at=(i:number):[P3,P3]=>{const u=-e+2*e*i/n,t=1-Math.abs(u)/e,d=low?0:i%2?.0045:-.0045,o=(m:number):P3=>on(k,u,eave+rise*m+d*e/slope,e*(1-m)+d*rise/slope);return [o(0),o(t)]}
  for(let i=0;i<n;i++){const [a,d]=at(i),[c,f]=at(i+1),v=.95+.09*hash(floor(i/15)+k*7,seed);b.hue=[v,v,v];b.quad(tin,a,c,f,d,[0,1,0]);b.hue=undefined}
  b.bar(trim,on(k,-e,eave+.012,e),[0,top+.012,0],.15,.03,false);b.bar(white,on(k,-e,eave-.075,e-.02),on(k,e,eave-.075,e-.02),.03,.13,false);b.bar(tin,on(k,-e-.05,eave-.03,e+.02),on(k,e+.05,eave-.03,e+.02),.08,.07)
  b.quad(white,on(k,e,eave-.13,e),on(k,-e,eave-.13,e),on(k,-h,eave-.02,h-.05),on(k,h,eave-.02,h-.05))
 }
 b.quad(white,[-h,eave-.03,-h],[h,eave-.03,-h],[h,eave-.03,h],[-h,eave-.03,h],[1,0,0]);b.slab(trim,0,top+.02,0,.17,.05,.17,'b')
 // Two long navy cloths on the right side, a board at the way in.
 const world=(o:P3):P3=>{const c=cos(yaw),m=sin(yaw);return [x+o[0]*c+o[2]*m,o[1],z-o[0]*m+o[2]*c]},hang=(k:number,u0:number,u1:number,y1:number,y2:number,out:number,what:string)=>{const f=q.face(what),a=world(on(k,u0,y1,out)),c=world(on(k,u1,y1,out)),up=(o:P3):P3=>[o[0],y2,o[2]];q.print.quad(a,c,up(c),up(a),f);q.print.quad(c,a,up(a),up(c),f)}
 hang(1,-h+.05*wide,-h+.25*wide,y0+.06,eave-.05,h+.03,'tall');hang(1,-h+.48*wide,-h+.68*wide,y0+.05,eave-.05,h+.03,'tall');hang(0,h-.72,h-.08,y0+.02,y0+.98,h+.04,'notice')
 // A bin with its yellow lid stands in the corner of every photograph. A table, the radio, a cool box, cups, garden chairs.
 b.slab(paint('fibre',0x27302b),h-.42,y0+.47,h-.45,.5,.94,.52,'b');b.slab(paint('fibre',0xd9a927),h-.42,y0+.97,h-.45,.55,.07,.58,'b')
 b.slab(chalk,-.1,y0+.74,-.35,1.4,.04,.7,'');for(const [u,v] of [[-.72,-.62],[.52,-.62],[-.72,-.08],[.52,-.08]])b.pipe(dark,[[u,y0,v],[u,y0+.72,v]],.016,4);b.slab(dark,-.35,y0+.86,-.4,.32,.18,.22,'b');b.slab(chalk,.27,y0+.79,-.3,.3,.03,.22,'b');b.slab(paint('fibre',seed?0x2f6fb0:0xb33a30),-1.0,y0+.2,.95,.62,.4,.4,'b');b.slab(chalk,-1.0,y0+.43,.95,.64,.07,.42,'b')
 for(const [u,v,a] of [[-.5,.45,2.8],[.5,.5,3.3],[.9,-.75,1.2]] as const){const c=cos(a),m=sin(a),at=(i:number,y:number,o:number):P3=>[u+i*c+o*m,y,v-i*m+o*c];b.quad(chalk,at(-.22,y0+.45,.2),at(.22,y0+.45,.2),at(.22,y0+.45,-.2),at(-.22,y0+.45,-.2));b.leaf(chalk,at(-.22,y0+.5,-.21),at(.22,y0+.5,-.21),at(.2,y0+.88,-.28),at(-.2,y0+.88,-.28));for(const i of [-.2,.2]){for(const o of [-.19,.19])b.pipe(chalk,[at(i,y0,o*1.15),at(i,y0+.45,o)],.02,4);if(!low)b.pipe(chalk,[at(i*1.12,y0+.45,.19),at(i*1.12,y0+.66,.16),at(i*1.12,y0+.67,-.24)],.018,4)}}
 b.into(root);settle(root)
 // Two judges sit, somebody of the crew stands before the step or leans at the rail.
 const who=(u:number,v:number,sit:boolean,turn:number,y=y0)=>{const c=cos(yaw),m=sin(yaw);s.guests.push({x:x+u*c+v*m,y,z:z-u*m+v*c,yaw:yaw+turn,size:.96+.08*hash(u,seed),width:.95,kind:floor(hash(u,v)*8),shirt:floor(hash(v,u)*3),phase:hash(u,3)*6.28,lean:0,shade:.95,row:0,seated:sit})};who(-.5,.4,true,2.9);if(seed){who(.5,.45,true,3.2);who(-.75,-1.05,false,2.7)}else who(-.85,h+.5,false,2.75,0)
}
// Where the pavilions stand on a day with this course: as near as it lets them to where the photos show them.
const places=[[-9,22,-.13],[14.6,-29,-.77]] as const
function spots(s:Stage){
 const free=room(s.c),out:{x:number,z:number,yaw:number}[]=[]
 for(const [x0,z0,yaw] of places){let best=1e9,at:readonly [number,number]|undefined;for(let i=0;i<900;i++){const r=.62*Math.sqrt(i),a=i*2.39996,x=x0+r*cos(a),z=z0+r*sin(a);if(Math.abs(x)>33||Math.abs(z)>50||r>=best||out.some(o=>hypot(o.x-x,o.z-z)<16)||free.free({x,z,r:2.9,h:4})<.4)continue;best=r;at=[x,z]}if(at)out.push({x:at[0],z:at[1],yaw})}
 return out
}
// ---------------------------------------------------------------- poles
const lamps:readonly (readonly [number,number,number])[]=[[72.2,-41,-1],[72.3,-14,-1],[72.4,10.5,-1],[72,36,-1],[-79.4,-46,1],[-79.6,-8,1],[-79.4,30,1],[-34,-101,1],[31,-100,1]]
function flags(s:Stage,b:Body,low:boolean){
 // Navy cloth that the west wind holds half open. Two are the same as the state gave out, the third is newer.
 for(const [i,[x,z]] of ([[71.8,-37],[72.1,-3.4],[72,15.5],[72.2,27.6]] as const).entries()){const y=roadAt(x),h=8.6,pole=paint('zinc',0xd9dcdc);b.pipe(pole,[[x,y,z],[x,y+h,z]],.055,low?4:7,.035);b.turn(pole,x,z,[[.07,y+h],[.07,y+h+.1],[0,y+h+.14]],6);const c='#'+(i===2?0xb03428:[0x22306b,0x2a3c80,0,0x1f2b5c][i]).toString(16).padStart(6,'0');s.flown.push({at:[x+.04,y+h-.12,z],w:1.75,h:1.02,team:'cloth '+c,dir:.85+.2*(hash(i,3)-.5),force:.46+.14*hash(i,5),art:g=>{g.fillStyle=c;g.fillRect(0,0,60,40)}})}
 // Two more at the foot of the wall by the way out, only one of them with a flag.
 for(const [i,z] of [51.5,45.6].entries()){const x=42.5,h=9.2,pole=paint('zinc',0xe4e6e6);b.pipe(pole,[[x,0,z],[x,h,z]],.06,low?4:7,.036);b.turn(pole,x,z,[[.07,h],[.07,h+.1],[0,h+.14]],6);b.slab(paint('concrete',0xa9a598),x,.04,z,.5,.08,.5,'b');if(i)s.flown.push({at:[x+.04,h-.12,z],w:1.8,h:.95,team:'AUS',dir:.95,force:.36})}
}
// ---------------------------------------------------------------- the road on the left
const lot=[{make:'coach',z:12.2,yaw:PI/2,paint:0xc8c8c4,band:0x7c8a92},{make:'trailer',z:2.4,yaw:PI/2+.06,paint:0xc0c1bd,band:0x9a4a38},{make:'van',z:-9.2,yaw:PI/2-.05,paint:0xc7c8c6,band:0xe7e8e6},{make:'gooseneck',z:-34.6,yaw:-PI/2+.03,paint:0xc5c6c2,band:0x4c6f8c},{make:'continental',z:-48.6,yaw:PI/2-.03,paint:0xc2c4c3,band:0x30424f},{make:'trailer',z:-58.4,yaw:PI/2,paint:0x3a4248,band:0x9aa3a6}] as const
// Utes, estates and off-roaders: white and silver most of them, with the dust of a dry road up to the doors.
const day:readonly (readonly [Car['kind'],number,number,number,number,number,number?])[]=[
 ['SUV',-19.4,-101.8,.10,0x16181a,.35],['Pickup',.6,-103.4,1.48,0x2a2d30,.5],['Wagon',5.1,-103.1,1.61,0xb9bec0,.3],['Pickup',24.6,-101.5,.04,0xe9e9e6,.45],['SUV',31.2,-101.2,3.09,0xe6e7e5,.3],['Hatchback',40.7,-98.8,3.2,0xeceeee,.2],['Sedan',47.2,-97.2,3.34,0x3a4654,.3],
 ['Offroad',-55.4,-99.8,.42,0x6d6a55,.7],['Pickup',-81.4,-21.6,1.60,0xdcdedd,.5],['SUV',-81.9,-25.4,1.52,0x7b1f1f,.35],['Wagon',-81.6,24.8,1.66,0x2f4a3c,.4],['Pickup',-82.1,39.6,1.55,0xf0f0ee,.55],['Offroad',-81.7,44.1,-1.50,0xcfc6ae,.65],['SUV',81.2,-10.4,1.62,0xd3d6d7,.3],['Wagon',81.0,8.6,-1.55,0x1d2226,.25],['Hatchback',81.1,14.8,1.51,0xa8322b,.3]]
function road(s:Stage,b:Body,low:boolean){
 // Pale rails along the edge of the parking, white once.
 const m=paint('timber',0x9d978a);for(const [z0,z1] of [[56,20],[-14,-30],[-66,-74]] as const){const n=max(1,round((z0-z1)/2.6));for(let i=0;i<=n;i++){const z=z0+(z1-z0)*i/n,y=roadAt(-78),k=.82+.3*hash(i,z0);b.hue=[k,k,k*.97];b.bar(m,[-78.6,y-.2,z],[-78.6,y+1.12,z],.11,.11);if(i<n)for(const h of [.5,.98])b.bar(m,[-78.55,y+h,z],[-78.55,y+h+.03*(hash(i,h)-.5),z+(z1-z0)/n],.035,.095,false)}}b.hue=undefined
 const y=roadAt(-80)+.03;lorries(s.root,s.site,low,[...lot.map(p=>({make:p.make,x:-82+.8*hash(p.z,2),y,z:p.z,yaw:p.yaw,paint:p.paint,band:p.band,open:p.make==='coach'})),{make:'van',x:-46,y:roadAt(0),z:-100.5,yaw:.35,paint:0xc5c6c4,band:0xc9ccd0},{make:'trailer',x:62,y:roadAt(62),z:-93,yaw:-.7,paint:0xbbbcb8,band:0x2f4a66},{make:'coach',x:80.5,y:roadAt(80),z:-32,yaw:PI/2,paint:0xc8c8c3,band:0x8a2f2c},{make:'van',x:81,y:roadAt(80),z:32,yaw:-PI/2+.05,paint:0xbbbdbd,band:0x3b4a52},
  // Along the far side of the ring road stand the floats of those who came for the day, each behind its own ute.
  {make:'trailer',x:-31.5,y:roadAt(0),z:-101.4,yaw:.08,paint:0x23272a,band:0x8f979a},{make:'trailer',x:-9.6,y:roadAt(0),z:-102.2,yaw:PI-.11,paint:0xcbcccc,band:0x2c3f63},{make:'trailer',x:14.8,y:roadAt(14),z:-101.1,yaw:.05,paint:0x33383a,band:0xb8bdbf},{make:'gooseneck',x:-69,y:roadAt(0),z:-99.6,yaw:.52,paint:0x2a2e31,band:0x6d7579}])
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
 flags(s,b,low);road(s,b,low);tents(b,low);house(b,low);const screen=board(b)
 // Street lamps, each with one arm; for a class under lights every second one carries two floods as well.
 const lit=s.night||s.evening;for(const [x,z,e] of lamps){const y=roadAt(x),g=paint('zinc',0x8f979a),h=14.6;b.pipe(g,[[x,y,z],[x,y+h*.5,z],[x,y+h,z]],.13,low?5:8,.07);b.pipe(g,[[x,y+h,z],[x+e*.5,y+h+.35,z],[x+e*1.7,y+h+.45,z]],.045,low?3:5);b.slab(paint('fibre',0xc5cbcc),x+e*2,y+h+.44,z,.8,.12,.3,'')}
 b.into(root);settle(root,{cell:70})
 masts(s.root,lamps.map(([x,z])=>({x,z,h:12.6,ground:roadAt(x),pole:'none',lamps:{cols:3,rows:1,gap:[.72,.6],size:.56,form:'led'},aim:[0,z*.35],plain:true})),{lit,low,level:s.night?1:.3})
 // Riders and grooms along the rail of the road, never two in step.
 for(const [x,z,yaw] of [[-76.5,16.4,1.4],[-76.2,17.3,1.9],[-75.9,-3.2,1.2],[-76.8,-22.4,1.6],[-76.3,-23.3,1.1],[-75.4,-42,1.7],[73.4,-6,-1.4],[73.9,-7.2,-2.2],[73.2,4.4,-1.7],[-20.4,62.4,3.3],[-24.6,62,2.9],[-25.3,62.7,3.4],[29.4,62.9,2.7]] as const)s.guests.push({x,y:x<-30||x>40?roadAt(x):x<-22?.89:0,z,yaw,size:.93+.12*hash(x,z),width:.9+.15*hash(z,x),kind:floor(hash(x,1)*8),shirt:floor(hash(z,1)*3),phase:hash(x,2)*6.28,lean:0,shade:.95,row:0,seated:false})
 return {screen,things:at.map(p=>({x:p.x,z:p.z,r:2.5,h:4.4}))}
}
