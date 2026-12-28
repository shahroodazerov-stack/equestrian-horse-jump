// The fences of the show on the polo ground in Barcelona, after photographs of its Saturday and Sunday: the watch of the
// timekeeper on navy, yellow cubes on bent feet, towers of drilled plywood, the red eight beside a post of pavement tiles,
// the ferris wheel and the white church from the hill over the city, blue sails over a tray of water, the black boards of
// the club, a baker, a brewer, a cellar and a newspaper. The names on them are the ones of this game (jump-art-polo.ts).
import {M,painted,type P2} from '../fences-craft'
import {arc,cos,PI,sin,steel} from '../fences-parts'
import {faces,look,plate,print,rubber,sole,white,type Fill,type Look,type Wing} from './jump-kit'

const navy=0x18284a,yellow=0xf2c91c,panot=0x8f959c
const foot=(k:Parameters<typeof sole>[0],x:number,m=white,w=.08)=>{k.box(m,x,.035,0,w,.06,.74,{b:.010});for(const e of [-1,1])k.box(rubber,x,.006,e*.31,w+.01,.012,.09,{b:0})}
// A foot bent like a J, and on its outer arm a cube with the name on four sides.
const cubes:Wing=({k,H},mir,site)=>{
 const y=painted(yellow,{rough:.36,wear:.45}),a=.62,b=.76,t=H*.50,o:P2[]=[[.24,.06],[b-.02,.06],[b,.12],[b,t],[a,t],[a,.42],...arc(.42,.42,.20,.20,0,-PI/2,k.low?3:6).slice(1),[.24,.22]];k.cut(y,o,0,.10,{b:.006});for(const x of [.30,.69])foot(k,x,y,.09)
 const s=.50,cx=(a+b)/2+.05,cy=t+s/2-.02;k.box(y,cx,cy,0,s,s-.06,s*.72,{b:.006});faces(k,print(site,'cube',mir,[.02,.06,.98,.94]),cx,cy,s-.02,s-.08,s*.72)
 for(const e of [-1,1])k.in(cx+e*s/2,cy,0,()=>k.face(print(site,'cube',false,[.02,.06,.98,.94]),0,0,.0015,s*.70,s-.08),{ry:e*PI/2});for(const z of [-.03,.03])k.turn(steel,[[.014,0],[.012,.006],[0,.008]],.69,t-.07,z>0?.05:-.05,{n:7,rx:z>0?PI/2:-PI/2})
}
// Two towers of plywood, sawn full of holes and slotted together to eight sides. The taller one stands .66 m over the upright.
const spires:Wing=({k,H},mir)=>{
 const w=M('oak',0xc79457,{rough:.72,wear:.35}),d=M('oak',0xa8743c,{rough:.78,wear:.3}),R=(t:number)=>.205*Math.pow(Math.max(0,1-t),.72)*(1-.10*(1-t))+.016
 const tower=(x:number,z:number,h:number,n:number)=>{
  const at=(a:number,t:number)=>{const r=R(t);return [x+r*cos(a),.06+(h-.06)*t,z+r*sin(a)] as [number,number,number]},N=k.low?6:8,levels=k.low?6:11
  for(let i=0;i<N;i++){const a=2*PI*i/N+.2;for(let j=0;j<(k.low?2:4);j++){const p=(j)/(k.low?2:4),q=(j+1)/(k.low?2:4);k.rod(w,at(a,p),at(a,q*.985),.021*(1-.5*p),.021*(1-.5*q),4)}}
  // The rings between the holes: each a band that narrows with the tower.
  for(let j=0;j<=levels;j++){const t=Math.pow(j/levels,.88)*.93,r=R(t),y=.06+(h-.06)*t;k.turn(j%2?w:d,[[r+.004,-.022],[r+.004,.022],[r-.012,.022],[r-.012,-.022],[r+.004,-.022]],x,y,z,{n:N,ry:.2})}
  if(!k.low)for(let j=0;j<levels*2;j++)for(let i=0;i<N;i++){if((i+j)%2)continue;const a=2*PI*(i+.5)/N+.2,t=Math.pow((j+.5)/(levels*2),.88)*.93,p=at(a,t);k.in(p[0],p[1],p[2],()=>k.box(w,0,0,-.012,R(t)*.30,.050,.012,{b:0}),{ry:PI/2-a})}
  k.turn(d,[[0,h-.02],[.022,h-.02],[.030,h+.02],[.016,h+.05],[0,h+.06]],x,0,z,{n:8});const c=painted(0xe07a28,{rough:.5,wear:.2});k.turn(c,[[0,-.012],[.050,-.012],[.056,0],[.050,.012],[0,.012]],x,h+.10,z,{n:12,rx:PI/2});for(const e of [0,PI/2])k.in(x,h+.10,z,()=>k.box(painted(0xf3e7c4),0,0,0,.075,.016,.034,{b:0}),{rz:e+.4})
  k.box(w,x,.03,z,.50,.05,.50,{b:.006});void n
 };tower(.50,.10,H+.66,0);tower(.98,mir?-.12:.02,H+.30,1);k.box(w,.72,.034,.02,1.02,.05,.12,{b:.006})
}
// The two rings of an eight in red board, drilled all round; on the other hand a post of the grey tiles of the pavement.
const eight:Wing=({k,H},mir,site)=>{
 if(mir){const g=painted(panot,{rough:.62,wear:.4}),x0=.27,x1=.70,h=H-.02;k.box(g,(x0+x1)/2,(h+.05)/2,0,x1-x0,h-.05,.16,{b:.006});faces(k,print(site,'panots',mir),(x0+x1)/2,(h+.05)/2,x1-x0-.02,h-.07,.16);foot(k,x0+.07,g);foot(k,x1-.07,g);return}
 const m=painted(0xc8181c,{rough:.34,wear:.35}),h=H+.04,R=h*.30,r=h*.235,x=.27+R*.98,y0=.05+R,y1=h-r,n=k.low?10:20,d=y1-y0,q=(d*d+R*R-r*r)/(2*d),a=Math.asin(q/R),b=Math.asin((q-d)/r)
 const o:P2[]=[...arc(x,y0,R,R,PI-a,2*PI+a,n),...arc(x,y1,r,r,b,PI-b,n)],holes:P2[][]=[arc(x,y0,R-.105,R-.105,0,2*PI,n).slice(0,-1),arc(x,y1,r-.095,r-.095,0,2*PI,n).slice(0,-1)]
 if(!k.low)for(const [cy,s,c] of [[y0,R-.052,15],[y1,r-.048,12]] as const)for(let i=0;i<c;i++){const g=2*PI*(i+.5)/c;if(cy===y0?sin(g)>.72:sin(g)<-.62)continue;holes.push(arc(x+s*cos(g),cy+s*sin(g),.021,.030,0,2*PI,6).slice(0,-1))}
 k.cut(m,o,0,.13,{b:.006,holes});k.box(m,x,.035,0,.62,.06,.12,{b:.006});for(const e of [-1,1])foot(k,x+e*.22,m)
}
// The wheel with its coloured cars, and the church that stands beside it on the hill, both sawn from white board.
const hill:Wing=({k,H},mir)=>{
 const m=painted(0xf5f5f1,{rough:.40,wear:.35})
 if(!mir){
  const R=Math.min(.60,H*.40),x=.30+R,y=H*.55,n=k.low?8:16;for(const z of [-.055,.055]){k.bar(m,arc(x,y,R,R,0,2*PI,k.low?16:32).slice(0,-1),z,.032,.016,true);k.bar(m,arc(x,y,R*.76,R*.76,0,2*PI,k.low?14:26).slice(0,-1),z,.022,.014,true);for(let i=0;i<n/2;i++){const a=PI*2*i/n;k.beam(m,[x-R*cos(a),y-R*sin(a)],[x+R*cos(a),y+R*sin(a)],z,.018,.012,0)}}
  k.turn(m,[[0,-.085],[.065,-.085],[.075,-.05],[.075,.05],[.065,.085],[0,.085]],x,y,0,{n:14,rx:PI/2});for(const z of [-.09,.09])for(const e of [-1,1])k.beam(m,[x,y],[x+e*.34,.06],z,.050,.022,.004);k.box(m,x,.035,0,.86,.06,.10,{b:.006});for(const e of [-1,1])foot(k,x+e*.34)
  const cars=[0xf0b51d,0xe86a1e,0xcc2a24,0x6c3f9e,0x2563ae,0x2f9a58,0xf0b51d,0xe86a1e];cars.forEach((c,i)=>{const a=2*PI*(i+.5)/8,cx=x+R*cos(a),cy=y+R*sin(a)-.055;k.box(painted(c,{rough:.4,wear:.3}),cx,cy,0,.105,.060,.13,{b:.010})});return
 }
 const h=H+.02,x0=.27,s=1.00,o:P2[]=[[0,.05],[1,.05],[.97,.20],[.955,.50],[.93,.56],[.90,.50],[.88,.62],[.85,.55],[.83,.70],[.79,.76],[.75,.70],[.73,.80],[.66,.81],[.64,.90],[.61,.92],[.60,1.02],[.575,1.03],[.57,1.12],[.545,1.12],[.54,1.03],[.51,1.02],[.50,.92],[.47,.90],[.455,.81],[.38,.80],[.36,.70],[.32,.76],[.28,.70],[.26,.55],[.23,.62],[.21,.50],[.17,.56],[.12,.50],[.09,.20]],P=([a,b]:P2):P2=>[x0+a*s,b*h]
 const gate=(a:number,b:number,w:number,t:number):P2[]=>[[a-w,b],[a+w,b],[a+w,b+t],[a,b+t*1.75],[a-w,b+t]].map(p=>P(p as P2));k.cut(m,o.map(P),0,.05,{b:.004,holes:k.low?[]:[gate(.54,.10,.055,.10),gate(.29,.10,.036,.08),gate(.79,.10,.036,.08),gate(.54,.42,.050,.10),gate(.31,.42,.018,.06),gate(.77,.42,.018,.06),gate(.42,.44,.016,.06),gate(.66,.44,.016,.06),gate(.55,.72,.022,.07)]})
 const line=painted(0xb9bcbb,{rough:.6});for(const z of [.028,-.028]){for(const y of [.36,.66])k.bar(line,[P([y>.5?.38:.13,y]),P([y>.5?.70:.94,y])],z,.010,.004);k.bar(line,[P([.44,.36]),P([.54,.58]),P([.64,.36])],z,.010,.004)}
 for(const x of [.40,1.12])foot(k,x);k.box(m,x0+.5,.05,0,.96,.07,.07,{b:.004})
}
// A sail of board, pale blue between white edges, that stands off from the upright and comes back to it.
const sail:Wing=({k,H},mir)=>{
 const c=painted(0x9cc0de,{rough:.45,wear:.25}),b=painted(0x5d8fc4,{rough:.45,wear:.25}),h=H-.01,o:P2[]=mir?[[.27,.06],[.62,.06],[1.10,h*.52],[.92,h*.80],[.27,h]]:[[.27,.06],[.78,.06],[.98,h*.38],[.90,h*.66],[.62,h*.87],[.27,h]],cx=.56,cy=h*.50,q=o.map(([x,y]):P2=>[cx+(x-cx)*.80,cy+(y-cy)*.86])
 k.cut(white,o,0,.075,{b:.006});k.cut(mir?b:c,q,0,.084,{b:.002});for(const x of [.34,.66])foot(k,x)
}
// Black board, the crest of the club on both faces.
const club:Wing=({k,H},mir,site)=>{const K=painted(0x131416,{rough:.38,wear:.25}),x0=.27,x1=.93,h=H-.02;k.box(K,(x0+x1)/2,(h+.05)/2,0,x1-x0,h-.05,.075,{b:.006});faces(k,print(site,'club',mir),(x0+x1)/2,(h+.05)/2,x1-x0-.02,h-.07,.075);foot(k,x0+.09,K,.11);foot(k,x1-.09,K,.11)}
// A round picture on a white base with shoulders, the name of the baker under it.
const round_=(name:string,rim:number,second:number):Wing=>({k,H},mir,site)=>{
 const r=.345,x=.27+r+.02,y=H-r+.06,h=y-r*.62,o:P2[]=[[x-.38,.05],[x+.38,.05],[x+.36,h*.50],[x+.27,h*.72],[x+.20,h],[x-.20,h],[x-.27,h*.72],[x-.36,h*.50]];k.cut(white,o,0,.075,{b:.006});faces(k,print(site,'baker',mir,[.02,.20,.98,.80]),x,h*.36,.68,.41,.075)
 const c=painted(rim,{rough:.34,wear:.25}),b=painted(second,{rough:.34,wear:.25});k.turn(c,[[0,-.05],[r,-.05],[r+.008,-.04],[r+.008,.04],[r,.05],[0,.05]],x,y,0,{n:k.low?18:36,rx:PI/2});k.turn(b,[[0,-.053],[r*.90,-.053],[r*.90,.053],[0,.053]],x,y,0,{n:k.low?16:32,rx:PI/2});faces(k,print(site,name,mir,[.03,.03,.97,.97]),x,y,r*1.40,r*1.40,.107);foot(k,x-.27);foot(k,x+.27)
}
// A blade of folded sheet with a star, wide at the top.
const star:Wing=({k,H},mir,site)=>{
 const m=painted(0xd2411c,{rough:.30,wear:.35}),d=painted(0xa9300f,{rough:.34,wear:.3}),h=H+.02,o:P2[]=[[.27,.05],[.70,.05],[1.10,h*.70],[.96,h*.84],[.27,h]];k.cut(m,o,0,.10,{b:.006});for(const z of [.052,-.052])k.cut(d,[[.70,.05],[1.10,h*.70],[1.02,h*.70],[.60,.05]],z,.004,{b:0});faces(k,print(site,'star',mir,[.04,.06,.96,.94]),.62,h*.68,.60,.57,.102);foot(k,.36,m,.10);foot(k,.60,m,.10)
}
// Cream, a tall leaf with a round head and a quarter of a wheel at its foot.
const leaf:Wing=({k,H},mir,site)=>{
 const m=painted(0xe6e0c0,{rough:.36,wear:.35}),h=H-.01,o:P2[]=[[.27,.05],[.98,.05],...arc(.60,.05,.38,.44,0,PI/2,k.low?4:8).slice(1),[.60,h*.78],...arc(.44,h*.78,.16,h*.21,0,PI/2,k.low?3:6).slice(1),[.27,h*.985]];k.cut(m,o,0,.085,{b:.008});faces(k,print(site,'cellar',mir,[.06,.2,.94,.8]),.435,h*.66,.29,.17,.085);faces(k,print(site,'cellar',mir,[.06,.2,.94,.8]),.72,.24,.30,.17,.085);foot(k,.37,m);foot(k,.86,m)
}
// A deep blue box, the title of the paper four times from top to bottom.
const paper:Wing=({k,H},mir,site)=>{const b=painted(0x1c2fa6,{rough:.36,wear:.3}),x0=.27,x1=.92,h=H+.01;k.box(b,(x0+x1)/2,(h+.05)/2,0,x1-x0,h-.05,.20,{b:.006});faces(k,print(site,'titles',mir),(x0+x1)/2,(h+.05)/2,x1-x0-.02,h-.07,.20);foot(k,x0+.10,b,.12);foot(k,x1-.10,b,.12)}
// A post that grows wider upwards, broken tiles set in mortar all over it, white along the edges.
const mosaic:Wing=({k,H},mir,site)=>{
 const h=H+.02,x=.52,at=(y:number)=>.17+.075*Math.pow(y/h,1.6),part=(u:number):[number,number,number,number]=>mir?[.55+.2*u,.02,.95-.2*u*0,.98]:[.05,.02,.45,.98]
 const o:P2[]=[...Array.from({length:7},(_,i):P2=>{const y=.05+(h-.05)*i/6;return [x+at(y),y]}),...Array.from({length:7},(_,i):P2=>{const y=h-(h-.05)*i/6;return [x-at(y),y]})];k.cut(M('plaster',0xe9e4d6,{wear:.5}),o,0,.24,{b:.008})
 const art=print(site,'shards',mir,part(0),.16);for(const s of [0,PI])k.in(0,0,0,()=>k.skin(art,1,6,(u,v)=>{const y=.07+(h-.11)*v,w=at(y)-.014;return [(s?-1:1)*x+w*(2*u-1),y,.1225]}),{ry:s});for(const e of [-1,1])k.skin(print(site,'shards',false,[.46,.02,.64,.98],.16),1,6,(u,v)=>{const y=.07+(h-.11)*v;return [x+e*(at(y)+.0025),y,-e*(.21*(u-.5))]})
 k.box(M('plaster',0xd8d2c2,{wear:.5}),x,.03,0,.56,.06,.62,{b:.01})
}

