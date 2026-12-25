// Dust in the light. What the brush lifts hangs in the air for a few seconds,
// drifts towards the door and shows only where the window reaches it.
import * as T from 'three'
import {rand,V} from '../../mesh'

export type Motes=ReturnType<typeof motes>
export function motes(world:T.Object3D,sun:T.DirectionalLight,count=520){
 const pos=new Float32Array(3*count),info=new Float32Array(2*count),speed=new Float32Array(3*count),life=new Float32Array(count),full=new Float32Array(count),thick=new Float32Array(count),r=rand(991)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('info',new T.BufferAttribute(info,2));g.boundingSphere=new T.Sphere(V(),50)
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{light:{value:new T.Color(1.9,1.65,1.28)}},
  vertexShader:`attribute vec2 info;varying float a_;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;a_=info.x;gl_PointSize=max(1.2,info.y*projectionMatrix[1][1]*540./-p.z);a_*=min(1.,info.y*projectionMatrix[1][1]*540./-p.z/1.2);}`,
  fragmentShader:`varying float a_;uniform vec3 light;void main(){float d=length(gl_PointCoord-.5)*2.;float k=max(0.,1.-d*d);k*=a_*k;if(k<.0006)discard;gl_FragColor=vec4(light,k);}`})
 const points=new T.Points(g,m);points.frustumCulled=false;points.name='Dust';world.add(points);void sun
 let next=0
 return {
  points,
  // `cloud` is what flies off when the brush leaves him: more of the fine dust, and one sees it against the light.
  puff(at:T.Vector3,out:T.Vector3,push:T.Vector3,amount:number,cloud=0){
   for(let k=0,n=Math.min(26,Math.round(amount));k<n;k++){
    const i=next=(next+1)%count,fine=r()<(cloud?.62:.80);thick[i]=fine?.0016+.034*cloud*(.4+1.2*r()):.42;const wide=cloud?.19:.09,back=cloud*.16*r();pos.set([at.x+wide*(r()-.5)+out.x*.02-push.x*back,at.y+wide*.8*(r()-.5)-push.y*back,at.z+wide*(r()-.5)+out.z*.02-push.z*back],3*i)
    speed.set([out.x*(.05+.20*r())+push.x*(.12+.35*r())+.06*(r()-.5),.03+.10*r()+push.y*.2,out.z*(.05+.20*r())+push.z*(.12+.35*r())+.06*(r()-.5)],3*i)
    full[i]=life[i]=fine?1.4+2.6*r():.5+.7*r();info[2*i+1]=fine?.030+.045*r():.0009+.0012*r();info[2*i]=0
   }
  },
  step(dt:number,time:number){
   for(let i=0;i<count;i++){
    if(life[i]<=0){info[2*i]=0;continue}
    life[i]-=dt;const u=1-life[i]/full[i],large=info[2*i+1]>.005,drag=Math.exp(-dt*(large?1.9:1.1))
    for(let k=0;k<3;k++)speed[3*i+k]*=drag
    speed[3*i+1]+=dt*(large?.006:-.55);speed[3*i]+=dt*.05*Math.sin(time*1.3+i);speed[3*i+2]+=dt*.05*Math.cos(time*1.1+i*1.7)
    for(let k=0;k<3;k++)pos[3*i+k]+=speed[3*i+k]*dt
    // The fine dust is a haze and no spots: wide, thin and always wider.
    if(large)info[2*i+1]+=dt*.050
    info[2*i]=thick[i]*Math.min(1,u*(large?11:7))*(1-u)*(large?1-u*.6:1)
   }
   g.attributes.position.needsUpdate=g.attributes.info.needsUpdate=true
  },
  dispose(){world.remove(points);g.dispose();m.dispose()}
 }
}
