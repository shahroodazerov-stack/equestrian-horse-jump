// The stand at Horsley Park: fifteen rows of white moulded seats on concrete along the right side, a wall of split blocks before
// them with two flights of steps, and over the middle a bowed roof of white sheet on seven frames of steel tube.
import type {P3} from './body'
import {wheelie} from './real/bins'
import type {Stage} from './real/stage'
import {foldedSeats,mouldedSeats,Tiers,type Place} from './real/tiers'
import {paint} from './surfaces'
import {seat} from './sydney-seat'
import type {Signs} from './sydney-signs'

const {PI,sin,max,min,round,floor,abs}=Math
const hash=(a:number,b=0)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-floor(s)}
// In the frame of the stand x runs along it towards the gate and z to the ring. Its front wall is the zero.
const front=52.8,rows=15,tread=.86,rise=.205,foot=1.12,z0=-.75
// Middle of each flight of steps between the blocks. Measured, and not even: the two before the gap are the ways down to the lawn.
const steps=[-37.6,-28.9,-20.2,-11.5,-2.8,7,16.6,25.8,34.9],ends=[-41.4,43.3] as const
const frames=[-18.5,-12.4,-6.2,0,6.2,12.4,18.5]
const high=foot+rows*rise,back=z0-rows*tread
// The bow of the roof from the front edge to the back: how far behind the wall, how high.
const bow=(t:number):[number,number]=>[-2.75-11.8*t,6.45+.1*t+1.12*max(0,sin(PI*t**.93))**.78]
export function stand(s:Stage,q:Signs):void{
 const t=new Tiers(s,{x:front,z:0,yaw:-PI/2},26),{b,low}=t,slab=paint('concrete',0xa9a090),edge=paint('concrete',0x8e8577),stair=paint('concrete',0x6d6153),stone=paint('stone',0xbba57f),cap=paint('concrete',0x6a665f),steel=paint('steel',0x8fa0a3),sheet=paint('sheet',0xeceeed),under=paint('sheet',0xc9cdc6),purlin=paint('steel',0x6f675c),timber=paint('timber',0x9a7650),hoop=paint('steel',0x232528)
 const list:Place[]=[],[a0,a1]=ends
 // ---- rows of concrete. The treads are pale where feet go and nearly black against the riser.
 for(let j=0;j<rows;j++){
  const y=foot+j*rise,z=z0-j*tread,n=low?1:14;for(let i=0;i<n;i++){const p=a0+(a1-a0)*i/n,e=a0+(a1-a0)*(i+1)/n,k=.88+.2*hash(i,j);b.hue=low?undefined:[k,k*.99,k*.97];if(low){b.quad(slab,[p,y,z],[e,y,z],[e,y,z-tread],[p,y,z-tread],[1,0,0]);continue}
   // Under the seats lies their shade, and what the broom does not reach.
   const Z=z-.31,d=.5+.12*hash(j,i);b.quad(slab,[p,y,z],[e,y,z],[e,y,Z],[p,y,Z],[1,0,0]);b.hue=[d,d*.97,d*.93];b.quad(slab,[p,y,Z],[e,y,Z],[e,y,z-tread],[p,y,z-tread],[1,0,0])}
  b.hue=low?undefined:[.62,.6,.58];b.quad(edge,[a0,y-rise,z],[a1,y-rise,z],[a1,y,z],[a0,y,z],[1,0,0]);b.hue=undefined
 }
 // Steps between the blocks, half a riser each, with a black hoop to hold on to on every second row (photograph 842).
 for(const [i,x] of steps.entries())for(let j=0;j<rows;j++){const y=foot+j*rise,z=z0-j*tread;b.slab(stair,x,y+.05,z-tread*.24,1.16,.1,tread*.5,'bk',[1,0,0]);if(j<rows-1)b.slab(stair,x,y+rise*.5,z-tread*.74,1.16,rise,tread*.5,'bk',[1,0,0]);if(!low)b.quad(paint('render',0xd9c46a),[x-.56,y+.103,z-.005],[x+.56,y+.103,z-.005],[x+.56,y+.103,z-.05],[x-.56,y+.103,z-.05],[1,0,0]);if(j%2===0&&j<rows-1){const Z=z-.22,h=y+.1,W=.21,turn=low?[0,.5,1]:[0,.18,.38,.62,.82,1];b.pipe(hoop,[[x,h,Z],...turn.map(t=>[x,h+.72+W*sin(PI*t),Z-W+W*Math.cos(PI*t)] as P3),[x,h,Z-2*W]],.021,low?3:6)}}
 // ---- seats: white plastic shells (sydney-seat.ts), some yellower than others. Under the roof sits whoever has come.
 const edges=[a0,...steps,a1];for(let i=0;i<edges.length-1;i++){
  const l=edges[i]+(i?.66:.25),e=edges[i+1]-(i<edges.length-2?.66:.25),n=floor((e-l+.03)/.52),mid=(l+e)/2
  for(let j=0;j<rows;j++){const y=foot+j*rise,z=z0-j*tread;let left=0,here=false
   for(let k=0;k<n;k++){const x=mid+(k-(n-1)/2)*.52,shade=abs(x)<19,full=shade?.62-.018*abs(j-7)-.2*hash(i,3):.2-.012*j+.1*hash(i,5);if(--left<0){left=floor(t.r()*(shade?3.6:2.6));here=t.r()<full}
    const c=[0xe0e1e1,0xd9dadb,0xe6e6e4,0xd4d6d8][floor(hash(k*7+i,j)*4)],[wx,,wz]=t.world([x,y,z-.27]);if(here)t.person(x,y,z-.43,true);if(!here||!low)list.push([wx,y,wz,-PI/2,c,here?.62:.95])}}
 }
 low?mouldedSeats(s.root,list,low):foldedSeats(s.root,list,low,52,seat())
 // ---- the wall before the first row, block by block, and the two ways up to it
 const gaps=[[-3.7,-1.9],[6.1,7.9]] as const,head=foot+.16,wall=(x0:number,x1:number,y0:number,y1:number,z:number)=>{if(low){b.quad(stone,[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],[1,0,0]);return}const m=max(1,round((y1-y0)/.235)),h=(y1-y0)/m;b.quad(paint('render',0x6f6350),[x0,y0,z-.015],[x1,y0,z-.015],[x1,y1,z-.015],[x0,y1,z-.015]);for(let j=0;j<m;j++)for(let x=x0-(j%2)*.22,k=0;x<x1;x+=.44,k++){const p=max(x0,x+.006),e=min(x1,x+.434);if(e-p<.04)continue;const v=.82+.3*hash(k+x0,j),o=.016*hash(k,j+2);b.hue=[v,v*(.96+.05*hash(k,j+9)),v*(.9+.1*hash(j,k))];b.quad(stone,[p,y0+j*h+.006,z+o],[e,y0+j*h+.006,z+o],[e,y0+(j+1)*h-.006,z+o],[p,y0+(j+1)*h-.006,z+o],[1,0,0])}b.hue=undefined}
 const runs=[[a0,gaps[0][0]],[gaps[0][1],gaps[1][0]],[gaps[1][1],a1]] as const;for(const [p,e] of runs){wall(p,e,0,head-.09,0);b.slab(cap,(p+e)/2,head-.045,-.2,e-p,.09,.5,'b',[1,0,0]);b.quad(edge,[e,0,-.4],[p,0,-.4],[p,head,-.4],[e,head,-.4],[1,0,0]);b.quad(slab,[p,foot+.002,-.4],[e,foot+.002,-.4],[e,foot+.002,z0],[p,foot+.002,z0],[1,0,0])}
 for(const [p,e] of gaps){const m=7;for(let i=0;i<m;i++){const h=foot*(i+1)/m,z=1.5-i*.32;b.slab(slab,(p+e)/2,h/2,z-.16,e-p-.1,h,.32,'b',[1,0,0])}b.quad(slab,[p,foot,-.74],[e,foot,-.74],[e,foot,z0-.02],[p,foot,z0-.02]);for(const x of [p,e]){for(const [y,z,d] of [[.62,.95,1.3],[.98,.2,1.1]] as const){b.slab(stone,x,y/2,z,.4,y,d,'b');b.slab(cap,x,y+.04,z,.46,.08,d+.06,'b')}}}
 // ---- its ends and the back: blocks again, brown boards under the roof, a rail to the road
 for(const [x,k] of [[a0,-1],[a1,1]] as const){for(let j=0;j<rows;j++){const y=foot+j*rise+.34,z=z0-j*tread,Q:P3[]=[[x,0,z],[x,0,z-tread],[x,y,z-tread],[x,y,z]];for(const o of k>0?[[0,1,2,3],[1,0,3,2]]:[[1,0,3,2],[0,1,2,3]]){b.quad(stone,Q[o[0]],Q[o[1]],Q[o[2]],Q[o[3]])}b.slab(cap,x,y+.03,z-tread/2,.34,.07,tread+.01,'b',[0,0,1])}}
 b.quad(stone,[a0,high-rise,back],[a1,high-rise,back],[a1,high+.55,back],[a0,high+.55,back],[1,0,0]);b.slab(cap,(a0+a1)/2,high+.58,back-.15,a1-a0,.08,.4,'',[1,0,0]);b.quad(stone,[a1,high-1,back-.3],[a0,high-1,back-.3],[a0,high+.55,back-.3],[a1,high+.55,back-.3],[1,0,0])
 for(let i=1;i<frames.length;i++){const p=frames[i-1]+.3,e=frames[i]-.3;if(i===3)continue;for(let k=0,n=low?1:4;k<n;k++){const v=.8+.3*hash(i,k);b.hue=[v,v,v];b.slab(timber,(p+e)/2,high+.68+.16*k*(low?0:1)+(low?.24:0),back+.06,e-p,low?.62:.15,.04,'k',[1,0,0])}b.hue=undefined}
 // ---- the roof
 const [r0,r1]=[frames[0]-.55,frames[6]+.55],n=low?7:18,line=Array.from({length:n+1},(_,i)=>bow(i/n))
 for(let i=0;i<n;i++){const [zA,yA]=line[i],[zB,yB]=line[i+1];
  // Sheet in lengths from frame to frame with a dark joint between them, as one sees it from the far terrace.
  for(let k=0;k<frames.length-1;k++){const p=k?frames[k]+.14:r0,e=k<5?frames[k+1]-.14:r1,v=.95+.07*hash(k,2);b.hue=[v,v,v*.99];b.quad(sheet,[p,yA,zA],[e,yA,zA],[e,yB,zB],[p,yB,zB],[0,0,1]);b.hue=undefined;if(k)b.quad(paint('zinc',0x596064),[frames[k]-.14,yA-.03,zA],[frames[k]+.14,yA-.03,zA],[frames[k]+.14,yB-.03,zB],[frames[k]-.14,yB-.03,zB],[0,0,1])}
  b.quad(under,[r1,yA-.05,zA],[r0,yA-.05,zA],[r0,yB-.05,zB],[r1,yB-.05,zB],[0,0,1])}
 for(let i=0,m=low?5:11;i<=m;i++){const [z,y]=bow(i/m);b.slab(purlin,(r0+r1)/2,y-.13,z,r1-r0,.13,.06,'t',[1,0,0])}
 {const [zA,yA]=line[0],[zB,yB]=line[n];b.slab(paint('zinc',0xd4d8d8),(r0+r1)/2,yA-.06,zA+.05,r1-r0,.2,.14,'',[1,0,0]);b.slab(paint('zinc',0xd4d8d8),(r0+r1)/2,yB-.06,zB-.05,r1-r0,.2,.14,'',[1,0,0])}
 for(const [i,x] of frames.entries()){
  // The beam follows the bow. The post in front stands on the fourth row, the one behind on the wall.
  for(let k=0,m=low?4:10;k<m;k++){const [zA,yA]=bow(k/m),[zB,yB]=bow((k+1)/m);b.bar(steel,[x,yA-.29,zA],[x,yB-.29,zB],.1,.2,false)}
  const row=3,zf=z0-row*tread+.18,yf=foot+(row-1)*rise,top=(z:number)=>{let y=0;for(let k=0;k<=40;k++){const [a,h]=bow(k/40);if(abs(a-z)<.35)y=h}return y-.35};b.bar(steel,[x,yf,zf],[x,top(zf),zf],.15,.15,false);b.slab(steel,x,yf+.015,zf,.34,.03,.34,'b');b.bar(steel,[x,high-.2,back-.12],[x,top(back-.12)||6.2,back-.12],.15,.15,false)
  if(!low){const h=top(zf);b.pipe(steel,[[x,h-.85,zf],[x,h-.05,zf-1.3]],.035,4);b.pipe(paint('zinc',0xc9cdcc),[[x+.12,top(back)-.1,back-.16],[x+.12,high+.1,back-.16]],.045,5)}
  if(i===2||i===4){const [z,y]=bow(.12);b.slab(paint('steel',0x23262a),x+.9,y-.55,z,.42,.6,.36);b.pipe(steel,[[x+.9,y-.25,z],[x+.9,y-.1,z]],.02,4)}
 }
 // Two rows of lamps in tubes under the sheet, burning when it is dark.
 if(s.night||s.evening)for(const f of [.3,.7])for(let i=0;i<6;i++){const [z,y]=bow(f),x=(frames[i]+frames[i+1])/2;b.slab(paint('fibre',0xf4f6ee),x,y-.24,z,1.5,.05,.12)}
 // Bins, a folded table, an umbrella someone forgot; and the cloth of the ground on the wall by the steps.
 for(const [i,[x,lid]] of ([[-23.5,0xa32a24],[1.9,0xa32a24],[2.62,0xd9ab22],[22.4,0xa32a24]] as const).entries())wheelie(b,low,x,.05,.62+.05*i%.12,.16-.11*i,0x24382c,lid,[.02,.16,.03,.02][i])
 const hang=(x:number,w:number,k:string)=>q.hang((u,y)=>t.world([x-w/2+w*u,head-.06+y,.07+.03*sin(u*9)]),.98,k,low);hang(-31,4.9,'navy');hang(26.5,4.9,'park')
 t.end((_x,y,z,_nx,ny)=>abs(_x)<19&&z<-2.4&&z>-14.9&&y<6.6?(ny>.5?.42:.5):1)
}
