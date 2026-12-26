// Aachen, the Hauptstadion in the Soers, after photographs. The long stands
// carry gently curved steel roofs on white girders that taper to points. The
// far end is a horseshoe of open terraces with a row of canvas vaults above
// the last rows, a flag in each. The judges sit in a round glazed drum on a
// thick painted pillar beside the in-gate.
import * as T from 'three'
import {group} from '../mesh'
import {glazing} from '../glazing'
import {city,roofs as streets} from './aachen-city'
import {lamp} from '../bulbs'
import type {Making} from '../tribunes'
import {Body,along,type P3} from './body'
import {loft,marquee_ as tent,masts} from './far-end'
import {paint,settle,shelter,type Open} from './surfaces'
import {P,Print,arch,bank,begin,bend,clear,commentary,dice,fence,flank,flight,heads,hues,lounge,roof,screen,speakers,words,type Work} from './parts'
import {strip} from './sponsors'

const {sin,cos,PI,floor,round,max,min,abs,hypot,pow}=Math
// Set by whole.ts once venue code leaves the lower rows to these stands.
export const takes={rows:false}
// One deep green all the way round, the letters a shade paler.
const green=0x1d4a37,letter=0x3f6d55,crest=6.96,half=57.75
// Roofs of the two long stands: nose, crown and tail as [height, depth].
const roofs={3:{nose:[14.5,-2.0],crown:[18.8,-17.5],tail:[17.2,-27.2],girder:1.35},1:{nose:[11.7,-2.4],crown:[14.9,-15],tail:[13.1,-24.6],girder:1.1}} as const
export const line=(side:1|3)=>{const {nose,crown,tail}=roofs[side];return arch([...nose],[...crown],[...tail])}
const overhead=(side:1|3)=>{const f=line(side),{nose,tail}=roofs[side];return (z:number)=>f(max(0,min(1,(z-nose[1])/(tail[1]-nose[1]))))[0]}
// Feet of the flagpoles on the roofs.
export const flagline=(side:number)=>{const s=side===3?3:1,z=side===3?-24.8:-22.4;return {y:overhead(s)(z)+.07,z}}

