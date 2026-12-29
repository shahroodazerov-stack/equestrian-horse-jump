// The racecourse of Chantilly on the days of the show, in metres of the ring: x to the right, -z towards the castle.
// The tracks, the paths and the plan of the stables are OpenStreetMap (ODbL). Where the tents, the stand and the
// flags stand was worked out from photographs of the shows of 2023 to 2026.
import {limes} from './chantilly-town'
import {rand} from '../mesh'
import {height,placeOf} from '../estate'
import type {Plant} from '../groves'
import {lie,type Spot} from './real/ground'
import type {Walk} from './real/terrace'

const {abs,hypot,max,min}=Math
// The survey leaves this box to us (`own` in tools/assets/places/sites.py).
export const box=[-140,-252,190,165] as const
export const half=50,near=60,far=-90.7
type Line=readonly (readonly [number,number])[]
// The sand track lies next to the ring, the grass track outside it. From the west round by the castle to the east.
export const sandIn:Line=[[-63,170],[-72,105],[-77,57],[-78,3],[-71,-72],[-65,-109],[-55,-137],[-44,-161],[-24,-186],[1,-203],[23,-212],[48,-215],[67,-215],[89,-209],[114,-194],[137,-170],[155,-135],[165,-101],[172,-69],[181,-9],[200,120],[207,170]]
export const sandOut:Line=[[-75,170],[-89,110],[-95,78],[-95,10],[-92,-60],[-89,-82],[-83,-109],[-75,-133],[-62,-158],[-46,-181],[-27,-201],[1,-220],[27,-227],[56,-230],[82,-225],[104,-216],[123,-203],[143,-185],[158,-163],[170,-140],[181,-108],[188,-72],[197,-10],[216,120],[223,170]]
export const turfOut:Line=[[-114,170],[-120,100],[-119,40],[-112,-35],[-106,-111],[-95,-159],[-76,-200],[-52,-228],[-18,-253],[23,-268]]
// The path at the foot of the stables, and the lane of the grooms across the west end.
const path:Line=[[-135,165],[-131,60],[-121,-35],[-111,-125],[-99,-170],[-80,-210],[-55,-242]],lane:Line=[[-133,56],[-100,60],[-69,65],[-44,86],[0,89],[55,86],[92,72],[136,78],[167,110],[190,118]]
const ease=(a:number,b:number,v:number)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
// The ring is level. From it the turf climbs a little to the stables and falls to the castle and to the stand.
export function rise(x:number,z:number){
 const d=max(abs(x)-half-6,far-5-z,z-near-26,0),y=(.95*ease(-56,-122,x)-.012*max(0,x-64)-.011*max(0,-z-100)+.004*max(0,z-90))*ease(0,14,d),land=placeOf('chantilly')
 const w=max(1-ease(0,x<-100?9:34,min(x-box[0],99)),1-ease(0,34,min(box[2]-x,z-box[1],box[3]-z)));return land&&w>0?y+(height(land,x,z)-y)*w+.04*w:y
}
const YEW=[.36,.30,.27] as const,THUJA=[1.33,1.10,.785] as const,FAR=[1.06,.94,.72] as const,GOLD=[.80,.45,.14] as const
// The survey fills this corner of the park with a wood. The photographs show a garden, and every tree of it stands below.
export const garden=(x:number,z:number)=>x>-136&&x<-56&&z>-352&&z<-244||hypot(x+103,z+420)<9
// The old trees between the tracks and the park of the castle, and those along the road behind the stand.
export function trees(){
 const r=rand(1719),list:(Omit<Plant,'y'>&{up?:number})[]=[]
 const plant=(name:string,x:number,z:number,w:number,h:number,dye?:readonly [number,number,number])=>list.push({kind:'olive',name,x,z,w,h,yaw:6.283*r(),tint:.94+.12*r(),dye,grown:name.startsWith('hazel')})
 const wood=(line:Line,wide:number,n:number,h0:number,h1:number,names:readonly string[],dye?:readonly [number,number,number]|'dry')=>{let all=0;for(let i=1;i<line.length;i++)all+=hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]);for(let j=0;j<n;j++){let s=all*(j+.8*r())/n,i=1;for(;i<line.length-1;i++){const l=hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]);if(s<l)break;s-=l}
  const [a,b]=line[i-1],[c,d]=line[i],l=hypot(c-a,d-b),t=min(1,s/l),o=wide*(r()-.5),h=(h0+(h1-h0)*r()**1.3)*(r()<.07?1.22:1),sunk=o>0===(line[0][0]<0&&line[1][0]<0)?.24:.12;list.push({kind:'olive',name:names[Math.floor(r()*names.length)],x:a+(c-a)*t-(d-b)/l*o,z:b+(d-b)*t+(c-a)/l*o,h:h*(1+sunk),w:h*(.38+.14*r()),yaw:6.283*r(),tint:.50+.40*r(),up:-h*sunk*(.8+.4*r()),dye:dye==='dry'?([[1.22,.93,.66],[1.12,.98,.70],[1.32,1.02,.62]] as const)[r()*3|0]:dye??(r()<.3?[1.06,.97,.80]:[.94,1,.98])})}}
 // Left of the castle as one looks from the ring, up to the corner of the stables.
 wood([[-150,-262],[-172,-330],[-196,-400],[-176,-470]],34,74,14,22,['oak1+','oak2+','maple1+','leaf1'],'dry')
 // Behind it the forest of Chantilly goes on to the horizon. It climbs the slope on the right, behind the house of Enghien.
 wood([[-330,-540],[-250,-600],[-170,-645],[-80,-658],[-30,-660]],40,96,31,37,['oak2+','oak0+','maple2+','leaf0'],FAR)
 wood([[-36,-662],[10,-668],[60,-678],[125,-652],[190,-585]],42,84,34,42,['oak2+','oak0+','maple2+','birch1+','oak1+'],FAR)
 // Right of it the same, and further round the edge of the forest.
 wood([[72,-376],[120,-346],[170,-318],[222,-270],[262,-200]],46,100,19,28,['oak2+','oak1+','maple1+','maple2+','leaf0'])
 // Before the terrace two limes that have grown into each other.
 plant('maple2+',14,-394,13,27);plant('oak1+',23,-389,11.5,25)
 // The garden between the ring and the left half of the castle, tree by tree from two photographs: broad crowns and a
 // clump of tall thujas on the left, then yews that step down to the right, a round one by itself, gold and green shrubs at the lake.
 for(const [name,x,z,w,h,dye] of [
  ['oak1+',-128,-296,12,21],['maple1+',-119,-303,11,20],['leaf1',-111.5,-290,11,20.5],['cypress2',-105.3,-286.5,5.0,20.6,THUJA],['cypress3',-102.9,-284.6,5.8,25.6,THUJA],['cypress2',-100.4,-287.5,5.6,24.2,THUJA],['cypress3',-98.2,-285.2,5.4,22.0,THUJA],['cypress2',-96.6,-289.4,5.2,24.9,THUJA],['oak2+',-93.6,-292,12.5,24],['maple1+',-87.5,-287,9.5,18.4],
  ['oak0+',-122,-318,12,22],['oak2+',-108,-322,12,23],['maple2+',-97,-314,11,21],['hazel0',-84.5,-279,10.5,18.2,YEW],['hazel1',-78.3,-280,10.5,17.4,YEW],['hazel0',-73.4,-283,10.5,15.9,YEW],['hazel1',-69.6,-278,8.6,12.6,YEW],['hazel0',-81.5,-271,9,11,YEW],['hazel1',-75,-273,8.4,9.4,YEW],
  ['hazel0',-95.8,-420,8.2,19.5,YEW],['hazel1',-90.2,-419,6.4,16.4,YEW],['hazel1',-86.6,-436,8,14.8,GOLD],['hazel0',-81.6,-437,7,13.9,GOLD],['hazel0',-101.5,-424,7,11.6,[.62,.55,.40]],['hazel1',-97.4,-428,6,10.8,[.50,.20,.32]]
 ] as [string,number,number,number,number,(readonly [number,number,number])?][])plant(name,x,z,w,h,dye??(x*7%3>1?[1.26,1.0,.68]:[1.14,.96,.72]))
 // The edge of the forest along the south side of the racecourse: loose crowns with sky between them, which stand just over the
 // peaks of the tents where the castle is and get lower and further apart towards the start of the racecourse.
 wood([[262,-215],[266,-130],[270,-60]],34,46,20,28,['oak2+','oak1+','maple1+','leaf1'],'dry');wood([[268,-60],[272,60]],40,34,14,22,['maple1+','leaf1','oak2+','birch1+'],'dry');wood([[272,60],[282,140],[300,205]],40,34,9,16,['oak1+','maple1+','leaf1','maple2+'],'dry')
 // The limes the town clips, crown to crown before the houses, and the trees that look over the roofs out of the courtyards.
 for(const [x,z,h] of limes(r)){plant('maple2+',x,z,7.4,h,[.66,.80,.62]);list.at(-1)!.kind='olive'}
 for(const [name,x,z,w,h] of [['birch1+',-214,125.5,9,17],['oak1+',-238,162,12,19],['maple1+',-232,215,11,18],['poplar2+',-262,232,7,24],['oak2+',-246,252,13,20],['birch2+',-226,291,8,16],['maple1+',-262,310,13,21],['oak1+',-250,334,13,19],['poplar1+',-272,362,7,23],['maple2+',-248,386,12,18],['oak2+',-262,412,14,21],['maple1+',-236,440,12,17]] as const)plant(name,x,z,w,h,[.86,.92,.80])
 // Behind the grandstand of the racecourse the forest closes the view, darker than the stone before it, and before the first houses of the
 // town stand the limes of the paddock.
 wood([[352,150],[372,260],[384,360],[392,470],[398,560]],46,104,17,25,['oak2+','oak1+','maple1+','leaf1','oak0+'],[.80,.86,.80]);wood([[338,232],[346,276]],16,6,11,17,['maple1+','oak1+'],[.90,.94,.84]);wood([[330,468],[322,520],[306,590],[280,650]],34,30,14,21,['maple1+','oak2+','leaf1','maple2+'],[.88,.94,.84])
 return list
}
export function ground(sc:Parameters<typeof lie>[0],rail:Walk,low:boolean){
 const n=low?132:264,L=rail.length,base=Array.from({length:n},(_,k)=>L*k/n),[x0,z0,x1,z1]=box,r=rand(1735)
 const lines:Spot[][]=[-.35,1.5,4,7,12,20].map(d=>base.map((s):Spot=>rail.at(s,d))),last=lines[lines.length-1]
 const rim=base.map((_,k):Spot=>{const [x,z]=last[k],a=(x-8)/half,b=(z+15)/80,l=hypot(a,b),u=a/l,v=b/l,t=min(u>0?(x1-x)/u:u<0?(x0-x)/u:1e9,v>0?(z1-z)/v:v<0?(z0-z)/v:1e9);return [x+u*t,z+v*t]})
 for(const [x,z] of [[x0,z0],[x1,z0],[x1,z1],[x0,z1]]){let best=0,e=1e9;rim.forEach((p,k)=>{const q=hypot(p[0]-x,p[1]-z);if(q<e){e=q;best=k}});rim[best]=[x,z]}
 for(const u of low?[.2,.45,.7,.88]:[.08,.17,.27,.38,.5,.62,.74,.84,.93])lines.push(last.map((p,k):Spot=>[p[0]+(rim[k][0]-p[0])*u,p[1]+(rim[k][1]-p[1])*u]));lines.push(rim)
 const trace=(c:CanvasRenderingContext2D,p:Line)=>p.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z)),stroke=(c:CanvasRenderingContext2D,p:Line,w:number)=>{c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();trace(c,p);c.stroke()}
 return lie(sc,{lines,box:[...box],rise,low,name:'Racecourse of Chantilly',tones:{grass:0x6d7a3c,dry:0x978b58,gravel:0xd0b384,paving:0x8f8c86,litter:0x9c8055},
  paint:c=>{
   // Where people stand and walk for four days: along the boards, before the tents, behind the stand.
   for(const [x,z,w,h,k] of [[-52,-15,5,158,.42],[0,-94.5,106,7,.45],[62,-15,24,110,.62],[4,74,96,24,.60],[40,68,26,20,.72],[80,-15,16,120,.5]])for(let i=0;i<w*h/22;i++){const X=x+(r()-.5)*w,Z=z+(r()-.5)*h,q=1.5+3.5*r(),g=c.createRadialGradient(X,Z,0,X,Z,q);g.addColorStop(0,`rgba(0,210,0,${k*(.5+.5*r())})`);g.addColorStop(1,'rgba(0,160,0,0)');c.fillStyle=g;c.fillRect(X-q,Z-q,2*q,2*q)}
   c.fillStyle='#f00';c.beginPath();trace(c,sandIn);for(let i=sandOut.length-1;i>=0;i--)c.lineTo(...sandOut[i]);c.closePath();c.fill()
   c.strokeStyle='#f00';stroke(c,path,5.2);stroke(c,lane,4.2);c.fillStyle='#f00';c.beginPath();c.moveTo(-124,-60);c.lineTo(-118,-28);c.lineTo(-134,-28);c.lineTo(-136,-60);c.fill()
   // The harrow leaves its lines along the sand track.
   c.strokeStyle='rgba(150,50,30,.35)';for(const t of [.2,.42,.66,.86])stroke(c,sandIn.map((p,i)=>{const q=sandOut[min(sandOut.length-1,Math.round(i*(sandOut.length-1)/(sandIn.length-1)))];return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t] as const}),.35)
  },
  shade:c=>{
   c.fillStyle='rgba(0,0,0,.62)';for(const [a,b,d,e] of [[-46,63,8,83],[54.5,-45,65,7],[57.5,11,69,24],[58,-66,71,-53],[49,-110.5,33,-99.5],[16,-97.5,24,-93]])c.fillRect(min(a,d),min(b,e),abs(d-a),abs(e-b))
   const g=c.createLinearGradient(-131,0,-120,0);g.addColorStop(0,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(-136,-135,20,180)
  }
 })
}
