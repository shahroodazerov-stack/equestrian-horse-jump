// Rome, Piazza di Siena, in the week of the show: the long lawn with its round ends inside a clipped hedge,
// a walk of red gravel, four rows of old stone seats, umbrella pines and eighteen cypresses. Set up as it has
// stood since 2023, when the whole lawn became the ring. The riders come in between the screen and the box of the
// judges, as they did until 2022; today they use a gap on the long side, where our rides cannot start.
// Measures and sources: arenas/real/rome in the project files.
import {floorAt} from '../../content/small'
import * as T from 'three'
import {nations} from '../flags'
import {herd} from './far-end'
import type {Pony} from '../village'
import {glazing} from '../glazing'
import {group,rand} from '../mesh'
import {hedgerow,type Hedge} from '../nature/hedge-face'
import type {Role} from '../crowd'
import {Body,type P3} from './body'
import {Face} from './joinery'
import {live} from './lived'
import {Print,type Work} from './parts'
import type {Setting} from './places'
import {Leaves} from './planters-leaves'
import {bales,packs,type Bale,type Pack} from './real/bales'
import {gear,type Put} from './real/gear'
import {cars,lane as row_} from './real/cars'
import {ballPost,crossRail,ironRail,steps,sweep,walk} from './real/terrace'
import {atWork} from './real/ring-crew'
import {flagpoles} from './real/poles'
import type {Flown} from './real/flag-cloth'
import type {Built,Stage} from './real/stage'
import {strolls} from './real/passing'
import {at,banked,behind,box,deck,decked,ground,marks,outer,path,rise,seat,stoneAt,stoneTop,terrace,tier,top,trees,upper} from './rome-ground'
import {clockHouse,raffaello} from './rome-houses'
import {leafHedge,type Clipped} from './real/leaf-hedge'
import {cabin,dull,flowers,fresh,gazebo,lantern,lemon,marquee,pavilion,propylaeum,sail,screen,shrub,slats,sofa,wild,type Kit} from './rome-timber'
import {houseOf,letter} from './sponsors'
import {paint,settle} from './surfaces'

