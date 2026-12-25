// The rock wall across the valley and the river that comes down it.
import * as T from 'three'
import {riverOf} from '../content/country'
import {ledge,noise,smooth,type Relief} from './wild-relief'
import {noiseShader,wildSheets} from './wild-ground'
import {rand} from './mesh'
import {cascadeOf} from './nature/cascade'
import {waterSheets} from './nature/waves'

export type Wall={W:number,H:number,low:number,at:(t:number,d:number)=>[number,number],point:(t:number,h:number)=>[number,number,number]|undefined,face:(t:number,h:number)=>number,foot:(t:number)=>number,crown:(t:number)=>number,dip:(t:number)=>number,split:(t:number,down:number)=>number,ends:readonly [number,number]}
const book=new WeakMap<Relief,Wall>(),ridge=(x:number)=>1-Math.abs(2*x-1)
export function wallOf(r:Relief):Wall|undefined{
 const {b,c}=r,own=cascadeOf(c);if(!own&&!b.falls)return
 const old=book.get(r);if(old)return old
 const {f,r:river,l}=riverOf(c)!,s0=-f.half-(b.falls?.back??0),c0=river.centre(s0),W=own?.half??river.wide(s0),H=own?.rise??b.falls!.rise,low=own?.low??river.level(s0),o=l.seed*3.7,ends=own?.ends??[-108,108] as const
 const line=(t:number)=>f.at(s0+ledge(c0+t,c0,W),c0+t),out=(t:number)=>{const a=line(t-1.5),b_=line(t+1.5),x=b_[0]-a[0],v=b_[1]-a[1],n=Math.hypot(x,v),k=(-v*f.at(s0+1,c0)[0]+v*f.at(s0,c0)[0]+x*(f.at(s0+1,c0)[1]-f.at(s0,c0)[1]))<0?-1:1;return [-v/n*k,x/n*k]}
 const at=own?own.at as (t:number,d:number)=>[number,number]:(t:number,d:number):[number,number]=>{const p=line(t),n=out(t);return [p[0]+n[0]*d,p[1]+n[1]*d]}
 // The lip is worn unevenly, and blocks that the flood never moved divide the river.
 const blocks=(c.land==='jungle'?[[-.40,.10,.35],[.27,.17,.45]]:[[-.50,.13,.5],[-.13,.075,.25],[.21,.15,.6],[.60,.08,.35]]).map(([a,b,h],i)=>[W*(a+.10*(noise(i*3.1,o)-.5)),W*b*(.8+.5*noise(i*5.7,o+2)),h*(.75+.5*noise(i*2.3,o+5))])
 const near=(t:number)=>blocks.reduce((q,k)=>Math.abs(t-k[0])/k[1]<Math.abs(t-q[0])/q[1]?k:q),split=(t:number,down:number)=>{const k=near(t);return 1-smooth(.62,1.05,Math.abs(t-k[0])/(k[1]*(1.02-down)))},rise=(t:number)=>near(t)[2]*(.6+.8*noise(t*1.1,o+1))
 const dip=(t:number)=>(.10+1.7*noise(t*.24+o,6.3)**1.5+.35*noise(t*.9,o))*smooth(W+1,W-2.5,Math.abs(t))
 const foot=(t:number)=>Math.min(r.height(...at(t,2)),r.height(...at(t,5)))-1,crown=(t:number)=>{const e=Math.abs(t),y=r.height(...at(t,-8.5))+.25;if(e>=W+2)return y;const lip=low+H-.2-dip(t),k=split(t,0);return Math.min(lip,y+4*smooth(W+2,W-1,e))*(1-k)+(lip+dip(t)+rise(t))*k}
 // How far the rock stands out: beds of unequal strength, clefts and buttresses.
 const face=(t:number,h:number)=>{
  const y=h*H,e=Math.abs(t),wet=smooth(W+3,W-2,e),bed=y/2.7+.9*noise(t*.045+o,2.2),i=Math.floor(bed),u=bed-i,own=(n:number)=>1.5*(Math.sin(n*127.1+o)*43758.5453%1+1)%1*1.5+1.7*noise(t*.11+n*7.3,o)
  const step=own(i)+(own(i+1)-own(i))*smooth(.72,1,u)+.35*Math.sin(Math.PI*Math.min(1,u/.72))
  const butt=4.2*noise(t*.055+o,9.1)*(1-.7*wet),cleft=-1.9*ridge(noise(t*.21+.02*y,o+4))**9-.8*ridge(noise(t*.57,y*.06+o))**7
  return .8+(1-h)*3.4+(step*(.75-.25*wet)+butt+cleft)*(.55+.45*smooth(0,.12,1-h))+.7*(noise(t*.9,y*.9+o)-.5)+.34*(noise(t*2.3,y*2.6)-.5)-1.6*wet*smooth(.75,1,h)
 }
 const point=(t:number,h:number):[number,number,number]|undefined=>{const a=foot(t),z=crown(t);if(z-a<4)return;const [x,v]=at(t,face(t,h));return [x,a+(z-a)*h,-v]}
 const w={W,H,low,at,point,face,foot,crown,dip,split,ends};book.set(r,w);return w
}
export function rockWall(root:T.Object3D,r:Relief,low:boolean){
 const w=wallOf(r);if(!w)return
 const {b,c}=r,[sheet,slopes]=wildSheets()!,[A,E]=w.ends,n=Math.round((E-A)*(low?1.1:w.ends[1]===108?2.13:2.9)),m=low?26:52,cap=5,p:number[]=[],idx:number[]=[],wet:number[]=[]
 for(let i=0;i<=n;i++){
  const t=A+(E-A)*i/n,a=w.foot(t),z=w.crown(t),k=smooth(2.5,7,z-a)*smooth(A,A+14,t)*smooth(E,E-14,t)
  for(let j=0;j<=m+cap;j++){
   const h=Math.min(1,j/m),over=j>m?(j-m)/cap:0,d=(w.face(t,h)+4.5)*k-4.5,e=d+(-9.5-d)*over,[x,v]=w.at(t,e),y=over?z+(r.height(x,v)+.02-z)*over+.5*Math.sin(Math.PI*over)*(noise(t*.7,j)-.3):a+(z-a)*h+.25*(noise(t*.8,h*9)-.5)
   p.push(x,y,-v);wet.push(smooth(w.W+7,w.W-1,Math.abs(t)+3*(noise(t*.4,h*3)-.5)))
   if(i&&j){const q=i*(m+cap+1)+j;idx.push(q-m-cap-2,q-1,q-m-cap-1,q-1,q,q-m-cap-1)}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('wet',new T.Float32BufferAttribute(wet,1));g.setIndex(idx);g.computeVertexNormals()
 // Turn the shell the right way round if the river runs the other way.
 {const q=Math.round(-A/(E-A)*n)*(m+cap+1)+(m>>1),[x0,v0]=w.at(0,0),[x1,v1]=w.at(0,1),a=g.getAttribute('normal');if(a.getX(q)*(x1-x0)-a.getZ(q)*(v1-v0)<0){for(let i=0;i<idx.length;i+=3){const s=idx[i];idx[i]=idx[i+1];idx[i+1]=s}g.setIndex(idx);g.computeVertexNormals()}}
 const jungle=c.land==='jungle',mat=new T.MeshStandardMaterial({roughness:.92})
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{sheet:{value:sheet},slopes:{value:slopes}})
  s.vertexShader='attribute float wet;varying vec3 at3,up3;varying float wet_;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;up3=normal;wet_=wet;')
  s.fragmentShader=`varying vec3 at3,up3;varying float wet_;uniform highp sampler2DArray sheet,slopes;${noiseShader}
  vec3 lean_;float open_,sheen;
  vec4 tri(sampler2DArray s,vec3 p,vec3 w,float l,vec3 dx,vec3 dy){return textureGrad(s,vec3(p.zy,l),dx.zy,dy.zy)*w.x+textureGrad(s,vec3(p.xz,l),dx.xz,dy.xz)*w.y+textureGrad(s,vec3(p.xy,l),dx.xy,dy.xy)*w.z;}
`+s.fragmentShader.replace('#include <map_fragment>',`{
   vec3 N=normalize(up3),w=pow(abs(N),vec3(5.));w/=w.x+w.y+w.z;vec3 dx=dFdx(at3),dy=dFdy(at3);float d=length(vViewPosition);
   vec3 p=at3+.35*vec3(noise(at3.yz*.4),noise(at3.xz*.4),noise(at3.xy*.4));float a=1./8.5,b=1./2.9;
   vec4 big=tri(sheet,p*a,w,10.,dx*a,dy*a),fine=tri(sheet,p.zyx*b+.37,w.zyx,10.,dx.zyx*b,dy.zyx*b);vec3 n1=tri(slopes,p*a,w,10.,dx*a,dy*a).xyz,n2=tri(slopes,p.zyx*b+.37,w.zyx,10.,dx.zyx*b,dy.zyx*b).xyz;
   float l=dot(big.rgb,vec3(.3,.6,.1))/.42,l2=dot(fine.rgb,vec3(.3,.6,.1))/.42,run=noise(vec2(dot(at3.xz,vec2(.71,.70))*.8,at3.y*.05))*.6+noise(vec2(dot(at3.xz,vec2(.71,.70))*2.7,at3.y*.11+4.))*.4;
   vec3 stone=mix(${jungle?'vec3(.060,.056,.050),vec3(.165,.150,.125)':'vec3(.105,.100,.093),vec3(.30,.283,.255)'},clamp(.15+.62*l*mix(1.,l2,.55),0.,1.3));
   stone=mix(stone,stone*vec3(1.22,.92,.62),.6*smoothstep(.42,.72,noise(at3.xz*.23+at3.y*.31)));stone*=mix(1.,.42,smoothstep(.50,.74,run)*.85);
   float up=N.y+.42*(noise(at3.xz*1.7+at3.y)-.5)+.25*(noise(at3.xz*6.1)-.5),moss=smoothstep(${jungle?'.02,.42':'.40,.70'},up+${jungle?'.30*noise(at3.xz*.4+at3.y*.3)':'0.'});
   vec3 green=texture(sheet,vec3(at3.xz*.55+at3.y*.2,${jungle?'9.':'0.'})).rgb*${jungle?'vec3(.26,.46,.16)':'vec3(.62,.60,.50)'}*(.7+.6*noise(at3.xz*2.3));
   float damp=clamp(wet_*.95+.30*smoothstep(.60,.8,run),0.,1.);stone*=mix(vec3(1.),vec3(.40,.41,.42),damp);
   diffuseColor.rgb=mix(stone,green,moss*(1.-.55*wet_));vec3 tn=n1*2.-1.,tm=n2*2.-1.;
   lean_=(vec3(0.,tn.y,tn.x)*w.x+vec3(tn.x,0.,-tn.y)*w.y+vec3(tn.x,tn.y,0.)*w.z)*1.25+(vec3(tm.x,tm.y,0.)*w.x+vec3(tm.y,0.,tm.x)*w.y+vec3(0.,tm.y,tm.x)*w.z)*.7*smoothstep(60.,14.,d);lean_*=1.-.7*moss;
   open_=n1.z*mix(1.,n2.z,.6)*(.62+.38*smoothstep(-.35,.5,N.y));sheen=damp*(1.-moss);}`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.93,.30,sheen);')
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*lean_);')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=mix(.5,1.1,sheen);')
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=open_;reflectedLight.indirectSpecular*=open_*.6;reflectedLight.directDiffuse*=mix(1.,open_,.35);')
 }
 mat.customProgramCacheKey=()=>'wild-wall'+jungle
 const o=new T.Mesh(g,mat);o.name='Rock wall';o.castShadow=o.receiveShadow=true;root.add(o)
}
export function waterfall(root:T.Object3D,r:Relief,key:T.Vector3,fill:number,clock:T.IUniform,sun=new T.Vector3(0,1,0),low_=false){
 const w=wallOf(r);if(!w)return
 const {b}=r,{W,H,low}=w,q=rand(8807),p:number[]=[],uv:number[]=[],hit:number[]=[],index:number[]=[],top=low+H+.10
 // Water leaves the lip, falls free, strikes a ledge and springs off it again.
 const ribbon=(c0:number,half:number,from:number,cols:number,share:number)=>{
  const rows=low_?40:78,base=p.length/3,main=share===1,back=main?11.5:1.6
  for(let i=0;i<=cols;i++){
   const u=i/cols*2-1,t0=c0+u*half,lip=from-(main?w.dip(t0):.9*noise(t0*2.3,5)),drop=lip-low-.15,own=noise(t0*1.3,3)*.8+.6*noise(t0*4.1,8);let d=0,vx=1.7+1.2*own,vy=.2,struck=1,run=0,y=lip-.10
   const line:{d:number,y:number,k:number,s:number}[]=[];
   for(let j=0;j<=8;j++)line.push({d:-back+back*j/8,y:from+(lip-.10-from)*(j/8)**2.6,k:.25*j/8,s:-back+back*j/8})
   const dt=.012;let next=1
   for(let g=0;g<900&&next<=rows;g++){
    vy+=9.8*dt;d+=vx*dt;y-=vy*dt;run+=Math.hypot(vx,vy)*dt;const h=(y-w.foot(t0))/(w.crown(t0)-w.foot(t0)),rock=h>0&&h<1?w.face(t0,h)+.24:-9
    if(d<rock){d=rock;vy=Math.max(1.4,vy*.55);vx=1.1+1.6*own;struck=1}else struck*=.985
    while(next<=rows&&lip-y>=drop*next/rows){line.push({d,y:lip-drop*next/rows,k:struck,s:run});next++}
   }
   while(line.length<rows+9)line.push({...line[line.length-1]})
   line.forEach((e,j)=>{const k=j<9?0:(j-8)/rows,[x,v]=w.at(c0+u*half*(1+.16*k)+.28*(noise(j*.07,t0*.6)-.5)*k,e.d+.16*(noise(j*.21,t0*.9+4)-.5));p.push(x,e.y,-v);uv.push(t0,e.s);hit.push(Math.min(1,e.k),k,u,share*(main?1-w.split(t0,smooth(.02,.50+.25*own,k)):1));if(i&&j){const n=base+i*(rows+9)+j,c=rows+9;index.push(n-c-1,n-c,n-1,n-1,n-c,n)}})
  }
 }
 ribbon(0,W*.80,top,low_?44:110,1);const side=H>19?5:3
 for(let i=0;i<side;i++){const t=(i%2?-1:1)*(W+4+6*(i>>1)+3*q());ribbon(t,.5+1.0*q(),Math.min(w.crown(t)+.05,low+H+1.5),9,.8)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('hit',new T.Float32BufferAttribute(hit,4));g.setIndex(index)
 const mat=new T.ShaderMaterial({name:'Waterfall',transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{clock,key:{value:key},fill:{value:fill},tint:{value:new T.Color(b.water.shallow)}},vertexShader:'attribute vec4 hit;varying vec2 p_;varying vec4 h_;void main(){p_=uv;h_=hit;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p_;varying vec4 h_;uniform float clock,fill;uniform vec3 key,tint;${noiseShader}
   void main(){
    // Told by the time that has passed since the lip: what falls faster is drawn out longer, and no hour of riding tears it.
    float s=p_.y,x=p_.x,v=h_.y,y=8.*((s<0.?s/2.6:(sqrt(6.8+19.6*s)-2.6)/9.8)-clock);float wob=.48*noise(vec2(x*.45,s*.08-clock*.42))+.15*noise(vec2(x*1.6,s*.24-clock*1.5)),near_=smoothstep(.10,.025,fwidth(x));
    // Heavy tongues between thin veils, torn into beads farther down.
    float tongue=noise(vec2((x+wob)*.62+3.,s*.035-clock*.11))*.62+noise(vec2((x+wob)*1.7,s*.06+7.-clock*.23))*.38,strand=noise(vec2((x+wob)*3.3,y*.10))*.55+noise(vec2((x+wob)*9.3,y*.16+3.))*.45,bead=noise(vec2((x+wob*.6)*5.3,y*.85))*.55+noise(vec2(x*13.,y*1.9))*.45;bead=mix(bead,noise(vec2((x+wob)*27.,y*2.3)),.35*near_);
    // Bodies of water that hold together drop faster than the rest and draw a tail behind them.
    float gust=noise(vec2((x+wob)*1.55,y*.30+11.)),comet=smoothstep(.52,.86,gust*.72+.28*bead);
    float thick=smoothstep(.30,.62,tongue+.30*(strand-.5)+.20*h_.x*(1.-v)),foam=smoothstep(.33,.70,strand*.50+bead*.36+.34*comet+.20*h_.x+.08*v);
    float white=clamp(.18+.62*foam+.30*thick+.25*h_.x,0.,1.);if(s<0.)white*=smoothstep(-4.,.5,s)*.7;
    // Over the lip it bends as one clear sheet, before the air gets into it.
    white*=mix(.34,1.,smoothstep(-.6,3.4,s+2.4*(strand-.5)));
    float shade=mix(.40,1.,smoothstep(.20,.66,noise(vec2((x+wob)*2.6+5.,y*.09))*.40+bead*.34+.42*comet));vec3 col=mix(tint*.6,vec3(.82,.87,.90)*shade,white)*.3183*(key*.62+fill*1.1);
    float edge=smoothstep(1.,.55,abs(h_.z)+.5*(tongue-.5)+.2*(strand-.5)),a=mix(.12+.60*foam*foam,.94,thick);a*=mix(1.,smoothstep(.20,.55,bead+.35*thick+.3*h_.x),.25+.6*v);
    if(s<0.)a=.8;gl_FragColor=vec4(col,clamp(a,0.,1.)*edge*smoothstep(1.03,.86,v+.10*bead)*smoothstep(.08,.62,h_.w+.34*(strand-.5))*min(1.,h_.w*1.3));
   #include <colorspace_fragment>
   }`})
 mat.userData.emitter=true;const o=new T.Mesh(g,mat);o.name='Waterfall';o.frustumCulled=false;o.renderOrder=3;root.add(o)
 if(cascadeOf(r.c)){letOut(root,r);seething(root,w,sun,key,fill,clock,low_);hanging(root,r,w,clock,low_)}
}

// A fern as it grows from a seam: arching midribs, leaflets on both sides that grow smaller towards the tip.
function crown(low:boolean,t:readonly [number,number,number]){
 const q=rand(77),p:number[]=[],c:number[]=[],n:number[]=[],fronds=low?6:9,pairs=low?5:10,V3=T.Vector3
 for(let i=0;i<fronds;i++){
  const a=(i+.6*q())/fronds*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a),l=.72+.5*q(),h=.50+.34*q(),at=(u:number)=>new V3(l*u*ca,h*Math.sin(u*2.35)*(1-.12*u),l*u*sa),side=new V3(-sa,0,ca)
  for(let j=0;j<pairs;j++){const u=.12+.86*j/pairs,o=at(u),along=at(Math.min(1,u+.06)).sub(o).normalize(),w=.23*Math.sin(Math.min(1,u*1.02+.10)*Math.PI)**.8+.02,b=.62/pairs*l,dark=.55+.45*u
   for(const e of [-1,1]){const tip=o.clone().addScaledVector(side,e*w).addScaledVector(along,w*.42).add(new V3(0,-.22*w,0)),x=o.clone().addScaledVector(along,-b*.45),y=o.clone().addScaledVector(along,b*.62),N=y.clone().sub(x).cross(tip.clone().sub(x)).normalize();if(N.y<0)N.negate();for(const v of e>0?[x,y,tip]:[y,x,tip]){p.push(v.x,v.y,v.z);n.push(N.x,N.y,N.z);const k=dark*(v===tip?1.22:.92)*(.9+.2*q());c.push(t[0]*k,t[1]*k,t[2]*k)}}}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g
}
// Fern and creeper on the wet ledges beside the water. The air that the fall drives before it never lets them rest.
function hanging(root:T.Object3D,r:Relief,w:Wall,clock:T.IUniform,low:boolean){
 const jungle=r.c.land==='jungle',q=rand(5227),at:T.Matrix4[]=[],dye:T.Color[]=[],most=low?50:250,Y=new T.Vector3(0,1,0)
 for(let i=0;i<9000&&at.length<most;i++){
  const side=q()<.45?1:-1,t=side*(w.W*(1.03+.05*q())+(side>0?17:27)*q()**1.7),h=.06+.90*q(),f=w.face(t,h),up=w.face(t,h+.035);if(f-up<.42&&q()>.012||h>.9&&q()<.5)continue
  const p=w.point(t,h+.012);if(!p)continue
  const [x0,v0]=w.at(t,0),[x1,v1]=w.at(t,1),out=new T.Vector3(x1-x0,0,-(v1-v0)).normalize(),wind=Math.exp(-Math.max(0,Math.abs(t)-w.W)/7),hang=q()<(jungle?.55:.25),size=(jungle?.80:.55)*(.6+.8*q())*(hang?1.35:1)
  // It grows out of the seam, and the long ones hang over the edge.
  const Z=out.clone().addScaledVector(Y,hang?-.75:.35).normalize(),N=Z.clone().cross(Y).normalize(),U=Z.clone().cross(N).negate(),turn=new T.Matrix4().makeBasis(N.clone().multiplyScalar(size),(hang?Z:Y.clone().lerp(out,.35).normalize()).clone().multiplyScalar(size*(hang?1.7:1)),(hang?U:out).clone().multiplyScalar(size));turn.setPosition(p[0]+out.x*.12,p[1]-.05,p[2]+out.z*.12)
  at.push(turn);dye.push(new T.Color().setRGB((.70+.5*q())*(1+.25*q()),.72+.5*q(),wind))
 }
 if(!at.length)return
 const g=crown(low,jungle?[.060,.150,.026]:[.070,.122,.034]),mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.62})
 mat.onBeforeCompile=s=>{s.uniforms.clock=clock
  s.vertexShader='uniform float clock;varying float thin_;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   {float far_=length(position),own=instanceMatrix[3].x*1.7+instanceMatrix[3].y*2.3,near_=instanceColor.b;thin_=far_;float gust=.55+.45*sin(clock*.83+own*.21);transformed+=far_*far_*(.05+.20*near_)*gust*vec3(sin(clock*(3.1+2.4*near_)+own+position.x*3.),.55*sin(clock*(4.3+3.*near_)+own*1.7),.8*sin(clock*3.7+own*.6+position.z*2.));}`)
   .replace('#include <color_vertex>','#include <color_vertex>\nvColor.xyz=color.rgb*vec3(instanceColor.r,instanceColor.g,.8+.3*instanceColor.r);')
  // A frond lets the light through.
  s.fragmentShader='varying float thin_;\n'+s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.10,.14,.03)*smoothstep(.1,.9,thin_);')}
 mat.customProgramCacheKey=()=>'fall-fern'
 const o=new T.InstancedMesh(g,mat,at.length);at.forEach((m,i)=>{o.setMatrixAt(i,m);o.setColorAt(i,dye[i])});o.name='Ferns at the fall';o.receiveShadow=true;o.computeBoundingSphere();const all=at.length,mid=o.boundingSphere!.center;o.onBeforeRender=(_r,_s,eye)=>{o.count=mid.distanceTo(eye.position)<(low?90:190)?all:0};root.add(o)
}
// The river's sheet of water ends at its banks. Under the fall it is let out into the bay (nature/cascade.ts).
function letOut(root:T.Object3D,r:Relief){
 const o=root.children.find(m=>m.name==='Living water') as T.Mesh|undefined,pool=cascadeOf(r.c);if(!o||!pool)return
 const {f,r:river}=riverOf(r.c)!,g=o.geometry,p=[...g.getAttribute('position').array],flow=[...g.getAttribute('along').array],idx=[...g.index!.array],span=Math.hypot(r.box.z,r.box.w)*.5-10,n=5
 // The rows of the river's own sheet (wild-water.ts), so that both meet point for point.
 let last=-1;for(let s=-span;s<=span;s+=5){
  const edge=river.centre(s)+river.wide(s)+12,to=edge+16;if(!Array.from({length:9},(_,i)=>pool.bay(...f.at(s,edge+i*2) as [number,number])).some(d=>d<7)){last=-1;continue}
  const from=p.length/3,[ox,ov]=f.at(0,0),[dx,dv]=f.at(1,0);for(let i=0;i<n;i++){const [x,v]=f.at(s,edge+(to-edge)*i/(n-1));p.push(x,river.level(s),-v);flow.push(dx-ox,-(dv-ov));if(i&&last>=0){const a=from+i,b=last+i;idx.push(b-1,b,a-1,a-1,b,a)}}last=from
 }
 const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(p,3));e.setAttribute('along',new T.Float32BufferAttribute(flow,2));e.setIndex(idx);o.geometry=e;g.dispose()
}
// Where it strikes: foam that boils under the lip and is carried off over the pool in rags and rings, drops that are
// flung out in arcs, and spray that climbs, drifts out over the water and burns where the sun stands behind it.
function seething(root:T.Object3D,w:Wall,sun:T.Vector3,key:T.Vector3,fill:number,clock:T.IUniform,low:boolean){
 const {W,low:level}=w,q=rand(4211),uniforms={clock,sun:{value:sun},key:{value:key},fill:{value:fill}}
 {
  const p:number[]=[],uv:number[]=[],idx:number[]=[],n=low?14:28,m=low?8:16,wide=W*1.9
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const a=-wide+2*wide*i/n,d=1.5+19*(j/m)**1.3,[x,v]=w.at(a*(1-.25*j/m),d);p.push(x,level+.035,-v);uv.push(a/wide,d);if(i&&j){const k=i*(m+1)+j;idx.push(k-m-2,k-1,k-m-1,k-1,k,k-m-1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
  const m_=new T.ShaderMaterial({name:'Foam of the fall',transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{...uniforms,lace:{value:waterSheets().lace}},vertexShader:'varying vec2 p_;varying vec3 at3;void main(){p_=uv;at3=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 p_;varying vec3 at3;uniform float clock,fill;uniform vec3 key;uniform sampler2D lace;${noiseShader}
    void main(){
     // It runs out from the foot, slower the farther it has come, thins to a net and goes under.
     float d=p_.y,a=p_.x*${wide.toFixed(1)},boil=noise(vec2(a*1.9,d*1.9-clock*3.1))*.55+noise(vec2(a*4.7+clock*.9,d*4.3-clock*4.))*.45,t0=clock*.16,net=0.,body=0.;
     for(int i=0;i<2;i++){float t=fract(t0+.5*float(i)),k=1.-abs(2.*t-1.);vec2 z=vec2(a*(1.-.012*d),d-(t-.5)*mix(9.,3.5,smoothstep(3.,16.,d)))+float(i)*11.7;z+=1.3*(texture2D(lace,z*.045).ba-.5);net+=k*(texture2D(lace,z*.17).r*.55+texture2D(lace,z*.47).r*.45);body+=k*texture2D(lace,z*vec2(.050,.032)+.31).b;}
     float near=smoothstep(8.,3.2,d+1.8*(noise(vec2(a*.6,clock*.5))-.5)),far=smoothstep(20.,5.,d)*smoothstep(1.,.5,abs(p_.x)),much=mix(.50,.15,clamp(far+.9*(body-.5),0.,1.));
     float al=max(near*smoothstep(.20,.62,boil+.12+.25*net),.82*far*smoothstep(much,much+.24,net))*smoothstep(1.,.78,abs(p_.x));if(al<.01)discard;
     vec3 c=vec3(.80,.85,.86)*.3183*(key*.42+fill*1.15)*(.72+.42*boil);gl_FragColor=vec4(c,al*mix(.62,.95,near));
     #include <colorspace_fragment>
    }`})
  m_.userData.emitter=true;const o=new T.Mesh(g,m_);o.name='Foam of the fall';o.renderOrder=4;o.userData.horizon=true;root.add(o)
 }
 const puffs=low?18:46,drops=low?0:420,n=puffs+drops,spot=new Float32Array(4*n),way=new Float32Array(4*n)
 for(let i=0;i<n;i++){
  const puff=i<puffs,a=(q()*2-1)*W*(puff?.85:.8),d=puff?4+3*q():4.6+2.6*q(),[x,v]=w.at(a,d),[x1,v1]=w.at(a*1.05,d+4),l=Math.hypot(x1-x,v1-v)||1
  spot.set([x,level+(puff?.2:.05),-v,puff?0:1],4*i);way.set([(x1-x)/l,-(v1-v)/l,q(),q()],4*i)
 }
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,-.5,.5,0,.5,.5,0],3));g.setIndex([0,1,2,1,3,2]);g.setAttribute('spot',new T.InstancedBufferAttribute(spot,4));g.setAttribute('way',new T.InstancedBufferAttribute(way,4));g.instanceCount=n;const heart=w.at(0,5),mid=new T.Vector3(heart[0],level+4,-heart[1])
 const m=new T.ShaderMaterial({name:'Spray of the fall',transparent:true,depthWrite:false,uniforms,
  vertexShader:`attribute vec4 spot,way;uniform float clock;uniform vec3 sun;varying vec2 p_;varying vec4 k_;varying float up_;
   void main(){
    float u,T_;vec3 at=spot.xyz,out_=vec3(way.x,0.,way.y),cr=vec3(-way.y,0.,way.x);vec4 v;float drop=spot.w,al,glow;
    if(drop<.5){T_=5.+4.5*way.z;u=fract(clock/T_+way.w*7.3);float e=1.-(1.-u)*(1.-u);
     // Up with the air that the water drives before it, then out over the pool.
     at+=out_*(1.+(8.+13.*way.w)*u*(.45+.55*u))+cr*(way.z-.5)*7.*u;at.y+=(2.2+7.5*way.w*way.w)*e;float size=2.6+(5.5+3.*way.z)*u;at.y+=size*.26;up_=at.y+position.y*size*.9-spot.y;v=viewMatrix*vec4(at,1.);v.xy+=position.xy*size*vec2(1.15,.9);al=smoothstep(0.,.14,u)*pow(1.-u,1.35)*.36*smoothstep(1.5,8.,-v.z);}
    else{up_=9.;T_=.75+.55*way.z;u=fract(clock/T_+way.w*9.1);float t=u*T_,s=1.2+3.6*way.w,h=2.4+3.4*way.z;at+=out_*s*t+cr*(fract(way.w*13.)-.5)*3.*t;at.y+=h*t-4.9*t*t;vec3 go=mat3(viewMatrix)*(out_*s+vec3(0.,h-9.8*t,0.));v=viewMatrix*vec4(at,1.);
     vec2 dir=normalize(go.xy+vec2(.001));v.xy+=(vec2(dir.y,-dir.x)*position.x*(.018+.022*way.w)+dir*position.y*(.09+.05*length(go.xy)*.35));al=.75*step(spot.y-.1,at.y)*smoothstep(75.,40.,-v.z);}
    glow=pow(max(0.,dot(normalize(at-cameraPosition),sun)),5.);p_=position.xy*2.;k_=vec4(drop,al,glow,way.z*17.+way.w*31.);gl_Position=projectionMatrix*v;}`,
  fragmentShader:`varying vec2 p_;varying vec4 k_;varying float up_;uniform float clock,fill;uniform vec3 key;${noiseShader}
   void main(){float r=length(p_),a;if(k_.x>.5)a=smoothstep(1.,.3,abs(p_.x))*smoothstep(1.,.5,abs(p_.y));
    else{vec2 q=p_*1.25+k_.w;q+=.6*(vec2(noise(q*1.4+clock*.12),noise(q*1.4+9.-clock*.1))-.5);float n_=noise(q*1.1)*.5+noise(q*2.6+3.)*.3+noise(q*6.1)*.2;a=smoothstep(1.,.05,r+.75*(n_-.5))*(.35+.95*n_);}
    a*=k_.y*smoothstep(-.1,1.5,up_);if(a<.004)discard;float l_=dot(key,vec3(.3,.6,.1));vec3 c=vec3(.84,.88,.90)*.3183*(mix(vec3(l_),key,.25)*(.24+3.0*k_.z)+fill*1.05);gl_FragColor=vec4(c,min(a*(1.+.6*k_.z),.9));
    #include <colorspace_fragment>
   }`})
 m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Spray of the fall';o.frustumCulled=false;o.renderOrder=6;o.userData.horizon=true;o.onBeforeRender=(_r,_s,eye)=>{const l=mid.distanceTo(eye.position);g.instanceCount=l>260?0:l>80?puffs:n};root.add(o)
}
