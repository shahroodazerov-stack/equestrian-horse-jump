// Where nobody of the public may stand or walk: in the ring of stones, in a deserted street, at a burn or a pond. These
// places are empty when he comes, and what a room has flooded is no ground at all.
import type {Course} from '../../content/courses'
import {relief} from '../wild-relief'
import {ringKeep} from './gneiss'
import {wayOf} from './progress'
import {roomsOf} from './rooms'
import {inStream} from './streams'

type Ring={x:number,v:number,r:number}
const kept=new WeakMap<Course,readonly Ring[]>()
function rings(c:Course){
 const made=kept.get(c);if(made)return made
 const r=relief(c),out:Ring[]=[];kept.set(c,out);if(!r)return out
 const way=wayOf(r),p:[number,number,number]=[0,0,0]
 for(const o of ringKeep(r))out.push({...o,r:o.r+9})
 for(const o of roomsOf(c))if(o.place)for(let m=o.from+4;m<=o.to-4;m+=5){way.point(m,0,p);out.push({x:p[0],v:p[1],r:17})}
 return out
}
export function claimed(c:Course,x:number,v:number){
 if(!c.land||!roomsOf(c).some(o=>o.place||o.creek))return false
 if(rings(c).some(o=>Math.abs(o.x-x)<o.r&&Math.hypot(o.x-x,o.v-v)<o.r))return true
 const r=relief(c);return !!r&&inStream(r,x,v,1)
}
