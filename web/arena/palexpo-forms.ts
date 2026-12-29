// The wings of Geneva, each with its measure from the photos of 2024 to 2026: see palexpo-gear.ts for where they
// stand, and arenas/real/geneva/venue.md for the photos. Metres; x runs outwards from the end of the poles.
import * as T from 'three'
import {arc,gilt,iron,M,painted,type Craft,type P2} from './fences-craft'
import {giltHorse} from './gilt-horse'
import {figure} from './numbers'
import type {Leaves} from './planters-leaves'
import {spruce} from './planters-trees'
import {fern,patch} from './fence-plants'
import {pins,plate,print,type Forms,type Wing} from './real/forms'

const {PI,sin,cos,min,round}=Math
const steel=painted(0x1b1c1e,{rough:.55,wear:.05}),gold=painted(0xffce1a,{wear:.08,rough:.34}),pale=painted(0xf4f2ec,{wear:.25})
// The strip with the holes for the cups, right beside the poles, on a frame of its own colour.
const cups=(o:Wing,ink:number,H=o.H)=>{const {k,side,w,z,site}=o;k.box(painted(ink,{wear:.2}),side*(w+.012),H/2,z,.05,H,.07,{b:.003});for(const b of [1,-1])k.in(side*(w+.012),H/2,z+b*.0362,()=>k.face(print(site,'strip'),0,0,0,.034,H-.04),{ry:b<0?PI:0})}
const foot=(o:Wing,u:number,deep=.9)=>{o.k.box(steel,o.side*(o.w+u),.02,o.z,.05,.04,deep,{b:.003})}

