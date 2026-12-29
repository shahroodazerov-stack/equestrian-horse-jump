// St. Gallen, the Gründenmoos in June: measured from an aerial photograph and from the photographs of the show. A sports
// ground at the edge of the town that is a show ground for one week. On the left the stand with its red seats and the
// steel frames on its ridge, behind the start a white tent of eighty-six metres, another at the far end, and from the
// far corner round to the gate a bank of grass five metres high on which the public sits. Along its top stand the flags,
// a row of peaked tents and the screen; beyond it runs the motorway, and across that the stadium.
import * as T from 'three'
import type {Corner} from '../../../content/small'
import {floorAt} from '../../../content/small'
import {drawn} from '../../flags'
import {M} from '../fences-craft'
import type {Building} from '../../estate'
import type {Plant} from '../../groves'
import type {P3} from '../body'
import {dial,Face} from '../joinery'
import {lamp} from '../../bulbs'
import {bin,lot} from '../lived'
import type {Setting} from '../places'
import {bank,flight,heads,P,screen,speakers,words} from '../parts'
import type {Sponsor} from '../sponsors'
import {ease,mound,turfed} from '../sward'
import {paint,type Open} from '../surfaces'
import {atWork} from './at-work'
import {campChairs,chair,flying,glow,parasol,table} from './bits'
import {pickets} from './boards'
import {lineOf,nearest,yawAt,type Line} from './bowl'
import {hoarding,laid,legend,paling,pavement} from './edge'
import {garden} from './hedge'
import {pavilion,peaks,railing} from './pavilion'
import {shells} from './seats'
import {deep as rise,spot,track} from './spot'
import type {Built,Stage} from './stage'
import {ways} from './grass-roads'
import {works,type At} from './works'
import {vehicles,type Car} from './vehicles'
import {group} from '../../mesh'
const {sin,cos,PI,min,max,round,abs,hypot,atan2,floor}=Math
const S=(name:string,paper:string,ink:string,face:0|1|2|3=0,line?:string):Sponsor=>({name,paper,ink,face,...(line?{line}:{})})
// Who has taken the boards of the week. Invented, all but the name of the place.
const own=S('GRÜNDENMOOS','#14234a','#f4f4f0',2,'ST. GALLEN'),lilac=S('Loher Logistik','#e9e4f0','#4a1f6b',0),plum=S('Steinachbank','#3a1a5a','#f2eef6',1),black=S('Brägger Holzbau','#1b1c1e','#f0f0ec',2),pale=S('stallundweide','#eef1f3','#2a5d8f',0),red=S('Rotachbräu','#b8242c','#ffffff',1),mill=S('Mühlegg Textil','#f1efe8','#1f2a3a',2),green=S('Gemüse Eugster','#eef0e8','#2f6b3a',1),bold=S('STEINACHBANK','#f6f6f2','#121316',0)
const crimson=0xb7262c,coal=0x2c2d30,white=0xf0f0ec,navy=0x16244a
const teams=['SUI','GER','FRA','ITA','GBR','NED','BEL','SWE','BRA','IRL','USA','DEN','AUT','NOR','ESP','POL'].filter(drawn)
// ---- on the left: fifteen rows of red seats under a roof of brown timber, with frames of steel on its ridge ----
const roofH=(z:number)=>z>-14.5?9.5+(-z)*.235:12.9-(-14.5-z)*.46
function stand(s:Stage){
 const open:Open=(x,y,z,_a,b)=>abs(x)>46.4||z>.6||y>roofH(z)?1:max(.12,(b<-.3?.32:.26)+.66*(1-ease(-.6,-11,z)))
 const {k,end,root}=rise(s,spot(s,-70.5,-6,PI/2),open,307,.62),{b,low,r,print}=k
 const wall=paint('fibre',0xc9c9c4),concrete=paint('concrete',0xa9a69c),beam=paint('timber',0x5d3b27),worn=paint('sheet',0x77716a),boards=[paint('timber',0x6b4630),paint('timber',0x744d35)],steel=paint('steel',0xb9bec0),post=paint('steel',0x50565a),dark=paint('sheet',0x2f3437),tin=paint('sheet',0x9ea3a3)
 const rows=15,up=.42,back=.82,y0=2.5,z0=-1.15,top=y0+(rows-1)*up,zb=z0-(rows-.5)*back
 // Every fifth seat or so is black; nobody has ever found the pattern in it.
 const seat=(x:number,j:number)=>{const t=lot([round(x*2.05),j,3],9),q=.16+.16*sin(x*.31+j*.9);return t<q?coal:t>.97?0xc8433f:crimson}
 bank(k,{x0:-45.6,x1:45.6,y:y0,z:z0,rows,up,back,blocks:3,pitch:.5,aisle:2.3,full:.76,seat,wall:concrete,step:paint('precast',0xb0ada4)})
 // White cloth over the wall for the week, posters on it, and along its top boxes of petunias from end to end.
 b.quad(wall,[-45.6,.12,z0+.70],[45.6,.12,z0+.70],[45.6,y0-.12,z0+.70],[-45.6,y0-.12,z0+.70]);b.slab(paint('timber',0xe4e3dc),0,y0-.04,z0+.78,91.2,.24,.26,'')
 {const poster=(a:string,c:string,t:string)=>print.face('poster'+t,220,150,(q,w,h)=>{q.fillStyle=a;q.fillRect(0,0,w,h);q.fillStyle=c;q.fillRect(w*.62,h*.10,w*.32,h*.72);q.fillStyle='#f4f2ee';q.textAlign='left';q.textBaseline='middle';q.font=`700 ${h*.13}px "Archivo Variable",Archivo,sans-serif`;q.fillText(t,w*.07,h*.28);q.font=`500 ${h*.09}px "Archivo Variable",Archivo,sans-serif`;q.fillText('Gründenmoos',w*.07,h*.46);q.fillText('St. Gallen',w*.07,h*.60)}),A=[poster('#1a1a1c','#b8242c','Juni'),poster('#7d1a20','#1a1a1c','Springen')]
  for(let i=0,u=-42.6;u<43;i++,u+=6.1+1.4*lot([i,2,0],3)){if(abs(abs(u)-15.2)<3.6)continue;const v=.75+.12*lot([i,0,1],3);print.quad([u,v,z0+.73],[u+1.9,v,z0+.73],[u+1.9,v+1.25,z0+.73],[u,v+1.25,z0+.73],A[i%2])}}
 // The two ways up stand before the wall, each along it, with a landing.
 for(const [u,e] of [[-15.2,-1],[15.2,-1]] as const){b.slab(concrete,u,y0-.14,z0+1.35,2.5,.24,1.35,'');b.slab(concrete,u,(y0-.26)/2,z0+1.3,.3,y0-.26,1.1,'tb');flight(b,[u+e*5.6,0,z0+1.35],[u+e*1.25,y0-.05,z0+1.35],1.25,low);b.pipe(P.zinc(),[[u-1.2,y0+1,z0+2],[u+1.2,y0+1,z0+2]],.024,5)}
 // A walk behind the last row, a wall of dark boards with the letters of the blocks, and cloths in red and white over it.
 const zw=zb-1.5;b.slab(concrete,0,top-.1,zb-.75,91.2,.2,1.5,'b');b.quad(dark,[-45.6,top,zw],[45.6,top,zw],[45.6,roofH(zw)-.2,zw],[-45.6,roofH(zw)-.2,zw]);b.quad(tin,[45.6,0,-23.9],[-45.6,0,-23.9],[-45.6,roofH(-23.9)-.1,-23.9],[45.6,roofH(-23.9)-.1,-23.9],[0,1,0])
 for(let i=0;i<6;i++){const u=-37.9+i*15.2,n=print.face('block'+i,72,72,words('ABCDEF'[i],'#f3f2ee','#1b1c1e','700',.74));print.quad([u,top+2.0,zw+.05],[u+.75,top+2.0,zw+.05],[u+.75,top+2.75,zw+.05],[u,top+2.75,zw+.05],n)}
 for(let i=0;i<9;i++){const u=-42+i*10.4,c=paint('canvas',i%2?0xa3232a:0xd9d7cf),m=low?3:8;for(let j=0;j<m;j++){const a=j/m,e=(j+1)/m,y=(t:number)=>roofH(-11)-1.15-.75*4*t*(1-t);b.leaf(c,[u+6*a,y(a)-.85,-11],[u+6*e,y(e)-.85,-11],[u+6*e,y(e),-11.1],[u+6*a,y(a),-11.1])}}
 for(let i=0;i<(low?14:52);i++)k.person(-44.5+89*r(),top,zb-.35-.8*r(),false,(r()-.5)*.8)
 // The roof: glued beams of dark spruce every six metres, boards on them, grey sheet behind the ridge and panels for the sun before it.
 for(let i=0;i<16;i++){const u=-45+i*6,A=(z:number,d:number):P3=>[u,roofH(z)-d,z];b.bar(beam,A(-14.5,.62),A(-5,.50),.22,.95,false);b.bar(beam,A(-5,.42),A(-.2,.24),.22,.62,false);b.bar(beam,A(-14.5,.62),A(-24.2,.42),.22,.8,false);b.slab(post,u,(roofH(-14.2)-1+top)/2,-14.05,.24,roofH(-14.2)-1-top,.24,'tb');b.slab(post,u,roofH(-23.7)/2,-23.6,.24,roofH(-23.7)-.4,.24,'tb')
  // The frame over the ridge that holds the front of the roof, with rods to both sides.
  const Y=roofH(-14.5),T_:P3=[u,Y+2.7,-14.9],m=paint('steel',0x7f6d62);b.pipe(m,[[u,Y-.1,-14.4],T_],.07,low?5:7);b.pipe(m,[[u,roofH(-17.4)+.1,-17.4],T_],.055,low?4:6);b.pipe(steel,[T_,[u,roofH(-5.2)+.1,-5.2]],.026,4);b.pipe(steel,[T_,[u,roofH(-21)+.1,-21]],.022,4);if(i<15&&(i===0||i===14||i===7))b.pipe(m,[[u,Y+.1,-14.6],[u+6,Y+2.6,-14.9]],.045,5);if(i<15)b.pipe(steel,[T_,[u+6,Y+2.7,-14.9]],.014,3)}
 const seam=paint('sheet',0x4c5660),strips=low?5:11;for(let j=0;j<strips;j++){const a=-14.5*j/strips,c=-14.5*(j+1)/strips;for(let q=0,m=low?1:5;q<m;q++){const u0=-46.2+92.4*q/m,u1=-46.2+92.4*(q+1)/m;b.quad(boards[(j+q)%2],[u1,roofH(a),a],[u0,roofH(a),a],[u0,roofH(c),c],[u1,roofH(c),c],[0,0,1])}if(j)b.slab(beam,0,roofH(a)-.09,a,92.2,.17,.10,'t')}
 b.quad(boards[0],[46.2,roofH(-14.5),-14.5],[-46.2,roofH(-14.5),-14.5],[-46.2,roofH(-24.8),-24.8],[46.2,roofH(-24.8),-24.8]);b.quad(worn,[-46.2,roofH(-14.5)+.14,-14.5],[46.2,roofH(-14.5)+.14,-14.5],[46.2,roofH(-24.8)+.14,-24.8],[-46.2,roofH(-24.8)+.14,-24.8],[0,0,1]);b.quad(tin,[-46.2,roofH(0)+.14,0],[46.2,roofH(0)+.14,0],[46.2,roofH(-14.5)+.14,-14.5],[-46.2,roofH(-14.5)+.14,-14.5],[0,0,1])
 const cell=[0x151c26,0x19222e,0x131a24].map(c=>paint('glass',c));for(let i=0;i<15;i++)for(let j=0;j<4;j++){if(low&&(i+j)%2&&j>1)continue;const u0=-44.7+i*6,a=-1.0-j*3.25,c=a-3.0;b.quad(cell[(i*2+j)%3],[u0,roofH(a)+.24,a],[u0+5.5,roofH(a)+.24,a],[u0+5.5,roofH(c)+.24,c],[u0,roofH(c)+.24,c],[0,0,1]);if(!low)for(const v of [1.83,3.67])b.quad(seam,[u0+v-.02,roofH(a)+.255,a],[u0+v+.02,roofH(a)+.255,a],[u0+v+.02,roofH(c)+.255,c],[u0+v-.02,roofH(c)+.255,c],[0,0,1])}
 // The band of navy along the edge, with who pays for it; under it a truss with the lamps and the loudspeakers.
 b.slab(paint('sheet',0x232b45),0,roofH(0)-.28,.06,92.6,1.0,.10,'');b.slab(tin,0,roofH(-24.8)-.05,-24.85,92.6,.34,.10,'');for(const e of [-46.25,46.25]){b.bar(tin,[e,roofH(0)-.05,0],[e,12.86,-14.5],.10,.5,false);b.bar(tin,[e,12.86,-14.5],[e,roofH(-24.8)-.05,-24.8],.10,.5,false)}
 {const n=print.face('fascia',2048,64,(c,w,h)=>{c.fillStyle='#14234a';c.fillRect(0,0,w,h);c.fillStyle='#f4f4f0';c.textAlign='center';c.textBaseline='middle';for(const [i,t] of ['STEINACHBANK','GRÜNDENMOOS','STEINACHBANK','ST. GALLEN'].entries()){c.font=`600 ${h*.50}px ${i%2?'"Archivo Variable",Archivo,sans-serif':'Besley,Georgia,serif'}`;c.fillText(t,w*(i+.5)/4,h*.54)}});for(let i=0;i<4;i++)print.quad([-46+i*23,roofH(0)-.74,.13],[-23+i*23,roofH(0)-.74,.13],[-23+i*23,roofH(0)+.18,.13],[-46+i*23,roofH(0)+.18,.13],n)}
 {const y=roofH(-1)-1.45,m=P.zinc();for(const [q,o] of [[0,-1.0],[0,-1.5],[.42,-1.25]] as const)b.pipe(m,[[-44,y+q,o],[44,y+q,o]],.03,low?4:6);if(!low)for(let i=0;i<88;i++){const u=-44+i;b.pipe(m,[[u,y,-1.0],[u+.5,y+.42,-1.25],[u+1,y,-1.0]],.012,3);b.pipe(m,[[u,y,-1.5],[u+.5,y+.42,-1.25],[u+1,y,-1.5]],.012,3)}
  for(let i=0;i<8;i++){const u=-42+i*12;heads(b,k.glass,u,y-.35,-1.25);if(i<7&&i%2===0)speakers(b,u+6,y-.05,-.9,4)}for(let i=0;i<15;i++)glow(s,k,-42+i*6,roofH(-8)-.5,-8,1.2,.1,.16)}
 // The ends: a lattice of steel with plates of glass, stairs on scaffold up to the walk behind the rows.
 for(const e of [-1,1]){const x=e*46.0;b.leaf(concrete,[x,0,z0+.6],[x,0,zb],[x,top+.05,zb],[x,y0+.05,z0+.6],[0,1,0]);b.leaf(concrete,[x,0,zb],[x,0,-23.9],[x,5.4,-23.9],[x,5.4,zb],[0,1,0]);b.leaf(paint('sheet',0xa9aba6),[x,5.4,zb],[x,5.4,-23.9],[x,roofH(-23.9)-.3,-23.9],[x,roofH(zb)-.4,zb],[0,1,0]);for(const [i,c] of [0x274a86,0xc9642c,0x274a86,0xd8d6ce,0xc9642c].entries()){const a=-14.6-i*1.55,m=x+e*.03;b.leaf(paint('render',c),[m,.7+.35*(i%2),a],[m,.7+.35*(i%2),a-1.3],[m,3.5+.45*(i%3),a-2.2],[m,3.5+.45*(i%3),a-.9],[0,1,0])}screen(k,x,z=>y0+max(0,(z0-z)/back)*up+.1,z=>roofH(z)-.5,-2.4,zb,low?4.2:1.9);flight(b,[x+e*1.2,0,-1.6],[x+e*1.2,top-1.2,-12.6],1.3,low);b.slab(P.zinc(),x+e*1.2,top-1.24,-13.4,1.7,.08,1.6,'')}
 shells(root,k.seats,low);end()
}
// The boxes of petunias on the wall of the stand, and all that is planted elsewhere.
function flowers(s:Stage){
 const g=garden(s.site,s.low,41),{l}=g,mix=[0xe9e6ea,0x6d2a86,0xb05bb0,0x8a3aa0,0xf0edf0].map(c=>new T.Color(c))
 for(let i=0,n=s.low?70:230;i<n;i++){const z=39.4-91*(i+.5)/n;if(abs(abs(z+6)-15.2)<1.2)continue;const t=lot([i,1,2],7),x=-70.78;l.tuft('geranium',x+.03,2.55,z,.46,.36,2,{ao:.85});l.dome('geraniums',[x+.12,2.60+.07*t,z],[.22,.20,.22],s.low?3:6,.14,{from:-.25,bloom:true,tints:[mix[floor((.5+.5*sin(i*.21)+t*.5)*2.6)%5]],shade:.6})}
 // Marigolds round the foot of the arch, box along the path on the bank, white bowls by the way in.
 const G=floorAt(s.site).gate;for(const e of [-1,1])g.bed([[G+e*2.6,62.3],[G+e*4.4,62.0],[G+e*4.6,63.6],[G+e*2.7,64.0]] as Corner[],{leaf:'geranium',flower:'marigolds',tints:[0xd9541e,0xe07a22,0xc93d1c],h:.42,s:.36})
 return g
}
// ---- what stands on the grass for the Grand Prix, where the plan of the builders has it: two groups of shrubs that one turns
// round, and a hut of planks between bushes in the middle ----
const beds:readonly Corner[]=[[37.7,-8.8],[20,-34.7]]
// Hazel, dogwood and a dog rose in flower: real shrubs, each with its own green and its own height.
const hut:Corner=[5.1,19.6]
// Round the hut they stand close at the back and at one corner, and leave the door free.
const round_:Plant[]=([[-1.75,-.3,1.25,'hazel1'],[-1.95,-1.25,.86,'hazel0'],[-1.35,-2.5,1.08,'hazel1'],[-.35,-2.85,.72,'briar0+'],[.95,-2.7,1.18,'hazel0'],[1.95,-2.2,.80,'hazel1'],[2.05,-1.0,1.34,'hazel0'],[1.9,.1,.66,'briar0+']] as const).map(([u,v,h,name],i)=>({kind:'scrub',name,x:hut[0]+u,y:-.09*h,z:hut[1]+v,w:h*(1.2+.3*lot([i,3,0],2)),h,yaw:i*2.1,tint:.84+.24*lot([i,5,0],3),dye:([[.66,.80,.84],[1.0,1.0,.86],[.80,.92,.66],[.58,.74,.90]] as const)[i%4]}))
const shrubs=(c:Stage['c']):Plant[]=>{const near=track(c);return [...(near(...hut)>4.4?round_:[]),...beds.flatMap(([x,z],i)=>near(x,z)<4.2?[]:Array.from({length:8},(_,j):Plant=>{
 const t=lot([i,j,5],3),u=lot([j,i,8],4),v=lot([j,i,3],6),a=j*2.4+i*1.9+t,q=j?.62+.42*u+.05*j:.08,rose=j===3+i*3,h=j?.92+.55*v:2.05
 return {kind:'scrub',name:rose?'briar0+':(j+i)%3?'hazel1':'hazel0',x:x+q*cos(a),y:-.09*h,z:z+q*sin(a),w:h*(rose?1.6:j?1.34+.2*t:1.05),h,yaw:a*1.7+t*3,tint:.84+.24*u,dye:([[.66,.80,.84],[1.0,1.0,.86],[.80,.92,.66],[.58,.74,.90]] as const)[(j+i*2)%4]}}))]}
