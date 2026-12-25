import * as T from 'three'
// What a dye does on wool, cotton and stretch cloth. A colour that is picked on a screen can be purer than any
// cloth, and dark blue most of all: navy that sends back ten times as much blue as red is lacquer. Photographs of
// show coats (Linz 2017, Lausanne 2013) have navy close to black, with about twice as much blue as red. Every
// thread also sends back a little of all light. Pale and bright cloth stays as it was picked.
const grey={all:.16,blue:.36},floor=.0035
export function dyed(c:T.Color){
 const l=.2126*c.r+.7152*c.g+.0722*c.b,dark=1-T.MathUtils.smoothstep(l,.03,.20),blue=Math.max(0,c.b-Math.max(c.r,c.g))/Math.max(1e-4,c.b)
 return c.clone().lerp(new T.Color(l,l,l),(grey.all+grey.blue*blue)*dark).multiplyScalar(1-.22*blue*dark).add(new T.Color(floor,floor,floor).multiplyScalar(dark))
}
