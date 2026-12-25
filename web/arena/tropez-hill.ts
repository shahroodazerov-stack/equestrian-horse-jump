// The hill over the harbour of Saint-Tropez: dry grass on rock, terraces held by walls
// without mortar, a path that people climb, pines and cork oaks, agaves gone to flower.
// On top the citadel, a keep with six sides behind an outer wall with bastions.
import * as T from 'three'
import type {Plant} from '../groves'
import {stand as far} from './behind'
import {Body,type P3} from './body'
import {Face} from './joinery'
import {creeper,lot} from './lived'
import type {Work} from './parts'
import {distant,massif,ripple} from './sward'
import {paint} from './surfaces'

const {sin,cos,PI,abs,exp,floor,hypot,max,min,round}=Math
export const cam=(deg:number,d:number):[number,number]=>[-30+d*sin(deg*PI/180),66-d*cos(deg*PI/180)]
const [fx,fz]=cam(27.5,330)
const swell=(x:number,z:number)=>{const n=ripple(x*.018+3,z*.018),q=ripple(x*.06,z*.06),g=(cx:number,cz:number,rx:number,rz:number,h:number,p=2.3)=>h*exp(-(hypot((x-cx)/rx,(z-cz)/rz)**p));return max(g(fx,fz,88,70,44,2.6),g(fx-120,fz-20,110,70,24),g(-90,-260,120,70,22),g(fx+150,fz-40,120,80,30))*(.85+.3*n)+4*(q-.5)-3.4}
// Terraces, wherever somebody once thought it worth the labour: the height of the wall's foot, and the
// bearings from the keep between which it still stands. Above each lies a shelf that runs out into the slope.
const ahead=-.47,terraces:[number,number,number,number][]=[[4.8,-1.25,-.30,1.5],[6.1,.12,1.05,1.3],[8.9,-.95,.02,1.7],[11.6,-.35,.72,1.4],[12.4,-1.5,-.86,1.2],[15.6,-.72,-.05,1.6],[17.4,.22,.95,1.3],[21.2,-1.1,-.42,1.4],[22.6,-.2,.5,1.2]]
const stands=(i:number,a:number)=>{const [,from,to,h]=terraces[i],q=min(1,max(0,min(a-ahead-from,to-a+ahead)*9))*(ripple(a*13+i*7,i)<.2?.35:1);return h*q}
export const hill=(x:number,z:number)=>{const h=swell(x,z),d=hypot(x-fx,z-fz);let t=h;if(d<130&&h>4){let a=Math.atan2(x-fx,z-fz);for(let i=0;i<terraces.length;i++){const L=terraces[i][0],u=h-L;if(u<=0||u>=2.6)continue;const w=stands(i,a);t=max(t,h+w*(1-u/2.6))}}return t+.6*(ripple(x*.24,z*.24)-.5)}
// Going in from the shore along a bearing from the keep: where the hill first reaches this height.
const reach=(a:number,h:number):[number,number]|undefined=>{for(let r=128;r>20;r-=.9){const x=fx+r*sin(a),z=fz+r*cos(a);if(swell(x,z)>=h)return [x,z]}}
// The way up: it starts at the quay, turns twice and ends at the gate.
const way=(t:number):P3|undefined=>{const s=t*3%2,a=ahead+(-.85+1.45*(s<1?s:2-s)),h=2.2+t*31,p=reach(a,h);return p&&[p[0],h+.5,p[1]]}

