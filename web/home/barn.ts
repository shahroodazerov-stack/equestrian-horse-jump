// The old barn from outside. Dark oak frame, weathered boards, a gable of ochre
// lime plaster, a steep roof of clay tiles that has settled over a hundred winters.
// The boards of the far bay stand apart, so that the hay can breathe, and the
// daylight on the other side shows between them.
import {Craft,M,iron,type Mat,type P2} from '../arena/fences-craft'
import {rand} from '../mesh'
import {noise} from '../wild-relief'
import {barn as b,doors} from './plan'
import {cell} from './slates'
const {abs,cos,hypot,min,PI,sin}=Math
const mid=(b.x0+b.x1)/2,half=(b.x1-b.x0)/2,long=b.z1-b.z0
const oak=(c=0x4a3f33):Mat=>M('oak',c,{wear:.5}),dark:Mat=M('soil',0x070504,{rough:1,wear:0})
const planks=[0x39342e,0x423c34,0x322d28,0x4b443b,0x37322c,0x2b2723,0x544c42]
const board=(q:()=>number,k=0):Mat=>M('wood',planks[Math.floor(q()*(planks.length-k))],{wear:.62})
const strap=iron(0x1b1a19,{rough:.62,wear:.55})
// Where the ridge and the rafters have given way a little.
const sag=(z:number)=>-.13*sin(PI*(z-b.z0)/long)-.05*noise(z*.3,4.4)-.05*noise(z*.09,1)
const top=(z:number)=>b.ridge+sag(z)
export type Opened={x:number,z:number,wide:number,sill:number}
export const openings:readonly Opened[]=doors.map((z,i)=>({x:b.x1,z,wide:1.22,sill:[1.26,1.24,1.27,1.25,1.26,1.23][i]}))

