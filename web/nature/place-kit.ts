// What the builders of the places share: turned stone, limbs, arches, old
// walls, wheels, hulls and roofs with a lift at the corners. The places
// themselves stand in park.ts and in places-*.ts.
import {Kit,L,lathe,type C,type P} from '../wild-houses'
import {noise} from '../wild-relief'
import {soft} from './wings'

const {sin,cos,PI,abs,hypot,max,min,round,sign}=Math
export const tau=2*PI
export const lime:C=[.52,.445,.315],pale:C=[.60,.55,.44],oak:C=[.30,.205,.115],fresh:C=[.43,.30,.155],grey:C=[.27,.235,.19],white:C=[.66,.65,.60],iron:C=[.035,.036,.038],brick:C=[.33,.125,.070],dark:C=[.10,.070,.045],straw:C=[.47,.335,.120],gold:C=[.56,.40,.11],yew:C=[.030,.062,.018],ivy:C=[.045,.085,.022],moss:C=[.075,.105,.022]
// Height of the ground at a place of the thing itself, against the point it stands on. `water` is the
// height of the river against that point and `wide` half its width there.
export type Lay={k:Kit,low:boolean,q:()=>number,at:(x:number,z:number)=>number,water:number,wide:number}
export type Build=(o:Lay)=>void
// A tree that belongs to the place: its name in public/trees, where it stands and how tall it is.
export type Own=readonly [name:string,x:number,z:number,h:number]
export type Mark={name:string,at:number,side:number,turn?:number,room:number,build:Build,gate?:number,tree?:number,far?:number,tall:number,look?:boolean}
// The same for a course whose fences may move: where in the ride (0 to 1), how far from the line, or which water.
export type Place={name:string,part:number,room:number,build:Build,tall:number,far?:number,turn?:number,
 // How much larger than life it is built. A house at its true size looks like a toy beside a horse at a gallop.
 size?:number,
 // From the line to the middle of the place, in metres, nearest and farthest.
 off?:readonly [number,number],
 // It stands across the ride, this many metres free to each side.
 gate?:number,
 // The one the eye finds on the horizon.
 great?:true,
 // It takes what the others leave, and rough ground will do: each of its parts stands on its own height.
 rough?:true,
 // At the first or the second ford (0 or 1), metres along the river from the ride. `bank` metres beyond the edge, without it in the middle.
 ford?:readonly [which:0|1,along:number],bank?:number,
 // It spans the river, or it stands with its left side to the stream.
 across?:true,flow?:true,
 trees?:readonly Own[]|((wide:number)=>readonly Own[]),
 // A path from here (in the place itself) to the ride.
 path?:readonly [number,number],smoke?:P}
