// What looks over the hospital from the ring: the mansion blocks of Chelsea, five floors of red brick with white bands, bays that
// stand forward, gables and long rows of chimney pots. Burton Court and York House stand behind the right wing (photographs 0008 and
// 0480), the houses of Tite Street and Ormonde Gate behind the left one (0396). Footprints and heights come from the survey
// (public/places/london.json); how they are built, from photographs of Franklin's Row (1122) and of the streets round it.
import {Face} from './joinery'
import {lot} from './lived'
import type {P3} from './body'
import type {Work} from './parts'
import {paint} from './surfaces'

const {PI,max,min,round,abs}=Math
type House={x0:number,x1:number,z0:number,z1:number,h:number,seed:number,brick:number,y?:number,wide?:number,plain?:boolean}
export const mansions:readonly House[]=[
 {x0:273.6,x1:359,z0:159.1,z1:180.2,h:17.2,seed:1,brick:0x9a6049},{x0:273.8,x1:358.8,z0:195.3,z1:212,h:17.6,seed:2,brick:0xa0654d},
 {x0:374.4,x1:395,z0:184.7,z1:210.2,h:23,seed:3,brick:0x935642},
 {x0:172,x1:185.4,z0:-268,z1:-247.4,h:17.4,seed:4,brick:0x8f5a47,wide:3.2},{x0:200.3,x1:218,z0:-230,z1:-209.8,h:15.6,seed:5,brick:0x996049,wide:3.3},
 {x0:110.5,x1:131.5,z0:-285,z1:-250.5,h:17.4,seed:6,brick:0x965c46},{x0:275,x1:297,z0:-335.5,z1:-318.5,h:23.5,seed:7,brick:0x8b5946,plain:true},
 {x0:200,x1:252,z0:-261.5,z1:-240.5,h:12.6,seed:8,brick:0x996450,wide:3.4},{x0:217.5,x1:256.5,z0:-222.5,z1:-207.5,h:13.2,seed:9,brick:0xa06951,wide:3.4},
 {x0:281,x1:304.5,z0:-134,z1:-116,h:15,seed:10,brick:0x945b46},{x0:317.5,x1:345,z0:-134.5,z1:-116,h:15.2,seed:11,brick:0x9b634e}]
// True for a house of the survey that is built here instead.
export const mine=(x:number,z:number)=>mansions.some(m=>x>m.x0-4&&x<m.x1+4&&z>m.z0-4&&z<m.z1+4)
const white=()=>paint('render',0xcfc7b8),frame=()=>paint('timber',0xdcd8cd),glass=()=>paint('glass',0x39424a),blind=()=>paint('canvas',0xc9c3b4),slate=()=>paint('slate',0x5b5d60),pots=()=>paint('render',0xb0734f)

