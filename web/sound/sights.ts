// Each course across the country has one big moment: birds that rise from the sand, jets, a
// steam train on its viaduct, a gust through the cherries, a herd beside the ride, balloons,
// deer, macaws. The
// countryside says where it is and how much of it there is (web/nature/moments), and here
// it gets a sound. Plain numbers like air.ts. nature.ts plays them from public/sound/sights.mp3.
import {smooth} from './place'
// `pulse` is how hard the burner of the balloon blows just now, from 0 to 1.
export type Sight={level:number,at:{x:number,y:number,z:number},pulse?:number}
export type Noise='flock'|'steam'|'gust'|'herd'
// `db` is the loudness `near` metres away, and it falls with the distance. A hoof has −28.
// `once` are sounds that come so many seconds after it has begun.
type Voice={bed?:Noise,db:number,near:number,once?:readonly (readonly [seconds:number,sound:string,db:number])[]}
export const sights:Readonly<Record<string,Voice>>={
 shore:{bed:'flock',db:-32,near:22,once:[[.6,'curlew',-40],[2.6,'oystercatcher',-40],[4.4,'curlew',-43],[7,'curlew',-46]]},
 // They pass twelve seconds after the first of them is seen, and the recording is loudest at 8.6.
 lavender:{db:-29,near:62,once:[[4,'jets',-29]]},
 heather:{bed:'steam',db:-35,near:85,once:[[.2,'whistle',-37],[9,'whistle',-42]]},
 blossom:{bed:'gust',db:-36,near:1e3,once:[[2.5,'temple',-40]]},
 // Balloons over the bluegrass: flame, and then again nothing.
 bluegrass:{db:-34,near:70,once:[[1.2,'burner',-34],[5.4,'burner',-38],[11,'burner',-35],[17.5,'burner',-39],[25,'burner',-37]]},
 // One of the deer has seen him, and then forty of them run.
 autumn:{bed:'herd',db:-39,near:18,once:[[.1,'deer',-37],[3.2,'deer',-42]]},
 jungle:{db:-34,near:40,once:[[.3,'macaw',-35],[2.4,'macaw',-37],[4.1,'macaw',-35],[6.6,'macaw',-39],[9.5,'macaw',-43]]},
 alps:{bed:'herd',db:-29.5,near:14,once:[[2.5,'snort',-40],[8,'snort',-42]]}
}
// Flame and sound are one: it begins with the flame and stops with it, however long the rider
// takes. Between the two numbers it stays as it was.
export const burns=(was:boolean,pulse:number)=>was?pulse>.3:pulse>.5
// From where he sits: how far away it is, and on which side.
export function place(m:Sight,s:ArrayLike<number>){
 const x=m.at.x-s[1],y=m.at.y-(s[33]+1.9),z=-m.at.z-s[2],flat=Math.hypot(x,z),far=Math.hypot(flat,y)
 // Right above him it comes from both sides.
 return {far,pan:.85*(x*Math.cos(s[3])-z*Math.sin(s[3]))/Math.max(8,far)}
}
export function bedOf(land:string,m:Sight|undefined,s:ArrayLike<number>):{bed:Noise,db:number,pan:number}|undefined{
 const v=sights[land];if(!v?.bed||!m||!(m.level>.01))return
 const {far,pan}=place(m,s)
 return {bed:v.bed,db:v.db-20*Math.log10(Math.max(1,far/v.near))+20*Math.log10(Math.max(.03,smooth(0,.8,m.level))),pan}
}
// Horses that run beside him while something else is going on in that country: their hooves in
// the grass, and one of them blows. In the Alps they are the big moment themselves.
export const band=(m:Sight|undefined,s:ArrayLike<number>)=>bedOf('alps',m,s)
export const blowsOf=(from:number,to:number)=>onceOf('alps',from,to)
// What comes once, between two moments of it, in seconds since it began.
// Where the picture says when it burns, the fixed times of the burner are not needed.
export const onceOf=(land:string,from:number,to:number,flame=false)=>(sights[land]?.once??[]).filter(([t,sound])=>t>=from&&t<to&&!(flame&&sound==='burner'))
