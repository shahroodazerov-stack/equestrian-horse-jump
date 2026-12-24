// The fences of Paris around 1900, five of them beside the ironwork: a poster column, a
// corner of a café under its awning, a horse from a roundabout, a book stall of the quays
// and the zinc of a bar. Drawn like all wings outwards from the inner edge of the jump
// (fences-parts.ts), the front looks to +z. `mir` is true for the wing that is built from
// the other hand: what is written on it is laid the other way round first.
import {gilt,iron,lamp,M,painted,type Mat,type P2,type P3} from './fences-craft'
import {arc,black,course,CX,cos,max,min,PI,prism,sin,steel,type Job} from './fences-parts'
import {pic} from './fences-paint'
import {loft} from './gate-things'
const green=(wear=.5)=>painted(0x23503f,{wear,rough:.38}),oxblood=painted(0x5e2019,{wear:.45,rough:.28}),zinc=M('zinc',0xb3babb,{rough:.32,metal:.75,wear:.55}),rubber=M('rust',0x1b1a19,{rough:.95,wear:.2}),brass=M('brass',0xc39a50,{rough:.3,metal:1,wear:.35}),lime=M('stone',0xd9cfb8,{wear:.6,rough:.9}),glassy=(c:number)=>M('glaze',c,{rough:.05,wear:.05})
type R4=readonly [number,number,number,number]
const picture=(name:string,mir:boolean,rough=.75,part?:R4):Mat=>{const [a,b,c,d]=pic(5,name,part);return M('paint',0xffffff,{art:mir?[c,b,a,d]:[a,b,c,d],rough,wear:.35})}
// A hexagon head on its washer. Everything here has been taken apart and put up again.
const bolt=(k:Job['k'],x:number,y:number,z:number,r=.011)=>k.in(x,y,z,()=>{k.turn(steel,[[r*1.7,0],[r*1.7,.003],[0,.003]],0,0,0,{n:10});k.turn(steel,[[r,.003],[r,.010],[0,.011]],0,0,0,{n:6})},{rx:PI/2})
const foot=(k:Job['k'],x:number,z:number,s=.05)=>k.box(rubber,x,.011,z,s*1.5,.022,s*1.5,{b:.004})
// Cross of flat iron under a round thing, with a block of rubber at each end.
const cross=(k:Job['k'],m:Mat,x:number,r:number)=>{for(let i=0;i<4;i++)k.in(x,0,0,()=>{k.box(m,r*.55,.040,0,r*1.02,.036,.075,{b:.006});k.box(rubber,r*.98,.011,0,.09,.022,.09,{b:.004});k.box(m,r*.98,.040,0,.07,.030,.085,{b:.006})},{ry:PI/4+i*PI/2})}

