// A garden in each corner of the ring, where no line ever goes: a tall
// planter against the rail, beds before it, and a low drift along the edge.
import * as T from 'three'
import type {Course} from '../content/courses'
import {sow,type Kind} from './flora'
import {rand} from './mesh'
const {cos,sin,PI}=Math
const schemes=[[['white','pink'],['rose','white'],['lilac','violet']],[['red','white'],['red','red'],['white','white']],[['yellow','white'],['orange','yellow'],['apricot','white']],[['violet','lilac'],['white','lilac'],['pink','rose']]] as const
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