// The name of the town in paler seats, five dots by seven.
const letters:Record<string,string>={A:'01110100011000111111100011000110001',C:'01110100011000010000100001000101110',H:'10001100011000111111100011000110001',E:'11111100001000011110100001000011111',N:'10001110011010110011100011000110001'}
const written=(x:number,row:number)=>{
 const r=10-row,u=(x+50.4)/1.12/2.0,i=floor(u/7.6),c=floor(u-i*7.6),t='AACHEN'[i];if(r<0||r>6||!t||c<0||c>4||x<-50.4)return false
 return letters[t][r*5+c]==='1'
}
// ---------------------------------------------------------------- long stands
export function longStand(m:Making){
 const side=m.side===3?3:1,main=side===3,low=m.low,f=line(side),{nose,crown,tail,girder}=roofs[side],head=overhead(side),L=half+1.7,back=tail[1]+.6
 const open=shelter([nose[0],nose[1]],[1.6,-3.3],back-1,half,(_,z)=>head(z)),{k,end}=begin(m,open,side*17),{b,r}=k,white=P.white()
 const exits=[2,5,8].map((i,n)=>({x:-half+(i+.5)*10.5,w:2.5,from:5,to:9,name:(main?'ABC':'FGH')[n],way:'Reihe 1–14'}))
 if(takes.rows)bank(k,{x0:-half,x1:half,y:1.59,z:-4,rows:14,up:.386,back:.84,blocks:11,exits,full:m.night?.92:.9,seat:(x,j)=>!main&&written(x,j)?letter:green})
 // Ends of the terrace.
 for(const s of [-1,1])flank(b,s*half,s,[[-3.25,2.0],[-3.7,2.0],[-15.4,crest+.55],[-15.41,crest+.12]],-19.4,paint('render',0xe6e3da))
 // Promenade behind the last row.
 const depth=main?-24.2:back
 b.slab(paint('precast',0x9c978b),0,crest-.13,(-15.36+depth)/2,2*half,.26,-15.36-depth,'',[1,0,0]);fence(b,[-half,crest,-15.52],[half,crest,-15.52],1.06,'tube',low)
 const cover=roof(k,{x0:-L,x1:L,line:f,bents:11,column:-16.15,floor:crest,tail:0,sheet:0xe9eae7,under:0xdadcd8,steel:hues.white,trim:0xf1f0ea,tip:low?0:3.2,
  deep:t=>{const c=(-16.15-nose[1])/(tail[1]-nose[1]);return t<c?girder*pow(sin(PI*.5*t/c),.85):girder*(1-.72*(t-c)/(1-c))}})
 // Speakers under the nose, flood lamps on the third purlin, a tray of cables along the forks.
 for(let i=0;i<11;i++){
  const x=-half+(i+.5)*10.5,[y,z]=cover.at(.075,.3);if(i%2)speakers(b,x,y-.75,z);else if(!low)for(const s of [-1.7,1.7])heads(b,k.glass,x+s,cover.at(.13,.3)[0]-.35,cover.at(.13,.3)[1])
  for(const t of [.3,.62]){const [u,v]=cover.at(t,.3);lamp(k.glass,x,u-.06,v,1.5,.07,.18)}
 }
 {const [y]=cover.at(cover.column,.3);b.slab(P.zinc(),0,y-.62,-15.7,2*half,.09,.32,'',[1,0,0]);if(!low)for(let i=0;i<44;i++)b.slab(P.zinc(),-half+(i+.5)*2.625,y-.35,-15.7,.03,.5,.03,'tb');for(const q of [.05,-.06])b.pipe(paint('steel',0x1d2124),[[-half,y-.55,-15.7+q],[half,y-.55,-15.7+q]],.03,5)}
 // The nations hang from the third purlin, one between every pair of girders.
 for(let i=0;i<(low?11:22);i++){const v=low?10.5:5.25,x=-half+(i+.5)*v,[y,z]=cover.at(.045,.2);b.pipe(P.zinc(),[[x-.62,y-.32,z],[x+.62,y-.32,z]],.014,4);for(const q of [-.5,.5])b.pipe(P.zinc(),[[x+q,y-.32,z],[x+q,y+.05,z]],.006,3);hang(k,x,y-.33,z,1.2,1.8,(i*7+side)%10,low)}
 // Wind screens at both ends, with the name of the stand.
 const foot=(z:number)=>z>-15.4?2+(-3.7-z)/11.7*(crest-1.45):crest
 for(const s of [-1,1]){
  const x=s*(half+.42);screen(k,x,foot,z=>head(z)-.14,-6.4,main?-23.9:-22.6)
  const n=k.print.face('stand'+side,768,120,words(main?'HAUPTTRIBÜNE':'WESTTRIBÜNE','#1d2e49','#f2efe6','600',.7)),y=main?12.6:9.6,z0=-14.2,z1=-21.2,o=s*(L+.34);for(const z of [-16.15,-20.8])b.slab(P.frame(),s*(L+.17),y,z,.3,.12,.12);s>0?k.print.quad([o,y-.55,z0],[o,y-.55,z1],[o,y+.55,z1],[o,y+.55,z0],n):k.print.quad([o,y-.55,z1],[o,y-.55,z0],[o,y+.55,z0],[o,y+.55,z1],n)
 }
 if(main){
  // Commentators in the middle, guests of the show on either side, more rows above.
  const y=10.35,z=-17.65,rows=8,up=.47,run=.84,rear=z-(rows-.5)*run
  commentary(k,{x0:-26.25,x1:26.25,y:crest,z:-18.9,h:2.62,trim:m.trim});for(const s of [-1,1])lounge(k,{x0:s<0?-half:26.25,x1:s<0?-26.25:half,y:crest,h:2.62,z:-19.3,deep:4.4})
  b.slab(P.concrete(),0,crest+2.86,-20.3,2*half,.44,5.4,'',[1,0,0])
  bank(k,{x0:-half,x1:half,y,z,rows,up,back:run,blocks:11,foot:y-.92,full:m.night?.9:.86,seat:()=>green,rail:'glass'})
  b.quad(P.concrete(),[-half,y+rows*up-1.1,rear],[half,y+rows*up-1.1,rear],[half,y-.92,z+run/2+.1],[-half,y-.92,z+run/2+.1],[1,0,0])
  for(let i=0;i<=11;i++){const x=-half+.18+i*(2*half-.36)/11;b.bar(P.concrete(),[x,y-1.2,z+.1],[x,y+rows*up-1.45,rear],.36,.62);b.slab(P.concrete(),x,(crest+y)/2-.6,-19.35,.36,y-crest-1,.6,'tb')}
  // Boards along the front of the upper rows.
  const n=22;for(let i=0;i<n;i++)k.print.board(-half+(i+.5)*2*half/n,y-.33,z+run/2+.24,2*half/n-.05,.86,strip(k.print,1,(i*5+3)%7))
  // The way round behind the last row, and the wall towards the park.
  b.slab(paint('precast',0x9c978b),0,y+rows*up-.65,(rear+back)/2,2*half,.24,rear-back,'',[1,0,0]);b.slab(P.concrete(),0,y+rows*up+.1,rear-.1,2*half,1.3,.16,'b',[1,0,0]);fence(b,[-half,y+rows*up-.53,back+.1],[half,y+rows*up-.53,back+.1],1.1,'tube',low)
  for(const s of [-1,1]){const x=s*(half-.02),q:P3[]=[[x,y-.92,z+run/2+.2],[x,y+.5,z+run/2+.2],[x,y+rows*up+.75,rear],[x,y+rows*up-1.1,rear]];s>0?b.leaf(P.concrete(),q[0],q[3],q[2],q[1],[0,0,1]):b.leaf(P.concrete(),q[0],q[1],q[2],q[3],[0,0,1])}
  for(let i=0,n=low?14:46;i<n;i++)k.person((r()-.5)*2*(half-1),y+rows*up-.53,rear-.5-1.6*r(),false)
 }else{
  // A long restaurant behind glass, its terrace full of tables.
  lounge(k,{x0:-half,x1:half,y:crest,h:3.5,z:-19.6,deep:4.2});b.slab(white,0,crest+3.72,-21,2*half+.5,.44,4.8,'',[1,0,0]);b.slab(paint('steel',m.trim),0,crest+3.72,-18.57,2*half+.4,.34,.04,'k',[1,0,0])
  for(let i=0,n=low?12:30;i<n;i++){const x=-half+1.8+(2*half-3.6)*i/(n-1),z=-17.5-.5*(i%2);if(abs((x+half)%10.5-.1)<.5)continue;b.pipe(P.zinc(),[[x,crest,z],[x,crest+1.05,z]],.03,6);b.turn(white,x,z,[[.02,crest+1.03],[.36,crest+1.04],[.36,crest+1.07],[0,crest+1.075]],low?8:14);if(r()<.6)b.turn(paint('fibre',[0xf3efe4,0xd9b23f,0x3f6d9c][i%3]),x+.1,z,[[.05,crest+1.07],[.06,crest+1.2],[.0,crest+1.21]],7)}
 }
 for(let i=0,n=low?26:84;i<n;i++)k.person((r()-.5)*2*(half-1),crest,-15.95-(main?1.9:2.6)*r(),false)
 // Towards the park: a ground floor of rendered bays and dark doors, and the stairs up to the promenade.
 for(let i=0;i<22;i++){const x=-half+(i+.5)*5.25,z=main?-24.2:back,o=i%4===1;b.slab(paint('render',0xe9e6dc),x-2.35,crest/2-.13,z,.55,crest-.26,.4,'b');b.slab(o?paint('render',0xcfcabd):paint('glass',0x2b3a42),x+.27,crest/2-.5,z+.06,4.7,crest-1.2,.12,'bf');b.slab(white,x+.27,crest-.5,z-.02,4.7,.5,.24);if(!o){clear(k.glass,x+.27,crest/2-.5,z-.03,4.7,crest-1.2,PI);for(const q of [-.8,.8])b.slab(P.frame(),x+.27+q*1.3,crest/2-.5,z-.05,.09,crest-1.2,.12,'tb');b.slab(P.frame(),x+.27,2.45,z-.05,4.7,.09,.12)}else if(!low){const n='ABC'[floor(i/4)%3],f=k.print.face('way'+n,220,64,words(`BLOCK ${n}${1+i%8}`,'#1d3f7d','#f6f3ea','700',.72)),X=x+.27,Z=z-.09;k.print.quad([X+1.1,3.6,Z],[X-1.1,3.6,Z],[X-1.1,4.24,Z],[X+1.1,4.24,Z],f)}}
 for(const s of [-1,1]){
  const x=s*(half+1.75),z=-18,mid=crest*.52;flight(b,[x,0,z-13.2],[x,mid,z-7.4],1.9,low);b.slab(P.zinc(),x,mid-.04,z-6.5,2,.08,1.8);flight(b,[x,mid,z-5.6],[x,crest,z],1.9,low);b.slab(P.zinc(),x-s*.1,crest-.04,z+.9,2.4,.08,1.8);fence(b,[x-s*1.2,crest,z+1.8],[x+s*1.05,crest,z+1.8],1.05,'tube',low);fence(b,[x+s*1.05,crest,z+1.8],[x+s*1.05,crest,z],1.05,'tube',low)
  for(const q of [-7.2,-5.8,.2,1.6])for(const u of [-.9,.9])b.pipe(white,[[x+u,0,z+q],[x+u,q<-3?mid:crest,z+q]],.07,low?5:8)
 }
 void crown;return end()
}