// ---- what stands under the poles ----
// The back of the house on the avenue, bent from plywood: a peak in the middle, legs that lean.
const ribs:Fill=({k,w,F})=>{
 const m=M('oak',0xc08a4c,{rough:.72,wear:.35}),h=Math.min(F,.60),top:P2[]=[[-1,.40],[-.82,.46],[-.58,.58],[-.36,.60],[-.16,.88],[0,1],[.10,.96],[.34,.62],[.58,.58],[.74,.44],[1,.40]].map(([x,y])=>[x*w*.96,y*h] as P2);k.bar(m,top,0,.055,.10)
 for(const [a,b] of [[-1,-.93],[-.70,-.84],[-.44,-.55],[-.22,-.33],[.16,.24],[.40,.48],[.62,.72],[1,.93]] as const){let i=1;while(i<top.length-1&&top[i][0]<a*w*.96)i++;const [p,q]=[top[i-1],top[i]],t=(a*w*.96-p[0])/(q[0]-p[0]);k.beam(m,[a*w*.96,p[1]+(q[1]-p[1])*t],[b*w*.96,.0],0,.045,.10,.004)}
}
// Four of the pavement tiles as boxes, two high and two low, not in a row.
const tiles:Fill=({k,w,F,site})=>{const g=painted(panot,{rough:.65,wear:.4}),n=w>1.6?4:3,big=Math.min(F-.02,.58);for(let i=0;i<n;i++){const s=i%2?big*.70:big,x=-w*.62+w*1.24*i/(n-1);k.in(x,0,.03*sin(i*2.7),()=>{k.box(g,0,s/2,0,s,s,.20,{b:.006});faces(k,print(site,'panot',false),0,s/2,s-.03,s-.03,.20)},{ry:.05*sin(i*4.1)})}}
// The hill over the city, a dark green board.
const ridge:Fill=({k,w,F})=>{const g=painted(0x15503a,{rough:.46,wear:.35}),h=Math.min(F,.46),n=k.low?14:30,top=Array.from({length:n+1},(_,i):P2=>{const u=1-2*i/n;return [w*.97*u,h*(.60+.10*cos(u*4.6+.4)+.22*Math.exp(-((u-.12)**2)/.012)*.55+.18*Math.exp(-((u-.1)**2)/.10))]});k.cut(g,[[-w*.97,.02],[w*.97,.02],...top],0,.035,{b:.004});for(const x of [-w*.7,w*.7])k.box(g,x,.02,0,.07,.04,.42,{b:.004})}
// A flat tray with a navy rim, water in it.
const tray:Fill=({k,w})=>{const n=painted(navy,{rough:.42,wear:.35}),d=1.05,W=2*w-.10;k.box(M('glaze',0x6fa2bd,{rough:.06,wear:.02}),0,.022,.10,W-.10,.012,d-.10,{b:0});for(const e of [-1,1]){k.box(n,0,.026,.10+e*(d/2-.04),W,.050,.085,{b:.010});k.box(n,e*(W/2-.04),.026,.10,.085,.050,d-.16,{b:.010})}}
// Black arches on black feet, each with a disc in it.
const arcs:Fill=({k,w,F,site})=>{const K=painted(0x141517,{rough:.42,wear:.35}),n=w>1.5?4:3,r=Math.min(F-.04,.44),W=2*w/n;for(let i=0;i<n;i++){const x=-w+W*(i+.5),q=Math.min(r,W*.46);k.cut(K,[...arc(x,.05,q,q*1.05,0,PI,k.low?8:16),...arc(x,.05,q-.075,(q-.075)*1.05,PI,0,k.low?8:16)],0,.055,{b:.004});k.turn(K,[[0,-.020],[q*.52,-.020],[q*.52,.020],[0,.020]],x,.05+q*.42,0,{n:k.low?12:22,rx:PI/2});faces(k,print(site,i%2?'horse':'crest',i%2>0),x,.05+q*.42,q*.86,q*.86,.040);for(const e of [-1,1])k.box(K,x+e*(q-.04),.03,0,.10,.06,.40,{b:.008})}}
// One long board in the paint of the firm, its name large on it.
const sign=(name:string,c:number):Fill=>({k,w,F,site})=>{const m=painted(c,{rough:.36,wear:.3}),h=Math.min(F-.02,.60),W=2*w-.06,l=Math.min(W-.10,h*3.0*.92);k.box(m,0,h/2+.02,0,W,h-.04,.07,{b:.006});faces(k,print(site,name,false,[0,.04,1,.96]),0,h/2+.02,l,l/3*.92,.07);for(const x of [-w*.78,w*.78])k.box(m,x,.025,0,.09,.05,.52,{b:.006})}
// A navy plank cut like a keel, the mark of the timekeeper in the middle.
const keel:Fill=({k,w,F,site})=>{const m=painted(navy,{rough:.32,wear:.3}),h=Math.min(F,.40),W=w-.04;k.cut(m,[[-W*.80,h*.30],[W*.80,h*.30],[W,h],[-W,h]],0,.055,{b:.005});faces(k,print(site,'ring',false,[.18,.28,.82,.72]),0,h*.66,h*.82,h*.56,.055);for(const e of [-1,1])k.box(plate,e*W*.6,h*.16,0,.05,h*.30,.05,{b:.003})}