function ground(){
 const m=new T.MeshStandardMaterial({roughness:.97});m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 at3,n3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;n3=normalize(mat3(modelMatrix)*normal);')
  s.fragmentShader=`varying vec3 at3,n3;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   vec3 hv(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f),d=6.*f*(1.-f);float a=hh(i),b=hh(i+vec2(1.,0.)),c=hh(i+vec2(0.,1.)),e=hh(i+1.),k=a-b-c+e;return vec3(a+(b-a)*u.x+(c-a)*u.y+k*u.x*u.y,d*(vec2(b-a,c-a)+k*u.yx));}
   // Tufts and cushions of thyme and lentisk: how far up the cushion, which way it leans, whose it is.
   vec4 tuft(vec2 p,float full){vec2 i=floor(p);vec4 o=vec4(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=i+vec2(float(x),float(y));float r=hh(g+3.);if(r>full)continue;vec2 c=g+.2+.6*vec2(hh(g),hh(g+17.)),d=(p-c)/(.28+.42*hh(g+31.));d.y*=.8;float q=1.-dot(d,d);if(q>o.x)o=vec4(q,d,hh(g+7.));}return o;}
   vec3 lean_;float deep_;\n`+s.fragmentShader.replace('#include <map_fragment>',`{
    vec3 n=normalize(n3);vec2 w=vec2(at3.x+at3.z*.17,at3.z*.86-at3.y*1.1);vec3 a=hv(w*.028),b=hv(w*.11),c=hv(w*.47),d=hv(w*2.1);float px=length(fwidth(at3)),near=1.-smoothstep(.25,1.3,px);
    float steep=smoothstep(.88,.66,n.y+.25*(b.x-.5)),dry=clamp(.5+1.5*(a.x-.45)+.7*(b.x-.5),0.,1.);
    vec3 grass=mix(vec3(.215,.205,.075),vec3(.50,.385,.17),dry)*(.74+.52*c.x)*(1.+near*.4*(d.x-.5));
    // The rock is mica schist: grey and rust, it splits along its beds.
    float bed=hv(vec2(w.x*.12+c.x*.6,at3.y*1.7+w.x*.24)).x;vec3 rock=mix(vec3(.185,.155,.125),vec3(.42,.355,.28),bed)*(.72+.5*c.x);rock=mix(rock,vec3(.40,.23,.11),smoothstep(.62,.85,b.x)*.5);
    float bare=clamp(max(steep,smoothstep(.63,.71,b.x*.6+c.x*.4)),0.,1.);vec3 col=mix(grass,rock,bare);lean_=vec3(c.y,0.,c.z)*.20+vec3(b.y,0.,b.z)*.28+bare*vec3(d.y,0.,d.z)*.22*near;
    vec2 ragged=(c.yz*.5+d.yz*.22*near);vec4 e=tuft(w*.62+ragged*.42,.12+.66*smoothstep(.36,.68,a.x*.45+b.x*.55)),f=tuft(w*1.5+9.+ragged*.5,.5);deep_=1.;
    // Shade lies on the side of a cushion that looks away from the sun, and on the ground under it.
    float s1=smoothstep(.0,.16,e.x),s2=smoothstep(.0,.2,f.x)*.8;vec3 leaf=mix(vec3(.060,.082,.030),vec3(.155,.165,.070),e.w)*(.62+.62*e.x)*(1.+near*.7*(d.x-.5));vec3 herb=mix(vec3(.20,.19,.085),vec3(.30,.235,.115),f.w)*(.7+.5*f.x);
    col=mix(col,herb,s2);lean_=mix(lean_,vec3(f.y,0.,f.z)*.6,s2);col*=1.-.35*smoothstep(-.7,.0,e.x)*(1.-s1);col=mix(col,leaf,s1);lean_=mix(lean_,vec3(e.y,0.,e.z)*.95,s1);deep_=mix(1.,.72,s1);
    diffuseColor.rgb=col;}`)
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*vec3(lean_.x,0.,lean_.z));').replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=deep_;')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.3;')}
 m.customProgramCacheKey=()=>'garrigue';return distant(m,1.1,1)
}

