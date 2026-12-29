// The white front in the middle of each wing of the Royal Hospital: four flat pillars two floors and a half high, a door of honey
// oak under a small balcony, and a gable with a round window. Widths and heights measured in photographs 0683, 0695 and 0700.
import type {P3} from './body'
import type {Face} from './joinery'
import {lot} from './lived'
import {ashlar,blind,cornice,dull,front,pane,slates,stone,white} from './london-mason'
import {paint} from './surfaces'
const {cos,PI,sin}=Math
const wall=()=>paint('precast',0xc9c2ae),oak=()=>paint('timber',0x9a6a30)
// A sash set back in the plaster, twelve panes, now and then a blind half down.
function sash(f:Face,u:number,v:number,w:number,h:number,low:boolean){
 const {b}=f,W=white(),s=lot(f.at(u,v),7),a=u-w/2,c=u+w/2,y=s<.55?v+h-.08:v+h*(.35+.5*s),k=.5+.6*lot(f.at(u,v),8)
 b.hue=[k,k*1.03,k*1.06];f.sheet(pane(),a,v,c,y,.19);b.hue=undefined;if(y<v+h-.1)f.sheet(blind(),a,y,c,v+h,.19)
 for(const [x0,x1] of [[a-.05,a+.08],[c-.08,c+.05]] as const)f.box(W,x0,x1,v,v+h,.16,.28,'ktb');for(const y0 of [v-.02,v+h/2-.04,v+h-.08])f.box(W,a,c,y0,y0+.09,.16,.27,'klr')
 if(!low){for(let i=1;i<4;i++)f.box(W,a+w*i/4-.02,a+w*i/4+.02,v,v+h,.18,.24,'ktb');for(const t of [.25,.75])f.box(W,a,c,v+h*t-.018,v+h*t+.018,.18,.24,'klr')}
 f.box(stone(),a-.14,c+.14,v-.14,v-.02,.12,.36,'k')
}
export function gable(f:Face,u:number,q:number,eave:number,low:boolean){
 const {b}=f,A=ashlar(),P=wall(),g=front.court,W=white(),lead=dull()
 f.box(P,u-q,u+q,g-.5,eave-.7,-.2,.14,'k')
 // The pillars: a foot in three steps, a plain shaft that rain has greyed, a cap in three.
 for(const s of [-6.25,-2.72,2.72,6.25]){
  const m=u+s,k=.84+.14*lot(f.at(m,3),2);b.hue=[k,k*1.005,k*1.02]
  for(const [r,y0,y1] of [[.86,g-.4,g+.45],[.80,g+.45,g+.72],[.75,g+.72,g+.95],[.70,g+.95,eave-2.75],[.77,eave-2.75,eave-2.55],[.72,eave-2.55,eave-2.25],[.84,eave-2.25,eave-1.95]] as const)f.box(A,m-r,m+r,y0,y1,.1,.52+(r-.70),'k')
  b.hue=undefined
 }
 // The beam lies over the two pairs only; between them the wall runs up to the gable.
 for(const s of [-1,1]){const a=u+s*4.48,r=2.62;f.box(A,a-r,a+r,eave-1.95,eave-1.45,.1,.60,'k');f.box(A,a-r,a+r,eave-1.45,eave-.7,.1,.56,'k');f.box(A,a-r-.06,a+r+.06,eave-1.50,eave-1.40,.1,.68,'k')
  if(!low)for(const t of [-1.9,-.62,.62,1.9])for(const d of [-.2,0,.2])f.box(A,a+t+d-.065,a+t+d+.065,eave-1.38,eave-.78,.56,.63,'kb')
  // Three windows between the pillars, the lowest two tall, the last under the beam nearly square.
  for(const [y,w,h] of [[g+.95,1.2,2.25],[g+4.65,1.2,2.15],[g+8.45,1.2,1.3]] as const)sash(f,u+s*4.48,y,w,h,low)
  if(!low)f.box(P,a-1.05,a+1.05,g+4.05,g+4.17,.1,.24,'k')
 }
 // The door with its light and its lantern, the balcony on brackets, a hood over the window above.
 f.box(P,u-1.45,u-1.0,g-.3,g+3.55,.1,.34,'k');f.box(P,u+1.0,u+1.45,g-.3,g+3.55,.1,.34,'k');f.box(P,u-1.45,u+1.45,g+3.3,g+3.6,.1,.36,'k')
 f.box(oak(),u-1.0,u+1.0,g-.05,g+2.72,.1,.2,'k');f.sheet(pane(),u-1.0,g+2.72,u+1.0,g+3.3,.19);f.box(W,u-1.0,u+1.0,g+2.70,g+2.80,.12,.24,'k')
 if(!low){b.hue=[.62,.60,.56];f.box(oak(),u-.02,u+.02,g,g+2.7,.2,.215,'ktb');for(const s of [-1,1])for(const [y0,y1] of [[.25,.95],[1.1,1.75],[1.9,2.5]] as const)f.box(oak(),u+s*.5-.33,u+s*.5+.33,g+y0,g+y1,.2,.212,'k');b.hue=undefined;f.box(paint('steel',0x1c2022),u-.16,u+.16,g+2.3,g+2.85,.62,.92)}
 f.box(A,u-1.85,u+1.85,g+3.75,g+4.05,.1,1.05,'k');for(const s of [-1.5,1.5])f.box(A,u+s-.14,u+s+.14,g+3.3,g+3.75,.1,.85,'k')
 f.box(A,u-1.8,u+1.8,g+4.78,g+4.95,.72,1.0);for(const s of [-1.68,1.68]){f.box(A,u+s-.14,u+s+.14,g+4.05,g+4.8,.74,.98,'b');f.box(A,u+s-.1,u+s+.1,g+4.78,g+4.95,.1,.8,'b')}
 if(!low)for(let i=0;i<9;i++){const [x,,z]=f.at(u-1.36+i*.34,0,.86),y=f.y+g+4.05;b.turn(A,x,z,[[.06,y],[.10,y+.22],[.045,y+.5],[.08,y+.74]],5)}
 sash(f,u,g+4.98,1.62,2.1,low);f.box(A,u-1.4,u+1.4,g+7.22,g+7.45,.1,.46,'k');sash(f,u,g+8.6,1.66,2.2,low);f.box(P,u-1.12,u-.92,g+8.4,g+11.05,.1,.26,'k');f.box(P,u+.92,u+1.12,g+8.4,g+11.05,.1,.26,'k');f.box(P,u-1.12,u+1.12,g+10.86,g+11.1,.1,.28,'k')
 cornice(f,u-q-.35,u+q+.35,eave,low)
 // The gable: a sunk field, a panel that stands forward with the round window, and a raking edge with small blocks under it.
 {
  const y=eave+.12,rise=3.95,h=q+.35,up=(x:number)=>y+rise*(1-Math.abs(x)/h),at=(x:number,v:number,o:number):P3=>f.at(u+x,v,o)
  b.tri(P,at(-h,y,.16),at(h,y,.16),at(0,y+rise,.16))
  const e=2.45;b.quad(P,at(-e,y,.34),at(e,y,.34),at(e,up(e),.34),at(-e,up(e),.34),f.way(1,0));b.tri(P,at(-e,up(e),.34),at(e,up(e),.34),at(0,up(0),.34));for(const s of [-1,1] as const)b.quad(P,...(s<0?[at(-e,y,.1),at(-e,y,.34),at(-e,up(e),.34),at(-e,up(e),.1)]:[at(e,y,.34),at(e,y,.1),at(e,up(e),.1),at(e,up(e),.34)]) as [P3,P3,P3,P3])
  const n=low?10:24,v=y+1.55,p=(i:number,r:number,o:number)=>at(r*cos(i/n*2*PI),v+r*sin(i/n*2*PI),o)
  for(let i=0;i<n;i++){b.hue=[.62,.66,.70];b.tri(pane(),at(0,v,.40),p(i,.66,.40),p(i+1,.66,.40));b.hue=undefined;b.quad(A,p(i,1.02,.50),p(i+1,1.02,.50),p(i+1,.66,.50),p(i,.66,.50));b.quad(A,p(i+1,1.02,.34),p(i+1,1.02,.50),p(i,1.02,.50),p(i,1.02,.34));b.quad(A,p(i,.66,.40),p(i,.66,.50),p(i+1,.66,.50),p(i+1,.66,.40))}
  if(!low)for(let i=0;i<8;i++){const a=i/8*2*PI+PI/8;b.bar(W,at(.2*cos(a),v+.2*sin(a),.43),at(.66*cos(a),v+.66*sin(a),.43),.045,.04)}
  // Both slopes: a white board as thick as an arm is long, lead on it, slates behind.
  for(const s of [-1,1] as const){
   const P0=(o:number,d:number)=>at(s*(h+.42),y-.02+d,o),P1=(o:number,d:number)=>at(0,y+rise+.24+d,o)
   const strip=(m:Parameters<Face['box']>[0],...p:[P3,P3,P3,P3])=>s<0?b.quad(m,...p):b.quad(m,p[1],p[0],p[3],p[2])
   strip(A,P0(.86,-.04),P1(.86,-.06),P1(.86,.34),P0(.86,.30));strip(A,P0(.1,-.04),P1(.1,-.06),P1(.86,-.06),P0(.86,-.04));strip(A,P0(.62,-.36),P1(.62,-.38),P1(.62,-.05),P0(.62,-.03));strip(A,P0(.1,-.36),P1(.1,-.38),P1(.62,-.38),P0(.62,-.36))
   strip(lead,P0(.88,.30),P1(.88,.34),P1(-.35,.36),P0(-.35,.32));strip(slates()[0],P0(-.35,.26),P1(-.35,.30),P1(-7,.30),P0(-7,.26))
   if(!low)for(let i=1;i<22;i++){const t=i/22,x=s*(h+.42)*(1-t),d=y-.02+(rise+.26)*t-.22;f.box(A,u+x-.09,u+x+.09,d-.02,d+.16,.6,.8,'kt')}
  }
 }
}
