// The rock wall across the valley and the river that comes down it.
import * as T from 'three'
import {riverOf} from '../content/country'
import {ledge,noise,smooth,type Relief} from './wild-relief'
import {noiseShader,wildSheets} from './wild-ground'
import {rand} from './mesh'

export type Wall={W:number,H:number,low:number,at:(t:number,d:number)=>[number,number],point:(t:number,h:number)=>[number,number,number]|undefined,face:(t:number,h:number)=>number,foot:(t:number)=>number,crown:(t:number)=>number,dip:(t:number)=>number,split:(t:number,down:number)=>number}
const book=new WeakMap<Relief,Wall>(),ridge=(x:number)=>1-Math.abs(2*x-1)
export function wallOf(r:Relief):Wall|undefined{
 const {b,c}=r;if(!b.falls)return
 const old=book.get(r);if(old)return old
 const {f,r:river,l}=riverOf(c)!,s0=-f.half-b.falls.back,c0=river.centre(s0),W=river.wide(s0),H=b.falls.rise,low=river.level(s0),o=l.seed*3.7
 const line=(t:number)=>f.at(s0+ledge(c0+t,c0,W),c0+t),out=(t:number)=>{const a=line(t-1.5),b_=line(t+1.5),x=b_[0]-a[0],v=b_[1]-a[1],n=Math.hypot(x,v),k=(-v*f.at(s0+1,c0)[0]+v*f.at(s0,c0)[0]+x*(f.at(s0+1,c0)[1]-f.at(s0,c0)[1]))<0?-1:1;return [-v/n*k,x/n*k]}
 const at=(t:number,d:number):[number,number]=>{const p=line(t),n=out(t);return [p[0]+n[0]*d,p[1]+n[1]*d]}
 // The lip is worn unevenly, and blocks that the flood never moved divide the river.
 const blocks=(c.land==='jungle'?[[-.40,.10,.8],[.27,.19,1.3]]:[[-.50,.13,1.1],[-.13,.075,.5],[.21,.17,1.5],[.60,.08,.6]]).map(([a,b,h],i)=>[W*(a+.10*(noise(i*3.1,o)-.5)),W*b*(.8+.5*noise(i*5.7,o+2)),h*(.75+.5*noise(i*2.3,o+5))])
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
 const w={W,H,low,at,point,face,foot,crown,dip,split};book.set(r,w);return w
}
export function rockWall(root:T.Object3D,r:Relief,low:boolean){
 const w=wallOf(r);if(!w)return
 const {b,c}=r,[sheet,slopes]=wildSheets()!,L=108,n=low?230:460,m=low?26:52,cap=5,p:number[]=[],idx:number[]=[],wet:number[]=[]
 for(let i=0;i<=n;i++){
  const t=-L+2*L*i/n,a=w.foot(t),z=w.crown(t),k=smooth(2.5,7,z-a)*smooth(L,L-14,Math.abs(t))
  for(let j=0;j<=m+cap;j++){
   const h=Math.min(1,j/m),over=j>m?(j-m)/cap:0,d=(w.face(t,h)+4.5)*k-4.5,e=d+(-9.5-d)*over,[x,v]=w.at(t,e),y=over?z+(r.height(x,v)+.02-z)*over+.5*Math.sin(Math.PI*over)*(noise(t*.7,j)-.3):a+(z-a)*h+.25*(noise(t*.8,h*9)-.5)
   p.push(x,y,-v);wet.push(smooth(w.W+7,w.W-1,Math.abs(t)+3*(noise(t*.4,h*3)-.5)))
   if(i&&j){const q=i*(m+cap+1)+j;idx.push(q-m-cap-2,q-1,q-m-cap-1,q-1,q,q-m-cap-1)}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('wet',new T.Float32BufferAttribute(wet,1));g.setIndex(idx);g.computeVertexNormals()
 // Turn the shell the right way round if the river runs the other way.
 {const q=(n>>1)*(m+cap+1)+(m>>1),[x0,v0]=w.at(0,0),[x1,v1]=w.at(0,1),a=g.getAttribute('normal');if(a.getX(q)*(x1-x0)-a.getZ(q)*(v1-v0)<0){for(let i=0;i<idx.length;i+=3){const s=idx[i];idx[i]=idx[i+1];idx[i+1]=s}g.setIndex(idx);g.computeVertexNormals()}}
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
export function waterfall(root:T.Object3D,r:Relief,key:T.Vector3,fill:number,clock:T.IUniform){
 const w=wallOf(r);if(!w)return
 const {b}=r,{W,H,low}=w,q=rand(8807),p:number[]=[],uv:number[]=[],hit:number[]=[],index:number[]=[],top=low+H+.10
 // Water leaves the lip, falls free, strikes a ledge and springs off it again.
 const ribbon=(c0:number,half:number,from:number,cols:number,share:number)=>{
  const rows=78,base=p.length/3,main=share===1,back=main?11.5:1.6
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
   line.forEach((e,j)=>{const k=j<9?0:(j-8)/rows,[x,v]=w.at(c0+u*half*(1+.16*k)+.35*(noise(j*.16,t0*.6)-.5)*k,e.d+.12*Math.sin(j*.9+t0*3));p.push(x,e.y,-v);uv.push(t0,e.s);hit.push(Math.min(1,e.k),k,u,share*(main?1-w.split(t0,smooth(.02,.50+.25*own,k)):1));if(i&&j){const n=base+i*(rows+9)+j,c=rows+9;index.push(n-c-1,n-c,n-1,n-1,n-c,n)}})
  }
 }
 ribbon(0,W*.80,top,110,1);const side=b.falls!.rise>19?5:3
 for(let i=0;i<side;i++){const t=(i%2?-1:1)*(W+4+6*(i>>1)+3*q());ribbon(t,.5+1.0*q(),Math.min(w.crown(t)+.05,low+H+1.5),9,.8)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('hit',new T.Float32BufferAttribute(hit,4));g.setIndex(index)
 const mat=new T.ShaderMaterial({name:'Waterfall',transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{clock,key:{value:key},fill:{value:fill},tint:{value:new T.Color(b.water.shallow)}},vertexShader:'attribute vec4 hit;varying vec2 p_;varying vec4 h_;void main(){p_=uv;h_=hit;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p_;varying vec4 h_;uniform float clock,fill;uniform vec3 key,tint;${noiseShader}
   void main(){
    float s=p_.y,x=p_.x,v=h_.y,y=s*mix(1.,.62,v)-clock*mix(5.,8.,v);float wob=.9*noise(vec2(x*.45,s*.16-clock*.5))+.35*noise(vec2(x*1.6,s*.5-clock*1.7));
    // Heavy tongues between thin veils, torn into beads farther down.
    float tongue=noise(vec2((x+wob)*.62+3.,s*.035))*.62+noise(vec2((x+wob)*1.7,s*.06+7.))*.38,strand=noise(vec2((x+wob)*3.1,y*.16))*.6+noise(vec2((x+wob)*8.7,y*.27+3.))*.4,bead=noise(vec2((x+wob*.6)*5.3,y*.85))*.55+noise(vec2(x*13.,y*1.9))*.45;
    float thick=smoothstep(.30,.62,tongue+.30*(strand-.5)+.20*h_.x*(1.-v)),foam=smoothstep(.34,.66,strand*.55+bead*.45+.22*h_.x+.10*v);
    float white=clamp(.18+.62*foam+.30*thick+.25*h_.x,0.,1.);if(s<0.)white*=smoothstep(-4.,.5,s)*.7;
    float shade=mix(.52,1.,smoothstep(.22,.70,noise(vec2((x+wob)*1.9+5.,y*.11))*.5+bead*.5));vec3 col=mix(tint*.6,vec3(.82,.87,.90)*shade,white)*.3183*(key*.62+fill*1.1);
    float edge=smoothstep(1.,.55,abs(h_.z)+.5*(tongue-.5)+.2*(strand-.5)),a=mix(.12+.60*foam*foam,.94,thick);a*=mix(1.,smoothstep(.20,.55,bead+.35*thick+.3*h_.x),.25+.6*v);
    if(s<0.)a=.8;gl_FragColor=vec4(col,clamp(a,0.,1.)*edge*smoothstep(1.03,.86,v+.10*bead)*smoothstep(.08,.62,h_.w+.34*(strand-.5))*min(1.,h_.w*1.3));
   #include <colorspace_fragment>
   }`})
 mat.userData.emitter=true;const o=new T.Mesh(g,mat);o.name='Waterfall';o.frustumCulled=false;o.renderOrder=3;root.add(o)
}
