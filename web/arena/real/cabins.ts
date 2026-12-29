// The small houses of a show ground: rooms for judges, offices, kitchens, sheds. Seen from the saddle such a house is told from a box by what the
// builder left on it: joints of its panels, a plinth and a drip edge, frames that stand out of the wall and panes that lie in it, a gutter with its
// pipes, a machine for cold air, a lamp over the door. Measured on Vejer 0037, 0112, 0132, 0158, Cascais 0335 and Falsterbo 0195.
import {Face} from '../joinery'
import {lot,washed} from '../lived'
import type {P3} from '../body'
import type {Work} from '../parts'
import {paint} from '../surfaces'
import {sign,type Pen} from './craft'

const {PI,abs,ceil,floor,hypot,max,min,round}=Math
type Paint=ReturnType<typeof paint>
export type Opening={at:number,w:number,
 // A pane in a frame, a door, a wall of glass, a shutter that is rolled up or down, a print on the wall, a grille for air.
 kind:'window'|'door'|'glazed'|'shutter'|'print'|'grille',v?:number,h?:number,panes?:number,bars?:boolean,colour?:number,draw?:(c:Pen,w:number,h:number)=>void,name?:string}
export type Cabin={w:number,d:number,h:number,wall:number,
 // Smooth panels with joints, boards that lap over each other, ribbed sheet, or plaster.
 skin:'panels'|'boards'|'ribs'|'plaster',trim?:number,foot?:number,plinth?:number,lift?:number,seed?:number,
 front?:readonly Opening[],back?:readonly Opening[],left?:readonly Opening[],right?:readonly Opening[],
 roof?:Roof|false,
 // Without its front wall: that one is built by the caller.
 open?:boolean,
 // Flat ones: how many machines stand on it, and whether there is a rail round it.
 machines?:number,rail?:boolean}
export type Roof={kind:'hip'|'gable'|'flat',rise?:number,eave?:number,cover:number,skin?:'sheet'|'felt'|'tile',trim?:number,pipes?:readonly number[],lantern?:{s:number,h:number,rise:number,wall:number}}
const grey=(t:number):P3=>[t,t,t]

