// How each kind of rail is put together, joint by joint. A maker fills one side of the
// ring, or the piece of it on one side of the gate. Nothing here comes nearer to the ring
// than z=-.056, and what a horse meets ends between 1.05 and 1.25 m.
import {arc,iron,M,painted,type Craft,type Mat,type P3} from './fences-craft'
import {between,bent,hat,lengths,limb,paced,posts,slab,slack,stick,type Run} from './rail-parts'
import type {Kind,Row} from './rail-table'
const {PI,sin,cos,max,min,round,abs}=Math
const oak=(c:number,wear=.7)=>M('oak',c,{rough:.78,wear}),wood=(c:number,wear=.75)=>M('wood',c,{rough:.85,wear}),coat=(c:number,wear=.7)=>painted(c,{wear,rough:.48}),stone=(c:number,wear=.75)=>M('stone',c,{rough:.92,wear}),zinc=(c=0xa3abad)=>M('zinc',c,{rough:.45,metal:.6,wear:.7}),smith=(c=0x25282a)=>iron(c,{wear:.7,rough:.5})
const shade=(c:number,k:number)=>{const f=(v:number)=>min(255,round(v*k));return f(c>>16&255)<<16|f(c>>8&255)<<8|f(c&255)}
// Lashed twice round, with the end hanging out.
const lash=(r:Run,m:Mat,x:number,y:number,z:number,R:number)=>{const {k}=r;for(const e of [-.012,.012])slab(k,m,x+e,y,z,.013,2*R+.012,2*R+.012,'');if(k.fine>.9)stick(k,m,[x+.02,y+R,z+.02],[x+.05+.03*r.r(),y+R*.1,z+R+.03],.004,4)}
const bolt=(r:Run,x:number,y:number,z:number,m=zinc())=>{if(!r.low)slab(r.k,m,x,y,z,.026,.026,.010,'k')}
// A pole as it grew: thicker at the butt, never straight.
const grown=(r:Run,m:Mat,a:P3,b:P3,r0:number,r1:number,n=7,bend=.018)=>{const p=slack(a,b,(r.r()-.6)*bend,r.low?1:r.k.fine>.9?4:2),q=(r.r()-.5)*bend;limb(r.k,m,p.map(([x,y,z],i)=>[x,y,z-(i&&i<p.length-1?abs(q):0)] as P3),t=>r0+(r1-r0)*t,r.low?min(4,n):r.k.fine>.9?n+2:min(6,n),!r.low)}

// Where a wall comes to the gate it ends in a pier, not in its own cross section.
const closing=(r:Run,m:()=>Mat,h:number,d:number,cap?:Mat)=>{for(const [x,e] of [[r.a,1],[r.b,-1]] as const)if(!r.corner?.[e>0?0:1]){r.at(x);const u=x+e*.17,z=-.066-d/2;slab(r.k,m(),u,h/2,z,.34,h,d,'b',{b:.02});if(cap)slab(r.k,cap,u,h+.02,z-.004,.40,.05,d+.012,'',{b:.012})}}

