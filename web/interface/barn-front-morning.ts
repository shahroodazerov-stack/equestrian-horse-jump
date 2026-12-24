// The morning at the end of the aisle. The barn door stands open, a low sun looks
// straight in, and what it touches on its way is the dust that horses make. The
// field outside is the photograph of the yard, taken at noon: here it gets the
// colour of seven o'clock and the mist that lies on wet grass.
import * as T from 'three'
import type {Box} from '../yard/barn/door'
import type {Gate} from '../yard/barn/gate'
import type {Stage} from '../yard/barn/stage'

// Where the sun stands as seen from the door, in the frame of the box, how bright
// its patch on the floor is, and how thick the air.
export const morning={sun:[.80,.155,-.60] as [number,number,number],patch:2.1,air:.027,tint:[.72,.575,.42] as [number,number,number],mist:[1.45,1.08,.68] as [number,number,number],fence:[17.4,0,-13.2] as [number,number,number],turned:-.55}
const reach=12.5                                               // metres that the beam comes into the barn
export function openDoor(set:Stage,b:Box,out:Gate,along:number){
 // The door of the yard leads out between two boxes of the row. Here it stands
 // where the first of them would be.
 const move=along-set.way.gateAt.value.y,[floor,back]=out.root.children.slice(1) as T.Mesh<T.BufferGeometry,T.ShaderMaterial>[],{stand}=back.material.uniforms
 for(const p of [out.root.position,out.middle,stand.value as T.Vector3])p.addScaledVector(out.v,move)
 set.way.gateAt.value.y=along;out.root.updateMatrixWorld(true)
 const [,,wide,high]=set.way.gateAt.value.toArray(),origin=b.at(0,0,0),sun=b.at(...morning.sun).sub(origin).normalize()
 set.way.beamAt.value.set(sun.x,sun.y,sun.z,morning.patch)
 // Seven o'clock.
 const grade=`{vec3 d_=normalize(at-stand);float low_=exp(-abs(d_.y+.004)*17.),near_=smoothstep(4.,26.,length(at.xz-stand.xz));
   vec3 k_=gl_FragColor.rgb*TINT;k_=mix(k_,MIST,(.03+.40*low_)*near_);gl_FragColor.rgb=k_;}`.replace('TINT',`vec3(${morning.tint.map(v=>v.toFixed(3))})`).replace('MIST',`vec3(${morning.mist.map(v=>v.toFixed(3))})`)
 for(const m of [floor.material,back.material]){m.fragmentShader=m.fragmentShader.replace(/\}\s*$/,grade+'}');m.needsUpdate=true}
 // The light in the air is one prism from the door into the barn. Every point of
 // the window looks along its own line through it and adds up what it meets. The
 // boxes stand in it, so the line ends at their boards.
 const toBox=b.root.matrixWorld.clone().invert(),row=b.root.children.find(o=>o.name==='row')!.children[1].matrixWorld.clone().invert()
 const uniforms={tick:{value:0},amount:{value:morning.air},sun:{value:sun},middle:{value:out.middle},u:{value:out.u},v:{value:out.v},toBox:{value:toBox},toRow:{value:row}}
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,side:T.BackSide,blending:T.AdditiveBlending,uniforms,defines:{WIDE:wide.toFixed(3),HIGH:high.toFixed(3),REACH:reach.toFixed(1)},
  vertexShader:'varying vec3 at;void main(){vec4 p=modelMatrix*vec4(position,1.);at=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`varying vec3 at;uniform float tick,amount;uniform vec3 sun,middle,u,v;uniform mat4 toBox,toRow;
   float h_(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
   float n_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h_(i),h_(i+vec2(1,0)),f.x),mix(h_(i+vec2(0,1)),h_(i+vec2(1,1)),f.x),f.y);}
   // How far one sees before a box stands in the way.
   float wall(mat4 m,vec3 from,vec3 dir,vec3 lo,vec3 hi){vec3 o=(m*vec4(from,1.)).xyz,d=mat3(m)*dir,a=(lo-o)/d,b=(hi-o)/d,s=min(a,b),e=max(a,b);float t0=max(max(s.x,s.y),s.z),t1=min(min(e.x,e.y),e.z);return t1>max(t0,0.)&&t0>0.?t0:1e3;}
   void main(){
    vec3 dir=at-cameraPosition;float far=length(dir);dir/=far;
    // Not behind the end wall: there it is day.
    float away=dot(dir,u);if(away>.001)far=min(far,dot(middle-cameraPosition,u)/away);
    if(dir.y<0.)far=min(far,-cameraPosition.y/dir.y);
    far=min(far,wall(toBox,cameraPosition,dir,vec3(-2.05,0.,-3.2),vec3(2.05,2.45,.05)));far=min(far,wall(toRow,cameraPosition,dir,vec3(-2.05,0.,-2.1),vec3(6.1,2.45,.05)));
    const int N=22;float sum=0.,part=far/float(N),t=part*h_(gl_FragCoord.xy+fract(tick)*61.);
    for(int i=0;i<N;i++){
     vec3 p=cameraPosition+dir*t,q=middle-p;float w=dot(q,u);t+=part;if(w<0.||w>REACH)continue;
     // Where this bit of air looks out through the door.
     float k=w/dot(sun,u);vec3 g=p+sun*k-middle;float s=dot(g,v),y=g.y,e=.03+.018*k;
     float lit=smoothstep(WIDE,WIDE-e,abs(s))*smoothstep(HIGH,HIGH-e,y);if(lit<.004)continue;
     float rays=.28+1.7*smoothstep(.34,.74,.6*n_(vec2(s*2.3,y*2.6)+tick*.010)+.4*n_(vec2(s*7.,y*7.)-tick*.013));
     sum+=lit*rays*(.55+.75*n_(p.xz*1.1+vec2(tick*.03,p.y*1.7-tick*.02)))*exp(-.17*w)*part;
    }
    // Dust throws most of the light on ahead, so it glows towards the sun.
    float c=dot(dir,sun),ahead=.42+1.5*pow(max(0.,c),6.);
    gl_FragColor=vec4(vec3(1.,.74,.44)*min(sum,6.)*ahead*amount,1.);
   }`})
 const fence=practice(b);set.world.add(fence.root)
 // Only a room to look through. Its far side is always behind everything.
 const air=new T.Mesh(new T.BoxGeometry(28,7,28),material);air.position.set(0,3.4,0);air.frustumCulled=false;air.renderOrder=20;air.name='Beam';set.world.add(air)
 return {
  step(t:number){uniforms.tick.value=t;uniforms.amount.value=morning.air},
  
  dispose(){set.world.remove(air);air.geometry.dispose();material.dispose();set.world.remove(fence.root);fence.dispose();out.dispose()}
 }
}
// One fence stands in the wet grass, with the sun behind it. From the door it is
// a shape in the mist and two colours, so it carries its light with it.
function practice(b:Box){
 const root=new T.Group(),all:T.BufferGeometry[]=[],red=[.40,.050,.030],white=[.84,.65,.44],wood=[.125,.09,.058]
 const add=(g:T.BufferGeometry,c:number[],lit=0)=>{
  const p=g.toNonIndexed(),n=p.getAttribute('position').count,q=p.getAttribute('position'),a=new Float32Array(3*n);p.computeVertexNormals();const m=p.getAttribute('normal')
  // The upper edge catches the sun, the side that faces the barn is in shade.
  for(let i=0;i<n;i++){const k=.62+lit*1.3*Math.max(0,m.getY(i)-.25)+.12*q.getY(i);a.set(c.map(v=>v*k),3*i)}
  p.setAttribute('color',new T.BufferAttribute(a,3));p.deleteAttribute('uv');all.push(p)
 }
 for(const s of [-1,1])for(const [x,y,w,h] of [[1.78,.78,.085,1.56],[2.42,.62,.075,1.24],[2.10,1.22,.60,.07],[2.10,.86,.60,.055],[2.10,.50,.60,.055],[2.10,.16,.72,.09]])add(new T.BoxGeometry(w,h,.07).translate(s*x,y,0),y>1?white:wood,.7)
 // Three poles in bands of colour, a little out of line as poles are.
 for(const [y,tilt] of [[1.12,.004],[.78,-.006],[.42,.003]])for(let i=0;i<5;i++)add(new T.CylinderGeometry(.05,.05,.70,9).rotateZ(Math.PI/2).translate(-1.4+.70*i,y+tilt*(i-2),.05),i%2?white:red,1)
 add(new T.CylinderGeometry(.05,.05,3.4,9).rotateZ(Math.PI/2).translate(.05,.06,.42),white,1)
 const n=all.reduce((s,g)=>s+g.getAttribute('position').count,0),g=new T.BufferGeometry();let at=0
 const pos=new Float32Array(3*n),col=new Float32Array(3*n);for(const q of all){pos.set(q.getAttribute('position').array,at);col.set(q.getAttribute('color').array,at);at+=q.getAttribute('position').array.length;q.dispose()}
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3))
 const m=new T.MeshBasicMaterial({vertexColors:true}),mesh=new T.Mesh(g,m)
 // Its shadow comes long and soft across the grass towards the barn.
 const dark=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 at;void main(){at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 at;void main(){float x=abs(at.x-.5)*2.,bars=.55+.45*cos(at.y*19.);gl_FragColor=vec4(.05,.045,.02,.42*smoothstep(1.,.86,x)*smoothstep(1.,.75,at.y)*pow(1.-at.y,.6)*mix(bars,1.,smoothstep(.64,.74,x)));}'})
 const plane=new T.PlaneGeometry(5,5).translate(0,2.5,0).rotateX(Math.PI/2),shade=new T.Mesh(plane,dark);shade.position.y=.012;shade.renderOrder=1
 const p=b.at(...morning.fence);root.position.set(p.x,0,p.z);root.rotation.y=Math.atan2(b.out.x,b.out.z)+morning.turned;root.add(mesh,shade);root.name='Practice';root.traverse(o=>{o.castShadow=false})
 return {root,dispose(){for(const x of [g,m,dark,plane])x.dispose()}}
}
