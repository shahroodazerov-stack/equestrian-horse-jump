// The fences of Paris around 1900, five of them beside the ironwork: a poster column, a
// corner of a café under its awning, a horse from a roundabout, a book stall of the quays
// and the zinc of a bar. Drawn like all wings outwards from the inner edge of the jump
// (fences-parts.ts), the front looks to +z. `mir` is true for the wing that is built from
// the other hand: what is written on it is laid the other way round first.
import {gilt,iron,lamp,M,painted,type Mat,type P2,type P3} from './fences-craft'
import {arc,black,course,CX,cos,max,min,PI,prism,sin,steel,tube,type Job} from './fences-parts'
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
  // Its back, which the rider sees who has jumped: battens, long hinges, the number the city gave it.
  for(const x of [-w*.36,w*.02,w*.37])k.box(green(.95),x,L/2,-.019,.060,L-.03,.014,{b:.003});k.box(green(1),0,L*.80,-.022,w-.03,.052,.014,{b:.003});for(const s of [-1,1]){k.box(iron(0x23282a,{wear:.9}),s*w*.36,.10,-.030,.030,.20,.006,{b:.002});if(!k.low)for(const y of [.05,.16])bolt(k,s*w*.36,y,-.034,.005)}k.in(w*.19,L*.45,-.0145,()=>k.face(picture('enamel',mir,.14),0,0,.001,.20,.095),{ry:PI});k.in(-w*.17,L*.43,-.0135,()=>k.face(picture('bill',mir,.8),0,0,.001,.17,.25),{ry:PI,rz:.03})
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
// ---------------------------------------------------------------- the iron of the city
// Four more, cast and riveted: the mouth of the underground, a bridge, a lamp, a news stand.
// Cast iron has thick edges and soft corners, and every coat of paint has made them softer.
const cast=iron(0x45705c,{rough:.42,wear:.85}),pale=iron(0x5d8a72,{rough:.46,wear:.9}),slate=iron(0x34485a,{rough:.45,wear:.9}),night=iron(0x23382f,{rough:.38,wear:.75}),amber=lamp(0xff9a38,1.15),milk=lamp(0xffecc8,1.05),stones=[0xc9bb9b,0xb9a988,0xd2c6aa,0xaa9c80].map(c=>M('stone',c,{rough:.93,wear:.85})),grit=M('soil',0x9d8059,{rough:1,wear:0})
// On Performance a bend has half its points.
let fewer=false
const smooth=(q:readonly P2[],n=4)=>{if(fewer)n=max(1,n>>1);const o:P2[]=[];for(let i=0;i<q.length-1;i++){const a=q[max(0,i-1)],b=q[i],d=q[i+1],e=q[min(q.length-1,i+2)];for(let j=0;j<n;j++){const t=j/n,f=(m:0|1)=>.5*(2*b[m]+(d[m]-a[m])*t+(2*a[m]-5*b[m]+4*d[m]-e[m])*t*t+(3*b[m]-a[m]-3*d[m]+e[m])*t*t*t);o.push([f(0),f(1)])}}o.push(q[q.length-1]);return o}
const along=(q:readonly P2[],t:number):P2=>{const u=max(0,min(.9999,t))*(q.length-1),i=u|0,f=u-i;return [q[i][0]+(q[i+1][0]-q[i][0])*f,q[i][1]+(q[i+1][1]-q[i][1])*f]}
// Sand that a rake has left against a foot.
const heap=(k:Job['k'],x:number,z:number,a:number,b:number,h:number)=>k.skin(grit,k.low?6:12,3,(u,v)=>{const e=u*2*PI,r=(1-v)*(1+.16*sin(e*3+x*9));return [x+a*r*cos(e),.001+h*v*(1.6-.6*v),z-b*r*sin(e)]},{t:0,back:false,scale:[.8,.2]})
// The plate of the house that has paid for the fence, on two screws, one of them newer.
const plate=(k:Job['k'],mir:boolean,name:string,x:number,y:number,z:number,w:number,h:number)=>{k.box(black,x,y,z-.004,w+.016,h+.016,.006,{b:.002});k.face(picture(name,mir,.22),x,y,z,w,h);for(const e of [-1,1])bolt(k,x+e*(w/2-.014),y,z,.0045)}

