// The town on the slope left of the temple. Blocks of flats of the sixties stand along streets that follow
// the hill: white, ochre and bare concrete, every balcony with its own idea of an awning, on the roofs the
// tanks that the sun heats. Stairs climb where a street would be too steep. One house has waited for its
// top floor since the money ran out.
import type {Object3D} from 'three'
import {stand} from './behind'
import {Body,type P3} from './body'
import {Face,hip} from './joinery'
import {aerial,lot,motor,washed,washing} from './lived'
import {coat,patch,weathered} from './stucco'
import {paint} from './surfaces'

const {sin,cos,PI,min,max,round,floor,hypot,atan2}=Math
// How the ground lies there, every 30 metres from x -380 and z -360 on.
const lie=[[16.8,17.5,17.6,17.0,15.8,14.0,11.6,8.7,5.7,3.1,1.1],[16.7,18.0,18.6,18.4,17.4,15.8,13.3,10.2,6.8,3.7,1.2],[16.5,18.4,19.5,19.5,18.5,16.9,14.5,11.2,7.4,4.0,1.3],[15.8,18.4,19.9,19.7,18.6,17.2,15.0,11.6,7.8,4.2,1.4],[15.0,17.7,19.4,19.2,18.1,16.7,14.6,11.5,7.9,4.4,1.5],[14.0,16.6,18.3,18.4,17.4,16.0,12.8,9.6,6.8,4.0,1.4],[12.8,15.2,16.8,17.2,16.4,14.9,11.5,6.9,4.5,2.7,1.1],[11.2,13.2,14.8,15.4,14.9,13.3,10.0,5.7,2.4,1.2,.6],[9.4,11.0,12.4,13.1,12.7,11.2,8.4,4.7,1.8,.4,.1],[7.4,8.6,9.7,10.4,10.2,9.2,6.9,3.9,1.5,.3,.0]]
const lies=(x:number,z:number)=>{const u=min(9.999,max(0,(x+380)/30)),v=min(8.999,max(0,(z+360)/30)),i=floor(u),j=floor(v),f=u-i,g=v-j;return (lie[j][i]*(1-f)+lie[j][i+1]*f)*(1-g)+(lie[j+1][i]*(1-f)+lie[j+1][i+1]*f)*g}
// A street runs level round the hill. Seen from the ring it begins and ends at a bearing.
type Way=P3[]
const way=(y:number,a0:number,a1:number):Way=>{const l:Way=[];for(let a=a0;a<=a1;a+=.7){const t=a*PI/180;let r=130;while(r<440&&lies(r*sin(t),30-r*cos(t))<y)r+=2;if(r<436)l.push([r*sin(t),y,30-r*cos(t)])}return l}
type Flat={x:number,y:number,z:number,yaw:number,w:number,d:number,n:number,kind:number,s:number}
const streets:Way[]=[[4.2,-53,-27.6],[8.4,-55,-27],[12.4,-55,-30.5],[15.8,-54,-33],[18.4,-52.5,-36]].map(([y,a,b])=>way(y,a,b))
// Lots of uneven width along the upper side of every street, now and then an empty one, and a gap for the stairs.
const steps=[-48.6,-40.2,-34.4]
const flats:Flat[]=streets.flatMap((l,j)=>{const o:Flat[]=[];let at=0,i=0,k=0;const L=[0];for(let q=1;q<l.length;q++)L.push(L[q-1]+hypot(l[q][0]-l[q-1][0],l[q][2]-l[q-1][2]));const on=(d:number):P3=>{while(k<L.length-2&&L[k+1]<d)k++;const t=(d-L[k])/((L[k+1]-L[k])||1);const p=l[k],q=l[k+1];return [p[0]+(q[0]-p[0])*t,p[1],p[2]+(q[2]-p[2])*t]}
 while(at<L[L.length-1]-9){const s=lot([j,i,3]),w=9.5+8.5*lot([i,j,5]),a=on(at),c=on(at+w),m:P3=[(a[0]+c[0])/2,0,(a[2]+c[2])/2],b=atan2(m[0],30-m[2])*180/PI;i++;at+=w+(s<.3?.02:s<.8?1.4+3*s:4+5*s);if(steps.some(q=>Math.abs(q-b)<1.5)||lot([i,j,9])<.09)continue
  const yaw=atan2(-(c[2]-a[2]),c[0]-a[0])+.14*(lot([i,j,2])-.5),d=8.5+3.5*lot([j,i,7]),back=3.6+1.6*lot([i,j,8]);o.push({x:m[0]-back*sin(yaw),y:lies(m[0],m[2]),z:m[2]-back*cos(yaw),yaw,w,d,n:s<.17?2:3+floor(2.7*lot([i,j,4])),kind:s<.17?1:lot([i,j,6])<.06?2:0,s})}
 return o})
