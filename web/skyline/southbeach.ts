// Miami Beach behind the show on the sand: the hotels between 15th and 24th Street as they stand along Collins Avenue,
// outlines from the map, heights counted in storeys (tools/assets/places/skyline.py). The dune and its palms hide their
// feet. Only the tower of the Setai is close enough to be built floor by floor.
import type {Plan} from './city'
import {Kit,luck,part,Site} from './kit'
import plan_ from './miami.json'
import {raised,type Row} from './real'
import {stained} from './towers'

const {hypot}=Math
type XZ=[number,number]
const grown=(q:XZ[],e:(x:number,z:number)=>number):XZ[]=>{const n=q.length;return q.map((p,i)=>{const a=q[(i+n-1)%n],c=q[(i+1)%n],u=[p[0]-a[0],p[1]-a[1]],v=[c[0]-p[0],c[1]-p[1]],l=hypot(...u as XZ),m=hypot(...v as XZ),nx=-u[1]/l-v[1]/m,nz=u[0]/l+v[0]/m,k=2/(nx*nx+nz*nz),o=e(p[0],p[1]);return [p[0]+nx*k*o,p[1]+nz*k*o]})}
// Forty floors: to the sea all glass behind long balconies, to the town a paler wing with walls of concrete between the flats.
function setai(k:Kit){
 const s=new Site(k,0,0,0,'Setai tower'),low=k.low,S=2.86,A:XZ[]=[[-207,149.6],[-181.4,153.4],[-180.7,131.4],[-196,129.4],[-196.2,127.6],[-207,126]],B:XZ[]=[[-245.6,143.4],[-207,149.4],[-207,127.6],[-219,125.7],[-219.4,124],[-242.4,120.6]]
 const glass=k.skin({form:3,wall:0x55767d,trim:0x9fadac,glass:0x4d7a86,shine:.12,storey:S,bay:1.7,wide:1.6,tall:2.4,sill:.3,reveal:.08,foot:14,seed:.4,use:1,lit:.3,warm:3.2,blinds:.35,aged:.1}),pale=k.skin({form:2,wall:0xd6d7d1,trim:0xb5b8b2,glass:0x587580,shine:.10,storey:S,bay:3.4,wide:2.5,tall:2.1,sill:.5,reveal:.3,foot:14,seed:.7,use:1,lit:.3,warm:3.2,blinds:.4,aged:.3}),base=k.skin({form:2,wall:0xdcdad2,storey:3.4,bay:5,wide:4,tall:2.2,reveal:.5,aged:.4,use:1})
 for(const [q,skin,H,edge] of [[A,glass,115.4,1.5],[B,pale,109.6,1.0]] as const){
  s.tube(grown(q,()=>.8),grown(q,()=>.8),0,12.5,base);s.tube(q,q,12.5,H,skin);s.solid(q,0,H,skin)
  const n=Math.floor((H-14)/S);for(let i=0;i<=n;i++){
   const y=14+i*S,o=grown(q,(x,z)=>x>-190?edge*(z>140?.9:1.15):z<131?edge*(.9+.25*luck(i>30?1:0,3)):.3),t=stained(skin===glass?0xb9c4c2:0xdadad3,.93+.08*luck(i,7))
   s.tube(o,o,y-.30,y,skin,part.plain,t);if(!low){s.tube(q,o,y-.31,y-.30,skin,part.plain,stained(0x6f7a79,1));if(i<n){const r=grown(q,(x,z)=>x>-190?edge*(z>140?.9:1.15)-.06:z<131?edge*.9:.28);s.tube(r,r,y,y+1.05,skin,part.pane,skin===glass?0x7fa3a6:0xb3c0bd)}}
  }
 }
 // The walls between the flats of the town side, and the shaft of the lifts where the two halves meet.
 for(const [u,w] of [[-242.6,120.8],[-235,121.8],[-227.4,122.9],[-219.6,124]] as const)s.lump(u-.35,u+.35,w-1.5,w+1,12.5,109.6,pale,0xe2e1da)
 s.lump(-211.5,-206.4,124.3,140,12.5,113.6,pale,0xa9b2b1);s.lump(-203,-186,134,148,115.4,120.2,glass,0x8f9b9a);s.lump(-199,-193,137,143,120.2,122.6,glass,0xc8cbc7);s.lump(-236,-216,128,141,109.6,112.8,pale,0xcfcfc8);s.strut([-191,120,140],[-191,127,140],.12,glass,0xd8d8d4)
 s.lamp(-191,127.4,140,0xff2a14,2.4,1,.8);s.lamp(-240,111,122,0xff2a14,2,1,.7)
}
export const plan:Plan=low=>{
 const k=new Kit(low);k.plain=true;k.back=[96,262];k.clear=.5;k.tone=1.12;k.dry=true;const rows=plan_ as Row[]
 // The slabs of the balconies stand out from the bands of glass on whatever is near enough to show it.
 if(!low)for(const [kind,colour,,foot,roof,d,own,...xz] of rows){if(kind!==2||d>720||roof<40)continue;const q:XZ[]=[];for(let i=0;i<xz.length;i+=2)q.push([xz[i]*.5,xz[i+1]*.5]);const s=new Site(k,0,0,0,'balconies '+own),f=k.skin({form:4,wall:colour,storey:3,bay:5,wide:3,tall:2,aged:.3}),o=grown(q,()=>1.1);for(let y=foot*.5+6.6;y<roof*.5-1;y+=3.8){s.tube(o,o,y-.26,y,f,part.plain,stained(colour,1.02));s.tube(o,o,y,y+1,f,part.pane,0xb9c6c6)}}
 raised(k,rows,low,true);setai(k)
 // What the hotels of the forties put on their roofs so that one would find them from the beach.
 const w=k.skin({form:4,wall:0xf2f0ea,storey:3,bay:5,wide:3,tall:2,aged:.3}),D=new Site(k,-244,532,0,'Delano');D.lump(-4,4,-4,4,47,53,w,0xf4f2ec);for(const [a,b,c,d] of [[-6.4,-4,-.4,.4],[4,6.4,-.4,.4],[-.4,.4,-6.4,-4],[-.4,.4,4,6.4]])D.lump(a,b,c,d,44,59,w,0xf7f5ef)
 const N=new Site(k,-214,551,0,'National');N.lump(-4,4,-4,4,42,48,w,0xefe9d9);N.lump(-3,3,-3,3,48,52,w,0xf4efe2);N.round(0,0,[[2.6,52],[2.7,54],[2,56],[.8,57.4],[.1,60]],low?6:10,w,0xb9bdb9)
 const L=new Site(k,-155,806,0,'Loews');L.lump(-6,6,-5,5,57,63,w,0xe9dfca);L.lump(-3.4,3.4,-3.4,3.4,63,69,w,0xeee5d2);L.round(0,0,[[2.6,69],[2.6,72],[1.2,74],[.25,75],[.1,84]],low?6:8,w,0xc9c4b4)
 // The towers at South Pointe are three kilometres off. They stand here at half that way and half that size.
 const far=(px:number,H:number,W:number,c:number)=>{const a=.179+Math.atan((800-px)/692)*-1,d=1330,x=-7.3-d*Math.sin(a),z=-32.5+d*Math.cos(a),q=new Site(k,x,z,a,'South Pointe '+px);q.box(-W/2,W/2,-9,9,0,H,k.skin({form:2,wall:c,storey:1.8,bay:2.4,wide:2,tall:1.1,sill:.3,reveal:.1,away:1500,aged:.2}))};far(640,56,22,0xb9c3c6);far(652,41,18,0xc6c8c4)
 return k
}
export const buildings=new Set((plan_ as Row[]).map(r=>r[6])).size+1
