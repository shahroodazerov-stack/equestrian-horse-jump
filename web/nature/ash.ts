// In the burnt valley no lawn comes up to the stems: from four metres on the ash lies bare in rags, and between them
// stands what has come back since, thin and in single tufts. These are the rags, for the standing grass (web/lavender.ts).
import {noise,type Relief} from '../wild-relief'
import type {Field} from '../wild-homes'
import {roomsOf} from './rooms'
import {wayOf} from './progress'

export function ragsOf(r:Relief):Field[]{
 const out:Field[]=[],p:[number,number,number]=[0,0,0];const o=roomsOf(r.c).find(o=>o.place==='burnt');if(!o)return out
 const way=wayOf(r)
 for(const side of [-1,1])for(let m=o.from+3;m<o.to-3;m+=3.4){
  const n=noise(m*.13+3,side*5);if(n<.30)continue
  const w=1.5+2.2*noise(m*.21,side*9+1),off=4.6+w+1.6*noise(m*.31+7,side*3);way.point(m,side*off,p);const turn=p[2]+.5*(noise(m*.4,3)-.5)
  out.push({x:p[0],v:p[1],c:Math.cos(turn),s:Math.sin(turn),w,l:1.5+1.6*n})}
 return out
}