// A stem that grows out of the ground, leans over the jump and lets a bud of amber hang.
export function metro({k,H}:Job,mir:boolean){
 fewer=k.low
 const top=H-.03,S=top/1.52,base=M('granite',0x8f8a80,{rough:.9,wear:.7})
 k.box(base,CX+.02,.055,0,.90,.11,.46,{b:.018});k.box(base,.98,.145,0,.30,.075,.34,{b:.016});for(const [x,z,a,b,h] of [[.40,.24,.20,.09,.05],[.92,.25,.30,.10,.06],[.75,-.25,.36,.09,.05]] as const)heap(k,x,z,a,b,h)
 for(const x of [.36,1.10])for(const e of [-1,1]){k.box(steel,x,.114,e*.17,.06,.008,.09);bolt(k,x,.118,e*.17+.0,.012)}
 // Main stem with a second and a third that leave it one after the other.
 const line=(q:P2[])=>smooth(q.map(([x,y])=>[x,y*S] as P2),6),main=line([[.985,.12],[1.005,.40],[1.03,.72],[1.015,1.02],[.93,1.29],[.77,1.455],[.60,1.47],[.505,1.375],[.500,1.27]]),side=line([[1.03,.12],[1.055,.44],[1.10,.78],[1.13,1.00],[1.10,1.17],[1.02,1.215],[.98,1.15]]),low=line([[.94,.12],[.93,.40],[.86,.70],[.72,.86],[.56,.90],[.44,.86]])
 const run=(m:Mat,q:P2[],r:(t:number)=>number,z:(t:number)=>number,n:number,ring=9)=>tube(k,m,t=>{const [x,y]=along(q,t);return [x,y,z(t)]},r,k.low?n>>1:n,k.low?6:ring)
 run(cast,main,t=>.050-.030*t+.028*Math.exp(-t*16)+.010*Math.exp(-(((t-.40)/.05)**2)),()=>0,38,11)
 run(pale,side,t=>.030-.016*t+.012*Math.exp(-(((t-1)/.10)**2)),t=>.045*Math.exp(-t*2),22);run(cast,low,t=>.027-.013*t+.012*Math.exp(-(((t-1)/.10)**2)),t=>.040*(1-t),20)
 // Where they part the metal folds like the foot of a leaf.
 for(const [x,y,s,a] of [[1.018,.60*S,1,-.10],[1.02,.98*S,.8,.35],[.90,.40*S,.8,.5]] as const)k.in(x,y,.045,()=>{for(const e of [-1,1])k.skin(cast,k.low?3:6,k.low?4:8,(u,v)=>{const w=.060*s*sin(PI*min(1,.12+v*.88))*(1-.3*v);return [e*w*u+.004*e,.24*s*(v-.35),.030*s*(1-u*u)*(1-.5*v)+.020*s*v*v]},{t:.004})},{rz:a,s:1})
 // The bud: four leaves of iron hold a drop of glass.
 const [bx,by]=main[main.length-1];k.in(bx,by,0,()=>{k.turn(cast,[[.020,.05],[.036,.02],[.046,-.012],[.030,-.02]],0,0,0,{n:12});k.turn(amber,[[.030,-.012],[.056,-.055],[.064,-.10],[.052,-.155],[.026,-.195],[0,-.205]],0,0,0,{n:k.low?8:16});for(let i=0;i<4;i++)k.in(0,0,0,()=>k.skin(cast,3,k.low?3:6,(u,v)=>{const y=.01-.135*v,r=(y>-.055?.050:.064)+.006,w=.030*(1-v)*(1+v);return [(u-.5)*2*w,y,r*sin(PI*min(1,.30+v*.45))*1.02]},{t:.004}),{ry:i*PI/2+.4})},{rz:-.06})
 // The balustrade: rails on two posts, shields that are all of one casting and do not all hang alike.
 const x0=.295,x1=.90,y1=.90*S;k.box(cast,x0+.015,(y1+.11)/2,0,.040,y1-.11,.050,{b:.008});k.turn(cast,[[.032,0],[.040,.018],[.026,.035],[.032,.058],[0,.085]],x0+.015,y1,0,{n:12});for(const y of [.20,y1-.035])k.box(cast,(x0+x1)/2,y,-.012,x1-x0,.034,.030,{b:.007})
 for(const [i,x] of [.445,.700].entries())k.in(x,(.20+y1-.035)/2,-.006,()=>{const h=(y1-.255)/2;for(const e of [-1,1]){k.bar(cast,smooth([[0,-h],[e*.055,-h*.72],[e*.112,-h*.28],[e*.108,h*.22],[e*.060,h*.50],[e*.018,h*.28],[e*.040,h*.06],[e*.066,h*.14]]),0,.021,.026);k.bar(pale,smooth([[e*.108,h*.22],[e*.112,h*.62],[e*.070,h*.92],[e*.03,h]]),0,.015,.020)}
  k.cut(pale,smooth([[0,-h*.62],[.040,-h*.34],[.046,-.01],[.022,h*.20],[0,h*.26],[-.022,h*.20],[-.046,-.01],[-.040,-h*.34],[0,-h*.62]]).slice(0,-1),.002,.026,{b:.007});k.ball(cast,0,-.045,.030,[.022,.030,.012],9)},{rz:i?.012:-.006})
 for(const s of [-1,1])k.in(0,0,0,()=>plate(k,mir,'street',s*.572,y1+.075,.012,.36,.118),{ry:s>0?0:PI});for(const x of [.44,.70])k.rod(cast,[x,y1-.02,0],[x,y1+.03,0],.008,.008,6)
 bolt(k,.36,.20,.006,.007);bolt(k,.86,.20,.006,.007)
}

