// What a show leaves on the floor of the hall: the crane of the television, cable under its
// bridges and tape, cases on wheels, and the people in black who wait beside them.
import type {Making} from '../tribunes'
import type {Body,P3} from './body'
import {onSide,ring} from './geneva-form'
import {bin,extinguisher,lot,wire} from './lived'
import {paint} from './surfaces'
const {sin,cos,PI}=Math
const dark=()=>paint('steel',0x15181b),alu=()=>paint('zinc',0x9aa1a6),ply=()=>paint('timber',0x23211e),rubber=()=>paint('fibre',0x17191b)
type Crew=(p:P3,yaw:number,k?:number)=>void
// A flight case: painted ply, aluminium edges, ball corners, wheels, a strip of tape with a name.
function flight(b:Body,x:number,z:number,yaw:number,w:number,h:number,d:number,y=0){
 const c=cos(yaw),s=sin(yaw),at=(u:number,v:number,q:number):P3=>[x+c*u+s*q,y+v,z-s*u+c*q],f=.12,t=lot([x,y,z]);b.hue=t<.3?[1.3,1.35,1.6]:t>.8?[2.1,.7,.6]:undefined
 const box=(m:ReturnType<typeof ply>,u:number,v:number,q:number,a:number,e:number,g:number)=>b.bar(m,at(u-a/2,v,q),at(u+a/2,v,q),g,e);box(ply(),0,f+h/2,0,w,h,d);b.hue=undefined
 for(const i of [-1,1])for(const j of [-1,1]){box(alu(),0,f+h/2+i*h/2,j*d/2,w,.035,.035);b.bar(alu(),at(i*w/2,f,j*d/2),at(i*w/2,f+h,j*d/2),.035,.035);b.pipe(rubber(),[at(i*w*.38-.03,.05,j*d*.36),at(i*w*.38+.03,.05,j*d*.36)],.05,7,.05,true)}
 box(paint('fibre',0xd8d2bd),w*(.1-.2*t),f+h*.7,d/2+.004,w*.42,.055,.008)
}
export function floorThings(m:Making,b:Body,crew:Crew){
 const {low}=m
 // Behind the boards, where the rows leave a hand's breadth: the lane of the crew.
 const lane=(side:number,u:number,o:number):[number,number]=>{const p=onSide(side,u,0,o);return [p[0],p[2]]}
 for(const [side,u,w,h,d,t] of [[0,-13.4,1.2,.62,.6,.1],[0,11.6,.8,.9,.6,-.2],[0,-13.3,1.2,.42,.6,.16]] as const){const [x,z]=lane(side,u,side===0?4.1:3.9);flight(b,x,z,side*PI/2+t,w,h,d,h===.42?.76:0)}
 if(low)return
 // Cables cross the way of the riders under a yellow bridge, taped down on both sides.
 for(const [x,z] of [[ring.gate-4.7,ring.near+2.0],[ring.gate+4.9,ring.near+2.2]] as const)for(let i=0;i<4;i++){const t=lot([x,i,z]);b.bar(paint('fibre',i%2?0x202326:0xb98f14),[x+.02*t,.045,z-1.0+i*.56],[x+.03*t,.045,z-.47+i*.56],.52,.07);b.bar(paint('sheet',0x9a9d9c),[x-.44-.05*t,.012,z-.9+i*.53],[x-.40+.05*t,.012,z-.84+i*.53+.05*t],.05,.006,false)}
 for(const [side,u] of [[0,-13.0],[0,11.0]] as const){const [x,z]=lane(side,u,4.5);wire(b,[x,1.6,z],[x+.6,.05,z+.5],.1,.03);bin(b,x+(u<0?-1.1:1.2),0,z+.1,0x22262a);extinguisher(b,x+(u<0?-.5:.6),0,z)}
 // Two riggers at the lip of the water, one with a hand on the case; one behind the crane.
 crew([-13.9,0,-36.1],.3);crew([11.3,0,-36.0],-.5,1)
}
// The camera on its long arm stands in the corner at the lake and looks down the ring.
export function crane(m:Making,b:Body,crew:Crew){
 const {low}=m,x=-(ring.x+3.5),z=ring.far-2.6,yaw=.62,s=sin(yaw),c=cos(yaw),P=(l:number,y:number,u=0):P3=>[x+s*l+c*u,y,z+c*l-s*u]
 for(const a of [.6,2.7,4.8])b.bar(dark(),[x,.35,z],[x+.95*sin(a),.08,z+.95*cos(a)],.09,.09);b.pipe(dark(),[[x,.3,z],[x,1.95,z]],.07,8);b.slab(dark(),x,1.98,z,.34,.16,.34)
 const tip=P(7.2,6.5),tail=P(-2.1,.85),n=low?6:16
 for(const [u,v] of [[-.13,0],[.13,0],[0,.24]] as const)b.pipe(alu(),[[tail[0]+c*u,tail[1]+v,tail[2]-s*u],[tip[0]+c*u,tip[1]+v*.5,tip[2]-s*u]],.022,5);for(let i=0;i<n;i++){const t=i/n,e=(i+1)/n,q=(k:number,u:number,v:number):P3=>[tail[0]+(tip[0]-tail[0])*k+c*u,tail[1]+(tip[1]-tail[1])*k+v*(1-.5*k),tail[2]+(tip[2]-tail[2])*k-s*u];b.pipe(alu(),[q(t,-.13,0),q((t+e)/2,0,.24),q(e,-.13,0)],.011,3);b.pipe(alu(),[q(t,.13,0),q((t+e)/2,0,.24),q(e,.13,0)],.011,3)}
 // Weights at the short end, the head with its lens at the long one.
 for(let i=0;i<5;i++)b.bar(dark(),P(-2.15-.07*i,1.2,-.24),P(-2.15-.07*i,1.2,.24),.05,.46);b.pipe(dark(),[tip,[tip[0],tip[1]-.42,tip[2]]],.03,6);const h:P3=[tip[0],tip[1]-.62,tip[2]];b.bar(dark(),[h[0]-s*.2,h[1],h[2]-c*.2],[h[0]+s*.22,h[1]-.05,h[2]+c*.22],.2,.24);b.pipe(paint('glass',0x1a2430),[[h[0]+s*.22,h[1]-.05,h[2]+c*.22],[h[0]+s*.5,h[1]-.1,h[2]+c*.5]],.075,9,.095,true)
 crew([P(-2.6,0)[0]-.2,0,P(-2.6,0)[2]],yaw+.1);if(!low)wire(b,P(-1.8,1.3),P(-3.6,.05,.5),.3,.02)
}
