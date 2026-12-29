// The fences that only the harbour of Monaco has, after photographs of its Grand Prix nights: green boards sawn into
// scrolls, a black frame with grey ones, white panels pierced like a Moorish window, orange boards with a lotus on them,
// striped floats lying on peeled logs with a boulder on top, two horse heads in green bronze on their plinths, and the
// gold seahorses beside poles that are painted like water. Names stand nowhere on these.
import {gilt,M,painted,type Craft,type Mat,type P2,type P3} from '../fences-craft'
import {arc,cos,PI,sin} from '../fences-parts'
import {look,print,rubber,sole,W,white,type Fill,type Look,type Wing} from './jump-kit'

const {max,min,sqrt,hypot}=Math
const area=(p:readonly P2[])=>{let a=0;for(let i=0;i<p.length;i++){const [x,y]=p[i],[u,v]=p[(i+1)%p.length];a+=x*v-u*y}return a}
const ccw=(p:P2[])=>area(p)<0?p.reverse():p
// A smooth line through points, both ends included.
const flow=(p:readonly P2[],n:number):P2[]=>{const q=(i:number)=>p[max(0,min(p.length-1,i))],o:P2[]=[];for(let i=0;i<p.length-1;i++){const [a,b,c,d]=[q(i-1),q(i),q(i+1),q(i+2)];for(let j=0;j<n;j++){const t=j/n,f=(x:0|1)=>.5*(2*b[x]+(c[x]-a[x])*t+(2*a[x]-5*b[x]+4*c[x]-d[x])*t*t+(3*b[x]-a[x]-3*c[x]+d[x])*t**3);o.push([f(0),f(1)])}}o.push(p[p.length-1]);return o}
// What a jigsaw leaves of a board along a line: `w` wide at its start, `v` at its end, a round drop at the end if `r`.
export const saw=(k:Craft,m:Mat,p:readonly P2[],w:number,v:number,z:number,d:number,r=0)=>{
 const a:P2[]=[],b:P2[]=[],n=p.length;p.forEach(([x,y],i)=>{const q=p[max(0,i-1)],s=p[min(n-1,i+1)],l=hypot(s[0]-q[0],s[1]-q[1])||1,o=(w+(v-w)*i/(n-1))/2,u=-(s[1]-q[1])/l*o,t=(s[0]-q[0])/l*o;a.push([x+u,y+t]);b.push([x-u,y-t])})
 k.cut(m,ccw([...a,...b.reverse()]),z,d,{b:.004});if(r){const [x,y]=p[n-1];k.cut(m,arc(x,y,r,r,0,PI*2,k.low?7:12).slice(0,-1),z,d-.002,{b:.004})}
}
// A coil that draws in: from angle a round to b, its radius `r` falling to `e` of itself, flattened by `f` across.
const coil=(x:number,y:number,r:number,a:number,b:number,e:number,f:number,n:number):P2[]=>Array.from({length:n+1},(_,i)=>{const t=i/n,q=r*(1-(1-e)*t**.85),c=a+(b-a)*t;return [x+q*f*cos(c),y+q*sin(c)] as P2})

