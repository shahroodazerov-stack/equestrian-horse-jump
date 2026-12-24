// Docks, thistles and nettles, which no horse eats, and buttercups where the
// grass is short. They stand in clumps and not on the paths.
import * as T from 'three'
import {rand} from '../../mesh'
import {undergrowth} from '../../flora'
import {noise} from '../../wild-relief'
import type {Outside} from './meadow-set'

const kinds=['dock','thistle','nettle','meadow'] as const,most=260
export function herbs(root:T.Object3D,ground:(x:number,z:number)=>number,near:(x:number,z:number)=>number,o:Outside,low:boolean,seed:number){
 const live=undergrowth(root as unknown as T.Scene,kinds,most);if(!live)return {step(_:number){}}
 const q=rand(4021+seed%97),count=kinds.map(()=>[0,0,0]),m=new T.Matrix4(),c=o.cold,put=(k:number,x:number,z:number,size:number)=>{
  // Far from the middle of the field a plant is made of less.
  const d=Math.hypot(x,z+4),l=low?d<9?1:2:d<13?0:d<30?1:2,i=count[k][l]++,row=live.levels[k][l];if(i>=most)return
  m.makeRotationY(q()*6.283).scale(new T.Vector3(1,.85+.35*q(),1).multiplyScalar(size)).setPosition(x,ground(x,z)-.012,z);row.m.setMatrixAt(i,m)
  const v=.80+.34*q(),dry=k===0?.35+.6*c:.8*c;row.season.setXYZ(i,v*(1+.55*dry),v*(1-.12*dry),v*(1-.42*dry))
 }
 const clumps=low?26:54
 for(let i=0;i<clumps;i++){
  const x=-32+64*q(),z=-48+65*q(),k=q()<.5?0:q()<.6?1:2,many=2+Math.floor(5*q());if(near(x,z)<3||k===2&&Math.min(x+34,34-x)>5&&q()<.7)continue
  for(let j=0;j<many;j++)put(k,x+1.5*(q()+q()-1),z+1.5*(q()+q()-1),(k===0?.62:k===1?.55:.72)*(.6+.6*q())*(1-.35*c))
 }
 if(c<.55)for(let i=0;i<(low?70:240);i++){const x=-26+52*q(),z=-34+50*q();if(noise(x*.09+4,z*.09)<.5||near(x,z)<2.4)continue;put(3,x,z,.42+.30*q())}
 live.levels.forEach((row,k)=>row.forEach(({m,season},l)=>{m.count=Math.min(most,count[k][l]);m.visible=m.count>0;m.instanceMatrix.needsUpdate=season.needsUpdate=true}))
 return {step(t:number){live.step(t*120)}}
}