// Half an arch of a railway bridge on its pier. The river goes under the poles.
export function bridge({k,H}:Job,mir:boolean){
 const px=.985,deck=1.06,R=.60,ox=.27,oy=.40;for(const [i,[y0,y1,w,d]] of ([[0,.17,.38,.56],[.17,.33,.34,.50],[.33,.50,.32,.46],[.50,.66,.32,.46],[.66,.83,.32,.46],[.83,1.0,.32,.46]] as const).entries())if(i%2)k.box(stones[i%4],px,(y0+y1)/2,0,w-.004,y1-y0-.006,d,{b:.012});else for(const e of [-1,1])k.box(stones[(i+(e>0?1:3))%4],px+e*w/4,(y0+y1)/2,.004*e,w/2-.006,y1-y0-.006,d,{b:.012})
 k.box(stones[2],px,1.018,0,.37,.035,.50,{b:.01});heap(k,px-.05,.30,.28,.09,.06);heap(k,px,-.29,.22,.08,.05)
 // Two ribs with a web of flats between flanges, tied across.
 const n=k.low?4:7,at=(r:number,a:number):P2=>[ox+r*sin(a),oy+r*.95*cos(a)];for(const z of [-.155,.155]){for(const [r,t] of [[R-.045,.014],[R+.045,.014]] as const)k.bar(slate,Array.from({length:k.low?7:13},(_,i)=>at(r,i*PI/2/(k.low?6:12)*.96)),z,t,.060);for(let i=0;i<n;i++){const a=i*PI/2/n*.96,b=(i+1)*PI/2/n*.96;k.beam(slate,at(R-.045,i%2?b:a),at(R+.045,i%2?a:b),z,.024,.008,.001);if(!k.low)for(const r of [R-.045,R+.045]){const [x,y]=at(r,a);k.ball(slate,x,y,z+Math.sign(z)*.032,.0075,5)}}
  // Uprights from the arch to the roadway, each as long as it has to be.
  for(let i=0;i<4;i++){const x=.33+i*.145,q=min(1,(x-ox)/(R+.045)),y=oy+(R+.045)*.95*Math.sqrt(1-q*q);if(deck-y>.05)k.box(slate,x,(y+deck)/2,z,.030,deck-y,.022,{b:.002})}}
 for(let i=0;i<(k.low?2:4);i++){const [x,y]=at(R,.1+i*.42);k.rod(slate,[x,y,-.15],[x,y,.15],.011,.011,6)}
 k.box(slate,(ox+1.165)/2,deck+.022,0,1.165-ox,.046,.40,{b:.004});if(!k.low)for(let i=0;i<8;i++)for(const s of [-1,1])k.ball(slate,.30+i*.118,deck+.022,s*.201,.007,5)
 // Parapet: a rail, rings between the bars, one bar bent since the lorry.
 for(const z of [-.17,.17]){k.box(slate,.70,deck+.285,z,.88,.026,.034,{b:.006});k.box(slate,.70,deck+.075,z,.88,.016,.020);for(let i=0;i<(k.low?4:8);i++){const x=.29+i*(k.low?.273:.117);k.rod(slate,[x,deck+.045,z],[x+(i===5&&z>0?.018:0),deck+.275,z],.0075,.0075,5);if(!k.low&&i<7)k.bar(slate,arc(x+.0585,deck+.18,.034,.050,0,2*PI,12).slice(0,-1),z,.008,.010,true)}}
 // On the pier a wreath of bronze with the arms of nobody, and a lamp over it.
 k.in(px,.70,.236,()=>{const m=M('brass',0x6f7f5c,{rough:.55,metal:.7,wear:.8});for(let i=0;i<(k.low?8:15);i++){const a=-PI/2+.45+i*(2*PI-.9)/(k.low?7:14);k.in(.082*cos(a),.096*sin(a),.004,()=>k.ball(m,0,0,0,[.034,.013,.010],6),{rz:a+PI/2+(i%2?.5:-.5)})}k.cut(m,[[0,-.055],[.042,-.022],[.042,.050],[-.042,.050],[-.042,-.022]],0,.014,{b:.005})})
 const y=1.035;k.turn(night,[[.075,0],[.078,.02],[.050,.045],[.034,.09],[.040,.11],[.020,.14],[.016,H-y-.30],[.030,H-y-.285],[.022,H-y-.265]],px,y,0,{n:14});k.turn(milk,[[.030,0],[.076,.055],[.090,.115],[.070,.175],[.030,.205]],px,H-.275,0,{n:k.low?8:16});k.turn(night,[[.045,.195],[.040,.215],[.012,.235],[0,.262]],px,H-.275,0,{n:10})
 for(const s of [-1,1])k.in(0,0,0,()=>plate(k,mir,'street',s*.56,deck-.075,.176,.30,.100),{ry:s>0?0:PI})
}

