// Who works at the South Grounds, and the old soldiers who live there. In the photographs of 2024 the crew waits in navy shirts along
// the boards, two cameras stand on the road and a third swings on its arm at the corner with the gate, and the pensioners come out in
// their scarlet coats: in pairs along the pickets, a few beside the winners' stage, one on a chair before the long tent.
import {Face} from './joinery'
import type {Work} from './parts'
import {cable,crane,crewCorner,press,remote,speaker,steward,tap,tv,type Put} from './real/ringside'
import type {Stage} from './real/stage'
import {paint} from './surfaces'

const {PI,sin,cos}=Math
type P3=readonly [number,number,number]
export function atWork(k:Work,s:Stage,G:Put[]):[number,number,number][]{
 const feet:[number,number,number][]=[],X=s.floor.half,wait=(x:number,z:number,yaw:number,list:readonly number[])=>{let u=0;for(const [i,d] of list.entries()){u+=d;const a=x+u*cos(yaw)+.12*sin(i*4+z)*sin(yaw),c=z-u*sin(yaw)+.12*sin(i*4+z)*cos(yaw);k.person(a,0,c,false,yaw+.5*sin(i*5.3+x),'crew');feet.push([a,c,.34])}}
 // Inside, close to the boards, where the next pole may fall.
 wait(X-.75,38.2,-PI/2,[0,.62]);wait(X-.8,-7.5,-PI/2,[0,.7,1.5]);wait(-X+.75,24.6,PI/2,[0,.58]);wait(-X+.8,-11.5,PI/2,[0]);wait(-3.6,-16.6,0,[0,.66,.74]);wait(4.4,59.3,PI,[0,.6])
 press(k,G,X-.7,9.6,-PI/2,2,4);press(k,G,-X+.8,47.6,PI/2-.3,2,9);press(k,G,14.6,-16.5,0,1,3);feet.push([X-.7,9.6,.9],[-X+.8,47.6,.9],[14.6,-16.5,.5])
 // Outside: a table's worth of tools behind the far boards, the cameras on the road.
 crewCorner(k,G,20.2,-20.3,PI,6,{poles:[0xf2efe8,0x26345c],people:3,barrow:true});crewCorner(k,G,26.9,42.5,-PI/2,11,{poles:[0xf2efe8,0xc22a2c],people:2,barrow:false})
 tv(k,G,25.9,5.4,-PI/2,4,{kind:'camera',shade:true});tv(k,G,25.6,33.2,-PI/2+.2,7,{kind:'tripod',alone:true});tv(k,G,-6.5,-19.7,.15,9,{kind:'camera',alone:true});crane(k,G,27.2,51.5,-PI/2-.3,5,{long:7.6,lift:.36})
 for(const [x,z,yaw] of [[X+.55,-2.5,-PI/2],[-X-.55,8.2,PI/2],[-X-.55,36.4,PI/2],[-14.2,-18.85,0]] as const)remote(k,x,z,yaw,1.0,x+z)
 steward(k,G,20.6,61.7,PI-.5,3);k.person(12.9,0,61.4,false,PI+.4,'staff');k.person(-25.6,0,58.6,false,PI/2+.5,'staff')
 speaker(k,G,26.2,-16.4,-PI/2-.5,1.8);speaker(k,G,-20.6,-19.6,.5,1.8);tap(G,27.6,-17.6,.6);cable(k,[[26,4.6],[26.3,14],[26.1,24],[26.2,32.6],[27,50]],{seed:4});cable(k,[[-7.4,-19.9],[2,-20.1],[14,-19.8],[19.4,-20.6]],{seed:8})
 veterans(k,s);return feet
}
// The coats of the Royal Hospital reach to the knee, with a row of brass buttons and white gloves at the belt. The people are
// ours; what hangs below their waist is cloth on a frame.
function veterans(k:Work,s:Stage){
 const {b,low}=k,red=()=>paint('canvas',0xa3222a),brass=()=>paint('zinc',0xc9a24a),coat=(x:number,y:number,z:number,yaw:number)=>{
  const f=new Face(b,x,y,z,yaw),n=low?8:18,ring=(v:number,rx:number,rz:number,i:number,w=0):P3=>{const a=2*PI*i/n,q=1+w*sin(a*5+x*7);return f.at(rx*q*sin(a),v,rz*q*cos(a)-.01)},R=red()
  for(const [v0,rx0,rz0,w0,v1,rx1,rz1,w1] of [[.60,.265,.215,.05,.82,.225,.180,.02],[.82,.225,.180,.02,1.02,.190,.142,0]] as const)for(let i=0;i<n;i++)b.quad(R,ring(v0,rx0,rz0,i,w0),ring(v0,rx0,rz0,i+1,w0),ring(v1,rx1,rz1,i+1,w1),ring(v1,rx1,rz1,i,w1))
  if(!low)for(let i=0;i<4;i++)b.turn(brass(),...((p:P3)=>[p[0],p[2]] as const)(f.at(0,0,.150+.012*(3-i))),[[0,y+.70+i*.09],[.012,y+.708+i*.09],[0,y+.716+i*.09]],5)
 }
 const stand=(x:number,z:number,yaw:number)=>{coat(x,0,z,yaw);s.guests.push({x,y:0,z,yaw,size:.95+.03*sin(x*9+z),width:1,kind:0,shirt:0,phase:(x*3.7+z*1.9+100)%6.28,lean:0,shade:1,row:0,seated:false,role:'veteran'})}
 for(const [x,z,yaw] of [[24.7,13.5,-PI/2+.2],[24.95,12.75,-PI/2-.1],[24.7,11.9,-PI/2+.05],[24.8,27.6,-PI/2-.15],[25.0,28.4,-PI/2+.1],[27.3,37.4,-.4],[27.9,36.7,-.2],[-26.2,17.8,PI/2],[-26.3,18.6,PI/2+.5]] as const)stand(x,z,yaw)
}
