// Fallen leaves and petals that a hoof throws up. Each strike writes one
// handful into a ring of quads; the shader works out their flight from
// the time of the strike, so replays may run in either direction.
import * as T from 'three'
import {rand} from './mesh'
import type {Impression} from './footing'

const looks={leaves:{size:.034,drop:1.05,ink:['.33,.135,.035','.46,.29,.045','.17,.085,.036'],each:13},petals:{size:.016,drop:.75,ink:['.84,.56,.63','.90,.76,.79','.80,.46,.55'],each:20},litter:{size:.032,drop:1.15,ink:['.115,.060,.026','.20,.115,.045','.060,.090,.022'],each:5}}
export function kickUp(root:T.Object3D,look:keyof typeof looks,height:(x:number,v:number)=>number,sun:T.Vector3,key:T.Vector3,fill:number,clock:T.IUniform,low:boolean){
 const {size,drop,ink,each}=looks[look],n=low?Math.ceil(each/2):each,ring=56,g=new T.InstancedBufferGeometry()
 // Five cuts along the leaf and a fold down its middle, so that it can curl.
 const at_:number[]=[],tri:number[]=[];for(let i=0;i<5;i++)for(let j=-1;j<=1;j++)at_.push(i*.5-1,j,0);for(let i=0;i<4;i++)for(let j=0;j<2;j++){const a=3*i+j;tri.push(a,a+3,a+1,a+3,a+4,a+1)}
 g.setAttribute('position',new T.Float32BufferAttribute(at_,3));g.setIndex(tri)
 const born=new T.InstancedBufferAttribute(new Float32Array(4*n*ring),4),fly=new T.InstancedBufferAttribute(new Float32Array(4*n*ring),4),own=new T.InstancedBufferAttribute(new Float32Array(2*n*ring),2);for(const a of [born,fly,own])a.setUsage(T.DynamicDrawUsage)
 born.array.fill(1e9);g.setAttribute('born',born);g.setAttribute('fly',fly);g.setAttribute('own',own);g.instanceCount=n*ring
 const m=new T.ShaderMaterial({name:'Kicked up',side:T.DoubleSide,uniforms:{clock,sun:{value:sun},key:{value:key},fill:{value:fill}},vertexShader:`attribute vec4 born,fly;attribute vec2 own;uniform float clock;uniform vec3 sun;varying vec2 p_;varying float tone;varying vec3 up_;
  void main(){float t=clock-born.w,k=2.1,e=(1.-exp(-k*t))/k,fall=${drop.toFixed(2)}*(.75+.5*own.y),h=(fly.y+fall)*e-fall*t+.035*sin(t*7.+own.x*40.)*step(.3,t);p_=position.xy;tone=own.x;
   float down=step(h,.012);h=max(h,.012);float a=t*(5.+6.*own.y)*(own.x<.5?-1.:1.)*(1.-down)+own.x*30.,b=(t*(4.+5.*own.x)+own.y*20.)*(1.-down)+down*.22;
   vec3 c=born.xyz+vec3(fly.x*e,h,fly.z*e)+vec3(.10*sin(t*3.1+own.x*50.),0.,.10*cos(t*2.7+own.y*50.))*min(t,1.)*(1.-down);
   vec3 u=vec3(cos(a),0.,sin(a)),w=vec3(-sin(a)*cos(b),sin(b),cos(a)*cos(b)),n=cross(w,u);float curl=mix(-.25,.75,fract(own.x*17.3)),fold=${look==='petals'?'.35':'.10+.40*fract(own.y*9.1)'};up_=normalize(n-u*position.x*curl-w*position.y*fold);
   float s=${size.toFixed(4)}*(.7+.7*own.y)*step(0.,t)*smoothstep(5.2,4.4,t);gl_Position=projectionMatrix*viewMatrix*vec4(c+(u*position.x*(1.-.18*curl*curl)+w*position.y*.74+n*(.5*curl*position.x*position.x+.5*fold*position.y*position.y))*s,1.);}`,
  fragmentShader:`varying vec2 p_;varying float tone;varying vec3 up_;uniform vec3 key,sun;uniform float fill;void main(){
   ${look==='petals'?'float r=length(p_*vec2(1.,1.+.45*abs(p_.x)));if(r>1.||p_.x>.80-.9*abs(p_.y)&&p_.x>.5)discard;float vein=0.;':`// Whole leaves with a point, lobed ones, and long narrow ones; each with its stalk, its rib and the veins that leave it.
   float t=p_.x*.5+.5,kind=fract(tone*7.3),bulge=sin(3.1416*pow(clamp((t-.14)/.86,0.,1.),${look==='leaves'?'.74':'.86'})),wide=kind<${look==='leaves'?'.40':'.30'}?.74*pow(max(bulge,0.),.85):kind<${look==='leaves'?'.80':'.42'}?.70*pow(max(bulge,0.),.7)*(.74+.30*sin(t*27.+tone*5.)):.36*max(bulge,0.);
   wide=max(wide*(1.+.05*sin(t*90.)),.045*step(t,.5));float r=abs(p_.y)/wide;if(r>1.)discard;
   float vein=max(smoothstep(.055,.015,abs(p_.y)),.45*smoothstep(.75,.98,cos((t*1.25-abs(p_.y)*.42)*46.)));`}
   vec3 c=tone<.45?mix(vec3(${ink[0]}),vec3(${ink[1]}),tone*2.2):mix(vec3(${ink[1]}),vec3(${ink[2]}),(tone-.45)*1.8);
   // The upper side is deep and a little glossy, the lower one pale and dull, and the sun behind it shines through.
   vec3 n=normalize(up_);bool top=!gl_FrontFacing;if(!top)n=-n;float lit=dot(n,sun);
   c=top?c*(1.-.30*vein):mix(c,vec3(dot(c,vec3(.3,.6,.1)))*vec3(1.12,1.04,.86),.42)*(1.24+.22*vein);c*=.82+.30*smoothstep(1.,.2,r);
   gl_FragColor=vec4(c*.3183*(key*(.95*max(0.,lit)+.42*max(0.,-lit)*vec3(1.35,1.05,.45))+fill*(.62+.38*n.y)),1.);
   #include <colorspace_fragment>
  }`})
 m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Kicked up';o.frustumCulled=false;root.add(o);let at=0
 return {strike(m:Impression){
  const r=rand(m.tick*31+m.limb*7+5),pace=Math.min(1.25,m.speed/9),y=height(m.x,m.v);if(pace<.2)return
  for(let i=0;i<n;i++){const j=at*n+i,a=m.dir+Math.PI+(r()-.5)*3.6,v=(.5+2.3*r())*pace;born.setXYZW(j,m.x+(r()-.5)*.34,y+.01,-m.v+(r()-.5)*.34,(m.tick+Math.floor(r()*7))/120);fly.setXYZW(j,Math.sin(a)*v,(1.0+3.6*r()*r())*pace,-Math.cos(a)*v,0);own.setXY(j,r(),r())}
  at=(at+1)%ring;born.needsUpdate=fly.needsUpdate=own.needsUpdate=true
 },clear(){born.array.fill(1e9);born.needsUpdate=true}}
}
