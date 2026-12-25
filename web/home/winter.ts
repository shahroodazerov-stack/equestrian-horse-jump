// What says at the rail that it is winter: rugs that came off for the ride, the heap of
// old snow that somebody has shovelled out of the track, a butt whose ice was broken
// this morning, and the light of a lamp that has to be on by day.
import * as T from 'three'
import {Craft,M,iron,type P3} from '../arena/fences-craft'
import {rand} from '../mesh'
import {bars} from './rail'
const {PI,cos,sin,max,min,exp}=Math
const dark=iron(0x26241f,{rough:.6,wear:.8})
type Ground=(x:number,z:number)=>number
// Lies where the heap does: for whoever keeps clear of what stands in the ring.
export const snowHeap={x:-43.55,z:20.9,r:1.15,h:.8} as const

// A rug over the top rail. More of it hangs outside than inside, and it hangs by a buckle.
function rug(k:Craft,x:number,z:number,wide:number,c:number,edge:number,lining:number,q:()=>number,low:boolean){
 const top=bars[2]+.075,a=.50+.12*q(),b=.72+.14*q(),l=a+b,skew=(q()-.5)*.16,f=q()*6
 const at=(m:number)=>(u:number,v:number):P3=>{
  const s=v*l-a+skew*(u-.5),y=(u-.5)*wide*(1-.05*Math.abs(s)),fold=.034*sin(u*13+f)*min(1,Math.abs(s)*2.4)+.016*sin(u*31+f*2)*Math.abs(s),r=.060
  // Round the rail in the middle, straight down on both sides, the corners pulled in.
  const on=Math.abs(s)<r*1.5?s/(r*1.5)*PI/2:Math.sign(s)*PI/2,drop=max(0,Math.abs(s)-r*1.5),sag=-.035*cos(u*PI*2)*Number(Math.abs(s)<.4)
  return [x-(r+m)*sin(on)-Math.sign(s)*(.012+fold*.8)*min(1,drop*6),top-r+(r+m)*cos(on)-drop*(1+.04*sin(u*9+f))+sag*.3,z+y]
 }
 k.skin(M('canvas',c,{wear:.6,rough:.95}),low?10:20,low?12:26,at(0),{t:.012,back:M('canvas',lining,{wear:.5}),scale:[2,2]})
 // Binding along the edges and the strap that was let hang.
 for(const v of [.012,.955])k.skin(M('canvas',edge,{wear:.6}),low?10:20,2,(u,w)=>at(.008)(u,v+w*.034),{t:.004})
 for(const u of [.012,.962])k.skin(M('canvas',edge,{wear:.6}),2,low?12:26,(w,v)=>at(.009)(u+w*.026,v),{t:.004})
 const e=at(.02)(.16,.02);k.box(M('canvas',edge,{wear:.5}),e[0]+.01,e[1]-.15,e[2],.006,.30,.038);k.box(M('zinc',0x9a9c98,{rough:.4,metal:.8}),e[0]+.014,e[1]-.30,e[2],.012,.045,.052)
}
// Snow that has been rained on: grey, with sand in it, sunken and hard.
function snow(k:Craft,x:number,z:number,ground:Ground,rx:number,rz:number,h:number,yaw:number,q:()=>number,n:number){
 const f=[q()*6,q()*6,q()*6],lump=(a:number,v:number)=>.10*sin(a*3+f[0]+v*5)+.06*sin(a*7+f[1]-v*9)+.035*sin(a*13+f[2]+v*17)
 k.in(x,ground(x,z)-.03,z,()=>k.skin(M('plaster',0x9fa1a0,{wear:1,rough:.8}),n,Math.round(n*.45),(u,v)=>{const a=u*2*PI,w=1-v,r=w*(1+lump(a,v)*w),t=(1-w*w)**.8;return [rx*r*cos(a),max(0,h*(t+lump(a+v*3,v)*.9*w*(1-w*.4))),rz*r*sin(a)]},{t:.001,scale:[3,2]}),{ry:yaw})
}
export function winter(near:Craft,far:Craft,ground:Ground,low:boolean,lit:readonly (readonly [number,number])[],on:boolean,root:T.Object3D,cold:number){
 const q=rand(1231)
 if(on)glows(root,lit)
 if(cold<.9)return
 rug(near,-45.02,40.9,1.52,0x2f3b4c,0x46505c,0x5c584e,q,low);rug(near,-45.0,32.55,1.44,0x4f5a43,0x33302a,0x7a6a4e,q,low);rug(near,-45.03,30.75,1.30,0x6a3a33,0x3a3532,0x59544a,q,low)
 // --- the heap in the track that nobody rides today, and what is left along the boards
 const h=snowHeap;snow(near,h.x,h.z,ground,1.0,1.55,.62,.12,q,low?22:46);snow(near,h.x+.35,h.z+1.65,ground,.5,.62,.24,.6,q,low?12:26);snow(near,h.x-.3,h.z-1.7,ground,.62,.48,.20,-.3,q,low?12:26)
 for(let i=0;i<(low?22:70);i++){const a=q()*6.3,r=1+1.0*q()*q();near.ball(M('plaster',q()<.3?0x6f675b:0x989a9a,{wear:.8,rough:.8}),h.x+r*1.0*cos(a),.02,h.z+r*1.55*sin(a),[.05+.07*q(),.03+.05*q(),.05+.07*q()],6)}
 let z=46;while(z>-56){z-=2.5+9*q();if(Math.abs(z-h.z)<3.5||q()<.25)continue;snow(near,-44.72+.10*q(),z,ground,.20+.12*q(),.5+1.3*q(),.05+.09*q(),(q()-.5)*.05,q,low?9:18)}
 for(let i=0;i<(low?3:7);i++){const x=-47-6*q(),v=-6-30*q();snow(far,x,v,ground,.6+1.5*q(),.5+.9*q(),.07+.06*q(),q()*3,q,low?10:20)}
 // The shovel he has left in it.
 near.in(h.x+.15,.28,h.z-.35,()=>{near.rod(M('oak',0x927653,{wear:.7}),[0,.12,0],[.14,1.30,.30],.016);near.skin(M('zinc',0x8d9290,{rough:.45,metal:.7,wear:.9}),6,5,(u,v)=>[(v-.5)*-.06-.04+.05*(1-(2*u-1)**2),.16-.42*v,(u-.5)*.44+.02-.10*v],{t:.004});near.rod(M('oak',0x86694a,{wear:.7}),[.07,1.29,.30],[.21,1.31,.30],.014)},{ry:.5})
 // --- the butt under the rail: oak staves, two hoops, and the ice he has put his heel through
 near.in(-46.15,ground(-46.15,36.7)-.02,36.7,()=>{const k=near,n=low?14:24
  for(let i=0;i<n;i++){const a=2*PI*i/n,b=2*PI*(i+1)/n,m=(a+b)/2,tone=[0x4e4337,0x58493a,0x463c32,0x5f5141][Math.floor(q()*4)];k.skin(M('oak',tone,{wear:.9}),1,4,(u,v)=>{const r=.31+.045*sin(PI*v)+.004*sin(i*5),t=a+(b-a)*(.04+.92*u);return [r*cos(t),.90*v,r*sin(t)]},{t:.022});void m}
  for(const y of [.16,.70])k.turn(iron(0x4a3428,{rough:.85,wear:.9}),[[.334+.02*sin(PI*y),y],[.350+.02*sin(PI*y),y],[.350+.02*sin(PI*y),y+.045],[.334+.02*sin(PI*y),y+.045]],0,0,0,{n})
  k.turn(M('glaze',0x1b2322,{rough:.05}),[[0,.70],[.31,.70]],0,0,0,{n:18})
  // Plates that lie askew where they broke, one of them on the ground.
  const plate=(x:number,y:number,z:number,r:number,ry:number,rx:number)=>k.in(x,y,z,()=>{const m=5+Math.floor(3*q()),o=Array.from({length:m},(_,i)=>{const a=2*PI*i/m;const e=r*(.7+.5*q());return [e*cos(a),e*sin(a)] as [number,number]});k.in(0,0,0,()=>k.cut(M('glaze',0xb6c4c8,{rough:.16}),o,0,.022,{b:.003}),{rx:PI/2+rx})},{ry})
  plate(-.12,.715,.05,.17,.3,.04);plate(.10,.722,-.12,.14,1.9,-.10);plate(.14,.71,.13,.12,4,.05);plate(.52,.03,.24,.19,.8,.06);plate(.44,.05,-.12,.10,2.2,.3)
  k.rod(dark,[-.33,.0,.28],[-.33,2.6,.28],.032,.032,8)
 })
}
// The lamp in wet air: a small sun and a wide breath of light round it.
function glows(root:T.Object3D,lit:readonly (readonly [number,number])[]){
 for(const [x,z] of lit){
  const m=new T.ShaderMaterial({name:'Glow of the lamp',transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{at:{value:new T.Vector3(x,6.2,z)}},vertexShader:'uniform vec3 at;varying vec2 p_;void main(){p_=position.xy*2.;vec4 v=viewMatrix*vec4(at,1.);v.xy+=position.xy*5.6;v.z+=.3;gl_Position=projectionMatrix*v;}',
   fragmentShader:'varying vec2 p_;void main(){float r=length(p_);if(r>1.)discard;float a=exp(-r*r*900.)*5.+exp(-r*16.)*.85+exp(-r*4.4)*.17*(1.-r);gl_FragColor=vec4(vec3(1.,.70,.38)*a*1.5*(1.-smoothstep(.8,1.,r)),1.);}'})
  m.userData.emitter=true;const o=new T.Mesh(new T.PlaneGeometry(1,1),m);o.name='Glow of a lamp';o.frustumCulled=false;o.renderOrder=7;root.add(o)
 }
}