const {PI,round,floor,hypot,sin,cos}=Math
const stone=()=>paint('stone',0x968f80),plaster=()=>paint('render',0xc6bfb2)
// The band of screens along the rail: as on the last Sunday in 2025 a pale lilac with dark letters. Every quarter of a minute it rolls on
// to the dark green of the show itself, and back.
const rolls={value:0}
function band(root:T.Object3D,rail:ReturnType<typeof walk>,from:number,to:number,low:boolean){
 const W=16,c=document.createElement('canvas');c.width=low?1024:2048;c.height=low?128:256
 const g=c.getContext('2d')!,h=c.height/2,s={...houseOf(4),paper:'#ddd0e4',ink:'#1c1b26'};g.fillStyle=s.paper;g.fillRect(0,h,c.width,h);g.fillStyle='#123c31';g.fillRect(0,0,c.width,h)
 for(const i of [0,1]){g.save();g.translate(i*c.width/2,h);letter(g,s,c.width/2,h*.98,.5,.62);g.restore()}
 g.fillStyle='#e6ebe3';g.textAlign='center';g.textBaseline='middle';g.font=`600 ${h*.44}px "Barlow Condensed",Arial,sans-serif`;for(const i of [0,1,2])g.fillText('PIAZZA DI SIENA',(i+.5)*c.width/3,h*.52)
 // Panels of one metre, none of them quite as bright as its neighbour.
 const r=rand(12);for(let i=0;i<W;i++){g.fillStyle=`rgba(${r()<.5?'255,255,255':'0,0,0'},${.05*r()})`;g.fillRect(i*c.width/W,0,c.width/W,c.height);g.fillStyle='rgba(0,0,0,.13)';g.fillRect(i*c.width/W,0,1.5,c.height)}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8
 const p:number[]=[],uv:number[]=[],i:number[]=[],n=round((to-from)/1.2)
 for(let k=0;k<=n;k++){const s=from+(to-from)*k/n,[x,z]=rail.at(s,.02);p.push(x,.06,z,x,.96,z);uv.push(s/W,.004,s/W,.496);if(k){const a=2*k-2;i.push(a,a+2,a+3,a,a+3,a+1)}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(i);geo.computeVertexNormals()
 const face=new T.MeshStandardMaterial({map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.35,roughness:.5})
 face.onBeforeCompile=q=>{q.uniforms.now_=rolls;q.vertexShader='uniform float now_;\n'+q.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
  {float t=mod(now_,32.),k=.5*(smoothstep(19.4,20.,t)+smoothstep(31.4,32.,t));vMapUv.y+=k;vEmissiveMapUv.y+=k;}`)};face.customProgramCacheKey=()=>'band of Siena'
 const m=new T.Mesh(geo,face);m.name='Boards along the rail';m.receiveShadow=true;root.add(m)
}
// Slim dark poles along the walk, ten metres high, before the tall hedge. A few nations fly towards the road, the rest are the flags of the show:
// white with a name in dark blue, one in four dark blue with gold. The air of a warm afternoon hardly lifts them.
const shown:Record<string,(c:CanvasRenderingContext2D)=>void>={
 'rome-white':c=>{c.fillStyle='#eceae6';c.fillRect(0,0,60,40);c.fillStyle='#232b52';c.font='800 10.5px "Barlow Condensed",sans-serif';c.textAlign='center';c.fillText('PIAZZA',31,18);c.fillText('DI SIENA',31,29)},
 'rome-blue':c=>{c.fillStyle='#1c2d57';c.fillRect(0,0,60,40);c.strokeStyle=c.fillStyle='#d0a547';c.lineWidth=1.5;c.beginPath();c.moveTo(23,6);c.lineTo(37,6);c.lineTo(37,17);c.quadraticCurveTo(36,24,30,27);c.quadraticCurveTo(24,24,23,17);c.closePath();c.stroke();c.fillRect(25,11,10,1.6);c.fillRect(25,15,10,1.6);c.fillRect(26.5,19,7,1.4);c.font='700 6.5px "Barlow Condensed",sans-serif';c.textAlign='center';c.fillText('ROMA',30,36)}}
function banners(b:Body,r:()=>number,low:boolean,flown:Flown[]){
 const at:P3[]=[];for(let s=24;s<marks.turn-6;s+=9.1+.7*r()){const [x,z]=outer.at(s,-1.1);at.push([x,rise(x,z),z])}
 const from=flown.length;flagpoles(b,undefined,at,{low,r,h:9.9,w:1.75,foot:.1,turn:.65,force:.40,flown,pole:0x33383d,teams:at.map((_,i)=>nations[(i*7+3)%nations.length])})
 flown.slice(from).forEach((f,i)=>{if(i<3)return;f.team=i%4===3?'rome-blue':'rome-white';f.art=shown[f.team];f.h=1.25;f.force*=.8+.5*r()})
}
function* whole(stage:Stage):Generator<undefined,Built,undefined>{
 const {sc,root,site,low,guests}=stage,ring=floorAt(site);live(site,low)
 const r=rand(4201),b=new Body(),l=new Leaves(low,41,low?.3:.62),print=new Print(1024,1024),glass=group(root),rooms=group(root),rail=walk(ring.outline!,true),L=rail.length,gateAt=rail.near(ring.gate,62).s,gateFrom=gateAt-2.5,gateTo=gateAt+2.5
 const person=(x:number,y:number,z:number,sit:boolean,yaw:number,role?:Role)=>{guests.push({x,y,z,yaw,size:.93+.13*r(),width:.86+.2*r(),kind:floor(r()*8),shirt:floor(r()*3),phase:r()*6.283,lean:0,shade:1.16-.28*r(),row:0,seated:sit,...(role?{role}:{})})}
 const kit:Kit={b,l,glass,low,r,person},work:Work={b,glass,rooms,print,low,r,open:()=>1,seats:[],person:()=>{}}
 ground(sc,rail,low)
 // Behind the tall hedge on the side of the clock house, along the top of the seats at the far end, and up on the bank of the public.
 {const along=(a:number,c:number,d:number)=>Array.from({length:14},(_,k)=>outer.at(a+(c-a)*k/13,d));strolls(sc,[{way:along(14,marks.clock-3,1.75),n:9,wide:.8},{way:along(marks.turn+4,marks.bend-10,behind+2.4),n:7,wide:1.2},{way:along(marks.bend+6,marks.road-24,behind+4.2),n:12,wide:2.2}],{low,seed:4201,ground:(x,z)=>rise(x,z)+.03})}
 yield
 // ---- hedges: one round the lawn, one outside the walk with a gap at every flight of steps. Who stands before
 // the outer one can just look over it: of the public one sees the upper seats and the bank.
 const green:Hedge[]=[],leafy:Clipped[]=[],leaves=(w:typeof rail,a:number,c:number,o:number,h:(s:number)=>number,d:number,from:number)=>{const n=Math.ceil((c-a)/3.2);for(let k=0;k<n;k++){const s=a+(c-a)*k/n,e=a+(c-a)*(k+1)/n,p=w.at(s,o),q=w.at(e,o),y=rise(...p);leafy.push({a:p,b:q,y,h:h((s+e)/2)-y,w:d,from:Math.max(.02,from-y),ends:(k?'':'a')+(k<n-1?'':'b')})}},row=(w:typeof rail,a:number,c:number,o:number,h:number|((s:number)=>number),d:number)=>{const n=Math.ceil((c-a)/3.2);for(let k=0;k<n;k++){const s=a+(c-a)*k/n-.05,e=a+(c-a)*(k+1)/n+.05,[x,z]=w.at(s,o),[X,Z]=w.at(e,o);green.push([x,z,X,Z,rise(x,z),typeof h==='number'?h:h((s+e)/2),d,(k?1:0)+(k<n-1?2:0)])}}
 // The low one keeps its height over the lawn wherever the walk behind it is higher.
 const way=[rail.near(-33,-22.5).s,rail.near(-33,-31).s].sort((a,c)=>a-c),open=[[0,way[0]],[way[1],gateFrom],[gateTo,L]] as const
 for(const [a,c] of [[8.6,way[0]],[way[1],L-26]])leaves(rail,a,c,2.3,s=>1.14+.035*sin(s*.31)+.02*sin(s*1.1),1.0,.72)
 const flights=[-60,-28,4,34,62].map(s=>outer.near(...at(s,48)).s).concat([marks.far-18,marks.far+22],[48,22,-6,-34,-62].map(s=>outer.near(...at(s,-44.5)).s)),gaps=[4,...flights.flatMap(s=>[s-1.1,s+1.1]),marks.road-4]
 for(let i=0;i<gaps.length;i+=2)if(gaps[i]<marks.clock+16)leaves(outer,gaps[i],gaps[i+1],.35,s=>{const [x,z]=outer.at(s,.35);return rise(x,z)+1.02+.46*decked(s)+.05*sin(s*.43)},.85,-9);else row(outer,gaps[i],gaps[i+1],.35,s=>s>marks.bend-6&&s<marks.road-8?1.52:1.80-.32*decked(s),.95)
 for(const [s,t,S,T_] of [[-95,8,-93.4,22],[-93.4,22,-92,34],[-93.6,-8,-91.4,-22],[-91.4,-22,-86,-34.5],[5,63.8,34,62.8],[34,62.8,92,60.5],[-105,70.5,-56,69.5],[-9,67,-6,79]]){const [x,z]=at(s,t),[X,Z]=at(S,T_);green.push([x,z,X,Z,rise(x,z),1.0,.9])}
 // The two along the side of the clock house and the low one behind the board are the nearest to the riders: those carry real leaves. Small
 // ones, cut flat every other week: in photograph 279 the low hedge is a dark band with one thin bright line along its top.
 const park=group(sc);park.name='Hedges';leafHedge(park,leafy,low,{twig:'boxT',s:.25,every:.15,tint:[1.12,1.12,.80],skin:[1.45,1.42,1.30],seed:57,shoots:0,name:'Hedges with leaves'});hedgerow(park,green,low,.52);for(const o of park.children)if(o.name==='Clipped hedges')o.castShadow=true
 yield
 // ---- the rail
 const board=paint('steel',0x1b2230);// Since 2023 the horses of the real show come in here, on the side of the clock house: a gap in the board and in its hedge, closed with barriers.
 for(const [a,c] of open)band(sc,rail,a,c,low)
 for(const [a,c] of open)sweep(b,board,rail,a,c,[[.02,.96],[.02,1.0],[.14,1.0],[.14,.03]],{step:2.4})
 {
  const green=paint('steel',0x14573a),cloth=paint('canvas',0x155c3c),n=4,l=(way[1]-way[0])/n;for(let i=0;i<n;i++){const a=way[0]+i*l+.05,c=a+l-.1,o=.10+.10*r(),q=(e:number,y:number,d=o):P3=>{const [x,z]=rail.at(e,d);return [x,y,z]}
   for(const y of [.16,1.04])b.pipe(green,[q(a,y),q(c,y)],.024,low?4:6);for(const e of [a,c])b.pipe(green,[q(e,.02),q(e,1.04)],.026,low?4:6);for(let k=1,m=low?5:14;k<m;k++)b.pipe(green,[q(a+(c-a)*k/m,.16),q(a+(c-a)*k/m,1.04)],.009,low?3:4)
   for(const e of [a+.25,c-.25])b.pipe(green,[q(e,.03,o-.28),q(e,.03,o+.28)],.02,low?3:5);if(i%2<1||r()<.5){const u=a+.42,v=c-.42;b.quad(cloth,q(u,.24,o-.03),q(v,.24,o-.03),q(v,.90,o-.03),q(u,.90,o-.03))}}
  // A few of the crew and two riders on foot lean on them.
  for(let i=0;i<(low?3:7);i++){const [x,z]=rail.at(way[0]+.5+(way[1]-way[0]-1)*r(),.75+1.9*r()*r());person(x,rise(x,z),z,false,PI/2+(r()-.5)*1.2)}
 }
 // The way in: a white gate of two leaves, swung back along the board outside, on the straight that the riders come down.
 {const w=paint('steel',0xf1f1ec),n=low?5:9;for(const [s,e] of [[gateFrom,-1],[gateTo,1]] as const){const [x,z]=rail.at(s,.10),a=e<0?.34:.52,q=(l:number,y:number):P3=>[x-e*l*cos(a),y,z+.05+l*sin(a)];b.pipe(w,[[x,0,z],[x,1.32,z]],.06,n,.06,true)
  for(const y of [.30,.64,.98])b.pipe(w,[q(.08,y),q(2.36,y)],.028,n);for(const l of [.10,2.34])b.pipe(w,[q(l,.24),q(l,1.06)],.032,n,.032,true);b.pipe(w,[q(.12,.30),q(2.30,.96)],.022,low?4:7);b.pipe(paint('steel',0x8c9092),[q(2.42,.70),q(2.42,.60),q(2.42,.50)],.014,4)}}
 // ---- the seats: plastered in cream like the wall over them, with an edge of dark tufa that has crumbled here and there (photographs 1928 and 2759)
 const cream=paint('render',0xe2d3b0)
 const S={out:seat.out,rows:seat.rows,rise:seat.rise,go:seat.go,m:stone(),face:cream,low}
 const wallTo=marks.clock+15;steps(b,outer,{...S,from:wallTo+1,to:marks.turn,seed:7,flights:flights.filter(f=>f>wallTo+1&&f<marks.turn)});
 // On the side of the clock house one step of old stone, grass before and behind it.
 steps(b,outer,{...S,from:11,to:wallTo+1,out:stoneAt,rows:1,y:path,rise:stoneTop-path,go:.62,seed:8});
 for(const f of flights)if(f>10&&f<wallTo)for(let i=0;i<5;i++){const [x,z]=outer.at(f,.35),F=new Face(b,x,.76,z,outer.way(f).yaw+PI);F.box(stone(),-1.04,1.04,-.2,(i+1)*(path-.76)/5,-.75,.62-i*.29,'b')}
 steps(b,outer,{...S,from:marks.turn,to:marks.bend-4,seed:5,flights:flights.slice(5,7)});steps(b,outer,{...S,from:marks.bend-4,to:marks.road-9,seed:3,flights:flights.slice(7)})
 // Behind them a kerb, and at the far end the wall with a second row of seats on it.
 sweep(b,stone(),outer,wallTo,marks.turn+2,[[behind-.02,top-.1],[behind-.02,top+.12],[behind+.34,top+.12],[behind+.34,top-.3]],{step:5})
 const u0=marks.turn+6,u1=marks.bend-12,ledge=(s:number)=>top+tier*upper(s);for(let s=u0-6;s<u1+6;s+=2){const a=ledge(s),c=ledge(s+2);if(a<top+.05&&c<top+.05)continue;const q=(e:number,d:number,y:number):P3=>{const [x,z]=outer.at(e,d);return [x,y,z]},k=.9+.14*r();b.hue=[k,k,k*.98];b.quad(plaster(),q(s,behind+1.1,top-.1),q(s+2,behind+1.1,top-.1),q(s+2,behind+1.1,c),q(s,behind+1.1,a));b.hue=undefined;b.quad(stone(),q(s,behind+1.02,a),q(s+2,behind+1.02,c),q(s+2,behind+1.5,c),q(s,behind+1.5,a));b.quad(stone(),q(s,behind+1.02,a-.12),q(s+2,behind+1.02,c-.12),q(s+2,behind+1.02,c),q(s,behind+1.02,a))}
 steps(b,outer,{...S,from:u0+2,to:u1-2,out:behind+2.6,rows:2,y:top+tier,rise:.42,go:1.0,seed:11,back:rise})
 // The wall of the terrace: plaster in the colour of straw, streaked where rain runs over its edge, a gap with three steps at every flight, piers beside it.
 {
  const q=(u:number,d:number,y:number):P3=>{const [x,z]=outer.at(u,d);return [x,y,z]},gap=(s:number)=>flights.some(f=>Math.abs(f-s)<1.25),W=paint('render',0xdfcdb0),up=(s:number)=>{const [x,z]=outer.at(s,behind+.45);return Math.max(top+.12,rise(x,z)+.03)}
  for(let s=9.5;s<wallTo;s+=1.25){const e=Math.min(s+1.25,wallTo);if(gap((s+e)/2))continue;const a=up(s),c=up(e),k=.90+.15*r();b.hue=[k,k*(.98+.02*r()),k*(.94+.05*r())];b.quad(W,q(s,behind-.03,stoneTop-.15),q(e,behind-.03,stoneTop-.15),q(e,behind-.03,c),q(s,behind-.03,a));b.quad(W,q(s,behind-.03,a),q(e,behind-.03,c),q(e,behind+.30,c),q(s,behind+.30,a));b.hue=undefined
   // Grass hangs over the edge here and there.
  }
  for(const f of flights){if(f<10||f>wallTo-1)continue;const [x,z]=outer.at(f,behind),F=new Face(b,x,stoneTop,z,outer.way(f).yaw+PI),H=terrace-stoneTop,n=low?4:7;for(let i=0;i<n;i++)F.box(stone(),-1.22,1.22,0,(i+1)*H/n,-.9,.10+(n-1-i)*.30*6/(n-1),'b');for(const e of [-1.5,1.5]){F.box(W,e-.27,e+.27,-.2,H+.55,-.30,.26);F.box(stone(),e-.33,e+.33,H+.55,H+.65,-.36,.32)}}
 }
 // Before the public a wall of stucco holds the bank, painted cream, patched and stained, with a flat dark stone on it (photograph 279).
 const lip=(s:number)=>{const [x,z]=outer.at(s,behind+.4);return Math.max(top+.1,rise(x,z)+.05)}
 for(let s=marks.bend-8;s<marks.road-9;s+=2){const e=Math.min(s+2,marks.road-9),a=lip(s),c=lip(e),q=(u:number,d:number,y:number):P3=>{const [x,z]=outer.at(u,d);return [x,y,z]},k=.86+.20*r();b.hue=[k,k*(.97+.03*r()),k*(.92+.05*r())];b.quad(cream,q(s,behind-.02,top-.12),q(e,behind-.02,top-.12),q(e,behind-.02,c-.07),q(s,behind-.02,a-.07));const j=.90+.14*r();b.hue=[j,j,j*.98];b.quad(stone(),q(s,behind-.06,a-.07),q(e,behind-.06,c-.07),q(e,behind-.06,c),q(s,behind-.06,a));b.quad(stone(),q(s,behind-.06,a),q(e,behind-.06,c),q(e,behind+.36,c),q(s,behind+.36,a));b.hue=undefined}
 ironRail(b,outer,u0,u1,{out:behind+1.3,ground:rise,low});crossRail(b,outer,98,wallTo-3,{out:behind+.5,ground:rise,low,h:.82,every:2.3,m:paint('timber',0x9a8a72)});crossRail(b,outer,wallTo+1,marks.turn-2,{out:behind+.18,ground:()=>top+.1,low,h:.85,every:2.4});
 for(const s of [...flights.slice(0,5),6,marks.road-7])for(const e of [-1.55,1.55]){const [x,z]=outer.at(s+e,.35);ballPost(b,x,z,rise(x,z),.25,low)}
 yield
 // ---- the public. The side of Raffaello is free, and full from the morning.
 const sit=(a:number,c:number,d:number,y:number,full:number)=>{for(let s=a;s<c;s+=(low?1.35:.50)*(.9+.25*r())){if(r()>full||flights.some(f=>Math.abs(f-s)<.85))continue;const [x,z]=outer.at(s,d+.12+.1*r());person(x,y,z,true,outer.way(s).yaw+PI+(r()-.5)*.5)}}
 for(let i=0;i<4;i++){const d=seat.out+(i+.25)*seat.go,y=i*seat.rise;sit(marks.bend-4,marks.road-10,d,y,.98-.03*i);sit(marks.turn+1,marks.bend-4,d,y,.92-.05*i);sit(wallTo+1.5,marks.turn,d,y,i===3?.20:.30-.05*i)}
 // On the step of stone below the terrace they sit in twos and threes with room between them, a few higher up on the edge of the wall, their legs over it.
 for(let s=13;s<wallTo-1;s+=1.1+6.2*r()*r())for(let k=0,n=1+floor(3.4*r());k<n&&s<wallTo-1;k++,s+=(low?.9:.60)+.22*r()){if(flights.some(f=>Math.abs(f-s)<1))continue;const [x,z]=outer.at(s,stoneAt+.24+.1*r());person(x,path,z,true,outer.way(s).yaw+PI+(r()-.5)*.6)}
 for(let i=0;i<(low?4:11);i++){const s=20+(wallTo-28)*r();if(flights.some(f=>Math.abs(f-s)<2.4))continue;for(let k=0,n=1+floor(2.2*r());k<n;k++){const [x,z]=outer.at(s+k*.7,behind+.1);person(x,terrace-.33-.44,z,true,outer.way(s).yaw+PI+(r()-.5)*.5)}}
 for(let i=0;i<(low?6:18);i++){const s=16+(wallTo-22)*r(),[x,z]=outer.at(s,1.25+.9*r());person(x,rise(x,z),z,false,outer.way(s).yaw+(r()<.4?PI:PI*(r()<.5?.5:-.5))+(r()-.5)*.6)}
 for(let i=0;i<2;i++)sit(u0+2,u1-2,behind+2.6+(i+.25),top+tier+i*.42,.85);for(let s=u0+1;s<u1-1;s+=.55+.5*r()){const [x,z]=outer.at(s,behind+1.75);person(x,rise(x,z),z,false,outer.way(s).yaw+PI+(r()-.5)*.7)}
 // The bank behind the wall is free as well, and on the day of the Grand Prix one sees no grass on it: they sit on its edge with their legs
 // over the wall, shoulder to shoulder and a metre behind each other on the slope, a few on bales of straw, and stand at the top as far as the road.
 const lounges:readonly (readonly [number,number,number])[]=[[-26,7.4,12.3],[-43,8.6,12.3],[13.6,19.5,42]],taken=lounges.map(([s,d,long])=>[outer.near(...at(s,-44.5)).s,d,long] as const)
 const trunks=trees().filter(p=>p.x>46&&p.x<92&&p.kind!=='scrub'),lane=(s:number)=>flights.some(f=>Math.abs(f-s)<.95)
 const open_=(s:number,d:number,x:number,z:number)=>!taken.some(([e,o,long])=>Math.abs(s-e)<long/2+.9&&d>behind+o-1.6&&d<behind+o+(long>20?11:7.5))&&!trunks.some(p=>hypot(p.x-x,p.z-z)<.75)&&!(z>-54&&z<-8&&d>behind+30)
 const from=marks.bend-3,to=marks.road-11,look=(s:number,q=.5)=>outer.way(s).yaw+PI+(r()-.5)*q
 for(let s=from+4;s<to-6;s+=(low?1.5:.60)*(.85+.35*r())){if(r()<.34||lane(s))continue;const [x,z]=outer.at(s,behind+.02);person(x,lip(s)-.44,z,true,look(s))}
 // Rows only as long as a few friends. The path along the slope stays free. Here and there the club has laid a few bales end to end, with
 // cream cloth over some; everywhere else they sit on the grass or have brought chairs.
 const straw:Bale[]=[],brought:Put[]=[],bags:Pack[]=[],rows=low?5:11,bend=(i:number,s:number)=>behind+.90+i*(low?2.1:.96)+(i>=(low?3:6)?1.1:0)+.30*sin(s*.21+i*1.7),laid=(i:number,s:number)=>sin(s*.13+i*2.1)+.35*sin(s*.41+i)>1.12
 const lay=(s:number,d:number,turn:number,cloth:boolean)=>{const [x,z]=outer.at(s,d);if(s>to||lane(s)||!open_(s,d,x,z)||banked(s)<.35)return false;straw.push({x,y:rise(x,z),z,yaw:outer.way(s).yaw+PI+turn,tone:.84+.30*r(),cloth});return true}
 const carried=(s:number,d:number)=>{if(low)return;const [x,z]=outer.at(s,d),y=rise(x,z),k=r();if(k<.16)brought.push({kind:'cooler',x,y:y-.02,z,yaw:6.283*r(),size:.52+.16*r(),tint:[0x2b4f8c,0x9c3a34,0xd8d8d2,0x35506a][floor(4*r())]});else bags.push({kind:k<.60?'rucksack':'tote',x,y,z,yaw:6.283*r(),size:.86+.26*r(),hue:k<.60?[0x15171b,0x1d2a44,0x3b4032,0x54575a,0x6e2a2c,0x23262b][floor(6*r())]:[0xcfc3a6,0xb9a887,0xe0d9c8,0x2a3a55][floor(4*r())]})}
 // Chairs for a day out: a frame that folds, cloth between it.
 const chair=(s:number,d:number,yaw:number)=>{const [x,z]=outer.at(s,d);if(!low)brought.push({kind:'director',x,y:rise(x,z)-.01,z,yaw,tint:[0x27322b,0x1d2638,0x2b2b2d,0x6b2723,0x33475c,0x3c4a30][floor(6*r())]});return [x,rise(x,z),z] as const}
 for(let i=0;i<rows;i++)for(let s=from+2+.7*r(),k=0;s<to;s+=.955+.03*r()+(r()<.12?.3+.5*r():0),k++)if(laid(i,s)&&laid(i,s+.6))lay(s,bend(i,s)+.08*(r()-.5),.14*(r()-.5),sin(k*.71+i*1.9)>-.30)
 for(let i=0;i<rows;i++){
  for(let s=from+1.5*r();s<to;){
   const party=1+floor(4.4*r()),own=r(),full=banked(s)*(.99-(low?.045:.018)*i),here=r()<full*1.06,D=bend(i,s)+.3*(r()-.5)
   for(let k=0;k<party;k++){
    const on=laid(i,s)&&laid(i,s+.6)&&laid(i,s-.6),folds=!on&&own<.13,turf=!on&&!folds&&own<.90;s+=(low?1.2:on?.54:folds?.80:.58)*(.92+.22*r());const sits=on?r()>.05:folds||turf&&r()>.04,d=on?bend(i,s)+(sits?.02:.66):D+.2*(r()-.5),[x,z]=outer.at(s,d)
    if(!here||s>to||lane(s)||r()>.94||!open_(s,d,x,z))continue
    const yaw=look(s,.6);if(folds)chair(s,d,yaw);person(x,rise(x,z)-(turf&&sits?.30+.05*r():0),z,sits,yaw)
    // What they have brought stands behind them, uphill, or at their feet.
    if(r()<.13)carried(s+.35*(r()-.5),d+(r()<.7?.46:-.48))
   }
   s+=r()<.24?.3+.9*r():.06
  }
 }
 // Further up single bales, as somebody has turned them round to talk.
 for(let i=0;i<(low?3:7);i++){let s=from+6+(to-from-14)*r();const d=behind+13.4+7.5*r()*r();for(let k=0,n=1+floor(3*r());k<n;k++,s+=1.02+.35*r()){const e=d+.5*(r()-.5);if(lay(s,e,.7*(r()-.5),r()<.2))for(const o of [-.24,.23])if(r()<.72){const [x,z]=outer.at(s+o,e);person(x,rise(x,z),z,true,look(s,.8))}}}
 // At the top they stand three and four deep, thinner towards the road. Below the terrace of the guests nearly all of them sit, or nobody up there would see.
 for(let i=0,n=low?170:640;i<n;i++){const s=from+(to-from)*r(),d=behind+12.4+(r()<.66?3.2*r():3.2+13*r()*r()),[x,z]=outer.at(s,d);if(r()>banked(s)||!open_(s,d,x,z))continue;const below=Math.abs(s-taken[2][0])<23&&d<behind+19.6&&r()<.80;person(x,rise(x,z)-(below?.30+.05*r():0),z,below,look(s,r()<.85?.8:4))}
 for(let i=0,n=low?14:46;i<n;i++){const s=from+8+(to-from-16)*r(),d=behind+17+13*r(),[x,z]=outer.at(s,d),y=rise(x,z);if(!open_(s,d,x,z))continue;for(let k=0,m=1+floor(3*r()),o=s-.4*m;k<m;k++,o+=.86+.2*r()){const e=d+.8*(r()-.5),yaw=look(s,1.1),[u,,v]=chair(o,e,yaw);person(u,rise(u,v),v,true,yaw);if(r()<.4)carried(o+.4,e+.3)}if(!low){const c=[0x9c3b34,0x3d5a7c,0xd9d2c0,0x56704a][floor(4*r())];b.slab(paint('canvas',c),x,y+.03,z,1.9,.03,1.5,'b')}}
 bales(stage,straw,rise);gear(stage,brought);packs(stage,bags,rise)
 // Ropes on wooden posts keep the ways up free.
 const post=paint('timber',0x5b4129),rope=paint('fibre',0xb7a377),cord=(p:readonly (readonly [number,number])[])=>{let was:P3|undefined;p.forEach(([s,d],i)=>{const [x,z]=outer.at(s,d),y=rise(x,z),h=.86+.1*r();b.pipe(post,[[x,y-.1,z],[x+.05*(r()-.5),y+h+.06,z]],.05,low?4:6,.045,true);const e:P3=[x,y+h-.08,z];if(was){const m:P3=[(was[0]+x)/2,(was[1]+e[1])/2-.16-.12*r(),(was[2]+z)/2];b.pipe(rope,[was,m,e],.016,low?3:4)}was=e;void i})}
 for(const f of flights)if(f>from+3&&f<to-3)for(const e of [-1,1])cord([0,1,2,3].map(i=>[f+e*(1.0+.2*r()),behind+.7+i*3.7]))
 for(const [a,c] of [[from+6,from+34],[from+52,to-24]])cord(Array.from({length:floor((c-a)/4.6)},(_,i)=>[a+i*4.6,behind+(low?6.6:6.45)]))
 yield
 // ---- what is put up for the show. On the side of the clock house the hospitality, one roof beside the other.
 const facing=(s:number,d:number,y?:number)=>{const [x,z]=outer.at(s,d);return new Face(b,x,y??rise(x,z),z,outer.way(s).yaw+PI)}
 for(const [s,long,deep] of [[-62,8.2,5.4],[-49.5,8.2,5.4],[-36,8.2,5.4],[-17,8.2,5.4],[-2.6,12.3,5.6],[13.4,12.3,5.6],[30,12.3,5.8],[46.8,16.4,6]]){const q=outer.near(...at(s,48)).s;pavilion(kit,facing(q,behind+(decked(q)>.5?2.1:1.0),top+deck*decked(q)),long,{deep,full:.95,skirt:.1,back:'glass',wild:true})}
 // Between two roofs the terrace goes on under the sky: long boxes of the same battens, evergreens in them that have grown over a man's head, one with
 // a way through behind it.
 for(const [s,w] of [[-55.7,4.6],[-42.7,4.6],[-26.4,10.2],[-9.4,1.6],[5.4,2.6],[21.7,2.8],[38.0,2.6]]){const q=outer.near(...at(s,48)).s,y=top+deck*decked(q),f=facing(q,behind+2.4,y);slats(f,-w/2,w/2,-.1,.82,.3,low,.03);f.box(paint('timber',0x2c211a),-w/2+.03,w/2-.03,.62,.7,-.4,.28)
  for(let i=0,n=round(w/.8);i<n;i++){const [x,,z]=f.at(-w/2+w*(i+.5)/n,0,-.05);if(r()<.55)shrub(kit,x,y+.62,z,.95+.5*r(),.8+1.5*r()*r(),[dull,fresh,dull,lemon][floor(4*r())]);else wild(kit,x,y+.66,z,.8,.42+.3*r(),.6,f.yaw)}
  // Evergreens as high as the roofs stand in the lawn behind.
  for(let i=0;i<round(w/2.2);i++){const [x,,z]=f.at((r()-.5)*w,0,-2.2-2.4*r());shrub(kit,x,rise(x,z)-.1,z,1.7+.8*r(),2.3+1.3*r(),dull,.02)}}
 for(const s of [67,79])pavilion(kit,facing(outer.near(...at(s,40)).s,behind+(s>70?8:3.4)),12.3,{deep:6,full:.6,floor:.5,skirt:.8})
 // Above the seats of the public: the lounge of the guests and the terrace of the house.
 // On the slope a deck is as high as the ground at its back, and stands on posts behind slats in front.
 const welcome=(f:Face,A:number,B:number,v:number,o:number)=>{const m=print.face('terrace',420,150,(c,w,h)=>{c.fillStyle='#23463b';c.fillRect(0,0,w,h);c.fillStyle='#e9ece4';c.textAlign='center';c.font='600 46px "Barlow Condensed",Arial,sans-serif';c.fillText('PIAZZA DI SIENA',w/2,h*.62);c.font='500 19px "Barlow Condensed",Arial,sans-serif';c.fillText('ROMA  VILLA BORGHESE',w/2,h*.82);c.lineWidth=5;c.strokeStyle='#e9ece4';c.lineCap='round';c.beginPath();c.moveTo(w/2-26,h*.30);c.quadraticCurveTo(w/2,h*.04,w/2+26,h*.30);c.stroke()});for(const u of [.24,.70]){const x=A+(B-A)*u;print.quad(f.at(x-2.1,v+.7,o),f.at(x+2.1,v+.7,o),f.at(x+2.1,v+2.2,o),f.at(x-2.1,v+2.2,o),m)}}
 for(const [s,d,long] of lounges){const q=outer.near(...at(s,-44.5)).s,y=(o:number)=>{const [x,z]=outer.at(q,o);return rise(x,z)},back=y(behind+d+6.2)-.3;if(long>20){const f=facing(q,behind+d,y(behind+d+9)-.3);marquee(kit,f,long,4,f.y-y(behind+d)+.6,f.at(1,0)[2]<f.z?1:-1,rise,welcome);continue}pavilion(kit,facing(q,behind+d,back),long,{deep:6,full:.6,floor:.45,skirt:back-y(behind+d)+.5})}
 for(const [s,t] of [[24,57.4],[37,57.8],[52,57.2],[62.5,56.4]]){const [x,z]=at(s,t+4.6);gazebo(kit,x,rise(x,z),z,4,.05+.1*r())}
 // The end by the road.
 const built:Built={screens:[]},Q=(s:number,t:number)=>{const [x,z]=at(s,t);return {x,z,y:rise(x,z)}}
 /* Five metres behind the boards, so that the horses come round its corner to the gate. */{const p=Q(-86.2,-6.7),f=new Face(b,p.x,p.y,p.z,PI-.02),w=screen(kit,f,5.76,3.24);built.screens!.push(w)}
 // Nothing stands within nine metres of where the riders wait for the bell: the camera would be in it.
 for(const [s,t,w,d,h,turn] of [[-80.2,18.6,6.2,3.4,3.3,.2],[-79.6,24.6,2.6,2.8,2.7,.34],[-84.5,-16.3,4.2,3.2,3.1,-.35],[-87,22.4,3.2,3,2.7,.5],[-81.5,-23,2.8,2.6,2.7,-.7]]){const p=Q(s,t);cabin(new Face(b,p.x,p.y,p.z,PI-turn),w,d,h,low)}
 for(const [s,t,long,turn] of [[-84.4,29.4,12.3,.92],[-92.4,16.2,12.3,.16],[-91,-19.5,12.3,-.34]]){const p=Q(s,t);pavilion(kit,new Face(b,p.x,p.y,p.z,PI-turn),long,{deep:6,full:.75,skirt:.6})}
 const mast=(s:number,t:number,h:number):P3=>{const p=Q(s,t);return [p.x,p.y+h,p.z]}
 sail(kit,[mast(-72.4,33.6,2.7),mast(-63.4,38.4,5.2),mast(-68.6,44.8,2.9),mast(-76.6,40.2,5.4)],rise);sail(kit,[mast(-74.6,-33.8,5.2),mast(-65.6,-39.2,2.8),mast(-71,-45.4,5.0),mast(-79.6,-40.4,2.7)],rise)
 // The deck in front of the lounge, with its sofas and flowers in wicker.
 for(let i=0;i<(low?4:10);i++){const s=outer.near(...at(-88+i*1.4,-40)).s,[x,z]=outer.at(s,-3.2-.6*(i%2));sofa(b,x,rise(x,z),z,outer.way(s).yaw+PI+(i%3-1)*.4,i%3?1.0:2.1)}
 // Cabins of the cameras and of the timekeepers on the walk behind the hedge.
 for(const [s,t,w] of [[52,-39.8,2.6],[60,40.2,2.4]]){const [x,z]=at(s,t),q=outer.near(x,z).s;cabin(new Face(b,x,rise(x,z),z,outer.way(q).yaw+PI),w,2,2.5,low)}
 yield
 banners(b,r,low,stage.flown)
 // Loudspeakers and small floods on poles, benches of the park, bins, boxes for cables, an umbrella here and there.
 const dark=paint('steel',0x2b3033);for(const [s,t] of [[-52,-46],[4,-47],[58,-46],[97,-12],[92,24],[40,53.6],[-30,54],[-88,40]]){const p=Q(s,t),h=5.6;b.pipe(dark,[[p.x,p.y,p.z],[p.x,p.y+h,p.z]],.05,low?4:7,.04);for(const e of [-1,1]){b.slab(dark,p.x+e*.28,p.y+h-.3,p.z,.34,.62,.3);b.slab(paint('steel',0xb9bdbd),p.x+e*.34,p.y+h+.2,p.z+.1,.42,.3,.12)}}
 for(let i=0;i<(low?5:14);i++){const s=wallTo+4+i*8.6+3*r(),[x,z]=outer.at(s,-2.0-.6*r()),f=new Face(b,x,rise(x,z),z,outer.way(s).yaw+PI);if(i%3===1)b.turn(paint('steel',0x2f4a3a),x,z,[[.26,f.y],[.28,f.y+.85],[.22,f.y+.9]],low?6:10);else{f.box(stone(),-1.0,1.0,.38,.46,-.24,.24);for(const u of [-.7,.7])f.box(stone(),u-.12,u+.12,-.05,.38,-.18,.18)}}
 for(let i=0;i<(low?10:34);i++){const s=outer.length*r(),[x,z]=outer.at(s,-3.6-3.2*r());if(z>52&&Math.abs(x)<16)continue;const y=rise(x,z);if(i%3)person(x,y,z,false,PI*2*r());else b.slab(paint('fibre',[0x2b2d30,0xd9d8d2,0x3c4f63][i%7%3]),x,y+.2,z,.9,.45,.6,'b')}
 // What the builders do not need today lies between the board and the hedge, under the eyes of the public: boards and wings of
 // other classes leaning on each other, poles on trestles, the two white roofs of the crew.
 {
  const hues=[0x0b5a36,0xf4f2ec,0x101d49,0xe0691c,0x2d6da3,0xc23b2e,0xe3d4ad,0xf0c81e,0x6f8c3a],zinc=paint('steel',0xaab0b2)
  for(let i=0,s=marks.raffaello-40;i<(low?16:46)&&s<marks.road-4;i++){
   s+=.5+2.1*r()*r();const [x,z]=outer.at(s,-2.6-1.1*r()),y=rise(x,z),f=new Face(b,x,y,z,outer.way(s).yaw+PI+(r()-.5)*.5),c=hues[floor(r()*hues.length)],k=r()
   if(k<.55){const w=.55+1.5*r()*r(),h=.8+.9*r(),m=paint('sheet',c),e=paint('sheet',hues[floor(r()*hues.length)]),q=.12+.14*r();b.quad(m,f.at(-w/2,0,.1+q),f.at(w/2,0,.1+q),f.at(w/2,h,.1),f.at(-w/2,h,.1));b.quad(e,f.at(w/2,0,.06+q),f.at(-w/2,0,.06+q),f.at(-w/2,h,.06),f.at(w/2,h,.06));b.quad(e,f.at(-w/2,h,.1),f.at(w/2,h,.1),f.at(w/2,h,.06),f.at(-w/2,h,.06));if(r()<.6)b.quad(e,f.at(-w/2+.1,.25,.108+q*(1-.25/h)),f.at(w/2-.1,.25,.108+q*(1-.25/h)),f.at(w/2-.1,h*.45,.108+q*.55),f.at(-w/2+.1,h*.45,.108+q*.55))}
   else if(k<.8)for(let j=0,n=low?3:7;j<n;j++){const row=j%4,up=floor(j/4),o=.1+row*.115;b.pipe(paint('sheet',j%2?c:0xf4f2ec),[f.at(-1.85,.42+up*.1,o),f.at(1.85,.42+up*.1,o)],.05,low?4:6);if(!j)for(const u of [-1.3,1.3])f.box(zinc,u-.03,u+.03,0,.38,0,.5)}
   else f.box(paint('sheet',c),-.5-.4*r(),.4,0,.5+.4*r(),-.1,.45)
  }
  for(const s of [marks.raffaello-12,marks.raffaello+3]){const [x,z]=outer.at(s,-3.4),y=rise(x,z),f=new Face(b,x,y,z,outer.way(s).yaw+PI),white=paint('canvas',0xf1efe8),P=(u:number,h:number,o:number)=>f.at(u,h,o);for(const u of [-1.45,1.45])for(const o of [-1.3,1.3])f.box(zinc,u-.03,u+.03,0,2.15,o-.03,o+.03);for(const [[a,c],[d,e]] of [[[-1.5,-1.35],[1.5,-1.35]],[[1.5,-1.35],[1.5,1.35]],[[1.5,1.35],[-1.5,1.35]],[[-1.5,1.35],[-1.5,-1.35]]] as [[number,number],[number,number]][]){b.tri(white,P(a,2.2,c),P(d,2.2,e),P(0,2.95,0));b.tri(white,P(d,2.2,e),P(a,2.2,c),P(0,2.95,0));b.leaf(white,P(a,1.98,c),P(d,1.98,e),P(d,2.2,e),P(a,2.2,c))}}
 }
 // Pots of the show beside the way in and along the boards on the short side.
 for(const [s,t] of [[-80.4,-2.6],[-80.6,9.6],[-79.6,-10],[-77,-14.4],[-74.4,17.8]]){const p=Q(s,t);b.turn(paint('fibre',0xa9724e),p.x,p.z,[[.36,p.y],[.5,p.y+.42],[.52,p.y+.46],[.45,p.y+.44]],low?7:14);flowers(kit,p.x,p.y+.55,p.z,.62,.4,.62);flowers(kit,p.x+.2,p.y+.6,p.z-.1,.4,.5,.4)}
 yield
 clockHouse(work,low);yield
 // Between and behind the terraces: the white gate on the road to the lake, lanterns along the ways, cars of the club where the road passes under the pines.
 {const p=Q(-74,99);propylaeum(b,p.x,p.y-.2,p.z,PI/2-.72,low)}
 for(const [s,t] of [[-54,70.5],[-31,72.5],[-10,72],[12,66],[38,67],[-76,58],[-90,56],[-70,-52],[-30,-80],[20,-78]]){const p=Q(s,t);lantern(b,p.x,p.y,p.z,low)}
 cars(stage,[...row_(at(-93.2,44),at(-96.4,84),71,.72,5.4),...row_(at(-99.4,40),at(-101.6,92),73,.62,5.6)].map(c=>({...c,yaw:c.yaw-PI/2,y:rise(c.x,c.z)})))
 // On both sides of the gap in the board stands a mound of broom and spindle, half over the grass.
 for(const [e,k] of [[way[0]-1.0,1],[way[1]+1.1,.9],[way[0]-2.2,.7]] as const){const [x,z]=rail.at(e,-.45);for(let i=0;i<(low?2:5);i++)wild(kit,x+(r()-.5)*1.1*k,0,z+(r()-.5)*1.1*k,.95*k,(.55+.35*r())*k,.9*k,0,1.2);shrub(kit,x,-.05,z,1.25*k,.80*k,lemon,.0)}
 raffaello(work,low);yield
 // On the walk riders let their horses go up and down on a long rein, and grooms hold those that have been or are to come.
 const pony=(s:number,t:number,yaw:number,coat:number,gait:'stand'|'walk',track?:{long:number,wide:number,speed:number,phase:number}):Pony=>{const [x,z]=at(s,t);return {x,z,y:rise(x,z)-.02,yaw,coat,gait,...(track?{track:{x,z,a:track.long,b:track.wide,yaw:PI/2+.06,speed:track.speed,phase:track.phase}}:{})}}
 herd(root,[pony(-9,41.2,0,.90,'walk',{long:27,wide:1.5,speed:1.62,phase:.62}),pony(-9,41.6,0,.30,'walk',{long:29,wide:1.9,speed:1.55,phase:2.3}),pony(-30,42.4,0,.55,'walk',{long:21,wide:1.2,speed:1.6,phase:1.2}),
  pony(9.5,39.6,PI*.42,.86,'stand'),pony(17,40.6,-PI*.35,.12,'stand'),pony(-31,43.8,PI*.9,.42,'stand')])
 for(const [s,t] of [[10.6,38.5],[9.2,37.9],[18.4,41.4],[-32.3,43.0],[-31.6,45.1]]){const [x,z]=at(s,t);person(x,rise(x,z),z,false,PI/2+(r()-.5)*2)}
 const things=atWork(stage,b,r)
 const frame=group(root);b.into(frame);settle(frame,{cell:70})
 yield
 glazing(sc,rooms,false,false,'Windows of the houses');glazing(sc,glass,false,false,'Glass of the judges',true);root.remove(glass,rooms)
 if(l.tris){const m=l.build();m.name='Flowers of the show';m.castShadow=false;sc.add(m)}
 print.into(group(sc),'Flags of the nations')
 built.things=things;built.step=q=>{rolls.value=q[0]/120};return built
}
const inner=(x:number,z:number)=>x>box[0]&&x<box[2]&&z>box[1]&&z<box[3]
// The road and the walk to the lake lie in the survey. Everything inside the box is planted and built here.
export const rome:Setting={fair:null,whole,land:{plants:trees().map(p=>({...p,up:rise(p.x,p.z)+(p.up??0)})),keep:(x,z,h)=>h>0?hypot(x,z)<420:!inner(x,z)}}