// Bills are pasted over bills. Under the oldest one sees the green of the city.
function column({k,H}:Job,mir:boolean,turn:number){
 const g=green(.55),R=.285,top=H-.50,y0=.30;cross(k,iron(0x20352d,{wear:.6}),CX,.42)
 k.turn(g,[[R+.075,.055],[R+.080,.085],[R+.060,.10],[R+.060,.16],[R+.035,.185],[R+.030,.24],[R+.046,.262],[R+.046,.285],[R+.004,.30]],CX,0,0,{n:28});k.turn(painted(0x2c5b48,{wear:.7,rough:.6}),[[R,y0],[R,top]],CX,0,0,{n:28})
 for(let i=0;i<8;i++)k.in(CX,0,0,()=>{k.box(g,0,.13,R+.062,.10,.045,.008);k.ball(brass,0,.13,R+.068,.010,6)},{ry:i*PI/4})
 const bill=(name:string,a0:number,w:number,y:number,h:number,out:number,lift=0)=>{const a1=w/R;k.skin(picture(name,mir),8,3,(u,v)=>{const a=a0+(u-.5)*a1,q=R+out+(v<.02||u>.98?lift:0)+.0012*sin(u*9+v*7);return [CX+q*sin(a),y+h*v,q*cos(a)]},{t:.0008,back:false})}
 const h=top-y0-.05;for(const [i,n] of ['ride','hat','bill'].entries())bill(n,turn+i*2.02,.50,y0+.03+.012*i,min(h,.75),.004+.0015*i,.010);for(let i=0;i<3;i++)bill('small',turn+1.02+i*2.05,.235,y0+.10+.17*i,.235,.003,.006)
 // Cornice with a gallery of iron, eight sides of scales over it, a pine cone.
 k.turn(g,[[R+.004,top-.03],[R+.05,top],[R+.07,top+.03],[R+.07,top+.055],[R+.02,top+.065],[R+.02,top+.10],[R+.055,top+.115],[R+.055,top+.13],[R-.02,top+.14]],CX,0,0,{n:28})
 for(let i=0;i<16;i++)k.in(CX,top+.13,0,()=>{k.cut(g,[[-.05,0],[.05,0],[.045,.030],[.018,.050],[0,.075],[-.018,.050],[-.045,.030]],R+.045,.010,{b:0});if(i%2)k.ball(brass,0,.030,R+.052,.009,6)},{ry:i*PI/8})
 const dome:P2[]=[[R+.02,0],[R*.93,.06],[R*.72,.135],[R*.40,.20],[R*.20,.235],[R*.14,.27]];prism(k,painted(0x2c5b48,{wear:.6,rough:.45}),dome,8,CX,top+.135,0);for(let i=0;i<8;i++){const a=PI/8+i*PI/4;for(let j=0;j<4;j++){const [r,y]=dome[j],[q,s]=dome[j+1];k.rod(g,[CX+r*cos(a),top+.135+y,r*sin(a)],[CX+q*cos(a),top+.135+s,q*sin(a)],.011,.010,5)}}
 k.turn(brass,[[.045,.27],[.055,.285],[.030,.30],[.034,.315],[.046,.345],[.030,.385],[0,.41]],CX,top+.135,0,{n:12})
}

// The corner of a café: painted front, one pane with its lettering, a curtain on a brass
// rod, and an awning that has been out in the sun since the spring.
function cafe({k,H}:Job,mir:boolean){
 const x0=.30,x1=1.12,w=x1-x0,top=H-.12,m=oxblood,dark=painted(0x431611,{wear:.5,rough:.3})
 for(const x of [x0+.06,x1-.06]){k.box(m,x,.045,0,.10,.09,.80,{b:.012});for(const e of [-1,1]){foot(k,x,e*.36,.055);k.beam(m,[x-.001,.09],[x+.001,.30],e*.12,.05,.03);k.in(x,.19,e*.16,()=>k.box(m,0,0,0,.055,.30,.035),{rx:e*-.62});}bolt(k,x-.03,.62,.040);bolt(k,x+.03,.62,.040)}
 // Stiles and rails, tongue and groove between them.
 for(const x of [x0+.045,x1-.045])k.box(m,x,(top+.09)/2,0,.09,top-.09,.072,{b:.008});for(const [y,h] of [[.125,.07],[.60,.09],[top-.06,.12]] as const)k.box(m,CX,y,0,w-.18,h,.066,{b:.006});for(let i=0;i<5;i++)k.box(dark,CX+(i-2)*.128,.36,0,.124,.40,.034,{b:.005})
 for(const s of [-1,1])k.in(0,0,0,()=>{k.face(picture(s>0?'enamel':'street',mir,.16),s*CX,.365,.0225,.46,.21);for(const e of [-1,1])for(const q of [-1,1])bolt(k,s*CX+e*.205,.365+q*.080,.022,.006)},{ry:s>0?0:PI})
 // The pane, front and back, and its beads.
 for(const s of [-1,1])k.in(0,0,0,()=>{k.face({...picture('glass',mir,.07),wear:.04},s*CX,(top+.525)/2,.012,w-.18,top-.765);for(const [x,y,a,b] of [[CX-w/2+.098,(top+.525)/2,.016,top-.765],[CX+w/2-.098,(top+.525)/2,.016,top-.765],[CX,.653,w-.18,.016],[CX,top-.128,w-.18,.016]])k.box(brass,s*x,y,.018,a,b,.014,{b:.003})},{ry:s>0?0:PI})
 k.turn(brass,[[.004,0],[.018,.01],[.020,.05],[.012,.06],[.013,.09],[0,.092]],x1-.115,.60,.055,{n:10,rx:PI/2})
 // Fascia, box of the blind, two iron arms, plain cloth and a scalloped edge.
 k.box(dark,CX,top+.03,0,w+.04,.075,.11,{b:.012});k.box(brass,CX,top-.012,.058,w+.02,.010,.006);const Y=top-.02,Z=.47,D=.30;k.rod(iron(0x23282a),[x0,Y,.075],[x1,Y,.075],.028,.028,12);k.rod(iron(0x23282a),[x0-.01,Y-D,Z],[x1+.01,Y-D,Z],.010,.010,7);for(const x of [x0+.02,x1-.02]){k.rod(iron(0x23282a),[x,.98,.04],[x,Y-D,Z],.009,.009,6);k.ball(iron(0x23282a),x,.98,.04,.018,8)}
 const n=8;for(let i=0;i<n;i++){const c=M('canvas',0x74302a,{rough:.92,wear:.75}),edge=M('canvas',0xe6dcc2,{rough:.92,wear:.6}),a=x0-.005+(w+.01)*i/n,b=a+(w+.01)/n;k.skin(c,2,6,(u,v)=>[a+(b-a)*u,Y+.028-(D+.018)*v-.022*sin(PI*v)-.004*sin(PI*((u+i)%1)),.075+(Z-.065)*v],{t:.003,scale:[.10,.5]});k.skin(i%2?edge:c,6,2,(u,v)=>[a+(b-a)*u,Y-D+.010-(.052+.035*sin(PI*u))*v,Z+.012+.008*sin(v*2+i)],{t:.003,scale:[.10,.1]})}
 // One cane chair, turned to the sun.
 if(!k.low)k.in(CX+.10,0,.26,()=>{const c=M('oak',0x8c5a30,{rough:.4,wear:.5}),p=(a:number,r:number,y:number):P3=>[r*cos(a),y,r*sin(a)];for(const a of [.7,2.44,3.9,5.5])k.rod(c,p(a,.19,0),p(a,.155,.44),.011,.012,7);k.turn(c,[[.165,.425],[.180,.440],[.165,.455]],0,0,0,{n:20});k.turn(M('wicker',0xc9a766,{wear:.3}),[[.17,.452],[0,.446]],0,0,0,{n:20});for(const [r,h] of [[.165,.42],[.115,.35]]){let q:P3=[-r,.45,-.13];for(let i=1;i<=9;i++){const t=PI*i/9,e:P3=[-r*cos(t),.45+h*sin(t)**.75,-.13-.05*sin(t)];k.rod(c,q,e,.010,.010,6);q=e}};let q=p(0,.150,.20);for(let i=1;i<=10;i++){const e=p(i*PI/5,.150,.20);k.rod(c,q,e,.006,.006,5);q=e}},{ry:-.55})
}

