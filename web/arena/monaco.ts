// Monaco, Port Hercule: the ring of the summer show as it stands on the lower quay between the water
// and the road under the boulevard. Measured in aerial pictures and in those the show took from the
// air; docs/venues/monaco.md has the sizes. x runs from the water to the town, -z to the Rascasse.
import {Color} from 'three'
import {aloft} from './real/aloft'
import {inside,type Corner} from '../../content/small'
import type {Plant} from '../groves'
import {barrier,facing} from './real/bits'
import {truck} from './real/trailer-truck'
import {cars} from './real/cars'
import {headOfPort,parked,quayLamps,tallPoles} from './real/head-of-port'
import {boats,moor,type Berth} from './real/boats'
import {clear,underway,type Course} from './real/underway'
import {atFoot,avenue,bankLamps,bankLit,bankWoods,carve,crag,crown,ostende,palace,palaceLit,rim,town,uphill,viaduct} from './real/condamine'
import {clock,fill,sans,serif,sign,watchTower,word} from './real/craft'
import {hallScreen} from './real/screen'
import {towerCranes,type TowerCrane} from './real/tower-cranes'
import {garden} from './real/hedge'
import {curtain,deck,dining,hall,handrail,lattice,pagoda,parasol,pickets,pvc,stairs} from './real/marquee'
import {along,ribbon} from './real/ribbon'
import {archTent,cane} from './real/arch-tent'
import {litLine,litRoof,litSign,litWall,skyOn,uplit,workLight} from './real/uplight'
import {onBoard,townLamps} from './real/town-lamps'
import {ledHead} from './real/led-head'
import {flags,lenses,scaffoldStand,screenFrame,tower,truss,type Lens} from './real/truss'
import {aside,atHome,flat,outlineOf,under,yard,type Lid,slabs} from './real/yard'
import {backstage,cable,crewCorner,edge,gear,mike,press,ramp,remote,speaker,steward,tap,tv,type Put} from './real/ringside'
import {today,type Stage} from './real/stage'
import {lamp} from '../bulbs'
import type {Body,P3} from './body'
import {herd,schooling} from './far-end'
import {Face,courses} from './joinery'
import {lot,washed} from './lived'
import type {Work} from './parts'
import type {Setting} from './places'
import {houseOf,letter} from './sponsors'
import {paint} from './surfaces'
import {passers} from './real/ways'

const {sin,cos,PI,hypot,atan2,max,min,round,floor,abs}=Math
type Green=ReturnType<typeof garden>
// The trees between the houses and at the head of the port stand in the shade of the mountain by the afternoon: 45, 52, 42 on 0183.
const shaded=[.30,.34,.42] as const
const navy=0x18243c,/* (150, 25, 50) in the shade of the roof on 0183: a red with some wine in it */red=0xc41c42,carpet=0xa31a22
const concrete=()=>paint('concrete',0xc4c2bc),paving=()=>paint('concrete',0xb9b4a9),asphalt=()=>paint('render',0x5b5b5c),steel=()=>paint('zinc',0xaeb4b6),dark=()=>paint('steel',0x1b1d20)
const grey=(t:number):P3=>[t,t,t]

// The edge of the quay at the water, from the corner under the Rascasse to the pool.
const water:Corner[]=[[-34,-35],[-34,7],[-20,20],[-12,33],[-7,45],[-4,57],[-2,65],[-1,75],[-2,90],[-4,105],[-7,120],[-9,132],[-15,144],[-20,180]]
// The wall under the boulevard, along the road.
const wall:Corner[]=[[13,-18],[15.5,-9],[20,0],[25,8],[28.5,17],[31,27],[33.5,38],[35,50],[37,66],[38,92]]
const up=3.5,sea=-1.1

// ---------------------------------------------------------------- quay and road
function ground(k:Work,s:Stage){
 const {b}=k,rail=outlineOf(s.floor,.9),left=rail.slice(0,8),right=rail.slice(7)
 // Poured concrete along the water, in fields as long as the quay is old: grey where the vans park, paler at the edge.
 slabs(b,paving(),[...water.slice(0,11),[4,121],[30,121],[30,61],[1.4,61],...left,[-1.4,-35]],-.012,{w:4.6,d:3.7,yaw:-.40,tone:(i,j,x,z)=>{const t=.60+.15*lot([i,j,1])+.08*sin(x*.13+2)*sin(z*.09)-(lot([i,j,2])<.09?.16:0);return [t,t*(.985+.02*lot([i,j,4])),t*(.95+.05*lot([i,j,3]))]}})
 // The road under the wall: asphalt that was opened and closed again many times.
 slabs(b,asphalt(),[...right,[27.8,92],...[...wall].reverse(),[6,-26],[-1.4,-35],left[7]],-.008,{w:3.3,d:6.4,yaw:.30,tone:(i,j,x,z)=>{const t=.92+.10*lot([i,1,1])+.05*sin(z*.21+i)+(lot([i,j,2])<.10?-.22:0);return grey(t)}})
 // Slabs of the quay meet in joints. The red carpet of the show lies along the water, taped down in lengths.
 const C=paint('canvas',carpet)
 for(let i=1;i<9;i++){const [a,c]=[water[i-1],water[i]],{f,L}=facing(b,a,c),n=max(1,round(L/2))
  // It stops at the back of the boards, what is before them is sand.
  const edge=(u:number)=>{let o=-5.6;while(o<-1.3){const p=f.at(u,0,o);if(inside(s.floor,p[0],p[2])<-.3)break;o+=.08}return min(o,-1.25)}
  for(let j=0;j<n;j++){const u=L*j/n,v=L*(j+1)/n,p=edge(u),q=edge(v);if(p>-1.4||q>-1.4)continue;washed(b,grey(.88+.14*lot([i,j>>1,3])),()=>f.b.quad(C,f.at(u,.012,-1.2-.05*lot([j,i,1])),f.at(v,.012,-1.2-.05*lot([j,i,2])),f.at(v,.012,q),f.at(u,.012,p)))}}
 // The wall down to the water with its stone edge, bollards and rubber.
 for(let i=1;i<water.length;i++){const {f,L}=facing(b,water[i],water[i-1]),n=max(1,round(L/6))
  f.box(concrete(),0,L,sea-1.5,-.16,-.5,0,'kb');f.box(paint('stone',0xd6d0c2),0,L,-.18,.05,-.75,.06,'kb');washed(b,[.42,.46,.40],()=>f.b.quad(concrete(),f.at(0,sea-.2,.012),f.at(L,sea-.2,.012),f.at(L,sea+.34,.012),f.at(0,sea+.34,.012)))
  for(let j=0;j<n;j++){const u=L*(j+.5)/n,p=f.at(u,0,-.55);b.turn(dark(),p[0],p[2],[[.17,.05],[.12,.12],[.11,.34],[.2,.40],[.2,.46],[0,.5]],s.low?6:10);if(!s.low)f.box(paint('fibre',0x17181a),u+1.4,u+1.75,-1.2,-.1,0,.16,'k')}}
}

