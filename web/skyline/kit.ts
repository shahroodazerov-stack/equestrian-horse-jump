// A city that is only ever seen from the ring. Every wall goes into one mesh.
// What a wall is made of stands in a row of a small picture, and each corner
// carries the number of its row. Walls that turn away from the ring are left out.
import * as T from 'three'

export type P3=[number,number,number]
const {sin,cos,max,min,hypot,PI}=Math
// 0 windows in a wall, 1 piers from bottom to top, 2 bands of glass, 3 a curtain of glass,
// 4 bare wall, 5 louvres, 6 floors without walls.
// A form of .25 is a wall with holes in which two narrow windows stand side by side, a hand of wall between them.
export type Form=0|.25|1|2|3|4|5|6
// away: metres of air added, for what is drawn nearer than it stands.
// over: the height of the roof that this wall stands on, for the shade in the corner.
// Who is in the building at night: 0 offices, 1 flats, 2 a store or a workshop, 3 nobody.
export type Skin={form:Form,wall:number,trim?:number,glass?:number,shine?:number,storey:number,bay:number,wide:number,tall:number,sill?:number,reveal?:number,
 foot?:number,seed?:number,use?:0|1|2|3,lit?:number,warm?:number,power?:number,flood?:[from:number,span:number,strength:number,warm:number],blinds?:number,aged?:number,plant?:number,away?:number,over?:number}
export const part={face:0,plain:1,lamp:2,leaf:3,pane:4,/* The glass before a balcony: tinted, with a dark room behind it. */rail:5} as const
export type Solid={c:P3[],y0:number,y1:number,skin:number,name:string}
const eyes:P3[]=[];for(const x of [-75,75])for(const y of [0,45])for(const z of [-85,85])eyes.push([x,y,z])
export const luck=(...n:number[])=>{let h=2166136261;for(const v of n){h=Math.imul(h^Math.round(v*977),16777619);h^=h>>>13}h=Math.imul(h^h>>>15,2246822519);return ((h^h>>>13)>>>0)/4294967296}

