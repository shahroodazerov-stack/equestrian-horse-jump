// What stands round the lawn at Markopoulo: the house of the judges, the big screen on its two posts, the ring of cloth over the way in,
// a horse box and a jeep against the wall, four masts that lean over the ring, the second stand and the hall behind.
import {pieces} from './real/pieces'
import * as T from 'three'
import {lamp} from '../bulbs'
import {glazing,pane as room} from '../glazing'
import {group} from '../mesh'
import {hurdles} from './athens-bank'
import {hash,left} from './athens-plan'
import {second} from './athens-second'
import {pictureOf,type Signs} from './athens-signs'
import {Body,type P3} from './body'
import {lorries} from './lorries'
import {masts} from './real/masts'
import type {Stage,Wall} from './real/stage'
import {vehicles} from './real/vehicles'
import {paint,settle} from './surfaces'

const {PI,sin,cos,max,min,floor}=Math
const white=()=>paint('render',0xf1f0eb),steel=()=>paint('steel',0xdfe0dc),zinc=()=>paint('zinc',0xb9bdbd),dark=()=>paint('render',0x24272a)
// ---------------------------------------------------------------- the judges
// Two storeys, white render. The upper one leans out over the lawn, all glass, and six shells of cloth lie on it like awnings.
function judges(s:Stage,b:Body,q:Signs){
 const {low}=s,rooms=group(s.root),W=white(),D=dark(),F=steel(),glass=paint('glass',0x2c3a40),navy=paint('steel',0x16306e),x0=-5,x1=6.3,z0=65.2,z1=74,y1=3.86,rail=zinc()
 const front=(m:T.Material,a:number,c:number,h0:number,h1:number,z:number)=>b.quad(m,[a,h0,z],[c,h0,z],[c,h1,z],[a,h1,z],[1,0,0])
 // The print is cut out where the low windows sit. Laid over them it swallowed them from across the ring: a print is drawn a little
 // nearer than it hangs.
 const f=q.face('house'),cut=(a:number,c:number,h0:number,h1:number)=>q.print.poly([[a,h0,z0],[c,h0,z0],[c,h1,z0],[a,h1,z0]],([[a,h0],[c,h0],[c,h1],[a,h1]] as const).map(([x,y])=>[f[0]+(f[2]-f[0])*(x1-x)/(x1-x0),f[1]+(f[3]-f[1])*(y+.05)/(y1+.05)] as [number,number]))
 cut(x1,x0,-.05,2.24);cut(x1,x0,3.2,y1);cut(x1,6.08,2.24,3.2);cut(2.6,2.3,2.24,3.2);cut(-1.22,x0,2.24,3.2)
 b.quad(W,[x0,-.05,z0],[x0,-.05,z1],[x0,y1,z1],[x0,y1,z0]);b.quad(W,[x0,-.05,z1],[x1,-.05,z1],[x1,6.9,z1],[x0,6.9,z1]);b.quad(W,[x1,-.05,67.3],[x1,-.05,z0],[x1,y1,z0],[x1,y1,67.3])
 // The low strip of windows: two and two, sliding frames.
 for(const [a,c] of [[6.05,2.62],[2.28,-1.2]] as const){front(D,a+.05,c-.05,2.22,3.22,z0+.16);for(const i of [0,1]){const u=a+(c-a)*i/2,v=a+(c-a)*(i+1)/2;b.hue=i?[.8,.85,.85]:[1.15,1.15,1.1];room(rooms,i?0x2c3a40:0x43525a,(u+v)/2,2.72,z0-.035,u-v-.12,.70,.02);rooms.children[rooms.children.length-1].rotation.y=PI;b.hue=undefined;b.bar(F,[v,2.3,z0-.04],[v,3.14,z0-.04],.07,.05,false)}for(const y of [2.31,3.13])b.bar(F,[a+.05,y,z0-.04],[c-.05,y,z0-.04],.07,.06,false);b.bar(F,[a+.02,2.3,z0-.04],[a+.02,3.14,z0-.04],.07,.05,false)}
 // ---- the glass front. o: how far it stands out over the lawn at a height
 const X0=-5.75,X1=6.02,n=6,o=(y:number)=>z0-.38-.26*(y-y1),P=(x:number,y:number,e=0):P3=>[x,y,o(y)-e],pane=(m:T.Material,a:number,c:number,h0:number,h1:number,e=0)=>b.quad(m,P(a,h0,e),P(c,h0,e),P(c,h1,e),P(a,h1,e),[1,0,0])
 b.quad(paint('render',0xcfcdc5),[X1,y1,o(y1)],[X1,y1,z0],[X0,y1,z0],[X0,y1,o(y1)]);pane(F,X1,X0,y1,6.86)
 for(let i=0;i<n;i++){const a=X1+(X0-X1)*i/n-.1,c=X1+(X0-X1)*(i+1)/n+.1,g=.85+.35*hash(i,6);pane(navy,a,c,3.98,4.62,.075);b.hue=undefined
  // Behind it sit the judges and whoever keeps the time: glazing.ts looks into a room for each bay.
  for(const [h0,h1] of [[4.76,6.05],[6.18,6.78]] as const){const y=(h0+h1)/2,[x,,z]=P((a+c)/2,y,.035);room(rooms,[0x3d4a50,0x46555b,0x2f3a40][floor(3*hash(i,2))],x,y,z,a-c,h1-h0,.02);rooms.children[rooms.children.length-1].rotation.set(Math.atan(.26),PI,0,'YXZ')}}
 for(let i=0;i<=n;i++){const x=X1+(X0-X1)*i/n;b.bar(F,P(x,y1,.05),P(x,6.86,.05),.15,.1,false)}for(const y of [y1+.03,4.69,6.11,6.84])b.bar(F,P(X1,y,.05),P(X0,y,.05),.12,y<4?.16:.1,false)
 // Sides of the upper floor: glass near the front, a wall behind.
 for(const [x,e] of [[X1,1],[X0,-1]] as const){const Q=(z:number,y:number,k=0):P3=>[x+e*k,y,z],f=(m:T.Material,za:number,zb:number,h0:number,h1:number,k=0)=>{const A=Q(za,h0,k),B=Q(zb,h0,k),C=Q(zb+(zb<66?-.26*(h1-h0):0),h1,k),E=Q(za,h1,k);e>0?b.quad(m,A,B,C,E,[0,0,1]):b.quad(m,B,A,E,C,[0,0,1])};f(W,z1,o(y1),y1,6.86);f(glass,66.5,o(4.75)+.12,4.75,6.1,.02);f(glass,66.5,o(6.2)+.12,6.2,6.78,.02);b.bar(F,[x,4.7,66.55],[x,6.8,66.55],.09,.09,false)}
 b.quad(W,[X0,y1,o(y1)],[X0,y1,z1],[x0,y1,z1],[x0,y1,o(y1)])
 // ---- the roof: each shell sags between two ribs and droops over the front
 const shell=paint('canvas',0xf3f1e6),m=low?4:8;for(let i=0;i<n;i++){const a=X1+.2+(X0-X1-.4)*i/n,c=X1+.2+(X0-X1-.4)*(i+1)/n,at=(u:number,v:number):P3=>[a+(c-a)*u,6.9+.34*sin(PI*u)*(1-.35*v)-.13*(1-v)*(1-v)+.03*(hash(i,1)-.5),o(6.9)-.5+(70.6-o(6.9)+.5)*v];for(let j=0;j<m;j++)for(let k=0;k<(low?1:3);k++){const w=low?1:3;b.quad(shell,at(j/m,(k+1)/w),at(j/m,k/w),at((j+1)/m,k/w),at((j+1)/m,(k+1)/w),[0,0,1])}for(let j=0;j<m;j++){const A=at(j/m,0),B=at((j+1)/m,0);b.leaf(shell,[A[0],A[1]-.13,A[2]+.03],[B[0],B[1]-.13,B[2]+.03],B,A)}}
 b.quad(paint('sheet',0xe5e4dd),[X0,6.88,z1],[X1,6.88,z1],[X1,6.94,70.4],[X0,6.94,70.4]);b.slab(paint('sheet',0xb9bcba),0,7.12,72.2,2.3,.42,2.6,'b');b.slab(zinc(),4.4,7.2,72.4,.9,.62,.8,'b');b.pipe(zinc(),[[-4.8,6.9,71],[-4.8,9.2,71]],.03,low?3:5);b.pipe(zinc(),[[-4.8,8.6,70.5],[-4.8,8.6,71.5]],.012,3)
 // ---- the side with the stairs: a wing a storey and a half high with a balcony, a landing, eight steps to the yard
 const X2=8.7,X3=7.55,Z=67.3,ZB=69.4;b.quad(W,[X2,-.05,Z],[x1,-.05,Z],[x1,4.62,Z],[X2,4.62,Z]);b.quad(W,[X2,-.05,ZB],[X2,-.05,Z],[X2,4.62,Z],[X2,4.62,ZB]);b.quad(W,[X3,4.62,Z],[X1,4.62,Z],[X1,6.9,Z],[X3,6.9,Z]);b.quad(W,[X3,4.62,ZB],[X3,4.62,Z],[X3,6.9,Z],[X3,6.9,ZB]);b.quad(W,[X1,4.62,ZB],[X3,4.62,ZB],[X3,6.9,ZB],[X1,6.9,ZB]);b.quad(W,[x1,-.05,z1],[x1,-.05,ZB],[x1,y1,ZB],[x1,y1,z1]);b.quad(paint('concrete',0xb9b2a2),[X3,4.63,ZB],[X2,4.63,ZB],[X2,4.63,Z],[X3,4.63,Z]);b.quad(W,[x1,-.05,ZB],[X2,-.05,ZB],[X2,4.62,ZB],[x1,4.62,ZB]);b.quad(paint('sheet',0xe5e4dd),[X1,6.91,ZB],[X3,6.91,ZB],[X3,6.91,Z],[X1,6.91,Z])
 const win=(a:number,c:number,h0:number,h1:number,z=Z)=>{front(F,a+.05,c-.05,h0-.05,h1+.05,z-.05);const w=(a+c)/2;front(glass,a,w+.03,h0,h1,z-.10);front(glass,w-.03,c,h0,h1,z-.10);b.slab(paint('concrete',0xd8d5cb),w,h0-.09,z-.07,a-c+.2,.05,.16,'')};win(7.36,6.5,5.5,6.35);win(8.5,7.6,2.25,3.15);win(7.36,6.72,2.25,3.05)
 for(const [z,e] of [[65.75,66.95]] as const){b.quad(F,[x1+.012,2.2,e+.05],[x1+.012,2.2,z-.05],[x1+.012,3.2,z-.05],[x1+.012,3.2,e+.05]);for(const [u,v] of [[e,(z+e)/2+.03],[(z+e)/2-.03,z]] as const)b.quad(glass,[x1+.03,2.25,u],[x1+.03,2.25,v],[x1+.03,3.15,v],[x1+.03,3.15,u])}
 b.slab(paint('steel',0x3a4348),8.0,1.05+1.03,Z-.02,.92,2.05,.05,'k');for(const [x,y,z] of [[8,3.5,Z-.12],[6.9,3.35,Z-.12],[x1+.1,3.5,66.3]] as const)b.slab(paint('steel',0x2a2c2e),x,y,z,.16,.12,.2,'')
 b.quad(paint('concrete',0xd9d5c9),[x1,1.02,Z],[9.3,1.02,Z],[9.3,1.02,65.3],[x1,1.02,65.3]);b.quad(W,[9.3,-.05,65.3],[x1,-.05,65.3],[x1,1.02,65.3],[9.3,1.02,65.3]);b.quad(W,[9.3,-.05,Z],[9.3,-.05,65.3],[9.3,1.02,65.3],[9.3,1.02,Z]);b.quad(W,[X2,-.05,Z],[9.3,-.05,Z],[9.3,1.02,Z],[X2,1.02,Z])
 for(let i=0;i<5;i++)b.slab(paint('concrete',i%2?0xd3cfc2:0xdcd8cc),9.3+.15+.3*i,(1.02-.17*(i+1))/2,66.3,.3,1.02-.17*(i+1),1.9,'b')
 const bars=(pts:readonly P3[],h=1)=>{for(const f of [1,.55]){b.pipe(rail,pts.map(p=>[p[0],p[1]+h*f,p[2]] as P3),.022,low?3:5)}for(const p of pts)b.pipe(rail,[p,[p[0],p[1]+h,p[2]]],.02,low?3:5)};bars([[x1+.1,1.02,65.36],[7.8,1.02,65.36],[9.25,1.02,65.36],[11.05,0,65.36]]);bars([[9.25,1.02,67.2],[11.05,0,67.2]])
 glazing(s.sc,rooms,s.night,false,'Windows of the ring judges',false,.10,{line:.06,far:[.21,.32,.35]});rooms.removeFromParent()
 bars([[X3,4.62,Z+.06],[X2-.06,4.62,Z+.06],[X2-.06,4.62,ZB-.06],[X3,4.62,ZB-.06]])
 // ---- the bridge that brings the jury from the square to the upper floor
 const deck=paint('concrete',0xbab3a3);b.slab(deck,1.65,4.42,80.2,2.7,.32,12.5,'');for(const x of [.36,2.94])bars([[x,4.58,z1],[x,4.58,77],[x,4.58,80],[x,4.58,83],[x,4.58,86.4]]);for(const z of [78.2,81.8])b.slab(deck,1.65,2.1,z,1.6,4.3,.36,'b')
 // They sit behind the glass on the balcony side and lean on the rail when nobody jumps.
 for(const [x,y,z,yaw,sit] of [[8.1,4.63,68.1,PI+.3,0],[7.9,4.63,68.8,PI-.5,0],[8.6,1.03,65.9,PI+.2,0],[10.9,0,68.6,2.5,0]] as const)s.guests.push({x,y,z,yaw,size:.95+.08*hash(x,z),width:.95,kind:floor(hash(z,x)*8),shirt:floor(hash(x,2)*3),phase:hash(x,3)*6.28,lean:0,shade:1,row:0,seated:!!sit})
}
// ---------------------------------------------------------------- the screen
function screen(s:Stage,b:Body):Wall{
 const {low}=s,x0=-29.7,x1=-15.5,y0=2.35,y1=8.85,z=65.9,mid=(x0+x1)/2,D=paint('steel',0x23272c),F=paint('steel',0x3a4047),grey=paint('zinc',0x7f8688)
 b.slab(D,mid,(y0+y1)/2,z+.52,x1-x0,y1-y0,.95,'');b.bar(F,[x0-.05,y0,z],[x1+.05,y0,z],.12,.14);for(const x of [x0,x1])b.bar(F,[x,y0,z],[x,y1,z],.14,.12,false)
 // Louvres over the picture: a dark band of thirty flaps, where the air goes in.
 for(let i=0,n=low?10:21;i<n;i++){const a=x0+.1+(x1-x0-.2)*i/n,c=x0+.1+(x1-x0-.2)*(i+1)/n-.06,g=.7+.6*hash(i,5);b.hue=[g,g,g*1.08];b.quad(paint('steel',0x39424c),[c,y1-.52,z-.05],[a,y1-.52,z-.05],[a,y1-.03,z+.02],[c,y1-.03,z+.02],[1,0,0])}b.hue=undefined
 for(const x of [-26.4,-18.9]){b.bar(grey,[x,0,z+.5],[x,y0,z+.5],.42,.34,false);b.slab(paint('concrete',0xb7b0a2),x,.12,z+.5,1.4,.34,1.2,'b');for(const e of [-1,1])b.bar(grey,[x+e*.05,y0-.1,z+.5],[x+e*1.7,.6,z+1.9],.1,.1,false)}
 b.bar(grey,[-26.4,1.6,z+.5],[-18.9,1.6,z+.5],.2,.26,false)
 return {x:mid,y:5.3,z:z-.075,yaw:PI,w:13.7,h:5.75}
}
// Under and beside the screen lies what the builders of the course have no use for today: poles, wings, planks.
const paints=[[0xc23b2e,0xf1efe8],[0x2465a8,0xf1efe8],[0x2f7d55,0xf1efe8],[0xd9a62b,0xf1efe8],[0xd7772c,0xf1efe8],[0x1f2f63,0xe8c14a]]
function pole(b:Body,a:P3,c:P3,k:number,low:boolean){const [p,q]=paints[k%paints.length],n=low?3:7;for(let i=0;i<n;i++){const v=(t:number):P3=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t,a[2]+(c[2]-a[2])*t];b.pipe(paint('timber',i%2?q:p),[v(i/n),v((i+1)/n)],.05,low?4:6)}}
function store(b:Body,low:boolean){
 let k=1;for(const [x,z,yaw,rows] of [[-24.4,69.4,.06,3],[-20.2,70.6,-.1,2],[-30.6,71.8,.2,3]] as const){const c=cos(yaw),n=sin(yaw),at=(u:number,y:number,v:number):P3=>[x+u*c+v*n,y,z-u*n+v*c];for(const u of [-1.2,1.2]){b.bar(paint('timber',0x9a8462),at(u,0,-.7),at(u,.5,-.7),.09,.09);b.bar(paint('timber',0x9a8462),at(u,0,.7),at(u,.5,.7),.09,.09);b.bar(paint('timber',0x9a8462),at(u,.5,-.8),at(u,.5,.8),.09,.09)}
  for(let j=0;j<rows;j++)for(let i=0;i<7-j;i++)pole(b,at(-1.75+.2*(hash(k,1)-.5),.6+.092*j,-.42+.115*i+.057*j),at(1.75+.2*(hash(k,2)-.5),.6+.092*j,-.42+.115*i+.057*j),floor(hash(k++,3)*6),low)}
 // Wings lean against the posts, painted for shows long past.
 for(const [i,[x,z,yaw,c]] of ([[-27.9,67.9,.2,0xe9e6dc],[-22.6,68.1,-.15,0x2f7d55],[-21.2,67.8,.1,0xb9862f],[-17.4,68.2,.3,0x2b5c9c],[-16.8,69,-.2,0xe9e6dc]] as const).entries()){const m=paint('timber',c),k=cos(yaw),n=sin(yaw),at=(u:number,y:number,v=0):P3=>[x+u*k+v*n,y,z-u*n+v*k],h=1.45+.25*hash(i,3);for(const u of [-.4,.4])b.bar(m,at(u,0),at(u,h,.12),.09,.07);for(let j=0;j<(low?3:6);j++)b.bar(m,at(-.4,.2+j*(h-.3)/(low?2.4:5.4),.03),at(.4,.2+j*(h-.3)/(low?2.4:5.4),.03),.05,.06,false);b.bar(m,at(0,.06,-.35),at(0,.06,.35),.08,.08)}
 // A dozen poles stand upright against the wall on the left, where the bank comes down.
 for(let i=0;i<11;i++)pole(b,[-37.3-.1*hash(i,4),.02,64.2+.23*i],[-38.4,3.3,64.6+.22*i+.3*(hash(i,5)-.5)],floor(hash(i,8)*6),low)
}
// ---------------------------------------------------------------- the way in
// A ring of aluminium with navy cloth stretched round it, sunk at the foot so that it stands as an arch.
export const door={x:32.2,z:60.5,r:2.28,y:1.4}
function arch(b:Body,q:Signs,low:boolean){
 const {x,z,r,y}=door,w=.46,d=.5,a0=-.615,n=low?18:44,f=q.face('ring'),at=(t:number,k:number,o:number):P3=>{const a=PI+a0*-1-(PI-2*a0)*t;return [x-(r-k)*cos(a)*-1,y+(r-k)*sin(a),z+o]}
 // t runs from the left foot, as seen from the lawn, over the top to the right one.
 for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,F=(t:number,k:number)=>at(1-t,k,-d/2),B=(t:number,k:number)=>at(t,k,d/2)
  q.print.quad(F(t0,w),F(t1,w),F(t1,0),F(t0,0),f,[t0,t1]);q.print.quad(B(t0,w),B(t1,w),B(t1,0),B(t0,0),f,[t0,t1])
  const m=paint('canvas',0x1a2d60);b.quad(m,at(t0,0,d/2),at(t1,0,d/2),at(t1,0,-d/2),at(t0,0,-d/2));b.quad(m,at(t0,w,-d/2),at(t1,w,-d/2),at(t1,w,d/2),at(t0,w,d/2))}
 for(const k of [0,1]){const p=at(k,w/2,0);b.slab(paint('steel',0x2a2e33),p[0],.05,p[2],.9,.1,1.5,'b');for(const o of [-.45,.45])b.slab(paint('concrete',0x9d978b),p[0]+(k?.12:-.12),.2,p[2]+o,.4,.22,.34,'b')}
}
// ---------------------------------------------------------------- poles, tents
// A flag in the north wind of July, on a pole of its own: a national one or cloth with a print. dir: 0 is +x, a quarter turn +z.
function flag(s:Stage,b:Body,x:number,y:number,z:number,h:number,w:number,t:number,dir:number,force:number,team:string,art?:(c:CanvasRenderingContext2D)=>void){
 const {low}=s;b.pipe(paint('zinc',0xdadddc),[[x,y,z],[x,y+h,z]],.045,low?4:6,.03);b.turn(paint('zinc',0xdadddc),x,z,[[.05,y+h],[.05,y+h+.07],[0,y+h+.1]],5);s.flown.push({at:[x,y+h-.08,z],w,h:t,team,dir,force,art})
}
// A box for two horses on one axle, white sheet over a frame, the ramp up. The ambulance of the ring has a cross on it.
function horsebox(b:Body,x:number,z:number,y:number,yaw:number,mark:number,low:boolean){
 const c=cos(yaw),n=sin(yaw),at=(u:number,h:number,v:number):P3=>[x+u*c+v*n,y+h,z-u*n+v*c],skin=paint('steel',0xe9eae7),trim=zinc(),black=paint('fibre',0x1b1c1e),w=.86,m=low?3:6
 // From behind over the top to the nose: the roof is round at both ends.
 const line:[number,number][]=[[-1.7,.42],[-1.72,1.95],...Array.from({length:m},(_,i)=>{const a=PI/2*(i+1)/m;return [-1.72+.28*(1-cos(a)),1.95+.3*sin(a)] as [number,number]}),...Array.from({length:m},(_,i)=>{const a=PI/2*(i+1)/m;return [1.15+.6*sin(a),2.25-.6*(1-cos(a))] as [number,number]}),[1.8,.42]]
 for(let i=1;i<line.length;i++){const [p,q]=[line[i-1],line[i]];b.quad(skin,at(p[0],p[1],w),at(q[0],q[1],w),at(q[0],q[1],-w),at(p[0],p[1],-w))}for(const e of [1,-1])for(let i=2;i<line.length;i++){const P=[line[0],line[i-1],line[i]].map(o=>at(o[0],o[1],e*w)) as [P3,P3,P3];e>0?b.tri(skin,P[0],P[2],P[1]):b.tri(skin,P[0],P[1],P[2])}
 for(const e of [1,-1]){const o=e*(w+.012),q=(k:T.Material,u0:number,u1:number,h0:number,h1:number,f=o)=>e>0?b.quad(k,at(u0,h0,f),at(u1,h0,f),at(u1,h1,f),at(u0,h1,f)):b.quad(k,at(u1,h0,f),at(u0,h0,f),at(u0,h1,f),at(u1,h1,f))
  for(const u of [-1.68,-.55,.6])b.bar(trim,at(u,.42,o),at(u,2.1,o),.04,.02,false);for(const h of [.46,1.2])b.bar(trim,at(-1.7,h,o),at(1.78,h,o),.05,.03,false);q(paint('glass',0x2b363c),.75,1.15,1.6,1.86);q(paint('fibre',mark),-.12,.12,1.32,2.0,o*1.006);q(paint('fibre',mark),-.34,.34,1.54,1.78,o*1.006);q(paint('fibre',mark),-1.6,-.62,1.62,1.74)
  b.pipe(black,[at(-.1,.34,e*.68),at(-.1,.34,e*(w+.08))],.34,low?8:14,.34,true);b.pipe(trim,[at(-.1,.34,e*(w+.03)),at(-.1,.34,e*(w+.1))],.19,low?6:9,.17,true);b.bar(skin,at(-.6,.74,e*(w+.06)),at(.4,.74,e*(w+.06)),.24,.05)}
 // The nose: a long window of tinted plastic, two vents, a band in the colour of the yard, stone chips along the bottom, lamps at the corners.
 {const N=(k:T.Material,v0:number,v1:number,h0:number,h1:number,d=.012)=>{const u=(h:number)=>1.8-(h-.42)*.0407+d;b.quad(k,at(u(h0),h0,v1),at(u(h0),h0,v0),at(u(h1),h1,v0),at(u(h1),h1,v1))};N(black,-.62,.62,1.20,1.56);N(paint('glass',0x2b363c),-.58,.58,1.24,1.52,.018);N(paint('fibre',mark),-w,w,.96,1.08);N(paint('steel',0x9a9c98),-w,w,.43,.64);for(const v of [-.4,.4]){N(trim,v-.12,v+.12,.76,.86);for(let i=0;i<(low?0:3);i++)N(black,v-.10,v+.10,.778+.026*i,.788+.026*i,.018)}for(const v of [-.76,.76])N(paint('fibre',0xd98a2b),v-.05,v+.05,.70,.78);for(const v of [-w+.02,w-.02])b.bar(trim,at(1.81,.44,v),at(1.762,1.62,v),.05,.03,false)}
 b.bar(trim,at(1.7,.45,.5),at(2.9,.5,0),.08,.08);b.bar(trim,at(1.7,.45,-.5),at(2.9,.5,0),.08,.08);b.pipe(trim,[at(2.7,.04,0),at(2.7,.95,0)],.035,low?4:6);b.slab(black,...at(2.7,.09,0),.12,.18,.08,'');b.slab(paint('fibre',0x8f1f1c),...at(-1.74,.62,.6),.04,.12,.22,'');b.slab(paint('fibre',0x8f1f1c),...at(-1.74,.62,-.6),.04,.12,.22,'')
}
function tent(b:Body,x:number,z:number,w:number,yaw:number,colour:number,low:boolean,h=2.2){
 const c=cos(yaw),n=sin(yaw),at=(u:number,y:number,v:number):P3=>[x+u*c+v*n,y,z-u*n+v*c],r=w/2,m=paint('canvas',colour),leg=zinc(),k=[[-r,r],[r,r],[r,-r],[-r,-r]] as const,peak=at(0,h+w*.23,0);for(let i=0;i<4;i++){const [a,d]=k[i],[e,f]=k[(i+1)%4];b.pipe(leg,[at(a,0,d),at(a,h,d)],.028,low?3:5);b.tri(m,at(a,h,d),at(e,h,f),peak);b.tri(m,at(e,h-.02,f),at(a,h-.02,d),[peak[0],peak[1]-.05,peak[2]]);b.leaf(m,at(a,h-.24,d),at(e,h-.24,f),at(e,h,f),at(a,h,d))}
 b.slab(paint('timber',0xe4e0d4),...at(0,.72,0),1.8,.04,.7,'');for(const u of [-.8,.8])b.bar(leg,at(u,0,0),at(u,.7,0),.05,.05,false)
}
// A round table of the bar with three chairs pushed back as people left them, and a parasol of cream canvas on a foot of concrete.
function table(b:Body,x:number,z:number,k:number,low:boolean){
 const top=paint('fibre',0xe8e6df),leg=paint('zinc',0xb9bdbd),cloth=paint('canvas',[0xe6dfcd,0xdcd5c4,0x2c4168][k]),h=2.42+.08*k,R=1.36,n=6,tilt=.05*(k-1),at=(i:number,r:number,y:number):P3=>[x+r*cos(i/n*2*PI+k),y+tilt*r*cos(i/n*2*PI),z+r*sin(i/n*2*PI+k)]
 b.turn(top,x,z,[[.02,.70],[.42,.705],[.425,.73],[0,.735]],low?8:16);b.pipe(leg,[[x,.05,z],[x,h+.12,z]],.022,low?4:6);b.turn(paint('concrete',0xa9a79f),x,z,[[.25,0],[.25,.07],[.05,.10]],low?6:12)
 for(let i=0;i<n;i++){b.leaf(cloth,at(i,0,h),at(i,R,h-.42),at(i+1,R,h-.42),at(i+1,0,h));b.leaf(cloth,at(i,R,h-.42),at(i,R*1.01,h-.60),at(i+1,R*1.01,h-.60),at(i+1,R,h-.42));if(!low)b.pipe(leg,[at(i,.03,h-.5),at(i,R*.62,h-.27)],.009,3)}
 for(let i=0;i<3;i++){const t=i*2.1+k*1.3,d=.72+.25*hash(i,k),cx=x+d*cos(t),cz=z+d*sin(t),yaw=-t-PI/2+.7*(hash(k,i)-.5),c=cos(yaw),q=sin(yaw),v=(u:number,y:number,w:number):P3=>[cx+u*c+w*q,y,cz-u*q+w*c],m=paint('fibre',0xf0efea)
  b.leaf(m,v(-.22,.44,.2),v(.22,.44,.2),v(.22,.45,-.22),v(-.22,.45,-.22));b.leaf(m,v(-.22,.45,-.22),v(.22,.45,-.22),v(.20,.86,-.32),v(-.20,.86,-.32));for(const u of [-.2,.2]){b.pipe(m,[v(u,0,.24),v(u,.45,.2)],.017,3);b.pipe(m,[v(u,0,-.28),v(u,.45,-.22)],.017,3)}}
}
// ---------------------------------------------------------------- what is seen over the walls
// The hall for the vet checks and winter shows: panels of a brick orange between grey ones, a low vault of sheet with ribs.
function hall(b:Body,low:boolean){
 const x0=-51,x1=31,z0=153,z1=214,h=12,grey=paint('precast',0xb5a69a),clay=paint('sheet',0xb06f49),roof=paint('sheet',0xd9d2b4),n=low?8:27,rise=(z:number)=>h+.3+1.5*sin(PI*(z-z0)/(z1-z0))
 for(let i=0;i<n;i++){const a=x1-(x1-x0)*i/n,c=x1-(x1-x0)*(i+1)/n,g=.93+.12*hash(i,2);b.hue=[g,g,g];b.quad(grey,[a,-1,z0],[c,-1,z0],[c,h,z0],[a,h,z0],[0,1,0]);b.hue=undefined}
 // The lower third is all doors: white roller shutters, dark openings between them and two leaves in the red of brick.
 const doors=[[29,24,0],[23,20.4,1],[19.6,13.6,0],[12.6,10,2],[6.4,1.2,1],[.2,-3.4,0],[-6.8,-9.4,2],[-10.4,-15.8,0],[-17,-22,1],[-23,-25.4,0],[-28.4,-34,1],[-35,-37.8,0],[-41,-47,1]] as const
 for(const [a,c,m] of doors)b.quad(m===0?paint('sheet',0xd8d8d2):m===1?paint('glass',0x3c4448):clay,[a,3.6,z0-.05],[c,3.6,z0-.05],[c,8.3-.6*(m===2?1:0),z0-.05],[a,8.3-.6*(m===2?1:0),z0-.05],[0,1,0])
 // Its ends are hung with sheet from a plinth of concrete up: brick orange faded by the sun, a grey panel here and there, a rail at every joint. High up a
 // band of windows, below a sliding door that is taller than a lorry and a small one beside it, pipes, lamps on arms, a ladder to the roof.
 const seam=paint('sheet',0x8d6448),trim=paint('sheet',0xe8e4d6),glass_=paint('glass',0x39434a),stone_=paint('concrete',0x9d958a),zinc_=paint('zinc',0xb9bcba),dark_=paint('render',0x1b1a19)
 for(const [x,e] of [[x0,-1],[x1,1]] as const){const k=low?6:20,wall=(m:ReturnType<typeof paint>,a:number,c:number,y0:number,y1:number,y2:number,o=0)=>{const X=x+e*o,P:[P3,P3,P3,P3]=[[X,y0,c],[X,y0,a],[X,y1,a],[X,y2,c]];e>0?b.quad(m,...P,[0,1,0]):b.quad(m,P[1],P[0],P[3],P[2],[0,1,0])}
  for(let i=0;i<k;i++){const a=z0+(z1-z0)*i/k,c=z0+(z1-z0)*(i+1)/k,g=.74+.13*hash(i,e+4),pale=!low&&(i===4||i===5||i===13||i===17);b.hue=[g,g,g];wall(pale?grey:clay,a,c,-.2,rise(a),rise(c));b.hue=undefined}
  wall(stone_,z0,z1,-1,1.15,1.15,.12);if(low)continue
  b.slab(stone_,x+e*.06,1.17,(z0+z1)/2,.16,.06,z1-z0,'')
  for(let i=0;i<=k;i++){const z=z0+(z1-z0)*i/k;b.slab(seam,x+e*.03,(1.1+rise(z))/2,z,.08,rise(z)-1.1,.07,'tb')}
  for(const y of [4.9,8.7])b.slab(seam,x+e*.05,y,(z0+z1)/2,.10,.09,z1-z0,'')
  for(let i=0;i<k;i++)b.bar(trim,[x+e*.35,rise(z0+(z1-z0)*i/k)+.02,z0+(z1-z0)*i/k],[x+e*.35,rise(z0+(z1-z0)*(i+1)/k)+.02,z0+(z1-z0)*(i+1)/k],.75,.34,false)
  for(let i=2;i<18;i++){if(i===9||i===10)continue;const z=z0+(z1-z0)*(i+.5)/k;b.slab(trim,x+e*.05,9.75,z,.14,1.35,2.5,'');b.slab(glass_,x+e*.10,9.75,z-.6,.08,1.12,1.05,'');b.slab(glass_,x+e*.10,9.75,z+.6,.08,1.12,1.05,'')}
  {const z=z0+19;b.slab(zinc_,x+e*.24,5.75,z+1.4,.16,.24,13.6,'');for(const u of [-1.55,1.55]){b.slab(paint('sheet',0xd3d0c6),x+e*.2,2.75,z+u+(u>0?.5:0),.10,5.6,3.05,'');for(const y of [1.2,3.3,5.3])b.slab(zinc_,x+e*.27,y,z+u+(u>0?.5:0),.05,.10,3.0,'')}
   b.slab(dark_,x+e*.13,2.75,z+.25,.06,5.5,.5,'');b.slab(paint('sheet',0x6f7678),x+e*.18,1.05,z+7.2,.10,2.1,1.0,'');b.slab(zinc_,x+e*.55,2.55,z+7.2,1.0,.06,1.5,'')}
  for(const z of [z0+.5,z0+15.3,z0+45.8,z1-.5]){b.pipe(zinc_,[[x+e*.2,0,z],[x+e*.2,rise(z)-.15,z]],.07,5);for(const y of [2.4,6.2,10])b.slab(zinc_,x+e*.16,y,z,.14,.05,.2,'')}
  for(const z of [z0+9,z0+29,z0+50]){b.bar(zinc_,[x+e*.1,7.5,z],[x+e*.95,7.75,z],.06,.06);b.slab(paint('fibre',0xcfd2cf),x+e*1.1,7.72,z,.5,.12,.3,'')}
  {const z=z0+38.6;for(const u of [-.22,.22])b.pipe(zinc_,[[x+e*.3,2.4,z+u],[x+e*.3,rise(z)+1,z+u]],.022,4);for(let y=2.6;y<13.6;y+=.34)b.bar(zinc_,[x+e*.3,y,z-.22],[x+e*.3,y,z+.22],.025,.025,false)}
  for(const [z,w,h_] of [[z0+31,2.2,1.3],[z0+34.2,1.3,1.0]] as const){b.slab(paint('fibre',0xcfd1cc),x+e*.75,.12+h_/2,z,.9,h_,w,'b');b.slab(dark_,x+e*1.21,.12+h_/2,z,.02,h_*.62,w*.72,'')}}
 if(!low){// The long side: joints between the slabs, a plinth, frames round the doors and the marks that rain leaves under them.
  b.slab(stone_,(x0+x1)/2,.1,z0-.07,x1-x0,2.2,.14,'k');for(let i=0;i<=n;i++)b.slab(paint('precast',0x8e8175),x1-(x1-x0)*i/n,5.4,z0-.02,.05,12.6,.05,'k');b.slab(paint('precast',0x9a8d80),(x0+x1)/2,8.95,z0-.03,x1-x0,.06,.06,'k')
  for(const [a,c] of doors){b.slab(trim,(a+c)/2,8.42,z0-.12,a-c+.5,.28,.26,'k');for(const u of [a,c])b.slab(trim,u,5.95,z0-.09,.18,4.8,.18,'k')}
  for(const x of [30.6,9,-7.8,-27,-50.6]){b.pipe(zinc_,[[x,0,z0-.16],[x,h-.1,z0-.16]],.08,5)}
  for(const x of [26.4,14.8,-1.4,-13,-31])b.slab(paint('fibre',0xcfd2cf),x,9.5,z0-.3,.5,.16,.42,'')}
 const k=low?4:9;for(let i=0;i<k;i++){const a=z0-1+(z1-z0+2)*i/k,c=z0-1+(z1-z0+2)*(i+1)/k,y=(z:number)=>rise(max(z0,min(z1,z)));b.quad(roof,[x0-.6,y(c),c],[x1+.6,y(c),c],[x1+.6,y(a),a],[x0-.6,y(a),a],[1,0,0])}b.bar(paint('sheet',0xefece0),[x0-.6,h+.12,z0-1],[x1+.6,h+.12,z0-1],.3,.5);if(!low)for(let i=0;i<41;i++){const x=x0+2*i+1;b.bar(roof,[x,h+.42,z0-1],[x,rise(z0+15)+.08,z0+15],.1,.16,false)}
 // Five gates of steel stand before it and carry the ducts.
 for(const x of [21.4,8.1,-5,-26.3,-39.3]){const m=paint('steel',0xa59c90);for(const e of [-1.75,1.75])b.bar(m,[x+e,0,150.6],[x+e,15.6,150.6],.4,.4,false);b.bar(m,[x-1.95,15.4,150.6],[x+1.95,15.4,150.6],.4,.42);b.bar(m,[x-1.75,9,150.6],[x-1.75,9,153],.24,.24,false);b.bar(m,[x+1.75,9,150.6],[x+1.75,9,153],.24,.24,false)}
}
// Which nations the photographs show there, counted from the gate.
const visitors=['FRA','ITA','BEL','AUT','IRL','GER','POL'] as const
// The lane from the stables after dark: lamps in cages on the high wall, their cable in a tube, and a mast on wheels with four heads
// and its generator, as it is hired for a week. web/light/floods.ts gives their light.
function dusk(s:Stage,b:Body){
 const {low}=s,bulbs=group(s.root),grey=paint('zinc',0x9a9e9f),dark=paint('steel',0x2c2f31),x=29.83
 for(const z of [85.4,94.6,104.2]){b.slab(grey,x+.05,3.42,z,.10,.22,.34,'l');b.slab(dark,x+.15,3.52,z,.14,.03,.36,'');lamp(bulbs,x+.14,3.42,z,.07,.13,.25);if(!low)for(const u of [-.09,0,.09])b.pipe(dark,[[x+.09,3.33,z+u],[x+.2,3.33,z+u],[x+.2,3.5,z+u]],.006,3)}
 b.pipe(grey,[[x+.03,3.72,83.2],[x+.03,3.72,104.2]],.016,low?3:5);if(!low)for(const z of [85.4,94.6,104.2])b.pipe(grey,[[x+.03,3.72,z],[x+.03,3.53,z]],.012,4)
 const X=36.6,Z=91.2,a=PI/2+.2,c=cos(a),n=sin(a),at=(u:number,y:number,v:number):P3=>[X+u*c+v*n,y,Z-u*n+v*c],hood=paint('steel',0xd8a424)
 const box=(m:T.Material,u:number,y:number,v:number,w:number,h:number,d:number)=>b.bar(m,at(u,y-h/2,v),at(u,y+h/2,v),w,d)
 box(hood,0,.86,.1,1.02,.72,1.5);box(dark,0,.46,.1,.96,.10,1.7);box(dark,0,1.235,.1,1.05,.03,1.54);for(const e of [-1,1]){b.pipe(paint('fibre',0x17181a),[at(e*.56,.29,.15),at(e*.74,.29,.15)],.29,low?8:16,.29,true);b.pipe(grey,[at(e*.70,.29,.15),at(e*.752,.29,.15)],.15,low?6:10,.13,true)
  b.quad(dark,...(e>0?[at(.515,.68,.7),at(.515,.68,.2),at(.515,1.02,.2),at(.515,1.02,.7)]:[at(-.515,.68,.2),at(-.515,.68,.7),at(-.515,1.02,.7),at(-.515,1.02,.2)]) as [P3,P3,P3,P3]);for(const v of [-.72,.95]){b.bar(grey,at(e*.5,.42,v),at(e*1.12,.42,v),.06,.06);b.pipe(grey,[at(e*1.12,.03,v),at(e*1.12,.7,v)],.025,low?4:6);b.slab(dark,...at(e*1.12,.02,v),.18,.03,.18,'b')}}
 b.bar(grey,at(0,.4,-.6),at(0,.42,-1.7),.08,.08);b.pipe(grey,[at(0,.03,-1.55),at(0,.62,-1.55)],.03,low?4:6)
 for(const [y0,y1,w] of [[.5,2.8,.13],[2.6,4.8,.10],[4.6,6.75,.07]] as const)b.bar(grey,at(0,y0,-.66),at(0,y1,-.66),w,w);b.bar(grey,at(-.75,6.72,-.66),at(.75,6.72,-.66),.06,.06)
 for(const [i,u] of [-.66,-.24,.24,.66].entries()){const t=.12*(hash(i,9)-.5);b.bar(dark,at(u,6.86+t,-.74),at(u,7.12+t,-.70),.34,.12);const p=at(u,6.98+t,-.81);lamp(bulbs,p[0],p[1],p[2],.05,.2,.26)}
 b.pipe(dark,[at(.1,1.3,-.6),at(.13,3.4,-.58),at(.08,5.2,-.6),at(.12,6.7,-.62)],.012,3)
}
export function yard(s:Stage,q:Signs){
 const {low}=s,b=new Body(),root=group(s.root),lit=s.night||s.evening;root.name='Yard of Markopoulo'
 judges(s,b,q);const wall=screen(s,b);store(b,low);arch(b,q,low)
 // ---- boards on the rail of the gate end, as long as the photographs show them
 const at=[29.4,26.5,23.7,18,14.1,10.4,6.4,2.8,-.1,-2.9,-5.2,-10.8,-14.2,-18.4,-24.5,-27.2],kinds=['navy','navy','purple','teal','oil','vets','white','navy','navy','taverna','wine','green','clay','purple','navy'],back=paint('timber',0xb9ab92),post=paint('timber',0xe9e6dc)
 for(const [i,k] of kinds.entries()){const a=at[i]-.03,c=at[i+1]+.03,e=.03*(hash(i,3)-.5),y=.04+.03*hash(i,6);q.one([a,y,60.06+e],[c,y,60.06-e],.93,k);b.quad(back,[c,y,60.1-e],[a,y,60.1+e],[a,y+.93,60.1+e],[c,y+.93,60.1-e]);b.bar(post,[a,0,60.16],[a,1.12,60.16],.09,.09);b.bar(post,[(a+c)/2,0,60.16],[(a+c)/2,1.05,60.16],.08,.08)}
 b.bar(post,[29.4,1.0,60.16],[-27.2,1.0,60.16],.05,.1,false)
 // The rail under the bank carries them too, white ones for the most part, no two lots the same length and a few places empty (1120, 0132 and 1993).
 {let z=57.4;const lot=['white','oil','navy','wine','white','taverna','navy','vets','','white','teal','wine','navy','oil','white','clay','white','navy','','','wine','white','purple','oil','navy','vets','white','navy','taverna','white','wine','','navy','white','oil'];for(let i=0;z>-58;i++){const l=2.7+1.7*hash(i,17),k=lot[i%lot.length],n=z-l;if(k){const e=.03*(hash(i,3)-.5),y=.04+.03*hash(i,6),A:P3=[left(z-.03)-.03+e,y,z-.03],C:P3=[left(n+.03)-.03-e,y,n+.03];q.one(A,C,.93,k);b.quad(back,[C[0]-.04,y,C[2]],[A[0]-.04,y,A[2]],[A[0]-.04,y+.93,A[2]],[C[0]-.04,y+.93,C[2]]);b.bar(post,[left(z)-.1,0,z],[left(z)-.1,1.1,z],.08,.08)}z=n}}
 // ---- the white board of the partners behind the way in, a wooden rail before the wall, a horse box and a jeep
 q.one([28,.7,66.6],[25.3,.7,66.5],2.2,'list');q.one([27.6,.3,65.4],[24.3,.3,65.4],.62,'navy');for(const x of [28,26.65,25.3])b.bar(steel(),[x,0,66.7],[x,2.9,66.7],.08,.08)
 // From the yard they see its back: ply in two sheets that rain has got into, battens, stays down to blocks of concrete.
 {const zinc_=zinc();for(const [i,[x0,x1]] of ([[25.3,26.65],[26.65,28]] as const).entries())for(const [j,[y0,y1]] of ([[.7,1.8],[1.8,2.9]] as const).entries()){const g=.80+.22*hash(i*3+j,8);b.hue=[g,g*(.98+.02*j),g*(.94+.05*i)];b.quad(paint('timber',0x9c8566),[x0+.004,y0+.004,66.68],[x1-.004,y0+.004,66.68],[x1-.004,y1-.004,66.68],[x0+.004,y1-.004,66.68])}b.hue=undefined
 for(const y of [.76,1.8,2.84])b.bar(paint('timber',0xb39a74),[25.3,y,66.72],[28,y,66.72],.07,.045,false);for(const x of [25.6,27.7]){b.pipe(zinc_,[[x,2.3,66.76],[x+.05,.12,68.1]],.024,low?4:6);b.slab(paint('concrete',0xb4ac9c),x+.05,.09,68.15,.62,.18,.4,'b')}}
 {const m=paint('timber',0x8f6a48),l=[[30,71.2],[27.9,71],[25.2,70.9],[22.6,71.1],[20,70.9],[17.4,71],[14.6,70.8],[11.9,71]] as const;for(const [i,p] of l.entries()){const g=.85+.3*hash(i,4);b.hue=[g,g,g];b.bar(m,[p[0],-.05,p[1]],[p[0],1.12,p[1]],.13,.13);const n=l[i+1];if(n)for(const y of [.55,1.02])b.bar(m,[p[0],y,p[1]-.08],[n[0],y+.03*(hash(i,y)-.5),n[1]-.08],.045,.13)}b.hue=undefined}
 lorries(s.root,s.site,low,[{make:'coach',x:38.2,z:98.4,yaw:PI/2+.05,paint:0xe5e4de,band:0x24407c},{make:'van',x:-24.6,z:77.4,yaw:PI-.12,paint:0xdddcd4,band:0xdddcd4},{make:'coach',x:-79.5,y:4.75,z:-34,yaw:PI/2+.08,paint:0x4a555e,band:0xa9afb0}],false)

 vehicles(s.sc,[{kind:'Offroad',x:10.2,z:76.4,yaw:-.1+PI*1.5,paint:0x14171c,dust:.12}],{low});horsebox(b,15.6,77.2,0,.05,0x2d5794,low);horsebox(b,-80.6,-12.4,4.75,PI/2-.1,0x7b2f2b,low);horsebox(b,37.6,86.4,0,PI/2+.3,0x51606a,low)
 // The lorry that brought the stage, on the corner of the square: only its side shows over the bank.
 {const x=-48.2,z=79.6,y=4.72,m=paint('fibre',0x6d7074);b.slab(m,x,y+2.35,z,9.4,2.7,2.5,'b');q.one([x+4.4,y+1.55,z-1.27],[x-4.4,y+1.55,z-1.27],1.75,'stage');b.slab(paint('steel',0x2b2d2f),x,y+.8,z,9.2,.3,1.2,'');for(const u of [-3.6,-2.5,3.4])for(const e of [-1,1])b.pipe(paint('fibre',0x18191b),[[x+u,y+.5,z+e*.8],[x+u,y+.5,z+e*1.2]],.5,low?8:12,.5,true)}
 // ---- flags at the gate, the national one a good deal higher than the two of the show
 flag(s,b,24.5,0,63.6,5.3,1.15,1.7,PI+.5,.72,'show',pictureOf('show'));flag(s,b,19.5,0,63.7,5.35,1.35,1.5,PI+.2,.68,'lilac',pictureOf('lilac'));flag(s,b,21.2,0,65.8,8,2.1,1.4,PI+.35,.74,'GRE')
 // Those of the visiting teams on the bank to the left, eight metres high.
 for(const [i,z] of [43,29.5,16.5,2,-12.5,-26,-40].entries())flag(s,b,-61.6-.6*hash(i,2),4.7,z,7.6,1.9,1.25,PI-.5-.3*hash(i,7),.62+.12*hash(i,4),visitors[i])
 // Lamp poles on the edge of the square, each with one arm.
 for(const [x,z,h,y] of [[20.9,80.8,9.6,0],[-66.5,38,9.4,4.7],[-68,8,9.4,4.7],[-66.8,-24,9.4,4.7],[-3.4,95,9.4,4.7],[-31,95,9.4,4.7],[-20,-96,9.4,4.7],[14,-96,9.4,4.7]] as const){const m=zinc();b.pipe(m,[[x,y,z],[x,y+h,z]],.085,low?5:8,.05);b.bar(m,[x-.7,y+h,z],[x+.7,y+h,z],.07,.07);for(const e of [-1,1])b.slab(paint('fibre',0xcdd0cd),x+e*.75,y+h+.02,z,.62,.12,.3,'');b.slab(paint('steel',0x8d9396),x,y+h*.47,z-.12,.26,.34,.16,'')}
 // Blue tents where riders wait, hurdles in front of them.
 tent(b,37.2,63.4,3,.12,0x2c4f94,low);tent(b,38,67.2,3,-.05,0xecebe5,low);hurdles(b,[[34.9,61.4],[35,65.6],[35.1,69.8]],low);hurdles(b,[[29.6,61.2],[29.5,66.2],[27.4,69.8]],low);hurdles(b,[[-37.6,63.4],[-33,63.2]],low)
 // Bins, a hose on its reel, a wheelbarrow of sand: the far end of the path.
 b.turn(paint('fibre',0x2f5a3c),41.5,-61.1,[[.27,0],[.31,.9],[.33,.92],[.3,.98],[0,1.02]],low?7:12);b.turn(paint('fibre',0x3b3f42),42.4,-61.3,[[.27,0],[.31,.9],[.33,.92],[.3,.98],[0,1.02]],low?7:12)
 {const m=paint('steel',0x2b6a8c),x=-46.7,z=-31;for(const e of [-1,1])b.pipe(m,[[x,.55,z+e*.34],[x,.55,z+e*.3]],.5,low?8:14,.5,true);b.pipe(paint('fibre',0x2f7a4f),[[x,.55,z-.3],[x,.55,z+.3]],.38,low?7:12,.38);b.bar(m,[x-.3,.06,z],[x+.3,.06,z],.9,.08)}
 // Cloths on the wall of the stand, tied at their corners, and tables with a parasol on the path below them.
 for(const [z,w,k] of [[-49,5.2,'navy'],[-36,6.4,'purple'],[-27.6,5,'teal'],[26,5.2,'oil'],[36.4,6.4,'purple'],[50.2,5.2,'navy']] as const){const g=(u:number):P3=>{const a=Math.asin((z+u+9.2)/274.5);return [-217+274.44*cos(a),.62+.03*hash(z,u),-9.2+274.44*sin(a)]};q.one(g(-w/2),g(w/2),w*.17,k)}
 for(const [z,r,k] of [[-18.6,272.1,0],[-15.4,271.6,1],[9.8,272,2],[29,271.9,0],[41.6,272.3,1],[44.8,271.7,2]] as const){const a=Math.asin((z+9.2)/r);table(b,-217+r*cos(a),-9.2+r*sin(a),k,low)}
 second(b,low);hall(b,low)
 // Where the horses wait on the way from the stables: a sheet roof on steel tubes, low, with a row of water tubs under it.
 {const m=paint('zinc',0x9aa3a6),y=4.7;b.slab(paint('sheet',0x8c9a9f),-32,y+3.5,-180,53,.22,25,'');b.slab(paint('sheet',0x5f6d74),-32,y+3.3,-167.4,53,.4,.12,'');for(let i=0;i<9;i++)for(const z of [-190,-168.4]){const x=-57+6.25*i;b.pipe(m,[[x,y-.3,z],[x,y+3.4,z]],.09,low?4:6)}for(let i=0;i<5;i++)b.slab(paint('fibre',0x3a5f8c),-52+9.4*i,y+.35,-172,1.6,.6,.7,'b')}
 // ---- four masts. The shafts lean over the ring, so that the lamps hang above the edge of the lawn
 const feet:readonly (readonly [number,number,number])[]=[[-50.5,75.8,4.7],[-48.9,-78.6,3.3],[50.8,-75,.1],[46,87.9,.1]],tops=[4.6,2.8,2.4,4.6],grey=paint('steel',0xb3b8b9),list=feet.map(([x,z,y],i)=>{const sx=-Math.sign(x),sz=-Math.sign(z),H=tops[i]+45.4,k=.121,top=H+3.6,A:P3=[x,y,z],C:P3=[x+sx*k*(top-y),top,z+sz*k*(top-y)]
  b.slab(paint('concrete',0xcfc6b3),x,y+.1,z,6.4,1,6.4,'b');b.pipe(grey,[A,[(A[0]+C[0])/2,(y+top)/2,(A[2]+C[2])/2],C],.62,low?8:16,.4);b.turn(grey,x,z,[[.95,y+.6],[.95,y+.74],[.64,y+.76]],low?8:16)
  if(!low){const l=(t:number,u:number,o:number):P3=>[A[0]+(C[0]-A[0])*t+u*sz*.7-o*sx*.7,A[1]+(C[1]-A[1])*t,A[2]+(C[2]-A[2])*t-u*sx*.7*-1-o*sz*.7];for(const u of [-.2,.2])b.pipe(zinc(),[l(.05,u,.85),l(.96,u,.68)],.022,4);for(let j=0;j<46;j++)b.bar(zinc(),l(.06+j*.0195,-.2,.85),l(.06+j*.0195,.2,.85),.03,.03,false)}
  return {x:x+sx*k*(H-y),z:z+sz*k*(H-y),h:H,pole:'none' as const,colour:0xaeb4b6,neck:.9,lamps:{cols:6,rows:9,gap:[.84,1.2] as const,size:.74},aim:[-sx*-14,-sz*-20] as const,dead:i===1?[17,33]:i===3?[8]:[],plain:true}})
 dusk(s,b)
 b.into(root);pieces(settle(root,{cell:70}))
 const shafts=masts(s.root,list,{lit,low,level:s.night?1:.4})
 // Once their own lamps are the light, they throw no shade across the lawn.
 if(s.evening||s.night)shafts.traverse(o=>{o.castShadow=false})
 // ---- who works here: stewards at the way in, grooms at the rail, a photographer on a box, builders in the shade under the screen
 for(const [x,z,yaw,y] of [[34.4,62.4,2.6,0],[35.9,63,3.4,0],[36.6,62.1,2.9,0],[29.2,63.4,3.3,0],[27.8,64.8,.6,0],[17.8,68.4,2.8,0],[10.6,74.8,.4,0],[-17.2,66.7,2.9,0],[-19.7,67.2,3.6,0],[-34.8,62.2,3,0],[-36.1,62.4,2.5,0],[-47.6,14,1.6,0],[-47.3,15.1,1.3,0],[-46.9,-27.6,1.9,0],[-41.8,49.8,2,0],[-59.4,24,1.7,4.8],[-59.9,-8,1.5,4.8],[-59.6,-9.2,1.9,4.8]] as const)s.guests.push({x,y,z,yaw,size:.93+.12*hash(x,z),width:.9+.15*hash(z,x),kind:floor(hash(x,1)*8),shirt:floor(hash(z,1)*3),phase:hash(x,2)*6.28,lean:0,shade:.97,row:0,seated:false})
 // On the path before the stand they come together: two and two at the rail, a few round somebody who has just ridden, a table in the shade.
 const path=(z:number,r:number)=>{const a=Math.asin((z+9.2)/266);return {a,x:-217+r*cos(a),z:-9.2+r*sin(a)}}
 for(const [z,r,n,kind] of [[-46.5,266.6,2,0],[-39,267.6,3,1],[-31.2,266.6,1,0],[-24,266.6,3,0],[-12.6,268.3,4,1],[-9.8,266.6,2,0],[2.2,266.6,1,0],[6.5,266.7,3,0],[15.4,267.8,3,1],[21,266.6,2,0],[31.8,266.6,4,0],[38.4,268.9,2,1],[47,266.6,2,0],[53.5,267.4,3,1]] as const)for(let i=0;i<n;i++){
  const h=(k:number)=>hash(z+i*3.7,k),t=i/n*2*PI+h(1),q=kind?path(z+.62*cos(t),r+.62*sin(t)):path(z+.66*i+.16*h(2),r+.12*h(3))
  s.guests.push({x:q.x,y:.03,z:q.z,yaw:kind?Math.atan2(-sin(t),-cos(t))+.5*(h(4)-.5):-PI/2-q.a+.7*(h(4)-.5),size:.93+.13*h(5),width:.92,kind:floor(h(6)*8),shirt:floor(h(7)*3),phase:h(8)*6.28,lean:0,shade:1,row:0,seated:false})}
 return wall
}
