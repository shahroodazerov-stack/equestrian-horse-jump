// The line across the glen: it comes out of a rib of the hill, runs over a long curved viaduct and goes into the hill
// on the other side. Nothing here moves. The train (train.ts) asks this file where the rails are.
// Everything is laid along the line: s in metres from the mouth of the tunnel, n in metres from the middle of the
// track (to the right of the driver, which is the side of the ride), y above the deck.
import * as T from 'three'
import {Kit,L,houseMaterial,type C,type P} from '../../wild-houses'
import {noise,type Relief} from '../../wild-relief'

export type Line={long:number,x:Float32Array,v:Float32Array,turn:Float32Array,at:(s:number,n:number,out:[number,number,number])=>number,deck:(s:number)=>number,bridge:readonly [number,number],mouth:number,end:number}
const smooth=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
// Chosen by riding past. It leaves the tunnel eastwards of the ride and bends round the outside of his own turn, 95 m
// from him at the nearest: as long as he turns with it he has the train before his eyes.
const start={x:850,v:438,turn:269,back:60},bends=[[196,470,45],[505,655,-27]] as const,tall=21,fall=1/72,last=790
export const span=14
export function lineOf():Line{
 const n=last+start.back+121,x=new Float32Array(n),v=new Float32Array(n),turn=new Float32Array(n),rad=Math.PI/180,from=start.back
 // The curve begins and ends softly, as an engine wants it. One point for each metre.
 const way=(s:number)=>start.turn+bends.reduce((a,[b,e,by])=>a+by*smooth(b,e,s),0)
 x[from]=start.x;v[from]=start.v
 for(let i=0;i<n;i++)turn[i]=way(i-from)*rad
 for(let i=from+1;i<n;i++){x[i]=x[i-1]+Math.sin(turn[i-1]);v[i]=v[i-1]+Math.cos(turn[i-1])}
 for(let i=from-1;i>=0;i--){x[i]=x[i+1]-Math.sin(turn[i]);v[i]=v[i+1]-Math.cos(turn[i])}
 const deck=(s:number)=>tall-Math.max(0,s-40)*fall
 return {long:last,x,v,turn,deck,mouth:0,end:last-60,bridge:[40,40+39*span],at(s,o,out){
  const u=Math.max(0,Math.min(n-1.001,s+from)),i=Math.floor(u),f=u-i,a=turn[i]+(turn[i+1]-turn[i])*f
  out[0]=x[i]+(x[i+1]-x[i])*f+Math.cos(a)*o;out[1]=deck(s);out[2]=v[i]+(v[i+1]-v[i])*f-Math.sin(a)*o;return a
 }}
}
const grit:C=[.47,.435,.375],schist:C=[.51,.475,.415],cope:C=[.55,.52,.46],ballast:C=[.150,.135,.118],rust:C=[.115,.062,.038],worn:C=[.30,.30,.30]
export const half=2.55
export function viaduct(r:Relief,line:Line,low:boolean){
 const k=new Kit(),p:[number,number,number]=[0,0,0],[s0,s1]=line.bridge,arches=Math.round((s1-s0)/span),n=low?8:16,a=(span-1.9)/2,crown=-1.35,spring=crown-a
 // y is measured from the deck. The bridge itself hangs level between two piers, so the line falls only by the rails.
 const q=(s:number,o:number,y:number):P=>{line.at(s,o,p);return [p[0],p[1]+y,-p[2]]},ground=(s:number,o:number)=>{line.at(s,o,p);return r.height(p[0],p[2])-p[1]}
 // Corners go round as one sees them from outside. The scan lies in metres along the line and down from the deck.
 const quad=(A:P,B:P,D:P,E:P,l:number,t:C,u:readonly [number,number,number,number,number,number,number,number],shade=1)=>{k.tri(A,B,D,l,t,[u[0],u[1]],[u[2],u[3]],[u[4],u[5]],shade);k.tri(A,D,E,l,t,[u[0],u[1]],[u[4],u[5]],[u[6],u[7]],shade)}
 // A face along the line on one side. side 1 looks to the ride.
 const face=(sa:number,sb:number,o:number,ya:number,yb:number,ta:number,tb:number,side:number,l:number,t:C,shade=1)=>{const A=q(sa,o*side,ya),B=q(sb,o*side,yb),D=q(sb,o*side,tb),E=q(sa,o*side,ta),u=[sa,ya,sb,yb,sb,tb,sa,ta] as const;if(side<0)quad(A,B,D,E,l,t,u,shade);else quad(B,A,E,D,l,t,[sb,yb,sa,ya,sa,ta,sb,tb],shade)}
 for(let i=0;i<arches;i++){
  if(i)for(const e of [1,-1])face(s0+i*span-.95,s0+i*span+.95,half,spring,spring,-.62,-.62,e,L.rubble,schist)
  const m=s0+(i+.5)*span,arc=(j:number):[number,number]=>{const w=j/n*Math.PI;return [m-a*Math.cos(w),spring+a*Math.sin(w)]},tone=.93+.14*noise(i*2.3,4.1)
  for(let j=0;j<n;j++){
   const [x0,y0]=arc(j),[x1,y1]=arc(j+1)
   for(const e of [1,-1]){
    face(x0,x1,half,y0,y1,-.62,-.62,e,L.rubble,schist,tone)
    // The ring of the arch is dressed stone and stands a hand's breadth out.
    if(!low){const g=1+.62/a,X0=m+(x0-m)*g,X1=m+(x1-m)*g,Y0=spring+(y0-spring)*g,Y1=spring+(y1-spring)*g,A=q(x0,(half+.07)*e,y0),B=q(x1,(half+.07)*e,y1),D=q(X1,(half+.07)*e,Y1),E=q(X0,(half+.07)*e,Y0),t=.86+.30*noise(i*7.1+j*1.9,e+3),w=j*a*Math.PI/n;if(e<0)quad(A,B,D,E,L.stucco,cope,[w,0,w+1.1,0,w+1.1,.6,w,.6],t);else quad(B,A,E,D,L.stucco,cope,[w+1.1,0,w,0,w,.6,w+1.1,.6],t)}
   }
   // Under the arch: dark towards the springing, a little light from below in the crown.
   // The courses are measured along the curve, or they smear where it stands upright.
   const c0=s0+i*span+j*a*Math.PI/n,c1=c0+a*Math.PI/n
   quad(q(x0,-half,y0),q(x0,half,y0),q(x1,half,y1),q(x1,-half,y1),L.rubble,schist,[-half,c0,half,c0,half,c1,-half,c1],.60+.10*Math.sin((j+.5)/n*Math.PI))
  }
 }
 // Piers: slender, a little wider with every metre down. Every eighth is a broad one that could stand alone.
 for(let i=0;i<=arches;i++){
  const m=s0+i*span,end=i===0||i===arches,king=!end&&i%8===0,w0=end?2.6:.95,foot=Math.min(ground(m,half),ground(m,-half),ground(m-1,0),ground(m+1,0))-1.2,steps=low?1:3,out=king?.42:0
  if(foot>spring-.2&&!end)continue
  const at=(y:number)=>{const d=spring-y;return [w0+(king?.75:0)*Number(d>0)+d*.026,half+out+d*.030] as const}
  for(let j=0;j<steps;j++){
   const y1=spring+(foot-spring)*j/steps,y0=spring+(foot-spring)*(j+1)/steps,[wt,ht]=at(y1-.001),[wb,hb]=at(y0),shade=.98-.05*j
   for(const e of [1,-1]){
    const A=q(m-wb,hb*e,y0),B=q(m+wb,hb*e,y0),D=q(m+wt,ht*e,y1),E=q(m-wt,ht*e,y1);if(e<0)quad(A,B,D,E,L.rubble,schist,[m-wb,y0,m+wb,y0,m+wt,y1,m-wt,y1],shade);else quad(B,A,E,D,L.rubble,schist,[m+wb,y0,m-wb,y0,m-wt,y1,m+wt,y1],shade)
    const F=q(m+wb*e,-hb,y0),G=q(m+wb*e,hb,y0),H=q(m+wt*e,ht,y1),I=q(m+wt*e,-ht,y1);if(e<0)quad(G,F,I,H,L.rubble,grit,[hb,y0,-hb,y0,-ht,y1,ht,y1],shade*.80);else quad(F,G,H,I,L.rubble,grit,[-hb,y0,hb,y0,ht,y1,-ht,y1],shade*.80)
   }
  }
  // A broad foot that keeps the pier out of the bog.
  if(!end){const [w,o]=at(foot),W=w+.34,O=o+.34,t=Math.max(ground(m,half),ground(m,-half),ground(m-1,0),ground(m+1,0))+.42;for(const e of [1,-1]){face(m-W,m+W,O,foot,foot,t,t,e,L.rubble,grit,.86);const A=q(m-W,O*e,t),B=q(m+W,O*e,t),D=q(m+w,(o-.1)*e,t+.3),E=q(m-w,(o-.1)*e,t+.3);if(e<0)quad(A,B,D,E,L.rubble,grit,[m-W,t,m+W,t,m+w,t+.4,m-w,t+.4]);else quad(B,A,E,D,L.rubble,grit,[m+W,t,m-W,t,m-w,t+.4,m+w,t+.4]);const F=q(m+W*e,-O,foot),G=q(m+W*e,O,foot),H=q(m+W*e,O,t),I=q(m+W*e,-O,t);quad(F,G,H,I,L.rubble,grit,[-O,foot,O,foot,O,t,-O,t],.75);const J=q(m+(w-.1)*e,o,t+.3),K_=q(m+(w-.1)*e,-o,t+.3);quad(I,H,J,K_,L.rubble,grit,[-O,t,O,t,o,t+.4,-o,t+.4],.85)}}
  // An impost where the arch begins, and on the broad piers a flat buttress up to the parapet.
  if(!low&&!end)for(const e of [1,-1])for(const [y,h,g] of [[spring,.30,.12]] as const){const w=at(y-.01)[0]+g,o=half+out+g;face(m-w,m+w,o,y-h,y-h,y,y,e,L.stucco,cope,1.02);const A=q(m-w,o*e,y),B=q(m+w,o*e,y),D=q(m+w,(half-.05)*e,y),E=q(m-w,(half-.05)*e,y);if(e<0)quad(A,B,D,E,L.stucco,cope,[0,0,2,0,2,.3,0,.3]);else quad(B,A,E,D,L.stucco,cope,[2,0,0,0,0,.3,2,.3]);for(const f of [1,-1]){const A=q(m+w*f,(half-.1)*e,y-h),B=q(m+w*f,o*e,y-h),D=q(m+w*f,o*e,y),E=q(m+w*f,(half-.1)*e,y);quad(A,B,D,E,L.stucco,cope,[0,0,.4,0,.4,.3,0,.3],.9)}}
  if(king||end)for(const e of [1,-1]){const w=end?2.6:1.5,o=half+.40;face(m-w,m+w,o,spring-.02,spring-.02,1.32,1.32,e,L.rubble,schist,1.03);for(const f of [1,-1]){const A=q(m+w*f,(half-.1)*e,spring),B=q(m+w*f,o*e,spring),D=q(m+w*f,o*e,1.32),E=q(m+w*f,(half-.1)*e,1.32);quad(A,B,D,E,L.rubble,schist,[0,spring,.5,spring,.5,1.3,0,1.3],.86)}
   const A=q(m-w-.1,(o+.1)*e,1.32),B=q(m+w+.1,(o+.1)*e,1.32),D=q(m+w+.1,(half-.5)*e,1.50),E=q(m-w-.1,(half-.5)*e,1.50);quad(A,B,D,E,L.stucco,cope,[0,0,3,0,3,.9,0,.9],1.05);face(m-w-.1,m+w+.1,o+.1,1.12,1.12,1.32,1.32,e,L.stucco,cope,1.05)}
 }
 // String course, parapet with its coping, the bed of ballast and the rails. They run on over both abutments.
 const a0=s0-9,a1=s1+11,m=Math.round((a1-a0)/(low?span:span/3))
 for(let i=0;i<m;i++){const sa=a0+(a1-a0)*i/m,sb=a0+(a1-a0)*(i+1)/m,t=.92+.18*noise(i*1.7,8.3);for(const e of [1,-1]){
  if(i<3||i>m-4)face(sa,sb,half,-7,-7,-.6,-.6,e,L.rubble,schist)
  face(sa,sb,half+.20,-.62,-.62,-.32,-.32,e,L.stucco,cope,t);{const A=q(sa,(half+.20)*e,-.62),B=q(sb,(half+.20)*e,-.62),D=q(sb,(half-.02)*e,-.70),E=q(sa,(half-.02)*e,-.70);quad(A,B,D,E,L.stucco,cope,[sa,0,sb,0,sb,.2,sa,.2],.55)}{const A=q(sa,(half+.20)*e,-.32),B=q(sb,(half+.20)*e,-.32),D=q(sb,half*e,-.28),E=q(sa,half*e,-.28);quad(A,B,D,E,L.stucco,cope,[sa,0,sb,0,sb,.2,sa,.2],1.1)}
  face(sa,sb,half,-.32,-.32,.92,.92,e,L.rubble,schist,t);face(sb,sa,-(half-.40),0,0,.92,.92,-e,L.rubble,schist,t*.9)
  face(sa,sb,half+.07,.92,.92,1.12,1.12,e,L.stucco,cope,t*1.06);{const A=q(sa,(half+.07)*e,1.12),B=q(sb,(half+.07)*e,1.12),D=q(sb,(half-.47)*e,1.12),E=q(sa,(half-.47)*e,1.12);quad(A,B,D,E,L.stucco,cope,[sa,0,sb,0,sb,.5,sa,.5],1.16)}
 }}
 for(let s=-6;s<line.end+30;s+=low?8:4){const e=low?8:4;quad(q(s,-1.9,-.12),q(s,1.9,-.12),q(s+e,1.9,-.12),q(s+e,-1.9,-.12),L.rubble,ballast,[-1.9,s,1.9,s,1.9,s+e,-1.9,s+e]);if(!low)for(const g of [-.76,.76]){quad(q(s,g-.04,.05),q(s,g+.04,.05),q(s+e,g+.04,.05),q(s+e,g-.04,.05),L.plain,worn,[0,s,.1,s,.1,s+e,0,s+e]);for(const f of [1,-1])quad(q(s,g+.05*f,-.12),q(s,g+.04*f,.05),q(s+e,g+.04*f,.05),q(s+e,g+.05*f,-.12),L.plain,rust,[0,s,.1,s,.1,s+e,0,s+e])}}
 // The mouths of the two tunnels: a horseshoe in a wall of the same stone, wing walls that hold the bank, black inside.
 for(const [s,e] of [[line.mouth,1],[line.end,-1]] as const){
  const R=2.65,h=3.35,m=low?8:16,t=(u:number)=>8.1-.02*u*u,pt=(j:number):[number,number]=>{const w=j/m*Math.PI;return [-R*Math.cos(w),h+R*.92*Math.sin(w)]},f=(o:number,y:number,d=0)=>q(s-d*e,o*e,y),put=(o0:number,y0:number,o1:number,y1:number,o2:number,y2:number,o3:number,y3:number,l:number,c:C,sh=1,d=0)=>quad(f(o0,y0,d),f(o1,y1,d),f(o2,y2,d),f(o3,y3,d),l,c,[o0,y0,o1,y1,o2,y2,o3,y3],sh)
  for(let j=0;j<m;j++){const [x0,y0]=pt(j),[x1,y1]=pt(j+1),g=1.24;put(x0,y0,x1,y1,x1,t(x1),x0,t(x0),L.rubble,schist);put(x0,y0,x1,y1,x1*g,h+(y1-h)*g,x0*g,h+(y0-h)*g,L.stucco,cope,.9+.25*noise(j*2.7,s),-.10)
   quad(f(x1,y1),f(x0,y0),f(x0,y0,9),f(x1,y1,9),L.plain,[.020,.018,.016],[0,0,1,0,1,1,0,1],.8)}
  for(const g of [-1,1]){const w=[R,4.6,7.4,11,15];for(let i=0;i<w.length-1;i++){const o=w[i]*g,u=w[i+1]*g,d=[0,0,-1.1,-3.6,-7.5],top=(j:number)=>[t(w[0]),8.0,7.2,4.6,1.4][j],A=q(s-d[i]*e,o*e,-4),B=q(s-d[i+1]*e,u*e,-4),D=q(s-d[i+1]*e,u*e,top(i+1)),E=q(s-d[i]*e,o*e,top(i));if(g>0)quad(A,B,D,E,L.rubble,schist,[o,-4,u,-4,u,top(i+1),o,top(i)],1-.04*i);else quad(B,A,E,D,L.rubble,schist,[u,-4,o,-4,o,top(i),u,top(i+1)],1-.04*i)}
   quad(f(R*g,-4),f(R*g,h),f(R*g,h,9),f(R*g,-4,9),L.plain,[.020,.018,.016],[0,0,1,0,1,1,0,1],.8)}
  put(-R*1.9,8.05,R*1.9,8.05,R*1.9,8.42,-R*1.9,8.42,L.stucco,cope,1.05,-.16);quad(f(-R*1.9,8.42,-.16),f(R*1.9,8.42,-.16),f(R*1.9,8.42,.7),f(-R*1.9,8.42,.7),L.stucco,cope,[0,0,9,0,9,.8,0,.8],1.1);put(-R,-1,R,-1,R,h+R,-R,h+R,L.plain,[.010,.009,.008],1,8.9)
 }
 const mat=houseMaterial(0),dress=mat.onBeforeCompile;mat.onBeforeCompile=(s,g)=>{dress.call(mat,s,g)
  // What a hundred winters do to such a wall. Water runs from the string course and leaves dark tongues, lime comes out
  // of the joints under it and dries white, lichen sits in pale rounds, moss climbs from the wet foot of the piers.
  s.fragmentShader=s.fragmentShader.replace('float roughnessFactor=gloss_;',`{int l_=int(mat_.z+.5);if(l_==${L.rubble}||l_==${L.stucco}){vec2 w=mat_.xy;float down=-w.y,run_=noise(vec2(w.x*.95,down*.085+7.))*.55+noise(vec2(w.x*2.9,down*.19))*.45,big_=noise(w*vec2(.13,.19)+3.)*.62+noise(w*.55+9.)*.38;
    // Every lift of stone came from another corner of the quarry.
    diffuseColor.rgb*=mix(vec3(.62,.60,.60),vec3(1.24,1.17,1.05),smoothstep(.25,.75,big_));
    float wet_=smoothstep(.45,.64,run_)*smoothstep(-.9,.5,down)*(1.-.75*smoothstep(3.,14.,down));diffuseColor.rgb*=mix(vec3(1.),vec3(.30,.29,.285),wet_*.92);
    float lime_=smoothstep(.57,.72,noise(vec2(w.x*1.3+40.,down*.11))*.72+noise(vec2(w.x*4.7,down*.5))*.28)*smoothstep(.2,1.4,down)*smoothstep(11.,3.,down);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.60,.585,.54),lime_*.62);
    float lichen_=smoothstep(.58,.70,noise(w*1.15+17.)*.6+noise(w*4.1)*.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.43,.40,.30),lichen_*.36);
    float moss_=smoothstep(7.,17.,down+5.*noise(w*vec2(.5,.35)+31.))*(.35+.65*smoothstep(.35,.7,noise(w*1.7)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.090,.036),moss_*.62);}}
   float roughnessFactor=gloss_;`)};mat.customProgramCacheKey=()=>'viaduct'
 const o=new T.Mesh(k.geometry(),mat);o.name='Viaduct';o.castShadow=o.receiveShadow=true;o.geometry.computeBoundingSphere();o.userData.far=low?700:1100;return o
}
// Earth that was carried here: the banks at both ends of the bridge, the hill over the tunnel mouths and the side of
// the cutting. It is the same ground as everywhere, with the same material, laid over the hill that is there.
export function earth(r:Relief,line:Line,ground:T.Material){
 const p:[number,number,number]=[0,0,0],[s0,s1]=line.bridge,at:number[]=[],index:number[]=[]
 // The walls beside a tunnel mouth hold the earth this high. Behind them it rises as steeply as earth can lie.
 const wing=(o:number)=>o<4.6?7.8:o<11?7.8-(o-4.6)*.52:Math.max(-9,4.4-(o-11)*.84)
 // How high the bank stands beside the line, from the deck.
 const lift=(s:number,n:number)=>{
  const o=Math.abs(n),rough=1.1*(noise(s*.07+3,n*.09)-.5)*Math.min(1,Math.max(0,o-3)/4)
  let y=-.18-Math.max(0,o-3.9)/2.3+rough
  // At the abutments the bank runs out round the first pier, as loose earth does.
  {const e=Math.min(s-(s0-7),s1+9-s);if(e>0)y-=e*.66+.4*noise(s*.4,n*.3)}
  // Behind the mouth of the tunnel the hill closes over the line. In the cutting the side to the ride rises slowly.
  if(s<line.mouth)y=Math.max(y,Math.min(wing(o)+(line.mouth-s)*.62,8.2+1.1*smooth(0,16,line.mouth-s)-Math.max(0,o-6)/2.2+rough*1.3))
  if(s>line.end)y=Math.max(y,Math.min(wing(o)+(s-line.end)*.62,8+.04*Math.min(20,s-line.end)-Math.max(0,o-9)/2.2+rough))
  const cut=smooth(s1+34,line.end-4,s);if(cut>0&&s<=line.end)y=Math.max(y,o<4.2?-.18:Math.min((o-4.2)/1.5,(n>0?7.4:5.6)*cut*(.82+.36*noise(s*.045,5)))-Math.max(0,o-15)/2.2-.18+rough)
  return y
 }
 const strip=(from:number,to:number)=>{const rows=Math.ceil((to-from)/2.2),cols=44,wide=42,base=at.length/3,high:number[]=[]
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){const s=from+(to-from)*i/rows,u=j/cols*2-1,n=Math.sign(u)*(Math.abs(u)**1.25)*wide;line.at(s,n,p);const g=r.height(p[0],p[2]),y=p[1]+lift(s,n);high.push(y-g);at.push(p[0],Math.max(y,g-.9),-p[2])}
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j,b=a+1,c=a+cols+1,d=c+1;if(Math.max(high[a],high[b],high[c],high[d])<-.1)continue;index.push(base+a,base+b,base+c,base+b,base+d,base+c)}}
 strip(-46,s0+17);strip(s1-15,line.end+34)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setIndex(index);g.computeVertexNormals();{const n=g.getAttribute('normal');let up=0;for(let i=0;i<n.count;i++)up+=n.getY(i);if(up<0){for(let i=0;i<index.length;i+=3)[index[i],index[i+1]]=[index[i+1],index[i]];g.setIndex(index);g.computeVertexNormals()}}
 g.computeBoundingSphere();const o=new T.Mesh(g,ground);o.name='Railway banks';o.receiveShadow=true;o.userData.far=1100;return o
}