export const watch=(dial:(paint:number)=>Wing):readonly Look[]=>[
 look(dial(navy),'wwnwwwnww',[navy,0xf6f5f0,0xf6f5f0],keel),
 look(cubes,'yywyywyyy',[yellow,0xd9301f,yellow]),
 look(paper,'wbwwbwwbw',[0x1c2fa6,0xf6f5f0,0xf6f5f0],sign('title',0x1c2fa6)),
 look(spires,'wcwwwwwcw',[0xb98a4e,0xf6f5f0,0x141519],ribs),
 look(eight,'qqwrrrwqq',[panot,0xc8181c,0xf6f5f0],tiles),
 look(club,'zwnwrwzwn',[0x131416,0xf6f5f0,0xb99a62],arcs),
 look(sail,'wwbwwwbww',[0xf6f5f0,0x5d8fc4,navy],tray),
 look(round_('loaf',0xe27a1e,0xf4e9c6),'rwrrwrrwr',[0x17181b,0xc02a1e,0xf6f5f0]),
 look(hill,'wkwwkwwkw',[0xf5f5f1,0x9a5a34,0x15503a],ridge),
 look(star,'yywyyywyy',[0xd2411c,0xf0b51d,0xf6f5f0],sign('brew',0xd2411c)),
 look(leaf,'wwcwwwcww',[0xe6e0c0,0xf6f5f0,0x141519]),
 look(mosaic,'wrwbywbrw',[0xf4f1e6,0xd9502f,0x2a559c])
]

