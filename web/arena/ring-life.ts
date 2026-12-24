// The people and the machines that a ring needs: a jump crew at its trolley,
// the course designer under a parasol, photographers in the grass, a table with
// the prizes on the day of the final. What the crew drives is in machines.ts.
import * as T from 'three'
import {coursesAt} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {attend,cast} from '../crowd'
import {gilt,iron,M,painted,type Mat} from './fences-craft'
import type {Prop} from './ring-props'
const {PI,cos,sin}=Math
// Who is at a piece: x, z, where he looks (0 is towards the front), who, and the height
// of the ground under his feet if he sits.
export type Hand=[x:number,z:number,yaw:number,who:number,seat?:number]
const hands=new WeakMap<Prop,Hand[]>()
export const manned=(p:Prop,...at:Hand[])=>{hands.set(p,at);return p}
export const crewOf=(p:Prop)=>hands.get(p)??[]
export function call(sc:T.Object3D,p:Prop,x:number,z:number,ry:number,s=1){
 const c=cos(ry),q=sin(ry)
 for(const [u,v,yaw,who,seat] of crewOf(p))attend(sc,new T.Vector3(x+(u*c+v*q)*s,seat??0,z+(v*c-u*q)*s),ry+yaw,{who,dyed:seat!==undefined||who<16,phase:(x*1.7+z*.9+u)%6.3,stand:seat===undefined})
}
const black=painted(0x1b1d20,{wear:.3}),steel=iron(0x8f979b,{metal:.6})
// The press in the grass. Three with long lenses behind a rope under one umbrella, or two
// who found their own place, or one who has been here since the first class and sits.
export const lenses=(v=0)=>manned(({k,paint})=>{
 if(v===2){k.box(painted(0x4a4e52,{wear:.6}),.0,.21,0,.52,.42,.36);k.box(black,.62,.15,.18,.40,.26,.26,{ry:.4});k.rod(black,[.12,0,.62],[.12,1.02,.60],.014,.014,5);k.rod(black,[.12,1.06,.36],[.12,1.06,.76],.045,.062,10);k.rod(painted(0xf0ede4),[.12,1.06,.76],[.12,1.06,.94],.068,.075,10);k.turn(painted(0xb9c2c4,{rough:.3}),[[.036,0],[.040,.02],[.040,.20],[.026,.23],[.028,.26],[0,.265]],-.42,0,.16,{n:12});return}
 if(v===1){k.box(black,.10,.17,-.35,.46,.30,.28,{ry:.5});k.box(painted(0x6d7278),-1.0,.12,-.30,.30,.20,.22,{ry:-.3});return}
 k.box(M('canvas',0x3f5b41,{rough:.95,wear:.4}),0,.012,0,3.2,.024,1.7,{b:0})
 for(const x of [-1.5,-.5,.5,1.5]){k.rod(steel,[x,0,.80],[x,.86,.80],.012,.012,5);k.ball(gilt(),x,.88,.80,.022,6)}
 for(const x of [-1,0,1])for(let i=0;i<4;i++){const f=(j:number)=>[x-.5+j/4,.80-.13*(1-(2*j/4-1)**2),.80] as [number,number,number];k.rod(M('canvas',paint[0]),f(i),f(i+1),.011,.011,4)}
 for(const [x,z] of [[-1.05,-.45],[1.0,-.5]]){k.box(M('canvas',0x2b2e33),x,.44,z,.40,.03,.34);for(const s of [-1,1]){k.rod(steel,[x+s*.18,0,z-.15],[x-s*.18,.44,z-.15],.010,.010,4);k.rod(steel,[x+s*.18,0,z+.15],[x-s*.18,.44,z+.15],.010,.010,4)}}
 k.box(black,.35,.17,-.55,.46,.30,.28);k.box(painted(0x6d7278),-.35,.14,-.62,.34,.24,.24)
 // A lens on its one leg.
 k.rod(black,[.62,0,.42],[.62,1.22,.42],.014,.014,5);k.rod(black,[.62,1.27,.20],[.62,1.27,.58],.045,.062,10);k.rod(painted(0xf0ede4),[.62,1.27,.58],[.62,1.27,.74],.068,.075,10)
 k.rod(steel,[-1.3,0,-.62],[-1.3,2.42,-.62],.018,.014,6);const n=8;for(let i=0;i<n;i++)k.skin(M('canvas',i%2?0xf4f1e8:paint[0],{rough:.8}),2,2,(u,v)=>{const g=(i+u)*2*PI/n,R=1.15*v;return [-1.3+R*cos(g),2.42-.42*v*v,-.62+R*sin(g)]},{t:.01})
},...v===2?[[0,0,.05,4,0] as Hand]:v===1?[[-.55,.20,.35,cast.lens[1]],[.70,.45,-.25,cast.lens[2]]] as Hand[]:[[-.95,.35,.1,cast.lens[0]],[.12,.30,-.15,cast.lens[1]],[.98,.32,.2,cast.lens[2]]] as Hand[])
// White cloth to the ground, three cups, sashes and a runner in the colours.
export const prizes=()=>manned(({k,paint:[a,b,c]})=>{
 const linen=M('canvas',0xfaf7ee,{rough:.85,wear:.05,glow:.06});k.box(linen,0,.44,0,2.5,.88,.82,{b:.012});k.box(M('canvas',a,{rough:.8,glow:.06}),0,.445,0,.62,.90,.84,{b:.012})
 for(let i=0;i<9;i++)if(i!==4)k.rod(linen,[-1.2+i*.3,.02,.415],[-1.2+i*.3,.84,.412],.016,.010,5)
 const cup=(x:number,s:number,m:Mat)=>k.in(x,.89,0,()=>{k.box(black,0,.04,0,.17,.08,.17);k.turn(m,[[.07,.08],[.022,.13],[.020,.20],[.085,.27],[.115,.42],[.105,.43],[.075,.29],[0,.24]],0,0,0,{n:16});for(const e of [-1,1])k.bar(m,[[e*.10,.40],[e*.175,.40],[e*.165,.30],[e*.085,.28]],0,.014,.014)},{s})
 cup(0,1.55,gilt());cup(-.52,1.12,M('zinc',0xe8ebee,{rough:.22,metal:1,wear:.05}));cup(.52,1.0,M('brass',0xb5713c,{rough:.3,metal:1,wear:.05}))
 for(let i=0;i<4;i++){const x=(i<2?-1.12:.86)+(i%2)*.26,m=M('canvas',[a,b,c,0xf6f3ea][i],{glow:.1});k.in(x,1.02,.10,()=>{k.turn(m,[[0,0],[.085,.004],[.09,.012],[0,.018]],0,0,0,{n:12,rx:PI/2});k.turn(gilt(),[[0,.018],[.035,.022],[0,.026]],0,0,0,{n:10,rx:PI/2});for(const e of [-1,1])k.box(m,e*.026,-.13,-.004,.036,.17,.004,{b:0,rz:e*.12})})}
},[-1.75,-.35,.35,cast.official[0]],[1.75,-.35,-.35,cast.official[1]])
export const finalDay=(c:Course)=>!!c.circuit&&(c.circuit.hour==='evening'||coursesAt(c.circuit.site)[0]?.id===c.id)
