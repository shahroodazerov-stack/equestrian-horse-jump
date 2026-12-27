// London. An island of York stone such as the traffic goes round everywhere in this town: a troop
// horse in bronze, saddled, with his rider's boots back to front in the irons, who looks round
// for him; a plane tree with a seat about its trunk; two gas lamps that somebody still lights.
import * as T from 'three'
import {gilt,iron,lamp,M,type Craft,type Mat,type P3} from './fences-craft'
import {prism} from './fences-parts'
import type {G} from './planters'
import {browband,cheeks,girth,horseAt,horseFaces,noseband} from './isles-a-horse'
import {aged,blend,C,climbing,clip,fallen,fine,noise,oval,over,paving,puddle,rough,step,stone,strap,tuftsAlong,weathered} from './isles-a-kit'
import type {Isle} from './isle'
const {PI,sin,cos,hypot,abs,max,round}=Math
const black=iron(0x14191a,{rough:.30,wear:.5}),york=[0x8d8778,0x7d7a70,0x988f7b,0x86827a].map(c=>M('sandstone',c,{rough:.30,wear:.35})),granite=M('granite',0x8f8f8c,{rough:.45,wear:.4}),portland=M('stone',0xbfb8a6,{rough:.72,wear:.45}),quoins=[0xb9b1a0,0xaaa391,0xc6bfad,0x9f998a].map(c=>M('stone',c,{rough:.78,wear:.5})),bronze=M('brass',0x4d3a26,{rough:.40,metal:.62,wear:.1})
// The horse, seven quarters of a real one. Rain has turned him green from above and black in the
// folds. One foreleg is gold as high as a hand reaches from the step.
export const charger=(k:Craft,x:number,y:number,z:number,s:number,ry=0,flat=1,m=bronze)=>k.in(x,y,z,()=>{
 const raw=horseAt(),n=raw.length/3,pos=new Float32Array(3*n),nor=new Float32Array(3*n),idx=horseFaces(k.low||flat<1);for(let i=0;i<3*n;i++)pos[i]=raw[i]/8000
 // Points that lie on each other share one normal: cast metal has no seams.
 const same=new Map<string,number>(),one=new Int32Array(n);for(let i=0;i<n;i++){const q=[0,1,2].map(e=>round(pos[3*i+e]*700)).join();if(!same.has(q))same.set(q,i);one[i]=same.get(q)!}
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();for(let i=0;i<idx.length;i+=3){const [u,v,w]=[idx[i],idx[i+1],idx[i+2]];a.fromArray(pos,3*u);b.fromArray(pos,3*v).sub(a);c.fromArray(pos,3*w).sub(a);b.cross(c);for(const q of [u,v,w]){const o=3*one[q];nor[o]+=b.x;nor[o+1]+=b.y;nor[o+2]+=b.z}}
 for(let i=0;i<n;i++)for(let e=0;e<3;e++)nor[3*i+e]=nor[3*one[i]+e]
 const uv=new Float32Array(2*n);for(let i=0;i<n;i++){uv[2*i]=(pos[3*i]+pos[3*i+2]*.7)*1.6;uv[2*i+1]=pos[3*i+1]*1.6}
 k.raw(m,pos,nor,idx,uv)
 if(flat<1)return
 strap(k,bronze,girth,.016,5,true);if(k.low)return;strap(k,bronze,noseband,.011,5,true);strap(k,bronze,browband,.011,5,true);for(const c of cheeks)strap(k,bronze,c,.011,5)
 // Reins knotted on the neck.
 for(const q of [-1,1])strap(k,bronze,[[1.08,1.70,.26+q*.13],[.93,1.52,.20+q*.17],[.72,1.60,.02+q*.15],[.60,1.84,q*.06]],.010,5)
},{ry,s:[s,s,s*flat]})
// An officer's saddle, the cloak rolled behind it, and the boots.
const saddle=(k:Craft)=>{
 const top=(x:number)=>1.575+.30*max(0,x-.02)**1.5*2+.10*max(0,-x-.18)**1.4,half=(x:number)=>.30-.05*abs(x)
 k.skin(bronze,16,14,(u,v)=>{const x=-.47+.80*u,g=(v-.5)*2.5,q=half(x)+.022;return [x,top(x)+.012-q*.98*(1-cos(g)),q*1.04*sin(g)]},{t:.02,back:false})
 k.skin(bronze,12,12,(u,v)=>{const x=-.22+.46*u,e=2*u-1,g=(v-.5)*(1.6+.5*cos(e*1.4)),q=half(x)+.05,rise=.10*e**4+.05*max(0,e)**3;return [x,top(x)+.055+rise-q*(1-cos(g)),q*sin(g)]},{t:.04,back:false})
 k.ball(bronze,-.33,1.70,0,[.085,.085,.30],12)
 for(const s of [-1,1])for(const e of [-.1,.1])k.rod(bronze,[-.33,1.62,s*.12+e*.2],[-.33,1.79,s*.12+e*.2],.093,.093,9)
 for(const s of [-1,1]){
  const z=s*.40;strap(k,bronze,[[.05,1.52,s*.30],[.05,1.20,s*.39],[.05,.97,z]],.013,5);k.bar(bronze,[[-.02,.90],[.05,1.0],[.12,.90],[.12,.87],[-.02,.87]],z,.018,.05,true)
  // Heel to the front: he does not ride any more.
  k.in(.05,.885,z,()=>{k.turn(bronze,[[0,0],[.052,.0],[.055,.10],[.074,.30],[.080,.40],[.070,.405],[.066,.36],[0,.35]],0,.03,0,{n:12,s:[1.12,1,.9]});k.ball(bronze,-.085,.035,0,[.135,.042,.048],9);k.box(bronze,.035,-.01,0,.06,.045,.075);k.rod(bronze,[.06,.05,0],[.115,.055,0],.009,.006,5);k.ball(bronze,.125,.055,0,.016,6)})
 }
}
const patina=(p:P3,m:P3):P3=>{
 const a=rough(p[0]*2.2,p[1]*1.1,p[2]*2.2),run=noise(p[0]*9,p[1]*.9,p[2]*9),up=clip(m[1]*.8+.35);let t:P3=[.8+.4*a,.8+.4*a,.8+.4*a]
 t=blend(t,over(0x4d3a26,0x5f8a78),.80*step(.40,.72,up*.55+run*.35+a*.22));return blend(t,[.35,.33,.32],.8*step(.1,-.75,m[1]))
}
const pigeon=(k:Craft,x:number,y:number,z:number,ry:number)=>{if(k.low)return;const m=M('stone',0x6d737b,{rough:.7,wear:0}),d=M('stone',0x3a4148,{rough:.6,wear:0});k.in(x,y,z,()=>{k.ball(m,0,.09,0,[.125,.062,.06],9);k.ball(d,-.13,.095,0,[.10,.018,.032],6);k.ball(d,.085,.155,0,[.042,.052,.040],7);k.ball(d,.12,.19,0,.029,7);k.rod(d,[.14,.188,0],[.168,.18,0],.008,.003,4);for(const s of [-1,1])k.rod(M('paint',0xb5574a),[.0,.0,s*.022],[.01,.05,s*.02],.006,.006,4)},{ry})}
// Cast in four lengths and painted every ten years, so that the leaves on it have gone soft.
export const gaslight=(k:Craft,x:number,z:number,h:number,ry=0,m:Mat=black)=>k.in(x,0,z,()=>{
 stone(k,granite,0,.17,0,.62,.12,.62,{j:.004});prism(k,m,[[.25,.22],[.25,.30],[.19,.36],[.17,.92],[.21,.96],[.21,1.02],[.13,1.10]],8,0,0,0)
 k.turn(m,[[.12,1.08],[.13,1.16],[.085,1.26],[.078,h*.52],[.105,h*.535],[.105,h*.555],[.07,h*.57],[.056,h-1.02],[.10,h-.98],[.10,h-.94],[.05,h-.90],[.05,h-.80]],0,0,0,{n:k.low?7:14})
 if(!k.low){for(let i=0;i<8;i++){const a=i*PI/4;k.rod(m,[.088*cos(a),1.28,.088*sin(a)],[.078*cos(a),h*.51,.078*sin(a)],.012,.010,4)}
  for(const s of [-1,1]){k.rod(m,[0,h-1.12,0],[s*.40,h-1.12,0],.018,.014,6);k.ball(m,s*.42,h-1.12,0,.030,7)}}
 // The lantern widens upwards and has a hat with a chimney. Four mantles hang in it.
 const L=h-.80;prism(k,m,[[.06,L-.02],[.155,L],[.155,L+.04]],4,0,0,0,PI/4);prism(k,lamp(0xffcf8a,1.55,{rough:.2}),[[.145,L+.04],[.245,L+.60]],4,0,0,0,PI/4);prism(k,m,[[.29,L+.60],[.29,L+.65],[.17,L+.80],[.11,L+.82],[.11,L+.90],[.15,L+.92],[.04,L+1.0],[.05,L+1.05],[0,L+1.12]],4,0,0,0,PI/4)
 for(let i=0;i<4;i++){const a=PI/4+i*PI/2,c=cos(a),s=sin(a);k.rod(m,[.155*c,L+.03,.155*s],[.262*c,L+.62,.262*s],.013,.013,4);if(!k.low){k.ball(m,.29*c,L+.68,.29*s,.026,6)}}
},{ry})
const island=oval(3.75,2.95),lamps:[number,number,number][]=[[-1.55,2.05,.2],[5.55,-1.05,.5]]
const mourner=(g:G)=>{
 const {k,l,r}=g;fine(g)
 const kerb=round(island.all/(k.low?2.2:.94));aged(k,()=>{for(let i=0;i<kerb;i++){const w=island.all/kerb,p=island.at((i+.5)/kerb,.02);stone(k,granite,p.x,.055,p.z,w-.012,.27+.012*r(),.30,{ry:p.ry+.012*(r()-.5),b:.022,j:.008})}},weathered({moss:.35,soot:.5}))
 // Wet flags. Under a lamp they have its colour.
 const glow=(x:number,z:number)=>max(...lamps.map(([u,v])=>Math.exp(-(hypot(x-u,z-v)**2)/1.9)))
 aged(k,()=>{if(k.low)k.box(york[0],0,.06,0,7.4,.21,5.5);paving(k,york,(x,z)=>!(hypot(x+4.35,z+.35)<.95),13.4,5.5,.176,.62,{gap:.018,span:z=>3.75+Math.sqrt(max(.1,2.82**2-z*z)),mat:(x,z)=>{const a=glow(x,z);return a>.12?M('sandstone',[0x8d8778,0x90866f,0x988f7b][round(abs(x*7))%3],{rough:.24,wear:.3,glow:.16*a}):undefined}})
  k.box(M('soil',0x3a3026,{wear:0,rough:1}),0,.07,0,7.4,.14,5.5,{b:0})},([x,y,z])=>{const a=rough(x*.9,y,z*.9),d=.70+.42*a;return [d,d,d*1.02]})
 puddle(k,.6,.186,2.15,1.05,.34,2);puddle(k,-2.4,.186,-1.5,.8,.42,5);if(!k.low)puddle(k,3.9,.186,1.9,.55,.30,8)
 // The plinth: two steps that people sit on, a die of three courses, a moulding that throws the rain off.
 const X=1.55,Z=-.45
 aged(k,()=>{
  for(const [w,d,y,n] of [[4.5,2.65,.30,5],[3.75,2.0,.54,4]] as const)for(const s of [-1,1])for(let i=0;i<n;i++)stone(k,portland,X+(i-(n-1)/2)*w/n+.02*(r()-.5),y,Z+s*d/4,w/n-.008,.25,d/2-.006,{b:.03,j:.012})
  for(let j=0;j<3;j++){const n=j%2?3:2,w=2.75;for(const s of [-1,1])for(let i=0;i<n;i++)stone(k,portland,X+(i-(n-1)/2)*w/n,.665+.31+j*.62,Z+s*.33,w/n-.007,.613,.655,{b:.012,j:.006,seg:.2,seed:i+j*5+s})}
  k.in(X,0,Z,()=>{for(const [y,h,w,d] of [[.70,.09,2.95,1.49],[2.56,.08,2.90,1.45],[2.66,.13,3.12,1.66],[2.76,.07,2.92,1.46]])stone(k,portland,0,y,0,w,h,d,{b:.025,j:.005,seg:k.low?undefined:.35})})
 },(p,m)=>{const t=weathered({moss:.55,soot:.62,foot:1.1})(p,m),under=step(1.5,2.55,p[1])*step(.45,.75,noise(p[0]*5+m[0],p[1]*.35,p[2]*5));return blend(t,[.42,.41,.40],.6*under*(1-abs(m[1])))})
 // Four of his kind walk along the front in low relief, and on the back is only the date of the letting.
 aged(k,()=>{
  k.box(bronze,X,1.62,Z+.675,2.05,1.02,.03,{b:.008});for(const [y,h] of [[1.10,.05],[2.14,.05]])k.box(bronze,X,y,Z+.69,2.12,h,.055);for(const s of [-1,1])k.box(bronze,X+s*1.04,1.62,Z+.69,.05,1.08,.055)
  if(!k.low){for(let i=0;i<4;i++)charger(k,X-.66+i*.42,1.155+.02*(i%2),Z+.69,.37-.012*(i%3),0,.17);for(const [x,h] of [[-.42,.95],[.60,.98]])k.rod(bronze,[X+x,1.15,Z+.73],[X+x+.02,1.15+h,Z+.72],.007,.005,5)}
  k.box(bronze,X,1.9,Z-.675,1.1,.34,.03)
 },(p,m)=>{const t=patina(p,m);return blend(t,over(0x4d3a26,0xb98a42),.7*step(.55,.85,noise(p[0]*3,p[1]*3,7))*step(1.9,1.3,p[1]))})
 aged(k,()=>{k.box(bronze,X+.05,2.85,Z,2.5,.10,1.0,{b:.03})
  k.in(X-.12,2.89,Z,()=>{charger(k,0,0,0,1);if(!k.low)saddle(k)},{s:1.36})},(p,m)=>{const t=patina(p,m),hand=Math.exp(-(hypot(p[0]-X-.50,p[1]-3.05,p[2]-Z-.22)**2)*14);return blend(t,over(0x4d3a26,0xd8a850),.85*hand)})
 pigeon(k,X-.82,5.08,Z+.02,2.6);pigeon(k,X+1.42,2.79,Z+.50,.7)
 // The wreath leans where the step meets the die. Paper poppies, a week old.
 k.in(X-.72,.98,Z+.86,()=>k.bar(M('wicker',0x3a4a28),Array.from({length:12},(_,i)=>[.34*cos(i*PI/6),.34*sin(i*PI/6)]),0,.10,.08,true),{rx:-.22})
 for(let i=0,n=k.low?16:62;i<n;i++){const a=i*2.39996,q=.34+.09*(r()-.5),y=.98+q*sin(a),z=Z+.93-.22*(y-.98),red=i%5>1;l.card(red?'poppies':'box',X-.72+q*cos(a),y,z+.03*r(),red?.17:.22,red?.17:.22,{yaw:(r()-.5)*.8,pitch:.2+(r()-.5)*.6,roll:r()*6.3,bloom:red,tint:red?C([0xb3161c,0x8f1218,0xc4252a][i%3]):undefined,sway:.02,n:[0,.3,1]})}
 // The seat round the plane tree, six bays of slats and one slat gone.
 const S=-4.35,B=-.35;for(let i=0;i<6;i++){const a=i*PI/3+.2,b=a+PI/3,P=(q:number,t:number,y:number):P3=>[S+q*(cos(a)+(cos(b)-cos(a))*t),y,B+q*(sin(a)+(sin(b)-sin(a))*t)]
  for(const [q,y] of k.low?[[1.22,.60]]:[[1.06,.605],[1.18,.60],[1.30,.60],[1.42,.605]])if(!(i===4&&q===1.42)){const p=P(q,0,y),e=P(q,1,y);k.in((p[0]+e[0])/2,y,(p[2]+e[2])/2,()=>k.box(M('oak',0x6d5a42,{rough:.5,wear:.6}),0,0,0,hypot(e[0]-p[0],e[2]-p[2])-.01,.034,k.low?.42:.095,{b:.008}),{ry:-Math.atan2(e[2]-p[2],e[0]-p[0])})}
  if(!k.low)for(const y of [.80,.98])strap(k,black,[P(1.0,0,y),P(1.0,1,y)],.013,5);strap(k,black,[P(1.40,0,.17),P(1.36,0,.58),P(1.0,0,.58),P(.98,0,1.02)],.02,5)}
 for(const [x,z,ry] of lamps)gaslight(k,x,z,4.9+.12*(x>0?1:0),ry)
 // Leaves of the plane, as large as a hand, against everything that stops them.
 const tan=[0xf0b878,0xd89a58,0xf4cc80,0xe0c890].map(c=>C(c).multiplyScalar(1.3));fallen(g,'oldleaf',150,i=>{const a=r()*6.3,q=i%3?1.2+1.9*r()**1.5:3*r();const x=S+q*1.35*cos(a)*(i%3?1:2.3)+(i%3?0:3),z=B+q*.95*sin(a);return island.in(x,z,.5)?[x,island.in(x,z,.08)?.18:.012,z]:[S+1.1*cos(a),.18,B+1.1*sin(a)]},.15,tan)
 l.tuft('grass',S+.55,.16,B+.3,.3,.2,3);l.tuft('grass',S-.5,.16,B+.4,.35,.22,3)
}
// The old gate of the paddock. The wall it stood in is gone but for its two stumps, one leaf has not been shut for years.
const red=M('brick',0x8a5240,{wear:.6,rough:.9}),old=M('brick',0x744a3c,{wear:.7,rough:.95})
const pier=(g:G,X:number,top:boolean)=>{
 const {k,r}=g,h=3.9
 aged(k,()=>{
  stone(k,portland,X,.20,0,1.42,.40,1.42,{b:.03,seg:.35});stone(k,portland,X,.46,0,1.30,.12,1.30,{b:.03})
  for(let j=0;j<6;j++){const y=.52+j*(h-.52)/6,q=(h-.52)/6;k.box(j===2?old:red,X,y+q/2,0,1.02,q,1.02,{b:.004})
   for(const s of [-1,1])for(const e of [-1,1]){const w=(j+(s*e>0?1:0))%2?.36:.24;if(k.low&&e<0)continue;stone(k,quoins[(j*3+(s>0?1:0)+(e>0?2:0)+(top?1:0))%4],X+s*(.53-w/2),y+q/2,e*(.53-(.60-w)/2),w,q-.012,.60-w,{b:.014,j:.010,seg:k.low?undefined:.2})}}
  for(const [y,q,w] of [[h+.05,.10,1.16],[h+.24,.28,1.04],[h+.44,.12,1.24],[h+.55,.10,1.44],[h+.63,.06,1.34]])stone(k,portland,X,y,0,w,q,w,{b:.018,j:.004,seg:k.low?undefined:.4})
  if(top){stone(k,portland,X,h+.78,0,.62,.24,.62,{b:.02});k.turn(portland,[[.20,h+.90],[.13,h+.97],[.16,h+1.04],[.30,h+1.13],[.37,h+1.30],[.36,h+1.46],[.27,h+1.62],[.12,h+1.74],[.05,h+1.84],[0,h+1.86]],X,0,0,{n:18});if(!k.low)for(let i=0;i<14;i++)for(let j=0;j<4;j++){const a=(i+j*.5)*PI/7,y=h+1.17+j*.12,q=.35-.05*abs(j-1)-.03*j;k.ball(portland,X+(q-.025)*cos(a),y,(q-.025)*sin(a),[.055,.075,.055],8)}}
  // The other pineapple came down in the great storm. Its iron pin still stands there, and a gull has used it.
  else{k.rod(M('rust'),[X,h+.62,0],[X+.02,h+.95,.01],.022,.018,6);stone(k,portland,X+.12,h+.70,-.1,.50,.09,.40,{ry:.3,j:.03})}
 },weathered({moss:.55,soot:.60,foot:1.1}))
 // What is left of the wall.
 const s=Math.sign(X);aged(k,()=>{let y=0,j=0;while(y<(s>0?1.75:1.15)){const len=(s>0?1.05:1.25)*(1-.32*y*(.7+.5*r()));k.box(j%3?red:old,X+s*(.51+len/2),y+.112,0,len,.224,.34,{b:.004});y+=.225;j++}},weathered({moss:.8,soot:.4,foot:1.2}))
}
const leaf=(k:Craft,x:number,z:number,ry:number,s:number)=>k.in(x,0,z,()=>{
 const w=1.36,H=(u:number)=>2.45+.62*(s>0?u/w:u/w)**1.6;for(const u of [.03,w-.03])k.box(black,s*u,(H(u)+.12)/2,0,.055,H(u)-.12,.055);for(const [y,t] of [[.18,.06],[.95,.05],[1.12,.05],[2.30,.05]])k.box(black,s*w/2,y,0,w,t,.035)
 const n=k.low?5:9;for(let i=1;i<n;i++){const u=w*i/n,h=H(u);k.rod(black,[s*u,.18,0],[s*u,h,0],.012,.012,6);if(!k.low||i%2)k.turn(i%3?black:gilt({rough:.5}),[[.012,h],[.034,h+.05],[.012,h+.16],[0,h+.19]],s*u,0,0,{n:6});if(!k.low){k.rod(black,[s*(u-w/n/2),.18,0],[s*(u-w/n/2),.80,0],.010,.010,5);k.ball(black,s*(u-w/n/2),.83,0,.024,6)}}
 if(!k.low)for(const y of [1.42,1.98])for(const e of [-1,1])k.bar(black,Array.from({length:13},(_,i)=>{const t=i/12,a=e*(PI*1.7*t)+(e>0?0:PI),q=.20*(1-.72*t);return [s*w/2+e*.21+q*cos(a),y+q*sin(a)] as [number,number]}),0,.020,.024)
 k.box(black,s*(w-.10),1.03,0,.16,.22,.07);k.ball(M('brass',0xa98a4a,{metal:.8,rough:.35}),s*(w-.10),1.03,.06,.028,8)
},{ry})
const gate=(g:G)=>{
 const {k,l,r}=g;fine(g);const X=1.95
 pier(g,-X,true);pier(g,X,false);leaf(k,-X+.55,.05,.06,1);leaf(k,X-.55,-.05,-1.22,-1)
 // The overthrow: two arcs of flat iron with a scroll between them, and the lantern in the middle.
 const A=(q:number,y:number,n=k.low?6:14)=>Array.from({length:n+1},(_,i)=>{const t=PI*i/n;return [-q*cos(t)*1.0,3.95+y*sin(t)] as [number,number]});k.bar(black,A(1.5,1.05),0,.045,.05);k.bar(black,A(1.5,1.42),0,.035,.04)
 if(!k.low){for(let i=1;i<9;i++){const t=PI*i/9;k.rod(black,[-1.5*cos(t),3.95+1.05*sin(t),0],[-1.5*cos(t),3.95+1.42*sin(t),0],.010,.010,5)}for(const s of [-1,1])k.bar(black,Array.from({length:16},(_,i)=>{const t=i/15,a=PI*(.9-2.3*t),q=.34*(1-.8*t);return [s*(.72+q*cos(a)),4.42+q*sin(a)] as [number,number]}),0,.024,.03)}
 k.rod(black,[0,5.37,0],[0,4.86,0],.014,.014,5);const L=4.02;prism(k,black,[[.05,L-.04],[.13,L],[.13,L+.03]],6,0,0,0);prism(k,lamp(0xffcf8a,1.5,{rough:.2}),[[.12,L+.03],[.215,L+.52]],6,0,0,0);prism(k,black,[[.25,L+.52],[.24,L+.57],[.12,L+.72],[.06,L+.76],[.03,L+.86],[0,L+.88]],6,0,0,0);for(let i=0;i<6;i++){const a=PI/6+i*PI/3;k.rod(black,[.13*cos(a),L+.02,.13*sin(a)],[.228*cos(a),L+.53,.228*sin(a)],.010,.010,4)}
 // The stone sill in the gateway, hollow in the middle from two hundred years of wheels.
 aged(k,()=>{for(let i=0;i<4;i++)stone(k,york[i],-1.05+i*.70,.02+.01*r(),.02*(i%2),.69,.10,.72,{b:.02,j:.02})},weathered({moss:.5}))
 // Ivy has the left pier and is on its way along the iron.
 const side=(a:number,b:number):{p:P3,n:P3}|undefined=>{const t=a*4,f=Math.floor(t),u=(t-f-.5)*1.12,y=4.45*b**1.1,edge=noise(u*1.7+f*3,y*.95,2)*1.0+.46*(1-y/4.6)+(f===1||f===2?.16:-.02);if(edge<.53)return;const o=.54+(y>3.9?.12:0),q:[P3,P3][]=[[[u,y,o],[0,0,1]],[[-o,y,u],[-1,0,0]],[[-u,y,-o],[0,0,-1]],[[o,y,-u],[1,0,0]]];const [p,n]=q[f];return {p:[p[0]-X,p[1],p[2]],n}}
 climbing(g,'ivy',1500,.175,side,[0xffffff,0xd8e8b8,0xb8c890,0xe8d8a0].map(C));climbing(g,'ivy',60,.22,(a,b)=>({p:[-1.45*cos(PI*a*.42),4.0+1.25*sin(PI*a*.42)+.1*b,.03],n:[0,0,1]}));climbing(g,'ivy',110,.24,(a,b)=>({p:[-X-.55-1.15*a,.2+1.0*b*(1-.4*a),.19*(b>.5?1:-1)],n:[0,.3,b>.5?1:-1]}))
 const foot=(s:number)=>(t:number):[number,number]=>{const a=t*4,i=Math.floor(a),u=(a-i-.5)*1.5;return ([[u,.74],[-.74,u],[-u,-.74],[.74,-u]] as [number,number][])[i].map((v,e)=>e?v:v+s*X) as [number,number]};for(const s of [-1,1])tuftsAlong(g,s<0?'fern':'grass',k.low?7:15,foot(s),.38,.34,{gap:.3})
 tuftsAlong(g,'grass',k.low?5:14,t=>[(t<.5?-1:1)*(2.55+1.0*((t*2)%1)),.20*(t*7%1>.5?1:-1)],.34,.34);fallen(g,'oldleaf',40,i=>{const a=r()*6.3;return [(i%2?-X:X)+1.0*cos(a)*(.8+r()*.5),.01,1.0*sin(a)*(.8+r()*.5)]},.10,[0xf0b878,0xe0c080].map(c=>C(c).multiplyScalar(1.3)))
}
export const london:readonly Isle[]=[
 {name:'The troop horse',feet:[[-4,0,3.2,5],[-2,0,3.2,5],[0,0,3.2,6],[2,0,3.2,6],[4,0,3.2,6]],build:mourner,grown:[[-4.35,-.35,15.4,14.5,'leaf1']]},
 {name:'The paddock gate',out:true,feet:[[-2.45,0,1.5,6],[-1.0,0,.85,6],[2.35,0,1.35,6],[.6,-.7,1.35,4]],build:gate}
]
