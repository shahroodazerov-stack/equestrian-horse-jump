// The side of Palexpo where people sit at tables: nine floors of 2.3 m, one behind the other from the boards up to
// 6 m, a gangway with stairs in the middle, low walls between the parties at the far half, and the balcony behind the
// last row. Red cloths over white ones towards the gate, white ones further up, and chairs of clear plastic or white
// wood. At the end the desks of the jury and of the television look down the whole ring.
import {strolls} from './real/passing'
import * as T from 'three'
import {rand} from '../mesh'
import type {Body,P3} from './body'
import type {Stage} from './real/stage'
import {paint} from './surfaces'

const {PI,sin,cos,round,abs,max}=Math
const front=-28.7,deep=2.3,rows=9,lowest=1.06,rise=.72
const X=(row:number)=>front-deep*row,Y=(row:number)=>lowest+rise*row
// Along the ring: the club towards the gate, the gangway, the parties, the jury.
// The floors end on the slant towards the far corner, along the cut corner of the ring.
const club=[15.6,49.2],party=[-24.8,11.4],start=(row:number)=>Math.max(-35.6,-27.4-2.7*row),jury={z0:-44.5,z1:-35.6,y:6.3}
// Two gangways lead down through them; the one in the club has a white wall on one side.
const down=[[12.2,14.8],[34.6,36.9]] as const
export function tables(s:Stage,b:Body,o:{rail:number,grey:T.Material,steel:T.Material}){
 const {low}=s,r=rand(908),{grey,steel}=o,floor=paint('fibre',0x08080a),wood=paint('timber',0x523420),dark=paint('fibre',0x141517),z0=party[0],z1=club[1]
 const guest=(x:number,y:number,z:number,yaw:number,shade:number,seated=true)=>s.guests.push({x,y,z,yaw,size:1,width:1,kind:0,shirt:0,phase:r()*6.28,lean:0,shade,row:0,seated} as Stage['guests'][number])
 // A hand rail: posts of flat steel, two thin bars, and an oak rail on top.
 const hand=(p:P3,q:P3,h=1.02)=>{const l=Math.hypot(q[0]-p[0],q[2]-p[2]),n=Math.max(1,round(l/(low?5:2.4))),at=(t:number,v:number):P3=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t+v,p[2]+(q[2]-p[2])*t]
  b.bar(wood,at(0,h),at(1,h),.055,.045,false);if(!low)b.bar(steel,at(0,h*.62),at(1,h*.62),.022,.022,false);b.bar(steel,at(0,h*.3),at(1,h*.3),.022,.022,false);for(let i=0;i<=n;i++)b.bar(steel,at(i/n,0),at(i/n,h),.05,.02,false)}
 // ---- The floors
 for(let i=0;i<rows;i++){
  const a=X(i),c=X(i+1),y=Y(i),z0=start(i);b.quad(floor,[c,y,z0],[c,y,z1],[a,y,z1],[a,y,z0])
  b.quad(i?grey:dark,[a,i?Y(i-1):0,z1],[a,i?Y(i-1):0,z0],[a,y,z0],[a,y,z1])
  // The end of the floor: a wall in steps, an oak rail on every other one.
  b.leaf(grey,[a+.02,0,z0],[c-.02,0,z0],[c-.02,y+.92,z0],[a+.02,y+.92,z0]);b.leaf(grey,[a+.02,y,z0+.12],[c-.02,y,z0+.12],[c-.02,y+.92,z0+.12],[a+.02,y+.92,z0+.12]);b.leaf(grey,[a+.02,y+.92,z0],[c-.02,y+.92,z0],[c-.02,y+.92,z0+.12],[a+.02,y+.92,z0+.12]);if(i%2)b.bar(wood,[a,y+1.02,z0+.06],[c,y+1.02,z0+.06],.055,.045,false)
  if(i&&start(i-1)>z0+.1){b.leaf(grey,[a,0,z0],[a,0,start(i-1)],[a,y+.92,start(i-1)],[a,y+.92,z0]);b.leaf(grey,[a-.12,y,z0],[a-.12,y,start(i-1)],[a-.12,y+.92,start(i-1)],[a-.12,y+.92,z0]);b.leaf(grey,[a-.12,y+.92,z0],[a-.12,y+.92,start(i-1)],[a,y+.92,start(i-1)],[a,y+.92,z0])}
  // Every second floor has a wall in front of it that carries the rail.
  for(const [p,q] of [...i%2?[]:[[start(max(0,i-1)),party[1]]],...i%4?[]:[[club[0],down[1][0]],[down[1][1],club[1]]]]){if(i){b.leaf(grey,[a,y,p],[a,y,q],[a,y+.34,q],[a,y+.34,p]);b.leaf(grey,[a-.12,y+.34,p],[a-.12,y+.34,q],[a,y+.34,q],[a,y+.34,p])}hand([a-.05,y+(i?.34:.1),p],[a-.05,y+(i?.34:.1),q],i?.68:.92)}
 }
 // The strip behind the boards where the first ones stand.
 b.quad(dark,[front,.5,z0],[front,.5,z1],[-27.6,.5,z1],[-27.6,.5,z0])
 // ---- The gangway with its stairs, and one at each end
 for(const [p,q] of [...down,[z1-.9,z1+.9]] as const)for(let i=1;i<rows;i++)for(let k=0;k<3;k++){const y=Y(i-1)+rise*(k+1)/3,x=X(i)+.9-.3*k;b.quad(grey,[x,y-rise/3,q],[x,y-rise/3,p],[x,y,p],[x,y,q]);b.quad(floor,[x-.3,y,p],[x-.3,y,q],[x,y,q],[x,y,p])}
 // The outer side of the stairs at the end: a cheek of the same grey boards from the floor of the hall up to the hand, straight along the slope, an oak rail on it.
 {const z=z1+.92,p=(row:number,h:number,q:number):P3=>[X(row)+(row?0:.12),Y(0)+(Y(rows-1)-Y(0))*row/(rows-.6)+h,z+q],n=low?1:6
  for(let i=0;i<n;i++){const u=i*rows/n,v=(i+1)*rows/n,w=.95+.06*((i*5)%3)/2;b.hue=[w,w,w];for(const q of [0,.12]){const c=p(u,1.0,q),d=p(v,1.0,q);b.leaf(grey,[c[0],0,c[2]],[d[0]+.015,0,d[2]],[d[0]+.015,d[1],d[2]],c)}}b.hue=undefined
  b.leaf(grey,p(0,1,0),p(rows,1,0),p(rows,1,.12),p(0,1,.12));{const c=p(0,1,0);b.leaf(grey,[c[0],0,z],[c[0],0,z+.12],[c[0],c[1],z+.12],c)};b.bar(wood,p(0,1.07,.06),p(rows,1.07,.06),.055,.045,false)}
 for(const z of [...down[0],down[1][0]])hand([X(0)-.2,Y(0),z],[X(rows)+.4,Y(rows-1),z])
 {const w=paint('steel',0xb4b6b8),z=down[1][1],p=(row:number,h:number,q:number):P3=>[X(row)+(row?0:.1),Y(0)+(Y(rows-1)-Y(0))*row/(rows-.6)+h,z+q];for(const q of [0,.16])b.leaf(w,p(0,-.8,q),p(rows,-.8,q),p(rows,1.16,q),p(0,1.16,q));b.leaf(w,p(0,1.16,0),p(rows,1.16,0),p(rows,1.16,.16),p(0,1.16,.16));b.leaf(w,p(0,-.8,0),p(0,-.8,.16),p(0,1.16,.16),p(0,1.16,0))}
 // ---- Low walls between the parties, each with a cap, and not in one line
 const booths=[-30.6,-24.8,-18.9,-12.8,-6.4,-.4,5.4,11.4]
 for(const [k,z] of booths.entries())for(let i=k%2;i<rows;i++){if(i>6&&k%3===1||z<start(i)+1)continue;const a=X(i)-.02,c=X(i+1)+.02,y=Y(i),h=.86;b.leaf(grey,[a,y,z],[c,y,z],[c,y+h,z],[a,y+h,z]);b.leaf(grey,[a,y,z+.12],[c,y,z+.12],[c,y+h,z+.12],[a,y+h,z+.12]);b.leaf(grey,[a,y+h,z],[c,y+h,z],[c,y+h,z+.12],[a,y+h,z+.12]);b.leaf(grey,[a,y,z],[a,y,z+.12],[a,y+h,z+.12],[a,y+h,z])}
 // ---- Behind the last row: a passage, and over it the balcony with one more line of tables behind glass
 const e=X(rows),top=Y(rows-1)+.3,by=7.7
 b.quad(floor,[e-2.6,top,z0],[e-2.6,top,z1],[e,top,z1],[e,top,z0]);b.quad(grey,[e,Y(rows-1),z1],[e,Y(rows-1),z0],[e,top,z0],[e,top,z1])
 for(const [p,q] of [[-4,20.5],[22.5,z1-3]] as const){
  b.quad(floor,[e-6.6,by,p],[e-6.6,by,q],[e-2.4,by,q],[e-2.4,by,p]);b.leaf(grey,[e-2.4,top,p],[e-2.4,top,q],[e-2.4,by+.12,q],[e-2.4,by+.12,p]);b.leaf(paint('glass',0x4a5560),[e-2.42,by+.15,p],[e-2.42,by+.15,q],[e-2.42,by+1,q],[e-2.42,by+1,p]);b.bar(wood,[e-2.42,by+1.04,p],[e-2.42,by+1.04,q],.055,.045,false)
  for(const z of [p,q])b.leaf(grey,[e-6.6,0,z],[e-2.4,0,z],[e-2.4,by+1,z],[e-6.6,by+1,z])
  for(let z=p+.6;z<q-.4;z+=.62)if(r()<.8)guest(e-3.1-.2*r()-(r()<.4?1.5:0),by,z,PI/2+.6*(r()-.5),.5,r()<.8)
 }
 b.leaf(dark,[e-2.6,top,z0],[e-2.6,top,z1],[e-2.6,top+2.4,z1],[e-2.6,top+2.4,z0])
 strolls(s.sc,[{way:[[e-1.35,z0+1],[e-1.3,(z0+z1)/2],[e-1.35,z1-1]],y:top+.012,n:9,wide:.9}],{low,seed:61})
 // ---- The desks
 desks(s,b,grey,floor,steel,guest,hand)
 // ---- Tables, chairs and who sits there
 const red:number[][]=[],white:number[][]=[],chairs:number[][]=[]
 const lay=(x:number,y:number,z:number,cloth:number[][],shade:number,seats:number,turn=0)=>{
  cloth.push([x,y,z,r()*6.28])
  for(let i=0;i<seats;i++){
   // Nobody has his back to the ring: they sit on the far side of the cloth and at its two ends.
   const a=PI/2+turn+(seats===1?0:(i/(seats-1)-.5)*3.35)+.12*(r()-.5),d=1.02+.12*r(),u=x-sin(a)*d,v=z+cos(a)*d*1.0,face=PI/2+(v>z?1:-1)*abs(cos(a))*.35+.3*(r()-.5)
   chairs.push([u,y,v,face]);if(r()<.94)guest(u,y,v,face+.25*(r()-.5),shade)
  }
 }
 for(let i=0;i<rows;i++)for(let z=club[0]+1.7;z<club[1]-1.2;z+=2.5)if((i!==4||z>19)&&(z<down[1][0]-1.1||z>down[1][1]+1.2))lay(X(i)-1.02,Y(i),z+.25*(r()-.5),red,.62-.02*i,r()<.3?5:6)
 for(let i=0;i<rows;i++)for(const [k,z] of booths.slice(0,-1).entries()){if(z<start(i)-.5)continue;const w=booths[k+1]-z;if((i*5+k*3)%11===4)continue;const n=i>5?1:2;for(let j=0;j<n;j++)lay(X(i)-1.0,Y(i),z+w*(j+.5+.06*(r()-.5))/n+.1,white,.62-.02*i,n>1?r()<.4?5:6:6)}
 // The staff in white shirts, a tray in the hand, and people on the stairs.
 for(let i=0;i<(low?12:44);i++){const k=Math.floor(r()*rows);guest(X(k)-.35,Y(k),i%3?i%2?12.6+1.9*r():34.9+1.7*r():z1-.5+.6*r(),i%2?PI/2:-PI/2+.5*r(),.6,false)}
 // At the rail behind the boards, right down at the sand.
 for(let z=z0+.8;z<z1-.6;z+=.66)if(r()<.74)guest(-28.15+.18*(r()-.5),.5,z+.2*(r()-.5),PI/2+.7*(r()-.5),.88,false)
 // The light of the ring reaches the first floors only. Further up the cloths are grey, on every photograph from the seats of the press.
 const put=(list:number[][],g:T.BufferGeometry,name:string)=>{
  if(!list.length)return
  const m=new T.InstancedMesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),list.length),to=new T.Matrix4(),c=new T.Color()
  list.forEach(([x,y,z,a],i)=>{m.setMatrixAt(i,to.makeRotationY(a).setPosition(x,y,z));m.setColorAt(i,c.setScalar((.88+.2*((i*.618)%1))*max(.30,.86-.095*(y-lowest)/rise)))})
  m.name=name;m.computeBoundingSphere();m.castShadow=m.receiveShadow=false;s.sc.add(m)
 }
 put(red,table(low,true),'Tables of the club');put(white,table(low,false),'Tables of the parties');if(!low)put(chairs,chair(),'Chairs at the tables')
}
// The platform in the corner by the far end: two rows of desks on the slant, screens on them, lamps over the papers.
function desks(s:Stage,b:Body,grey:T.Material,floor:T.Material,steel:T.Material,guest:(x:number,y:number,z:number,yaw:number,shade:number,seated?:boolean)=>void,hand:(p:P3,q:P3)=>void){
 const {y,z0,z1}=jury,r=rand(66),{low}=s,cloth=paint('canvas',0x17181b),light=paint('glass',0x2f5a78)
 b.leaf(floor,[-37,y,z1],[-52,y,z1],[-52,y,z0],[-42,y,z0]);b.leaf(grey,[-37,0,z1],[-42,0,z0],[-42,y+.1,z0],[-37,y+.1,z1]);hand([-37,y,z1],[-42,y,z0])
 for(const [p,q,n] of [[[-39.6,z1-3.6],[-42.6,z0+.6],7],[[-43.4,z1-1],[-46.4,z0+1],9],[[-47.4,z1-.6],[-51.6,z1-.6],5]] as [[number,number],[number,number],number][]){
  const l=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/l,(q[1]-p[1])/l],m=[u[1],-u[0]],k=m[0]*(0-p[0])+m[1]*(12-p[1])>0?1:-1,v=[m[0]*k,m[1]*k],at=(t:number,d:number,h:number):P3=>[p[0]+u[0]*t+v[0]*d,y+h,p[1]+u[1]*t+v[1]*d],yaw=Math.atan2(v[0],v[1])
  b.leaf(grey,at(0,0,.74),at(l,0,.74),at(l,-.62,.74),at(0,-.62,.74));b.leaf(cloth,at(0,0,0),at(l,0,0),at(l,0,.95),at(0,0,.95))
  for(let i=0;i<n;i++){const t=(i+.5)*l/n,e=at(t,-1.05,0);if(r()<.85)guest(e[0],e[1],e[2],yaw+.3*(r()-.5),.6);if(r()<.75){const w=.42+.2*r(),h=.26+.1*r();b.leaf(light,at(t-w/2,-.2,.8),at(t+w/2,-.2,.8),at(t+w/2,-.14,.8+h),at(t-w/2,-.14,.8+h));if(!low)b.bar(steel,at(t,-.16,.74),at(t,-.16,.84),.05,.05,false)}}
 }
}
type Rows={p:number[],c:number[],i:number[]}
const mesh=(q:Rows)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q.p,3));g.setAttribute('color',new T.Float32BufferAttribute(q.c,3));g.setIndex(q.i);g.computeVertexNormals();return g}
const leaf=(q:Rows,v:readonly P3[],c:readonly number[])=>{const k=q.p.length/3;for(const a of v){q.p.push(...a);q.c.push(...c)}q.i.push(k,k+1,k+2,k,k+2,k+3)}
// A round table for six: a cloth to the floor in folds, over it a red one that hangs down a hand's breadth or three,
// and on it plates, glasses and the programme.
function table(low:boolean,red:boolean){
 const q:Rows={p:[],c:[],i:[]},n=low?10:20,top=red?[.12,.007,.014]:[.44,.425,.40],skirt=[.42,.405,.385],R=.78,h=.745
 const ring=(a:[number,number],b:[number,number],c:readonly number[],d:readonly number[],wave:number)=>{const k=q.p.length/3;for(let i=0;i<=n;i++){const t=i*2*PI/n,f=i%2?wave:-wave;for(const [[rr,y],col] of [[a,c],[b,d]] as const){const e=rr+(y===a[1]?0:f);q.p.push(e*sin(t),y,e*cos(t));q.c.push(...col)}if(i){const a_=k+2*i;q.i.push(a_-2,a_-1,a_+1,a_-2,a_+1,a_)}}}
 const k=q.p.length/3;q.p.push(0,h,0);q.c.push(...top);for(let i=0;i<=n;i++){const t=i*2*PI/n;q.p.push(R*sin(t),h,R*cos(t));q.c.push(...top);if(i)q.i.push(k,k+i,k+i+1)}
 const dim=(c:readonly number[],f:number)=>c.map(v=>v*f)
 ring([R,h-.001],[R+.03,red?.42:.03],top,dim(top,red?.6:.45),.035);if(red)ring([R-.06,.44],[R-.01,.03],dim(skirt,.8),dim(skirt,.4),.04)
 if(!low){const flat=(x:number,z:number,w:number,d:number,a:number,c:number[])=>{const u=[cos(a)*w/2,sin(a)*w/2],v=[-sin(a)*d/2,cos(a)*d/2];leaf(q,[[x-u[0]-v[0],h+.012,z-u[1]-v[1]],[x-u[0]+v[0],h+.012,z-u[1]+v[1]],[x+u[0]+v[0],h+.012,z+u[1]+v[1]],[x+u[0]-v[0],h+.012,z+u[1]-v[1]]],c)}
  flat(.34,.30,.21,.30,.5,[.8,.8,.78]);flat(-.40,.18,.21,.30,-.9,[.75,.77,.8]);flat(.1,-.45,.2,.2,.2,[.6,.6,.58]);flat(-.3,-.36,.2,.2,1,[.6,.6,.58])
  for(const [x,z,H,c] of [[.12,.12,.28,[.02,.05,.03]],[-.12,.02,.16,[.5,.5,.48]],[.26,-.2,.17,[.55,.5,.4]],[-.45,-.1,.16,[.5,.52,.52]],[.0,.44,.15,[.55,.55,.55]]] as [number,number,number,number[]][])for(const e of [0,1])leaf(q,e?[[x-.03,h,z],[x+.03,h,z],[x+.03,h+H,z],[x-.03,h+H,z]]:[[x,h,z-.03],[x,h,z+.03],[x,h+H,z+.03],[x,h+H,z-.03]],c)}
 return mesh(q)
}
// The chair one sees at every banquet: a back of five thin spindles between two turned posts.
function chair(){
 const q:Rows={p:[],c:[],i:[]},c=[.50,.51,.52],d=[.34,.35,.36]
 leaf(q,[[-.2,.46,.2],[.2,.46,.2],[.19,.46,-.2],[-.19,.46,-.2]],c);leaf(q,[[-.2,.40,.201],[.2,.40,.201],[.2,.46,.201],[-.2,.46,.201]],d)
 for(const x of [-1,1]){leaf(q,[[x*.19-.017,0,.18],[x*.19+.017,0,.18],[x*.19+.017,.46,.18],[x*.19-.017,.46,.18]],d);leaf(q,[[x*.185-.018,0,-.23],[x*.185+.018,0,-.23],[x*.185+.018,.93,-.24],[x*.185-.018,.93,-.24]],c)}
 leaf(q,[[-.2,.86,-.236],[.2,.86,-.236],[.2,.93,-.242],[-.2,.93,-.242]],c);leaf(q,[[-.19,.55,-.225],[.19,.55,-.225],[.19,.585,-.227],[-.19,.585,-.227]],c)
 for(const x of [-.115,-.038,.038,.115])leaf(q,[[x-.011,.58,-.228],[x+.011,.58,-.228],[x+.011,.87,-.237],[x-.011,.87,-.237]],c)
 return mesh(q)
}