// A roof over a rectangle whose front edge lies on `f`; `h` is the height of the eaves.
export function roofOver(k:Work,f:Face,w:number,d:number,h:number,o:Roof){
 const {b,low}=k,e=o.eave??.45,W=w+2*e,D=d+2*e,r=o.rise??.8,M=o.skin==='felt'||o.skin==='tile'?paint('render',o.cover):paint('sheet',o.cover),T=paint('steel',o.trim??0xe9e9e4),mid=-d/2,hip=o.kind==='hip'
 // u and o of the roof from its middle; a slope is seen from its own eave.
 const at=(u:number,q:number,v:number)=>f.at(u,h+v,mid+q)
 const side=(turn:number,L:number,G:number)=>{
  // L: length of this eave, G: how far it is from here to the ridge. `end`: a gable has none on two sides.
  const c=round(Math.cos(turn)),s=round(Math.sin(turn)),p=(u:number,t:number,up=0)=>{const q=G*(1-t);return at(c*u+s*q,c*q-s*u,r*t+up)},reach=(u:number)=>hip?min(1,(L/2-abs(u))/G):1
  const inner=hip?max(0,L/2-G):L/2,n=low?1:max(1,round(L/2.4));for(let i=0;i<n;i++){const a=-L/2+L*i/n,z=-L/2+L*(i+1)/n,cut=[a,...[-inner,inner].filter(x=>x>a+.01&&x<z-.01),z];washed(b,grey(.90+.16*lot([i,round(L*7),round(f.x*3+turn*5)])),()=>{for(let j=0;j+1<cut.length;j++){const [x,y]=[cut[j],cut[j+1]],[tx,ty]=[reach(x),reach(y)]
   if(tx<.004&&ty<.004)continue;if(tx<.004)b.tri(M,p(x,0),p(y,0),p(y,ty));else if(ty<.004)b.tri(M,p(x,0),p(y,0),p(x,tx));else b.quad(M,p(x,0),p(y,0),p(y,ty),p(x,tx))}})}
  if(!low){
   if(o.skin==='felt')for(let t=.30/hypot(G,r);t<.985;t+=.30/hypot(G,r)){const l=hip?max(0,L/2-G*t):L/2;washed(b,grey(.62),()=>b.bar(M,p(-l,t,.004),p(l,t,.004),.02,.012,false))}
   else if(o.skin==='tile'){// Hollow tiles: a row lies open, the next covers its joints. Each has been in the sun for another number of years.
    for(let u=-L/2+.12,i=0;u<L/2-.05;u+=.245,i++){const t=reach(u);if(t<.05)continue;const m=.80+.34*lot([i,round(L*5),round(turn*3)]);washed(b,[m,m*(.94+.08*lot([i,3,41])),m*(.90+.12*lot([i,4,41]))],()=>b.bar(M,p(u,-.03/G,.035),p(u,t,.035),.135,.085,false))}
    for(let t=.40/hypot(G,r);t<.97;t+=.40/hypot(G,r)){const l=hip?max(0,L/2-G*t):L/2;washed(b,grey(.60),()=>b.bar(M,p(-l,t,.075),p(l,t,.075),.018,.012,false))}}
   else for(let u=-L/2+.18;u<L/2-.05;u+=.42){const t=reach(u);if(t>.05)b.bar(M,p(u,0,.022),p(u,t,.022),.045,.045,false)}}
  // The board along the eave, its underside, the gutter.
  b.quad(T,p(-L/2,0,-.20),p(L/2,0,-.20),p(L/2,0,.012),p(-L/2,0,.012));if(!low&&o.pipes)b.pipe(T,[p(-L/2,-.055/G,-.05),p(L/2,-.055/G,-.05)],.058,6,.058,true)
  // The caps over the hips.
  if(hip&&!low)b.bar(M,p(-L/2,0,o.skin==='tile'?.09:.03),p(-inner,1,o.skin==='tile'?.09:.03),.18,o.skin==='tile'?.10:.05)}
 if(hip){side(0,W,D/2);side(PI,W,D/2);if(W>=D){side(PI/2,D,D/2);side(-PI/2,D,D/2)}else{side(PI/2,D,W/2);side(-PI/2,D,W/2)}}
 else{side(0,W,D/2);side(PI,W,D/2);const E=paint('render',0xd9d6cc);for(const x of [-1,1]){const g=(q:number,v:number,out=0)=>at(x*(w/2+out),q,v),y=r*(1-d/D);b.tri(E,...(x>0?[g(d/2,0),g(-d/2,0),g(0,r)]:[g(-d/2,0),g(d/2,0),g(0,r)]) as [P3,P3,P3]);void y
  for(const q of [-1,1])b.bar(T,g(q*D/2,-.07,e),g(0,r-.07,e),.05,.20)}}
 // What one sees from below.
 b.quad(T,at(-W/2,-D/2,-.20),at(W/2,-D/2,-.20),at(W/2,D/2,-.20),at(-W/2,D/2,-.20))
 if(!hip||W>D+.1)b.bar(M,at(-(hip?(W-D)/2:W/2),0,r+.03),at(hip?(W-D)/2:W/2,0,r+.03),.22,.05)
 if(o.pipes)for(const c of o.pipes){const [x,q]=[[1,1],[-1,1],[-1,-1],[1,-1]][c],P=paint('steel',0xf0f0ec),g=(u:number,z:number,v:number)=>at(x*u,q*z,v);b.pipe(P,[g(W/2-.16,D/2+.04,-.09),g(W/2-.16,D/2-.02,-.24),g(w/2-.14,d/2+.07,-.24-e*.8),g(w/2-.14,d/2+.07,-h+.24),g(w/2-.14,d/2+.24,-h+.06)],.042,low?4:7)}
 if(o.lantern){const l=o.lantern,g=new Face(b,...f.at(0,h+r-l.s*.5*r/(min(W,D)/2)-.05,mid+l.s/2),f.yaw);cabin(k,g,{w:l.s,d:l.s,h:l.h,wall:l.wall,skin:'boards',trim:l.wall,foot:0,roof:{kind:'hip',rise:l.rise,eave:.16,cover:o.skin==='felt'?0x6f8b7c:o.cover,trim:l.wall}})}
}
const window_=(k:Work,f:Face,o:Opening,T:Paint)=>{
 const {b,low}=k,v=o.v??.95,h=o.h??1.15,a=o.at-o.w/2,c=o.at+o.w/2,n=o.panes??max(1,round(o.w/.85)),t=.055,F=o.colour===undefined?T:paint('steel',o.colour)
 // The pane lies a hand deep in the wall as far as the eye can tell: a dark reveal, then the frame, then the glass.
 f.box(paint('fibre',0x3b4144),a-.01,c+.01,v-.01,v+h+.01,.004,.006,'kb');f.sheet(paint('glass',0x36444b),a+t,v+t,c-t,v+h-t,.012)
 for(const [x0,x1,y0,y1] of [[a-t,a+t*.4,v-t,v+h+t],[c-t*.4,c+t,v-t,v+h+t],[a-t,c+t,v-t,v+t*.4],[a-t,c+t,v+h-t*.4,v+h+t]] as const)f.box(F,x0,x1,y0,y1,0,.06,'k')
 for(let i=1;i<n;i++)f.box(F,a+(c-a)*i/n-.024,a+(c-a)*i/n+.024,v,v+h,.01,.05,'ktb');f.box(F,a-t-.05,c+t+.05,v-t-.05,v-t,0,.13,'k')
 if(low)return;f.box(T,a-t,c+t,v+h+t,v+h+t+.17,0,.13,'k')
 // A blind half down behind one of them, bars before those that nobody watches at night.
 if(lot([round(o.at*9),round(f.x*3),7])<.6){const q=.25+.5*lot([round(o.at*9),round(f.z*3),8]);f.sheet(paint('canvas',0xcfcabd),a+t,v+h-t-h*q*.6,c-t,v+h-t,.016)}
 if(o.bars)for(let x=a+.06;x<c;x+=.125)b.bar(paint('steel',0xe4e4de),f.at(x,v+.01,.085),f.at(x,v+h-.01,.085),.014,.014,false)
}
const door=(k:Work,f:Face,o:Opening,T:Paint)=>{
 const {low}=k,h=o.h??2.05,a=o.at-o.w/2,c=o.at+o.w/2,L=paint('steel',o.colour??0xd8dad6),n=o.w>1.4?2:1,dark=paint('fibre',0x26292b)
 f.box(dark,a-.02,c+.02,0,h+.02,.002,.005,'kb');for(let i=0;i<n;i++){const x=a+(c-a)*i/n+.012,y=a+(c-a)*(i+1)/n-.012;f.box(L,x,y,.03,h-.01,.006,.030,'kb');if(low)continue
  // Two sunk fields, a plate where shoes push it, the handle and its hinges.
  for(const [p,q] of [[.16,.86],[1.02,h-.18]] as const)washed(f.b,grey(.90),()=>f.box(L,x+.10,y-.10,p,q,.030,.034,'kb'));f.box(paint('steel',0x9aa0a2),x+.03,y-.03,.05,.20,.031,.036,'kb')
  const s=i?x+.07:y-.07;f.box(dark,s-.018,s+.018,.98,1.14,.030,.044,'k');f.box(paint('steel',0xb4babf),s-(i?0:.12),s+(i?.12:0),1.05,1.075,.05,.075,'')
 }
 f.box(T,a-.09,a,0,h+.09,0,.055,'kb');f.box(T,c,c+.09,0,h+.09,0,.055,'kb');f.box(T,a-.09,c+.09,h,h+.09,0,.055,'k')
 f.box(paint('concrete',0xa9a59b),a-.15,c+.15,-.02,.05,.0,.55,'kb');if(low)return
 // The lamp that burns over it all night, in its cage.
 f.box(paint('steel',0x55595b),o.at-.11,o.at+.11,h+.22,h+.40,0,.05,'k');f.box(paint('glass',0xdfe3dd),o.at-.085,o.at+.085,h+.245,h+.375,.05,.11,'k')
}
// One house. The face stands at the foot of its front wall, in the middle; the house lies behind it.
export function cabin(k:Work,f:Face,o:Cabin){
 const {b,low}=k,s0=o.seed??round(abs(f.x*3+f.z*7)),r=(i:number,j:number)=>lot([s0,i,j+77]),up=o.lift??0,foot=o.foot??.16,H=o.h,T=paint('steel',o.trim??0xe6e6e1),M=paint(o.skin==='boards'?'timber':o.skin==='plaster'?'render':o.skin==='panels'?'steel':'sheet',o.wall)
 const g=up?new Face(b,...f.at(0,up,0),f.yaw):f
 if(up){for(const x of [-o.w/2+.25,0,o.w/2-.25])for(const q of [-.25,-o.d+.25])f.box(paint('concrete',0x9b978e),x-.2,x+.2,0,up,q-.2,q+.2,'b');f.box(paint('fibre',0x2c2e2e),-o.w/2+.1,o.w/2-.1,up*.35,up,-o.d+.1,-.1,'b')}
 const walls:[Face,number,readonly Opening[]][]=[[g,o.w,o.front??[]],[g.turned(0,0,-o.d,PI),o.w,o.back??[]],[g.turned(o.w/2,0,-o.d/2,PI/2),o.d,o.right??[]],[g.turned(-o.w/2,0,-o.d/2,-PI/2),o.d,o.left??[]]]
 for(const [i,[q,L,holes]] of walls.entries()){if(o.open&&!i)continue
  const wide=o.skin==='panels'?1.18:2.4,n=low?1:max(1,round(L/wide))
  // Every sheet has seen its own share of sun.
  // Boards close the wall themselves: a sheet right behind them would show through on a long one.
  if(low||o.skin!=='boards')for(let j=0;j<n;j++){const u=-L/2+L*j/n;washed(b,grey(.94+.09*r(i*31+j,1)),()=>q.sheet(M,u,foot*.8,u+L/n,H,0))}
  if(!low){
   if(o.skin==='panels')for(let j=1;j<n;j++){const u=-L/2+L*j/n;washed(b,grey(.55),()=>q.box(M,u-.009,u+.009,foot,H-.02,0,.003,'kbt'));washed(b,grey(1.06),()=>q.box(M,u+.009,u+.026,foot,H-.02,0,.008,'kbt'))}
   if(o.skin==='ribs')for(let u=-L/2+.14;u<L/2-.05;u+=.28)q.box(M,u-.045,u+.045,foot,H-.02,0,.028,'kbt')
   if(o.skin==='boards')for(let v=foot;v<H-.06;v+=.17){const y=min(H,v+.17),t=.93+.12*r(i*31+round(v*9),2);washed(b,grey(t),()=>b.quad(M,q.at(-L/2,v,.024),q.at(L/2,v,.024),q.at(L/2,y,.004),q.at(-L/2,y,.004)));washed(b,grey(.42),()=>b.quad(M,q.at(-L/2,v-.002,.001),q.at(L/2,v-.002,.001),q.at(L/2,v,.024),q.at(-L/2,v,.024)))}}
  // The plinth, darker where rain throws earth at it, and a flashing over it.
  if(foot){washed(b,grey(.86),()=>q.box(paint('concrete',o.plinth??0x9a968c),-L/2-.02,L/2+.02,0,foot,-.05,.028,'kb'));if(!low)q.box(T,-L/2-.02,L/2+.02,foot,foot+.03,0,.045,'k')}
  // The boards on the corners and the one under the roof.
  for(const e of [-1,1])q.box(T,e>0?L/2-.09:-L/2-.03,e>0?L/2+.03:-L/2+.09,foot,H,0,.032,'kb');q.box(T,-L/2-.03,L/2+.03,H-.13,H,0,.036,'k')
  // Boards and ribs stand out from the wall; frames are set on them, not behind them.
  const wall_=q;for(const h of holes){const q=o.skin==='boards'||o.skin==='ribs'?wall_.turned(0,0,.032,0):wall_
   if(h.kind==='window')window_(k,q,h,T);else if(h.kind==='door')door(k,q,h,T)
   else if(h.kind==='glazed'){const v=h.v??.9,y=v+(h.h??1.5),a=h.at-h.w/2,c=h.at+h.w/2,m=h.panes??max(2,round(h.w/1.15));q.box(paint('fibre',0x24292c),a,c,v,y,.002,.004,'kb');for(let j=0;j<m;j++)q.sheet(paint('glass',0x3d4d54),a+(c-a)*j/m+.03,v+.03,a+(c-a)*(j+1)/m-.03,y-.03,.010);for(let j=0;j<=m;j++){const u=a+(c-a)*j/m;q.box(T,u-.035,u+.035,v,y,0,.055,'kb')}for(const w of [v,y])q.box(T,a-.035,c+.035,w-.035,w+.035,0,.06,'k')}
   else if(h.kind==='shutter'){const y=h.h??2.6,a=h.at-h.w/2,c=h.at+h.w/2,S=paint('sheet',h.colour??0xb9bdbd);q.box(S,a,c,.02,y,.004,.02,'kb');if(!low)for(let v=.10;v<y-.05;v+=.11)washed(b,grey(.72),()=>q.box(S,a+.04,c-.04,v,v+.016,.02,.023,'kbt'));for(const u of [a,c])q.box(T,u-.06,u+.06,0,y+.05,0,.06,'kb');q.box(T,a-.06,c+.06,y,y+.32,0,.16,'k')}
   else if(h.kind==='grille'){const v=h.v??2.1,y=v+(h.h??.4),a=h.at-h.w/2,c=h.at+h.w/2;q.box(paint('fibre',0x2b2f30),a,c,v,y,.002,.004,'kb');for(let w=v+.05;w<y;w+=low?.12:.06)b.quad(T,q.at(a,w-.02,.05),q.at(c,w-.02,.05),q.at(c,w+.02,.012),q.at(a,w+.02,.012));for(const u of [a,c])q.box(T,u-.025,u+.025,v-.025,y+.025,0,.055,'k')}
   else if(h.draw){const v=h.v??.6,y=v+(h.h??1.6),a=h.at-h.w/2,c=h.at+h.w/2;q.box(paint('steel',0xc9cdcf),a-.02,c+.02,v-.02,y+.02,0,.022,'k');sign(k,q,h.name??'print on a cabin',a,c,v,y,.026,h.draw,110)}}
  // A pipe with the wires runs up beside the corner, with a grey box at the height of the hand.
  if(!low&&i===1+floor(3*r(3,3))&&L>2.4){const u=(r(3,4)<.5?-1:1)*(L/2-.30);b.pipe(paint('steel',0xa9adad),[q.at(u,.06,.03),q.at(u,H-.14,.03)],.014,4);q.box(paint('steel',0xb7bab8),u-.13,u+.13,1.15,1.52,0,.10,'k')}
 }
 const c=o.roof;if(c===false)return
 if(c&&c.kind!=='flat'){roofOver(k,g,o.w,o.d,H,c);return}
 // A flat one: felt between low edges, a skin of tin over those, what stands on it, and a spout.
 const E=c?.eave??.06,F=paint('render',c?.cover??0xb5b3ab),t=paint('steel',c?.trim??o.trim??0xd9dad6);g.box(t,-o.w/2-E,o.w/2+E,H,H+.17,-o.d-E,E,'t');b.quad(F,g.at(-o.w/2-E+.07,H+.12,E-.07),g.at(o.w/2+E-.07,H+.12,E-.07),g.at(o.w/2+E-.07,H+.12,-o.d-E+.07),g.at(-o.w/2-E+.07,H+.12,-o.d-E+.07))
 for(const [a,z,p,q] of [[-o.w/2-E,o.w/2+E,E-.07,E],[-o.w/2-E,o.w/2+E,-o.d-E,-o.d-E+.07],[-o.w/2-E,-o.w/2-E+.07,-o.d-E,E],[o.w/2+E-.07,o.w/2+E,-o.d-E,E]] as const)g.box(t,a,z,H+.16,H+.185,p,q,'')
 for(let i=0;i<(o.machines??0);i++){const u=(r(i,11)-.5)*(o.w-1.4),z=-o.d*(.25+.5*r(i,12)),S=paint('sheet',0xd7d8d2),q=g.turned(u,H+.14,z,(r(i,13)<.5?0:PI/2)+.06*(r(i,14)-.5));q.box(paint('fibre',0x3a3d3e),-.38,.38,0,.10,-.13,.13,'b');q.box(S,-.42,.42,.10,.74,-.16,.16,'b')
  if(!low){const D=paint('fibre',0x1f2223),C=(a:number,R:number):P3=>q.at(-.10+R*Math.cos(a),.42+R*Math.sin(a),.165);for(let j=0;j<14;j++){const a=j/14*2*PI,z=(j+1)/14*2*PI;b.tri(D,q.at(-.10,.42,.165),C(a,.25),C(z,.25))}for(const R of [.10,.18,.25])b.pipe(paint('steel',0xc9cbc6),Array.from({length:15},(_,j)=>{const p=C(j/14*2*PI,R);return p}),.006,3)}}
 if(o.rail){const R=paint('steel',0xe4e4df);for(const [a,z,p,q] of [[-o.w/2,o.w/2,0,0],[-o.w/2,o.w/2,-o.d,-o.d],[-o.w/2,-o.w/2,-o.d,0],[o.w/2,o.w/2,-o.d,0]] as const){for(const v of [.55,1.05])b.pipe(R,[g.at(a,H+.17+v,p),g.at(z,H+.17+v,q)],.022,low?3:5);const n=ceil(hypot(z-a,q-p)/1.4);for(let i=0;i<=n;i++)b.pipe(R,[g.at(a+(z-a)*i/n,H+.15,p+(q-p)*i/n),g.at(a+(z-a)*i/n,H+1.22,p+(q-p)*i/n)],.022,low?3:5)}}
}

