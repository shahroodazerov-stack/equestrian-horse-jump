// The green of the forecourt: the tree of the place along the lane, on the lawn before
// the houses and at the warm-up ring, and its own planters (planters.ts) at the lane.
// Everything goes into one lot, two draws in all. One row per arena.
import * as T from 'three'
import {identity} from './identity'
import {Craft} from './fences-craft'
import {closeRing,openRing,planter} from './planters'
import {Leaves} from './planters-leaves'
import {ringLot} from './planters-lot'
import {dyes} from '../flora'
import {bamboo,cactus,cloudPine,crown,cypresses,palms,spruces,standard,topiary,umbrella,type Prop} from './ring-props'

const {abs,min}=Math
const broad=(h=3.6,r=1.8,tint?:number)=>crown('broad',h,r,{tint,size:.62}),palm=(...h:number[])=>palms(...h.map((q,i)=>[(i-(h.length-1)/2)*1.1,.3*(i%2),q] as [number,number,number])),firs=(...h:number[])=>spruces(...h.map((q,i)=>[(i-(h.length-1)/2)*1.5,.7*(i%2),q] as [number,number,number])),cy=(...h:number[])=>cypresses(...h.map((q,i)=>[(i-(h.length-1)/2)*1.0,.2*(i%2),q] as [number,number,number]))
// [large, small]: the large one for the lawn, the small one beside the way.
const trees:Record<number,[Prop,Prop]>={
 0:[crown('olive',3.2,1.6,{size:.5}),cy(3.6)],1:[broad(3.8,1.9),standard('box',2.1,.5,'box')],2:[firs(4.6,3.4),firs(2.6)],3:[broad(3.7,1.8,0xc8e0a0),standard('holly',2.1,.5,'box')],4:[cy(5.2,6.2,4.6),standard('citrus',2.0,.52,'clay',{fruit:0xe9c021})],
 6:[palm(5.2,4.1),palm(3.0)],7:[palm(5.6,4.4),palm(3.2)],9:[broad(3.9,1.9),topiary('balls',2.0,'box')],10:[broad(4.0,2.0,0xc8e0a0),standard('rose',1.9,.5,'box',{flower:'roses'})],11:[topiary('cone',3.2,'box'),standard('citrus',2.1,.5,'box',{fruit:0xe8791b})],12:[broad(4.0,1.9),topiary('column',2.4,'box')],13:[umbrella(4.8,2.2),standard('broad',2.0,.55,'clay',{flower:'hydrangeas'})],
 14:[broad(3.8,1.9),standard('rhodo',1.9,.6,'box',{flower:'rhodos'})],15:[broad(3.6,1.6,0xd6e8a8),standard('box',2.0,.48,'box')],16:[firs(5.2,3.8,4.4),firs(2.4)],17:[broad(3.8,1.8),standard('box',2.0,.5,'box')],18:[crown('olive',2.8,1.4,{size:.45,tint:0xdce8c0}),standard('rose',1.7,.5,'clay',{flower:'roses'})],
 19:[palm(5.6,4.4,5.0),palm(3.0)],20:[palm(5.8,4.6),palm(3.2)],21:[broad(3.6,1.7,0xc8e0a0),standard('box',2.1,.5,'box')],22:[crown('vine',3.0,1.6,{flower:'bracts',size:.5}),cactus(2.3,6)],23:[palm(5.8,4.8,5.2),palm(3.2)],24:[bamboo(4.6,1.8,18),cloudPine(2.4)],25:[cloudPine(3.6),bamboo(3.2,.9,9)],
 26:[crown('olive',3.8,1.8,{size:.5,tint:0xd6e8b8}),standard('olive',2.0,.55,'clay')],27:[palm(5.4,4.2),palm(3.0)],28:[umbrella(5.0,2.3),standard('oleander',2.0,.58,'clay',{flower:'oleanders'})],29:[umbrella(5.0,2.2),standard('citrus',2.0,.5,'clay',{fruit:0xe9c021})],30:[crown('olive',3.0,1.6,{size:.46}),standard('citrus',2.0,.52,'clay',{fruit:0xe8791b})],31:[palm(5.2,4.2),standard('citrus',2.0,.52,'clay',{fruit:0xe8791b})]}
export function greenery(root:T.Object3D,site:number,entry:number,low:boolean,rest:number[][]=[]){
 const at=trees[site];if(!at)return
 const to=new T.Group(),id=identity(site),m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0);to.name='Forecourt green';root.add(to);to.updateWorldMatrix(true,false);openRing(to,site,low)
 const lot=ringLot(to);if(!lot)return
 let n=0;const set=(p:Prop,x:number,y:number,z:number,s=1)=>{const fine=low?.25:.55,k=new Craft(low,site*31+n,fine),l=new Leaves(low,site*37+n,fine);p({k,l,size:'wing',site,paint:id.paint,d:id.dyes.map(d=>[...dyes(d)]),r:k.r});m.compose(new T.Vector3(x,y,z),q.setFromAxisAngle(up,n*2.1),new T.Vector3(s,s,s));lot.craft.take(k,m);lot.leaves.take(l,m);n++}
 // Along the lane: small trees and planters by turns, both sides, clear of its edge.
 for(const s of [-1,1]){set(at[1],entry+s*5.4,0,67.4);planter(to,site,{x:entry+s*4.6,z:70.2,yaw:s*Math.PI/2,size:'wing',seed:n+site,low,fine:.5});set(at[1],entry+s*5.4,0,83.4);planter(to,site,{x:entry+s*4.9,z:85.6,yaw:Math.PI,size:'wing',seed:n+site+3,low,fine:.5})
  // On the lawn between the rail and the houses, not in front of every door.
  for(const x of low?[13]:[12.5,30.5]){const u=entry+s*x;if(abs(u)<43)set(at[0],u,0,68.2-.6*(x%2),.86)}
  set(at[0],entry+s*8.2,0,87.6)}
 for(const [x,y,z] of rest.slice(0,min(rest.length,low?2:6)))set(at[0],x,y,z)
 closeRing(to);return to
}