function sash(f:Face,u:number,v:number,w:number,h:number,o:number,low:boolean){
 const {b}=f,s=lot(f.at(u,v),2),t=lot(f.at(u,v),7);
 f.sheet(white(),u-w/2-.17,v-.16,u+w/2+.17,v+h+.24,o+.03);const y=t<.45?v:t<.8?v+h*(.35+.4*s):v+h
 if(y>v){const g=.5+.6*s;b.hue=[g,g*1.02,g*1.05];f.sheet(glass(),u-w/2,v,u+w/2,y,o+.07);b.hue=undefined}
 if(y<v+h){const g=.72+.3*s;b.hue=[g,g*.98,g*.94];f.sheet(blind(),u-w/2,y,u+w/2,v+h,o+.07);b.hue=undefined}
 if(!low)f.box(frame(),u-w/2,u+w/2,v+h*.5-.05,v+h*.5+.05,o+.06,o+.12,'klr')
}
function front(f:Face,L:number,H:number,q:House,low:boolean){
 const {b}=f,m=paint('brick',q.brick),W=white(),wide=q.wide??3.7,n=max(2,round(L/wide)),d=L/n,floors=round(H/3.25),e=H/floors
 f.sheet(m,-L/2,-1,L/2,H);f.box(W,-L/2-.02,L/2+.02,-1,.55,0,.06,'k')
 for(let j=1;j<=floors;j++)f.box(W,-L/2,L/2,j*e-.14,j*e+(j===floors?.42:.10),0,j===floors?.42:.09,'k')
 for(let i=0;i<n;i++){
  const u=-L/2+(i+.5)*d,bay=!q.plain&&(i+q.seed)%3===0,out=bay?.95:0
  if(bay){const w=d*.80;f.box(m,u-w/2,u+w/2,-1,H-.2,0,out,'k');for(let j=1;j<=floors;j++)f.box(W,u-w/2-.05,u+w/2+.05,j*e-.42,j*e+.10,0,out+.07,'k')}
  for(let j=0;j<floors;j++){const v=j*e+.95,h=j===floors-1?1.6:1.95;if(bay)for(const s of [-1,0,1])sash(f,u+s*d*.255,v,.70,h,out,low);else sash(f,u,v,1.12,h,0,low)}
  // A gable over each bay, brick with a white coping, and between them a dormer in the slates.
  if(bay){const w=d*.56,r=3.7,P=(x:number,y:number,o:number)=>f.at(u+x,H+.3+y,o),o=.42;b.quad(m,P(-w,0,o),P(w,0,o),P(w*.62,r*.55,o),P(-w*.62,r*.55,o));b.tri(m,P(-w*.62,r*.55,o),P(w*.62,r*.55,o),P(0,r,o))
   for(const s of [-1,1]){b.bar(W,P(s*w,0,o),P(s*w*.62,r*.55,o),.22,.3);b.bar(W,P(s*w*.62,r*.55,o),P(0,r+.12,o),.22,.3);b.quad(slate(),...(s<0?[P(-w,0,-4),P(-w,0,o),P(0,r,o),P(0,r,-4)]:[P(w,0,o),P(w,0,-4),P(0,r,-4),P(0,r,o)]) as [P3,P3,P3,P3])}
   sash(f.turned(0,0,.42,0),u,H+.8,.95,1.35,0,low)}
  else if((i+q.seed)%3===1){f.box(frame(),u-.75,u+.75,H+.7,H+2.5,-2.2,-.55,'kb');f.sheet(glass(),u-.55,H+.85,u+.55,H+2.3,-.50)}
 }
}
export function town(k:Work){
 const {b,low}=k
 for(const q of mansions){
  const {x0,x1,z0,z1,h}=q,y=q.y??1.2,X=(x0+x1)/2,Z=(z0+z1)/2,w=x1-x0,d=z1-z0,m=paint('brick',q.brick),near=Z>0?-1:1
  // The front towards the ring and the one that turns to it. The other two are only ever seen from behind.
  front(new Face(b,x0,y,Z,-PI/2),d,h,q,low);front(new Face(b,X,y,near<0?z0:z1,near<0?PI:0),w,h,q,low);new Face(b,X,y,near<0?z1:z0,near<0?0:PI).sheet(m,-w/2,-1,w/2,h+.3);new Face(b,x1,y,Z,PI/2).sheet(m,-d/2,-1,d/2,h+.3)
  // Steep slates with a flat of lead on top.
  const t=min(3.4,min(w,d)*.3),r=3.6,A=(i:number,j:number,s:number):P3=>[i<0?x0+t*s:x1-t*s,y+h+.35+r*s,j<0?z0+t*s:z1-t*s],S=slate()
  for(const [[i,j],[p,o]] of [[[-1,-1],[-1,1]],[[-1,1],[1,1]],[[1,1],[1,-1]],[[1,-1],[-1,-1]]] as const)b.quad(S,A(i,j,0),A(p,o,0),A(p,o,1),A(i,j,1))
  b.quad(paint('zinc',0x82888a),A(-1,1,1),A(1,1,1),A(1,-1,1),A(-1,-1,1))
  // The stacks: broad and flat, across the house, with a row of pots on each. No two are as high.
  const long=w>d,l=long?w:d,n=max(2,round(l/8.2));for(let i=0;i<n;i++)for(const s of (long?d:w)>15?[-1,1]:[0]){
   const u=-l/2+(i+.5)*l/n+(lot([i,s,q.seed])-.5)*1.4,v=s*(long?d:w)*.24,cx=X+(long?u:v),cz=Z+(long?v:u),up=y+h+r+2.6+1.6*lot([i,s,q.seed+9]),a=long?.55:1.5,c=long?1.5:.55,g=.80+.3*lot([i,s,q.seed+5]),f=new Face(b,cx,0,cz,0)
   b.hue=[g,g*.97,g*.94];f.box(m,-a,a,y+h+1,up,-c,c,'b');b.hue=undefined;f.box(paint('render',0xb9ad9a),-a-.1,a+.1,up-.35,up-.12,-c-.1,c+.1,'');if(low)continue
   const e=max(a,c),N=5;for(let j=0;j<N;j++){const p=-e+.25+j*(2*e-.5)/(N-1),tall=.55+.5*lot([i,j,q.seed+s*3]);const g_=new Face(b,cx+(long?0:p),0,cz+(long?p:0),0);b.hue=j%3?undefined:[1.25,1.35,1.5];g_.box(pots(),-.13,.13,up,up+tall,-.13,.13,'b')}b.hue=undefined
  }
 }
 // The old wall of the hospital's garden with the white piers of its gate, left of the low range.
 const f=new Face(b,113,0,0,-PI/2),m=paint('brick',0x6e6157);for(let i=0;i<4;i++){const a=-150+i*14;if(i===2){for(const u of [a+4,a+10]){f.box(white(),u-.45,u+.45,1,5.4,-.45,.45,'b');f.box(white(),u-.6,u+.6,5.4,5.75,-.6,.6,'')}f.box(m,a,a+3.5,1,4.9,-.3,0,'b');f.box(m,a+10.5,a+14,1,4.9,-.3,0,'b')}else f.box(m,a,a+14,1,4.9,-.3,0,'b');}
 f.box(paint('stone',0xaaa498),-150,-118,4.9,5.05,-.4,.1,'')
}
export const lowCrowns=(x:number,z:number)=>x>120&&x<272&&(z>60&&z<215||z<-20&&z>-240)&&abs(z)<x*1.25?8.5:undefined