// A steel container that has stood in the same place for years: folded walls, eight corner castings, two doors with their bars, rust where the
// forks of the loader took it.
export function container(k:Work,f:Face,o:{w:number,d?:number,h?:number,wall:number,doors?:'front'|'side',seed?:number}){
 const {b,low}=k,W=o.w/2,d=o.d??2.44,h=o.h??2.59,C=paint('sheet',o.wall),y0=.14,s0=o.seed??round(abs(f.x*3+f.z*7)),r=(i:number,j:number)=>lot([s0,i,j+55]),rust=(u0:number,u1:number,v0:number,v1:number,q:Face)=>washed(b,[.80,.58,.42],()=>q.box(C,u0,u1,v0,v1,0,.004,'kbt'))
 const wall=(q:Face,L:number)=>{// One fold every 28 cm: out, slope, in, slope. Its shade is its own.
  if(low){q.sheet(C,-L,y0,L,y0+h,0);return}
  const step=.28;for(let u=-L+.12,i=0;u<L-.12;u+=step,i++){const e=min(L-.12,u+step),p=(x:number,z:number,v:number)=>q.at(min(e,u+x),v,z),A=y0+.14,B=y0+h-.10,m=grey(.95+.07*r(i,1))
   washed(b,m,()=>{b.quad(C,p(0,0,A),p(.08,0,A),p(.08,0,B),p(0,0,B));b.quad(C,p(.15,-.036,A),p(.21,-.036,A),p(.21,-.036,B),p(.15,-.036,B))});washed(b,grey(.74),()=>b.quad(C,p(.08,0,A),p(.15,-.036,A),p(.15,-.036,B),p(.08,0,B)));washed(b,grey(1.05),()=>b.quad(C,p(.21,-.036,A),p(.28,0,A),p(.28,0,B),p(.21,-.036,B)))}}
 const leaf=(q:Face,L:number)=>{q.sheet(C,-L+.08,y0+.1,L-.08,y0+h-.08,-.02);if(low)return;for(const e of [-1,1])for(const j of [.28,.72]){const u=e*(.06+j*(L-.2));b.pipe(paint('steel',0xb9bcb8),[q.at(u,y0+.08,.035),q.at(u,y0+h-.06,.035)],.019,6);for(const v of [.16,.95,1.35,h-.18])q.box(paint('steel',0x9b9f9d),u-.05,u+.05,y0+v,y0+v+.06,-.01,.05,'k');b.bar(paint('steel',0xb9bcb8),q.at(u,y0+1.12,.05),q.at(u-e*.42,y0+1.08,.05),.022,.035,false)}q.box(paint('fibre',0x2a2c2c),-.012,.012,y0+.1,y0+h-.08,-.02,-.004,'k');rust(-L+.2,-L+.9,y0+.12,y0+.17,q)}
 const F:[Face,number,boolean][]=[[f,W,o.doors==='front'],[f.turned(0,0,-d,PI),W,false],[f.turned(W,0,-d/2,PI/2),d/2,o.doors==='side'],[f.turned(-W,0,-d/2,-PI/2),d/2,false]]
 for(const [i,[q,L,door_]] of F.entries()){door_?leaf(q,L):wall(q,L);const E=paint('steel',o.wall);for(const e of [-1,1])q.box(E,e>0?L-.12:-L,e>0?L:-L+.12,y0,y0+h,-.12,.008,'');q.box(E,-L,L,y0,y0+.15,-.1,.006,'');q.box(E,-L,L,y0+h-.11,y0+h,-.1,.006,'')
  if(!low){for(const e of [-1,1])for(const v of [0,h-.12])q.box(paint('steel',0x8f918c),e>0?L-.17:-L-.006,e>0?L+.006:-L+.17,y0+v,y0+v+.12,-.1,.014,'');for(let j=0;j<3;j++){const u=-L+.3+2*(L-.4)*r(i*5+j,2);rust(u,u+.14+.3*r(j,3),y0+.02,y0+.10,q)}}}
 b.quad(C,f.at(-W,y0+h-.02,0),f.at(W,y0+h-.02,0),f.at(W,y0+h-.02,-d),f.at(-W,y0+h-.02,-d));if(!low)for(let u=-W+.3;u<W;u+=.42)washed(b,grey(.8),()=>f.box(C,u,u+.06,y0+h-.02,y0+h+.004,-d+.1,-.1,'b'))
 for(const e of [-1,1])for(const q of [-.3,-d+.3])f.box(paint('timber',0x7d6f5c),e*(W-.35)-.22,e*(W-.35)+.22,0,y0,q-.14,q+.14,'b')
}

