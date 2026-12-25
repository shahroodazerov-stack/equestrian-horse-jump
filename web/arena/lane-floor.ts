// What people walk on behind the rail. Each show stands on what was there before it: the
// klinker of a stadium, the boards of a pier, mats hired with the hall. Over all of it lies
// what the days have left: sand that came out of the ring under boots, the tracks of a
// cart, dark places where the same people stand, tape, and a cable that nobody rolled up.
import {rand} from '../mesh'
const {sin,cos,PI,max,min,round,exp}=Math
type Floor='slab'|'hall'|'mats'|'pavers'|'boards'|'asphalt'|'gravel'|'track'
// One letter for each place in the order of `stops`: s slab, h poured floor of a hall, m mats,
// p pavers, b boards, a asphalt, g gravel, t panels of an aluminium road.
const floors='spbaghasmttggspagmbsbaspsabgbpgs',names:Record<string,Floor>={s:'slab',h:'hall',m:'mats',p:'pavers',b:'boards',a:'asphalt',g:'gravel',t:'track'}
export const floorUnder=(site:number):Floor=>names[floors[site]??'s']
const deep=3.74,grey=(v:number,a=1,w=4)=>`rgba(${round(v)},${round(v-w*.4)},${round(v-w)},${a})`
// Paints `span` metres from `start`, `t` metres outwards from the rail.
export function laneFloor(ctx:CanvasRenderingContext2D,site:number,side:number,start:number,span:number,low:boolean){
 const kind=floorUnder(site),r=rand(9176+site*811+side*97+round(start*3)),end=start+span,rect=(x:number,t:number,w:number,h:number,turn=0)=>{if(!turn){ctx.fillRect(x,t,w,h);return}ctx.save();ctx.translate(x+w/2,t+h/2);ctx.rotate(turn);ctx.fillRect(-w/2,-h/2,w,h);ctx.restore()}
 const blot=(x:number,t:number,a:number,b:number,color:string,alpha:number,turn=0)=>{ctx.save();ctx.translate(x,t);ctx.rotate(turn);ctx.scale(a,b);const g=ctx.createRadialGradient(0,0,.1,0,0,1);g.addColorStop(0,`rgba(${color},${alpha})`);g.addColorStop(.55,`rgba(${color},${alpha*.55})`);g.addColorStop(1,`rgba(${color},0)`);ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()}
 const wave=(x:number,q:number)=>sin(x*.83+q)+.6*sin(x*2.07+q*2.3)+.35*sin(x*5.3+q*4.1),roll=(x:number,q:number)=>sin(x*.19+q)+.45*sin(x*.47+q*2.3)+.05*sin(x*2.9+q),strew=(x:number,t:number,R:number,n:number,color:string,alpha:number)=>{for(let i=0;i<n;i++){const a=r()*6.3,q=R*(r()+r())/2*(r()<.12?1.7:1),s=.03+.055*r();ctx.fillStyle=`rgba(${color},${(alpha*(.35+.65*r())).toFixed(3)})`;ctx.fillRect(x+1.5*q*cos(a),t+q*sin(a),s*1.3,s)}},line=(t0:number,amp:number,q:number,width:number,color:string,from=start,to=end,wave_=wave)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.beginPath();for(let x=from;x<=to+.01;x+=.25)ctx.lineTo(x,t0+amp*wave_(x,q));ctx.stroke()}
 const ground=(v:number,w=6)=>{ctx.fillStyle=grey(v,1,w);ctx.fillRect(start-.2,-.25,span+.4,4.3);for(let i=0;i<span*1.6;i++)blot(start+span*r(),deep*r(),.4+1.5*r(),.25+.7*r(),r()<.5?'20,17,14':'196,186,168',.05+.09*r(),r()*3)}
 if(kind==='pavers'){
  ground(96,10);const w=low?.44:.22,h=.112
  for(let t=0,j=0;t<deep;t+=h,j++)for(let x=start-(j%2)*w/2;x<end;x+=w){const v=88+44*r()*r()+(r()<.04?-26:0);ctx.fillStyle=site===1?`rgb(${round(v*1.16)},${round(v*.86)},${round(v*.70)})`:grey(v+10,1,12);ctx.fillRect(max(start,x+.008),t+.008,w-.020,h-.018)}
 }else if(kind==='boards'){
  ground(64,12);const w=.144,old=site===2||site===18?1:.6
  for(let x=start;x<end;x+=w)for(let t=-.3-.9*r(),k=0;t<deep&&k<6;k++){const l=1.6+1.7*r(),v=108+30*r(),p=1-old*.75;ctx.fillStyle=`rgb(${round(v*(1.02+.16*p))},${round(v*(.96+.02*p))},${round(v*(.86-.14*p))})`;ctx.fillRect(x+.004,t,w-.011,l-.007);if(!low)for(let i=0;i<3;i++){ctx.fillStyle=r()<.6?'#1d140f26':'#fff3de1c';ctx.fillRect(x+.012+.115*r(),t+l*r()*.7,.018,l*.5*r())}ctx.fillStyle='#17120f99';for(const e of [.03,.105])ctx.fillRect(x+e,t+.05,.018,.018);t+=l}
 }else if(kind==='mats'||kind==='track'){
  const mat=kind==='mats',w=mat?1.83:2.42,h=mat?1.22:1.86;ground(mat?70:118);
  for(let t=.03,j=0;t<deep-.2;t+=h+.012,j++)for(let x=start-(j%2)*w*.5-.3*r();x<end;x+=w+.010+(r()<.08?.05:0)){
   const v=(mat?46:126)+(mat?11:16)*r(),turn=(r()-.5)*(mat?.012:.004);ctx.fillStyle=grey(v,1,mat?3:0);rect(x+.006,t,w,h,turn)
   if(mat){ctx.fillStyle='#ffffff10';for(let i=0;i<(low?8:34);i++)ctx.fillRect(x+w*r(),t+h*r(),.035,.03)}else for(let i=.06;i<w;i+=.121){ctx.fillStyle='#14171a40';ctx.fillRect(x+i,t+.03,.030,h-.06);ctx.fillStyle='#ffffff2e';ctx.fillRect(x+i+.032,t+.03,.022,h-.06)}
  }
 }else if(kind==='gravel'){
  ground(128,24);const n=span*(low?150:520);for(let i=0;i<n;i++){const v=70+120*r(),s=.02+.035*r();ctx.fillStyle=grey(v,.50,20);ctx.fillRect(start+span*r(),deep*r(),s,s*.8)}
  // Bare earth where everybody walks.
  for(let x=start;x<end;x+=.6)blot(x,1.75+.22*wave(x,side),.7,.34+.14*r(),'92,76,56',.30)
 }else if(kind==='asphalt'){
  ground(82,3);for(let i=0;i<span*(low?120:420);i++){ctx.fillStyle=r()<.5?'#d8d4cc2b':'#14121033';ctx.fillRect(start+span*r(),deep*r(),.03,.03)}
  for(let i=0;i<span/9;i++){const x=start+span*r(),t=2.6*r(),w=.8+2.2*r(),h=.6+.9*r();ctx.fillStyle=grey(60+12*r(),.92,2);rect(x,t,w,h,.02*(r()-.5));ctx.strokeStyle='#1210108c';ctx.lineWidth=.035;ctx.strokeRect(x,t,w,h)}
  for(let i=0;i<span/11;i++){let x=start+span*r(),t=0;ctx.strokeStyle='#100f0ea0';ctx.lineWidth=.028;ctx.beginPath();ctx.moveTo(x,t);while(t<deep){x+=(r()-.5)*.5;t+=.2+.3*r();ctx.lineTo(x,t)}ctx.stroke()}
 }else{
  const hall=kind==='hall',w=hall?4.7:2.3,tones=hall?90:124;ground(tones)
  // Poured in bays, cut afterwards: one saw ran off its chalk line, and one bay was poured twice.
  for(let x=start;x<end;x+=w){const v=tones+(hall?12:20)*(r()-.5);for(const [t,h] of hall?[[0,deep]]:[[0,1.25],[1.25,1.24],[2.49,1.25]]){ctx.fillStyle=grey(v+(hall?0:14*(r()-.5)),hall?.45:.75,hall?7:12);ctx.fillRect(x,t,min(w,end-x),h)}}
  for(let x=start+w;x<end-.3;x+=w){const off=r()<.3?(r()-.5)*.16:0;ctx.strokeStyle='#15110ea8';ctx.lineWidth=.026;ctx.beginPath();ctx.moveTo(x,-.1);ctx.lineTo(x+off*.4,1.7);ctx.lineTo(x+off,deep);ctx.stroke();ctx.strokeStyle='#fff4e030';ctx.beginPath();ctx.moveTo(x+.03,-.1);ctx.lineTo(x+off*.4+.03,1.7);ctx.lineTo(x+off+.03,deep);ctx.stroke()}
  if(!hall){ctx.fillStyle='#1b17146e';for(const t of [1.25,2.49])ctx.fillRect(start,t,span,.024)}
  for(let i=0;i<span/7;i++){let x=start+span*r(),t=deep*r(),a=r()*6.3;ctx.strokeStyle='#17131088';ctx.lineWidth=.018;ctx.beginPath();ctx.moveTo(x,t);for(let j=0;j<9;j++){a+=(r()-.5)*1.1;x+=.22*cos(a);t+=.22*sin(a);ctx.lineTo(x,t)}ctx.stroke()}
  // Rubber on the side of the boards, where the crew push their cases: laid in a hurry, one mat short.
  if(hall)for(let x=start+.4;x<end-1.7;x+=1.84){if(r()<.13)continue;const v=40+12*r(),t=2.12+.07*(r()-.5);ctx.fillStyle='#0d0c0b66';rect(x-.02,t-.02,1.86,1.26,0);ctx.fillStyle=grey(v,1,3);rect(x,t,1.82,1.22,(r()-.5)*.022);ctx.fillStyle='#ffffff12';for(let i=0;i<30;i++)ctx.fillRect(x+1.8*r(),t+1.2*r(),.035,.03)}
 }
 // Where the same people stand all week the floor is dark: at the rail, and with their backs to the boards.
 for(let x=start+2*r();x<end;x+=2.5+7*r()){const back=r()<.35,n=2+round(3*r());for(let i=0;i<n;i++)blot(x+.7*i+.4*r(),(back?2.95:.72)+.35*(r()-.5),.42+.3*r(),.26+.18*r(),'24,20,17',.20+.12*r())}
 for(let i=0;i<span*.35;i++){blot(start+span*r(),deep*r(),.05+.16*r(),.05+.10*r(),'16,13,11',.30+.25*r())}
 // Sand. Thick under the rail, thin further out, a drift where the crew climb through.
 const sand=[`184,163,130`,`158,136,104`,`196,180,150`][(site*7+2)%3]
 for(let x=start,s=low?.16:.07;x<end;x+=s){const h=.13+.16*max(0,wave(x,side*2+site))+.07*r();ctx.fillStyle=`rgba(${sand},.62)`;ctx.fillRect(x,-.1,s+.01,h*.55+.1);ctx.fillStyle=`rgba(${sand},.34)`;ctx.fillRect(x,h*.55,s+.01,h*(.5+.5*r()))}
 for(let i=0;i<span*(low?16:64);i++){const t=-Math.log(1-.985*r())/1.25;if(t>deep)continue;ctx.fillStyle=`rgba(${sand},${(.16+.40*r()*exp(-t*.5)).toFixed(3)})`;ctx.fillRect(start+span*r(),t,.03+.07*r(),.025+.05*r())}
 for(let x=start+3+8*r();x<end;x+=11+16*r())for(let i=0;i<(low?6:16);i++){const t=deep*r()**1.3;strew(x+(r()-.5)*(.5+t*.5),t,.22+.40*r(),low?6:22,sand,.55*exp(-t*.42))}
 // Boots: one after the other, left and right of a line that is not straight.
 if(!low)for(let n=0;n<max(1,round(span/16));n++){const t0=.9+1.7*r(),q=r()*9;for(let x=start+r()*4,i=0;x<end;x+=.70+.08*r(),i++){if(r()<.35)continue;const a=.12+.20*r(),t=t0+.20*wave(x,q)+(i%2?.10:-.10);ctx.fillStyle=`rgba(${sand},${a})`;rect(x,t,.17,.085,.1*(r()-.5));ctx.fillStyle='rgba(20,17,14,.16)';ctx.fillRect(x+.18,t+.01,.055,.07)}}
 // A cart to the store and back, and the electric car of the stewards.
 for(const [t0,wide,q] of [[1.42,.62,side+1],[1.75,1.12,side*2+site]] as const)for(const e of [-.5,.5])line(t0+e*wide,.17,q,.075,e*q%2>0?`rgba(${sand},.20)`:'rgba(26,22,18,.20)',start,end,roll)
 if(low)return
 // One cable for the cameras, with a bight where one stood; taped down where somebody fell over it.
 const cable=(t0:number,q:number,color:string,w:number)=>{line(t0+.022,.045,q,w*1.7,'rgba(10,9,8,.35)');line(t0,.045,q,w,color)};cable(3.22,side*3+1,'#191b1d',.040);cable(3.31,side*5+2,'#22262a',.036);if((site+side)%3===0)cable(3.06,side*7+4,'#8c3a24',.034)
 for(let x=start+2+6*r();x<end-1;x+=5+11*r()){ctx.fillStyle=['#1b1c1ee6','#c9c5bbd9','#d3b021d9'][(r()*3)|0];rect(x,3.06+.045*wave(x,side*3+1),.055+.05*r(),.36,.3*(r()-.5))}
 // Marks for a tripod, and the end of a tape that stuck.
 for(let x=start+5+9*r();x<end-1;x+=14+20*r()){const t=.8+1.5*r(),c=['#e8e4d8d0','#d9641ed0','#d3b021d0'][(r()*3)|0];ctx.fillStyle=c;const a=r()*3;for(const e of [a,a+PI/2+.12])rect(x-.11,t-.025,.22,.05,e);if(r()<.5)rect(x+.4,t+.3,.5+.6*r(),.05,.2*(r()-.5))}
}
// The few flat things that lie on it and throw a shadow. `put` lays a box: colour, middle, size, slope.
export function laneThings(put:(c:number,x:number,y:number,z:number,w:number,h:number,d:number,rz?:number)=>void,site:number,side:number,start:number,finish:number){
 const r=rand(4021+site*131+side*17+round(start)),span=finish-start;if(span<14)return
 // Bridges over the cables, where these cross to the ring: two or three pieces, never quite in line.
 for(let x=start+span*(.18+.22*r());x<finish-4;x+=26+22*r()){
  const n=2+round(r()),hall=site===5||site===8;let z=-.42-.4*r();for(let i=0;i<n;i++){const X=x+.05*(r()-.5);put(hall?0x1f2123:0x2a2c2d,X,.024,z-.45,.17,.048,.89);put(i%3===1&&r()<.4?0x2a2c2d:0xc9a21c,X,.050,z-.45,.155,.008,.87);for(const e of [-1,1])put(0x232527,X+e*.165,.022,z-.45,.175,.010,.885,-e*.27);z-=.905}
  for(const [j,q] of [[0,.03],[1,-.02],[2,.05]] as const)put([0x17191b,0x17191b,0x7a3220][j],x+q,.016,z-.25,.026,.026,.62)
 }
 // A sheet of ply over a bad place.
 if(r()<.6){const x=start+span*(.55+.3*r());put(0x8f7350,x,.012,-1.55-.5*r(),1.22,.018,.8+.4*r(),.004)}
}
