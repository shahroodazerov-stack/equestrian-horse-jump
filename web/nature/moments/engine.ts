// A black mixed traffic engine with six coupled wheels, as they were built by the hundred between 1937 and 1950, its
// tender and seven coaches in crimson and cream. No number and no crest: it belongs to nobody.
// One mesh and one call for the whole train. Every corner knows its vehicle, and what turns or slides knows how: the
// wheels go round as far as the train has run, and the rods hang on the pins of the wheels.
// Metres: x forward, y up from the rail, z to the right of the driver.
import * as T from 'three'
import {rand} from '../../mesh'

type C=readonly [number,number,number]
type V3=readonly [number,number,number]
const {sin,cos,PI,abs,hypot,max,min,round,sqrt}=Math,tau=2*PI
const black:C=[.0175,.0185,.0205],band:C=[.075,.078,.082],line:C=[.30,.028,.018],soot:C=[.022,.021,.020],steel:C=[.50,.49,.46],oily:C=[.075,.070,.064],buffer:C=[.36,.030,.022],brass:C=[.42,.27,.09],coal:C=[.012,.012,.013],glass:C=[.030,.036,.040],crimson:C=[.215,.016,.018],cream:C=[.60,.49,.285],lid:C=[.105,.108,.112],under:C=[.022,.021,.020],lamp:C=[.60,.58,.52],board:C=[.12,.075,.04]
// Driving wheels, bogie wheels, wheels of the tender and of the coaches; the throw of the crank and the two rods.
const R=.914,bogie=.50,small=.62,car=.457,crank=.33,drivers=[2.13,0,-2.44],cylinder={x:5.05,y:1.02,z:1.02},rod=3.05
export const chimney:V3=[5.72,4.02,0],whistle:V3=[-2.7,3.9,.25]
// Where the middle of each vehicle runs behind the driving axle, and how far apart its bogies are.
export const vehicles:readonly {back:number,base:number}[]=[{back:-1.0,base:6.6},{back:9.35,base:4.2},...Array.from({length:7},(_,i)=>({back:22.75+i*18.35,base:12.4}))]
export const length=22.75+6*18.35+9