// A box with a round top as deep as an arm, green, a gold bead along both edges. Two stand side by side, the outer one a hand further back.
function arches(o:Wing){
 const {k,side,w,site,low}=o,W=.55,R=W/2,n=low?6:34,green=painted(0x105f4a,{wear:.10,rough:.34}),deep=.40,m=print(site,'arch')
 for(const i of o.back?[0]:[0,1]){
  const x=side*(w+.055+R+i*(W+.035)),H=1.80-.015*i,z=o.z-.05-.11*i,top:P2[]=arc(x,H-R,R,R,0,PI,n),out:P2[]=[[x-R,.03],[x+R,.03],...top]
  k.cut(green,out,z,deep,{b:.003});const inner:P2[]=[[x-R+.02,.06],[x+R-.02,.06],...arc(x,H-R,R-.02,R-.02,0,PI,n)]
  for(const b of [1,-1]){plate(k,m,inner,z+b*(deep/2+.0012),b<0);k.bar(gold,[[x+R-.012,.03],...arc(x,H-R,R-.012,R-.012,0,PI,n),[x-R+.012,.03]],z+b*(deep/2+.002),.030,.016)}
  // A latch and a hand hole in the side that everybody lifts it by.
  if(!low)k.box(painted(0x062e1d,{wear:0}),x,.62,z+deep/2+.004,.055,.02,.004,{b:0})
 }
 cups(o,0x105f4a,1.74);pins(o,1.74);foot(o,.03,.8)
}
// The castle of the lake: a tower of pale blocks to each side, four slopes of red tiles on it.
function castle(o:Wing){
 const {k,side,w,z,low}=o,S=.60,H=1.42,x=side*(w+.07+S/2),wall=M('plaster',0xd8c9a8,{size:.8,wear:.2,rough:.85}),dark=painted(0x2a211b,{wear:0,rough:.9}),tile=M('shingle',0x8f4334,{size:.34,rough:.75}),joint=painted(0xa9987a,{wear:0,rough:.9})
 k.box(wall,x,H/2,z,S,H,S,{b:.006});k.box(M('plaster',0xb9a988,{size:.8,rough:.9}),x,.07,z,S+.05,.14,S+.05,{b:.01})
 // The joints of the blocks, drawn with a brush, longer and shorter ones at the corners.
 if(!low)for(const b of [1,-1])for(let i=1;i<8;i++){const y=.14+i*.16;k.box(joint,x,y,z+b*(S/2+.001),S-.004,.006,.002,{b:0});for(const u of i%2?[-.17,.13]:[-.06,.22,-.27])k.box(joint,x+u,y-.08,z+b*(S/2+.001),.006,.156,.002,{b:0})}
 // Slits, an arched window, and a battlement of timber under the roof.
 for(const b of [1,-1]){k.cut(dark,[[x-.055,.92],[x+.055,.92],...arc(x,1.06,.055,.055,0,PI,low?3:6)],z+b*(S/2+.003),.008,{b:0});k.box(dark,x+side*.15,.50,z+b*(S/2+.003),.028,.17,.006,{b:0})}
 for(const b of [1,-1])k.box(dark,x+b*(S/2+.003),.80,z,.006,.17,.028,{b:0})
 k.box(M('plaster',0xc6b491,{size:.8,rough:.9}),x,H+.03,z,S+.09,.07,S+.09,{b:.008})
 const e=S/2+.10,y0=H+.055,y1=H+.60,q=[[-e,-e],[e,-e],[e,e],[-e,e]] as const
 for(let i=0;i<4;i++){const [a,c]=q[i],[u,v]=q[(i+1)%4],n=new T.Vector3((a+u)/2,e*e/(y1-y0),(c+v)/2).normalize();k.raw(tile,[x+a,y0,z+c,x,y1,z,x+u,y0,z+v],[n.x,n.y,n.z,n.x,n.y,n.z,n.x,n.y,n.z],[0,1,2],[0,0,2.2*e/.34/2,1.9,2*e/.34,0])}
 k.box(dark,x,y0-.006,z,2*e-.02,.012,2*e-.02,{b:0});k.rod(iron(0x2a2b2d),[x,y1-.03,z],[x,y1+.16,z],.006,.004,5);k.ball(gilt(),x,y1+.03,z,.022,low?5:8)
 cups(o,0x2f5a3c,1.66);pins(o,1.66)
}
// Two marble columns on one plinth, a slab on each, and on it a horse of gilded cast.
function columns(o:Wing){
 const {k,side,w,z,low}=o,stone=M('marble',0x9aa0a8,{size:.9,rough:.32}),base=M('granite',0xa3a5a8,{size:.7,rough:.6}),n=low?8:16
 for(const i of o.back?[0]:[0,1]){
  const x=side*(w+.29+i*.60),Z=z-(i?.16:0),H=1.42-(i?.0:.0)
  k.box(base,x,.12,Z,.50,.24,.50,{b:.012});k.box(stone,x,.30,Z,.42,.12,.42,{b:.01})
  const col=(dx:number,dz:number)=>k.turn(stone,[[.085,.36],[.090,.39],[.074,.42],[.076,.75],[.066,H-.10],[.082,H-.07],[.088,H-.03],[.088,H]],x+dx,0,Z+dz,{n})
  for(const [a,c] of low?[[-.11,0],[.11,0]]:[[-.12,-.12],[.12,-.12],[.12,.12],[-.12,.12]])col(a,c)
  k.box(stone,x,H+.045,Z,.46,.09,.46,{b:.012});k.box(base,x,H+.115,Z,.54,.05,.54,{b:.014});k.box(stone,x,H+.165,Z,.38,.05,.38,{b:.01})
  const g=giltHorse().clone();g.scale(.44,.44,.44);g.rotateY(side>0?-PI/2-.25+i*.4:PI/2+.25-i*.4);g.translate(x,H+.188,Z);k.geo(gilt({rough:.32}),g)
 }
 cups(o,0x26282b,1.66);pins(o,1.66);foot(o,.02,.8)
}
// A black box as high as a man's shoulder, with a white line under its lid.
function black(o:Wing){
 const {k,side,w,z,site,low}=o,W=.66,D=.24,H=1.68,x=side*(w+.05+W/2),ink=painted(0x161719,{rough:.32,wear:.12}),m=print(site,'black')
 k.box(ink,x,H/2+.02,z,W,H-.04,D,{b:.012});k.box(painted(0x2b2d30,{wear:.1}),x,H+.012,z,W+.03,.03,D+.03,{b:.006});k.box(pale,x,H-.035,z,W+.004,.012,D+.004,{b:0})
 for(const b of [1,-1])k.in(x,H/2,z+b*(D/2+.0015),()=>k.face(m,0,0,0,W-.03,H-.12),{ry:b<0?PI:0})
 if(!low)for(let i=0;i<5;i++)k.box(painted(0x0c0d0e,{wear:0}),x,.10+i*.016,z+D/2+.002,W*.8,.006,.003,{b:0})
 cups(o,0x161719,1.62);pins(o,1.62)
}
// A whole trunk with its bark on, sawn off flat, a thinner one beside it, and a stump that somebody sat on.
function trunk(o:Wing){
 const {k,side,w,z,low}=o,r=k.r,n=low?7:15,bark=M('bark',0x7a5a40,{size:.7}),cut=M('oak',0xc79a62,{size:.5})
 const log=(x:number,Z:number,R:number,H:number)=>{const p:P2[]=[[R*1.10,0],[R*1.03,.10],[R,.4],[R*.97,H*.7],[R*.98,H]];k.turn(bark,p,x,0,Z,{n});k.turn(cut,[[R*.985,H-.001],[R*.62,H+.004],[0,H+.004]],x,0,Z,{n});if(!low)for(const q of [.4,.68])k.turn(M('oak',0x8a6238,{size:.5}),[[R*q,H+.0046],[R*(q-.035),H+.0046]],x,0,Z,{n})}
 log(side*(w+.26),z,.205,1.58);if(o.back){cups(o,0x4a3024,1.56);return}
 log(side*(w+.62),z-.13,.125,1.22+.1*r());log(side*(w+.86),z+.10,.15,.42);cups(o,0x4a3024,1.62);pins(o,1.62);foot(o,.02,.7)
}
// Dark squared timber: two posts with three rails between them, pegged, not nailed.
function timber(o:Wing){
 const {k,side,w,z,low}=o,b=M('oak',0x5a3a28,{size:.8,rough:.8}),peg=M('oak',0x9a7650,{size:.3}),W=.72
 for(const u of [.10,W]){const h=u<.2?1.72:1.56;k.box(b,side*(w+u),h/2,z,.15,h,.15,{b:.012});k.box(b,side*(w+u),h+.02,z,.19,.045,.19,{b:.014})}
 for(const [y,h] of [[1.32,.11],[.86,.13],[.36,.11]])k.box(b,side*(w+.10+(W-.10)/2),y,z,W-.10,h,.07,{b:.008})
 if(!low)for(const y of [1.32,.86,.36])for(const u of [.10,W])for(const e of [1,-1])k.rod(peg,[side*(w+u),y,z+e*.07],[side*(w+u),y,z+e*.086],.013,.013,6)
 k.beam(b,[side*(w+.16),.42],[side*(w+W-.05),1.26],z-.02,.07,.05,.004);for(const u of [.10,W])k.box(b,side*(w+u),.045,z,.13,.09,.74,{b:.01});cups(o,0x5a3a28,1.66);pins(o,1.66)
}
// Yellow boxes with black edges, two on each other and not quite square, beside a black post.
function yellow(o:Wing){
 const {k,side,w,z,low}=o,y_=painted(0xf2c80a,{rough:.4,wear:.22}),ink=painted(0x1c1d20,{wear:.2}),x=side*(w+.36)
 k.box(ink,side*(w+.05),.82,z,.10,1.64,.16,{b:.006})
 let y=.03;for(const [S,h,t] of [[.52,.66,.0],[.46,.44,.10],[.40,.34,-.06]] as const){k.in(x+side*t*.2,y+h/2,z,()=>{k.box(y_,0,0,0,S,h-.012,S*.86,{b:.012});k.box(ink,0,-h/2+.03,0,S+.006,.036,S*.86+.006,{b:0});k.box(ink,0,h/2-.03,0,S+.006,.024,S*.86+.006,{b:0});if(!low)for(const e of [1,-1])k.box(ink,0,.02,e*(S*.43+.001),.13,.05,.004,{b:0})},{ry:t});y+=h}
 cups(o,0x1c1d20,1.62);pins(o,1.62);foot(o,.05,.8)
}
// A hand of flame cut from board, red, and a brown one behind it that leans the other way.
function leaves(o:Wing){
 const {k,side,w,z,low}=o,shape=(s:number,h:number):P2[]=>([[-.20,.04],[.20,.04],[.30,.30],[.34,.62],[.30,.80],[.36,1.02],[.26,1.10],[.27,1.34],[.14,1.26],[.10,1.52],[-.02,1.36],[-.12,1.58],[-.17,1.30],[-.30,1.34],[-.27,1.06],[-.38,.96],[-.29,.72],[-.35,.46],[-.27,.24]] as P2[]).map(([a,b])=>[a*s,b*h] as P2)
 const put=(c:number,x:number,Z:number,rz:number,s:number,h:number)=>k.in(x,0,Z,()=>k.cut(painted(c,{wear:.22}),shape(s,h),0,.03,{b:.004}),{rz})
 put(0xc9211c,side*(w+.44),z,-side*.05,1,1.06);if(!o.back)put(0x6b3a22,side*(w+.70),z-.09,-side*.16,.92,.98)
 // The veins are a lighter red, painted on.
 if(!low)for(const [a,b,c,d] of [[0,.10,-.02,1.20],[-.01,.42,.22,.72],[-.01,.42,-.22,.80],[-.01,.80,.17,1.08],[-.01,.80,-.18,1.12]])k.in(side*(w+.44),0,z+.0165,()=>k.beam(painted(0xe8574b,{wear:.1}),[a,b*1.06],[c,d*1.06],0,.014,.004,0),{rz:-side*.05})
 for(const u of [.28,.62])k.box(steel,side*(w+u),.022,z-.04,.05,.044,.66,{b:.003});cups(o,0x8f1916,1.60);pins(o,1.60)
}
// The green front of a house with a white line round it.
function gable(o:Wing){
 const {k,side,w,z,site}=o,W=.62,x=side*(w+.06+W/2),out:P2[]=[[x-W/2,.05],[x+W/2,.05],[x+W/2,1.42],[x,1.74],[x-W/2,1.42]],inner=out.map(([a,b])=>[x+(a-x)*.99,.05+(b-.05)*.995] as P2),m=print(site,'gable')
 k.cut(painted(0x12402f,{wear:.15}),out,z,.10,{b:.004});for(const b of [1,-1])plate(k,m,inner,z+b*.0512,b<0)
 for(const u of [.14,W-.04])k.box(steel,side*(w+u),.022,z,.05,.044,.86,{b:.003});cups(o,0x12402f,1.62);pins(o,1.62)
}
// Two white sickles back to back on one foot.
function moon(o:Wing){
 const {k,side,w,z,low}=o,n=low?7:16,m=painted(0xf4f3ee,{wear:.2,rough:.36}),x=side*(w+.10)
 const sick=(X:number,s:number,h:number)=>{const a=arc(0,0,.40,.80,-PI/2,PI/2,n),b=arc(0,0,.21,.62,PI/2,-PI/2,n);k.in(X,h,z,()=>k.cut(m,[...a,...b].map(([p,q])=>[p*s,q] as P2),0,.055,{b:.004}))}
 sick(x+side*.02,side,.86);if(!o.back)sick(x+side*.80,-side,.80);k.box(m,x+side*(o.back?.18:.38),.05,z,o.back?.5:.92,.07,.09,{b:.004});for(const u of o.back?[.12]:[.12,.74])k.box(m,x+side*u,.022,z,.06,.044,.80,{b:.003})
 cups(o,0xf4f3ee,1.66);pins(o,1.66)
}
// A white disc on two legs with a green horse's neck in it.
function discs(o:Wing){
 const {k,side,w,z,site,low}=o,R=.52,n=low?12:28,x=side*(w+.08+R),y=1.06,m=print(site,'disc')
 k.cut(painted(0xf4f3ee,{wear:.12}),arc(x,y,R,R,0,2*PI-2*PI/n,n-1),z,.07,{b:.004});for(const b of [1,-1])plate(k,m,arc(x,y,R-.01,R-.01,0,2*PI-2*PI/n,n-1),z+b*.0362,b<0)
 for(const u of [-.26,.26]){k.box(pale,x+u,.33,z,.07,.62,.05,{b:.004});k.box(pale,x+u,.022,z,.06,.044,.80,{b:.003})}k.box(pale,x,.22,z,.60,.07,.04,{b:.004});cups(o,0xf4f3ee,1.62);pins(o,1.62)
}
// 1 0 0, one figure over the other, red, on a black board.
function hundred(o:Wing){
 const {k,side,w,z,low}=o,x=side*(w+.36),red=painted(0xd2231d,{wear:.12,rough:.36});k.box(painted(0x17181a,{wear:.15}),x,.84,z,.56,1.62,.05,{b:.004})
 for(const b of [1,-1])k.in(x,0,z+b*.03,()=>{for(const [i,c] of ['1','0','0'].entries())figure(k,c,red,0,1.34-i*.50,.02,.40,.44,.05)},{ry:b<0?PI:0})
 if(!low&&!o.back)k.box(red,x,1.665,z,.58,.03,.07,{b:.003});for(const u of [.18,.54])k.box(steel,side*(w+u),.022,z,.05,.044,.84,{b:.003});cups(o,0x17181a,1.62);pins(o,1.62)
}
// Posts of turquoise tube with three hoops between them, over a tray of water.
function lake(o:Wing){
 const {k,side,w,z,low}=o,m=painted(0x35b3c6,{rough:.36,wear:.18}),n=low?6:14,W=.58
 for(const u of [.10,W])k.rod(m,[side*(w+u),0,z],[side*(w+u),1.66-(u>.2?.12:0),z],.034,.034,low?6:12);for(const y of [1.42,.18])k.rod(m,[side*(w+.10),y,z],[side*(w+W),y,z],.022,.022,8)
 for(const y of [.46,.80,1.14])k.bar(m,arc(side*(w+(W+.10)/2),y,.165,.165,0,2*PI-.02,n),z,.030,0,true);for(const u of [.10,W])k.box(m,side*(w+u),.025,z,.06,.05,.78,{b:.003});cups(o,0x35b3c6,1.62);pins(o,1.62)
}
// ---------------------------------------------------------------- between the poles
// The gate of the castle: green, crossed twice, and the arms of the town on a round shield.
const gate=(k:Craft,site:number,w:number,F:number)=>{
 const m=painted(0x2c5b3a,{wear:.3}),W=w-.05,h=F-.03;for(const y of [.14,h])k.box(m,0,y,0,2*W,.075,.05,{b:.005});for(const x of [-W+.04,0,W-.04])k.box(m,x,h/2+.05,0,.075,h-.08,.05,{b:.005})
 for(const s of [-1,1])for(const e of [-1,1])k.beam(m,[s*.06,e>0?.16:h-.02],[s*(W-.06),e>0?h-.02:.16],e*.008,.05,.03,.004)
 const y=(h+.14)/2,R=min(.24,h*.27),n=k.low?10:24;k.cut(painted(0xb9921f,{wear:.1}),arc(0,y,R+.02,R+.02,0,2*PI-2*PI/n,n-1),0,.075,{b:.004});for(const b of [1,-1])plate(k,print(site,'shield'),arc(0,y,R,R,0,2*PI-2*PI/n,n-1),b*.0386,b<0)
}
// A black board on the ground with the name in single white letters.
const name=(k:Craft,site:number,w:number,F:number)=>{const h=min(F,.46);k.box(painted(0x17181a,{wear:.2}),0,h/2+.02,0,2*w-.10,h-.02,.16,{b:.008});for(const b of [1,-1])k.in(0,h/2+.02,b*.0815,()=>k.face(print(site,'name'),0,0,0,2*w-.14,h-.05),{ry:b<0?PI:0})}
// A white trough of violets and heather.
const trough=(k:Craft,_site:number,w:number,F:number,l:Leaves)=>{const h=min(.15,F-.15);for(const s of [-1,1]){const W=w-.12,x=s*(w/2);k.box(pale,x,h/2+.01,0,W,h,.26,{b:.006});for(let i=0,n=k.low?3:8;i<n;i++){const u=x+W*((i+.5)/n-.5);l.dome(i%3===1?'lavenders':'petunias',[u,h,.02*(i%2)],[.12,.075,.11],k.low?4:9,.085,{shade:.8})}}}

