// Miami Beach behind the show on the sand: the hotels between 15th and 24th Street as they stand along Collins Avenue,
// outlines from the map, heights counted in storeys (tools/assets/places/skyline.py). The dune and its palms hide their
// feet. Only the tower of the Setai is close enough to be built floor by floor.
import type {Plan} from './city'
import {carry} from './harbour'
import {Kit,luck,part,Site,type P3} from './kit'
import plan_ from './miami.json'
import {raised,type Row} from './real'
import {clutter} from './roofs'
import {stained} from './towers'

const {hypot}=Math
type XZ=[number,number]
const grown=(q:XZ[],e:(x:number,z:number)=>number):XZ[]=>{const n=q.length;return q.map((p,i)=>{const a=q[(i+n-1)%n],c=q[(i+1)%n],u=[p[0]-a[0],p[1]-a[1]],v=[c[0]-p[0],c[1]-p[1]],l=hypot(...u as XZ),m=hypot(...v as XZ),nx=-u[1]/l-v[1]/m,nz=u[0]/l+v[0]/m,k=2/(nx*nx+nz*nz),o=e(p[0],p[1]);return [p[0]+nx*k*o,p[1]+nz*k*o]})}
// Steps in an outline that no balcony follows are taken out of it.
const trimmed=(q:XZ[]):XZ[]=>{let p=q.slice();for(;p.length>4;){const n=p.length;let k=-1,s=5.5;p.forEach((a,i)=>{const b=p[(i+1)%n],l=hypot(b[0]-a[0],b[1]-a[1]);if(l<s){s=l;k=i}});if(k<0)break;const area=(i:number)=>{const a=p[(i+n-1)%n],b=p[i%n],c=p[(i+1)%n];return Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))},at=area(k)<area(k+1)?k:(k+1)%n;p=p.filter((_,j)=>j!==at)}return p}
// A palm on a roof across the street: a bent stem and a dozen fronds, each folded along its rib and hanging at the tip.
function coconut(k:Kit,s:Site,[x,z]:XZ,y:number,h:number,seed:number){
 const g=k.skin({form:4,wall:0x54653c,storey:3,bay:3,wide:1,tall:1,aged:.1}),n=k.low?7:13,lean=1.1*(luck(seed,1)-.5),turn=6.28*luck(seed,2),X=x+lean*Math.cos(turn),Z=z+lean*Math.sin(turn),quad=(a:P3,b:P3,c:P3,d:P3,tint:number)=>k.wall([s.at(...a),s.at(...b),s.at(...c),s.at(...d)],g,part.plain,tint)
 for(const [u,w] of [[.13,0],[0,.13]])quad([x-u,y,z-w],[x+u,y,z+w],[X+u*.7,y+h,Z+w*.7],[X-u*.7,y+h,Z-w*.7],0x8a7f70)
 for(let i=0;i<n;i++){const a=turn+6.28*(i+.6*luck(seed,i,3))/n,up=1.05-1.25*luck(seed,i,4),L=1.9+.8*luck(seed,i,5),c=Math.cos(a),d=Math.sin(a),dye=[0x53662f,0x64763a,0x47592c,0x7d8048][Math.floor(4*luck(seed,i,6))],P=(t:number,v:number,drop:number):P3=>[X+c*L*t*Math.cos(up*.6)-d*v,y+h+L*(Math.sin(up)*t-.62*t*t)-drop,Z+d*L*t*Math.cos(up*.6)+c*v]
  for(const v of [-1,1]){quad(P(0,0,0),P(.45,0,0),P(.5,.34*v,.22),P(.08,.12*v,.05),dye);quad(P(.45,0,0),P(1,0,0),P(.94,.12*v,.20),P(.5,.34*v,.22),dye)}}
}
// The slabs of this coast. On the long sides every flat has a balcony from wall to wall: under the thin edge of each floor lies deep
// shade with doors of glass in it, before it a rail, and every few flats a stair or a kitchen closes the bay from the lobby to the
// roof. The short sides are wall: blank, with small windows, or ruled by ribs. The hotels of the forties have no balconies, but a
// brow of concrete over the windows of each floor.
type Flats={wall:number,rail:'glass'|'wall'|'brow',ends:'blank'|'holes'|'ribs'|'pairs'|'grid',bay?:number,tint?:number,glass?:number,deep?:number,shut?:number,/* Balconies on every side that looks up or down the coast, however short its steps are. */along?:boolean,/* Two flats with balconies, then a wall with the windows of the baths, and so on along the front. */twos?:boolean,/* Palms, a glass wall and white shades on the roof. */garden?:boolean}
function flats(k:Kit,r:Row,o:Flats){
 const [,,,foot,roof,d,own,...xz]=r,all:XZ[]=[];for(let i=0;i<xz.length;i+=2)all.push([xz[i]*.5,xz[i+1]*.5])
 const q=trimmed(all),n=q.length,H=roof*.5,S=3.05,bay=o.bay??4.1,brow=o.rail==='brow',deep=o.deep??(brow?.62:1.55),y0=foot*.5+6.4,N=Math.max(3,Math.floor((H-y0-1)/S)),top=y0+N*S,s=new Site(k,0,0,0,'flats '+own),p=part.plain,W=o.wall
 // The wall behind a balcony never sees the sun at noon: the slab above it, the rail before it and the partitions keep all but a little of the sky away.
 const doors=k.skin({form:2,wall:stained(W,.50),trim:stained(W,.36),glass:stained(o.glass??0x3c5863,.62),shine:.05,storey:S,bay:bay*.5,wide:bay*.5-.16,tall:2.44,sill:.06,reveal:.55,foot:y0,seed:luck(own,3),use:1,lit:.3,warm:3.2,blinds:.30,aged:.2}),holes=k.skin({form:o.twos?.25:0,wall:W,trim:stained(W,.9),glass:o.twos?0x2b3740:0x43565f,storey:S,bay:brow?2.7:o.twos?3.4:3.6,wide:brow?1.75:o.twos?1.72:1.5,tall:1.5,sill:.92,reveal:.24,foot:y0,seed:luck(own,4),use:1,lit:.25,warm:3.1,blinds:.42,aged:.34})
 s.tube(q,q,0,y0,holes);s.tube(q,q,y0,top,brow?holes:doors);s.solid(q,0,H,holes);s.foot(q)
 const out=grown(q,()=>deep),long=Math.max(...q.map((a,i)=>hypot(q[(i+1)%n][0]-a[0],q[(i+1)%n][1]-a[1]))),pale=stained(W,1.04),under=stained(W,.24),brim=stained(W,.56),pane=o.tint??0x6f8f9d
 if(brow)s.tube(q,q,top,H,holes,p,pale);else s.tube(out,out,top-.26,Math.min(H,top+1.15),holes,p,pale)
 q.forEach((A,i)=>{
  const j=(i+1)%n,B=q[j],a=out[i],b=out[j],l=hypot(B[0]-A[0],B[1]-A[1]),e:XZ=[(B[0]-A[0])/l,(B[1]-A[1])/l],m:XZ=[-e[1],e[0]],face=(y0:number,y1:number,skin:number,kind:number,tint=0xffffff,P=a,Q=b)=>k.wall([s.at(P[0],y0,P[1]),s.at(Q[0],y0,Q[1]),s.at(Q[0],y1,Q[1]),s.at(P[0],y1,P[1])],skin,kind,tint)
  // A post that stands on the wall, `h` to either side of the place t along it, as far out as the edge of the floors.
  const post=(t:number,h:number,f:number,w:number,skin=holes,kind:number=p)=>{const c=(u:number,v:number):XZ=>[A[0]+e[0]*(t+u)+m[0]*v,A[1]+e[1]*(t+u)+m[1]*v],z=[c(-h,f),c(h,f),c(h,-.3),c(-h,-.3)];s.tube(z,z,y0,top+(w>1?0:.6),skin,kind,kind===p?stained(W,w>1?1.03:w):0xffffff)}
  if(!brow&&(o.along?Math.abs(e[0])<.7||l<9:l<long*.5||l<11)){
   // Two windows side by side from the kitchens and baths, column by column, or a whole end of glass behind white posts.
   const own_=o.ends==='pairs'?k.skin({form:.25,wall:W,trim:stained(W,.9),glass:0x2b3740,shine:.06,storey:S,bay:5.1,wide:1.86,tall:1.62,sill:.86,reveal:.26,foot:y0,seed:luck(own,5+i),use:1,lit:.25,warm:3.1,blinds:.44,aged:.6}):o.ends==='grid'?k.skin({form:2,wall:W,trim:stained(W,.94),glass:0x3a5a68,shine:.13,storey:S,bay:2.6,wide:2.36,tall:2.5,sill:.22,reveal:.12,foot:y0,seed:luck(own,5+i),use:3,lit:.1,warm:3.2,blinds:.06,aged:.1}):holes
   face(y0,top,own_,o.ends==='blank'&&l<34?p:part.face,o.ends==='blank'&&l<34?stained(W,1.0):0xffffff)
   // Not every column has a room behind it: at the lifts and the stairs the wall is shut from the lobby to the roof.
   if(o.ends==='pairs'){const c=Math.max(1,Math.floor(l/5.1+.3)),w=l/c;for(let g=0;g<c;g++)if(c>2&&luck(own+i*7,g)<.20)post(w*(g+.5),w*.5-.6,deep+.17,1.0);if(!k.low&&c>3)for(const t of [w*2+.1,l-w*2])post(t,.32,deep+.16,.93)}
   if(o.ends==='grid')for(let t=.2;t<=l;t+=5.2)post(Math.min(t,l-.2),.26,deep+.34,1.02)
   if(o.ends==='ribs')for(let t=1.2;t<l;t+=3.6)post(t,.24,deep+.45,.99);return
  }
  for(let f=brow?1:0;f<N;f++){const y=y0+f*S-(brow?.42:0)
   face(y-.24,y,holes,p,pale);k.wall([s.at(A[0],y-.24,A[1]),s.at(B[0],y-.24,B[1]),s.at(b[0],y-.24,b[1]),s.at(a[0],y-.24,a[1])],holes,p,[under,under,brim,brim])
   if(!brow)face(y,y+1.02,holes,o.rail==='glass'?part.rail:p,o.rail==='glass'?pane:stained(W,.97+.05*luck(own,f)))}
  if(brow)return
  const c=Math.max(2,Math.round(l/bay));for(let g=0;g<=c;g++){post(Math.min(l-.15,Math.max(.15,l*g/c)),.14,deep-.02,.98);if(g===c)break
   const shut=o.twos&&c>2?(g+own)%3===2:luck(i*13+g,own+3)<(o.shut??.2);if(shut)post(l*(g+.5)/c,l/c*.5-.1,deep+.14,1.03,o.twos||luck(g,own)<.5?holes:doors,o.twos||luck(g,own)<.5?part.face:p)}
 })
 // What stands on the roof: the flat of the owner behind its glass, the house of the lifts, a frame of beams that carries nothing.
 const [cx,cz]=q.reduce((v,w)=>[v[0]+w[0]/n,v[1]+w[1]/n],[0,0]),in_=(f:number):XZ[]=>q.map(([x,z])=>[cx+(x-cx)*f,cz+(z-cz)*f]),a=in_(.80),b=in_(.40),c=in_(.24);if(H-top<5&&!brow&&n<7&&luck(own,33)<.6){s.tube(a,a,top,top+3.5,doors);const r_=in_(.87);s.tube(r_,r_,top+3.5,top+3.9,holes,p,pale)}
 s.tube(b,b,top,top+(brow||H<24?3.6:6.8),holes,p,stained(W,.95));s.tube(c,c,top,top+(brow||H<24?5.4:9.2),holes,p,stained(W,.90));clutter(new Site(k,cx,cz,Math.atan2(q[1][1]-q[0][1],q[1][0]-q[0][0]),'roof '+own),hypot(q[1][0]-q[0][0],q[1][1]-q[0][1])*.6,14,top+(brow?0:3.9),holes,own,5)
 // The pool on the roof: a wall of glass against the wind, coconut palms in tubs, white shades, and somebody's folded one.
 if(o.garden)q.forEach((A,i)=>{const B=q[(i+1)%n],l=hypot(B[0]-A[0],B[1]-A[1]),e:XZ=[(B[0]-A[0])/l,(B[1]-A[1])/l],m:XZ=[e[1],-e[0]],at=(t:number,v:number):XZ=>[A[0]+e[0]*t+m[0]*v,A[1]+e[1]*t+m[1]*v];if(l<9)return
  const a=at(.4,.5),b=at(l-.4,.5);k.wall([s.at(a[0],H,a[1]),s.at(b[0],H,b[1]),s.at(b[0],H+1.7,b[1]),s.at(a[0],H+1.7,a[1])],holes,part.pane,0xd2dcd8);if(!k.low)for(let t=1;t<l;t+=2.4){const c=at(t,.62);s.box(c[0]-.05,c[0]+.05,c[1]-.05,c[1]+.05,H,H+1.75,holes,p,0xd8dcda)}
  for(let t=3+5*luck(own,i),g=0;t<l-3;g++){const c=at(t,3.4+2.4*luck(own,i,g));if(luck(g,own,i,2)<.13){const w=1.5+.5*luck(g,i);s.box(c[0]-w,c[0]+w,c[1]-w,c[1]+w,H+3.6,H+3.9,holes);s.box(c[0]-.08,c[0]+.08,c[1]-.08,c[1]+.08,H,H+3.6,holes)}else coconut(k,s,c,H-.4,4.6+2.4*luck(g,i,own),own+i*17+g);t+=luck(g,i,own,7)<.62?1.9+1.5*luck(g,i,3):11+14*luck(g,i,4)}
 })
 if(H>50)s.lamp(cx,top+10,cz,0xff2a14,2.4,1,.8)
}
// Those that one knows from the ring by their colour. The rest takes after its age.
const known=new Map<number,Flats>([
 [64,{wall:0xf4f7fa,rail:'glass',ends:'pairs',along:true,twos:true,tint:0x507b93,glass:0x2c4552}],[60,{wall:0xf3e8d4,rail:'wall',ends:'pairs',deep:1.2}],
 [59,{wall:0xf3f6f9,rail:'glass',ends:'grid',twos:true,garden:true,tint:0x4c7990,glass:0x2f4c5e}],[47,{wall:0xd8cabb,rail:'wall',ends:'holes',glass:0x363d42,bay:3.7,shut:.14}],
 [36,{wall:0xdccdbd,rail:'wall',ends:'holes',glass:0x3b4348}],[43,{wall:0xf0f3f3,rail:'wall',ends:'blank',shut:.3}],[35,{wall:0xe6e2d8,rail:'glass',ends:'holes'}],[28,{wall:0xe6d3c2,rail:'wall',ends:'holes',glass:0x363d42,shut:.34}],[12,{wall:0xeae7de,rail:'glass',ends:'blank'}]])
