// The replay measures the take-off on the ground, so the ground has to be in the picture: at no fence of any arena
// does the next fence stand between it and the lens from the side. Seen first in Paris at fence 12.
import {strict as assert} from 'node:assert'
import {coursesAt,stops,visit} from '../../content/circuit'
import {on,side,sight} from '../../web/show/replay/shots'
let places=0,above=0;const hidden:string[]=[]
for(const [site,stop] of stops.entries())for(const course of coursesAt(site)){
 const c=visit(course,site,0,stop.sand);if(c.mode!==0&&c.mode!==3||c.land)continue
 for(const [i,g] of c.g.entries())if(g.k)for(const hold of [undefined,1,-1]){
  const lift=on(g,-1.9,0,1.2),land=on(g,g.l+2.2,0,1.2),see=[lift,on(g,g.l/2,0,2.2),land],{at}=side(c,i,{lift,land,see,hold}).shot.eye!(see[1],16/9,0)
  places++;if(at[1]>2.2)above++
  if([-1.9,-2.9,g.l+2.2].some(along=>sight(c,at,on(g,along,0,.35),i)<.1))hidden.push([stop.city,c.id,i,hold].join(' '))
 }
}
console.log(`${places} places, from ${above} the lens looks over the next fence`)
assert.ok(places>5000);assert.deepEqual(hidden,[])
