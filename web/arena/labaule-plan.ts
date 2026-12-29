// The Stade François André in La Baule in the week of the international show, in metres of the ring: x to the right, which is
// south, -z ahead, which is east. The canal, the streets and the houses are OpenStreetMap (ODbL). The stand, the club house, the
// terraces, the pond and every tree along the canal were measured in the air photo of the IGN, what is put up for the week in photographs of
// 2021 to 2026 and in the plan of the organisers. See arenas/real/labaule in the project files.
import {rand} from '../mesh'
import {height,placeOf} from '../estate'
import type {Plant} from '../groves'
import {lie,type Spot} from './real/ground'
import type {Walk} from './real/terrace'

const {abs,floor,hypot,max,min}=Math
// The survey leaves this box to us (`own` in tools/assets/places/sites.py).
export const box=[-62,-108,62,150] as const
// The big stand on the right: where its first tread lies, its ends, and the way it goes up.
export const stand={x:42.5,z0:-46,z1:53.8,y:2.62,rows:15,tread:.8,rise:.36} as const
// The stand at the far end stands on the ground floor of a long flat building.
// The house with the screen beside the far stand: middle of its front, and which way it looks.
export const screenHouse=[28.3,-71.4,.04] as const
export const east={x0:-43.4,x1:14.6,z:-71.6,rows:10,tread:.77,rise:.36,y:.62} as const
export const pond:readonly Spot[]=[[1.2,-7.7],[-1.3,-9.2],[-1.8,-12.2],[-1.3,-16.8],[-2.8,-20.3],[-2.8,-22.4],[-1.3,-22.9],[2.2,-19.3],[4.8,-16.8],[6.1,-14.7],[5.5,-12.2],[3.2,-8.7]]
export const kiosk=[-1.9,-9.4] as const
// The basin of the water jump: its middle, half its size across the way and along it, and the way it is jumped.
export const basin={x:9.8,z:-11.9,half:3.4,deep:2.15,yaw:.245} as const
type Line=readonly (readonly [number,number])[]
const ease=(a:number,b:number,v:number)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
// Everything here was once the bed of the marsh, and is as flat as that. Only the path along the canal lies half a metre higher.
export function rise(x:number,z:number){
 const y=.55*ease(-51,-56,x),land=placeOf('labaule'),w=max(1-ease(0,5,min(x-box[0],99)),1-ease(0,9,min(box[2]-x,99)),1-ease(0,16,min(z-box[1],box[3]-z)));return land&&w>0?y+(height(land,x,z)-y)*w+.04*w:y
}
// The old cypresses of Monterey along the canal, one row that nobody planted straight, and lower ones and pines round them.
export function trees(){
 // The conifers of the photographs are olive, 94 parts of red to a hundred of green (0019), and in the shade no brighter than the hedge. Ours had 68 and
 // shone mint green against the sky.
 const r=rand(1926),list:(Omit<Plant,'y'>&{up?:number})[]=[],put=(x:number,z:number,h:number,name:string,wide=.62,kind:Plant['kind']='pine')=>list.push({kind,name,x,z,h,w:h*wide*(.92+.16*r()),yaw:6.283*r(),tint:.74+.26*r(),...(name==='monterey1'?{dye:[1.38,.93,.62] as const}:name==='pine1'?{dye:[.80,.68,.42] as const}:name.startsWith('monterey')?{dye:[1.20,.96,.60] as const}:{})})
 // From the east stand, left to right: a broad pyramid, the two giants over the flags with their boughs in layers, three pyramids that
 // close up behind the last flags, a third giant before the screen, and then low and high in turn down to the end of the canal.
 for(const [x,z,h,k,wide] of [[-47.5,4.6,15.6,1,.72],[-47.4,-4.6,22.4,0,.70],[-48.2,-13.0,24.2,2,.74],[-50.6,-20.8,16.2,1,.54],[-49.2,-25.6,18.2,1,.52],[-51.4,-30.0,16.0,1,.58],[-47.6,-36.4,19.6,0,.80],[-49.4,-43.5,15.8,1,.56],[-51.4,-50.6,20.6,2,.72],[-50.2,-59.6,18.4,2,.66],[-52.8,-69.0,20.4,0,.74],[-51.6,-78.0,17.6,2,.68]] as const)put(x,z,h,'monterey'+k,wide)
 for(const [x,z,h] of [[-56.6,-36,12],[-56,-54,11.5],[-57.5,-72,12],[-54,-88,13],[-46,-92,14]] as const)put(x,z,h,r()<.6?'monterey1':'pine1',.27)
 // Behind the bank it is open: hedge, slate roofs and sky between the big stems, and one broad dark round of a tree between the houses.
 put(-104,-25.2,11.4,'monterey2',.52)
 // Between them the young ones, pointed and close together, green down to the grass: from the ring the row is one dark mass
 // with many points, except behind the stone bank.
 for(const [x,z,h] of [[-53.4,-31.6,12.5],[-52.2,-37,14.2],[-53.6,-44.6,12.6],[-51.4,-46.4,9.4],[-54.6,-49,14.6],[-52.8,-54,13],[-49.4,-87.6,13.2],[-52,-93.4,11.4],[-45,-97.6,12.6]] as const)put(x+.8*(r()-.5),z+1.2*(r()-.5),h*(.94+.12*r()),'monterey1',.36+.12*r())
 // The round bush of a tree at the corner of the terrace, and what grows between the big ones.
 put(-49.4,11.2,8.2,'oak0+',.5,'olive');for(const [x,z,h] of [[-44.2,-35.5,3.2],[-46,-45,3.8],[-47.4,-55,3.6],[-48.2,-64,4],[-51.2,-41.8,3.4],[-52.4,-57.4,3.8],[-52.6,-68.2,3.4],[-50.2,-79.6,3.8]] as const){put(x,z,h,'bush'+Math.floor(3*r()),.6,'scrub');list.at(-1)!.dye=[.52,.60,.40]}
 // Behind the club house, and in the yards round the stables.
 for(const [x,z,h] of [[-53.5,84,12],[-49.5,93,13],[-56,96,11]] as const)put(x,z,h,r()<.5?'monterey2':'pine1',.3)
 // The town begins at once behind the club house and beyond the warm-up: from the stand one sees tops of trees there, never open country.
 for(const [x,z,h] of [[-60.5,66,13],[-63.5,78,15],[-68,58,12],[-70.5,71,14.5],[-66,90,13.5],[-76,84,15.5],[-80,64,13],[-74,102,14],[-60,108,12.5],[-86,96,15],[-54,118,13],[-68,122,14.5]] as const){const k=floor(3*r());put(x,z,h,['monterey0','monterey2','pine1'][k],[.5,.46,.32][k])}
 for(const [x,z,h] of [[-44,156,12],[-36,163,14.5],[-27,157,10.5],[-19,166,12.5],[-10,160,16.5],[-6,163,15.5],[3,170,12],[12,158,11],[19,165,13.5],[29,171,17.5],[33,161,11.5],[43,166,12.5],[52,158,14],[61,163,11.5],[66,148,12.5],[68,130,13],[66,112,11.5],[70,96,13.5]] as const){const k=h>15?0:1+floor(3*r());put(x,z,h,['monterey1','monterey2','oak0+','roman4'][k],[.22,.46,.62,.42][k],k===2?'olive':'pine')}
 // Over the end of the big stand stand old cypresses of the coast, flat on top and dark, with the light under their boughs.
 for(const [x,z,h,k] of [[71,70,13.5,0],[78,78,12,2],[84,88,14,0],[74,90,11,2],[90,76,12.5,1],[80,102,13,0]] as const)put(x,z,h,'monterey'+k,[.82,.5,.74][k])
 // Behind the far stand the roofs of the town show between trees: one pine with a bare stem near the middle, and over the screen
 // two huge old cypresses, dark as ink, with the oaks and maples of a garden to their right.
 for(const [x,z,h,name,wide] of [[-38,-96,13,'monterey1',.3],[-29,-99,14.5,'monterey2',.44],[-19,-97,11.5,'monterey1',.34],[-10.5,-98,17,'monterey0',.52],[-3,-103,10,'oak0+',.6],[13,-102,10.5,'monterey1',.34],[23,-97,12,'pine1',.36],[31,-90,20.5,'monterey0',.95],[37,-94,19,'monterey0',.92],[34,-97,16.5,'monterey2',.80],[70,-88,17,'pine1',.5]] as const)put(x,z,h,name,wide,/oak|maple/.test(name)?'olive':'pine')
 // To the left of its end, as one sees it from the ring: an old cypress with boughs like shelves, two poplars grown into one crown,
 // and round pines with the sun in them. The cypress is brown at the tips.
 for(const [x,z,h,name,wide,dye] of [[41.5,-90,18.5,'monterey0',.86,[1.42,1.22,.80]],[45.5,-95,15.5,'monterey2',.90,[1.30,1.16,.80]],[50.5,-92,18,'oak0+',.62,[1.05,1.22,.86]],[55.5,-90,17,'poplar2+',.50,[1.1,1.2,.9]],[53.5,-81,12.5,'roman4',.86,[1.95,2.05,1.5]],[59.5,-83,15.5,'roman1',.84,[1.85,1.95,1.45]],[65.5,-82,13.5,'roman5',.88,[1.95,2.0,1.45]]] as const){put(x,z,h,name,wide,/oak|poplar/.test(name)?'olive':'pine');list.at(-1)!.dye=dye}
 // The nearest have grown into one another and been cut so often that no branch stands out of the mass any more.
 for(const [x,z,h,name,wide,k] of [[60.5,-65,9.0,'oak1+',1.06,1],[65,-63.4,8.0,'maple1+',1.02,.86],[70.5,-67,9.1,'oak1+',1.10,1.08],[74.5,-64.6,8.5,'maple1+',1.05,.94],[78,-69,9.6,'oak1+',1.05,1.02],[84,-71,9.9,'maple1+',1.04,.9],[89,-75,10.2,'oak1+',1.05,1]] as const){put(x,z,h,name,wide,'olive');list.at(-1)!.dye=[1.62*k,1.16*k,.60*k]}
 for(const [x,z,h,dye] of [[68.6,-61.2,5.9,[1.0,1.22,.62]],[82.5,-61.4,6.6,[1.30,1.24,.92]]] as const){put(x,z,h,'maple2+',.92,'olive');list.at(-1)!.dye=dye}
 put(80.4,-66.4,11.3,'pine1',.50);put(83.6,-68.4,10.4,'pine1',.48)
 for(const [x,z,h] of [[50.5,-77,7.5],[55.5,-72,8.2],[45.8,-82,7],[57.6,-60.5,5.6]] as const){put(x,z,h,'maple2+',.86,'olive');list.at(-1)!.dye=[1.35,1.28,.8]}
 put(69,-71,11.5,'pine1',.62)
 return list
}
export const paddock=[-26.9,80,42,149] as const
export function ground(sc:Parameters<typeof lie>[0],rail:Walk,low:boolean){
 const n=low?120:220,L=rail.length,base=Array.from({length:n},(_,k)=>L*k/n),[x0,z0,x1,z1]=box,r=rand(1927)
 const lines:Spot[][]=[-.35,1,2.5,5,8,12].map(d=>base.map((s):Spot=>{const [x,z]=rail.at(s,d);return [max(x0,min(x1,x)),max(z0,min(z1,z))]})),last=lines[lines.length-1]
 const rim=base.map((_,k):Spot=>{const [x,z]=last[k],a=x/40,b=(z+4)/64,l=hypot(a,b),u=a/l,v=b/l,t=min(u>0?(x1-x)/u:u<0?(x0-x)/u:1e9,v>0?(z1-z)/v:v<0?(z0-z)/v:1e9);return [x+u*t,z+v*t]})
 for(const [x,z] of [[x0,z0],[x1,z0],[x1,z1],[x0,z1]]){let best=0,e=1e9;rim.forEach((p,k)=>{const q=hypot(p[0]-x,p[1]-z);if(q<e){e=q;best=k}});rim[best]=[x,z]}
 for(const u of low?[.3,.65]:[.14,.3,.48,.66,.84])lines.push(last.map((p,k):Spot=>[p[0]+(rim[k][0]-p[0])*u,p[1]+(rim[k][1]-p[1])*u]));lines.push(rim)
 const area=(c:CanvasRenderingContext2D,p:Line)=>{c.beginPath();p.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z));c.closePath();c.fill()}
 return lie(sc,{lines,box:[...box],rise,low,name:'Stade François André',tones:{grass:0x5d693e,dry:0x7d7650,gravel:0xcbb592,paving:0x8d7369,litter:0x64553f},
  paint:c=>{
   // Under the trees along the canal lie needles, and nothing much grows.
   for(let i=0;i<150;i++){const X=-39-20*r(),Z=8-92*r(),q=2+3.5*r(),g=c.createRadialGradient(X,Z,0,X,Z,q);g.addColorStop(0,`rgba(0,220,0,${.35+.5*r()})`);g.addColorStop(1,'rgba(0,160,0,0)');c.fillStyle=g;c.fillRect(X-q,Z-q,2*q,2*q)}
   // The reddish asphalt that runs all round the lawn except under the trees, and the darker lane behind the big stand.
   c.fillStyle='#00f';area(c,[[-22.4,61.2],[38.4,61.2],[38.4,-62],[33,-67.9],[-43.6,-67.9],[-44.4,-70],[-46,-108],[62,-108],[62,150],[-60,150],[-60,79],[-22.4,79]])
   // The terrace of the riders, the yard behind the club house and the path along the canal are gravel.
   c.fillStyle='#f00';area(c,[[-54.5,21],[-40.4,21],[-40.4,49.6],[-54.5,49.6]]);area(c,[[-62,-108],[-57.4,-108],[-55,-60],[-56,-20],[-57,20],[-58.2,150],[-62,150]]);area(c,[[-60,50],[-48,50],[-48,79],[-60,79]])
   // The sand of the warm-up.
   const [a,b,d,e]=paddock;c.fillStyle='#f00';c.beginPath();c.roundRect(a,b,d-a,e-b,8);c.fill()
   // Grass again at the gate, where forty horses a day come in and go out.
   c.fillStyle='#000';area(c,[[-28.6,60],[-22.4,60],[-22.4,73],[-28.6,73]]);for(let i=0;i<26;i++){const X=-25.5+3.4*(r()-.5),Z=61+13*r(),q=.8+1.2*r(),g=c.createRadialGradient(X,Z,0,X,Z,q);g.addColorStop(0,`rgba(0,230,0,${.5+.4*r()})`);g.addColorStop(1,'rgba(0,160,0,0)');c.fillStyle=g;c.fillRect(X-q,Z-q,2*q,2*q)}
  },
  shade:c=>{
   c.fillStyle='rgba(0,0,0,.66)';for(const [a,b,d,e] of [[43,-46,59.4,53.8],[-21,63,39,76],[-43.4,-90,14.6,-72],[-46.6,50.4,-29,77.6],[-53.5,20.8,-40.8,49.2],[-34.5,85,-27.5,148],[46.5,85,55.5,149]])c.fillRect(min(a,d),min(b,e),abs(d-a),abs(e-b))
   for(const [x,z] of trees().filter(t=>t.x<-40&&t.h>7).map(t=>[t.x,t.z])){const g=c.createRadialGradient(x,z,0,x,z,7);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-7,z-7,14,14)}
  }
 })
}