// Green boards as thick as a wrist: a crook at the head, a long bow down to a solid foot, a small curl in the bay behind it.
export const crook=(c:number):Wing=>({k,H})=>{
 const m=painted(c,{rough:.40,wear:.5}),f=H/1.65,X=(u:number)=>.262+u*1.62,at=([u,v]:P2):P2=>[X(u),v*f],n=k.low?3:6
 saw(k,m,coil(.142,1.372,.285,2.62,-4.45,.20,.555,k.low?14:30).map(at),.086,.050,0,.055,.036)
 saw(k,m,flow([[.012,1.53],[.026,1.30],[.050,1.06],[.112,.82],[.186,.60],[.226,.42],[.232,.24]],n).map(at),.090,.086,0,.055)
 saw(k,m,flow([[.128,.80],[.080,.875],[.030,.835],[.022,.73],[.052,.625],[.090,.625]],n).map(at),.052,.036,0,.050,.030)
 k.cut(m,ccw(([[-.01,.07],[.300,.07],[.300,.300],[.246,.318],[.190,.302],[.10,.272],[.045,.292],[-.01,.345]] as P2[]).map(at)),0,.055,{b:.005})
 // The board that carries it all, screwed to the upright.
 k.box(m,.226,(H+.02)/2,0,.100,H-.10,.055,{b:.006});for(const y of [.32,.80,1.28])for(const e of [-1,1])k.in(.222,y*f,e*.0278,()=>k.turn(M('zinc',0xa9afb2,{rough:.45,metal:.6}),[[.012,0],[.010,.005],[0,.006]],0,0,0,{n:7,rx:e*PI/2}));
 // Two feet across, a strut to each side.
 for(const u of [.03,.27]){k.box(m,X(u),.032,0,.055,.055,.78,{b:.010});for(const e of [-1,1]){k.box(m,X(u),.155,e*.135,.030,.30,.040,{b:.003,rx:e*-.78});k.box(rubber,X(u),.006,e*.33,.065,.012,.09,{b:0})}}
}
// The same hand under the poles: a bow of board on each side of the middle that ends in a coil.
export const swags=(c:number):Fill=>({k,w,F},_d)=>{
 const m=painted(c,{rough:.42,wear:.5}),h=min(F,.62)-.03,s=h/.60;if(h<.12)return
 for(const e of [-1,1])for(let j=0;j<2;j++){
  const L=(w-.04)/2,x0=.02+j*L,o=(p:readonly P2[]):P2[]=>p.map(([u,v])=>[e*(x0+u*L),.035+v*s*(j?.80:1)] as P2),q=(j?.045:-.045)*e
  saw(k,m,o(flow([[.02,.02],[.18,.20],[.36,.42],[.56,.52],[.76,.46],[.88,.30],[.84,.14],[.70,.10],[.60,.19],[.66,.29]],k.low?2:4)),.062,.034,q,.030,.024);saw(k,m,o(flow([[.10,.10],[.30,.09],[.52,.035],[.98,.02]],k.low?2:4)),.050,.050,q,.030)
 }
 k.box(m,0,.024,0,2*w-.06,.04,.12,{b:.004})
}
// A black post on a black board, between them scrolls in grey from one sheet: one long S with coils thrown off on both sides.
const fretwork:Wing=({k,H})=>{
 const b=painted(0x17181b,{rough:.42,wear:.5}),g=painted(0x8e9499,{rough:.40,wear:.4}),f=(H+.03)/1.70,X=(u:number)=>.355+u,at=([u,v]:P2):P2=>[X(u),v*f],n=k.low?3:5,d=.036
 k.box(b,.305,(H+.05)/2,0,.095,H-.05,.075,{b:.006});k.box(b,.545,.145,0,.50,.17,.060,{b:.006});sole(k,.24,.80,b)
 saw(k,g,[...coil(.092,1.588,.030,-1.2,2.2,3.1,1,k.low?5:9),...flow([[.055,1.655],[.120,1.695],[.186,1.655],[.206,1.565],[.172,1.440],[.110,1.310],[.060,1.180],[.062,1.050],[.120,.930],[.220,.810],[.340,.690],[.420,.560],[.436,.420],[.430,.235]],n)].map(at),.034,.050,0,d,0)
 saw(k,g,coil(.272,1.040,.225,2.75,-5.2,.14,1,k.low?14:30).map(at),.050,.030,0,d-.004,.022)
 saw(k,g,flow([[.075,1.215],[.120,1.255],[.170,1.215],[.150,1.160],[.112,1.175]],n).map(at),.034,.026,0,d-.006,.017)
 saw(k,g,coil(.186,.400,.215,1.15,7.6,.14,.92,k.low?14:30).map(at),.050,.030,0,d-.004,.024)
 saw(k,g,flow([[.300,.735],[.236,.690],[.196,.622],[.150,.655],[.108,.635],[.110,.580],[.158,.565]],n).map(at),.040,.028,0,d-.006,.017)
 for(const [u,v] of [[0,1.62],[0,1.10],[0,.42]] as const)k.box(g,X(u)-.004,v*f,0,.030,.050,d+.004,{b:.002})
}
// The gate that goes with it: a black rail, small scrolls hung below.
const festoon:Fill=({k,w,F},_d)=>{
 const b=painted(0x17181b,{rough:.42,wear:.5}),g=painted(0x8e9499,{rough:.40,wear:.4}),h=min(F,.50)-.02;if(h<.16)return
 k.box(b,0,h-.03,0,2*w-.04,.060,.035,{b:.004});k.box(b,0,.03,0,2*w-.04,.05,.12,{b:.006});const n=max(3,Math.round(w/.42)),L=(2*w-.10)/n/2,s=h-.16
 for(let i=0;i<n;i++)for(const e of [-1,1]){const x=-w+.05+L*(2*i+1);saw(k,g,flow([[.03,.10],[.30,.02],[.62,.18],[.86,.62],[.66,.94],[.40,.80],[.44,.52],[.60,.56]],k.low?2:4).map(([u,v]):P2=>[x+e*u*L,.075+v*s]),.030,.022,0,.024,.016)}
}
// White, pierced: round flowers of two rings of petals, whole ones up the middle, half ones where the frame cuts them.
const pierced:Wing=({k,H})=>{
 const x0=.27,x1=.86,cx=(x0+x1)/2,a=.17,b=H-.06,holes:P2[][]=[],step=.42*(b-a)/1.28,u0=x0+.078,u1=x1-.078
 sole(k,x0,x1);for(const x of [x0+.03,x1-.03]){k.box(white,x,(H+.07)/2,0,.062,H-.03,.070,{b:.008})}for(const y of [a-.045,b+.012])k.box(white,cx,y,0,x1-x0-.12,.062,.052,{b:.005})
 const petal=(x:number,y:number,t:number,r0:number,r1:number,w:number)=>{const p:P2[]=[];const n=k.low?3:4;for(let i=0;i<=n;i++){const s=i/n;p.push([r0+(r1-r0)*s,-w*sin(PI*s**1.25)])}for(let i=n-1;i>0;i--){const s=i/n;p.push([r0+(r1-r0)*s,w*sin(PI*s**1.25)])}
  const q=p.map(([u,v]):P2=>[x+u*cos(t)-v*sin(t),y+u*sin(t)+v*cos(t)]);if(q.every(([u,v])=>u>u0&&u<u1&&v>a+.012&&v<b-.030))holes.push(q)}
 for(let j=-1;j<8;j++)for(const e of j%2?[-1,1]:[0]){const x=cx+e*(u1-u0)/2*1.02,y=a+.20+j*step/2;for(let i=0;i<8;i++)petal(x,y,i*PI/4+PI/8,.030,.076,.013);if(!k.low||j%2===0)for(let i=0;i<12;i++)petal(x,y,i*PI/6,.088,.158,.022)}
 k.cut(white,[[x0+.05,a-.03],[x1-.05,a-.03],[x1-.05,b],[x0+.05,b]],0,.020,{b:0,holes})
}
// Orange in a pale frame, the board's head sawn along the leaves of the lotus that is painted on it.
const lotus:Wing=({k,H},mir,site)=>{
 const pale=painted(0xf6ddd0,{rough:.42,wear:.4}),x0=.27,x1=.84,y0=.10,y1=H+.06,w=x1-x0,h=y1-y0,tip:P2[]=[[0,.955],[.16,.945],[.30,.925],[.37,.965],[.44,.955],[.50,1],[.56,.955],[.63,.965],[.70,.925],[.84,.945],[1,.955]],m=print(site,'lotus',mir),[A,B,C,D]=m.art!
 const line:P2[]=[[x0,y0],[x1,y0],...tip.slice().reverse().map(([u,v]):P2=>[x0+u*w,y0+v*h])];k.cut(pale,line,0,.052,{b:.004})
 // The picture ends where the board does.
 for(const s of [1,-1])k.in(0,0,0,()=>{const q=s>0?line:[...line].reverse(),pos:number[]=[],nor:number[]=[],uv:number[]=[],idx:number[]=[],c:P2=[(x0+x1)/2,(y0+y1)/2];[c,...q].forEach(([x,y],i)=>{pos.push(s*x,y,.0276);nor.push(0,0,1);const u=(x-x0)/w;uv.push(A+(C-A)*u,B+(D-B)*(y-y0)/h);if(i)idx.push(0,i,i===q.length?1:i+1)});k.raw(m,pos,nor,idx,uv)},{ry:s>0?0:PI})
 for(const x of [x0+.02,x1-.02])k.box(pale,x,h*.46+y0,0,.055,h*.90,.075,{b:.006});sole(k,x0,x1,pale)
}
// Peeled logs through an oak post, a striped float between two of them, a boulder from the breakwater on top, white blocks on
// black rollers below.
const floats:Wing=({k,H,r})=>{
 const oak=M('oak',0xb98f58,{rough:.62,wear:.4}),end=painted(0xd0aa70,{rough:.8,wear:.3}),black=painted(0x141518,{rough:.32,wear:.45}),x=.50,f=(H-.02)/1.62
 k.box(oak,.315,(H+.03)/2,0,.082,H-.03,.082,{b:.008});for(const z of [-1,1]){k.box(oak,.44,.040,z*.20,.44,.070,.090,{b:.010})}k.box(oak,.315,.035,0,.10,.066,.62,{b:.010})
 const log=(y:number,q:number,t:number)=>{k.rod(oak,[.24,y*f,.012],[x+.20,(y+t)*f,-.008],q,q*.93,k.low?7:12);k.in(x+.201,(y+t)*f,-.008,()=>k.turn(end,[[q*.90,0],[0,.003]],0,0,0,{n:k.low?7:12,rz:-PI/2}))}
 log(1.452,.036,.010);log(.945,.040,-.012)
 const stone=M('stone',0xcfcfc8,{rough:.92,wear:.2}),s=r()*6;k.skin(stone,k.low?9:16,k.low?5:9,(u,v)=>{const a=-u*2*PI,b=PI*(v-.5),q=1+.09*sin(a*2+s)+.06*sin(a*3-s*2+b*3)+.05*sin(b*5+a*4),c=max(1e-3,cos(b))**.72;return [x+.150*q*c*cos(a),1.552*f+.078*q*Math.sign(sin(b))*Math.abs(sin(b))**.8,.100*q*c*sin(a)]},{back:false,t:0})
 // The float: white, sea green and a pale band, egg-shaped, the lines between them masked by hand.
 const R=.176,h=.212*f,y=1.200*f;for(const [a,b,c] of [[-.5,-.10,0x74cfe2],[-.10,.165,0x1595a3],[.165,.5,0xf2f1ec]] as const){const n=k.low?3:6,p=Array.from({length:n+1},(_,i):P2=>{const t=PI*(a+(b-a)*i/n);return [max(0,R*cos(t)),h*sin(t)]});k.turn(painted(c,{rough:.24,wear:.22}),p,x,y,0,{n:k.low?12:24})}
 // Rollers of rubber on blocks of white board.
 for(const [v,q] of [[.812,.068],[.44,.052],[.10,.056]] as const)k.in(x,v*f,0,()=>k.turn(black,[[0,-.075],[q*.86,-.075],[q,-.062],[q,.062],[q*.86,.075],[0,.075]],0,0,0,{n:k.low?8:16,rx:PI/2}));for(const e of [0,PI])k.in(x,.812*f,0,()=>k.turn(end,[[.024,.076],[0,.077]],0,0,0,{n:9,rx:PI/2}),{ry:e})
 k.box(white,x,.625*f,0,.118,.30*f,.118,{b:.010});k.box(white,x,.27*f,0,.118,.26*f,.118,{b:.010});k.box(white,x,.035,0,.20,.07,.34,{b:.010});for(const v of [.545,.36])k.box(black,x,v*f,0,.134,.030,.134,{b:.006})
}

