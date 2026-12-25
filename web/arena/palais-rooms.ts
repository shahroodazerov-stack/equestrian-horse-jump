// The rooms behind the arches of the ground floor. For fifty weeks of the year they are the
// cloakrooms, the stores and the offices of a house that is always being repaired. Eight
// painted once and dealt out along the walls, each with the light of its own window and,
// in the evening, of one lamp.
import * as T from 'three'
import {canvasTexture} from '../mesh'
import {dice} from './masonry'
import {gallery,onSide,ring} from './palais-form'

const {sin,cos,PI,min,max,floor,round}=Math
type C=CanvasRenderingContext2D
// Metres of one picture: as wide as an arch and as high as its crown.
const wide=6.02,tall=8.42,clip=(t:number)=>max(-1,min(1,t))
// Half as wide as the passage from the backstage into the hall, and as high: backstage.ts builds it.
const way={half:3.5,high:5.08}
type Pen={c:C,p:(x:number,y:number,d:number)=>[number,number],poly:(f:string,q:number[][])=>void,line:(f:string,w:number,q:number[][])=>void,r:()=>number,k:number}
const shade=(r:number,g:number,b:number,v:number)=>`rgb(${r*v|0},${g*v|0},${b*v|0})`
const back=5.4
// Walls, floor, the window to the street high in the back wall, and what falls through it.
function shell({c,p,poly,line,r,k}:Pen,o:{wall:[number,number,number],dado:[number,number,number],window:number,lamp:[number,number,number]|null}){
 const X=wide/2,[wr,wg,wb]=o.wall,[dr,dg,db]=o.dado,n=14
 for(let i=0;i<n;i++){const a=back*i/n,b=back*(i+1.05)/n,v=.34+.50*(i/n)**.8;for(const s of [-1,1]){const e=v*(s*o.window>0?.80:1.06);poly(shade(wr,wg,wb,e),[[s*X,1.25,a],[s*X,1.25,b],[s*X,9,b],[s*X,9,a]]);poly(shade(dr,dg,db,e),[[s*X,0,a],[s*X,0,b],[s*X,1.3,b],[s*X,1.3,a]])}poly(shade(118,108,94,.36+.58*i/n),[[-X,0,a],[X,0,a],[X,0,b],[-X,0,b]])}
 poly(shade(wr,wg,wb,.86),[[-X,1.25,back],[X,1.25,back],[X,9,back],[-X,9,back]]);poly(shade(dr,dg,db,.86),[[-X,0,back],[X,0,back],[X,1.3,back],[-X,1.3,back]]);line('rgba(40,34,26,.55)',.03,[[-X,1.3,back],[X,1.3,back]]);line('rgba(40,34,26,.6)',.10,[[-X,.06,back],[X,.06,back]])
 // Slabs of the floor, the joints open from trolleys.
 for(let i=1;i<6;i++)line('rgba(30,26,20,.35)',.015,[[-X,0,i*.95],[X,0,i*.95]]);for(let i=-3;i<=3;i++)line('rgba(30,26,20,.30)',.015,[[i*.9,0,0],[i*.9,0,back]])
 // The half round window over the door line. What is blue here goes out in the evening.
 const w=o.window,R=1.15,y=4.35,arch=(q:number)=>[[w-q,y-1.5,back],...Array.from({length:17},(_,i)=>[w-q*cos(PI*i/16),y+q*sin(PI*i/16),back]),[w+q,y-1.5,back]];poly(shade(wr,wg,wb,1.05),arch(R+.20));poly('#8ea3b6',arch(R));poly('#a9bccb',[[w-R*.9,y-.4,back],[w+R*.9,y-.2,back],[w+R*.7,y+.75,back],[w-R*.6,y+.9,back]]);for(const e of [-.38,.38])line('#4b4a42',.06,[[w+e*2,y-1.5,back],[w+e*2,y+.9,back]]);for(const e of [-.75,0])line('#4b4a42',.05,[[w-R,y+e,back],[w+R,y+e,back]]);line('#4b4a42',.07,[[w,y-1.5,back],[w,y+R,back]])
 poly('rgba(122,152,190,.20)',[[w*-.6-.9,0,back-.4],[w*-.6+.9,0,back-.4],[w*-.9+1.3,0,1.2],[w*-.9-1.3,0,1.2]]);c.save();c.globalCompositeOperation='lighter';{const [gx,gy]=p(w,y,back),g=c.createRadialGradient(gx,gy,4*k,gx,gy,150*k);g.addColorStop(0,'rgba(60,84,112,.55)');g.addColorStop(1,'rgba(30,44,62,0)');c.fillStyle=g;c.fillRect(-9999,-9999,19999,19999)}
 if(o.lamp){const [gx,gy]=p(...o.lamp),g=c.createRadialGradient(gx,gy,2*k,gx,gy,130*k);g.addColorStop(0,'rgba(150,104,48,.80)');g.addColorStop(.3,'rgba(92,60,24,.50)');g.addColorStop(1,'rgba(50,30,10,0)');c.fillStyle=g;c.fillRect(-9999,-9999,19999,19999)}c.restore()
 // Damp has come through beside the pipe, and somebody has painted over half of it.
 for(let i=0;i<5;i++){const x=(r()-.5)*5.2,h=2+4*r();poly(`rgba(70,58,40,${.05+.07*r()})`,[[x,h,back],[x+.5+.5*r(),h+.2,back],[x+.4,h-1.4*r()-.4,back],[x-.2,h-1.1,back]])}line('#6c665a',.07,[[-X+.35,0,back],[-X+.35,8.6,back]])
}
const lampAt=({c,p,line,k}:Pen,o:[number,number,number])=>{line('#2a241c',.025,[[o[0],9,o[2]],o]);const [x,y]=p(...o);c.fillStyle='#fff3d2';c.beginPath();c.arc(x,y,5*k,0,7);c.fill()}
const door=({poly,line}:Pen,x:number,d:number,open:boolean,h=2.35)=>{poly('#8d8069',[[x-.66,0,d],[x+.66,0,d],[x+.66,h+.16,d],[x-.66,h+.16,d]]);poly(open?'#c99b5c':'#5b4a36',[[x-.52,0,d],[x+.52,0,d],[x+.52,h,d],[x-.52,h,d]]);if(open){poly('#e4bd80',[[x-.2,0,d],[x+.52,0,d],[x+.52,h,d],[x-.2,h,d]]);poly('#4a3b2a',[[x-.52,0,d],[x-.52,h,d],[x-.86,h-.05,d-.55],[x-.86,-.02,d-.55]])}else{for(const [a,b] of [[.2,1.0],[1.15,2.15]])for(const e of [-.27,.27])line('rgba(28,20,12,.6)',.025,[[x+e-.19,a,d],[x+e+.19,a,d],[x+e+.19,b,d],[x+e-.19,b,d],[x+e-.19,a,d]]);line('#c8a455',.05,[[x+.42,1.05,d],[x+.44,1.05,d]])}}
// A coat on a hook: shoulders, a fall, a dark fold.
const coats=['#20262e','#4a3a28','#6b2a2c','#31402f','#80704f','#1c1f22','#5a6470','#9a8a66'],coat=({poly,r}:Pen,x:number,y:number,d:number,s:number)=>{const c=coats[floor(8*r())],l=(.75+.40*r())*s,w=.21*s;poly(c,[[x-.05,y,d],[x+.05,y,d],[x+w,y-.14*s,d],[x+w*1.15,y-l,d],[x-w*1.1,y-l*.97,d],[x-w,y-.14*s,d]]);poly('rgba(0,0,0,.32)',[[x+.01,y-.1,d],[x+.05,y-.1,d],[x+.09,y-l,d],[x+.02,y-l,d]]);poly('rgba(255,236,200,.10)',[[x-w,y-.14*s,d],[x-w*.5,y-.08,d],[x-w*.7,y-l,d],[x-w*1.1,y-l*.97,d]])}
const chair=({line}:Pen,x:number,y:number,d:number,c:string,s=1)=>{line(c,.045,[[x-.20*s,y,d],[x-.19*s,y+.92,d+.02],[x+.19*s,y+.92,d+.02],[x+.20*s,y,d]]);line(c,.07,[[x-.22*s,y+.46,d],[x+.22*s,y+.46,d]]);line(c,.03,[[x-.19*s,y+.70,d],[x+.19*s,y+.70,d]])}
const rooms:((q:Pen,flip:boolean)=>void)[]=[
 // The cloakroom: two rails, a counter, a stand that somebody has carried in for the owners.
 (q,more)=>{const {poly,line,r}=q,l:[number,number,number]=[.5,3.3,3.6];shell(q,{wall:[206,192,160],dado:[96,112,98],window:-1.1,lamp:l});door(q,1.95,back,true)
  for(const [y,d,n] of more?[[1.95,4.6,11]]:[[1.95,4.6,10],[1.95,3.3,6]]){const x0=-2.6,x1=d>4?1.0:-.6;line('#8c8f8e',.05,[[x0,y+.06,d],[x1,y+.06,d]]);for(const x of [x0,x1])line('#6f7271',.05,[[x,0,d],[x,y+.08,d]]);for(let i=0;i<n;i++)if(r()>.16)coat(q,x0+.2+(x1-x0-.4)*i/(n-1)+.05*(r()-.5),y,d-.02,1)}
  line('#4a2f1c',.06,[[1.3,0,2.2],[1.3,1.9,2.2]]);for(const e of [-.24,.24]){line('#4a2f1c',.045,[[1.3,1.55,2.2],[1.3+e,1.85,2.2]]);line('#4a2f1c',.05,[[1.3,.14,2.2],[1.3+e*1.1,0,2.2]])}coat(q,1.08,1.82,2.18,1.05);if(!more)coat(q,1.52,1.84,2.18,.9);poly('#2b1d15',[[1.18,1.96,2.2],[1.42,1.96,2.2],[1.40,2.08,2.2],[1.20,2.08,2.2]]);lampAt(q,l)},
 // Chairs of three balls and one funeral, stacked by height, and tables on their sides.
 (q,more)=>{const {poly,line,r}=q,l:[number,number,number]=[-1.3,3.6,3.0];shell(q,{wall:[190,186,170],dado:[132,104,74],window:.9,lamp:more?null:l});door(q,-1.9,back,false)
  for(const [x,d,n,c] of [[-.7,4.7,9,'#b08d4c'],[-.1,4.6,11,'#b08d4c'],[.55,4.7,6,'#a98a50'],[1.5,3.9,7,'#8c3034'],[2.15,3.8,4,'#8c3034']] as const)for(let i=0;i<n;i++)chair(q,x+.025*i*(r()-.3),.13*i,d,i%3===2?'#7d6334':c)
  for(let i=0;i<4;i++){const x=-2.6+.09*i;poly(i%2?'#7a5a3a':'#8a6946',[[x,0,3.4-.1*i],[x+.07,0,3.4-.1*i],[x+.35,1.75,3.5-.1*i],[x+.28,1.75,3.5-.1*i]])}
  chair(q,.35,0,1.7,'#b08d4c',1.05);if(more){poly('#b9b3a2',[[-2.4,0,1.9],[-1.0,0,1.9],[-1.1,.95,2.0],[-2.2,1.15,2.0]]);line('rgba(60,54,42,.5)',.03,[[-1.9,.05,1.9],[-1.75,1.0,2]])}else lampAt(q,l)},
 // The painter comes on Mondays. Half of the wall is new, and his tower stands where it stood.
 (q,more)=>{const {poly,line}=q,l:[number,number,number]=[1.7,2.5,2.6];shell(q,{wall:[168,150,112],dado:[92,84,66],window:-.7,lamp:l})
  poly('rgba(226,218,194,.92)',[[-3.0,1.3,back],[more?1.2:-.2,1.3,back],[more?1.0:.1,2.4,back],[more?1.35:-.3,3.7,back],[more?.9:.25,5.1,back],[more?1.1:-.1,6.6,back],[-3.0,7.2,back]]);{const w=-.7,R=1.15,y=4.35;poly('#8ea3b6',[[w-R,y-1.5,back],...Array.from({length:17},(_,i)=>[w-R*cos(PI*i/16),y+R*sin(PI*i/16),back]),[w+R,y-1.5,back]]);for(const e of [-.76,0,.76])line('#4b4a42',.06,[[w+e,y-1.5,back],[w+e,y+.85,back]]);line('#4b4a42',.05,[[w-R,y-.1,back],[w+R,y-.1,back]])}
  poly('#b7b09c',[[-2.7,0,4.9],[2.3,0,4.9],[2.7,0,2.0],[-2.3,0,2.2]]);poly('rgba(90,80,60,.35)',[[-1,0,4.2],[.8,0,3.0],[1.1,0,3.1],[-.6,0,4.4]])
  const x0=-.9,x1=1.35;for(const d of [4.5,3.4]){for(const x of [x0,x1])line('#a9aeae',.055,[[x,0,d],[x,4.9,d]]);for(const y of [.5,2.2,4.1])line('#9a9f9f',.045,[[x0,y,d],[x1,y,d]]);line('#8b9090',.035,[[x0,.5,d],[x1,2.2,d]]);line('#8b9090',.035,[[x1,2.2,d],[x0,4.1,d]])}for(const y of [2.25,4.15]){poly('#a58253',[[x0-.15,y,3.4],[x1+.15,y,3.4],[x1+.15,y+.07,3.4],[x0-.15,y+.07,3.4]]);poly('#7b603c',[[x0-.15,y,3.4],[x1+.15,y,3.4],[x1+.15,y,4.5],[x0-.15,y,4.5]])}
  line('#b98d54',.05,[[1.75,0,2.7],[1.35,3.6,3.4]]);line('#b98d54',.05,[[2.1,0,2.7],[1.72,3.6,3.4]]);for(let i=1;i<11;i++)line('#a67d49',.035,[[1.75-.036*i,.33*i,2.7+.064*i],[2.1-.035*i,.33*i,2.7+.064*i]]);for(const [x,c] of [[-1.7,'#e3dcc6'],[-1.35,'#c8c4b6'],[-1.95,'#93402e']] as const)poly(c,[[x-.13,0,2.5],[x+.13,0,2.5],[x+.15,.30,2.5],[x-.15,.30,2.5]]);poly('#d9d2bc',[[.1,2.32,3.4],[.45,2.32,3.4],[.47,2.62,3.4],[.08,2.62,3.4]]);lampAt(q,l)},
 // The office: shelves, a desk under a lamp, a plan on the wall, a bicycle that must not stay outside.
 (q,more)=>{const {poly,line,r}=q,l:[number,number,number]=[-1.2,1.55,3.9];shell(q,{wall:[198,196,178],dado:[72,88,94],window:1.5,lamp:l});door(q,.2,back,!more)
  for(let j=0;j<6;j++){const y=.3+.42*j;poly('#6a5236',[[-2.8,y-.04,back-.05],[-.8,y-.04,back-.05],[-.8,y,back-.05],[-2.8,y,back-.05]]);let x=-2.75;while(x<-.95){const w=.05+.07*r(),h=.24+.1*r();if(r()>.14)poly(['#7d2f2a','#2f4a5c','#b5a67c','#3a4a36','#c9c1a8','#26282a'][floor(6*r())],[[x,y,back-.06],[x+w,y,back-.06],[x+w,y+h,back-.06],[x,y+h,back-.06]]);x+=w+.012}}
  poly('#5d4329',[[-2.3,.70,3.6],[-.5,.70,3.6],[-.5,.78,3.6],[-2.3,.78,3.6]]);poly('#3e2c1b',[[-2.2,0,3.6],[-1.6,0,3.6],[-1.6,.7,3.6],[-2.2,.7,3.6]]);for(const x of [-.6])line('#3e2c1b',.06,[[x,0,3.6],[x,.7,3.6]]);poly('#e9e3d0',[[-1.5,.79,3.6],[-1.1,.79,3.6],[-1.05,.86,3.7],[-1.45,.86,3.7]]);line('#2e2a22',.04,[[-1.2,.8,3.7],[-1.2,1.5,3.8]]);poly('#d8b36a',[[-1.42,1.5,3.8],[-.98,1.5,3.8],[-1.08,1.72,3.8],[-1.32,1.72,3.8]])
  poly('#ded6bd',[[1.0,1.5,back-.03],[2.3,1.5,back-.03],[2.3,2.5,back-.03],[1.0,2.5,back-.03]]);for(let i=0;i<5;i++)line('rgba(60,70,90,.6)',.02,[[1.1+.2*i,1.6+.1*(i%3),back-.03],[1.3+.2*i,2.3-.1*(i%2),back-.03]])
  if(!more){const y=.34,d=2.0;for(const x of [1.05,2.05]){const n=18;line('#1e2224',.035,Array.from({length:n+1},(_,i)=>[x+.33*cos(2*PI*i/n),y+.33*sin(2*PI*i/n),d]))}line('#8b2f2a',.035,[[1.05,y,d],[1.35,.85,d],[1.88,.85,d],[1.52,y,d],[1.05,y,d]]);line('#8b2f2a',.035,[[1.35,.85,d],[1.52,y,d]]);line('#8b2f2a',.035,[[2.05,y,d],[1.86,1.0,d]]);line('#2a2624',.05,[[1.24,.95,d],[1.45,.95,d]])}else{chair(q,1.4,0,2.6,'#6b4a2a');coat(q,1.4,1.0,2.55,.7)}}
]
// Which room stands behind which arch, and by whose hand it hangs mirrored. Two doors of
// a wall in five are shut: there only the lobby shows, nearly dark.
export function groundRooms(low:boolean){
 const W=low?256:384,H=round(W*tall/wide),map=canvasTexture(W*4,H*2,c=>{const s=W/wide,k=W/256
  for(let i=0;i<8;i++){c.save();c.translate((i%4)*W,(i>>2)*H);c.beginPath();c.rect(0,0,W,H);c.clip();const r=dice(311+i*17),eye=2.3
   const p=(x:number,y:number,d:number):[number,number]=>{const q=1/(1+d/21);return [W/2+x*s*q,H-eye*s-(y-eye)*s*q]},path=(q:number[][])=>{c.beginPath();for(const [x,y,d] of q)c.lineTo(...p(x,y,d))}
   rooms[i%4]({c,p,k,r,poly:(f,q)=>{c.fillStyle=f;path(q);c.fill()},line:(f,w,q)=>{c.strokeStyle=f;c.lineWidth=max(.7,w*s/(1+q[0][2]/21));c.lineJoin='round';path(q);c.stroke()}},i>3)
   // The depth of the wall takes the light away at both sides and in the crown.
   for(const [x0,x1] of [[0,W*.16],[W,W*.84]]){const g=c.createLinearGradient(x0,0,x1,0);g.addColorStop(0,'rgba(10,8,6,.62)');g.addColorStop(1,'rgba(10,8,6,0)');c.fillStyle=g;c.fillRect(min(x0,x1),0,W*.16,H)}{const g=c.createLinearGradient(0,0,0,H*.42);g.addColorStop(0,'rgba(10,8,6,.72)');g.addColorStop(1,'rgba(10,8,6,0)');c.fillStyle=g;c.fillRect(0,0,W,H*.42)}c.restore()}})
 const pos:number[]=[],uv:number[]=[],rgb:number[]=[],ix:number[]=[],r=dice(1907);let was=-1
 for(const side of [0,1,2,3]){const half=gallery.half[side],n=gallery.bays[side],pitch=2*half/n
  for(let j=0;j<n;j++){const u=-half+(j+.5)*pitch,t=r();let i=floor(8*r());if(i%4===was%4)i=(i+1+floor(2*r()))%8;was=i;const m=r()<.5,l=(t<.22?.30:.72+.50*r())
   // The way in goes through the wall of the end with the gate. There is no room there, only above it.
   const cut=side===2?[-1,1].map(k=>clip((-ring.gate+k*way.half-u)*2/wide)):[1,1]
   for(const [a,b,low_] of [[-1,cut[0],0],[cut[0],cut[1],way.high/tall],[cut[1],1,0]]){if(b-a<.01)continue;const e=pos.length/3
    for(const [q,v] of [[a,low_],[b,low_],[b,1],[a,1]]){pos.push(...onSide(side,u+q*wide/2,v*tall,-3.50));const f=(m?-q:q)*.496+.5;uv.push((i%4+f)/4,1-((i>>2)+1-v*.994-.003)/2);rgb.push(l,l*(.95+.05*t),l*(.90+.08*t))}
    ix.push(e,e+1,e+2,e,e+2,e+3)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals();map.anisotropy=low?2:8
 const mat=new T.MeshBasicMaterial({map,vertexColors:true})
 // After dark the street gives nothing: whatever is blue in the picture was daylight. And one
 // lamp in a store is less than a hundred in a salon.
 mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  #if defined(USE_FOG)&&defined(FOG_EXP2)
  if(fogDensity>3.5)diffuseColor.rgb*=vec3(.66,.60,.50)*mix(1.,.045,smoothstep(1.04,1.30,sampledDiffuseColor.b/max(sampledDiffuseColor.r,.002)));
  #endif`)}
 mat.customProgramCacheKey=()=>'palais-rooms'
 // web/light/palace.ts dims it with the rooms upstairs, under their name.
 const o=new T.Mesh(g,mat);o.name='Light in the salons';o.userData.noShadow=true;return o
}
