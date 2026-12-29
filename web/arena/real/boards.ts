// What stands along the rail of a ring in its real shape: printed boards on feet, bands of diodes, post and
// board fences. All of them walk the outline of content/small.ts, in metres from its first corner.
import * as T from 'three'
import {round as rail,type Floor} from '../../../content/small'
import {canvasTexture,group} from '../../mesh'
import type {P3} from '../body'
import {paint} from '../surfaces'
import {lot} from '../lived'
import type {Works} from './works'

const {max,round,atan2,hypot}=Math
// How printed net hangs from its cable ties, `wide` metres of it over the whole picture: from every tie the pull runs down in
// a few creases of its own, between two ties the edge sags, and now and then one long fold goes from a tie to the foot of the
// next. No two bays are alike. Sand has blown against the foot, and hands and rain have been at the rest.
export function hung(c:CanvasRenderingContext2D,w:number,h:number,wide:number,seed:number){
 const m=w/wide,r=(i:number,j=0)=>lot([seed,i,j])
 // A crease: light on the side that looks up, shade beside it. It is sharp where it is held and runs out into nothing.
 const crease=(x:number,y:number,dx:number,dy:number,bow:number,thick:number,deep:number)=>{
  const l=hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,n=24,mid=(t:number):[number,number]=>[x+dx*t+bow*4*t*(1-t),y+dy*t],w=(t:number)=>thick*(.5+3.2*t)
  for(const [side,ink,part] of [[.5,'8,14,15',1],[-.5,'226,236,230',.7]] as const)for(let q=0;q<3;q++)for(let j=0;j<n;j++){
   const t=j/n,u=(j+1)/n,[ax,ay]=mid(t),[bx,by]=mid(u),r=(1.5-.45*q),a=deep*part*.17*(1-t)**1.4;c.fillStyle=`rgba(${ink},${a.toFixed(4)})`;c.beginPath()
   for(const [i,[px,py,k]] of ([[ax,ay,t],[bx,by,u]] as const).entries()){const o=side*w(k),h=w(k)*r*.5;c[i?'lineTo':'moveTo'](px+nx*(o-h),py+ny*(o-h))}
   for(const [px,py,k] of [[bx,by,u],[ax,ay,t]] as const){const o=side*w(k),h=w(k)*r*.5;c.lineTo(px+nx*(o+h),py+ny*(o+h))}c.fill()}
 }
 // Wide soft waves: the net is not flat between its posts.
 for(let i=0;i<5;i++){const x=w*(i+.2+.7*r(i,20))/5,d=m*(.22+.34*r(i,21)),g=c.createLinearGradient(x-d,0,x+d,h*.4*(r(i,22)-.5)),a=.05+.09*r(i,23),e=r(i,24)<.5?'8,14,15':'228,236,232';g.addColorStop(0,`rgba(${e},0)`);g.addColorStop(.5,`rgba(${e},${a.toFixed(3)})`);g.addColorStop(1,`rgba(${e},0)`);c.fillStyle=g;c.fillRect(x-d,0,2*d,h)}
 let x=m*(.05+.25*r(0,1)),i=0;const ties:number[]=[]
 while(x<w-m*.05){ties.push(x);x+=m*(.48+.46*r(++i,2))}
 ties.forEach((x,i)=>{
  const n=1+Math.floor(3.2*r(i,3)),tight=.35+.65*r(i,4)
  for(let j=0;j<n;j++){const a=(j-(n-1)/2)*.62+.5*(r(i,5+j)-.5),l=h*(.16+.42*r(i,9+j))*(1.1-.35*Math.abs(a));crease(x,h*.035,Math.sin(a)*l,Math.cos(a)*l,m*.03*(r(i,13+j)-.5),m*(.008+.012*r(i,17+j)),(.30+.45*r(i,30+j))*tight)}
  // The slack edge between this tie and the next.
  const to=ties[i+1];if(to&&r(i,40)<.8){const sag=h*(.05+.10*r(i,41));for(let q=0;q<3;q++){c.strokeStyle=`rgba(8,14,15,${(.035+.035*r(i,42)).toFixed(3)})`;c.lineWidth=m*(.085-.024*q);c.beginPath();c.moveTo(x+m*.03,h*.05);c.quadraticCurveTo((x+to)/2,h*.05+sag*2,to-m*.03,h*.05);c.stroke()}}
  if(to&&r(i,43)<.34){const down=r(i,44)<.5;crease(down?x:to,h*.06,(down?1:-1)*(to-x)*(.7+.5*r(i,45)),h*(.68+.24*r(i,46)),m*.05*(r(i,47)-.5),m*(.014+.012*r(i,48)),.26+.26*r(i,49))}
 })
 // Its hem, an eyelet and the tail of a tie at each place where it is held.
 c.fillStyle='rgba(6,10,10,.34)';c.fillRect(0,h*.026,w,1.6);c.fillRect(0,h*.965,w,1.6)
 ties.forEach((x,i)=>{c.fillStyle='rgba(214,214,206,.75)';c.beginPath();c.arc(x,h*.03,m*.010,0,7);c.fill();c.strokeStyle=r(i,50)<.6?'rgba(14,15,16,.9)':'rgba(226,226,220,.9)';c.lineWidth=Math.max(1,m*.006);c.beginPath();c.moveTo(x,0);c.lineTo(x+m*.012*(r(i,51)-.5),h*.03);if(r(i,52)<.5)c.lineTo(x+m*(.03+.05*r(i,53))*(r(i,54)<.5?-1:1),h*(.02+.05*r(i,55)));c.stroke()})
 // Dust: hooves and rain have thrown it up from below, and it thins out upwards without an edge, higher in some places than in others.
 const soft=(x:number,k:number)=>{const i=Math.floor(x),f=x-i,s=f*f*(3-2*f);return r(i,k)+(r(i+1,k)-r(i,k))*s},pace=Math.max(2,w/420)
 for(let x=0;x<w;x+=pace){const u=x/m,t=h*(.07+.20*soft(u*1.3,60)+.09*soft(u*5.1,61)+.05*soft(u*23,62)),g=c.createLinearGradient(0,h-t,0,h),a=.10+.26*soft(u*.9,63);g.addColorStop(0,'rgba(206,199,186,0)');g.addColorStop(.55,`rgba(206,199,186,${(a*.30).toFixed(3)})`);g.addColorStop(1,`rgba(206,199,186,${a.toFixed(3)})`);c.fillStyle=g;c.fillRect(x,h-t,pace+.5,t)}
 for(let i=0;i<26;i++){c.fillStyle=`rgba(212,202,180,${(.12+.3*r(i,70)).toFixed(3)})`;c.beginPath();c.arc(w*r(i,71),h*(1-.55*r(i,72)**2),m*(.002+.006*r(i,73)),0,7);c.fill()}
}
export type Run={from:number,to:number}
// How far along the rail the point lies that is nearest to x, z.
export function where(f:Floor,x:number,z:number){const r=rail(f);let best=0,near=1e9;for(let s=0;s<r.length;s+=.25){const p=r.at(s),d=hypot(p.x-x,p.z-z);if(d<near){near=d;best=s}}return best}
// The corners of the outline between two places, so that boards do not cut them.
function pieces(f:Floor,{from,to}:Run){
 const r=rail(f),o=f.outline??[],cuts=[from];let s=0;for(let i=0;i<o.length;i++){if(s>from+.05&&s<to-.05)cuts.push(s);const a=o[i],b=o[(i+1)%o.length];s+=hypot(b[0]-a[0],b[1]-a[1])}
 cuts.push(to);return cuts.slice(1).map((c,i)=>({a:r.at(cuts[i]+.001),b:r.at(c-.001),long:c-cuts[i]}))
}
// A board of ribbed sheet under a printed film, as they stand on a beach: lines a finger apart from end to end, a film that has gone
// pale in places and lies in shallow bubbles, sand thrown against its foot, scuffs where boots and buckets have been.
export function ribbed(c:CanvasRenderingContext2D,w:number,h:number,seed:number){
 const r=(i:number,j=0)=>lot([seed,i,j]);for(let y=2;y<h;y+=5){c.fillStyle='rgba(12,40,44,.085)';c.fillRect(0,y,w,1.4);c.fillStyle='rgba(240,255,252,.075)';c.fillRect(0,y+2.2,w,1.2)}
 for(let i=0;i<9;i++){const x=w*r(i,1),y=h*r(i,2),a=h*(.3+.9*r(i,3)),g=c.createRadialGradient(0,0,0,0,0,1),e=r(i,4)<.6?'238,250,246':'14,52,56';g.addColorStop(0,`rgba(${e},${(.05+.07*r(i,5)).toFixed(3)})`);g.addColorStop(1,`rgba(${e},0)`);c.save();c.translate(x,y);c.scale(a*2.6,a*.7);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
 for(let i=0;i<150;i++){const x=w*r(i,6),up=r(i,7)**2.6,y=h*(1-.34*up);c.fillStyle=`rgba(214,200,176,${(.10+.24*r(i,8)*(1-up)).toFixed(3)})`;c.beginPath();c.ellipse(x,y,1+5*r(i,9),.6+1.6*r(i,10),0,0,7);c.fill()}
 for(let i=0;i<7;i++){const x=w*r(i,11),y=h*(.45+.5*r(i,12)),l=w*(.01+.035*r(i,13));c.strokeStyle=`rgba(${r(i,14)<.5?'30,54,56':'228,240,236'},${(.12+.18*r(i,15)).toFixed(3)})`;c.lineWidth=.8+1.2*r(i,16);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l*.5,y+h*.05*(r(i,17)-.5),x+l,y+h*.07*(r(i,18)-.5));c.stroke()}
}
// A flat sheet with a film on it that has stood at a ring for three days: the sky lies on it in slow bands because no sheet is quite flat, sand has
// flown against its lower third and stuck where it was wet, a horse has been along it, and the film lifts at a corner.
export function used(c:CanvasRenderingContext2D,w:number,h:number,seed:number,sand='206,199,186'){
 const r=(i:number,j=0)=>lot([seed,i,j]),soft=(x:number,k:number)=>{const i=Math.floor(x),f=x-i,s=f*f*(3-2*f);return r(i,k)+(r(i+1,k)-r(i,k))*s}
 for(let i=0,n=4+Math.floor(3*r(0,1));i<n;i++){const x=w*(i+r(i,2))/n,d=w*(.03+.09*r(i,3)),lean=h*(.5*r(i,4)-.25),e=r(i,5)<.62?'232,240,246':'6,10,16',a=(.035+.075*r(i,6)).toFixed(3),g=c.createLinearGradient(x-d,0,x+d,lean);g.addColorStop(0,`rgba(${e},0)`);g.addColorStop(.35+.3*r(i,7),`rgba(${e},${a})`);g.addColorStop(1,`rgba(${e},0)`);c.fillStyle=g;c.fillRect(0,0,w,h)}
 for(let x=0;x<w;x+=2){const u=x/h,t=h*(.10+.22*soft(u*.7,20)+.10*soft(u*3.1,21)+.05*soft(u*17,22)),a=.14+.30*soft(u*.5,23),g=c.createLinearGradient(0,h-t,0,h);g.addColorStop(0,`rgba(${sand},0)`);g.addColorStop(.6,`rgba(${sand},${(a*.32).toFixed(3)})`);g.addColorStop(1,`rgba(${sand},${a.toFixed(3)})`);c.fillStyle=g;c.fillRect(x,h-t,2.5,t)}
 // Lumps that flew: a grain, a splash, and now and then one with a tail.
 for(let i=0,n=round(w*.16);i<n;i++){const x=w*(r(i,30)*.75+.25*r(Math.floor(i/9),31)),v=r(i,32)**2.1,y=h*(1-.62*v),q=h*(.003+.011*r(i,33)**2);c.fillStyle=`rgba(${r(i,34)<.8?sand:'92,84,72'},${(.14+.42*r(i,35)*(1-.6*v)).toFixed(3)})`;c.beginPath();c.ellipse(x,y,q*(1+.9*r(i,36)),q,r(i,37)*3,0,7);c.fill()}
 for(let i=0;i<4;i++){const x=w*r(i,40),y=h*(.30+.5*r(i,41)),l=h*(.15+.7*r(i,42));c.strokeStyle=`rgba(${r(i,43)<.5?'238,240,240':'20,22,26'},${(.10+.18*r(i,44)).toFixed(3)})`;for(let j=0;j<3;j++){c.lineWidth=.5+1.1*r(i,45+j);c.beginPath();c.moveTo(x+j*2,y+j*2.3);c.quadraticCurveTo(x+l*.5,y+h*.05*(r(i,48)-.5)+j*1.6,x+l*(.8+.2*r(i,50+j)),y+h*.09*(r(i,49)-.5)+j*2);c.stroke()}}
 // The joints at both ends, a screw in each corner, and the corner that lets go.
 c.fillStyle='rgba(6,9,12,.30)';c.fillRect(0,0,1.6,h);c.fillRect(w-1.6,0,1.6,h);c.fillStyle='rgba(255,255,255,.10)';c.fillRect(1.6,0,1.2,h)
 for(const [x,y] of [[.012,.08],[.988,.08],[.012,.90],[.988,.90]] as const){c.fillStyle='rgba(150,154,158,.8)';c.beginPath();c.arc(w*x,h*y,max(1,h*.013),0,7);c.fill()}
 if(r(7,60)<.45){const e=r(7,61)<.5,x=e?0:w,k=(e?1:-1)*h*(.10+.12*r(7,62)),g=c.createLinearGradient(x,0,x+k,h*.2);g.addColorStop(0,'rgba(255,255,255,.30)');g.addColorStop(.7,'rgba(255,255,255,.04)');g.addColorStop(1,'rgba(0,0,0,.22)');c.fillStyle=g;c.beginPath();c.moveTo(x,0);c.lineTo(x+k,0);c.lineTo(x,Math.abs(k)*.8);c.fill()}
}
export type Boards=Run&{wide?:number,h:number,y?:number,out?:number,thick?:number,lean?:number,back?:number,face:(i:number)=>number[]|undefined,paper?:number,cap?:number}
export function boards(k:Works,f:Floor,p:Boards){
 const {b,low}=k,back=paint('fibre',p.back??0xd8d6cd),edge=paint('zinc',0xaeb3b5),dull=paint('fibre',0x8e9291),y=p.y??.06,out=p.out??.12,th=p.thick??.04;let i=0
 for(const {a,b:c,long} of pieces(f,p)){
  const n=max(1,round(long/(p.wide??3))),nx=a.out[0],nz=a.out[1],at=(t:number,v:number,o:number):P3=>[a.x+(c.x-a.x)*t+nx*(o+(p.lean??0)*v),y+v,a.z+(c.z-a.z)*t+nz*(o+(p.lean??0)*v)]
  for(let j=0;j<n;j++,i++){
   const g=.012/long,t0=j/n+g,t1=(j+1)/n-g,q=(v:number,o:number)=>[at(t0,v,o),at(t1,v,o)] as const,[A,B]=q(0,out),[D,C]=q(p.h,out),[E,F]=q(0,out+th),[H,G]=q(p.h,out+th),pic=p.face(i)
   if(pic)k.print.quad(A,B,C,D,pic);else b.quad(paint('fibre',p.paper??0xf2f1ec),A,B,C,D)
   b.quad(back,F,E,H,G);/* Bare metal gave the low sun back along its upper edge, a row of sparks sixty metres long. */b.quad(dull,D,C,G,H);b.quad(edge,E,A,D,H);b.quad(edge,B,F,G,C)
   // A rail along the top, broad enough for elbows.
   if(p.cap!==undefined)b.bar(paint('fibre',p.cap),at(t0-g*.8,p.h+.012,out+th*.5),at(t1+g*.8,p.h+.012,out+th*.5),.115,.045)
   if(!low)for(const t of [t0+(t1-t0)*.12,t1-(t1-t0)*.12]){b.bar(edge,at(t,p.h*.8,out+th),[at(t,0,out+th+.42)[0],y-.02,at(t,0,out+th+.42)[2]],.03,.03);b.bar(edge,[at(t,0,out-.1)[0],y-.03,at(t,0,out-.1)[2]],[at(t,0,out+th+.45)[0],y-.03,at(t,0,out+th+.45)[2]],.05,.025)}
  }
 }
}
// A band of diodes along the rail: cabinets of a metre, one picture that repeats every `span` metres.
// `behind` is what is printed for the people who walk along outside, on panels that hang on the fence there.
export function band(k:Works,f:Floor,p:Run&{h:number,y?:number,out?:number,span:number,gain?:number,behind?:(i:number)=>number[],draw:(c:CanvasRenderingContext2D,w:number,h:number)=>void}){
 const {b,low,stage:{root}}=k,y=p.y??.05,out=p.out??.12,P:number[]=[],N:number[]=[],U:number[]=[],dark=paint('fibre',0x17191b);let run=0
 for(const {a,b:c,long} of pieces(f,p)){
  const nx=a.out[0],nz=a.out[1],at=(t:number,v:number,o:number):P3=>[a.x+(c.x-a.x)*t+nx*o,y+v,a.z+(c.z-a.z)*t+nz*o],n=low?1:max(1,round(long))
  const A=at(0,0,out),B=at(1,0,out),C=at(1,p.h,out),D=at(0,p.h,out),u0=run/p.span,u1=(run+long)/p.span;for(const [q,u,v] of [[A,u0,0],[B,u1,0],[C,u1,1],[A,u0,0],[C,u1,1],[D,u0,1]] as const){P.push(...q);N.push(-nx,0,-nz);U.push(u,v)}run+=long
  b.quad(dark,at(1,0,out+.12),at(0,0,out+.12),at(0,p.h+.02,out+.12),at(1,p.h+.02,out+.12));b.quad(dark,at(0,p.h+.02,out-.015),at(1,p.h+.02,out-.015),at(1,p.h+.02,out+.12),at(0,p.h+.02,out+.12));b.quad(dark,at(0,-.05,out-.012),at(1,-.05,out-.012),at(1,.012,out-.012),at(0,.012,out-.012))
  if(p.behind){const m=max(1,round(long/3.05)),o=out+.58;for(let i=0;i<m;i++){const e=.02/long;k.print.quad(at((i+1)/m-e,.03,o),at(i/m+e,.03,o),at(i/m+e,p.h,o),at((i+1)/m-e,p.h,o),p.behind(i));b.quad(dark,at(i/m+e,.03,o-.01),at((i+1)/m-e,.03,o-.01),at((i+1)/m-e,p.h,o-.01),at(i/m+e,p.h,o-.01))}}
  else if(!low)for(let i=0;i<n;i++){const t=(i+.5)/n;b.bar(paint('zinc',0x9aa0a3),at(t,p.h*.75,out+.12),at(t,-.03,out+.6),.035,.035);b.bar(dark,at(i/n,0,out+.121),at(i/n,p.h,out+.121),.02,.01,false)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 const H=low?64:128,W=max(256,round(p.span/p.h*H/64)*64),map=canvasTexture(W,H,c=>p.draw(c,W,H));map.wrapS=T.RepeatWrapping;map.anisotropy=8
 const m=new T.MeshBasicMaterial({map,toneMapped:true});m.color.setScalar(p.gain??1)
 // Diodes every eight millimetres. From afar they are a clean picture.
 m.onBeforeCompile=s=>{s.uniforms.dots_={value:new T.Vector2(p.span/.008,p.h/.008)};s.fragmentShader='uniform vec2 dots_;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  {vec2 q=vMapUv*dots_,f=abs(fract(q)-.5);float px=length(fwidth(q)),dot_=smoothstep(.5,.24,length(f));diffuseColor.rgb*=mix(.25+1.35*dot_,1.,smoothstep(.2,.7,px));
   vec2 e=abs(fract(vMapUv*vec2(dots_.x*.008,1.))-.5);diffuseColor.rgb*=1.-.25*smoothstep(.494,.499,e.x);}`)};m.customProgramCacheKey=()=>'band of diodes'
 const o=new T.Mesh(g,m);o.name='Band of diodes';o.userData.noShadow=true;group(root).add(o)
}
// Posts and boards, as round every schooling ring in America.
export function paddock(k:Works,a:readonly [number,number],c:readonly [number,number],o:{h?:number,rails?:number,colour?:number,every?:number,ground?:number,wide?:number}={}){
 const {b,low}=k,h=o.h??1.32,m=paint('timber',o.colour??0x24211e),long=hypot(c[0]-a[0],c[1]-a[1]),n=max(1,round(long/(o.every??2.44))),yaw=atan2(-(c[1]-a[1]),c[0]-a[0]),y=o.ground??0,s=Math.sin(yaw),q=Math.cos(yaw),at=(t:number,v:number,d:number):P3=>[a[0]+(c[0]-a[0])*t+s*d,y+v,a[1]+(c[1]-a[1])*t+q*d],w=o.wide??.14
 for(let i=0;i<=n;i++){const t=i/n;b.bar(m,at(t,-.05,0),at(t,h+.04,0),.115,.115);}
 const rows=o.rails??3;for(let j=0;j<rows;j++){const v=h-.1-j*(h-.32)/max(1,rows-1);for(let i=0;i<n;i+=low?n:1)b.bar(m,at(i/n,v,.075),at(low?1:(i+1)/n,v,.075),.035,w,false)}
}
// Printed cloth on a fence of mesh, as it closes off a show: panels of three and a half metres that hang between
// their posts, never quite tight, each with a foot of concrete behind it.
export function hoarding(k:Works,line:readonly (readonly [number,number])[],o:{h?:number,wide?:number,pic:(i:number)=>number[]|undefined,cloth:(i:number)=>number,out?:1|-1}){
 const {b,low}=k,h=o.h??1.9,post=paint('zinc',0xa9afb2),side=o.out??1;let i=0
 for(let s=1;s<line.length;s++){
  const a=line[s-1],c=line[s],long=hypot(c[0]-a[0],c[1]-a[1]),n=max(1,round(long/(o.wide??3.5))),nx=-(c[1]-a[1])/long*side,nz=(c[0]-a[0])/long*side
  for(let j=0;j<n;j++,i++){
   const P=(t:number,v:number,d:number):P3=>[a[0]+(c[0]-a[0])*(j+t)/n+nx*d,v,a[1]+(c[1]-a[1])*(j+t)/n+nz*d],pic=o.pic(i),C=paint('canvas',o.cloth(i)),m=low?1:3,belly=(t:number,v:number)=>.05*Math.sin(Math.PI*t)*Math.sin(Math.PI*v)*(1+.6*Math.sin(i*2.3))
   // On a low one the print is the whole cloth, and it bellies with it. On a high one it is a panel sewn on.
   const all=pic&&(m===1||h<1.3);
   for(let q=0;q<m;q++){const t0=.012+q/m*.976,t1=.012+(q+1)/m*.976,A=P(t0,.12,.03+belly(q/m,0)),B=P(t1,.12,.03+belly((q+1)/m,0)),D=P(t1,h,.03),E=P(t0,h,.03)
    if(side<0){if(all)k.print.quad(B,A,E,D,pic!,[1-(q+1)/m,1-q/m]);else b.quad(C,B,A,E,D);b.quad(C,A,B,D,E)}else{if(all)k.print.quad(A,B,D,E,pic!,[q/m,(q+1)/m]);else b.quad(C,A,B,D,E);b.quad(C,B,A,E,D)}}
   if(pic&&!all){const A=P(.012,.5,.095),B=P(.988,.5,.095),D=P(.988,h-.12,.05),E=P(.012,h-.12,.05);if(side<0)k.print.quad(B,A,E,D,pic);else k.print.quad(A,B,D,E,pic)}
   b.pipe(post,[P(0,-.02,0),P(0,h+.06,0)],.024,low?3:5);if(!low){b.pipe(post,[P(0,h-.02,0),P(1,h-.02,0)],.016,4);const F=P(0,0,-.1);b.slab(paint('concrete',0x9d9a92),F[0],.06,F[2],.62,.12,.24,'b')}
  }
 }
}
// White pickets, or panels of plastic with a rail on top. Both stand by themselves and are put down by the length.
export function pickets(k:Works,a:readonly [number,number],c:readonly [number,number],o:{h?:number,colour?:number,gap?:number,ground?:number}={}){
 const {b,low}=k,h=o.h??1.0,m=paint('fibre',o.colour??0xf4f4f0),long=hypot(c[0]-a[0],c[1]-a[1]),y=o.ground??0,s=(c[1]-a[1])/long,q=(c[0]-a[0])/long,at=(d:number,v:number,e:number):P3=>[a[0]+q*d-s*e,y+v,a[1]+s*d+q*e],bays=max(1,round(long/2.35)),gap=(o.gap??.155)*(low?2:1)
 for(let i=0;i<=bays;i++){const d=long*i/bays;b.bar(m,at(d,0,0),at(d,h+.06,0),.11,.11);b.turn(m,at(d,0,0)[0],at(d,0,0)[2],[[.085,y+h+.06],[.085,y+h+.09],[0,y+h+.16]],4)}
 for(const v of [.2,h-.22])b.bar(m,at(0,v,0),at(long,v,0),.035,.07,false)
 for(let d=gap;d<long-.06;d+=gap){const A=at(d-.034,.06,.032),B=at(d+.034,.06,.032),C=at(d+.034,h-.05,.032),D=at(d-.034,h-.05,.032),E=at(d,h,.032);b.leaf(m,A,B,C,D);if(!low)b.leaf(m,D,C,E,E)}
}
export function panels(k:Works,f:Floor,p:Run&{h?:number,out?:number,colour:number,cap?:number,wide?:number}){
 const {b,low}=k,h=p.h??1.22,C=paint('fibre',p.colour),cap=paint('fibre',p.cap??0x1a1c1d),hinge=paint('steel',0xc9c7bd),o=p.out??.1
 for(const {a,b:c,long} of pieces(f,p)){
  const n=max(1,round(long/(p.wide??2.1))),nx=a.out[0],nz=a.out[1],at=(t:number,v:number,d:number):P3=>[a.x+(c.x-a.x)*t+nx*(o+d),v,a.z+(c.z-a.z)*t+nz*(o+d)]
  b.pipe(cap,[at(0,h,.03),at(1,h,.03)],.062,low?5:8)
  for(let i=0;i<n;i++){const t0=(i+.02)/n,t1=(i+.98)/n;b.quad(C,at(t0,.05,0),at(t1,.05,0),at(t1,h-.04,0),at(t0,h-.04,0));b.quad(C,at(t1,.05,.06),at(t0,.05,.06),at(t0,h-.04,.06),at(t1,h-.04,.06))
   b.bar(C,at((i+.5)/n,.05,-.012),at((i+.5)/n,h-.05,-.012),.05,.03);b.bar(hinge,at(i/n,.0,.08),at(i/n,h*.86,.08),.17,.12);if(!low){b.bar(hinge,at(i/n,.02,.1),at(i/n,.02,.62),.09,.04,false);b.bar(C,at((i+.5)/n,.3,.075),at((i+.5)/n,h-.2,.075),.5,.02,false)}}
 }
}
export function along(f:Floor,{from,to}:Run,o:number,each:(a:readonly [number,number],b:readonly [number,number])=>void){for(const {a,b} of pieces(f,{from,to}))each([a.x+a.out[0]*o,a.z+a.out[1]*o],[b.x+b.out[0]*o,b.z+b.out[1]*o])}