const flatsOf=(r:Row):Flats|undefined=>{const [kind,wall,,,roof,d,own]=r;if(known.has(own))return d<760?known.get(own):undefined;if(kind%10===3||roof<52||d>1010)return undefined
 const w=[wall,0xf6f4ef].map(c=>[c>>16&255,c>>8&255,c&255]),mix=w[0].map((v,i)=>Math.round(v*.45+w[1][i]*.55)).reduce((a,v)=>a<<8|v,0);return roof<64?{wall:mix,rail:'brow',ends:'holes'}:{wall:mix,rail:luck(own,21)<.5?'glass':'wall',ends:(['blank','holes','ribs'] as const)[Math.floor(3*luck(own,22))]}}
// Forty floors. The half at the sea is a wall of teal glass with balconies in three groups, the half at the town is paler, its flats
// parted by a white shaft, and its last bays stop three floors earlier. Read off a picture from the stand.
function setai(k:Kit){
 const s=new Site(k,0,0,0,'Setai tower'),low=k.low,S=2.86,A:XZ[]=[[-207,149.6],[-181.4,153.4],[-180.7,131.4],[-196,129.4],[-196.2,127.6],[-207,126]],B:XZ[]=[[-225,146.6],[-207,149.4],[-207,127.6],[-219,125.7],[-219.4,124],[-225,123.2]],C:XZ[]=[[-245.6,143.4],[-225,146.6],[-225,123.2],[-242.4,120.6]]
 const glass=k.skin({form:3,wall:0x6c97a4,trim:0x9ab8c0,glass:0x38828d,shine:.13,storey:S,bay:1.45,wide:1.36,tall:2.5,sill:.2,reveal:.05,foot:14,seed:.4,use:1,lit:.3,warm:3.2,blinds:.05,aged:0}),pale=k.skin({form:2,wall:0xe6e8e5,trim:0xb9bdb8,glass:0x5f7c86,shine:.09,storey:S,bay:3.4,wide:3.2,tall:1.72,sill:.66,reveal:.16,foot:14,seed:.7,use:1,lit:.3,warm:3.2,blinds:.16,aged:.12}),base=k.skin({form:2,wall:0xe6e5df,storey:3.4,bay:5,wide:4,tall:2.2,reveal:.5,aged:.4,use:1})
 for(const [q,skin,H] of [[A,glass,115.4],[B,pale,109.6],[C,pale,101]] as const){
  s.tube(grown(q,()=>.8),grown(q,()=>.8),0,12.5,base);s.tube(q,q,12.5,H,skin);s.solid(q,0,H,skin)
  // The line of each floor in the glass.
  const o=grown(q,()=>.07);if(!low)for(let y=14;y<H-1;y+=S)s.tube(o,o,y-.42,y-.04,skin,part.plain,stained(skin===glass?0x9fb9c2:0xeceeea,.97))
 }
 // The balconies: slabs with a rail of clear glass, which from here is a paler strip. u runs along the front to the sea, w into the house.
 const f=new Site(k,-180.7,131.4,-.13,'Setai balconies'),r=0xa3bec4,n=Math.floor((115.4-14)/S),deck=(u0:number,u1:number,w0:number,w1:number,y:number,lit=0)=>{const under=lit?0x98a3a5:0x8a9698,brim=lit?0xc6cfd0:0xbfcacc;const q:XZ[]=[[u0,w1],[u1,w1],[u1,w0],[u0,w0]];f.tube(q,q,y-.26,y,glass,part.plain,0xe6eef0);k.wall([f.at(u0,y-.26,w0),f.at(u1,y-.26,w0),f.at(u1,y-.26,w1),f.at(u0,y-.26,w1)],glass,part.plain,w1-w0>u1-u0?[under,brim,brim,under]:[brim,brim,under,under]);if(!low){f.box(u0+.05,u1-.05,w0+.05,w1-.02,y,y+.94,glass,part.rail,r);f.lump(u0+.03,u1-.03,w1-.07,w1,y+.94,y+1.0,glass,0xc4d0d2)}}
 for(let i=0;i<n;i++){const y=14+i*S,z=.12*luck(i,5);if(y<38)continue;deck(-12.2-z,2.1,-1.9,0,y);if(!low||i%2)deck(-24.6,-17.4+z,-3.7,-1.9,y);if(y<107)deck(-35.8,-28.2,-2.5,-.7,y,1);if(y<99)deck(-65.4,-50.6+z,-4.6,-2.6,y,1);deck(1.2,3.9,14.6,22.3,y);if(!low)deck(.3,1.5,6.4,11.2,y)}
 // The white shaft between the halves, the walls beside the last flats, and what stands on the roofs behind its screens of green glass.
 f.lump(-28.2,-26.6,-2.2,2,12.5,112.6,pale,0xe7e8e4);f.lump(-38.2,-36.2,-1.2,2,12.5,111.4,pale,0xe7e8e4);f.lump(-50.4,-48.6,-3.4,1,12.5,103.6,pale,0xe7e8e4);f.lump(-46,-30,3,15,109.6,114,pale,0xdfe0db);f.lump(-20,-6,5,17,115.4,117.6,glass,0x9fb0b2)
 // Round the roofs stands a fence of green panes between posts, and the sky shows through the gaps.
 const crown=(q:XZ[],y:number,h:number)=>{const n=q.length;q.forEach((a,i)=>{const b=q[(i+1)%n],l=hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.round(l/2.1)),at=(t:number):XZ=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],strip=(t0:number,t1:number,y0:number,y1:number,c:number,kind:number)=>{const A=at(t0),B=at(t1);s.tube([A,B,B,A],[A,B,B,A],y0,y1,glass,kind,c)};for(let j=0;j<m;j++){strip((j+.03)/m,(j+.97)/m,y+.35,y+h-.15,low?/* No light comes through a plain wall, so there it has the colour that the sky gives the glass. */0x8fbdbd:0x1f8374,low?part.plain:part.pane);if(!low)strip((j-.03)/m,(j+.03)/m,y,y+h,0x7f9a98,part.plain)};if(!low){strip(0,1,y+h-.14,y+h,stained(0xc6d6d3,1),part.plain);strip(0,1,y,y+.3,stained(0x9fb9c2,1),part.plain);strip(0,1,y+h*.52,y+h*.52+.09,0x7f9a98,part.plain)}})};crown(A,115.4,2.9);crown(C,101,2.2)
 s.strut([-191,118,140],[-191,126,140],.12,glass,0xd8d8d4);s.lamp(-191,126.4,140,0xff2a14,2.4,1,.8);s.lamp(-212,115,132,0xff2a14,2,1,.7)
}
// The two houses between that tower and the ring, which one has over the tent in every picture from the public's end: the podium the tower
// stands on, with the slots of its car park, tall panes between white piers and a corner with small square holes, and before it the old hotel with
// five balconies to a floor towards the sea, a white end with one column of windows and, set back behind the stair, a wing with long bands of glass.
function neighbours(k:Kit){
 const low=k.low,s=new Site(k,0,0,0,'Setai podium'),W=0xefeeea,p=part.plain,white=k.skin({form:4,wall:W,storey:3,bay:6,wide:1,tall:1,aged:.34}),g=new Site(k,-160,112,-.13,'Setai podium front'),top=27.6
 const pane=k.skin({form:2,wall:0x4b5a60,trim:0x7d8a8d,glass:0x2a4048,shine:.10,storey:2.9,bay:1.7,wide:1.55,tall:2.62,sill:.14,reveal:.08,foot:10,seed:.31,use:3,lit:.12,warm:3.1,blinds:.10,aged:.1}),night=k.skin({form:4,wall:0x3a3b3b,storey:2.9,bay:6,wide:1,tall:1,aged:.5})
 const core:XZ[]=[[-160,112],[-161.9,126.2],[-243,115.6],[-241.2,101.4]].map(q=>q as XZ),/* It runs with the clock, so one sees its far walls from inside, and `grown` makes it smaller. */deep_=grown(core,()=>1.5)
 s.tube(deep_,deep_,6,top-.6,night,p,0x3b3a38);s.solid(core,0,top,white);s.foot(core)
 // The end at the sea: a wall with small square holes, four rows of three.
 const holes=k.skin({form:0,wall:W,trim:stained(W,.86),glass:0x1e2628,shine:.03,storey:3.45,bay:4.4,wide:1.3,tall:1.3,sill:1.1,reveal:.45,foot:9.4,seed:.2,use:0,lit:0,aged:.02});k.wall([s.at(-159.84,6,111.9),s.at(-161.74,6,126.2),s.at(-161.74,top,126.2),s.at(-159.84,top,111.9)].reverse(),holes,part.face)
 // u runs from the sea to the town, so it is below nought. What is not opening is wall, half a metre thick.
 const wall=(u0:number,u1:number,y0:number,y1:number,c=1)=>g.lump(u0,u1,0,.55,y0,y1,white,stained(W,c)),glassy=(u0:number,u1:number,y0:number,y1:number)=>{g.box(u0,u1,.62,.9,y0,y1,pane);if(!low)for(let y=y0+2.9;y<y1;y+=2.9)g.lump(u0,u1,.44,.52,y-.09,y+.09,white,0xa9b0b0)}
 const wide=(u0:number,u1:number)=>wall(u0,u1,6,24.6)
 wall(-81.8,.0,24.6,top);g.lump(-81.9,.15,-.16,0,24.45,24.75,white,stained(W,.90));g.lump(-81.9,.2,-.2,.5,top-.3,top+.95,white,stained(W,1.02))
 wide(-.35,0);wide(-1.8,-.85);glassy(-3.8,-1.8,6,24.6);wide(-5.3,-3.8);glassy(-10.6,-5.3,6,24.6);wide(-13.8,-10.6);glassy(-15.8,-13.8,6,24.6);wide(-16.4,-15.8)
 // Four floors of cars: a dark slot, a white wall as high as a bonnet, and between two of them now and then a tail light or a lamp.
 for(let y=6;y<24.4;y+=2.75){wall(-23,-16.4,y,y+1.35,.99);if(!low){g.lump(-23,-16.4,1.2,1.3,y+1.35,y+2.75,night,0x4a4744);for(let i=0;i<4;i++)if(luck(i,y*7)<.4)g.lump(-22.4+1.6*i,-21.2+1.6*i,.9,1.1,y+1.35,y+1.75,white,[0x8d9396,0xc9cac6,0x3c4146,0x7a2f2a][Math.floor(4*luck(i,y,3))])}}
 wide(-23.6,-23);glassy(-26.8,-23.6,6,24.6);wide(-28.4,-26.8);for(let y=6;y<24.4;y+=2.75)wall(-34,-28.4,y,y+(y>20?1.5:2.02),1.01);wide(-81.8,-34)
 // The two floors between the podium and the first balconies are glass, held up by round white columns.
 const f=new Site(k,-180.7,131.4,-.13,'Setai columns');for(const u of [-1.2,-12.6,-24.9,-30.4])f.round(u,-1.7,[[.62,top-1],[.62,38.2]],low?5:9,white,stained(0xf2f1ec,1));f.lump(-36,2.3,-2.4,.1,37.7,38.3,white,stained(0xe9ebe9,1))
 // The hotel. Its wall to the sea is all balconies, five to a floor and as wide as the rooms, with a door of glass, a curtain and a chair at the back
 // of each. The end is white, with one window of three panes to a floor.
 const m=new Site(k,-191,84,-1.747,'Old hotel on 21st Street'),back=k.skin({form:2,wall:0x59605f,trim:0x9aa19f,glass:0x2b383d,shine:.07,storey:3.0,bay:4.02,wide:3.5,tall:2.2,sill:.05,reveal:.06,foot:6.6,seed:.52,use:1,lit:.22,warm:3.1,blinds:.40,aged:.1}),end=k.skin({form:.25,wall:0xf0f0ed,trim:0xdfe0dd,glass:0x4d5b60,shine:.06,storey:3.0,bay:11.6,wide:3.3,tall:1.35,sill:.95,reveal:.22,foot:6.6,seed:.12,use:1,lit:.2,warm:3.1,blinds:.55,aged:.25}),L=20.4,F=6.6,N=6,roof=F+N*3+.55
 m.box(-.0,L,1.35,11.6,0,roof-.6,back);m.lump(0,.28,0,11.6,0,roof,white,stained(W,1.02));m.lump(L-.28,L,0,11.6,0,roof,white,stained(W,1.02));k.wall([m.at(-.16,0,0),m.at(-.16,0,11.6),m.at(-.16,roof,11.6),m.at(-.16,roof,0)],end,part.face)
 m.lump(0,L,0,11.6,roof-.55,roof,white,stained(W,1.03));m.lump(0,L,0,1.4,0,F-.1,white,stained(W,.97));m.solid([[0,11.6],[L,11.6],[L,0],[0,0]],0,roof,white);m.foot([[0,11.6],[L,11.6],[L,0],[0,0]])
 for(let i=0;i<N;i++){const y=F+i*3;m.lump(0,L,.12,1.4,y-.2,y,white,stained(W,.99));m.lump(0,L,-.03,.10,y-.28,y+.82,white,stained(W,1.02));if(low)continue;for(let j=1;j<5;j++)m.lump(L*j/5-.12,L*j/5+.12,.14,1.4,y,y+2.8,white,stained(W,.98));for(let j=0;j<5;j++){const u=L*(j+.5)/5+1.1*(luck(i,j,8)-.5);if(luck(i,j)<.45)m.lump(u-.28,u+.28,.5,1.0,y,y+.9,white,[0xd9d6cc,0x6b5a48,0x9aa7a8][Math.floor(3*luck(i,j,2))]);if(luck(i,j,4)<.12)m.lump(u+.5,u+1.1,.02,.10,y+.45,y+.9,white,[0x3f7f9b,0xc8553d,0xe5e2d8][Math.floor(3*luck(i,j,5))])}}
 const h=new Site(k,0,0,0,'Dream wing'),H=k.skin({form:1,wall:W,trim:stained(W,.9),glass:0x39474c,shine:.06,storey:3.05,bay:3.1,wide:2.96,tall:1.5,sill:.98,reveal:.30,foot:6.4,seed:.66,use:1,lit:.2,warm:3.1,blinds:.42,aged:.3}),wing:XZ[]=[[-240,97.5],[-203.5,102.9],[-203.6,87],[-227,83.6],[-227,79],[-226.5,76],[-236,72.5]]
 h.tube(wing,wing,0,24.4,H);const cap=grown(wing,()=>.12);h.tube(cap,cap,24.2,25.6,H,p,stained(W,1.02));h.solid(wing,0,25,H);h.foot(wing)
 const stair:XZ[]=[[-206.4,92],[-202.6,92.5],[-202.3,82.2],[-206.0,81.7]];h.tube(stair,stair,0,28.6,white,p,stained(W,.97));h.solid(stair,0,28.6,white);if(!low){h.lump(-204.9,-203.6,81.55,81.9,26.2,27.1,night,0x3a4043);h.lump(-222,-212,88,96,25,28.2,white,stained(W,.93));h.lump(-199,-195,90,98,25,27.4,white,stained(W,.95));h.lump(-232,-228,84,90,25,27,white,0xb4b8b8)}
 // The deck with the pool at the foot of it is lower than the palms.
 const deck:XZ[]=[[-191,104],[-168,108],[-166.5,97.5],[-143.5,101],[-139.5,93.5],[-133.5,92.5],[-132.5,86.5],[-188,79.4]];h.tube(deck,deck,0,6.2,white,p,stained(W,.96));h.foot(deck)
}
// The two white hotels to the left of that tower, read off the picture from the stand. The tower of the Shore Club, which the map has only as the low
// house at its foot: to the sea open balconies on the corner, two wide windows to a floor on a wall that bends, then nothing but plaster; round the
// corner windows with green rails, and over it all a frame of white beams. Terraces climb up to it from the pool.
function shore(k:Kit){
 const low=k.low,s=new Site(k,-252,250,-.13,'Shore Club'),W=0xf0eee9,p=part.plain,F=5.25,S=3.66,N=16,H=73.5,cut=F+N*S+.2,plain=k.skin({form:4,wall:W,storey:S,bay:6,wide:1,tall:1,aged:.34})
 const win=(wide:number,o:Partial<Parameters<Kit['skin']>[0]>={})=>k.skin({form:0,wall:W,trim:stained(W,.92),glass:0x33444b,shine:.07,storey:S,bay:wide+1,wide,tall:2.15,sill:.9,reveal:.30,foot:F,seed:.2+wide*.13%1,use:1,lit:.25,warm:3.1,blinds:.34,aged:.30,...o}),A=win(3.9),B=win(6.3),C=win(1.5,{glass:0x4c6a66}),D=win(3.3),tall=(wide:number)=>win(wide,{storey:9.4,tall:5.4,sill:1.5,foot:cut,blinds:.1})
 // The wall to the sea, from left to right, and round the corner to the town: the way of a piece, its windows, and those of the flat on the roof.
 const way:[XZ,XZ,number,number][]=[[[11.2,.9],[12.7,-3.9],A,tall(3.6)],[[12.7,-3.9],[13.2,-11.9],B,tall(6)],[[13.2,-11.9],[13,-22],plain,plain],[[13,-22],[11.2,-22],plain,plain],[[11.2,-22],[8.8,-22],C,plain],[[8.8,-22],[8,-23.2],plain,plain],[[8,-23.2],[3.2,-23.2],D,D],[[3.2,-23.2],[2.4,-22],plain,plain],[[2.4,-22],[-1.2,-22],plain,plain],[[-1.2,-22],[-2,-23.2],plain,plain],[[-2,-23.2],[-6.8,-23.2],D,D],[[-6.8,-23.2],[-7.6,-22],plain,plain],[[-7.6,-22],[-10,-22],C,plain],[[-10,-22],[-14,-22],plain,plain],[[-14,-22],[-14,.9],B,plain],[[-14,.9],[11.2,.9],B,plain]]
 for(const [a,b,lower,upper] of way){const q=(y0:number,y1:number):P3[]=>[s.at(a[0],y0,a[1]),s.at(b[0],y0,b[1]),s.at(b[0],y1,b[1]),s.at(a[0],y1,a[1])];k.wall(q(0,cut),lower,lower===plain?p:part.face,lower===plain?W:0xffffff);k.wall(q(cut,H),upper,upper===plain?p:part.face,upper===plain?W:0xffffff)}
 const plan=way.map(q=>q[0]);s.solid(plan,0,H,plain);s.foot([[-14,5.2],[12.4,5.2],[13.2,-22],[-14,-23]])
 // The corner of open balconies: slabs, a low wall and one column, and the sky through it.
 s.lump(11.3,12.1,4.4,5.2,0,H-2.4,plain,W);s.lump(-14,12.2,.9,5.2,H-2.4,H-1.6,plain,W)
 for(let i=6;i<=N;i++){const y=F+i*S,q:XZ[]=[[-14,5.2],[12.1,5.2],[12.3,1],[-14,1]];s.tube(q,q,y-.3,y,plain,p,W);k.wall([s.at(12.3,y-.3,1),s.at(12.1,y-.3,5.2),s.at(-14,y-.3,5.2),s.at(-14,y-.3,1)],plain,p,[0x77756f,0xa9a69f,0xa9a69f,0x77756f]);if(!low)for(const [a,b] of [[[-14,5.2],[12.1,5.2]],[[12.1,5.2],[12.3,1]]] as XZ[][])k.wall([s.at(a[0],y,a[1]),s.at(b[0],y,b[1]),s.at(b[0],y+.92,b[1]),s.at(a[0],y+.92,a[1])],plain,p,stained(W,.98))}
 // Round the corner every flat has a small balcony with a green rail at the side of its window.
 if(!low)for(let i=5;i<N+1;i++){const y=F+i*S+.12;for(const u of [2.6,-7.4]){s.lump(u-.2,u+1.5,-24.5,-23,y-.24,y,plain,stained(W,1.02));s.box(u-.15,u+1.45,-24.45,-23,y,y+1.0,plain,part.rail,0x8fb3a6)}s.lump(8.7,11.3,-22.8,-22,y-.22,y,plain,stained(W,1.0));s.box(8.75,11.25,-22.76,-22,y,y+1,plain,part.rail,0x8fb3a6)}
 // The roof: a thin lid, the house of the lifts, and the beams.
 s.lump(-13.4,13.7,-14,1.4,H,H+.5,plain,stained(W,1.03));s.lump(-10,6,-12,-3,H+.5,H+3.6,plain,stained(W,.95));for(const [u,w] of [[12.6,-21.6],[2.4,-21.6],[-7.4,-21.6],[12.6,-14.4],[2.4,-14.4],[-7.4,-14.4]] as const)s.lump(u-.4,u+.4,w-.4,w+.4,H,H+7.2,plain,stained(W,1.01));for(const w of [-21.6,-14.4])s.lump(-7.8,13,w-.45,w+.45,H+6.4,H+7.4,plain,stained(W,1.03));for(const u of [12.6,2.4,-7.4])s.lump(u-.4,u+.4,-21.6,-14.4,H+6.5,H+7.3,plain,stained(W,1))
 // The steps up from the pool, some of them lit by the sun and some not.
 const small=k.skin({form:0,wall:0xeee9de,trim:0xdcd6c8,glass:0x37464b,shine:.05,storey:3.3,bay:5.6,wide:2.3,tall:1.45,sill:1,reveal:.28,foot:6,seed:.71,use:1,lit:.2,warm:3.1,blinds:.36,aged:.36})
 for(const [u0,u1,w0,w1,h] of [[13,19,-13,3.6,39.5],[13,18,-27,-13,34.6],[19,29.5,-14,7.5,32],[18,27,-30,-14,29.4],[29.5,36,-22,4,28.2]] as const){s.box(u0,u1,w0,w1,20,h,small);s.lump(u0-.05,u1+.15,w0-.15,w1+.15,h-.1,h+.85,plain,stained(0xf0ece2,1))}
 if(!low){s.lump(20,24,-9,-4,32.8,35.2,plain,0xd9d6cd);s.lump(14,16.5,-22,-19,35.4,37,plain,0xb8b8b2);s.lamp(-2,H+8,-12,0xff2a14,2.2,1,.8)}
}
// The hotel of 1941 with bands of glass across its end to the sea. On its long side three flats to a floor have balconies with walls of plaster, cut off at the
// corners; then comes a stair with small windows and a white fin that curls over the roof. The wing towards the town is lower.
function shelborne(k:Kit){
 const low=k.low,s=new Site(k,0,0,0,'Shelborne'),W=0xf1efe9,p=part.plain,F=2.9,S=3.27,N=13,H=46.3,E:XZ=[-205.5,301.5],C:XZ=[-211.6,284.6],T_:XZ=[-229.6,279.6]
 const plain=k.skin({form:4,wall:W,storey:S,bay:6,wide:1,tall:1,aged:.36}),bands=k.skin({form:2,wall:W,trim:stained(W,.72),glass:0x3a4c55,shine:.08,storey:S,bay:3.4,wide:3.28,tall:1.86,sill:.78,reveal:.22,foot:F,seed:.43,use:1,lit:.24,warm:3.1,blinds:.40,aged:.34}),doors=k.skin({form:0,wall:W,trim:stained(W,.8),glass:0x35444b,shine:.06,storey:S,bay:6.4,wide:5.0,tall:2.3,sill:.12,reveal:.35,foot:F,seed:.67,use:1,lit:.24,warm:3.1,blinds:.38,aged:.34}),small=k.skin({form:.25,wall:W,trim:stained(W,.9),glass:0x35444b,shine:.05,storey:S,bay:3.6,wide:2.1,tall:1.25,sill:1.05,reveal:.24,foot:F,seed:.15,use:1,lit:.2,warm:3.1,blinds:.4,aged:.36})
 const l=hypot(T_[0]-C[0],T_[1]-C[1]),e:XZ=[(T_[0]-C[0])/l,(T_[1]-C[1])/l],m:XZ=[-e[1],e[0]],at=(t:number,o:number):XZ=>[C[0]+e[0]*t+m[0]*o,C[1]+e[1]*t+m[1]*o],face=(a:XZ,b:XZ,y0:number,y1:number,skin:number,kind:number=part.face,tint=0xffffff)=>k.wall([s.at(a[0],y0,a[1]),s.at(b[0],y0,b[1]),s.at(b[0],y1,b[1]),s.at(a[0],y1,a[1])],skin,kind,tint)
 const stair=l-3.6,body:XZ[]=[E,C,T_,[-221,309],[-206.5,305.5]]
 face(E,C,0,H-.5,bands);face(C,at(stair,0),0,H-.5,doors);face(at(stair,0),T_,0,H-.5,small);face(T_,body[3],0,H-.5,small);face(body[4],E,0,H-.5,plain,p,W);const lid=grown(body,()=>.12);s.tube(lid,lid,H-.55,H+.55,plain,p,stained(W,1.03));s.solid(body,0,H,plain);s.foot(body)
 // Balconies of plaster, one floor over the other, and the walls that part them.
 const c=3,w=stair/c;for(let i=2;i<N;i++){const y=F+i*S;for(let j=0;j<c;j++){const a=w*j+.45,b=w*(j+1)-.45,o=[at(a,-.02),at(a+.6,1.35),at(b-.6,1.35),at(b,-.02)];for(let g=0;g<3;g++)face(o[g],o[g+1],y-.24,y+.80,plain,p,stained(W,.99+.05*luck(i,j)));k.wall([s.at(o[0][0],y-.24,o[0][1]),s.at(o[3][0],y-.24,o[3][1]),s.at(o[2][0],y-.24,o[2][1]),s.at(o[1][0],y-.24,o[1][1])],plain,p,[0x5c5b56,0x5c5b56,0x9d9b94,0x9d9b94])}
  // On the far corner a strip of a balcony looks up the coast.
  if(!low&&i%2){const a:XZ=[E[0]+.3,E[1]-.2],b:XZ=[E[0]+1.6,E[1]+2.6];s.lump(a[0],b[0],a[1],b[1],y-.2,y+.85,plain,stained(W,.96))}}
 for(let j=0;j<=c;j++){const t=Math.min(stair-.2,Math.max(.2,w*j)),q=[at(t-.24,-.1),at(t-.24,.5),at(t+.24,.5),at(t+.24,-.1)];for(let g=0;g<3;g++)face(q[g],q[g+1],6,H-.5,plain,p,W)}
 // The fin and its curl.
 const fin=(y0:number,y1:number,a:number,b:number)=>{for(const [i,j] of [[[0,-1],[0,1.6]],[[0,1.6],[2,1.6]],[[2,1.6],[2,-1]],[[2,-1],[0,-1]]] as XZ[][]){const P=(q:XZ,o:number,y:number)=>{const g=at(l-.2+q[0]+o,q[1]);return s.at(g[0],y,g[1])};k.wall([P(i,a,y0),P(j,a,y0),P(j,b,y1),P(i,b,y1)],plain,p,stained(W,1.02))}}
 const curl=low?[[0,0],[10,.9]]:[[0,0],[2.8,.06],[4.7,.2],[6.6,.38],[8.4,.68],[10,1.12]];fin(0,H,0,0);curl.slice(1).forEach(([h,d],i)=>fin(H+curl[i][0],H+h,curl[i][1],d))
 // On the roof: the house of the lifts, a lower one with louvres, and the wing behind.
 const box=(t0:number,t1:number,d0:number,d1:number,y0:number,y1:number,tint:number)=>{const q=[at(t0,d0),at(t0,d1),at(t1,d1),at(t1,d0)];s.tube([q[1],q[2],q[3],q[0]],[q[1],q[2],q[3],q[0]],y0,y1,plain,p,tint)};box(1,9.4,-10,-4,H,H+8.3,stained(W,.97));box(5,9.8,-4,-1.4,H,H+4.4,stained(W,.84));box(13.4,l-.3,-9,-2,H,H+6.0,stained(W,.95));if(!low){box(10.4,12.6,-6,-4,H,H+2.4,0xb9bbb7);for(const [t,d,h] of [[3,-5,12.6],[7.6,-8,11.2],[15,-4,9]] as const){const q=at(t,d);s.strut([q[0],H+5,q[1]],[q[0],H+h,q[1]],.05,plain,0x8c8f8e)}const g=at(12,-9);s.lamp(g[0],H+9.4,g[1],0xff2a14,2.2,1,.8)}
 const wing:XZ[]=[[-229.6,279.6],[-284,291.5],[-278.5,318.5],[-221,309]];s.tube(wing,wing,0,29.6,small);const cap=grown(wing,()=>.1);s.tube(cap,cap,29.4,30.6,plain,p,stained(W,1.02));s.solid(wing,0,30,plain)
}
// All afternoon small planes pull words along the beach. A high wing, a fat engine, forty metres of rope, and letters as tall as a door and a half that
// hang one behind the other on two lines. They are red, and the wind never lets them stand quite upright.
const letters:Record<string,number[]>={M:[17,27,21,21,17,17,17],I:[14,4,4,4,4,4,14],A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],E:[31,16,16,30,16,16,31],C:[15,16,16,16,16,16,15],H:[17,17,17,31,17,17,17]}
function towed(s:Site,y:number,text:string){
 const {k}=s,H=k.skin({form:4,wall:0xe9e6dc,storey:2,bay:3,wide:2,tall:1,aged:0}),red=0xb3261f,body=0xf0ece0,hull=[[4.1,.35,0],[3.7,.62,0],[2.3,.72,.05],[.4,.68,.12],[-1.6,.42,.10],[-4.4,.14,.02]],ring=([u,r,o]:number[])=>Array.from({length:8},(_,j)=>s.at(u,y+o+r*Math.sin(j*Math.PI/4),r*.8*Math.cos(j*Math.PI/4)))
 for(let i=1;i<hull.length;i++){const A=ring(hull[i-1]),B=ring(hull[i]);for(let j=0;j<8;j++){const q=(j+1)%8;k.wall([A[j],A[q],B[q],B[j]],H,part.plain,i===2&&j>4?0x2a3338:i>3||j>5?red:body)}}
 s.lump(.5,2.1,-5.4,5.4,y+.98,y+1.12,H,red);for(const e of [-1,1]){s.strut([1.3,y-.4,.5*e],[1.3,y+.98,3.1*e],.05,H,body);s.strut([1.7,y-.6,.5*e],[1.9,y-1.35,1.0*e],.06,H,body);s.lump(1.65,2.15,.92*e-.09,.92*e+.09,y-1.6,y-1.1,H,0x1c1c1c)}
 s.lump(-4.6,-3.6,-1.6,1.6,y+.02,y+.10,H,red);k.wall([s.at(-4.6,y,0),s.at(-3.4,y,0),s.at(-4.1,y+1.5,0),s.at(-4.7,y+1.5,0)],H,part.plain,red)
 const c=.43,step=6*c+.55;let u=-46;s.strut([-4.4,y,0],[u,y-2.0,0],.03,H,0x4a4a46)
 for(const [i,l] of [...text].entries()){const up=y-2+.35*Math.sin(i*1.9),w=.5*Math.sin(i*1.3);for(const [j,bits] of (letters[l]??[]).entries()){let from=-1;for(let q=0;q<=5;q++){const on=q<5&&!!(bits>>4-q&1);if(on&&from<0)from=q;if(!on&&from>=0){const a=u-from*c-.10*j*c,b=u-q*c-.10*j*c,t=up+1.5-j*c;k.wall([s.at(b,t-c,w),s.at(a,t-c,w),s.at(a,t,w),s.at(b,t,w)],H,part.plain,red);from=-1}}}u-=step}
 for(const o of [1.55,-1.45])s.strut([-46,y-2+o,0],[u+.6,y-2+o,0],.025,H,0x4a4a46)
}
export const plan:Plan=low=>{
 const k=new Kit(low);k.plain=true;k.back=[-104,262];k.clear=.2;k.tone=.90;k.shade=1.18;k.cloudy=.34;k.dry=true
 // From near enough to see them the hotels have their balconies; what is farther off or lower is a wall with windows. On Performance as well:
 // it is 17 thousand triangles and no draw more, and without them white hotels stood there as black and white office blocks.
 // The old hotel (62) and the one with the bands of glass (48) are built by hand.
 const rows=(plan_ as Row[]).map(r=>r[6]===60?[...r.slice(0,4),41,...r.slice(5)] as Row:r).filter(r=>r[6]!==62&&r[6]!==48),near=rows.filter(r=>flatsOf(r));for(const r of near)flats(k,r,flatsOf(r)!)
 raised(k,low?rows:rows.filter(r=>!near.includes(r)),low,true);setai(k);neighbours(k)
 // What the hotels of the forties put on their roofs so that one would find them from the beach.
 const w=k.skin({form:4,wall:0xf2f0ea,storey:3,bay:5,wide:3,tall:2,aged:.3}),D=new Site(k,-244,532,0,'Delano');D.lump(-4,4,-4,4,47,53,w,0xf4f2ec);for(const [a,b,c,d] of [[-6.4,-4,-.4,.4],[4,6.4,-.4,.4],[-.4,.4,-6.4,-4],[-.4,.4,4,6.4]])D.lump(a,b,c,d,44,59,w,0xf7f5ef)
 const N=new Site(k,-214,551,0,'National');N.lump(-4,4,-4,4,42,48,w,0xefe9d9);N.lump(-3,3,-3,3,48,52,w,0xf4efe2);N.round(0,0,[[2.6,52],[2.7,54],[2,56],[.8,57.4],[.1,60]],low?6:10,w,0xb9bdb9)
 shore(k);shelborne(k)
 const L=new Site(k,-155,806,0,'Loews');L.lump(-6,6,-5,5,57,63,w,0xe9dfca);L.lump(-3.4,3.4,-3.4,3.4,63,69,w,0xeee5d2);L.round(0,0,[[2.6,69],[2.6,72],[1.2,74],[.25,75],[.1,84]],low?6:8,w,0xc9c4b4)
 // The towers at South Pointe are three kilometres off. They stand here at half that way and half that size.
 const far=(px:number,H:number,W:number,c:number)=>{const a=.179+Math.atan((800-px)/692)*-1,d=1330,x=-7.3-d*Math.sin(a),z=-32.5+d*Math.cos(a),q=new Site(k,x,z,a,'South Pointe '+px);const skin=(wall:number,wide:number,tall:number)=>k.skin({form:1,wall,shine:.03,storey:1.45,bay:2.4,wide,tall,sill:.2,reveal:.1,away:700,aged:.2}),m=skin(c,1.5,.8),g=skin(0x6d8088,2.2,1.1)
  // Two wings of flats with a shaft of glass between them that stands back, a balcony round each floor of the wings, and the penthouse with its lifts on top.
  q.box(-W*.5,-W*.15,-8,8.4,0,H*.94,m);q.box(W*.13,W*.5,-8.6,7.8,0,H,m);q.box(-W*.15,W*.13,-6,6,0,H*.975,g);q.box(-W*.42,-W*.2,-5,5,H*.94,H*.94+2.2,g);q.box(W*.18,W*.42,-5,5,H,H+2.6,g);q.box(-W*.09,W*.10,-3.4,3.4,H*.975,H+4.4,m)
  if(!k.low)for(let i=1,y=2.9;y<H-.6;i++,y+=1.45)for(const [u0,u1,o,top] of [[-W*.5,-W*.19,8.4,H*.94],[W*.17,W*.5,7.8,H]] as const)if(y<top-.5)for(const s of [-1,1])q.box(u0-.5*(i%2),u1,s>0?o:-o-1.5,s>0?o+.9:-o-.2,y,y+.42,m)};far(640,56,22,0xb9c3c6);far(652,41,18,0xc6c8c4)
 // Out over the water from the pier towards the north, half a kilometre off and as high as they may.
 if(!low)carry(k,[520,126,2700],[520,126,-2700],-196,.44,q=>towed(q,126,'MIAMI BEACH'))
 return k
}
export const buildings=new Set((plan_ as Row[]).map(r=>r[6])).size+1
