// The venue answers the ride: photographers fire as a pair goes up over the
// fences that matter, phones light up for a clear round, pigeons on the sand
// take off ahead of the horse, and flowers shake in its wind. Everything here
// reads the ride. Nothing is written back.
import * as T from 'three'
import type {Course} from '../content/courses'
import {floorOf,floors,roomAt} from '../content/small'
import {stops} from '../content/circuit'
import {gardens} from './corners'
import {realCourse} from './arena/real/stage'
import {applaud,cast,standees,walkers} from './crowd'
import {hasFigure} from './people/crowd-figures'
import {crewColour,crewPosts,starsAt} from './people/crowd-lane'
import type {Guest} from './people/crowd-parties'
import {stirred} from './flora'
import {celebrate} from './celebrate'
import {rand} from './mesh'
const {sin,cos,hypot,max,min,abs,PI,floor}=Math
type Spot={x:number,y:number,z:number}

// Fences every picture desk wants: triple bars, water, combinations and the last.
export function prized(c:Course){
 return c.g.map((g,i)=>i===c.g.length-2?1:g.k===2||g.l>1.3?.9:g.part?.7:i===1?.5:.24)
}
function flashes(sc:T.Scene,places:Spot[],crowd:Spot[],night:boolean){
 const all=[...places,...crowd],n=all.length;if(!n)return undefined
 const g=new T.InstancedBufferGeometry(),at=new Float32Array(4*n),r=rand(6113)
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2])
 all.forEach((p,i)=>at.set([p.x,p.y,p.z,(i<places.length?0:1)+.98*r()],4*i));g.setAttribute('at',new T.InstancedBufferAttribute(at,4));g.instanceCount=n
 const live={press:{value:new T.Vector2(-1,0)},phones:{value:-1}},m=new T.ShaderMaterial({name:'Flashes',transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{...live,power:{value:night?5.5:4.2}},
  vertexShader:`attribute vec4 at;uniform vec2 press;uniform float phones;varying vec2 q;varying float lit;
   float pop(float t){return t<0.||t>.12?0.:t<.016?1.:exp(-(t-.016)*34.);}
   void main(){float seed=fract(at.w),phone=step(1.,at.w);q=position.xy;
    lit=phone<.5?(fract(seed*17.3)<press.y?pop(press.x-seed*.62)+.8*pop(press.x-seed*.62-.33):0.)
     :phones<0.?0.:pop(mod(phones+seed*9.,.9+2.6*fract(seed*31.)))*smoothstep(0.,.8,phones)*(1.-smoothstep(5.5,8.,phones))*.62;
    vec4 p=viewMatrix*vec4(at.xyz,1.);p.xy+=position.xy*(phone<.5?1.25:.62)*(.5+.012*-p.z)*step(.004,lit);p.z+=.3;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec2 q;varying float lit;uniform float power;void main(){float r=length(q),core=exp(-r*r*46.),ray=max(exp(-abs(q.x)*60.)*exp(-abs(q.y)*4.),exp(-abs(q.y)*60.)*exp(-abs(q.x)*4.)),halo=exp(-r*5.5)*.12;
   gl_FragColor=vec4(vec3(.90,.95,1.)*(core*3.+ray*.8+halo)*lit*power*smoothstep(1.,.7,r),1.);}`})
 m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Flashes';o.frustumCulled=false;o.renderOrder=6;sc.add(o)
 return {live,show:(on:boolean)=>{o.visible=on}}
}
// Where a flock would sit: on open footing off the line, yet near enough to be put up.
export function perches(c:Course){
 const out:{x:number,z:number}[]=[]
 const beds=gardens(c),own=floors[c.circuit?.site??-1],free=(x:number,z:number)=>min(own?roomAt(own,x,z)+3:99,...beds.map(b=>hypot(x-b.x,z-b.z)-2),...c.g.map(g=>hypot(x-g.p[0],z+g.p[1])),...c.g.slice(1).map((g,i)=>{const a=c.g[i].p,b=g.p,dx=b[0]-a[0],dy=b[1]-a[1],t=max(0,min(1,((x-a[0])*dx+(-z-a[1])*dy)/(dx*dx+dy*dy||1)));return hypot(x-a[0]-t*dx,-z-a[1]-t*dy)}))
 for(let k=0;k<3;k++){
  let best=0,at={x:0,z:0}
  for(let x=-37;x<=37;x+=3.7)for(let z=-52;z<=46;z+=4.9){
   const d=free(x,z),apart=min(60,...out.map(o=>hypot(o.x-x,o.z-z)));if(d<7||apart<34)continue
   const score=1/(1+abs(d-10.5))+.004*apart;if(score>best){best=score;at={x,z}}
  }
  if(best)out.push(at)
 }
 return out
}
// Body, neck and head, tail, and a wing of two joints on each side.
function bird(){
 const v:number[]=[],w:number[]=[],tri=(a:number[],b:number[],d:number[],k:number[])=>{v.push(...a,...b,...d);w.push(...k)}
 const ring=[[.155,.035,.018],[.10,.055,.045],[0,.05,.062],[-.10,.04,.04],[-.17,.035,.016]],seg=6
 for(let j=0;j<4;j++)for(let i=0;i<seg;i++){const p=(j:number,i:number)=>{const [x,y,q]=ring[j],a=2*PI*i/seg;return [x,y+q*.92*sin(a),q*cos(a)]};tri(p(j,i),p(j+1,i),p(j+1,i+1),[0,0,0]);tri(p(j,i),p(j+1,i+1),p(j,i+1),[0,0,0])}
 for(let i=0;i<5;i++){const a=2*PI*i/5,b=2*PI*(i+1)/5,p=(a:number,x:number,y:number,q:number)=>[x,y+q*sin(a),q*cos(a)];tri(p(a,.13,.055,.026),p(b,.13,.055,.026),p(b,.185,.105,.021),[3,3,3]);tri(p(a,.13,.055,.026),p(b,.185,.105,.021),p(a,.185,.105,.021),[3,3,3]);tri(p(a,.185,.105,.021),p(b,.185,.105,.021),[.235,.10,0],[3,3,3])}
 tri([-.15,.038,-.018],[-.15,.038,.018],[-.29,.03,.045],[0,0,0]);tri([-.15,.038,-.018],[-.29,.03,.045],[-.29,.03,-.045],[0,0,0])
 for(const s of [-1,1]){const q=[[.085,.07,.03],[-.085,.06,.03],[.10,.07,.17],[-.06,.06,.17],[.01,.065,.345]].map(([x,y,z])=>[x,y,z*s]);tri(q[0],q[2],q[1],[1,1.5,1]);tri(q[1],q[2],q[3],[1,1.5,1.5]);tri(q[2],q[4],q[3],[1.5,2,1.5])}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('wing',new T.Float32BufferAttribute(w,1))
 return g
}
// Gulls by the sea, swallows inland, turning high over the ring all day.
function circling(sc:T.Scene,c:Course,low:boolean,light:number){
 const place=stops[c.circuit?.site??0].place??'',gulls=['monaco','miami','ramatuelle','cascais','falsterbo','labaule','newyork','rio','rotterdam'].includes(place),n=realCourse(c)?place==='alula'?2:gulls?4:6:low?6:gulls?13:18,r=rand(9907),g=bird(),path=new Float32Array(4*n),own=new Float32Array(4*n)
 for(let i=0;i<n;i++){path.set([-46+92*r(),-70+95*r(),gulls?11+20*r():7+17*r(),gulls?17+22*r():9+17*r()],4*i);own.set([r()*6.28,(r()<.3?-1:1)*(gulls?6.5+2*r():9+4*r()),r(),gulls?1.35+.35*r():.62+.12*r()],4*i)}
 g.setAttribute('path',new T.InstancedBufferAttribute(path,4));g.setAttribute('own',new T.InstancedBufferAttribute(own,4));g.instanceCount=n
 const time={value:0},m=new T.ShaderMaterial({name:'Circling birds',side:T.DoubleSide,uniforms:{time,light:{value:light}},vertexShader:`attribute float wing;attribute vec4 path,own;uniform float time;varying vec3 at_,tone_;
   vec3 way(float t){float a=own.x+t*own.y/path.z;vec2 drift=9.*vec2(sin(t*.11+own.x*3.),cos(t*.09+own.x*5.));return vec3(path.x+drift.x+path.z*cos(a),path.w+2.6*sin(t*.23+own.x*7.)+${gulls?'.0':'1.6*sin(t*1.1+own.x*9.)'},path.y+drift.y+path.z*sin(a)*.8);}
   void main(){vec3 c=way(time),f=normalize(way(time+.05)-c),s=normalize(cross(f,vec3(0.,1.,0.))),u=cross(s,f),q=position;
    float work=smoothstep(.35,.6,sin(time*${gulls?'.5':'1.3'}+own.z*20.)),beat=sin(time*${gulls?'11.':'38.'}+own.z*30.)*work,o=wing>=1.&&wing<2.5?1.:0.,h=max(0.,wing-1.)*o;
    q.z*=1.+o*.75;q.x*=1.-${gulls?'.42':'.2'}*h;q.x-=o*h*h*${gulls?'.13':'.16'};q.x+=o*${gulls?'.05*smoothstep(0.,.5,h)':'0.'};q.y+=o*abs(q.z)*(${gulls?'.16':'.06'}+.62*beat-h*(.12+.3*beat));
    float bank=.5*sign(own.y);vec3 s2=s*cos(bank)+u*sin(bank),u2=u*cos(bank)-s*sin(bank);vec3 p=c+(f*q.x+u2*q.y+s2*q.z)*own.w;at_=p;
    tone_=${gulls?'mix(vec3(.80,.81,.82),vec3(.10),step(1.8,wing)*step(wing,2.4))':'mix(vec3(.05,.06,.09),vec3(.55,.5,.44),step(position.y,.03)*(1.-o))'};gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec3 at_,tone_;uniform float light;void main(){vec3 n=normalize(cross(dFdx(at_),dFdy(at_)));gl_FragColor=vec4(tone_*(.44+.5*abs(n.y))*light,1.);
   #include <colorspace_fragment>
  }`})
 m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Circling birds';o.frustumCulled=false;sc.add(o)
 return (tick:number)=>{time.value=tick/120}
}
// A town pigeon, 33 cm from the beak to the tail. The body is one skin round a line that runs from the tail over the breast up into the
// head. A wing is a leaf of its own with two places: laid to the flank, and stretched out.
// part: x 0 body, 1 wing, 2 leg, 3 shade on the ground; y how much of the neck takes part when it picks; zw where on the wing.
function pigeonShape(low:boolean){
 const pos:number[]=[],laid:number[]=[],nor:number[]=[],part:number[]=[],index:number[]=[],put=(p:number[],f:number[],n:number[],q:number[])=>{pos.push(...p);laid.push(...f);nor.push(...n);part.push(...q);return pos.length/3-1}
 const line=[[-.218,.083,.004,.027],[-.165,.094,.010,.027],[-.118,.108,.026,.033],[-.066,.128,.049,.049],[-.004,.144,.062,.058],[.046,.158,.060,.056],[.082,.178,.046,.044],[.103,.204,.031,.030],[.113,.230,.024,.022],[.122,.251,.023,.021],[.139,.260,.017,.016],[.152,.257,.007,.007],[.171,.249,.002,.002]],seg=low?6:10,from=pos.length/3
 line.forEach(([x,y,up,side],k)=>{
  const a=line[max(0,k-1)],b=line[min(line.length-1,k+1)],l=hypot(b[0]-a[0],b[1]-a[1]),t=[(b[0]-a[0])/l,(b[1]-a[1])/l],thin=(b[2]-a[2])/l
  for(let i=0;i<seg;i++){const e=2*PI*i/seg,c=cos(e),q=sin(e);put([x-t[1]*up*q,y+t[0]*up*q,side*c],[x-t[1]*up*q,y+t[0]*up*q,side*c],[-t[1]*q-t[0]*thin,t[0]*q-t[1]*thin,c],[0,max(0,(k-5)/5),x,q])}
  if(k)for(let i=0;i<seg;i++){const o=from+(k-1)*seg,n=(i+1)%seg;index.push(o+i,o+seg+i,o+n,o+n,o+seg+i,o+seg+n)}
 })
 const across=low?4:7,deep=low?2:3
 for(const m of [-1,1]){const o=pos.length/3
  for(let i=0;i<=across;i++)for(let j=0;j<=deep;j++){
   const u=i/across,v=j/deep,h=.079*Math.sqrt(max(0,1-((u-.36)/(u<.36?.44:.66))**2)),x=.070-.245*u,top=.196-.095*u-.020*u*u
   const z=.053*(1-.62*u*u)+.012*sin(PI*min(1,v+.12)),lead=.075-.10*max(0,u-.42)**1.4*2.6,chord=(.150-.035*u)*Math.sqrt(max(.02,1-u**4))
   put([lead-chord*v,.168-.012*v,m*(.028+.335*u)],[x,top-h*v,m*z],[0,.35+.4*(1-v),m],[1,0,u,v])
   if(i&&j){const a=o+(i-1)*(deep+1)+j-1,b=a+deep+1;index.push(a,b,a+1,a+1,b,b+1)}
  }
  const foot=pos.length/3;for(const [x,y,z] of [[.012,.092,.022],[.020,.092,.026],[.016,.004,.024],[.022,.004,.028],[.046,.003,.026],[.026,.003,.040]])put([x,y,z*m],[x,y,z*m],[1,.4,m],[2,0,0,0]);index.push(foot,foot+2,foot+1,foot+1,foot+2,foot+3,foot+2,foot+4,foot+5)
 }
 const o=put([0,0,0],[0,0,0],[0,1,0],[3,0,0,0]),n=low?6:9;for(let i=0;i<n;i++){const e=2*PI*i/n;put([0,0,0],[cos(e),0,sin(e)],[0,1,0],[3,0,1,0]);index.push(o,o+1+(i+1)%n,o+1+i)}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('laid',new T.Float32BufferAttribute(laid,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('part',new T.Float32BufferAttribute(part,4));g.setIndex(index);return g
}
function pigeons(sc:T.Scene,spots:{x:number,z:number}[],low:boolean,light:number){
 const per=low?5:8,n=spots.length*per;if(!n)return undefined
 const r=rand(2207),home=new Float32Array(4*n),look=new Float32Array(4*n),coat=new Float32Array(4*n),c=new T.Color()
 for(let i=0;i<n;i++){
  const s=spots[floor(i/per)],a=r()*2*PI,d=.3+3.4*r()**1.4;home.set([s.x+d*cos(a),.004,s.z+d*sin(a)*.8,floor(i/per)],4*i);look.set([r(),r(),r(),.92+.14*r()],4*i)
  // Most are blue with two bars, some chequered or nearly black, one in a flock is brown and one is white in patches.
  const k=floor(r()*8);c.set([0x8f979f,0x868e97,0x959ca3,0x7c848d,0x5c636b,0x484d54,0x8a6f60,0xc4c4c0][k]);coat.set([c.r,c.g,c.b,[0,0,0,1,1,.4,.6,2][k]],4*i)
 }
 const g=pigeonShape(low);g.setAttribute('home',new T.InstancedBufferAttribute(home,4));g.setAttribute('look',new T.InstancedBufferAttribute(look,4));g.setAttribute('coat',new T.InstancedBufferAttribute(coat,4));g.instanceCount=n
 const live={time:{value:0},up:{value:new T.Vector3(-1,-1,-1)},off:{value:[0,1,2].map(()=>new T.Vector2(1,0))},toSun:{value:new T.Vector3(.4,.75,.5).normalize()}}
 const m=new T.ShaderMaterial({name:'Pigeons',side:T.DoubleSide,uniforms:{...live,light:{value:light}},vertexShader:`attribute vec3 laid;attribute vec4 part,home,look,coat;uniform float time;uniform vec3 up;uniform vec2 off[3];varying vec3 at_,nor_,own_;varying vec4 coat_,part_;
   vec3 course(float t,vec2 away){
    // Up steeply and away, round in a wide circle, and down where they came from.
    float a=atan(away.y,away.x)+(look.y-.5)*.8,k=smoothstep(0.,5.,t)*(1.-smoothstep(12.,17.5,t)),turn=(look.z<.8?1.:-1.)*.42*t;
    vec2 r=vec2(cos(a+turn),sin(a+turn))*(19.+9.*look.x)*k;return home.xyz+vec3(r.x,(8.5+6.*look.y+1.2*sin(t*1.3+look.x*6.))*smoothstep(0.,3.2,t)*(1.-smoothstep(12.5,17.5,t)),r.y);}
   void main(){int k=int(home.w+.5);float age=(k==0?up.x:k==1?up.y:up.z),t=age<0.?-1.:age-look.x*.55;vec2 away=k==0?off[0]:k==1?off[1]:off[2];
    float fly=step(0.,t)*(1.-step(17.5,t)),a=look.y*6.2832+.7*sin(floor(time*.4+look.x*9.)*7.1);vec3 c=home.xyz,f=vec3(cos(a),0.,sin(a)),u=vec3(0.,1.,0.),q=laid,e=normal;
    if(fly>.5){c=course(t,away);vec3 d=course(t+.06,away)-c;f=normalize(d+vec3(1e-4,0.,0.));float beat=sin(t*mix(42.,30.,smoothstep(0.,2.,t))+look.z*20.),glide=smoothstep(.55,.8,sin(t*1.7+look.x*12.))*smoothstep(3.,5.,t);
     q=position;
     if(part.x==1.){float s=part.z,lift=mix(beat*.95,.22,glide);q.y+=.335*s*(lift+s*.4*(beat*.6+.1));q.z*=mix(1.,.82,abs(lift));e=normalize(vec3(0.,1.,-sign(q.z)*lift));}
     else if(part.x>1.)q=vec3(0.,.12,0.);
     else{q.xy=vec2(0.,.145)+mat2(.94,-.34,.34,.94)*(q.xy-vec2(0.,.145));}}
    else{// Walking a little, picking at the sand. The head stays behind and catches up, as it does with every pigeon.
     float w=time*.21+look.x*20.,walk=sin(w)*.5+.5,step_=sin(time*9.+look.y*30.)*smoothstep(.5,.7,walk);
     float peck=smoothstep(.72,.95,sin(time*(1.1+look.z)+look.x*30.))*(1.-smoothstep(.5,.7,walk)),b=part.y*peck;
     q.xy+=vec2(.055*b+.012*part.y*step_,-.205*b);if(part.x<2.)q.xy+=peck*vec2(.0,(q.x<0.?.10:-.10)*abs(q.x));
     if(part.x==3.)q=vec3(q.x*.17-.04,.003,q.z*.085);
     c.xz+=.35*vec2(sin(w),cos(time*.17+look.y*20.));}
    vec3 s=normalize(cross(f,u));u=cross(s,f);if(fly>.5){float bank=.5*smoothstep(1.5,4.,t)*(look.z<.8?1.:-1.);vec3 s2=s*cos(bank)-u*sin(bank);u=u*cos(bank)+s*sin(bank);s=s2;}
    // None flies through a long lens: large in the picture it is only a paper bird.
    float large=projectionMatrix[1][1]/max(.1,-(viewMatrix*vec4(c,1.)).z);
    vec3 p=c+(f*q.x+u*q.y+s*q.z)*look.w*(1.-smoothstep(.45,.7,large)*fly);at_=p;own_=q;nor_=f*e.x+u*e.y+s*e.z;coat_=coat;part_=part;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec3 at_,nor_,own_;varying vec4 coat_,part_;uniform float light;uniform vec3 toSun;
   float hash_(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   void main(){vec3 n=normalize(nor_),v=normalize(cameraPosition-at_);if(dot(n,v)<0.)n=reflect(n,v);vec3 t=coat_.rgb;float gloss=.05;
    if(part_.x>2.5){// The shade under it, between the leaves and grains.
     if(hash_(floor(at_.xz*260.))>.86*(1.-part_.z*part_.z))discard;gl_FragColor=vec4(vec3(.055,.055,.045)*light,1.);
    }else{
     float feather=.90+.20*hash_(floor(vec2(own_.x*150.,atan(own_.y-.14,own_.z)*9.)));
     if(part_.x>1.5)t=vec3(.36,.10,.085);
     else if(part_.x>.5){// Two black bars across the folded wing, black tips, and on some a chequer instead.
      float s=part_.z,b=max(smoothstep(.030,.018,abs(s-.60-.10*part_.w)),smoothstep(.030,.018,abs(s-.76-.08*part_.w)))*smoothstep(.12,.25,part_.w);
      float check=step(.5,fract(s*9.+.5*floor(part_.w*5.)))*step(.45,fract(part_.w*5.))*step(.12,s);
      t*=1.13*feather;t=mix(t,vec3(.030,.031,.035),clamp(max(b*step(coat_.a,.8),check*.8*step(.8,coat_.a)*step(coat_.a,1.5))+smoothstep(.86,.95,s),0.,1.));}
     else{// Neck in green and violet, head darker, a pale nose, a black band at the end of the tail.
      float neck=smoothstep(.15,.45,part_.y)*(1.-smoothstep(.62,.80,part_.y)),head=smoothstep(.58,.76,part_.y);float turn=dot(n,v);
      t*=feather;t=mix(t,mix(vec3(.035,.11,.085),vec3(.12,.045,.115),smoothstep(.35,.75,turn)),neck*.85*step(coat_.a,1.5));t=mix(t,coat_.rgb*.50,head*step(coat_.a,1.5));gloss+=.25*neck;
      t=mix(t,vec3(.03),smoothstep(-.178,-.186,part_.z)*step(-.206,part_.z)*.85);if(own_.x>.146&&part_.y>1.05)t=vec3(.05,.047,.045);if(part_.y>1.02&&part_.y<1.10)t=mix(t,vec3(.42,.40,.37),.35);
      if(coat_.a>1.5&&hash_(floor(vec2(own_.x*26.,n.z*2.)))>.62)t=vec3(.10,.105,.12);}
     float sun=max(0.,dot(n,toSun)),h=pow(max(0.,dot(n,normalize(toSun+v))),18.);
     gl_FragColor=vec4((t*(.34+.26*n.y+.98*sun)+gloss*h)*light,1.);}
   #include <colorspace_fragment>
  }`})
 m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Pigeons';o.frustumCulled=false;sc.add(o)
 // They stand in the same sun as everything else.
 let sun:T.DirectionalLight|undefined;const seek=()=>{sc.traverse(q=>{if(q instanceof T.DirectionalLight&&q.intensity>(sun?.intensity??0))sun=q});if(sun)live.toSun.value.copy(sun.position).sub(sun.target.position).normalize()};let sought=false
 const since=[-Infinity,-Infinity,-Infinity];let last=-1
 return (s:Float32Array,joy:boolean)=>{
  if(!sought){sought=true;seek()}
  const now=s[0]/120;if(now<last)since.fill(-Infinity);last=now;live.time.value=now
  spots.forEach((p,i)=>{
   const dx=p.x-s[1],dz=p.z+s[2],d=hypot(dx,dz)
   if(now-since[i]>17.6&&(d<17&&s[4]>2.5||joy)){since[i]=now;live.off.value[i].set(dx/max(d,.1),dz/max(d,.1))}
   live.up.value.setComponent(i,now-since[i]>17.6?-1:now-since[i])
  })
 }
}
// The ring crew stand in pairs along the rail. Once the round is over they jog
// in to the fences that are down, and stay with them.
function ringCrew(sc:T.Scene,c:Course,low:boolean){
 if(!standees())return undefined
 const site=c.circuit?.site??0,pairs=crewPosts(site,starsAt(c,(sc.userData.ringThings as {things:{x:number,z:number,r:number}[]}|undefined)?.things),floorOf(c),c),posts=pairs.map(p=>[p.x,p.z]),n=posts.length*2,home=pairs.flatMap(p=>[[p.x,p.z],[p.x,p.z+p.step]]),face=pairs.flatMap(p=>[-p.turn,p.turn].map(t=>p.x<0?PI/2+t:-PI/2-t))
 const place=walkers(sc,home.map(([x,z],i)=>({x,y:0,z,yaw:face[i],size:.98+.05*sin(i*3+site),phase:i*1.37+site*.7,shade:1,stand:true,who:cast.crew[(i+site)%2],follow:1})),low,crewColour(site));place.setUsage(T.DynamicDrawUsage)
 let still=true
 return (s:Float32Array,after:number)=>{
  if(after<0&&still)return
  const down=after<0?[]:c.g.map((g,i)=>({g,i})).filter(({i})=>s[64+i]).slice(0,posts.length),used=new Set<number>()
  for(let k=0;k<n;k++)place.setXYZW(k,home[k][0],0,home[k][1],face[k])
  for(const {g} of down){
   let best=-1,near=1e9;posts.forEach(([x,z],i)=>{const d=hypot(x-g.p[0],z+g.p[1]);if(!used.has(i)&&d<near){near=d;best=i}});used.add(best)
   for(const e of [0,1]){
    const k=2*best+e,side=(e?1:-1)*(g.w/2-.5),tx=g.p[0]+g.d[1]*side-g.d[0]*1.1,tz=-(g.p[1]-g.d[0]*side-g.d[1]*1.1),[x,z]=home[k],d=hypot(tx-x,tz-z),t=max(0,min(1,(after-.25*e)*4.4/d)),go=t>0&&t<1
    place.setXYZW(k,x+(tx-x)*t,go?.045*abs(sin(after*9.5+e)):0,z+(tz-z)*t,t<1?Math.atan2(tx-x,tz-z):Math.atan2(g.d[0],-g.d[1]))
   }
  }
  still=after<0;place.needsUpdate=true
 }
}
export function answers(sc:T.Scene,c:Course,at:{press:Spot[],crowd:Spot[],night:boolean,low:boolean,open:boolean,light:number,late:boolean}){
 const jumping=c.mode===0||c.mode===3,watch=applaud(c)
 const flash=jumping&&!at.low?flashes(sc,at.press,at.crowd,at.night):undefined
 // On sand only. In none of the photographs of the grass shows does a bird sit in the ring.
  // On the ground of a real show nobody sees them sit between the fences, on sand or on grass.
 const flock=at.open&&jumping&&!realCourse(c)&&c.circuit?.sand!==false?pigeons(sc,perches(c),at.low,at.light):undefined
 const birds=at.open?circling(sc,c,at.low,at.light):undefined
 const party=jumping?celebrate(sc,c,at):undefined
 // Where there are figures they are the crew themselves (people/crowd-crew.ts).
 const crew=jumping&&(at.low||!hasFigure({figure:'standing'+cast.crew[0]} as Guest))?ringCrew(sc,c,at.low):undefined
 let up=-Infinity,which=-1,landed=-Infinity,before=-1,air=false,x=0,z=0
 return (s:Float32Array,touchdown=Infinity)=>{
  const now=s[0]/120;if(now<before){up=landed=-Infinity;air=false}before=now
  const flying=s[19]>=0
  if(flying&&!air){up=now;which=min(c.g.length-1,max(0,s[24]))}
  if(!flying&&air){landed=now;x=s[1];z=-s[2]}
  air=flying
  const done=jumping&&s[19]<0&&s[24]===c.g.length-1&&Number.isFinite(touchdown),{clear,fence,age}=watch(s)
  stirred.landed.value.set(x,z,now-landed<3?now-landed:-1,1);stirred.passing.value.set(s[1],-s[2],sin(s[3])*s[4],-cos(s[3])*s[4])
  if(flash){const t=now-up,busy=t<1.6||done&&clear;flash.show(busy);if(busy){flash.live.press.value.set(t,which<0?0:prized(c)[which]);flash.live.phones.value=done&&clear?touchdown:-1}}
  birds?.(s[0])
  // Paper falls for the winner alone, once nobody can beat him any more, and in the prize-giving: `paper` is the second
  // after the last fence from which it falls. Whoever is only clear has the stand.
  party?.(done&&clear?touchdown-((sc.userData.paper as number|undefined)??Infinity):-1)
  crew?.(s,done&&touchdown>1.4?touchdown-1.4:-1)
  flock?.(s,done&&clear&&touchdown>.6&&touchdown<.8)
 }
}
