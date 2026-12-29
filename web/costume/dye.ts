import * as T from 'three'
// What a dye does on wool, cotton and stretch cloth. A colour that is picked on a screen can be purer than any
// cloth, and dark blue most of all: navy that sends back ten times as much blue as red is lacquer. Photographs of
// show coats (Linz 2017, Lausanne 2013) have navy close to black, with about twice as much blue as red. Every
// thread also sends back a little of all light. Pale and bright cloth stays as it was picked.
//
// No cloth is as dark as a dark colour on a screen. The shade sheet for black dress cloth of the American forces has L* 15.9, which is
// 2.0 % of the light with what comes off the outside of the threads, and ours sent back 1.0 %: with the tone of the picture on top the rider, who is in
// the middle of it all the time, was a hole with 8 to 14 of 255 and no folds, and in ten photographs a navy or black coat has a median of 9 to 46,
// most about 32. A good half of the difference is dye and is here. The rest is light off the threads, see worsted in fabrics.ts: with
// all of it here a navy coat in the sun of Rome was a pale blue one.
const grey={all:.16,blue:.36},floor=.0035,least={from:.004,to:.055,times:.22,add:.0042}
export function dyed(c:T.Color){
 const l=.2126*c.r+.7152*c.g+.0722*c.b,dark=1-T.MathUtils.smoothstep(l,.03,.20),blue=Math.max(0,c.b-Math.max(c.r,c.g))/Math.max(1e-4,c.b)
 const deep=1-T.MathUtils.smoothstep(l,least.from,least.to)
 return c.clone().lerp(new T.Color(l,l,l),(grey.all+grey.blue*blue)*dark).multiplyScalar((1-.22*blue*dark)*(1+least.times*deep)).add(new T.Color(1,1,1).multiplyScalar(floor*dark+least.add*deep))
}
