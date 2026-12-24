// The four legs of the horse as the fences meet them.
import {groundAt,type Course} from '../../content/courses'
import type {World} from './world'
const {cos,hypot,max,min,sin,sqrt}=Math
// Kilograms of a leg that a pole feels, hind and fore. Judgement: the foot and the
// cannon bone fold away, the rest of the horse hardly takes part.
const weight=[3.1,2.6,3.1,2.6]
export class Feet{
 constructor(private c:Course){}
 near(i:number,s:Float32Array){const g=this.c.g[i];return hypot(s[1]-g.p[0]-g.d[0]*g.l/2,s[2]-g.p[1]-g.d[1]*g.l/2)<g.w/2+g.l/2+2.6}
 put(world:World,i:number,k:number,s:Float32Array){
  const g=this.c.g[i],base=this.c.mode===2?s[33]-groundAt(this.c,...g.p):0
  const dx=sin(s[3]),dz=cos(s[3]),ahead=dx*g.d[0]+dz*g.d[1],across=dx*g.d[1]-dz*g.d[0]
  // A foot is so far ahead of the horse's middle, so high and so far to his right.
  const f=48+4*k,u=s[1]+s[f]*dx+s[f+2]*dz-g.p[0],v=s[2]+s[f]*dz-s[f+2]*dx-g.p[1]
  // A foot on the ground stands under an upright bone. Folded, the bone runs on
  // ahead of it to knee or hock.
  const a=min(1,max(0,s[f+1])/.45)*(k%2?.80:.86),b=sqrt(1-a*a)
  world.leg(i,k,[u*g.d[1]-v*g.d[0],s[f+1]+base,u*g.d[0]+v*g.d[1]],[a*across,b,a*ahead],weight[k])
 }
}