function walls(b:Body,low:boolean){
 const S=[0x93836a,0x877860,0x9d8d72].map(c=>paint('stone',c)),d=(low?6:1.9)/75
 terraces.forEach(([h,from,to],k)=>{let was:[number,number]|undefined,t0=0
  for(let a=ahead+from;a<ahead+to;a+=d){const p=reach(a,h),r=lot([a,k,1]),w=stands(k,a)*(r<.08?.4:1)+.3*(ripple(a*31,k)-.5);if(p&&was&&w>.35&&hypot(p[0]-was[0],p[1]-was[1])<8){const o=.9,out=(q:[number,number],y:number,e=o):P3=>[q[0]+e*sin(a),y,q[1]+e*cos(a)],t=.88+.2*r,g=(x:number):P3=>[t*x,t*x*.985,t*x*.95],m=S[k%3];b.tri(m,out(was,h-1.2),out(p,h-1.2),out(p,h+w),[1,0,0],undefined,undefined,undefined,[g(.7),g(.7),g(1.08)]);b.tri(m,out(was,h-1.2),out(p,h+w),out(was,h+t0),[1,0,0],undefined,undefined,undefined,[g(.7),g(1.08),g(1.08)]);b.hue=g(1.3);b.quad(m,out(was,h+t0),out(p,h+w),out(p,h+w,-.2),out(was,h+t0,-.2),[1,0,0]);b.hue=undefined}
   was=p;t0=max(.35,w)}})
 // The path, with a kerb of the same stone on the side of the drop.
 const E=paint('concrete',0xc2ad86),n=low?30:110;let q:P3|undefined;for(let i=0;i<=n;i++){const p=way(i/n);if(p&&q&&hypot(p[0]-q[0],p[2]-q[2])<16){const l=hypot(p[0]-fx,p[2]-fz)||1,u=[(p[0]-fx)/l,(p[2]-fz)/l],at=(c:P3,o:number,y=0):P3=>[c[0]+u[0]*o,c[1]+y,c[2]+u[1]*o],r=lot([i,1,2]),[A,B]=p[0]-q[0]>0?[q,p]:[p,q];b.hue=[.86+.25*r,.86+.25*r,.84+.25*r];b.quad(E,at(A,1.5),at(B,1.5),at(B,-1.2),at(A,-1.2));if(r>.2)b.quad(S[i%3],at(A,1.6,-2.6),at(B,1.6,-2.6),at(B,1.55,.42),at(A,1.55,.42),[1,0,0]);b.hue=undefined}q=p}
 // Agaves flower once, on a mast as tall as a house.
 if(!low)for(let i=0;i<11;i++){const a=ahead-.9+1.7*lot([i,5,1]),p=reach(a,5+20*lot([i,2,5]));if(!p)continue;const y=hill(...p),s=.8+.7*lot([i,8,1]),G=paint('fibre',i%3?0x7f9a86:0x9aa877);for(let j=0;j<11;j++){const t=j*2.4+i,e=.5+.5*lot([i,j,3]),l=1.7*s,D:P3=[cos(t),0,sin(t)],X=(r:number,h:number,w:number):P3=>[p[0]+D[0]*r-D[2]*w,y+h,p[1]+D[2]*r+D[0]*w],m1=X(l*.45,l*(.35+.35*e),.16*s),m2=X(l*.45,l*(.35+.35*e),-.16*s),z=X(l*(1.1-.5*e),l*(.55+.6*e),0);b.tri(G,X(.05,0,.1),m1,m2);b.tri(G,m1,z,m2);b.tri(G,X(.05,0,.1),m2,m1);b.tri(G,m1,m2,z)}
  if(i%2){const h=4.8+3*lot([i,3,3]);b.pipe(paint('timber',0x8f8a58),[[p[0],y,p[1]],[p[0]+.2,y+h,p[1]]],.09,4,.04);for(let j=0;j<7;j++){const t=j*2.4,v=h*(.62+.055*j),r=1.25-.13*j;b.bar(paint('canvas',0xa9a04e),[p[0],y+v,p[1]],[p[0]+r*cos(t),y+v+.25,p[1]+r*sin(t)],.2,.16)}}}
}