// The hut of the plan, two metres sixty by one ninety: boards of uneven width set upright on a sill, every second one lapped over its
// neighbours, larch that has gone silver where the rain comes and stayed brown under the eaves; a ledged door to the ring, a window in the
// back, shingles on battens.
function cabin(k:ReturnType<typeof works>['k'],x:number,z:number){
 const {b,low}=k,f=new Face(b,x,0,z,-.18),wood=paint('timber',0x86705a),dark=paint('timber',0x4e3f31),iron=paint('steel',0x2b2b2c),hw=1.3,D=1.9,v=1.72,rise=.86,over=.34,k_=rise/hw
 const back=f.turned(0,0,-D,PI),grey=(i:number,j:number)=>{const t=.74+.46*lot([i,j,11],5),w=lot([j,i,2],7);b.hue=[t*(1.04-.10*w),t*(1-.02*w),t*(.94+.12*w)]}
 for(const [n,[q,l,top]] of ([[f,hw,(u:number)=>v+rise-abs(u)*k_],[f.turned(hw,0,-D/2,PI/2),D/2,()=>v],[f.turned(-hw,0,-D/2,-PI/2),D/2,()=>v],[back,hw,(u:number)=>v+rise-abs(u)*k_]] as const).entries()){
  let u=-l;for(let i=0;u<l-.02;i++){const w=min(l-u,(low?.4:.13)+.07*lot([i,n,4],3)),o=i%2?.022:0,e=u+w,y=.10+.02*lot([n,i,6],2),cut=(p:number,c:number)=>{grey(i,n);b.quad(wood,q.at(p,y,o),q.at(c,y,o),q.at(c,top(c),o),q.at(p,top(p),o),[0,1,0])}
   if(u<-.01&&e>.01&&(n===0||n===3)){cut(u,0);cut(0,e)}else cut(u,e)
   if(o&&!low)for(const [p,s] of [[u,-1],[e,1]] as const){const A=q.at(p,y,0),B=q.at(p,y,o),C=q.at(p,top(p),o),E=q.at(p,top(p),0);b.hue=[.42,.42,.42];if(s<0)b.quad(wood,A,B,C,E,[0,1,0]);else b.quad(wood,B,A,E,C,[0,1,0])}
   u=e}
  b.hue=undefined;q.box(dark,-l-.03,l+.03,.0,.13,-.05,.045,'kb');for(const e of [-1,1])q.box(dark,e*l-.055,e*l+.055,.13,n%3?v:v+.03,-.02,.05,'kb')
 }
 // The door: five boards on two ledges and a brace, long hinges, a latch worn bright, a stone to step on.
 for(let i=0;i<5;i++){grey(i,21);f.box(wood,-.52+i*.17,-.52+(i+1)*.17-.008,.15,1.66,.03,.062,'kb')}b.hue=undefined
 for(const [y0,y1] of [[.34,.45],[1.36,1.47]])f.box(dark,-.50,.31,y0,y1,.062,.088,'k');b.bar(dark,f.at(-.46,.44,.076),f.at(.27,1.37,.076),.024,.10,false);for(const e of [-.57,.33])f.box(dark,e,e+.055,.13,1.72,.02,.085,'kb');f.box(dark,-.57,.385,1.67,1.76,.02,.09,'k')
 for(const y of [.395,1.415])f.box(iron,-.55,-.12,y-.018,y+.018,.088,.094,'k');f.box(iron,.21,.28,.86,.99,.062,.082,'k');b.bar(iron,f.at(.235,.95,.10),f.at(.10,.95,.10),.014,.022,false);f.box(paint('stone',0x8b877e),-.5,.32,0,.085,.12,.50,'b')
 back.window(k,.05,.86,.62,.52,{frame:dark,bars:[2,2],wide:.07});f.turned(hw,0,-D/2,PI/2).window(k,-.1,.92,.42,.46,{frame:dark,bars:[1,2],wide:.06})
 // The roof: a hand of shingle over boards, open at both ends, so that one sees how thick it is.
 const e=v-over*k_,F=over,B=-D-over,rows=low?4:11,full=v+rise-e,len=hypot(hw+over,full)
 for(const s of [-1,1]){const at=(t:number,o:number,h:number):P3=>f.at(s*(hw+over)*(1-t)+s*full/len*h,e+.10+full*t+(hw+over)/len*h,o),face=(t0:number,t1:number,o0:number,o1:number,h0:number,h1:number)=>s>0?b.quad(wood,at(t0,o1,h0),at(t0,o0,h0),at(t1,o0,h1),at(t1,o1,h1),[1,0,0]):b.quad(wood,at(t0,o0,h0),at(t0,o1,h0),at(t1,o1,h1),at(t1,o0,h1),[1,0,0])
  b.quad(dark,...(s>0?[at(0,B,-.02),at(0,F,-.02),at(1,F,-.02),at(1,B,-.02)]:[at(0,F,-.02),at(0,B,-.02),at(1,B,-.02),at(1,F,-.02)]) as [P3,P3,P3,P3])
  for(let i=0;i<rows;i++){let o=B;for(let j=0;o<F-.01;j++){const w=min(F-o,(low?.5:.075)+.10*lot([i,j,s+3],4)),q=.80+.50*lot([j,i,s+5],3),m=lot([i,j,9],6),t0=i/rows-(i?.022*lot([j,i,8],8):0),h=.018+.012*m
   /* Grey larch, some of it new and brown, moss on the lowest rows. */b.hue=m>.93?[q*1.15,q*.92,q*.70]:[q*.98,q*(i<3&&m<.3?1.08:1),q*(i<3&&m<.3?.86:1.04)];face(t0,(i+1)/rows,o,o+w-.006,h,.004);b.hue=[.40,.39,.38];face(t0,t0+.001,o,o+w-.006,-.004,h);o+=w}}b.hue=undefined}
 for(const o of [F,B])for(const s of [-1,1]){b.bar(dark,f.at(s*(hw+over),e+.02,o),f.at(0,v+rise+.02,o),.04,.17);}
 for(const s of [-1,1]){b.bar(dark,f.at(s*(hw+over-.03),e+.03,F-.02),f.at(s*(hw+over-.03),e+.03,B+.02),.03,.11);
  b.bar(wood,f.at(s*.015+s*.09,v+rise+.10,F+.02),f.at(s*.015+s*.09,v+rise+.10,B-.02),.20,.028)}
}
function dress(s:Stage):NonNullable<Built['things']>{
 const things:NonNullable<Built['things']>=[],near=track(s.c),{k,end}=works(s,331,[64,64]),{b,low}=k,g=garden(s.site,low,47)
 for(const [i,[x,z]] of beds.entries()){if(near(x,z)<4.2)continue
  // Grown and not clipped: a tall one in the middle, lower ones round it, each leaning its own way. The shrubs themselves stand among the trees (shrubs below).
  g.bed(Array.from({length:9},(_,j):Corner=>{const a=j*2*PI/9,q=1.75+.22*sin(j*2.7+i);return [x+q*cos(a),z+q*sin(a)]}),{leaf:'geranium',flower:i?['petunias','geraniums']:['geraniums','marigolds'],tints:i?[0xf0edf0,0xd9541e]:[0xd9541e,0xe9c03a],h:.42,s:.36})
  things.push({x,z,r:1.9,h:2})}
 const [x,z]=hut;if(near(x,z)>4.4){cabin(k,x,z);
  for(const [a,q,r,f] of [[-.55,2.05,.44,.8],[-.22,2.3,.30,.7],[2.62,2.15,.52,.86],[4.35,2.0,.36,.75]] as const)g.dome(x+q*sin(a),z-.95+q*.9*cos(a),r,f)
  things.push({x,z:z-.95,r:2.3,h:2.6})}
 g.end(s.root);end('Ring dress');return things
}
// ---- the bank of the public ----
const foot:readonly Corner[]=[[-70,-77],[-58,-81],[-46,-85],[-20,-81.5],[0,-82.5],[13,-77],[21,-69],[24.5,-58],[28,-49.5],[35.5,-41],[45.5,-31],[55.5,-18.5],[61.2,-6],[63.4,4],[64.4,20],[63.6,32],[62.4,42],[68,54]]
const ringed=[...foot,[72,90],[-80,90]] as readonly Corner[]
const within=(x:number,z:number)=>{let c=false;for(let i=0,j=ringed.length-1;i<ringed.length;j=i++){const [a,b]=ringed[i],[d,e]=ringed[j];if(b>z!==e>z&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c}
const away=(x:number,z:number)=>{let best=1e9;for(let i=0;i+1<foot.length;i++){const [a,c]=foot[i],[d,e]=foot[i+1],l=(d-a)**2+(e-c)**2,t=max(0,min(1,((x-a)*(d-a)+(z-c)*(e-c))/l));best=min(best,hypot(x-a-t*(d-a),z-c-t*(e-c)))}return best}
const topH=(x:number,z:number)=>3.0+2.0*ease(4,34,x-(z+70)*.25)-1.6*ease(26,46,z)
// Up two metres, a path trodden level, then up again to the edge of the gravel.
const bankH=(x:number,z:number)=>{
 const d=away(x,z);if(within(x,z))return d<2.4?.022:-.3
 const t=topH(x,z),k=t/5,up=2.3*ease(0,11.5,d)*.98+.02*d+2.45*ease(13.2,23.5,d)
 return k*min(5,up)*ease(-69,-60,x)*(1-ease(98,114,x)*.9)*(1-ease(-104,-113,z)*.8)*(1-ease(40,52,z)*.7)+.05*sin(x*.8+z*.3)*sin(z*.7)*ease(1,4,d)*(1-ease(18,22,d))+.022
}
function hill(s:Stage,screens:NonNullable<Built['screens']>){
 const {k,end}=works(s,311,[1024,1024]),{b,low,r,print}=k,lawn=turfed('alps',{as:'stgallen',wild:.42,mown:0,bare:0x8b7a56}),run=lineOf(foot,true)
 mound(s.root,lawn,{x0:-70,x1:116,z0:-114,z1:54,nx:low?62:132,nz:low?56:120,h:bankH,name:'Bank of the public'})
 const Y=(x:number,z:number)=>max(0,bankH(x,z)),on=(t:number,d:number):P3=>{const p=run.at(t,d);return [p[0],Y(p[0],p[2]),p[2]]}
 const from=nearest(run,22,-66),to=nearest(run,63.6,33),L=to-from
 // The path half way up, two ruts in the grass, and the ground of gravel behind the edge.
 {const rut=paint('render',0xb0a893);for(const o of [11.9,13.1])for(let t=from-8;t<to-6;t+=low?5:2.2){const a=on(t,o-.28),c=on(t+(low?5:2.2),o-.28),d=on(t+(low?5:2.2),o+.28),e=on(t,o+.28);b.quad(rut,...[a,e,d,c].map(q=>[q[0],q[1]+.05,q[2]] as P3) as [P3,P3,P3,P3])}
  pavement(k,[[37,-72],[46,-66],[54,-56],[63,-46],[73,-34],[82,-20],[87,-8],[89,8],[100,8],[101,-24],[90,-52],[74,-74],[56,-88],[40,-90],[28,-88]],'render',0xa9a497,5.06)}
 // People on it. Close together below, looser towards the top, nobody on the path; a few rows have found each other.
 {const n=low?520:5900,brought:At[]=[];for(let i=0;i<n;i++){const t=from-4+(L+2)*((i*.618034+.13*r())%1),q=(i*.7548777)%1,d=q<.50?.9+10.2*q*2:13.9+8.6*((q-.5)*2)**1.15,thick=.55+.45*sin(t*.21+d*.35)*sin(t*.083+1.2);if(r()>(.44+.56*thick)*(.50+.58*ease(0,.42,(t-from)/L)))continue;const p=on(t,d),o=run.out(t);const x=p[0]+.3*(r()-.5),z=p[2]+.3*(r()-.5),sits=r()<.93,yaw=atan2(-o[0],-o[1])+(r()-.5)*.5
  // Most sit on the grass or on a rug, one in twenty has brought a folding chair along, and those come in twos and threes.
  if(sits&&lot([floor(t*.55),floor(d*.5),3],2)<.13&&r()<.55){brought.push([x,Y(x,z)-.03,z,yaw,.98,[0x2a3a5c,0x23272c,0x3d5a44,0x8e2f2c,0x55585c,0x2f5f86][floor(6*r())]]);k.person(x,Y(x,z)-.02,z,true,yaw)}
  else k.person(x,Y(x,z)-.02,z,sits,yaw,undefined,sits?max(0,Y(x+.5*o[0],z+.5*o[1])-Y(x-.5*o[0],z-.5*o[1])):undefined)}campChairs(s,brought)
  // Along the edge at the top they stand, and walk along the path with a beer.
  for(let i=0;i<(low?24:150);i++){const t=from+L*r(),p=on(t,24.2+2.6*r()),o=run.out(t);k.person(p[0],p[1],p[2],false,atan2(-o[0],-o[1])+(r()-.5)*.9)}for(let i=0;i<(low?6:38);i++){const t=from+L*r(),p=on(t,12.5+.8*(r()-.5)),o=run.out(t);k.person(p[0],p[1],p[2],false,atan2(-o[0],-o[1])+(r()<.5?1:-1)*PI/2+(r()-.5)*.5)}}
 // Rugs, bags, parasols of all colours.
 {const rug=[0xa8322e,0x2f5688,0xd8d2c4,0x3f7a56,0xc98a2e,0x7a4a86,0x35383c,0x8fb0c8].map(c=>paint('canvas',c));for(let i=0;i<(low?30:210);i++){const t=from+L*((i*.618+.2*r())%1),d=2+9*r()+(i%2?12.4:0),o=run.out(t),w=.75+.35*r(),h=.55+.25*r(),p=on(t,d-h),q=on(t+w*2,d-h),e=on(t+w*2+.1,d+h),g=on(t+.1,d+h),l=.07;void o;b.quad(rug[i%8],...[p,g,e,q].map(v=>[v[0],v[1]+l,v[2]] as P3) as [P3,P3,P3,P3]);if(i%3===0){const c=on(t+w*2.4,d);b.slab(rug[(i+3)%8],c[0],c[1]+.17,c[2],.42,.34,.26,'b')}}
  const U:At[]=[];for(let i=0;i<(low?8:26);i++){const t=from+L*((i*.618+.31)%1),d=(i%3?15.5:3.2)+7*lot([i,2,2],4),p=on(t,d);U.push([p[0],p[1]-.95,p[2],i,.86,[0xe46a24,0xf0efe8,0xe3b93a,0xc2303a,0xf0efe8,0x2f63a8,0x8fbf5a,0xd66a9a][i%8]])}parasol(s,U,1.05,8)}
 // White drain pipes laid along the path so that nobody rolls prams into the rows below, with box in tubs between them.
 {const pipe=paint('fibre',0xe6e8e6),gs=garden(s.site,low,43);for(const [d,n0,n1] of [[10.6,.06,.94],[17.4,.10,.52]] as const)for(let t=from+L*n0;t<from+L*n1;t+=9.4){const w=6.2,A=on(t,d),C=on(t+w,d),n=low?1:13;for(let i=0;i<n;i++){const a=i/n,e=(i+.86)/n,q=(v:number):P3=>[A[0]+(C[0]-A[0])*v,A[1]+(C[1]-A[1])*v+.30,A[2]+(C[2]-A[2])*v];b.pipe(pipe,[q(a),q(e)],.27+.025*(i%2),low?7:10)}const o=on(t+7.8,d);gs.dome(o[0],o[2],.62,1.0,{y:o[1]-.08})}gs.end(s.root)}
 // The flags: one of a country and one of the show in turn on every pole, all blown the same way.
 {const cloth=(x:number,y:number,z:number,c:number,w:number,h:number)=>{const m=paint('canvas',c),n=low?3:7,q=(t:number,v:number):P3=>[x+.86*w*t,y-v*h-.16*t*t+.05*sin(t*7+z),z-.5*w*t+.14*sin(t*6.4+x)*t];for(let i=0;i<n;i++)b.leaf(m,q(i/n,1),q((i+1)/n,1),q((i+1)/n,0),q(i/n,0))}
  // Navy, a country, red, a country, close as fence posts: one sees more flag than sky between the tents and the roof across the road.
  const field=(ground:string,t:string)=>(c:CanvasRenderingContext2D)=>{c.fillStyle=ground;c.fillRect(0,0,60,40);c.fillStyle='#f3f1ec';c.textBaseline='middle';c.textAlign='center';c.font='700 7.8px "Archivo Variable",Archivo,sans-serif';c.fillText(t,30,24,52);c.fillRect(5.4,30.4,49.2,1.4);c.beginPath();c.arc(30,11.2,5.2,0,7);c.fill();c.fillStyle=ground;c.beginPath();c.arc(30,13.2,4,PI,0);c.fill()},own_=[field('#d8242f','ST. GALLEN'),field('#234a92','STEINACHBANK')]
  const n=low?30:46;for(let i=0;i<n;i++){const t=from+4+(L-8)*i/(n-1),p=on(t,25.0+.3*sin(i*2)),h=8.8+.25*lot([i,1,1],2);if(i%3===1)flying(k,teams[(i-1)/3%teams.length],p[0],p[1],p[2],h,[.86,-.5],2.6);else{b.pipe(P.zinc(),[[p[0],p[1],p[2]],[p[0],p[1]+h,p[2]]],.035,low?4:6,.022);k.fly?.({at:[p[0]+.05,p[1]+h-.08,p[2]],w:2.5,h:1.65,team:i%3?'gallen-red':'gallen-navy',dir:-.53+.16*(lot([i,2,9],3)-.5),force:.80+.16*lot([i,6,9],2),art:own_[i%3?0:1]})}}
  // A second row, over the low bank behind the long tent on the other side. In the lee of the wood they hang more than they fly, most of them the red of the show.
  const mark=(ground:string)=>(c:CanvasRenderingContext2D)=>{c.fillStyle=ground;c.fillRect(0,0,60,40);c.fillStyle='#f0eee9';c.beginPath();c.arc(30,16,6.4,0,7);c.fill();c.fillRect(17,27,26,1.7);c.fillRect(21,31,18,1.3);c.fillStyle=ground;c.beginPath();c.arc(30,18.4,4.6,PI,0);c.fill()},nations=teams.filter(t=>t!=='SUI')
  for(let i=0;i<29;i++){const x=-49+i*3.15+2.3*(lot([i,3,1],3)-.5),z=86.5+.5*sin(i*2),h=12.4+.9*lot([i,4,1],2),w=.35+1.2*lot([i,7,1],3),force=.24+.26*lot([i,11,3],5),kind=lot([i,5,8],4);b.pipe(P.white(),[[x,0,z],[x+.05*sin(i*5),h+1.3,z]],.062,low?4:7,.038);if(kind>.93)continue
   if(kind<.5)k.fly?.({at:[x+.07,h+1.2,z],w:1.75,h:1.25,team:kind<.42?'show-red':'show-navy',dir:-w,force,art:mark(kind<.42?'#c4202c':'#20386e')});else k.fly?.({at:[x+.07,h+1.2,z],w:1.75,h:1.2,team:nations[(i*5+3)%nations.length]!,dir:-w,force})}}
 // Behind the edge: eight peaked tents in a row, the hall with clear walls, a deck on scaffold, stalls, vans.
 const face=-.927;peaks(k,{x:66.6,z:-54.2,yaw:face,long:40,wide:5,eave:2.6,rise:2.5,n:8,ground:5,guys:false,steep:1.55,sides:true,colour:0xcccdca})
 pavilion(k,{x:89.6,z:-20.5,yaw:-1.16,long:20,wide:10,eave:3.4,rise:2.3,bay:5,ground:5.1,sides:['glass','white','white','glass'],over:.2,gable:['glass','glass'],tones:[0xeceeec,0xe2e5e4,0xf0f0ec],welds:true,folds:1.2})
 for(let i=0;i<(low?12:80);i++){const u=-19+38*r(),o=4.0+2.2*r(),f=new Face(b,66.6,5,-54.2,face),p=f.at(u,0,o);k.person(p[0],5,p[2],false,face+(r()-.5)*2.4)}
 {const f=new Face(b,80.4,5,-37,-1.0),U:At[]=[],A:At[]=[],C:At[]=[];f.box(paint('timber',0x8d857a),-6,6,.9,1.0,-7,0,'');for(const u of [-5.9,-2,2,5.9])for(const o of [-6.9,-.1]){f.box(P.zinc(),u-.06,u+.06,0,4.6,o-.06,o+.06,'b')}for(const o of [-6.9,-3.5,-.1])f.box(P.zinc(),-6,6,4.45,4.65,o-.09,o+.09,'');for(const u of [-5.9,-2,2,5.9])f.box(P.zinc(),u-.09,u+.09,4.45,4.65,-7,0,'');f.box(paint('canvas',white),-6,6,.05,.9,-.06,0,'b');railing(k,f,-5.9,5.9,1.0,-.06,0xdfe1df)
  for(let i=0;i<8;i++){const p=f.at(-4.6+(i%4)*3.1,1.0,-1.6-(i>3?3:0));A.push([...p]);for(let q=0;q<4;q++){const w=q*PI/2+i,X=p[0]+.85*cos(w),Z=p[2]+.85*sin(w);C.push([X,p[1],Z,atan2(p[0]-X,p[2]-Z)]);if(r()<.8)k.person(X,p[1],Z,true,atan2(p[0]-X,p[2]-Z)*.3+f.yaw+(r()-.5)*1.4)}}for(let i=0;i<5;i++){const p=on(from+L*(.80+.03*i),28.4);U.push([p[0],p[1],p[2],i,1.25,0xf1f1ec])}table(s,A);chair(s,C,0x2f3336);parasol(s,U,1.5,6)}
 for(const [i,[x,z,t,c,w]] of ([[45.5,-77,.9,0xf1efe9,5.4],[52,-71,.9,0xe5b52a,4.6],[40.5,-83.5,.9,0xd9468a,6.2],[33.5,-85.5,1.1,0xeeeeea,4.4]] as const).entries()){const f=new Face(b,x,5.0*ease(24,38,x),z,-t),m=paint('steel',c);f.box(m,-w/2,w/2,.35,2.7,-2.3,0,'b');f.box(paint('glass',0x3b4347),-w/2+.35,w/2-.5,1.25,2.3,.0,.02,'k');b.quad(paint('canvas',i%2?0xf2f1ec:c),f.at(-w/2,2.75,.02),f.at(w/2,2.75,.02),f.at(w/2,2.45,1.35),f.at(-w/2,2.45,1.35),[1,0,0]);b.quad(paint('canvas',0xd8d6cf),f.at(w/2,2.73,.02),f.at(-w/2,2.73,.02),f.at(-w/2,2.43,1.35),f.at(w/2,2.43,1.35),[1,0,0]);f.box(paint('timber',0xa08a6c),-w/2+.3,w/2-.4,1.1,1.16,0,.42,'k');for(const u of [-w*.3,w*.3])f.box(paint('fibre',0x1c1e20),u-.3,u+.3,0,.6,-1.5,-.9,'')
   for(let q=0;q<(low?2:7);q++){const p=f.at(-w/2+w*r(),0,1.0+1.6*r());k.person(p[0],p[1],p[2],false,f.yaw+PI+(r()-.5)*.9)}}
 const lot_:Car[]=[];for(const [x,z,t,c,tall] of [[58,-82,.75,0xe8e9e6,1],[64,-77,.8,0x33485e,.3],[69.6,-71.8,.8,0xeceded,1],[77,-62,.95,0x8d9396,.2],[82,-55,1.0,0xf0f0ed,1],[95,-6,1.35,0xe9eae8,1]] as const)lot_.push({kind:tall===1?'minivan':tall>.25?'SUV':'Wagon',x,y:4.98,z,yaw:t+PI/2,paint:c,dust:.2,far:true})
 vehicles(group(s.root),lot_,{low})
 // The large screen at the end by the oaks, on a black trailer.
 {const f=new Face(b,86.2,4.9,9.5,-PI/2-.22),w=8.6,h=5;screens.push({x:f.at(0,0,.2)[0],y:4.9+2.6+h/2,z:f.at(0,0,.2)[2],yaw:f.yaw,w,h});f.box(P.dark(),-w/2-.22,w/2+.22,2.38,2.82+h,-.6,.12,'');f.box(paint('steel',0x1d1f22),-w/2-.6,w/2+.6,.5,1.5,-2.2,.1,'');f.box(paint('canvas',navy),-w/2-.2,w/2+.2,1.5,2.35,.0,.12,'k');for(const u of [-2.6,-1.5,2.4])f.box(paint('fibre',0x17181a),u-.5,u+.5,0,1,-1.9,-1.5,'');for(const u of [-1.2,1.2])f.box(P.zinc(),u-.2,u+.2,1.4,2.6,-1.4,-1,'');const n=print.face('trailer',512,50,words('GRÜNDENMOOS  ST. GALLEN','#14234a','#f4f4f0','600',.5));print.quad(f.at(-w/2,1.55,.13),f.at(w/2,1.55,.13),f.at(w/2,2.3,.13),f.at(-w/2,2.3,.13),n)}
 end('Bank of the public, what stands on it')
}
// ---- the two long tents, the peaked ones between them and the stand ----
function tents(s:Stage,screens:NonNullable<Built['screens']>){
 const {k,end}=works(s,313,[1024,512]),{b,low,r,print}=k,A:At[]=[],C:At[]=[],cloths=[0x9aa09f,0x878d8f,0xa3a7a5,0x7f8587,0x929898]
 const inside=(x0:number,x1:number,z:number,turn:number,y:number,rows:number,dz:number)=>{for(let j=0;j<rows;j++)for(let i=0,n=round((x1-x0)/(low?6.4:2.5));i<n;i++){const X=x0+(x1-x0)*(i+.5)/n+.3*(j%2),Z=z+dz*j;A.push([X,y,Z,0,1.05]);for(let q=0;q<5;q++){const w=q*2*PI/5+i,px=X+.95*cos(w),pz=Z+.95*sin(w);C.push([px,y,pz,atan2(X-px,Z-pz)]);if(r()<.86)k.person(px,y,pz,true,turn+(atan2(X-px,Z-pz)-turn)*.25+(r()-.5)*.7)}}}
 // Behind the start: open towards the ring for its whole length, set tables under the cloth, a black board for a rail.
 pavilion(k,{x:-2,z:69,yaw:PI,long:86,wide:12,eave:3.2,rise:2.9,bay:5,ground:.22,floor:.22,sides:['open','white','white','white'],over:.1,gable:['white','white'],tones:cloths,welds:true,folds:1.7,tied:true,inner:0x6e6861});inside(-43.6,39.6,64.9,PI,.24,2,3.0)
 // Along its back wall what a catering firm brings for five days: partitions of black cloth, bars with their bottles, cloths of the
 // show on frames, a few screens with the ring on them. Lamps hang over the bars. No two bays are alike and some are bare.
 {const f=new Face(b,-2,.22,74.6,PI),ink=paint('canvas',0x1b1c1e),oak=paint('timber',0x6d4c33),shelf=paint('timber',0xb9986c),frame=paint('steel',0x101214),drink=[0x2f4a2a,0x6b3a1c,0xc9b36a,0xd9dcd8,0x7a1f24,0x3c5a66].map(c=>paint('glass',c))
  const tall=(name:string,ground:string,ink_:string,t:string)=>print.face('stand-up'+name,72,176,(c,w,h)=>{c.fillStyle=ground;c.fillRect(0,0,w,h);c.fillStyle=ink_;c.textAlign='center';c.textBaseline='middle';c.save();c.translate(w*.5,h*.52);c.rotate(-PI/2);c.font=`700 ${w*.40}px "Archivo Variable",Archivo,sans-serif`;c.fillText(t,0,0,h*.80);c.restore();c.fillRect(w*.12,h*.05,w*.76,h*.012)})
  const cloth=[tall('a','#14234a','#f4f4f0','GRÜNDENMOOS'),tall('b','#e9e4f0','#4a1f6b','LOHER'),tall('c','#b8242c','#ffffff','ROTACHBRÄU'),tall('d','#121315','#f6f6f3','LANDEGG')]
  let u=-41.6,i=0;while(u<41){const kind=lot([i,9,2],7),w=2.2+2.2*lot([i,1,8],3);i++
   if(kind<.24){/* Molton, hung in folds. */const m=[0x34363a,0x2a2c30,0x3b3d42].map(c=>paint('canvas',c)),n=low?3:round(w/.17);for(let q=0;q<n;q++)b.quad(m[floor(3*lot([i,q,4],2))],...([[q/n,0],[(q+1)/n,0],[(q+1)/n,2.5],[q/n,2.5]] as const).map(([t,v])=>f.at(u+w*t,v,-.08+(round(t*n)%2?.07:0))) as [P3,P3,P3,P3]);f.box(frame,u,u+w,2.5,2.55,-.12,-.03,'b')}
   else if(kind<.50){f.box(oak,u,u+w,0,1.12,.55,1.15,'b');f.box(shelf,u-.05,u+w+.05,1.12,1.17,.5,1.22);f.box(ink,u,u+w,0,2.35,-.12,-.06,'b');for(const v of [1.35,1.78]){f.box(shelf,u+.1,u+w-.1,v-.03,v,-.06,.14);if(!low)for(let q=u+.2;q<u+w-.2;q+=.11+.09*r()){const t=.22+.10*r(),d=.034;if(r()<.8)f.box(drink[floor(r()*6)],q-d,q+d,v,v+t,0,.06,'b')}}
    for(let q=u+.7;q<u+w-.2;q+=1.25){const p=f.at(q,2.42+.06*r(),.85);if(k.glass)lamp(k.glass,p[0],p[1],p[2],.17,.12,.17);b.pipe(frame,[[p[0],p[1]+.06,p[2]],[p[0],3.3,p[2]]],.008,3)}
    if(!low)for(let q=u+.5;q<u+w;q+=.9){const p=f.at(q,0,.30);k.person(p[0],.24,p[2],false,PI+(r()-.5))}}
   else if(kind<.74)for(let q=u;q<u+w-.8;q+=1.0+.5*r()){const n=cloth[floor(4*lot([i,round(q*3),1],5))];f.box(frame,q-.02,q+.88,.08,2.32,-.03,.0,'');print.quad(f.at(q,.12,.02),f.at(q+.86,.12,.02),f.at(q+.86,2.28,.02),f.at(q,2.28,.02),n)}
   else if(kind<.86){f.box(frame,u+.3,u+1.9,1.45,2.37,-.05,.02);screens.push({x:f.at(u+1.1,0,.05)[0],y:.22+1.91,z:f.at(0,0,.05)[2],yaw:PI,w:1.5,h:.84});f.box(frame,u+1.04,u+1.16,.0,1.45,-.05,-.01,'')}
   u+=w+.5+1.5*lot([i,6,6],3)}}
 // Its kitchens and bars are in a second one, lower, against its back.
 pavilion(k,{x:-6,z:80.2,yaw:PI,long:80,wide:10,eave:2.9,rise:2.2,bay:5,sides:['white','white','window','white'],over:.1,gable:['white','white'],tones:cloths})
 {const f=new Face(b,-2,0,62.85,PI),n=print.face('tentrail',1024,64,(c,w,h)=>{c.fillStyle='#1a1b1d';c.fillRect(0,0,w,h);c.fillStyle='#ecebe6';c.textAlign='center';c.textBaseline='middle';for(let i=0;i<4;i++){c.font=`600 ${h*.42}px ${i%2?'"Archivo Variable",Archivo,sans-serif':'Besley,Georgia,serif'}`;c.fillText(['Steinachbank','GRÜNDENMOOS','Steinachbank','BRÄGGER HOLZBAU'][i],w*(i+.5)/4,h*.54)}});f.box(paint('timber',0x1c1d1f),-43,43,.0,1.12,-.05,.03,'b');for(let i=0;i<5;i++)print.quad(f.at(-43+i*17.2,.14,.05),f.at(-25.8+i*17.2,.14,.05),f.at(-25.8+i*17.2,1.08,.05),f.at(-43+i*17.2,1.08,.05),n)}
 // They stand at its fence with a glass, two and three deep where friends have found each other, with holes between.
 for(let i=0;i<(low?22:178);i++){const x=-43+84*r();if(lot([floor(x/2.6),4,1],6)<.22)continue;const back_=i%3===2;k.person(x,.24,back_?64.0+.5*r():63.3+.35*r(),false,PI+(r()-.5)*(back_?1.6:.8))}
 // The far end: the same for forty metres, then three peaks, then the boxes with a deck and small tents up to the stand.
 pavilion(k,{x:-1,z:-64.2,yaw:0,long:42,wide:12,eave:3.2,rise:2.5,bay:5,ground:.22,floor:.22,sides:['open','white','window','white'],over:.1,gable:['white','white'],tones:cloths,welds:true,folds:1.6,tied:true,inner:0x6e6861});inside(-20.6,18.4,-60.2,0,.24,2,-3)
 {const f=new Face(b,-1,0,-58.05,0);f.box(paint('timber',0xf0f0ea),-21,21,0,1.1,-.05,.03,'b');f.box(paint('timber',navy),-21,21,.12,.98,.03,.05,'k');for(let i=0;i<(low?6:34);i++)k.person(...f.at(-20+40*r(),.24,-.4-.5*r()),false,(r()-.5)*.8)}
 // Four peaks over a green carpet, and before the end of the stand a lower one, open to the front.
 peaks(k,{x:-33.2,z:-63.4,yaw:0,long:22,wide:6.4,eave:2.7,rise:3.0,n:4,ground:.0,guys:!low,steep:1.55,sides:true,colour:0xcccdca});pavement(k,[[-44.6,-60],[-22,-60],[-22,-56.8],[-44.6,-56.8]],'canvas',0x3c7a45,.05)
 for(let i=0;i<(low?8:52);i++)k.person(-44+21.4*r(),.05,-57.2-2.6*r(),false,(r()-.5)*1.1)
 {const U:At[]=[],D:At[]=[],Q:At[]=[];for(let i=0;i<7;i++){const x=-43.2+i*3.2,z=-58.6-.5*(i%2);D.push([x,.05,z]);if(i%3!==1)U.push([x,.05,z-.1,0,1.1,0xf3f3ef]);for(let q=0;q<4;q++){const w=q*PI/2+i*.7,X=x+.85*cos(w),Z=z+.85*sin(w);Q.push([X,.05,Z,atan2(x-X,z-Z)]);if(r()<.8)k.person(X,.05,Z,true,(r()-.5)*1.6)}}table(s,D);chair(s,Q,0xe4e3dd);parasol(s,U,1.35,8)}
 pavilion(k,{x:-53,z:-63,yaw:.02,long:14.4,wide:8,eave:2.7,rise:1.5,bay:4.8,ground:.1,sides:['open','white','white','white'],over:.1,gable:['white','white'],tones:cloths,welds:true,folds:1});for(let i=0;i<(low?6:34);i++)k.person(-59.6+13*r(),.12,-59.4-3.6*r(),false,(r()-.5)*1.4)
 {const f=new Face(b,-53,0,-58.7,.02);f.box(paint('canvas',0xf0f0ea),-7.2,7.2,.02,1.05,-.05,.0,'b')}
 // White huts of the sellers on the path over them.
 for(const [x,z] of [[-22,-92.6],[-11,-93.8],[-3.4,-93.6],[9,-91]] as const){const f=new Face(b,x,max(0,bankH(x,z))-.05,z,.12);f.box(paint('timber',0xefefe9),-1.7,1.7,0,2.35,-2.2,0,'b');f.box(paint('sheet',0x34383a),-1.1,1.1,1.05,2.0,0,.02,'k');b.quad(paint('canvas',0xf4f4f0),f.at(-1.9,2.35,.25),f.at(1.9,2.35,.25),f.at(1.9,2.95,-1.1),f.at(-1.9,2.95,-1.1));b.quad(paint('canvas',0xf4f4f0),f.at(1.9,2.35,-2.45),f.at(-1.9,2.35,-2.45),f.at(-1.9,2.95,-1.1),f.at(1.9,2.95,-1.1))}
 for(const [x,z,t,l] of [[-88,51.5,.35,9.4],[-96.5,48,.35,8.2]] as const){const f=new Face(b,x,0,z,t);f.box(paint('sheet',0xe3e4e1),-l/2,l/2-2.2,1.05,3.9,-2.5,0,'');f.box(paint('steel',0xd9dbd8),l/2-2,l/2,.6,3.1,-2.4,-.1,'');f.box(paint('glass',0x2b363c),l/2-.9,l/2+.02,1.75,2.7,-2.42,-.08,'');f.box(paint('sheet',0x5b6164),-l/2,l/2-.4,.55,1.05,-2.3,-.2,'');for(const u of [-l/2+1.2,-l/2+2.4,l/2-1.2])for(const o of [-2.2,-.3])f.box(paint('fibre',0x17181a),u-.45,u+.45,0,.9,o-.15,o+.15,'')}
 table(s,A);chair(s,C,0x2b2d30)
 // By the stand at the end of the start: two small tents, yellow parasols of the brewery, crates, bins.
 for(const [x,z,c,w] of [[-78,49,0xcbccc9,5],[-84,50.4,0xc6c7c4,5],[-64.5,-62,0xcbccc9,4.6],[-70,-61.4,0xc4c4bf,4.6]] as const)peaks(k,{x,z,yaw:PI/2,long:w,wide:w,eave:2.6,rise:2.5,n:1,ground:0,guys:!low,steep:1.5,colour:c})
 {const U:At[]=[],D:At[]=[];for(let i=0;i<9;i++){const x=-70.4-3.6*(i%3)+.4*sin(i*2),z=47.2+3.7*floor(i/3)+.3*sin(i);U.push([x,0,z,i,1.28,i===4?0xc9501f:0xe8b41e]);D.push([x+.5,0,z+.4]);for(let q=0;q<3;q++)if(r()<.8)k.person(x+.5+.8*cos(q*2+i),0,z+.4+.8*sin(q*2+i),false,atan2(-cos(q*2+i),-sin(q*2+i))+(r()-.5))}parasol(s,U,1.45,8);table(s,D,0xb48b52);for(const [x,z] of [[-66.6,57.5],[-67.3,45.5],[-65.6,-55.4]])bin(b,x,0,z,0x3f4a45);const m=paint('timber',0xa98b5e);for(let i=0;i<7;i++)b.slab(m,-82.4+.05*sin(i*3),.08+i*.15,57.2,1.2,.13,.8,'')}
 end('Tents')
}
// ---- the rail with its boards, the grey walk outside it, the arch at the way in ----
function edge(s:Stage,line:Line,screens:NonNullable<Built['screens']>){
 const {k,end}=works(s,317,[2048,1280]),{b,low,r,print}=k,G=floorAt(s.site).gate,N=(x:number,z:number)=>nearest(line,x,z)
 const on=(p:Corner,q:Corner,list:readonly Sponsor[],each=4.6,o:Record<string,unknown>={})=>{const a=N(...p),c=N(...q);hoarding(k,line,{from:min(a,c),to:max(a,c),d:-.11,y:.08,h:.90,each,list,scale:.9,key:'e',...o})}
 pickets(k,[-61.5,61.1],[43.6,61.1],{h:1.50,gap:.125});on([44,60],[27.4,60],[bold,own,bold],5.0);{const a=min(N(27,60),N(-27.6,60)),c=max(N(27,60),N(-27.6,60));for(let i=0;i<3;i++)legend(k,line,{from:a+(c-a)*i/3+.03,to:a+(c-a)*(i+1)/3-.03,d:-.11,y:.08,h:.92,text:i%2?'LANDEGG||LANDEGG|||LANDEGG':'|LANDEGG|||LANDEGG|',paper:'#121315',ink:'#f6f6f3',font:'800 #px "Archivo Variable",Archivo,sans-serif',fill:.80,each:3.05})}on([-28,60],[-62,60],[bold,bold,own,bold,bold,bold,own],5.0);on([-64,58],[-64,20],[pale,own,red],4.8);on([-64,19],[-64,-45],[own,plum,own,pale,own],5.2);on([-60,-53.6],[18,-54],[own,green,own,mill,plum],5.0);on([21,-53],[41,-32],[lilac,lilac,plum],5.2);on([42,-31],[57,-7],[lilac],5.2);on([57.4,-6],[58.6,36],[lilac,plum,lilac,lilac],5.2);on([58,38],[54.2,58],[plum,own],4.6)
 // On top a round white bar on white posts; the backs of the boards are bare and dark.
 paling(k,line,{h:1.12,rails:1,every:low?6:2.5,colour:0xe9eae5,finish:'steel',wear:.6})
 // Plates of grey plastic round the outside, where the judges' cart drives and the public stands.
 {const m=paint('fibre',0x7f8486),n2=paint('fibre',0x878c8d),L=line.length,st=low?6:2.4,A=N(-62,-52),Z=N(56.6,46);for(let t=min(A,Z);t<max(A,Z);t+=st){const a=line.at(t,.95),c=line.at(min(L,t+st),.95),d=line.at(min(L,t+st),3.0),e=line.at(t,3.0);b.quad(round(t/st)%3?m:n2,[c[0],.035,c[2]],[d[0],.035,d[2]],[e[0],.035,e[2]],[a[0],.035,a[2]],[0,0,1])}}
 pavement(k,[[-65.6,60],[-65.6,-58],[-71.2,-58],[-71.2,60]],'concrete',0xaeaba2,.055);laid(s,{kind:'asphalt',tone:0x86837b,strewn:0xb7ab92,cover:.16},[[[-66,60],[-108,60],[-108,41],[-71,41]],[[-66,-58],[-66,-80],[-108,-84],[-108,-53],[-71,-53]]],0.05)
 pavement(k,[[-65.4,49],[-53,61.2],[-57,66],[-71,66],[-71,57]],'render',0xb7a88a,.062)
 // Those who stand at the rail: two deep all round the bank side, a loose row between the stand and its boards.
 {const a=N(16,-54),c=N(57.8,37),L=abs(c-a);for(let i=0,n=low?80:330;i<n;i++){const t=min(a,c)+L*(i+r())/n,p=line.at(t,i%3===2?2.0+.7*r():1.05+.35*r()),o=line.out(t);if(r()<.94)k.person(p[0],.03,p[2],false,atan2(-o[0],-o[1])+(r()-.5)*.45)}
  for(let i=0;i<(low?44:215);i++)k.person(-65.15-(i%4===3?.8+.6*r():.3*r()),.03,57-108*((i+.7*r())/(low?44:215)),false,PI/2+(r()-.5)*.5)
  for(let i=0;i<(low?14:70);i++){const z=38-94*r();k.person(-69.4-.5*r(),.05,z,false,PI/2+(r()-.5)*.8)}for(let i=0;i<(low?8:40);i++)k.person(-65.8-3*r(),.02,42+17*r(),false,PI/2+.5+(r()-.5))
  for(let i=0;i<(low?6:30);i++){const t=N(-60,-54)+(N(-24,-54)-N(-60,-54))*r(),p=line.at(t,1.2+1.4*r());k.person(p[0],.03,p[2],false,(r()-.5)*.9)}}
 // Short pieces of picket fence on the grass between the walk and the rows.
 {const m=paint('timber',0xeeeee8),run=lineOf(foot,true);for(const [x,z] of [[52,-22],[60,-8],[63,8],[63.4,24]] as const){const t=nearest(run,x,z);for(let i=0,n=low?9:34;i<n;i++){const w=low?.70:.185,p=run.at(t+i*w,-1.2),o=run.out(t+i*w),h=.55+.04*(i%2);b.bar(m,[p[0],h/2,p[2]],[p[0]+.02*o[0],h/2,p[2]+.02*o[1]],low?.3:.09,h,true)}const a=run.at(t,-1.17),c=run.at(t+6.2,-1.17);for(const y of [.16,.42])b.bar(m,[a[0],y,a[2]],[c[0],y,c[2]],.03,.06,false)}}
 // Loudspeakers on thin poles at the rail, small towers of truss with a camera.
 for(const [x,z] of [[-30,60],[8,60],[30,60],[-44,-54],[-4,-54],[34,-38.6],[53,-15],[58.8,16]] as const){const t=N(x,z),p=line.at(t,.75),f=new Face(b,p[0],0,p[2],yawAt(line,t));f.box(P.zinc(),-.03,.03,0,2.2,-.03,.03,'b');f.box(paint('steel',0x1f2225),-.24,.24,2.1,2.85,-.2,.2,'')}
 for(const [x,z,h] of [[59.8,-1,5.2],[24,-54,4.2]] as const){const t=N(x,z),p=line.at(t,4.1),m=P.zinc();for(const [q,o] of [[-.2,-.2],[.2,-.2],[.2,.2],[-.2,.2]])b.pipe(m,[[p[0]+q,0,p[2]+o],[p[0]+q,h,p[2]+o]],.025,5);for(let y=.3;y<h&&!low;y+=.45)for(const [q,o,w,v] of [[-.2,-.2,.2,-.2],[.2,-.2,.2,.2],[.2,.2,-.2,.2],[-.2,.2,-.2,-.2]])b.pipe(m,[[p[0]+q,y,p[2]+o],[p[0]+w,y+.42,p[2]+v]],.012,3);b.slab(m,p[0],.06,p[2],1,.12,1,'b');b.slab(paint('steel',0x2a2d30),p[0],h+.2,p[2],.6,.36,.34,'')}
 // The arch: an egg of dark blue, open at the foot, six and a half metres high, the name up one side and down the other.
 {const n=low?14:34,out=(t:number):[number,number]=>{const a=-.30+t*(PI+.60);return [-2.5*cos(a)*(sin(a)<0?1+.5*sin(a):1-.05*sin(a)),3.15+(sin(a)>0?3.45:10.45)*sin(a)]},inn=(t:number):[number,number]=>{const a=-.30+t*(PI+.60);return [-1.76*cos(a)*(sin(a)<0?1+.5*sin(a):1-.05*sin(a)),3.15+(sin(a)>0?2.70:10.45)*sin(a)]}
  const f=new Face(b,G,0,61.9,PI),m=paint('steel',0x121c3a),D=.42,q=(p:[number,number],o:number)=>f.at(p[0],max(0,p[1]),o)
  const word=print.face('arch',1024,70,(c,w,h)=>{c.fillStyle='#16244a';c.fillRect(0,0,w,h);c.fillStyle='#f3f2ec';c.textAlign='center';c.textBaseline='middle';c.font=`600 ${h*.62}px Besley,Georgia,serif`;for(const u of [.255,.745])c.fillText('GRÜNDENMOOS',w*u,h*.55,w*.37);c.font=`600 ${h*.30}px Besley,Georgia,serif`;c.fillText('ST. GALLEN',w*.5,h*.55,w*.10)})
  for(let i=0;i<n;i++){const a=i/n,e=(i+1)/n,A=out(a),B_=out(e),C_=inn(a),E=inn(e);b.quad(m,q(A,D),q(B_,D),q(B_,-D),q(A,-D));b.quad(m,q(E,D),q(C_,D),q(C_,-D),q(E,-D));for(const [o,flip] of [[D,false],[-D,true]] as const){const P_=[q(A,o),q(C_,o),q(E,o),q(B_,o)] as [P3,P3,P3,P3];b.quad(m,...(flip?[P_[1],P_[0],P_[3],P_[2]] as [P3,P3,P3,P3]:P_));const h=o+(flip?-.012:.012);if(flip)print.quad(q(E,h),q(C_,h),q(A,h),q(B_,h),word,[1-e,1-a]);else print.quad(q(C_,h),q(E,h),q(B_,h),q(A,h),word,[a,e])}}}
 // The sand that leads down from the oaks, solid white barriers beside it, a pile of pallets nobody has fetched.
 laid(s,{kind:'gravel',tone:0x968c79,strewn:0xaaa08e,cover:.34},[[[G-2.5,57.4],[G+2.6,57.4],[G+3.2,64],[62.5,76],[69,90],[63,92],[57,79],[G+3.1,71.5],[G+3.0,103],[G-3.0,103],[G-2.9,64.4]]],.03)
 // The path forks: to the right it goes round the tent, straight on it leads under the trees.
 for(const e of [-1,0,1]){const w=lineOf(e<0?[[G-2.7,63.2],[G-3.3,66.4],[G-3.3,101]]:!e?[[G+3.4,101],[G+3.5,76.5],[55.9,79.4],[61.4,91]]:[[G+2.7,63.2],[G+3.6,64.6],[63.8,76],[70.4,89]],true),m=paint('steel',0xdcdcd4);for(let t=0;t<w.length-1;t+=2.45){const a=w.at(t),c=w.at(min(w.length,t+2.32)),v=.86+.16*lot([t,e,2],3);b.hue=[v,v,v*.98];b.leaf(m,[a[0],.12,a[2]],[c[0],.12,c[2]],[c[0],1.02,c[2]],[a[0],1.02,a[2]],[0,1,0]);b.hue=undefined;b.pipe(P.white(),[[a[0],0,a[2]],[a[0],1.16,a[2]],[c[0],1.16,c[2]],[c[0],0,c[2]]],.03,low?4:6)}}
 {const m=paint('timber',0xa3835a);for(let i=0;i<13;i++){const t=.8+.3*lot([i,3,1],3);b.hue=[t,t,t];b.slab(m,57.8+.04*sin(i*3),.075+i*.148,58.4+.03*sin(i*5),1.2,.05,.8,'');for(const u of [-.52,0,.52])b.slab(m,57.8+u+.04*sin(i*3),.02+i*.148,58.4,.1,.1,.8,'t')}b.hue=undefined}
 {const f=new Face(b,G-4.4,0,59.2-1.4*0+1.6,PI),m=paint('steel',navy);b.quad(m,f.at(-.42,0,.42),f.at(.42,0,.42),f.at(.2,1.5,.12),f.at(-.2,1.5,.12));b.quad(m,f.at(.42,0,-.2),f.at(-.42,0,-.2),f.at(-.2,1.5,.0),f.at(.2,1.5,.0));dial(k,new Face(b,...f.at(0,1.9,.1),PI),0,0,.42,low,paint('steel',0xdfe1e1),'#1a2438','#f4f3ee')}
 for(let i=0;i<(low?5:16);i++){const e=r()<.5?-1:1,p=[G+e*(4.1+1.6*r()),62.6+9*r()];k.person(p[0]+(e>0?(p[1]-62)*.98:0),0,p[1],false,PI+(r()-.5)*1.6)}
 // The second screen stands between the tent and the stand.
 {const f=new Face(b,-55.6,0,67.5,PI-.55),w=7.6,h=4.4;screens.push({x:f.at(0,0,.2)[0],y:3.0+h/2,z:f.at(0,0,.2)[2],yaw:f.yaw,w,h});f.box(P.dark(),-w/2-.2,w/2+.2,2.8,3.2+h,-.6,.12,'');f.box(paint('steel',0x1c1e21),-w/2-.3,w/2+.3,.55,2.8,-2.1,.08,'');for(const u of [-2.4,-1.3,2.2])f.box(paint('fibre',0x151618),u-.45,u+.45,0,.9,-1.9,-1.5,'')}
 end('Ring edge')
}
// ---- over the motorway: the two bridges for those who come on foot, and the stadium ----
function beyond(s:Stage){
 const {k,end}=works(s,331,[1024,128]),{b,low,print}=k,steel=paint('steel',0x66717a),deck=paint('concrete',0x9b9d9a)
 const bridge=(A:P3,C:P3,w:number,h:number)=>{const L=hypot(C[0]-A[0],C[2]-A[2]),d:P3=[(C[0]-A[0])/L,(C[1]-A[1])/L,(C[2]-A[2])/L],q=(t:number,o:number,v:number):P3=>[A[0]+d[0]*t-d[2]*o,A[1]+d[1]*t+v,A[2]+d[2]*t+d[0]*o],n=round(L/(low?8:4.2))
  b.bar(deck,q(0,0,-.2),q(L,0,-.2),w,.4,false);for(const o of [-w/2,w/2]){b.bar(steel,q(0,o,0),q(L,o,0),.36,.5,false);b.bar(steel,q(0,o,h),q(L,o,h),.34,.42,false);for(let i=0;i<=n;i++){const t=L*i/n;b.bar(steel,q(t,o,0),q(t,o,h),.2,.2,false);if(i<n)b.bar(steel,q(i%2?L*(i+1)/n:t,o,0),q(i%2?t:L*(i+1)/n,o,h),.16,.16,false)}}
  for(let i=0;i<=n;i++)b.bar(steel,q(L*i/n,-w/2,h),q(L*i/n,w/2,h),.16,.2,false);for(const t of [L*.04,L*.5,L*.96])for(const o of [-w*.32,w*.32]){const p=q(t,o,-.4);b.bar(paint('concrete',0xa9aaa5),[p[0],-1,p[2]],p,.8,.8,false)}}
 bridge([-7,7.6,-116],[12,9.6,-160],9.4,4.2);bridge([122,6.6,-60],[143,8.6,-112],8.2,3.8)
 // The way down to this side: a stair and a ramp with a roof of sheet.
 {const m=paint('sheet',0x8d9596);for(let i=0;i<(low?3:9);i++){const t=i/(low?3:9),x=-9-19*t,y=7.4-6.2*t;b.slab(deck,x,y,-119.5+3.4*t,2.3,.3,5,'');b.slab(m,x,y+3.2,-119.5+3.4*t,2.5,.12,5.6,'')}for(let i=0;i<(low?3:9);i++){const t=i/(low?3:9);b.slab(deck,118-8*t,6.2-3.4*t,-58+9*t,1.6,.3,5,'')}}
 // The stadium turns its long side to the ring: an arcade of concrete, on it a body of grey sheet that leans out and goes
 // round at both ends, and between them five storeys of dark glass with white floors. In front of the arcade a row of limes.
 {const f=new Face(b,90,3.4,-141,-.425),half=66,R=26,deep=96,rib=paint('steel',0x565d62),skin=[0xa0a7ab,0x969da2,0xaab0b4].map(c=>paint('sheet',c)),grey=paint('sheet',0xb9bdbd),dark=paint('sheet',0x3b4147),glass=[0x5f83a4,0x587b9c,0x6a8fad].map(c=>paint('glass',c)),sill=[0x3a566e,0x365168].map(c=>paint('glass',c)),blind=paint('sheet',0xa9bccb),stone=paint('concrete',0xb5b3ac),hole=paint('sheet',0x2d3032)
  // The edge of the body as one walks round it: round the left end, along the front, round the right end.
  const edge:[number,number,number,number][]=[],arc_=low?5:12;edge.push([-half,-deep*.6,-1,0]);for(let i=0;i<=arc_;i++){const a=PI/2*i/arc_;edge.push([-half+R-R*cos(a),-R+R*sin(a),-cos(a),sin(a)])}for(let i=0;i<=arc_;i++){const a=PI/2*(1-i/arc_);edge.push([half-R+R*cos(a),-R+R*sin(a),cos(a),sin(a)])}edge.push([half,-deep*.6,1,0])
  const lean=(v:number)=>6.4*max(0,(v-5.2)/17)**1.35,at=(e:readonly number[],v:number,o=0):P3=>f.at(e[0]+e[2]*(lean(v)+o),v,e[1]+e[3]*(lean(v)+o)),hs=low?[5.2,12,22.2]:[5.2,8,11,14.5,18.4,22.2]
  for(let i=0;i+1<edge.length;i++){const e=edge[i],g=edge[i+1];if(abs(e[0])<half-R+1&&abs(g[0])<half-R+1)continue;const n=hypot(g[0]-e[0],g[1]-e[1])>12?6:1;for(let q=0;q<n;q++){const A=e.map((v,k_)=>v+(g[k_]-v)*q/n),C=e.map((v,k_)=>v+(g[k_]-v)*(q+1)/n);for(let j=0;j+1<hs.length;j++)b.quad(skin[(i*5+j*2+q)%3],at(A,hs[j]),at(C,hs[j]),at(C,hs[j+1]),at(A,hs[j+1]));b.pipe(rib,hs.map(v=>at(A,v,.3)),.30,low?4:5)}}
  // The glass, flush with the upper edge of the sheet. Behind some of its panes blinds are down.
  const w=half-R+2.5,o=5.6,storey=3.35;for(let j=0;j<5;j++){const v=5.4+j*storey;/* Every storey is a dark band of sills and a lighter one of windows over it. */const cut=v+.42+1.25;for(let i=0,n=low?14:46;i<n;i++){const l=-w+2*w*i/n+.04,r_=-w+2*w*(i+1)/n-.04;f.sheet(sill[(i*3+j)%2],l,v+.42,r_,cut,o);f.sheet(glass[floor(3*lot([i,j,2],8))],l,cut,r_,v+storey,o);if(!low&&lot([floor(i/3),j,5],9)<.20)f.sheet(blind,l+.1,v+storey-.35-1.3*lot([i,j,7],3),r_-.1,v+storey-.05,o+.03)}f.box(paint('sheet',0x9db0bd),-w,w,v+.06,v+.36,o-.2,o+.20,'k')}for(let i=0,n=low?7:23;i<=n;i++)f.box(dark,-w+2*w*i/n-.08,-w+2*w*i/n+.08,5.4,22.2,o,o+.12,'ktb');for(const e of [-1,1])f.turned(e*w,0,0,e*PI/2).box(grey,-o-.3,8,5.2,22.4,-.3,.25,'')
  // The flat roof with its dark edge, on it machines and a few poles.
  for(let i=0;i+1<edge.length;i++){const e=edge[i],g=edge[i+1];b.quad(dark,at(e,22.2,.5),at(g,22.2,.5),at(g,23.6,.7),at(e,23.6,.7));b.quad(paint('sheet',0x8d9396),at(e,23.6,.7),at(g,23.6,.7),f.at(g[0]*.8,25.2,g[1]-20),f.at(e[0]*.8,25.2,e[1]-20))}
  if(!low)for(let i=0;i<26;i++){const u=-half+8+i*4.6;b.pipe(P.zinc(),[f.at(u,23.4,4.4),f.at(u,25.6+.8*lot([i,1,1],2),4.4)],.06,4)}
  // On the edge of its roof the name, in thin silver letters as high as a man can reach twice, set so wide apart that one reads it letter by letter.
  if(!low){print.cut=true;const n=print.face('stadium',1024,88,(c,w_,h)=>{c.clearRect(0,0,w_,h);c.fillStyle='#c9ced2';c.textAlign='center';c.textBaseline='alphabetic';c.font=`italic 500 ${h*.92}px "Archivo Variable",Archivo,sans-serif`;[...'gründenmoos'].forEach((q,i)=>c.fillText(q,w_*(i+.5)/11,h*.74))}),u0=-w*.72,u1=w*.70;
   print.quad(f.at(u0,22.6,o+.5),f.at(u1,22.6,o+.5),f.at(u1,27.8,o+.5),f.at(u0,27.8,o+.5),n);for(let i=0;i<11;i++){const u=u0+(u1-u0)*(i+.5)/11;b.pipe(rib,[f.at(u,22.1,o),f.at(u,25.2,o+.3)],.06,4)}}
  // The arcade under it, far longer than the house, with a dark opening in every bay.
  f.box(stone,-104,half+26,-1,5.3,-30,1.6,'b');for(let i=0,n=low?20:46;i<n;i++){const u=-102+i*(half+126)/n;f.box(hole,u+.7,u+(half+126)/n-.9,.2,4.1,1.55,1.66,'k')}f.box(grey,-104.2,half+26.2,5.1,5.6,-30,2.2,'')
  // To the left of it the large hall in blue, ribbed sheet with a dark joint every six metres, a strip of windows under the eaves, doors for lorries in the base.
  f.box(paint('sheet',0x1f3f8c),-222,-109,-2,12.6,-62,1.2,'b');if(!low){for(let i=0;i<=80;i++)f.box(paint('sheet',i%4?0x25499b:0x16306e),-222+i*113/80-.09,-222+i*113/80+.09,1.2,12.6,1.2,i%4?1.34:1.26,'ktb');for(let i=0;i<19;i++){f.box(paint('steel',0x8d9296),-220.4+i*5.95,-215.6+i*5.95,9.9,11.5,1.2,1.42,'k');f.sheet(paint('mirror',0x44525c),-220.25+i*5.95,10.02,-215.75+i*5.95,11.38,1.45)}for(let i=0;i<7;i++){f.box(paint('sheet',0xb9bdbb),-214+i*15.5,-209.6+i*15.5,-.6,4.2,1.2,1.4,'k');for(let e=0;e<8;e++)f.box(paint('sheet',0xa4a9a7),-213.9+i*15.5,-209.7+i*15.5,-.5+e*.58,-.42+e*.58,1.4,1.46,'k')}}f.box(paint('sheet',0x8b7d68),-222,-109,12.6,12.9,-62,1.3,'');f.box(paint('sheet',0x9a9d9b),-222,-109,-2,1.2,1.2,1.5,'b');for(let i=0;i<(low?3:9);i++)f.box(grey,-215+i*12,-211+i*12,12.9,14.4,-40+7*sin(i*2),-34+7*sin(i*2),'b')
  // At the right end the offices (0620): a cube of three storeys that floats on a base set back under it, green glass behind slats of bronze, moss on the roof.
  {const q=new Face(b,...f.at(half+38,0,-8),f.yaw),G=[0x2f4a3c,0x375544,0x2b4337,0x3f5d4a].map(c=>paint('mirror',c)),band=paint('sheet',0x34402f),slat=paint('steel',0x59614a),base=paint('render',0x8d8f8a),V=4.0
   q.box(base,-21.5,21.5,-1,V,-31,-3,'b');for(let i=0,n=low?5:12;i<n;i++)q.sheet(G[i%4],-20.5+i*41/n,.1,-20.5+(i+.82)*41/n,3.4,-2.95);for(const u of [-22.5,-11.2,0,11.2,22.5])for(const o of [-.9,-33.1])b.pipe(base,[q.at(u,-1,o),q.at(u,V,o)],.34,low?6:10)
   q.box(band,-25,25,V,V+.02,-34,0,'t');q.box(paint('sheet',0x6d7446),-24.7,24.7,17.3,17.36,-33.7,-.3,'b')
   for(const [g,L] of [[q,50],[q.turned(-25,0,-17,-PI/2),34],[q.turned(25,0,-17,PI/2),34]] as const){const m=round(L/(low?5:1.42));g.box(band,-L/2,L/2,V,V+.55,-.3,.04,'k');g.box(band,-L/2-.1,L/2+.1,17.0,17.75,-.5,.12,'')
    for(let j=0;j<3;j++){const v=V+.55+j*4.2;for(let i=0;i<m;i++){const t=.90+.24*lot([i,j,round(L)],6);b.hue=[t,t,t];g.sheet(G[(i*3+j*2+floor(5*lot([i>>1,j,2],3)))%4],-L/2+i*L/m,v,-L/2+(i+1)*L/m,v+3.75,-.06)}b.hue=undefined;g.box(band,-L/2,L/2,v+3.75,v+4.2,-.3,.05,'k')
     if(!low){for(let i=0;i<=m;i++)g.box(slat,-L/2+i*L/m-.025,-L/2+i*L/m+.025,v,v+3.75,-.06,.05,'ktb');for(let e=0;e<4;e++)g.box(slat,-L/2,L/2,v+.45+e*.95,v+.53+e*.95,.12,.42,'k')}}}
   for(const [u,o,w] of [[-12,-14,6],[4,-20,9],[15,-10,4]] as const){q.box(paint('sheet',0x9ba09c),u-w/2,u+w/2,17.4,19.2,o-2.2,o+2.2,'b');if(!low)for(let i=0;i<6;i++)q.box(slat,u-w/2+.1,u+w/2-.1,17.6+i*.26,17.7+i*.26,o+2.2,o+2.28,'k')}}}
 end('Across the motorway')
}
function* build(s:Stage):Generator<undefined,Built,undefined>{
 const screens:NonNullable<Built['screens']>=[],line=lineOf(floorAt(s.site).outline!,true)
 edge(s,line,screens);yield
 stand(s);yield
 flowers(s).end(s.root);yield
 const small:typeof screens=[];tents(s,small);yield
 hill(s,screens);yield
 screens.push(...small)
 beyond(s);yield
 const things=dress(s);yield
 things.push(...atWork(s,things));yield
 const go=ways(s,'stgallen');return {screens,things,step:go}
}
type Land=NonNullable<Setting['land']>
const tree=(x:number,z:number,h:number,i:number,w=.76,name?:string,y=0):Plant=>({kind:'olive',x,y,z,w:h*(w+.08*sin(i*2.7)),h,yaw:i*2.4,tint:1.0+.24*abs(sin(i*4.1)),name:name??['oak1+','maple1+','oak2+','maple2+','oak0+','maple1+'][(i*7)%6]})
const fir=(x:number,z:number,h:number,i:number):Plant=>({kind:'pine',x,y:0,z,w:h*(.38+.05*sin(i*1.9)),h,yaw:i*2.1,tint:.92+.2*abs(sin(i*3.3)),name:i%3?'spruce0':'spruce1'})
// Lombardy poplars, planted when the motorway was built and never cut: columns a fifth as wide as they are high.
const poplar=(x:number,z:number,h:number,i:number):Plant=>({kind:'olive',x,y:max(0,bankH(x,z))-.1,z,w:h*(.215+.045*sin(i*2.3)),h:h*(1.04+.07*sin(i*3.7)),yaw:i*1.7,tint:1.45+.30*abs(sin(i*2.9)),dye:[1.18,1.15,.98],name:['poplar3+','poplar4+','poplar3+','poplar3+','poplar4+'][i%5]})
const row=(n:number,f:(i:number)=>[number,number,number])=>Array.from({length:n},(_,i)=>f(i))
const trees:Plant[]=[
 // Oaks and maples at the way in: the branches of the first hang over the arch and the end of the bank.
 ...([[72.4,57.6,16.5,1.02],[76,30,17,.94],[73.6,45,16,.9],[70,66,16.4,.92],[86.6,24.5,18,.9],[79,54,15,.8],[74.4,75.6,15,.86],[84,36,17,.8],[66.4,81,14,.8],[90,64,15,.74],[93,14,14,.74]] as const).map(([x,z,h,w],i)=>tree(x,z,h,i+1,w,undefined,max(0,bankH(x,z))-.1)),
 // Behind the yard at the end of the stand.
 ...row(7,i=>[-104+i*5.6,68.5+1.5*sin(i*2.3),8.4+1.8*abs(sin(i*1.7))]).map(([x,z,h],i)=>tree(x,z,h,i+20,.8)),...([[-73,-103,13],[-70,-112,12],[-79,-124,13],[-66,-126,11],[-86,-132,12],[-52,-112,6],[-104,-101,9]] as const).map(([x,z,h],i)=>tree(x,z,h,i+30,.76)),
 // The two rows of poplars along the path behind the far end.
 ...row(17,i=>[-37+i*3.9+.5*sin(i*2.1),-105.6+i*1.22+.4*sin(i*3.1),11.6+2.6*abs(sin(i*1.9))]).map(([x,z,h],i)=>poplar(x,z,h,i)),...row(6,i=>[27.9+i*2.7+.4*sin(i*2.6),-84.2+i*3.4,12.4+2.8*abs(sin(i*1.3))]).map(([x,z,h],i)=>poplar(x,z,h,i+40)),
 // The wood on the other side of the road behind the long tent, leaf trees in front, a few spruces between those behind.
 // It climbs the slope of the Sitter, so that from the ring one looks into leaves up to the top of the picture (photograph 0046), and it is far darker than the lawn.
 ...[...row(26,i=>[-128+i*10+3*sin(i*2.4),108+4*sin(i*1.7)+(i%2)*5,22+6*abs(sin(i*2.2))]).map(([x,z,h],i)=>i%13===5?fir(x,z+7,h+2,i):tree(x,z,h,i+60,.86)),...row(26,i=>[-132+i*10.4+3*sin(i*1.4),124+4*sin(i*2.7)+(i%2)*4,29+7*abs(sin(i*1.6))]).map(([x,z,h],i)=>i%4===1?{...fir(x,z,h+3,i+30),y:6}:tree(x,z,h,i+90,.84,undefined,6)),...row(22,i=>[-120+i*11.6+3*sin(i*1.9),143+4*sin(i*2.2),32+7*abs(sin(i*2.6))]).map(([x,z,h],i)=>i%3===1?{...fir(x,z,h+4,i+230),y:13}:tree(x,z,h,i+230,.9,undefined,13))].map((t,i)=>({...t,tint:t.tint!*(.40+.09*(i%3))})),
 // Single trees along the motorway and on the slope under the stadium.
 ...([[-34,-122,6],[-58,-122,8],[122,-34,12],[126,-14,14],[120,4,13],[112,22,14],[108,42,15],[106,60,14],[100,82,15]] as const).map(([x,z,h],i)=>tree(x,z,h,i+130,.8)),
 // Limes in a row before the arcade of the stadium.
 ...row(15,i=>{const u=-92+i*11.6;return [90+.911*u-2.6+.6*sin(i*2),-141+.412*u+5.8,8+1.2*abs(sin(i*1.7))]}).map(([x,z,h],i)=>tree(x,z,h,i+160,.7,'maple1+',2)),
 // The hedge at the foot of the poplars.
 ...row(14,i=>[-34+i*4.4,-108.6+i*1.25,1.9+.5*abs(sin(i*2))]).map(([x,z,h],i):Plant=>({kind:'scrub',x,y:max(0,bankH(x,z))-.1,z,w:h*1.7,h,yaw:i*2,tint:.95+.2*abs(sin(i*2.7)),name:i%2?'bush0':'bush2'}))]
// The blue hall across the motorway is in beyond(); the rest are works and houses of the seventies.
const land:Partial<Land>={plants:trees,mark:()=>undefined,keep:(x:number,z:number)=>!(x>-114&&x<118&&z>-134&&z<134)&&!(x>-135&&x<215&&z<-100&&z>-285),town:(b:Building)=>{
 const xs=b.p.filter((_,i)=>!(i%2)),zs=b.p.filter((_,i)=>i%2),x=(min(...xs)+max(...xs))/2,z=(min(...zs)+max(...zs))/2
 if(abs(x+84)<16&&abs(z+5)<16||x>60&&x<210&&z<-110&&z>-290)return undefined
 if(x>-160&&x<20&&z<-160&&z>-310)return undefined
 const t=abs(round(b.p[0]*7+b.p[1]*3))%10;return b.k===0||b.k===1?{...b,c:t<6?'#e4dfd2':t<8?'#cfc6b2':'#b8a58c',rc:t<6?'#7a4a38':'#5f5b56'}:b}}
export const stgallen={fair:null,whole:build,land,shrubs}
