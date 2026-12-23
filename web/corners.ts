// A garden in each corner of the ring, where no line ever goes: a tall
// planter against the rail, beds before it, and a low drift along the edge.
import * as T from 'three'
import type {Course} from '../content/courses'
import {sow,type Kind} from './flora'
import {hedgerow} from './village'
import {group,rand} from './mesh'
const {cos,sin,min,max,hypot,PI}=Math
const schemes=[[['white','pink'],['rose','white'],['lilac','violet']],[['red','white'],['red','red'],['white','white']],[['yellow','white'],['orange','yellow'],['apricot','white']],[['violet','lilac'],['white','lilac'],['pink','rose']]] as const
// Room for a garden inside the ring: well off every line and every turn.
export function gardens(c:Course){
 const out:{x:number,z:number,d:number}[]=[],way=[...c.route,...c.g.map(g=>g.p)],off=(x:number,z:number)=>{let d=1e3;for(const list of [c.route,c.g.map(g=>g.p)])for(let i=1;i<list.length;i++){const a=list[i-1],b=list[i],dx=b[0]-a[0],dy=b[1]-a[1],t=max(0,min(1,((x-a[0])*dx+(-z-a[1])*dy)/(dx*dx+dy*dy||1)));d=min(d,hypot(x-a[0]-t*dx,-z-a[1]-t*dy))}return d}
 if(!way.length)return out
 for(let k=0;k<5;k++){
  let best=0,at:typeof out[number]|undefined
  for(let x=-36;x<=36;x+=3)for(let z=-51;z<=48;z+=3){const d=off(x,z);if(d<8.2||out.some(o=>hypot(o.x-x,o.z-z)<21))continue;const score=min(d,13)-.03*hypot(x+20,z+10);if(score>best){best=score;at={x,z,d}}}
  if(at)out.push(at)
 }
 return out
}
// Clipped hedges round a bed, urns at their ends and flowers at their feet.
export function islands(sc:T.Scene,c:Course,low:boolean){
 if(c.mode!==0&&c.mode!==3)return
 const site=c.circuit?.site??0,scheme=schemes[(site*7+3)%4],r=rand(7013+site),hedges:number[][]=[],at=new T.Vector3(),root=group(sc)
 root.name='Ring gardens'
 for(const [n,s] of gardens(c).entries()){
  const a=(n*.7+site)%PI,ux=cos(a),uz=sin(a),P=(u:number,v:number)=>at.set(s.x+ux*u-uz*v,0,s.z+uz*u+ux*v),put=(kind:Kind,u:number,v:number,size:number|T.Vector3,k:number,light=1)=>sow(sc,kind,P(u,v),r()*6.28,size,scheme[k%3],light),bar=(u0:number,v0:number,u1:number,v1:number,h:number,w:number)=>{const p=P(u0,v0).clone(),q=P(u1,v1);hedges.push([p.x,p.z,q.x,q.z,0,h,w])}
  bar(-2.5,0,2.5,0,1.25,.8);for(const e of [-1,1]){bar(e*3.0,-.35,e*4.1,-1.5,.95,.7);bar(e*3.0,.35,e*4.1,1.5,.95,.7);put('urn',e*3.5,0,2.0,0);if(!low)put('tall',e*3.5,.1,1.15,1,.7)}
  for(const e of [-1,1]){put(`bed${n%3}` as Kind,0,e*1.5,new T.Vector3(1.2,1.1,1.1),0);for(let i=0,m=low?2:4;i<m;i++)put('patch',(i-(m-1)/2)*1.25+(i<m/2?-.8:.8),e*(1.05+.2*(i&1)),new T.Vector3(1,1.3,.8),i,1.2)}
 }
 hedgerow(root,hedges,low)
}
export function corners(sc:T.Scene,c:Course,low:boolean){
 if(c.mode!==0&&c.mode!==3)return
 const site=c.circuit?.site??0,scheme=schemes[(site*7+3)%4],r=rand(5209+site),at=new T.Vector3()
 for(const sx of [-1,1])for(const sz of [-1,1]){
  // Polar places about the corner post, turned into the ring.
  const put=(kind:Kind,a:number,d:number,size:number|T.Vector3,k:number,light=1)=>sow(sc,kind,at.set(sx*(44.1-d*cos(a)),0,sz*(59.1-d*sin(a))),r()*6.28,size,scheme[k%3],light)
  put('urn',PI/4,.9,2.1,0)
  if(!low){put('tall',PI/4,2.0,1.05,1,.62);for(const a of [.12,PI/2-.12])put('tall',a,1.9,.9,1,.6)}
  put('bed0',PI/4,3.0,new T.Vector3(1.15,1.15,1.15),0);for(const [i,a] of [.10,PI/2-.10].entries()){put('urn',a,3.4,1.35,i+1);if(!low)put(`bed${1+i}` as Kind,a+(i?-.22:.22),4.3,new T.Vector3(1,1,1),1+i)}
  for(let i=0,n=low?4:9;i<n;i++)put('patch',.06+(PI/2-.12)*(i+.5)/n,5.0+.16*(i&1),new T.Vector3(.95,1.15,.8),i%2?2:0,1.2)
 }
}