function keep(root:T.Object3D,low:boolean){
 const b=new Body(),x=fx,z=fz,y=swell(x,z)-5,S=paint('stone',0xbda685),D=paint('stone',0xa08a69),L=paint('stone',0xd2bf9d),G=paint('render',0x2b2620),W=(m:T.Material,A:P3,B:P3,C:P3,E:P3,seed:number)=>{
  // Every stretch was raised by other masons: patches of paler and of rusty stone, black under the edge.
  const l=hypot(B[0]-A[0],B[2]-A[2]),h=E[1]-A[1],nu=low?2:max(2,round(l/4.2)),nv=low?2:max(3,round(h/2.6)),P=(u:number,v:number):P3=>{const p=(i:number)=>(A[i]*(1-u)+B[i]*u)*(1-v)+(E[i]*(1-u)+C[i]*u)*v;return [p(0),p(1),p(2)]},tone=(u:number,v:number):P3=>{const t=ripple(u*l*.21+seed,v*h*.3),q=ripple(u*l*.08+seed*3,v*h*.13+7),k=(.72+.46*t)*(v>.99?.66:v<.01?.8:1);return [k*(1+.12*(q-.5)),k,k*(1-.24*(q-.5))]}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i/nu,c=(i+1)/nu,d=j/nv,e=(j+1)/nv,lay:P3=[(B[0]-A[0])/l,0,(B[2]-A[2])/l];b.tri(m,P(a,d),P(c,d),P(c,e),lay,undefined,undefined,undefined,[tone(a,d),tone(c,d),tone(c,e)]);b.tri(m,P(a,d),P(c,e),P(a,e),lay,undefined,undefined,undefined,[tone(a,d),tone(c,e),tone(a,e)])}}
 // Parapet: long blocks with a sloping top, slits for a musket, wider gaps for the guns.
 const crown=(a:P3,c:P3,yaw:number,big:boolean)=>{const l=hypot(c[0]-a[0],c[2]-a[2]),n=max(1,round(l/(big?5.4:3.3))),f=new Face(b,a[0],a[1],a[2],yaw);let u=.2;for(let i=0;i<n;i++){const w=(l/n)*(.72+.12*lot([i,a[0],a[2]])),r=lot([i,a[2],4]),h=1.75+.18*r;b.hue=[.86+.3*r,.85+.29*r,.82+.27*r];f.box(S,u,min(l,u+w),0,h,-1.3,0,'bt');b.quad(L,f.at(u,h,.06),f.at(min(l,u+w),h,.06),f.at(min(l,u+w),h+.34,-1.3),f.at(u,h+.34,-1.3));b.hue=undefined;if(!low)f.box(G,u+w*.45,u+w*.45+.22,.35,1.25,0,.03,'klrtb');u+=l/n}f.box(L,0,l,-.75,-.4,0,.28,'k')}
 const run=(p:[number,number][],h:number[],batter:number,big:boolean,from=0)=>{const n=p.length,out=(i:number):[number,number]=>{const [a,c]=[p[(i+n)%n],p[(i+1)%n]],l=hypot(c[0]-a[0],c[1]-a[1]);return [(a[1]-c[1])/l,(c[0]-a[0])/l]}
  // Both walls of a corner lean on the same foot.
  const foot=(i:number):[number,number]=>{const u=out(i-1),v=out(i%n),q=batter/max(.45,1+u[0]*v[0]+u[1]*v[1]),c=p[i%n];return [c[0]+(u[0]+v[0])*q,c[1]+(u[1]+v[1])*q]}
  for(let i=from;i<n;i++){const [a,c]=[p[i],p[(i+1)%n]],o=out(i),v=y+h[i],A=foot(i),C=foot(i+1);W(S,[A[0],y-12,A[1]],[C[0],y-12,C[1]],[c[0],v,c[1]],[a[0],v,a[1]],i*7.3+batter);crown([a[0],v,a[1]],[c[0],v,c[1]],Math.atan2(o[0],o[1]),big)}}
 // The outer wall: no two sides alike, arrowheads at the corners that look at the bay.
 const ring=([[-2.95,34],[-2.35,37],[-1.75,31],[-1.28,43],[-1.02,33],[-.35,30.5],[-.08,44],[.24,31],[.95,33],[1.2,42],[1.52,30],[2.3,35]] as [number,number][]).map(([a,r])=>[x+r*sin(a),z+r*cos(a)] as [number,number]);run(ring,[6.2,6.2,7.4,7.9,7.9,6.6,8.3,8.3,6.9,7.2,7.2,6.4],2.4,true)
 b.quad(paint('concrete',0xb9a47c),[x-20,y+5.2,z+20],[x+20,y+5.2,z+20],[x+20,y+5.2,z-20],[x-20,y+5.2,z-20])
 // The keep itself with three round towers, one of them higher, where the lookout stood.
 const six=Array.from({length:6},(_,i)=>{const a=(i+.42)*PI/3;return [x+15.5*sin(a),z+15.5*cos(a)] as [number,number]});run(six,[17.4,17.4,16.8,17.4,17.4,17],1.1,false)
 ;[[0,4.9,20.6],[2,4.4,18.8],[4,4.6,23.4]].forEach(([i,r,h],k)=>{const [X,Z]=six[i],n=low?10:26,rows=low?3:8,yy=(v:number)=>y-6+(h+6)*v,R=(v:number)=>r*(1.16-.16*v**.8);for(let j=0;j<rows;j++)for(let q=0;q<n;q++){const P=(a:number,v:number):P3=>[X+R(v)*sin(2*PI*a/n),yy(v),Z+R(v)*cos(2*PI*a/n)],t=(a:number,v:number):P3=>{const g=ripple(((a%n)+n)%n*.7+k*9,v*7);const s=(.70+.5*g)*(v>.98?.7:1);return [s,s*.99,s*.95]},a0=j/rows,a1=(j+1)/rows,N=(a:number):P3=>[sin(2*PI*a/n),.05,cos(2*PI*a/n)];b.tri(S,P(q,a0),P(q+1,a0),P(q+1,a1),[0,1,0],N(q),N(q+1),N(q+1),[t(q,a0),t(q+1,a0),t(q+1,a1)]);b.tri(S,P(q,a0),P(q+1,a1),P(q,a1),[0,1,0],N(q),N(q+1),N(q),[t(q,a0),t(q+1,a1),t(q,a1)])}
  b.turn(L,X,Z,[[r,y+h-.9],[r*1.07,y+h-.7],[r*1.07,y+h-.35],[r*1.01,y+h]],n);b.turn(S,X,Z,[[r*1.01,y+h],[r,y+h+1.7],[r*.8,y+h+1.9],[r*.8,y+h+.2],[0,y+h+.2]],n);for(let q=0;q<9;q++){const a=2*PI*(q+.3)/9,f=new Face(b,X+r*1.005*sin(a),y,Z+r*1.005*cos(a),a);f.box(G,-.17,.17,h*.66,h*.66+1.5,-.1,.1,'k');if(q%3===0)f.box(G,-.32,.32,h*.36,h*.36+1,-.1,.22,'k');f.box(G,-.4,.4,h+.55,h+1.8,-.2,.05,'k')}})
 for(let i=0;i<6;i++){const [a,c]=[six[i],six[(i+1)%6]],l=hypot(c[0]-a[0],c[1]-a[1]),yaw=Math.atan2(-(c[1]-a[1]),c[0]-a[0]),f=new Face(b,a[0],y,a[1],yaw);for(const [t,v,w,h] of [[.32,9.6,.9,1.6],[.6,9.3,.9,1.6],[.47,13.4,.6,1.1],[.72,13.3,.6,1.1],[.24,4.4,.5,1]]){const u=l*(t+.05*lot([i,t,v])),q=1.1*(1-(v+12)/29)+.02;f.box(L,u-w/2-.25,u+w/2+.25,v-.3,v+h+.35,-.4,q+.10,'k');f.box(G,u-w/2,u+w/2,v,v+h,-.4,q+.13,'k')}if(i===5||i===4){creeper(f,l*.05,l*.42,-1,9.5,i*3+2);}}
 // A flag that flies, and a string of small ones for the feast of the saint.
 const [tx,tz]=six[4],m:P3=[tx,y+23,tz];b.pipe(paint('timber',0xf4efe2),[m,[m[0],m[1]+13,m[2]]],.16,5,.09);const n=low?3:9,Q=(u:number,v:number):P3=>[m[0]+6.4*u,m[1]+12.8-4.1*v-.5*u*u+.28*sin(u*8-1)*u,m[2]+.7*sin(u*7)*u];for(let i=0;i<n;i++)for(const [j,c] of [0x25408f,0xf7f5ee,0xc8323a].entries()){const a=(j+i/n)/3,e=(j+(i+1)/n)/3,t=1-.22*sin(a*8-.4);b.hue=[t,t,t];b.leaf(paint('canvas',c),Q(a,1),Q(e,1),Q(e,0),Q(a,0));b.hue=undefined}
 if(!low)for(const [to,h,c] of [[ring[3],10.2,0],[six[0],22.6,2]] as [[number,number],number,number][]){const A:P3=[m[0],m[1]+9,m[2]],B:P3=[to[0],y+h,to[1]],N=22,p=(t:number):P3=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t-5*t*(1-t)*1.6,A[2]+(B[2]-A[2])*t];b.pipe(paint('fibre',0xd8d2c0),Array.from({length:12},(_,i)=>p(i/11)),.03,3);for(let i=1;i<N;i++){const q=p(i/N),e=p((i+.62)/N),r=lot([i,c,4]);b.tri(paint('canvas',[0xc8323a,0xf6f2e4,0x2b62a0,0xe2b23c][(i+c)%4]),q,[(q[0]+e[0])/2+.3*r,q[1]-1.35,(q[2]+e[2])/2+.2],e);b.tri(paint('canvas',[0xc8323a,0xf6f2e4,0x2b62a0,0xe2b23c][(i+c)%4]),q,e,[(q[0]+e[0])/2+.3*r,q[1]-1.35,(q[2]+e[2])/2+.2])}}
 walls(b,low);far(root,b,'Citadel',1,1)
}
export function citadel(root:T.Object3D,k:Work,low:boolean){
 massif(root,ground(),{x0:-250,x1:420,z0:-330,z1:-140,nx:low?90:250,nz:low?28:76,h:hill,name:'Hill of the citadel'});keep(root,low)
 for(let i=0,n=low?5:19;i<n;i++){const p=way(.05+.9*k.r());if(p)k.person(p[0],p[1],p[2],false,k.r()*6)}
}
// What grows there. Pines where the wind lets them, oaks in the hollows, olives in rows on the shelves, scrub everywhere else.
export const growth:(Omit<Plant,'y'>&{up:number})[]=(()=>{
 const out:(Omit<Plant,'y'>&{up:number})[]=[],add=(kind:Plant['kind'],x:number,z:number,h:number,w:number,i:number)=>out.push({kind,x,z,h,w:h*w,yaw:i*2.13,tint:.78+.34*lot([i,x,z]),up:hill(x,z)+1.1})
 for(let i=0;i<760;i++){const a=ahead+(lot([i,1,3])-.5)*4.2,r=24+118*lot([i,2,7])**.8,x=fx+r*sin(a),z=fz+r*cos(a),h=swell(x,z),n=ripple(x*.045+8,z*.045),q=lot([i,4,4]);if(h<1.2||r<49||z>-143)continue
  if(n>.6&&q<.34)add('olive',x,z,8+4.5*q*2.6,1.0,i);else if(q<.075&&r>58)add('pine',x,z,9+7*lot([i,3,3]),.78,i);else if(n<.4&&q<.24&&r>52&&r<100)add('olive',x,z,3.8+1.6*q*4,.95,i);else if(q>.985)add('cypress',x,z,8+5*n,.2,i);else if(q>.42&&n>.24)add('scrub',x,z,1.1+2.3*(q-.42)*(n+.3),1.45,i)}
 return out})()