// A candelabra of the boulevard, or its poor cousin from the side street.
export function lamppost({k,l,H,r}:Job,mir:boolean,poor:boolean){
 fewer=k.low
 const m=night,x=CX+.04,T=H-.02;void r
 for(let i=0;i<4;i++)k.in(x,0,0,()=>{k.box(m,0,.022,.225,.09,.030,.30,{b:.006});k.turn(steel,[[.014,.037],[.014,.047],[0,.049]],0,0,.30,{n:6});k.box(rubber,0,.006,.345,.10,.012,.07)},{ry:i*PI/2+PI/4});heap(k,x+.1,.22,.24,.10,.045)
 prism(k,m,[[.215,.036],[.215,.10],[.190,.125],[.180,.31],[.200,.325],[.200,.35],[.120,.385]],8,x,0,0);if(!k.low)for(let i=0;i<8;i++)k.in(x,.215,0,()=>k.box(pale,0,0,.170,.085,.125,.008,{b:.003}),{ry:i*PI/4})
 // The shaft swells and is fluted; bills have been scraped off it at the height of a hand.
 const t0=.385,t1=T-(poor?.44:.40);k.skin(m,k.low?10:42,k.low?4:7,(u,v)=>{const a=-u*2*PI,q=(.062-.026*v+.014*sin(PI*min(1,v*2.4)))*(1+(v>.05&&v<.93?.055*cos(a*12):.10));return [x+q*cos(a),t0+(t1-t0)*v,q*sin(a)]},{t:0,back:false,scale:[.35,1]})
 for(const [y,q] of [[t0+.015,.080],[t0+(t1-t0)*.52,.068],[t1-.02,.052]] as const)k.turn(m,[[q*.75,-.022],[q,-.010],[q,.010],[q*.75,.022]],x,y,0,{n:16})
 k.skin(M('canvas',0xcfc4a8,{rough:.95,wear:.8}),5,3,(u,v)=>{const a=.4+u*1.2,q=.0665-.004*v;return [x+q*sin(a),.86+(.13+.03*sin(u*9))*v,q*cos(a)]},{t:.0006,back:false})
 if(poor){
  // A square lantern on a cross bar, where the ladder used to lean.
  k.rod(m,[x-.17,t1-.10,0],[x+.17,t1-.10,0],.011,.011,8);for(const e of [-1,1])k.ball(m,x+e*.17,t1-.10,0,.018,8);prism(k,milk,[[.085,.05],[.150,.29]],4,x,t1,0);prism(k,m,[[.045,-.02],[.095,.03],[.095,.052]],4,x,t1,0);prism(k,m,[[.176,.285],[.172,.300],[.085,.365],[.060,.375],[.066,.405],[.020,.430]],4,x,t1,0);k.ball(m,x,t1+.44,0,.016,8);for(let i=0;i<4;i++){const a=PI/4+i*PI/2;k.rod(m,[x+.088*cos(a),t1+.05,.088*sin(a)],[x+.153*cos(a),t1+.29,.153*sin(a)],.008,.008,5)}
  // A pot of the concierge hangs from the bar, and it is dry.
  k.rod(steel,[x-.13,t1-.11,0],[x-.13,t1-.25,0],.003,.003,4);k.turn(M('clay',0xa8623f,{rough:.9,wear:.7}),[[.030,0],[.052,.075],[.057,.076],[.057,.092],[.048,.092]],x-.13,t1-.345,0,{n:12});l.dome('geranium',[x-.13,t1-.235,0],[.085,.060,.085],k.low?4:11,.085,{from:-.5})
 }else{
  // Arms like the horns of a goat, a globe on each and one in the middle, higher. One is out.
  for(const [i,a] of [.18,.18+PI].entries())k.in(x,t1,0,()=>{const q=smooth([[.02,-.10],[.09,-.15],[.17,-.10],[.195,-.01],[.185,.045]]);tube(k,m,t=>{const [u,y]=along(q,t);return [u,y,0]},t=>.017-.006*t,k.low?6:14,k.low?5:8);k.bar(m,smooth([[.05,-.02],[.10,-.03],[.13,-.075],[.10,-.10],[.085,-.075]]),0,.011,.014);k.turn(m,[[.014,.03],[.042,.055],[.050,.075],[.034,.080]],.185,0,0,{n:12});k.ball(i?lamp(0xe8dfca,.25):milk,.185,.150,0,.078,k.low?8:16);k.turn(m,[[.026,.222],[.020,.236],[0,.262]],.185,0,0,{n:9})},{ry:a})
  k.turn(m,[[.040,-.01],[.058,.03],[.030,.06],[.026,.14],[.050,.165],[.056,.185],[.036,.190]],x,t1,0,{n:14});k.ball(milk,x,t1+.268,0,.084,k.low?8:16);k.turn(m,[[.028,.345],[.022,.360],[0,.392]],x,t1,0,{n:9})
 }
 for(const s of [-1,1])k.in(0,0,0,()=>k.in(s*.415,.70,.02,()=>{k.box(m,0,0,-.012,.250,.330,.012,{b:.003});k.face(picture(s>0?'hat':'ride',mir,.6),0,0,-.004,.222,.300)}),{ry:s>0?0:PI});for(const y of [.60,.80])k.box(m,.54,y,0,.24,.022,.014,{b:.002})
}

