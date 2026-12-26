// Rio. A piece of the hill that nobody could move when the ring was levelled: three humps of
// dark gneiss, a spring between them, and a fig that sprouted on top and let its roots down.
// In the far half a kiosk of the old botanical garden, its iron gone at the feet, where a man
// sells green coconuts and has hung up his hammock.
import {iron,M,spiral,arc,type Craft,type Mat,type P2,type P3} from './fences-craft'
import {line,rope} from './gate-things'
import type {Isle} from './isle'
import {fallen,over,tuftsAlong} from './isles-a-kit'
import {year} from './isles-b-ground'
import {aged,blend,bromeliad,C,clump,dice,face,fall,fine,noise,on,pond,rock,rough,step,wetRock,type Rock} from './isles-d-kit'
import type {G} from './planters'
import {grow,limb} from './planters-trees'
import {manned} from './ring-life'
const {PI,sin,cos,abs,min,max,hypot,sqrt}=Math
const gneiss=M('sandstone',0x736e66,{rough:.84,wear:0,size:3.6}),bark=M('bark',0x8d8272,{wear:.05})
const A:Rock={p:[-3.45,-.1,-.35],r:[2.75,4.5,2.35],seed:1.3,ry:.35,lean:[.7,-.2],flute:.12,peel:.045},B:Rock={p:[1.75,-.1,-.45],r:[2.35,6.3,1.95],seed:2.7,ry:-.45,lean:[-.55,.1],flute:.15,peel:.055},D:Rock={p:[4.85,-.1,.75],r:[1.65,2.2,1.5],seed:4.4,ry:.7,lean:[-.3,-.3],flute:.05,peel:.05}
const lip:Rock={p:[-.95,2.7,-.55],r:[1.05,1.15,1.0],seed:6.1,square:.5},sill:Rock={p:[-.75,-.2,.35],r:[1.15,1.55,1.0],seed:7.7,square:.5}
const small:Rock[]=[[-2.45,2.15,.62,.55,.50],[-1.75,2.72,.36,.26,.32],[.95,2.35,.58,.60,.48],[.35,2.86,.33,.24,.26],[-.55,3.02,.26,.15,.22],[2.45,2.05,.72,.62,.52],[-3.55,2.35,.40,.30,.36],[6.35,1.15,.42,.34,.36],[-6.35,.95,.50,.42,.42],[3.35,2.45,.28,.20,.24]].map(([x,z,a,h,b],i)=>({p:[x,-.08,z],r:[a,h*1.25,b],seed:11+i*3.1,ry:i*1.1,square:.55}))
const wet=([x,y,z]:P3)=>Math.exp(-(((x+.85)/(.55+.12*y*.3))**2))*step(3.9,3.2,y)*(z>-.6?1:0)+.7*step(.35,.0,y)*step(2.6,1.7,hypot(x+.7,(z-1.8)*1.4))
const boulders=(g:G)=>{
 const {k,l,r}=g;fine(g,1)
 aged(k,()=>{rock(k,gneiss,A,58,28);rock(k,gneiss,B,60,36);rock(k,gneiss,D,36,18);rock(k,gneiss,lip,22,11);rock(k,gneiss,sill,24,12);for(const s of small)rock(k,gneiss,s,14,7,1.1)},wetRock({moss:.75,run:.95,pale:.55,wet}))
 // The spring: over the lip, broken once on the sill, then into the basin it has made.
 const q=on(lip,PI/2,.62).p,s=on(sill,PI/2,.86).p,t=on(sill,PI/2,.42).p;fall(k,[[q[0],q[1]+.12,q[2]-.30],[q[0],q[1]+.03,q[2]+.06],[q[0]+.02,q[1]-.35,q[2]+.20],[s[0],s[1]+.02,s[2]]],.44,3);fall(k,[[s[0]-.02,s[1]+.03,s[2]-.08],[s[0]+.03,s[1]-.06,s[2]+.20],[t[0],t[1]+.05,t[2]+.17],[t[0]+.02,.08,t[2]+.27]],.60,8)
 pond(k,-.70,.075,2.02,a=>1.42+.12*sin(a*3+1)+.07*sin(a*5),.62,0x18241f)
 // Wet sand round it, darkest at the water.
 aged(k,()=>k.skin(M('soil',0x8a7352,{rough:.9,wear:0}),k.low?16:44,3,(u,v)=>{const a=u*2*PI,q=(1.40+1.0*v)*(1+.10*sin(a*3+1)+.09*sin(a*7+2)*v);return [-.70+q*cos(a)*1.10,.03-.022*v,1.98+q*.60*sin(a)]},{t:.001,back:false,scale:[8,1]}),([x,,z])=>{const d=hypot((x+.7)/1.1,(z-1.98)/.6),e=step(1.4,2.35,d);return blend([.42,.42,.40],[1.42,1.62,1.92],e)})
 // The fig came as a seed in a bird. Its roots have looked for the ground for sixty years.
 const top=face(B,.6,.985),R=(a:number,v:number,o=.05):P3=>{const {p,n}=on(B,a,v);return [p[0]+n[0]*o,p[1]+n[1]*o,p[2]+n[2]*o]}
 for(let i=0,n=k.low?4:9;i<n;i++){const a0=[1.2,2.1,.55,2.8,1.65,-.4,3.6,4.6,5.4][i],w=.10+.13*dice(i,1),foot=[.10,.18,.16,.30,.46,.2,.24,.2,.3][i],m=k.low?6:10,p:P3[]=[[top[0]+.1*cos(a0),top[1]+.25,top[2]+.1*sin(a0)]];for(let j=0;j<=m;j++){const t=j/m;p.push(R(a0+w*sin(t*7+i*2)+.16*(t-.3)*(i%2?1:-1),.96-(.96-foot)*t,.05*(1-t)+.01))}
  limb(k,bark,p,.12-.006*i,.035,k.low?4:6,{dark:.1})
  // Halfway down each one forks.
  if(!k.low&&i<6)for(const e of [-1,1]){const j0=4+(i%3),q:P3[]=[];for(let j=0;j<=6;j++){const t=j/6,v=.96-(.96-foot)*(j0+j*1.1)/m;if(v<.10)break;q.push(R(a0+w*sin(j0/m*7+i*2)+.16*(j0/m-.3)*(i%2?1:-1)+e*(.05+.34*t**.7)+.05*sin(t*9+i),v,.028))}if(q.length>2)limb(k,bark,q,.040,.010,5)}
 }
 k.ball(bark,top[0],top[1]+.12,top[2],[.42,.26,.36],10);for(const [x,y,z,h,q,n] of [[-.35,.0,.05,1.45,1.35,1],[1.05,-.55,.45,1.15,1.15,1],[-1.45,-.75,.35,1.35,1.10,1],[.15,-.35,-.95,1.25,1.15,1],[.25,-.45,1.0,.85,.85,1]] as const){limb(k,bark,[[top[0],top[1]+.05,top[2]],[top[0]+x*.6,top[1]+.18+y*.3,top[2]+z*.6],[top[0]+x,top[1]+y+h*.42,top[2]+z]],.17,.07,k.low?4:7);grow(g,[top[0]+x,top[1]+y,top[2]+z],h,q,{kind:'bay',stems:n,flat:.62,tint:C([0xb79c66,0xc7a870,0xa08f5c][(q*20|0)%3]),bark:M('bark',0x9a8f7d,{wear:0}),size:1.35})}
 // Bromeliads sit wherever a leaf could rot, most of them where the mist of the spring comes.
 const red=0xb23326,rose=0xa8486a,gold=0xd08a2c;for(const [i,[o,a,v,s,h]] of ([[A,1.25,.86,.62,red],[A,1.9,.70,.44,red],[A,.55,.62,.52,rose],[A,1.05,.55,.36,red],[A,2.6,.90,.55,gold],[B,1.9,.62,.46,red],[B,2.55,.50,.52,red],[B,.95,.74,.42,rose],[B,.30,.55,.40,gold],[lip,2.2,.82,.44,red],[D,1.3,.90,.60,red],[D,2.0,.72,.40,gold],[D,.7,.66,.36,red],[A,4.2,.88,.5,red],[B,4.6,.5,.5,red],[D,4.4,.8,.45,rose]] as [Rock,number,number,number,number][]).entries()){if(k.low&&i%3===2)continue;const {p,n}=on(o,a,v);bromeliad(k,p[0]+n[0]*.02,p[1]-.02,p[2]+n[2]*.02,s,h,i*1.7+1,s>.45?14:10,i%4===1?0x6f8f4a:0x55803a)}
 for(const [x,z,s,h] of [[-4.55,2.10,.62,red],[-3.0,2.65,.46,gold],[1.65,2.55,.58,red],[2.95,2.52,.40,rose],[5.2,2.35,.50,red]] as const)bromeliad(k,x,.02,z,s,h,x*3+z,16)
 // Ferns in the shade of every overhang, philodendron climbing out of the cleft.
 for(let i=0,n=k.low?9:26;i<n;i++){const o=[A,B,lip,D,sill][i%5],a=o===sill||o===lip?(i%2?.3:2.8)+.4*dice(i,3):.3+2.6*dice(i,4),v=.22+.55*dice(i,5),{p,n:m}=on(o,a,v),s=.34+.30*dice(i,6);if(abs(p[0]+.9)<.34&&p[2]>0)continue;for(let j=0;j<(k.low?2:4);j++)l.frond('fern',p[0],p[1],p[2],s*(.8+.4*dice(i,j+9)),s*.62,Math.atan2(m[0],m[2])+(j-1.5)*.62,.75-.1*j,1.5,{ao:.62+.3*dice(i,j),tint:C([0xc4dc98,0xa9c884,0xd6dc9c][i%3])})}
 for(let i=0,n=k.low?8:24;i<n;i++){const side=i%2,o=side?B:A,a=side?2.75+.35*sin(i*2):.42+.35*sin(i*1.7),v=.12+.62*i/n,{p,n:m}=on(o,a,v),y=Math.atan2(m[0],m[2]),s=.30+.26*dice(i,7);l.folded(dice(i,8)<.12?'oldleaf':'bigleaf',p[0]+m[0]*.10,p[1],p[2]+m[2]*.10,y+(dice(i,2)-.5)*1.2,.35,s*1.15,s*.8,1.9,.25,{ao:.55+.4*dice(i,1),sway:.25,tint:C(0xb9dc90)})}
 // A curtain of small ferns where the spring drips.
 for(let i=0,n=k.low?8:30;i<n;i++){const u=dice(i,31),o=i%3?lip:sill,a=.35+2.45*u,v=o===lip?.30+.38*dice(i,32):.55+.35*dice(i,32);if(abs(a-PI/2)<.34)continue;const {p,n:m}=on(o,a,v),s=.30+.26*dice(i,33);l.frond('fern',p[0],p[1],p[2],s,s*.6,Math.atan2(m[0],m[2])+(dice(i,34)-.5),.35,1.9,{ao:.75,tint:C([0xb9d88a,0x9cc070][i%2])})}
 // Orchids where a gardener has tied them on, with string.
 for(const [i,[o,a,v]] of ([[A,1.55,.60],[A,.95,.78],[B,1.45,.44],[D,1.65,.62],[lip,1.05,.5]] as [Rock,number,number][]).entries()){const {p,n}=on(o,a,v),c=C([0xb35fa6,0xc98ac0,0xe9dfe6][i%3]);l.tuft('strap',p[0],p[1]-.05,p[2],.34,.26,3,{tint:C(0xc4d8a0)});if(!k.low)for(let e=0;e<3;e++){const d=(e-1)*.35,h=.26+.10*e,x=p[0]+n[0]*(.10+h*.6)+d*.25,z=p[2]+n[2]*(.10+h*.6);line(k,M('plaster',0x7c8a48,{wear:0}),[[p[0],p[1],p[2]],[(p[0]+x)/2,p[1]+h*.75,(p[2]+z)/2],[x,p[1]+h*.6,z]],.005,4);for(let f=0;f<4;f++)l.face(f%2?'floretB':'floretA',x+.05*sin(f*2.4),p[1]+h*.6+.03-.055*f,z+.05*cos(f*2.4),[n[0]+.4*sin(f*3),.2,n[2]+.4*cos(f*2)],.11,f*1.3,{bloom:true,tint:c,sway:.5})}}
 // Along the foot, the forest.
 for(const [i,[x,z,s,n]] of ([[-5.45,1.75,1.05,10],[-4.9,2.25,.70,7],[-5.9,-1.2,1.05,9],[4.05,2.25,.85,8],[6.3,-.35,1.05,9],[3.25,-1.9,1.25,9],[-1.15,-2.35,1.3,10],[-3.2,-2.75,.95,8],[1.7,-2.55,.9,8],[6.0,1.95,.62,7],[-2.1,1.80,.52,6]] as const).entries())clump(g,x,0,z,s,n,i+2)
 if(!l.low)for(const [x,z,s] of [[-5.45,1.95,.95],[-1.0,-2.5,1.1],[3.6,2.3,.75],[6.15,.0,.95]] as const)for(let i=0;i<3;i++)l.tuft('heliconia',x+.14*sin(i*2.4),.05,z+.14*cos(i*2.4),.5*s,(.95+.25*dice(i,x))*s,2,{sway:.5})
 tuftsAlong(g,'fern',k.low?9:30,a=>{const t=a*2*PI;return [.2+6.4*cos(t),(abs(cos(t))>.62?2.0:2.6)*sin(t)]},.55,.42,{tint:C(0xb4d08a),gap:.40});tuftsAlong(g,'grass',k.low?8:26,a=>[-6.2+12.4*a,2.35+.35*sin(a*21)-(abs(a-.44)<.12?-.35:0)],.30,.22,{tint:C(0xc7d49a),gap:.5})
 const dead=[0x8a6a3a,0x6d4e2a,0xa88a48].map(C);fallen(g,'oldleaf',42,()=>[-6+12*r(),.012,(r()<.6?1.6+1.3*r():-2.6+r())],.20,dead);fallen(g,'bigleaf',18,()=>[-.7+1.3*(r()-.5)*2,.085,2.0+.7*(r()-.5)*2],.12,dead)
 // Somebody fills the buckets here, because the water is colder than from the hose.
 if(!k.low){for(const [x,z,c] of [[1.28,2.92,0x2a6f9a],[1.62,3.02,0xc9b02c]] as const){k.turn(M('plaster',c,{rough:.5,wear:.6}),[[0,0],[.115,0],[.150,.27],[.162,.275],[.160,.295],[.145,.29],[.112,.02],[0,.02]],x,0,z,{n:18});k.turn(M('glaze',0x28352f,{rough:.03,wear:0}),[[.142,.235],[0,.236]],x,0,z,{n:16})}k.in(1.28,.29,2.92,()=>k.bar(iron(0x9aa0a0,{metal:.6}),arc(0,0,.155,.14,0,PI,10),0,.008,0),{rx:1.2})}
}
// ---- the kiosk ----
const N=8,rc=1.72,kx=-1.25,kz=-.05,green=M('paint',0x3f6b52,{rough:.55,wear:.95}),cream=M('paint',0xd9d0b4,{rough:.55,wear:.95}),tin=M('zinc',0x7f9a86,{rough:.55,metal:.25,wear:.6}),fresh=M('zinc',0xaeb6b4,{rough:.4,metal:.7,wear:.3})
const corner=(i:number,q=rc):P2=>{const a=PI/2+PI/N+2*PI*i/N;return [q*cos(a),q*sin(a)]}
// Rust climbs from the foot of every casting, and runs from every joint.
const onGreen=over(0x3f6b52,0x7d4a2b),onCream=over(0xd9d0b4,0x8a5a3a),rusted=(to:P3)=>([x,y,z]:P3,n:P3):P3=>{const a=rough(x*3+2,y*1.5,z*3),s=noise(x*6,y*.7,z*6),low=step(1.05,.05,y),k=.86+.26*a,t=step(.60,.82,.50*a+.30*s+.52*low+.12*step(2.5,2.9,y));void n;return blend([k,k,k],to,t*.92)}
const kiosk=(g:G)=>{
 const {k,l,r}=g;fine(g,.85)
 k.in(kx,0,kz,()=>{
  // Two steps of granite, worn in the middle of the side where one stands and orders.
  aged(k,()=>{for(const [q,y,h] of [[2.42,.07,.15],[2.10,.215,.15]] as const)for(let i=0;i<N;i++){const a=corner(i,q),b=corner(i+1,q),L=hypot(b[0]-a[0],b[1]-a[1]),ang=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),n=k.low?1:i%3?2:3;for(let j=0;j<n;j++){const u=(j+.5)/n,w=L/n;k.box(M('granite',[0xa39d92,0x938d83,0xaea89c][(i+j)%3],{wear:.4}),a[0]*(1-u)*.90+b[0]*u*.90,y,a[1]*(1-u)*.90+b[1]*u*.90,w-.012,h,.42,{ry:ang,b:.02})}}
   for(let i=0;i<7;i++)for(let j=0;j<7;j++){const x=(i-3)*.53,z=(j-3)*.53;if(k.low?(i+j)%2||hypot(x,z)>1.6:hypot(x,z)>1.72)continue;k.box(M('clay',(i+j)%2?0xb5653f:0xd8c8a4,{rough:.6,wear:.5}),x,.285,z,k.low?.74:.522,.03,k.low?.74:.522,{b:.003,ry:k.low?PI/4:0})}},([x,y,z])=>{const a=rough(x*2,y*2,z*2),w=.72+.45*a-.18*step(.2,0,y);return [w,w,w*.96]})
  aged(k,()=>{
   for(let i=0;i<N;i++){const [x,z]=corner(i),n=k.low?6:10
    k.turn(green,k.low?[[.105,.30],[.085,.45],[.060,.58],[.050,1.4],[.048,2.45],[.095,2.70]]:[[.115,.30],[.115,.36],[.085,.39],[.095,.47],[.070,.52],[.058,.58],[.052,1.30],[.066,1.33],[.050,1.37],[.046,2.42],[.064,2.46],[.052,2.50],[.088,2.60],[.10,2.66],[.10,2.70]],x,0,z,{n})
    // Between them a lace of rings, and a scroll in each corner.
    const [X,Z]=corner(i+1),L=hypot(X-x,Z-z),ry=Math.atan2(-(Z-z),X-x);k.in((x+X)/2,0,(z+Z)/2,()=>{for(const y of [2.32,2.68])k.box(green,0,y,0,L,.035,.045);if(k.low)return
     const c=4,s=L/c;for(let j=0;j<c;j++){const u=(j-(c-1)/2)*s;if(i===2&&j===3)continue;k.bar(green,arc(u,2.50,s*.44,.155,0,2*PI,10).slice(0,-1),0,.016,.020,true);k.bar(green,arc(u,2.50,s*.18,.07,0,2*PI,6).slice(0,-1),0,.013,.016,true)}
     for(const e of [-1,1]){if(i===5&&e>0)continue;k.bar(green,[[e*L/2,1.86],[e*(L/2-.05),2.06],[e*(L/2-.17),2.22],[e*(L/2-.36),2.31]],0,.020,.024);k.bar(green,spiral(e*(L/2-.125),2.16,.105,1.4,e>0?0:PI,e,.12,11),0,.013,.018)}
    },{ry})}
  },rusted(onGreen))
  aged(k,()=>{
   // The counter goes round seven sides, boards behind it on two.
   for(let i=0;i<N;i++){const [x,z]=corner(i),[X,Z]=corner(i+1),L=hypot(X-x,Z-z),ry=Math.atan2(-(Z-z),X-x);if(i===3)continue
    k.in((x+X)/2,0,(z+Z)/2,()=>{const n=k.low?2:7;for(let j=0;j<n;j++){const w=(L-.13)/n;k.box(i===6&&j===4?M('wood',0xb59a72,{wear:.4}):cream,(j-(n-1)/2)*w,.78,.0,w-.006,.94,.022,{b:.003,rz:.004*sin(j*5+i)})}k.box(green,0,.34,.018,L-.10,.075,.03);k.box(green,0,1.20,.018,L-.10,.06,.03)},{ry})}
  },rusted(onCream))
  const slab=M('marble',0xd8d3c6,{wear:.6,rough:.45});for(let i=0;i<N;i++){if(i===3)continue;const [x,z]=corner(i,rc),[X,Z]=corner(i+1,rc),L=hypot(X-x,Z-z);k.in((x+X)/2*1.02,1.265,(z+Z)/2*1.02,()=>k.box(slab,0,0,0,L+.06,.035,.46,{b:.010}),{ry:Math.atan2(-(Z-z),X-x)})}
  // Roof of tin in eight fields, with a swing in it like a hat. One field has been replaced.
  const prof:P2[]=[[2.38,2.74],[2.05,2.86],[1.62,3.12],[1.22,3.50],[.90,3.86],[.66,4.06],[.58,4.12]],at=(t:number):P2=>{const j=min(prof.length-2,Math.floor(t*(prof.length-1))),u=t*(prof.length-1)-j;return [prof[j][0]*(1-u)+prof[j+1][0]*u,prof[j][1]*(1-u)+prof[j+1][1]*u]}
  aged(k,()=>{for(let i=0;i<N;i++){const [a0,b0]=[corner(i,1),corner(i+1,1)];k.skin(i===6?fresh:tin,k.low?1:4,k.low?3:9,(u,v)=>{const [q,y]=at(v),t=1-u,x=a0[0]*(1-t)+b0[0]*t,z=a0[1]*(1-t)+b0[1]*t;return [x*q,y-.035*sin(PI*u)*sin(PI*min(1,v*1.3))+.006*sin(u*25+v*9),z*q]},{t:.012,back:!k.low,scale:[1.5,2]});const p:P3[]=Array.from({length:k.low?3:9},(_,j)=>{const [q,y]=at(j/(k.low?2:8));return [a0[0]*q,y+.012,a0[1]*q]});limb(k,tin,p,.030,.022,k.low?3:6)
    if(!k.low)for(const u of [.33,.67]){const x=a0[0]*(1-u)+b0[0]*u,z=a0[1]*(1-u)+b0[1]*u,e=Array.from({length:7},(_,j)=>{const [q,y]=at(j/7);return [x*q,y+.004,z*q] as P3});limb(k,tin,e,.011,.009,4)}}
   for(let i=0;i<N;i++){const [x,z]=corner(i,.52);k.rod(green,[x,4.10,z],[x*.96,4.62,z*.96],.026,.024,5);const [X,Z]=corner(i+1,.50),ry=Math.atan2(-(Z-z),X-x);if(!k.low)for(let j=0;j<5;j++)k.in((x+X)/2*.98,4.20+j*.085,(z+Z)/2*.98,()=>k.box(cream,0,0,0,.36,.010,.07),{ry,rx:.6})}
   for(let i=0;i<N;i++){const [a0,b0]=[corner(i,1),corner(i+1,1)],up:P2[]=[[.74,4.60],[.62,4.72],[.42,4.98],[.18,5.22],[.05,5.40]];k.skin(tin,1,k.low?2:4,(u,v)=>{const j=min(3,Math.floor(v*4)),w=v*4-j,q=up[j][0]*(1-w)+up[j+1][0]*w,y=up[j][1]*(1-w)+up[j+1][1]*w,t=1-u;return [(a0[0]*(1-t)+b0[0]*t)*q,y,(a0[1]*(1-t)+b0[1]*t)*q]},{t:.01,back:false,scale:[.5,1]})}
   k.turn(cream,[[.46,4.60],[.70,4.61]],0,0,0,{n:8,rx:PI,s:[1,-1,1]});k.turn(green,[[.06,5.36],[.10,5.44],[.05,5.50],[.03,5.60],[.075,5.68],[.09,5.77],[.06,5.88],[.018,5.96],[.010,6.30],[0,6.31]],0,0,0,{n:10})
  },(p,n)=>{const [x,y,z]=p,a=rough(x*1.6,y*1.3,z*1.6),f=noise(Math.atan2(z,x)*9,hypot(x,z)*.8,2),t=step(.56,.80,a*.45+f*.40+.20*step(3.2,2.7,y));const w=.80+.34*a;return blend(blend([w,w,w],[2.0,.86,.48],t*.85),[.40,.46,.34],.6*step(.55,.8,noise(x*2,y*2,z*2+5))*max(0,n[1]))})
  aged(k,()=>{
   // Its hem: tin cut into tongues, two of them bent, one gone.
   for(let i=0;i<N;i++){const [x,z]=corner(i,2.36),[X,Z]=corner(i+1,2.36),L=hypot(X-x,Z-z),ry=Math.atan2(-(Z-z),X-x),c=k.low?3:7,s=L/c;k.in((x+X)/2,2.74,(z+Z)/2,()=>{k.box(green,0,.01,0,L,.05,.035);for(let j=0;j<c;j++){if(i===1&&j===4)continue;const u=(j-(c-1)/2)*s,p:P2[]=k.low?[[u-s*.48,0],[u,-.20],[u+s*.48,0]]:[[u-s*.47,0],[u-s*.47,-.09],[u-s*.24,-.15],[u,-.22],[u+s*.24,-.15],[u+s*.47,-.09],[u+s*.47,0]];k.in(0,0,0,()=>k.cut(cream,p,.0,.006,{b:.001}),{rx:i===4&&j===2?.7:.03*sin(j*3+i)})}},{ry})}
  },rusted(onCream))
  // What he sells.
  const nut=(x:number,y:number,z:number,i:number,cut=false)=>{const d=dice(i,2);k.ball(M('plaster',[0x6c8f38,0x7d9a3e,0x8f9a45,0x5c7f36][i%4],{rough:.5,wear:.2}),x,y,z,[.092+.018*d,.112+.02*d,.092+.018*d],k.low?5:9);if(cut&&!k.low){k.turn(M('plaster',0xefe6cc,{wear:0}),[[.055,.10],[.03,.125],[0,.127]],x,y,z,{n:9});k.rod(M('plaster',i%2?0xd24a3a:0xe9e2cf,{wear:0}),[x+.01,y+.10,z],[x+.05,y+.25,z+.03],.005,.005,5)}}
  for(const [i,[x,z]] of ([[-.30,1.62],[-.06,1.70],[.18,1.64]] as const).entries())nut(x,1.40,z,i+20,true)
  for(let i=0;i<(k.low?5:13);i++){const a=i*2.4,q=.09*sqrt(i);nut(-1.18+q*cos(a)*1.3,1.39+(i<3?.15:0),1.14+q*sin(a)*.9-.0,i)}
  k.box(M('zinc',0xc3c9c8,{rough:.4,metal:.5,wear:.6}),.72,.72,-.60,.86,.80,.56,{b:.03});k.box(M('plaster',0xe8e4d6,{wear:.6}),.72,1.14,-.60,.90,.07,.60,{b:.02});k.box(M('wood',0x7a5a3a),-.55,1.62,-1.36,1.5,.035,.22);for(let i=0;i<(k.low?3:9);i++)k.turn(M('glaze',[0x7a4a22,0xd9a63a,0x3f6b3a,0xe9e0cc][i%4],{rough:.15,wear:0}),[[.036,0],[.038,.16],[.014,.21],[.015,.27],[0,.275]],-1.18+i*.155,1.64,-1.36,{n:9})
  // The price has been wiped off and written again.
  k.in(.98,1.92,1.60,()=>{k.box(M('wood',0x6a4a30,{wear:.8}),0,0,0,.62,.50,.028);k.box(M('plaster',0x232b27,{rough:.95,wear:.3}),0,0,.004,.55,.43,.028);const w=M('plaster',0xd9d8cc,{rough:1,wear:0}),was=k.low;k.low=false;year(k,w,'COCO',0,.075,.022,.105,.13);k.low=was;year(k,w,'GELADO',0,-.045,.022,.075,.15);year(k,M('plaster',0xe0b94a,{rough:1,wear:0}),'R 9',0,-.18,.022,.095,.14)},{ry:.38});line(k,rope,[[.80,2.17,1.66],[.86,2.32,1.55]],.004,3);line(k,rope,[[1.18,2.17,1.52],[1.12,2.32,1.45]],.004,3)
  // A lamp that is lit all day, because the switch is behind the ice.
  k.rod(iron(0x24282a),[0,3.0,0],[0,2.36,0],.006,.006,4);k.turn(M('glaze',0xffd9a0,{rough:.4,glow:1.7,wear:0}),[[0,2.20],[.05,2.23],[.055,2.28],[.02,2.36]],0,0,0,{n:10})
 })
 // The palms were here first. The hammock hangs between one of them and a column.
 const [cx,cz]=corner(6),P:P3=[kx+cx+.06,1.72,kz+cz],Q:P3=[3.62,1.98,.62],hang=(t:number):P3=>[P[0]+(Q[0]-P[0])*t,P[1]+(Q[1]-P[1])*t-1.02*4*t*(1-t)*.92,P[2]+(Q[2]-P[2])*t];void cx
 for(const e of [0,1]){const a=e?Q:P,b=hang(e?.80:.20);for(let i=0;i<(k.low?3:9);i++){const u=(i/(k.low?2:8)-.5);line(k,rope,[a,[b[0]+.05*u,b[1]+.10*abs(u),b[2]+u*.92]],.0045,3)}k.turn(rope,[[.03,-.04],[.045,0],[.03,.04]],a[0],a[1],a[2],{n:7})}
 const cloths=[0xc9452f,0xe9d9b0,0x2f6f73,0xe9d9b0,0xd99a2e,0xe9d9b0,0xc9452f];for(let i=0;i<7;i++)k.skin(M('canvas',cloths[i],{rough:.95,wear:.3}),k.low?6:18,k.low?1:3,(u,v)=>{const w=(i+v)/7-.5,p=hang(.20+.60*u),s=.34+.10*sin(PI*u);return [p[0],p[1]+s*1.35*w*w*4*.62-.02*sin(u*19+i),p[2]+w*.98*(.86+.14*sin(PI*u))]},{t:.006,scale:[2,.14]})
 if(!k.low){k.in(2.05,.93,.52,()=>{k.turn(M('reed',0xd8c08a,{rough:1,wear:.1}),[[.24,.0],[.13,.03],[.115,.12],[.09,.16],[0,.17]],0,0,0,{n:18});k.turn(M('canvas',0x2b2a28),[[.122,.035],[.118,.075]],0,0,0,{n:16})},{rz:.35,rx:.2});for(const [x,z,a] of [[2.35,1.42,.4],[2.52,1.55,.9]] as const)k.in(x,.02,z,()=>k.cut(M('plaster',0x2f5f8a,{rough:.8,wear:.5}),[[-.05,-.13],[.045,-.13],[.055,.02],[.045,.12],[-.02,.14],[-.055,.05]],0,.022),{rx:-PI/2,ry:a})}
 // Heaps of husks, a cutlass in the block, the handcart they came on.
 for(let i=0;i<(k.low?5:24);i++){const a=i*2.4,q=.145*sqrt(i),h=max(0,.34-q*.55);k.ball(M('plaster',[0x7d9340,0x8f7a42,0x6a8638,0x9a7a48][i%4],{rough:.75,wear:.3}),3.25+q*cos(a)*1.25,.10+h*(i%3?.8:.2),-1.15+q*sin(a),[.12,.105,.11],k.low?5:7)}
 k.turn(M('bark',0x7a5f44,{wear:.2}),[[.23,0],[.21,.10],[.20,.46],[0,.465]],1.70,0,1.75,{n:14});k.turn(M('wood',0xc9a878,{wear:.8}),[[.195,.466],[0,.468]],1.70,0,1.75,{n:14});if(!k.low)k.in(1.72,.47,1.74,()=>{k.cut(iron(0x9aa3a5,{metal:.7,rough:.3}),[[-.02,.03],[.02,.0],[.035,.34],[-.03,.36]],0,.004);k.rod(M('wood',0x4a3222),[0,.35,0],[.01,.49,0],.016,.014,6)},{rz:-.35,ry:.6})
 k.in(3.55,0,1.2,()=>{const w=M('oak',0x9a7650,{wear:.9});for(let i=0;i<4;i++)k.box(w,0,.50,(i-1.5)*.20,1.25,.03,.19,{b:.005});for(const s of [-1,1]){k.box(w,0,.60,s*.40,1.25,.18,.025);k.box(w,0,.45,s*.33,1.9,.05,.05);const q=ring_(k.low?10:20,.30);k.in(-.12,.31,s*.46,()=>{k.bar(M('zinc',0x2a2b2c,{rough:.9}),q,0,.045,.045,true);if(!k.low)for(let i=0;i<7;i++)k.rod(iron(0x8a8f90),[0,0,0],[.28*cos(i*.9),.28*sin(i*.9),0],.004,.004,3);k.rod(iron(0x8a8f90),[0,0,-.05],[0,0,.05],.03,.03,7)})}k.rod(w,[.93,.45,-.36],[.93,.45,.36],.018,.018,6);k.rod(w,[.55,.42,.3],[.60,0,.32],.022,.02,5);for(let i=0;i<(k.low?4:12);i++)k.ball(M('plaster',[0x6c8f38,0x7d9a3e,0x8f9a45][i%3],{rough:.5,wear:.2}),-.45+(i%4)*.26,.62+(i>7?.16:0),((i>>2)%2-.5)*.32,[.11,.125,.11],k.low?5:8)},{ry:-.55})
 // Green round the back, where the drain of the ice box ends.
 for(const [i,[x,z,s,n]] of ([[-3.15,-1.25,1.05,10],[-2.2,-2.05,.9,8],[.35,-1.95,.95,9],[1.45,-1.45,.7,7],[-3.6,.45,.65,7],[4.15,-.65,.9,8]] as const).entries())clump(g,x,0,z,s,n,i+31);for(const [x,z,s,h] of [[-3.45,1.35,.55,0xb23326],[-3.05,1.75,.40,0xd08a2c],[4.7,.35,.5,0xb23326],[2.75,-1.75,.5,0xa8486a]] as const)bromeliad(k,x,.02,z,s,h,x*3+z,16)
 tuftsAlong(g,'fern',k.low?6:18,a=>{const t=PI*(.9+1.2*a);return [kx+2.75*cos(t),kz+2.65*sin(t)]},.5,.40,{tint:C(0xb4d08a),gap:.3});fallen(g,'oldleaf',26,()=>[-3.5+8*r(),.012,-1.8+3.6*r()],.18,[0x8a6a3a,0x6d4e2a].map(C))
}
const ring_=(n:number,q:number):P2[]=>Array.from({length:n},(_,i)=>[q*cos(2*PI*i/n),q*sin(2*PI*i/n)] as P2)
export const rio:readonly Isle[]=[
 {name:'The rocks of the spring',feet:[[-3.9,0,3.2,6],[0,0,3.4,9],[3.9,.1,3.1,6]],build:manned(boulders,[2.42,2.02,.35,6,.12]),grown:[[4.35,-1.55,14.5,9.5,'palm1'],[-5.7,-1.25,10.4,7.6,'palm1']]},
 {name:'The coconut kiosk',out:true,feet:[[-1.3,0,3.0,6.4],[2.6,0,2.5,4]],build:manned(kiosk,[kx-.15,kz-.35,.05,26,.30],[.95,2.12,2.6,11]),grown:[[3.85,.66,11.2,7.6,'palm1'],[2.75,-1.75,13.4,8.4,'palm1']]}
]
