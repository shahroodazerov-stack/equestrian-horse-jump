// Dry feet. The ride asks the ground of the simulation whether it is wet, but
// the river that is drawn has a bed and banks of its own (web/wild-relief.ts).
// Whoever or whatever is set down beside a course asks here, with the water as
// it stands in the picture, and moves along the bank instead of staying away.
import {inWater} from '../../content/country'
import {waterLine} from './water-line'
import type {Relief} from '../wild-relief'

// How far the ground lies above the water that is drawn there, or nothing far from any water.
export const above=(r:Relief,x:number,v:number)=>{const w=waterLine(r.c,x,v);return w===undefined?undefined:inWater(r.c,x,v)?Math.min(-.02,r.height(x,v)-w):r.height(x,v)-w}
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
export function ashore(side:number,x:number,z:number,free:(x:number,z:number)=>boolean):readonly [number,number]|undefined{
 for(const [a,b] of steps)if(free(side*(x+a),z+b))return [x+a,z+b]
}