// A wall of concrete cast between boards: lifts of 1.2 m by 2.4, each poured from another lorry, the holes of the ties, a sheet of zinc on its top
// and what thirty winters have washed down from it. `f` stands at its foot in the middle.
export function castWall(k:Work,f:Face,w:number,h:number,o:{tone?:number,thick?:number,seed?:number,cap?:number,holes?:readonly Opening[],lamps?:number}={}){
 const {b,low}=k,s0=o.seed??round(abs(f.x*3+f.z*7)),r=(i:number,j:number,n=0)=>lot([s0+31*n,i,j]),M=paint('concrete',o.tone??0xc9c5ba),nx=max(1,round(w/2.4)),ny=max(1,round(h/1.2)),X=w/nx,Y=h/ny,T=paint('steel',o.cap??0x8d9496),d=o.thick??.3
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const u=-w/2+i*X,v=j*Y,t=.90+.13*r(i,j)-(j===0?.07:0);washed(b,[t,t*.995,t*.975],()=>f.sheet(M,u,v,u+X,v+Y,0))
  if(low)continue;for(const [x,y] of [[.22,.25],[.78,.25],[.22,.75],[.78,.75]] as const)washed(b,grey(.40),()=>f.sheet(M,u+X*x-.022,v+Y*y-.022,u+X*x+.022,v+Y*y+.022,.004))}
 if(!low){for(let i=1;i<nx;i++)washed(b,grey(.56),()=>f.sheet(M,-w/2+i*X-.010,0,-w/2+i*X+.010,h,.005));for(let j=1;j<ny;j++)washed(b,grey(.60),()=>f.sheet(M,-w/2,j*Y-.009,w/2,j*Y+.009,.0055))
  // Dark runs under the joints of the cap, some to the ground, most of them fading after a metre or two.
  for(let i=0;i<w*1.1;i++){const u=-w/2+w*r(i,3,1),l=h*(.10+.75*r(i,4,1)**3),e=.03+.10*r(i,5,1),q=.72+.18*r(i,6,1);for(let n=0;n<4;n++){const g=q+(1-q)*n/4;washed(b,[g,g*.99,g*.96],()=>f.sheet(M,u-e*(1-n*.12),h-l*(n+1)/4,u+e*(1-n*.12),h-l*n/4,.007+.0004*(i%5)))}}
  for(let i=0;i<w*1.6;i++){const u=-w/2+w*r(i,7,1),l=.12+.5*r(i,8,1)**2,e=.25+.8*r(i,9,1);washed(b,[.70,.70,.62],()=>f.sheet(M,max(-w/2,u-e),0,min(w/2,u+e),l,.009+.0004*(i%4)))}}
 f.box(T,-w/2-.05,w/2+.05,h,h+.05,-d-.06,.07,'');for(const e of [-1,1])f.turned(e*w/2,0,-d/2,e*PI/2).box(M,-d/2,d/2,0,h,-.02,0,'k')
 const S=paint('steel',0x6d7375);for(const q of o.holes??[]){if(q.kind==='window')window_(k,f,q,S);else if(q.kind==='door')door(k,f,q,S);else if(q.kind==='grille'){const v=q.v??2,y=v+(q.h??.5);f.box(paint('fibre',0x26292a),q.at-q.w/2,q.at+q.w/2,v,y,.010,.012,'kb');for(let z=v+.05;z<y;z+=low?.2:.09)b.quad(S,f.at(q.at-q.w/2,z-.03,.07),f.at(q.at+q.w/2,z-.03,.07),f.at(q.at+q.w/2,z+.03,.02),f.at(q.at-q.w/2,z+.03,.02))}}
 for(let i=0;i<(o.lamps??0);i++){const u=-w/2+w*(i+.5)/(o.lamps??1);b.bar(S,f.at(u,h+.05,-.1),f.at(u,h+.9,-.1),.06,.06);b.bar(S,f.at(u-.45,h+.9,-.1),f.at(u+.45,h+.9,-.1),.05,.05);for(const e of [-1,1])f.turned(u+e*.33,h+.93,-.05,0).box(paint('steel',0x3a3e40),-.18,.18,0,.10,-.12,.20,'')}
}

