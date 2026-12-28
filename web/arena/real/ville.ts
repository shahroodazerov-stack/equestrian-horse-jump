// The row of old houses on the rim of the rock, seen from the port. The survey has it as one block of a hundred metres. Here
// they stand one by one, from left to right as in the pictures of the show: how wide, where the roof begins, what colour,
// which has a bay window, which balconies. Nobody ever comes closer than a hundred and fifty metres.
import * as T from 'three'
import type {P3} from '../body'
import {Face} from '../joinery'
import {lot,washed} from '../lived'
import type {Work} from '../parts'
import {paint} from '../surfaces'
import type {Stage} from './stage'

const {hypot,atan2,min,max,cos,sin,PI,round}=Math
// The front, corner by corner as the survey has it, and the height of the street behind.
const line=[[51.7,-180.7],[73.1,-171.2],[86,-171.2],[109,-162.4],[160.2,-137.4]] as const,street=55
type House={w:number,top:number,wall:number,trim:number,
 // Windows of a floor as the middle of each in shares of the width, the width of one, and its shutters.
 cols:readonly number[],ww?:number,shut?:number,
 // Bay windows from the first floor up; a balcony along a floor as [from, to, floor, kind]: r railing, p parapet, g glazed.
 bays?:readonly number[],balconies?:readonly (readonly [number,number,number,'r'|'p'|'g'])[],
 // Tiles over the eaves, or a flat roof with something on it.
 tiles?:boolean,loggia?:boolean,set?:readonly [number,number,number]}
const houses:readonly House[]=[
 {w:5.6,top:72.8,wall:0xc3a978,trim:0xd8c8a4,cols:[.3,.72],shut:0x77614a,tiles:true},
 {w:6.6,top:72.0,wall:0xbfa79c,trim:0xd9cbc0,cols:[.27,.72],shut:0x8f979a,loggia:true},
 {w:11,top:73.6,wall:0xcdb182,trim:0xe0d0ac,cols:[.17,.50,.83],shut:0x77868e,tiles:true,balconies:[[.36,.66,3,'r'],[.08,.28,2,'r']]},
 {w:5.7,top:68.2,wall:0xc39a84,trim:0xd6bba6,cols:[.32,.74],shut:0x74503f},
 {w:6.8,top:70.6,wall:0x86423d,trim:0xded3c6,cols:[.28,.70],balconies:[[.04,.96,2,'r'],[.04,.96,3,'r'],[.04,.96,1,'r']]},
 {w:6.2,top:70.9,wall:0xd6b78c,trim:0xe6d3b0,cols:[.30,.70],shut:0x9a8a70,balconies:[[.06,.94,3,'p']],loggia:true},
 {w:6.3,top:72.2,wall:0xc9c3aa,trim:0xdedac8,cols:[.5],ww:3.6,balconies:[[.05,.95,2,'g'],[.05,.95,3,'g'],[.05,.95,4,'r']]},
 {w:8.7,top:71.4,wall:0xd0cbbe,trim:0xe8e4da,cols:[.34,.62,.86],ww:.85,shut:0xa9adaa,balconies:[[.20,.47,3,'r'],[.20,.47,2,'r']]},
 {w:8.0,top:69.4,wall:0xd4c69c,trim:0xe6dcc0,cols:[.30,.72],ww:1.3,balconies:[[.06,.94,3,'p'],[.06,.94,1,'g']]},
 {w:5.0,top:70.4,wall:0x8d5148,trim:0xe0d5c8,cols:[.5],bays:[.5]},
 {w:7.0,top:69.3,wall:0xc6c0aa,trim:0xe0dac8,cols:[.30,.70],shut:0x8a9ba3,balconies:[[.08,.92,3,'r'],[.08,.92,2,'r']]},
 {w:6.4,top:68.4,wall:0xcd9a7c,trim:0xe2c2a4,cols:[.36,.82],shut:0x83a090,bays:[.36],tiles:true},
 {w:12.4,top:68.0,wall:0xdabf97,trim:0xece2cf,cols:[.14,.40,.60,.85],shut:0x97b698,bays:[.14,.85],tiles:true},
 {w:5.7,top:67.4,wall:0xcf957a,trim:0xeadccb,cols:[.36],ww:2.4},
 {w:16.4,top:67.5,wall:0xcf8260,trim:0xe2c5ab,cols:[.12,.30,.50,.70,.86],ww:1.35,shut:0xd9cdbd,loggia:true,set:[.02,.27,2]}]
