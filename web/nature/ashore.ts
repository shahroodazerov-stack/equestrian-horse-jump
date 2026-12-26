// Dry feet. The ride asks the ground of the simulation whether it is wet, but
// the river that is drawn has a bed and banks of its own (web/wild-relief.ts).
// Whoever or whatever is set down beside a course asks here, with the water as
// it stands in the picture, and moves along the bank instead of staying away.
import {inWater,landOf,waterAt} from '../../content/country'
import type {Relief} from '../wild-relief'
import {inStream} from './streams'

// How far the ground lies above the water that is drawn there, or nothing far from any water.
export const above=(r:Relief,x:number,v:number)=>{const w=waterAt(r.c,x,v);return w===undefined?undefined:inWater(r.c,x,v)?Math.min(-.02,r.height(x,v)-w):r.height(x,v)-w}
const wet=(r:Relief,x:number,v:number,least:number)=>{const a=above(r,x,v);return a!==undefined&&a<least}
// A hand above the water where he stands, and no water within `bank` metres.
export const bank=1.5
export function dry(r:Relief,x:number,v:number,room=bank){
 if(wet(r,x,v,.10))return false
 for(let i=0;i<12;i++){const a=i*Math.PI/6;if(wet(r,x+room*Math.sin(a),v+room*Math.cos(a),.015))return false}
 return true
}
// The nearest place that is free: first along the ride, then further out from it. x and z are those of a
// fence, x counts outwards on its own side.
const steps:(readonly [number,number])[]=[];for(let i=0;i<=11;i++)for(let j=-14;j<=14;j++)steps.push([i*.8,j*1.2])
steps.sort((a,b)=>Math.hypot(a[0]*1.3,a[1])-Math.hypot(b[0]*1.3,b[1]))
export function ashore(side:number,x:number,z:number,free:(x:number,z:number)=>boolean,far=1):readonly [number,number]|undefined{
 for(const [a,b] of steps)if(free(side*(x+a*far),z+b*far))return [x+a*far,z+b*far]
}
// Everybody who stands beside a course, just before they are drawn: whoever got their feet wet goes up the bank to the nearest
// dry place that nobody has. On a beach the last sheet of a wave runs a good way up the sand, and that is wet as well.
export const runUp=.92
export const soaked=(r:Relief,x:number,v:number)=>{const a=above(r,x,v);return a!==undefined&&a<(landOf(r.c)?.strand?runUp:.06)||inStream(r,x,v,.25)}
export function dryShod<P extends {x:number,y:number,z:number,stand?:boolean}>(r:Relief,people:readonly P[]){
 for(const p of people){
  if(!p.stand||!soaked(r,p.x,-p.z))continue
  const lift=p.y-r.height(p.x,-p.z),away=Math.min(5.2,r.near(p.x,-p.z));let best:readonly [number,number]|undefined
  for(let d=.7;d<75&&!best;d+=.7)for(let i=0,n=Math.ceil(6+d*1.6),low=1e9;i<n;i++){
   const a=i/n*6.2832+d,x=p.x+d*Math.sin(a),v=-p.z+d*Math.cos(a);if(soaked(r,x,v)||r.near(x,v)<away||people.some(o=>o!==p&&Math.hypot(o.x-x,o.z+v)<.62))continue
   const h=r.height(x,v);if(h<low){low=h;best=[x,v]}
  }
  if(best){p.x=best[0];p.z=-best[1];p.y=r.height(...best)+lift}
 }
}