// ---------------------------------------------------------------- horseshoe
const vault={n:10,x0:-28,w:7,spring:9.3,rise:3.7,front:-5.2,rear:-15.6}
const colours:string[][]=[['#1b1a19','#c8322c','#e7b43a'],['|','#23428f','#f3f1ea','#c5343a'],['#b5322f','#f3f1ea','#28468f'],['|','#1c1b1b','#e8b93c','#c5343a'],['+','#2a5aa0','#e9c03f'],['|','#2c7a4b','#f3f1ea','#d9803a'],['+','#c23238','#f3f1ea'],['#c5343a','#f3f1ea','#c5343a'],['|','#2f7d4b','#f3f1ea','#c5343a'],['+','#f3f1ea','#c5343a']]
function cloth(i:number){const f=colours[i%colours.length];return (c:CanvasRenderingContext2D,w:number,h:number)=>{
 if(f[0]==='+'){c.fillStyle=f[1];c.fillRect(0,0,w,h);c.fillStyle=f[2];c.fillRect(0,h*.30,w,h*.13);c.fillRect(w*.42,0,w*.16,h)}
 else{const v=f[0]==='|',s=v?f.slice(1):f;s.forEach((q,j)=>{c.fillStyle=q;v?c.fillRect(w*j/3,0,w/3+1,h):c.fillRect(0,h*j/3,w,h/3+1)})}
 for(let j=0;j<7;j++){c.fillStyle=j%2?'rgba(0,0,20,.09)':'rgba(255,255,240,.08)';c.fillRect(w*j/7,0,w/7,h)}
}}
// A flag on a short bar, in slow folds, seen from both sides.
function hang(k:Work,x:number,y:number,z:number,B:number,H:number,i:number,low:boolean){
 const f=k.print.face('flag'+i,120,180,cloth(i)),N=low?1:4,g=(t:number)=>z+.07*sin(t*9+i*2),X=(t:number)=>x-B/2+B*t
 for(let j=0;j<N;j++){const p=j/N,q=(j+1)/N;for(const s of [0,1]){const u=s?q:p,v=s?p:q;k.print.quad([X(u),y-H,g(u)+.05*sin(i)],[X(v),y-H,g(v)+.05*sin(i)],[X(v),y,g(v)],[X(u),y,g(u)],f,s?[1-p,1-q].reverse() as [number,number]:[p,q])}}
}
export function horseshoe(m:Making){
 const rows=13,rear=-4-rows*.84,deck=crest,{n,x0,w,spring,rise,front}=vault,x1=x0+n*w,low=m.low
 // The canvas shades the upper rows, and lets a third of the sky through.
 const under:Open=(x,y,z,nx,ny,nz)=>x>x0-1&&x<x1+1&&y<spring+rise&&z<front&&z>-18?min(1,.42+.4*max(0,nz)+.2*max(0,ny)-.12*max(0,-ny)+.35*max(0,(front-z)<4?1-(front-z)/4:0)):1
 const {k,end}=begin(m,under,91),{b,r}=k,white=P.white(),canvas=paint('canvas',0xfaf9f4)
 if(takes.rows)bank(k,{x0:-42,x1:42,y:1.59,z:-4,rows,up:.386,back:.84,blocks:8,full:m.night?.92:.88,seat:()=>green,exits:[2,5].map((i,j)=>({x:-42+(i+.5)*10.5,w:2.5,from:5,to:9,name:'DE'[j],way:'Reihe 1–14'}))})
 for(const s of [-1,1])bend(k,{cx:s*42,cz:2.2,r0:5.8,from:s*.02,to:s*(PI/2-.04),y:1.59,rows,up:.386,back:.84,blocks:2,seat:()=>green,full:.88})
 // A walk behind the last row, a wall to the park, and the bend of both.
 b.slab(paint('precast',0x9c978b),0,deck-.35,rear-1.4,84,.24,2.9,'',[1,0,0]);b.slab(P.concrete(),0,(deck+.75)/2,rear-2.95,84,deck+.75,.24,'b',[1,0,0]);b.slab(P.precast(),0,deck+.78,rear-2.95,84,.06,.36,'',[1,0,0]);fence(b,[-42,deck-.23,rear+.3],[42,deck-.23,rear+.3],.95,'tube',low)
 const seg=low?6:14;for(const s of [-1,1])for(let i=0;i<seg;i++){
  const a0=s*(PI/2-.04)*i/seg,a1=s*(PI/2-.04)*(i+1)/seg,[A,C]=s>0?[a0,a1]:[a1,a0],q=(R:number,a:number,y:number):P3=>[s*42+R*sin(a),y,2.2-R*cos(a)],R0=5.8+rows*.84,R1=R0+2.4,l:P3=[cos((A+C)/2),0,sin((A+C)/2)]
  b.quad(paint('precast',0x9c978b),q(R0,A,deck-.23),q(R0,C,deck-.23),q(R1,C,deck-.23),q(R1,A,deck-.23),l);b.quad(P.concrete(),q(R1,A,deck-.23),q(R1,C,deck-.23),q(R1,C,deck+.8),q(R1,A,deck+.8),l);b.quad(P.concrete(),q(R1+.24,C,0),q(R1+.24,A,0),q(R1+.24,A,deck+.8),q(R1+.24,C,deck+.8),l);b.quad(P.precast(),q(R1-.05,A,deck+.8),q(R1-.05,C,deck+.8),q(R1+.3,C,deck+.8),q(R1+.3,A,deck+.8),l)
 }
 for(let i=0,c=low?16:52;i<c;i++)k.person((r()-.5)*80,deck-.23,rear-.5-1.8*r(),false)
 // Vaults: a skin over three hoops, on posts behind the last row with an arm forward.
 const U=low?8:16,V=low?3:6,F=(u:number,v:number,xc:number,o=0):P3=>{const s=1-v,h=rise*(1-.6*v**1.6)*pow(max(0,1-abs(u)**2.3),.5),zf=front+1.15*pow(max(0,1-u*u),.7)*s;return [xc+u*(w/2-.05),spring+h+.25*s+o,zf+(vault.rear-zf)*v]}
 for(let i=0;i<n;i++){
  const xc=x0+(i+.5)*w,at=(q:number)=>-cos(PI*q/U)
  for(let p=0;p<U;p++)for(let q=0;q<V;q++){const a=F(at(p),q/V,xc),c=F(at(p+1),q/V,xc),d=F(at(p+1),(q+1)/V,xc),e=F(at(p),(q+1)/V,xc);const nm=(i:number,j:number,s:number):P3=>{const u=max(-.985,min(.985,at(i))),h=.01,l=F(u-h,j/V,xc),r=F(u+h,j/V,xc),n=[-(r[1]-l[1]),r[0]-l[0]],k=hypot(...n)||1;return [s*n[0]/k,s*n[1]/k,s*.12]},Z:P3=[0,0,1],[na,nc,nd,ne]=[nm(p,q,1),nm(p+1,q,1),nm(p+1,q+1,1),nm(p,q+1,1)],m=(v:P3):P3=>[-v[0],-v[1],-v[2]],o=(v:P3):P3=>[v[0],v[1]-.02,v[2]]
   b.tri(canvas,a,c,d,Z,na,nc,nd);b.tri(canvas,a,d,e,Z,na,nd,ne);b.tri(canvas,o(d),o(c),o(a),Z,m(nd),m(nc),m(na));b.tri(canvas,o(e),o(d),o(a),Z,m(ne),m(nd),m(na))}
  for(const v of low?[0,1]:[0,.5,1])b.pipe(white,Array.from({length:U+1},(_,p)=>F(at(p),v,xc,-.05)),v?.045:.06,low?4:6)
  // A flag hangs from the tie of the front hoop.
  const z=front-.15;b.pipe(white,[[xc-w/2,spring+.2,z],[xc+w/2,spring+.2,z]],.028,5);b.pipe(white,[[xc,spring+.2,z],[xc,F(0,.02,xc)[1],z]],.016,4)
  hang(k,xc,spring+.14,z+.03,1.16,1.87,i,low)
 }
 for(let i=0;i<=n;i++){
  const x=x0+i*w,z=rear-2.2;b.pipe(white,[[x,deck-.2,z],[x,spring+.1,z]],.13,low?6:12);b.slab(white,x,deck-.2,z,.5,.04,.5,'b')
  b.bar(white,[x,spring+.1,vault.rear-.1],[x,spring+.28,front-.1],.14,.26);b.pipe(white,[[x,deck+1.3,z],[x,spring+.12,rear+3.4]],.07,low?5:8)
 }
 // Behind it all: the masts of the nations in the wind over the vaults, the house for the
 // owners on its legs at one shoulder and at the other the white peaks of the riders' tents.
 masts(b,Array.from({length:low?9:17},(_,i)=>[-50+i*(low?13:6.5)+1.1*sin(i*2.7),0,rear-13.5-1.8*sin(i*1.3)] as P3),26.5,i=>nations[(i*5)%nations.length],low,7)
 loft(k,{x:-65,y:0,z:-23,yaw:.34,w:21,d:8,h:4.6,floor:paint('timber',0xa58a68),post:white,front:[0xf1f0ea,0xe3e6e6],shade:{c1:0xf6f4ec,c2:0xf6f4ec,rise:1.2,wave:.3},seed:19,full:.82})
 loft(k,{x:66.5,y:0,z:-24,yaw:-.3,w:14.6,d:7,h:3.7,floor:paint('timber',0xa58a68),post:P.zinc(),front:[0xe2c33a,0xf1f0ea],shade:{c1:0xf1f0ea,c2:0xe2c33a,rise:.7},seed:23,full:.7})
 for(const [x,z,s] of [[57,-37,1],[66.5,-39.5,1.12],[75.5,-36,.94],[-60,-40,1.05],[-71,-41,.9]])tent(b,x,0,z,7.4*s,3,5.4*s,0xf7f5ee,low)
 // The video board stands on two piers at the corner, beside the tall lamp.
 for(const s of [-1,1])b.slab(P.concrete(),board.x+s*5.4,board.y/2+1.4,board.z-.5,1.1,board.y+2.8,.9,'b')
 return end()
}
const nations=[[0x1c1c1e,0xc02a2a,0xe8bf3a],[0x24407e,0xf2efe6,0xb92f36],[0xb92f36,0xf2efe6,0xb92f36],[0xe07a2a,0xf2efe6,0x2c6b45],[0x2c6b45,0xf2efe6,0xb92f36],[0x2f5f9a,0xe8c23c,0x2f5f9a],[0xf2efe6,0xb92f36],[0xb8262e,0xf2efe6,0x24407e],[0x1f1f22,0xe8c23c,0xb8262e]]
// Poplars and limes of the Soers park. Their heads look over the vaults.
export const aachen={build:city,land:{built:streets,keep:(x:number,z:number)=>!(z>285&&z<500&&abs(x)<330),plants:[[-88,-98,24],[-80,-107,28],[-73.5,-112,31],[-66,-109,27],[-52,-116,29],[-45,-121,33],[-37,-118,30],[-9,-124,32],[-1,-120,35],[7.5,-126,31],[34,-119,33],[41,-123,29],[56,-114,30],[63,-117,34],[71,-111,28],[82,-106,31],[90,-98,25]].map(([x,z,h],i)=>({kind:(i%5===3?'olive':'cypress') as 'olive'|'cypress',x,z,h,w:h*(i%5===3?.62:.2),yaw:i*2.3,tint:.86+.2*abs(sin(i*4.1))}))}}
// Where the big screen belongs, relative to the end of the ring at z=-60. In content/circuit.ts it is z-60.
export const board={x:-43,y:5.6,z:-24}

