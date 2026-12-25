// The last room of Karuizawa: a trellis of bamboo as long as a barn, planted by somebody's grandfather, from which the wisteria
// hangs to the shoulder of a rider. He gallops along beside it. On his other hand, at the stirrup, runs a little water full of
// blue flags, with a bridge of eight planks that turns a corner at every pair, because evil can only walk straight on. Violet
// petals come down over all of it and lie on the turf. Its row in the table of rooms.ts is called `Wisteria walk`.
import * as T from 'three'
import {rand} from '../mesh'
import {noise,smooth,type Relief} from '../wild-relief'
import {noiseShader} from '../wild-ground'
import {Kit,L,houseMaterial,type C,type P} from '../wild-houses'
import {nearRows} from '../cells'
import {breath,windShader} from './wind'
import {wayOf} from './progress'
import {limb,mix3,put,tone} from './place-kit'
import {clearOf,creekAt,creekTop,hides,roomsOf,sightsOf} from './rooms'

// From metre to metre, on which hand, how far its middle stands from the way, half its width, how high.
export const trellis={from:2881,to:2953,side:-1 as const,off:7.5,half:1.95,high:2.95,bay:3.0}
const cutShader=`
 // cut_: x and y within the square, z what it is: 0 wood, stems and swords, 1 a leaf of many leaflets, 2 a hanging cluster, 3 a blue flag.
 vec3 shapeOf(vec3 c,vec3 ink,float d,out float solid,out vec2 bend){
  solid=1.;bend=vec2(0.);if(c.z<.5)return ink;
  if(c.z<1.5){float y=c.y*.5+.5,n=6.,i=floor(y*n),f=fract(y*n)-.5,s=abs(c.x),long_=.92*sin(3.1416*(.12+.80*y));vec2 o=vec2((s-long_*.5)/max(.05,long_*.5),(f-.30*(s-.3))*2.35);solid=max(step(dot(o,o),1.),step(s,.05));bend=vec2(sign(c.x)*.25,f);return ink*(.80+.40*fract(i*.37+step(0.,c.x)*.51))*mix(1.12,.88,s);}
  if(c.z<2.5){ // Florets sit all round a stalk, wide open above, still buds at the tip.
   float y=c.y*.5+.5,w=mix(.12,.96,pow(smoothstep(.0,.72,y),.8))*smoothstep(1.02,.90,y);vec2 g=vec2(c.x*2.6,y*mix(15.,11.,y));g.x+=.5*mod(floor(g.y),2.);vec2 id=floor(g),o=fract(g)-.5;float h=fract(sin(dot(id,vec2(12.99,78.23)))*43758.5),l=length(o*vec2(1.,.92));solid=step(abs(c.x),w)*step(l,.56-.14*h*(1.-y));bend=o*1.7+vec2(c.x*.8,0.);
   vec3 open_=mix(ink,vec3(dot(ink,vec3(.3,.6,.1)))*vec3(1.25,1.05,1.55)+vec3(.16,.13,.19),.62*smoothstep(.35,1.,y));vec3 q=mix(ink*vec3(.62,.50,.80),open_,smoothstep(.0,.55,y))*(.62+.62*h)*mix(1.22,.62,smoothstep(.1,.55,l));q=mix(q,vec3(.62,.56,.24),step(.72,y)*step(length(o-vec2(0.,.10)),.13)*step(d,9.));return q;}
  // Three falls that hang and three that stand: broad, veined, with a flame of yellow in the throat.
  float r=length(c.xy),a=atan(c.x,-c.y),k=abs(cos(a*1.5)),R=.40+.58*pow(k,.6);solid=step(r,R);bend=c.xy*.7;vec3 q=ink*(.70+.55*smoothstep(.1,.9,r))*(.86+.22*sin(a*22.)*smoothstep(.2,.5,r));return mix(q,vec3(.62,.46,.05),smoothstep(.30,.12,r)*smoothstep(.75,.95,k));
 }
`
export function wisteria(root:T.Object3D,r:Relief,clock:T.IUniform<number>,horse:T.IUniform<T.Vector3>,sun:T.Vector3,key:T.Vector3,sky:number,low:boolean){
 const room=roomsOf(r.c).find(o=>o.name==='Wisteria walk');if(!room)return
 const way=wayOf(r),clear=clearOf(r),sights=sightsOf(r.c),{from,to,side,off,half,high,bay}=trellis,a:[number,number,number]=[0,0,0],b:[number,number,number]=[0,0,0]
 const seen=(x:number,v:number,w:number)=>sights.every(s=>!hides(s,x,v,w))
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,name:'Wisteria'})
 mat.onBeforeCompile=s=>{Object.assign(s.uniforms,{clock,breath,horse})
  s.vertexShader=`attribute vec3 cut;varying vec3 cut_;varying float hang_;uniform float clock;uniform vec3 horse;${windShader}\n`+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;cut_=cut;hang_=0.;
   #ifdef USE_INSTANCING
   {vec2 at=vec2(instanceMatrix[3].x,instanceMatrix[3].z);float g=gustAt(at,clock),own=dot(floor(position*vec3(7.,0.,7.)),vec3(3.1,0.,5.7))+at.x*3.;
    // A cluster hangs from its stalk and swings like a bell rope, the tip most; a horse that passes leaves a wave behind.
    if(cut.z>1.5&&cut.z<2.5){float low_=.5-.5*cut.y,near_=exp(-.05*dot(at-horse.xz,at-horse.xz));hang_=low_;transformed.x+=low_*low_*(.11*g+.030*sin(clock*1.6+own)+.10*near_*sin(clock*3.1+own));transformed.z+=low_*low_*(.05*g*sin(clock*1.1+own)+.03*cos(clock*1.9+own));}
    else {float up=max(0.,position.y-.15)*step(position.y,1.6);transformed.x+=up*(.06*g+.012*sin(clock*2.1+own));transformed.y+=.006*cut.z*sin(clock*3.1+own);}}
   #endif`)
  s.fragmentShader='varying vec3 cut_;varying float hang_;vec2 bend_;'+cutShader+s.fragmentShader.replace('#include <color_fragment>',`{float solid;diffuseColor.rgb=shapeOf(cut_,vColor,length(vViewPosition),solid,bend_);if(solid<.5)discard;}`)
   .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
    {vec3 X_=normalize(dFdx(-vViewPosition)),Y_=normalize(cross(normal,X_));normal=normalize(normal+(cut_.z>.5?1.:0.)*(X_*bend_.x+Y_*bend_.y));}`)
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    #if NUM_DIR_LIGHTS>0
    // Petals and young leaves are thinner than paper: what falls on their backs comes through.
    if(cut_.z>.5)reflectedLight.directDiffuse+=diffuseColor.rgb*(cut_.z<1.5?vec3(1.5,1.45,.5):vec3(1.10,.88,1.12))*directionalLights[0].color*RECIPROCAL_PI*.80*max(0.,.22-dot(normal,directionalLights[0].direction));
    #endif`)}
 mat.customProgramCacheKey=()=>'wisteria'
 const shape=(make:(o:{card:(p:P,w:number,h:number,n:P,turn:number,c:C,what:number)=>void,strap:(p:readonly P[],w:number,c:C,n:P)=>void,q:()=>number})=>void,seed:number)=>{
  const pos:number[]=[],nor:number[]=[],col:number[]=[],cut:number[]=[],index:number[]=[],q=rand(seed),v=(p:readonly number[],n:readonly number[],c:C,e:readonly number[])=>{pos.push(p[0],p[1],p[2]);nor.push(n[0],n[1],n[2]);col.push(...c);cut.push(e[0],e[1],e[2]);return pos.length/3-1}
  make({q,
   card:(p,w,h,n,turn,c,what)=>{const N=new T.Vector3(...n).normalize(),X=new T.Vector3(0,1,0).cross(N);if(X.lengthSq()<.01)X.set(1,0,0);X.normalize();const Y=N.clone().cross(X),ca=Math.cos(turn),sa=Math.sin(turn),at=(i:number,j:number)=>{const x=i*w*ca-j*h*sa,y=i*w*sa+j*h*ca;return v([p[0]+X.x*x+Y.x*y,p[1]+X.y*x+Y.y*y,p[2]+X.z*x+Y.z*y],n,c,[i,j,what])},A=at(-1,-1),B=at(1,-1),D=at(1,1),E=at(-1,1);index.push(A,B,D,A,D,E)},
   strap:(p,w,c,n)=>{let was:number[]|undefined;p.forEach((e,i)=>{const u=i/(p.length-1),b=p[Math.min(p.length-1,i+1)],a=p[Math.max(0,i-1)],d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),X=new T.Vector3(...n).cross(d).normalize().multiplyScalar(w*Math.sqrt(Math.max(.001,1-u*u))),g=.72+.5*u,o:C=[c[0]*g,c[1]*g,c[2]*g],r_=[v([e[0]-X.x,e[1]-X.y,e[2]-X.z],n,o,[0,0,0]),v([e[0]+X.x,e[1]+X.y,e[2]+X.z],n,o,[0,0,0])];if(was)index.push(was[0],was[1],r_[1],was[0],r_[1],r_[0]);was=r_})}})
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('cut',new T.Float32BufferAttribute(cut,3));g.setIndex(index);return g}
 // One bay of the roof, three metres long: leaves in a loose layer on the canes, clusters under them, the longest at the rim.
 const roof=(full:number,seed:number)=>shape(({card,q})=>{
  const wide=1/Math.sqrt(full)**.9,n=Math.round(270*full),m=Math.round(330*full)
  for(let i=0;i<m;i++){const x=(q()-.5)*bay*1.06,z=(q()*2-1)*(half+.38),edge=Math.abs(z)>half-.15,y=high+(edge?-.10+.34*q():.05+.46*q()*(.55+.9*noise(x*1.3+seed,z*1.1))),g=(.62+.6*q())*(.8+.5*(y-high)),young=q()<.28;card([x,y,z],.105*wide,.17*wide,[.7*(q()-.5),1,.7*(q()-.5)+.5*Math.sign(z)*Number(Math.abs(z)>half-.3)],q()*6.28,young?[.150*g,.195*g,.050*g]:[.066*g,.135*g,.034*g],1)}
  for(let i=0;i<n;i++){const rim=q()<.42,x=(q()-.5)*bay,z=rim?(q()<.62?1:-1)*(half+.05+.16*q()):(q()*2-1)*half,long=(rim?.24+.36*q()*q()+.10*q():.18+.26*q())*(.55+.95*noise(x*1.5+seed,z*1.3+7)),y=high-.02-long-.10*q(),t=q()*3.14,g=.80+.36*q(),deep=q(),c:C=deep<.72?[.250*g,.165*g,.520*g]:deep<.90?[.340*g,.235*g,.560*g]:[.180*g,.110*g,.470*g];if(noise(x*2.1+seed*3,z*2.+3)<.24)continue;card([x,y,z],.078*wide,long,[Math.sin(t),.08,Math.cos(t)],0,c,2);if(full>.3)card([x,y,z],.078*wide,long,[Math.cos(t),.08,-Math.sin(t)],0,tone(c,.9),2)}
 },seed)
 const at:T.Matrix4[]=[],tones:T.Color[]=[],posts:{p:P,t:number,m:number}[]=[],q=rand(2881)
 for(let m=from;m<to-.1;m+=bay){way.point(m,side*off,a);way.point(m+bay,side*off,b);const x=(a[0]+b[0])/2,v=(a[1]+b[1])/2;if(clear(x,v)<off-1||!seen(x,v,half))continue
  const d=Math.hypot(b[0]-a[0],b[1]-a[1]),X=new T.Vector3((b[0]-a[0])/d,0,(a[1]-b[1])/d),Z=new T.Vector3(-X.z,0,X.x),y=r.height(x,v);
  // z runs out to the rider: that is where the long ones hang.
  if(side>0)Z.negate();const M=new T.Matrix4().makeBasis(X.clone().multiplyScalar(d/bay*(q()<.5?1:-1)),new T.Vector3(0,1,0),Z).setPosition(x,y,-v);at.push(M);tones.push(new T.Color().setScalar(.90+.20*q()));posts.push({p:[a[0],r.height(a[0],a[1]),-a[1]],t:a[2],m});posts.push({p:[b[0],r.height(b[0],b[1]),-b[1]],t:b[2],m:m+bay})}
 const shade=()=>{const q=rand(8),p:number[]=[];for(let i=0;i<34;i++){const x=(q()-.5)*bay,z=(q()*2-1)*(half+.2),w=.13+.16*q(),y=high-.1*q();p.push(x-w,y,z-w,x+w,y,z-w,x+w*.4,y,z+w,x-w,y,z-w,x+w*.4,y,z+w,x-w,y,z+w*.6)}for(let i=0;i<14;i++){const x=(q()-.5)*bay,z=(q()<.5?1:-1)*(half+.1);p.push(x-.06,high,z,x+.06,high,z,x,high-.8,z)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g}
 nearRows(root,mat,at,'Wisteria',low?[{g:roof(.22,3),to:24},{g:roof(.08,3),from:24,to:120}]:[{g:roof(1,3),to:20},{g:roof(.36,3),from:20,to:52},{g:roof(.12,3),from:52,to:230}],{g:shade(),to:low?40:90,near:40},tones)
 // Blue flags along the water, in clumps, their swords as high as a stirrup.
 const flag=(full:number)=>shape(({card,strap,q})=>{const n=Math.round(30*full);for(let i=0;i<n;i++){const t=q()*6.28,R=.26*Math.sqrt(q()),x=R*Math.cos(t),z=R*Math.sin(t),h=.50+.42*q(),e=.05+.22*q()*q(),g=.7+.55*q(),s=q()*3.14;strap([[x,-.06,z],[x+e*.25*Math.cos(t),h*.55,z+e*.25*Math.sin(t)],[x+e*Math.cos(t),h,z+e*Math.sin(t)]],.013/Math.sqrt(full),[.095*g,.180*g,.060*g],[Math.sin(s),.15,Math.cos(s)])}
  for(let i=0;i<Math.max(2,Math.round(7*full));i++){const t=i*2.4,R=.07+.17*q(),x=R*Math.cos(t),z=R*Math.sin(t),h=.74+.30*q(),c:C=q()<.82?[.120,.070,.440]:[.56,.54,.60],w=.058+.014*q();strap([[x*.6,0,z*.6],[x*.8,h*.5,z*.8],[x,h,z]],.006,[.10,.17,.06],[1,.1,.3]);for(let j=0;j<(full>.5?3:1);j++){const u=j*1.05+q();card([x,h+.02,z],w,w,[Math.sin(u)*.9,.55,Math.cos(u)*.9],q()*2,c,3)}card([x,h+.055,z],w*.55,w*.8,[Math.sin(t),.1,Math.cos(t)],0,tone(c,1.25),3)}},19)
 const bank:T.Matrix4[]=[],hue:T.Color[]=[],k=new Kit(),lower=(m:number)=>creekTop(r.c,way,room,m),S=room.creek?.side??1
 if(room.creek)for(let m=room.from+3;m<room.to-3;m+=low?.95:.34){const thick=smooth(.36,.58,noise(m*.13,4.2)),[mid,h]=creekAt(room,m);if(q()>.30+.70*thick)continue;for(const e of [-1,1]){if(e>0&&q()<.35)continue;way.point(m+.5*(q()-.5),S*(mid+e*(h+.12+.55*q())),a);if(clear(a[0],a[1])<4.7||m>2908&&m<2922&&Math.abs(m-2915)<1.6)continue;const y=Math.max(r.height(a[0],a[1]),lower(m)-.10),s=.78+.42*q();bank.push(new T.Matrix4().makeRotationY(q()*6.28).scale(new T.Vector3(s,s*(.9+.25*q()),s)).setPosition(a[0],y,-a[1]));hue.push(new T.Color().setScalar(.86+.3*q()))}}
 if(bank.length)nearRows(root,mat,bank,'Blue flags',low?[{g:flag(.45),to:18},{g:flag(.18),from:18,to:60}]:[{g:flag(1),to:14},{g:flag(.42),from:14,to:38},{g:flag(.18),from:38,to:120}],undefined,hue)
 // The trellis: posts of chestnut that somebody has charred at the foot, two beams, canes across and along tied with black cord.
 const old:C=[.22,.170,.120],cane:C=[.42,.36,.20],cord:C=[.030,.027,.025],done=new Set<number>()
 const beam=(A:P,B:P,t:number,c:C)=>k.beam(A,B,t,L.boards,c)
 for(let i=0;i<posts.length;i+=2){const A=posts[i],B=posts[i+1],pt=(o:typeof A,z:number,h:number):P=>{const s=Math.sin(o.t),c=Math.cos(o.t),x=o.p[0]-side*z*s,v=-o.p[2]+side*z*c;return [x,h>1?o.p[1]+h:r.height(x,v)+h,-v]}
  for(const o of [A,B])if(!done.has(Math.round(o.m*10))&&!(low&&o===B&&i<posts.length-2)){done.add(Math.round(o.m*10));for(const z of [-half+.25,half-.25]){const f=pt(o,z,-.4),t=pt(o,z,high-.02);limb(k,[f,[(f[0]+t[0])/2+.02*(q()-.5),(f[1]+t[1])/2,(f[2]+t[2])/2],t],.070,.058,low?5:9,tone(old,.85+.3*q()),.10,L.boards,true)}beam(pt(o,-half-.35,high),pt(o,half+.35,high),.10,tone(old,1.1))}
  for(const z of [-half+.25,half-.25])beam(pt(A,z,high-.09),pt(B,z,high-.09),.085,old)
  for(let j=0;j<(low?4:8);j++){const z=-half+2*half*j/(low?3:7);k.beam(pt(A,z,high+.07),pt(B,z,high+.07+.02*(q()-.5)),.036,L.plain,tone(cane,.8+.35*q()))}
  if(!low)for(let j=1;j<5;j++){const u=j/5,e=pt(A,-half-.25,high+.11),f=pt(B,-half-.25,high+.11),g=pt(A,half+.25,high+.11),h=pt(B,half+.25,high+.11),w=(a:P,b:P):P=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u];k.beam(w(e,f),w(g,h),.030,L.plain,tone(cane,.75+.4*q()))}
  if(!low)for(const z of [-half+.25,half-.25]){const o=pt(A,z,high-.02);k.box(o[0],o[1],o[2],.17,.10,.17,L.plain,cord,A.t)}
  // The plant itself: two stems as thick as a thigh that have wound round each other for eighty years.
  if(i%8===2){const z=half-.42,turns=low?7:16,line=(ph:number):P[]=>Array.from({length:turns+1},(_,j)=>{const u=j/turns,w=ph+u*7.4,R=.17*(1-.45*u)+.05,e=pt(A,z+R*Math.sin(w)-.5*u*u,0),x=R*Math.cos(w)+.62+.5*u*u,s=Math.cos(A.t),c=-Math.sin(A.t);return [e[0]+x*s,e[1]-.1+u*(high+.2),e[2]+x*c]});for(const ph of [0,2.6])limb(k,line(ph),.115,.045,low?5:9,mix3([.23,.195,.155],[.14,.115,.085],q()),.22,L.boards)}
 }
 // A bench covered with red felt in the shade of it, for whoever has come to look.
 for(const m of [2899,2932]){way.point(m,side*(off+.55),a);put(k,a[0],r.height(a[0],a[1]),-a[1],a[2]+(side<0?0:Math.PI),1,o=>{for(const x of [-.72,.72])for(const z of [-.22,.22])o.box(x,.19,z,.07,.42,.07,L.boards,old);o.box(0,.415,0,1.75,.05,.60,L.plain,[.46,.030,.022]);for(const z of [-.30,.30])o.box(0,.345,z,1.75,.14,.012,L.plain,[.40,.026,.020]);if(!low){o.box(.45,.455,.02,.30,.03,.22,L.boards,[.045,.022,.016]);o.box(.40,.49,.02,.065,.06,.065,L.plain,[.30,.36,.30]);o.box(.52,.49,.05,.065,.06,.065,L.plain,[.30,.36,.30])}})}
 // Eight planks over the water, two by two, each pair another way.
 if(room.creek){const m0=2915,[mid]=creekAt(room,m0),y=lower(m0)+.30;let u=-1.5,w=mid-3.1;const pt=(du:number,dw:number):P=>{way.point(m0+du,S*dw,a);return [a[0],y,-a[1]]};for(let i=0;i<4;i++){const nu=u+(i%2?-.1:.1)+(i%2?-.95:.95),nw=w+1.55;for(const e of [-.17,.17]){const A=pt(u+e,w-.25),B=pt(nu+e,nw+.10);if(clear(A[0],-A[2])<4.75)continue;k.beam(A,B,.055,L.boards,mix3([.30,.27,.225],[.40,.375,.33],q()),.30)}for(const e of [-.30,.30]){const o=pt(nu+e,nw);if(clear(o[0],-o[2])>4.75)limb(k,[[o[0],o[1]-1.1,o[2]],[o[0],o[1]+.16,o[2]]],.05,.045,low?4:7,[.16,.13,.095],.1,L.boards,true)}u=nu;w=nw}}
 const g=k.geometry();g.computeBoundingSphere();const e=new T.Mesh(g,houseMaterial(0));e.name='Trellis of the wisteria';e.castShadow=e.receiveShadow=true;e.userData.far=low?130:260;root.add(e)
 // What has fallen lies under it like a carpet and thins out over the turf to the way.
 const p:number[]=[],uv:number[]=[],idx:number[]=[],cols=low?4:9;let j=0;for(let m=from-3;m<=to+3;m+=low?2.4:1.2,j++)for(let i=0;i<=cols;i++){const d=off+half+1.4-(half*2+4.6)*i/cols;way.point(m,side*d,a);p.push(a[0],r.height(a[0],a[1])+.022,-a[1]);const middle=1-smooth(half*.55,half+2.9,Math.abs(d-off)),end=smooth(from-3,from+4,m)*(1-smooth(to-4,to+3,m));uv.push(middle*end,0);if(j&&i){const c=j*(cols+1)+i;idx.push(c-cols-2,c-1,c,c-cols-2,c,c-cols-1)}}
 const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute(p,3));f.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));f.setAttribute('uv',new T.Float32BufferAttribute(uv,2));f.setIndex(idx);f.computeBoundingSphere()
 const fallen=new T.MeshLambertMaterial({side:T.DoubleSide,name:'Fallen wisteria',polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});fallen.onBeforeCompile=s=>{s.vertexShader='varying float thick_;varying vec3 at3;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nthick_=uv.x;at3=position;');s.fragmentShader='varying float thick_;varying vec3 at3;'+noiseShader+s.fragmentShader.replace('#include <color_fragment>',`{vec2 q=at3.xz;float px=length(fwidth(q)),far_=smoothstep(.012,.05,px),drift=thick_*(.55+.7*noise(q*.9)+.5*noise(q*3.7));vec2 g=mat2(.8,.6,-.6,.8)*q*34.;g+=1.8*vec2(noise(q*5.),noise(q*5.+9.));vec2 c=floor(g),o=fract(g)-.5;float h=fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453),a=h*50.;o=vec2(o.x*cos(a)+o.y*sin(a),(o.y*cos(a)-o.x*sin(a))*1.5);
   float one=step(h,drift*.98)*step(length(o),.52),many=step(fract(sin(dot(floor(q*9.),vec2(39.3,11.1)))*917.3),drift*drift*.80);if(mix(one,many,far_)<.5)discard;diffuseColor.rgb=mix(vec3(.55,.40,.84),vec3(.80,.70,.90),fract(h*7.3))*(.90+.4*fract(h*31.));}`)};fallen.customProgramCacheKey=()=>'fallen wisteria'
 const carpet=new T.Mesh(f,fallen);carpet.name='Fallen wisteria';carpet.receiveShadow=true;carpet.userData.far=low?50:120;root.add(carpet)
 // And what is still falling. It turns as it comes down, and the wind takes it over the way.
 const n=low?120:620,home=new Float32Array(4*n);for(let i=0;i<n;i++){way.point(from+(to-from)*q(),side*(off+half-(2*half+5.5)*q()**1.3),a);home.set([a[0],r.height(a[0],a[1]),-a[1],q()],4*i)}
 const G=new T.InstancedBufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,0,.12,-.75,1,0,0,0,.12,.75],3));G.setIndex([0,1,2,0,2,3]);G.setAttribute('home',new T.InstancedBufferAttribute(home,4));G.instanceCount=n
 const air=new T.ShaderMaterial({name:'Falling wisteria',side:T.DoubleSide,uniforms:{clock,horse,breath,sun:{value:sun},key:{value:key},fill:{value:sky}},
  vertexShader:`attribute vec4 home;uniform float clock;uniform vec3 horse,sun;uniform vec4 breath;varying float light_,tint_;
   void main(){float s=home.w*97.,t=clock*(.16+.09*home.w)+s,u=fract(t);vec3 c=home.xyz;float d0=distance(c.xz,cameraPosition.xz);if(d0>52.){gl_Position=vec4(2.,2.,2.,1.);return;}
    c.y+=2.95*(1.-u)+.03;c.xz+=breath.xy*u*1.6+vec2(sin(t*23.+s),cos(t*19.+s*2.))*.16;vec2 e=c.xz-horse.xz;float l=length(e),k=smoothstep(4.2,1.2,l);c.xz+=e/max(l,.3)*k*.8;c.y+=.5*k*sin(u*3.1416);
    float a=t*31.+s,b=t*17.+s*2.;vec3 X=normalize(vec3(cos(a),.6*sin(b),sin(a))),Y=normalize(cross(X,vec3(sin(b),1.,cos(b)))),N=normalize(cross(X,Y));float size=.0105*(1.+min(d0,40.)*.095)*smoothstep(0.,.03,u)*smoothstep(1.,.97,u);
    light_=abs(dot(N,sun))*.75+.35;tint_=home.w;gl_Position=projectionMatrix*viewMatrix*vec4(c+(X*position.x+Y*position.z+N*position.y)*size,1.);}`,
  fragmentShader:`varying float light_,tint_;uniform vec3 key;uniform float fill;void main(){vec3 c=mix(vec3(.38,.27,.62),vec3(.60,.52,.72),fract(tint_*7.));gl_FragColor=vec4(c*.3183*(key*light_+fill),1.);
   #include <colorspace_fragment>
  }`})
 air.userData.emitter=true;const o=new T.Mesh(G,air);o.name='Falling wisteria';o.frustumCulled=false;o.userData.air=o.userData.horizon=true;root.add(o)
}
