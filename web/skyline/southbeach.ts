// Miami Beach behind the show on the sand: the hotels between 15th and 24th Street as they stand along Collins Avenue,
// outlines from the map, heights counted in storeys (tools/assets/places/skyline.py). The dune and its palms hide their
// feet. Only the tower of the Setai is close enough to be built floor by floor.
import type {Plan} from './city'
import {carry} from './harbour'
import {Kit,luck,part,Site} from './kit'
import plan_ from './miami.json'
import {raised,type Row} from './real'
import {stained} from './towers'

const {hypot}=Math
type XZ=[number,number]
const grown=(q:XZ[],e:(x:number,z:number)=>number):XZ[]=>{const n=q.length;return q.map((p,i)=>{const a=q[(i+n-1)%n],c=q[(i+1)%n],u=[p[0]-a[0],p[1]-a[1]],v=[c[0]-p[0],c[1]-p[1]],l=hypot(...u as XZ),m=hypot(...v as XZ),nx=-u[1]/l-v[1]/m,nz=u[0]/l+v[0]/m,k=2/(nx*nx+nz*nz),o=e(p[0],p[1]);return [p[0]+nx*k*o,p[1]+nz*k*o]})}
// Forty floors. The half at the sea is a wall of teal glass with balconies in three groups, the half at the town is paler, its flats
// parted by a white shaft, and its last bays stop three floors earlier. Read off a picture from the stand.
function setai(k:Kit){
 const s=new Site(k,0,0,0,'Setai tower'),low=k.low,S=2.86,A:XZ[]=[[-207,149.6],[-181.4,153.4],[-180.7,131.4],[-196,129.4],[-196.2,127.6],[-207,126]],B:XZ[]=[[-225,146.6],[-207,149.4],[-207,127.6],[-219,125.7],[-219.4,124],[-225,123.2]],C:XZ[]=[[-245.6,143.4],[-225,146.6],[-225,123.2],[-242.4,120.6]]
 const glass=k.skin({form:3,wall:0x4c6468,trim:0x8f9c9c,glass:0x3f5a5e,shine:.045,storey:S,bay:1.7,wide:1.6,tall:2.4,sill:.3,reveal:.08,foot:14,seed:.4,use:1,lit:.3,warm:3.2,blinds:.35,aged:.1}),pale=k.skin({form:2,wall:0xdfe1dc,trim:0xb9bdb8,glass:0x4a5a5e,shine:.05,storey:S,bay:3.4,wide:2.7,tall:1.9,sill:.55,reveal:.25,foot:14,seed:.7,use:1,lit:.3,warm:3.2,blinds:.4,aged:.3}),base=k.skin({form:2,wall:0xe6e5df,storey:3.4,bay:5,wide:4,tall:2.2,reveal:.5,aged:.4,use:1})
 for(const [q,skin,H] of [[A,glass,115.4],[B,pale,109.6],[C,pale,101]] as const){
  s.tube(grown(q,()=>.8),grown(q,()=>.8),0,12.5,base);s.tube(q,q,12.5,H,skin);s.solid(q,0,H,skin)
  // The line of each floor in the glass.
  const o=grown(q,()=>.07);if(!low)for(let y=14;y<H-1;y+=S)s.tube(o,o,y-.42,y-.04,skin,part.plain,stained(skin===glass?0x8fa3a7:0xe3e4df,.95))
 }
 // The balconies: slabs with a rail of clear glass, which from here is a paler strip. u runs along the front to the sea, w into the house.
 const f=new Site(k,-180.7,131.4,-.13,'Setai balconies'),e=stained(0xb9c4cf,.92),r=stained(0x9db0b0,.95),n=Math.floor((115.4-14)/S),deck=(u0:number,u1:number,w0:number,w1:number,y:number)=>{f.lump(u0,u1,w0,w1,y-.26,y,glass,e);if(!low)f.box(u0+.05,u1-.05,w0+.05,w1-.02,y,y+.98,glass,part.plain,r)}
 for(let i=0;i<n;i++){const y=14+i*S,z=.12*luck(i,5);deck(-12.2-z,2.1,-1.9,0,y);if(!low||i%2)deck(-24.6,-17.4+z,-3.7,-1.9,y);if(y<107)deck(-35.8,-28.2,-2.5,-.7,y);if(y<99)deck(-65.4,-50.6+z,-4.6,-2.6,y);if(!low){deck(1.2,3.9,14.6,22.3,y);if(i%2===0)deck(.4,2.1,8,10.4,y)}}
 // The white shaft between the halves, the walls beside the last flats, and what stands on the roofs behind its screens of green glass.
 f.lump(-28.2,-26.6,-2.2,2,12.5,112.6,pale,0xe7e8e4);f.lump(-38.2,-36.2,-1.2,2,12.5,111.4,pale,0xe7e8e4);f.lump(-50.4,-48.6,-3.4,1,12.5,103.6,pale,0xe7e8e4);f.lump(-46,-30,3,15,109.6,114,pale,0xdfe0db);f.lump(-20,-6,5,17,115.4,117.6,glass,0x9fb0b2)
 const crown=(q:XZ[],y:number,h:number)=>{const o=grown(q,()=>.05);s.tube(o,o,y,y+h,glass,part.plain,stained(0x7fc0bb,1));if(!low)s.tube(grown(q,()=>.14),grown(q,()=>.14),y+h-.22,y+h,glass,part.plain,stained(0xb9cfcb,1))};crown(A,115.4,2.9);crown(C,101,2.2)
 s.strut([-191,118,140],[-191,126,140],.12,glass,0xd8d8d4);s.lamp(-191,126.4,140,0xff2a14,2.4,1,.8);s.lamp(-212,115,132,0xff2a14,2,1,.7)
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
 const k=new Kit(low);k.plain=true;k.back=[-104,262];k.clear=.2;k.tone=1.05;k.shade=2.3;k.dry=true
 // The hotels nearest to the ring were painted last winter: white without any cream in it, and the rails of their balconies are blue glass.
 const white=new Map([[64,0xf4f7fa],[62,0xf1f4f6],[60,0xf4f6f6],[59,0xf3f6f9],[48,0xeff2f4]]),rows=(plan_ as Row[]).map(r=>white.has(r[6])?[r[0],white.get(r[6])!,...r.slice(2)]:r)
 // The slabs of the balconies stand out from the bands of glass on whatever is near enough to show it.
 if(!low)for(const [kind,colour,,foot,roof,d,own,...xz] of rows){if(kind!==2||d>720||roof<40)continue;const q:XZ[]=[];for(let i=0;i<xz.length;i+=2)q.push([xz[i]*.5,xz[i+1]*.5]);const s=new Site(k,0,0,0,'balconies '+own),f=k.skin({form:4,wall:colour,storey:3,bay:5,wide:3,tall:2,aged:.3}),o=grown(q,()=>1.1);for(let y=foot*.5+6.6;y<roof*.5-1;y+=3.8){s.tube(o,o,y-.26,y,f,part.plain,stained(colour,1.02));s.tube(o,o,y,y+1,f,part.plain,white.has(own)?0x7fa3b8:0xa3b4b8)}
  // Between two flats a wall runs from the lobby to the roof as far out as the balconies, and here and there a bay is closed: a
  // front of these hotels is ruled both ways.
  q.forEach((p,i)=>{const c=q[(i+1)%q.length],l=hypot(c[0]-p[0],c[1]-p[1]);if(l<9)return;const d:XZ=[(c[0]-p[0])/l,(c[1]-p[1])/l],n:XZ=[-d[1],d[0]],m=Math.max(2,Math.round(l/7.4)),at=(t:number,h:number,out:number,paint:number)=>{const e=(a:number,b:number):XZ=>[p[0]+d[0]*(t+a)+n[0]*b,p[1]+d[1]*(t+a)+n[1]*b],w=[e(-h,out),e(h,out),e(h,-.4),e(-h,-.4)];s.tube(w,w,foot*.5+5.4,roof*.5+.5,f,part.plain,stained(paint,1.04))}
   for(let j=0;j<=m;j++){at(Math.min(l-.2,Math.max(.2,l*j/m)),.17,1.22,colour);if(j<m&&luck(i*13+j,own+3)<.2)at(l*(j+.5)/m+.8*(luck(j,own)-.5),1.25,.62,colour)}})}
 raised(k,rows,low,true);setai(k)
 // What the hotels of the forties put on their roofs so that one would find them from the beach.
 const w=k.skin({form:4,wall:0xf2f0ea,storey:3,bay:5,wide:3,tall:2,aged:.3}),D=new Site(k,-244,532,0,'Delano');D.lump(-4,4,-4,4,47,53,w,0xf4f2ec);for(const [a,b,c,d] of [[-6.4,-4,-.4,.4],[4,6.4,-.4,.4],[-.4,.4,-6.4,-4],[-.4,.4,4,6.4]])D.lump(a,b,c,d,44,59,w,0xf7f5ef)
 const N=new Site(k,-214,551,0,'National');N.lump(-4,4,-4,4,42,48,w,0xefe9d9);N.lump(-3,3,-3,3,48,52,w,0xf4efe2);N.round(0,0,[[2.6,52],[2.7,54],[2,56],[.8,57.4],[.1,60]],low?6:10,w,0xb9bdb9)
 // The tower of the Shore Club, which the map has only as the low house at its foot.
 const Q=new Site(k,-252,250,-.13,'Shore Club');Q.box(-13,13,-11,11,0,73.5,k.skin({form:2,wall:0xf0eee8,trim:0xdcdad2,glass:0x4d636a,storey:3.35,bay:3.2,wide:2.2,tall:1.7,sill:.7,reveal:.35,foot:20,use:1,lit:.2,aged:.3}));Q.lump(-9,13,-8,8,73.5,77,w,0xf0eee8);for(const u of [-12.6,-6,0])Q.lump(u-.4,u+.4,-10.6,-9.8,73.5,80,w,0xf2f0ea);Q.lump(-13,.6,-10.8,-9.6,79.2,80.2,w,0xf2f0ea)
 const L=new Site(k,-155,806,0,'Loews');L.lump(-6,6,-5,5,57,63,w,0xe9dfca);L.lump(-3.4,3.4,-3.4,3.4,63,69,w,0xeee5d2);L.round(0,0,[[2.6,69],[2.6,72],[1.2,74],[.25,75],[.1,84]],low?6:8,w,0xc9c4b4)
 // The towers at South Pointe are three kilometres off. They stand here at half that way and half that size.
 const far=(px:number,H:number,W:number,c:number)=>{const a=.179+Math.atan((800-px)/692)*-1,d=1330,x=-7.3-d*Math.sin(a),z=-32.5+d*Math.cos(a),q=new Site(k,x,z,a,'South Pointe '+px);q.box(-W/2,W/2,-9,9,0,H,k.skin({form:1,wall:c,shine:.03,storey:1.8,bay:2.4,wide:1.5,tall:.9,sill:.3,reveal:.1,away:700,aged:.2}))};far(640,56,22,0xb9c3c6);far(652,41,18,0xc6c8c4)
 // Out over the water from the pier towards the north, half a kilometre off and as high as they may.
 if(!low)carry(k,[520,126,2700],[520,126,-2700],-196,.44,q=>towed(q,126,'MIAMI BEACH'))
 return k
}
export const buildings=new Set((plan_ as Row[]).map(r=>r[6])).size+1
