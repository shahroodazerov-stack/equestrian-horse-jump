// St. Gallen. A hay barn as it stands in the high meadows: black larch on stone mushrooms so that no mouse
// gets in, a roof held down by stones, and an arolla pine that was let live because it gives shade.
// In the far half the trough cut from one trunk, and the frame where the bells hang after the procession.
import * as T from 'three'
import {arc,iron,M,type P2,type P3} from './fences-craft'
import type {Isle} from './isle'
import {C,cobbles,dice,earthwork,ease,fallen,fringe,moved,near,round_,steps,sward,year,type Form} from './isles-b-ground'
import {limb} from './planters-trees'
import type {G} from './planters'
const {PI,sin,cos,abs,min,max,sqrt,hypot,round}=Math
const larch=[0x4c3a2c,0x5b4635,0x423329,0x6b523c,0x514034].map(c=>M('wood',c,{rough:.9,wear:.75})),grey=M('wood',0x8c8273,{rough:.95,wear:.9}),oak=M('oak',0x8d7a62,{rough:.85,wear:.8}),dark=iron(0x24282a,{wear:.7}),granite=M('stone',0x8d8a81,{wear:.5,rough:.95}),straw=M('moss',0x8c784c,{rough:1,wear:0}),bark=M('bark',0x6d5f52,{wear:.05})
// Hay is a heap first, and stalks only where one is near it.
const hay=({k,l}:G,x:number,y:number,z:number,[rx,ry,rz]:P3,n:number,o:{hang?:number}={})=>{
 k.skin(straw,k.low?7:22,k.low?3:11,(u,v)=>{const a=-2*PI*u,q=sin(PI/2*(1-v*.98)),w=1+.10*sin(a*3+x)+.07*sin(a*5+v*6)+(k.low?0:.045*sin(a*11+v*9+z)*sin(v*17+a*2));return [x+rx*q*w*cos(a),y+ry*sin(PI/2*v)*(1+.10*sin(a*2+z)),z+rz*q*w*sin(a)]},{t:.001,back:false,scale:[2*(rx+rz),ry]})
 const was=l.casts;l.casts=false;for(const [kind,part,tone] of [['feathergrass',.12,new T.Color(1.12,1.02,.76)],['sedge',.30,new T.Color(2.45,1.28,.95)]] as const)l.skin(kind,round((l.low?.2:1)*n*part),l.low?.46:.30,(a,b)=>{const g=6.283*a,v=o.hang?b*1.25-.25:b,q=sqrt(max(0,1-max(0,v)**2));return {p:[x+rx*q*cos(g)*1.02,y+ry*v-(v<0?(o.hang??0)*abs(v)*4*dice(a*77,b):0),z+rz*q*sin(g)*1.02+(v<0?.05:0)],n:[cos(g)*q,.35+v,sin(g)*q]}},{sway:.10,tint:tone});l.casts=was
}
const land:Form={xs:steps(-5.2,6.4,22),half:x=>max(.06,(x<2.6?(2.98-.32*ease(-1,1.5,x))*sqrt(max(0,1-(min(0,x+1.6)/3.62)**2)):2.35*sqrt(max(0,1-((x-2.6)/3.86)**2)))+.22*ease(2.2,3,x)*ease(3.6,3,x)),h:(x,z)=>{const d=land.half(x)-abs(z);return max(0,(.10+.05*sin(x*1.3+z*1.7))*ease(0,.7,d)*ease(-5.2,-4.5,x)*ease(6.4,5.7,x)+.16*ease(1.3,.2,hypot(x-4.2,z+.3)))},bare:(x,z)=>max(.95*ease(1.15,.55,hypot(x+1.75,(z-2.35)*1.3)),.8*(x<.9&&x>-4.6?ease(1.9,1.6,abs(z)):0),.55*ease(.7,.2,hypot(x-4.2,z+.3)))}
const barn=near(g=>{
 const {k,l}=g
 earthwork(g,land,{nz:18,green:0x4f6d2e,dry:0x7d8743,soil:0x5e4c37});sward(g,land,1000,{h:.22,tint:0xa3b87a,mown:.90})
 moved(g,-1.95,0,-.15,()=>{
  const W=2.35,D=1.72,y0=.98,H=.186,rows=11,eave=y0+rows*H,rise=.47,ridge=eave+W*rise
  // The mushrooms: a leg, and a slab wider than any mouse can hang on to.
  for(const x of [-W+.18,.1,W-.2])for(const z of [-D+.18,D-.18]){const i=x*3+z;k.turn(granite,[[.24+.05*dice(i,1),-.1],[.19,.18],[.145,.56],[.16,.60],[0,.60]],x,0,z,{n:k.low?7:11,s:[1,1,.9+.2*dice(i,2)],ry:i});k.turn(granite,[[0,.585],[.40+.05*dice(i,3),.60],[.44+.05*dice(i,3),.655],[.41,.71],[.20,.735],[0,.735]],x,0,z,{n:k.low?8:13,s:[1,1,.88+.15*dice(i,4)],ry:i*2,rx:.04*(dice(i,5)-.5)})}
  for(const z of [-D+.18,D-.18])k.box(larch[1],0,.86,z,2*W+.35,.25,.27,{b:.02});for(let i=0;i<(k.low?2:4);i++)k.box(larch[2],-W+.2+i*(2*W-.4)/(k.low?1:3),.90,0,.20,.17,2*D+.2,{b:.015})
  // Squared logs, laid crosswise at the corners, no two sawn to one length. The sun has blackened them from above.
  const log=(i:number,y:number,face:0|1|2|3,L:number)=>{const m=larch[(i*7+face*3)%5],e=.20+.09*dice(i,face),f=.20+.09*dice(i,face+5),h=H-.006,t=.15+.012*dice(i,face+9);if(face<2)k.box(m,(e-f)/2,y,(face?-1:1)*(D-.075),L+e+f,h,t,{b:.014,rz:.003*(dice(i,3)-.5)});else k.box(m,(face===2?1:-1)*(W-.075),y,(e-f)/2,t,h,L+e+f,{b:.014})}
  for(let i=0;i<(k.low?rows/2|0:rows);i++){const q=k.low?2:1,y=y0+(i+.5)*H*q;if(k.low){k.box(larch[i%5],0,y,D-.075,2*W+.4,H*q-.01,.15);k.box(larch[(i+2)%5],0,y,-D+.075,2*W+.4,H*q-.01,.15);for(const s of [-1,1])k.box(larch[(i+s+2)%5],s*(W-.075),y+.09,0,.15,H*q-.01,2*D+.4);continue}for(const f of [0,1] as const)log(i,y,f,2*W);for(const f of [2,3] as const)log(i+20,y+H/2,f,2*D)}
  if(k.low&&rows%2)for(const s of [-1,1]){k.box(larch[1],0,y0+(rows-.5)*H,s*(D-.075),2*W+.3,H,.15);k.box(larch[3],s*(W-.075),y0+(rows-.2)*H,0,.15,H,2*D+.3)}
  for(let i=0;i<6;i++){const w=2*(W-(i+.6)*H/rise);if(w>.2)for(const s of [-1,1])k.box(larch[(i*3+s+5)%5],0,eave+(i+.5)*H,s*(D-.075),w+.10,H-.006,.15,{b:.014})}
  // Purlins stand out under the roof, the ridge log longest.
  const over=.62;for(const [x,q] of [[-W,.0],[-W*.5,.02],[0,.14],[W*.5,.02],[W,.0]] as const)k.rod(larch[abs(round(x))%5],[x,ridge-abs(x)*rise-.02,-D-over-q],[x,ridge-abs(x)*rise-.02,D+over+q],.095,.085,k.low?6:9)
  const slope=Math.atan(rise),run=(W+.66)/cos(slope),n=k.low?5:11,Lz=2*D+2*over+.12
  for(const s of [-1,1])k.in(0,ridge+.09,0,()=>{
   k.box(larch[3],run/2,0,0,run,.035,Lz-.06,{b:0});for(let j=0;j<n;j++){
    // Split shingles, three deep. The lower rows were renewed after the winter of the great snow.
    const x=.10+(j+.5)*(run-.06)/n,pale=j>n*.7&&s>0;if(k.low){k.box(M('shingle',pale?0x9c8f7c:0x6f675c,{rough:.95}),x,.05,0,(run/n)*1.25,.03,Lz,{b:0,rz:.05});continue}
    for(let i=0,z=-Lz/2;z<Lz/2-.05;i++){const w=min(Lz/2-z,.17+.20*dice(i+j*31,s+7)),c=pale&&dice(i+j*17,3)<.8?[0xa29580,0x948876,0xb0a28a][i%3]:[0x6b645b,0x5b554d,0x777065,0x4f4a44][(i*3+j)%4];k.box(M('shingle',c,{rough:.95,wear:.4}),x+.03*(dice(i+j*13,s)-.5),.048+.010*dice(i,j),z+w/2,(run/n)*1.32,.018,w-.008,{b:0,rz:.075+.03*(dice(i+j*7,s+2)-.5),ry:.02*(dice(i+j,6)-.5)});z+=w}}
   // Poles across them and stones on the poles: from the brook, each as heavy as a man would carry.
   for(let j=1;j<n;j+=2){const x=.10+(j+.72)*(run-.06)/n;k.rod(grey,[x,.115,-Lz/2+.06],[x+.03*sin(j*3),.115,Lz/2-.10],.040,.030,k.low?4:7);for(let i=0,z=-Lz/2+.25+.3*dice(j,s);z<Lz/2-.15;i++){const r=.085+.095*dice(i+j*9,s+3)**1.5;k.in(x-.085,.115+r*.52,z,()=>k.ball(M('stone',[0x8d8b84,0x77766f,0xa09a8c][(i+j)%3],{rough:.95,wear:.2}),0,0,0,[r*(.85+.3*dice(i,j)),r*.62,r*(1.0+.45*dice(j,i))],k.low?6:9),{ry:dice(i,j+2)*3,rz:.08});z+=(k.low?.9:.42)+.55*dice(i+j*5,s+4)**1.3}}
  },{ry:s>0?0:PI,rz:-slope})
  // Boards at the gable: worn thin where the snow slides over them.
  for(const e of [-1,1])for(const s of [-1,1])k.beam(larch[4],[s*.02,ridge+.02],[s*(W+.60),ridge+.02-(W+.60)*rise],e*(D+over+.03),.19,.03)
  // The door: planks, a bar, and a stair that stops a hand short of the sill.
  const f=D+.02,door=M('wood',0x5b4735,{rough:.9,wear:.9});for(let i=0;i<6;i++)k.box(i===4?M('wood',0x7d6a52,{rough:.9,wear:.8}):door,.05-.5+i*.2,1.78,f,.19,1.52-.02*dice(i,1),.05,{b:.008});for(const y of [1.32,2.22])k.box(larch[1],.05,y,f+.045,1.12,.13,.05,{b:.01});for(const x of [-.60,.70])k.box(larch[0],x,1.80,f+.01,.16,1.72,.12,{b:.015});k.box(larch[2],.05,2.68,f+.02,1.62,.24,.15,{b:.02});k.box(dark,.42,1.80,f+.055,.05,.20,.02);k.rod(dark,[.42,1.74,f+.08],[.42,1.86,f+.08],.009,.009,5)
  year(k,M('wood',0xa88f68,{rough:.95,wear:.9}),'1783',.05,2.615,f+.098,.125,.12)
  k.in(.12,0,f+.62,()=>{for(const s of [-1,1])k.beam(grey,[0,0],[-.62,.86],s*.42,.17,.05);for(let i=0;i<3;i++)k.box(i===1?oak:grey,-.10-.21*i,.18+.27*i,0,.25,.045,.92,{b:.012,rz:.02*sin(i*4)})},{ry:-PI/2})
  // The loft: no door is ever shut on the second cut.
  const ly=3.30;k.box(M('wood',0x120d0a,{rough:1,wear:0}),.02,ly+.20,f-.015,1.12,.92,.05,{b:0});for(const x of [-.60,.64])k.box(larch[3],x,ly+.18,f+.03,.11,1.02,.10,{b:.012});k.box(larch[1],.02,ly+.70,f+.03,1.36,.11,.11,{b:.012});k.box(larch[1],.02,ly-.30,f+.08,1.46,.09,.20,{b:.012});k.in(-.66,ly+.18,f+.08,()=>{for(let i=0;i<4;i++)k.box(door,-.10-.145*i,0,0,.138,.90,.032,{b:.006});for(const y of [-.28,.28])k.box(larch[0],-.32,y,.03,.60,.09,.03)},{ry:-.62})
  hay(g,.0,ly-.20,f+.02,[.55,.60,.25],k.low?70:330,{hang:.05});hay(g,.40,ly-.30,f+.09,[.20,.24,.14],k.low?24:130,{hang:.30});hay(g,1.62,0,f+.62,[.78,.56,.56],k.low?120:560);for(const [x,z] of [[.9,.75],[2.1,1.0],[.5,.95]])hay(g,x,.03,f+z,[.32,.07,.24],90)
  // What hangs and leans: two scythes with their stones in the horn, a rake with wooden teeth, a fork, a coil.
  const scythe=(x:number,y:number,r:number)=>k.in(x,y,f+.05,()=>{let q:P3=[0,-.95,0];for(let i=1;i<=8;i++){const t=i/8,e:P3=[.10*sin(PI*t*1.6),-.95+1.62*t,.02];k.rod(oak,q,e,.017,.017,7);q=e}for(const [a,b] of [[-.10,.16],[.42,-.15]])k.rod(oak,[.06,a,.02],[.06+b,a+.05,.05],.014,.018,6);const b=(t:number,w:number):P2=>[.08-.80*t,.68+.17*sin(t*2.2)+w];k.cut(M('zinc',0x8c9294,{rough:.45,metal:.7,wear:.7}),[...steps(0,1,8).map(t=>b(t,.0)),...steps(1,0,8).map(t=>b(t,.075*(1-t)**.6+.006))],.03,.006,{b:0})},{rz:r});scythe(-1.75,2.05,.10);if(!k.low)scythe(-1.42,1.96,-.05)
  k.in(1.0,0,f+.24,()=>{k.rod(grey,[0,.02,.22],[.05,1.95,-.12],.016,.014,7);k.box(grey,.05,1.97,-.12,.62,.045,.045,{b:.008});for(let i=0;i<9;i++)k.rod(grey,[-.22+i*.067,1.97,-.12],[-.22+i*.067,2.06,-.10],.007,.005,4)},{rz:-.05});k.in(1.72,.42,f+.72,()=>{k.rod(oak,[0,0,0],[.30,1.35,-.35],.017,.015,7);for(const s of [-1,0,1])k.rod(dark,[s*.06,-.02,0],[s*.075-.06,-.34,.07],.007,.004,5);k.rod(dark,[-.07,-.02,0],[.07,-.02,0],.010,.010,5)})
  // A window the size of a loaf, and geraniums that somebody walks up here to water.
  k.box(M('glaze',0x1c2422,{rough:.03,wear:0}),-1.35,2.42,f-.005,.42,.34,.04,{b:0});k.box(larch[3],-1.35,2.21,f+.06,.62,.05,.16);for(const [x,y,w,h] of [[-1.35,2.61,.54,.06],[-1.59,2.42,.06,.42],[-1.11,2.42,.06,.42],[-1.35,2.42,.025,.36]])k.box(larch[4],x,y,f+.03,w,h,.05,{b:.008})
  k.box(oak,-1.35,2.10,f+.16,.72,.15,.19,{b:.012});for(let i=0;i<4;i++){const x=-1.62+i*.18;l.dome('geranium',[x,2.24,f+.17],[.15,.13,.13],8,.15,{from:-.4,shade:.45});l.dome('geraniums',[x,2.31,f+.19],[.17,.17,.15],8+3*(i%2),.14,{bloom:true,tints:[C(0xc4202a),C(0xd8342c),C(0xa8161f)],from:-.6,shade:.7})}l.tuft('trail',-1.2,1.98,f+.26,.4,.35,2,{sway:.4})
  for(let i=0;i<(k.low?0:5);i++)k.in(-1.9,1.35,f+.03,()=>k.turn(M('reed',0x9a8558),[[.15,-.012+i*.016],[.17,i*.016],[.15,.012+i*.016]],0,0,0,{n:14,rx:PI/2}),{rz:i})
 },{ry:-.05})
 // Racks for wet summers: a pole with three bars through it. One still wears its hay.
 for(const [x,z,r,full] of [[2.05,1.75,.4,true],[2.95,1.55,1.5,false]] as const)moved(g,x,0,z,()=>{k.rod(grey,[0,-.1,0],[.03,1.92,0],.036,.026,7);for(let i=0;i<3;i++){const a=i*1.05+.3;k.rod(grey,[-.52*cos(a),.55+i*.45,-.52*sin(a)],[.52*cos(a),.57+i*.45,.52*sin(a)],.020,.016,6)}if(full){hay(g,.02,.42,0,[.56,1.18,.50],k.low?90:460,{hang:.1});hay(g,0,1.30,0,[.34,.48,.32],120)}},{ry:r,rz:full?.06:-.09})
 // ---- the arolla pine ----
 // It grows a hand in a year. The wind has taken its first top, and two others have grown in its place.
 const px=4.2,pz=-.30,up=(t:number):P3=>[px+.22*sin(t*3.2)+.10*t,12.6*t,pz+.16*sin(t*4+1)];limb(k,bark,[[px,-.05,pz],up(.10),up(.32),up(.55),up(.76)],.23,.11,k.low?7:12,{roots:.7,dark:.1});limb(k,bark,[up(.74),[px+.38,10.9,pz+.18],[px+.40,12.9,pz+.10]],.10,.03,k.low?5:7);limb(k,bark,[up(.75),[px-.10,10.6,pz-.15],[px-.32,12.0,pz-.22]],.085,.03,k.low?5:7)
 const B=k.low?25:62,was=l.casts;for(let i=0;i<B;i++){const t=(i+.4)/B,h=.20+.76*t**.92,a=i*2.39996+.5*sin(i),R=(1.95*(1-t)**.55+.42)*(.66+.42*dice(i,1))*(i<5?.85:1),o=t<.72?up(h):[px+(i%2?.38:-.22),12.6*h,pz+(i%2?.12:-.18)] as P3,e:P3=[o[0]+R*cos(a),o[1]+(-.10+.42*t)*R+.30,o[2]+R*sin(a)],m:P3=[o[0]+R*.55*cos(a+.12),o[1]-.08*R+.25*t*R,o[2]+R*.55*sin(a+.12)];if(!k.low||i%2)limb(k,bark,[o,m,e],.060-.035*t,.014,k.low?4:5,{dark:.35})
  // Needles sit in brushes at the ends and point to the light.
  const n=k.low?2:R>1?5:4;l.casts=i%2===0;for(let j=0;j<n;j++){const v=.42+.62*(j+.5)/n,s=(j%2?1:-1)*.36*R*(1-v*.55)*dice(i*5+j,2),r=(.40+.20*dice(i*5+j,3))*(k.low?1.5:1)*(1-.25*t),p:P3=[o[0]+(e[0]-o[0])*v-s*sin(a),o[1]+(v<.55?(m[1]-o[1])*v*1.8:m[1]-o[1]+(e[1]-m[1])*(v-.55)/.45)+.10,o[2]+(e[2]-o[2])*v+s*cos(a)],c=C([0xbcb6b4,0xa8a7a4,0xcbc0aa,0x9c9c9a][(i+j)%4]).multiplyScalar(.78+.34*dice(i*3+j,4)),w=k.low?6:11
   for(let q=0;q<w;q++){const b=q*2.39996+i,d=(q+.5)/w,x=r*(k.low?.34:.66)*sqrt(d);l.twig('pineT',p[0]+x*cos(b),p[1]-.10+r*.22*(1-d),p[2]+x*sin(b),[cos(b)*(.20+1.15*d),1.1-1.0*d,sin(b)*(.20+1.15*d)],r*(k.low?3.1:1.9)*(.82+.36*dice(q*3+j,i)),b*1.3+q,{wide:1.05,sway:.12,ao:(.42+.58*v)*(.70+.30*(1-d)),n:[cos(b)*.6,.75,sin(b)*.6],tint:c})}}}
 l.casts=was
 // Dead arms below, silver, where the crown has gone up and left them.
 if(!k.low)for(let i=0;i<7;i++){const a=i*2.1+.4,h=1.7+.32*i+.3*dice(i,1),R=.55+.7*dice(i,2),o=up(h/12.6);limb(k,M('wood',0x9b9488,{rough:.95}),[o,[o[0]+R*.6*cos(a),h+.05,o[2]+R*.6*sin(a)],[o[0]+R*cos(a+.3),h-.18*R+.1,o[2]+R*sin(a+.3)]],.030,.006,5)}
 fallen(g,'bracts',26,(a,b)=>[3.1+2.3*a,.17,-1.5+2.4*b],.10,[0x6a4a34,0x4e3a2c])
 const rim=[...round_(-1.6,0,3.5,2.86,16,PI/2,PI*1.5)];fringe(g,rim,{h:.42,tint:0xa8c47c,flower:['daisies',0xcfccbd,.14]});fringe(g,steps(-1.6,6.2,16).map(x=>[x,-land.half(x)+.1] as [number,number]),{h:.40,tint:0xa8c47c,out:0,flower:['gentians',0x3a53b8,.12]});fringe(g,steps(6.2,-1.6,18).map(x=>[x,land.half(x)] as [number,number]),{h:.30,tint:0xa8c47c,flower:['poppies',0xe0a21f,.14]})
 for(const [x,z] of [[-4.6,-1.2],[-4.5,1.4],[1.0,-1.7],[5.6,.7]])for(let i=0;i<3;i++)l.tuft(i?'parsley':'fern',x+.25*sin(i*4),.04,z+.2*cos(i*3),.55,.55+.35*dice(i,x),3,{bloom:i>0,tint:C(i?0xcfcbb8:0xb4d08c),sway:.4})
})