export class Kit{
 p:number[]=[];n:number[]=[];at:number[]=[];tint:number[]=[];kind:number[]=[];i:number[]=[]
 // What moves: the place it was built at, its share of the way, the way, and the seconds for there and back.
 // A negative time means it only goes one way. own is the one that is being built, counted from 1.
 movers:number[][]=[];own=0
 steam:number[][]=[]
 // The bearing of the sun for the half behind the gate, by day and in the evening. See aside in city.ts.
 back?:[day:number,evening:number]
 // The same for what lies ahead, for a town that has its real sun.
 ahead?:number
 // A town on dry land that is only a part of the view: the hills and the sky of the place stay as they are.
 plain=false
 // By day: how far haze makes one white lamp of the sky, 0 to 1.
 mist=0
 // It stands behind the beach and not beyond the water, so the water does not show it, and out there is nothing but the water.
 dry=false
 // How much of the usual haze lies before it: 1 as at sea, less on a clear day.
 clear=1
 // How light its walls and panes are: 1 as they were painted.
 tone=1
 // How much of the sky's light reaches the walls that have no sun: more where there is white sand and water before them.
 shade=1
 // Times that in the evening, when haze is no lamp any more and the light comes from one side.
 late=1
 // At night, while the sky is not black yet: what its last light is worth on a wall, red, green and blue, and where in it the sun went down, x and z.
 last?:readonly [number,number,number,number,number]
 // How much of its light hangs in the air on a floodlit evening. With the lens shut for white sand the sky over a town is black.
 town=1
 // What the lamps of the town make of the air over it, against the yellow of sodium light: a city with white lamps has a blue haze.
 air:readonly [number,number,number]=[1,1,1]
 // How much of the sky the lit air over the town hides at night. Little of it while the west is still bright.
 hides=1
 // Thin high cloud by day over a town that keeps its photographed sky, 0 none, 1 half white (streaks.ts).
 ice=0
 // 1: it lies two miles off over water. Its windows are smaller than a point, and its glass has only sky and harbour before it.
 afar=0
 // Above 0: a big town in the dry season. Its air is grey-blue and begins at the first house, so the darkest window over there is a slate blue and
 // red plaster stays the colour it is. The number says how thick that air is.
 smog=0
 // How much of the sun a cloud takes from a wall while its shadow lies there: 0 in open sky.
 cloudy=0
 // The colour of the light far off by day, measured in the photograph: miles of sea air turn even brown stone to blue.
 hue:P3=[1,1,1]
 rows:number[][]=[];solids:Solid[]=[];lamps:number[][]=[];feet:{name:string,c:[number,number][]}[]=[]
 constructor(readonly low:boolean){}
 skin(s:Skin){
  const c=(h:number)=>{const k=new T.Color(h);return [k.r,k.g,k.b]},f=s.flood??[0,1,0,3]
  this.rows.push([...c(s.wall),s.aged??.5,...c(s.trim??s.wall),s.form,...c(s.glass??0x20282c),s.shine??.06,s.storey,s.bay,s.wide,s.tall,
   s.sill??.9,s.reveal??.25,s.foot??0,s.seed??this.rows.length*.6180339%1,s.use??0,s.lit??.2,s.warm??3.8,s.power??1,...f,s.blinds??.3,s.plant??0,s.away??0,s.over??0])
  return this.rows.length-1
 }
 private put(q:P3[],n:P3,at:number[][],skin:number,kind:number,tint:number|readonly number[],glow:number){
  const j=this.p.length/3,c=new T.Color(typeof tint==='number'?tint:0)
  q.forEach((v,k)=>{if(typeof tint!=='number')c.set(tint[k]);this.p.push(...v);this.n.push(n[0]*127,n[1]*127,n[2]*127,0);this.at.push(...at[k]);this.tint.push(Math.sqrt(c.r)*255,Math.sqrt(c.g)*255,Math.sqrt(c.b)*255,min(255,glow*51));this.kind.push(skin,kind+16*this.own)})
  for(let k=2;k<q.length;k++)this.i.push(j,j+k-1,j+k)
 }
 // Corners run round as seen from outside, first along the foot, where u is measured. over: along the top.
 // One tint, or one for each corner: the underside of a balcony is dark at the wall and lighter at its edge.
 wall(q:P3[],skin:number,kind:number=part.face,tint:number|readonly number[]=0xffffff,glow=0,u0=0,L?:number,over=false){
  const [a,b]=q,d=q[q.length-1],e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],g=[d[0]-a[0],d[1]-a[1],d[2]-a[2]]
  const n:P3=[e[1]*g[2]-e[2]*g[1],e[2]*g[0]-e[0]*g[2],e[0]*g[1]-e[1]*g[0]],l=hypot(...n)*(over?-1:1);if(Math.abs(l)<1e-6)return
  n[0]/=l;n[1]/=l;n[2]/=l
  if(!this.own&&!eyes.some(o=>n[0]*(o[0]-a[0])+n[1]*(o[1]-a[1])+n[2]*(o[2]-a[2])>0))return
  const w=hypot(e[0],e[2])||1,top=max(...q.map(v=>v[1]))
  this.put(q,n,q.map(v=>[u0+((v[0]-a[0])*e[0]+(v[2]-a[2])*e[2])/w,v[1],L??w,top]),skin,kind,tint,glow)
 }
}
// One building with its own axes: u to the right of someone who looks at its front, w towards him.
export class Site{
 readonly c:number;readonly s:number
 constructor(readonly k:Kit,readonly x:number,readonly z:number,readonly yaw:number,readonly name=''){this.c=cos(yaw);this.s=sin(yaw)}
 at(u:number,y:number,w:number):P3{return [this.x+u*this.c+w*this.s,y,this.z-u*this.s+w*this.c]}
 foot(plan:[number,number][]){this.k.feet.push({name:this.name,c:plan.map(([u,w])=>{const p=this.at(u,0,w);return [p[0],p[2]]})})}
 // A plan goes round against the clock as seen from above, with w towards the viewer at the bottom.
 tube(a:[number,number][],b:[number,number][],y0:number,y1:number,skin:number,kind:number=part.face,tint=0xffffff,glow=0){
  const n=a.length;for(let i=0;i<n;i++){const j=(i+1)%n;this.k.wall([this.at(a[i][0],y0,a[i][1]),this.at(a[j][0],y0,a[j][1]),this.at(b[j][0],y1,b[j][1]),this.at(b[i][0],y1,b[i][1])],skin,kind,tint,glow)}
 }
 solid(plan:[number,number][],y0:number,y1:number,skin:number){this.k.solids.push({c:plan.map(([u,w])=>this.at(u,0,w)),y0,y1,skin,name:this.name})}
 // u0 u1, w0 w1, y0 y1. big: throws a shadow on its neighbours and is seen in the water.
 box(u0:number,u1:number,w0:number,w1:number,y0:number,y1:number,skin:number,kind:number=part.face,tint=0xffffff,glow=0){
  const q:[number,number][]=[[u0,w1],[u1,w1],[u1,w0],[u0,w0]];this.tube(q,q,y0,y1,skin,kind,tint,glow)
  if(kind===part.face&&!this.k.own&&u1-u0>5&&w1-w0>5)this.solid(q,y0,y1,skin)
  if(y1<44)this.k.wall([this.at(u0,y1,w1),this.at(u1,y1,w1),this.at(u1,y1,w0),this.at(u0,y1,w0)],skin,part.plain,kind===part.face?0x6d6a64:tint,kind===part.lamp?glow:0)
  else if(y0>20&&kind!==part.face)this.k.wall([this.at(u0,y0,w0),this.at(u1,y0,w0),this.at(u1,y0,w1),this.at(u0,y0,w1)],skin,kind,tint,glow)
 }
 // The plain things: ledges, tanks, vents.
 lump(u0:number,u1:number,w0:number,w1:number,y0:number,y1:number,skin:number,tint:number,glow=0){this.box(u0,u1,w0,w1,y0,y1,skin,glow?part.lamp:part.plain,tint,glow)}
 round(u:number,w:number,rows:[number,number][],n:number,skin:number,tint:number,kind:number=part.plain,glow=0,turn=0){
  for(let j=1;j<rows.length;j++){const ring=(r:number)=>Array.from({length:n},(_,i):[number,number]=>{const a=-2*PI*i/n+PI/2+turn;return [u+r*cos(a),w+r*sin(a)]});this.tube(ring(rows[j-1][0]),ring(rows[j][0]),rows[j-1][1],rows[j][1],skin,kind,tint,glow)}
 }
 // A strut is a flat strip that faces the ring: nobody ever sees it from the side.
 strut(a:[number,number,number],b:[number,number,number],r:number,skin:number,tint:number){
  const p=this.at(...a),q=this.at(...b),l=hypot(p[0],p[2]),v=[-p[0]/l,-p[2]/l],d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],s:P3=[-d[1]*v[1],d[0]*v[1]-d[2]*v[0],d[1]*v[0]],m=hypot(...s)||1,o=(t:P3,k:number):P3=>[t[0]+s[0]/m*r*k,t[1]+s[1]/m*r*k,t[2]+s[2]/m*r*k]
  const w=[o(p,-1),o(p,1),o(q,1),o(q,-1)];this.k.wall(w,skin,part.plain,tint);this.k.wall(w.reverse(),skin,part.plain,tint)
 }
 // A lamp: colour, brightness, how it lives: 0 steady, 1 breathes red, 2 blinks.
 lamp(u:number,y:number,w:number,c:number,power:number,life=0,size=1){const p=this.at(u,y,w),k=new T.Color(c);this.k.lamps.push([...p,...p,k.r*power,k.g*power,k.b*power,luck(p[0],p[1]),-this.k.own,life,size])}
}
export const inside=(q:[number,number][],x:number,z:number)=>{let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++)if(q[i][1]>z!==q[j][1]>z&&x<(q[j][0]-q[i][0])*(z-q[i][1])/(q[j][1]-q[i][1])+q[i][0])c=!c;return c}
