// How well a figure is ridden, 0 to 1, read off the horse alone: the length of his steps, how
// he carries himself, how far he goes to the side and how he is bent. Which key was pressed
// is not known here. sim/old/29/ride29.cpp fills the state, `St` in content/ride-events.ts names it.
import type {Movement} from '../../content/tests'
import {St} from '../../content/ride-events'
import {angle} from '../sim'
import {insideAt} from './court'
const clip=(x:number,a=0,b=1)=>Math.min(b,Math.max(a,x)),part=(a:number,b:number,x:number)=>clip((x-a)/(b-a))
// Metres of a stride when he goes along by himself, and the longest and the shortest that are asked for.
const steps:Record<number,[own:number,long:number,short:number]>={1:[1.70,1.95,1.5],2:[2.75,3.6,2.35],3:[3.05,3.55,2.3]}
export function figure(s:Float32Array,m:Movement,j:number,path=m.path){
 const {special:kind}=m,gait=s[6],speed=s[4],length=s[St.Length],spring=s[St.Spring]
 // What goes for all of them: he does not lean on the hand and is not chased by the leg.
 const willing=clip(1-.55*s[St.Against]-1.6*Math.max(0,s[St.Wild]-.12)),lead=m.lead&&gait===3&&s[8]!==m.lead?.24:1
 const [own,long,short]=steps[gait]??steps[2],at=path[j],to=path[Math.min(j+1,path.length-1)],back=path[Math.max(0,j-1)]
 const way=Math.atan2(to[0]-back[0],to[1]-back[1]),turnedIn=Math.abs(angle(s[3]-way))*180/Math.PI
 // Which side the middle of the court is on, 1 right.
 const inside=insideAt(s,at[0],at[1]),bent=s[St.Bend]+1.6*s[St.Rib]
 if(gait!==m.gait)return .2
 if(kind===1)return willing*clip(.15+s[St.Lofty]*1.55)*part(1.1,.35,speed)
 if(kind===2)return willing*clip(.15+s[St.Lofty]*2.1)*part(.35,1.05,speed)*part(3,2.4,speed)
 if(kind===3)return willing*lead*clip(.1+.9*s[St.Round])*(Math.abs(s[32])>.2?part(3.6,1.5,Math.hypot(speed,s[39])/Math.abs(s[32])):.3)
 // Shoulder-in: a hand's breadth is not enough. The shoulders come in, he is bent, and he goes on along the track.
 if(kind===4)return willing*part(3,15,-s[39]*inside/Math.max(1,speed)*57.3)*(.45+.55*part(-.02,.10,bent*inside))
 if(Math.abs(kind)===5){const side=Math.sign(kind);return willing*part(3,19,Math.atan2(s[39]*side,Math.max(1,speed))*57.3)*(.45+.55*part(-.05,.08,bent*side))*(1-.4*part(22,40,turnedIn))}
 if(kind===6)return j>path.length-10?willing*part(long,own,length)*.4+.6*willing:willing*clip(.1+.9*part(own-.1,long,length))
 if(kind===7)return willing*lead*(.2+.45*part(own+.1,short,length)+.35*part(.35,.62,spring))
 return willing*lead*(gait===1?1:.45+.55*part(.18,.42,spring))
}
