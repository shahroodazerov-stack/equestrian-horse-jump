// The fences of the spring weeks on the lawn near Vejer, after photographs of the tour: a white house with pantiles and
// blue flower pots, the cable bridge over the bay of Cádiz, sawn scrolls in white and in black, horseshoes on orange
// timber, a sail with signal flags, baskets of flowers modelled as high as the horse, white cubes hung with roses. They
// are the builder's own collection of thirty springs, so no two of them have the same hand. Names: jump-art-vejer.ts.
import {M,painted,pantiles,spiral,type Craft,type P2,type P3} from '../fences-craft'
import {arc,cos,PI,sin} from '../fences-parts'
import {curve,faces,look,plate,print,rubber,white,type Fill,type Look,type Wing} from './jump-kit'

const blue=0x1f6fb2,orange=0xd9772a,steel=0x9aa3a8,cream=0xefdcb4
const foot=(k:Craft,x:number,m=white,w=.08)=>{k.box(m,x,.035,0,w,.06,.74,{b:.010});for(const e of [-1,1])k.box(rubber,x,.006,e*.31,w+.01,.012,.09,{b:0})}
const dice=(a:number,b:number)=>{const v=sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)}
// Cut flowers of cloth, pushed into foam: heads of three sizes, dark leaves between them. `w` wide and `d` deep.
const posy=(k:Craft,x:number,y:number,z:number,w:number,d:number,h:number,seed:number,tones:readonly number[])=>{
 const n=Math.round((k.low?26:70)*w*Math.max(.35,d/.3));for(let i=0;i<n;i++){const a=dice(i,seed),b=dice(i,seed+7),c=dice(i,seed+13),px=x+w*(a-.5),pz=z+d*(b-.5),py=y+h*(.25+.75*c)*(1-.5*Math.abs(b-.5));if(i%5<2)k.ball(M('paint',[0x2f5a2c,0x3d6b33,0x4a7a3c][i%3],{rough:.7}),px,py-.02,pz,[.050,.020,.034],k.low?4:6);else{const r=.022+.016*dice(i,seed+3);k.ball(painted(tones[(i*7+seed)%tones.length],{rough:.7,wear:.1}),px,py,pz,[r,r*.72,r],k.low?5:7)}}
}
// A picture cut out along a line, laid on both faces of a board: a fan from the middle, so the line must go once round it.
const cutout=(k:Craft,site:number,name:string,mir:boolean,p:readonly P2[],d:number,[x0,y0,x1,y1]:readonly [number,number,number,number])=>{
 const [A,B,C,D]=print(site,name,false).art!,cx=(x0+x1)/2,cy=(y0+y1)/2,m=print(site,name,false);for(const s of [1,-1])k.in(0,0,0,()=>{
  const q=[[cx,cy] as P2,...(s>0?p:[...p].reverse())],pos:number[]=[],nor:number[]=[],uv:number[]=[],idx:number[]=[];q.forEach(([x,y],i)=>{pos.push(s*x,y,d/2+.0015);nor.push(0,0,1);const u=(x-x0)/(x1-x0);uv.push(A+(C-A)*(mir===s>0?1-u:u),B+(D-B)*(y-y0)/(y1-y0));if(i)idx.push(0,i,i===q.length-1?1:i+1)});k.raw(m,pos,nor,idx,uv)},{ry:s>0?0:PI})
}
const roses=[0xc7284a,0xe88aa4,0xf3ece2,0xb01f2e,0xf0c3cd],spring=[0xf3ece2,0xe05a78,0xc7284a,0xf2cf4a,0xeda0b8]