// Off a roundabout that stood in the gardens for sixty summers: lime wood, gesso, eleven
// coats of paint, a twisted brass pole.
function carousel({k,H}:Job,coat:number,harness:number){
 const body=painted(coat,{rough:.24,wear:.6}),mane=painted(coat===0x2b211c?0xe9dfc8:0xc9a45a,{rough:.3,wear:.5}),strap=painted(harness,{rough:.25,wear:.4}),au=gilt({wear:.3}),hoof=painted(0x2a211b,{rough:.3}),R=.40
 // The drum with its mirrors and beads.
 cross(k,black,CX,.43);k.turn(painted(harness,{wear:.5}),[[R,.05],[R+.02,.075],[R-.01,.09],[R-.01,.19],[R+.025,.205],[R+.025,.232],[R-.03,.238],[0,.240]],CX,0,0,{n:30});for(let i=0;i<16;i++)k.in(CX,0,0,()=>{i%2?k.box(glassy(0xc3d2d2),0,.140,R-.006,.095,.070,.006,{b:0}):k.box(au,0,.140,R-.004,.018,.090,.012);k.ball(lamp(0xffe2a0,.35),0,.219,R+.026,.011,7)},{ry:i*PI/8})
 const y1=H-.06;k.rod(brass,[CX,.24,0],[CX,y1-.05,0],.017,.017,12);for(let i=0;i<26;i++){const a=(t:number):P3=>[CX+.018*cos(t*1.2),.26+t*(y1-.34)/26,.018*sin(t*1.2)];k.rod(brass,a(i),a(i+1),.007,.007,4)}
 // A half canopy: scallops of canvas on a ring, a ball on the tip.
 for(let i=0;i<12;i++){const a=i*PI/6,b=a+PI/6,c=M('canvas',i%3?0xe9dfc6:harness,{rough:.9,wear:.6});k.skin(c,3,5,(u,v)=>{const g=a+(b-a)*u,r=.03+.36*v;return [CX+r*cos(g),y1-.02-.19*v**1.5-.012*sin(PI*u)*v,r*sin(g)]},{t:.003,scale:[.2,.4]});k.skin(c,5,1,(u,v)=>{const g=a+(b-a)*u;return [CX+.392*cos(g),y1-.205-(.045+.035*sin(PI*u))*v,.392*sin(g)]},{t:.003,scale:[.2,.1]})}k.turn(au,[[.03,-.03],[.045,0],[.02,.02],[.034,.05],[0,.085]],CX,y1,0,{n:12});
 // The horse gallops outwards, away from the flag. It is carved, not cast: planes and
 // edges, a mane in locks, roses on the breast strap.
 const s=min(1,(H-.30)/1.30);k.in(CX-.015,.235,0,()=>{
  loft(k,body,[[-.285,.60,0,.03,.04],[-.265,.60,0,.082,.092],[-.185,.605,0,.108,.118],[-.07,.575,0,.100,.108],[.06,.575,0,.102,.116],[.155,.60,0,.096,.128],[.225,.635,0,.062,.095],[.245,.64,0,.02,.03]],14,2)
  loft(k,body,[[.135,.63,0,.075,.12],[.205,.72,0,.056,.098],[.265,.815,0,.045,.078],[.300,.90,0,.040,.062],[.312,.935,0,.02,.035]],12,2);loft(k,body,[[.265,.925,0,.030,.035],[.295,.918,0,.043,.062],[.345,.875,0,.040,.052],[.395,.815,0,.029,.036],[.425,.775,0,.028,.032],[.437,.757,0,.012,.014]],12,2)
  for(const e of [-1,1]){loft(k,body,[[.275,.955,e*.026,.012,.016],[.283,.985,e*.030,.012,.017],[.300,1.018,e*.030,.003,.004]],7,2);k.ball(glassy(0x17100c),.325,.905,e*.039,[.012,.013,.007],8);k.ball(M('glaze',0x3a1c18),.428,.772,e*.020,[.007,.008,.005],6)}
  // Legs in the gallop: two fold, two reach.
  const leg=(p:[number,number,number,number,number][])=>{loft(k,body,p,8,2);const a=p[p.length-1],b=p[p.length-2],l=Math.hypot(a[0]-b[0],a[1]-b[1]),dx=(a[0]-b[0])/l,dy=(a[1]-b[1])/l;k.rod(strap,[a[0]-dx*.030,a[1]-dy*.030,a[2]],[a[0]-dx*.014,a[1]-dy*.014,a[2]],.024,.024,9);k.rod(hoof,[a[0]-dx*.010,a[1]-dy*.010,a[2]],[a[0]+dx*.038,a[1]+dy*.038,a[2]],.020,.029,10);}
  leg([[.150,.56,.058,.045,.075],[.205,.475,.066,.036,.050],[.300,.425,.066,.026,.030],[.350,.385,.066,.024,.026],[.335,.300,.066,.017,.018],[.300,.235,.066,.019,.020]]);leg([[.150,.56,-.058,.045,.075],[.225,.500,-.066,.036,.048],[.330,.490,-.066,.026,.030],[.385,.470,-.066,.023,.025],[.420,.400,-.066,.016,.017],[.425,.335,-.066,.018,.019]])
  leg([[-.190,.56,.062,.058,.095],[-.170,.450,.074,.046,.066],[-.245,.370,.074,.027,.036],[-.300,.345,.074,.026,.030],[-.330,.235,.074,.017,.019],[-.300,.160,.074,.019,.020]]);leg([[-.190,.56,-.062,.058,.095],[-.205,.455,-.074,.046,.062],[-.300,.400,-.074,.027,.036],[-.350,.385,-.074,.026,.030],[-.405,.285,-.074,.017,.019],[-.390,.205,-.074,.019,.020]])
  // Mane and tail in carved locks.
  for(let i=0;i<8;i++){const t=i/7,x=.305-.165*t,y=.985-.235*t,e=i%2?1:-1;loft(k,mane,[[x-.012,y-.01,0,.012,.018],[x-.060,y-.020,e*.034,.014,.026],[x-.100,y-.075-.02*t,e*.050,.012,.022],[x-.150,y-.095-.03*t,e*.046,.004,.006]],6,2)}loft(k,mane,[[.300,.985,0,.012,.014],[.345,.945,0,.014,.016],[.368,.895,0,.006,.007]],7,2)
  for(const [e,l] of [[0,1],[.026,.86],[-.026,.90]])loft(k,mane,[[-.275,.665,e*.4,.018,.020],[-.345,.665,e,.026,.032],[-.395,.575,e*1.4,.030,.034],[-.392,.575-.13*l,e*1.6,.026,.028],[-.425,.575-.25*l,e*1.4,.012,.013],[-.445,.575-.29*l,e*1.2,.003,.003]],7,2)
  // A saddle with a gilt edge and a cloth under it, girth, breast strap, bridle.
  const over=(m:Mat,a:number,b:number,r:number,g:number,t:number)=>k.skin(m,12,3,(u,v)=>{const x=a+(b-a)*v,o=(u-.5)*2*g;return [x,.588+(.112+r)*cos(o),(.101+r)*sin(o)]},{t});over(painted(0xf0e4c6,{wear:.4}),-.135,.105,.006,1.75,.006);over(strap,-.115,.085,.013,1.55,.008);for(const x of [-.115,.085])k.in(x,.588,0,()=>k.bar(au,arc(0,0,.118,.129,PI/2-1.55,PI/2+1.55,14),0,.008,.010),{ry:PI/2})
  loft(k,strap,[[-.115,.745,0,.055,.030],[-.085,.725,0,.062,.022],[-.02,.708,0,.058,.018],[.045,.722,0,.050,.020],[.070,.745,0,.026,.024]],10,2);for(const [a,x,y] of [[.20,.02,.585],[.0,.17,.625]] as const)k.in(x,y,0,()=>k.bar(strap,arc(0,0,a?.112:.102,a?.126:.135,0,2*PI,18).slice(0,-1),0,.020,.012,true),{ry:PI/2,rz:a?0:.25});for(const e of [-1,1])for(let i=0;i<3;i++)k.ball(i%2?painted(0xf2d9c4):painted(0xc2485a,{wear:.2}),.185-.03*i,.57+.05*i,e*.104,[.022,.022,.012],8)
  for(const [x,y,r,q] of [[.395,.815,.035,.75],[.300,.925,.049,.55]])k.in(x,y,0,()=>k.bar(strap,arc(0,0,r,r*1.18,0,2*PI,14).slice(0,-1),0,.012,.008,true),{ry:PI/2,rx:0,rz:q});for(const e of [-1,1]){k.rod(strap,[.395,.822,e*.034],[.305,.935,e*.042],.006,.006,5);k.ball(au,.300,.930,e*.050,.012,8);k.rod(strap,[.405,.800,e*.032],[.10,.74,e*.050],.005,.005,5)}
 },{s})
}

