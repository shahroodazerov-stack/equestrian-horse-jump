// What hangs in cold air: the breath of horses, and snow that somebody has thrown up.
// Breath is warm and goes up slowly, snow comes down again, the fine part of it later.
// Against the low sun both of them shine.
import * as T from 'three'
import {V,clip,mix,rand} from '../../mesh'
import {noiseShader} from '../../wild-ground'

// `slow`: dust that is so fine that it hangs. Kind 3 is one grain of it that catches the light.
type Puff={p:T.Vector3,v:T.Vector3,t:number,long:number,from:number,to:number,thick:number,kind:0|1|2|3,slow?:boolean}
export type Powder=ReturnType<typeof powder>
export function powder(world:T.Object3D,air:T.Color,sun:T.Vector3,key:T.Vector3,ground:(x:number,z:number)=>number,low:boolean,clods=true){
 const most=low?220:900,spot=new T.InstancedBufferAttribute(new Float32Array(4*most),4).setUsage(T.DynamicDrawUsage),kind=new T.InstancedBufferAttribute(new Float32Array(4*most),4).setUsage(T.DynamicDrawUsage),all:Puff[]=[],r=rand(5501)
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2]);g.setAttribute('spot',spot);g.setAttribute('kind',kind);g.instanceCount=0
 // A lamp in the room: dust near it is bright, and brightest for whoever looks towards it. Without one its strength, w, is nought.
 const lampAt=new T.Vector4(),lampTone=V()
 const m=new T.ShaderMaterial({name:'Breath and powder',transparent:true,depthWrite:false,uniforms:{air:{value:air},sun:{value:sun},key:{value:key},lampAt:{value:lampAt},lampTone:{value:lampTone}},
  vertexShader:`attribute vec4 spot,kind;varying vec2 p_;varying vec4 k_;varying float glow_,lamp_;uniform vec3 sun;uniform vec4 lampAt;
   void main(){p_=position.xy;k_=kind;vec4 c=viewMatrix*vec4(spot.xyz,1.);float a=kind.y*6.28;vec2 q=vec2(position.x*cos(a)-position.y*sin(a),position.x*sin(a)+position.y*cos(a));c.xy+=q*spot.w;c.z+=spot.w*.4;
    glow_=pow(max(0.,dot(normalize(spot.xyz-cameraPosition),sun)),4.);
    vec3 l_=lampAt.xyz-spot.xyz;float d_=dot(l_,l_);l_/=sqrt(d_);lamp_=lampAt.w*smoothstep(.02,.42,l_.y)/(1.1+.42*d_)*(.55+1.5*pow(max(0.,dot(normalize(spot.xyz-cameraPosition),l_)),3.));
    gl_Position=projectionMatrix*c;}`,
  fragmentShader:`varying vec2 p_;varying vec4 k_;varying float glow_,lamp_;uniform vec3 air,key,lampTone;${noiseShader}
   void main(){float d=length(p_);if(d>1.)discard;vec2 q=p_*1.7+k_.y*37.;float n=noise(q)*.55+noise(q*2.3+4.)*.30+noise(q*5.3)*.15,a;vec3 c;
    if(k_.z<.5){a=smoothstep(1.,.15,d)*smoothstep(.25,.75,n+.25*(1.-d))*k_.x;c=air*.98+key*(.055+.42*glow_);}
    else if(k_.z<1.5){a=smoothstep(1.,.1,d)*smoothstep(.30,.68,n+.22*(1.-d))*k_.x;c=air*.80+key*(.07+.24*glow_)+lampTone*lamp_*(.55+.9*n);
     // In the light of a lamp one sees that it is dust and no mist: thick in one place and thin beside it.
     a*=mix(1.,.45+.85*smoothstep(.22,.80,noise(q*2.6+11.)*.65+noise(q*6.1)*.35),step(.0001,lampTone.r));}
    else if(k_.z>2.5){a=smoothstep(1.,.2,d)*k_.x;c=air+lampTone*lamp_*3.4;}
    else{a=smoothstep(1.,.62,d+.7*(n-.5))*k_.x;c=air*.60+key*(.06+.10*max(0.,p_.y)+.08*glow_);}
    if(a<.004)discard;gl_FragColor=vec4(c,a);}`})
 m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Breath and powder';o.frustumCulled=false;o.renderOrder=7;world.add(o)
 const add=(q:Puff)=>{if(all.length>=most)all.shift();all.push(q)}
 return {mesh:o,
  get count(){return all.length},
  // Out of the nostrils and down along the nose, one breath in several small clouds.
  breath(at:T.Vector3,way:T.Vector3,strong:number){for(let i=0;i<(low?2:4);i++)add({p:at.clone().addScaledVector(way,.05*i),v:way.clone().multiplyScalar((.55+.5*strong)*(1-.12*i)).add(V((r()-.5)*.12,.04+.05*r(),(r()-.5)*.12)),t:-.05*i,long:1.0+1.1*r()*(.6+strong),from:.035,to:.20+.20*strong*r(),thick:.13+.12*strong,kind:0})},
  // Dust that hangs in the air of a room for some seconds and drifts. `size` is how wide it gets, in metres,
  // and `born` the share of it that it has from the beginning.
  hang(at:T.Vector3,push:T.Vector3,size:number,long:number,thick:number,born=.30){add({p:at.clone(),v:push.clone().add(V((r()-.5)*.10,.03*r(),(r()-.5)*.10)),t:0,long:long*(.7+.6*r()),from:size*born,to:size*(.8+.5*r()),thick,kind:1,slow:true})},
  // Single grains that glitter in the light.
  glint(at:T.Vector3,push:T.Vector3,long:number){add({p:at.clone(),v:push.clone().multiplyScalar(.5+.7*r()).add(V((r()-.5)*.35,.10+.25*r(),(r()-.5)*.35)),t:0,long:long*(.6+.8*r()),from:.0016+.0022*r()*r(),to:0,thick:.55+.4*r(),kind:3,slow:true})},
  // Where the lamp hangs, its colour, and how strong it is.
  lamp(at:T.Vector3,tone:T.Vector3,strong:number){lampAt.set(at.x,at.y,at.z,strong);lampTone.copy(tone)},
  // Snow into the air: `clods` fall at once, the powder stays. Dust has no clods.
  throw(at:T.Vector3,push:T.Vector3,strong:number,wide=.06){
   const n=Math.round((low?2:5)*strong+r()),c=clods?Math.round((low?2:6)*strong+r()*.7):0
   for(let i=0;i<n;i++)add({p:at.clone().add(V((r()-.5)*wide*2,.02+wide*r(),(r()-.5)*wide*2)),v:push.clone().multiplyScalar(.2+.35*r()).add(V((r()-.5)*.7,.25+.7*r()*strong,(r()-.5)*.7)),t:0,long:.7+1.1*r(),from:.05+.03*strong,to:.22+.34*strong*r(),thick:.15+.15*strong,kind:1})
   for(let i=0;i<c;i++)add({p:at.clone().add(V((r()-.5)*wide*2,.03,(r()-.5)*wide*2)),v:push.clone().multiplyScalar(.35+.7*r()).add(V((r()-.5)*1.1,.8+1.9*r()*strong**.5,(r()-.5)*1.1)),t:0,long:1.4,from:.008+.022*r()*r(),to:0,thick:.95,kind:2})
  },
  step(dt:number){
   let n=0;for(let i=all.length-1;i>=0;i--){const q=all[i];q.t+=dt;if(q.t<0)continue
    const drag=q.slow?1.7:q.kind===0?2.4:q.kind===1?3.6:.35;q.v.multiplyScalar(Math.exp(-dt*drag));q.v.y+=dt*(q.slow?-.035:q.kind===0?.10:q.kind===1?-.42:-9.6);q.p.addScaledVector(q.v,dt)
    if(q.t>q.long||q.kind===2&&q.v.y<0&&q.p.y<ground(q.p.x,q.p.z))all.splice(i,1)}
   for(const q of all){if(q.t<0)continue;const u=clip(q.t/q.long),k=4*n++;spot.array[k]=q.p.x;spot.array[k+1]=q.p.y;spot.array[k+2]=q.p.z;spot.array[k+3]=q.kind>1?q.from:mix(q.from,q.to,1-(1-u)**2);kind.array[k]=q.thick*(q.kind===2?1:q.slow?clip(u*7)*(1-u)**1.1:clip(u*9)*(1-u)**1.4);kind.array[k+1]=(q.from*997+q.long*13)%1;kind.array[k+2]=q.kind;kind.array[k+3]=0}
   g.instanceCount=n;o.visible=n>0;spot.needsUpdate=kind.needsUpdate=true
  },
  dispose(){world.remove(o);g.dispose();m.dispose()}
 }
}
