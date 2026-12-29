// A white board in the shade over grass is grey, with a breath of green. The light that
// comes up from the ground decides it, and the photographs say at most 1.06 parts of
// green to one of red in the picture (web/daylit.ts, openLand).
import assert from 'node:assert/strict'
import {openLand} from '../../web/daylit'
import {biomes} from '../../web/wild-lands'
import {stops,tracks,visit} from '../../content/circuit'
import {upFromTurf} from '../../web/light/bounce'
import {turfAt} from '../../web/nature/show-turf'
import {rigFor} from '../../web/photo-sky'
import {illumination} from '../../web/venue/illumination'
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
// A white shirt and white breeches in the shade over a lawn. Cut out of press photographs, twelve
// riders have .97 to 1.13 parts of green to one of red there. An upright sleeve sees half of
// the sky and half of the lawn, and what the lawn hands up is worked out in web/light/bounce.ts.
for(const [site,s] of stops.entries()){
 const c=visit(tracks[0],site,0,s.sand);if(s.sand||c.night)continue
 const rig=rigFor(c),high=illumination(c).sun.clone().normalize().y,{green,pale,dry}=turfAt(s.place),up=upFromTurf(s.place)
 const lawn=green.map((v,i)=>(v+(pale[i]-v)*(.10+.45*dry))*up[i]),shirt=lawn.map((v,i)=>.5*rig.sky*[.94,1,1.22][i]+.5*v*(rig.sun*high*rig.tint[i]+rig.sky)),paint=bright(lawn)/bright(lawn.map((v,i)=>v/up[i]))
 console.log(s.city.padEnd(10),'lawn',lawn.map(v=>v.toFixed(3)).join(' '),'shirt, green over red',(shirt[1]/shirt[0]).toFixed(2),'blue over red',(shirt[2]/shirt[0]).toFixed(2))
 assert(shirt[1]/shirt[0]>.95&&shirt[1]/shirt[0]<1.13,`${s.city}: a white shirt is yellow-green`)
 // Over the dry grass of Falsterbo it is as white as it can be.
 assert(shirt[2]/shirt[0]>.99,`${s.city}: a white shirt is yellow`)
 assert(paint>.6&&paint<.9,`${s.city}: the lawn hands up ${paint.toFixed(2)} of its paint`)
}
console.log('white boards ok')
