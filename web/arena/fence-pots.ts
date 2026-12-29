// What the florist has set down beside a fence, as weights: from riding 36 on a pole that falls comes to lie on a flower box
// or tips it over, and no longer goes through it. The picture (fence-plants.ts) and the ride both take it from fence-feet.ts.
// A ride keeps the pots of its day, for another year they stand elsewhere.
import type {Course,Gate} from '../../content/courses'
import {across,feetOf,potted,vessels,type Foot,type Plant} from './fence-feet'
import {floorAt} from './fence-floor'
const {abs,cos,round,sin}=Math
export const potMost=12,potWords=6
// A wing with its feet, and what is added to a pot so that both are apart from the start.
const wing={from:-.10,to:.80,deep:.33},room=.03
const turnOf=(g:Gate,p:Plant)=>{const a=p.yaw-Math.atan2(-g.d[0],g.d[1]);return Math.atan2(sin(a),cos(a))}
// Of each fence the plants that stand in a vessel which something can fall on, the nearest first.
export function pottedAt(c:Course,feet?:Foot[]):Plant[][]{
 // Only the shows have a florist: see borders() and venue.ts.
 if(c.home||c.mode!==0&&c.mode!==3)return c.g.map(()=>[])
 feet??=feetOf(c);const poles=c.g.map(g=>g.k===1?floorAt(c,g):[])
 return c.g.map((g,i)=>{
  if(g.k!==1)return []
  const free=(p:Plant)=>{
   const v=vessels[potted[p.role]!],[ahead,right]=across(g,p.x,p.v),r=v[0]*p.size+room,l=(v[2]||v[0])*p.size+room,out=abs(right)-g.w/2,z=-ahead
   if([0,...g.l?[-g.l]:[]].some(at=>out+l>wing.from&&out-l<wing.to&&abs(z-at)<wing.deep+r))return false
   // Poles that lie on the ground there, z the way of the jump.
   const row=poles[i];for(let k=3;k+5<row.length;k+=6)if(abs(right)-l<g.w/2&&ahead+r>Math.min(row[k+2],row[k+5])-.06&&ahead-r<Math.max(row[k+2],row[k+5])+.06)return false
   // What stands on the ground between the wings.
   return !(row[1]>0&&out-l<0&&abs(ahead-row[0])<row[1]/2+r)
  }
  return feet!.filter(f=>f.g===g).flatMap(f=>f.plants).filter(p=>potted[p.role]&&free(p)).sort((a,b)=>abs(across(g,a.x,a.v)[1])-abs(across(g,b.x,b.v)[1])).slice(0,potMost)
 })
}
// Six numbers in centimetres and hundredths for each: right of the fence and towards him who comes, half its length, half its
// breadth, its height, its turn. A round pot is as broad as a box that turns over where it does.
export const potsOf=(c:Course,feet?:Foot[]):number[][]=>pottedAt(c,feet).map((l,i)=>l.flatMap(p=>{
 const g=c.g[i],[r,h,long]=vessels[potted[p.role]!],[ahead,right]=across(g,p.x,p.v),wide=long?r*p.size:.9*r*p.size
 return [right,-ahead,long?long*p.size:wide,wide,h*p.size,long?turnOf(g,p):0].map(v=>round(100*v)||0)
}))
