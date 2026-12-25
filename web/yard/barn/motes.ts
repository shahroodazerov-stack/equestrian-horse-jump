// Dust in the light. What the brush lifts hangs in the air for a few seconds,
// drifts towards the door and shows only where the window reaches it.
import * as T from 'three'
import {rand,V} from '../../mesh'

export type Motes=ReturnType<typeof motes>
export function motes(world:T.Object3D,sun:T.DirectionalLight,count=2600){
 const pos=new Float32Array(3*count),info=new Float32Array(2*count),speed=new Float32Array(3*count),life=new Float32Array(count),full=new Float32Array(count),thick=new Float32Array(count),r=rand(991)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('info',new T.BufferAttribute(info,2));g.boundingSphere=new T.Sphere(V(),50)
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{light:{value:new T.Color(1.52,1.27,.95)},across:{value:V(1,0,0)}},
  vertexShader:`attribute vec2 info;uniform vec3 across;varying float a_;varying vec3 own_;void main(){float i_=float(gl_VertexID);own_=vec3(fract(i_*.7548),fract(i_*.5698),step(.005,info.y));vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;a_=info.x;gl_PointSize=max(1.2,info.y*projectionMatrix[1][1]*540./-p.z);a_*=min(1.,info.y*projectionMatrix[1][1]*540./-p.z/1.2);
   // The light from the door comes in between posts and beams, in shafts. In one of them a grain flares up, and beside it it is grey.
   float u_=dot(position,across)*11.+1.3*position.y;a_*=mix(.30,1.45,smoothstep(.30,.75,.5+.5*sin(u_+1.2*sin(u_*.43))));}`,
  fragmentShader:`varying float a_;varying vec3 own_;uniform vec3 light;
   float h_(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float n_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h_(i),h_(i+vec2(1,0)),f.x),mix(h_(i+vec2(0,1)),h_(i+vec2(1,1)),f.x),f.y);}
   // Dust that flies off a brush is no fog. It hangs in torn wisps, thick in one place and gone beside it.
   void main(){vec2 q=(gl_PointCoord-.5)*2.;float d=length(q),k=max(0.,1.-d*d);k*=a_*k;
    if(own_.z>.5){float t=own_.x*6.283;vec2 p=mat2(cos(t),sin(t),-sin(t),cos(t))*q*vec2(1.,1.7)+own_.xy*31.;p+=.5*vec2(n_(p*1.6),n_(p*1.6+9.));k*=2.0*smoothstep(.22,.92,.62*n_(p*1.9)+.38*n_(p*4.7));}
    if(k<.0006)discard;gl_FragColor=vec4(light*(own_.z>.5?1.:2.3),k);}`})
 const points=new T.Points(g,m);points.frustumCulled=false;points.name='Dust';world.add(points)
 let next=0
 return {
  points,
  // `cloud` is what flies off when the brush leaves him: more of the fine dust, and one sees it against the light.
  puff(at:T.Vector3,out:T.Vector3,push:T.Vector3,amount:number,cloud=0){
   for(let k=0,n=Math.min(90,Math.round(amount*5.5));k<n;k++){
    const i=next=(next+1)%count,fine=r()<(cloud?.14:.20);thick[i]=fine?.0020+.050*cloud*(.4+1.2*r()):.62+.38*r();const wide=cloud?.19:.09,back=cloud*.16*r();pos.set([at.x+wide*(r()-.5)+out.x*.02-push.x*back,at.y+wide*.8*(r()-.5)-push.y*back-(fine?0:.035),at.z+wide*(r()-.5)+out.z*.02-push.z*back],3*i)
    speed.set([out.x*(.05+.20*r())+push.x*(.12+.35*r())+.06*(r()-.5),.03+.10*r()+push.y*.2,out.z*(.05+.20*r())+push.z*(.12+.35*r())+.06*(r()-.5)],3*i)
    full[i]=life[i]=fine?.9+1.7*r():.8+1.5*r();info[2*i+1]=fine?.026+.040*r():.0010+.0022*r()**2.4;info[2*i]=0
   }
  },
  step(dt:number,time:number){
   m.uniforms.across.value.subVectors(sun.target.position,sun.position).setY(0).normalize();{const q=m.uniforms.across.value;q.set(-q.z,0,q.x)}
   for(let i=0;i<count;i++){
    if(life[i]<=0){info[2*i]=0;continue}
    life[i]-=dt;const u=1-life[i]/full[i],large=info[2*i+1]>.005,drag=Math.exp(-dt*(large?1.9:1.1))
    for(let k=0;k<3;k++)speed[3*i+k]*=drag
    speed[3*i+1]+=dt*(large?.006:-1.05);speed[3*i]+=dt*.05*Math.sin(time*1.3+i);speed[3*i+2]+=dt*.05*Math.cos(time*1.1+i*1.7)
    for(let k=0;k<3;k++)pos[3*i+k]+=speed[3*i+k]*dt
    // The fine dust is a haze and no spots: wide, thin and always wider.
    if(large)info[2*i+1]+=dt*.036
    info[2*i]=thick[i]*Math.min(1,u*(large?11:7))*(1-u)*(large?1-u*.6:1)
   }
   g.attributes.position.needsUpdate=g.attributes.info.needsUpdate=true
  },
  dispose(){world.remove(points);g.dispose();m.dispose()}
 }
}
