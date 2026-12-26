// Athens. What is left of a small temple: three Doric columns that still carry something, a fourth
// that lay down one night in an earthquake, drum behind drum, and an olive older than the road.
// And the chapel of Saint George, who rides too: it stood here first, the ring was built round it.
import {gilt,iron,lamp,M,painted,type Craft,type P2,type P3} from './fences-craft'
import {pot,type G} from './planters'
import {limb} from './planters-trees'
import {aged,blend,C,climbing,clip,facade,fallen,fine,noise,over,paving,rough,soffit,step,stone,strap,tuftsAlong,weathered} from './isles-a-kit'
import type {Isle} from './isle'
import {manned} from './ring-life'
const {PI,sin,cos,abs,max,min,hypot}=Math
const honey=M('marble',0xd2b88e,{rough:.78,wear:.35}),fresh=M('marble',0xe2d6bd,{rough:.62,wear:.1}),lime=M('plaster',0xf3f0e6,{rough:.85,wear:.45}),blue=painted(0x1560a8,{wear:.85,rough:.55})
// One drum of a column with its twenty flutes. Where two drums met, the edges have burst.
const drum=(k:Craft,r0:number,r1:number,h:number,seed:number,m=honey)=>{
 const n=k.low?20:60,v=k.low?1:max(3,Math.round(h/.24)),skin=(u:number,w:number):P3=>{
  const t=-u*2*PI,y=w*h,f=(u*20)%1,edge=min(y,h-y),q=noise(cos(t)*2.4+seed,y*1.9,sin(t)*2.4+seed*3),chip=m===fresh?0:.085*step(.60,.86,q)+.05*step(.22,.0,edge)*step(.44,.72,noise(cos(t)*5+seed,y*3,sin(t)*5)),R=r0+(r1-r0)*w-.050*sin(PI*f)**.8*(k.low?0:1)*(1-step(.02,.07,chip)*.85)-chip-(edge<.012?.014:0)
  return [R*cos(t),y,R*sin(t)]}
 k.skin(m,n,v,skin,{t:.001,back:false,scale:[4,h],shade:(u)=>k.low?1:.70+.30*(1-sin(PI*((u*20)%1)))})
}
const lid=(k:Craft,r:number,y:number,m=honey,up=true)=>k.turn(m,up?[[r,y],[r*.2,y+.004],[0,y+.004]]:[[0,y],[r*.2,y],[r,y+.004]],0,0,0,{n:22})
const head=(k:Craft,r:number,y:number,o=honey)=>{k.turn(o,[[r,y],[r*1.03,y+.05],[r*1.05,y+.07],[r*1.03,y+.09],[r*1.22,y+.20],[r*1.44,y+.33],[r*1.47,y+.40],[r*1.40,y+.43]],0,0,0,{n:k.low?12:30});stone(k,o,0,y+.56,0,r*3.02,.27,r*3.02,{b:.02,j:.018,seg:k.low?undefined:.3})}
const patina=(p:P3,n:P3):P3=>{const t=weathered({moss:.10,soot:.62,ochre:.75,foot:.6})(p,n),wash=step(.45,.75,noise(p[0]*3,p[1]*.4,p[2]*3+9))*clip(n[2]*.5+.5);return blend(t,[1.16,1.14,1.12],.42*wash)}
const S=.93,top=.47,foot=.60,shaft=4.95
const temple=(g:G)=>{
 const {k,l,r}=g;fine(g)
 // Three steps, and rain has made spoons of them.
 aged(k,()=>{for(let j=0;j<3;j++){const w=7.5-j*.62,d=3.35-j*.62,h=S/3,n=5+(j===1?1:0);for(let i=0;i<n;i++){const x=2.85+(i-(n-1)/2)*w/n;for(const s of [-1,1])stone(k,honey,x+.01*(r()-.5),h*(j+.5)-.012*r(),-.42+s*d/4,w/n-.014,h-.004,d/2-.008,{b:.035,j:.022,seg:k.low?undefined:.42,rz:.012*(r()-.5),ry:.01*(r()-.5)})}}
  stone(k,honey,-1.15,.17,1.25,1.1,.30,.62,{ry:.5,rz:.10,b:.05,j:.05,seg:.3})},patina)
 const at=[.38,2.82,5.28]
 aged(k,()=>at.forEach((x,i)=>k.in(x,S,-.42,()=>{const cuts=[[0,.22,.41,.62,.83,1],[0,.19,.42,.60,.80,1],[0,.24,.44,.63,.82,1]][i],R=(t:number)=>foot-(foot-top)*t**1.25
   for(let d=0;d<5;d++){const a=cuts[d],b=cuts[d+1];k.in(.016*sin(i*5+d*3),a*shaft,.014*cos(i*3+d*4),()=>drum(k,R(a),R(b),(b-a)*shaft-.004,i*7+d*3+1,i===1&&d===2?fresh:honey),{ry:.05*sin(d*7+i)})}
   k.turn(honey,[[foot-.13,0],[top-.10,shaft+.1]],0,0,0,{n:12});k.in(0,0,0,()=>head(k,top,shaft-.012),{ry:.02*(i-1)})},{ry:i*.05})),patina)
 // Two stones still lie across, one has lost a third, and on it stands a block of the frieze with its three bars.
 const Y=S+shaft+.70;aged(k,()=>{
  stone(k,honey,at[1]+(at[2]-at[1])/2+.02,Y+.43,-.42,2.52,.84,1.02,{b:.03,j:.03,seg:.24});stone(k,honey,at[1]-.82,Y+.41,-.42,1.60,.80,.98,{b:.05,j:.10,seg:.22,rz:-.012});stone(k,honey,at[1]+1.22,Y+.90,.12,2.50,.09,.12,{b:.02})
  stone(k,honey,at[2]-.15,Y+1.33,-.40,.92,.80,.92,{b:.04,j:.05,seg:.26,ry:.03});if(!k.low)for(const u of [-.25,0,.25])k.box(honey,at[2]-.15+u,Y+1.32,.08,.15,.66,.07,{b:.02,ry:.03});stone(k,honey,at[2]-1.15,Y+1.16,-.45,.95,.42,.8,{b:.06,j:.10,seg:.24,rz:.05,ry:-.10})
 },patina)
 // The fourth one, as it fell.
 aged(k,()=>{for(let i=0;i<5;i++){const t=i/4,R=.60-.10*t,x=-1.95-3.55*t-.10*sin(i*3),z=1.35+.55*t+.12*sin(i*5);k.in(x,R*.93-.06*(i%2),z,()=>{k.in(0,-.36,0,()=>{drum(k,R,R-.02,.74,31+i*5);lid(k,R-.015,.735);lid(k,R-.015,.0,honey,false);k.box(M('soil',0x241c14,{wear:0}),0,.742,0,.10,.004,.10)})},{ry:.18+.10*sin(i*4),rz:PI/2-.30-.16*sin(i*2.3)})}
  // Its capital rolled furthest and lies on its face.
  k.in(-.62,.70,2.42,()=>head(k,.45,0),{rz:PI-.13,ry:.7})
  for(const [x,z,w,h,a] of [[-2.9,2.75,.62,.34,.4],[-5.95,.75,.5,.3,1.1],[1.4,2.35,.44,.22,.2],[6.55,1.45,.52,.36,.9]])stone(k,honey,x,h*.36,z,w,h,w*.8,{ry:a,rz:.14,j:.09,b:.06,seg:.2})
 },(p,n)=>{const t=patina(p,n);return blend(t,over(0xd2b88e,0x6f6a4e),.5*step(.62,.05,p[1])*step(.35,.6,noise(p[0]*3,p[1]*3,p[2]*3)))})
 // The olive: hollow, split in two and twisted by four hundred winters. The crown is a tree of the country.
 const O:P3=[-4.75,0,-1.45],bark=M('bark',0x8e8576,{wear:.1,rough:.95});k.in(...O,()=>{
  k.skin(bark,k.low?13:46,k.low?5:20,(u,v)=>{const t=-u*2*PI,y=v*2.15,w=t+y*.62,flare=.44+.62*Math.exp(-y*2.6)*(1+.45*sin(w*4+1)),knot=.16*sin(w*3)+.07*sin(w*8-y*2)+.05*sin(w*15+y*4),hole=step(.75,.15,abs(((w+1.35)%(2*PI)+3*PI)%(2*PI)-PI))*step(2.0,1.45,y)*step(-.05,.2,y),R=max(.10,flare*(1+knot)*(1-.18*v)*(1-.74*hole));return [R*cos(t)+.10*y*.5,y,R*sin(t)]},{t:.001,back:false,scale:[4,2.6],shade:(u,v)=>{const w=-u*2*PI+v*2.15*.62;return (.72+.28*sin(w*8-v*4.3))*(1-.82*step(.72,.25,abs(((w+1.35)%(2*PI)+3*PI)%(2*PI)-PI))*step(.95,.65,v))}})
  for(const [a,b,c] of [[[.2,1.9,.0],[.75,2.9,.2],[1.2,3.7,.5]],[[.0,1.95,.1],[-.65,2.7,.4],[-1.1,3.6,.7]],[[.1,1.9,-.1],[.1,2.8,-.6],[-.2,3.7,-1.0]]] as P3[][])limb(k,bark,[a,b,c],.27,.09,k.low?5:9,{dark:.35})
  stone(k,honey,.95,.16,.55,.5,.32,.42,{ry:.6,j:.06,b:.06})})
 // Nobody mows between marble: poppies, wild oats, and thyme in every joint.
 const oat=C(0xf0dca0),red=[0xd2261a,0xb81c14,0xe03a22].map(C),near=(x0:number,x1:number,z0:number,z1:number)=>(t:number):[number,number]=>[x0+(x1-x0)*t,z0+(z1-z0)*noise(t*13,3,x0)]
 tuftsAlong(g,'dune',k.low?16:50,near(-6.4,6.9,1.35,2.5),.44,.46,{tint:oat,gap:.42});tuftsAlong(g,'grass',k.low?10:34,near(-6.6,6.6,-2.7,-1.95),.42,.34,{gap:.3});tuftsAlong(g,'dune',k.low?6:18,near(-6.7,-1.2,-.6,.9),.5,.5,{tint:oat,gap:.35})
 for(let i=0,n=k.low?22:85;i<n;i++){const t=i/n,x=-6.2+12.8*((i*.618)%1),z=(i%4?1.55+1.15*r():-2.6+.7*r())+.0*t;if(hypot(max(0,abs(x)-4),z)>3.3)continue;const h=.30+.20*r();l.card('poppies',x,h*.72,z,.20,.24,{yaw:r()*6.3,bloom:true,tint:red[i%3],sway:.8,pitch:-.3*r()});l.card('grass',x,.0,z,.22,h,{yaw:r()*6.3,sway:.5})}
 // In honour of the week a cloth in the blue of the sea hangs between two columns, with a border of leaf gold.
 const cx=(at[0]+at[1])/2-.12,W=1.36,H=4.1,y0=5.75,z=-.30,sea=M('canvas',0x0c4f9e,{rough:.85,wear:.12,glow:.05}),gold=M('canvas',0xe0a83a,{rough:.5,wear:.05,glow:.10}),fall=(u:number,v:number,o=0):P3=>[cx+(u-.5)*W*(1-.04*v),y0-H*v-.05*sin(PI*u)*(1-v),z+(.10*sin(v*4.2+u*2.4)+.045*sin(u*13+v*2))*(.25+v)+o]
 strap(k,M('canvas',0xc9b48a),[[at[0],y0+.06,-.42],[cx-W/2,y0,z],[cx+W/2,y0,z],[at[1],y0+.02,-.42]],.014,5)
 k.skin(sea,k.low?6:18,k.low?6:16,(u,v)=>fall(u,1-v),{t:.012});for(const s of [1,-1]){for(const [a,b,c,d] of [[.06,.10,.03,.97],[.90,.94,.03,.97],[.06,.94,.03,.045],[.06,.94,.955,.97]])k.skin(gold,b-a>.3?12:1,d-c>.3?16:1,(u,v)=>fall(a+(b-a)*(s>0?u:1-u),d+(c-d)*v,s*.012),{t:.001,back:false})
  if(!k.low)for(let i=0;i<22;i++){const b=i/22*2*PI,q=.30,w=(e:number,f:number):P3=>{const a=b+(e-.5)*.34,R=q+(f-.5)*.12*(1-abs(e*2-1))+(i%2?.05:-.05)*e;return fall(.5+R*sin(a)/W,.33-R*cos(a)/H,s*.014)};k.skin(gold,3,2,(u,v)=>w(s>0?u:1-u,v),{t:.001,back:false})}}
 k.rod(M('wood',0x8a6a44),fall(-.03,1),fall(1.03,1),.028,.028,8)
}
// ---- the chapel
const chapel=(g:G)=>{
 const {k,l,r}=g;fine(g);const w=2.7,d=3.0,h=2.55,Z=-.45,f=Z+d/2,bend=(x:number,y:number)=>f+.035*(noise(x*1.1+4,y*1.1,2)-.5)+.02*(noise(x*4,y*4,8)-.5)
 const white=(p:P3,n:P3):P3=>{const t=rough(p[0]*1.4,p[1]*1.2,p[2]*1.4),drip=step(.56,.8,noise(p[0]*6+n[0]*3,p[1]*.4,p[2]*6)),k_=.93+.12*t;return blend(blend([k_,k_,k_],[.72,.66,.54],.55*step(.55,.0,p[1])*(.4+t)),[.66,.65,.62],.40*drip*(1-max(0,n[1]))*step(.5,2.2,p[1]))}
 aged(k,()=>{
  // Front with its bell arch, in one skin of forty coats of lime.
  const arch=(x:number)=>abs(x)<.31?3.62+.0*x:0,crown=(x:number)=>{const a=abs(x);return a<.66?4.62+.30*Math.sqrt(max(0,1-(a/.66)**2)):a<.92?3.28+.95*max(0,1-(a-.66)/.26)**2:h+.30},door=(x:number)=>abs(x)<.47?1.62+.43*Math.sqrt(max(0,1-(x/.47)**2)):0
  const part=(x0:number,x1:number,low:(x:number)=>number,high:(x:number)=>number)=>facade(k,1,{x0,x1,low,high,z:bend,m:()=>lime,cell:.17})
  part(-w/2,-.47,()=>0,crown);part(.47,w/2,()=>0,crown);part(-.47,.47,x=>door(min(.4699,max(-.4699,x))),x=>abs(x)<.31?3.45:crown(x));part(-.31,.31,x=>4.10+.31*Math.sqrt(max(0,1-(x/.31)**2)),crown);void arch
  const D=Array.from({length:13},(_,i)=>{const a=PI-PI*i/12;return [.47*cos(a),1.62+.43*sin(a)] as P2});soffit(k,lime,[[.47,0],...D.reverse(),[-.47,0]].reverse() as P2[],()=>f+.01,()=>f-.34);const B=Array.from({length:11},(_,i)=>{const a=PI*i/10;return [.31*cos(a),4.10+.31*sin(a)] as P2});soffit(k,lime,[[-.31,3.45],...[...B].reverse(),[.31,3.45]] as P2[],()=>f+.01,()=>f-.36);k.box(lime,0,3.44,f-.17,.62,.04,.36)
  // The back of the bell arch, and its outline.
  facade(k,-1,{x0:-w/2,x1:w/2,low:()=>h+.2,high:x=>abs(x)<.31?3.45:crown(x),z:()=>-(f-.35),m:()=>lime,cell:.2});facade(k,-1,{x0:-.31,x1:.31,low:x=>4.10+.31*Math.sqrt(max(0,1-(x/.31)**2)),high:crown,z:()=>-(f-.35),m:()=>lime,cell:.2})
  const rim=Array.from({length:41},(_,i)=>{const x=-w/2+w*i/40;return [x,crown(x)] as P2});soffit(k,lime,[...rim].reverse(),()=>f+.01,()=>f-.36,2)
  // The room behind it, a low drum and the dome.
  stone(k,lime,0,h/2,Z-.12,w-.02,h,d-.24,{b:.05,j:.05,seg:.30});stone(k,lime,0,h+.10,Z-.16,w+.12,.13,d-.05,{b:.05,j:.03,seg:.35});k.turn(lime,[[1.02,h+.15],[1.02,h+.56],[1.09,h+.58],[1.09,h+.66],[.98,h+.68]],0,0,Z-.35,{n:k.low?12:28})
  // A bench along the wall, soft at its edges like soap.
  stone(k,lime,1.02,.22,f+.22,.92,.44,.46,{b:.07,j:.03,seg:.16});stone(k,lime,-1.05,.20,f+.20,.80,.40,.42,{b:.07,j:.03,seg:.16})
 },white)
 aged(k,()=>k.turn(blue,Array.from({length:k.low?5:10},(_,i)=>{const a=PI/2*i/(k.low?4:9);return [1.0*cos(a)+(i?0:.03),h+.66+1.02*sin(a)] as P2}),0,0,Z-.35,{n:k.low?14:30}),(p,n)=>{const t=.86+.3*rough(p[0]*2.4,p[1]*2.4,p[2]*2.4);return blend([t,t,t],over(0x1560a8,0x7fa6c8),.5*step(.5,.78,noise(p[0]*5,p[1]*1.2,p[2]*5))*clip(n[1]+.3))})
 const iron_=iron(0x2a2c2e),Y=h+1.68;k.turn(gilt({rough:.4}),[[.05,Y-.02],[.09,Y+.05],[.05,Y+.13],[.02,Y+.16]],0,0,Z-.35,{n:10});k.rod(iron_,[0,Y+.1,Z-.35],[0,Y+.62,Z-.35],.016,.013,6);k.rod(iron_,[-.14,Y+.44,Z-.35],[.14,Y+.44,Z-.35],.013,.013,6)
 // The bell, green outside and bright where the clapper meets it, with its rope down to a hook beside the door.
 k.turn(M('brass',0x6d6a4a,{metal:.7,rough:.45}),[[.215,3.60],[.20,3.63],[.15,3.74],[.125,3.90],[.085,4.0],[.03,4.03],[.03,4.08]],0,0,f-.17,{n:18});k.box(M('oak',0x5a4632),0,4.11,f-.17,.60,.09,.10);k.ball(iron_,0,3.58,f-.17,.04,8);strap(k,M('canvas',0xb9a57e),[[.02,3.56,f-.16],[.36,3.40,f+.05],[.50,2.6,f+.055],[.56,1.55,f+.06]],.011,5)
 // Double door of blue boards. One wing stands open, a lamp burns before gold inside.
 k.box(M('soil',0x0d0b0a,{wear:0}),0,1.02,f-.182,1.0,2.04,.012,{b:0});k.box(M('brass',0xd8a23c,{rough:.35,metal:.6,glow:.32,wear:.3}),-.17,1.18,f-.168,.34,.48,.03);k.ball(M('canvas',0x6a1f1a,{glow:.05}),-.17,1.06,f-.150,[.105,.15,.014],10);k.ball(M('brass',0xb98428,{metal:.5,rough:.4,glow:.1}),-.17,1.265,f-.151,[.082,.082,.008],14);k.ball(M('canvas',0x7a4c2e,{glow:.08}),-.17,1.26,f-.146,[.040,.054,.012],8);k.ball(lamp(0xff8a30,2.4),-.02,1.04,f-.125,.035,8);k.rod(iron_,[-.02,1.6,f-.15],[-.02,1.06,f-.15],.004,.004,4)
 const wing=(s:number)=>{for(let i=0;i<4;i++){const u=.055+i*.108,H=1.60+.43*Math.sqrt(max(0,1-((.45-u)/.47)**2));k.box(blue,s*u,H/2+.02,0,.102,H-.03,.034,{b:.006})}for(const y of [.32,1.42])k.box(blue,s*.22,y,-.03,.40,.10,.03);if(!k.low)for(const y of [.32,1.42])k.box(iron_,s*.14,y,.021,.28,.035,.008)}
 k.in(.455,0,f-.14,()=>wing(-1));k.in(-.455,0,f-.10,()=>wing(1),{ry:-1.05});for(const s of [-1,1])k.box(blue,s*.50,.82,f+.02,.075,1.64,.06);k.ball(M('brass',0xb58a3c,{metal:.9,rough:.3}),.09,1.0,f-.10,.028,8)
 k.box(blue,1.0,1.62,f+.0,.36,.46,.08);k.box(M('glaze',0x18242c,{rough:.1}),1.0,1.62,f+.03,.26,.36,.04);k.box(blue,1.0,1.62,f+.055,.02,.36,.02);k.box(blue,1.0,1.62,f+.055,.26,.02,.02)
 // The threshold and the yard. Round every flag runs a line of lime, drawn again each Easter.
 aged(k,()=>{stone(k,honey,0,.06,f+.12,1.15,.16,.46,{b:.03,j:.02,seg:.2});k.turn(lime,[[3.12,-.02],[3.10,.028],[0,.03]],0,0,.35,{n:k.low?14:34,s:[1,1,.84]});paving(k,[M('stone',0x9d968a,{wear:.4}),M('stone',0xb0a48e,{wear:.4}),M('stone',0x8a8780,{wear:.4})],(x,z)=>hypot(x,(z-.35)/.84)<2.75&&z>-1.9,6.2,5.2,.046,.50,{gap:.075})},p=>{const t=.86+.3*rough(p[0]*1.7,p[1],p[2]*1.7);return [t,t,t*.98]})
 // Oil comes in tins, and an empty tin is a flower pot. A jar for the water, one that a potter made on Friday.
 const tins=[painted(0x1f62a8,{wear:.8}),painted(0xe0b23c,{wear:.8}),painted(0xf2efe4,{wear:.8})];for(const [i,[x,z,a]] of ([[-1.42,f+.52,.2],[-1.02,f+.60,-.3],[.66,f+.62,.1],[1.55,f+.16,.4]] as const).entries()){k.in(x,.05,z,()=>{k.box(tins[i%3],0,.15,0,.23,.30,.23,{b:.012});if(!k.low){k.box(tins[(i+1)%3],0,.15,.117,.15,.18,.004);k.turn(tins[(i+2)%3],[[.05,-.002],[.05,.004],[0,.004]],0,.15,.119,{n:12,rx:PI/2})}},{ry:a});if(i%2)l.dome('geranium',[x,.42,z],[.17,.16,.17],22,.13,{});else l.dome('box',[x,.46,z],[.18,.17,.18],30,.12,{tint:C(0xd4f0a8)});if(i%2)l.dome('geraniums',[x,.46,z],[.18,.17,.18],11,.12,{bloom:true,tint:C(0xc8201c)})}
 const clay=M('clay',0xb8764a,{wear:.4,rough:.85});k.turn(clay,[[.13,0],[.17,.04],[.33,.42],[.38,.72],[.33,.98],[.20,1.12],[.17,1.18],[.24,1.25],[.23,1.29],[.16,1.27]],-2.05,.03,f-.10,{n:24});k.in(-2.35,.17,f+.62,()=>k.turn(clay,[[.05,0],[.10,.06],[.19,.28],[.17,.46],[.08,.58],[.07,.68],[.11,.72],[.06,.70]],0,0,0,{n:18}),{rz:1.38,ry:.5});if(!k.low)for(const s of [-1,1])k.bar(clay,[[s*.33,.98],[s*.36,1.10],[s*.28,1.20],[s*.19,1.19]].map(([x,y])=>[x-2.05,y+.03] as P2),f-.10,.045,.05)
 // Bougainvillea: a trunk like an arm at the corner, and then everything is colour.
 limb(k,M('bark',0x8a7a68,{wear:.05}),[[1.62,0,f-.15],[1.52,.8,f-.02],[1.60,1.7,f+.0],[1.35,2.5,f+.02],[.95,2.95,f+.0]],.085,.03,7,{roots:.6})
 const on=(a:number,b:number):{p:P3,n:P3}|undefined=>{const t=b*1.12,u=a-.5,wide=.45+.85*sin(PI*clip(t*.8+.12)),x=1.40-.55*max(0,t-.55)+u*wide*1.5,y=1.15+2.0*t;if(noise(x*2.6,y*2.6,5)<.24+.25*max(0,abs(u)*2-.6))return;const o=.05+.24*r()*(1-abs(u)*1.4);return x>1.38?{p:[1.40+o,y,f-(x-1.38)*1.3+.05],n:[.9,.35,.3]}:{p:[x,y,f+.06+o],n:[.1,.35,.94]}}
 climbing(g,'vine',300,.27,on,[0xffffff,0xd0e0a0].map(C));for(let i=0,n=l.low?90:560;i<n;i++){const q=on(r(),r()**.8);if(!q)continue;const s=(l.low?.24:.115)*(.8+.5*r());l.card(i%3?'floretC':'bracts',q.p[0]+q.n[0]*(.06+.12*r())+.06*(r()-.5),q.p[1]+.05,q.p[2]+q.n[2]*(.06+.12*r()),s,s,{yaw:Math.atan2(q.n[0],q.n[2])+(r()-.5)*1.4,pitch:-.35+(r()-.5)*.9,roll:r()*6.3,bloom:true,tint:C([0xc2187c,0xd62a8e,0xa81468,0xe04aa0][i%4]),sway:.12,n:[q.n[0]*.8,.45,q.n[2]*.8],ao:.6+.4*r()})}
 fallen(g,'bracts',70,i=>{const a=r()*2*PI,q=.9*r()**.6;return [1.5+q*cos(a)*(i%3?1:2),.05,f+.55+q*.6*sin(a)]},.10,[0xc2187c,0xd62a8e,0xb06a8a].map(C),true)
 tuftsAlong(g,'dune',k.low?7:20,t=>{const a=2*PI*t;return [3.10*sin(a),.35+2.62*cos(a)]},.40,.38,{tint:C(0xf0dca0),gap:.45});tuftsAlong(g,'lavender',k.low?5:13,t=>[-2.4+4.8*t,-2.15],.42,.36,{gap:.2})
}
export const athens:readonly Isle[]=[
 {name:'The temple',feet:[[-4,0,3.4,6],[-1.5,0,3.5,8],[1,0,3.4,8],[4,0,3.4,8]],build:manned(temple,[3.55,1.18,.25,6,.02],[4.35,1.20,-.35,11,.02]),grown:[[-4.75,-1.45,6.8,5.6,'olive0']]},
 {name:'The chapel',out:true,feet:[[0,.35,3.1,5],[-2.5,1.4,.95,1],[2.4,-.3,1.1,3],[-1.75,-2.45,.85,10],[.2,-2.6,.85,10],[2.1,-2.4,.85,10]],build:chapel,grown:[[-1.85,-2.6,9.6,2.3,'cypress0'],[.25,-2.75,11,2.5,'cypress1'],[2.2,-2.5,8.7,2.2,'cypress0']]}
]
