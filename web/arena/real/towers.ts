// A tall house that one has before his eyes all the time, over the roof of a stand (Barcelona, the hotel in the garden of Torre Melina, two
// bare blades of cast concrete that open towards the ring and a folded wall of glass where they meet). The town of web/estate.ts paints its
// windows on: from two hundred metres that is a card with a pattern on it. Here every window is set into its wall by the thickness of the wall,
// so that the reveals close as one rides by; bare concrete shows its pours, the grain of the boards and where the rain ran; and through the
// glass of the hall one sees its galleries standing eight metres further in, which shift behind the bars when one moves.
import * as T from 'three'
import {lot} from '../lived'
import type {P3} from '../body'

const {hypot,max,min,round,floor}=Math
export type Tower={
 // The plan, x and z in turn, its foot and its top.
 p:readonly number[],y0:number,y1:number,
 storey:number,bay:number,win:readonly [w:number,h:number],sill:number,deep:number,wall:number,frame:number,seed:number,
 // How many rooms have their lamps on, and whether it is a hall of glass, in which one sees whole floors lit.
 lit?:number,hall?:boolean,
 // Cast concrete without a window.
 bare?:boolean}
const area=(p:readonly number[])=>{let a=0;for(let i=0,n=p.length/2;i<n;i++){const j=(i+1)%n;a+=p[2*i]*p[2*j+1]-p[2*j]*p[2*i+1]}return a/2}
const within=(p:readonly number[],x:number,z:number)=>{let c=false;for(let i=0,n=p.length/2,j=n-1;i<n;j=i++){const [a,b,d,e]=[p[2*i],p[2*i+1],p[2*j],p[2*j+1]];if(b>z!==e>z&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c}
export function towers(root:T.Object3D,list:readonly Tower[],o:{from:readonly [number,number],night:boolean,dusk:boolean,low:boolean}){
 const wall={p:[] as number[],n:[] as number[],c:[] as number[]},glass={p:[] as number[],n:[] as number[],c:[] as number[]},lamp={p:[] as number[],n:[] as number[],c:[] as number[]},bare={p:[] as number[],n:[] as number[],c:[] as number[]},inner={p:[] as number[],n:[] as number[],c:[] as number[]},C=new T.Color()
 const quad=(m:typeof wall,a:P3,b:P3,c:P3,d:P3,n:P3,low_:readonly number[],top=low_)=>{for(const [q,k] of [[a,low_],[b,low_],[c,top],[a,low_],[c,top],[d,top]] as const){m.p.push(...q);m.n.push(...n);m.c.push(k[0],k[1],k[2])}}
 const tone=(hex:number,t:number)=>{C.setHex(hex);return [C.r*t,C.g*t,C.b*t]}
 for(const q of list){
  const p=area(q.p)<0?[...q.p]:Array.from({length:q.p.length/2},(_,i)=>[q.p[q.p.length-2*i-2],q.p[q.p.length-2*i-1]]).flat(),n=p.length/2,H=q.y1-q.y0,floors=max(1,round((H-1.2)/q.storey)),s=(H-1.2)/floors
  for(let i=0;i<n;i++){const j=(i+1)%n,ax=p[2*i],az=p[2*i+1],dx=p[2*j]-ax,dz=p[2*j+1]-az,L=hypot(dx,dz);if(L<.8)continue
   // Clockwise from above: what is outside lies on the left of the way along.
   const ux=dx/L,uz=dz/L,N=[uz,0,-ux] as [number,number,number],mx=ax+dx/2,mz=az+dz/2;if(within(p,mx+N[0]*.3,mz+N[2]*.3)){N[0]*=-1;N[2]*=-1}if((o.from[0]-mx)*N[0]+(o.from[1]-mz)*N[2]<0)continue
   // Where the next part of the house stands against it, it begins over that one's roof.
   let foot=q.y0;for(const e of list)if(e!==q&&within(e.p,mx+N[0]*.8,mz+N[2]*.8))foot=max(foot,e.y1);if(foot>=q.y1-.5)continue
   const at=(u:number,y:number,d=0):P3=>[ax+ux*u+N[0]*d,y,az+uz*u+N[2]*d],flip=ux*N[2]-uz*N[0]<0,put=(m:typeof wall,u0:number,u1:number,v0:number,v1:number,d:number,k:readonly number[],top=k)=>flip?quad(m,at(u1,v0,d),at(u0,v0,d),at(u0,v1,d),at(u1,v1,d),N,k,top):quad(m,at(u0,v0,d),at(u1,v0,d),at(u1,v1,d),at(u0,v1,d),N,k,top)
   if(q.bare){put(bare,0,L,foot,q.y1,0,tone(q.wall,1));put(bare,0,L,q.y1-.16,q.y1,.07,tone(q.wall,.72));continue}
   const cols=o.low?max(1,floor(L/q.bay/2)):max(1,floor((L-.6)/q.bay+.2)),b=L/cols,[w0,h0]=q.win,w=min(w0*(o.low?2:1),b-.3),blank=L<q.bay*.9,D=q.deep,V:P3=[0,1,0],F=tone(q.frame,1)
   const reveal=(a:P3,c:P3,e:P3,f:P3,nn:P3,k:readonly number[])=>{quad(wall,a,c,e,f,nn,k)}
   for(let f=0;f<floors;f++){const y=q.y0+f*s,top=y+s;if(top<foot+.3)continue
    const lobby=f===0&&!q.hall,v0=y+q.sill,v1=min(top-.22,v0+h0)
    if(blank||lobby){put(wall,0,L,max(foot,y),top,0,tone(q.wall,.94+.10*lot([q.seed,i,f])));continue}
    // Under and over the windows the panels go through, two bays to a piece.
    for(let c=0;c<cols;c+=2){const u0=c*b,u1=min(L,(c+2)*b),t=.93+.12*lot([q.seed+i,c,f]);put(wall,u0,u1,max(foot,y),v0,0,tone(q.wall,t*.985));put(wall,u0,u1,v1,top,0,tone(q.wall,t))}
    for(let c=0;c<cols;c++){const r=(e:number)=>lot([q.seed*31+i,c*41+f,e]),u=(c+.5)*b,a=u-w/2,e=u+w/2,t=tone(q.wall,.92+.12*r(1));put(wall,c*b,a,v0,v1,0,t);put(wall,e,(c+1)*b,v0,v1,0,t)
     // The four sides of the hole: the sky lights its sill, hardly anything its head.
     const S=tone(q.wall,1.0),K=tone(q.wall,.42),J=tone(q.wall,.74),P=at(a,v0),Q=at(e,v0),R=at(e,v1),U=at(a,v1),p_=at(a,v0,-D),q_=at(e,v0,-D),r_=at(e,v1,-D),u_=at(a,v1,-D)
     if(flip){reveal(Q,P,p_,q_,V,S);reveal(R,Q,q_,r_,[-ux,0,-uz],J);reveal(P,U,u_,p_,[ux,0,uz],J);reveal(U,R,r_,u_,[0,-1,0],K)}else{reveal(P,Q,q_,p_,V,S);reveal(Q,R,r_,q_,[-ux,0,-uz],J);reveal(U,P,p_,u_,[ux,0,uz],J);reveal(R,U,u_,r_,[0,-1,0],K)}
     const on=r(2)<(q.lit??.3),day=r(3),draw=.12+.42*r(4)**1.5,side=r(5)<.5?0:1,cloth=(o.night||o.dusk)&&on?1:0
     if(q.hall){put(inner,a,e,v0,v1,-D+.02,[.016,.019,.023]);if(!o.low){const m=lot([q.seed,c>>1,9])<.35?(a+e)/2:0;if(m)put(wall,m-.03,m+.03,v0,v1,-D+.06,F)}continue}
     if(cloth){const k=(.45+.75*r(6)),warm=r(7)<.8?[1,.70,.40]:[.86,.90,1.0],g=(m:number)=>warm.map(x=>x*k*m*(o.night?1:.55)),cut=a+(e-a)*(side?draw:1-draw),lo=v0+(v1-v0)*.45,far=side?[cut,e]:[a,cut],near=side?[a,cut]:[cut,e]
      put(lamp,far[0],far[1],v0,lo,-D+.03,g(.22),g(.42));put(lamp,far[0],far[1],lo,v1,-D+.03,g(.46),g(1.15));put(lamp,near[0],near[1],v0,v1,-D+.04,g(.40),g(.62))
     }else{put(glass,a,e,v0,v1,-D+.02,[.016,.019,.023]);if(day<.62){const x=a+(e-a)*(side?0:1-draw),z=a+(e-a)*(side?draw:1);put(glass,x,z,v0,v1,-D+.028,[.20,.19,.17],[.16,.155,.14])}}
     // The frame: a post in the middle, or for a wide one at a third.
     if(!o.low){const m=a+(e-a)*.36;put(wall,m-.035,m+.035,v0,v1,-D+.06,F)}}}
   put(wall,0,L,max(foot,q.y1-1.2),q.y1,.02,tone(q.wall,1.02));put(wall,0,L,q.y1-.10,q.y1,.10,tone(q.frame,1.4))}
  // Its roof, a little below the edge, and what stands on every roof: the house of the lifts, coolers, a mast.
  const v=Array.from({length:n},(_,i)=>new T.Vector2(p[2*i],p[2*i+1]));if(T.ShapeUtils.isClockWise(v))v.reverse();for(const [a,b,c] of T.ShapeUtils.triangulateShape(v,[]))for(const e of [a,c,b]){wall.p.push(v[e].x,q.y1-.4,v[e].y);wall.n.push(0,1,0);wall.c.push(...tone(0x9b978d,.9))}
 }
 const make=(m:typeof wall,mat:T.Material,name:string)=>{if(!m.p.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(m.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(m.n,3));g.setAttribute('color',new T.Float32BufferAttribute(m.c,3));const e=new T.Mesh(g,mat);e.name=name;root.add(e)}
 const noise=`
  float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
  float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}`
 const placed=(mat:T.MeshStandardMaterial,key:string,head:string,map:string,glow='')=>{mat.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vAt,vOut;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAt=(modelMatrix*vec4(position,1.)).xyz;vOut=normalize(mat3(modelMatrix)*normal);');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vAt,vOut;'+head).replace('#include <color_fragment>','#include <color_fragment>\n'+map);if(glow)s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',glow)};mat.customProgramCacheKey=()=>key;return mat}
 // Cast in lifts of two and a half metres between boards: every pour has dried in its own tone, the grain lies along the boards, there is a
 // stain where a joint has leaked, and below the edge the rain has drawn its lines.
 make(bare,placed(new T.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0,envMapIntensity:.8}),'bare-tower2',noise,`{
   vec2 q=vec2(dot(vAt.xz,vec2(-vOut.z,vOut.x)),vAt.y);float px=max(length(vec2(dFdx(q.y),dFdy(q.y))),.02),lift=floor(q.y/2.46),fine=1.-smoothstep(.10,.45,px);
   float pour=h2(vec2(lift,floor(q.x/7.4+.5*mod(lift,2.)))),grain=n2(vec2(q.x*.11+lift*3.7,q.y*.95))*.55+n2(vec2(q.x*.42+lift,q.y*2.3+5.))*.45*mix(.35,1.,fine);
   float t=.91+.06*pour+.17*(grain-.5)+.05*(n2(q*vec2(.05,.035)+3.)-.5);
   // Along the boards the wall is streaked: long thin patches where the oil of the moulds has stayed, darker and lighter ones side by side.
   float streak=n2(vec2(q.x*.55+3.*lift,q.y*2.7))*.6+n2(vec2(q.x*1.7,q.y*6.1+lift))*.4*fine;t+=.20*(streak-.5*(.6+.4*fine));
   float stain=smoothstep(.62,.90,n2(vec2(q.x*.38+11.,q.y*1.7)))*smoothstep(.30,.70,n2(q*vec2(.06,.09)+7.));t-=.15*stain;
   float rain=smoothstep(.58,.95,n2(vec2(q.x*1.15,q.y*.045+2.)));t-=.08*rain*(.35+.65*n2(q*vec2(.1,.08)));
   // The joints of the courses. Dirt lies in them for some metres, and then there is hardly a line (the front of the hotel, close by).
   float course=floor(q.y/1.23+.5),e=abs(q.y-course*1.23),dirt=smoothstep(.34,.82,n2(vec2(q.x*.21+course*17.3,course*3.7)))*(.5+.5*n2(vec2(q.x*1.9,course)));
   t-=(.05+.34*dirt)*(1.-smoothstep(.03,max(.09,1.3*px),e+.05*n2(vec2(q.x*1.4,course*2.)))) *min(1.,.09/px+.25);
   // Two courses above each other were never poured on the same day all along.
   t+=.05*(h2(vec2(course,floor(q.x/5.2+h2(vec2(course,1.))*9.)))-.5);
   diffuseColor.rgb*=t*mix(vec3(1.),vec3(1.03,.99,.93),stain+.4*(1.-pour));}`),'Bare concrete of the tall house')
 // The hall: galleries on every floor round a shaft for the lifts, seen through the panes, brighter towards the light from above.
 {const lit=new T.Color(...(o.night?[1.0,.66,.36]:o.dusk?[.62,.44,.27]:[.17,.185,.19]) as [number,number,number])
 make(inner,placed(new T.MeshStandardMaterial({vertexColors:true,roughness:.06,metalness:0,envMapIntensity:1.7}),'hall-tower'+Number(o.night)+Number(o.dusk),noise,'',`{
   vec3 d=normalize(vAt-cameraPosition),along=vec3(-vOut.z,0.,vOut.x);float in_=max(-dot(d,vOut),.12),t=8./in_;vec3 q=vAt+d*t;float u=dot(q,along),h=fract((q.y-10.)/3.2),floor_=floor((q.y-10.)/3.2);
   // The parapet of the gallery, over it the dim passage with its doors, and the lamps under the next floor.
   float parapet=step(h,.30),lampline=smoothstep(.86,.90,h)*(1.-smoothstep(.95,.99,h)),shaft=step(fract(u/13.+.2),.20),door=step(.30,h)*step(h,.92)*step(fract(u/3.6+.31*floor_),.26);
   float k=mix(.20+.10*n2(vec2(u*.6,floor_)),.72,parapet)*(1.-.55*door);k=mix(k,.16+.10*step(.5,fract(q.y/1.6)),shaft);k+=lampline*(1.-shaft)*${o.night||o.dusk?'1.25':'.35'};k*=.55+.75*clamp((q.y-10.)/50.,0.,1.);
   // What stands nearer than the galleries: steel posts that carry the glass, one behind every fold.
   vec3 w=vAt+d*(1.6/in_);float post=1.-smoothstep(.10,.16,abs(fract(dot(w,along)/4.3)-.5)*4.3);k*=1.-.55*post;
   totalEmissiveRadiance+=vec3(${lit.r.toFixed(3)},${lit.g.toFixed(3)},${lit.b.toFixed(3)})*k*${o.night?'.85':'1.'};}`),'Glass of the hall')}
 make(wall,new T.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:0,envMapIntensity:.8}),'Tall house')
 make(glass,new T.MeshStandardMaterial({vertexColors:true,roughness:.10,metalness:0,envMapIntensity:1.5}),'Panes of the tall house')
 make(lamp,new T.MeshBasicMaterial({vertexColors:true,color:new T.Color().setScalar(o.night?1.5:.8)}),'Rooms of the tall house')
}