// A dwelling house in plaster: rows of windows in frames of stone, shutters folded back against the wall, a cornice under hollow tiles, chimneys,
// the pipes of the gutters, and the grey that rain leaves under every sill. `f` stands at the foot of the front in its middle.
export type House={w:number,d:number,floors:number,storey?:number,wall:number,stone?:number,foot?:number,shutter?:number,every?:number,seed?:number,roof?:Roof,chimneys?:number,balcony?:boolean}
export function dwelling(k:Work,f:Face,o:House){
 const {b,low}=k,s0=o.seed??round(abs(f.x*3+f.z*7)),r=(i:number,j:number,n=0)=>lot([s0+31*n,i,j]),st=o.storey??3.0,H=o.floors*st+.35,M=paint('render',o.wall),S=paint('stone',o.stone??0xcfc7b6),B=paint('render',o.foot??0xa79f8e),L=o.shutter===undefined?undefined:paint('timber',o.shutter),G=paint('glass',0x36444b),F=paint('timber',0xeae8e0),dark=paint('fibre',0x23282a)
 for(const [i,[q,W]] of ([[f,o.w],[f.turned(0,0,-o.d,PI),o.w],[f.turned(o.w/2,0,-o.d/2,PI/2),o.d],[f.turned(-o.w/2,0,-o.d/2,-PI/2),o.d]] as [Face,number][]).entries()){
  const n=low?1:max(1,round(W/2.2)),rows=low?1:o.floors*2;for(let a=0;a<n;a++)for(let j=0;j<rows;j++){const t=.95+.07*r(i*41+a,j,5)-(j===0?.04:0);washed(b,[t,t*.995,t*.98],()=>q.sheet(M,-W/2+W*a/n,.5+(H-.5)*j/rows,-W/2+W*(a+1)/n,.5+(H-.5)*(j+1)/rows,0))}
  washed(b,grey(.9),()=>q.box(B,-W/2-.03,W/2+.03,0,.5,-.05,.04,'kb'));q.box(S,-W/2-.10,W/2+.10,H-.16,H,0,.12,'k');q.box(S,-W/2-.05,W/2+.05,H-.26,H-.16,0,.06,'k')
  if(!low){for(const e of [-1,1])for(let v=.5,j=0;v<H-.4;v+=.42,j++)q.box(S,e>0?W/2-(j%2?.30:.44):-W/2-.012,e>0?W/2+.012:-W/2+(j%2?.30:.44),v,v+.40,0,.014,'k')}
  const m=max(1,round(W/(o.every??2.7)));for(let a=0;a<m;a++)for(let j=0;j<o.floors;j++){if(r(i*17+a,j,6)<(i===0?.04:.22))continue;const at=(a-(m-1)/2)*W/m,door_=j===0&&i===0&&a===floor(m*.55),tall=door_||o.balcony&&j>0&&(a+j)%3===0,w=(door_?1.05:.98)/2,v=j*st+(tall?.12:1.02),h=tall?2.25:1.36,y=v+h
   q.box(dark,at-w,at+w,v,y,.003,.005,'kb');q.sheet(G,at-w+.05,v+.05,at+w-.05,y-.05,.010);
   for(const [x0,x1,y0,y1] of [[at-w-.15,at-w,v-.02,y+.15],[at+w,at+w+.15,v-.02,y+.15],[at-w-.15,at+w+.15,y,y+.15]] as const)q.box(S,x0,x1,y0,y1,0,.045,'k');if(!tall)q.box(S,at-w-.20,at+w+.20,v-.12,v,0,.13,'k');if(low)continue
   if(door_){const P=paint('timber',o.shutter??0x4a3a2c);q.box(P,at-w+.02,at+w-.02,v,y-.02,.010,.035,'kb');for(const e of [-1,1])for(const [p_,z] of [[.15,.9],[1.05,2.0]] as const)washed(b,grey(.75),()=>q.box(P,at+e*.25-.17,at+e*.25+.17,v+p_,v+z,.035,.04,'kb'));q.box(S,at-.8,at+.8,0,v,0,.40,'kb')}
   else{q.box(F,at-.028,at+.028,v,y,.008,.035,'kb');for(const z of [v+h*.36,v+h*.70])q.box(F,at-w,at+w,z-.014,z+.014,.008,.028,'kb');for(const e of [-1,1])q.box(F,at+e*w-.03,at+e*w+.03,v,y,.008,.035,'kb');if(r(i*19+a,j,7)<.55)q.sheet(paint('canvas',0xd9d4c6),at-w+.05,v+h*(.35+.3*r(a,j,8)),at+w-.05,y-.04,.013)
    // Two leaves of slats, one of them never quite against the wall.
    if(L)for(const e of [-1,1]){const g=q.turned(at+e*(w+.17),0,.05,-e*(.05+.28*r(i*23+a+e,j,9)**3)),x0=e>0?0:-w*.98,x1=e>0?w*.98:0;g.box(L,x0,x1,v+.01,y-.01,0,.028,'');for(let z=v+.10;z<y-.08;z+=.085)washed(b,grey(.70),()=>g.box(L,x0+.06,x1-.06,z,z+.022,.028,.034,'kbt'))}
    if(tall){const R=paint('steel',0x33383a);q.box(S,at-w-.35,at+w+.35,v-.14,v-.02,0,.62,'k');for(let x=at-w-.30;x<at+w+.31;x+=.115)b.bar(R,q.at(x,v,.58),q.at(x,v+.98,.58),.014,.014,false);b.bar(R,q.at(at-w-.33,v+1.0,.58),q.at(at+w+.33,v+1.0,.58),.04,.025);for(const e of [-1,1])b.bar(R,q.at(at+e*(w+.32),v+1.0,.02),q.at(at+e*(w+.32),v+1.0,.58),.03,.025)}}
   for(let n_=0;n_<2;n_++){const x=at+(n_?1:-1)*(w+.10)+.1*(r(a,n_,10)-.5),l=.35+.8*r(i*7+a,j*2+n_,11);washed(b,[.80,.80,.77],()=>q.sheet(M,x-.05,max(.5,v-.12-l),x+.05,v-.12,.004))}}}
 roofOver(k,f,o.w,o.d,H,o.roof??{kind:'hip',skin:'tile',rise:min(o.w,o.d)*.24,eave:.42,cover:0xa9603f,trim:0xe9e4d6,pipes:[0,2]})
 const rise=o.roof?.rise??min(o.w,o.d)*.24;for(let i=0;i<(o.chimneys??1);i++){const g=f.turned((r(i,21)-.5)*(o.w-2),0,-o.d*(.30+.40*r(i,22)),0),T=H+rise+.55;g.box(M,-.34,.34,H+.2,T,-.24,.24,'b');g.box(S,-.42,.42,T,T+.08,-.32,.32,'');if(!low){for(const x of [-.17,.17])b.turn(paint('render',0xa65f3e),...([g.at(x,0,0)[0],g.at(x,0,0)[2]] as [number,number]),[[.10,T+.08],[.085,T+.36],[.11,T+.40]],7)}}
 // One aerial, never quite upright.
 if(!low){const g=f.turned(o.w*(.2-.4*r(1,24)),0,-o.d*.5,r(1,23)*3),R=paint('steel',0x8f9496),T=H+rise;b.bar(R,g.at(0,T-.2,0),g.at(.05,T+1.7,0),.028,.028);for(let i=0;i<5;i++)b.bar(R,g.at(-.36+.05*i,T+1.25+.1*i,-.25+.1*i),g.at(.36-.05*i,T+1.25+.1*i,-.25+.1*i),.012,.012,false)}
}