export function buildBarn(k:Craft,ground:(x:number,z:number)=>number,low:boolean){
 const q=rand(1887),y0=min(ground(b.x1,b.z0),ground(b.x1,b.z1),ground(b.x0,b.z0))-.15
 // --- foot of the walls: field stones in lime, low and not level
 for(const x of [b.x0,b.x1])for(let z=b.z0;z<b.z1;z+=2.6){
  const l=min(2.6,b.z1-z),m=z+l/2;if(x===b.x1&&doors.some(d=>abs(d-m)<1.9))continue
  k.box(M('stone',0x5c5548,{wear:.8}),x,y0+.17,m,.31,.40+.06*q(),l+.02,{b:.02})
 }
 for(const d of doors)for(const s of [-1,1])k.box(M('stone',0x575046,{wear:.8}),b.x1,y0+.16,d+s*1.12,.31,.40,.92,{b:.02})
 k.box(M('stone',0x5a5347,{wear:.8}),mid,y0+.22,b.z0,2*half,.5,.34,{b:.02})
 // An old beam lies behind them, so that no daylight comes in under the boards.
 for(const s of [-1,1])k.box(oak(0x2e271f),(s>0?b.x1:b.x0)-s*.13,y0+.28,(b.z0+b.z1)/2,.16,.52,b.z1-b.z0-.3)
 for(const s of [-1,1])k.box(M('stone',0x5c5548,{wear:.8}),mid+s*(half/2+.86),y0+.24,b.z1,half-1.72,.56,.36,{b:.02})
 // --- the frame: posts that lean with the wall, a plate under the rafters, braces
 const bays=[b.z0+.12,2.0,5.7,9.9,14.2,18.6,22.9,27.2,31.2,b.z1-.12],lean=bays.map(()=>(q()-.5)*.05)
 bays.forEach((z,i)=>{for(const s of [-1,1]){const x=s>0?b.x1:b.x0;k.box(oak(),x+s*.045,(b.eave-.1)/2,z,.20,b.eave-.3,.19+.03*q(),{rx:lean[i],b:.012})}})
 for(const s of [-1,1]){
  const x=s>0?b.x1:b.x0
  for(let i=1;i<bays.length;i++){const l=bays[i]-bays[i-1],m=(bays[i]+bays[i-1])/2;k.box(oak(0x463b30),x+s*.02,b.eave-.27+.02*(q()-.5),m,.19,.20,l+.03,{b:.012})
   if(i%3!==1)k.in(x+s*.055,b.eave-.76,bays[i]-.42,()=>k.box(oak(),0,0,0,.13,1.02,.13,{rx:.82}))}
 }
 // --- boards of the long sides. In the far bay there is air between them.
 for(const s of [-1,1]){
  const x=s>0?b.x1:b.x0;let z=b.z0+.2
  while(z<b.z1-.15){
   const airy=z<2.0,w=(airy?.17:.19)+.07*q(),m=z+w/2,door=s>0&&doors.some(d=>abs(d-m)<.61+w*.42),slip=q()<.05?-.06*q():0
   if(!door){const y1=y0+.36+.05*q()+slip,y2=b.eave-.20;k.box(board(q),x+s*(.005+.012*q()),(y1+y2)/2,m,.026,y2-y1,w-.004,{rx:(q()-.5)*.006})}
   else{const y1=2.36,y2=b.eave-.20;k.box(board(q),x+.008,(y1+y2)/2,m,.026,y2-y1,w-.004)}
   z+=w+(airy?.022+.028*q():q()<.16?.012*q():.002)
  }
 }
 // --- the far gable is boards up to the ridge, the near one is plaster
 for(let x=b.x0+.1;x<b.x1-.05;){const w=.18+.08*q(),m=x+w/2,h=b.eave-.1+(1-abs(m-mid)/half)*(top(b.z0)-b.eave)-.16,y1=y0+.42;k.box(board(q),m,(y1+h)/2,b.z0-.01*q(),w-.004,h-y1,.026);x+=w+.02+.03*q()}
 for(const y of [b.eave,5.1])k.box(oak(),mid,y,b.z0-.03,2*half*(1-(y-b.eave)/(b.ridge-b.eave)*1),.2,.18)
 gable(k,q,y0,low)
 // --- dark behind the doors, with straw that catches the light
 k.box(dark,b.x1-3.4,1.6,17.6,.06,2.6,30);k.box(M('reed',0x6d5b36,{wear:.3}),b.x1-1.75,y0+.30,18.5,3.2,.05,28)
 for(const z of [5.7,9.9,14.2,18.6,22.9,27.2,31.6])k.box(board(q,3),b.x1-1.8,1.15,z,3.3,1.9,.05)
 doors.forEach((z,i)=>stable(k,q,z,i,low))
 roof(k,q,low)
 // Wires and a lamp over the third door, and a swallow's nest under the eave.
 k.rod(iron(0x23211f,{rough:.7}),[b.x1+.16,b.eave-.12,18.7],[b.x1+.52,b.eave-.02,18.7],.014);k.turn(iron(0x55605a,{wear:.7}),[[.02,.12],[.05,.10],[.15,.02],[.16,0]],b.x1+.54,b.eave-.14,18.7,{n:14});k.ball(M('glaze',0xd8d2bd,{rough:.3}),b.x1+.54,b.eave-.12,18.7,.045,8)
 k.ball(M('soil',0x6f5f4b,{wear:.2}),b.x1+.14,b.eave-.17,9.6,[.075,.06,.085],9)
}
// Six half doors, no two hung alike. The upper leaves are hooked back.
function stable(k:Craft,q:()=>number,z:number,i:number,low:boolean){
 const o=openings[i],x=b.x1+.03,w=o.wide,y=.10,tone=[0x483c2f,0x3e362d,0x574735,0x443a31,0x4f4335,0x3c332b][i]
 for(const s of [-1,1])k.box(oak(0x40362c),x,1.24,z+s*(w/2+.07),.17,2.34,.13,{b:.01})
 k.box(oak(0x40362c),x,2.40,z,.18,.14,w+.44,{b:.01});k.box(M('stone',0x585146,{wear:.9}),b.x1+.02,.035,z,.42,.12,w+.1,{b:.02})
 const drop=i===2?.018:0,leaf=(y0:number,y1:number)=>{const n=6,p=w/n;for(let j=0;j<n;j++)k.box(M('wood',tone,{wear:.7}),.018,(y0+y1)/2,-w/2+p*(j+.5),.030,y1-y0-.01*q(),p-.006);for(const t of [.17,.83])k.box(M('wood',tone,{wear:.6}),-.014,y0+(y1-y0)*t,0,.034,.11,w-.08);k.box(M('wood',tone,{wear:.6}),-.014,(y0+y1)/2,0,.030,hypot(w-.2,(y1-y0)*.62),.10,{rx:.98*(i%2?1:-1)})}
 // The lower leaf, with bitten wood under an iron edge.
 k.in(x+.04,0,z,()=>{leaf(y+.02,o.sill);k.box(iron(0x2a2826,{rough:.42,wear:.8}),.012,o.sill+.008,0,.075,.016,w-.03)
  for(const t of [.30,.98])hinge(k,.040,t,-w/2+.02,.62,1);k.box(strap,.050,1.02,w/2-.12,.022,.035,.26);k.rod(strap,[.058,1.02,w/2-.02],[.058,1.02,w/2+.09],.011);k.box(strap,.050,.20,w/2-.10,.02,.05,.13)},{rx:drop})
 // The upper leaf lies open against the wall on the side of its hinges.
 k.in(x+.075,0,z-w/2-.60,()=>{leaf(o.sill+.05,2.30);for(const t of [1.46,2.10])hinge(k,.040,t,w/2-.02,.58,-1)},{ry:-.09-.12*q()})
 // Slate, halter on a hook, and here and there a rope or a rug over the door.
 const side=z+w/2+.52,sy=1.56+.05*q()
 k.box(oak(0x5b4b39),x+.045,sy,side,.022,.33,.50,{rx:(q()-.5)*.05})
 k.in(x+.062,sy,side,()=>k.face(M('plaster',undefined,{art:cell(i),rough:.75,wear:0}),0,0,0,.44,.27),{ry:PI/2})
 k.rod(strap,[x+.05,1.30,side-.12],[x+.13,1.33,side-.12],.008);const rope=[0x7a5b33,0x34465a,0x6e2f28,0x55452f,0x3f4a38,0x8a7350][i]
 if(i!==4){const P:P2[]=[];for(let j=0;j<=12;j++){const t=j/12*2*PI;P.push([side-.12+.085*sin(t),1.13+.19*cos(t)])}k.in(x+.11,0,0,()=>k.in(0,0,0,()=>k.bar(M('canvas',rope,{wear:.6}),P.map(([z,y])=>[-z,y]),0,.026,.008,true),{ry:PI/2}))}
 if(i===1||i===5&&!low)k.in(x+.06,0,z,()=>k.skin(M('canvas',i===1?0x4a5a4a:0x6b3a30,{wear:.6}),8,8,(u,v)=>{const a=(u-.5)*.86,t=v*1.3,y=t<.5?.80+t:t<.62?1.30:1.30-(t-.62)*.72,xx=t<.5?.052:t<.62?.052-(t-.5)/.12*.12:-.075;return [xx+.012*sin(a*19+v*3),y+.012*sin(a*11),a]},{t:.012,scale:[1,1]}))
}
const hinge=(k:Craft,x:number,y:number,z:number,l:number,s:number)=>{k.box(strap,x,y,z+s*l/2,.010,.046,l);k.box(strap,x,y,z+s*(l+.02),.010,.030,.06);k.rod(strap,[x+.006,y-.05,z],[x+.006,y+.05,z],.014,.014,8);for(const t of [.12,.45,.85])k.ball(strap,x+.006,y,z+s*l*t,.011,6)}
function gable(k:Craft,q:()=>number,y0:number,low:boolean){
 const z=b.z1,plaster=M('plaster',0xa58c62,{wear:.85,rough:.95}),W=1.72,H=3.22,dx=b.door
 const slope=(x:number)=>b.eave-.06+(1-abs(x-mid)/half)*(top(z)-b.eave)
 // Lime plaster round the wide door, up to the ridge. It has been patched.
 k.cut(plaster,[[b.x0+.05,y0+.4],[dx-W,y0+.4],[dx-W,H],[dx+W,H],[dx+W,y0+.4],[b.x1-.05,y0+.4],[b.x1-.05,slope(b.x1-.05)],[mid,slope(mid)],[b.x0+.05,slope(b.x0+.05)]],z,.12)
 const patch=(x:number,y:number,r:number,m:Mat,out:number)=>{const n=low?7:11,o:P2[]=[];for(let i=0;i<n;i++){const a=2*PI*i/n,e=r*(.7+.6*q());o.push([x+1.35*e*cos(a),y+e*sin(a)])}k.cut(m,o,z+.062+out,.012,{b:.003})}
 patch(b.x0+1.1,1.0,.42,M('brick',0x6b483b,{wear:.7}),0);patch(b.x1-.8,.82,.30,M('brick',0x704c3e,{wear:.7}),0);patch(mid+2.4,4.4,.32,M('plaster',0xb39e78,{wear:.4,rough:.95}),.002);patch(mid-1.7,5.7,.38,M('plaster',0x927a54,{wear:.6,rough:.95}),.002);patch(b.x1-1.3,2.6,.25,M('plaster',0xb7a88c,{wear:.3,rough:.95}),.002)
 // The frame shows in it: two posts, three rails, braces, and it is not square.
 const t=z+.075,beam=(a:P2,c:P2,w:number)=>k.beam(oak(0x3f352b),a,c,t,w,.07,.01)
 for(const s of [-1,1]){beam([dx+s*(W+.12),y0+.4],[dx+s*(W+.12),slope(dx+s*(W+.12))-.1],.22);beam([mid+s*(half-.13),y0+.4],[mid+s*(half-.13),slope(mid+s*(half-.13))-.05],.21)}
 beam([b.x0+.1,H+.13],[b.x1-.1,H+.10],.23);beam([mid-half*.52,5.24],[mid+half*.52,5.27],.18);beam([b.x0+.3,2.0],[dx-W-.2,2.02],.16);beam([dx+W+.2,2.03],[b.x1-.3,2.0],.16)
 beam([mid-half*.52,5.2],[mid-half*.78,3.4],.15);beam([mid+half*.52,5.2],[mid+half*.80,3.4],.15);beam([mid,5.3],[mid,slope(mid)-.2],.17)
 // The hatch for the hay, with its beam and a wheel.
 k.box(dark,mid+.02,4.22,z+.05,1.24,1.3,.05);k.in(mid-.62,4.22,z+.09,()=>{for(let j=0;j<5;j++)k.box(board(q),.125+.25*j,0,0,.24,1.28,.03)},{ry:-1.95});k.box(oak(0x382f27),mid+.05,slope(mid)-.55,z+.55,.17,.19,1.15);k.turn(iron(0x2b2724,{wear:.8}),[[.10,0],[.12,.01],[.10,.03],[.12,.05],[.10,.06]],mid+.05,slope(mid)-.86,z+.95,{n:12,rz:PI/2})
 // Two leaves. One stands wide open, the other has sunk on its hinges and stays ajar.
 k.box(dark,dx,1.6,z-5.2,2*W+2.4,3.3,.06);k.box(M('soil',0x5d4c36,{wear:.3,rough:1}),dx,.01,z-2.4,2*W,.05,5)
 for(const [s,open,sink] of [[-1,2.75,0],[1,.92,-.035]] as const)k.in(dx+s*W,sink,z+.10,()=>{for(let j=0;j<8;j++){const p=W/8;k.box(board(q,1),-s*p*(j+.5),1.66,0,p-.006,3.1-.03*q(),.032)}for(const y of [.55,1.75,2.85])k.box(oak(0x50443a),-s*W/2,y,-.035,W-.06,.13,.04);for(const y of [.62,2.72]){k.box(strap,-s*.45,y,.024,.88,.06,.012)}},{ry:s*open})
 // What always leans there.
 k.in(dx+W+.62,0,z+.22,()=>{k.rod(M('oak',0x8c6f4b,{wear:.5}),[0,.02,.28],[.05,1.55,.02],.016);k.beam(iron(0x6d6a63,{rough:.4,metal:.6,wear:.6}),[-.13,.06],[.13,.06],.30,.05,.02)});k.in(dx+W+.95,0,z+.24,()=>{k.rod(M('oak',0x7a5f40,{wear:.5}),[0,.05,.30],[-.09,1.38,.01],.017);k.box(M('wood',0x574a3c),0,.09,.32,.36,.10,.07)})
}
// Clay tiles, row over row. Each lies a little otherwise, some are younger, moss
// sits on the lower rows, and where one has slipped the next rain finds the way in.
function roof(k:Craft,q:()=>number,low:boolean){
 const over=.62,ends=.34,run=half+over,drop=(b.ridge-b.eave)/half*run,slope=hypot(run,drop),tw=low?.46:.215,th=low?.60:.295,rows=Math.ceil(slope/th),cols=Math.round((long+2*ends)/tw)
 const kinds:Mat[]=[0x5f4336,0x6b4b3b,0x523a30,0x745341,0x4a352c,0x855a45,0x54503a].map(c=>M('clay',c,{wear:.35,rough:.86})),lots=kinds.map(()=>({p:[] as number[],n:[] as number[],i:[] as number[],u:[] as number[],s:[] as number[]}))
 const nx=drop/slope,ny=run/slope,sx=run/slope,sy=-drop/slope
 for(const side of [-1,1])for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
  const z=b.z0-ends+(c+(r%2?.5:.0)*.0)*tw,t=r*th+(q()<.012?.10*q():0)+.012*(q()-.5),old=noise(z*.35+side*9,r*.23),moss=noise(z*.22+4,r*.31+side*5)+r/rows*.55-(side>0?.16:0),kind=q()<.022?5:moss>1.02+.3*q()?6:Math.min(4,Math.floor(old*3.2+1.9*q()))
  if(q()<.0011)continue
  const lot=lots[kind],y=top(z)+.06,lift=.020+.010*q(),tilt=.012*(q()-.5),shade=.80+.32*q()
  const at=(u:number,v:number,h:number)=>{const d=t+v*(th+.035);lot.p.push(mid+side*(sx*d+nx*h),y+sy*d+ny*h,z+u*tw)}
  // Flat pan and a roll on one side: a pantile in three facets, and its lower edge.
  const prof=low?[[0,.0],[.62,.0],[.82,.045],[1.02,.004]]:[[0,.0],[.60,-.004],[.80,.046],[1.03,.004]],o=lot.p.length/3
  for(const v of [0,1])for(const [u,h] of prof){at(u,v,h+v*lift+tilt*u);const f=u<.5?0:u<.7?-.35:u<.9?0:.55;const l=hypot(1,f);lot.n.push(side*nx/l,ny/l,f/l);lot.u.push(u*tw/1.1+c*.31,v*th/1.1+r*.27);lot.s.push(shade*(v?1:.72))}
  for(let i=0;i<3;i++){const a=o+i,d=o+4+i;side>0?lot.i.push(a,a+1,d,a+1,d+1,d):lot.i.push(a,d,a+1,a+1,d,d+1)}
  if(low)continue
  const e=lot.p.length/3;for(const g of [0,1])for(const [u,h] of prof){at(u,1,h+lift+tilt*u-g*.030);lot.n.push(side*sx,sy*.6,0);lot.u.push(u*tw/1.1,g*.03);lot.s.push(shade*.62)}
  for(let i=0;i<3;i++){const a=e+i,d=e+4+i;side>0?lot.i.push(a,a+1,d,a+1,d+1,d):lot.i.push(a,d,a+1,a+1,d,d+1)}
 }
 // Laths and felt under them, or the morning shines through every joint.
 for(const s of [-1,1])for(let z=b.z0-ends+.05;z<b.z1+ends-.1;z+=6)k.in(mid+s*run/2,top(min(z+3,b.z1))-drop/2-.035,min(z+3,b.z1+ends-3.05),()=>k.box(M('wood',0x2c251e,{wear:.2}),0,0,0,slope-.04,.03,6.02,{rz:-s*Math.atan2(drop,run)}))
 lots.forEach((l,i)=>k.raw(kinds[i],l.p,l.n,l.i,l.u,l.s))
 // Ridge tiles in mortar, rafters under the eaves, bargeboards on both gables.
 for(let z=b.z0-ends;z<b.z1+ends;z+=.40)k.in(mid,top(z)+.03,z+.21,()=>k.turn(kinds[Math.floor(q()*4)],[[.135,-.215],[.150,.215]],0,0,0,{n:low?6:10,rx:PI/2+.03*(q()-.5)}))
 const barge=oak(0x40362d)
 for(const z of [b.z0-ends+.03,b.z1+ends-.03])for(const s of [-1,1])k.in(mid+s*run/2,top(z)-drop/2-.06,z,()=>k.box(barge,0,0,0,slope,.20,.035,{rz:-s*Math.atan2(drop,run)}))
 if(!low)for(let z=b.z0+.2;z<b.z1;z+=.86)for(const s of [-1,1])k.in(mid+s*(half+over*.40),b.eave-(drop/run)*over*.40-.20,z+.04*q(),()=>k.box(oak(0x3c332a),0,0,0,over*1.35,.11,.09,{rz:-s*Math.atan2(drop,run)}))
}