// A box of a bookseller on the wall of the quay: tin painted in the green that the city
// asks for, the lid propped up, prints on a string.
function books({k,H,r}:Job,mir:boolean){
 const x0=.29,x1=1.13,w=x1-x0,h=.44;course(k,lime,x0+.02,x1-.02,0,.19,-.02,.32,2);course(k,lime,x0+.02,x1-.02,.19,h-.05,-.02,.31,3,.5);k.box(lime,CX,h-.022,-.02,w+.02,.050,.38,{b:.014})
 const g=green(.75),lid=min(H-.10,1.42),y0=h+.006,D=.36,H1=.225
 for(const z of [-.15,.13])k.box(iron(0x23282a,{wear:.8}),CX,y0+.008,z,w-.06,.016,.035);k.box(g,CX,y0+.026,0,w,.016,D);k.box(g,CX,y0+.10,D/2-.006,w,.135,.012,{b:.004});k.box(g,CX,y0+H1/2+.02,-D/2+.006,w,H1,.012)
 for(const x of [x0+.006,x1-.006])k.in(x,y0+.02,0,()=>k.cut(g,[[-D/2,0],[D/2,0],[D/2,H1],[-D/2,.15]],0,.012,{b:.002}),{ry:PI/2});k.box(zinc,CX,y0+.170,D/2-.002,w+.008,.010,.022)
 // Spines, thick and thin, leather and paper, one lies across, two are leaning.
 const skins=[0x6b2a22,0x2f4a3b,0xb08a4a,0x2a3350,0xd9cba8,0x7a5230,0xc9b98c,0x4a1f2a,0x8a8f78,0xe2d8bf],row=(z:number,y:number,a:number,b:number)=>{let x=a;while(x<b-.02){const t=min(b-x,.017+.030*r()*r()),q=.135+.05*r(),c=skins[(r()*skins.length)|0],e=r()<.12?.16:0;k.box(M('canvas',c,{rough:.7,wear:.6}),x+t/2+e*.05,y+q/2,z,t-.002,q,.115,{rz:-e,b:.003});if(t>.028)for(const v of [.22,.78])k.box(brass,x+t/2+e*.05,y+q*v,z+.0585,t-.004,.005,.002,{b:0,rz:-e});x+=t+e*.05}}
 row(.075,y0+.036,x0+.03,x1-.03);k.box(g,CX,y0+.085,-.075,w-.03,.012,.15);row(-.065,y0+.092,x0+.03,x1-.22);for(let i=0;i<4;i++)k.box(M('canvas',skins[(i*3+1)%10],{rough:.7,wear:.6}),x1-.12+.01*(i%2),y0+.104+i*.024,-.068,.155,.022,.115,{b:.003,ry:.08*(i%3-1)})
 // Lid, leaning back a little on its stay, and what is pinned into it.
 k.in(CX,y0+H1+.02,-D/2,()=>{const L=lid-y0-H1-.02;k.box(g,0,L/2,-.006,w,L,.012);for(const s of [-1,1])k.box(g,s*(w/2-.006),L/2,.035,.012,L,.075,{b:.003});k.box(g,0,L-.006,.035,w,.012,.075,{b:.003});k.box(zinc,0,L+.004,.034,w+.014,.008,.088)
  const p=(n:string,x:number,y:number,a:number,b:number,q:number,part?:R4)=>k.in(x,y,.006,()=>{k.box(M('canvas',0xf1ead8,{rough:.9,wear:.1}),0,0,0,a+.026,b+.026,.003,{b:0});k.face(picture(n,mir,.8,part),0,0,.0022,a,b);k.box(M('oak',0xc9a878),-.02,b/2+.014,.006,.010,.040,.010);},{rz:q})
  const f=min(1,L/.60);p('ride',-.27,L*.56,.20*f,.30*f,.02);p('small',.005,L*.62,.21*f,.21*f,-.015);p('hat',.27,L*.55,.20*f,.30*f,.025);k.rod(M('reed',0xd9cba6),[-w/2+.02,L*.56+.17*f,.012],[w/2-.02,L*.56+.165*f,.012],.003,.003,4);k.face(picture('street',mir,.16),0,L*.17,.004,.34,.155);for(const e of [-1,1])bolt(k,e*.15,L*.17,.004,.005)
 },{rx:-.10});for(const x of [x0+.03,x1-.03])k.rod(zinc,[x,y0+.18,.10],[x,y0+H1+.32,-.185],.005,.005,5)
 k.box(brass,CX+.33,y0+.12,D/2+.012,.045,.045,.018,{b:.006});k.in(CX+.33,y0+.145,D/2+.012,()=>k.bar(steel,arc(0,0,.016,.022,0,PI,8),0,.007,0));k.rod(M('oak',0x8a5a34),[CX-.36,h,.21],[CX-.33,y0+.17,.19],.010,.010,6)
}