// ---------------------------------------------------------------- judges
// A drum of glass under a wide flat roof, on a pillar painted with sky and grass.
export function judges(root:T.Object3D,night:boolean){
 let sc:T.Object3D=root;while(sc.parent)sc=sc.parent
 const g=group(root),b=new Body(),rooms=group(root),print=new Print(1536,512),white=P.white(),r=dice(41),R=2.15,D=5.4,y0=9.1,n=28
 const sky=new T.Color(0x86b9d8),deep=new T.Color(0x3f86b8),grass=new T.Color(0x5f8f3a),pale=new T.Color(0xb7d3a0),c=new T.Color(),wave=Array.from({length:12},()=>r()*6.28)
 // Brush strokes: blue that darkens upwards, blades of green from the foot.
 b.turn(paint('render',0xffffff),0,0,Array.from({length:19},(_,i)=>[R,i*y0/18]),40,[0,1,0],(a,y)=>{const h=2.3+1.1*sin(a*3+wave[0])+.9*sin(a*7+wave[1])+.7*sin(a*13+wave[2]),t=max(0,min(1,(h-y)/1.3)),q=.5+.5*sin(a*9+y*1.3+wave[3]);c.copy(sky).lerp(deep,min(1,.12+.55*q*.6+y/y0*.35));c.lerp(grass.clone().lerp(pale,.5+.5*sin(a*21+y*3+wave[4])),t);return c.toArray()})
 // The slab with its painted underside, a white band for names, two rows of windows, the roof.
 b.turn(paint('render',0x9cc4d8),0,0,[[R,y0-.55],[R+.9,y0-.16],[D-.1,y0-.05]].map(([a,y])=>[a,y]),40)
 const low=b.turn.bind(b);low(white,0,0,[[D-.1,y0-.05],[D+.02,y0],[D+.02,y0+1.25],[D-.1,y0+1.3]],56)
 for(let i=0;i<n;i++){
  const a=(i+.5)*2*PI/n,wd=2*D*Math.tan(PI/n);for(const [y,h] of [[y0+1.3,1.32],[y0+2.66,1.18]]){const o=group(rooms,D*cos(PI/n)*sin(a)*.985,y+h/2,D*cos(PI/n)*cos(a)*.985);o.rotation.y=a;paneAt(o,wd-.08,h-.06)}
  const e=i*2*PI/n,x=(D-.02)*sin(e),z=(D-.02)*cos(e);b.pipe(white,[[x,y0+1.25,z],[x,y0+3.9,z]],.05,6)
 }
 for(const y of [y0+1.3,y0+2.64,y0+3.86])b.turn(white,0,0,[[D-.12,y-.05],[D+.05,y-.04],[D+.05,y+.04],[D-.12,y+.05]],56)
 b.turn(paint('render',0xeceae2),0,0,[[D-.4,y0+3.9],[7.3,y0+4.02],[7.46,y0+4.14],[7.46,y0+4.42],[7.3,y0+4.52],[6.9,y0+4.5],[6.6,y0+4.42],[0,y0+4.5]],64)
 b.turn(P.zinc(),0,0,[[7.42,y0+4.5],[7.5,y0+4.52],[7.5,y0+4.58],[7.3,y0+4.6]],64)
 // On top: a mast with a leaping horse cut from coloured sheet, an aerial, the hatch.
 b.pipe(P.zinc(),[[0,y0+4.4,0],[0,y0+7.2,0]],.07,8);b.slab(white,1.9,y0+4.9,-1.2,1.3,.9,1.6,'b');b.pipe(P.zinc(),[[3.6,y0+4.4,1],[3.6,y0+8.4,1]],.02,5);for(const q of [7.4,7.8,8.2])b.pipe(P.zinc(),[[3.2,y0+q,1],[4,y0+q,1]],.01,4)
 for(const [col,pts] of [[0xc8362f,[[-1.5,.5],[-.7,.95],[.2,.95],[.5,.6],[-.6,.5]]],[0x2c63a8,[[.2,.95],[.95,1.6],[1.35,1.4],[1.05,1.15],[.5,.6]]],[0xe3b43c,[[.5,.7],[1.2,.55],[1.5,.2],[1.05,.38],[.3,.5]]],[0x2f2f33,[[-1.5,.5],[-1.2,.0],[-1.75,-.45],[-1,.02],[-.9,.5]]]] as [number,number[][]][])for(let i=1;i<pts.length-1;i++){const q=(j:number):P3=>[pts[j][0],y0+7.1+pts[j][1],0];b.leaf(paint('steel',col),q(0),q(i),q(i+1),q(i+1))}
 // The names round the band. Each repeats four times.
 const f=print.face('ring',1500,96,(x,w,h)=>{x.fillStyle='#f3f1ea';x.fillRect(0,0,w,h);x.fillStyle='#1d3f7d';x.textAlign='center';x.textBaseline='middle';x.font='700 58px "Barlow Condensed",sans-serif';x.fillText('A A C H E N',w*.18,h*.53);x.font='600 46px "Barlow Condensed",sans-serif';x.fillText('HAUPTSTADION',w*.52,h*.53);x.fillText('SOERS',w*.82,h*.53)})
 for(let i=0;i<56;i++){const a=i*2*PI/56,c2=(i+1)*2*PI/56,q=(e:number,y:number):P3=>[(D+.035)*sin(e),y,(D+.035)*cos(e)],t=i%14;print.quad(q(a,y0+.12),q(c2,y0+.12),q(c2,y0+1.12),q(a,y0+1.12),f,[t/14,(t+1)/14])}
 // Door and window in the pillar, and a low house at its foot with a small screen.
 b.slab(P.frame(),0,1.15,R-.02,1.1,2.2,.14,'k');b.slab(paint('glass',0x23313a),.9,5.6,R*.92,.8,1.05,.2,'k')
 b.slab(paint('render',0x565d61),-5.4,1.7,.6,5.6,3.4,4.2,'b');b.slab(P.white(),-5.4,3.48,.6,6,.16,4.7);b.slab(paint('glass',0x141b20),-5.4,2.05,2.72,4,1.9,.08,'k')
 lamp(rooms,0,y0+3.82,0,5,.04,.3)
 const frame=group(g);b.into(frame);settle(frame,{open:(x,y,z,_x,ny)=>{const q=hypot(x,z);return y<y0&&y>y0-1&&ny<0?.5:q<D+.2&&y>y0+1.2&&y<y0+4?.62:y<y0&&q<R+.1?.62+.3*(1-y/y0):q<7.3&&y>y0+3.8&&ny<-.3?.45:1}})
 glazing(sc as T.Scene,rooms,night,false,'Judges’ windows');root.remove(rooms);print.into(root,'Judges’ band')
}
function paneAt(o:T.Object3D,w:number,h:number){clear(o,0,0,0,w,h)}
void along