const makes:Record<Exclude<Kind,'tube'>,(r:Run)=>void>={
 // What carries the boards of show-boards.ts: a rolled edge along the top, a batten in the sand,
 // legs with a strut behind. Outside the ring and on the leaf of the gate the boards are here too, without a name.
 leather(r){
  const {k,row}=r,hide=()=>M('canvas',shade(row.a,.94+.12*r.r()),{rough:.55,wear:r.side===4?.06:.35}),wood=oak(row.b,.6),seam=M('canvas',row.c,{rough:.8,wear:.3}),n=max(1,round((r.b-r.a)/3)),w=(r.b-r.a)/n
  for(let i=0;i<n;i++){const a=r.a+i*w,x=a+w/2,t=r.r()-.5;r.at(x);const y=1.090+.006*t,z=-.094-.004*r.r()
   limb(k,hide(),[[a+.003,y,z],[a+w-.003,y+.004*t,z-.003*t]],.031,r.low?5:k.fine>.9?12:8,k.fine>.9);slab(k,wood,x,.035,-.096,w-.008,.075,.035,'kb')
   if(r.side===4){slab(k,hide(),x,.565,-.086,w-.008,1.02,.018,'tb');for(const y of [.12,.985])slab(k,seam,x,y,-.0765,w-.04,.012,.002,'ktblr')}
   for(const [u,e] of i?[[a,1]]:[[a,1],[r.b,-1]]){if(u===r.a&&r.shutA||u===r.b&&r.shutB)continue;const X=u+e*(u===r.a||u===r.b?.05:0);slab(k,wood,X,.54,-.140,.07,1.04,.055,'b');if(!r.low&&r.side!==4){stick(k,wood,[X,.86,-.165],[X,.02,-.60],.020,4);slab(k,wood,X,.02,-.38,.06,.035,.52,'b')}}}
 },
 // Two brown boards low before a clipped hedge. One plant came last autumn and is behind.
 hedge(r){
  const {k,row}=r,xs=paced(r,row.pitch,.03),P=oak(row.b,.85),B=()=>oak(shade(row.a,.90+.2*r.r()),.8)
  posts(r,xs,(x,_,end)=>{const h=(end?.98:.86)+.02*r.r(),w=end?.17:.14;slab(k,P,x,h/2,-.19,w,h,w,'b',{rz:(r.r()-.5)*.03,b:.014});if(r.r()>.12)hat(k,P,x,h,-.19,w+.016)})
  between(r,xs,(a,b)=>{for(const y of [.34,.70]){slab(k,B(),(a+b)/2,y-(r.r()<.1?.012:0),-.095,b-a-.006,.165,.045,'k',{b:.01,rz:(r.r()-.5)*.006});for(const x of [a+.045,b-.045])bolt(r,x,y+.02,-.069,r.r()<.4?M('rust',0x6a4630):zinc())}})
  lengths(r,2.8,6.4,()=>-.03,(a,b)=>{const young=r.r()<.07&&!k.fine;r.green(a,b,-.63,0,young?.66:.80+.06*r.r(),.56+.10*r.r())})
 },
 // Peeled pine in the crotch of a post. Each pole lies with its butt beside the tip of the next.
 ranch(r){
  const {k,row}=r,xs=paced(r,row.pitch,.07),W=()=>wood(shade(row.a,.86+.26*r.r()),.7),P=()=>wood(shade(row.b,.9+.2*r.r()),.9)
  posts(r,xs,x=>{const l=(r.r()-.5)*.05,m=P(),n=r.low?4:k.fine>.9?9:6
   limb(k,m,[[x-l,-.04,-.21],[x,.55,-.21],[x+l*.4,.93,-.205]],t=>.092-.012*t,n);limb(k,m,[[x+l*.4,.90,-.215],[x+l*.4+.02,1.03,-.27],[x+l*.4+.03,1.19,-.285]],t=>.056-.014*t,n-1,!r.low);limb(k,m,[[x+l*.4,.90,-.19],[x+l*.4-.01,1.01,-.125],[x+l*.4-.02,1.075,-.10]],t=>.050-.012*t,n-1,!r.low)
   if(!r.low){lash(r,M('rust',0x5c5048,{rough:.6}),x+.04,1.06,-.185,.075);if(r.r()<.4)k.box(M('bark',0x6d5440),x-.03,.32+.3*r.r(),-.128,.05,.22,.02,{rz:.1})}})
  between(r,xs,(a,b,i)=>{const o=i%2,at=(y0:number,y1:number,z:number,R:number)=>o?grown(r,W(),[b+.24,y0,z],[a-.20,y1,z],R,R*.80):grown(r,W(),[a-.24,y0,z],[b+.20,y1,z],R,R*.80)
   at(1.055+.012*(r.r()-.5),1.070,-.182+(o?.012:-.012),.066);at(.50+.03*r.r(),.545,-.124,.060);if(!r.low)for(const x of [a,b])if(k.fine>.9||r.r()<.25)stick(k,M('rust',0x54483f,{rough:.6}),[x+.01,.53,-.056],[x+.01,.53,-.10],.009,5,.009,true)})
 },
 // Palings two fingers apart. Every so often one has slipped, one is new.
 pickets(r){
  const {k,row}=r,xs=paced(r,row.pitch,.025),W=coat(row.a,.75)
  posts(r,xs,(x,_,end)=>{const h=end?1.24:1.19;slab(k,coat(row.b),x,h/2,-.165,.15,h,.15,'b',{rz:(r.r()-.5)*.02,b:.008});if(!r.low)slab(k,W,x,h+.012,-.165,.19,.026,.19,'');hat(k,W,x,h+(r.low?0:.024),-.165,.16,.055)})
  between(r,xs,(a,b)=>{const c=(a+b)/2,w=b-a-.15;slab(k,W,c,1.095,-.145,w,.05,.125,'lrb',{b:.012});slab(k,W,c,1.045,-.15,w,.055,.035,'lrkt');slab(k,W,c,.17,-.15,w,.085,.04,'lrk',{rz:(r.r()-.5)*.004})
   const n=round(w/(r.low?.40:.158));for(let i=0;i<n;i++){const x=a+.075+(i+.5)*w/n,q=r.r();if(q<.006)continue;const s=q<.03?-.02:0;slab(k,q>.965?coat(0xffffff,.05):W,x+.003*(r.r()-.5),.575+s,-.108,r.low?.15:.071,.93,.022,'kbt',{rz:q>.93?(r.r()-.5)*.03:0,b:.003})}})
 },
 // Chestnut with the bark half off, nailed where the poles cross.
 cross(r){
  const {k,row}=r,xs=paced(r,row.pitch,.04),W=()=>M(r.r()<.35?'bark':'wood',shade(row.a,.85+.35*r.r()),{rough:.9,wear:.6}),n=r.low?3:5
  posts(r,xs,(x,_,end)=>{const h=1.12+.05*r.r();limb(k,W(),[[x+(r.r()-.5)*.04,-.03,-.19],[x,.6,-.19],[x+(r.r()-.5)*.02,h,-.19]],end?.068:.058,n,!r.low)})
  between(r,xs,(a,b)=>{const L=b-a,y=1.03+.02*(r.r()-.5);grown(r,W(),[a-.05,y,-.112],[b+.05,y+.012,-.108],.046,.039,n);grown(r,W(),[a-.02,.215,-.115],[b+.02,.205,-.115],.040,.035,n)
   grown(r,W(),[a+.03,.25,-.105],[b-.05,.99,-.100],.033,.028,n);if(r.r()>.035)grown(r,W(),[a+.04,.985,-.150],[b-.03,.255,-.150],.034,.028,n)
   if(!r.low){stick(k,smith(),[a+L*.5,.62,-.064],[a+L*.5,.62,-.08],.011,5,.011,true);if(k.fine>.9)lash(r,M('rust',0x6a625a),a+.02,1.03,-.15,.075)}})
 },
 // Iron hoops through each other, a flat rail over them, feet on plates under the sand.
 hoops(r){
  const {k,row}=r,xs=paced(r,row.pitch,.0),I=iron(row.a,{wear:.55,rough:.42}),D=iron(row.b,{wear:.7,rough:.45}),G=M('brass',row.c,{rough:.35,metal:.9,wear:.5})
  posts(r,xs,(x,_,end)=>{if(k.fine>.9){k.turn(D,[[.092,.02],[.092,.045],[.060,.075],[.044,.12],[.038,.20],[.034,1.02],[.052,1.04],[.052,1.07],[.036,1.09]],x,0,-.15,{n:14});k.turn(end?G:D,[[.026,1.09],[.050,1.13],[.046,1.165],[0,1.19]],x,0,-.15,{n:14});slab(k,zinc(0x82898a),x,.012,-.18,.30,.014,.24,'b')}
   else if(r.low)stick(k,D,[x,0,-.15],[x,1.15,-.15],.034,3,.022);else{limb(k,D,[[x,.0,-.15],[x,.06,-.15],[x,1.05,-.15],[x,1.16,-.15]],t=>[.085,.042,.046,.012][round(t*3)],4)}})
  between(r,xs,(a,b)=>{const L=b-a,c=(a+b)/2;slab(k,I,c,1.085,-.15,L-.05,.026,.056,r.low?'lrkb':'lr',{b:.002});if(!r.low)slab(k,I,c,.95,-.15,L-.05,.026,.018,r.k.fine>.9?'lrb':'lrbk',{b:.002});slab(k,I,c,.135,-.15,L-.05,.024,.014,r.low?'lrkbt':'lrb',{b:.002})
   const near=k.fine>.9,n=r.low?2:max(3,round(L/(near?.45:.76))),p=L/n,W=p*(r.low?.94:1.42),N=near?12:r.low?3:4
   for(let i=0;i<n;i++){const x=a+(i+.5)*p,w=min(W/2,.62,x-a-.045,b-x-.045),z=-.15+(i%2?.013:-.013),y0=.095,ys=.94-w;bent(k,I,[[x-w,y0],...arc(x,ys,w,w,PI,0,N),[x+w,y0]],z,near?.0115:.0150,near?6:3);if(near)for(const e of [-1,1])slab(k,D,x+e*w,.135,z,.026,.034,.026,'')}
   if(near)for(let i=1;i<n;i++)slab(k,G,a+i*p,1.018,-.15,.030,.10,.008,'tb')
   // Between hall floor and sand somebody has pushed a wedge.
   if(r.r()<.16&&!r.low)slab(k,oak(0xb08a58),a+.16,.03,-.10,.20,.05,.07,'b',{rz:.12})})
 },
 // Teak, oiled last spring, white rope rove through the posts.
 teak(r){
  const {k,row}=r,xs=paced(r,row.pitch,.02),T=()=>oak(shade(row.a,.9+.22*r.r()),.45),R=M('canvas',row.c,{rough:.95,wear:.45})
  posts(r,xs,(x,_,end)=>{const w=end?.14:.10;slab(k,oak(row.b,.5),x,.555,-.155,w,1.11,w,'tb',{b:.012});if(!r.low)slab(k,M('brass',0xb98d4a,{rough:.4,metal:.9,wear:.5}),x,.09,-.155,w+.008,.10,w+.008,'tbk');if(k.fine>.9)for(const y of [.80,.46])for(const e of [-1,1])stick(k,R,[x+e*(w/2-.002),y,-.155],[x+e*(w/2+.05),y-.004,-.155],.027,8)})
  between(r,xs,(a,b)=>{slab(k,T(),(a+b)/2,1.130,-.155,b-a-.003,.042,.150,'lr',{b:.016});slab(k,T(),(a+b)/2,.055,-.155,b-a-.12,.085,.034,'lrb',{b:.008});for(const y of [.80,.46])limb(k,R,slack([a+.05,y,-.155],[b-.05,y,-.155],.022+.03*r.r(),r.low?2:k.fine>.9?7:4),.0165,r.low?3:k.fine>.9?8:4)})
 },
 // Blocks of limestone, a line of light, a bronze tube on blades.
 kerb(r){
  const {k,row}=r,S=()=>M('travertine',shade(row.a,.95+.09*r.r()),{rough:.7,wear:.35}),B=M('brass',row.b,{rough:.42,metal:.8,wear:.4}),L=M('glaze',row.c,{rough:.6,glow:1.5,wear:0})
  lengths(r,1.45,1.55,()=>.008,(a,b)=>{const c=(a+b)/2,w=b-a;slab(k,S(),c,.30,-.24,w,.60,.30,'kbt',{b:.006});slab(k,S(),c,.655,-.235,w+.004,.055,.34,'',{b:.006});if(!r.low)slab(k,L,c,.616,-.105,w,.018,.010,'kltr');slab(k,M('travertine',shade(row.a,.62)),c,.614,-.24,w,.028,.27,'kbtlr');for(const x of r.low?[c]:[a+.2,b-.2])slab(k,B,x,.875,-.20,.012,.40,.060,'tb')})
  stick(k,B,[r.a,1.10,-.17],[r.b,1.10,-.17],.028,r.low?5:10);for(const y of r.low?[.86]:[.80,.95])stick(k,zinc(0xb9b2a4),[r.a,y,-.20],[r.b,y,-.20],.004,3)
 },
 // Panels that were in another hall last week. The seams never quite meet.
 hall(r){
  const {k,row}=r,W=()=>coat(shade(row.a,.96+.05*r.r()),.55),P=(q:number)=>M('canvas',q<.12?shade(row.b,1.22):shade(row.b,.93+.1*q),{rough:.55,wear:.75}),A=zinc(0xb4babc),H=M('oak',0xb98f5c,{rough:.6,wear:.55})
  lengths(r,2.40,2.48,()=>.012,(a,b,i)=>{const w=b-a,c=(a+b)/2,z=-.17+.006*(r.r()-.5),t={ry:(r.r()-.5)*.004}
   slab(k,W(),c,.80,z,w,.52,.040,'bk',t);slab(k,coat(row.c),c,.600,z+.004,w,.045,.040,'k',t);slab(k,H,c,1.083,z-.005,w+.006,.050,.110,'k',{b:.014})
   // The padding is laced round its foam and sags between the laces.
   k.skin(P(r.r()),k.fine>.9?26:r.low?2:8,k.fine>.9?6:r.low?1:3,(u,v)=>[a+.006+(w-.012)*u,.03+.548*v,z+.024+.066*Math.sqrt(max(0,1-(2*v-1)**6))*(1-.10*abs(sin(u*PI*4)))-(r.low?0:.012*max(0,sin(u*PI*4))**8)],{back:false,scale:[w,.55]})
   slab(k,A,a-.002,.84,z+.022,.036,.46,.010,'kb');if(!r.low){for(const y of [.70,.96])bolt(r,a-.002,y,z+.029,smith());slab(k,smith(0x33383b),a+.02,.42,z-.12,.045,.84,.05,'fb');slab(k,smith(0x33383b),a+.02,.03,z-.34,.045,.05,.62,'b')}
   if(i%9===4&&!r.low)slab(k,M('canvas',0x1d1e20,{rough:.7,wear:.4}),c+.3,.40,z+.093,.055,.34,.004,'k',{rz:.06})})
 },
 // Portland stone, and iron cast in the same pattern since the king who paid for it.
 baluster(r){
  const {k,row}=r,xs=paced(r,row.pitch,.0),S=()=>stone(shade(row.b,.93+.12*r.r()),.85),I=iron(row.a,{wear:.6,rough:.42})
  posts(r,xs,x=>{slab(k,S(),x,.11,-.29,.44,.22,.44,'bk',{b:.012});slab(k,S(),x,.62,-.29,.37,.80,.37,'tb',{b:.014});slab(k,S(),x,1.05,-.29,.40,.07,.40,'',{b:.012});slab(k,S(),x,1.105,-.29,.46,.06,.46,'',{b:.018});hat(k,S(),x,1.135,-.29,.42,.085)})
  between(r,xs,(a,b)=>{const A=a+.20,B=b-.20,w=B-A,c=(A+B)/2;lengths({...r,a:A,b:B},1.2,1.9,()=>.006,(p,q)=>slab(k,S(),(p+q)/2,.085,-.27,q-p,.17,.32,'kb',{b:.014}))
   slab(k,I,c,1.085,-.25,w,.030,.060,'lr',{b:.004});slab(k,I,c,.955,-.25,w,.022,.026,'lr',{b:.003});slab(k,I,c,.275,-.25,w,.026,.034,'lr',{b:.003})
   const n=round(w/(r.low?.62:.178)),near=k.fine>.9;for(let i=0;i<n;i++){const x=A+(i+.5)*w/n;if(near)k.turn(I,[[.012,.17],[.012,.30],[.021,.33],[.012,.37],[.0105,.58],[.024,.62],[.024,.65],[.0105,.69],[.012,.95],[.012,1.07]],x,0,-.25,{n:8});else{stick(k,I,[x,.17,-.25],[x,1.07,-.25],r.low?.02:.0135,3)}if(!r.low&&(near||i%2))slab(k,I,x,1.02,-.236,.055,.055,.012,near?'k':'klrtb',{rz:PI/4})}
   if(!r.low)for(const x of [A+w/3,B-w/3])limb(k,I,[[x,.95,-.27],[x,.55,-.36],[x,.17,-.42]],.011,4)})
 },
 // Planks on posts. At Hickstead two broad ones and a capping, sixty coats of white and one
 // board that nobody has painted yet; in Florida four narrow ones, all alike but the new one.
 planks(r){
  const {k,row}=r,old=row.bars.length<3,xs=paced(r,row.pitch,old?.035:.01),W=()=>coat(shade(row.a,.95+.06*r.r()),old?.95:.45)
  posts(r,xs,(x,_,end)=>{const h=(old?1.12:1.21)+(old?.05*r.r():0),w=end?row.post[0]*1.35:row.post[0];slab(k,W(),x,h/2,-.105-.033-w/2,w,h,w,'b',{rz:old?(r.r()-.5)*.045:0,rx:old?(r.r()-.6)*.03:0,b:.01});if(!old)hat(k,W(),x,h,-.138-w/2,w+.03,.035)})
  between(r,xs,(a,b,i)=>{const L=b-a,raw=old&&r.r()<.045;for(const [y,h] of row.bars){const s=old&&r.r()<.08?.018:0,m=raw&&y>.6?M('wood',row.c,{rough:.9,wear:.3}):W();slab(k,m,(a+b)/2,y-s,-.105,L-.006,h,.036,'k',{rz:(old?(r.r()-.5)*.010:0)+s/L,b:.007});if(!r.low)for(const x of [a+.04,b-.04])for(const e of [-1,1])if(r.r()<.93){slab(k,r.r()<.35+.4*r.age?M('rust',0x7a5a44):zinc(),x,y+e*h*.24,-.0845,.013,.013,.004,'k')}}
   if(old){slab(k,W(),(a+b)/2,1.135,-.16,L-.004,.030,.165,'lr',{b:.008,rz:(r.r()-.5)*.004});if(i%7===3)stick(k,W(),[a+.10,.12,-.128],[b-.10,.92,-.128],.030,4)}})
 },
 // Boxes that a fork-lift set down in a line, box beside box, and a hedge that grows in all of them.
 troughs(r){
  const {k,row}=r,W=()=>coat(shade(row.a,.93+.08*r.r()),.75),I=smith(row.c)
  lengths(r,r.low?3.4:2.45,r.low?4.0:2.95,()=>.05+.07*r.r(),(a,b)=>{const c=(a+b)/2,w=b-a,z=-.36,d=.50,t={ry:(r.r()-.5)*.012,rz:(r.r()-.5)*.005},fresh=r.r()<.08,near=k.fine>.9,m=fresh?coat(0xffffff,.05):W()
   k.in(c,0,z,()=>{
    slab(k,m,0,.215,d/2-.02,w-.08,.20,.028,'kbtlr');slab(k,fresh?m:W(),0,.425,d/2-.02,w-.08,.20,.028,'kblr');slab(k,m,0,.33,-.02,w-.05,.42,d-.06,'fbt')
    for(const y of [.10,.555])slab(k,m,0,y,d/2+.004,w-.06,.075,.045,'klr',{b:.008});slab(k,m,0,.60,d/2-.01,w+.03,.026,.085,'kb',{b:.008})
    for(const e of [-1,1]){slab(k,m,e*(w/2-.045),.33,d/2+.006,.09,.66,.09,'kb',{b:.01});if(!r.low){slab(k,coat(row.b),e*(w/2-.045),.67,d/2+.006,.105,.022,.105,'b');k.fine>.9?k.ball(coat(row.b),e*(w/2-.045),.712,d/2+.006,.040,12):hat(k,coat(row.b),e*(w/2-.045),.68,d/2+.006,.085,.06);slab(k,I,e*(w/2-.17),.43,d/2+.003,.24,.030,.008,near?'k':'klrb')}if(!r.low)slab(k,I,e*(w/2-.10),.03,d/2-.06,.10,.06,.10,'bktlr')}
    if(!r.low&&k.fine>.9)k.in(0,.42,d/2+.02,()=>k.bar(I,arc(0,0,.06,.06,PI,2*PI,8),0,.012,0))
   },t)
   const s=.52+.05*r.r();r.green(a+.04,b-.04,z,.60,s,.44+.05*r.r())})
 },
 // One fat white tube, carried forward by posts that bend away from the horse, a knee rail below.
 running(r){
  const {k,row}=r,xs=paced(r,row.pitch,.02),W=coat(row.a,.55),G=coat(row.b,.75),n=r.low?5:k.fine>.9?14:9
  posts(r,xs,x=>{const l=(r.r()-.5)*.02;limb(k,G,[[x,-.02,-.50],[x+l,.62,-.47],[x+l,.90,-.38],[x+l,1.03,-.24],[x+l,1.075,-.125]],t=>.040-.008*t,r.low?3:k.fine>.9?9:6);slab(k,zinc(),x+l,1.095,-.118,.085,.035,.088,'');stick(k,G,[x+l,.60,-.47],[x+l,.575,-.15],.016,r.low?3:6);if(!r.low)slab(k,stone(0xa9a498),x,.02,-.50,.22,.05,.22,'b')})
  between(r,xs,(a,b)=>{limb(k,W,slack([a,1.120,-.115],[b,1.120,-.115],.010+.012*r.r(),r.low?1:3),.056,n);limb(k,W,slack([a,.575,-.125],[b,.575,-.125],.008,r.low?1:2),.024,r.low?4:7);if(!r.low&&r.r()<.6)stick(k,zinc(),[a+.5,1.12,-.115],[a+.62,1.12,-.115],.0585,n)})
 },
 // Split by hand, so none is like another; the wire was twisted round each of them.
 pales(r){
  const {k,row}=r,xs=paced(r,row.pitch,.05),m=[.82,.95,1.05,1.18].map(s=>wood(shade(row.a,s),.8)),Z=zinc(row.c)
  posts(r,xs,x=>{const h=1.12+.08*r.r();limb(k,wood(row.b,.9),[[x+(r.r()-.5)*.05,-.03,-.185],[x,h,-.18]],.047,r.low?4:6,!r.low)})
  const n=round((r.b-r.a)/(r.low?.46:.120))
  for(let i=0;i<n;i++){const x=r.a+(i+.5)*(r.b-r.a)/n;r.at(x);const q=r.r();if(q<.012)continue;const w=(.034+.022*r.r())*(r.low?2.4:1),h=1.04+.13*r.r(),t=(r.r()-.5)*(q>.95?.10:.03),z=-.105-.012*r.r(),e=.4*w*(r.r()-.5)
   k.in(x,.03,z,()=>k.raw(m[(r.r()*4)|0],[-w/2,0,0,w/2,0,0,w/2,h-.05,0,-w/2,h-.05,0,e,h,-.004,w/2,0,0,w/2+.004,0,-.022,w/2+.004,h-.05,-.022,w/2,h-.05,0,-w/2-.004,0,-.022,-w/2,0,0,-w/2,h-.05,0,-w/2-.004,h-.05,-.022],[-.35,0,.94,.35,0,.94,.35,0,.94,-.35,0,.94,0,.3,.95,1,0,.1,1,0,.1,1,0,.1,1,0,.1,-1,0,.1,-1,0,.1,-1,0,.1,-1,0,.1],[0,1,2,0,2,3,3,2,4,5,6,7,5,7,8,9,10,11,9,11,12]),{rz:t})}
  between(r,xs,(a,b)=>{for(const y of [.26,.66,1.0])limb(k,Z,slack([a,y,-.095],[b,y,-.095],.012*r.r(),1),.0045,3);if(k.fine>.9)for(let x=a+.045;x<b;x+=.114)for(const y of [.26,.66,1.0])stick(k,Z,[x,y+.006,-.093],[x+.03,y-.006,-.115],.004,3)})
 },
 // Brick laid by a mason who had a line, oak that has had none for thirty years.
 brick(r){
  const {k,row}=r,B=()=>M('brick',shade(row.a,.90+.16*r.r()),{wear:1,rough:.95}),I=smith(row.c)
  lengths(r,7.5,10.5,()=>0,(a,b)=>{slab(k,B(),(a+b)/2,.27,-.27,b-a+.002,.56,.29,'kbtlr',{b:.004});slab(k,B(),a+.02,.31,-.265,.36,.64,.33,'kb',{b:.006})})
  closing(r,B,.70,.40,M('clay',0x7d4336,{wear:.8,rough:.9}))
  // The top course stands on its edge. Here and there one is broken off.
  const n=round((r.b-r.a)/(r.low?.42:.108)),m=[.86,1,1.12].map(s=>M('clay',shade(0x8a4a3c,s*.94),{wear:.8,rough:.9}));if(r.low)slab(k,m[1],(r.a+r.b)/2,.60,-.27,r.b-r.a,.10,.32,'kblr');else for(let i=0;i<n;i++){const x=r.a+(i+.5)*(r.b-r.a)/n;r.at(x);const q=r.r();if(q<.008)continue;const s=(r.b-r.a)/n-.009;if(k.fine<.9){slab(k,m[(r.r()*3)|0],x,.605-.004*r.r(),-.27,s,.11,.32,'kblr')}else slab(k,m[(r.r()*3)|0],x,.605-.004*r.r(),-.27,s,.11,.32,'b',{b:.006})}
  if(!r.low)slab(k,M('plaster',0x9a9186,{rough:1}),(r.a+r.b)/2,.594,-.275,r.b-r.a,.10,.30,'kblr')
  const xs=paced(r,row.pitch,.03);posts(r,xs,x=>{limb(k,I,[[x,.62,-.25],[x,.80,-.25],[x,.93,-.21],[x,1.035,-.125]],.016,r.low?3:k.fine>.9?8:4);slab(k,I,x,1.037,-.125,.055,.010,.13,'t');if(k.fine>.9){slab(k,I,x,.668,-.25,.11,.012,.09,'b');limb(k,I,[[x,.70,-.24],[x,.72,-.17],[x,.80,-.155],[x,.84,-.19]],.008,4)}})
  lengths(r,3.6,5.2,()=>.006,(a,b)=>slab(k,oak(shade(row.b,.86+.24*r.r()),.95),(a+b)/2,1.098,-.125,b-a,.115,.105,'lr',{b:.022,rz:(r.r()-.5)*.003}))
 },
 // Board beside board, each with its own shoulder, and a capping that sheds the rain.
 boards(r){
  const {k,row}=r,m=[.90,1,1,1.07].map(s=>coat(shade(row.a,s),.85)),W=coat(row.b,.7),n=round((r.b-r.a)/(r.low?.42:.135)),p=(r.b-r.a)/n
  for(let i=0;i<n;i++){const x=r.a+(i+.5)*p;r.at(x);const q=r.r(),w=p/2,e=r.low?0:.010,z=-.120+(q<.05?-.006:0),y0=.05+.012*r.r(),y1=1.07,mat=q>.985?coat(shade(row.a,1.35),.1):m[(r.r()*4)|0]
   k.raw(mat,[x-w+e,y0,z,x+w-e,y0,z,x+w-e,y1,z,x-w+e,y1,z,...(e?[x+w-e,y0,z,x+w,y0,z-.011,x+w,y1,z-.011,x+w-e,y1,z,x-w,y0,z-.011,x-w+e,y0,z,x-w+e,y1,z,x-w,y1,z-.011]:[])],[0,0,1,0,0,1,0,0,1,0,0,1,...(e?[.7,0,.7,.7,0,.7,.7,0,.7,.7,0,.7,-.7,0,.7,-.7,0,.7,-.7,0,.7,-.7,0,.7]:[])],[0,1,2,0,2,3,...(e?[4,5,6,4,6,7,8,9,10,8,10,11]:[])])}
  const xs=paced(r,row.pitch,.02);posts(r,xs,(x,_,end)=>{slab(k,W,x,end?.62:.545,-.215,end?.19:.12,end?1.24:1.09,end?.19:.12,'b',{b:.01});if(end)hat(k,W,x,1.24,-.215,.24,.06);if(!r.low)for(const y of [.26,.90])for(const e of [-.03,.03])slab(k,M('rust',0x6d4a3a),x+e,y,-.1185,.012,.012,.004,'k')})
  between(r,xs,(a,b)=>{const c=(a+b)/2,L=b-a-.003,z=-.150;slab(k,smith(row.c),c,.095,-.112,L,.13,.014,'klrb',{b:.004});slab(k,coat(shade(row.a,.7)),c,.55,-.150,L,1.04,.012,'flrtb')
   // Half a round of pine with a groove for the boards.
   limb(k,coat(shade(row.b,.95+.05*r.r()),.75),[[a+.0015,1.080,z],[b-.0015,1.080,z]],.060,r.low?5:k.fine>.9?14:8)})
 },
 // Half-round pales, flat side to flat side, a nail where they cross.
 lattice(r){
  const {k,row}=r,xs=paced(r,row.pitch,.03),m=[.88,1,1.1].map(s=>wood(shade(row.a,s),.75))
  posts(r,xs,x=>{const h=1.18+.03*r.r();limb(k,wood(row.b,.9),[[x+(r.r()-.5)*.03,-.03,-.225],[x,h,-.22],[x,h+.03,-.22]],t=>t>.6?.022:.056,r.low?4:k.fine>.9?10:6,!r.low)})
  between(r,xs,(a,b)=>{for(const y of [.27,.91])limb(k,m[1],slack([a-.02,y,-.165],[b+.02,y,-.165],.008*r.r(),1),.036,r.low?4:6)})
  const H=1.03,run=H*.78,p=r.low?.97:.30;for(const s of [1,-1])for(let x=r.a-run+p*.3;x<r.b;x+=p*(.97+.06*r.r())){
   // Those at the ends are sawn off at the post.
   const x0=max(x,r.a+.02),x1=min(x+run,r.b-.02),t0=(x0-x)/run,t1=(x1-x)/run;if(t1-t0<.12||r.r()<.006)continue;r.at((x0+x1)/2);const y=(t:number)=>.05+H*(s>0?t:1-t),z=s>0?-.088:-.122,R=.024+.003*r.r();limb(k,m[(r.r()*3)|0],[[x0,y(t0),z],[x1,y(t1),z]],R,r.low?3:k.fine>.9?8:4,k.fine>.9)}
 },
 // Hired gates. They were straight once.
 gates(r){
  const {k,row}=r,Z=(q=r.r())=>zinc(shade(q<.1?0x8f8d86:row.a,.92+.14*q));
  lengths(r,2.95,3.10,()=>.09,(a,b,i)=>{const w=b-a,z=-.135-.03*r.r(),m=Z(),n=r.low?4:k.fine>.9?10:5,R=.021,t={ry:(r.r()-.5)*.02,rz:(r.r()-.5)*.012,rx:(r.r()-.5)*.03}
   k.in((a+b)/2,0,z,()=>{const X=w/2-.02,c=.09,bow=(y:number)=>-.02*r.r()*sin(y)
    limb(k,m,[[-X,.05,0],[-X,1.10-c,0],...(r.low?[]:[[-X+c*.3,1.10-c*.3,0]] as P3[]),[-X+c,1.10,0],[0,1.10+bow(1.5),0],[X-c,1.10,0],...(r.low?[]:[[X-c*.3,1.10-c*.3,0]] as P3[]),[X,1.10-c,0],[X,.05,0]],R,r.low?3:n)
    for(const y of [.16,.48,.80])stick(k,m,[-X,y,0],[X,y-.004,0],y===.16?R:.0145,r.low?3:n)
    for(const x of [-X*.34,X*.34])stick(k,m,[x,.16,0],[x,1.10,0],.0145,r.low?3:n)
    if(!r.low)for(const e of [-1,1]){slab(k,m,e*(X-.30),.016,-.14,.05,.012,.40,'b');stick(k,m,[e*(X-.30),.02,0],[e*(X-.30),.16,0],.018,r.low?3:n)}
    // Two eyes on one side, a pin on a chain on the other.
    if(!r.low)for(const y of [.30,.92]){slab(k,m,X+.032,y,0,.05,.028,.030,'');slab(k,m,-X-.032,y-.035,0,.05,.028,.030,'')}},t)
   if(!r.low&&i%4===1){stick(k,coat(row.c),[a-.045,.24,z],[a-.045,1.0,z],.009,5);k.ball(coat(row.c),a-.045,1.02,z,.024,6)}
   if(!r.low&&i%6===2)k.box(M('granite',0x8f8c86,{rough:1,wear:.8}),a+.34,.075,z-.26,.36,.13,.17,{b:.02,ry:.1})
   if(i%5===3&&!r.low)for(const y of [.86,.90])slab(k,M('canvas',row.c,{rough:.6}),b+.045,y,z,.13,.022,.055,'')})
 },
 // Uprights in pairs, split spruce slid down between them, withies that were boiled first.
 roundpole(r){
  const {k,row}=r,xs=paced(r,row.pitch,.05),m=[.84,.95,1.05,1.16].map(s=>wood(shade(row.a,s),.95)),T=M('reed',row.c,{rough:1,wear:.4})
  posts(r,xs,x=>{for(const z of [-.085,-.245])limb(k,m[(r.r()*4)|0],[[x+(r.r()-.5)*.05,-.03,z],[x+(r.r()-.5)*.03,1.16+.09*r.r(),z]],t=>.027-.007*t,r.low?3:k.fine>.9?7:4,!r.low);if(!r.low&&k.fine<.9)for(const y of [.41,.81])slab(k,T,x,y,-.16,.062,.034,.205,'kb',{rz:.25});if(k.fine>.9)for(const y of [.40,.80])for(const e of [0,.022])limb(k,T,[[x-.03,y+e,-.058],[x+.035,y+e+.018,-.062],[x+.035,y+e+.02,-.27],[x-.03,y+e,-.27],[x-.03,y+e,-.058]],.008,3)})
  const L=3.5,p=r.low?.62:.37,rise=1.06;for(let x=r.a-L*.72;x<r.b;x+=p*(.8+.4*r.r())){const x0=max(x,r.a),x1=min(x+L*(.94+.1*r.r()),r.b+.04),y=(u:number)=>.06+rise*(u-x)/L;if(x1-x0<.35)continue;r.at((x0+x1)/2);const R=.030+.014*r.r(),z=-.165+.045*(r.r()-.5);limb(k,m[(r.r()*4)|0],k.fine>.9?[[x0,y(x0),z],[(x0+x1)/2,y((x0+x1)/2)-.02*r.r(),z],[x1,y(x1)+.02*r.r(),z]]:[[x0,y(x0),z],[x1,y(x1)+.02*r.r(),z]],t=>R*(1-.34*t),r.low?3:k.fine>.9?6:5,!r.low)}
 },
 // White tube through balls, on a wall with not one sharp edge.
 deck(r){
  const {k,row}=r,W=(q=1)=>M('plaster',shade(row.a,q),{rough:.85,wear:.7}),S=coat(0xfbfaf5,.45),xs=paced(r,row.pitch,.01)
  lengths(r,5.6,7.8,()=>.004,(a,b)=>{const L=b-a,N=r.low?3:k.fine>.9?9:5,pr:P3[]=arc(0,.50,.15,.09,0,PI,N).map(([x,y])=>[0,y,x] as P3),line=[[0,0,.15] as P3,...pr,[0,0,-.15] as P3],pos:number[]=[],nor:number[]=[],idx:number[]=[];line.forEach(([,y,z],i)=>{const t=(i-1)/N*PI,n=i===0?[0,0,1]:i===line.length-1?[0,0,-1]:[0,sin(t),cos(t)];for(const x of [a,b]){pos.push(x,y,-.225+z);nor.push(...n)}if(i){const q=2*i;idx.push(q-2,q-1,q+1,q-2,q+1,q)}});k.raw(W(.97+.05*r.r()),pos,nor,idx);slab(k,coat(row.b,.8),(a+b)/2,.40,-.080,L,.050,.016,'klr');slab(k,coat(row.c,.8),(a+b)/2,.325,-.078,L,.022,.012,'klr');slab(k,W(.80),(a+b)/2,.05,-.078,L,.10,.010,'klrb')})
  closing(r,()=>W(.98),.62,.32,coat(row.b,.8))
  posts(r,xs,x=>{if(k.fine>.9){k.turn(S,[[.055,.585],[.050,.605],[.022,.625],[.0185,.83],[.036,.845],[.036,.875],[.0185,.89],[.018,1.07]],x,0,-.17,{n:14});k.ball(S,x,1.095,-.17,.045,14)}else limb(k,S,r.low?[[x,.58,-.17],[x,1.05,-.17],[x,1.13,-.17]]:[[x,.58,-.17],[x,.62,-.17],[x,.83,-.17],[x,.86,-.17],[x,.89,-.17],[x,1.05,-.17],[x,1.095,-.17],[x,1.14,-.17]],t=>(r.low?[.02,.02,.045]:[.055,.021,.019,.038,.019,.019,.046,.012])[round(t*(r.low?2:7))],r.low?4:6)})
  between(r,xs,(a,b)=>{const n=r.low?4:k.fine>.9?12:6;limb(k,S,[[a,1.10,-.17],[b,1.10,-.17]],.026,n);limb(k,S,[[a,.86,-.17],[b,.86,-.17]],.013,r.low?3:n)})
 },
 // Granite from the old pier, no block as long as the next, cleats and bollards still on it.
 quay(r){
  const {k,row}=r,xs=paced(r,row.pitch,.06),I=()=>iron(row.b,{wear:.9,rough:.62})
  lengths(r,1.1,2.3,()=>.014,(a,b)=>{const h=.47+.02*(r.r()-.5);slab(k,M('granite',shade(row.a,.84+.28*r.r()),{rough:.95,wear:.9}),(a+b)/2,h/2,-.31+.012*(r.r()-.5),b-a,h,.46,'kb',{b:.022,rz:(r.r()-.5)*.004})})
  slab(k,oak(0x4d4034,.95),(r.a+r.b)/2,.30,-.082,r.b-r.a,.14,.036,'klr')
  posts(r,xs,x=>{if(k.fine>.9)k.turn(I(),[[.17,.46],[.17,.50],[.115,.54],[.092,.62],[.088,.90],[.120,.96],[.140,1.0],[.142,1.045],[.110,1.09],[0,1.115]],x,0,-.28,{n:20});else limb(k,I(),r.low?[[x,.46,-.28],[x,.90,-.28],[x,1.01,-.28],[x,1.11,-.28]]:[[x,.46,-.28],[x,.52,-.28],[x,.60,-.28],[x,.90,-.28],[x,.99,-.28],[x,1.05,-.28],[x,1.11,-.28]],t=>(r.low?[.12,.09,.142,.04]:[.17,.12,.092,.088,.140,.142,.05])[round(t*(r.low?3:6))],r.low?5:7,!r.low)})
  const C=iron(0x3a3835,{wear:1,rough:.6});between(r,xs,(a,b)=>{for(const [y,s] of [[1.08,.048],[.80,.13]] as const){const p=slack([a+.10,y-.05,-.24],[b-.10,y-.05,-.24],s*(.8+.5*r.r()),k.fine>.9?26:r.low?2:4);if(k.fine>.9)for(let i=1;i<p.length;i++){const o=p[i-1],q=p[i],d=(i%2)*.012;limb(k,C,[[o[0]-.012,o[1]+(d?0:.017),o[2]+d],[(o[0]+q[0])/2,(o[1]+q[1])/2+(d?0:.022),(o[2]+q[2])/2+(d?.02:0)],[q[0]+.012,q[1]+(d?0:.017),q[2]+d]],.0085,4);limb(k,C,[[o[0]-.012,o[1]-(d?0:.017),o[2]-d],[(o[0]+q[0])/2,(o[1]+q[1])/2-(d?0:.022),(o[2]+q[2])/2-(d?.02:0)],[q[0]+.012,q[1]-(d?0:.017),q[2]-d]],.0085,4)}else limb(k,C,p,.017,3)}})
 },
 // Rendered by hand over rubble, painted in the colour of the year.
 render(r){
  const {k,row}=r,m=(q:number)=>M('plaster',shade(row.a,q),{rough:.95,wear:.95}),I=smith(0x2f2622)
  lengths(r,6.5,11,()=>0,(a,b)=>{const L=b-a,n=r.low?4:k.fine>.9?26:12,v=[[0,-.085],[.16,-.078],[.62,-.095],[.71,-.125],[.745,-.20],[.75,-.30],[.72,-.42],[0,-.46]],f=(x:number,j:number)=>.012*sin(x*1.7+j)+.008*sin(x*4.1+j*2.3)
   k.skin(m(.94+.12*r.r()),n,7,(u,w)=>{const j=min(6,Math.floor(w*7)),t=w*7-j,[y0,z0]=v[j],[y1,z1]=v[j+1],x=a+L*u,q=j===0?.4:1;return [x,y0+(y1-y0)*t+(j>1&&j<6?f(x,1):0),min(-.060,z0+(z1-z0)*t-abs(f(x,2))*q)]},{back:false,scale:[L,1.6]})
   slab(k,M('plaster',row.c,{rough:.95,wear:1}),(a+b)/2,.09,-.072,L,.20,.022,'klrb')
   // Where two men met there is a pier, a hand higher.
   if(abs(a-r.a)>.1||r.corner?.[0]){slab(k,m(.92),a,.48,-.29,.46,.96,.44,'b',{b:.03});slab(k,M('clay',0xb4583a,{wear:.8}),a,.985,-.31,.54,.05,.48,'',{b:.012})}})
  closing(r,()=>m(.95),.96,.42,M('clay',0xb4583a,{wear:.8}))
  const xs=paced(r,row.pitch*.62,.05);posts(r,xs,x=>{if(!r.low)limb(k,I,[[x,.70,-.24],[x,1.0,-.24]],.013,5);slab(k,I,x,1.02,-.165,.035,.012,.16,'');if(!r.low)limb(k,I,[[x,1.02,-.24],[x,1.13,-.235],[x,1.15,-.165],[x,1.12,-.09]],.010,4)})
  lengths(r,3.4,5.6,()=>-.02,(a,b)=>grown(r,wood(shade(row.b,.85+.3*r.r()),.85),[a,1.075,-.15],[b,1.085,-.15],.062,.050,8,.03))
 },
 // The wind goes through, the ball does not. Each block was cast in the same wooden mould.
 blocks(r){
  const {k,row}=r,xs=paced(r,row.pitch,.0),C=(q=1)=>M('stone',shade(row.a,q),{rough:.95,wear:.9}),D=()=>M('stone',shade(row.c,.92+.12*r.r()),{rough:.95,wear:.95})
  posts(r,xs,x=>{slab(k,D(),x,.55,-.20,.13,1.10,.19,'b',{b:.008})})
  between(r,xs,(a,b)=>{const A=a+.065,B=b-.065,w=B-A,c=(A+B)/2;slab(k,D(),c,.075,-.20,w,.15,.20,'lrkb');slab(k,D(),c,1.055,-.20,w,.05,.17,'lrk');slab(k,oak(shade(row.b,.9+.2*r.r()),.6),c,1.113,-.17,b-a-.004,.065,.20,'lr',{b:.014})
   const n=round(w/(r.low?1.7:.53)),p=w/n,q=.44,near=k.fine>.9;for(let j=0;j<2;j++)for(let i=0;i<n;i++){const x=A+(i+.5)*p,y=.15+q*(j+.5),m=C(.88+.2*r.r()),W=p/2-.005,H=q/2-.005,e=.038,z=-.115,d=.11,pos:number[]=[],nor:number[]=[],idx:number[]=[]
     const O=[[-W,-H],[W,-H],[W,H],[-W,H]],I=[[-W+e,-H+e],[W-e,-H+e],[W-e,H-e],[-W+e,H-e]];for(let s=0;s<4;s++){const u=(s+1)%4,o=pos.length/3;pos.push(...O[s],0,...O[u],0,...I[u],0,...I[s],0);for(let g=0;g<4;g++)nor.push(0,0,1);idx.push(o,o+1,o+2,o,o+2,o+3);if(!r.low&&(s!==2||near)){pos.push(...I[s],0,...I[u],0,...I[u],-d,...I[s],-d);const N=[[0,1,0],[-1,0,0],[0,-1,0],[1,0,0]][s];for(let g=0;g<4;g++)nor.push(...N);idx.push(o+4,o+5,o+6,o+4,o+6,o+7)}}
     k.in(x,y,z,()=>k.raw(m,pos,nor,idx));
     // A leaf of concrete stands in each, up in one row and across in the other.
     if(r.low)slab(k,m,x,y,z-.03,.05,2*H-.06,.03,'ktb');else if(near){slab(k,m,x,y,z-d/2-.01,j?.030:p-.09,j?q-.08:.030,d-.03,'k',{b:.004});}else slab(k,m,x,y,z-d/2-.01,j?.030:p-.09,j?q-.08:.030,d-.03,j?'ktb':'kblr')
     if(r.r()<.02&&!r.low)slab(k,M('zinc',0x5b5750),x+W*.4,y-H+.05,z+.002,.07,.05,.003,'k',{rz:.7})}})
 },
 // Joined without a nail, seven coats of lacquer, brass where feet knock against it.
 fret(r){
  const {k,row}=r,xs=paced(r,row.pitch,.0),L=()=>painted(shade(row.a,.92+.12*r.r()),{wear:.55,rough:.30}),G=M('brass',row.c,{rough:.4,metal:.85,wear:.6})
  posts(r,xs,x=>{const m=painted(row.b,{wear:.6,rough:.32});slab(k,m,x,.57,-.16,.12,1.14,.12,'bt',{b:.01});if(!r.low)slab(k,G,x,.10,-.16,.128,.20,.128,'tbk');if(!r.low)slab(k,m,x,1.165,-.16,.085,.05,.085,'bt');slab(k,m,x,1.205,-.16,.14,.035,.14,'b',{b:k.fine>.9?.01:0});k.fine>.9?k.ball(m,x,1.235,-.16,.035,10):hat(k,m,x,1.222,-.16,.075,.045)})
  between(r,xs,(a,b)=>{const w=b-a-.12,c=(a+b)/2,z=-.15,t=.032,m=L(),bar=(x0:number,y0:number,x1:number,y1:number)=>{const X=c+(x0+x1)/2,Y=(y0+y1)/2;slab(k,m,X,Y,z,abs(x1-x0)+t,abs(y1-y0)+t,.034,'k'+(abs(x1-x0)>abs(y1-y0)?'lrb':'tb'),{b:.004})}
   slab(k,m,c,1.085,-.155,w,.07,.085,'lr',{b:.014});slab(k,m,c,.94,z,w,.034,.05,'lrk');slab(k,m,c,.20,z,w,.055,.05,'lrk',{b:.005});if(!r.low)slab(k,m,c,.115,z-.01,w,.10,.02,'lrkbt')
   const W=w/2,y0=.23,y1=.92,H=y1-y0;if(r.low){for(const u of [-.4,.4])bar(u*W,y0,u*W,y1);bar(-W,y0+H/2,W,y0+H/2);return}
   // One square within another, tied to the frame and to its neighbour.
   for(const e of [-1,1]){const X=(u:number)=>e*W*u;bar(X(.86),y0+.14,X(.14),y0+.14);bar(X(.86),y1-.14,X(.14),y1-.14);bar(X(.86),y0+.14,X(.86),y1-.14);bar(X(.14),y0+.14,X(.14),y1-.14);if(k.fine>.9||e>0)bar(X(.66),y0+.28,X(.34),y0+.28);if(k.fine>.9||e<0)bar(X(.66),y1-.28,X(.34),y1-.28);bar(X(.66),y0,X(.66),y0+.28);bar(X(.34),y1-.28,X(.34),y1);bar(X(1),y0+H/2,X(.86),y0+H/2)}bar(-W*.14,y0+H/2,W*.14,y0+H/2)
   for(let i=0;i<(k.fine>.9?5:3);i++)slab(k,m,c+(i-(k.fine>.9?2:1))*w/(k.fine>.9?5:3),1.0,z,.05,.085,.03,'ktb')})
 },
 // Uprights now before, now behind the three that lie, every crossing tied with black cord.
 bamboo(r){
  const {k,row}=r,xs=paced(r,row.pitch,.0),m=[.86,.97,1.08].map(s=>M('wood',shade(row.a,s),{rough:.42,wear:.45})),K=M('rust',row.c,{rough:.9,wear:.1}),near=()=>k.fine>.9
  posts(r,xs,x=>{slab(k,M('wood',row.b,{rough:.9,wear:.5}),x,.585,-.185,.092,1.17,.092,'b',{b:.006});slab(k,M('zinc',0x8a5a3c,{metal:.5,rough:.5,wear:.5}),x,1.176,-.185,.108,.014,.108,'b')})
  const cane=(p:P3,q:P3,R:number,n:number)=>{const mt=m[(r.r()*3)|0];stick(k,mt,p,q,R,n,R*.92,near());if(near()){const L=Math.hypot(q[0]-p[0],q[1]-p[1]);for(let d=.16+.1*r.r();d<L;d+=.27){const t=d/L,o:P3=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t],s=.006/L;stick(k,mt,[o[0]-(q[0]-p[0])*s,o[1]-(q[1]-p[1])*s,o[2]],[o[0]+(q[0]-p[0])*s,o[1]+(q[1]-p[1])*s,o[2]],R*1.10,n)}}}
  between(r,xs,(a,b)=>{for(const y of [.30,.70,1.06])cane([a+.02,y+.006*(r.r()-.5),-.150],[b-.02,y+.006*(r.r()-.5),-.150],y>1?.021:.017,r.low?3:near()?10:5)
   const n=round((b-a)/(r.low?.62:.295));for(let i=1;i<n;i++){const x=a+i*(b-a)/n+.008*(r.r()-.5),s=i%2?1:-1,z=-.150+s*.034;cane([x,.02,z],[x+.01*(r.r()-.5),1.13+.05*r.r(),z],.0145,r.low?3:near()?9:3);if(!r.low)for(const y of [.30,.70,1.06])if(s>0||near()){slab(k,K,x,y,-.150+s*.028,near()?.030:.036,near()?.011:.036,.052,near()?'k':'klrb',{rz:near()?.7:0});if(near())slab(k,K,x,y,-.150+s*.028,.030,.011,.053,'k',{rz:-.7});if(near()&&s>0)stick(k,K,[x+.01,y-.01,-.10],[x+.018,y-.06-.02*r.r(),-.098],.003,3)}}})
 },
 // Split with wedges, so each face is a different grey; the ends are thinned and share a slot.
 mortise(r){
  const {k,row}=r,xs=paced(r,row.pitch,.06),W=()=>M('wood',shade(row.a,.82+.34*r.r()),{rough:.95,wear:1}),Z=zinc(row.c)
  posts(r,xs,x=>{const h=1.18+.07*r.r();slab(k,W(),x,h/2-.02,-.155,.13,h,.19,'b',{rz:(r.r()-.5)*.05,rx:(r.r()-.5)*.03,b:.022});if(!r.low)for(const y of [1.005,.58])slab(k,M('soil',0x2a231d),x,y,-.0585,.055,.15,.003,'k')})
  between(r,xs,(a,b)=>{for(const y of [1.005,.575]){const m=W(),h=.062+.014*r.r(),d=.042+.01*r.r(),z=-.150,L=b-a,n=r.low?4:6,tw=r.r()*6,q=(t:number)=>min(1,.42+min(t,1-t)*7),Y=(t:number)=>y+.014*sin(t*5+tw)-.012*sin(PI*t),pos:P3[][]=(r.low?[0,.1,.9,1]:[0,.10,.36,.66,.90,1]).map(t=>Array.from({length:n},(_,j)=>{const w=2*PI*(j+.5)/n+.25*sin(t*3+tw),e=1+.14*sin(j*2.4+tw);return [a-.05+(L+.10)*t,Y(t)+h*q(t)*sin(w)*e,z+d*(.55+.45*q(t))*cos(w)*e] as P3}))
     const p:number[]=[],nn:number[]=[],id:number[]=[];for(let j=0;j<n;j++){const g=(j+1)%n,wm=2*PI*(j+1)/n,N=[0,sin(wm)*.8,cos(wm)],o=p.length/3;pos.forEach(s=>{p.push(...s[j],...s[g]);nn.push(...N,...N)});for(let i=1;i<pos.length;i++){const s=o+2*i;id.push(s-2,s,s+1,s-2,s+1,s-1)}}
     k.raw(m,p,nn,id)}
    if(!r.low){for(const y of [.24,.40])limb(k,Z,slack([a,y,-.13],[b,y,-.13],.012*r.r(),2),.0032,3)}})
 },
 // Earth rammed between boards, a layer a day. The rain has taken the edges.
 rammed(r){
  const {k,row}=r,tones=[row.a,row.c,shade(row.a,.82),shade(row.c,1.06),shade(row.a,1.05)]
  lengths(r,8,13,()=>0,(a,b)=>{const L=b-a,n=r.low?2:k.fine>.9?30:10,ys=[0,.15,.31,.46,.61,.70];for(let j=0;j<5;j++){const y0=ys[j],y1=ys[j+1],wob=(x:number,q:number)=>q&&q<5?.018*sin(x*.9+q*2.1)+.010*sin(x*2.7+q):0,top=j===4;k.skin(M('sandstone',shade(tones[j],.95+.1*r.r()),{rough:1,wear:.7}),n,1,(u,v)=>{const x=a+L*u;return [x,v?y1+wob(x,j+1):y0+wob(x,j),-.075-.020*j-.010*abs(sin(x*1.9+j*3))-(top&&v?.05:0)]},{back:false,scale:[L,.3]})}
   k.skin(M('sandstone',shade(row.c,1.02),{rough:1,wear:.8}),n,2,(u,v)=>{const x=a+L*u;return [x,.70+.05*sin(PI*v)+.012*sin(x*1.3),-.21-.20*v]},{back:false,scale:[L,.3]})})
  closing(r,()=>M('sandstone',shade(row.a,.92),{rough:1,wear:.8}),.84,.40)
  const xs=paced(r,row.pitch,.09);posts(r,xs,x=>{const m=wood(row.b,.9),l=(r.r()-.5)*.08;limb(k,m,[[x-l,0,-.33],[x,.6,-.30],[x+l*.4,.96,-.23]],t=>.052-.008*t,r.low?4:7);limb(k,m,[[x+l*.4,.93,-.24],[x+l*.4+.03,1.10,-.30],[x+.05,1.20,-.30]],t=>.034-.008*t,r.low?4:6,true);limb(k,m,[[x+l*.4,.93,-.22],[x+l*.4,1.01,-.14],[x,1.07,-.095]],t=>.034-.008*t,r.low?4:6,true)})
  // Half trunks of palm, ringed where the leaves were cut.
  lengths(r,3.4,5.0,()=>-.10,(a,b)=>{const n=r.low?1:k.fine>.9?34:9,R=.068+.008*r.r();limb(k,M('bark',shade(0x9a7a58,.9+.2*r.r()),{rough:1,wear:.7}),slack([a,1.075,-.195],[b,1.085,-.195],.01,n),t=>R*(1+(n>9?.05*((round(t*n)%2)*2-1):0))*(1-.12*t),r.low?5:k.fine>.9?12:7,true)})
 },
 // Cane that was cut in winter, wired to a frame, never cut level.
 cane(r){
  const {k,row}=r,xs=paced(r,row.pitch,.03),F=()=>wood(shade(row.b,.86+.24*r.r()),1)
  posts(r,xs,x=>{const h=1.18+.05*r.r();limb(k,F(),[[x+(r.r()-.5)*.03,-.03,-.20],[x,h,-.20]],.040,r.low?4:k.fine>.9?9:6,!r.low)})
  between(r,xs,(a,b)=>{const w=b-a-.03,c=(a+b)/2,q=r.r(),B=.05*r.r(),nx=r.low?2:k.fine>.9?52:10,tone=q<.10?shade(row.a,1.18):q>.85?shade(row.a,.80):shade(row.a,.95+.1*r.r()),m=M('reed',tone,{rough:.95,wear:.45}),z=(u:number,v:number)=>-.128+.05*B*8*u*(1-u)*v-(r.low?0:.007*(round(u*nx)%2))
   k.skin(m,nx,r.low?1:2,(u,v)=>[a+.015+w*u,.045+(1.04+(r.low?0:.022*sin(u*61+q*9)+.016*sin(u*137)))*v,min(-.062,z(u,v))],{t:.018,back:shadeBack(m),scale:[w*1.2,1.05]})
   for(const y of [.22,.62,1.0]){slab(k,F(),c,y+.01*(r.r()-.5),-.090+(y>.5&&y<.9?.012*q:0),w+.04,.040,.020,'k',{rz:(r.r()-.5)*.012,b:.005});if(!r.low)for(let i=0;i<4;i++)slab(k,M('rust',row.c),a+w*(i+.5+.3*(r.r()-.5))/4,y,-.0785,k.fine>.9?.006:.010,.052,.004,'klrtb')}
   if(k.fine>.9)for(let i=0;i<w/.042;i++){const x=a+.02+i*.042,h=1.06+.07*r.r();stick(k,m,[x,.9,-.116],[x+.012*(r.r()-.5),h,-.114],.008,5,.007,true)}})
 },
 // The pole lies in a cradle that was cut with an axe, a strap over it.
 saddle(r){
  const {k,row}=r,xs=paced(r,row.pitch,.04),n=r.low?5:8,W=(c:number)=>M('wood',shade(c,.88+.24*r.r()),{rough:.82,wear:.85})
  posts(r,xs,(x,_,end)=>{const m=W(row.b),R=end?.105:.085,l=(r.r()-.5)*.03;limb(k,m,[[x+l,-.04,-.175],[x,1.0,-.170]],R,k.fine>.9?12:n,true);if(!r.low){if(k.fine>.9)k.in(x,1.045,-.150,()=>k.bar(zinc(row.c),arc(0,0,.074,.074,0,PI,6),0,.030,.004),{ry:PI/2});slab(k,zinc(row.c),x,.95,-.170+R,.032,.10,.004,'k');stick(k,smith(),[x,.55,-.057],[x,.55,-.09],.014,6,.014,true)}})
  lengths(r,3.9,6.2,()=>.012,(a,b)=>grown(r,W(row.a),[a,1.055,-.150],[b,1.062,-.150],.070,.062,n,.02))
  lengths(r,3.9,6.2,()=>.012,(a,b)=>grown(r,W(row.a),[a,.545,-.118],[b,.555,-.118],.056,.050,n,.02))
 },
 // Lime over rubble, forty coats of it, so that no edge is left. The poles run through.
 piers(r){
  const {k,row}=r,xs=paced(r,row.pitch,.08),W=()=>M('plaster',shade(row.a,.96+.05*r.r()),{rough:.97,wear:.95}),E=()=>M(r.r()<.3?'bark':'wood',shade(row.b,.82+.36*r.r()),{rough:.9,wear:.7})
  posts(r,xs,x=>{const h=1.16+.07*r.r(),w=.205+.02*r.r(),m=W(),n=r.low?4:k.fine>.9?16:8,sq=(a:number)=>1/max(abs(cos(a)),abs(sin(a)))**.62,rows=[[0,1.05],[.10,1.02],[h*.72,.97],[h*.92,.90],[h*.985,.66],[h,0]],pos:number[]=[],nor:number[]=[],idx:number[]=[];rows.forEach(([y,s],i)=>{for(let j=0;j<=n;j++){const a=2*PI*(j+(n===4?.5:0))/n,q=w*s*sq(a)*(n===4?1:1+.03*sin(a*3+x));pos.push(q*cos(a),y,q*sin(a));const up=[0,.1,.05,.35,.8,1][i],l=1-up*.6;nor.push(cos(a)*l,up,sin(a)*l)}if(i)for(let j=0;j<n;j++){const p=(i-1)*(n+1)+j,q=p+n+1;idx.push(p,q,p+1);if(i<rows.length-1)idx.push(p+1,q,q+1)}})
   k.in(x,0,-.27,()=>k.raw(m,pos,nor,idx),{ry:(r.r()-.5)*.08});if(!r.low)k.in(x,0,-.27,()=>k.raw(M('plaster',row.c,{rough:.97,wear:1}),pos.map((v,i)=>i%3===1?min(v,.24+.01*sin(i)):v*1.012),nor,idx.slice(0,6*n)))})
  between(r,xs,(a,b,i)=>{for(const y of [1.02,.54]){const s=i%2?1:-1,p:P3=[a,y+.02*(r.r()-.5),-.205],q:P3=[b,y+.03*(r.r()-.5),-.205];s>0?grown(r,E(),p,q,.053,.043,r.low?5:9,.05):grown(r,E(),q,p,.053,.043,r.low?5:9,.05)}})
 },
 // It bends in and out as if somebody had drawn it with his arm. Every tile was a plate once.
 mosaic(r){
  const {k,row}=r,tint=[0xf4efe2,0xefe8d4,0x2f7f93,0xe2b04a,0xf4efe2,0x5a9a5c,0xefe9da,0xc9552f,0x24508c,0xf3ecdc],wave=(x:number)=>.56+.045*sin(x*.83+r.side),dip=(x:number)=>.05*(.5+.5*sin(x*.83+r.side+1.1)),n=round((r.b-r.a)/(r.low?1.4:.23))
  const w=(r.b-r.a)/n;for(let i=0;i<n;i++){const x0=r.a+i*w,x1=x0+w;r.at(x0+w/2);const parts=k.fine>.9?3:1
   const face=(m:Mat,...c:P3[])=>{const u=[1,2].map(j=>c[j].map((v,h)=>v-c[0][h])),N=[u[0][1]*u[1][2]-u[0][2]*u[1][1],u[0][2]*u[1][0]-u[0][0]*u[1][2],u[0][0]*u[1][1]-u[0][1]*u[1][0]],l=Math.hypot(...N)||1;k.raw(m,c.flat(),c.flatMap(()=>N.map(v=>v/l)),c.length===4?[0,1,2,0,2,3]:[0,1,2])}
   const G=()=>M('glaze',tint[(r.r()*10)|0],{rough:.22,wear:.5}),S=stone(0xcbb48e,.9),z=(x:number)=>-.085-dip(x)
   // The foot is rubble, the shards begin above it and go over the top.
   face(S,[x0,0,z(x0)+.01],[x1,0,z(x1)+.01],[x1,.20,z(x1)+.004],[x0,.20,z(x0)+.004])
   for(let j=0;j<parts;j++){const f=(t:number,x:number)=>.20+(wave(x)-.05-.20)*t,a=j/parts,b=(j+1)/parts,q=.25+.5*r.r(),X=x0+w*q,A:P3=[x0,f(a,x0),z(x0)],B:P3=[x1,f(a,x1),z(x1)],C:P3=[x1,f(b,x1),z(x1)],D:P3=[x0,f(b,x0),z(x0)];if(r.low)face(G(),A,B,C,D);else{const E:P3=[X,f(a+(b-a)*(.35+.3*r.r()),X),z(X)+.002];face(G(),A,B,E);face(G(),B,C,E);face(G(),C,D,E);face(G(),D,A,E)}}
   face(G(),[x0,wave(x0)-.05,z(x0)],[x1,wave(x1)-.05,z(x1)],[x1,wave(x1),z(x1)-.05],[x0,wave(x0),z(x0)-.05]);face(M('glaze',tint[(i*3)%5],{rough:.25,wear:.6}),[x0,wave(x0),z(x0)-.05],[x1,wave(x1),z(x1)-.05],[x1,wave(x1),-.48],[x0,wave(x0),-.48])}
  closing(r,()=>stone(0xcbb48e,.9),.64,.44,M('glaze',row.c,{rough:.25,wear:.5}))
  const I=smith(row.b),xs=paced(r,row.pitch,.03);posts(r,xs,x=>{limb(k,I,[[x,wave(x)-.02,-.26],[x,.84,-.27],[x,1.0,-.21],[x,1.085,-.15]],.014,r.low?3:k.fine>.9?7:4);if(k.fine>.9)bent(k,I,arc(x+.055,.80,.055,.055,PI,-PI*.5,7),-.265,.008,4)})
  limb(k,I,[[r.a,1.105,-.15],[r.b,1.105,-.15]],.025,r.low?5:9)
 }
}
// What a leaf has besides the rail itself: two stiles, a stay against sagging, a latch.
export function frameLeaf(k:Craft,row:Row){
 const zn=zinc(),x0=.085,x1=5.315,stay=(m:Mat,w:number,z:number)=>slab(k,m,2.7,.62,z,5.02,w,.022,'',{rz:.128})
 if(row.kind==='hoops'){const I=iron(row.b,{wear:.7,rough:.45});for(const x of [x0,x1])k.turn(I,[[.022,.10],[.022,1.17],[.030,1.18],[.030,1.21],[.012,1.235],[0,1.24]],x,0,0,{n:10});stick(k,I,[.10,.20,-.022],[2.66,1.10,-.022],.008,5);stick(k,I,[5.30,.20,-.022],[2.74,1.10,-.022],.008,5)}
 else if(row.kind==='hall'){for(const x of [x0,x1,2.70])slab(k,smith(0x33383b),x,.62,-.06,.045,1.10,.045,'');slab(k,smith(0x33383b),2.70,.10,-.06,5.2,.045,.045,'');for(const x of [1.4,5.1])k.turn(M('glaze',0x1d1f21,{rough:.7}),[[0,-.018],[.052,-.016],[.056,0],[.052,.016],[0,.018]],x,.058,-.08,{n:14,rx:PI/2})}
 else if(row.kind==='fret'){const m=painted(row.b,{wear:.6,rough:.32});for(const x of [x0,x1])slab(k,m,x,.66,-.005,.07,1.16,.07,'',{b:.008});slab(k,M('brass',row.c,{rough:.4,metal:.85,wear:.6}),x1-.02,.74,.04,.11,.16,.008,'')}
 else if(row.kind==='bamboo'){for(const x of [x0,x1])limb(k,M('wood',row.b,{rough:.9,wear:.5}),[[x,.04,0],[x,1.24,0]],.034,9,true);stick(k,M('reed',row.a,{rough:.45,wear:.35}),[.12,.25,-.05],[5.28,1.08,-.05],.017,8)}
 else{const m=row.kind==='pickets'?coat(row.a,.7):row.kind==='boards'?coat(row.b,.7):wood(row.kind==='cane'?row.b:row.b,.9);for(const x of [x0,x1])slab(k,m,x,.66,-.03,.085,1.18,.075,'',{b:.008});if(row.kind==='pales')for(const y of [.32,1.02])slab(k,m,2.7,y,-.01,5.2,.07,.03,'',{b:.005});stay(m,.075,row.kind==='boards'?-.055:-.035)}
 for(const y of [.32,1.02])slab(k,zn,.20,y,.040,.36,.040,.010,'');slab(k,zn,5.37,.98,.03,.12,.03,.03,'')
}
const shadeBack=(m:Mat):Mat=>({...m,c:m.c===undefined?undefined:shade(m.c,.7)})
export const makeRail=(kind:Exclude<Kind,'tube'>,r:Run)=>makes[kind](r)
