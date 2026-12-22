import {pasture} from './pasture'
import * as T from 'three'
import {terrain,suggested,fordsOf,type Course} from '../content/courses'
import {rand,clip} from './mesh'
import {herbage} from './flora'

// Index both lines by the same local grid used to fill new strips.
// Leave room to jump through the water and across the open trenches.
// Share the same route and alternate-line index with hoof audio.
// A course has immutable geometry throughout a ride.
const fields=new WeakMap<Course,(x:number,v:number)=>number>()
export function margin(c:Course){
 const cached=fields.get(c)
 if(cached)return cached
 const branch=suggested(c,true)
 const grid=new Map<number,number[]>()
 const key=(x:number,v:number)=>Math.floor(x/6)*4096+Math.floor(v/6)
 function block(x:number,v:number,w:number){
  const id=key(x,v)
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
   const n=id+a*4096+b
   let row=grid.get(n)
   if(!row)grid.set(n,row=[])
   row.push(x,v,w)
  }
 }
 for(const [i,[x,v]] of c.route.entries()){
  const width=3.19+.44*Math.sin(.12*x+.32*v)+.21*Math.cos(.76*x-.13*v)
  block(x,v,width)
  const b=branch[i]
  if(b[0]!==x||b[1]!==v)block(...b,2.93)
 }
 for(const g of c.g){
  const wet=fordsOf(c).includes(g.num)
  const width=wet?g.w/2+3.72:g.w/2+.91
  for(let u=-width;u<width+.49;u+=.5)for(let l=-1;l<=(wet?15:g.l+1);l++){
   block(g.p[0]+l*g.d[0]+u*g.d[1],g.p[1]+l*g.d[1]-u*g.d[0],.95)
  }
 }
 const clearance=(x:number,v:number)=>{
  const row=grid.get(key(x,v))
  if(!row)return 1
  let room=1
  for(let i=0;i<row.length;i+=3){
   const d=(x-row[i])**2+(v-row[i+1])**2,w=row[i+2]
   if(d<=w*w)return 0
   if(d<(w+room)**2)room=Math.sqrt(d)-w
  }
  return room
 }
 fields.set(c,clearance)
 return clearance
}

// Recycle a fixed neighbourhood of tufts. Each cell draws its plants from
// its own seed, so a rewind finds every one of them where it was.
export function verge(scene:T.Scene,c:Course,low:boolean){
 const room=margin(c),width=10,range=low?2:3,grid=2*range+1,amount=low?60:118,capacity=grid*grid*amount
 const wild=herbage(scene,capacity)
 if(!wild)return undefined
 const roots=new Float32Array(16*capacity),tints=new Float32Array(3*capacity),kind=new Uint8Array(capacity)
 const cells=Array.from({length:grid*grid},()=>({x:Infinity,v:Infinity}))
 const wrap=(n:number)=>(n%grid+grid)%grid
 const matrix=new T.Matrix4(),size=new T.Vector3(),lean=new T.Matrix4()
 let homeX=0,homeV=0,oldA=Infinity,oldB=Infinity,stale=true
 const seen=new T.Vector3(Infinity,0,0)
 function fill(a:number,b:number){
  const index=wrap(a)*grid+wrap(b),cell=cells[index]
  if(cell.x===a&&cell.v===b)return
  cell.x=a;cell.v=b
  const r=rand(Math.imul(a,12255671)^Math.imul(b,349125177)^873851)
  let x=0,v=0,h=0,drift=0
  for(let i=0;i<amount;i++){
   // Tufts stand in loose company, with open sward between.
   if(i%4===0){
    x=(a+r())*width;v=(b+r())*width
    h=.92+.22*Math.sin(.73*x+.13*v)*Math.cos(.35*v-.2*x)+.3*r()
    drift=.5+.5*Math.sin(.21*x+1.3*Math.sin(.13*v))*Math.cos(.17*v-.6)
   }
   const t=index*amount+i,u=x+2.4*(r()-.5),w=v+2.4*(r()-.5)
   const y=terrain(u,w),clear=room(u,w),s=h*(.55+.75*r())*Math.min(1,.25+clear)*Number(clear>.06)
   const slope=[(terrain(u+.3,w)-y)/.3,(terrain(u,w-.3)-y)/.3]
   matrix.makeRotationY(r()*6.283).scale(size.set(1,.82+.5*r(),1).multiplyScalar(Math.max(.01,s)))
   lean.set(1,0,0,0,slope[0],1,slope[1],0,0,0,1,0,0,0,0,1)
   matrix.premultiply(lean).setPosition(u,y-(s<.025?.15:.004),-w)
   matrix.toArray(roots,16*t)
   const green=clip(pasture(u,w,y)+.24*(r()-.5)),pick=r()
   kind[t]=drift>.70&&pick<.62&&clear>.5?2:green>.44?pick>.90?3:0:pick>.26?1:0
   // Straw fades towards grey, watered grass keeps its colour.
   const light=.86+.3*r(),k=kind[t]
   const [red,gre,blu]=k===1?[.84,.80,.70]:k===2?[1.02-.1*green,.90,.78]:[1.22-.34*green,1.02,.92]
   tints[3*t]=red*light;tints[3*t+1]=gre*light;tints[3*t+2]=blu*light
  }
 }
 return {
  update(s:Float32Array){
   const a=Math.floor(s[1]/width),b=Math.floor(s[2]/width)
   homeX=s[1];homeV=s[2]
   wild.step(s[0])
   if(a!==oldA||b!==oldB){
    oldA=a;oldB=b;stale=true
    for(let i=a-range;i<=a+range;i++)for(let j=b-range;j<=b+range;j++)fill(i,j)
   }
  },
  // Sort the plants into the three levels as the lens moves.
  select(camera:T.PerspectiveCamera){
   const at=camera.position
   if(!stale&&(at.x-seen.x)**2+(at.y-seen.y)**2+(at.z-seen.z)**2<.0625)return
   seen.copy(at);stale=false
   const lens=1/Math.max(.35,camera.projectionMatrix.elements[5]/2.36),near=(low?0:6.5/lens)**2,mid=(low?8:15/lens)**2
   const far=(range*width-1.5)**2,start=(range*width-9)**2,count=wild.levels.map(()=>[0,0,0])
   for(let i=0;i<capacity;i++){
    const o=16*i,x=roots[o+12],y=roots[o+13],z=roots[o+14]
    const r2=(x-homeX)**2+(z+homeV)**2
    if(r2>=far||Math.abs(roots[o+5])<.02)continue
    const d2=(x-at.x)**2+(y-at.y)**2+(z-at.z)**2,level=d2<near?0:d2<mid?1:2,f=clip((far-r2)/(far-start)),scale=f*f*(3-2*f)
    if(scale<.03)continue
    const {m,season}=wild.levels[kind[i]][level],n=count[kind[i]][level]++,data=m.instanceMatrix.array
    for(let j=0;j<12;j++)data[16*n+j]=roots[o+j]*scale
    for(let j=12;j<16;j++)data[16*n+j]=roots[o+j]
    for(let j=0;j<3;j++)season.array[3*n+j]=tints[3*i+j]
   }
   wild.levels.forEach((row,k)=>row.forEach(({m,season},j)=>{m.count=count[k][j];m.visible=m.count>0;m.instanceMatrix.needsUpdate=season.needsUpdate=true}))
  }
 }
}