// ---------------------------------------------------------------- what stands by itself
const tin=(a:number,b:number,c:number)=>new T.Color(a,b,c),snow='snow' as const,box=[0xc21f28,0x2255a8,0xe0b020,0x0c6a43,0x8b2f8f,0xe8e4da]
const bauble=(k:Craft,x:number,y:number,z:number,r:number,c:number)=>k.ball(M('glaze',c,{rough:.14,metal:.35,wear:0}),x,y,z,r,k.low?5:9)
// What the florist sets down at the feet of the fences: a round bed as wide as a table and as high as a knee, planted on
// the sand itself, ferns or box round a colour that goes with the fence. Every one in a photo of 2026 is another one.
type Bed={flower:Parameters<typeof patch>[4],colour:Parameters<typeof patch>[5],second?:[Parameters<typeof patch>[4],Parameters<typeof patch>[5]],tree?:'fir'|'white'|'red'|'azalea',ball:number,star?:number,leaf:'fern'|'box',lush?:boolean}
const beds={
 gold:{flower:'mum',colour:'yellow',ball:0xd9a83a,star:0xd8b04a,leaf:'fern',lush:true},
 star:{flower:'geranium',colour:'orange',tree:'fir',ball:0xb8632a,star:0xb4582a,leaf:'fern'},
 red:{flower:'dahlia',colour:'red',second:['cyclamen','white'],tree:'fir',ball:0xc21f28,leaf:'box'},
 pink:{flower:'azalea',colour:'rose',second:['cyclamen','pink'],tree:'azalea',ball:0x9a2f8c,leaf:'box'},
 violet:{flower:'cyclamen',colour:'violet',second:['heather','lilac'],ball:0x7d3f98,leaf:'fern'},
 coral:{flower:'heather',colour:'red',second:['geranium','orange'],tree:'red',ball:0xc21f28,leaf:'fern'},
 white:{flower:'cyclamen',colour:'white',tree:'white',ball:0xe4e6e8,leaf:'box'}
} satisfies Record<string,Bed>
const planted:Partial<Record<string,readonly (keyof typeof beds)[]>>={arches:['gold'],castle:['red','coral'],columns:['violet','gold'],black:['coral','red'],trunk:['star','red'],timber:['white','star'],yellow:['gold','star'],leaves:['star'],gable:['white','red'],moon:['pink','violet'],discs:['red','pink'],hundred:['coral'],lake:['white','violet']}
const dark=new T.Color(.55,.60,.58),needle=new T.Color(.25,.29,.33),sprayed=new T.Color(6.4,.02,.55)
export function bed(k:Craft,l:Leaves,x:number,z:number,n:number,side:number,seed:number,form?:string){
 const r=l.r,g={k,l,r},list=(form&&planted[form])||(['gold','red','violet','white','star'] as const),q:Bed=beds[list[seed%list.length]],R=[0,.30,.42,.56][n],low=l.low,mid=x+side*R*.35
 // Earth and bark under it, not a mat: it shows between the stems and at the rim.
 k.turn(M('soil',0x4a3b2c,{size:.4,rough:1,wear:0}),[[R*.80,-.02],[R*.72,.085],[R*.4,.10],[0,.10]],mid,0,z,{n:low?7:14})
 const round_=(i:number,m:number,d:number,at=0)=>{const a=at+i*2*PI/m+.35*(r()-.5);return [mid+R*d*cos(a),z+R*d*sin(a)*.86,a] as const}
 // The rim: ferns that hang over it, or balls of box and laurel.
 for(let i=0,m=low?3:2+2*n;i<m;i++){const [u,v]=round_(i,m,.78,seed);if(q.leaf==='fern'&&(q.lush?i%3===0:i%3))fern(l,r,.05,.27+.09*r(),low?12:46,u,v,[.62,.64,.85],1);else l.dome(i%2?'broad':'fir',[u,.10,v],[.17,.15+.05*r(),.17],low?6:15,.14,{shade:.55,tint:dark})}
 // The middle: a small tree, or tall twigs with flowers.
 const back=z-.12,h=.78+.22*n+.30*r()
 if(q.tree==='azalea'){// Azaleas trained to a cone, in flower from the foot to the tip: leaves inside, blossom like a skin over them.
  const H=.35+h*.62;for(let i=0;i<4;i++){const t=(i+.5)/4,R_=.27*(1-.72*t);l.dome('rhodo',[mid,.10+H*t,back],[R_,H*.17,R_],low?3:9,.15,{from:-.7,shade:.35,tint:dark});l.dome('rhodos',[mid,.10+H*t,back],[R_*1.08,H*.18,R_*1.08],low?6:round(26-14*t),.115,{from:-.8,shade:.45,tints:[tin(.60,.05,.27),tin(.72,.12,.38)]})}}
 else if(q.tree&&(n>1||r()<.5))spruce(g,mid,.03,back,h,q.tree==='white'?snow:q.tree==='red'?sprayed:needle,1.15)
 // Without one a large fern, and beside it twigs of fir stuck into the earth.
 else {fern(l,r,.10,(.40+.05*n)*(.9+.2*r())*(q.lush?.86:1),low?20:84,mid,back,[.60,.63,.90],.85);if(n>1)spruce(g,mid-side*.20,.02,back-.05,.55+.2*r(),needle)}
 // The colour, in patches that touch, more of it on the side one sees first.
 for(let i=0,m=low?1:q.lush?2+n:1+n;i<m;i++){const a=q.lush?.9+i*2*PI/m:.55+i*(PI-.4)/Math.max(1,m-1),[f,c]=q.second&&i%2?q.second:[q.flower,q.colour];patch(g,mid+R*.62*cos(a)*(i%2?1:.86),z+R*.58*sin(a),(q.lush?.62:.46)+.18*r(),f,c,q.lush?.36:.20,q.lush?2:1.25)}
 if(q.star!==undefined&&(n>1||q.lush)){const s=(n>2?.30:n>1?.21:.17)*(q.lush?1.35:1),pts:P2[]=Array.from({length:10},(_,i)=>{const a=PI/2+i*PI/5,t=(i%2?.42:1)*s;return [t*cos(a),s*.9+t*sin(a)]});k.in(mid+side*R*.35,.12,z+R*.45,()=>k.cut(painted(q.lush?0xe6cd86:0xc07a4c,{rough:.40,metal:.56,wear:0}),pts,0,.05,{b:.012}),{ry:side*.35+.5*(r()-.5),rz:.3*(r()-.5),rx:-.16})}
 if(seed%3)for(let i=0,m=n+1;i<m;i++){const [u,v]=round_(i,m,.93,.4+seed);bauble(k,u,.075,v+.03,.052+.035*((i*.618+seed*.31)%1),q.ball)}
}
const set:Forms['set']={
 // A clock on a green post in a bed of its own, a star of gold board before it.
 clock(k,l,site,low){
  const green=painted(0x0b5a3a,{wear:.1,rough:.34}),r=l.r;k.box(green,0,.95,0,.075,1.9,.075,{b:.006});k.box(green,0,1.92,0,.52,.70,.12,{b:.02});for(const b of [1,-1])k.in(0,1.92,b*.0612,()=>k.face(print(site,'clock'),0,0,0,.50,.68),{ry:b<0?PI:0});k.box(gold,0,2.285,0,.54,.018,.14,{b:0})
  const n=low?5:11;for(let i=0;i<n;i++){const a=i*2.4,q=.28+.16*Math.sqrt(i);i%4===1?spruce({k,l,r},q*cos(a),0,q*sin(a),.6+.35*r(),i%8===1?snow:undefined):l.dome(i%3?'broad':'fern',[q*cos(a),.10,q*sin(a)],[.24,.17,.24],low?6:14,.15,{shade:.7})}
  const star:P2[]=Array.from({length:10},(_,i)=>{const a=PI/2+i*PI/5,q=i%2?.105:.25;return [q*cos(a),.30+q*sin(a)]});k.in(.34,0,.72,()=>k.cut(gilt({rough:.4}),star,0,.03,{b:.004}),{ry:.3,rz:-.12});for(let i=0;i<(low?3:7);i++){const a=.5+i*.62;bauble(k,.95*cos(a),.07,.95*sin(a),.06+.03*((i*.618)%1),i%3?0xd9a83a:0xb98a22)}
 },
 // Three cones of glass balls on a bed of parcels.
 baubles(k,_l,_site,low){
  const r=k.r;for(const [x,z,h,R] of [[0,0,2.3,.50],[-.78,.30,1.6,.38],[.70,.42,1.35,.34]] as const){k.turn(painted(0x173a26,{wear:0}),[[R*.92,.30],[.02,h]],x,0,z,{n:low?6:10});const n=round((low?34:150)*h/2.3);for(let i=0;i<n;i++){const t=(i+.5)/n,y=.32+(h-.32)*(1-Math.sqrt(1-t)),q=R*(1-(y-.30)/(h-.30))+.01,a=i*2.39996,s=(.052+.018*r())*(1-.35*t);bauble(k,x+q*cos(a),y,z+q*sin(a),s,[0xd01f2b,0x1f58b0,0xe6b422,0x118a4c,0xc42a86,0xe9e6df,0xe56a1c][i*5%7])}bauble(k,x,h+.05,z,.07,0xe6b422)}
  for(let i=0;i<(low?7:17);i++){const a=i*2.4,q=.55+.55*((i*.618)%1),s=.16+.14*r(),h=.12+.16*r(),c=box[i%6];k.in(q*cos(a)*1.25,h/2,.2+q*sin(a),()=>{k.box(painted(c,{wear:0,rough:.35}),0,0,0,s,h,s*.8,{b:.004});k.box(painted(box[(i+2)%6],{wear:0,rough:.3}),0,0,0,s*.14,h+.006,s*.8+.006,{b:0});k.box(painted(box[(i+2)%6],{wear:0,rough:.3}),0,0,0,s+.006,h+.006,s*.12,{b:0})},{ry:a})}
 },
 // The birthday cake of the show, three tiers of red board with white icing that runs down, a candle on it.
 cake(k,_l,_site,low){
  const n=low?14:36,red=painted(0xb5161d,{wear:.06,rough:.3}),ice=painted(0xf6f3ee,{wear:0,rough:.42});let y=.10;k.turn(M('oak',0x6a4a33,{size:.6}),[[1.36,0],[1.36,.10],[0,.10]],0,0,0,{n})
  for(const [R,h] of [[1.20,.62],[.86,.50],[.52,.44]] as const){k.turn(red,[[R,y],[R,y+h]],0,0,0,{n});k.turn(ice,[[R+.02,y+h-.10],[R+.035,y+h-.02],[R,y+h+.02],[0,y+h+.02]],0,0,0,{n});const m=low?10:26;for(let i=0;i<m;i++){const a=i*2*PI/m,d=.10+.16*((i*.618)%1);k.box(ice,(R+.012)*cos(a),y+h-.08-d/2,(R+.012)*sin(a),.03,d,2*PI*R/m*.72,{ry:-a,b:low?0:.012})}
   for(let i=0,q=low?0:round(R*16);i<q;i++){const a=(i+.5)*2*PI/q;bauble(k,(R+.03)*cos(a),y+.05,(R+.03)*sin(a),.038,i%3?0xf2efe8:0xd9a83a)}y+=h}
  k.rod(painted(0xf3e9d2,{wear:0}),[0,y,0],[0,y+.40,0],.045,.045,low?6:12);k.turn(M('glaze',0xffb347,{glow:2.2,rough:.5}),[[0,0],[.028,.04],[.02,.09],[0,.15]],0,y+.42,0,{n:7})
  for(let i=0;i<(low?5:12);i++){const a=i*2*PI/12,s=.16+.12*((i*.618)%1),c=box[i%6];k.box(painted(c,{wear:0,rough:.35}),1.5*cos(a),s*.4,1.5*sin(a),s,s*.8,s,{ry:a*1.7,b:.004})}
 }
}
export const palexpoForms:Forms={wings:{arches,castle,columns,black,trunk,timber,yellow,leaves,gable,moon,discs,hundred,lake},fills:{gate,name,trough},set,foot:bed,room:{clock:.95,baubles:1.35,cake:1.75}}