// The house: a wall of white board, a window with a blue shutter in it, four blue pots, and a roof of real clay tiles.
const casa:Wing=({k,H},mir)=>{
 const x0=.27,x1=1.10,h=H-.13,cx=(x0+x1)/2,b=painted(blue,{rough:.42,wear:.35}),dark=painted(0x10233a,{rough:.5}),W0=.55,W1=.80,V0=h*.40,V1=h*.72
 k.cut(white,[[x0,.05],[x1,.05],[x1,h],[x0,h]],0,.30,{b:.006,holes:[[[W0,V0],[W1,V0],[W1,V1],[W0,V1]]]});k.box(dark,(W0+W1)/2,(V0+V1)/2,0,W1-W0,V1-V0,.02,{b:0});for(const s of [0,PI])k.in(0,0,0,()=>{const o=s?-1:1;k.box(b,o*(W0+W1)/2+(W1-W0)*.30,(V0+V1)/2,.158,(W1-W0)*.46,V1-V0-.01,.014,{b:.003});if(!k.low)for(let i=0;i<5;i++)k.box(b,o*(W0+W1)/2+(W1-W0)*.30,V0+.05+i*(V1-V0-.08)/4,.170,(W1-W0)*.36,.016,.012,{b:0});
  for(const [i,px,py] of [[0,.37,h*.72],[1,.98,h*.72],[2,.37,h*.34],[3,.98,h*.34]] as const){k.turn(b,[[0,0],[.042,0],[.058,.085],[.066,.088],[.066,.105],[.050,.105],[.046,.09],[0,.09]],o*px,py,.225,{n:k.low?7:12});const lav=painted([0x6d5aa6,0x7e6cb8,0x5b4b94][i%3],{rough:.8,wear:.1});for(let j=0;j<(k.low?5:14);j++){const a=dice(j,i+31)*2*PI,q=.03+.05*dice(j,i+37),t=.10+.08*dice(j,i+41);k.rod(M('paint',0x54754a,{rough:.8}),[o*px,py+.09,.225],[o*px+q*cos(a)*.6,py+.09+t*.6,.225+q*sin(a)*.6],.003,.003,3);k.ball(lav,o*px+q*cos(a),py+.10+t,.225+q*sin(a),[.011,.030,.011],k.low?4:5)}k.box(plate,o*px,py+.05,.165,.02,.03,.07,{b:0})}},{ry:s})
 const T=M('clay',0xb95f38,{rough:.8,wear:.5});for(const s of [0,PI])k.in(0,0,0,()=>pantiles(k,T,s?-x1-.05:x0-.02,s?-x0+.02:x1+.05,h+.13,0,.25,.13),{ry:s});for(let i=0;i<(k.low?4:7);i++){const u=x0-.02+(x1-x0+.07)*i/(k.low?4:7);k.rod(T,[u,h+.135,0],[u+(x1-x0+.07)/(k.low?4:7)+.012,h+.142,0],.052,.046,k.low?5:8)}
 for(const e of [0,1])k.in(e?x1-.02:x0+.02,0,0,()=>k.cut(white,[[-.17,h-.01],[.17,h-.01],[0,h+.12]],0,.03,{b:.002}),{ry:PI/2});foot(k,x0+.10);foot(k,x1-.10);void cx;void mir
}
// The bridge over the bay: a pylon on two legs, its cables fanned out to a deck that runs away from the fence.
const puente:Wing=({k,H},mir,site)=>{
 const g=painted(steel,{rough:.40,wear:.35}),d=painted(0x7f888d,{rough:.45,wear:.35}),top=H+.42,deck=H*.30;for(const e of [-1,1])k.cut(g,[[.25,.06],[.44,.06],[.405,deck],[.375,top*.72],[.365,top],[.30,top],[.285,top*.72],[.27,deck]],e*.12,.07,{b:.006});for(const y of [deck+.05,top*.70,top-.10])k.box(d,.335,y,0,.075,.07,.18,{b:.005})
 k.cut(d,[[.40,deck-.05],[.86,deck-.02],[1.30,deck-.16],[1.30,deck-.06],[.86,deck+.07],[.40,deck+.06]],0,.26,{b:.006});k.cut(g,[[.62,.05],[1.02,.05],[.90,deck-.03],[.76,deck-.03]],0,.16,{b:.006});const n=k.low?6:13,W=painted(0xeeeeea,{rough:.4,wear:.2});for(const e of [-1,1])for(let i=0;i<n;i++){const t=(i+.5)/n,x=.46+.80*t;k.rod(W,[.35,top*(.50+.46*t),e*.10],[x,deck+.05-(x>.86?(x-.86)*.29:0),e*.115],.0062,.0062,k.low?3:4)}
 faces(k,print(site,'bay',mir,[.02,.1,.98,.9]),.82,deck*.45,.36,.18,.17);k.box(painted(0x2f7fae,{rough:.4,wear:.3}),.66,.030,0,.86,.05,.44,{b:.008});for(const x of [.34,1.0])foot(k,x,g)
}
// Sawn out of white board: a wheel at the foot, a scroll that climbs to the top of the upright.
const voluta:Wing=({k,H},mir)=>{
 const m=painted(0xf3f4f1,{rough:.40,wear:.35}),x=.64,y=H*.38,r=.235,d=.040;k.bar(m,arc(x,y,r,r,0,2*PI,k.low?16:30).slice(0,-1),0,.058,d,true);k.bar(m,arc(x,y,r*.48,r*.48,0,2*PI,k.low?10:18).slice(0,-1),0,.040,d,true);k.turn(m,[[0,-.03],[.050,-.03],[.050,.03],[0,.03]],x,y,0,{n:12,rx:PI/2});for(let i=0;i<8;i++){const a=PI/8+i*PI/4;k.beam(m,[x+(i%2?r*.48:.03)*cos(a),y+(i%2?r*.48:.03)*sin(a)],[x+r*cos(a),y+r*sin(a)],0,.036,d,.003)}
 k.bar(m,curve([[.30,H-.03],[.44,H+.03],[.56,H-.06],[.52,H*.80],[.42,H*.74],[.44,H*.86]],k.low?3:6).slice(0,-(k.low?3:6)),0,.050,d);k.bar(m,[[.47,H*.80],[.52,H*.68],[.62,H*.60],[.80,H*.555]],0,.055,d);k.bar(m,spiral(.86,H*.49,.115,1.15,PI*.6,-1,.2,k.low?10:20),0,.040,d)
 k.bar(m,[[.42,y-.10],[.36,.22],[.29,.10]],0,.055,d);k.bar(m,[[.80,y-.16],[.88,.24],[1.00,.09]],0,.055,d);k.box(m,.62,.085,0,.76,.075,d+.02,{b:.006});k.box(m,.30,H*.5,0,.06,H-.08,d+.02,{b:.006});for(const v of [.36,.90])foot(k,v,m);void mir
}
// A hotel between the pines and the beach: a slab of cream board with a round shoulder, orange along its edge, and a round picture.
const duna:Wing=({k,H},mir,site)=>{
 const m=painted(cream,{rough:.42,wear:.35}),e=painted(0xd99b62,{rough:.42,wear:.3}),x0=.27,h=H-.02,R=.74,o:P2[]=[[x0,.06],[x0+.90,.06],[x0+.86,h*.34],...arc(x0+.06,h-R,R*.98,R,-.10,PI/2,k.low?7:14),[x0,h]];k.cut(e,o,0,.070,{b:.004});k.cut(m,o.map(([x,y]):P2=>[x0+.01+(x-x0)*.945,.06+(y-.06)*.965]),0,.082,{b:.002});faces(k,print(site,'inn',mir,[.02,.02,.98,.98]),x0+.36,h*.74,.58,h*.30,.084)
 const r=.29,cx=x0+.50,cy=.05+r;k.turn(e,[[0,-.075],[r,-.075],[r,.075],[0,.075]],cx,cy,0,{n:k.low?18:32,rx:PI/2});cutout(k,site,mir?'beach':'pines',mir,arc(cx,cy,r*.94,r*.94,0,2*PI,k.low?16:32).slice(0,-1),.150,[cx-r*.94,cy-r*.94,cx+r*.94,cy+r*.94]);foot(k,x0+.12,e);foot(k,x0+.76,e)
}
// White cubes, stacked with a shift, fretwork on their faces, and roses of cloth that hang out of every second one.
const cubos:Wing=({k,H},mir)=>{
 const m=painted(0xf4f4f0,{rough:.44,wear:.4}),h=(H+.02)/5,L=[[.27,.40],[.40,.42],[.27,.36],[.52,.40],[.27,.34]] as const;L.forEach(([x,w],i)=>{const y=h*i+.03,full=i===0?.86:i===1?.60:w;k.box(m,x+full/2,y+h/2-.01,i%2?.02:-.015,full,h-.02,.30,{b:.006});if(!k.low&&i<4)for(const s of [0,PI])k.in(0,0,0,()=>{for(let j=0;j<Math.round(full/.10);j++){const u=(s?-1:1)*(x+.06+j*.10);k.box(painted(0xcfd2cc,{rough:.6}),u,y+h/2-.01,.153+(i%2?s?-.02:.02:s?.015:-.015),.008,h-.09,.002,{b:0,rz:.5*((j%3)-1)})}},{ry:s})})
 const at=[[.44,.72],[.80,.40],[.36,.98],[.62,.56],[.98,.22]] as const;at.forEach(([x,t],i)=>{for(const e of [-1,1])if((i+(e>0?0:1)+(mir?1:0))%2===0||i===0){posy(k,x,H*t-.10,e*.19,.20,.12,.17,i*5+e+70,roses);posy(k,x+.02,H*t-.24,e*.185,.10,.07,.15,i*5+e+90,roses)}})
}
// Two horses, one before the other, sawn out of black board and drawn on it in gold. The arch of the neck is the edge.
const potros:Wing=({k,H},mir,site)=>{
 const K=painted(0x15140f,{rough:.40,wear:.3}),h=H+.01,one=(z:number,dx:number)=>{const o:P2[]=[[.27,.06],[.98,.06],[1.02,.30],[.86,.42],[.96,.60],[1.07,.72],[1.10,.80],[1.02,.93],[.98,1.02],...arc(.68,1.02,.30,.30,0,PI*.62,k.low?6:12).slice(1),[.46,1.22],[.40,1.40],[.27,1.44]].map(([x,y])=>[.27+(x-.27)*.98+dx,.06+(y-.06)*(h-.06)/1.38] as P2);k.cut(K,o,z,.045,{b:.004});return o}
 one(-.10,0);one(.10,.08);k.box(K,.30,h*.5,0,.06,h-.08,.24,{b:.006});
 // Gold lines, a finger wide, laid into the black.
 const G=painted(0xc39a4c,{rough:.40,wear:.2}),Q=([x,y]:P2):P2=>[.27+(x-.27)*.98+.08,.06+(y-.06)*(h-.06)/1.38],line=(p:readonly P2[],w:number,z=0)=>{for(const e of [.1245,-.1245])k.bar(G,p.map(Q),e-(e<0?.20*0:0)+z*Math.sign(e),w,.004)}
 for(const r of [.275,.215,.165])line(arc(.68,1.02,r,r,-.05,PI*.66,k.low?6:14),r>.25?.020:.010);for(let i=0;i<(k.low?5:12);i++){const a=.02+PI*.64*i/11;line([[.68+.172*cos(a),1.02+.172*sin(a)],[.68+.268*cos(a+.10),1.02+.268*sin(a+.10)]],.012)}
 line(curve([[1.06,.80],[1.00,.92],[.92,.99],[.90,.90],[.96,.76],[1.05,.735]],k.low?2:4).slice(0,-(k.low?2:4)),.012);line(arc(.93,.88,.016,.014,0,2*PI,k.low?5:9),.010);line(curve([[.90,.98],[.80,.90],[.74,.76],[.80,.62],[.90,.55]],k.low?2:4).slice(0,-(k.low?2:4)),.012);line([[.30,.60],[.44,.55],[.62,.44],[.84,.33],[1.00,.28]],.070);line([[.30,.48],[.46,.43],[.64,.33],[.80,.24]],.012);line([[.36,1.34],[.34,1.10],[.40,.90],[.52,.74]],.010);line([[.44,1.24],[.42,1.06],[.48,.90],[.58,.78]],.010);faces(k,print(site,'stud',mir,[.02,.2,.98,.8]),.62,.155,.52,.12,.25);foot(k,.38,K,.10);foot(k,.86,K,.10)
}
// Orange timber: a box with flowers, and a horseshoe as big as a cartwheel that stands in it.
const herradura:Wing=({k,H},mir)=>{
 const o=painted(orange,{rough:.5,wear:.5}),g=painted(0x9da4a6,{rough:.36,wear:.35}),b=painted(0x5f7f95,{rough:.4}),cx=.70,r=.33,y=.52+r;k.box(o,.72,.33,0,.90,.26,.36,{b:.008});for(const x of [.33,1.11])k.box(o,x,.24,0,.075,.44,.40,{b:.006});k.box(o,.30,H*.5,0,.055,H-.04,.10,{b:.006});for(const x of [.36,1.08])k.cut(o,[[x-.035,.02],[x+.035,.02],[x+.035,.10],[x-.035,.10]],0,.74,{b:.006})
 const O:P2[]=[...arc(cx,y,r+.06,r+.09,PI*.86,PI*2.14,k.low?14:28).map(([x,q])=>[x,q] as P2)],top=Math.min(H-.02,y+r*1.05);const u=[[cx-r-.035,top] as P2,...O.slice(1,-1),[cx+r+.035,top] as P2],I:P2[]=[[cx+r-.085,top],...arc(cx,y,r-.055,r-.03,2*PI+.10,PI-.10,k.low?14:26),[cx-r+.085,top]];k.cut(g,[...u,...I],0,.055,{b:.005});for(const e of [-1,1])for(let i=0;i<4;i++){const a=PI*1.5+e*(.55+.36*i),q=r+.005;for(const z of [.029,-.029])k.box(b,cx+q*cos(a),y+(q+.02)*sin(a),z,.050,.050,.006,{b:0,rz:a})}
 posy(k,.50,.44,0,.34,.26,.12,mir?5:3,spring);posy(k,.94,.44,0,.32,.26,.13,mir?9:8,[0xf0c630,0xf3ece2,0x8a5fb0,0xf2cf4a])
}
// A sail of white board between orange spars, signal flags on a line from its head to the ground.
const vela:Wing=({k,H},mir)=>{
 const o=painted(orange,{rough:.48,wear:.45}),S=painted(0xf3f3ef,{rough:.46,wear:.35}),h=H+.03;k.box(o,.31,(h+.25)/2,0,.075,h+.25,.075,{b:.008});k.cut(S,[[.36,.30],[1.06,.30],[.94,h*.62],[.36,h-.02]],0,.030,{b:.003});k.beam(o,[.33,h+.02],[.99,h*.60],0,.050,.050,.006);k.beam(o,[.97,h*.62],[1.09,.26],0,.050,.050,.006);k.beam(o,[.33,.27],[1.12,.27],0,.055,.055,.006);k.turn(o,[[.040,-.02],[.075,-.02],[.075,.02],[.040,.02],[.040,-.02]],1.00,h*.60,0,{n:12,rx:PI/2});k.box(o,.72,.035,0,1.02,.06,.09,{b:.008});for(const x of [.38,1.06])k.box(o,x,.035,0,.09,.06,.80,{b:.010})
 const tone=[0xc92a22,0xf2c829,0x1f4fa3,0xf4f4f0,0x15161a],n=k.low?5:9;for(const z of [.10,-.10]){const A:P2=[.36,h-.02],B:P2=[1.34,.12],P=(t:number):P2=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t-.10*sin(PI*t)];for(let i=0;i<n;i++){const a=P(i/n),b=P((i+1)/n);k.beam(white,a,b,z,.006,.006,0);const p=P((i+.18)/n),q=P((i+.82)/n),c=painted(tone[(i*3+(mir?1:0))%5],{rough:.8,wear:.1}),e=painted(tone[(i*3+2+(mir?1:0))%5],{rough:.8,wear:.1}),f=.022*sin(i*2.3);k.skin(c,2,2,(u,v)=>[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u-.115*v,z+f*v+.01*sin(5*u+i)*v],{back:true});k.skin(e,1,1,(u,v)=>[p[0]+(q[0]-p[0])*(.34+.32*u),p[1]+(q[1]-p[1])*(.34+.32*u)-.036-.045*v,z+f*(.31+.4*v)+(z>0?.006:-.006)],{back:true})}}
}
// The basket: a stump of modelled earth, wicker round it, and flowers bigger than a head that climb over the poles.
const cesta:Wing=({k,H},mir)=>{
 // Thirty springs in the rain and the sun: every petal has gone pale in its own way, and the lacquer is chalk by now.
 let turn_=0;const aged=(c:number,wear=.55)=>{const t=[1,.90,.80,.95][turn_++%4],q=(v:number)=>Math.round(v*t+(1-t)*70);return painted(q(c>>16&255)<<16|q(c>>8&255)<<8|q(c&255),{rough:.62,wear})}
 const rock=M('plaster',0xcfc9ba,{rough:.85,wear:.6}),wick=M('oak',0x7a4a2c,{rough:.7,wear:.4}),leaf=painted(0x35693a,{rough:.62,wear:.6}),n=k.low?8:16,x=.66,T=H+.06;k.turn(rock,[[0,0],[.42,0],[.40,.09],[.35,.17],[.30,.20],[0,.20]],x,0,0,{n,s:[1,1,.62]})
 k.skin(wick,n,k.low?3:8,(u,v)=>{const a=2*PI*u,r=.27+.10*v+.012*sin(a*n+(Math.round(v*8)%2)*PI);return [x+r*1.02*cos(a)+.10*v,.18+.40*v+.06*v*cos(a),r*.56*-sin(a)]},{back:true});for(const v of [.02,1])k.turn(wick,[[.02,-.02],[.38,-.025],[.39,.0],[.38,.025],[.02,.02]].map(([r,y])=>[r*(v?1:.74),y] as P2),x+.10*v,.19+.40*v,0,{n,s:[1,1,.60]})
 k.turn(leaf,[[0,.55],[.17,.55],[.19,.80],[.15,1.05],[.10,1.30],[.045,1.44],[0,1.46]].map(([r,y])=>[r,y*T/1.46] as P2),.42,0,0,{n:k.low?7:11,s:[1,1,.75]})
 const calla=(a:number,y:number,z:number,s:number,c:number,lean:number)=>{const m=aged(c),g=aged(0xd9a728);k.in(a,y,z,()=>{k.skin(m,k.low?6:12,k.low?3:5,(u,v)=>{const t=2*PI*u,r=(.018+.085*v*v)*s,p=u<.5?u*2:2-u*2;return [r*cos(t),(.20*v+.07*v*v*(1-p))*s,r*sin(t)]},{back:true});k.rod(g,[0,.05*s,0],[0,.20*s,0],.012*s,.009*s,5)},{rz:lean,rx:z>0?.55:-.55})}
 const daisy=(a:number,y:number,z:number,s:number,c:number)=>{const e=z>0?1:-1,n=k.low?6:11;for(let i=0;i<n;i++){const t=2*PI*i/n+.16*(dice(i,a*31)-.5),l=.92+.16*dice(i,y*17);k.in(a,y,z+e*.010*dice(i,s*13),()=>k.ball(aged(c),.085*s*l,0,0,[.060*s*l,.025*s,.013*s],k.low?4:6),{rz:t,ry:e*.18*(dice(i,z*29)-.3)});}k.ball(aged(0x8a4a1c,.7),a,y,z+e*.012,[.036*s,.036*s,.026*s],7)}
 const rose=(a:number,y:number,z:number,s:number,c:number)=>{const m=aged(c),e=z>0?1:-1;k.ball(m,a,y,z,[.085*s,.080*s,.050*s],k.low?6:9);for(const [q,w] of [[.060,.018],[.034,.030]] as const)k.turn(aged(c-0x1c0404>0?c-0x1c0404:c),[[q*s,-.008],[q*s+.012,0],[q*s,.008],[q*s,-.008]],a,y,z+e*w*1.7*s,{n:k.low?6:10,rx:PI/2})}
 for(const e of [-1,1]){const z=e*.17,f=mir?1:0;calla(.40,T*.93,e*.05,1.15,0xf1ecc4,.35*e);calla(.36+.12*f,T*.80,z*.7,1.05,0xb98ac6,-.5);calla(.55,T*.76,z*.6,1.1,0xf3efe2,-.7);daisy(.62,T*.46,z+e*.05,1.2,0xe2732a);daisy(.92,T*.40,z,1.0,0xe8892c);rose(.50,T*.58,z,1.05,0xc42a28);rose(.70,T*.60,z*.9,.95,0xd23a2e);rose(.88,T*.52,z*.8,.85,0xb92426);calla(1.02,T*.36,z*.8,.95,0x9a7cc4,-1.1);for(let i=0;i<(k.low?4:9);i++)k.ball(aged(0x6a5fc0),.42+.045*i*(i%2?1:.6),T*(.50+.035*(i%4)),z*1.05,[.026,.026,.02],5)}
 void mir
}
// Black, sawn into scrolls like the window of a patio, with a half moon of grey over the foot.
const reja:Wing=({k,H},mir)=>{
 const K=painted(0x17181a,{rough:.42,wear:.35}),g=painted(0xaebbc6,{rough:.44,wear:.3}),d=.045;k.box(K,.31,H*.5,0,.075,H-.02,d+.02,{b:.006});k.box(K,1.16,H*.24,0,.055,H*.46,d+.01,{b:.006});for(const y of [.10,H*.40])k.box(K,.73,y,0,.86,.060,d+.01,{b:.006});k.cut(g,[[.38,.14],[1.10,.14],...arc(.74,.14,.35,H*.24,0,PI,k.low?8:18).slice(1,-1)],0,.026,{b:.002});k.bar(K,arc(.74,.14,.36,H*.25,0,PI,k.low?8:18),0,.030,d)
 const s=(x:number,y:number,r:number,a:number,dir:1|-1,t=1.25)=>k.bar(K,spiral(x,y,r,t,a,dir,.16,k.low?9:20),0,.036,d);s(.50,H*.90,.135,PI*1.1,-1);s(.50,H*.70,.120,PI*.3,1);s(.72,H*.60,.105,PI*.9,-1);s(.54,H*.51,.090,PI*1.4,1);s(.94,H*.49,.090,PI*.7,-1);s(.80,H*.455,.055,0,1);k.bar(K,curve([[.36,H-.03],[.62,H*.98],[.66,H*.80],[.74,H*.71],[.90,H*.60],[1.02,H*.52],[1.14,H*.44]],k.low?2:4).slice(0,-(k.low?2:4)),0,.042,d)
 if(!k.low)for(const [x,y,r] of [[.60,H*.80,.024],[.64,H*.68,.022],[.84,H*.56,.022],[.42,H*.60,.020]] as const)k.ball(K,x,y,0,[r,r,.024],7);foot(k,.36,K);foot(k,1.08,K);void mir
}
// A flower of the garden, sawn out of thick board and painted pink on both faces, on a stem over a grey box with a ragged rim.
const flor:Wing=({k,H},mir,site)=>{
 const g=painted(0x5b625f,{rough:.5,wear:.4}),K=painted(0x26292a,{rough:.5,wear:.3}),h=.50,x0=.30,x1=.86,n=k.low?5:9,o:P2[]=[[x1,.05],...Array.from({length:n*2+1},(_,i):P2=>[x1-(x1-x0)*i/(n*2),h+(i%2?.035:0)]),[x0,.05]];k.cut(g,o.reverse(),0,.30,{b:.005});k.box(K,.56,(h+H)/2-.10,0,.06,H-h,.06,{b:.005})
 const cx=.62,cy=H-.18,p=curve(Array.from({length:15},(_,i):P2=>{const a=PI/2+2*PI*i/15,r=[.215,.36,.345][i%3];return [cx+r*.86*cos(a),cy+r*sin(a)]}),k.low?2:4);k.cut(painted(0x1d1c1e,{rough:.5}),p,0,.12,{b:.004});cutout(k,site,'hibiscus',mir,p.map(([x,y]):P2=>[cx+(x-cx)*.975,cy+(y-cy)*.975]),.124,[cx-.33,cy-.37,cx+.33,cy+.37]);foot(k,x0+.08,g,.10);foot(k,x1-.08,g,.10);void mir
}

