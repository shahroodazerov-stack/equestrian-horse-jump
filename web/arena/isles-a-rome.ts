// Rome. Two arches of an aqueduct and the stump of a third, that brought water to somebody's
// baths and then nobody cared for it: brick has come down in sheets, net-work of tufa looks out from
// under it, ivy and capers live on the lime, and a stone pine has grown up behind it.
// And a wall fountain whose lion has not been turned off since it was built.
import {iron,M,type Craft,type Mat,type P2,type P3} from './fences-craft'
import {limb} from './planters-trees'
import type {G} from './planters'
import {aged,blend,C,climbing,clip,facade,fallen,fine,noise,rough,soffit,step,stone,tuftsAlong,weathered} from './isles-a-kit'
import type {Isle} from './isle'
import {manned} from './ring-life'
const {PI,sin,cos,abs,max,min,hypot,sqrt,exp}=Math
const brick=M('brick',0xa9714c,{wear:.6,rough:.92}),dark=M('brick',0x8a573a,{wear:.7,rough:.95}),core=M('pebble',0xa68f70,{wear:.5,rough:1}),tufa=M('sandstone',0xa8916a,{wear:.5,rough:.95}),trav=M('travertine',0xd6c5a2,{wear:.5,rough:.85}),thin=M('brick',0xb07850,{wear:.5,rough:.9})
const spring=5.35,R=1.6,deep=.86,arches=[-3.15,1.95,7.05],crown=(c:number)=>(x:number)=>spring+sqrt(max(0,R*R-(x-c)**2))
// Its outline today. Every storm of the last six hundred years has taken some.
const ruin=(x:number)=>9.55-.55*step(-1.2,.6,x)-1.05*step(1.4,3.4,x)-.75*step(4.0,5.5,x)-.35*step(5.6,6.8,x)+.55*(noise(x*1.3+2,1,7)-.5)+.34*(noise(Math.floor(x*2.6)*1.7,3,2)-.5)-.5*step(-6.1,-6.7,x)
// Where the brick has gone, and how deep.
const gone=(x:number,y:number,s:number)=>step(.55,.60,noise(x*.50+3*s,y*.42+s,s*9)*.72+noise(x*1.9,y*1.7+s,4)*.28+.10*step(7.2,9.4,y)-.12*step(1.2,.2,y))
const net=(x:number,y:number)=>hypot((x+.55)/.78,(y-3.05)/1.35)+.22*(noise(x*3,y*3,1)-.5)<1
const lie=(s:number)=>(x:number,y:number)=>deep+(y<1.05?.13:0)+.03*(noise(x*.8,y*.7,s)-.5)-(s>0&&net(x,y)?.13:gone(x,y,s)*(.12+.16*noise(x*4.2,y*4.2,s*3)))
const face=(k:Craft,s:1|-1)=>{
 const z=lie(s),m=(x:number,y:number)=>s>0&&net(x,y)?dark:gone(x,y,s)>.5?core:noise(x*.7+9,y*.6,s*5)>.62?dark:brick,part=(x0:number,x1:number,low:(x:number)=>number)=>facade(k,s,{x0,x1,low,high:ruin,z,m,cell:.19})
 part(-6.7,-4.75,()=>-.05);part(-4.75,-1.55,crown(arches[0]));part(-1.55,.35,()=>-.05);part(.35,3.55,crown(arches[1]));part(3.55,5.45,()=>-.05);part(5.45,6.78,crown(arches[2]))
}
const aqueduct=(g:G)=>{
 const {k,l,r}=g;fine(g)
 aged(k,()=>{
  face(k,1);face(k,-1);const both=(m:Mat,p:readonly P2[],b=0)=>soffit(k,m,p,i=>lie(1)(...p[i])+.004,i=>-lie(-1)(...p[i])-.004,3,b)
  for(const [x,u] of [[-4.75,1],[-1.55,-1],[.35,1],[3.55,-1],[5.45,1]] as const){const up=Array.from({length:k.low?3:29},(_,i)=>[x,-.05+(spring+.05)*i/(k.low?2:28)] as P2);both(brick,u>0?up:up.reverse())};both(core,Array.from({length:k.low?3:30},(_,i)=>[-6.7,ruin(-6.7)*(1-i/(k.low?2:29))-.05] as P2),.12)
  const top=Array.from({length:k.low?24:70},(_,i)=>{const x=-6.7+13.48*i/(k.low?23:69);return [x,ruin(x)] as P2});both(core,[...top].reverse(),.25);const e=6.78;both(core,[[e,crown(arches[2])(e)],[e,ruin(e)]],.2)
  // Flat bricks two feet long, set on edge over the opening. Some have slipped, a few are in the grass.
  for(const [i,c] of arches.entries()){const n=k.low?15:58,to=i===2?.41:1;for(let j=0;j<n*to;j++){const a=PI-PI*(j+.5)/n;if(!k.low&&noise(j*3.1,i,5)<.10)continue;const q=R+.27+.04*(noise(j*1.7,i,2)-.5)-(noise(j,i*7,3)>.84?.05:0);k.box(j%3?thin:dark,c+q*cos(a),spring+q*sin(a),0,.56,PI*R/n*(k.low?.98:.80),2*deep+.05+.05*noise(j,1,i),{rz:a,b:.004})}
   soffit(k,dark,Array.from({length:k.low?8:18},(_,j)=>{const a=PI*(i===2?1-.41*(1-j/(k.low?7:17)):j/(k.low?7:17));return [c+(R+.05)*cos(a),spring+(R+.05)*sin(a)] as P2}).reverse(),()=>deep,()=>-deep,2)}
  // A line of travertine carries each arch, another one runs under the channel as far as it still does.
  for(const [a,b,y] of [[-6.75,-4.66,spring-.11],[-1.64,.44,spring-.11],[3.46,5.54,spring-.11]])for(const s of [-1,1])for(let i=0;i<2;i++){if(a>0&&i&&s>0&&a<4)continue;const w=(b-a)/2;stone(k,trav,a+w*(i+.5),y,s*(deep-.10),w-.015,.21,.52,{b:.02,j:.025,seg:k.low?undefined:.35})}
  for(let x=-6.6,i=0;x<1.6;i++){const w=.9+.5*noise(i,3,3);if(noise(i*2.3,8,1)>.24)stone(k,trav,x+w/2,8.28,deep-.06,w-.02,.17,.36,{b:.02,j:.03,rz:.02*(noise(i,1,1)-.5)});if(!k.low&&noise(i*2.3,2,1)>.3)stone(k,trav,x+w/2,8.28,-deep+.06,w-.02,.17,.36,{b:.02,j:.03});x+=w}
  // What lies below: a lump of the third arch, its bricks still together, and two blocks from the river.
  k.in(6.2,.30,-.9,()=>{for(let j=0;j<(k.low?5:11);j++){const a=1.1+j*(k.low?.09:.041);k.box(j%3?thin:dark,(R+.27)*cos(a)-.5,(R+.27)*sin(a)-1.75,0,.56,k.low?.12:.058,1.1-.05*(j%4),{rz:a})}},{rz:-.75,ry:.6});stone(k,trav,2.05,.24,1.62,.92,.52,.58,{ry:.22,rz:.03,b:.04,j:.05,seg:.2});stone(k,trav,-5.05,.18,1.75,.6,.38,.5,{ry:-.5,rz:.12,b:.05,j:.06,seg:.2})
  for(let i=0;i<(k.low?6:26);i++){const x=-6.3+12.8*noise(i*3.7,1,1),s=i%3?1:-1;stone(k,i%2?core:thin,x,.05,s*(1.05+.9*r()*r()),.16+.2*r(),.10+.10*r(),.14+.16*r(),{ry:r()*6,rz:.4*r(),j:.04})}
 },(p,n)=>{const t=weathered({moss:.34,soot:.55,ochre:.18,foot:1})(p,n),shade=.86+.30*rough(p[0]*.55,p[1]*.5,p[2]);return blend([t[0]*shade,t[1]*shade,t[2]*shade],[.40,.38,.34],.55*step(.55,.82,noise(p[0]*2.6,p[1]*.28,p[2]))*step(4.2,8.2,p[1]))})
 // Net-work: little pyramids of tufa on their corners, one beside the other, and some have dropped out.
 if(!k.low)aged(k,()=>{const pos:number[]=[],nor:number[]=[],idx:number[]=[],h=.070,q=.058;for(let i=-9;i<10;i++)for(let j=-24;j<25;j++){if((i+j)%2)continue;const x=-.55+i*h*1.03,y=3.05+j*h*1.03;if(!net(x*1.0,y)||noise(i*3.3,j*2.1,6)<.09)continue;const z=deep-.125+.012*noise(i*2,j*3,1),d=.05,o=[[q,0],[0,q],[-q,0],[0,-q]]
   for(let e=0;e<4;e++){const [a,c]=o[e],[A,D]=o[(e+1)%4],nx=(a+A)/q*.5,ny=(c+D)/q*.5,v=pos.length/3;pos.push(x+a,y+c,z,x+A,y+D,z,x+A*.72,y+D*.72,z+d,x+a*.72,y+c*.72,z+d);for(let w=0;w<4;w++)nor.push(nx*.9,ny*.9,.42);idx.push(v,v+1,v+2,v,v+2,v+3)}
   const v=pos.length/3;for(const [a,c] of o){pos.push(x+a*.72,y+c*.72,z+d);nor.push(.1*(noise(i,j,1)-.5),.1*(noise(i,j,2)-.5),1)}idx.push(v,v+1,v+2,v,v+2,v+3)}k.raw(tufa,pos,nor,idx)},p=>{const a=.70+.55*noise(Math.floor(p[0]*13.8),Math.floor(p[1]*13.8),3);return [a,a*.98,a*.94]})
 // The tablet of the pope who had it mended. One can still read that he was proud of it.
 aged(k,()=>{stone(k,trav,-.60,6.72,deep+.02,1.55,1.02,.12,{b:.02,j:.01,seg:.3});if(!k.low){for(const [y,h,w] of [[7.25,.09,1.75],[6.19,.09,1.75]])stone(k,trav,-.60,y,deep+.05,w,h,.20,{b:.02});for(let i=0;i<4;i++){let x=-1.22+.05*(i%2);while(x<0-.06*(i===3?6:0)){const w=.025+.045*noise(x*31,i,1);if(noise(x*9,i,3)>.22)k.box(M('soil',0x5a4630,{wear:0}),x+w/2,7.05-i*.21,deep+.083,w,.105,.006,{b:0});x+=w+.022}}}},weathered({soot:.8,moss:.15,foot:0}))
 // Ivy from the left end over the top, capers in every crack, green with white flowers.
 climbing(g,'ivy',620,.30,(a,b)=>{const x=-6.75+3.4*a**1.3,y=9.2-7.6*b**1.25,s=noise(a*9,b*3,2)<.42?-1:1;if(noise(x*1.1,y*.8,5)<.30+.34*a+.16*b||x>-4.75&&y<crown(arches[0])(x)+.1)return;return a<.10?{p:[-6.74,y,(b*7%1-.5)*1.6],n:[-1,.1,0]}:{p:[x,min(y,ruin(x)+.05),s*(deep+.05)],n:[0,.2,s]}},[0xffffff,0xd0e0b0,0xc0cc90].map(C))
 climbing(g,'ivy',150,.30,()=>{const x=-6.6+4.6*r()*r();return {p:[x,ruin(x)+.03,(r()-.5)*1.5],n:[0,1,.1]}});if(!k.low)limb(k,M('bark',0x8a7a66,{wear:0}),[[-6.35,0,deep+.10],[-6.2,2.2,deep+.08],[-6.45,4.6,deep+.07],[-5.9,7.4,deep+.06]],.07,.02,6,{roots:.6})
 for(const [x,y,s,q] of [[.0,5.9,1,.8],[3.0,7.9,1,1],[4.6,3.4,1,.8],[5.0,6.7,1,.9],[-2.4,8.7,1,.8],[2.0,8.5,-1,1],[-1.2,4.4,-1,.8],[4.3,5.2,-1,.9]])for(let i=0,n=k.low?5:17;i<n;i++){const a=(r()-.5)*2.2,h=r();l.card(i%4?'vine':'ivy',x+a*.32*q,y+.16-.55*h*q,s*(deep+.06+.24*(1-h)*q),.30*q,.30*q,{yaw:(s>0?0:PI)+a*.6,pitch:-.35,roll:(r()-.5)*1.4,tint:C(0xe2f0c0),sway:.25,ao:.6+.4*r(),n:[a*.3,.5,s*.8]});if(!k.low&&i%4===1)l.card('floretA',x+a*.30*q,y+.1-.4*h*q,s*(deep+.20+.18*(1-h)),.062,.062,{yaw:s>0?0:PI,bloom:true,tint:C(0xf6eef4),n:[0,.5,s*.8]})}
 // Along the foot what a flock leaves: hard grass, thistles, daisies.
 const straw=C(0xe8dca8);for(const s of [1,-1])tuftsAlong(g,'dune',k.low?10:34,t=>[-6.8+13.4*t,s*(1.12+.45*noise(t*17,s,1))],.46,.46,{tint:straw,gap:.42});tuftsAlong(g,'grass',k.low?10:40,t=>[-6.8+13.6*t,1.0+.7*noise(t*23,2,2)],.40,.34,{gap:.32});tuftsAlong(g,'daisies',k.low?5:20,t=>[-6.4+12.8*t,1.3+.6*noise(t*9,2,9)],.24,.24,{gap:.5});fallen(g,'pineT',26,i=>[-6+7*r(),.0,(i%2?1:-1)*(1.2+1.1*r())],.20,[C(0xc08a50)])
 // Somebody sleeps on the warm block. She was here before the show and does not intend to move.
 if(!k.low)k.in(2.02,.50,1.62,()=>{const f=M('stone',0xb07a48,{rough:.95,wear:0}),w=M('stone',0xe0d2be,{rough:.95,wear:0});k.ball(f,0,.09,0,[.20,.10,.115],12);k.ball(f,-.10,.10,.02,[.11,.095,.10],10);k.ball(f,.185,.095,.075,[.062,.052,.055],10);k.ball(w,.225,.08,.095,[.028,.022,.026],7);for(const s of [-1,1])k.turn(f,[[.028,0],[.0,.062]],.18+s*.026,.135,.065-s*.014,{n:5});k.bar(f,Array.from({length:9},(_,i)=>{const a=2.6+i*.36;return [.22*cos(a),.13*sin(a)] as P2}),0,.034,0);k.in(-.05,.03,.115,()=>k.bar(f,[[-.16,0],[-.02,.01],[.12,-.005],[.20,.01]],0,.036,0))},{ry:.3})
}
// ---- the fountain
// The head: a net of points for brow, muzzle and the open mouth, and three rings of locks round it.
const mask=(k:Craft,m:Mat,x:number,y:number,z:number,s:number)=>{
 const b=(a:number,c:number,u:number,v:number,p:number,q:number)=>exp(-(((a-u)/p)**2)-(((c-v)/q)**2)),H=(a:number,c:number)=>{const r=hypot(a*1.04,c),q=abs(a);return .46*sqrt(max(0,1-r*r*.97))+.34*b(q,c,.15,-.24,.20,.15)+.17*b(q,c,0,.10,.15,.40)+.16*b(q,c,0,-.06,.17,.075)-.12*b(q,c,.10,-.115,.04,.03)-.07*b(q,c,0,-.27,.022,.13)-.20*b(q,c,.35,.165,.13,.075)+.13*b(q,c,.345,.165,.075,.045)+.19*b(q,c,.36,.31+.10*(q-.36),.22,.06)-.10*b(q,c,0,.45,.04,.16)+.07*b(q,c,.17,.50,.10,.16)+.12*b(q,c,.62,-.06,.16,.20)-.50*b(q,c,0,-.50,.25,.095)+.10*b(q,c,.33,-.44,.06,.14)+.24*b(q,c,0,-.76,.24,.11)}
 const n=k.low?9:48,f=.68*s;k.in(x,y,z+.03,()=>{
  k.skin(m,n,n,(u,v)=>{const a=(u-.5)*2,c=(v-.5)*2,r=max(abs(a),abs(c))/max(1e-4,hypot(a,c)),A=a*r,B=c*r;return [A*f*.94,B*f,H(A,B)*f]},{t:.001,back:false})
  for(const [R,c,L,w,h,o] of k.low?[[.60,11,.36,.15,.10,0]]:[[.66,17,.34,.125,.02,0],[.60,15,.30,.12,.11,.5],[.54,13,.20,.10,.20,0]])for(let i=0;i<c;i++){
   const a=PI/2+(i+o)*2*PI/c,l=L*(.88+.24*noise(i*1.7,R*7,3)),e=(cos(a)>=0?-1:1)*.42;for(const q of k.low?[0]:[-.5,.5])limb(k,m,[0,.25,.5,.75,1].map(t=>{const d=(R+l*t*(q>0?1:.86))*s,g=a+e*t*t*1.1+q*w*1.1*(1-.6*t);return [d*cos(g),d*sin(g)*1.02,(h+.09*sin(PI*min(1,t*1.1))-.05*t)*s] as P3}),w*s*(k.low?1:.72),w*s*.22,k.low?4:7)}
  if(!k.low)for(const e of [-1,1])k.ball(m,e*.47*s,.50*s,.22*s,[.085*s,.10*s,.06*s],10)
 })
}
const pour=(k:Craft,a:P3,v:P3,t:number,w:number,n=13)=>limb(k,M('glaze',0xbccccb,{rough:.03,wear:0}),Array.from({length:k.low?4:n},(_,i)=>{const q=t*i/((k.low?4:n)-1);return [a[0]+v[0]*q+.006*sin(q*40),a[1]+v[1]*q-4.9*q*q,a[2]+v[2]*q] as P3}),w,w*.62,k.low?4:8)
const fountain=(g:G)=>{
 const {k,l,r}=g;fine(g);const Z=-1.05,F=Z+.42,warm=M('travertine',0xd8c49c,{wear:.5,rough:.86}),grey=M('travertine',0xc2b697,{wear:.6,rough:.9}),wet=M('glaze',0x24423a,{rough:.03,wear:0}),lay=[warm,grey,warm,M('travertine',0xccb98e,{wear:.55,rough:.88})]
 const tone=(p:P3,n:P3):P3=>{const t=weathered({moss:.55,soot:.70,ochre:.25,foot:1.1})(p,n),w=exp(-((p[0]/.42)**2)-((p[2]-F)/.8)**2)*step(2.05,1.5,p[1])*(.5+.7*noise(p[0]*9,p[1]*1.4,3)),lime=step(.45,.75,noise(p[0]*7,p[1]*.8,p[2]*7));const u=p[0]/.33,v=(p[1]-1.80)/.34,pit=clip(1.1*exp(-((u/.24)**2)-(((v+.50)/.09)**2))+.55*exp(-(((abs(u)-.35)/.12)**2)-(((v-.16)/.055)**2))+.6*step(.17,.04,p[2]-F)*step(.9,1.05,hypot(u,v))*step(1.75,1.5,hypot(u,v)))*step(F-.1,F+.04,p[2])*step(1.8,1.5,hypot(u,v));return blend(blend(blend(t,[.26,.38,.15],clip(w)*.95),[1.25,1.22,1.12],.45*clip(w)*lime),[.20,.18,.14],pit)}
 aged(k,()=>{
  // Six courses, no two blocks of one length, and the niche for the head.
  for(let j=0;j<6;j++){const y=.42*j,h=.42,edges=[-1.72,-1.0+.22*(j%2)+.1*noise(j,1,1),-.24+.3*noise(j,2,2),.62-.25*(j%2)+.1*noise(j,3,3),1.24+.12*noise(j,4,1),1.72];for(let i=0;i<5;i++)stone(k,lay[(i*2+j)%4],(edges[i]+edges[i+1])/2,y+h/2,Z,edges[i+1]-edges[i]-.008,h-.006,.80,{b:.012,j:.008,seg:k.low?undefined:.22,seed:i+j*7})}
  for(const s of [-1,1]){stone(k,warm,s*1.52,.16,F+.05,.62,.34,.34,{b:.02,seg:k.low?undefined:.25});for(let j=0;j<3;j++)stone(k,lay[(j+(s>0?1:0))%4],s*1.52,.33+.34+j*.62,F+.03,.46,.615,.22,{b:.012,j:.008,seg:k.low?undefined:.22});stone(k,warm,s*1.52,2.26,F+.05,.58,.12,.30,{b:.02})}
  for(const [y,h,w,d] of [[2.60,.16,3.62,1.0],[2.76,.18,3.50,.92],[2.92,.15,3.86,1.18],[3.02,.07,3.98,1.28]])for(let i=0;i<2;i++)stone(k,i?warm:grey,(i-.5)*w/2+(i?.0:.0),y,Z+.04,w/2-.008,h,d,{b:.03,j:.01,seg:k.low?undefined:.3})
  // The gable was open in the middle from the beginning. The left scroll broke off in the frost of 1956.
  k.cut(warm,[[.55,3.06],[1.92,3.06],[1.92,3.14],[1.55,3.22],[1.15,3.38],[.85,3.62],[.72,3.86],[.52,3.92],[.40,3.80],[.44,3.66],[.56,3.62]],Z+.10,.62,{b:.03});k.in(.56,3.79,Z+.10,()=>k.turn(warm,[[0,-.36],[.10,-.36],[.10,.36],[0,.36]],0,0,0,{n:14,rx:PI/2}));k.cut(warm,[[-1.92,3.06],[-.98,3.06],[-1.02,3.36],[-1.16,3.33],[-1.28,3.40],[-1.55,3.22],[-1.92,3.14]],Z+.10,.62,{b:.03});stone(k,grey,0,3.22,Z+.02,.46,.34,.46,{b:.03,j:.01,seg:.2});k.turn(warm,[[.13,3.38],[.09,3.45],[.12,3.50],[.25,3.60],[.30,3.76],[.27,3.92],[.15,4.04],[.17,4.09],[.09,4.13],[0,4.20]],0,0,Z+.02,{n:k.low?10:24})
  k.turn(grey,[[.62,-.06],[.66,.0],[.60,.05],[.52,.03]],0,1.80,F+.02,{n:k.low?12:34,rx:PI/2});mask(k,warm,0,1.80,F+.02,.50)
  // A Roman coffin catches the water. The waves on its side are what they always carved when nobody had ordered anything.
  const y0=.44,W=2.05,D=.86,zc=F+.62;for(const s of [-1,1])stone(k,grey,s*.72,.22,zc,.34,.44,.70,{b:.03,j:.012,seg:k.low?undefined:.2});stone(k,warm,0,y0+.10,zc,W-.06,.20,D-.04,{b:.05,j:.01,seg:k.low?undefined:.24});for(const s of [-1,1]){stone(k,warm,0,y0+.42,zc+s*(D/2-.07),W,.60,.14,{b:.035,j:.014,seg:k.low?undefined:.16});stone(k,warm,s*(W/2-.07),y0+.42,zc,.14,.60,D-.1,{b:.035,j:.014,seg:k.low?undefined:.2})}
  if(!k.low)for(const s of [-1,1])for(let i=0;i<11;i++)k.bar(warm,Array.from({length:8},(_,j)=>{const t=j/7;return [s*(.10+i*.078+.045*sin(PI*(2*t-1))),y0+.20+.42*t] as P2}),zc+D/2+.002,.030,.030)
  // The lower bowl is only a kerb, rubbed round by buckets.
  for(let i=0,n=k.low?9:15;i<n;i++){const a=-1.72+3.44*(i+.5)/n;stone(k,lay[i%4],2.16*sin(a)*1.05,.15,zc-.18+1.62*cos(a),2.16*3.44/n*.98,.32,.30,{ry:a,b:.05,j:.018,seg:k.low?undefined:.2})}
  stone(k,grey,2.62,.24,F+.72,.55,.48,.52,{b:.06,j:.03,ry:.3,seg:.2})
 },tone)
 const zc=F+.62;k.skin(wet,k.low?3:10,k.low?2:5,(u,v)=>[(u-.5)*1.80,1.02,zc-(v-.5)*.60],{t:.001,back:false});k.skin(wet,k.low?8:20,2,(u,v)=>{const a=-1.7+3.4*u;return [2.08*sin(a)*v*1.02,.19,zc-.18+1.5*cos(a)*v]},{t:.001,back:false})
 // Out of the mouth, over the lip where it is lowest, and what splashes.
 pour(k,[0,1.635,F+.10],[0,.15,1.25],.36,.030);for(const [x,w] of [[-.34,.05],[-.27,.03],[.41,.045]])k.skin(M('glaze',0xb4c4c2,{rough:.03,wear:0}),k.low?2:5,k.low?3:8,(u,v)=>{const t=.36*(1-v);return [x+(u-.5)*w*(1.6-.5*v)+.01*sin(v*9),1.04-4.9*t*t*1.22-.02,zc+.44+.20*t+.012*sin(u*7+v*5)]},{t:.004})
 if(!k.low){const foam=M('glaze',0xe9f0ec,{rough:.35,wear:0});for(let i=0;i<34;i++){const c=i<14?[0,1.03,F+.56]:i<26?[-.31,.20,zc+.52]:[.41,.20,zc+.52],a=r()*6.3,q=.15*r()**.6;k.ball(foam,c[0]+q*cos(a),c[1]+.02*r(),c[2]+q*sin(a),[.018+.02*r(),.008,.018+.016*r()],5)}
  k.rod(iron(0x4a4a44,{rough:.7}),[0,1.63,F+.02],[0,1.63,F+.16],.036,.034,9);for(let i=0;i<7;i++)k.ball(M('brass',0xb07a40,{metal:.8,rough:.4}),-1.2+2.3*noise(i*3,1,1),.195,zc+.62+.5*r(),[.016,.004,.016],6)}
 // Maidenhair where it drips, oleander over the shoulders of the wall, and its flowers on the water.
 tuftsAlong(g,'fern',k.low?5:16,t=>[(t-.5)*1.9,F+.10+.05*r(),.9+.16*sin(t*9)],.24,.22,{gap:.35});tuftsAlong(g,'fern',k.low?5:15,t=>{const a=-1.8+3.6*t;return [2.45*sin(a),zc-.18+1.80*cos(a)]},.36,.30,{gap:.35});tuftsAlong(g,'grass',k.low?5:18,t=>{const a=-1.9+3.8*t;return [2.52*sin(a),zc-.18+1.86*cos(a)]},.32,.28,{gap:.4});climbing(g,'ivy',90,.22,(a,b)=>{const x=-1.75+1.0*a;return noise(x*3,b*4,3)<.4?undefined:{p:[x,3.35-2.0*b*(1-a),F+.12],n:[0,.2,1]}})
 for(const [i,[x,z,h,q]] of ([[-2.55,-1.45,2.7,.85],[2.5,-1.5,3.0,.9],[-1.0,-2.15,3.2,.85],[1.0,-2.2,3.4,.9]] as const).entries()){for(let j=0;j<4;j++){const a=j*1.7+i,e=.45*q;limb(k,M('bark',0x8c8068,{wear:.05}),[[x+.1*cos(a),0,z+.1*sin(a)],[x+e*.7*cos(a),h*.42,z+e*.7*sin(a)],[x+e*1.4*cos(a),h*.72,z+e*1.4*sin(a)]],.04,.015,4)}
  for(let j=0;j<3;j++){const a=j*2.1+i,c:P3=[x+.32*q*cos(a),h*(.52+.14*j),z+.32*q*sin(a)];k.ball(M('hedge',0x24381a,{wear:0,rough:1}),...c,[q*.44,h*.20,q*.44],7);l.dome('oleander',c,[q*.68,h*.27,q*.68],k.low?26:60,.40,{from:-.45,shade:.4});l.dome('oleanders',[c[0],c[1]+.05,c[2]],[q*.74,h*.30,q*.74],k.low?18:44,.30,{from:-.35,bloom:true,tints:i%2?[C(0xe88aa0),C(0xf0a8b4)]:[C(0xf4ece4),C(0xf0d8d4)],shade:.6})}}
 fallen(g,'floretA',46,i=>{const a=(r()-.5)*3.4,q=i%3?2.0*r()**.6:2.5+.5*r();return [q*sin(a),i%3?.195:.0,zc-.18+q*.74*cos(a)]},.07,[C(0xe88aa0),C(0xf2dcd8)],true)
}
export const rome:readonly Isle[]=[
 {name:'The aqueduct',feet:[[-5.3,0,2.15,10],[-2.9,.2,1.95,10],[-3.0,-.75,2.1,12],[-.6,0,1.95,10],[1.9,.1,1.95,9],[4.5,0,1.9,8],[6.0,0,1.9,7]],build:manned(aqueduct,[3.05,1.55,-.5,8]),grown:[[-3.05,-1.95,15.5,13.5,'stone1']]},
 {name:'The lion',feet:[[0,.1,2.75,5],[2.3,.2,.85,1],[-2.2,-1.5,1.7,4],[2.15,-1.5,1.65,4],[0,-2.1,1.85,12]],build:fountain,grown:[[.05,-3.0,12.5,2.9,'cypress1'],[-1.75,-2.75,10.5,2.5,'cypress0']]}
]