export const turned=(k:Kit,x:number,z:number,rows:readonly (readonly [number,number])[],n:number,l:number,t:C,edge=.62)=>{const from=k.p.length/3;lathe(k,x,z,rows,n,l,t);soft(k,from,edge)}
export const mix3=(a:C,b:C,u:number):C=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u]
export const tone=(t:C,s:number):C=>[t[0]*s,t[1]*s,t[2]*s]
// A part built for itself and then set down, turned and scaled.
export function put(k:Kit,x:number,y:number,z:number,turn:number,size:number,make:(k:Kit)=>void,tip=0){
 const o=new Kit(),c=cos(turn),s=sin(turn),tc=cos(tip),ts=sin(tip);o.far=k.far;make(o)
 for(let i=0;i<o.p.length;i+=3){const f=(a:number[],e:number,m:boolean)=>{const X=a[i]*e,Y0=a[i+1]*e,Z0=a[i+2]*e,Y=Y0*tc-Z0*ts,Z=Y0*ts+Z0*tc;return m?[x+X*c+Z*s,y+Y,z-X*s+Z*c]:[X*c+Z*s,Y,-X*s+Z*c]};k.p.push(...f(o.p,size,true));k.n.push(...f(o.n,1,false))}
 for(const v of o.m)k.m.push(v);for(const v of o.c)k.c.push(v)
}
// A limb in space, thick at one end. It ends in a point or a broken stump.
export function limb(k:Kit,p:readonly P[],r0:number,r1:number,n:number,t:C,rough=.12,l:number=L.boards,both=false){
 const from=k.p.length/3,ring:P[][]=[];let s:P=[1,0,0]
 for(let i=0;i<p.length;i++){
  const a=p[max(0,i-1)],b=p[min(p.length-1,i+1)],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=hypot(...d)||1,x=d.map(v=>v/w),e=s[0]*x[0]+s[1]*x[1]+s[2]*x[2];if(!i&&abs(x[0])>.8)s=[0,0,1]
  const o=i||abs(x[0])<=.8?[s[0]-e*x[0],s[1]-e*x[1],s[2]-e*x[2]]:[-x[2]*x[0],-x[2]*x[1],1-x[2]*x[2]],m=hypot(...o)||1;s=o.map(v=>v/m) as P;const u=[x[1]*s[2]-x[2]*s[1],x[2]*s[0]-x[0]*s[2],x[0]*s[1]-x[1]*s[0]],r=r0+(r1-r0)*i/(p.length-1)
  ring.push(Array.from({length:n+1},(_,j)=>{const a=j/n*tau,q=r*(1+rough*2*(noise(cos(a)*1.7+i*.6+p[0][0],sin(a)*1.7+i*.35)-.5));return [p[i][0]+q*(s[0]*cos(a)+u[0]*sin(a)),p[i][1]+q*(s[1]*cos(a)+u[1]*sin(a)),p[i][2]+q*(s[2]*cos(a)+u[2]*sin(a))] as P}))
 }
 let run=0;for(let i=0;i+1<ring.length;i++){const w=hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1],p[i+1][2]-p[i][2]);for(let j=0;j<n;j++)k.face(ring[i][j],ring[i][j+1],ring[i+1][j+1],ring[i+1][j],l,t,.8+.4*noise(i*1.3,j*.8),[j/n*tau*r0,run]);run+=w}
 const cap=(e:P[],c:P)=>{for(let j=0;j<n;j++){const a=j/n*tau,b=(j+1)/n*tau;k.tri(c,e[j],e[j+1],L.cut,[t[0]*1.7,t[1]*1.6,t[2]*1.4],[0,0],[r1*cos(a),r1*sin(a)],[r1*cos(b),r1*sin(b)])}};cap(ring.at(-1)!,p.at(-1)!);if(both)cap(ring[0],p[0]);soft(k,from,.35)
}
// A round log, sawn at both ends.
export const log=(k:Kit,a:P,b:P,r:number,n:number,t:C=[.20,.145,.095])=>limb(k,[a,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],b],r,r*.92,n,t,.05,L.boards,true)
export const fern=(k:Kit,x:number,y:number,z:number,s:number,t:C,q:()=>number,n=9)=>{for(let i=0;i<n;i++){const a=i/n*tau+q(),r=s*(.7+.5*q()),h=s*(.55+.35*q()),w=s*.17,ca=cos(a),sa=sin(a),p=(u:number,o:number):P=>[x+r*u*ca-o*sa,y+h*sin(u*2.3)*1.1,z+r*u*sa+o*ca];for(let j=0;j<3;j++){const u=j/3,v=(j+1)/3,e=w*sin((u*.9+.1)*PI),f=j===2?.01:w*sin((v*.9+.1)*PI);k.face(p(u,-e),p(u,e),p(v,f),p(v,-f),L.plain,t,.75+.5*q())}}}
// Blades of grass in the joints and at the foot of a wall.
export const blades=(k:Kit,x:number,y:number,z:number,s:number,t:C,q:()=>number,n=7)=>{if(k.far)return;for(let i=0;i<n;i++){const a=q()*tau,b=q()*tau,h=s*(.55+.6*q()),w=.012+.012*s,e=h*.35*q(),X=x+.25*s*(q()-.5),Z=z+.25*s*(q()-.5);k.tri([X-w*cos(b),y,Z-w*sin(b)],[X+w*cos(b),y,Z+w*sin(b)],[X+e*cos(a),y+h,Z+e*sin(a)],L.plain,t,[0,0],[.1,0],[.05,.5],.7+.6*q())}}
// Any four corners, with the scan laid over them in true metres from the outside.
export const panel=(k:Kit,a:P,b:P,c:P,d:P,l:number,t:C,shade=1,flat=false)=>{const e=flat?[a[0],a[2]]:abs(b[0]-a[0])+abs(c[0]-d[0])>abs(b[2]-a[2])+abs(c[2]-d[2])?0:2,u=(p:P)=>flat?[p[0],p[2]]:[p[e as number],p[1]];k.tri(a,b,c,l,t,u(a),u(b),u(c),shade);k.tri(a,c,d,l,t,u(a),u(c),u(d),shade)}
// A wall along x with one round opening. Its top follows a line of its own, so that it may be broken.
export type Arch={x0:number,x1:number,c:number,a:number,spring:number,rise:number,foot:number,top:(x:number)=>number,z:number,d:number,l:number,t:C,ring?:C,n?:number,ends?:boolean,shade?:number}
export function arched(k:Kit,o:Arch){
 const {c,a,spring,rise,foot,top,z,d,l,t}=o,n=o.n??12,f=z+d/2,g=z-d/2,shade=o.shade??1,both=(x0:number,b0:number,x1:number,b1:number)=>{const s=shade*(.86+.28*noise(x0*.7,b0*.5+z));panel(k,[x0,b0,f],[x1,b1,f],[x1,top(x1),f],[x0,top(x0),f],l,t,s);panel(k,[x1,b1,g],[x0,b0,g],[x0,top(x0),g],[x1,top(x1),g],l,t,s);panel(k,[x0,top(x0),f],[x1,top(x1),f],[x1,top(x1),g],[x0,top(x0),g],l,t,1.05,true)}
 const run=(x0:number,x1:number)=>{const m=max(1,round((x1-x0)/1.6));for(let i=0;i<m;i++)both(x0+(x1-x0)*i/m,foot,x0+(x1-x0)*(i+1)/m,foot)};if(c-a>o.x0+.01)run(o.x0,c-a);if(o.x1>c+a+.01)run(c+a,o.x1)
 const p=(i:number,r=1):[number,number]=>{const u=i/n*PI;return [c-a*r*cos(u),spring+(rise+(r-1)*a)*sin(u)]};
 // Under the vault the courses run along it, stone after stone up to the crown.
 for(let i=0;i<n;i++){const [x0,b0]=p(i),[x1,b1]=p(i+1);both(x0,b0,x1,b1);{const w=hypot(x1-x0,b1-b0),q=[[x0,b0,g],[x1,b1,g],[x1,b1,f],[x0,b0,f]] as P[],m=[[g,i*w],[g,i*w+w],[f,i*w+w],[f,i*w]];k.tri(q[0],q[1],q[2],l,t,m[0],m[1],m[2],shade*.62);k.tri(q[0],q[2],q[3],l,t,m[0],m[2],m[3],shade*.62)}
  if(o.ring)for(const e of [f+.05,g-.05]){const [x2,b2]=p(i,1+.48/a),[x3,b3]=p(i+1,1+.48/a),m=.015,q=(x:number,y:number,s:number):P=>[x+(s?-m:m)*(b1-b0?1:1),y,e];k.face(q(x0,b0,0),q(x1,b1,1),q(x3,b3,1),q(x2,b2,0),L.stucco,o.ring,.80+.34*noise(i*3.1,z+7))}}
 for(const e of [-1,1]){const x=c+e*a;panel(k,[x,foot,f],[x,foot,g],[x,spring,g],[x,spring,f],l,t,shade*.66)}
 if(o.ends)for(const x of [o.x0,o.x1])panel(k,[x,foot,f],[x,foot,g],[x,top(x),g],[x,top(x),f],l,t,shade*.9)
}
// A plain length of old wall between two points on the ground, its top uneven, coped or not.
export function oldWall(o:Lay,x0:number,z0:number,x1:number,z1:number,h:(u:number)=>number,d:number,l:number,t:C,cope?:C){
 const {k,at,low}=o,w=hypot(x1-x0,z1-z0),n=max(1,round(w/(low?2.6:1.1))),nx=-(z1-z0)/w*d/2,nz=(x1-x0)/w*d/2,p=(i:number,s:number,top:boolean):P=>{const u=i/n,x=x0+(x1-x0)*u,z=z0+(z1-z0)*u,g=at(x,z);return [x+nx*s,top?g+h(u):g-.6,z+nz*s]}
 for(let i=0;i<n;i++){const s=.84+.3*noise(i*1.3+x0,z0);for(const e of [1,-1])k.face(p(i,e,false),p(i+1,e,false),p(i+1,e,true),p(i,e,true),l,t,s,[w*i/n,0]);k.face(p(i,1,true),p(i+1,1,true),p(i+1,-1,true),p(i,-1,true),l,t,1.05,[w*i/n,0]);if(cope){const a=p(i,0,true),b=p(i+1,0,true);k.beam([a[0],a[1]+.05,a[2]],[b[0],b[1]+.05,b[2]],d+.14,L.stucco,tone(cope,.9+.2*noise(i*2.1,3)),.12)}}
 for(const i of [0,n])k.face(p(i,1,false),p(i,-1,false),p(i,-1,true),p(i,1,true),l,t,.95)
}
// A stone that nobody has dressed: five rings of uneven corners.
export function stone(k:Kit,x:number,y:number,z:number,w:number,h:number,d:number,t:C,seed:number,turn=0,lean=0,n=7){
 const c=cos(turn),s=sin(turn),prof=[1,.99,.93,.80,.46],hs=[-.12,.30,.66,.90,1],ring=prof.map((r,i)=>Array.from({length:n+1},(_,j)=>{const a=j%n/n*tau+.3*sin(seed),e=.80+.42*noise(cos(a)*1.4+seed,sin(a)*1.4+i*.45+seed*.7),X=w/2*r*e*sign(cos(a))*abs(cos(a))**.7+lean*h*hs[i],Z=d/2*r*e*sign(sin(a))*abs(sin(a))**.7,Y=h*(hs[i]+(i>2?.10*(noise(a*1.3+seed,2.2)-.5):0));return [x+X*c+Z*s,y+Y,z-X*s+Z*c] as P}))
 for(let i=0;i+1<ring.length;i++)for(let j=0;j<n;j++)k.face(ring[i][j],ring[i][j+1],ring[i+1][j+1],ring[i+1][j],L.stucco,t,.76+.42*noise(j*1.7+seed,i*1.1),[j*.6+seed,i*h*.25]);const e=ring.at(-1)!,m:P=[0,1,2].map(q=>e.slice(0,n).reduce((v,p)=>v+p[q],0)/n) as P;for(let j=0;j<n;j++)k.tri(e[j],e[j+1],m,L.stucco,t,[0,0],[.4,0],[.2,.3],1.1)
}
// A cart wheel standing in the plane of x and y (or z and y when `cross`), with dished spokes and an iron tyre.
export function wheel(k:Kit,x:number,y:number,z:number,r:number,t:C,o:{spokes?:number,thick?:number,cross?:boolean,low?:boolean,tyre?:C}={}){
 const th=o.thick??.09,m=o.low?12:max(16,round(r*22)),p=(s:number,w:number,d:number):P=>o.cross?[x+d,y+s*sin(w),z+s*cos(w)]:[x+s*cos(w),y+s*sin(w),z+d];for(let i=0;i<m;i++){const a=i/m*tau,b=(i+1)/m*tau;for(const d of [th/2,-th/2])k.face(p(r-.11,a,d),p(r,a,d),p(r,b,d),p(r-.11,b,d),L.boards,t);k.face(p(r+.012,a,th/2+.01),p(r+.012,a,-th/2-.01),p(r+.012,b,-th/2-.01),p(r+.012,b,th/2+.01),L.plain,o.tyre??iron);k.face(p(r-.11,a,-th/2),p(r-.11,a,th/2),p(r-.11,b,th/2),p(r-.11,b,-th/2),L.boards,t,.6)}
 const n=o.spokes??(o.low?8:12);for(let i=0;i<n;i++){const a=i/n*tau;k.beam(p(.10,a,0),p(r-.06,a,0),.062,L.boards,t)}const h=p(0,0,0);k.box(...h,o.cross?.34:.24,.24,o.cross?.24:.34,L.boards,tone(t,.7))
}
export const cask=(k:Kit,x:number,y:number,z:number,r:number,h:number,n:number,t:C=oak)=>{const b=(v:number)=>r*(.84+.16*sin(PI*v)**.8);turned(k,x,z,[0,.2,.5,.8,1].map(v=>[b(v),y+v*h] as [number,number]),n,L.planks,t);for(const v of [.05,.24,.76,.95])turned(k,x,z,[[b(v)+.012,y+v*h-.03],[b(v)+.014,y+v*h+.03]],n,L.plain,iron);for(let i=0;i<n;i++){const a=i/n*tau,c=(i+1)/n*tau,s=r*.83;k.tri([x,y+h-.04,z],[x+s*sin(a),y+h-.04,z+s*cos(a)],[x+s*sin(c),y+h-.04,z+s*cos(c)],L.planks,t,[0,0],[s*sin(a),s*cos(a)],[s*sin(c),s*cos(c)],.9)}}
// A cask on its side, its heads towards the front and the back.
export const lying=(k:Kit,x:number,y:number,z:number,r:number,h:number,n:number,t:C=oak,turn=0)=>put(k,x,y+r,z,turn,1,o=>{const e=new Kit();cask(e,0,-h/2,0,r,h,n,t);for(let i=0;i<e.p.length;i+=3){o.p.push(e.p[i],-e.p[i+2],e.p[i+1]);o.n.push(e.n[i],-e.n[i+2],e.n[i+1])}o.m.push(...e.m);o.c.push(...e.c);for(let i=0;i<n;i++){const a=i/n*tau,b=(i+1)/n*tau,s=r*.83;o.tri([0,0,-h/2+.04],[s*cos(b),s*sin(b),-h/2+.04],[s*cos(a),s*sin(a),-h/2+.04],L.planks,t)}})
// The body of a boat along x. `depth` amidships, `sheer` how much the ends rise.
export function hull(k:Kit,len:number,beam:number,depth:number,sheer:number,out:C,ins:C,rail:C,low:boolean,o:{stern?:number,strakes?:number}={}){
 const n=low?8:16,m=low?4:7,stern=o.stern??0,from=k.p.length/3,q=(i:number,j:number,r:number):P=>{const u=i/n*2-1,full=u<0?max(stern,(1-abs(u)**2.3)**.62):(1-u**2.1)**.70,b=j/m,w=beam/2*full*r*sin(b*PI/2)**.72,y=depth*(b**1.75)+sheer*u*u*(.35+.65*b)+(1-full)*depth*.12*(1-b);return [len/2*u*(.86+.14*b),y+(1-r)*.5*depth*(1-b),w]}
 for(const e of [1,-1])for(let i=0;i<n;i++)for(let j=0;j<m;j++){const s=(r:number,a:number,b:number):P=>{const p=q(a,b,r);return [p[0],p[1],p[2]*e]};const lap=o.strakes?.82+.3*((j%2)):1;k.face(s(1,i,j),s(1,i+1,j),s(1,i+1,j+1),s(1,i,j+1),L.boards,out,lap);k.face(s(.93,i+1,j),s(.93,i,j),s(.93,i,j+1),s(.93,i+1,j+1),L.boards,ins,.85)}soft(k,from,.55)
 for(const e of [1,-1])for(let i=0;i<n;i++){const a=q(i,m,1),b=q(i+1,m,1);k.beam([a[0],a[1]+.02,a[2]*e],[b[0],b[1]+.02,b[2]*e],.075,L.boards,rail,.06)}return (u:number)=>{const i=(u+1)/2*n,a=q(i,m,1);return a}
}
// A roof on four sides with hollow slopes and a lift at the corners, as they build them in Japan.
export function swept(k:Kit,o:{x?:number,z?:number,w:number,d:number,y:number,rise:number,crown:number,lift:number,l:number,t:C,under:C,edge:C,thick?:number,low:boolean}){
 const {w,d,y,rise,crown,lift,l,t}=o,X=o.x??0,Z=o.z??0,th=o.thick??.22,n=o.low?4:10,m=o.low?2:4,from=k.p.length/3
 const p=(s:number,i:number,j:number,dy=0,pull=1):P=>{const u=i/n*2-1,v=j/m,long=s%2?d:w,deep=s%2?w:d,cw=max(.02,crown*min(1,long/min(w,d))+(long>deep?(long-deep)/2:0)),cd=max(.02,crown),a=u*(long/2*pull+(cw-long/2*pull)*v),b=deep/2*pull+(cd-deep/2*pull)*v,h=y+dy+rise*v**1.45+lift*abs(u)**3.2*(1-v)**2.2,c=cos(s*PI/2),e=sin(s*PI/2);return [X+a*c+b*e,h,Z-a*e+b*c]}
 for(let s=0;s<4;s++)for(let i=0;i<n;i++){for(let j=0;j<m;j++)k.face(p(s,i,j,th),p(s,i+1,j,th),p(s,i+1,j+1,th),p(s,i,j+1,th),l,t,1,[i*w/n,j*1.1]);k.face(p(s,i,0),p(s,i+1,0),p(s,i+1,0,th),p(s,i,0,th),L.plain,o.edge)}soft(k,from,.7)
 for(let s=0;s<4;s++){for(let i=0;i<n;i++){const a=p(s,i,0),b=p(s,i+1,0),c=p(s,i+1,0,.10,.55),e=p(s,i,0,.10,.55);k.face(b,a,[e[0],y+.16,e[2]],[c[0],y+.16,c[2]],L.boards,o.under,.6)}
  if(!o.low)for(let i=0;i<=n*2;i++){const a=p(s,i/2,0,-.04,.985),b=p(s,i/2,0,0,.58);k.beam(a,[b[0],y+.10,b[2]],.075,L.boards,o.under)}
  // The ridge that runs down every corner.
  for(let j=0;j<m;j++)k.beam(p(s,n,j,th+.06),p(s,n,j+1,th+.06),.20,L.plain,tone(t,.62),.16)}
}