// ---- what stands under the poles ----
// A white board with a word on it, lavender in the trough behind.
const tierra:Fill=({k,w,F,site})=>{const h=Math.min(F-.12,.42),W=2*w-.10;k.box(white,0,h/2+.02,0,W,h-.04,.26,{b:.006});const l=Math.min(W-.10,h*3);faces(k,print(site,'south',false),0,h/2+.02,l,l/3*.92,.26);const L=M('paint',0x66806a,{rough:.85}),n=Math.round(W*(k.low?10:26));for(let i=0;i<n;i++){const x=-W/2+.05+(W-.1)*(i+.5)/n,z=.18*(dice(i,3)-.5),t=.05+.07*dice(i,5);k.rod(L,[x,h-.02,z],[x+.03*(dice(i,7)-.5),h+t,z],.004,.003,3);k.ball(painted([0x6d5aa6,0x8372bd,0x574a8c][i%3],{rough:.85,wear:.1}),x+.03*(dice(i,7)-.5),h+t+.02,z,[.012,.032,.012],k.low?4:5)}for(const x of [-w*.8,w*.8])k.box(white,x,.02,0,.09,.04,.50,{b:.006})}
// The same bridge seen from the beach: an arch, hangers in it like the strings of a harp.
const arpa:Fill=({k,w,F})=>{const g=painted(steel,{rough:.42,wear:.3}),h=Math.min(F-.02,.52),W=w*.94,y=(x:number)=>h*(1-(x/W)**2);k.bar(g,Array.from({length:(k.low?9:19)},(_,i):P2=>{const x=-W+2*W*i/(k.low?8:18);return [x,Math.max(.03,y(x))]}),0,.075,.10);const n=k.low?9:19;for(let i=1;i<n;i++){const x=-W+2*W*i/n;if(y(x)>.10)k.box(painted(0xeceeec,{rough:.4}),x,y(x)/2+.02,0,.018,y(x)-.05,.03,{b:0})}k.box(painted(0x2f7fae,{rough:.4,wear:.3}),0,.020,0,2*w-.04,.036,.34,{b:.006})}
// A shallow tray of blue rubber with water in it.
const charco:Fill=({k,w})=>{const n=painted(0x1f63b0,{rough:.45,wear:.35}),d=.74,W=2*w-.10;k.box(M('glaze',0x5e9cc4,{rough:.06,wear:.02}),0,.020,.025,W-.10,.012,d-.10,{b:0});for(const e of [-1,1]){k.box(n,0,.024,.025+e*(d/2-.04),W,.044,.09,{b:.010});k.box(n,e*(W/2-.04),.024,.025,.09,.044,d-.16,{b:.010})}}
// A plank bent like the back of a dune, the address of the house along it.
const lomo:Fill=({k,w,F,site})=>{const m=painted(cream,{rough:.42,wear:.35}),e=painted(0xd99b62,{rough:.42,wear:.3}),h=Math.min(F,.50),n=k.low?8:20,W=w*.92,b=(s:number,t:number):P2[]=>Array.from({length:n+1},(_,i):P2=>{const u=-1+2*i/n;return [W*u*s,(1-u*u)*t]}),A=b(1,h),B=b(.80,h*.52).reverse();k.cut(e,[...A.map(([x,y]):P2=>[x,y+.03]).reverse(),...B.map(([x,y]):P2=>[x,y+.02]).reverse()],0,.060,{b:.004});for(const s of [0,PI])k.in(0,0,0,()=>k.skin(print(site,'road',false,[.02,.20,.98,.80]),n,1,(u,v)=>{const q=-.86+1.72*u,o=(1-q*q);return [W*q*(.86+.10*v),o*h*(.58+.38*v)+.035,.0315]}),{ry:s});for(const x of [-W*.86,W*.86])k.box(e,x,.022,0,.10,.044,.46,{b:.006})}
// A white trough full of roses, or an orange one, or a grey one.
const trough=(c:number,h:number,tones:readonly number[]):Fill=>({k,w,F})=>{const m=painted(c,{rough:.46,wear:.4}),H=Math.min(F-.12,h),W=2*w-.14;for(const e of [-1,1]){k.box(m,e*W/4,H/2+.03,.02*e,W/2-.012,H,.32,{b:.006});posy(k,e*W/4,H+.01,.02*e,W/2-.06,.26,.13,41+e,tones)}for(const x of [-W*.42,-.06,.06,W*.42])k.box(m,x,.018,0,.06,.036,.34,{b:.004})}
// Two waves in blue board, one behind the other.
const olas:Fill=({k,w,F})=>{const a=painted(0x4ba3dd,{rough:.40,wear:.3}),n=k.low?14:40,W=w-.05;for(const [y,z,f] of [[.13,.05,0],[Math.min(.34,F-.10),-.04,.9]] as const)k.bar(a,Array.from({length:n+1},(_,i):P2=>{const x=-W+2*W*i/n;return [x,y+.045*sin(x*5.6+f)]}),z,.085,.030);for(const x of [-W*.86,0,W*.86])k.box(white,x,.19,0,.035,.34,.045,{b:.003})}
// Slats of black, a gap between them as wide as a slat, the name of a coachbuilder on the rail over them.
const listones:Fill=({k,w,F,site})=>{const K=painted(0x17181a,{rough:.42,wear:.35}),h=Math.min(F-.02,.50),W=2*w-.10,n=Math.round(W/(k.low?.24:.13));for(let i=0;i<n;i++)k.box(K,-W/2+W*(i+.5)/n,h*.40,0,W/n*.52,h*.72,.030,{b:.002});k.box(white,0,h*.88,0,W,h*.24,.060,{b:.004});const l=Math.min(W*.6,h*.22*5);faces(k,print(site,'coach',false,[0,.2,1,.8]),0,h*.88,l,h*.20,.060);k.box(K,0,.05,0,W,.05,.05,{b:.004});for(const x of [-W*.40,W*.40])k.box(K,x,.02,0,.08,.04,.46,{b:.006})}