// Cloth that hangs in pleats, no two of them as wide: pinned at its top, loose at the hem and grey there from the shoes. `gaps` are the ways through it.
export function pleats(k:Work,f:Face,u0:number,u1:number,v0:number,v1:number,o:number,cloth:Paint,q:{seed:number,deep?:number,wide?:number,gaps?:readonly (readonly [number,number])[]}){
 const {b,low}=k,d=q.deep??.10,w=q.wide??1;let at=u0,i=0,a=o;while(at<u1-.01){const r=(j:number)=>lot([q.seed,i,j]),e=min(u1,at+w*(low?1.1:.20+.24*r(1))),c=o+d*(i%2?.10*r(2):.7+.5*r(2)),gap=q.gaps?.find(([x,y])=>at<y&&e>x);i++;if(gap){at=max(e,gap[1]);a=o;continue}
  const m=(i%2?.84:1.05)*(.93+.12*r(3)),h=min(v0+.38,v1);for(const [y0,y1,n] of [[v0,h,.86],[h,v1,1]] as const){const z=(p:number,y:number)=>o+(p-o)*(1-.68*(y-v0)/(v1-v0));washed(b,[m*n,m*n*(n<1?1.02:1),m*n*(n<1?.95:1)],()=>b.quad(cloth,f.at(at,y0,z(a,y0)),f.at(e,y0,z(c,y0)),f.at(e,y1,z(c,y1)),f.at(at,y1,z(a,y1))))}at=e;a=c}
}