class Build{
 p:number[]=[];n:number[]=[];c:number[]=[];kin:number[]=[];skin:number[]=[];car=0;kind=0;ax=0;ay=0;rough=.45;what=0
 v(a:V3,n:V3,c:C,s=1){this.p.push(...a);this.n.push(...n);this.c.push(c[0]*s,c[1]*s,c[2]*s);this.kin.push(this.car,this.kind,this.ax,this.ay);this.skin.push(this.rough,this.what)}
 quad(a:V3,b:V3,c:V3,d:V3,t:C,s=1,n?:readonly V3[]){
  const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],m=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=hypot(m[0],m[1],m[2])||1,f:V3=[m[0]/l,m[1]/l,m[2]/l],N=n??[f,f,f,f]
  this.v(a,N[0],t,s);this.v(b,N[1],t,s);this.v(c,N[2],t,s);this.v(a,N[0],t,s);this.v(c,N[2],t,s);this.v(d,N[3],t,s)
 }
 tri(a:V3,b:V3,c:V3,t:C,s=1){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],m=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=hypot(m[0],m[1],m[2])||1,f:V3=[m[0]/l,m[1]/l,m[2]/l];this.v(a,f,t,s);this.v(b,f,t,s);this.v(c,f,t,s)}
 box(x0:number,x1:number,y0:number,y1:number,z0:number,z1:number,t:C,o:{s?:number,no?:string}={}){
  const s=o.s??1,no=o.no??''
  if(!no.includes('R'))this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],t,s);if(!no.includes('L'))this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],t,s)
  if(!no.includes('T'))this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],t,s);if(!no.includes('B'))this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],t,s*.5)
  if(!no.includes('F'))this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],t,s);if(!no.includes('A'))this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],t,s)
 }
 // Turned round an axis along x (a boiler) or up (a chimney, a dome). Rows: place along the axis, radius.
 turned(rows:readonly (readonly [number,number])[],at:V3,n:number,t:C,up=false,o:{a0?:number,a1?:number,hard?:boolean,tones?:readonly C[]}={}){
  const a0=o.a0??0,a1=o.a1??tau,q=(i:number,j:number):V3=>{const a=a0+(a1-a0)*j/n,[u,r]=rows[i];return up?[at[0]+r*cos(a),at[1]+u,at[2]-r*sin(a)]:[at[0]+u,at[1]+r*sin(a),at[2]+r*cos(a)]}
  for(let i=0;i+1<rows.length;i++){const du=rows[i+1][0]-rows[i][0],dr=rows[i+1][1]-rows[i][1],l=hypot(du,dr)||1,m=(j:number):V3=>{const a=a0+(a1-a0)*j/n,e=du/l,f=-dr/l;return up?[e*cos(a),f,-e*sin(a)]:[f,e*sin(a),e*cos(a)]}
   // Neighbouring rings share their light where the bend between them is soft.
   const mix=(k:number,j:number):V3=>{const other=k===i?i-1:i+1;if(other<0||other+1>=rows.length+(k===i?1:0)||!rows[other]||!rows[other+1])return m(j);const eu=rows[other+1][0]-rows[other][0],er=rows[other+1][1]-rows[other][1],el=hypot(eu,er)||1;if((du*eu+dr*er)/(l*el)<.80)return m(j);const a=a0+(a1-a0)*j/n,e0=du/l+eu/el,f0=-(dr/l+er/el),z=hypot(e0,f0);return up?[e0/z*cos(a),f0/z,-e0/z*sin(a)]:[f0/z,e0/z*sin(a),e0/z*cos(a)]}
   const tone=o.tones?.[i]??t;for(let j=0;j<n;j++)if(up)this.quad(q(i,j),q(i,j+1),q(i+1,j+1),q(i+1,j),tone,1,[mix(i,j),mix(i,j+1),mix(i+1,j+1),mix(i+1,j)]);else this.quad(q(i,j+1),q(i,j),q(i+1,j),q(i+1,j+1),tone,1,[mix(i,j+1),mix(i,j),mix(i+1,j),mix(i+1,j+1)])}
 }
 beam(a:V3,b:V3,w:number,t:C,h=w){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(d[0],d[1],d[2])||1,x=[d[0]/l,d[1]/l,d[2]/l],flat=hypot(x[0],x[2]),s=flat>.01?[-x[2]/flat,0,x[0]/flat]:[0,0,1],u=[s[1]*x[2]-s[2]*x[1],s[2]*x[0]-s[0]*x[2],s[0]*x[1]-s[1]*x[0]],q=(e:V3,i:number,j:number):V3=>[e[0]+s[0]*i*w/2+u[0]*j*h/2,e[1]+s[1]*i*w/2+u[1]*j*h/2,e[2]+s[2]*i*w/2+u[2]*j*h/2]
  for(const [i0,j0,i1,j1] of [[1,-1,1,1],[-1,1,-1,-1],[1,1,-1,1],[-1,-1,1,-1]])this.quad(q(a,i1,j1),q(b,i1,j1),q(b,i0,j0),q(a,i0,j0),t)}
 // A wheel that turns. Its face looks to `side`.
 wheel(x:number,r:number,side:number,z:number,spokes:number,n:number,low:boolean,weight=0){
  this.kind=1;this.ax=x;this.ay=r;const at=(rr:number,a:number,zz:number):V3=>[x+rr*cos(a),r+rr*sin(a),side*zz],q=(a:V3,b:V3,c:V3,d:V3,t:C,s=1)=>side>0?this.quad(a,b,c,d,t,s):this.quad(b,a,d,c,t,s)
  this.rough=.38;for(let i=0;i<n;i++){const a=i/n*tau,b=(i+1)/n*tau;q(at(r-.075,a,z),at(r,a,z),at(r,b,z),at(r-.075,b,z),steel,.75);q(at(r,a,z),at(r,a,z-.13),at(r,b,z-.13),at(r,b,z),steel,.8);q(at(r-.17,a,z-.02),at(r-.075,a,z-.02),at(r-.075,b,z-.02),at(r-.17,b,z-.02),black,1.2);q(at(r-.17,b,z-.02),at(r-.17,b,z-.12),at(r-.17,a,z-.12),at(r-.17,a,z-.02),black)}
  if(!spokes||low){for(let i=0;i<n;i++){const a=i/n*tau,b=(i+1)/n*tau;const c=at(0,0,z-.06),d=at(r-.16,a,z-.06),e=at(r-.16,b,z-.06);if(side>0)this.tri(c,d,e,black,.9);else this.tri(c,e,d,black,.9)}}
  else for(let i=0;i<spokes;i++){const a=(i+.5)/spokes*tau,h=.032,k=.024,s=(rr:number,o:number,zz:number):V3=>[x+rr*cos(a)-o*sin(a),r+rr*sin(a)+o*cos(a),side*zz];q(s(.12,-h,z-.02),s(r-.15,-k,z-.03),s(r-.15,k,z-.03),s(.12,h,z-.02),black,1.35);q(s(.12,h,z-.02),s(r-.15,k,z-.03),s(r-.15,k,z-.09),s(.12,h,z-.09),black);q(s(.12,-h,z-.09),s(r-.15,-k,z-.09),s(r-.15,-k,z-.03),s(.12,-h,z-.02),black)}
  for(let i=0;i<10;i++){const a=i/10*tau,b=(i+1)/10*tau,c=at(0,0,z+.03),d=at(.16,a,z+.03),e=at(.16,b,z+.03);if(side>0)this.tri(c,d,e,oily);else this.tri(c,e,d,oily);q(at(.16,a,z+.03),at(.16,a,z-.1),at(.16,b,z-.1),at(.16,b,z+.03),black)}
  // The weight that balances the rods lies opposite the pin, which is a quarter turn ahead on the other side.
  if(weight){const m=PI+(side>0?0:PI/2);for(let i=0;i<8;i++){const a=m+(i/8-.5)*weight,b=m+((i+1)/8-.5)*weight;q(at(r-.42,a,z),at(r-.16,a,z),at(r-.16,b,z),at(r-.42,b,z),black,1.5)}}
  this.kind=0;this.rough=.45
 }
}
function engine(b:Build,low:boolean){
 const n=low?14:36,m=low?8:18,axis=2.72;b.car=0;b.rough=.40
 // Boiler, smokebox and firebox. The bands of the lagging catch the light.
 b.turned([[-.75,.86],[1.2,.855],[4.75,.765]],[0,axis,0],n,black);for(const x of [.1,1.05,2.0,2.95,3.9]){const r=.862-.027*(x+.75)*Number(x>1.2)*.95;b.turned([[x-.03,r],[x-.03,r+.012],[x+.03,r+.011],[x+.03,r-.002]],[0,axis,0],n,band,false)}
 b.rough=.62;b.turned([[4.75,.765],[4.75,.80],[6.52,.80],[6.55,.785]],[0,axis,0],n,soot);b.turned([[6.55,.785],[6.56,.70],[6.60,.66],[6.70,.45],[6.75,.20],[6.76,0]],[0,axis,0],n,soot);b.rough=.35
 b.turned([[6.74,.07],[6.86,.06],[6.87,0]],[0,axis,0],10,steel);b.beam([6.84,axis,0],[6.84,axis-.30,.16],.035,steel);b.beam([6.86,axis,0],[6.86,axis+.12,.28],.035,steel);for(const y of [-.33,.33])b.beam([6.71,axis+y,-.72],[6.71,axis+y,.40],.05,steel);b.turned([[6.56,.735],[6.585,.735],[6.585,.70]],[0,axis,0],n,steel,false)
 b.rough=.42
 {// The firebox has a flat top and square shoulders.
  const s=(x:number):V3[]=>{const w=.90,u=x<-2?1:1;return [[x,1.15,w*.88],[x,2.35,w],[x,3.30,w*.93],[x,3.52,w*.72*u],[x,3.565,0],[x,3.52,-w*.72*u],[x,3.30,-w*.93],[x,2.35,-w],[x,1.15,-w*.88]]},A=s(-.75),B=s(-3.35),nn:V3[]=[[0,.05,1],[0,.05,1],[0,.45,.89],[0,.9,.43],[0,1,0],[0,.9,-.43],[0,.45,-.89],[0,.05,-1],[0,.05,-1]]
  for(let i=0;i<8;i++)b.quad(B[i],A[i],A[i+1],B[i+1],black,1,[nn[i],nn[i],nn[i+1],nn[i+1]]);for(let i=0;i<8;i++)b.tri([-.75,2.4,0],A[i+1],A[i],black,1.1);for(const x of [-1.6,-2.5])for(let i=1;i<7;i++){const p=s(x)[i],q=s(x)[i+1];b.beam([x,p[1],p[2]*1.008],[x,q[1],q[2]*1.008],.05,black,.03)}
 }
 // Chimney, dome, whistle, safety valves.
 b.rough=.55;b.turned([[0,.44],[.03,.34],[.12,.27],[.36,.255],[.44,.30],[.50,.305],[.52,.27],[.52,.20],[.30,.18]],[5.72,3.44,0],m,soot,true);b.rough=.38
 b.turned([[0,.62],[.03,.47],[.12,.40],[.30,.385],[.42,.33],[.50,.20],[.53,0]],[1.75,3.46,0],m,black,true);b.turned([[0,.34],[.05,.24],[.18,.22],[.24,.10],[.25,0]],[3.55,3.42,0],m,black,true)
 for(const z of [-.13,.13])b.turned([[0,.085],[.26,.075],[.28,.03],[.34,.03]],[-2.25,3.54,z],8,brass,true);b.turned([[0,.03],[.16,.03],[.17,.055],[.30,.055],[.32,0]],[-2.75,3.56,.30],8,brass,true)
 // Running boards, high over the wheels, with their valance, and the steps down in front.
 b.rough=.5;for(const e of [-1,1]){const z0=.72*e,z1=1.32*e,lo=min(z0,z1),hi=max(z0,z1);b.box(-3.3,3.75,1.93,1.975,lo,hi,black,{s:1.25});b.quad([-3.3,1.80,z1],[3.75,1.80,z1],[3.75,1.93,z1],[-3.3,1.93,z1],black);b.box(4.35,7.25,1.28,1.32,lo,hi,black,{s:1.25});for(const [x0,x1,y] of [[-3.3,3.75,1.945],[4.35,7.25,1.30],[-5.1,-3.35,1.36],[-5.1,-3.35,2.46]] as const)b.box(x0,x1,y-.012,y+.012,e>0?1.318:-1.328,e>0?1.328:-1.318,line);b.box(3.75,4.35,1.30,1.95,z1>0?z1-.03:z1,z1>0?z1:z1+.03,black);b.quad([3.75,1.975,lo],[3.75,1.975,hi],[4.35,1.32,hi],[4.35,1.32,lo],black,1.2)
  // Handrail, pipes and the ejector along the boiler.
  b.rough=.30;b.beam([-.6,3.20,.80*e],[5.0,3.20,.76*e],.045,steel);b.beam([5.0,3.2,.76*e],[6.4,3.2,.68*e],.045,steel);for(const x of [.2,1.6,3.0,4.4])b.beam([x,3.20,.74*e],[x,3.20,.82*e],.05,steel);b.rough=.5;b.beam([-3.2,2.55,.93*e],[4.8,2.52,.84*e],e>0?.085:.05,black);b.beam([4.6,2.2,.70*e],[4.9,1.5,.95*e],.18,black)}
 // Cab: sides with two windows, a roof that is round, the fire inside.
 b.rough=.40;for(const e of [-1,1]){const z=1.32*e,side=(x0:number,x1:number,y0:number,y1:number,c:C=black,o=0)=>{const Z=z+o*e;if(e>0)b.quad([x0,y0,Z],[x1,y0,Z],[x1,y1,Z],[x0,y1,Z],c);else b.quad([x1,y0,Z],[x0,y0,Z],[x0,y1,Z],[x1,y1,Z],c)};side(-5.15,-3.30,1.30,2.52);side(-5.15,-3.30,3.12,3.32);for(const [x0,x1] of [[-3.45,-3.30],[-4.22,-4.12],[-5.15,-4.88]])side(x0,x1,2.52,3.12);b.what=1;side(-4.12,-3.45,2.52,3.12,glass,-.03);b.what=0;b.beam([-5.2,1.35,z],[-5.2,2.75,z],.035,steel);for(const y of [.42,.78])b.box(-5.05,-4.55,y,y+.04,e>0?1.05:-1.32,e>0?1.32:-1.05,black);b.box(-4.98,-4.92,.42,1.3,e>0?1.25:-1.29,e>0?1.29:-1.25,black)}
 b.quad([-3.3,1.3,1.32],[-3.3,1.3,-1.32],[-3.3,3.55,-1.32],[-3.3,3.55,1.32],black);b.what=2;b.quad([-3.34,1.9,-.45],[-3.34,1.9,.45],[-3.34,2.5,.45],[-3.34,2.5,-.45],[.5,.17,.04]);b.what=0
 {const roof=(i:number,x:number):V3=>{const a=(i/10-.5)*1.9;return [x,3.30+.62*(cos(a)-cos(.95))/(1-cos(.95)),1.36*sin(a)/sin(.95)]};b.rough=.7;for(let i=0;i<10;i++){const a=(i/10-.5)*1.4,c=((i+1)/10-.5)*1.4;b.quad(roof(i,-5.45),roof(i+1,-5.45),roof(i+1,-3.25),roof(i,-3.25),soot,1.3,[[0,cos(a),sin(a)],[0,cos(c),sin(c)],[0,cos(c),sin(c)],[0,cos(a),sin(a)]]);b.tri([-3.29,3.3,0],roof(i+1,-3.29),roof(i,-3.29),black)}b.rough=.45}
 // Frames, buffer beam in red, buffers, lamps, coupling, a deep shade between the frames.
 b.box(-5.3,7.15,.62,1.30,-.62,.62,under,{s:.8});b.box(7.15,7.28,.92,1.36,-1.28,1.28,buffer);b.box(6.4,7.2,1.3,1.62,-.55,.55,under);for(const e of [-1,1]){b.rough=.35;b.turned([[7.28,.13],[7.60,.11],[7.60,.07],[7.70,.07]],[0,1.07,.87*e],10,black);b.turned([[7.70,.05],[7.70,.24],[7.74,.235],[7.76,0]],[0,1.07,.87*e],14,steel);b.rough=.5;b.box(7.10,7.27,1.36,1.62,.86*e-.09,.86*e+.09,lamp);b.box(6.2,6.6,.25,.92,1.18*e-.03,1.18*e+.03,black)}b.beam([7.3,1.02,0],[7.34,.62,0],.09,oily)
 // Bogie.
 b.box(3.55,6.15,.42,.80,-.92,-.80,under,{s:1.6});b.box(3.55,6.15,.42,.80,.80,.92,under,{s:1.6});for(const x of [3.86,5.84])for(const e of [-1,1])b.wheel(x,bogie,e,.79,low?0:10,low?10:18,low)
 for(const x of drivers)for(const e of [-1,1])b.wheel(x,R,e,.80,16,low?14:32,low,x===0?1.5:.95)
 // Cylinders with their covers, valve chests, slide bars.
 for(const e of [-1,1]){const z=cylinder.z*e+.10*e;b.rough=.42;b.turned([[4.55,0],[4.55,.34],[4.60,.36],[5.55,.36],[5.60,.33],[5.62,.12],[5.68,.10],[5.68,0]],[0,cylinder.y,z],low?10:20,black);b.turned([[4.45,0],[4.45,.17],[5.75,.17],[5.75,0]],[0,cylinder.y+.52,z-.02*e],12,black);b.box(4.60,5.55,1.05,1.75,e>0?.62:-1.10,e>0?1.10:-.62,black);b.rough=.28;b.box(3.15,4.55,cylinder.y+.15,cylinder.y+.21,z-.05,z+.05,steel);b.box(3.15,4.55,cylinder.y-.21,cylinder.y-.15,z-.05,z+.05,steel);b.box(3.02,3.16,cylinder.y-.35,1.8,z-.08,z+.08,black)
  // The rods. Coupling rods go round with the pins, the connecting rod swings, the crosshead slides.
  b.kind=2;b.ax=e;b.rough=.22;const zr=.93*e,bar=(x0:number,x1:number,w:number)=>b.box(x0,x1,R-w/2,R+w/2,zr-.028,zr+.028,steel);bar(drivers[2],drivers[1],.115);bar(drivers[1],drivers[0],.115);for(const x of drivers){b.turned([[-.05,0],[-.05,.125],[.05,.125],[.05,0]].map(([u,r])=>[u,r] as [number,number]),[x,R,zr],8,steel);const f=(a:number,r:number):V3=>[x+r*cos(a),R+r*sin(a),zr+.05*e];for(let i=0;i<10;i++){const p=i/10*tau,q=(i+1)/10*tau;if(e>0)b.tri([x,R,zr+.05*e],f(p,.13),f(q,.13),steel);else b.tri([x,R,zr+.05*e],f(q,.13),f(p,.13),steel)}}
  b.kind=3;const zc=1.04*e;b.quad(...((e>0?[[0,-.09,zc+.03],[1,-.055,zc+.03],[1,.055,zc+.03],[0,.09,zc+.03]]:[[0,.09,zc-.03],[1,.055,zc-.03],[1,-.055,zc-.03],[0,-.09,zc-.03]]) as [V3,V3,V3,V3]),steel);for(const w of [-1,1])b.quad(...((w>0?[[0,.09,zc+.03],[1,.055,zc+.03],[1,.055,zc-.03],[0,.09,zc-.03]]:[[0,-.09,zc-.03],[1,-.055,zc-.03],[1,-.055,zc+.03],[0,-.09,zc+.03]]) as [V3,V3,V3,V3]),steel,w>0?1.1:.6)
  b.kind=4;b.box(-.17,.17,-.16,.16,z-.09,z+.09,oily,{s:1.6});b.box(.1,1.75,-.035,.035,z-.035,z+.035,steel);b.kind=0;b.ax=0
  // The gear that moves the valve, as a hint.
  b.beam([0,R+.28,1.12*e],[2.1,1.62,1.12*e],.05,steel);b.beam([2.1,1.25,1.12*e],[2.1,1.86,1.12*e],.07,oily);b.beam([2.1,1.58,1.12*e],[4.5,cylinder.y+.52,1.12*e],.04,steel);b.rough=.45}
}
function tender(b:Build,low:boolean){
 b.car=1;const X=(x:number)=>x;b.rough=.42;const top=3.05,w=1.32
 // Sides that turn in at the top, a heap of coal in front, the water behind.
 for(const e of [-1,1]){const q=(a:V3,c:V3,d:V3,f:V3,s=1,n?:V3[])=>e>0?b.quad(a,c,d,f,black,s,n):b.quad(c,a,f,d,black,s,n&&[n[1],n[0],n[3],n[2]]);q([-3.25,1.32,w*e],[3.0,1.32,w*e],[3.0,2.62,w*e],[-3.25,2.62,w*e],1,[[0,0,e],[0,0,e],[0,.12,e],[0,.12,e]]);q([-3.25,2.62,w*e],[3.0,2.62,w*e],[3.0,top,1.02*e],[-3.25,top,1.02*e],1,[[0,.12,e],[0,.12,e],[0,.7,.7*e],[0,.7,.7*e]]);b.beam([3.05,1.4,w*e],[3.05,2.9,w*e],.035,steel);b.box(-3.3,3.1,.55,1.02,e>0?.96:-1.04,e>0?1.04:-.96,under,{s:1.4});for(const x of [2.1,0,-2.1]){b.box(x-.16,x+.16,.44,.86,e>0?1.04:-1.18,e>0?1.18:-1.04,black,{s:1.3});b.beam([x-.55,.98,1.10*e],[x+.55,.98,1.10*e],.10,black,.12);b.wheel(X(x),small,e,.79,low?0:12,low?10:20,low)}}
 b.quad([-3.25,1.32,-w],[-3.25,1.32,w],[-3.25,2.8,w*.95],[-3.25,2.8,-w*.95],black);b.box(-3.25,-.7,2.72,2.86,-1.15,1.15,black);b.turned([[0,.30],[.18,.28],[.20,0]],[-2.3,2.86,0],12,black,true);b.box(-3.35,3.1,1.02,1.32,-1.30,1.30,black,{s:.9});b.box(-3.45,-3.33,.92,1.32,-1.28,1.28,buffer,{s:.5})
 const q=rand(77);for(let i=0;i<(low?14:64);i++){const x=-.6+3.3*q(),z=(q()*2-1)*.95,h=2.55+.62*(1-z*z)*(.7+.3*q())*(x>2.2?.6:1),s=.14+.20*q(),t=.7+1.2*q();b.rough=.35+.4*q();const p=(a:number,c:number,d:number):V3=>[x+s*a*(.7+.6*q()),h+s*c,z+s*d*(.7+.6*q())],o=[p(-1,-1,-1),p(1,-1,-1),p(1,-1,1),p(-1,-1,1)],r=p(.2,1,.1);for(let j=0;j<4;j++)b.tri(o[(j+1)%4],o[j],r,coal,t)}
}
// Fifty-seven feet of a coach that was new after the war. The windows are set in, one compartment in three has its lamp
// on, and somebody sits there.
function coach(b:Build,i:number,low:boolean){
 b.car=i+2;const l=8.72,w=1.385,q=rand(300+i*17),z=(y:number)=>w-.055*((y-2.0)/1.0)**2*Number(y>2)-.05*Math.max(0,1.55-y),brake=i===0||i===6
 const levels:[number,number,C][]=[[1.12,1.98,crimson],[1.98,2.10,cream],[2.10,2.92,cream],[2.92,3.12,cream],[3.12,3.20,crimson]],bays=low?7:15,win=[2.12,2.88]
 for(const e of [-1,1]){
  const Q=(x0:number,x1:number,y0:number,y1:number,c:C,o=0,s=1,cz0=z(y0),cz1=z(y1))=>{const a:V3=[x0,y0,(cz0+o)*e],d:V3=[x1,y0,(cz0+o)*e],f:V3=[x1,y1,(cz1+o)*e],g:V3=[x0,y1,(cz1+o)*e],N=(y:number):V3=>{const t=(y-2)*.13;return [0,t,e]};if(e>0)b.quad(a,d,f,g,c,s,[N(y0),N(y0),N(y1),N(y1)]);else b.quad(d,a,g,f,c,s,[N(y0),N(y0),N(y1),N(y1)])}
  b.rough=.27;for(const [y0,y1,c] of levels)if(y0!==2.10)Q(-l,l,y0,y1,c);Q(-l,l,1.965,1.985,[.30,.21,.06],.004)
  let x=-l+.30;for(let j=0;j<bays;j++){const wide=(2*l-.6)/bays,door=j===0||j===bays-1||j===(bays>>1),guard=brake&&(i?j<bays*.4:j>bays*.6),g=door?.30:guard?.42:.10,a=x+g*wide*1.0,c=x+wide-g*wide,lit=q()<(guard?.1:.36);
   Q(j?x:-l,a,2.10,2.92,cream);Q(c,j===bays-1?l:x+wide,2.10,2.92,cream);Q(a,c,2.10,win[0],cream);Q(a,c,win[1],2.92,cream)
   b.what=1;b.rough=.06;Q(a,c,win[0],win[1],lit?[.95,.48,.16]:glass,-.045);b.what=0
   if(!low){b.rough=.4;Q(a,c,win[1]-.03,win[1],[.05,.05,.05],-.02);Q(a,c,win[1]-.26,win[1]-.235,[.30,.29,.27],-.03);
    // Heads and shoulders against the light, or a paler face behind the glass.
    if(q()<.52&&!guard)for(let h=0;h<(q()<.4?2:1);h++){const m=a+(c-a)*(.25+.5*q()),r=.105,y=win[0]+.21+.05*q(),t:C=lit?[.10,.05,.03]:[.15,.10,.075];for(let k=0;k<6;k++){const u=k/6*tau,v=(k+1)/6*tau,zz=(z(2.4)-.035)*e,p=(u:number):V3=>[m+r*.8*cos(u),y+r*sin(u),zz];if(e>0)b.tri([m,y,zz],p(u),p(v),t);else b.tri([m,y,zz],p(v),p(u),t)}Q(m-.19,m+.19,win[0],win[0]+.12,q()<.5?[.05,.05,.07]:[.12,.09,.06],-.032)}
    if(door){b.rough=.3;Q(a-.10,a-.085,1.2,3.0,[.02,.01,.01],.003);Q(c+.085,c+.10,1.2,3.0,[.02,.01,.01],.003);Q(c+.02,c+.12,1.90,1.93,brass,.03)}b.rough=.27}
   x+=wide}
  // Underframe, battery boxes, footboards and bogies.
  b.rough=.8;Q(-l,l,.98,1.12,under,-.06);b.box(-1.8,.4,.48,.98,e>0?.75:-1.15,e>0?1.15:-.75,under,{s:1.4});b.box(1.2,2.2,.55,.98,e>0?.8:-1.1,e>0?1.1:-.8,under,{s:1.6});if(!low)b.beam([-5,.98,.95*e],[-1.5,.45,.95*e],.05,under);if(!low)b.beam([5,.98,.95*e],[2.5,.45,.95*e],.05,under);b.beam([-1.5,.45,.95*e],[2.5,.45,.95*e],.05,under)
  for(const c of [-6.2,6.2]){b.box(c-1.75,c+1.75,.50,.72,e>0?.98:-1.08,e>0?1.08:-.98,under,{s:1.8});b.box(c-.42,c+.42,.30,.62,e>0?.96:-1.12,e>0?1.12:-.96,under,{s:1.6});for(const d of [-1.22,1.22]){b.box(c+d-.13,c+d+.13,.32,.62,e>0?1.06:-1.18,e>0?1.18:-1.06,under,{s:2});b.wheel(c+d,car,e,.79,0,low?8:14,low);b.rough=.8}}
 }
 // Roof, round and dull, with its ventilators, and the ends with their bellows.
 const m=low?6:12,ring=(k:number,x:number):V3=>{const a=(k/m-.5)*PI;return [x,3.20+.62*cos(a)**.82,z(3.2)*sin(a)]};b.rough=.75;for(let k=0;k<m;k++){const N=(k:number):V3=>{const a=(k/m-.5)*PI*.86;return [0,cos(a),sin(a)]};b.quad(ring(k,-l),ring(k+1,-l),ring(k+1,l),ring(k,l),lid,.8+.3*q(),[N(k),N(k+1),N(k+1),N(k)]);for(const x of [-l,l]){if(x>0)b.tri([x,3.1,0],ring(k,x),ring(k+1,x),soot);else b.tri([x,3.1,0],ring(k+1,x),ring(k,x),soot)}}
 if(!low)for(let k=0;k<8;k++)b.box(-7.4+k*2.1,-7.15+k*2.1,3.74,3.90,k%2?.12:-.36,k%2?.36:-.12,lid,{s:.8});for(const x of [-l,l]){if(x>0)b.quad([x,1.0,1.36],[x,1.0,-1.36],[x,3.25,-1.36],[x,3.25,1.36],soot,1.2);else b.quad([x,1.0,-1.36],[x,1.0,1.36],[x,3.25,1.36],[x,3.25,-1.36],soot,1.2)}
 b.box(-l-.42,-l,1.15,3.35,-.62,.62,soot,{s:.6});b.box(-l,l,.95,1.05,-1.2,1.2,under,{s:.5});void board;void round;void abs;void sqrt
}
export type Train={mesh:T.Mesh,cars:T.Matrix4[],run:T.IUniform<number>,glow:T.IUniform<number>,triangles:number}
export function train(low:boolean):Train{
 const b=new Build();engine(b,low);tender(b,low);const n=low?5:7;for(let i=0;i<n;i++)coach(b,low&&i===4?6:i,low);if(low)for(let i=0;i<b.kin.length;i+=4)if(b.kin[i]===8)b.kin[i]=6
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));g.setAttribute('kin',new T.Float32BufferAttribute(b.kin,4));g.setAttribute('skin',new T.Float32BufferAttribute(b.skin,2))
 const cars=Array.from({length:2+n},()=>new T.Matrix4()),run={value:0},glow={value:1},uniforms={cars:{value:cars},run,glow}
 const move=`attribute vec4 kin;uniform mat4 cars[${2+n}];uniform float run;
  // Where the pin of the wheels stands: on the right side as run says, on the left a quarter turn ahead.
  vec2 pin_(float side){float a=-run/${R}+(side>0.?0.:1.5707963);return ${crank}*vec2(cos(a),sin(a));}
  float slide_(vec2 p){float y=p.y+${(R-cylinder.y).toFixed(4)};return p.x+sqrt(${(rod*rod).toFixed(4)}-y*y);}
  void moved(inout vec3 p,inout vec3 n){int k=int(kin.y+.5);if(k==0)return;
   if(k==1){float a=-run/kin.w,c=cos(a),s=sin(a);vec2 q=p.xy-kin.zw;p.xy=kin.zw+vec2(q.x*c-q.y*s,q.x*s+q.y*c);n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c);return;}
   if(k==2){p.xy+=pin_(kin.z);return;}
   vec2 a=pin_(kin.z);float x=slide_(a);if(k==4){p.x+=x;p.y+=${cylinder.y.toFixed(3)};return;}
   vec2 A=vec2(a.x,a.y+${R}),B=vec2(x,${cylinder.y.toFixed(3)}),d=normalize(B-A);p.xy=mix(A,B,p.x)+vec2(-d.y,d.x)*p.y;}\n`
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:0});mat.onBeforeCompile=s=>{Object.assign(s.uniforms,uniforms)
  s.vertexShader='attribute vec2 skin;varying vec2 skin_;varying vec3 own_;varying float gone_;\n'+move+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=normal,moved_=position;moved(moved_,objectNormal);own_=moved_;gone_=kin.x;mat4 car_=cars[int(kin.x+.5)];objectNormal=mat3(car_)*objectNormal;skin_=skin;').replace('#include <begin_vertex>','vec3 transformed=(car_*vec4(moved_,1.)).xyz;')
  s.fragmentShader='varying vec2 skin_;varying vec3 own_;varying float gone_;uniform float glow;\n'+s.fragmentShader
   // Dust of the road on everything low, soot on everything near the chimney, and rain has washed the rest in streaks.
   .replace('#include <color_fragment>',`#include <color_fragment>\nfloat pane_=step(.5,skin_.y)*step(skin_.y,1.5),lit_=pane_*step(.5,vColor.r)+step(1.5,skin_.y);{float low_=smoothstep(1.5,.2,own_.y),q_=fract(sin(dot(floor(own_.xy*vec2(9.,3.)),vec2(12.9,78.2)))*437.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.060,.050,.040),low_*.42*(1.-pane_));diffuseColor.rgb*=(.93+.12*q_)*mix(.42,1.,smoothstep(.15,1.35,own_.y));if(lit_>.5)diffuseColor.rgb*=.25;}`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(skin_.x+.18*smoothstep(1.4,.3,own_.y),.05,1.);')
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=lit_*vColor*glow*(skin_.y>1.5?1.6:.55*(.65+.5*smoothstep(2.1,2.85,own_.y)));')}
 mat.customProgramCacheKey=()=>'steam-train'+n
 const dark=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});dark.onBeforeCompile=s=>{Object.assign(s.uniforms,uniforms);s.vertexShader=move+s.vertexShader.replace('#include <begin_vertex>','vec3 moved_=position,n_=vec3(0.);moved(moved_,n_);vec3 transformed=(cars[int(kin.x+.5)]*vec4(moved_,1.)).xyz;')};dark.customProgramCacheKey=()=>'steam-train-shade'+n
 const mesh=new T.Mesh(g,mat);mesh.name='Steam train';mesh.customDepthMaterial=dark;mesh.castShadow=!low;mesh.receiveShadow=true;mesh.frustumCulled=false
 return {mesh,cars,run,glow,triangles:b.p.length/9}
}