// Nothing that the survey found on this slope stays: the blocks and streets need the room.
export const taken=(x:number,z:number,h?:number)=>x<-104&&x>-372&&z<-88&&z>-330&&(h?true:flats.some(f=>hypot(f.x-f.d/2*sin(f.yaw)-x,f.z-f.d/2*cos(f.yaw)-z)<f.w*.62+1.5)||streets.some(l=>l.some(p=>hypot(p[0]-x,p[2]-z)<4.5)))

const plaster=[0xf4efe3,0xeadcbd,0xf1ead9,0xe2c391,0xf6f3ec,0xd9ab7c,0xe9e4d8,0xd8d3c6],cloth=[0xc79a3f,0x4f7358,0xb9653a,0xdcd2ba,0x3f6a86,0xc79a3f],level=3.05
const concrete=()=>paint('concrete',0xa8a297),glass=()=>paint('glass',0x32444a),white=()=>paint('render',0xf4f1e8),iron=()=>paint('steel',0x3a4348)
// Water hot from the sun: a dark panel to the south, the white drum above it.
function solar(b:Body,f:Face,u:number,v:number,o:number,s:number,low:boolean){
 const t=.8+.35*s;b.quad(paint('glass',0x1d2c3f),f.at(u-t,v+.15,o+.9),f.at(u+t,v+.15,o+.9),f.at(u+t,v+1.15,o-.1),f.at(u-t,v+1.15,o-.1));b.pipe(paint('steel',s<.8?0xe9ecec:0xb9bfc0),[f.at(u-t*.95,v+1.45,o-.3),f.at(u+t*.95,v+1.45,o-.3)],.3,low?5:9,.3,true);if(!low)for(const e of [-.7,.7])b.bar(iron(),f.at(u+e*t,v,o-.3),f.at(u+e*t,v+1.2,o-.3),.05,.05,false)
}
function block(b:Body,g:Flat,low:boolean){
 const f=new Face(b,g.x,g.y,g.z,g.yaw),{w,d,n,s}=g,R=(k:number)=>lot([g.x,g.z,k]),W=paint('render',plaster[floor(R(1)*plaster.length)]),h=.5+n*level,C=concrete(),near=(e:number)=>f.way(e,0,0)[0]*-g.x+f.way(e,0,0)[2]*(30-g.z)>0
 // Bare frame: slabs on posts, iron that waits for the next storey.
 if(g.kind===2){for(let i=0;i<=3;i++)f.box(C,-w/2,w/2,i*level-(i?0:3.5),i*level+.22,-d,0,i?'':'b');for(let i=0;i<3;i++)for(const u of [-w/2+.3,0,w/2-.3])for(const o of [-.3,-d+.3])f.box(C,u-.17,u+.17,i*level+.2,(i+1)*level,o-.17,o+.17,'tb');for(const u of [-w/2+.3,0,w/2-.3])for(const e of [-.1,.1])b.bar(paint('steel',0x7c4a33),f.at(u+e,3*level,-.3),f.at(u+e*1.5,3*level+1.3+.4*R(u+e),-.3+e),.03,.03,false);f.box(paint('brick',0xb5694a),-w/2+.5,-.2,.22,level*.8,-.5,-.3,'b');f.box(paint('brick',0xb5694a),.2,w/2-.5,level+.22,level*2,-.5,-.3,'b');return}
 const T=weathered(g.x,0,h,1.1,1.2);f.box(paint('stone',0xb9ad92),-w/2,w/2,-5,.02,-d,.02,'bt');coat(f,W,-w/2,w/2,0,h,T,true);for(const e of [-1,1]){const q=f.turned(e*w/2,0,-d/2,e*PI/2);if(!near(e)){b.quad(C,q.at(-d/2,0),q.at(d/2,0),q.at(d/2,h),q.at(-d/2,h));continue}const blind=R(8+e)<.4;coat(q,blind?C:W,-d/2,d/2,0,h,weathered(g.z+e,0,h),true)
   if(!blind)for(let i=0;i<n;i++)for(const u of [-d*.24,d*.2]){if(lot([i,u,g.x])<.2)continue;const x=u+.5*(R(11)-.5),v=.5+i*level+.95,t=lot([u,i,g.z]);q.sheet(paint('timber',t<.5?0xe9e6dc:0x7d6a4c),x-.62,v-.06,x+.62,v+1.36,.02);if(t<.7)q.sheet(glass(),x-.5,v+(t<.35?0:.5),x+.5,v+1.3,.05);if(!low&&t>.55)q.box(paint('sheet',0xe4e4de),x+.75,x+1.5,v-.1,v+.45,.02,.34,'k')}}
 b.quad(C,f.at(-w/2,h,0),f.at(w/2,h,0),f.at(w/2,h,-d),f.at(-w/2,h,-d));{const q=f.turned(0,0,-d,PI);b.quad(W,q.at(-w/2,0),q.at(w/2,0),q.at(w/2,h),q.at(-w/2,h))}
 if(g.kind===1){hip(f,{u0:-w/2-.4,u1:w/2+.4,o0:-d-.4,o1:.4,v:h,rise:1.9,tiles:[paint('brick',0xb06a48),paint('brick',0xc07a54)],trim:white(),step:low?2.4:.8})}
 // The street door and a shop with its shutter down, or the hall on posts where the cars stand.
 const shop=R(2);f.sheet(shop<.5?paint('sheet',shop<.25?0x8d958f:0x5f7f8c):glass(),-w/2+.6,.1,w/2-3,2.7,.03);f.sheet(paint('timber',0x5a4330),w/2-2.2,.1,w/2-1,2.5,.03)
 const own=cloth[floor(R(3)*cloth.length)],bays=w>13?3:2,solid=R(4)<.45,rail=solid?W:R(4)<.75?iron():white(),deep=1.25+.4*R(5)
 for(let i=1;i<n;i++){const v=.5+i*level,cut=R(6)<.3?w/bays:0,u0=-w/2+.15+(R(6)<.15?cut:0),u1=w/2-.15-(R(6)>=.15?cut:0)
  washed(b,[.93,.92,.9],()=>f.box(white(),u0,u1,v-.17,v,0,deep,low?'kb':'k'));if(!low)washed(b,[.5,.48,.46],()=>b.quad(white(),f.at(u0,v-.175,0),f.at(u1,v-.175,0),f.at(u1,v-.175,deep),f.at(u0,v-.175,deep)))
  if(solid){f.box(rail,u0,u1,v,v+.92,deep-.1,deep,low?'kb':'b')}else{f.box(rail,u0,u1,v+.93,v+1,deep-.06,deep,'k');if(low)f.box(rail,u0,u1,v+.42,v+.5,deep-.04,deep,'kb');else for(let u=u0+.1;u<u1;u+=.34)f.box(rail,u,u+.035,v,v+.95,deep-.05,deep-.02,'tbk')}
  for(let j=0;j<bays;j++){const u=-w/2+(j+.5)*w/bays,q=lot([i,j,g.x]),t=lot([j,i,g.z]),e=w/bays*.40;f.sheet(glass(),u-e*.8,v+.05,u+e*(q<.3?.2:.75),v+2.3,.04);if(q>.25&&q<.6)f.sheet(paint('timber',q<.42?0xd9d4c4:0x6f5a3e),u-e*.8,v+.05,u-e*.05,v+2.3,.07)
   if(u<u0||u>u1)continue
   // The awning: mostly the colour the house once agreed on, let down as far as this family likes it.
   if(t<.62){const c=t<.47?own:cloth[floor(q*cloth.length)],D=.35+1.25*lot([q,t,1]),o=deep*(.55+.45*lot([t,q,2]))+.12,A=paint('canvas',c),N=low?2:5;for(let k=0;k<N;k++){const a=u-e*1.08+2.16*e*k/N,z=a+2.16*e/N,y=.82+.2*q+(k%2?.07:0);washed(b,[y,y,y],()=>b.leaf(A,f.at(a,v+2.62-D,o),f.at(z,v+2.62-D,o),f.at(z,v+2.68,.06),f.at(a,v+2.68,.06),f.way(0,1)))}}
   else if(!low&&t>.86)washing(f,u,v+.9,e*1.3,deep+.05,q)
   if(!low&&q>.72){const p=f.at(u+e*.7,0,deep*.6);b.turn(paint('canvas',q>.86?0x3f6a34:0x5b7d3c),p[0],p[2],[[.1,g.y+v+.3],[.42,g.y+v+.7],[.3,g.y+v+1.3],[.05,g.y+v+1.5]],6)}}
 }
 if(!low&&R(7)<.5)patch(f,(R(12)-.5)*w*.6,1.2+R(13)*2,.5,R(14))
 // On the roof: a parapet, the hut over the stairs, tanks, a wood of aerials.
 if(g.kind!==1){const P=R(9)<.6?W:white();for(const [a,c,o0,o1] of [[-w/2,w/2,-.15,0],[-w/2,-w/2+.15,-d,0],[w/2-.15,w/2,-d,0]])f.box(P,a,c,h,h+.75,o0,o1,'b')
  const u=(R(10)<.5?-1:1)*(w/2-2.2);f.box(W,u-1.5,u+1.5,h,h+2.6,-d*.75,-d*.35,'b');f.box(C,u-1.8,u+1.8,h+2.6,h+2.78,-d*.8,-d*.3);for(let i=0,c=1+floor(3*R(15));i<c;i++)solar(b,f,-u*.9+(i-1)*2.5*Math.sign(u),h+.1,-d*(.3+.2*lot([i,g.x,1])),lot([i,g.z,2]),low)
  if(R(16)<.8)aerial(b,f.at(u*.3,h,-d*.5),2.6+1.4*R(17),R(18)*6);if(R(16)<.35)solar(b,f,u,h+2.8,-d*.5,R(19),low)
  // A set back top floor with a roof of slats over the terrace.
  if(n>3&&R(20)<.5){f.box(W,-u*.6-2.6,-u*.6+2.6,h,h+2.8,-d,-d*.62,'b');for(let i=0,c=low?4:9;i<=c;i++)f.box(paint('timber',0x8a6a48),-u*.6-2.6+5.2*i/c-.06,-u*.6-2.6+5.2*i/c+.06,h+2.4,h+2.55,-d*.62,-d*.25,'k')}}
}
// Walls of field stone hold the streets, lamps and cars stand on them.
function street(b:Body,l:Way,j:number,low:boolean){
 const S=paint('stone',0xc4b698),A=paint('concrete',0x8f8a80),m=low?2:1;for(let i=0;i+m<l.length;i+=m){const p=l[i],q=l[i+m],x=q[0]-p[0],z=q[2]-p[2],r=hypot(x,z)||1,N=[-z/r,x/r],e=(o:number,P:P3,h:number):P3=>[P[0]+N[0]*o,P[1]+h,P[2]+N[1]*o],s=.86+.24*lot([i,j,6]);if(steps.some(a=>{const b=atan2(p[0],30-p[2])*180/PI;return Math.abs(a-b)<.5}))continue
  b.quad(A,e(4.6,p,.12),e(4.6,q,.12),e(-4.6,q,.12),e(-4.6,p,.12));washed(b,[s,s*.99,s*.96],()=>{b.quad(S,e(4.6,p,-4),e(4.6,q,-4),e(4.6,q,1),e(4.6,p,1),[1,0,0]);b.quad(S,e(4.6,p,1),e(4.6,q,1),e(4.2,q,1),e(4.2,p,1))})
  const t=lot([j,i,8]);if(i%(low?6:3)===j%3){const g=e(4,p,0);b.pipe(iron(),[g,[g[0],g[1]+5,g[2]],[g[0]-N[0]*1.4,g[1]+5.4,g[2]-N[1]*1.4]],.07,4)}if(!low&&t<.4)motor(b,...e(2.6,p,.12),atan2(x,z),[0xdadcda,0x8c2f2a,0x3c4d63,0xc9b98a,0x2c2e30][floor(t*12.4)])}
}
// The stairs from one street to the next, white along the edges as every spring.
function stairs(b:Body,low:boolean){
 const at=(l:Way,a:number)=>l.reduce((m,p)=>Math.abs(atan2(p[0],30-p[2])*180/PI-a)<Math.abs(atan2(m[0],30-m[2])*180/PI-a)?p:m),S=paint('stone',0xd8cdb4)
 for(const [k,a] of steps.entries())for(let j=0;j+1<streets.length;j++){const p=at(streets[j],a+.5*sin(j*2+k)),q=at(streets[j+1],a+.5*sin(j*2+2+k)),n=low?5:14,r=hypot(q[0]-p[0],q[2]-p[2])||1,N=[-(q[2]-p[2])/r*1.7,(q[0]-p[0])/r*1.7]
  for(let i=0;i<n;i++){const e=(t:number,s:number,h:number):P3=>{const x=p[0]+(q[0]-p[0])*t,z=p[2]+(q[2]-p[2])*t;return [x+N[0]*s,max(lies(x,z),p[1]+(q[1]-p[1])*t)+h,z+N[1]*s]},t=i/n,u=(i+1)/n,y=e(u,0,.5)[1],T=(c:P3):P3=>[c[0],y,c[2]],B=(c:P3):P3=>[c[0],y-6,c[2]],[c0,c1,c2,c3]=[e(t,-1,0),e(t,1,0),e(u,1,0),e(u,-1,0)].map(T)
   washed(b,[i%2?.95:1.05,i%2?.94:1.03,i%2?.9:1],()=>{b.quad(S,c0,c1,c2,c3);b.quad(S,B(c0),B(c1),c1,c0)});for(const s of [-1,1])b.bar(white(),[e(t,s,0)[0],y+.1,e(t,s,0)[2]],[e(u,s,0)[0],y+.35,e(u,s,0)[2]],.4,.6,false)}}
}
// The church of the town: a dome of red tiles on a drum, windows deep as a cannon's.
function parish(b:Body,low:boolean){
 const l=streets[2],p=l[round(l.length*.56)],yaw=atan2(-p[0],30-p[2]),y=p[1],f=new Face(b,p[0]-6*sin(yaw),y,p[2]-6*cos(yaw),yaw),W=paint('render',0xf0e2c4),t=[paint('brick',0xb5613f),paint('brick',0xc4714a)],n=low?10:20,c=f.at(0,0,-8),r=(q:number[][])=>q.map(([a,h])=>[a,y+h]);f.box(W,-6,6,-5,8,-16,0,'b');f.box(W,-9,9,-5,6,-11,-5,'b');hip(f,{u0:-6.4,u1:6.4,o0:-16.4,o1:.4,v:8,rise:2.6,tiles:t,trim:W,step:low?1.6:.6});b.turn(W,c[0],c[2],r([[3.7,8.4],[3.7,13],[4,13.1],[4,13.4]]),n);b.turn(t[0],c[0],c[2],r([[4.1,13.4],[3.8,15],[2.9,16.5],[1.5,17.4],[0,17.7]]),n);b.bar(white(),[c[0],y+17.6,c[2]],[c[0],y+19.4,c[2]],.14,.14);b.bar(white(),f.at(-.55,18.8,-8),f.at(.55,18.8,-8),.14,.14)
 for(let i=0;i<8;i++){const a=yaw+(i+.5)*PI/4,q=new Face(b,c[0]+3.7*sin(a),y,c[2]+3.7*cos(a),a);q.box(glass(),-.4,.4,9.6,12.2,0,.05,'k')}for(const u of [-3.4,0,3.4])f.box(glass(),u-.5,u+.5,3.4,6,0,.05,'k');f.box(paint('timber',0x6b3f2a),-1,1,0,2.8,0,.1,'kb')
 for(const s of [-1,1]){f.box(W,s*7.2-1.2,s*7.2+1.2,-5,12.5,-2.6,-.2,'b');f.box(glass(),s*7.2-.5,s*7.2+.5,9.4,11.6,-.2,-.15,'k');hip(f,{u0:s*7.2-1.6,u1:s*7.2+1.6,o0:-3,o1:.2,v:12.5,rise:1.5,tiles:t,trim:W,step:1.4})}
}
export function polis(root:Object3D,low:boolean){const b=new Body(),p=streets[2][round(streets[2].length*.56)];for(const g of flats)if(hypot(g.x-p[0],g.z-p[2])>15)block(b,g,low);for(const [j,l] of streets.entries())street(b,l,j,low);stairs(b,low);parish(b,low);stand(root,b,'Town on the slope',1.1,.8)}