// Pewter that people call zinc, mahogany under it, a rail for the boots.
function bar({k,l,H}:Job,mir:boolean){
 void H;const x0=.29,x1=1.13,w=x1-x0,h=.94,m=M('oak',0x6d2f1c,{rough:.2,wear:.35}),d=M('oak',0x4a2114,{rough:.25,wear:.4})
 for(const x of [x0+.07,x1-.07])for(const z of [-.12,.12]){k.box(d,x,.045,z,.09,.09,.09,{b:.01});foot(k,x,z,.06)}k.box(d,CX,.12,0,w,.09,.34,{b:.012});k.box(m,CX,.50,0,w-.03,.70,.27,{b:.008});for(const x of [x0+.045,CX,x1-.045])for(const s of [-1,1]){k.box(m,x,.50,s*.142,.075,.70,.022,{b:.006});k.box(brass,x,.80,s*.156,.030,.050,.010,{b:.004})}for(const s of [-1,1])for(const x of [CX-.19,CX+.19]){k.box(d,x,.50,s*.138,.285,.52,.010,{b:.004});k.box(m,x,.50,s*.143,.225,.46,.014,{b:.006})}
 for(const s of [-1,1])k.in(0,0,0,()=>{k.face(picture('enamel',mir,.14),s*CX,.585,.156,.40,.185);for(const e of [-1,1])for(const q of [-1,1])bolt(k,s*CX+e*.180,.585+q*.072,.156,.005)},{ry:s>0?0:PI})
 k.box(d,CX,h-.075,0,w+.01,.035,.36,{b:.010});k.turn(zinc,[[0,-w/2-.02],[.030,-w/2-.02],[.030,w/2+.02],[0,w/2+.02]],CX,h-.030,.185,{n:12,rz:PI/2});k.turn(zinc,[[0,-w/2-.02],[.030,-w/2-.02],[.030,w/2+.02],[0,w/2+.02]],CX,h-.030,-.185,{n:12,rz:PI/2});k.box(zinc,CX,h-.030,0,w+.04,.060,.37,{b:.004})
 for(const x of [x0+.09,x1-.09]){k.rod(brass,[x,.20,.13],[x,.20,.215],.010,.010,7);k.ball(brass,x,.20,.215,.020,8)}k.rod(brass,[x0+.02,.20,.215],[x1-.02,.20,.215],.014,.014,9)
 // What stands on it at eleven in the morning.
 const siphon=(x:number,z:number,c:number)=>{k.turn(glassy(c),[[.040,0],[.046,.01],[.046,.13],[.038,.17],[.018,.205],[.016,.225]],x,h,z,{n:16});k.turn(zinc,[[.020,.215],[.022,.235],[.016,.25],[.016,.275],[0,.285]],x,h,z,{n:12});k.rod(zinc,[x,h+.262,z],[x+.055,h+.245,z+.02],.007,.005,6);k.rod(zinc,[x,h+.280,z],[x-.035,h+.292,z],.005,.004,5)}
 siphon(x0+.12,-.05,0x4f7fa0);siphon(x0+.235,.02,0x7fa58a);k.turn(M('brass',0xa9622f,{rough:.25,metal:1,wear:.3}),[[.075,0],[.08,.01],[.075,.14],[.085,.15],[.082,.17],[.03,.215],[.016,.225],[.020,.245],[0,.255]],x1-.16,h,-.05,{n:20});k.rod(brass,[x1-.16,h+.04,.02],[x1-.16,h+.035,.075],.008,.006,6);for(const [x,z] of [[CX+.02,.08],[CX+.10,.03],[CX+.05,-.05]])k.turn(M('glaze',0xdfe8e4,{rough:.04,wear:0}),[[.022,0],[.006,.006],[.006,.03],[.024,.05],[.028,.085],[.0265,.085],[.022,.052],[0,.036]],x,h,z,{n:12})
 // A jug with whatever the market had, two heads already hanging.
 k.turn(M('glaze',0xf1ede0,{rough:.15,wear:.2}),[[.04,0],[.058,.04],[.055,.09],[.038,.13],[.044,.15],[.040,.15]],CX-.10,h,-.06,{n:16});l.dome('broad',[CX-.10,h+.20,-.06],[.10,.08,.10],16,.11,{from:-.4});l.dome('roses',[CX-.10,h+.23,-.06],[.11,.10,.11],14,.10,{bloom:true,from:-.2});for(const [a,b] of [[.13,.10],[-.13,.13]])l.dome('roses',[CX-.10+a,h+b,-.03],[.02,.02,.02],1,.09,{bloom:true,shade:.4})
}
// Which fence of the course wears what. The ironwork keeps the first and every fifth.
export type Paris=(j:Job,mir:boolean)=>void
export function parisian(num:number,v:number):Paris|undefined{
 if(!v)return
 if(v===1)return num%12===4?j=>carousel(j,0xece2cd,0x7a2c2a):num%12===8?j=>carousel(j,0x2b211c,0x2a5a4e):num%4===2&&num%3===0?cafe:(j,mir)=>column(j,mir,num%4?.55:2.6)
 return num%4===3&&num!==7?books:num===13?books:bar
}