// The wall of the boulevard as the photographs show it: smooth grey plaster, four very wide and very flat arches with dark shop
// fronts behind them, between them solid pieces that stand a little higher, and a thin rail along the edge of the deck.
const spans=[[2.2,24.2],[33.4,56.2],[65.6,86.8],[94.2,111.6]] as const
const onWall=(s:number):Corner=>{let l=s;for(let i=1;i<wall.length;i++){const [a,c]=[wall[i-1],wall[i]],d=hypot(c[0]-a[0],c[1]-a[1]);if(l<=d||i===wall.length-1){const t=max(0,Math.min(1,l/d));return [a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t]}l-=d}return wall[0]}
function arcade(k:Work,s:Stage){
 const {b,low}=k,/* pale and a little blue in the shade it always stands in by day: 126, 128, 150 on 0183 */W=paint('precast',0xc9cad2),C=paint('precast',0xd3d4da),deep=2.6,all=wall.slice(1).reduce((t,q,i)=>t+hypot(q[0]-wall[i][0],q[1]-wall[i][1]),0),H=up-.02,step=low?2.6:1.15
 const strip=(s0:number,s1:number)=>facing(b,onWall(s0),onWall(s1)),stain=(u:number,j:number)=>grey(.95+.05*lot([round(u*3),j,41])+.025*sin(u*.7+j))
 const cuts=[0,...spans.flat(),all]
 for(let c=0;c<cuts.length-1;c++){
  const s0=cuts[c],s1=cuts[c+1],arch=c%2===1,n=max(1,round((s1-s0)/step)),mid=(s0+s1)/2,r=(s1-s0)/2,y=(u:number)=>1.62+1.02*Math.sqrt(max(0,1-Math.abs((u-mid)/r)**2.3)),high=!arch&&c>0&&c<cuts.length-2?.58:0
  for(let j=0;j<n;j++){
   const a=s0+(s1-s0)*j/n,e=s0+(s1-s0)*(j+1)/n,{f,L}=strip(a,e)
   if(arch){
    washed(b,stain(a,1),()=>b.quad(W,f.at(0,y(a),0),f.at(L,y(e),0),f.at(L,H,0),f.at(0,H,0),f.way(1,0)));washed(b,grey(.50),()=>b.quad(W,f.at(0,y(a),-deep),f.at(L,y(e),-deep),f.at(L,y(e),0),f.at(0,y(a),0),f.way(0,0,1)))
    // Shop fronts far back in the shade: glass, dark frames, a low sill.
    f.sheet(paint('glass',0x1f2a30),0,.38,L,2.7,-deep+.02);f.box(paint('stone',0x77716a),0,L,0,.38,-deep,-deep+.12,'kb');if(low||j%2===0)f.box(dark(),-.035,.035,.3,y(a),-deep+.02,-deep+.09,'kbt');f.box(dark(),0,L,1.98,2.04,-deep+.02,-deep+.09,'klr')
    if(!low&&j%3===1)lamp(s.root,...f.at(L/2,min(2.3,y(a)-.3),-deep+.4),.42,.05,.10)
   }else washed(b,stain(a,2),()=>f.box(W,0,L,0,H,-.5,0,'kblr'))
   // The slab of the deck with its drip edge. On the solid pieces a course of plates stands on it, on the others only the rail.
   washed(b,stain(a,3),()=>f.box(C,-.01,L+.01,H-.02,H+.15,-.60,.09,'b'));if(high)washed(b,stain(a,4),()=>f.box(W,-.01,L+.01,H+.15,H+high,-.52,.02,'b'))
  }
  if(arch)for(const [u,e] of [[s0,1],[s1,-1]] as const){const {f,L}=e>0?strip(u,u+.6):strip(u-.6,u),x=e>0?0:L,h=y(u+e*.02),p=f.at(x,0,0),q=f.at(x,0,-deep),t=f.at(x,h,-deep),v=f.at(x,h,0);washed(b,grey(.58),()=>e>0?b.quad(W,p,q,t,v):b.quad(W,q,p,v,t))}
  // Joints of the plates on the solid pieces.
  if(high&&!low)for(let u=s0+1.6;u<s1-1;u+=1.9){const {f}=strip(u,u+.4);f.box(paint('precast',0x8b8474),0,.018,.1,H+high-.04,.0,.006,'')}
  // Over the arches the plates are cut as wedges, a long course runs under the slab, and from every joint of the slab the rain has drawn a line (0183).
  if(!low){const J=paint('precast',0x7d7d80),X=paint('steel',0x3a3d42);for(let u=s0+(arch?.95:1.0),i=0;u<s1-.5;u+=arch?1.52:1.9,i++){const {f}=strip(u,min(all,u+.5)),v0=arch?y(u):.1,T=H+high;if(arch){const x=(u-mid)/r*.30;b.bar(J,f.at(-x*.5,v0+.02,.004),f.at(x*.5,H-.62,.004),.016,.006,false);f.box(J,-.008,.008,H-.62,H,.0,.006,'kbt')}
     const l=.25+1.5*lot([i,c,43])**2,q=.70+.20*lot([i,c,44]),d=.15+1.1*lot([i,c,45]);for(let n=0;n<4;n++){const g=q+(1-q)*n/4;if(T-l*(n+1)/4>v0+.05)washed(b,[g,g*.99,g*.95],()=>f.sheet(W,d*.3-.05+.012*n,T-l*(n+1)/4,d*.3+.05-.012*n,T-l*n/4,.008))}}
   for(let u=s0+.3;u<s1-.3;u+=1.4){const {f,L}=strip(u,min(s1,u+1.4));f.box(J,0,L,H-.63,H-.615,0,.005,'kbt');if(!arch)f.box(J,0,L,1.55,1.565,0,.005,'kbt')}
   // A black camera under a dome, a round lamp behind a grille, a spout of the deck, a box with the switches.
   for(let u=s0+2.4,i=0;u<s1-1;u+=arch?6.7:4.1,i++){const {f}=strip(u,min(all,u+.5)),v=arch?H-.42:H-.30;if(i%3===0){f.box(X,-.05,.05,v,v+.10,0,.14,'k');b.turn(paint('fibre',0x17191c),...([f.at(0,0,.16)[0],f.at(0,0,.16)[2]] as [number,number]),[[.02,v-.11],[.07,v-.06],[.085,v],[.085,v+.05]],9)}else if(i%3===1){const p=f.at(0,v,0),q=f.at(0,v,.42);b.pipe(paint('zinc',0x9aa0a2),[p,q],.045,7)}else if(!arch){f.box(paint('steel',0x9b9ea0),-.22,.22,1.0,1.62,0,.10,'k');f.box(X,.12,.15,1.25,1.38,.10,.112,'k')}else{f.box(X,-.13,.13,v-.07,v+.07,0,.05,'k');f.box(paint('glass',0xe6e2d4),-.105,.105,v-.045,v+.045,.05,.056,'k')}}}
  // What stands on it: three thin bars, brown.
  const line:P3[]=[];for(let j=0;j<=max(1,round((s1-s0)/3.2));j++){const u=s0+(s1-s0)*j/max(1,round((s1-s0)/3.2)),q=onWall(u);line.push([q[0]+.32,H+.15+high,q[1]])}
  handrail(k,line,high?.42:1.0,paint('steel',0x5b4f45),1.7,high?[1]:[1,.66,.33])
 }
}
// A parasol that is shut: a mast, and the cloth hangs down round it in folds, tied once.
function shut({b,low}:Work,x:number,y:number,z:number,h:number,cloth:number){
 const m=paint('canvas',cloth),n=low?6:10,ring=(r:number,v:number):P3[]=>Array.from({length:n},(_,i)=>{const a=2*PI*i/n,q=r*(i%2?1.12:.72);return [x+q*cos(a),y+v,z+q*sin(a)]}),rows=[ring(.03,h),ring(.075,h-.35),ring(.085,h*.60),ring(.13,h*.46),ring(.15,h*.34)]
 b.pipe(paint('timber',0xb9a98a),[[x,y,z],[x,y+h+.10,z]],.026,low?4:6);b.slab(paint('concrete',0x8c8a84),x,y+.05,z,.55,.1,.55,'b')
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){const e=(i+1)%n;b.quad(m,rows[j+1][i],rows[j+1][e],rows[j][e],rows[j][i])}
}
// The names of two restaurants, brass letters set straight on the wall over the way in.
function names(k:Work){
 k.print.cut=true
 for(const [i,t,name] of [[4,.46,'BRASSERIE DU PORT'],[6,.48,'LE QUAI']] as const){const {f,L}=facing(k.b,wall[i-1],wall[i]),w=name.length*.205+.2;sign(k,f,'restaurant '+name,L*t-w,L*t+w,up-.98,up-.36,.035,(p,W,H)=>{p.clearRect(0,0,W,H);word(p,name,W/2,H*.54,H*.86,'#dfcfa4',serif,'600',.13)},80)}
}
// Restaurant terraces under the wall: planters, parasols, tables, and what climbs over the wall.
function terraces(k:Work,green:Green){
 const {b,low}=k
 for(const [i,n] of [[4,3],[5,3],[7,3],[2,3],[3,2]] as const){const {f,L}=facing(b,wall[i-1],wall[i]),R=min(1.86,L/n/2-.04),reed=i<4
  for(let j=0;j<n;j++){const r=(q:number)=>lot([i,j,q]),[x,y,z]=f.at(L*(j+.5)/n+.05*(r(1)-.5),0,(reed?3.05:2.15)+.14*(r(2)-.5)),h=2.72+.12*r(3)
   // The house in the middle has cream ones with a green cloth over the top, the last red and white square ones in turn, the first plain white.
   if(i===4||i===5)parasol(k,x,y,z,R,h,0xe9e0cd,i*9+j,{cap:0x2c6343});else parasol(k,x,y,z,min(R,1.7)*1.32,h,i===7&&j%2===0?0xb8302b:0xf3f2ec,i*9+j,{sides:4,yaw:f.yaw+.03*(r(4)-.5)})}
  // The first terrace (0221): small round ones of reed at the wall, each bleached another way, dry feather grass between the tables, one black one shut.
  if(reed){for(let j=0;j<=n;j++){const r=(q:number)=>lot([i,j,q+20]),[x,y,z]=f.at(L*(j+.5)/(n+1)+.3*(r(1)-.5),0,1.0);parasol(k,x,y,z,.84+.10*r(2),2.14+.08*r(3),[0xa59674,0x94866a,0xb5a583][floor(3*r(4))],i*41+j)}
   for(let j=0;j<(low?6:22);j++){const r=(q:number)=>lot([i,j,q+30]),[x,y,z]=f.at(.5+(L-1)*(j+r(1))/(low?6:22),.12,1.95+.35*r(2));green.l.tuft('feathergrass',x,y,z,.75+.4*r(3),.62+.35*r(4),low?2:4,{tint:new Color(1.12+.2*r(5),1.02+.1*r(5),.80)})}
   f.box(paint('timber',0x4d4a45),.3,L-.3,0,.16,1.85,2.4,'b');if(i===3){const [x,y,z]=f.at(L-.25,0,2.9);shut(k,x,y,z,2.75,0x232528)}}
  // Palms in black troughs where the wall begins again.
  for(const e of [.10,.94]){const [x,y,z]=f.at(L*e,0,.62);f.box(paint('fibre',0x22252a),L*e-.42,L*e+.42,0,.52,.36,.88,'b');green.fan(x,y+.62,z,.98+.2*lot([i,e*50,9]),8)}
  dining(k,f,{u0:.6,u1:L-.4,o0:3.1,o1:.9,rows:reed?2:1,w:reed?.9:1.1,gap:.9,full:.8,seed:i*17,stand:.05,cloth:0xe9e6de,sides:'fk'})
  // Boxes with green in front of it, not one of them full in the same way.
  for(let u=.3;u<L-1.2;u+=1.5){if(lot([i,u,1])<.2)continue;f.box(paint('timber',0x4d4a45),u,u+1.35,0,.5,3.5,3.92,'b');for(const e of [0,1,2]){const r=(j:number)=>lot([u,e+10*i,j]);if(low&&e===1||r(1)<.08)continue;const [x,y,z]=f.at(u+.24+.43*e+.08*(r(2)-.5),.46,3.71);green.shrub(x,y,z,(low?.34:.24)+.08*r(3),.38+.52*r(4)**1.5,r(5)<.35?'holly':r(5)<.6?'rhodo':r(5)<.85?'oleander':'olive')}}}
}
// For the evening of the final the tables under the wall are gone. A low bank of seats stands along the boards instead, four rows on scaffold
// planks, and behind it a step as high as a hip where those stand who came late (0059, 0062).
function wallStand(k:Work,s:Stage){
 const {b,low}=k,line=outlineOf(s.floor,1).slice(8),plank=paint('timber',0x8d7a5c),grey_=paint('sheet',0x9fa4a6),skirt=paint('canvas',0x1b1d22),tube=paint('zinc',0xb4babd);let n=0
 for(let i=1;i<line.length-1;i++){const {f,L}=facing(b,line[i-1],line[i]),R=[.16,.44,.74,1.04],D=(j:number)=>-.75-.80*j,back=D(4),way=i===4?[L*.30,L*.30+1.5]:[-9,-9],runs=i===4?[[.1,way[0]],[way[1],L-.1]]:[[i===1?1.2:.1,L-.1]]
  for(const [a,c] of runs){R.forEach((h,j)=>{f.box(j%2?plank:grey_,a,c,h-.05,h,D(j)-.72,D(j)+.10,'k');f.box(skirt,a,c,j?R[j-1]:0,h-.05,D(j)+.07,D(j)+.09,'f')
     // The bench is a board on two irons; one in a dozen has been taken away for a wheelchair or a camera.
     for(let u=a+.1;u<c-1.9;u+=2.02)if(lot([i,j,round(u*3)])>.07){f.box(paint('sheet',lot([i+20,j,round(u*3)])<.5?0xd9dcdc:0xcfd3d4),u,u+1.96,h+.41,h+.45,D(j)-.46,D(j)-.14,'')
      if(!low)for(const e of [.2,1.76])f.box(tube,u+e-.02,u+e+.02,h,h+.41,D(j)-.33,D(j)-.29,'fk')}
     for(let u=a+.3;u<c-.2;u+=(low?1.05:.53)+.07*lot([n,j,3])){n++;if(lot([n,j,4])<.94-.10*j-(i<3?.16:0))k.person(...f.at(u,h+.02,D(j)-.28),true,f.yaw+.35*(lot([n,j,5])-.5))}})
   // The step at the back, a rail behind it, and those who stand on it in groups.
   f.box(plank,a,c,1.27,1.33,back-1.15,back+.10,'');f.box(skirt,a,c,1.04,1.27,back+.06,back+.08,'f');f.box(skirt,a,c,0,1.27,back-1.15,back-1.13,'k')
   handrail(k,[f.at(a,1.33,back-1.08),f.at(c,1.33,back-1.08)],1.02,tube,1.9)
   for(let u=a+.4;u<c-.3;){const g=low?1+floor(1.5*lot([n,i,6])):2+floor(4.4*lot([n,i,6]));for(let j=0;j<g&&u<c-.3;j++,u+=.44+.18*lot([n,j,7])){n++;k.person(...f.at(u,1.33,back-.25-.45*lot([n,j,8])),false,f.yaw+.9*(lot([n,j,9])-.5))}u+=low?2.2+2.1*lot([n,i,10])**1.6:.35+1.3*lot([n,i,10])**2}
   // Steel uprights of the front rail, with clear sheet let into it where children sit.
   handrail(k,[f.at(a,.16,-.42),f.at(c,.16,-.42)],1.0,tube,1.6,[1])
  }
 if(i===line.length-2)for(const [u,o,c] of [[L*.35,-6.6,0x2c3038],[L*.80,-6.3,0x3a3f49]] as const)parasol(k,...f.at(u,0,o),1.75,2.75,c,i*7);
  if(!low&&i>1)for(const u of [L*.2,L*.72])if(lot([i,round(u),5])<.7){const p=f.at(u,1.33,back-.95);b.pipe(tube,[p,[p[0],p[1]+2.0,p[2]]],.03,5);b.slab(paint('fibre',0x17191c),p[0],p[1]+2.2,p[2],.34,.58,.32,'')}
 }
}
// The public along the road: two and three deep where the ring comes near, with gaps to walk through.
function crowd(k:Work,s:Stage){
 const {low}=k,o=outlineOf(s.floor,1),line=o.slice(8);let n=0
 for(let i=1;i<line.length;i++){const [a,c]=[line[i-1],line[i]],l=hypot(c[0]-a[0],c[1]-a[1]),dx=(c[0]-a[0])/l,dz=(c[1]-a[1])/l
  for(let row=0;row<(low?2:4);row++)for(let t=0;t<l;t+=(low?1.0:.52)+.18*lot([n,row,7])){n++;const r=(j:number)=>lot([n,row,j]),here=.5+.5*sin((i*l+t)*.27+row*.8),full=[.96,.66,.30,.12][row]*(.55+.6*here);if(r(1)>full)continue
   const d=.62+row*.62+.28*r(2),x=a[0]+dx*t+dz*d,z=a[1]+dz*t-dx*d,turn=atan2(-dz,dx)
   k.person(x,0,z,false,row<2||r(3)<.6?turn+.5*(r(4)-.5):turn+6*r(5))}}
}
// ---------------------------------------------------------------- the water side
function stand(k:Work,s:Stage){
 // Five rows of single shells the colour of cream, with the flags of the riders behind them.
 const {f,L,yaw}=facing(k.b,[-1.2,58.2],[-8.0,33.6],0,1.25),mid=f.at(L/2,0,0)
 scaffoldStand(k,{x:mid[0],z:mid[2],yaw,w:L,rows:5,seat:(u,j)=>lot([u,j,5])<.03?0xcfc6ae:0xe5dcc4,full:.96,packed:true,seed:61,skirt:0xe9e8e4,aisles:[-L*.27,L*.27]})
 // A fence of the town along its foot.
 barrier(k,[f.at(.2,0,.95),f.at(L-.2,0,.95)].map(p=>[p[0],p[2]] as const));
 // White sheets close it towards the quay.
 const back=new Face(k.b,...f.at(L/2,0,-5*.84-.32),yaw+PI);for(const [a,c] of [[-L/2+1.6,-1.2],[1.2,L/2-1.6]])curtain(k,back,a,c,.05,2.0,.05,paint('canvas',0xe7e6e2),2.5)
 for(const e of [-1,1])stairs(k,back.at(e*(L/2-.4)-e*.2,0,2.6),back.at(e*(L/2-.4),2.5,-.05),1.3,paint('sheet',0x3a3d40))
}
const row=['GBR','IRL','FRA','GER','BEL','NED','ITA','SUI','SWE','AUT','ESP','BRA','USA','MON','POR','QAT','CAN','UAE','MEX']
function screen(k:Work,s:Stage,lens:Lens[]){
 const {f,yaw}=facing(k.b,[-8.6,31.0],[-12.6,22.0],0,2.0),{b}=k,mid=f.at(4.9,0,0)
 screenFrame(k,{x:mid[0],z:mid[2],yaw,w:7.7,h:4.4,v:2.5,cloth:navy});b.hue=undefined
 // Four towers as thick as a man, a frame of beams hung between them, and over the frame the heads of the towers with their pulleys (0183).
 // Where a beam meets a tower sits a black sleeve with its chain hoist. The moving lamps on top are black too, no two turned alike.
 const F=new Face(b,...mid,yaw),black=paint('zinc',0x17181b),posts=[[-4.75,-1.0],[5.35,-1.0],[-4.75,-4.3],[5.35,-4.3]] as const
 for(const [i,[u,o]] of posts.entries()){const p=F.at(u,0,o);tower(k,p[0],0,p[2],11.3+.12*i,{yaw,s:.60,stout:1.35,ballast:o<-2});const g=new Face(b,p[0],0,p[2],yaw)
  g.box(black,-.40,.40,9.62,10.16,-.40,.40,'bt');g.box(black,-.13,.13,11.42+.12*i,11.62+.12*i,-.13,.13,'t');if(!k.low){b.pipe(paint('steel',0x55585c),[g.at(.36,9.7,.2),g.at(.37,11.4,.06)],.012,4);b.pipe(black,[g.at(-.33,9.6,.30),g.at(-.34,5,.33),g.at(-.33,.3,.31)],.024,4);if(o>-2)g.box(black,.34,.80,2.0,3.1,-.24,.24,'bt')}}
 for(const [p,q] of [[[-6.3,-1.0],[6.6,-1.0]],[[-5.4,-4.3],[6.0,-4.3]],[[-4.75,-1.0],[-4.75,-4.3]],[[5.35,-1.0],[5.35,-4.3]]] as const)truss(k,F.at(p[0],9.9,p[1]),F.at(q[0],9.9,q[1]),.5)
 if(!k.low)for(const [i,[u,o]] of ([[-3.4,-4.2],[-2.2,-4.35],[-.9,-4.2],[.7,-4.3],[2.0,-4.2],[3.6,-4.35],[-4.7,-2.2],[-4.8,-3.2],[5.3,-2.0],[5.4,-3.1],[5.9,-1.1]] as const).entries()){
  const r=(j:number)=>lot([i,j,417]),p=F.at(u,10.16,o),g=new Face(b,p[0],p[1],p[2],yaw+6.28*r(1)),d=.30+.35*r(2),y=.52,q=(a:number,e:number):[number,number]=>[y+a*cos(d)-e*sin(d),a*sin(d)+e*cos(d)]
  g.box(black,-.19,.19,0,.16,-.17,.17,'');for(const e of [-1,1])g.box(black,e*.20-.03,e*.20+.03,.14,.60,-.07,.07,'')
  // The lamp hangs in its fork and looks down into the ring, or up when nobody has switched it on yet.
  const [y0,o0]=q(-.24,0),[y1,o1]=q(.20,0);b.pipe(black,[g.at(0,y0,o0),g.at(0,y1,o1)],.135,8)}
 for(const e of [-1,0,1])ledHead(k,lens,...F.at(e*4.3+.3*e*e,9.72,-1.0),{yaw,w:e?2.6:3.4,n:e?3:4,beam:false,covers:2,seed:90+e})
 // The mark of the house under the picture.
 const face=k.print.face('mark on the screen',900,128,(c,w,h)=>{c.fillStyle='#18243c';c.fillRect(0,0,w,h);letter(c,houseOf(s.site),w,h,.5,.92)});k.print.quad(F.at(-3.5,.95,.11),F.at(3.5,.95,.11),F.at(3.5,1.95,.11),F.at(-3.5,1.95,.11),face)
 return {x:mid[0],y:2.5+2.2,z:mid[2],yaw,w:7.6,h:4.3}
}
function pagodas(k:Work,s:Stage,lens:Lens[]){
 const {b,low}=k,{f,L,yaw}=facing(b,[-12.7,20.6],[-24.2,-6.6],0,1.25),n=6,w=L/n,h=1.35,d=5.2
 deck(k,f,{u0:0,u1:L,d,h,skirt:0xeceae5,sides:'frl',top:paint('fibre',0x8b857a)})
 for(let i=0;i<n;i++)pagoda(k,f,{u:(i+.5)*w,o:-.15,s:w,d:d-.3,v:h,h:2.55,rise:2.35,hem:.36,walls:i===5?'r':''})
 lattice(k,f,0,L,h,.02,1.02);for(const u of [0,L]){const g=f.turned(u,0,-d/2,u?PI/2:-PI/2);lattice(k,g,-d/2,d/2,h,.02,1.02)}
 const g=f.turned(L/2,0,-d,PI);lattice(k,g,-L/2+1.8,-1.2,h,.02,1.02);lattice(k,g,1.2,L/2-1.8,h,.02,1.02)
 dining(k,f,{u0:.4,u1:L-.4,o0:-.55,o1:-4.4,v:h,rows:2,w:1.85,gap:1.15,full:.86,seed:23,stand:.10,waiters:3})
 for(const e of [-1,1])stairs(k,g.at(e*(L/2-.9),0,2.4),g.at(e*(L/2-.9),h,0),1.5,dark())
 // A tower of truss behind them carries the lamps for this end.
 const p=f.at(L*.70,0,-d-1.4);tower(k,p[0],0,p[2],11.2,{yaw,s:.5});ledHead(k,lens,p[0],11.2,p[2],{yaw,w:3.0,seed:40})
}
// ---------------------------------------------------------------- the ends
// Two floors with a roof on two masts, a red stair at the side of the quay.
function house(k:Work,s:Stage){
 const {b,low}=k,{f,L,yaw}=facing(b,[-24.6,-9.2],[-5.6,-18.2],0,.4),d=14.4,v1=.35,v2=3.55,B=dark(),floor_=paint('fibre',0x8b857a)
 deck(k,f,{u0:0,u1:L,d,h:v1,skirt:0x25282c,sides:'fr',legs:false,top:floor_});deck(k,f,{u0:-.3,u1:L+.3,d:d+.3,h:v2,o:.3,legs:false,top:floor_})
 // The edge of the upper floor is wrapped in grey cloth, round at its corner.
 for(const g of [f.turned(L/2,0,.3,0),f.turned(L+.3,0,-d/2,PI/2)]){const l=g.yaw===f.yaw?L/2+.3:d/2+.15;for(let j=0;j<4;j++){const q=(t:number):[number,number]=>[v2+.05-.62*t,.10*sin(PI*t)];const [y0,o0]=q(j/4),[y1,o1]=q((j+1)/4);b.leaf(paint('canvas',0x8f949b),g.at(-l,y1,o1),g.at(l,y1,o1),g.at(l,y0,o0),g.at(-l,y0,o0))}}
 for(let i=0;i<=7;i++)for(const o of [-.2,-d*.36,-d*.72])f.box(B,L*i/7-.07,L*i/7+.07,v1,v2-.2,o-.07,o+.07,'bt')
 // The same tent as over the gate, with a second point behind it, white here (0119).
 const {top}=archTent(k,f,{w:L,d:10.6,v:v2,eave:2.9,point:6.5,at:.53,arch:[2.25,4.7],props:[.53],walls:'rk'});pagoda(k,f,{u:L*.40,o:-10.8,s:13.2,d:11,v:v2,h:2.8,rise:6.9,walls:'lr'})
 lattice(k,f,0,L,v1,.02,1.0);pickets(k,f,-.2,L+.2,v2,.2,1.0)
 curtain(k,f.turned(L/2,0,-d*.80,0),-L/2,L/2,v1,v2-.2,0,paint('canvas',0x4b423c),1.4);curtain(k,f.turned(L/2,0,-d+1.2,0),-L/2+.4,L*.16,v2,v2+2.5,0,paint('canvas',0x3b3d42),1.6)
 dining(k,f,{u0:.5,u1:L-.4,o0:-.7,o1:-8.6,v:v1,rows:3,w:1.9,gap:1.0,full:.85,seed:131,stand:.10,waiters:3});dining(k,f,{u0:.5,u1:L-.4,o0:-.6,o1:-9.6,v:v2,rows:4,w:1.9,gap:1.0,full:.8,seed:137,stand:.12,waiters:4})
 leaning(k,f,.6,L-.5,v1,41,low);leaning(k,f,.3,L,v2,43,low)
 // Brass lamps with candle bulbs hang from the masts.
 for(const u of [L*.27,L*.5,L*.74])for(const o of [-2.6,-6.6])candles(b,s,f.at(u,v2+3.0+(top(u,o)-v2-3.0)*.12,o),low)
 if(s.night||s.evening)redRoof(s,f,L,d,top,L/4)
 // White cloth over the stair, the carpet goes up it.
 const g=f.turned(0,0,-d/2,-PI/2);stairs(k,g.at(5.6,0,1.15),g.at(-1.4,v2,1.15),1.7,paint('canvas',carpet));for(const o of [.2,2.1])b.quad(pvc(),...slope(g,5.7,-1.5,v2,o));for(const o of [.2,2.1])b.quad(pvc(),...slope(g,5.7,-1.5,v2,o).reverse() as [P3,P3,P3,P3]);g.box(paint('canvas',carpet),-4.4,-1.4,v2-.15,v2,.2,2.1,'')
}
// After dark they turn lamps with a red gel up into the cloth. One sees it from the ring as a red ceiling, strongest over each lamp.
const redRoof=(s:Stage,f:Face,L:number,d:number,top:(u:number,o:number)=>number,every:number)=>litRoof(s,{u0:0,u1:L,d,every,top,point:(u,v,o)=>f.at(u,v,o),hue:[1,.075,.085],/* before it is dark the same lamps only tinge the cloth (0058) */share:s.night?1:.62})
const slope=(g:Face,a:number,c:number,h:number,o:number):[P3,P3,P3,P3]=>[g.at(a,.02,o),g.at(a,1.05,o),g.at(c,h+1.0,o),g.at(c,.02,o)]
function candles(b:Body,s:Stage,p:P3,low:boolean){
 const G=paint('zinc',0xb08a4a),n=low?3:6;b.pipe(G,[[p[0],p[1]+1.4,p[2]],[p[0],p[1]-.3,p[2]]],.015,3);b.turn(G,p[0],p[2],[[0,p[1]-.5],[.09,p[1]-.4],[.03,p[1]-.2],[.05,p[1]],[0,p[1]+.1]],6)
 for(let i=0;i<n;i++){const a=i*2*PI/n,x=p[0]+.42*sin(a),z=p[2]+.42*cos(a);b.pipe(G,[[p[0],p[1]-.25,p[2]],[p[0]+.25*sin(a),p[1]-.38,p[2]+.25*cos(a)],[x,p[1]-.12,z]],.012,3);lamp(s.root,x,p[1]-.05,z,.035,.10,.035)}
}
// Those who have left their table and stand at the rail with a glass, in twos and threes with gaps between.
function leaning(k:Work,f:Face,u0:number,u1:number,v:number,seed:number,low:boolean,apart=1){for(let u=u0,i=0;u<u1;i++){const r=(j:number)=>lot([seed,i,j]),n=low?1:1+floor(3.4*r(1));for(let j=0;j<n&&u<u1;j++,u+=.46+.16*lot([seed*97+i,j,2]))k.person(...f.at(u,v,-.36-.30*lot([seed*97+i,j,3])),false,f.yaw+1.1*(lot([seed*97+i,j,4])-.5)+(lot([seed*97+i,j,5])<.18?PI*.8:0),'loge');u+=low?3:apart*(.7+2.6*r(2)**1.5)}}
// A chandelier from the hire firm: two crowns of candles on arms that swing down and up again, strings of glass between them and a ball below.
function chandelier(k:Work,s:Stage,f:Face,u:number,o:number,y:number,r:number){
 const {b,low}=k,G=paint('zinc',0xc9b98e),C=paint('glass',0xe9ecec),R=.62*r;b.pipe(paint('steel',0x3a3733),[f.at(u,y+.62*r,o),f.at(u,y+1.9,o)],.012,4);const [x,,z]=f.at(u,0,o);b.turn(G,x,z,[[0,y-.40*r],[.07*r,y-.34*r],[.10*r,y-.24*r],[.035*r,y-.10*r],[.05*r,y+.16*r],[.03*r,y+.62*r],[0,y+.64*r]],low?6:10)
 for(const [n,q,h] of [[low?6:10,R,0],[low?0:6,R*.55,.36*r]] as const)for(let i=0;i<n;i++){const a=(i+.5*(h?1:0))*2*PI/n,p=(t:number,v:number)=>f.at(u+q*t*cos(a),y+h+v*r,o+q*t*sin(a)),e=p(1,.02);b.pipe(G,[p(.08,-.05),p(.45,-.20),p(.82,-.16),e],.011*r,4);b.turn(C,e[0],e[2],[[.014,e[1]-.01],[.045*r,e[1]+.015],[0,e[1]+.02]],6);lamp(s.root,e[0],e[1]+.075*r,e[2],.030*r,.085*r,.030*r);if(!low)for(const t of [.30,.62])b.pipe(C,[p(t,-.17),p(t,-.30-.05*(i%2))],.013*r,3)}
 if(!low)for(let i=0;i<14;i++){const a=i*2*PI/14;b.pipe(C,[f.at(u+.05*r*cos(a),y+.58*r,o+.05*r*sin(a)),f.at(u+R*.42*cos(a),y+.24*r,o+R*.42*sin(a)),f.at(u+R*.93*cos(a),y+.03,o+R*.93*sin(a))],.009*r,3)}
}
// The pavilion over the gate: two floors under one gable, and a terrace over the quay.
function pavilion(k:Work,s:Stage){
 const {b,low}=k,f=new Face(b,27.2,0,61.9,PI),W=21.4,d=22,v2=3.6,B=dark(),T=paint('fibre',0x8b857a),gate:readonly [number,number]=[1.5,6.7]
 deck(k,f,{u0:gate[1],u1:W,d,h:.35,skirt:0x25282c,sides:'f',legs:false,top:T});deck(k,f,{u0:0,u1:W+7.4,d:d-2,h:v2,legs:false,top:T})
 // Navy over the way in, grey cloth along the rest of the edge.
 // The edge of the upper floor: grey green cloth over the beams, pulled tight by hand and wrinkled, a stain where the rain runs off.
 {const C=paint('canvas',s.night?0x8b908f:0xa6aca8),n=low?10:44,x0=gate[1]+.05,x1=W+7.4,q=(u:number,t:number)=>f.at(u,v2+.07-.86*t,.10+.05*sin(PI*t)+.018*sin(u*5.3+t*4));for(let i=0;i<n;i++){const u0=x0+(x1-x0)*i/n,u1=x0+(x1-x0)*(i+1)/n,m=.96+.03*lot([i,62,1])+.012*sin(i*.7);for(const [a,c,g] of [[0,.18,1.04],[.18,.80,1],[.80,1,.80]] as const)washed(b,[m*g,m*g*.995,m*g*.97],()=>b.leaf(C,q(u0,c),q(u1,c),q(u1,a),q(u0,a)))}}
 for(let i=0;i<=6;i++){const u=gate[1]+.2+(W-gate[1]-.3)*i/6;for(const o of [-.25,-6,-12])f.box(B,u-.07,u+.07,.35,v2-.2,o-.07,o+.07,'bt')}
 for(let i=1;i<=3;i++)for(const o of [-.2,-7,-14])f.box(paint('zinc',0xa4a9aa),W+7.2*i/3-.05,W+7.2*i/3+.05,0,v2-.2,o-.05,o+.05,'bt')
 const tent=archTent(k,f,{w:W,d:13.6,v:v2,eave:3.0,point:6.8,at:.485,arch:[2.3,4.9],props:[.485,.705],walls:'lk',wall:s.night?0x4d4440:0x9a8f88,/* under the masts the gable is (159, 160, 165) in 0059, a grey and no lamp; it was (205, 210, 246) */cloth:s.night?0xaaa79a:undefined,inner:s.night?0x746a63:undefined})
 // The second tent stands right behind it, higher and blue: from the ring one sees its point over the white gable.
 pagoda(k,f,{u:W*.37,o:-13.8,s:23.6,d:14,v:v2,h:2.9,rise:8.4,taut:.46,/* white cloth: by day the sky lies on it (0183), by night there is only the blue hour on it, washed out in 0059 */cloth:s.night?0xf0e4b4:0xe4e6e8,wall:s.night?0x9a957e:0xb9bcc0,walls:'lr'})
 if(s.night){const U=11.8,O=7,rise=8.4,taut=.46;skyOn(s,(i,t,e)=>{const r=1-t,x=e*r,[u,o]=([[x*U,r*O],[r*U,-x*O],[-x*U,-r*O],[-r*U,x*O]] as const)[i];return f.at(W*.37+u*1.004,v2+2.9+rise*(taut*t+(1-taut)*t**2.7)-.14*r*t*(1-abs(e))+.07,-20.8+o*1.004)},[0,1,3],[.17,.20,.86],.21)}
 lattice(k,f,gate[1],W,.35,.02,1.0);pickets(k,f,0,W+7.4,v2,.05,1.0);pickets(k,f.turned(W+7.4,0,-(d-2)/2,PI/2),-(d-2)/2,(d-2)/2-2.4,v2,-.05,1.0)
 curtain(k,f.turned(W/2,0,-10.4,0),-W/2+gate[1],W/2,.35,v2-.2,0,paint('canvas',0x5d5755),1.4)
 // Red lamps stand on the floor against the cloth, on the left half of the upper floor and all along the lower one (0059, 0062). They light
 // frames of white timber round the tables of the best guests.
 {const w=paint('timber',0xe3dcd6);for(const [u,o] of [[3.6,-9.6],[8.2,-10.2],[12.2,-10.8]] as const){for(const e of [-1.35,1.35])f.box(w,u+e-.10,u+e+.10,v2,v2+2.35,o-.10,o+.10,'b');f.box(w,u-1.45,u+1.45,v2+2.15,v2+2.4,o-.12,o+.12,'')}
  f.box(paint('canvas',0x8b7f72),W*.79,W-.5,v2,v2+2.5,-11.6,-11.4,'b');f.box(paint('timber',0x4b3627),W*.76,W-.6,v2,v2+1.12,-9.4,-8.9,'b')
  for(const [u,r] of [[W*.81,.36],[W*.87,.44],[W*.93,.36]] as const){const p=f.at(u,v2+2.15+.12*sin(u*9),-8.6);cane(k,p,r,1.0);if(s.night||s.evening)lamp(s.root,p[0],p[1]-.02,p[2],.11,.13,.11)}}
 // The cloth stays grey. Two strips of red diodes run up under it from the left wall to the point, and shine on what lies beside them.
 if(s.night){const strip=(u0:number,u1:number,o:number,share:number,wide:number)=>{const n=low?4:12,q=Array.from({length:n+1},(_,i)=>{const u=u0+(u1-u0)*i/n;return f.at(u,tent.top(u,o)-.13,o)});litLine(s,q,[0,0,1],[1,.035,.045],share,wide)};strip(.25,W*.45,-1.55,3.0,2.0);strip(.25,W*.40,-6.4,2.4,2.6);litRoof(s,{u0:0,u1:W*.34,fade:6.5,d:12.6,every:3.5,top:(u,o)=>tent.top(u,o)-.05,point:(u,v,o)=>f.at(u,v,o),hue:[1,.045,.055],share:.46});litRoof(s,{u0:W*.36,u1:W-.4,d:12.6,every:4.1,top:(u,o)=>tent.top(u,o)-.06,point:(u,v,o)=>f.at(u,v,o),hue:[1,.84,.72],share:.10});litWall(s,{u0:.2,u1:W*.56,v0:v2+.05,v1:v2+2.3,o:-13.45,every:2.6,hue:[1,.04,.05],share:1.5,point:(u,v,o)=>f.at(u,v,o)});litWall(s,{u0:gate[1]+.2,u1:W-.2,v0:.4,v1:v2-.3,o:-10.25,every:3.3,hue:[1,.03,.045],share:.95,point:(u,v,o)=>f.at(u,v,o)})}
 dining(k,f,{u0:gate[1]+.6,u1:W-.4,o0:-.7,o1:-9.5,v:.35,rows:4,w:1.7,gap:.7,full:1,seed:211,stand:.62,waiters:4});dining(k,f,{u0:.5,u1:W-.3,o0:-.30,o1:-1.7,v:v2,rows:1,w:1.55,gap:.95,full:1.0,seed:227,sides:'klr'});dining(k,f,{u0:.5,u1:W-.3,o0:-2.1,o1:-8.8,v:v2,rows:4,w:1.5,gap:.62,full:1.0,seed:223,stand:.16,waiters:5,sides:'fklr'});for(let i=0;i<(low?9:34);i++){const r=(j:number)=>lot([i,j,224]);k.person(...f.at(.8+(W-1.6)*r(1),v2,-8.6-2.6*r(2)),false,f.yaw+2.4*(r(3)-.5),'loge')}
 leaning(k,f,gate[1]+.5,W-.4,.35,47,low);leaning(k,f,.4,W+7,v2,49,low,2.6)
 // The mark of the house on the band under the point.
 {const N=paint('canvas',0x232a52),q=(u:number,v:number):P3=>f.at(W*.485+u,v2+5.72+v,.745);b.leaf(N,q(-.42,.30),q(-.42,-.30),q(.46,0),q(.46,.001));f.box(N,W*.485-.44,W*.485+.46,v2+5.24,v2+5.31,.735,.75,'')}
 if(!s.night)for(let i=0;i<4;i++)parasol(k,...f.at(W+1.9+(i%2)*3.6,v2,-2.4-floor(i/2)*4.4),1.55,2.55,0xf3f2ec,i+50);dining(k,f,{u0:W+.6,u1:W+7,o0:-1,o1:-9,v:v2,rows:2,w:1.2,gap:1.1,full:.7,seed:229,stand:.14})
 // The way into the ring: a lit box between two navy leaves, the name of the show over it.
 const N=paint('canvas',0x1f2d63),P=paint('canvas',s.night?0x9f8d69:0xcdb98c);for(const u of gate)f.box(N,u-.55,u+.05,0,v2+.35,-.35,.35,'b');f.box(N,gate[0]-.55,gate[1]+.05,v2-.55,v2+.75,-.36,.38,'');for(const [u,o] of [[gate[0],-14.6],[gate[1],-9]] as const)f.box(P,u-.08,u,0,v2-.55,o,-.35,'b');f.box(P,gate[0],gate[1],v2-.62,v2-.55,-9,-.3,'');flat(b,paint('render',0x9c9078),[f.at(gate[0],0,0),f.at(gate[1],0,0),f.at(gate[1],0,-22),f.at(gate[0],0,-22)].map(p=>[p[0],p[2]] as const),.012)
 const house=houseOf(s.site).name.split(' ')[0].toUpperCase(),face=k.print.face('over the gate',1180,220,(c,w,h)=>{c.fillStyle='#1f2d63';c.fillRect(0,0,w,h);word(c,'GRAND PRIX DE PORT HERCULE',w/2,h*.20,h*.115,'#e9ebf2',sans,'600',.10);word(c,'MONACO',w/2,h*.58,h*.50,'#fbfaf5',sans,'800',.04);for(const e of [.29,.71]){c.fillStyle='#d8344a';c.fillRect(w*e-16,h*.52,32,9);c.fillStyle='#f4f4f0';c.fillRect(w*e-16,h*.52+9,32,9)}for(const e of [.135,.865]){word(c,house,w*e,h*.44,h*.145,'#eef0f5',serif,'600',.08);c.strokeStyle='#eef0f5';c.lineWidth=3;c.beginPath();c.moveTo(w*e-46,h*.60);c.lineTo(w*e-14,h*.60);c.lineTo(w*e,h*.68);c.lineTo(w*e+14,h*.60);c.lineTo(w*e+46,h*.60);c.stroke()}})
 k.print.quad(f.at(gate[0]-.53,v2-.32,.40),f.at(gate[1]+.03,v2-.32,.40),f.at(gate[1]+.03,v2+.73,.40),f.at(gate[0]-.53,v2+.73,.40),face)
 {const side=k.print.face('beside the gate',110,560,(c,w,h)=>{c.fillStyle='#1f2d63';c.fillRect(0,0,w,h);const L='#dfe3ee';c.strokeStyle=c.fillStyle=L;c.lineWidth=2.5;for(const [y,n] of [[.16,0],[.37,1],[.58,2],[.80,0]] as const){if(n===0){c.beginPath();c.moveTo(w*.40,h*y-22);c.lineTo(w*.66,h*y-9);c.lineTo(w*.40,h*y+4);c.fill();c.fillRect(w*.37,h*y-24,3,42);word(c,house,w/2,h*y+30,14,L,sans,'600',.06)}else if(n===1){c.beginPath();c.moveTo(w/2,h*y-24);c.lineTo(w/2+24,h*y);c.lineTo(w/2,h*y+24);c.lineTo(w/2-24,h*y);c.closePath();c.stroke();word(c,'PH',w/2,h*y+1,17,L,serif,'600',.02)}else{word(c,'GERVASI',w/2,h*y,19,L,serif,'600',.04);c.fillRect(w*.2,h*y+16,w*.6,2)}}});for(const u of gate)k.print.quad(f.at(u-.53,.35,.352),f.at(u+.03,.35,.352),f.at(u+.03,v2-.36,.352),f.at(u-.53,v2-.36,.352),side)}
 if(!low)for(let i=0;i<6;i++)lamp(s.root,...f.at(gate[0]+.4+(i%2)*(gate[1]-gate[0]-.9),v2-.66,-1.2-floor(i/2)*2.6),.5,.05,.18)
 // Down its one side gold cloth in folds: from the ring one sees nothing else in there (0059), and he who comes in rides along it. Over the tables on
 // the right two chandeliers from the hire firm.
 {const q=f.turned(gate[0]+.02,0,-7.5,PI/2);curtain(k,q,-7.0,7.0,.03,v2-.60,.05,paint('canvas',0xdcc8a0),.8)}
 // Behind the cloth the caterers work under the same floor, and the riders wait beside them: beams of aluminium with purlins across, tubes
 // clamped to them, the supply along one of them, tables with crates of glasses.
 {const A=paint('zinc',0xb4b8b9),o0=-10.55,o1=-19.9,lamps:[number,number,number][]=[[4.1,v2-.50,-12.2],[4.0,v2-.50,-16.9],[9.5,v2-.50,-12.9],[9.9,v2-.50,-17.2],[14.6,v2-.50,-12.7],[14.2,v2-.50,-17.0],[19.4,v2-.50,-13.0]]
  for(let u=.3;u<W+.2;u+=low?5.2:2.6){f.box(A,u-.05,u+.05,v2-.44,v2-.20,o1,o0,'t');if(!low){f.box(A,u-.085,u+.085,v2-.455,v2-.43,o1,o0,'');f.box(A,u-.085,u+.085,v2-.225,v2-.20,o1,o0,'t')}}
  for(let o=o0-.5;o>o1;o-=low?4.6:1.55)f.box(paint('timber',0x9c8763),.2,W+.2,v2-.255,v2-.20,o-.045,o+.045,'t')
  for(const [u,v,o] of lamps)lamp(s.root,...f.at(u,v,o),1.25,.05,.11);if(!low){const K=paint('fibre',0x17191b);b.pipe(K,Array.from({length:19},(_,i)=>f.at(1.8+i*1.02,v2-.47-(i%2?.055:0),-14.8+.04*(i%3))),.013,4);for(const [u,,o] of lamps)b.pipe(K,[f.at(u+.5,v2-.47,o),f.at(u+.55,v2-.50,(o-14.8)/2),f.at(u+.6,v2-.47,-14.8)],.008,3)}
  for(const [u,o,l] of [[10.3,-13.4,2.4],[13.4,-12.1,1.9],[17.3,-13.9,2.4]] as const){const L=paint('sheet',0xe6e3da),D=paint('zinc',0x8f9698);f.box(L,u-l/2,u+l/2,1.075,1.105,o-.36,o+.36,'');for(const x of [-l/2+.18,l/2-.18])for(const z of [-.3,.3])b.bar(D,f.at(u+x,.35,o+z),f.at(u+x*.86,1.075,o+z*.5),.028,.028)}
  for(const [u,o,t] of [[8.3,-13.1,.3],[11.2,-14.3,2.9],[14.9,-13.2,3.6],[18.2,-12.6,.6],[16.4,-15.4,2.2]] as const)k.person(...f.at(u,.35,o),false,f.yaw+t,'waiter')
  if(s.night)workLight(s,{us:[.35,1.6,2.8,4.1,5.4,6.6,6.76,...Array.from({length:low?8:22},(_,i)=>6.9+(W-7)*(i+1)/(low?8:22))],lift:u=>u<6.7?-.33:0,share:(u,i)=>(u<6.7&&i>9&&i<17?0:1)*(/* it dies away toward the open air */i<4?[0,.22,.55,.85][i]:1)*(u<.5?0:u<2?.55:1),lamps,hue:[1,.85,.66],point:(u,v,o)=>f.at(u,v,o),
   path:[...Array.from({length:11},(_,i)=>[.362,-20.6+i*1.008,'up'] as const),...Array.from({length:6},(_,i)=>[.37+i*.602,-10.53,'out'] as const),...Array.from({length:10},(_,i)=>[v2-.208,-10.55-i*1.03,'down'] as const)]})}
 if(s.night)for(const [u,o,y] of [[9.7,-3.4,7.72],[11.6,-3.2,7.42],[13.3,-3.5,7.22]] as const)chandelier(k,s,f,u,o,y+v2*0,u<10?.72:.95)
 // Stair to the quay with its red carpet between white cloth.
 const g=f.turned(W+7.4,0,-(d-2)/2,PI/2);stairs(k,g.at(3.0,0,1.2),g.at(9.0,v2,1.2),1.7,paint('canvas',carpet));for(const o of [.25,2.15]){const q=[g.at(2.9,.02,o),g.at(9.1,.02,o),g.at(9.1,v2+1,o),g.at(2.9,1.05,o)] as const;b.leaf(pvc(),q[0],q[1],q[2],q[3])}
}
// ---------------------------------------------------------------- over the road
// Red cloth in front of each step, white cloth looped along its top.
function draped(k:Work,f:Face,u0:number,u1:number,v:number,o:number,h:number){
 const {b,low}=k,R=paint('canvas',red),W=paint('canvas',0xefece6),n=max(1,round((u1-u0)/5.1)),m=low?4:12
 curtain(k,f,u0,u1,v,v+h,o,R,.8);for(let i=0;i<n;i++){const a=u0+(u1-u0)*i/n,w=(u1-u0)/n,dip=(.30+.12*lot([i,o,v]))*(h>.8?1:.8),y=(t:number,k_:number)=>v+h+.02-k_*(.13+dip*sin(PI*t));for(let j=0;j<m;j++){const p=j/m,q=(j+1)/m;for(const [k0,k1,t,z] of [[0,.55,1,.05],[.55,1,.86,.085]] as const)washed(b,grey(t),()=>b.leaf(W,f.at(a+w*p,y(p,k1),o+z),f.at(a+w*q,y(q,k1),o+z),f.at(a+w*q,y(q,k0),o+.03),f.at(a+w*p,y(p,k0),o+.03)))}}
}
function patrons(k:Work,s:Stage,lens:Lens[],green:Green){
 const {b,low}=k,{f,L,yaw}=facing(b,[20.6,-9.6],[39.4,43.4],up),d=16.5,T=paint('canvas',0x84141d),n=11,base=.62,step=1.12 // three steps, a metre and more from one to the next: from the sand one sees the red front of each
 deck(k,f,{u0:.1,u1:L-.1,d:d-.3,h:base,legs:false,top:T,o:-.1})
 const roof=hall(k,f,{u0:0,u1:L,d,v:0,h:4.9,rise:2.4,bay:L/n,roof:'along',/* its end towards the big stand is closed with white cloth, and by day the seams of the bays are dark lines on the roof (0183) */sides:'owwo',seam:[0x59636a,.13],cloth:0xe2e5ea,wall:0xe6e4e0,post:paint('steel',0xf0f0ec),hem:.42,gable:'w'});if(s.night||s.evening)redRoof(s,f,L,d,roof,L/n)
 // Three steps, each with its red front.
 for(const [i,o] of [[1,-5.4],[2,-10.6]] as const){const h=base+step*i;f.box(T,.3,L-.3,base,h,-d+.3,o,'kb');draped(k,f,.4,L-.4,h-.12,o+.05,.96)}
 for(let i=0;i<3;i++){const g=[[.4,L*.243],[L*.255,L*.80],[L*.812,L-.4]][i];draped(k,f,g[0],g[1],.06,.02,1.40)}
 // White cloth cut out in the shape of a heart on both sides of the way in, as every year.
 const heart=k.print.face('heart of white cloth',150,190,(c,w,h)=>{c.fillStyle='#a5121f';c.fillRect(0,0,w,h);c.fillStyle='#ebe7df';c.beginPath();c.moveTo(6,0);c.lineTo(w-6,0);c.lineTo(w-26,h);c.lineTo(26,h);c.closePath();c.fill();c.fillStyle='#a5121f';c.beginPath();c.moveTo(w/2,h*.80);c.bezierCurveTo(w*.12,h*.45,w*.24,h*.12,w/2,h*.34);c.bezierCurveTo(w*.76,h*.12,w*.88,h*.45,w/2,h*.80);c.fill()});for(const u of [L*.243-.9,L*.255+.9])k.print.quad(f.at(u-.5,.10,.13),f.at(u+.5,.10,.13),f.at(u+.5,1.24,.13),f.at(u-.5,1.24,.13),heart)
 for(let i=0;i<3;i++)dining(k,f,{u0:.6,u1:L-.6,o0:-.6-i*5.2,o1:-5.0-i*5.2,v:base+step*i,rows:2,w:2.0,gap:.8,full:s.night||s.evening?.9:.5,seed:301+i,stand:s.night||s.evening?.06:.03,waiters:3,red:0xa81733})
 curtain(k,f.turned(L/2,0,-d+.4,0),-L/2+.2,L/2-.2,.2,4.8,0,paint('canvas',0xc9b8ae),1.5)
 // Crossed cables in some of the bays, and palms in tubs at the back.
 for(const i of [0,1,4,6,9,10])for(const e of [0,1])b.pipe(paint('zinc',0xd0d4d5),[f.at(L*(i+e)/n,.9,-.06),f.at(L*(i+1-e)/n,4.8,-.06)],.016,3)
 for(const [t,h] of [[.07,1.5],[.17,1.9],[.31,1.4],[.44,1.75],[.62,1.6],[.71,2.0],[.93,1.5]] as const){const p=f.at(L*t+.5*(lot([1,t*99,4])-.5),base+2*step,-d+1.3+.4*(lot([2,t*99,4])-.5));b.turn(paint('fibre',0x1f2226),p[0],p[2],[[.17,p[1]],[.23,p[1]+.42],[.20,p[1]+.40],[0,p[1]+.38]],low?6:10);green.fan(p[0],p[1]+.40+h*.12,p[2],h*.78,8)}
 // Lamps on short towers along the rail of the wall.
 for(let i=0;i<5;i++){const p=f.at(L*(i+.55)/5.2,0,1.6);truss(k,[p[0],up,p[2]],[p[0],up+7.0,p[2]],.36);b.slab(paint('zinc',0xa4a9aa),p[0],up+.06,p[2],1.4,.1,1.4,'b');b.slab(paint('sheet',0xe5e6e3),p[0]-.5*cos(yaw),up+.45,p[2]+.5*sin(yaw),.7,.8,.7,'b');ledHead(k,lens,p[0],up+6.95,p[2],{yaw,w:2.6+.3*(i%2),seed:70+i*5,covers:2+i%2})}
}
// The scaffold in the corner over the gate, its foot closed in black.
function cornerStand(k:Work){
 const at=(x:number,z:number,yaw:number,w:number,rows:number,seed:number)=>scaffoldStand(k,{x,z,y:up,yaw,w,rows,first:1.0,up:.4,back:.82,seat:(u,j)=>lot([u,j,seed])<.05?0xd8cf9e:0xe0d6a8,full:.94,packed:true,seed,skirt:0x17191c,aisles:[0]})
 at(42.2,53.2,-PI/2-.17,11.5,9,71);at(41.0,65.8,-PI/2-.55,9.5,9,73)
 // Beside it a block wrapped in black cloth with a rail on top, for those who have brought no ticket for a seat; a marquee of the caterer with red
 // walls; and at the rail of the road the orange legs of a camera that nobody has claimed (0059).
 const {b,low}=k,f=new Face(b,39.6,up,74.2,-PI/2-.62),C=paint('canvas',0x14161a),T=paint('zinc',0xb4babd);f.box(C,-3.6,3.4,0,2.55,-4.2,0,'b');f.box(C,3.4,6.2,0,3.7,-4.4,-1.1,'b');f.box(paint('timber',0x6d604c),-3.6,3.4,2.55,2.62,-4.2,.04,'')
 pickets(k,f,-3.6,3.4,2.62,-.04,1.08,T,2.4);for(let u=-3.2;u<3.1;u+=.52+.5*lot([round(u*9),4,1]))k.person(...f.at(u,2.62,-.5-.5*lot([round(u*9),4,2])),lot([round(u*9),4,3])<.35,f.yaw+.8*(lot([round(u*9),4,4])-.5));if(!low)for(let u=-3;u<3;u+=.62)if(lot([round(u*7),5,1])<.6)k.person(...f.at(u,2.62,-1.9-.6*lot([round(u*7),5,2])),false,f.yaw+1.2*(lot([round(u*7),5,3])-.5))
 pagoda(k,f,{u:8.9,o:-1.2,s:5,h:2.4,rise:2.3,walls:'lkr',cloth:0xf2f0ea,wall:0xb3202a})
 const O=paint('timber',0xd8631e);for(const [x,z,a] of [[38.7,63.4,.4]] as const){for(let i=0;i<3;i++){const q=a+i*2.094;b.pipe(O,[[x+.62*sin(q),up,z+.62*cos(q)],[x,up+1.75,z]],.03,5)}b.slab(paint('fibre',0x17191c),x,up+1.92,z,.42,.30,.30,'')}
 for(let z=61.5;z<80;z+=.55+1.5*lot([round(z*7),6,1]))k.person(38.55+.5*lot([round(z*7),6,2]),up+.02,z,false,-PI/2+.8*(lot([round(z*7),6,3])-.5))
}
// Two small tents on the deck over the corner of the Rascasse.
function lookout(k:Work){const f=new Face(k.b,12.4,up,-21.6,.35);deck(k,f,{u0:-5.4,u1:5.4,d:5.6,h:.3,o:.2,legs:false,skirt:navy});for(const u of [-2.6,2.6])pagoda(k,f,{u,s:5.1,v:.3,h:2.5,rise:2.4,walls:'k'});f.box(paint('canvas',navy),-5.3,5.3,.3,1.35,.12,.18,'b');const face=k.print.face('lookout',1024,100,(c,w,h)=>{c.fillStyle='#18243c';c.fillRect(0,0,w,h);c.fillStyle='#f2efe6';c.textAlign='center';c.textBaseline='middle';c.font='700 62px "Barlow Condensed",sans-serif';c.letterSpacing='8px';for(const x of [.2,.8])c.fillText('MONACO',w*x,h*.54)});k.print.quad(f.at(-5.2,.42,.2),f.at(5.2,.42,.2),f.at(5.2,1.3,.2),f.at(-5.2,1.3,.2),face);dining(k,f,{u0:-4.8,u1:4.8,o0:-.6,o1:-4.6,v:.3,rows:2,w:1.6,gap:.8,full:.75,seed:401,stand:.1})}
// The restaurant at the bend of the road: arches with awnings under a roof of tiles.
function bend(k:Work,s:Stage){
 const {b,low}=k,f=new Face(b,-1,0,-39.4,.06),W=17,R=paint('render',0xd9b28c),S=paint('render',0xead9bf),T=[paint('render',0xa0664a),paint('render',0x985f45),paint('render',0xa96f53)],h=4.3
 f.box(R,-W,W,0,h,-12,0,'bt');f.box(S,-W-.1,W+.1,h-.45,h-.1,0,.14,'k')
 for(let i=0;i<9;i++){const u=-W+2.2+i*(2*W-4.4)/8;f.sheet(paint('glass',0x3b2c22),u-1.25,.1,u+1.25,2.2,.02);f.fan(u,2.2,1.25,{frame:dark(),stone:S,out:.02,wide:.28,rise:.62,n:low?6:12,bars:3});if(!low)lamp(s.root,...f.at(u,2.75,.35),.5,.10,.10);if(i%2)continue;const q=paint('canvas',0x2a2c30);b.leaf(q,f.at(u-1.5,2.45,1.6),f.at(u+1.5,2.45,1.6),f.at(u+1.5,3.1,.05),f.at(u-1.5,3.1,.05))}
 courses(b,T,f.at(-W-.7,h-.05,.9),f.at(W+.7,h-.05,.9),f.at(W-1,h+2.3,-6),f.at(-W+1,h+2.3,-6),low?.8:.27);courses(b,T,f.at(W+.7,h-.05,-12.7),f.at(-W-.7,h-.05,-12.7),f.at(-W+1,h+2.3,-6),f.at(W-1,h+2.3,-6),low?.8:.27);for(const e of [-1,1])b.tri(T[0],...(e>0?[f.at(W+.7,h-.05,.9),f.at(W+.7,h-.05,-12.7),f.at(W-1,h+2.3,-6)]:[f.at(-W-.7,h-.05,-12.7),f.at(-W-.7,h-.05,.9),f.at(-W+1,h+2.3,-6)]) as [P3,P3,P3])
 // Half of the roof is a flat one with a skylight and two plant rooms on it.
 f.box(S,-W+.6,-1.6,h+.2,h+1.75,-11.4,-1.2,'k');f.sheet(paint('zinc',0xd6d8d6),-W+.9,h+1.0,-1.9,h+1.5,-1.18);for(let i=0;i<4;i++)for(let j=0;j<3;j++)f.box(paint('glass',0x8fa6ad),-11.2+i*1.9,-9.5+i*1.9,h+1.75,h+1.86,-9.4+j*2.3,-7.4+j*2.3,'kb');f.box(paint('zinc',0xe6e6e2),-15.9,-13.4,h+1.75,h+3.1,-9.6,-3.2,'b')
 const board=(c:CanvasRenderingContext2D,w:number,h_:number)=>{c.fillStyle='#1d4e9e';c.fillRect(0,0,w,h_);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='600 66px "Barlow Condensed",sans-serif';c.letterSpacing='9px';c.fillText('RESTAURANT',w/2,h_*.54)},plate=[f.at(-3.6,h+.15,1.0),f.at(3.6,h+.15,1.0),f.at(3.6,h+1.2,1.0),f.at(-3.6,h+1.2,1.0)] as const
 if(s.night||s.evening)litSign(s,plate,760,110,board,s.night?1.15:.8);else k.print.quad(...plate,k.print.face('restaurant',760,110,board));f.box(dark(),-3.7,3.7,h+.05,h+1.3,.86,.98,'f')
 // At night the pillars between the arches stand in amber light from the ground (0061), some of the lamps are out.
 if(s.night)uplit(s,[1,2,4,5,7].map(i=>{const u=-W+2.2+(i-.5)*(2*W-4.4)/8;return {at:(e:number,v:number)=>f.at(u-.46+.92*e,.12+v,.05),h:3.5,share:.62+.34*lot([i,61,3])}}),[1,.29,.07])
 for(let i=0;i<6;i++)parasol(k,...f.at(-13+i*5.1,0,4.2),1.7,2.75,0xeceae4,i+80);dining(k,f,{u0:-15,u1:15,o0:5.6,o1:1.6,rows:2,w:1.2,gap:1.5,full:.6,seed:421,stand:.05,cloth:0xdedad0})
}
// The jury and the cameras, on a scaffold wrapped in navy.
function jury(k:Work,s:Stage,lens:Lens[]){
 const {b}=k,f=new Face(b,-2.6,0,-19.2,.05);deck(k,f,{u0:-2.0,u1:2.0,d:3.2,h:2.6,skirt:navy,top:paint('timber',0x9a8a6c)});handrail(k,[f.at(-1.95,2.6,-.05),f.at(1.95,2.6,-.05),f.at(1.95,2.6,-3.1)],1.05,steel(),1.3);const face=k.print.face('jury',420,190,(c,w,h)=>{c.fillStyle='#18243c';c.fillRect(0,0,w,h);letter(c,houseOf(s.site),w,h,.5,.5)});k.print.quad(f.at(-1.9,.5,.12),f.at(1.9,.5,.12),f.at(1.9,2.2,.12),f.at(-1.9,2.2,.12),face)
 parasol(k,...f.at(.7,2.6,-1.6),1.3,2.3,0xf3f2ec,3);k.person(...f.at(-.8,2.6,-.7),false,.1);k.person(...f.at(.6,2.6,-.9),false,-.2);k.person(...f.at(1.3,2.6,-1.6),false,.3)
 // A beam over the road behind it, with lamps for this end.
 for(const [x,z] of [[-4.6,-23],[13.5,-27.5]] as const)tower(k,x,x>0?up:0,z,x>0?4.6:8.1,{s:.4});truss(k,[-5.6,7.9,-22.8],[14.4,7.9,-27.7],.42);for(let i=0;i<3;i++)ledHead(k,lens,-2+i*6.4,7.68,-23.68-i*1.6,{yaw:.24,w:2.2,n:2,beam:false,covers:1,seed:120+i*3})
}
// ---------------------------------------------------------------- the harbour
const piers=[{x0:-57,x1:-50,z0:-34,z1:26,m:0},{x0:-57,x1:-53,z0:28,z1:41,m:1},{x0:-86.5,x1:-83.5,z0:-34,z1:42,m:1}] as const
function pontoons(k:Work){
 const {b,low}=k,C=concrete(),T=paint('timber',0x8d7a62),P=paint('zinc',0x8b9294),long=(a:Corner,c:Corner,w:number,m:typeof C)=>{const {f,L}=facing(b,a,c),n=max(1,round(L/6));for(let i=0;i<n;i++)f.box(m,L*i/n+.03,L*(i+1)/n-.03,-.95,-.42,-w/2,w/2,'b');for(let i=0;i<=n;i+=low?2:1)for(const e of [-1,1])b.pipe(P,[f.at(L*i/n,-2,e*(w/2+.12)),f.at(L*i/n,.55,e*(w/2+.12))],.11,low?5:7,.11,true);for(let i=0;i<n;i+=2){f.box(paint('steel',0xe9e9e4),L*(i+.4)/n-.12,L*(i+.4)/n+.12,-.42,.5,-.12,.12,'b')}}
 for(const {x0,x1,z0,z1,m} of piers)long([(x0+x1)/2,z0],[(x0+x1)/2,z1],x1-x0,m?T:C)
 // The pier in the middle of the harbour stands on the ground: a wall of concrete with a pale cap, dark and green where the water works at it, a head across its end.
 const foot=paint('concrete',0x55594c),cap=paint('concrete',0xc9c3b6),fixed=(a:Corner,c:Corner,w:number)=>{const {f,L}=facing(b,a,c);f.box(C,0,L,-2.6,-.10,-w/2,w/2,'b');f.box(cap,-.05,L+.05,-.10,.10,-w/2-.07,w/2+.07,'');for(const e of [-1,1])f.box(foot,.02,L-.02,-1.6,-.72-.05*e,e*w/2-.04,e*w/2+.04,'b');for(const u of [0,L])f.box(foot,u-.04,u+.04,-1.6,-.74,-w/2,w/2,'b')
  for(let u=4,i=0;u<L-2;u+=low?16:8,i++)for(const e of [-1,1]){b.pipe(P,[f.at(u,.10,e*(w/2-.35)),f.at(u,.46,e*(w/2-.35))],.12,low?5:8,.15,true);if(!low)for(const v of [-.35,-.62])b.pipe(paint('fibre',0x24272a),[f.at(u+2.2-.34,v,e*(w/2+.12)),f.at(u+2.2+.34,v,e*(w/2+.12))],.16,7,.16,true);if((i+(e>0?1:0))%2)f.box(paint('steel',0xe4e5e0),u+3.0,u+3.26,.10,1.12,e*(w/2-.55)-.13,e*(w/2-.55)+.13,'b')}}
 fixed([-121,-37.5],[-121,41],7.2);fixed([-146.5,46],[-99.5,46],12.6)
 long([-26,62],[-31,122],2.6,T);long([-30.6,122.8],[-37.8,181],5.6,C);long([-73,61],[-79,112],3,C);long([-79,113],[-86,190],8,C)
}
export function fleet():Berth[]{
 const small=[0,1,2,0,1,2,4],mid=[2,3,4,3,6],o=(seed:number,kinds=small,size:readonly [number,number]=[.86,1.12])=>({kinds,seed,size})
 return [
  ...moor([-50,-33],[-50,25],1,o(3)),...moor([-57,-33],[-57,40],-1,o(5,[1,2,2,4,3])),...moor([-53,29],[-53,40],1,o(6)),
  ...moor([-83.5,-33],[-83.5,41],1,o(7,mid)),...moor([-86.5,-33],[-86.5,41],-1,o(8,mid)),
  ...moor([-24.7,62],[-29.7,121],1,o(9,[0,1,1,2,0])),...moor([-27.3,62],[-32.3,121],-1,o(11,small)),
  ...moor([-27.6,125],[-34.4,180],1,o(12,[0,1,0,1,2])),...moor([-33.7,124],[-40.7,180],-1,o(13,[2,3,6,4,3,6],[1,1.3])),
  ...moor([-71.5,61],[-77.5,111],1,o(14,mid)),...moor([-74.5,61],[-80.5,111],-1,o(15,mid)),
  ...moor([-83.5,113],[-90.5,190],-1,o(16,[5,7,8,7,5],[.8,1.25])),...moor([-120,150],[-210,60],-1,o(17,[5,5,7,8],[.8,1.4])),
  ...moor([-126.6,-35],[-126.6,28],-1,o(18,[5,7,8,7,6],[.75,1.1])),
  // The basins under the Condamine, where the people of the town keep theirs: on 0183 the water behind the screen is all white boats, and a wood of
  // masts stands over them. The quays are those of the survey.
  ...moor([-15.4,145],[-20.4,182],-1,o(21,[0,1,1,0,2])),...moor([-72.2,115],[-79.2,174],1,o(22,[2,3,6,4,2,6])),
  ...moor([-21.8,208],[-31,282],-1,o(23,[2,6,3,1,6,2,4])),...moor([-37.9,206],[-46,261],1,o(24,[1,2,0,2,6])),...moor([-43.6,205],[-52.2,260.5],-1,o(25,[2,6,2,3,6,4])),
  ...moor([-84.1,204],[-92,259.5],1,o(26,[6,3,2,6,4])),...moor([-92.8,194],[-102.6,258],-1,o(27,[7,5,8,7,3],[.8,1.2])),
  ...moor([-8.4,306],[-13.9,325],-1,o(28,[3,6,2,4])),...moor([-14.2,326],[-20.9,343],-1,o(29,[6,3,6,2])),...moor([-21.4,344],[-30.4,361],-1,o(30,[3,6,7])),...moor([-31,363],[-48.4,388.5],-1,o(31,[6,7,3,6,8])),...moor([-49.2,390],[-64.6,405.4],-1,o(32,[7,6,3,8])),
  // One lies along the quay in front of the stand, as every year.
  {x:-12.2,z:46,yaw:-2.86,kind:3,size:1.12}
 ]
}
// The show's village on the quay between the ring and the pool: white points over plum, navy and red walls, a few parasols, and whoever is on the way
// from one to the next (0183, behind the flags).
function village(k:Work){
 const {b,low}=k,dyes=[0x5c3a6e,0xe3e4e2,0x26304f,0xe3e4e2,0xb3202a,0x5c3a6e,0xd8d6cf],row=(a:Corner,c:Corner,s0:number,seed:number)=>{const {f,L}=facing(b,a,c);let u=0,i=0;while(u<L-s0){const r=(j:number)=>lot([seed,i,j]),w=s0*(r(1)<.3?.8:1),c_=dyes[floor(r(2)*dyes.length)];if(r(3)<.86)pagoda(k,f,{u:u+w/2,o:-.5*r(4),s:w,h:2.35+.15*r(5),rise:1.9+.7*r(6),walls:r(7)<.6?'lkr':'k',wall:c_,cloth:r(8)<.85?undefined:0xe9e4d6});if(r(9)<.5)parasol(k,...f.at(u+w+.5,0,1.8+1.4*r(10)),1.4,2.5,r(11)<.5?0xf0eee6:0xc9c2b2,seed*10+i);u+=w+.35+2.6*r(12)**2;i++}}
 // They stand on the red carpet along the water; the sand of the second ring begins behind them.
 row([-2.5,86],[-8.8,139],4.8,71)
 for(let i=0;i<(low?26:84);i++){const r=(j:number)=>lot([i,j,75]),z=84+66*r(1),x=-.6-(z-84)*.095+(r(2)<.6?1.0+1.6*r(3):-5.2+1.6*r(3));k.person(x+(r(2)<.6?0:.2),0,z,false,6.283*r(4))}
}
// What is on its way in the harbour: a tender that comes in between the piers, the ferry from quay to quay, and a boat that looks for its berth.
export const traffic=(low:boolean):Course[]=>([
 {kind:1,way:[[-545,152,6],[-440,152,5],[-370,124,4],[-290,78,3.2],[-210,68,2.2],[-160,66,1.8],[-124,65,1.7],[-92,61,1.5],[-62,56,1.2],[-38,54,.5],[-31,51,.35],[-37,48,.6],[-66,49,1.4],[-92,55,1.7],[-124,58,1.8],[-160,58,2],[-210,57,2.4],[-290,66,3.4],[-370,112,4.2],[-440,140,5],[-545,138,6]],at:.36},
 {kind:'ferry',way:[[-262,-14,.06],[-265,8,1.2],[-263,60,2.6],[-257,240,2.6],[-251,318,.6],[-246,326,.06],[-241,318,.6],[-248,240,2.6],[-254,60,2.6],[-257,8,1.2]],at:.22},
 {kind:3,way:[[-190,335,1.6],[-155,255,1.5],[-176,186,1.7],[-245,140,2.4],[-330,130,2.6],[-376,176,2.4],[-380,250,2.4],[-310,328,2]],at:.18}
] as Course[]).slice(0,low?2:3)
// ---------------------------------------------------------------- everything
const marks=(s:Stage)=>{
 const h=houseOf(s.site),plain=(c:CanvasRenderingContext2D,w:number,q:number,p=h.paper)=>{c.fillStyle=p;c.fillRect(0,0,w,q)}
 // A burgee: the pennant of a yacht club, the figure of the house.
 const burgee=(c:CanvasRenderingContext2D,x:number,y:number,r:number,ink:string,hole:string)=>{c.fillStyle=ink;c.beginPath();c.moveTo(x-r*1.5,y-r);c.lineTo(x+r*1.6,y);c.lineTo(x-r*1.5,y+r);c.closePath();c.fill();c.fillStyle=hole;c.beginPath();c.arc(x-r*.55,y,r*.36,0,7);c.fill()}
 const word=(c:CanvasRenderingContext2D,t:string,x:number,y:number,big:number,ink:string,face='700',air=.12)=>{c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.font=`${face} ${round(big)}px "Barlow Condensed",sans-serif`;c.letterSpacing=(big*air).toFixed(1)+'px';c.fillText(t,x,y);c.letterSpacing='0px'}
 // The boards are screens, and all of them change at once. While the sun is up they run white with red (0058); after sunset violet, with a
 // stripe of coral and a piece of a dial (0059).
 if(s.night){
  const V='#4d477f',lean=(q_:number)=>q_*.34,band=(c:CanvasRenderingContext2D,q:number,x:number,wide:number,ink:string)=>{const e=lean(q);c.fillStyle=ink;c.beginPath();c.moveTo(x+e,0);c.lineTo(x+wide+e,0);c.lineTo(x+wide-e,q);c.lineTo(x-e,q);c.closePath();c.fill()}
  const slanted=(c:CanvasRenderingContext2D,t:string,x:number,y:number,big:number,ink:string)=>{c.save();c.translate(x,y);c.transform(1,0,-.16,1,0,0);word(c,t,0,0,big,ink,'700',.03);c.restore()}
  const dial=(c:CanvasRenderingContext2D,x:number,y:number,r:number)=>{c.fillStyle='#d9dcea';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.lineWidth=r*.035;c.strokeStyle='#8f97c4';c.beginPath();c.arc(x,y,r*.96,0,7);c.stroke();c.fillStyle='#2b2f55';c.textAlign='center';c.textBaseline='middle';c.font=`600 ${round(r*.21)}px "Playfair Display",Georgia,serif`;'XII I II III IV V VI VII VIII IX X XI'.split(' ').forEach((t,i)=>{const a=i*PI/6;c.save();c.translate(x+r*.76*sin(a),y-r*.76*cos(a));c.rotate(a);c.fillText(t,0,0);c.restore()});c.strokeStyle='#2f7f8c';c.lineCap='round';for(const [a,l,b] of [[.92,.46,.05],[2.55,.64,.035]] as const){c.lineWidth=r*b;c.beginPath();c.moveTo(x,y);c.lineTo(x+r*l*sin(a),y-r*l*cos(a));c.stroke()}}
  const cut=(c:CanvasRenderingContext2D,w:number,q:number,draw:()=>void)=>{c.save();c.beginPath();c.rect(0,0,w,q);c.clip();plain(c,w,q,V);draw();c.restore()}
  return [
   {w:7.7,draw:(c,w,q)=>cut(c,w,q,()=>{slanted(c,h.name.split(' ')[0].toUpperCase(),w*.5,q*.53,q*.74,'#eceaf4')})},
   {w:3.84,draw:(c,w,q)=>cut(c,w,q,()=>{burgee(c,w*.44,q*.5,q*.27,'#e6eef2',V)})},
   {w:5.76,draw:(c,w,q)=>cut(c,w,q,()=>{band(c,q,w*.20,q*.44,'#cf5f73');band(c,q,w*.20+q*.44,q*.10,'#7a4a92');slanted(c,'MONACO',w*.66,q*.52,q*.60,'#eceaf4')})},
   {w:3.84,draw:(c,w,q)=>cut(c,w,q,()=>{band(c,q,w*.16,q*.34,'#cf5f73');band(c,q,w*.40,q*3.2,'#5f6fb4');band(c,q,w*.46,q*3.2,'#e4e7f0');dial(c,w*.80,q*.55,q*.92)})},
   {w:5.76,draw:(c,w,q)=>cut(c,w,q,()=>{burgee(c,w*.25,q*.5,q*.27,'#e6eef2',V);band(c,q,w*.62,q*.40,'#cf5f73');band(c,q,w*.62+q*.40,q*.10,'#7a4a92')})},
   {w:5.76,draw:(c,w,q)=>cut(c,w,q,()=>{dial(c,w*.10,q*.5,q*.95);band(c,q,w*.30,q*.12,'#e4e7f0');band(c,q,w*.34,q*.34,'#cf5f73');slanted(c,'PORT HERCULE',w*.70,q*.53,q*.40,'#eceaf4')})}
  ] satisfies import('./real/ribbon').Panel[]
 }
 return [
  {w:7.7,draw:(c,w,q)=>{plain(c,w,q);letter(c,h,w,q,.5,1)}},
  {w:3.84,draw:(c,w,q)=>{plain(c,w,q);burgee(c,w/2,q/2,q*.25,h.ink,h.paper)}},
  {w:5.76,draw:(c,w,q)=>{plain(c,w,q,'#1c2c49');word(c,'MONACO',w/2,q*.42,q*.5,'#f2efe6');word(c,'PORT HERCULE',w/2,q*.80,q*.19,'#c9cfda','500',.3)}},
  {w:3.84,draw:(c,w,q)=>{plain(c,w,q,'#efeeea');for(const x of [.26,.74]){c.fillStyle='#b5182a';c.beginPath();c.moveTo(w*x,q*.16);c.lineTo(w*x+q*.24,q*.5);c.lineTo(w*x,q*.84);c.lineTo(w*x-q*.24,q*.5);c.fill()}}},
  {w:5.76,draw:(c,w,q)=>{plain(c,w,q,'#efeeea');word(c,'MONACO',w/2,q*.53,q*.52,'#b5182a')}},
  {w:5.76,draw:(c,w,q)=>{plain(c,w,q,'#f4f3f0');word(c,h.name.split(' ')[0],w/2,q*.53,q*.46,'#1c2c49')}}
 ] satisfies import('./real/ribbon').Panel[]
}
// The three building sites of the upper town on 0183.
const sites:TowerCrane[]=[
 {x:95.3,z:617,foot:50,top:131,mast:0xa8392f,jib:[0xa8392f],long:44,yaw:.55,swing:.75,round:410,at:1.9},
 {x:39.7,z:590,foot:40,top:125,mast:0xc49a34,jib:[0xc49a34],long:48,yaw:-1.42,swing:.42,round:560,at:4.4},
 {x:-98.9,z:584,foot:42,top:115.5,mast:0x3d6b9c,jib:[0xb03a33,0xe4e1da],long:46,yaw:2.05,swing:.62,round:330,at:.4}]