// A body along a line in space: at each point how wide and how deep it is. `side` is the direction that `wide` is measured in.
const body=(k:Craft,m:Mat,p:readonly P3[],wide:readonly number[],deep:readonly number[],side:P3,nu:number,nv:number,o:{ring?:(s:number,a:number)=>number,shade?:(u:number,v:number)=>number}={})=>{
 const n=p.length-1,mix=(l:readonly number[],t:number)=>{const i=min(n-1,Math.floor(t*n)),q=t*n-i,g=(j:number)=>l[max(0,min(n,j))],[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)];return .5*(2*b+(c-a)*q+(2*a-5*b+4*c-d)*q*q+(3*b-a-3*c+d)*q**3)},pt=(t:number):P3=>[0,1,2].map(j=>mix(p.map(a=>a[j]),t)) as unknown as P3
 k.skin(m,nu,nv,(u,v)=>{const t=min(1,max(0,v)),e=.004,a=pt(max(0,t-e)),b=pt(min(1,t+e)),l=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])||1,d=[(b[0]-a[0])/l,(b[1]-a[1])/l,(b[2]-a[2])/l],c=pt(t),g=u*2*PI,h=o.ring?.(t,g)??1
  // Across: square to the line and to `side`.
  const q=[d[1]*side[2]-d[2]*side[1],d[2]*side[0]-d[0]*side[2],d[0]*side[1]-d[1]*side[0]],w=mix(wide,t)*h*cos(g),s=mix(deep,t)*h*sin(g);return [c[0]+side[0]*w+q[0]*s,c[1]+side[1]*w+q[1]*s,c[2]+side[2]*w+q[2]*s]},{back:false,t:0,shade:o.shade})
}
const wave=(a:number,b:number)=>{const f=(x:number,y:number)=>{const v=sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)},i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,s=u*u*(3-2*u),t=v*v*(3-2*v);return (f(i,j)*(1-s)+f(i+1,j)*s)*(1-t)+(f(i,j+1)*(1-s)+f(i+1,j+1)*s)*t}
// A horse's head that hangs from its own arched neck, cast and gone green, on a plinth down which the green has run.
const bronze:Wing=({k,H},mir)=>{
 const skin=M('brass',0x74bdb6,{rough:.52,metal:.38,wear:.42}),dark=M('brass',0x1d3f41,{rough:.60,metal:.4,wear:.3}),x=.60,f=(H+.02)/1.66,low=k.low
 k.box(white,.61,.125,0,.76,.060,.44,{b:.010});for(const u of [.27,.95])k.box(white,u,.065,0,.075,.13,.52,{b:.010});for(const u of [.27,.95])for(const e of [-1,1])k.box(rubber,u,.006,e*.22,.085,.012,.08,{b:0})
 const run=(u:number,v:number)=>.20+1.05*wave(u*16,v*1.6)*(.45+.55*v)+.25*wave(u*37,v*6);k.in(x,0,0,()=>{
  k.skin(skin,low?8:24,low?2:8,(u,v)=>{const a=(1-u)*3.9999,s=Math.floor(min(3.999,a)),t=a-s,w=.118-.016*v,c:P2=[[w,-w+2*w*t],[w-2*w*t,w],[-w,w-2*w*t],[-w+2*w*t,-w]][s] as P2;return [c[0],.155+.475*f*v,c[1]]},{back:false,t:0,shade:run});k.box(skin,0,.640*f,0,.215,.030,.215,{b:.006});k.turn(skin,[[.085,0],[.060,.030],[.056,.060],[.070,.085],[0,.09]],0,.650*f,0,{n:low?8:16})
  const Y=(v:number)=>v*f,sh=(u:number,v:number)=>.28+.90*wave(u*7+3,v*6)**1.2+.22*wave(u*19,v*24)
  // Neck: up from the plinth behind the head, over at the poll.
  body(k,skin,[[0,Y(.70),-.105],[0,Y(.92),-.185],[0,Y(1.16),-.205],[0,Y(1.38),-.165],[0,Y(1.505),-.080],[0,Y(1.510),.004]],[.070,.082,.086,.082,.074,.066],[.085,.108,.112,.104,.090,.070],[1,0,0],low?8:16,low?8:18,{shade:sh})
  // Head: brow, the hollow under the eye, a straight nose, the wide nostrils, the lips.
  const cut=[[1.540,-.022,.026,.028],[1.475,.006,.064,.066],[1.405,.026,.086,.090],[1.335,.036,.093,.108],[1.250,.040,.079,.119],[1.150,.050,.066,.110],[1.035,.064,.053,.082],[.925,.074,.047,.064],[.845,.076,.055,.064],[.780,.068,.050,.054],[.738,.054,.012,.014]]
  body(k,skin,cut.map(([y,z]):P3=>[0,Y(y),z]),cut.map(q=>q[2]),cut.map(q=>q[3]),[1,0,0],low?8:20,low?10:34,{shade:sh,ring:(_t,a)=>1+.045*cos(a*4)})
  for(const e of [-1,1]){
   k.in(e*.048,Y(1.495),-.022,()=>k.turn(skin,[[.028,0],[.035,.042],[.024,.095],[0,.145]],0,0,0,{n:low?5:9,s:[1,1,.60]}),{rz:-e*.20,rx:-.16});k.in(e*.050,Y(1.515),-.002,()=>k.turn(dark,[[.018,0],[.020,.030],[0,.085]],0,0,0,{n:low?4:7,s:[1,1,.40]}),{rz:-e*.20,rx:-.16})
   // The eye lies under its bone, the long ridge of the cheek runs down from it, behind it the flat round of the jaw.
   k.ball(dark,e*.0855,Y(1.335),.086,[.009,.013,.017],low?5:9);k.rod(skin,[e*.076,Y(1.350),.118],[e*.090,Y(1.362),.082],.010,.012,low?4:7);k.rod(skin,[e*.090,Y(1.362),.082],[e*.088,Y(1.338),.048],.012,.007,low?4:7);k.rod(skin,[e*.078,Y(1.285),.078],[e*.050,Y(1.090),.104],.013,.005,low?4:7);k.ball(skin,e*.056,Y(1.235),.002,[.030,.080,.066],low?6:12)
   k.in(e*.040,Y(.842),.112,()=>k.ball(dark,0,0,0,[.008,.020,.013],low?5:9),{rz:e*.5});k.rod(skin,[e*.050,Y(.872),.108],[e*.050,Y(.822),.118],.010,.007,low?4:7)
  }
  k.rod(dark,[-.040,Y(.792),.098],[.040,Y(.792),.098],.004,.004,low?4:6)
  // The mane lies in locks over the crest and between the ears.
  for(let i=0;i<(low?4:11);i++){const t=i/10,a:P3=[.018*sin(i*2.3),Y(1.555-.52*t*t),-.050-.235*sqrt(t)],s=i%2?1:-1;k.rod(i%3?skin:dark,a,[a[0]+s*(.052+.018*sin(i)),a[1]-.11*f,a[2]+.018],.020,.006,low?4:6)}
  k.rod(skin,[0,Y(1.545),.004],[.012,Y(1.405),.108],.026,.007,low?4:6);k.rod(dark,[-.014,Y(1.545),.006],[-.020,Y(1.425),.104],.018,.005,low?4:6)
 },{ry:mir?.30:-.30})
}
// A seahorse in the round, the rings of its armour one above the other, the tail rolled up on the ground.
export const seahorse:Wing=({k,H})=>{
 const f=H*.985,g=gilt({wear:.35,rough:.34}),d=M('brass',0x8a641d,{rough:.5,wear:.4}),X=(u:number)=>.115+u*f*.98,at=(u:number,v:number,z=0):P3=>[X(u),.02+v*f,z],low=k.low,s=f/1.6
 const p:[number,number][]=[[.470,.895],[.385,.865],[.318,.790],[.322,.690],[.385,.585],[.425,.475],[.392,.360],[.330,.262],[.318,.165],[.372,.082],[.468,.052],[.545,.095],[.548,.170],[.488,.198],[.446,.158],[.474,.122]],w=[.052,.072,.078,.098,.128,.134,.104,.074,.060,.053,.046,.040,.034,.028,.023,.012].map(q=>q*s*1.05)
 body(k,g,p.map(([u,v])=>at(u,v)),w.map(q=>q*.62),w,[0,0,1],low?8:16,low?34:112,{ring:(t,a)=>1+(low?0:.13*Math.abs(sin(t*PI*24))**.6*min(1,8*t))+.05*cos(a*6),shade:(u,v)=>.42+.62*Math.abs(sin(v*PI*24))**.7+.08*sin(u*12)})
 // Head and snout, the crown of spikes, the eye.
 k.ball(g,...at(.468,.905),[.092*s,.078*s,.062*s],low?8:14);k.rod(g,at(.510,.895),at(.645,.806),.046*s,.026*s,low?6:11);k.rod(g,at(.636,.812),at(.668,.790),.027*s,.037*s,low?6:11);for(const e of [-1,1]){k.ball(d,...at(.500,.918,e*.054*s),[.018*s,.018*s,.012*s],7);k.in(...at(.500,.918,e*.052*s),()=>k.turn(g,[[.018*s,0],[.027*s,.004],[.027*s,.010],[.018*s,.012]],0,0,0,{n:low?7:12,rx:e*PI/2}))}
 for(const [u,v,a,l] of [[.505,.955,.10,.075],[.468,.968,-.16,.100],[.428,.955,-.52,.085],[.395,.925,-.86,.070]] as const)k.in(...at(u,v,0),()=>k.turn(g,[[.024*s,-.02],[.019*s,.02],[0,l*s]],0,0,0,{n:low?5:8,s:[1,1,.7]}),{rz:-a})
 for(let i=0;i<(low?4:9);i++){const t=i/9,[u,v]=[.330-.070*sin(PI*min(1,t*1.3)),.850-.42*t];k.in(...at(u-.012,v),()=>k.turn(g,[[.018*s,0],[0,.050*s]],0,0,0,{n:low?4:6}),{rz:1.25-.4*t})}
 // The fin on its back, folded like a fan.
 for(let i=0;i<(low?4:8);i++){const n=low?4:8,a=2.72+.98*i/(n-1),b=2.72+.98*(i+1)/(n-1),o=(c:number,r:number):P2=>[X(.335)+r*s*cos(c),.02+.520*f+r*s*sin(c)];if(i<n-1)k.cut(i%2?d:g,ccw([o(a,.03),o(b,.03),o(b,.225+.02*(i%2)),o((a+b)/2,.250),o(a,.225)]),i%2?.006:-.006,.012,{b:0})}
 k.turn(d,[[0,0],[.29,0],[.30,.018],[.26,.034],[0,.036]],X(.44),0,0,{n:low?12:22,s:[1,1,.72]})
}
// Which band a pole has: brushed blue, never twice the same.
const water=[0x3c86c6,0x5da0d4,0x2f76b8,0x77b3de,0x3c86c6,0x4c94cd,0x2c70b2,0x69a9d8,0x3f8ac9]
const patina=[0x31474c,0xeceae2,0x31474c,0x2a8e92,0xeceae2,0x31474c,0x2a8e92,0x31474c,0xeceae2]
const L=(l:Look,band:readonly number[]):Look=>({...l,band})
export const harbour={
 crook:look(crook(0x5cb533),'ggygggygg',[0x5cb533,0xf0c22d,W],swags(0x5cb533)),
 fretwork:look(fretwork,'qcqqcqqcq',[0x17181b,0x9aa2a9,W],festoon),
 pierced:look(pierced,'rwwrwwwrw',[W,0xc9241c,W]),
 lotus:look(lotus,'mwwwmwwwm',[0xf6ddd0,0xe8792a,W]),
 floats:look(floats,'wcwwcwwcw',[0xb98f58,0x141519,W]),
 bronze:L(look(bronze,'wwwwwwwww',[W,0x2a8e92,0x31474c]),patina),
 seahorse:L(look(seahorse,'bbbbbbbbb',[0x3c86c6,0xd9a441,W]),water)
}
