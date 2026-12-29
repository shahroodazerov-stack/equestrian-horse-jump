// Governors Island round the ring: Liggett Hall, the brick barracks of 1930 that closes the view up the lawn, with its
// arch, its end chimneys and the white cupola that looks over the trees. Its outline comes from the map; from three
// hundred and fifty metres it is brick, stone bands, rows of sashes and a roof of slate.
import {Body} from './body'
import {Face,hip} from './joinery'
import {settle,paint} from './surfaces'
import {group} from '../mesh'
import type {Stage} from './real/stage'

const {PI,round,sin,cos,max}=Math
const brick=()=>paint('brick',0x6f4438),stone=()=>paint('stone',0xc9bda4),slate=()=>paint('sheet',0x625d5b),white=()=>paint('timber',0xf1efe8),pane_=()=>paint('glass',0x3c474d)
const eave=11.6,rise=6.4
// One range of the house: rows of windows on both long sides, bands of stone, a hipped roof with dormers.
function range(b:Body,x:number,z:number,yaw:number,w:number,d:number,low:boolean,near=true){
 const f=new Face(b,x,0,z,yaw),r=f.turned(0,0,0,PI);f.box(brick(),-w/2,w/2,0,eave,-d/2,d/2,'bt')
 for(const [g,on] of [[f,true],[r,near&&!low]] as const){if(!on)continue
  for(const [v,h] of [[1.1,.3],[4.6,.34],[eave-.55,.6]])g.box(stone(),-w/2,w/2,v,v+h,d/2,d/2+.14,'k')
  const n=round(w/3.4);for(let i=0;i<n;i++){const u=-w/2+(i+.5)*w/n;for(let s=0;s<3;s++){const v=[1.7,5.5,9.1][s],h=[2.1,2,1.8][s];g.sheet(pane_(),u-.55,v,u+.55,v+h,d/2+.02);if(low)continue;g.box(white(),u-.66,u+.66,v+h,v+h+.12,d/2,d/2+.06,'k');g.box(white(),u-.04,u+.04,v,v+h,d/2+.02,d/2+.05,'k');g.box(white(),u-.55,u+.55,v+h*.48,v+h*.48+.07,d/2+.02,d/2+.05,'k');g.box(stone(),u-.7,u+.7,v-.16,v,d/2,d/2+.12,'k')}}}
 hip(f,{u0:-w/2-.6,u1:w/2+.6,o0:-d/2-.6,o1:d/2+.6,v:eave,rise,tiles:slate(),trim:white(),step:low?3:1.4,flat:.12})
 return f
}
const stacks=(b:Body,x:number,z:number,h:number)=>{for(const s of [-1,1]){b.slab(brick(),x+s*2.1,h/2+6,z,2.3,h-12,3.4,'b');b.slab(stone(),x+s*2.1,h+.2,z,2.6,.4,3.7,'b');for(const e of [-.8,.8])b.pipe(paint('render',0x8a6a55),[[x+s*2.1,h+.4,z+e],[x+s*2.1,h+1.1,z+e]],.26,5)}}
export function liggett(s:Stage){
 const {low}=s,b=new Body(),deep=16.4
 // The long front looks down the lawn to the ring. Two wings come forward at its ends, a third one on the right.
 range(b,-34,-339.6,0,116,deep,low,false);range(b,119,-346.4,0,146,deep,low,false);range(b,-95.5,-289,PI/2,78,17,low);range(b,193,-300,PI/2,76,15,low);range(b,133.5,-298,PI/2,74,16.5,low)
 // The middle, half a storey higher: an arch through which the road goes, columns and a gable of stone.
 const f=new Face(b,35,0,-331,0),w=26,S=stone();f.box(brick(),-w/2,w/2,0,eave+1.6,-22,2.2,'b');f.box(paint('render',0x17191a),-3.6,3.6,0,5.2,2.2,2.26,'k')
 const n=low?6:12;for(let i=0;i<n;i++){const a=PI*i/n,c=PI*(i+1)/n,P=(r:number,t:number)=>f.at(-r*cos(t),5.2+r*sin(t),2.28);b.tri(paint('render',0x17191a),f.at(0,5.2,2.27),P(3.6,c),P(3.6,a));b.quad(S,P(3.6,a),P(3.6,c),P(4.6,c),P(4.6,a))}
 for(const u of [-4.1,4.1])f.box(S,u-.5,u+.5,0,5.2,2.2,2.5,'k');for(const u of [-9.4,-6.2,6.2,9.4])b.turn(S,f.at(u,0,3)[0],f.at(u,0,3)[2],[[.62,1.2],[.5,11],[.72,11.4]],low?6:10);f.box(S,-w/2,w/2,0,1.2,2.2,3.8,'k')
 f.box(S,-w/2-.3,w/2+.3,11.4,12.9,2.2,3.9,'k');b.tri(S,f.at(-w/2-.3,12.9,3.9),f.at(w/2+.3,12.9,3.9),f.at(0,17.6,3.9));for(const e of [-1,1])b.quad(slate(),f.at(e<0?0:w/2+.5,e<0?17.8:12.9,4.1),f.at(e<0?0:w/2+.5,e<0?17.8:12.9,-10),f.at(e<0?-w/2-.5:0,e<0?12.9:17.8,-10),f.at(e<0?-w/2-.5:0,e<0?12.9:17.8,4.1))
 // The cupola: a square foot with urns, eight arches, a dome and a vane.
 const [cx,,cz]=[35,0,-340],W=white(),y=22.8,m=low?8:16,v=(t:number)=>y+.6*t,r=.74;b.slab(W,cx,v(2.2),cz,6,2.7,6,'b');b.slab(W,cx,v(4.6),cz,6.4,.36,6.4,'b');b.turn(W,cx,cz,[[3.1*r,v(4.8)],[3.1*r,v(6)]],m)
 for(let i=0;i<8;i++){const a=PI*(i+.5)/4;b.bar(W,[cx+2.75*r*sin(a),v(6),cz+2.75*r*cos(a)],[cx+2.75*r*sin(a),v(11),cz+2.75*r*cos(a)],.56,.56)}b.turn(paint('glass',0x59646a),cx,cz,[[2.4*r,v(6)],[2.4*r,v(10.6)]],m)
 b.turn(W,cx,cz,[[3.3*r,v(10.6)],[3.4*r,v(11.6)],[2.9*r,v(11.8)],[2.75*r,v(13.1)],[2.1*r,v(14.6)],[1.1*r,v(15.6)],[.24,v(16)],[.10,v(17.4)],[0,v(20)]],m);for(const i of [-1,1])for(const j of [-1,1])b.turn(W,cx+i*2.5,cz+j*2.5,[[.16,v(4.8)],[.34,v(5.5)],[.08,v(6.3)],[0,v(6.6)]],6)
 // Between two broad dark stacks the middle of the long house stands a storey higher. From the ring this is all of it that looks over the trees: a line of
 // slate with a stack at either end, and the white cupola over it.
 const M=new Face(b,35,0,-340,0);M.box(brick(),-26,26,eave,17.2,-8.4,8.4,'bt');for(const o of [-1,1])b.quad(slate(),M.at(-26.4*o,17,9.2*o),M.at(26.4*o,17,9.2*o),M.at(26.4*o,24.2,0),M.at(-26.4*o,24.2,0));M.box(white(),-26.4,26.4,16.7,17.1,9,9.3,'k')
 for(const e of [-1,1]){const u=e*26.6;M.box(paint('brick',0x4d3a35),u-1.7,u+1.7,eave,27.6,-3.4,3.4,'b');M.box(stone(),u-1.9,u+1.9,27.6,28.1,-3.6,3.6,'b');for(const o of [-2.2,-.7,.8,2.3])b.pipe(paint('render',0x8a6a55),[M.at(u,28.1,o),M.at(u,28.9,o)],.28,5)}
 stacks(b,-84,-341,20.6);stacks(b,184,-347,20.6)
 /* Measured over the trees on the picture from the gate: the ridge stands fifteen metres over the sand of the ring, the point of the cupola twenty-six. The lawn falls away on the way there. */const g=group(s.root);g.name='Liggett Hall';b.into(g);g.position.y=-9.1;settle(g,{cast:false});return max(eave,y)
}