export const pinar=(dial:(paint:number)=>Wing):readonly Look[]=>[
 look(dial(0x18284a),'wwnwwwnww',[0x18284a,0xf6f5f0,0xf6f5f0],listones),
 look(casa,'wbwwwwwbw',[0xf4f4f0,blue,0xb95f38],tierra),
 look(puente,'wtwwwwwtw',[steel,0xf6f5f0,0x2f7fae],arpa),
 look(cubos,'gvkwwwkvg',[0xf4f4f0,0x7cb542,0xb01e6b],trough(0xf4f4f0,.24,roses)),
 look(herradura,'kckkkkkck',[orange,0x5a3a28,0x9da4a6]),
 look(voluta,'wqwwwwwqw',[0xf3f4f1,0x9aa2a9,0xf6f5f0],charco),
 look(potros,'zzczzzczz',[0x15140f,0xc09a50,0x15140f]),
 look(duna,'mzwzzzwzm',[cream,0xd99b62,0xf6f5f0],lomo),
 look(vela,'kbkykrkbk',[orange,0x1f4fa3,0xf4f4f0],olas),
 look(cesta,'wrwrwrwrw',[0x2c7a3c,0xb9524c,0xf4f4f0],trough(0xf4f4f0,.26,spring)),
 look(reja,'wyqwwwqyw',[0x17181a,0xf0b51d,0x9aa2a9]),
 look(flor,'evwewewve',[0x5b625f,0xd9447f,0xf6f5f0],trough(0x5b625f,.22,[0xe86a9a,0xf3ece2,0xd9447f]))
]