function* whole(asked:Stage){
 const s=atHome(asked,6),green=garden(6,s.low,61)
 const lids:Lid[]=[{x:16.5,z:72.5,w:21.6,d:22,y:6.2},{x:-18.5,z:-20,w:19.2,d:14.4,yaw:.44,y:6.2},{x:38,z:12,w:54,d:16.6,yaw:1.91,y:up+4.2},{x:-21,z:8,w:30,d:5.2,yaw:1.96,y:3.9}],open=under(lids),lens:Lens[]=[]
 const base=yard(s,1,open);ground(base.k,s);arcade(base.k,s);base.end();yield
 const road=yard(s,2,open);if(s.night||s.evening)wallStand(road.k,s);else{terraces(road.k,green);crowd(road.k,s)}names(road.k);const o=outlineOf(s.floor,1.5);barrier(road.k,o.slice(7));street(road.k,s);road.end();yield
 const quay=yard(s,3,open);stand(quay.k,s);pagodas(quay.k,s,lens);const at=screen(quay.k,s,lens);const wind=flags(s,quay.k,poles(),{wind:.5,force:.86}),calm=flags(s,quay.k,banners(),{wind:.5,force:.34,pole:0xcfd0d6,own:{house:burgeeCloth(s)}});quay.end();yield
 const end=yard(s,4,open);house(end.k,s);jury(end.k,s,lens);lookout(end.k);end.end();yield
 const gate=yard(s,5,open);pavilion(gate.k,s);corner(gate.k,lens);gate.end();yield
 const high=yard(s,6,open);deckOver(high.k);patrons(high.k,s,lens,green);cornerStand(high.k);for(const [x,z,c,d] of [[24.4,-20.5,0x5f6b70,0x2c4a44],[27.6,-21.6,0x9aa2a5,0x9aa2a5],[31,-22.6,0xe4e5e2,0x27364f]] as const)truck(high.k,x,up,z,-.30,{c,cab:d});high.end();green.end(s.root);yield
 const side=yard(s,9,open),G:Put[]=[];if(today(asked))atWork(side.k,s,G);side.end();gear(s,G);yield
 const far=yard(s,7);bend(far.k,s);pontoons(far.k);village(far.k);palace(far.k,s);viaduct(far.k);crag(far.k);ostende(far.k);if(s.night){palaceLit(s);bankLit(s)}const ride=schooling(far.k,{x0:44,x1:62,z0:88,z1:132,y:up,sand:0xcdbf9f,edge:'white',poles:[[0x20407a,0xf0efe8],[0xb01c26,0xf0efe8]],seed:5});headOfPort(far.k,!!s.night);const lower=schooling(far.k,{x0:3.4,x1:28.4,z0:87,z1:130,y:.02,sand:0xd9c9a4,edge:'white',poles:[[0xb01c26,0xf0efe8],[0x20407a,0xf0efe8]],lane:23,seed:9});far.end();cars(s,parked(),0,0);herd(s.root,[...ride,...lower]);towerCranes(aside(s),sites,s.low);yield
 const ways=traffic(s.low),afloat=clear(fleet(),ways,1.6);boats(s,afloat,sea,{far:80});underway(s,ways,sea);if(s.night)townLamps(s.root,[...onBoard(afloat,sea),...bankLamps(),...quayLamps(),...sites.map((q,i)=>({at:[q.x,q.top+8,q.z] as [number,number,number],dye:[1,.14,.07] as const,size:.9,beat:1.9+.35*i}))],1,sea);lenses(s,lens,{spill:.30});yield
 const b=yard(s,8),f=s.floor,a=along(f,1.5,60),c=along(f,-24.2,-8),e=along(f,-1.5,-17),g=along(f,26.8,60);ribbon(s,b.k.b,f,{panels:marks(s),mud:'#8f8a80',led:s.night,glow:s.night?.80:s.evening?.45:.30,runs:[{from:a,to:c,show:[0,1,2,1]},{from:c,to:e,show:[2,0,1],start:0},{from:e,to:g,show:[4,3,5,3]},{from:g+6.0,to:g+26,show:[0,1,2]}]});b.end()
 const by=passers(s,'monaco'),air=aloft(s,'monaco')
 return {step:(q:ArrayLike<number>)=>{by(q[0]/120);air(q[0])},screens:[at],board:hallScreen({aspect:at.w/at.h,side:0,bright:asked.night?1.35:1.12,dark:'#1a2747',colour:'#b3202c',title:'Grand Prix de Monaco',crest:()=>{}}),seldom:(t:number)=>{wind(t/60);calm(t/60+7.3)},things:today(asked)?[{x:-4.1,z:-15.4,r:1.1,h:2.7},{x:-9.4,z:-12.55,r:1.6,h:2},{x:-12.6,z:-11.2,r:.7,h:1.7}]:[]}
}
// Tall lamps of the port with two flat heads.
function street(k:Work,s:Stage){const {b,low}=k,D=dark();for(const [x,z,a] of [[14.6,-12.2,.5],[21.8,3.2,.9],[29.6,24,1.2],[33.4,45.5,1.4],[-31.5,-20,0],[-16.5,26.8,2]] as const){b.pipe(D,[[x,0,z],[x,11.2,z]],.09,low?5:8,.06);b.turn(D,x,z,[[.2,0],[.2,.5],[.1,.6]],8);for(const e of [-1,1]){const X=x+e*1.15*sin(a),Z=z+e*1.15*cos(a);b.pipe(D,[[x,10.6,z],[X,11.15,Z]],.035,4);b.turn(D,X,Z,[[0,11.06],[.52,11.10],[.5,11.2],[.12,11.3],[0,11.32]],low?8:14);lamp(s.root,X,11.05,Z,.5,.02,.5)}}}
function corner(k:Work,lens:Lens[]){for(const [x,z,yaw,seed] of [[1.4,61.6,2.5,140],[30.4,58.2,-2.4,150]] as const){tower(k,x,0,z,11.4,{yaw,s:.62,stout:1.45});ledHead(k,lens,x,11.4,z,{yaw,seed})}}
// Who works here and what they have brought: television on the red carpet and on the upper deck, the crew behind the rail of the
// road, photographers in the corner by the way in, and behind the jury what no spectator is meant to see.
function atWork(k:Work,s:Stage,G:Put[]){
 const e=edge(s.floor),way=(x:number,z:number)=>along(s.floor,x,z),at=(x:number,z:number,by:number,turn=0)=>e.at(way(x,z),by,turn)
 tv(k,G,...at(-9.8,28,2.0,.35),3,{kind:'camera'});tv(k,G,...at(27.6,22,2.6,-.2),8,{kind:'camera',shade:true});tv(k,G,16.8,61.2,PI+.25,5,{kind:'tripod',y:3.62,alone:true});tv(k,G,...at(-.4,55.5,1.8,-.3),12,{kind:'tripod'})
 for(const [x,z] of [[-22.6,4],[-13.2,22.5],[24.4,8.2],[28.5,33.5],[8.4,60]] as const)mike(k,...at(x,z,-.55));for(const [x,z] of [[-16.8,14.5],[27.2,51],[8,-15.6]] as const)remote(k,...at(x,z,.12),1.02,x)
 clock(k,-4.1,-15.4,.12);watchTower(k,18.4,61.35,PI+.22,'GERVASI');palaceWall(k,-7.6,-17.4,.42)
 press(k,G,25.6,57.9,-2.5,3,4);steward(k,G,9.6,58.9,PI+.3,7);steward(k,G,-13.4,-14.2,.6,9)
 crewCorner(k,G,31.9,37.5,-1.9,6,{poles:[0xb01c26,0xf0efe8]});crewCorner(k,G,-2.6,47.5,PI/2+.2,14,{people:2,barrow:false})
 backstage(k,G,3.4,-25.3,.18,5);// Under the guests' floor behind the gate, along the cloth and between the tables.
 backstage(k,G,17.6,73.5,.04,9,{y:.35,power:false});for(const [kind,u,o,yaw,y,tint] of [['crate',9.6,-13.4,.2,1.105,0x3d5f8a],['crate',10.1,-13.35,.1,1.105,0x3d5f8a],['crate',10.1,-13.35,.25,1.36,0x9a9f9c],['crate',11.0,-13.5,-.1,1.105,0x9a9f9c],['crate',13.0,-12.1,.05,1.105,0x3d5f8a],['cooler',13.7,-12.0,.2,1.105,0],['crate',16.7,-13.9,1.6,1.105,0x9a9f9c],['crate',17.6,-13.95,.1,1.105,0x3d5f8a],['cooler',15.4,-11.3,.1,.35,0],['cooler',16.2,-11.35,-.2,.35,0],['carton',18.6,-11.3,.3,.35,0],['carton',18.65,-11.32,.7,.75,0],['carton',19.4,-11.4,-.2,.35,0],['trunk',20.3,-11.6,1.5,.35,0],['chair',8.0,-15.6,2.2,.35,0],['chair',12.3,-15.2,-.6,.35,0],['extinguisher',7.05,-10.9,.4,.35,0],['broom',7.2,-11.8,1.2,.35,0]] as const)G.push({kind,x:27.2-u,y,z:61.9-o,yaw,...(tint?{tint}:{}),...(kind==='broom'?{lean:[-.16,0] as const}:{})});
G.push({kind:'quad',x:8.4,z:-19.6,yaw:1.9},{kind:'barrow',x:6.1,z:-20.4,yaw:-.7},{kind:'golf',x:34.6,z:55.8,yaw:.25},{kind:'ambulance',x:10.6,z:-22.4,yaw:-2.9},{kind:'cone',x:11.6,z:-14.1,yaw:1},{kind:'cone',x:12.3,z:-17.4,yaw:2},{kind:'extinguisher',x:-.3,z:-18.9,yaw:.4},{kind:'broom',x:-24.9,z:-12.6,yaw:.8,lean:[-.16,0]},{kind:'can',x:33.1,z:41.2,yaw:2},{kind:'chair',x:23.2,z:58.6,yaw:-2.2},{kind:'chair',x:-14.2,z:-14.1,yaw:1.4})
 tap(G,22.1,-6.2,-2.1);for(const [x,z,yaw] of [[-5.9,58.4,2.3],[24.9,-10.4,-2.2]] as const)speaker(k,G,x,z,yaw)
 cable(k,[at(-9.8,28,2.3),at(-6.5,37,2.6),at(-3,48,2.4),[-1.4,60.2]].map(p=>[p[0],p[1]] as const),{seed:4,y:.02});cable(k,[[28.9,21.3],[30.6,30],[33.2,44],[31.4,57.6]],{seed:6,y:.01});cable(k,[[29.2,22],[31.0,31],[33.6,45],[31.8,57.6]],{seed:9,y:.01,hue:0x24303d});ramp(k,32.4,49.5,.25,3)
}
// The palace of the prince in painted board, a fence of other days: it waits outside the boards by the jury for the round it is
// built into. A front of three arches in sand yellow, windows with white frames, a grey tower with merlons at each end, not alike.
function palaceWall(k:Work,x:number,z:number,yaw:number){
 const {b,low}=k,f=new Face(b,x,0,z,yaw),wall=paint('render',0xe9c98d),pale=paint('render',0xf6ecd2),grey=paint('render',0xb7b1a2),dark=paint('steel',0x3a3f45),foot=paint('timber',0x6d5b47)
 f.box(wall,-1.32,1.32,.06,1.22,-.10,0,'');f.box(pale,-1.36,1.36,1.22,1.31,-.14,.05,'');f.box(pale,-1.32,1.32,.66,.71,0,.025,'');f.box(pale,-1.32,1.32,.06,.16,0,.02,'')
 for(let i=0;i<7;i++){const u=-1.10+i*.367;f.box(pale,u-.085,u+.085,.78,1.10,0,.014,'');f.box(dark,u-.055,u+.055,.81,1.07,.014,.018,'');if(!low&&i%3!==1)f.box(paint('timber',0x7f9a8c),u+.06,u+.105,.80,1.08,.012,.022,'')}
 for(let i=0;i<5;i++){const u=-.98+i*.49;f.box(dark,u-.13,u+.13,.16,.50,0,.006,'');for(let j=0;j<(low?1:5);j++){const a=PI*j/5,c=PI*(j+1)/5;b.quad(dark,f.at(u,.50,.006),f.at(u+.13*cos(a),.50+.10*sin(a),.006),f.at(u+.13*cos(c),.50+.10*sin(c),.006),f.at(u,.50,.006))}}
 for(const [u,w,h] of [[-1.60,.30,1.78],[1.62,.27,1.60]] as const){f.box(grey,u-w,u+w,.04,h,-.24,.10,'');f.box(grey,u-w-.035,u+w+.035,h,h+.06,-.275,.135,'');for(let i=0;i<4;i++){const q=u-w-.02+(2*w+.04)*(i+.5)/4;f.box(grey,q-.045,q+.045,h+.06,h+.17,.075,.135,'');f.box(grey,q-.045,q+.045,h+.06,h+.17,-.275,-.215,'')}for(const y of [.62,1.12])f.box(dark,u-.05,u+.05,y,y+.20,.10,.106,'')}
 for(const u of [-1.5,-.5,.6,1.5])f.box(foot,u-.03,u+.03,0,.06,-.42,.36,'b')
}
// The deck of the boulevard over the arches.
function deckOver(k:Work){slabs(k.b,asphalt(),[...wall.map(([x,z])=>[x+4.6,z] as const),[70,92],[70,-32],[20,-32]],up+.010,{w:3.4,d:9,yaw:.26,tone:(i,j,x,z)=>grey(1.02+.10*lot([i,3,1])+.05*sin(z*.17+i)+(lot([i,j,5])<.09?-.2:0))});slabs(k.b,paint('precast',0xb9aea0),[...wall.map(([x,z])=>[x+.3,z] as const),...[...wall].reverse().map(([x,z])=>[x+4.75,z] as const)],up+.016,{w:1.5,d:1.5,yaw:.30,tone:(i,j)=>{const t=.86+.16*lot([i,j,8])-(lot([i,j,9])<.06?.14:0);return [t,t*.97,t*.93]}});const {f,L}=facing(k.b,[70,-32],[13,-18]);f.box(concrete(),0,L,0,up,-.5,0,'kb')}
// The flags of the host stand between the pool and the tents of the horses, lilac on poles of nineteen metres, and there they are out of the wind (0059).
const banners=tallPoles
const burgeeCloth=(s:Stage)=>{const h=houseOf(s.site);return (c:CanvasRenderingContext2D)=>{/* the sky alone lights them after sunset */const L=s.night?'#fff0b4':'#d6d5ee',M=s.night?'#a08a5c':'#5a57a0';c.fillStyle=L;c.fillRect(0,0,60,40);c.fillStyle=M;c.beginPath();c.moveTo(17,9);c.lineTo(43,17.5);c.lineTo(17,26);c.closePath();c.fill();c.fillStyle=L;c.beginPath();c.arc(23,17.5,3,0,7);c.fill();c.fillStyle=M;c.textAlign='center';c.textBaseline='middle';c.font='700 7px "Barlow Condensed",sans-serif';c.fillText(h.name.split(' ')[0].toUpperCase(),30,33)}}
const poles=()=>{const list:{x:number,z:number,h:number,team:string}[]=[],put=(a:Corner,c:Corner,n:number,from:number)=>{for(let i=0;i<n;i++){const t=(i+.5)/n;list.push({x:a[0]+(c[0]-a[0])*t,z:a[1]+(c[1]-a[1])*t,h:8.2+.12*sin(i*4),team:row[(from+i)%row.length]})}};put([-7.3,58.4],[-14.2,34.4],14,0);put([-19.6,17.4],[-29.6,-6.6],5,14);return list}
export const monaco:Setting={fair:null,whole,
 land:{/* The light in the shade of the town on 0183: a sandy wall is 107, 94, 90 there, a cream one 116, 117, 122, and all of the slope 81, 89, 106, before sand of 222, 216, 208. */umbra:[.75,.87,1.24,.98,.97,1.08],/* On 0059, a quarter of an hour after sunset, the pale house behind the tent is 35 with its blue at 41, and the slope to the right 20, 22, 47; they were 23 and 14, 13, 21. */gloaming:[1.75,1.95,3.5],shallow:0x12353a,dusk:true,town,uphill,built:atFoot,carve,crown,spires:.01,thickets:[{box:[50,-190,330,-34],gap:4.4,steep:.30,over:5,spires:.006,low:['oak1+','oak2+','olive0','oak1+']},/* the gardens between the blocks of the Moneghetti: on 0183 dark crowns wall to wall, and no meadow anywhere */{box:[346,200,482,456],gap:5.2,steep:.04,over:6,spires:.07,low:['oak1+','oak2+','olive0','oak1+'],dye:shaded,rich:true},{box:[-170,190,430,650],gap:5.6,steep:.13,over:6,spires:.10,low:['oak1+','oak2+','olive0','oak1+'],dye:shaded,rich:true}],overgrown:[120,190],keep:(x,z,h)=>!(h>0&&x>-40&&x<72&&z>-58&&z<134)&&!(x>-1&&x<72&&z>-34&&z<134),
  plants:[...[...bankWoods(),...rim].map(p=>({...p,dye:[.56,.60,.72] as const})),...avenue().map(p=>p.z<300?p:{...p,h:p.kind==='pine'&&p.z>380?p.h*.74:p.h,w:p.kind==='pine'&&p.z>380?p.w*.8:p.w,dye:shaded}),...([[47.6,-18,11.6,1.22],[51.4,-3.5,11.2,1.24],...[24,33.5,42,52,60.5,69.5,79,88,98,107,116].map((z,i)=>[60.6+.035*z+1.2*Math.sin(i*2.6),z,9.4+1.3*Math.sin(i*4.1),1.06] as const),[63,25,9.2],[65,49,10],[66,62,9.4],[67.5,75,10.2],[68.5,85,9],[69.5,95,9.8],[70,106,9.4],[70.5,118,10],[42,-61,9],[70,-61,10],[58,-44,9.4]] as readonly (readonly [number,number,number,number?])[]).map(([x,z,h,wide],i)=>({kind:'pine' as const,name:i%3?'stone2!':'stone3!',x,y:up,z,h:h*1.06,w:h*(wide??.78+.1*(i%2)),yaw:i*2.3,tint:.82+.05*(i%4),dye:[.60,.62,.84] as const}))]}
}