// A news stand with one shutter up. The papers are of this morning, the roof is of 1900.
export function kiosk({k,H}:Job,mir:boolean){
 const g=painted(0x2c4f43,{rough:.36,wear:.85}),d=painted(0x1f3a31,{rough:.4,wear:.7}),x0=.30,x1=1.12,w=x1-x0,D=.44,top=H-.42,paper=(c:number)=>M('canvas',c,{rough:.9,wear:.1})
 for(const x of [x0+.05,x1-.05])for(const e of [-1,1])foot(k,x,e*(D/2-.05),.06);k.box(d,CX,.065,0,w+.03,.085,D+.03,{b:.010});for(const e of [-1,1])for(const s of [-1,1])k.box(g,CX+s*(w/2-.03),(top+.10)/2,e*(D/2-.03),.060,top-.10,.060,{b:.008})
 for(const e of [-1,1]){for(const y of [.135,.545])k.box(g,CX,y,e*(D/2-.024),w-.12,.055,.040,{b:.005});for(let i=0;i<4;i++)k.box(i===2?painted(0x365d4f,{rough:.5,wear:.6}):g,CX+(i-1.5)*(w-.12)/4,.34,e*(D/2-.034),(w-.12)/4-.004,.37,.018,{b:.003})}for(const s of [-1,1])k.box(d,CX+s*(w/2-.034),(top+.10)/2,0,.018,top-.12,D-.12,{b:.002})
 // Behind the pane it is dark and full. In front the counter with today in piles.
 k.box(M('oak',0x2c2119,{rough:.9}),CX,(top+.57)/2,0,w-.10,top-.60,.05);k.box(M('oak',0x86613c,{rough:.45,wear:.8}),CX,.590,.045,w+.02,.030,D+.09,{b:.008})
 for(const [i,[x,h,c]] of ([[.40,.052,0xe6dfcc],[.575,.030,0xdfe0da],[.735,.066,0xead9b4],[.90,.022,0xe6dfcc],[1.03,.044,0xd9d3c4]] as const).entries())k.in(x,.606,.165,()=>{const n=k.low?1:4;for(let j=0;j<n;j++)k.box(paper(c),.003*sin(i*3+j*2),h*(j+.5)/n,.002*sin(i+j*3),.140,h/n-.001,.190,{b:.001,ry:.03*sin(i*5+j)});k.face(picture(['small','bill','hat','ride','small'][i],mir,.85,i%2?[0,.55,1,1]:undefined),0,h+.001,0,.128,.176,{rx:-PI/2});},{ry:.04*sin(i*4)})
 for(const s of [-1,1])k.in(0,0,0,()=>{for(const [i,[u,v,a,b,n]] of ([[-.255,.80,.150,.205,'ride'],[-.075,.815,.165,.165,'small'],[.105,.80,.145,.200,'hat'],[.270,.815,.140,.190,'bill']] as const).entries())k.in(s*CX+u,min(v,top-.13),.032,()=>{k.face(picture(n,mir,.7),0,0,.001,a,b);k.box(steel,-.03+.05*(i%2),b/2,.006,.016,.022,.008,{b:.001})},{rz:.025*sin(i*4)});k.rod(steel,[s*CX-.35,min(.80,top-.13)+.095,.030],[s*CX+.35,min(.80,top-.13)+.090,.030],.0025,.0025,4)},{ry:s>0?0:PI})
 k.in(CX+.02,top-.015,D/2,()=>{k.box(g,0,0,.155,w-.10,.018,.31,{b:.003});for(let i=0;i<3;i++)k.box(d,(i-1)*.24,-.010,.155,.030,.014,.28);for(const e of [-1,1])k.rod(steel,[e*.30,-.01,.24],[e*.33,-.30,.0],.005,.005,5)},{rx:-.10})
 // Frieze with its enamel, a roof of zinc in standing seams, a comb of iron along the ridge.
 k.box(g,CX,top+.045,0,w+.03,.115,D+.03,{b:.008});k.box(d,CX,top+.112,0,w+.09,.024,D+.09,{b:.007});for(const s of [-1,1])k.in(0,0,0,()=>plate(k,mir,'enamel',s*CX,top+.045,D/2+.022,.44,.086),{ry:s>0?0:PI})
 const zn=M('zinc',0x8d989b,{rough:.5,metal:.6,wear:.8}),prof=(v:number):[number,number]=>[(1-v)**.55*.94+.06,.175*sin(v*PI/2)**.8];for(const e of [-1,1])k.skin(zn,k.low?1:2,k.low?3:7,(u,v)=>{const [q,h]=prof(v);return [CX-e*(u-.5)*(w+.05)*(.72+.28*q),top+.124+h,e*(D/2+.030)*q]},{t:.004,scale:[w,.4]});for(const e of [-1,1])k.skin(zn,2,k.low?3:7,(u,v)=>{const [q,h]=prof(v);return [CX+e*(w+.05)/2*(.72+.28*q),top+.124+h,e*(u-.5)*2*(D/2+.030)*q]},{t:.004})
 if(!k.low)for(const e of [-1,1])for(let i=0;i<5;i++){const u=(i-2)/2*.46;let last:P3|undefined;for(let j=0;j<=5;j++){const [q,h]=prof(j/5),p:P3=[CX+u*(w+.05)*(.72+.28*q),top+.128+h,e*(D/2+.032)*q];if(last)k.rod(zn,last,p,.006,.006,4);last=p}}
 const y=top+.124+.175;k.box(night,CX,y+.006,0,(w+.05)*.74,.016,.050,{b:.004});for(let i=0,n=k.low?5:11;i<n;i++){const x=CX+(i-(n-1)/2)*(w+.05)*.70/n;k.cut(night,[[x-.024,y+.010],[x+.024,y+.010],[x+.018,y+.045],[x,y+.076+(i%2?0:.014)],[x-.018,y+.045]],0,.009,{b:.002})}
}
// The wall of a quay for the fence beside the bridge: courses of one quarry and many years, green
// where the water stood, a ring for a barge that never comes. `from` and `to` as in fence-kinds.ts.
export function quay(k:Job['k'],w:number,H:number,from:number,to:number,seed:number){
 const tall=[.27,.21,.24,.18,.22,.20,.19],all=max(3,Math.round(H/.215)),sum=Array.from({length:all},(_,i)=>tall[(i+seed)%7]).reduce((a,b)=>a+b,0);let y=.022
 for(let r=0;r<all;r++){const h=tall[(r+seed)%7]*(H-.02)/sum,hi=y+h;if(hi>from&&hi<=to){let x=-w,i=0;while(x<w-.02){const q=(r%2&&!i?.30:.46)+.36*k.r(),e=w-x-q<.24?w:x+q,t=(k.r()*4)|0,wet=r===0;k.box(wet?M('stone',[0x7f7f63,0x8a8669,0x757a5c,0x918a70][t],{rough:.95,wear:1}):stones[t],(x+e)/2,y+h/2,-.02+(k.r()-.5)*.020,e-x-.009,h-.009,.205,{b:.015,rz:(k.r()-.5)*.003});x=e;i++}
   if(r===(all>3?2:1)){const u=w*.34;k.box(iron(0x3a3431,{wear:1}),u,y+h*.62,.092,.075,.095,.014,{b:.003});for(const a of [-1,1])bolt(k,u+a*.022,y+h*.62+.030,.099,.008);k.turn(iron(0x3a3431,{wear:1}),[[.014,0],[.014,.028],[0,.030]],u,y+h*.62-.008,.098,{n:7,rx:PI/2});k.in(u,y+h*.62-.010,.118,()=>k.bar(iron(0x4a3a30,{wear:1}),arc(0,-.055,.055,.055,0,2*PI,k.low?9:18).slice(0,-1),0,.015,0,true),{rx:-.10,ry:.12});for(const [a,b] of [[-.55,.9],[-.18,.4]] as const)k.box(iron(0x3f3732,{wear:1}),w*a,y+h*b,.084,.13,.022,.010,{b:.002})}
  }y=hi}
}
// In the order of the figures 1 to 5 in fence-style.ts. The two horses of the roundabout and
// the two columns are not the same ones.
export type Paris=(j:Job,mir:boolean,seed:number)=>void
export const byNumber:readonly Paris[]=[bar,cafe,books,(j,_,seed)=>seed%2?carousel(j,0xece2cd,0x7a2c2a):carousel(j,0x2b211c,0x2a5a4e),(j,mir,seed)=>column(j,mir,seed%4<2?.55:2.6)]
