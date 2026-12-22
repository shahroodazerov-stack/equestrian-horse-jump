import * as T from 'three'
import {sow,type Kind} from './flora'
import {stops} from '../content/circuit'
import type {Course} from '../content/courses'

const palettes=[
 [['white','rose'],['yellow','orange'],['pink','white']],
 [['red','white'],['yellow','white'],['orange','yellow']],
 [['red','white'],['white','red'],['pink','rose']],
 [['violet','white'],['pink','white'],['rose','lilac']],
 [['white','pink'],['red','apricot'],['yellow','white']],
] as const
// A bed on either side of a fence, wherever the horses never pass.
export function borders(sc:T.Scene,c:Course){
 const site=c.circuit?.site??0,palette=palettes[site%palettes.length],placed:number[][]=[]
 for(const g of c.g)if(g.k)for(const side of [-1,1]){
  const d=side*(g.w/2+2.43)
  const x=g.p[0]+d*g.d[1],v=g.p[1]-d*g.d[0]
  if(Math.abs(x)>43.7||Math.abs(v)>58.7||c.route.some(p=>Math.hypot(x-p[0],v-p[1])<2.8))continue
  if(c.g.some(other=>other!==g&&Math.hypot(x-other.p[0],v-other.p[1])<other.w/2+2.32))continue
  if(placed.some(([u,w])=>Math.hypot(x-u,v-w)<2.45))continue
  placed.push([x,v])
  const seed=g.num*3.8+side*1.17+site*.89,width=.944+.052*Math.cos(seed)
  const foot=new T.Object3D();foot.position.set(x,0,-v);foot.name='Flower border';foot.userData.bed=1.15*width;sc.add(foot)
  sow(foot,`bed${(g.num-1)%3}` as Kind,new T.Vector3(),g.num*.813+side+2.4*g.part+.54*Math.sin(.45*x+.38*v),new T.Vector3(width,.96+.089*Math.cos(seed+2*g.part),width),palette[(g.num-1)%3])
 }
 return stops[site].scene
}
