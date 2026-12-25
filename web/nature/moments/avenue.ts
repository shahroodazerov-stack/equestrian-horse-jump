// Karuizawa: an avenue of old cherries that a gardener set two hundred years ago. As the rider comes in, a gust takes
// the trees and the air is full of petals, until he leaves and the mountain opens before him.
// Every petal is worked out from the clock and its own number. Nothing is remembered, so a replay may jump into it.
import * as T from 'three'
import {Kit,L,houseMaterial,type C,type P} from '../../wild-houses'
import {noise,type Relief} from '../../wild-relief'
import {noiseShader} from '../../wild-ground'
import {rand} from '../../mesh'
import {stone,turned,mix3,blades} from '../place-kit'
import {stood} from '../park'
import {wayOf} from '../progress'
import {breath,windShader} from '../wind'
import {suggested} from '../../../content/courses'
import {cue,type Plan,type Tree} from './cue'

// Metres of the course between which the trees stand. Each part ends forty-five metres before a fence.
export const parts:readonly (readonly [number,number])[]=[[2064,2152],[2214,2310]]
export const stretch={from:parts[0][0],to:parts[parts.length-1][1]}
// Metres from the nearer of the two ways that a horse can take.
const clear=(r:Relief)=>{const all=[...r.c.route,...suggested(r.c,true)];return (x:number,v:number)=>{let b=1e9;for(const [a,c] of all)b=Math.min(b,(a-x)**2+(c-v)**2);return Math.sqrt(b)}}
const hill=(u:number,a:number,b:number)=>{const x=Math.min(1,Math.max(0,(u-a)/(b-a)));return x*x*(3-2*x)}
type Stem={m:number,side:number,off:number,h:number,name:string,x:number,v:number}
const rows=new WeakMap<Relief,Stem[]>()
export function stems(r:Relief):Stem[]{
 const old=rows.get(r);if(old)return old
 const q=rand(1807),way=wayOf(r),free=clear(r),p:[number,number,number]=[0,0,0],out:Stem[]=[]
 for(const [a,b] of parts)for(const side of [-1,1]){
  let m=a+(side>0?1:5.5)+2*q(),i=0
  while(m<b){
   // Some died, and nobody planted there again. Others were set later and are not as tall.
   const gone=q()<.13&&i>1,young=q()<.2,h=young?8.2+1.8*q():11.4+2.7*q(),off=(young?8.4:8.9)+2.1*q()
   way.point(m,side*off,p);if(!gone&&free(p[0],p[1])>7.9&&!(stood.get(r)??[]).some(o=>Math.hypot(o.x-p[0],o.v-p[1])<o.mark.room+7))out.push({m,side,off,h,name:young?'cherry2':q()<.5?'cherry0':'cherry1',x:p[0],v:p[1]})
   m+=(young?6.2:8.2)+3.6*q();i++
  }
 }
 rows.set(r,out);return out
}
const paper:C=[.70,.64,.52],rose:C=[.60,.20,.19],ink:C=[.035,.028,.024],cord:C=[.10,.085,.065],rock:C=[.36,.345,.305],moss:C=[.15,.185,.065]
// A lantern of paper over rings of bamboo, black at both ends, hanging from a cord.
function lantern(k:Kit,p:P,s:number,low:boolean,red:boolean,turn:number){
 const [x,y,z]=p,n=low?5:7,body=red?rose:paper,from=k.p.length/3,rows:[number,number][]=[];const cut=low?4:5;for(let i=0;i<=cut;i++){const u=i/cut;rows.push([s*(.125+.135*Math.sin(Math.PI*Math.min(1,Math.max(0,u)))**.62),y-s*(.12+.56*(1-u))])}
 turned(k,x,z,rows,n,L.plain,body,.8);turned(k,x,z,[[s*.12,y-s*.735],[s*.135,y-s*.73],[s*.135,y-s*.67]],n,L.plain,ink,.8);turned(k,x,z,[[s*.135,y-s*.13],[s*.135,y-s*.07],[s*.05,y-s*.055]],n,L.plain,ink,.8);k.beam([x,y-s*.06,z],[x,y+.02,z],.012,L.plain,cord)
 // The ribs show as fine shade, and the hand of the painter as one broad stroke.
 for(let i=from;i<k.p.length/3;i++){const h=(k.p[3*i+1]-y)/s,f=.94+.10*Math.sin(h*70)+.05*Math.sin(turn*3);for(let c=0;c<3;c++)k.c[3*i+c]*=f}
 if(!low)k.beam([x,y-s*.74,z],[x+.01,y-s*.98,z],.030*s,L.plain,red?ink:rose)
}
export const avenue:Plan={
 claim(r,keep,trees){
  const way=wayOf(r),p:[number,number,number]=[0,0,0]
  // `near` tells the woods that these were chosen: they may stand closer to a fence than any other tree.
  for(const t of stems(r)){trees.push({kind:'olive',x:t.x,v:t.v,h:t.h,name:t.name,near:true} as Tree);keep.push({x:t.x,v:t.v,r:4.2})}
  // No other tree in the avenue, and a clear view out of it.
  for(const [a,b] of parts)for(let m=a-4;m<b+6;m+=5)for(const e of [-1,1])for(const off of [5.5,11,17]){way.point(m,e*off,p);keep.push({x:p[0],v:p[1],r:off>16?3.4:4})}
  for(let m=parts[0][1]-30;m<parts[0][1]+20;m+=9){way.point(m,0,p);const to=338*Math.PI/180;for(let d=18;d<110;d+=9)keep.push({x:p[0]+Math.sin(to)*d,v:p[1]+Math.cos(to)*d,r:7})}
 },
 raise({root,r,way,sun,key,sky,clock,low}){
  const list=stems(r),free=clear(r),k=new Kit(),q=rand(77),p:[number,number,number]=[0,0,0],at=(m:number,off:number,y=0):P=>{way.point(m,off,p);return [p[0],r.height(p[0],p[1])+y,-p[1]]}
  // A low edge of set stones, sunk by age, with moss and with grass in the joints.
  for(const [a,b] of parts)for(const side of [-1,1]){let m=a+3*q();while(m<b-2){const w=(low?1.7:1)*(.34+.62*q()*q()+.2*q()),hole=noise(m*.10,side*5+9)<.36||q()<.12;const [x,y,z]=at(m,side*(7.35+.22*noise(m*.3,side)));if(!hole&&free(x,-z)>6.9){const h=.20+.26*q();way.point(m,0,p);stone(k,x+.16*(q()-.5),y-.10,z+.16*(q()-.5),w*1.06,h+.10,.32+.24*q(),mix3(rock,moss,.8*noise(m*.23,side*3)),m*1.7+side,p[2]+.55*(q()-.5),.10*(q()-.5),low?4:6);if(!low&&q()<.35)blades(k,x+.3*(q()-.5),y-.03,z+.3*(q()-.5),.30,[.12,.17,.045],q,6)}m+=w+.05+(hole?.5:0)}}
  // Cords from tree to tree along the rows, and a few high over the way.
  const hang=(a:P,b:P,sag:number,n:number,every:number)=>{const pt=(u:number):P=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-sag*4*u*(1-u),a[2]+(b[2]-a[2])*u];for(let i=0;i<n;i++)k.beam(pt(i/n),pt((i+1)/n),.016,L.plain,cord);const w=Math.hypot(b[0]-a[0],b[2]-a[2]),many=Math.max(2,Math.round(w/every));for(let i=1;i<many;i++)if(q()>.12)lantern(k,pt((i+.12*(q()-.5))/many),.72+.16*q(),low,q()<.22,i)}
  for(const [a,b] of parts)for(const side of [-1,1]){const row=list.filter(t=>t.side===side&&t.m>=a&&t.m<b);for(let i=0;i+1<row.length;i++){const s=row[i],t=row[i+1];if(t.m-s.m>13||Math.min(free(s.x,s.v),free(t.x,t.v),free((s.x+t.x)/2,(s.v+t.v)/2))<8.2||noise(i*1.9+a,side*3)<.40)continue;const f=(o:Stem):P=>{way.point(o.m,side*(o.off-.35),p);return [p[0],r.height(p[0],p[1])+3.15+.4*noise(o.m,3),-p[1]]};hang(f(s),f(t),.42,low?3:6,low?3.4:1.75)}}
  if(!low)for(const [a,b] of parts)for(const u of [.24,.58,.86]){const m=a+(b-a)*u,L_=list.filter(t=>t.side<0).reduce((o,t)=>Math.abs(t.m-m)<Math.abs(o.m-m)?t:o),R_=list.filter(t=>t.side>0).reduce((o,t)=>Math.abs(t.m-m)<Math.abs(o.m-m)?t:o);if(Math.abs(L_.m-R_.m)>9)continue;hang([L_.x,r.height(L_.x,L_.v)+7.0,-L_.v],[R_.x,r.height(R_.x,R_.v)+7.1,-R_.v],.95,10,2.1)}
  const still=new T.Mesh(k.geometry(),houseMaterial(0));still.name='Avenue';still.castShadow=still.receiveShadow=true;still.geometry.computeBoundingSphere();still.userData.far=low?220:420;root.add(still)
  root.add(...parts.map(([a,b],i)=>drifts(r,way,a,b,i,sun,low)))
  const air=storm(r,way,sun,key,sky,clock,low);root.add(air.mesh)
  const since=cue(stretch.from-52,9.5),calm=breath.value.z
  const moment={name:'Storm of petals',from:stretch.from-30,to:stretch.to+50,at:new T.Vector3(),level:0,
   step(t:number,s:Float32Array){
    const u=since(t,way),m=way.at,here=hill(m,stretch.from-50,stretch.from-24)*(1-hill(m,stretch.to-6,stretch.to+45)),gap=1-.62*hill(m,parts[0][1]-4,parts[0][1]+18)*(1-hill(m,parts[1][0]-26,parts[1][0]-4))
    // It comes in waves: a breath, the first great gust when he is ten metres in, a lull at the fence, and a second one.
    const wave=u<0?0:hill(u,0,1.6)*(.80+.20*Math.sin(u*.9-.6))*(1-.45*hill(u,34,60)),G=here*gap*wave
    moment.level=G;way.point(m+13,0,p);moment.at.set(p[0],r.height(p[0],p[1])+4,-p[1])
    // The same gust goes through every tree and all the grass of the land.
    breath.value.z=calm+(.95-calm)*G
    air.set(m,G,u,t,s);void clock
   },
   roam(eye:T.Vector3){air.look(eye)}}
  return moment
 }
}
// What has already fallen lies in drifts: thin where he rides, thick along the stones and under the trunks.
function drifts(r:Relief,way:ReturnType<typeof wayOf>,a:number,b:number,i:number,sun:T.Vector3,low:boolean){
 const pos:number[]=[],n_:number[]=[],off_:number[]=[],index:number[]=[],p:[number,number,number]=[0,0,0],cols=low?8:12,wide=14.5,rowsN=Math.ceil((b-a+26)/(low?3:2.2))
 for(let j=0;j<=rowsN;j++)for(let c=0;c<=cols;c++){const m=a-13+(b-a+26)*j/rowsN,o=(c/cols*2-1)*wide;way.point(m,o,p);const x=p[0],v=p[1],y=r.height(x,v);pos.push(x,y+.022,-v);const dx=(r.height(x+.8,v)-r.height(x-.8,v))/1.6,dz=(r.height(x,v-.8)-r.height(x,v+.8))/1.6,l=Math.hypot(dx,1,dz);n_.push(-dx/l,1/l,-dz/l);off_.push(o,Math.min(1,Math.max(0,Math.min(m-(a-13),b+13-m)/13)));if(j&&c){const d=j*(cols+1)+c;index.push(d,d-1,d-cols-1,d-1,d-cols-2,d-cols-1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(n_,3));g.setAttribute('off',new T.Float32BufferAttribute(off_,2));g.setIndex(index);g.computeBoundingSphere()
 const m=new T.MeshStandardMaterial({roughness:.8,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor})
 m.onBeforeCompile=s=>{s.vertexShader='attribute vec2 off;varying vec2 off_;varying vec3 at3;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\noff_=off;at3=position;')
  s.fragmentShader=`varying vec2 off_;varying vec3 at3;${noiseShader}\n`+s.fragmentShader.replace('#include <map_fragment>',`{vec2 q=at3.xz;float d=length(vViewPosition),o=abs(off_.x),foot=max(length(dFdx(q)),length(dFdy(q)));
   // Wind has swept them together in tongues.
   float heap=noise(q*.31)*.5+noise(q*.93+4.)*.3+noise(q*2.7)*.2,thick=(.06+.86*smoothstep(.42,.74,heap))*mix(.30,1.,smoothstep(1.8,5.6,o))+.55*smoothstep(1.5,.2,abs(o-6.9+.6*(heap-.5)))+.30*smoothstep(3.4,.4,abs(o-10.));
   thick*=(1.-smoothstep(11.,14.4,o+2.*(heap-.5)))*smoothstep(0.,.9,off_.y+.4*(heap-.5));float seen=0.,top_=0.;vec3 tint=vec3(.80,.62,.67);
   float near_=1.-smoothstep(.0045,.0105,foot);
   if(near_>.01){
    // No row and no column: the net they are sorted by is bent, and every line of it is shifted.
    vec2 bent_=q+.07*(vec2(noise(q*8.+3.),noise(q*8.+31.))-.5);for(int i=0;i<4;i++){float a=float(i)*1.9+.4,size=.052-.006*float(i);vec2 z=mat2(cos(a),sin(a),-sin(a),cos(a))*bent_/size+float(i)*7.3;z.x+=7.*h2(vec2(floor(z.y),float(i)*3.+.5));vec2 c=floor(z);float h=h2(c+2.5);if(h>min(thick*.62,.42))continue;vec2 k=fract(z)-.5-.56*(vec2(h2(c+3.1),h2(c+5.3))-.5);float t=h2(c+9.)*6.2832;k=vec2(k.x*cos(t)+k.y*sin(t),k.y*cos(t)-k.x*sin(t));
     // A petal is a drop with a notch in its broad end.
     float w=.25*sqrt(clamp(k.x+.36,0.,.72)/.72)*(1.-.35*smoothstep(.2,.36,k.x)),e=smoothstep(w,w-.09,abs(k.y))*step(k.x,.36-.12*smoothstep(.07,0.,abs(k.y)));float up_=e*(.3+h2(c+11.3));if(up_>top_){top_=up_;seen=max(seen,e);tint=mix(vec3(.84,.60,.66),vec3(.92,.82,.84),h2(c+7.7))*(.72+.5*(k.x+.36))*(.82+.36*h2(c+1.3));}}}
   float far_=smoothstep(.34,.86,thick*.72+(noise(q*3.7)*.45+noise(q*9.1+5.)*.35+noise(q*21.)*.2-.5)*1.35+.05)*.60;
   // In a deep drift there are more petals below the petals, not earth.
   vec3 deep_=vec3(.70,.52,.57)*(.60+.36*noise(q*6.3)+.36*noise(q*47.));float bed_=smoothstep(.42,.95,thick+.5*(noise(q*17.)-.5))*.72;
   float cover=mix(far_,max(seen,bed_),near_);diffuseColor.rgb=mix(deep_,mix(deep_,tint,seen),near_);diffuseColor.a=cover*(1.-smoothstep(90.,150.,d));if(diffuseColor.a<.02)discard;}`)}
 m.customProgramCacheKey=()=>'petal-drifts';void sun;const o=new T.Mesh(g,m);o.name='Drifts of petals '+i;o.receiveShadow=true;o.renderOrder=2;o.userData.far=low?60:170;return o
}
function storm(r:Relief,way:ReturnType<typeof wayOf>,sun:T.Vector3,key:T.Vector3,sky:number,clock:T.IUniform<number>,low:boolean){
 // One petal: a drop with a notch, hollow like a spoon. Four triangles, from the foot outwards.
 const shape:readonly (readonly [number,number])[]=[[0,-1],[.62,-.18],[.50,.80],[0,.56],[-.50,.80],[-.62,-.18]]
 const pos:number[]=[],index:number[]=[];shape.forEach(([x,y],i)=>{pos.push(x,y,.34*(x*x*1.1+(y-.05)**2*.55)-.20);if(i>1)index.push(0,i-1,i)})
 const g=new T.InstancedBufferGeometry(),n=low?900:7000,q=rand(5150),seed=new Float32Array(4*n);for(let i=0;i<4*n;i++)seed[i]=q();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.setAttribute('seed',new T.InstancedBufferAttribute(seed,4));g.instanceCount=n
 // The way as the shader reads it: a point every six metres and the direction there.
 const s0=stretch.from-36,step=6,N=Math.ceil((stretch.to-s0+60)/step)+1,path=Array.from({length:N},(_,i)=>{const p:[number,number,number]=[0,0,0];way.point(s0+i*step,0,p);return new T.Vector4(p[0],-p[1],Math.cos(p[2]),-Math.sin(p[2]))})
 const u={clock,breath,path:{value:path},sun:{value:sun},key:{value:key},fill:{value:sky},at:{value:-1e4},gust:{value:0},since:{value:-1},horse:{value:new T.Vector4(0,0,0,0)},relief_:{value:r.ground},box:{value:r.box},cells:{value:new T.Vector2(r.nx,r.nz)}}
 const m=new T.ShaderMaterial({name:'Storm of petals',side:T.DoubleSide,uniforms:u,vertexShader:`attribute vec4 seed;uniform vec4 path[${N}],horse,box;uniform vec2 cells;uniform sampler2D relief_;uniform float clock,at,gust,since;uniform vec3 sun;varying float tone,face,thru,shade_;varying vec2 p_;${windShader}
  vec4 hash4(vec4 p){vec4 q=fract(p*vec4(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
  float ground_(vec2 p){vec2 uv=(p-box.xy)/box.zw;return texture2D(relief_,(uv*(cells-1.)+.5)/cells).r;}
  vec4 way_(float s){float k=clamp((s-${s0.toFixed(1)})/${step.toFixed(1)},0.,${(N-1.001).toFixed(3)}),i=floor(k),f=k-i;return mix(path[int(i)],path[int(i)+1],f);}
  // How far a place lies inside the avenue, along the way.
  float within(float s){return max(${parts.map(([a,b])=>`smoothstep(${(a-9).toFixed(1)},${(a+3).toFixed(1)},s)*(1.-smoothstep(${(b-3).toFixed(1)},${(b+11).toFixed(1)},s))`).join(',')});}
  void main(){
   float life=6.5+4.5*seed.w,c=clock/life+seed.z*7.,k=floor(c),u=(c-k)*life;vec4 h=hash4(vec4(seed.xyz*91.7,k+3.7)),h2=hash4(vec4(seed.zwx*57.3,k+11.3));
   // They fill the fifty-eight metres before the lens, the more so the nearer.
   float from=at-7.,deep=seed.w<.55?26.:58.,s=from+mod(seed.x*deep+h.w*9.-from,deep),n0=(h.x*2.-1.)*12.5,in_=within(s);
   // One that was let go before the gust came is one of the few that always fall.
   float then=since-u,G=max(.055,gust*smoothstep(-.2,.9,then-(s-at)*.03));vec4 w=way_(s);vec2 dir=normalize(w.zw),side=vec2(-dir.y,dir.x);vec2 blow=breath.xy;
   // They come in sheets, with clear air between them.
   bool gone=h.y>G*in_*mix(1.,.30+1.5*smoothstep(.30,.66,windPatch((w.xy+side*n0)*.17-blow*then*.8)),gust);
   float kind=seed.w*3.,vy=kind<1.2?.80+.35*h.z:kind<2.1?1.05+.4*h.z:1.35+.4*h.z,y0=3.6+5.2*h2.x*(1.-.25*abs(n0)/11.5);
   vec2 p=w.xy+side*n0;float blown=(1.0+2.9*gust)*(.7+.6*h2.y);
   // Half of its journey lies before the place, half behind, so the stream crosses the way everywhere.
   float fall=y0/vy,a=min(u,fall);p+=blow*blown*(a-fall*.5);
   float down=step(fall,u),f=seed.y*6.2832+seed.x*40.,W=5.2+2.2*h.z,free=smoothstep(0.,.5,a)*smoothstep(0.,.45,fall-a);
   // Three ways to fall: gliding from side to side, spinning round its length, tumbling.
   float swing=sin(a*W+f);vec2 o=kind<1.2?vec2(cos(f),sin(f))*.30*swing:.13*vec2(cos(a*9.+f),sin(a*9.+f));p+=o*free;
   // Eddies as wide as a horse carry them in sheets.
   p+=free*(.4+1.0*gust)*vec2(sin(p.y*.55+clock*1.3+f*.2),cos(p.x*.55+clock*1.1+f*.2))*.55;
   float floor_=ground_(p),y=mix(floor_+y0-vy*a+free*(kind<1.2?.10*cos(a*W*2.+f*2.):0.)+free*gust*.55*sin(p.x*.4+clock*1.7),floor_+.030,down);
   vec3 at3=vec3(p.x,max(y,floor_+.03),p.y);
   float A=down>.5?f:kind<1.2?f:f+a*(kind<2.1?15.:7.),B=down>.5?1.45+.25*sin(f*3.):kind<1.2?1.35+.95*cos(a*W+f):a*(kind<2.1?2.1:6.3)+f*2.;
   // Behind the horse they are pulled up from the grass and dance until its draught has died away.
   {vec2 e=at3.xz-horse.xz;float b=-dot(e,vec2(sin(horse.w),-cos(horse.w))),l=dot(e,vec2(cos(horse.w),sin(horse.w))),K=smoothstep(-.6,1.2,b)*exp(-max(b,0.)*.17)*exp(-l*l*.42)*horse.y*smoothstep(1.9,.3,at3.y-floor_);
    float t=b*1.15+f;at3+=K*vec3(.75*cos(t)+.35*sign(l),(.35+1.55*h2.z)*(.6+.4*sin(t*.7)),.75*sin(t));A+=K*t*3.;B+=K*t*4.;}
   vec3 X=vec3(cos(A),0.,sin(A)),Y=vec3(-sin(A)*cos(B),sin(B),cos(A)*cos(B)),Z=cross(X,Y);
   float d=distance(at3,cameraPosition),size=.0235*(.74+.60*h2.w)*(1.+min(d,44.)*.050)*smoothstep(.55,1.5,d)*(1.-smoothstep(42.,50.,s-at))*smoothstep(0.,.25,u)*smoothstep(life,life-.4,u)*(gone?0.:1.);
   vec3 P=at3+(X*position.x+Y*position.y+Z*position.z)*size;p_=position.xy;tone=h2.z;
   vec3 N=normalize(Z+.5*(X*position.x+Y*position.y)),V=normalize(cameraPosition-at3);if(dot(N,V)<0.)N=-N;float l=dot(N,sun);face=max(0.,l);thru=max(0.,-l);
   // Under the crowns the sun comes in patches, and a petal lights up as it falls through one.
   float hole=windPatch(at3.xz*.42+sun.xz*at3.y*.42+3.)*.6+windPatch(at3.xz*1.1+sun.xz*at3.y*1.1)*.4;shade_=mix(1.,mix(.34,1.,smoothstep(.42,.56,hole)),in_);
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);if(size<=0.)gl_Position=vec4(2.,2.,2.,1.);}`,
  fragmentShader:`varying float tone,face,thru,shade_;varying vec2 p_;uniform vec3 key;uniform float fill;void main(){
   vec3 c=mix(vec3(.86,.58,.65),vec3(.92,.80,.83),tone);c=mix(c*vec3(.92,.66,.72),c,smoothstep(-1.,-.35,p_.y));
   // Light goes through it and comes out warmer.
   vec3 lit=key*shade_*(face*.95+thru*vec3(.78,.50,.54))+fill*vec3(.98,1.,1.05)*1.2*mix(.80,1.,shade_);gl_FragColor=vec4(c*.3183*lit,1.);
   #include <colorspace_fragment>
  }`})
 m.userData.emitter=true;const mesh=new T.Mesh(g,m);mesh.name='Storm of petals';mesh.frustumCulled=false;mesh.visible=false;mesh.userData.air=true;let warm=3
 return {mesh,set(at:number,gust:number,since:number,_t:number,s:Float32Array){u.at.value=at;u.gust.value=gust;u.since.value=since;u.horse.value.set(s[1],Math.min(1,Math.abs(s[4])/8),-s[2],s[3])},
  // Drawn while he is near. In the first frames once, so that the program and the numbers are on the card.
  look(_eye:T.Vector3){mesh.visible=u.at.value>stretch.from-55&&u.at.value<stretch.to+30||warm-->0}}
}
