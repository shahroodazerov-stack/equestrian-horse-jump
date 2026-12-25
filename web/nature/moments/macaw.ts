// One macaw, feather by feather: a full body, the bare white face with its hooked bill, ten primaries and ten secondaries
// on each wing, and a tail longer than the rest of the bird. The wing has a shoulder and a wrist; the hand closes on the
// way up and spreads on the way down, and the feathers bend under the load. macaws.ts says how they fly.
import * as T from 'three'
import {noiseShader} from '../../wild-ground'

const {sin,cos,PI,min,max,abs,sqrt}=Math,deg=PI/180
// Metres, nose along +x, right wing along +z. The shoulder lies this far out and up, the wrist this far along the wing.
const shoulder=.042,up=.030,wrist=.228
// Kinds of surface: 0 body, 1 coverts, 2 secondaries, 3 primaries, 4 tail, 5 feet, 6 upper bill, 7 lower bill.
class Form{
 p:number[]=[];rig:number[]=[];i:number[]=[]
 put(x:number,y:number,z:number,kind:number,rank:number,along:number,across:number){this.p.push(x,y,z);this.rig.push(kind,rank,along,across);return this.p.length/3-1}
 // A quad whose upper side is the front.
 quad(a:number,b:number,c:number,d:number,flip:boolean){if(flip)this.i.push(a,c,b,a,d,c);else this.i.push(a,b,c,a,c,d)}
 // Rings round a line: x, y, half its height, half its width.
 loft(rows:readonly (readonly [number,number,number,number])[],n:number,kind:number){
  const first=this.p.length/3
  rows.forEach(([x,y,h,w],j)=>{const [a,c]=[rows[max(0,j-1)],rows[min(rows.length-1,j+1)]],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy)||1
   for(let k=0;k<n;k++){const q=k/n*2*PI,s=sin(q),u=cos(q);this.put(x-dy/l*h*u,y+dx/l*h*u,w*s,kind,0,j/(rows.length-1),q)}
   if(j)for(let k=0;k<n;k++){const e=(k+1)%n,b=first+(j-1)*n;this.i.push(b+k,b+e,b+n+k,b+e,b+n+e,b+n+k)}})
  for(const [j,back] of [[0,true],[rows.length-1,false]] as const){const [x,y]=rows[j],m=this.put(x,y,0,kind,0,j?1:0,0),b=first+j*n;for(let k=0;k<n;k++){const e=(k+1)%n;if(back)this.i.push(m,b+e,b+k);else this.i.push(m,b+k,b+e)}}
 }
 // A feather lying in the wing: its root, the way it points (0 straight back, 90 degrees straight out), length, breadth.
 feather(x:number,y:number,s:number,angle:number,long:number,wide:number,kind:number,rank:number,side:number,rows:readonly number[],fine:boolean,tip:number,hook=0){
  const c=cos(angle),n=sin(angle),across=fine?[-1,0,1]:[-1,1],m=across.length;let old=-1
  for(const u of rows){const w=wide/2*min(1,.62+1.9*u)*(u>tip?sqrt(max(0,1-((u-tip)/(1-tip))**2)):1),X=x-c*long*u-hook*long*u*u,S=s+n*long*u;let k0=-1
   for(const v of across){const a=this.put(X+n*w*v,y+(v?0:.0035*(1-u))-.0024*v,side*(S+c*w*v+(kind===4?0:shoulder)),kind,rank,u,v);if(k0<0)k0=a}
   if(old>=0)for(let k=0;k<m-1;k++)this.quad(old+k,old+k+1,k0+k+1,k0+k,side>0)
   old=k0}
 }
 geometry(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('rig',new T.Float32BufferAttribute(this.rig,4));g.setIndex(this.i);g.computeVertexNormals();return g}
}
const line=(t:readonly (readonly [number,number])[],x:number)=>{let i=0;while(i<t.length-2&&t[i+1][0]<x)i++;const u=min(1,max(0,(x-t[i][0])/(t[i+1][0]-t[i][0])));return t[i][1]+(t[i+1][1]-t[i][1])*u}
// The front edge of the wing and how far its coverts reach back, along the wing.
const edge=[[0,.076],[.06,.092],[.13,.108],[.20,.124],[.235,.127],[.27,.119],[.31,.098],[.345,.070]] as const,reach=[[0,.150],[.10,.128],[.20,.112],[.235,.104],[.27,.080],[.31,.050],[.345,.018]] as const
const hand=[.172,.188,.203,.216,.228,.237,.243,.245,.239,.216],streamers=[.475,.435,.375,.31,.25,.19]
const whole=[[-.170,.006,.006,.008],[-.150,.006,.016,.020],[-.115,.003,.030,.033],[-.070,-.003,.047,.046],[-.015,-.009,.060,.056],[.040,-.008,.0635,.0595],[.090,.001,.056,.054],[.130,.012,.0465,.0445],[.165,.021,.0425,.0395],[.195,.028,.0435,.0385],[.222,.029,.0410,.0355],[.243,.025,.0335,.0290],[.256,.020,.024,.0210]] as const
const afar=[[-.165,.006,.008,.010],[-.110,.003,.032,.034],[-.030,-.008,.058,.055],[.050,-.007,.063,.059],[.125,.010,.047,.045],[.190,.027,.043,.038],[.235,.027,.037,.032],[.256,.020,.024,.021]] as const
// near: every feather with its shaft. Otherwise a body for the middle distance, which also throws the shadow.
export function bird(near:boolean){
 const f=new Form()
 f.loft(near?whole:afar,near?16:8,0)
 if(near){
  f.loft([[.240,.027,.0235,.0165],[.260,.031,.0235,.0165],[.279,.027,.0205,.0140],[.294,.014,.0165,.0112],[.302,-.003,.0118,.0080],[.302,-.021,.0074,.0050],[.296,-.038,.0022,.0016]],8,6)
  f.loft([[.238,-.003,.0150,.0135],[.256,-.013,.0140,.0130],[.273,-.021,.0085,.0100],[.281,-.021,.0020,.0040]],8,7)
  for(const s of [-1,1]){const a=f.p.length/3;f.loft([[-.075,-.047,.005,.006],[-.055,-.054,.011,.010],[-.030,-.057,.011,.010],[-.012,-.054,.004,.005]],6,5);for(let i=a;i<f.p.length/3;i++)f.p[3*i+2]+=s*.021}
 }else f.loft([[.242,.022,.026,.017],[.278,.022,.019,.012],[.294,-.002,.010,.007],[.290,-.031,.002,.002]],5,6)
 for(const side of [1,-1]){
  // Skin, muscle and small feathers of the arm: over the top, round the front edge and back underneath.
  const at=near?[0,.05,.10,.15,.20,.235,.27,.31,.345]:[0,.11,.235,.345],q=near?[1,.72,.42,.16,0,-.16,-.5,-1]:[1,.3,0,-1];let old=-1
  for(const s of at){const x=line(edge,s),c=line(reach,s),h=.0135*(1-s/.42);let k0=-1
   for(const w of q){const u=abs(w),y=up+(w>0?1:w<0?-.62:0)*h*1.9*sqrt(u)*(1-.62*u)+(w>0?.004:w<0?-.004:0)*u,a=f.put(x-c*u,y,side*(shoulder+s),1,s/.345,u,w>0?1:w<0?-1:0);if(k0<0)k0=a}
   if(old>=0)for(let k=0;k<q.length-1;k++)f.quad(old+k,old+k+1,k0+k+1,k0+k,side>0)
   old=k0}
  const S=near?10:4,P=near?10:6
  for(let k=0;k<S;k++){const a=k/(S-1),s=.012+.205*a;f.feather(line(edge,s)-.080,up-.002+.0007*k,s,(3+10*a)*deg,.158-.012*a,near?.044:.088,2,a,side,near?[0,.4,.8,1]:[0,.85,1],near,.72)}
  for(let k=0;k<P;k++){const a=k/(P-1),j=a*9,i=Math.floor(j),long=hand[i]+(hand[min(9,i+1)]-hand[i])*(j-i),s=.222+.086*a;f.feather(line(edge,s)-.052*(1-.72*a),up+.0045+.0008*k,s,(14+61*a**.92)*deg,long,near?.036-.006*a:.056-.012*a,3,a,side,near?[0,.28,.58,.85,1]:[0,.6,1],near,near?.60:.5,.07)}
 }
 // The two in the middle are the longest, each pair outside of them is shorter.
 const N=near?12:6;for(let k=0;k<N;k++){const m=(N-1)/2,o=k-m,i=abs(o)-.5,e=near?i:i*2,long=streamers[min(5,Math.round(e))];f.feather(-.128,.010-.0016*i,o*.0044*(near?1:2),o*(near?1.5:3)*deg,long,near?.027:.044,4,k/(N-1),1,near?[0,.3,.65,.9,1]:[0,.6,1],near,.42)}
 return f.geometry()
}
// Two bodies in one list of points: what is seen, and the simple one behind it that throws the shadow.
export function dressed(seen:T.BufferGeometry,cast:T.BufferGeometry){
 const g=new T.BufferGeometry(),n=seen.getAttribute('position').count,a=seen.index!.array,b=cast.index!.array
 for(const k of ['position','normal','rig']){const x=seen.getAttribute(k),y=cast.getAttribute(k),all=new Float32Array(x.array.length+y.array.length);all.set(x.array);all.set(y.array,x.array.length);g.setAttribute(k,new T.BufferAttribute(all,x.itemSize))}
 const both=new Uint16Array(a.length+b.length);both.set(a);for(let i=0;i<b.length;i++)both[a.length+i]=b[i]+n;g.setIndex(new T.BufferAttribute(both,1));g.setDrawRange(0,a.length);return {g,own:a.length,shade:b.length}
}
// wing_: how high the arm is, how far the hand hangs from it, how far the wing is closed, the load on the feathers.
// tail_: the twist of the wing, how wide the tail is spread, how far it bends, and which bird this is.
const pose=`attribute vec4 rig,wing_,tail_;
 void pose_(vec3 p,vec3 m,out vec3 o,out vec3 n){
  o=p;n=m;float k=floor(rig.x+.5),t=wing_.z;
  if(k>.5&&k<3.5){
   float side=p.z<0.?-1.:1.,s=abs(p.z)-${shoulder},x=p.x,y=p.y-${up},w=${wrist}*(1.-.52*t),ns=m.z*side;
   bool far=k>2.5||s>${wrist};
   if(far){// The hand turns about the wrist, its outer feathers most, until they all lie under the arm.
    float r=k>2.5?rig.y:clamp((s-${wrist})/.117,0.,1.),a=t*(.13+1.06*r)-.07*wing_.w*(r-.25)*(1.-t),c=cos(a),e=sin(a),X=.088-x,S=s-${wrist};x=.088-(X*c+S*e);s=w+S*c-X*e;
    if(k>2.5)y+=(.052*wing_.w+.010)*rig.z*rig.z*(.35+.9*r)*(1.-t);}
   else{s*=1.-.52*t;}
   x+=.026*t*min(1.,s/max(w,.01));
   float tw=tail_.x*s/.45*(1.-t);y-=(x-.10)*tw;n.x+=m.y*tw;
   float s1=min(s,w),s2=max(0.,s-w),A=wing_.x,B=A+wing_.y,q=mix(A,B,smoothstep(w-.035,w+.045,s)),cq=cos(q),sq=sin(q);
   o=vec3(x,${up}+s1*sin(A)+s2*sin(B)+y*cq,side*(${shoulder}+s1*cos(A)+s2*cos(B)-y*sq));n=vec3(n.x,n.y*cq+ns*sq,side*(ns*cq-m.y*sq));}
  else if(k>3.5&&k<4.5){float a=tail_.y*(rig.y-.5),c=cos(a),e=sin(a);vec2 q=p.xz-vec2(-.128,0.);q=vec2(q.x*c+q.y*e,q.y*c-q.x*e);o.xz=q+vec2(-.128,0.);o.y+=(tail_.z-.10)*rig.z*rig.z*.22;n.x-=(tail_.z-.10)*rig.z*.8;}
  n=normalize(n);}
`
export function plumage(){
 const m=new T.MeshStandardMaterial({name:'Macaw',roughness:.58,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  s.vertexShader=pose+'varying vec4 rig_;varying vec3 rest_;varying vec2 who_;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 at_,up_;pose_(position,normal,at_,up_);vec3 objectNormal=up_;').replace('#include <begin_vertex>','vec3 transformed=at_;rig_=rig;rest_=position;who_=vec2(step(1.,tail_.w),fract(tail_.w));')
  s.fragmentShader=`varying vec4 rig_;varying vec3 rest_;varying vec2 who_;float thin_=0.;${noiseShader}
   const vec3 scarlet=vec3(.560,.012,.010),gold=vec3(.760,.365,.010),azure=vec3(.005,.082,.330),deep=vec3(.006,.030,.205),pale=vec3(.045,.225,.480),skin=vec3(.560,.490,.420);
   // Small feathers lie like tiles: a paler rim, dark where one goes under the next.
   float tiles(vec2 q){q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q)-vec2(.5,0.);float d=length(f*vec2(1.,.8));return mix(1.,.80+.27*smoothstep(.08,.62,d),smoothstep(1.1,.35,max(fwidth(q.x),fwidth(q.y))));}\n`+s.fragmentShader.replace('#include <color_fragment>',`{
   float k=floor(rig_.x+.5),u=rig_.z,v=rig_.w;bool red=who_.x<.5;vec3 c,p=rest_;
   // Seen along its edge a wing has one colour, that of its top: no glint of the undersides between the quills.
   float top=mix(1.,gl_FrontFacing?1.:0.,smoothstep(.04,.30,abs(dot(normalize(vNormal),normalize(vViewPosition)))));
   if(k<.5){
    float y=p.y-(p.x>.12?.022:.0),t=mix(1.,tiles(vec2(rig_.w*(p.x>.15?5.2:7.),p.x*(p.x>.15?150.:88.))),.34)*(.80+.24*noise(vec2(rig_.w*7.,p.x*26.))+.16*noise(vec2(rig_.w*46.,p.x*70.)));float n=noise(p.xz*90.);
    if(red){c=scarlet;c=mix(c,pale,smoothstep(-.035,-.062,p.x+.012*(n-.5))*smoothstep(-.012,.012,p.y));c=mix(c,vec3(.36,.012,.012),.5*smoothstep(.0,-.05,y));}
    else{float side=smoothstep(-.004,.010,y+.10*max(0.,-p.x-.02)-.016*smoothstep(.09,.16,p.x)+.008*(n-.5));c=mix(gold,azure,side);c=mix(c,vec3(.10,.33,.055),smoothstep(.205,.232,p.x)*smoothstep(.040,.052,p.y));}
    c*=t;
    // Bare skin round the eye, crossed by rows of tiny feathers, and under it on the blue one a black collar.
    float e=length((p.xy-vec2(.236,.011+.10*max(0.,p.x-.236)))/vec2(.0330,.0315));float face=smoothstep(1.06,.94,e+.10*(noise(p.xy*160.)-.5))*smoothstep(.008,.014,abs(p.z));
    if(!red)c=mix(c,vec3(.012,.012,.011),smoothstep(1.42,1.30,e)*smoothstep(.004,-.006,p.y));
    float rows=abs(fract((p.y+.35*p.x)*150.)-.5),dash=smoothstep(.17,.08,rows)*step(.42,fract(p.x*170.+floor((p.y+.35*p.x)*150.)*.37));c=mix(c,mix(skin,red?vec3(.45,.02,.02):vec3(.02),dash*.8*smoothstep(.030,.004,fwidth(p.y)*6.)+.16),face);
    float i=length(p.xy-vec2(.2300,.0330))*step(.018,abs(p.z))+step(abs(p.z),.018);c=mix(c,vec3(.10,.085,.075),smoothstep(.0112,.0088,i)*.8);c=mix(c,vec3(.50,.42,.20),smoothstep(.0080,.0070,i));c=mix(c,vec3(.006),smoothstep(.0058,.0050,i));}
   else if(k<1.5){
    // Coverts: rows of feathers from the front edge to the quills.
    float s=rig_.y*.345,row=u*5.5,t=mix(1.,tiles(vec2(s*62.,row)),.7),j=u+.05*sin(s*195.)*step(.2,u);
    vec3 b=red?mix(vec3(.60,.030,.012),vec3(.52,.13,.012),smoothstep(.35,.95,j)):mix(gold,vec3(.62,.30,.012),smoothstep(.5,1.,j));if(v>0.){if(red){c=mix(scarlet,gold,smoothstep(.40,.46,j));c=mix(c,mix(vec3(.10,.30,.10),azure,.55),smoothstep(.80,.87,j));c=mix(c,deep*1.5,smoothstep(.70,.80,rig_.y)*step(.15,u));}else c=mix(vec3(.012,.150,.330),azure,smoothstep(.1,.6,j));}else c=b;
    c*=t;thin_=.25;}
   else if(k<4.5){
    float shaft=smoothstep(.10,.03,abs(v))*smoothstep(.9,.3,fwidth(v)),barb=.5+.5*sin((u*9.+abs(v)*1.4)*34.),fine=smoothstep(.9,.25,fwidth(u)*48.),rim=smoothstep(.72,1.,abs(v));
    if(k<3.5){
     c=red?mix(deep,azure,.55*u+.2):mix(azure,deep*1.4,k>2.5?.25+.4*u:.2);if(red&&k<2.5)c=mix(gold,c,smoothstep(.10,.26,u));c=mix(c,c*.42,rim*.7);
     c=mix(red?mix(vec3(.36,.042,.014),vec3(.22,.040,.020),u):mix(vec3(.46,.26,.014),vec3(.215,.140,.030),u),c,top);
    }else{float out_=abs(rig_.y-.5)*2.;
     c=mix(red?vec3(.50,.035,.012):vec3(.56,.27,.012),red?mix(scarlet,azure,max(smoothstep(.62,.95,out_),.75*smoothstep(.80,1.,u)*step(.25,out_))):mix(azure,deep*1.3,u*.6),top);
     c=mix(c,c*.5,rim*.6);}
    c*=mix(1.,.86+.24*barb,fine);c=mix(c,mix(vec3(.24,.17,.10),c*.35,top),shaft*.6);thin_=1.-.5*shaft;}
   else if(k<5.5)c=vec3(.055,.050,.048);
   else if(k<6.5)c=red?mix(vec3(.56,.455,.31),vec3(.030,.026,.024),max(smoothstep(.62,1.,u),smoothstep(.016,.006,p.y)*step(p.x,.266))):vec3(.016,.016,.017);
   else c=vec3(.014,.014,.015);
   diffuseColor.rgb=c*(.90+.2*who_.y);}`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=rig_.x>5.5?.28:.56;')
   .replace('#include <aomap_fragment>',`
    #if NUM_DIR_LIGHTS>0
    // The sun comes through the quills from the other side.
    {float through=max(0.,-dot(normal,directionalLights[0].direction));reflectedLight.directDiffuse+=directionalLights[0].color*thin_*(.26*through+.03)*pow(diffuseColor.rgb,vec3(.92));}
    #endif`)
 }
 m.customProgramCacheKey=()=>'macaw'
 const shade=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});shade.onBeforeCompile=s=>{s.vertexShader=pose+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed,up_;pose_(position,normal,transformed,up_);')};shade.customProgramCacheKey=()=>'macaw-shade'
 return {m,shade}
}