// ---- the trough and the bells ----
// A bell hammered from sheet or cast in bronze, on a strap as broad as a hand, sewn in colours.
const hung=(g:G,x:number,y:number,z:number,s:number,cast:boolean,band:number,sew:number,drop:number,i:number)=>g.k.in(x,y,z,()=>{
 const {k}=g,m=cast?M('brass',0x96773f,{rough:.42,metal:.95,wear:.7}):M('zinc',0x5f5648,{rough:.45,metal:.75,wear:.9}),b=M('canvas',band,{rough:.75,wear:.5}),n=k.low?12:26
 // The strap goes over the pole and comes together at the crown.
 const w=.15+.09*s,L=drop,at=(t:number):P3=>{const a=(t-.5)*2;return [0,abs(a)<.22?.10-.35*a*a*4*.1:.085-(abs(a)-.22)/.78*L,(abs(a)<.22?a/.22*.105:Math.sign(a)*(.105+(.17*s)*sin(PI*.62*(abs(a)-.22)/.78)))]};k.skin(b,3,k.low?8:26,(u,v)=>{const p=at(v);return [(u-.5)*w,p[1],p[2]]},{t:.012,scale:[w,2*L]})
 if(!k.low)for(const e of [.20,.36,.52,.68,.84])for(const q of [-1,1]){const p=at(.5+q*(.14+.34*e)),r=at(.5+q*(.14+.34*e)+.01);k.in(p[0],p[1],p[2]+.0,()=>{for(const t of [-.8,.8])k.box(M('canvas',sew,{rough:.7,wear:.3}),0,0,q*.010,w*.70,.022,.005,{b:0,rz:t});k.ball(M('brass',0xc9a045,{rough:.3,metal:1}),0,0,q*.016,.017*(.8+s*.4),6)},{rx:Math.atan2(r[2]-p[2],r[1]-p[1])*0})}for(const e of [-1,1])if(!k.low)for(let j=0;j<9;j++){const p=at(.96-.09*j*.5);k.ball(M('brass',0xc9a045,{rough:.3,metal:1}),e*w*.42,p[1],p[2]+.012,.009,5)}
 k.in(0,-L+.02,0,()=>{k.bar(dark,arc(0,.02,.05*s+.03,.065*s+.04,0,PI,8),0,.10*s+.05,.02);if(cast)k.turn(m,[[0,.0],[.12,-.005],[.195,-.04],[.225,-.12],[.238,-.26],[.258,-.40],[.300,-.51],[.330,-.565],[.334,-.585],[.312,-.59],[.27,-.50],[.0,-.36]].reverse().map(([r,h])=>[r*s,h*s] as P2),0,0,0,{n});else k.turn(m,[[0,0],[.12,-.01],[.23,-.09],[.30,-.24],[.315,-.38],[.27,-.52],[.225,-.60],[.24,-.625],[.21,-.625],[.20,-.56],[0,-.45]].reverse().map(([r,h])=>[r*s,h*s] as P2),0,0,0,{n,s:[1,1,.72]})
  k.rod(dark,[0,-.3*s,0],[.02,-.60*s,.01],.016*s,.022*s,6);k.ball(dark,.02,-.655*s,.01,.045*s,8);if(cast&&!k.low)for(const [h,q] of [[-.17,.231],[-.44,.272],[-.53,.312]])k.turn(m,[[q*s-.004,h*s-.011],[q*s+.010,h*s],[q*s-.004,h*s+.011]],0,0,0,{n})})
},{ry:.16*(dice(i,1)-.5)*4,rz:.05*(dice(i,2)-.5)})
const wreath=({l,k}:G,x:number,y:number,z:number,w:number,h:number,i:number)=>{
 // Three days old: the fir is still green, the dahlias go brown from the rim.
 const n=k.low?5:13;for(let j=0;j<n;j++){const a=PI+PI*j/(n-1),X=x+w*cos(a),Y=y+h*sin(a);l.dome('fir',[X,Y,z],[.10,.09,.09],k.low?2:5,.20,{shade:.5,from:-.7});const c=[0xc22c33,0xe8a020,0xf0e6d2,0xb84a86,0xd8602a][(j*3+i)%5];if(dice(j,i)<.86)l.dome(j%3?'dahlias':'marigolds',[X,Y-.01,z+.05],[.08,.07,.07],k.low?1:3,.14+.05*dice(j,i+3),{bloom:true,from:-.3,shade:.8,tint:C(dice(j,i+5)<.35?0x8c6238:c).multiplyScalar(.85)})}
}
const yard:Form={xs:steps(-4.1,4.1,22),half:x=>2.55*sqrt(max(.01,1-(x/4.12)**2))**.7,h:(x,z)=>.07*ease(1,.8,hypot(x/4.12,z/2.55)),bare:(x,z)=>.95*ease(1.02,.80,hypot((x+.3)/3.8,(z-.1)/2.3)+.10*sin(x*2.3+z*3))}
const trough=near(g=>{
 const {k,l}=g,spruce=M('wood',0x8f8271,{rough:.9,wear:.9}),wet=M('wood',0x3a3128,{rough:.5,wear:.4}),water=M('glaze',0x33483f,{rough:.028,wear:0}),run=M('glaze',0xc9d6d4,{rough:.03,wear:0})
 earthwork(g,yard,{nz:14,green:0x4d6a2e,dry:0x74803f,soil:0x55493b});sward(g,yard,330,{h:.20,tint:0xa8c47c})
 cobbles(k,M('stone',0xffffff,{rough:.75,wear:.1}),k.low?90:560,i=>{const x=-3.6+6.7*((i*.754877+.05*dice(i,1))%1),z=-1.2+3.2*((i*.56984+.05*dice(i,2))%1);if(hypot((x+.3)/3.5,(z-.35)/1.75)+.10*sin(x*2.3+z*3)>.96)return;return {p:[x,yard.h(x,z)+.004,z],n:[0,1,0],u:[cos(dice(i,3)*6),0,sin(dice(i,3)*6)],s:(k.low?.44:.265)*(.72+.6*dice(i,4)),c:C([0x7e7c74,0x918c80,0x6a6a66,0xa39b8a][i%4]).multiplyScalar(.75+.35*dice(i,5)-.25*ease(1.0,.3,hypot(x-1.3,z-1.45)))}},true)
 // One trunk, four metres of it, hollowed with an adze. The rim is worn low where the cows drink.
 moved(g,-.35,.02,.62,()=>{
  const L=4.1,R=(u:number)=>.40+.05*u+.012*sin(u*19),rim=(u:number)=>.66+.02*sin(u*7)-.05*Math.exp(-(((u-.38)/.13)**2)),nu=k.low?6:20;k.skin(spruce,nu,k.low?14:18,(u,v)=>{const a=PI*(1.06-1.12*v)+PI,r=R(u),x=(u-.5)*L,w=1+.025*sin(a*7+u*5);return [x,max(.10,rim(u)-.02+r*1.25*w*sin(a)*(sin(a)>0?.3:1)),-r*w*cos(a)]},{t:.09,scale:[L,1.6]})
  for(const s of [-1,1])k.in(s*(L/2-.05),0,0,()=>k.cut(spruce,[...steps(0,PI,14).map(a=>[-.40*cos(a)*(1+.02*s),max(.10,.64-.52*sin(a))] as P2)],0,.13,{b:.02}),{ry:PI/2});k.box(water,0,.535,0,L-.2,.01,.70,{b:0})
  for(const x of [-1.45,1.35])k.box(granite,x,.07,0,.36,.20,.92,{b:.04,ry:.05*x});for(const [a,b] of [[-.9,.40],[.7,.42],[1.6,-.41]])k.ball(M('moss',0x5d7a2c,{rough:1,wear:0}),a,.60,b,[.30,.035,.035],8)
  for(let i=0;i<(k.low?4:14);i++)l.dome('moss',[-1.9+3.8*dice(i,1),.16+.40*dice(i,2),(i%3?1:-1)*(.37+.04*dice(i,3))],[.12,.06,.03],4,.13,{shade:.6})
 },{ry:.05})
 // The post it comes from: a head carved by a boy with a knife, an elder pipe, water that never stops.
 moved(g,1.98,0,.42,()=>{limb(k,spruce,[[0,-.05,0],[.02,.7,0],[.0,1.45,.01],[.02,1.92,0]],.15,.125,k.low?7:12,{dark:.05});k.turn(spruce,[[.13,1.90],[.16,1.95],[.15,2.00],[.09,2.05],[.13,2.13],[.10,2.23],[0,2.28]],.02,0,0,{n:k.low?8:14});for(const y of [.42,1.62])k.turn(dark,[[.152,y-.02],[.158,y],[.152,y+.02]],.01,0,0,{n:14});k.rod(oak,[.10,1.18,.03],[-.56,1.27,.05],.042,.036,9);k.rod(wet,[-.55,1.272,.05],[-.575,1.275,.05],.026,.026,8);k.box(wet,-.06,.55,.135,.12,.9,.012,{b:0})
  let q:P3=[-.57,1.262,.05];for(let i=1;i<=(k.low?4:9);i++){const t=i/(k.low?4:9),e:P3=[-.57-.30*t,1.262-.715*t*t,.05+.006*sin(i*3)];k.rod(run,q,e,.021-.005*t,.021-.005*(t+.1),6);q=e}for(let i=0;i<(k.low?2:9);i++)k.ball(run,-.87+.11*cos(i*2.4),.552,.05+.11*sin(i*2.4),[.05*(1-.4*dice(i,1)),.010+.012*dice(i,2),.05],6)
  k.in(-.28,1.27,.13,()=>{k.turn(M('zinc',0xa3a9a8,{rough:.4,metal:.7,wear:.8}),[[.055,-.12],[.07,-.02],[.066,-.02],[.05,-.11],[0,-.11]],0,0,0,{n:12})},{rx:.2});for(let i=0;i<4;i++)l.dome('geraniums',[.10+.10*cos(i*2),2.05+.05*i,.10],[.12,.10,.10],4,.13,{bloom:true,tint:C(0xc4242a),shade:.7})
 },{rz:-.02})
 // Overflow: a runnel in the cobbles, marigolds with their feet in it.
 k.in(-2.55,.075,1.05,()=>k.box(water,0,.004,0,.30,.008,1.7,{b:0}),{ry:.4});for(let i=0;i<(k.low?5:15);i++){const x=-2.35-.9*dice(i,1),z=.35+1.5*dice(i,2);l.tuft('strap',x,.05,z,.3,.28+.2*dice(i,3),2,{sway:.4});l.dome('marigolds',[x+.05,.24,z],[.13,.06,.13],4,.10,{bloom:true,tint:C(0xe8bf1c),shade:.8,from:0})}
 // The frame. Its pole is as thick as a thigh: the seven of them weigh more than two men.
 const Z=-1.05,A=-2.75,E=2.55,Y=2.62;for(const [x,i] of [[A,0],[E,1]] as const){for(const s of [-1,1])k.in(x,0,Z,()=>k.box(larch[(i+s+2)%5],0,1.38,0,.17,2.86,.15,{b:.02}),{rx:s*.24,ry:.03*s});k.box(larch[3],x,.75,Z,.11,.13,.78,{b:.015});k.rod(dark,[x-.13,2.52,Z],[x+.13,2.52,Z],.016,.016,7);k.beam(larch[4],[x+(i?-.10:.10),1.72],[x+(i?-.78:.78),2.56],Z,.11,.10,.012)}
 limb(k,M('wood',0x5d4a38,{rough:.85,wear:.9}),[[A-.42,Y+.02,Z],[A+1.4,Y-.03,Z],[.2,Y-.055,Z],[E-1.2,Y-.02,Z],[E+.40,Y+.03,Z]],.088,.080,k.low?7:12,{dark:.05})
 // Larches and shingles over it, a hat against the rain.
 for(const s of [-1,1])for(let j=0;j<3;j++)for(let i=0,x=A-.55;x<E+.5;i++){const w=k.low?E-A+1.1:min(E+.55-x,.20+.20*dice(i+j*11,s+4));k.in(x+w/2,3.30-.115*j-.05*sin(PI*(x-A)/(E-A))+.012*dice(i,j+s),Z+s*(.10+.19*j),()=>k.box(M('shingle',[0x6b645b,0x5b554d,0x7d7568,0x4f4a44,0x8b8272][(i*3+j)%5],{rough:.95,wear:.4}),0,0,0,w-.008,.020,.27,{b:0}),{rx:s*.55});x+=w}for(const x of [A,E])k.box(larch[1],x,2.98,Z,.12,.55,.12,{b:.012});k.box(larch[2],(A+E)/2,3.24,Z,E-A+.9,.10,.09,{b:.012})
 // Three of the procession, that go with the first cows, then those of the herd, as they came off.
 const S:[number,number,boolean,number,number,number][]=[[-2.18,1.02,false,0x7c1f22,0xe6c66a,.98],[-1.38,1.28,true,0x2a2019,0xc23a30,.88],[-.45,1.12,false,0x1e3a2a,0xe2d3a4,1.08],[.38,.82,true,0x5a3420,0xd9b24a,.72],[1.02,.66,false,0x2a2019,0x9fb3c8,1.0],[1.52,.58,true,0x7c1f22,0xe8dcc0,.62],[2.02,.70,false,0x4a2f1f,0xc9a04a,.86]];for(const [i,[x,s,cast,b,c,d]] of S.entries())hung(g,x,Y,Z,s,cast,b,c,d,i)
 wreath(g,-1.38,Y-.18,Z+.30,.34,.62,1);wreath(g,-2.18,Y-.32,Z+.27,.24,.44,2);if(!k.low)wreath(g,-.45,Y-.40,Z+.28,.28,.48,4)
 // The headdress of the lead cow: a small fir with paper roses, set down beside the post.
 moved(g,3.05,0,-.35,()=>{k.box(oak,0,.24,0,.40,.05,.34,{b:.012});for(const [a,b] of [[-.15,-.12],[.15,-.12],[0,.13]])k.rod(oak,[a,.22,b],[a*1.3,0,b*1.3],.020,.016,6);k.rod(oak,[0,.26,0],[0,.95,0],.012,.008,5);for(let j=0;j<4;j++)l.dome('fir',[0,.42+.16*j,0],[.25-.05*j,.10,.25-.05*j],k.low?4:9,.24,{shade:.5,from:-.6});for(let j=0;j<(k.low?5:16);j++){const a=j*2.4,h=.36+.036*j;l.dome('dahlias',[(.26-.012*j)*cos(a),h,(.26-.012*j)*sin(a)],[.05,.05,.05],2,.13,{bloom:true,tint:C([0xd8352f,0xf0e2c8,0xe39ab0,0xe2b030][j%4]).multiplyScalar(.9),shade:.9})}},{ry:.4,rz:.03})
 // Firewood behind, split in March, in a row that leans on the frame.
 for(let j=0;j<(k.low?3:6);j++)for(let i=0;i<(k.low?7:20);i++){const d=k.low?.24:.112,x=-1.25+i*d+(j%2)*d/2+.02*dice(i,j),y=.09+d*.42+j*d*.88;if(j>3&&(i<3||i>15))continue;k.rod(j*3+i&1?M('bark',0x6b5a48,{wear:.1}):M('wood',0xa08a68,{rough:.9,wear:.5}),[x,y,-1.75],[x+.02*sin(i),y+.01,-1.33+.05*dice(i,j+4)],d*.50,d*.46,k.low?5:6)}
 fringe(g,round_(0,0,3.95,2.45,34),{h:.36,tint:0xa8c47c,out:-.05,flower:['gentians',0x3a53b8,.12]});for(const [x,z,s] of [[-3.4,-.9,.7],[3.3,-1.3,.65],[-.2,-2.1,.7]])for(let i=0;i<9;i++)l.frond('fern',x,.04,z,s*(.85+.3*g.r()),s*.55,i*2.4,.95-.35*i/11,1.5,{ao:.8})
})
export const stgallen:readonly Isle[]=[
 {name:'The hay barn and the arolla pine',out:true,feet:[[-2.75,0,3.3,5],[.4,.1,3.25,5],[3.95,-.1,2.65,5]],build:barn},
 {name:'The trough and the bells',feet:[[-1.6,0,2.75,3.6],[1.6,-.1,2.7,3.6]],build:trough}
]