const along=(s:number):[number,number]=>{for(let i=0;i<line.length-1;i++){const [x0,z0]=line[i],[x1,z1]=line[i+1],l=hypot(x1-x0,z1-z0);if(s<=l||i===line.length-2)return [x0+(x1-x0)*s/l,z0+(z1-z0)*s/l];s-=l}return [line[0][0],line[0][1]]}
const whole=line.slice(1).reduce((t,p,i)=>t+hypot(p[0]-line[i][0],p[1]-line[i][1]),0),sum=houses.reduce((t,h)=>t+h.w,0)
// What of the survey they stand for.
export const taken=(x:number,z:number)=>hypot(x-160.2,z+137.4)<2
// The block of the survey with its harbour side so many metres further back: its roofs, seen over those of the row.
export const behind=(p:number[],by:number)=>p.map((v,i)=>{const x=p[i-i%2],z=p[i-i%2+1],front=line.slice(1).some(([c,d],j)=>{const [a,b]=line[j],l=hypot(c-a,d-b),t=max(0,min(1,((x-a)*(c-a)+(z-b)*(d-b))/l/l));return hypot(x-a-(c-a)*t,z-b-(d-b)*t)<4});return front?(i%2?v-by*.92:v+by*.38):v})
export function ville(k:Work,s?:Stage){
 const {b,low}=k,dark=paint('glass',0x27343c),rail=paint('steel',0x3c4246),tile=paint('brick',0xa9684a),lamps:number[]=[],P=(v:readonly number[])=>lamps.push(...v)
 let run=0
 houses.forEach((h,n)=>{
  const w0=h.w*whole/sum,[ax,az]=along(run),[cx,cz]=along(run+w0);run+=w0
  const out=.8*lot([n,1,701]),w=hypot(cx-ax,cz-az)-.03,yaw=atan2(-(cz-az),cx-ax),f=new Face(b,ax+sin(yaw)*out,0,az+cos(yaw)*out,yaw),deep=9,foot=street-5,wall=paint('render',h.wall),trim=paint('render',h.trim),shut=h.shut===undefined?undefined:paint('timber',h.shut)
  // The wall is paler above and stained below the eaves and where the balconies drip.
  const bands=low?1:5;for(let i=0;i<bands;i++){const v0=foot+(h.top-foot)*i/bands,v1=foot+(h.top-foot)*(i+1)/bands,t=(i===bands-1?.93:i?1.02:.90)+.05*(lot([n,i,702])-.5);washed(b,[t,t*.99,t*.97],()=>f.box(wall,0,w,v0,v1,-deep,0,'ktb'))}
  if(h.tiles){b.quad(tile,f.at(-.05,h.top,.45),f.at(w+.05,h.top,.45),f.at(w+.05,h.top+2.1,-deep*.55),f.at(-.05,h.top+2.1,-deep*.55));f.box(trim,-.02,w+.02,h.top-.28,h.top,0,.38,'k');for(const e of [0,w])b.tri(wall,f.at(e,h.top,0),f.at(e,h.top+2.1,-deep*.55),f.at(e,h.top,-deep));b.tri(wall,f.at(0,h.top+2.1,-deep*.55),f.at(0,h.top,0),f.at(0,h.top,-deep))}
  else{f.box(trim,-.05,w+.05,h.top-.12,h.top+.42,-.3,.30,'');b.quad(paint('render',0x9a8f80),f.at(0,h.top,0),f.at(w,h.top,0),f.at(w,h.top,-deep),f.at(0,h.top,-deep))}
  // Chimneys, a mast or a dish, what always stands on such roofs.
  for(let i=0;i<(low?1:2);i++)if(lot([n,i,703])<.72){const u=w*(.12+.7*lot([n,i,704])),o=-1.5-4*lot([n,i,705]),v=h.top+(h.tiles?-o*.38:0);f.box(lot([n,i,706])<.5?wall:tile,u-.4,u+.4,v,v+1.35,o-.3,o+.3,'b');f.box(tile,u-.48,u+.48,v+1.35,v+1.47,o-.38,o+.38,'')}
  if(h.set){const [q0,q1,up]=h.set;f.box(wall,w*q0,w*q1,h.top,h.top+up,-6,-.8,'b');f.box(trim,w*q0-.2,w*q1+.2,h.top+up,h.top+up+.25,-6.2,-.5,'');f.box(dark,w*(q0+.05),w*(q0+.10),h.top+.6,h.top+up-.3,-.82,-.76,'k')
   // On the terrace beside it the balustrade and pots with clipped box.
   if(!low)for(let u=w*.32;u<w*.96;u+=1.9)f.box(paint('canvas',0x3e4c30),u-.45,u+.45,h.top+.4,h.top+1.15,-.9,-.1,'b')}
  const floor=3.15,floors=max(1,round((h.top-street-3.5)/floor)),base=h.top-.55-floors*floor
  for(let i=0;i<=floors;i++){const v=i?base+(i-1)*floor:street,H=i?floor:base-street,top=i===floors
   if(i&&!low)f.box(trim,0,w,v-.09,v+.05,0,.09,'kb')
   h.cols.forEach((c,j)=>{const bay=h.bays?.includes(c)&&i,q=(e:number)=>lot([n*7+j,i,710+e]),ww=(h.ww??1.05)*(top&&h.loggia?1.35:1),u=c*w,hh=i===0?2.2:top&&h.loggia?1.7:floor-1.15,v0=v+(i===0?.1:top&&h.loggia?.75:h.balconies?.some(a=>a[2]===i&&c>a[0]&&c<a[1])?.12:.62),lit=q(1)<.30
    const pane=(l:number,r:number,a:number,e:number,o:number)=>{f.box(dark,l,r,a,e,o-.05,o,'ktblr');if(lit)for(const z of [[l,a],[r,a],[r,e],[l,a],[r,e],[l,e]])P(f.at(z[0],z[1],o+.03))}
    if(bay){const B=1.35,o=.75;f.box(trim,u-B-.1,u+B+.1,v-.05,v+floor-.05,0,o,'k'.concat(i>1?'b':''));f.box(wall,u-B-.12,u+B+.12,v+.02,v+.55,o,o+.03,'k');for(const e of [-1,0,1])pane(u+e*B*.66-B*.27,u+e*B*.66+B*.27,v+.72,v+floor-.45,o+.05);return}
    if(!low)f.box(trim,u-ww/2-.14,u+ww/2+.14,v0-.12,v0+hh+.16,0,.05,'k')
    pane(u-ww/2,u+ww/2,v0,v0+hh,.07)
    if(low)return
    f.box(trim,u-.045,u+.045,v0,v0+hh,.07,.10,'ktb');if(hh>1.9)f.box(trim,u-ww/2,u+ww/2,v0+hh*.68,v0+hh*.68+.07,.07,.10,'klr')
    // Shutters: most stand open against the wall, some are closed.
    if(shut&&i){if(q(2)<.24)f.box(shut,u-ww/2,u+ww/2,v0,v0+hh,.08,.13,'k');else for(const e of [-1,1])f.box(shut,u+e*(ww/2+.30)-.27,u+e*(ww/2+.30)+.27,v0,v0+hh,.06,.11,'k')}
    // A blind let down for the afternoon, an awning here and there.
    if(q(3)<.12)b.quad(paint('canvas',q(4)<.5?0xc9b48a:0x8f5a40),f.at(u-ww/2-.2,v0+hh*.62,.95),f.at(u+ww/2+.2,v0+hh*.62,.95),f.at(u+ww/2+.2,v0+hh+.1,.10),f.at(u-ww/2-.2,v0+hh+.1,.10))
   })
   for(const [l,r,at,kind] of h.balconies??[])if(at===i){const a=l*w,c=r*w,D=.95;f.box(trim,a,c,v-.02,v+.14,0,D,'k')
    if(kind==='p')f.box(trim,a,c,v+.14,v+.95,D-.10,D,'b')
    else if(kind==='g'){f.box(trim,a,c,v+.14,v+.9,D-.08,D,'b');f.box(paint('glass',0x8fa6a0),a,c,v+.9,v+floor-.25,D-.06,D-.02,'k');for(let u=a;u<=c+.01;u+=(c-a)/4)f.box(trim,u-.05,u+.05,v+.9,v+floor-.2,D-.06,D,'ktb')}
    else{f.box(rail,a,c,v+1.02,v+1.08,D-.06,D,'');if(!low)for(let u=a+.1;u<c;u+=.42)f.box(rail,u-.035,u+.035,v+.14,v+1.02,D-.05,D-.01,'ktb')}
    // Somebody's plants and washing.
    if(!low&&lot([n,i,720])<.6)f.box(paint('canvas',lot([n,i,721])<.5?0x4b5c34:0xcfd2d2),a+(c-a)*.62,a+(c-a)*.62+.9,v+.5,v+1.25,D-.30,D-.12,'b')}
  }
  // The last house turns its corner in a round loggia under a small terrace, with a dish on it as large as a table.
  if(n===houses.length-1){const m=low?8:16,x=w-.4,q=(a:number,r:number,v:number):P3=>f.at(x+r*sin(a),v,-.2+r*cos(a)),ring=(r0:number,v0:number,r1:number,v1:number,p:T.Material)=>{for(let i=0;i<m;i++){const a=-PI*.62+PI*1.5*i/m,c=-PI*.62+PI*1.5*(i+1)/m;b.quad(p,q(a,r0,v0),q(c,r0,v0),q(c,r1,v1),q(a,r1,v1))}}
   ring(.4,h.top-6.6,1.9,h.top-4.4,trim);ring(1.9,h.top-4.4,1.9,h.top-3.4,wall);ring(1.75,h.top-3.4,1.75,h.top-1.1,dark);ring(2.0,h.top-1.1,2.05,h.top+.55,trim);ring(2.05,h.top+.55,1.8,h.top+.55,trim)
   for(let i=0;i<=6;i++){const a=-PI*.62+PI*1.5*i/6,[X,Y,Z]=q(a,1.9,h.top-3.4);b.slab(trim,X,Y+1.15,Z,.22,2.3,.22,'tb')}
   if(!low)b.turn(trim,q(0,.6,0)[0],q(0,.6,0)[2],[[.1,h.top+.5],[.1,h.top+1.3],[.75,h.top+1.7],[.8,h.top+1.8]],8)}
 })
 // After dark somebody is at home behind every third window.
 if(s&&(s.night||s.evening)&&lamps.length){const c:number[]=[];for(let i=0;i<lamps.length/18;i++){const t=.35+.65*lot([i,1,730]),cool=lot([i,2,730])<.16;for(let j=0;j<6;j++)c.push(...(cool?[.62*t,.74*t,.85*t]:[t,.66*t,.30*t]))}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(lamps,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,color:new T.Color().setScalar(s.night?.9:.35)}));m.name='Lit windows of the old town';s.root.add(new T.Group().add(m))}
}
