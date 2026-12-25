// A white board in the shade over grass is grey, with a breath of green. The light that
// comes up from the ground decides it, and the photographs say at most 1.06 parts of
// green to one of red in the picture (web/daylit.ts, openLand).
import assert from 'node:assert/strict'
import {openLand} from '../../web/daylit'
import {biomes} from '../../web/wild-lands'
const bright=(v:readonly number[])=>.2126*v[0]+.7152*v[1]+.0722*v[2]
for(const id of Object.keys(biomes) as (keyof typeof biomes)[]){
 const {rig,sun}=biomes[id],c=openLand(id),up=rig.sun!*Math.sin(sun[0]*Math.PI/180)+rig.sky!
 // An upright board sees half the sky and half the ground.
 const board=c.map((v,i)=>.5*rig.sky!*[.96,1,1.3][i]+.5*v*up),green=board[1]/board[0]
 console.log(id.padEnd(10),'ground',c.map(v=>v.toFixed(3)).join(' '),'green over red',(c[1]/c[0]).toFixed(2),'board',green.toFixed(3),'blue over green',(board[2]/board[1]).toFixed(2))
 assert(c[1]/c[0]<1.25,`${id}: the ground is a lawn of plastic`)
 assert(green<1.13,`${id}: white boards turn green`)
 assert(bright(c)>.08&&bright(c)<.24,`${id}: the ground is too dark or too light`)
}
console.log('white boards ok')
