// Cascais. A boat of the men who fished from the beach: oxen pulled her out of the surf, and the last
// pair retired before the grooms were born. She stands on her logs under the pine where the nets were mended.
// In the far half a wall of blue tiles with a bench before it, and a spring that still runs.
import {arc,iron,M,type Craft,type Mat,type P2,type P3} from './fences-craft'
import {pic} from './fences-paint'
import {crateSeat,line,rope} from './gate-things'
import type {Isle} from './isle'
import {facade,fallen,soffit,stone,tuftsAlong} from './isles-a-kit'
import {year} from './isles-b-ground'
import {coil,net} from './isles-c-kit'
import {aged,blend,C,clump,dice,fine,noise,rough,step} from './isles-d-kit'
import type {G} from './planters'
import {limb} from './planters-trees'
import {manned} from './ring-life'
const {PI,sin,cos,abs,min,max}=Math
const oak=M('oak',0x8a7358,{wear:.9}),old=M('wood',0x9b8a72,{wear:.8}),paint=(c:number,w=.8)=>M('paint',c,{rough:.62,wear:w})
// ---- the boat ----
// t runs from the stern (-1) to the bow (1). Both ends rise like a moon two days old.
const half=(t:number)=>1.12*max(0,1-abs(t)**2.7)**.72+.035,keel=(t:number)=>.40+(t>0?1.75*t**3.4:1.10*(-t)**3.2),rail=(t:number)=>1.42+(t>0?2.75*t**2.9:1.45*(-t)**2.7),X=(t:number,v:number)=>4.05*t+(t>0?.42:-.30)*v*abs(t)**4
const hull=(t:number,v:number,e:number,out=0):P3=>{const w=half(t),b=w*(min(1,v*3.4)**.75*.74+.26*v**.85),y=keel(t)+(rail(t)-keel(t))*(v<.28?v*.42:.1176+(v-.28)*1.2256);return [X(t,v),y-out*.25,e*(b+out)]}
const boat=(g:G)=>{
 const {k,l,r}=g;fine(g,.9);const n=k.low?11:34
 k.in(.15,-.02,.35,()=>{
  aged(k,()=>{
   for(const e of [1,-1])for(const [a,b,c,q] of [[0,.30,0x6b3a2c,3],[.30,.60,0x27588f,2],[.60,.655,0xe0b23c,1],[.655,.90,0xeae6d8,2],[.90,1,0x2f6b4c,1]] as const)k.skin(paint(c),n,k.low?1:q,(u,v)=>{const t=(e>0?u:1-u)*2-1,w=a+(b-a)*v;return hull(t,w,e,.006*((w*11)%1))},{t:.035,back:M('wood',0x7f9a94,{wear:.9}),scale:[4,.5]})
   // Rail and stems: ash, bare where ropes have run over it for thirty years.
   for(const e of [1,-1])limb(k,old,Array.from({length:n+1},(_,i)=>{const p=hull(i/n*2-1,1,e,.01);return [p[0],p[1]+.015,p[2]] as P3}),.045,.045,k.low?4:6)
   for(const s of [-1,1])limb(k,old,[0,.2,.45,.7,1,1.06].map(v=>{const p=hull(s,min(1,v),1);return [p[0]+s*.03+(v>1?s*.02:0),p[1]+(v>1?.34:0),0] as P3}),.075,s>0&&k.low?.05:.055,k.low?4:7);limb(k,old,Array.from({length:13},(_,i)=>{const t=i/6-1;return [X(t,0),keel(t)-.03,0] as P3}),.055,.055,k.low?4:5)
  },(p,m)=>{const [x,y,z]=p,a=rough(x*1.6,y*3,z*2),s=noise(x*5,y*.8,z*5),k=.84+.28*a,wash=step(.95,.35,y),f=blend([k,k,k],[1.30,1.22,1.10],.55*step(.58,.80,a*.6+.4*s)),dirt=step(.60,.86,s*.7+.35*wash);void m;return blend(f,[.52,.46,.40],dirt*.7)})
  // The eyes, so that she finds the way home. They have been painted again every spring, not always by the same hand.
  const patch=(m:Mat,t0:number,v0:number,rt:number,rv:number,e:number,out:number,q=k.low?8:18,lid=0)=>k.skin(m,q,1,(u,w)=>{const a=-u*2*PI*e,c=cos(a),s=sin(a);return hull(t0+rt*w*c,v0+rv*w*s*(1-lid*abs(c))+.02*lid*c*w,e,out)},{t:.001,back:false})
  for(const e of [1,-1]){patch(paint(0xf6f3e8,.4),.66,.775,.068,.105,e,.018,k.low?8:20,.55);patch(paint(0x1d5a9c,.4),.668,.775,.026,.075,e,.023);patch(paint(0x15181a,.3),.670,.775,.012,.036,e,.027);if(k.low)continue;patch(paint(0xf6f3e8,.1),.676,.80,.004,.012,e,.031,8)
   const brow:P3[]=Array.from({length:9},(_,i)=>{const u=i/8;return hull(.58+.16*u,.885+.035*sin(PI*u)-.05*u,e,.022)});limb(k,paint(0xa32c22,.6),brow,.014,.020,4)
   // A star and her number, as the harbour master wants it.
   patch(paint(0xe0b23c,.5),-.62,.77,.030,.075,e,.018,10,.5);const c=hull(.10,.79,e,.030);k.in(c[0],c[1]-.02,c[2],()=>year(k,paint(0x1c2f52,.7),'C 214 L',0,0,.0,.21,.16),{ry:e>0?0:PI,rx:.16})}
  // Thwarts, ribs, the well for the net.
  for(const t of [-.55,-.20,.16,.48]){const p=hull(t,.80,1);k.box(old,p[0],p[1],0,.24,.045,2*p[2]-.03,{b:.006})}if(!k.low)for(let i=0;i<11;i++){const t=-.78+i*.155;limb(k,old,Array.from({length:7},(_,j)=>{const v=j/6;const p=hull(t,.12+.86*v,1,-.045);return p}),.022,.018,4);limb(k,old,Array.from({length:7},(_,j)=>hull(t,.12+.86*j/6,-1,-.045)),.022,.018,4)}
  // Oars of four men, laid along her and too long for her.
  for(const [z,a,q] of [[.34,.03,0],[.50,-.02,.3],[-.42,.02,.1]] as const){const f=(x:number):P3=>[x+q,1.52+.030*x+.06*(x>2?1:0),z+a*x];k.rod(M('wood',0xb59a72,{wear:.7}),f(-3.1),f(2.2),.040,.030,k.low?4:7);k.in(...f(2.75),()=>k.box(paint(0xc9bfa2),0,0,0,1.15,.022,.17,{b:.008}),{rz:.03,ry:-a})}
  // The mast stands because the sail has to dry somewhere. Ochre and fish oil, one cloth is newer.
  const mt=X(-.02,0),yard=(u:number):P3=>[mt-2.05+4.15*u,2.55+3.55*u+.18*sin(PI*u),.10];k.rod(M('wood',0xa58a60,{wear:.5}),[mt,.55,0],[mt+.10,5.15,.0],.085,.055,k.low?5:9);limb(k,M('wood',0xa58a60,{wear:.4}),Array.from({length:7},(_,i)=>yard(i/6)),.050,.028,k.low?4:7)
  const foot=(u:number):P3=>[mt-2.0+3.55*u,2.40-.55*sin(PI*u*.9)+1.35*u,.42+.10*sin(u*9)],cloth=(u:number,v:number):P3=>{const a=yard(u*.97+.015),b=foot(u),w=v*(1-.0*u),s=sin(u*21+v*2.2)*.055*v+sin(u*8.5+1)*.13*v*(1-.25*v);return [a[0]+(b[0]-a[0])*w,a[1]+(b[1]-a[1])*w-.05,a[2]+(b[2]-a[2])*w+s]}
  aged(k,()=>{for(let i=0;i<5;i++)k.skin(M('canvas',[0xb8773c,0xb06f38,0xd9c7a0,0xb4743a,0xa96a35][i],{rough:.95,wear:.35}),k.low?3:9,k.low?4:14,(u,v)=>{const p=cloth((i+u)/5,1-v);return p},{t:.006,scale:[.8,2.2]})},([x,y,z])=>{const a=rough(x*1.2,y*1.2,3),q=.84+.30*a+z*.35;return blend([q,q,q],[.60,.55,.52],.6*step(.58,.80,noise(x*2,y*.7,1)))})
  if(!k.low){for(let i=0;i<12;i++){const p=yard(.03+i*.085);k.turn(rope,[[.050,-.012],[.058,0],[.050,.012]],p[0],p[1],p[2],{n:7,rz:PI/2+.7})}for(const [a,b] of [[[mt+.10,5.1,0],hull(.80,1,1)],[[mt+.10,5.1,0],hull(-.75,1,-1)],[foot(1),hull(.50,1,1)],[foot(.02),hull(-.62,1,1)]] as [P3,P3][])line(k,rope,[a,[(a[0]+b[0])/2,(a[1]+b[1])/2-.10,(a[2]+b[2])/2],b],.009,4)}
  // A net over the bow, dried in the shape it was thrown in.
  if(!k.low)net(k,M('canvas',0x4d7a72,{rough:1,wear:0}),15,9,(u,v)=>{const t=.26+.34*u,w=v*1.15;if(w<.35){const p=hull(t,1,1);return [p[0],p[1]+.07,p[2]*(w/.35)]}const p=hull(t,1-(w-.35)*.62*(1+.25*sin(u*9)),1,.035+.03*sin(u*14));return p},.0055)
 },{rx:.035})
 // Logs under her: that is how she came up the beach.
 aged(k,()=>{for(const [x,z,q,L,ry] of [[-2.35,.15,.19,2.9,.04],[-.75,.30,.17,3.1,-.05],[.95,.20,.18,2.9,.07],[2.45,.35,.20,2.7,-.04]] as const)k.in(x,q,z,()=>{k.turn(M('bark',0x7c6a55,{wear:.2}),[[q*.96,-L/2],[q,-L/4],[q*1.03,L/6],[q*.95,L/2]],0,0,0,{n:k.low?6:12,rx:PI/2});for(const e of [-1,1])k.turn(M('wood',0xb39a78,{wear:.7}),[[q*.95,0],[0,.004]],0,0,e*L/2,{n:k.low?6:12,rx:e*PI/2})},{ry})},([x,y,z])=>{const a=.8+.4*rough(x,y*2,z);return [a,a,a]})
 for(const [x,e] of [[-1.55,1],[1.75,1],[.1,-1]] as const)k.rod(oak,[x,.0,.35+e*1.72],[x+.05*e,1.12,.35+e*1.04],.060,.050,k.low?4:7)
 // The yoke of the oxen leans on her. The leather is stiff as wood.
 k.in(-3.05,.56,1.42,()=>{const p=Array.from({length:k.low?7:17},(_,i)=>{const u=i/(k.low?6:16)*2-1;return [u*.74,.10*cos(u*PI*2)-.05*u*u,0] as P3});limb(k,M('wood',0x6d4a30,{wear:.9}),p,.085,.070,k.low?5:9);if(!k.low){for(const s of [-1,1])for(const d of [-.17,.17])k.rod(M('wood',0x7d5a3c,{wear:.6}),[s*.37+d,-.06,.0],[s*.37+d*1.05,-.62,.03],.018,.014,6);k.bar(iron(0x6a4a36,{rough:.9}),arc(0,-.10,.07,.07,0,2*PI,12).slice(0,-1),.0,.016,.016,true);for(const s of [-1,1])for(let j=0;j<3;j++)k.box(M('brass',0xa88446,{wear:.6}),s*.37+(j-1)*.07,.105,.078,.026,.026,.008)}},{rx:-.28,rz:.42})
 // Pots for crab, wicker and the new sort. Two have rolled.
 const pot=(x:number,y:number,z:number,s:number,o:{rx?:number,ry?:number,rz?:number}={})=>k.in(x,y,z,()=>{k.turn(M('wicker',0x9a7c52,{rough:.95,wear:.2}),[[.30*s,0],[.34*s,.10*s],[.31*s,.30*s],[.20*s,.42*s],[.105*s,.47*s],[.095*s,.44*s],[.10*s,.30*s]],0,0,0,{n:k.low?7:16});if(k.low)return;for(const [q,h] of [[.345,.10],[.315,.29],[.112,.47]] as const)k.turn(M('wicker',0x6f5636,{wear:.1}),[[q*s,(h-.02)*s],[(q+.018)*s,h*s],[q*s,(h+.02)*s]],0,0,0,{n:16});k.turn(M('wicker',0x54422c),[[.30*s,.004],[0,.005]],0,0,0,{n:14})},o)
 for(const [x,y,z,s,o] of [[3.05,0,1.42,1,{ry:.3}],[3.72,0,1.22,1.06,{ry:1.2}],[3.35,.44,1.30,.96,{ry:2,rz:.07}],[4.35,.32,1.05,1,{rx:1.45,ry:.7}],[4.15,.33,.25,.95,{rx:1.5,ry:2.3}]] as [number,number,number,number,object][])pot(x,y,z,s,o)
 for(let i=0;i<(k.low?2:5);i++)k.turn(M('paint',[0xd8652c,0xe9e2cf,0x2f6f9c][i%3],{rough:.5,wear:.7}),[[0,-.10],[.075,-.07],[.10,0],[.075,.07],[0,.10]],3.0+.21*i,.10,1.95-.05*sin(i*4),{n:k.low?6:10,rx:1.2,rz:i});if(!k.low)coil(k,rope,2.35,0,1.85,.27,.016,5)
 // The net that is being mended: a heap, corks along the edge, and the needle.
 const heap=(u:number,v:number):P3=>{const a=u*2*PI,q=v**.8;return [-1.35+.92*q*cos(a),.02+.40*(1-v)**.8*(1+.35*noise(u*9,v*5,2))+.03,2.15+.42*q*sin(a)+.05*sin(a*5)]};k.skin(M('canvas',0x3f6a63,{rough:1,wear:.2}),k.low?9:26,k.low?3:8,(u,v)=>heap(u,v),{t:.001,back:false,scale:[4,1.2]});if(!k.low){net(k,M('canvas',0x6f9a90,{rough:1,wear:0}),22,6,(u,v)=>{const p=heap(u,.08+.9*v);return [p[0],p[1]+.012,p[2]]},.0055);for(let i=0;i<19;i++){const p=heap(i/19+.02*sin(i*5),.62+.30*dice(i,3));k.turn(M('bark',0xc29a68,{wear:.2}),[[0,-.03],[.045,-.028],[.045,.028],[0,.03]],p[0],p[1]+.03,p[2],{n:7,rx:dice(i,4)*3,rz:dice(i,5)*3})}}
 k.in(-2.62,0,2.12,()=>crateSeat()(g),{ry:.4});k.box(M('plaster',0x2c6fa8,{rough:.5,wear:.8}),-.35,.15,2.05,.62,.26,.42,{b:.02,ry:.25});if(!k.low)for(let i=0;i<9;i++)k.ball(M('glaze',0xaab6bd,{rough:.18,metal:.4,wear:0}),-.52+.045*i,.285,2.05+.10*sin(i*2.7),[.10,.022,.030],6)
 // What falls from a pine, for eighty years.
 aged(k,()=>k.skin(M('soil',0x9a7b56,{rough:1,wear:0}),k.low?18:72,3,(u,v)=>{const a=u*2*PI,q=v*(.96+.09*sin(a*3)+.07*sin(a*7+2)+.06*sin(a*13+1)+.05*sin(a*23));return [.1+5.0*q*cos(a),.022-.018*v**4,.25+2.15*q*sin(a)]},{t:.001,back:false,scale:[9,2]}),([x,,z])=>{const a=rough(x,0,z),q=.70+.5*a;return [q,q*.95,q*.86]})
 fallen(g,'pineT',70,()=>[-4.6+9.4*r(),.022,-1.7+4.0*r()],.17,[0xb58a50,0x9a7140,0x7f8a48].map(C));if(!k.low)for(let i=0;i<15;i++){const x=-3.9+8*dice(i,11),z=dice(i,12)<.6?1.7+.6*dice(i,13):-1.6+.7*dice(i,13);k.turn(M('bark',0x5f452e,{wear:.1}),[[0,-.055],[.040,-.03],[.048,.005],[.028,.045],[0,.06]],x,.045,z,{n:7,rx:1.3,ry:i,rz:i*2})}
 tuftsAlong(g,'grass',k.low?14:58,a=>{const t=a*2*PI;return [.1+5.05*cos(t),.25+2.10*sin(t)]},.30,.24,{tint:C(0xc7cc8a),gap:.36});tuftsAlong(g,'dune',k.low?5:16,a=>[-4.4+9*a,-1.35-.35*sin(a*20)],.45,.42,{gap:.35})
 for(const [i,[x,z,s]] of ([[-3.95,-1.05,.7],[3.3,-1.25,.62]] as const).entries())for(let j=0;j<(k.low?5:13);j++){const a=j*2.4;l.folded('strap',x,.02,z,a,1.25-.06*j,s*(.8+.3*dice(j,i)),s*.13,.5,.35,{ao:.6+.3*dice(j,3),tint:C(0xa8c0a0),sway:.15})}
}
// ---- the tiled wall ----
const W2=2.4,y0=.86,lime=M('plaster',0xd3a05a,{rough:.95,wear:.6}),lioz=M('marble',0xd9cdb4,{rough:.7,wear:.5}),tile=M('glaze',0xffffff,{art:pic(29,'tile'),rough:.12,wear:.08}),band=M('glaze',0x1d4a9a,{rough:.14,wear:.2}),th=.21
// Two shoulders and a wave over the middle, drawn with a rope by somebody who had seen a palace.
const crown=(x:number)=>{const a=abs(x);return a>3.35?2.02:a>2.55?2.02+.50*(1-cos(PI*(3.35-a)/.8))/2:a>1.1?2.52+.05*sin((a-1.1)*4):2.52+.62*(1+cos(PI*a/1.1))/2}
const tired=(p:P3,n:P3):P3=>{const [x,y,z]=p,a=rough(x*1.3,y*1.3,z*2),s=noise(x*6,y*.6,z*3),t=max(0,crown(x)-y),k=.90+.16*a;void n;let q:P3=[k,k,k];q=blend(q,[.55,.55,.50],.7*step(.52,.78,s)*step(.9,.05,t));q=blend(q,[.78,.66,.50],.65*step(.55,.80,a*.5+.6*Math.exp(-max(0,y)*3)));return blend(q,[.50,.58,.36],.7*step(.62,.9,.55*Math.exp(-max(0,y)*3.5)+.5*noise(x*3,y*3,9)))}
const wall=(g:G)=>{
 const {k,l,r}=g;fine(g,.9)
 const off=(x:number,y:number)=>noise(x*1.1+3,y*1.4,4)*.6+noise(x*4,y*4,2)*.4+.22*Math.exp(-y*2)>.70
 aged(k,()=>{for(const s of [1,-1] as const)facade(k,s,{x0:-4.0,x1:4.0,low:()=>-.05,high:crown,z:(x,y)=>th+.010*(noise(x*1.3,y*1.3,s)-.5)-(off(x+s*7,y)?.016:0),m:(x,y)=>off(x+s*7,y)?M('sandstone',0xc7b28a,{rough:1,wear:.4}):lime,cell:.17,rise:.2})
  for(const e of [-1,1]){const p:P2[]=[[e*4.0,0],[e*4.0,2.02]];soffit(k,lime,e>0?p:p.reverse(),()=>th,()=>-th,1)}
  // The coping in white stone, in lengths that three people could lift.
  const line_:P2[]=Array.from({length:k.low?21:65},(_,i)=>{const x=-4.08+8.16*i/(k.low?20:64);return [x,crown(max(-4,min(4,x)))+.045]});for(let i=1;i<line_.length;i++){const [a,b]=[line_[i-1],line_[i]],q=.98-.0*i;k.beam(lioz,a,b,0,.095,2*th+.16,i%8===0?.012:.002);void q}
  if(!k.low){k.bar(lioz,line_.map(([x,y])=>[x,y-.075] as P2),th+.025,.05,.06)}
 },tired)
 // Pillars at both ends, an urn on one. The other fell in the storm of 1941.
 aged(k,()=>{for(const e of [-1,1]){k.in(e*3.98,0,0,()=>{stone(k,lioz,0,.16,0,.66,.32,.66,{b:.02,j:.01});for(let i=0;i<4;i++)stone(k,lioz,0,.54+.44*i,0,.52,.435,.52,{b:.014,j:.008});stone(k,lioz,0,2.18,0,.66,.12,.66,{b:.03,j:.01});if(e<0)k.turn(lioz,[[.12,2.24],[.10,2.30],[.06,2.36],[.17,2.46],[.235,2.62],[.225,2.78],[.17,2.84],[.21,2.90],[.18,2.92],[.05,3.02],[.07,3.08],[0,3.14]],0,0,0,{n:k.low?8:18});else if(!k.low)k.rod(iron(0x7a4a30,{rough:.9}),[0,2.22,0],[.03,2.36,.02],.012,.010,5)})}},tired)
 // The picture. Forty years in the salt have not touched the blue.
 const zf=th+.028;for(const h of [0,1])k.skin(M('glaze',0xffffff,{art:pic(29,h?'bayR':'bayL'),rough:.13,wear:.10}),k.low?2:8,k.low?1:4,(u,v)=>{const x=-W2+(h+u)*W2;return [x,y0+1.5*v,zf+.006*sin(x*2.3)*sin(v*4)]},{t:.001,back:false})
 aged(k,()=>{for(const e of [-1,1])k.box(lioz,e*(W2+.045),y0+.75,th+.03,.09,1.62,.075,{b:.02});k.box(lioz,0,y0+1.545,th+.03,2*W2+.18,.09,.085,{b:.022});k.box(lioz,0,y0-.035,th+.03,2*W2+.18,.07,.07,{b:.02})},tired)
 // On the wave above it a mask of stone once spat; now a tile with the year.
 k.in(0,2.72,th+.012,()=>{k.box(M('glaze',0xf0eee4,{rough:.13,wear:.1}),0,0,.006,.44,.30,.014,{b:.004});{const was=k.low;k.low=false;year(k,M('glaze',0x1d4a9a,{rough:.13,wear:0}),'1929',0,-.0,.017,.15,.13);k.low=was}if(!k.low)k.bar(band,[[-.20,-.13],[.20,-.13],[.20,.13],[-.20,.13]],.016,.014,.004,true)})
 // Tiled fields left and right of it.
 for(const e of [-1,1])for(let i=0;i<4;i++)for(let j=0;j<8;j++){if(k.low&&(i%2||j%2))continue;const s=k.low?.32:.16,x=e*(2.62+(k.low?i/2*.32+.16:i*.16+.08)),y=.86+(k.low?j/2*.32+.16:j*.16+.08);if(!k.low&&dice(i*9+j,e+4)<.07)continue;k.skin(tile,1,1,(u,v)=>[x+(u-.5)*(s-.004),y+(v-.5)*(s-.004),th+.020+.003*dice(i+j*7,2)],{t:.001,back:false})}
 // A bench on both sides of the basin; its front carries tiles too, the seat is worn hollow.
 for(const e of [-1,1]){aged(k,()=>{k.box(lime,e*2.18,.205,th+.27,2.55,.41,.44,{b:.02});for(let i=0;i<3;i++)k.skin(lioz,k.low?2:7,k.low?1:4,(u,v)=>[e*2.18+(i-1)*.87+(u-.5)*.862,.462-.016*sin(PI*u)*sin(PI*v)-.004*(i%2),th+.545-.53*v],{t:.055,scale:[.9,.5]})},tired)
  for(let i=0;i<(k.low?8:16);i++){const q=k.low?.32:.16,x=e*2.18-1.28+q*(i+.5);if(!k.low&&dice(i,e+8)<.06)continue;for(let j=0;j<(k.low?1:2);j++)k.skin(tile,1,1,(u,v)=>[x+(u-.5)*(q-.004),.06+q*j+q*v,th+.494],{t:.001,back:false})}}
 // The basin, a shell cut from one block, and a spout of brass that everybody has drunk from.
 aged(k,()=>{k.skin(lioz,k.low?10:30,k.low?4:9,(u,v)=>{const a=PI*(1-u),f=1+.05*cos(a*13)*step(.35,1,v),q=v<.62?.16+.55*(v/.62)**.8:.71-.0*v,y=v<.62?.42+.30*(v/.62)**1.5:.72+.05*min(1,(v-.62)/.1)-(v>.80?(v-.80)*.55:0),w=v>.80?q*(1-(v-.80)*1.2):q;return [w*f*1.05*cos(a),y,th+.02+w*f*.82*sin(a)]},{t:.012,scale:[1.4,.6]});stone(k,lioz,0,.21,th+.22,.42,.42,.40,{b:.03,j:.012})
  k.turn(lioz,[[.20,.0],[.20,.03],[.15,.05],[.13,.09],[0,.10]],0,1.10,th+.02,{n:k.low?8:20,rx:PI/2})},(p,n)=>{const q=tired(p,n);return blend(q,[.42,.50,.38],.6*step(.35,.0,abs(p[0]))*step(1.1,.3,p[1]))})
 k.turn(M('glaze',0x2c4a44,{rough:.03,wear:0}),[[.64,.715],[0,.716]],0,0,th+.05,{n:k.low?8:22,s:[1,1,.78],arc:PI} as never);const br=M('brass',0xb0843c,{wear:.6});k.rod(br,[0,1.10,th+.08],[0,1.09,th+.30],.022,.018,k.low?5:9);k.rod(br,[0,1.09,th+.29],[0,1.05,th+.315],.018,.020,k.low?5:9)
 limb(k,M('glaze',0xcfe0e4,{rough:.03,glow:.10,wear:0}),[[0,1.05,th+.315],[0,.95,th+.335],[.004,.82,th+.35],[0,.72,th+.355]],.010,.006,4)
 // Someone's hat, a bag of oranges, a pair of boots that are drying.
 if(!k.low){for(let i=0;i<7;i++)k.ball(M('plaster',0xe08a26,{rough:.6,wear:0}),1.42+.075*(i%3)+.02*(i>>2),.525+(i>4?.07:0),th+.20+.075*(i%2),.042,9);k.in(-1.45,.49,th+.30,()=>{k.turn(M('canvas',0xdcc48c,{rough:1,wear:.1}),[[.20,0],[.11,.02],[.10,.10],[.07,.13],[0,.135]],0,0,0,{n:18});k.turn(M('canvas',0x1f2f52),[[.108,.028],[.104,.06]],0,0,0,{n:14})},{ry:.4})
  for(const [x,rz] of [[3.02,.0],[3.20,.09]] as const)k.in(x,0,th+.78,()=>{k.turn(M('glaze',0x2b2320,{rough:.35,wear:.5}),[[.055,.06],[.050,.14],[.062,.28],[.066,.42],[.058,.42],[.050,.30]],0,0,0,{n:11});k.ball(M('glaze',0x2b2320,{rough:.35,wear:.5}),0,.045,.06,[.048,.045,.125],8)},{rz,ry:.3})}
 // Pavement of small white and black stones, lifted by roots.
 aged(k,()=>{const n=k.low?14:46;k.skin(M('pebble',0xe4dccb,{size:.9,wear:.2}),n,k.low?2:6,(u,v)=>{const x=-4.0+8.0*u,z=th+.05+1.45*(1-v)+.10*sin(x*2.1)*(1-v);return [x,.030+.035*Math.exp(-(((x-2.9)/.6)**2))*v+.006*noise(x*4,z*4,1)-.03*step(.12,0,v),z]},{t:.001,back:false,scale:[8,1.5]});if(!k.low)for(let j=0;j<2;j++)k.skin(M('pebble',0x3a3a38,{size:.9,wear:.2}),60,1,(u,v)=>{const x=-3.8+7.6*u;return [x,.047+.035*Math.exp(-(((x-2.9)/.6)**2))*.4,1.02+.24*j+.075*sin(x*4.2)+.085*(1-v)]},{t:.001,back:false,scale:[8,.1]})},([x,,z])=>{const a=.80+.36*rough(x*1.5,0,z*1.5);return [a,a*.98,a*.93]})
 tuftsAlong(g,'grass',k.low?10:44,a=>[-4+8*a,(sin(a*61)>0?1.62+.10*sin(a*30):-th-.10)],.24,.18,{tint:C(0xc7cc8a),gap:.35});for(const [i,[x,z,s,n]] of ([[-3.35,-.95,.85,9],[-.4,-1.05,.8,8],[2.0,-1.0,.9,9]] as const).entries())clump(g,x,0,z,s,n,i+91,{tint:C(0xdfe8b8)})
 // Oleander from behind, over the lower shoulder, its flowers lie on the seat.
 for(const [x,z,h,n] of [[2.7,-.85,3.3,7],[3.25,-.55,2.8,5],[-2.5,-.9,3.0,6]] as const)for(let i=0;i<(k.low?3:n);i++){const a=i*2.4+x,b:P3=[x+.75*cos(a),h*(.80+.22*dice(i,x)),z+.10+.62*sin(a)];limb(k,M('bark',0x8d8570,{wear:0}),[[x+.06*cos(a),0,z+.06*sin(a)],[x+.30*cos(a),h*.45,z+.22*sin(a)],b],.022,.008,k.low?3:5);for(let j=0;j<(k.low?3:9);j++){const t=k.low?.62+.20*j:.45+.6*j/9,p:P3=[x+(b[0]-x)*t+.16*sin(j*2.4),b[1]*t+.05,z+(b[2]-z)*t+.16*cos(j*2.4)];for(let e=0;e<(k.low?3:5);e++){const y=j*2.4+e*2.1+i;l.twig('oliveT',p[0],p[1]-.10+.08*e,p[2],[cos(y)*.8,.62-.25*e,sin(y)*.8],(k.low?.95:.74)*(.8+.4*dice(j,i+e)),(dice(i,j+e)-.5)*1.4,{sag:.15,ao:.5+.5*t,sway:.35,n:[cos(y)*.5,.7,sin(y)*.5],tint:C([0xa8bf86,0x93ad74,0xbac694][(j+e)%3])})}if(j>5&&!k.low&&(i+j)%3||k.low&&j===2)l.tuft('floretA',p[0],p[1]+.20,p[2]+.05,.17,.15,2,{bloom:true,tint:C([0xe87a9c,0xf0a6ba,0xd95f86][(i+j)%3]),sway:.4})}}
 fallen(g,'floretA',46,i=>i%3?[1.7+2.1*r(),.045,.5+1.0*r()]:[1.2+2.0*r(),.465,th+.08+.42*r()],.06,[0xe87a9c,0xc9809a,0x9a7a6a].map(C),true)
}
export const cascais:readonly Isle[]=[
 {name:'The boat of the oxen',out:true,feet:[[-3.3,.25,2.4,4],[0,0,2.7,9],[3.3,.25,2.4,5]],build:manned(boat,[-2.62,2.12,.75,18,.02]),grown:[[1.05,-1.65,13.8,11.5,'stone0']]},
 {name:'The wall of the bay',feet:[[-2.8,.2,2.0,4],[0,.2,2.2,4],[2.8,.2,2.0,4]],build:manned(wall,[-2.35,th+.42,.05,9,0]),grown:[[-2.95,-.95,8.8,1.9,'cypress0'],[-1.95,-1.15,7.1,1.7,'cypress1']]}
]
