// The first fences of Athens to Stockholm: one wing each, drawn outwards from
// the inner edge of the jump. What is higher than the cups stays outside, so
// that the flag has the sky behind it.
import {gilt,iron,lamp,M,mirror,painted,rect,spiral,type P2} from './fences-craft'
import {archway,arc,black,boards,course,CX,cos,emboss,feet,hypot,ivy,max,min,panel,PI,prism,round,sin,steel,tube,voussoirs,X0,X1,type Job} from './fences-parts'

// A horse at the trot, seen from the side: muzzle, crest, back, tail, legs.
export const chalkHorse:P2[]=[[1.10,1.01],[1.15,1.07],[1.07,1.18],[.98,1.28],[.955,1.37],[.92,1.30],[.80,1.28],[.65,1.17],[.52,1.03],[.42,.99],[.28,.945],[.10,.94],[-.06,.99],[-.19,.96],[-.31,.91],[-.44,.76],[-.52,.50],[-.41,.63],[-.31,.76],[-.25,.80],[-.25,.66],[-.21,.53],[-.31,.39],[-.40,.21],[-.50,.07],[-.42,.03],[-.33,.17],[-.23,.33],[-.10,.48],[-.02,.44],[.03,.31],[-.01,.16],[0,.02],[.09,.02],[.07,.16],[.11,.33],[.13,.50],[.25,.545],[.38,.54],[.38,.36],[.32,.19],[.25,.02],[.34,.02],[.39,.18],[.46,.36],[.50,.52],[.60,.54],[.71,.45],[.68,.27],[.61,.16],[.70,.13],[.75,.28],[.80,.48],[.71,.61],[.67,.73],[.70,.88],[.80,1.03],[.90,1.10],[1.02,1.06]]
export const wingsA:((j:Job)=>void)[]=[
 // Athens. A lime-washed gate house of the islands: two blue arches, a blue dome.
 ({k,H,p:[b]})=>{
  const lime=M('plaster',0xf7f4ea,{wear:.35,rough:.85}),blue=painted(b,{wear:.55}),deep=painted(0x0b4a86,{wear:.4}),stone=M('marble',0xe9e4d6,{wear:.4})
  k.box(stone,CX,.045,.02,.94,.09,.74,{b:.012});k.box(stone,CX,.13,.02,.92,.08,.58,{b:.012})
  const top=H-.12;archway(k,lime,X0,X1,.17,top,.55,.20,.86,0,.32)
  k.box(lime,CX,top+.03,0,.94,.06,.40,{b:.018});k.box(blue,CX,top-.045,.166,.90,.05,.02)
  // The painted reveal of the arch, a door half open, a round light above.
  for(const z of [.165,-.165])voussoirs(k,blue,.55,.86,.20,.262,0,PI,9,z,.03,.02);for(const s of [-1,1]){k.box(blue,.55+s*.231,.515,.165,.062,.69,.03);k.box(blue,.55+s*.231,.515,-.165,.062,.69,.03)}
  k.in(.35,.17,-.04,()=>{boards(k,deep,0,.19,0,.86,0,{n:2,d:.03});for(const v of [.16,.62])k.box(black,.095,v,.02,.19,.035,.008);k.ball(gilt(),.16,.42,.035,.016,8)},{ry:-.45});k.in(.75,.17,-.04,()=>{boards(k,deep,-.19,0,0,.86,0,{n:2,d:.03});for(const v of [.16,.62])k.box(black,-.095,v,.02,.19,.035,.008)},{ry:.95})
  archway(k,lime,.80,1.14,top+.06,top+.34,.97,.075,top+.16,0,.30);for(const z of [.155,-.155])voussoirs(k,blue,.97,top+.16,.075,.103,0,PI,7,z,.02)
  k.turn(lime,[[.19,0],[.19,.03],[.175,.035]],.97,top+.34,0,{n:22});k.turn(painted(b,{rough:.3,wear:.45}),Array.from({length:9},(_,i):P2=>[.175*cos(i*PI/16),.035+.19*sin(i*PI/16)]),.97,top+.34,0,{n:22});k.ball(gilt(),.97,top+.585,0,.026,10)
  k.box(lime,.97,.62,.19,.17,.05,.10,{b:.01})
 },
 // Aachen. The octagon of the cathedral: blind arches on eight sides, a ribbed
 // roof in eight folds with its lantern.
 ({k,H,p:[g,w]})=>{
  const body=painted(g,{wear:.5}),trim=painted(w,{wear:.45}),lead=M('zinc',0x6f8a86,{rough:.5,metal:.35,wear:.3}),x=.72,R=.43,n=8,at=(fn:(i:number)=>void)=>{for(let i=0;i<n;i++)k.in(x,0,0,()=>fn(i),{ry:-(i*2*PI/n)+PI/2})}
  prism(k,M('stone',0xd8cfb9,{wear:.5}),[[R+.03,0],[R+.03,.10],[R,.13]],n,x,0,0);prism(k,body,[[R-.03,.13],[R-.03,H*.60]],n,x,0,0);prism(k,trim,[[R-.03,H*.60],[R+.015,H*.61],[R+.015,H*.65],[R-.06,H*.67]],n,x,0,0)
  prism(k,body,[[R-.09,H*.66],[R-.09,H*.92]],n,x,0,0);prism(k,trim,[[R-.09,H*.92],[R-.04,H*.93],[R-.04,H*.96],[R-.10,H*.975]],n,x,0,0)
  const q=(R-.03)*cos(PI/8),u=(R-.09)*cos(PI/8)
  at(()=>{const s=(R-.03)*sin(PI/8);for(const e of [-1,1])k.box(trim,e*(s-.012),H*.365,q+.004,.03,H*.47,.022);k.bar(trim,[[-.085,.20],[-.085,H*.42],...arc(0,H*.42,.085,.085,PI,0,10).slice(1,-1),[.085,H*.42],[.085,.20]],q+.006,.022,.016)
   k.box(painted(0x0e3328,{wear:.3}),0,H*.31,q-.002,.15,H*.33,.012,{b:0});k.box(trim,0,.21,q+.012,.20,.022,.03);k.bar(trim,[[-.055,H*.71],[-.055,H*.80],...arc(0,H*.80,.055,.055,PI,0,8).slice(1,-1),[.055,H*.80],[.055,H*.71]],u+.004,.016,.014);k.box(painted(0xd9e3df,{rough:.15,wear:.1}),0,H*.765,u,.095,H*.12,.01,{b:0});for(const v of [.74,.79])k.box(trim,0,H*v,u+.006,.10,.008,.008)})
  // The roof swells before it closes: sixteen folds in the real one, eight here.
  const T=min(.62,H*.36),roof=[[R-.05,0],[R-.06,.03],[R-.10,.16],[R-.20,.29],[.075,.36],[.075,.38]].map(([r,v])=>[r,H*.975+v*T/.62] as P2);prism(k,lead,roof,n,x,0,0);for(let i=0;i<n;i++){const a=PI/n+2*PI*i/n;for(let j=0;j<4;j++){const [r,h]=roof[j],[s,t]=roof[j+1];k.rod(lead,[x+r*cos(a),h,r*sin(a)],[x+s*cos(a),t,s*sin(a)],.010,.010,5)}}
  const L=H*.975+.38*T/.62;prism(k,trim,[[.07,L],[.07,L+.075],[.095,L+.08],[.095,L+.095]],n,x,0,0);prism(k,lead,[[.09,L+.095],[.03,L+.16],[0,L+.175]],n,x,0,0);k.ball(gilt(),x,L+.185,0,.02,8)
 },
 // Calgary. The front of a barn: a door on its track, a hay loft, shingles.
 ({k,H,p:[r,w]})=>{
  const red=M('wood',r,{rough:.7,wear:.7}),white=painted(w,{wear:.6}),e=H-.42,kn=H-.10,top=H+.10,slope=(x:number)=>{const d=Math.abs(x-CX);return d>.27?e+(kn-e)*(.45-d)/.18:kn+(top-kn)*(.27-d)/.27}
  feet(k,M('wood',0x6b5a48,{rough:.85}),[.33,1.09]);boards(k,red,X0,X1,.09,slope,-.02,{n:9,d:.03})
  for(const [x,y] of [[X0+.03,.1],[X1-.03,.1]])k.box(white,x,(y+e)/2,.012,.06,e-y,.036);k.box(white,CX,.13,.012,.90,.07,.036)
  // The door hangs from rollers and stands a hand's breadth open.
  k.box(black,CX,1.045,.042,.86,.035,.014);k.in(.05,0,.05,()=>{boards(k,red,.38,.98,.16,.98,0,{n:6,d:.022});for(const y of [.19,.95])k.box(white,.68,y,.018,.60,.06,.02);for(const x of [.41,.95])k.box(white,x,.57,.018,.06,.82,.02);k.beam(white,[.44,.22],[.92,.92],.017,.055,.018);k.beam(white,[.44,.92],[.92,.22],.021,.055,.018);for(const x of [.48,.88]){k.box(black,x,1.02,.012,.03,.11,.012);k.in(x,1.075,.012,()=>k.turn(black,[[0,-.012],[.028,-.012],[.028,.012],[0,.012]],0,0,0,{n:12,rx:PI/2}))}k.box(black,.98,.56,.03,.018,.14,.03)})
  k.box(painted(0x231712,{wear:.2}),CX,kn-.10,.0,.24,.24,.012,{b:0});k.in(CX-.12,kn-.10,.008,()=>{boards(k,red,0,.12,-.11,.11,0,{n:1,d:.018});k.beam(white,[.01,-.10],[.11,.10],.012,.02,.01)},{ry:-1.1});for(const s of [-1,1])k.box(white,CX+s*.14,kn-.10,.012,.04,.30,.03);for(const s of [-1,1])k.box(white,CX,kn-.10+s*.14,.012,.32,.04,.03)
  // Hay in the loft. The beam and its hook stand out from the ridge.
  k.box(M('reed',0xc9a55c,{wear:0}),CX+.04,kn-.17,-.01,.17,.10,.05,{b:.02});k.box(M('wood',0x6b5a48),CX,top-.03,.10,.05,.06,.34);k.bar(black,arc(CX,top-.16,.025,.03,PI*.5,PI*1.9,8),.24,.012,0);k.rod(black,[CX,top-.13,.24],[CX,top-.05,.24],.006)
  const sh=M('shingle',0x7d7468,{wear:.2});for(const s of [-1,1]){const P=(a:number,b:number,c:number,d:number)=>k.in(CX,0,-.02,()=>k.in((a+c)/2,(b+d)/2+.018,0,()=>k.box(sh,0,0,0,hypot(c-a,d-b)+.025,.022,.34),{rz:Math.atan2(d-b,c-a)}),{flip:s<0});P(.27,kn,.485,e-.06);P(0,top,.28,kn);k.in(CX,0,.155,()=>{k.beam(white,[.27,kn-.01],[.47,e-.05],0,.05,.02);k.beam(white,[0,top-.015],[.27,kn-.01],0,.05,.02)},{flip:s<0})}
  k.box(M('zinc',0x9fa5a5,{metal:.5,rough:.5}),CX,top+.032,-.02,.10,.012,.36)
 },
 // Dublin. A Georgian door: six panels, brass, columns and a fan of glass.
 ({k,H,p:[g,w]})=>{
  const door=painted(g,{rough:.16,wear:.25}),stone=M('stone',0xd9d3c3,{wear:.5}),brass=gilt(),brick=M('brick',0x8a5848,{wear:.5}),glass=M('glaze',0xbdd3d6,{rough:.06,wear:.05}),top=H-.02,S=min(1.12,H-.44)
  k.box(stone,CX,.05,.08,.92,.10,.66,{b:.014});k.box(stone,CX,.13,.02,.92,.07,.46,{b:.014});k.box(brick,CX,(top+.16)/2,-.06,.90,top-.16,.20,{b:.004});k.box(stone,CX,top+.02,-.05,.94,.05,.27,{b:.01})
  panel(k,door,door,.49,.93,.17,S-.03,.05,.055,.05,2,3);k.box(stone,CX,.18,.06,.46,.03,.06)
  for(const s of [-1,1]){const x=CX+s*.29;k.box(stone,x,.20,.09,.13,.06,.13);k.turn(stone,[[.055,.23],[.058,.245],[.050,.26],[.049,.30],[.041,S-.12],[.041,S-.09],[.048,S-.08],[.048,S-.065]],x,0,.09,{n:18});k.box(stone,x,S-.045,.09,.12,.035,.12);for(const e of [-1,1])k.in(x+e*.045,S-.072,.09,()=>k.turn(stone,[[0,-.055],[.022,-.055],[.022,.055],[0,.055]],0,0,0,{n:10,rx:PI/2}))}
  k.box(stone,CX,S+.005,.075,.80,.06,.15,{b:.01});k.box(stone,CX,S+.04,.08,.84,.02,.18)
  // Glass behind bars that run out from one eye.
  const c=S+.055;k.cut(glass,[...arc(CX,c,.25,.25,0,PI,20)],.045,.012,{b:0});k.bar(door,arc(CX,c,.25,.25,0,PI,20),.065,.035,.03);k.bar(door,arc(CX,c,.085,.085,0,PI,12),.062,.014,.02);for(let i=1;i<6;i++){const a=i*PI/6;k.beam(door,[CX+.085*cos(a),c+.085*sin(a)],[CX+.24*cos(a),c+.24*sin(a)],.062,.011,.018)}for(let i=0;i<6;i++){const a=(i+.5)*PI/6;k.bar(door,arc(CX+.185*cos(a),c+.185*sin(a),.04,.04,a-1.2,a+1.2,6),.062,.009,.016)}
  voussoirs(k,stone,CX,c,.268,.335,0,PI,9,.05,.04,.02)
  k.in(CX,.80,.085,()=>{k.ball(brass,0,.05,0,.018,8);k.bar(brass,arc(0,0,.038,.045,.6,PI+1.6,14),.004,.012,0)});k.box(brass,CX,.60,.078,.13,.032,.008);k.ball(brass,CX+.15,.62,.095,.021,10);k.box(brass,CX,1.0*S/1.12,.078,.05,.03,.006)
  for(const [x,h] of [[X0+.02,.62],[X1-.02,.62]]){k.rod(black,[x,.10,.30],[x,h,.30],.011);k.turn(black,[[0,0],[.018,.01],[.012,.03],[0,.075]],x,h,.30,{n:7});k.bar(black,spiral(x+(x<CX?.045:-.045),.40,.045,1.1,x<CX?PI:0,x<CX?-1:1,.3,12),.30,.011,0)}void w
 },
 // Rome. Half an arch of travertine. The other half fell long ago.
 ({k,l,H})=>{
  const s=M('travertine',0xe2d2b2,{wear:.55}),old=M('travertine',0xcbb892,{wear:.7}),I=min(1.02,H-.52)
  k.box(old,.86,.06,0,.62,.12,.60,{b:.016});course(k,s,.62,1.13,.12,.34,0,.46,2,0);course(k,s,.62,1.13,.34,.56,0,.45,2,.5);course(k,s,.62,1.13,.56,.78,0,.46,2,.15);course(k,s,.62,1.13,.78,I-.06,0,.45,2,.6)
  k.box(s,.875,I-.03,0,.60,.05,.54,{b:.012});k.box(s,.875,I+.015,0,.56,.04,.50,{b:.012})
  // The arch turns in over the jump and breaks where the rider looks.
  const cx=.05,r0=.60,r1=.90,a1=.92;for(let i=0;i<4;i++){const g=a1/4,a=g*i+.006,b=g*(i+1)-.006,e=i===3?.07:0;k.cut(s,[[cx+r0*cos(a),I+.04+r0*sin(a)],[cx+r1*cos(a),I+.04+r1*sin(a)],[cx+(r1-e*.5)*cos(b-e),I+.04+(r1-e*.5)*sin(b-e)],[cx+(r0+.18)*cos(b-e*.2),I+.04+(r0+.18)*sin(b-e*.2)],[cx+r0*cos(b+e*.3),I+.04+r0*sin(b+e*.3)]],(k.r()-.5)*.02,.40,{b:.014})}
  // Above the back of the arch the courses go on, each shorter than the last.
  course(k,s,.98,1.13,I+.04,I+.24,0,.42,1);k.box(old,1.06,I+.31,-.02,.13,.13,.34,{b:.02,rz:.06})
  // A drum of a column in the grass, a capital upside down beside it.
  const flute=Array.from({length:24},(_,i)=>i*PI/12);for(const [x,y,z,h] of [[.42,0,.16,.34]] as const){k.turn(s,[[.135,y],[.135,y+h],[.10,y+h+.004],[0,y+h+.006]],x,0,z,{n:24});for(const a of flute)k.rod(old,[x+.136*cos(a),y+.02,z+.136*sin(a)],[x+.136*cos(a),y+h-.02,z+.136*sin(a)],.009,.009,4)}
  k.box(old,.44,.09,-.20,.24,.18,.24,{b:.03,rz:.10,ry:.5});ivy(l,1.0,.10,.235,.34,.50,34);ivy(l,1.06,I+.02,.215,.16,.34,14,.11);l.tuft('grass',.56,.0,.24,.3,.24,3)
 },
 // Paris. Steel drawn like a plant, a fan of glass over it.
 ({k,H,p:[g]})=>{
  const s=iron(g,{rough:.38,wear:.35}),au=gilt(),glass=M('glaze',0xcfe3df,{rough:.05,wear:.03}),S=min(1.20,H-.36),c=CX
  feet(k,s,[.31,1.11],.86,.07,.085)
  // Lattice posts: four angles and a lacing of flat bars.
  for(const x of [.31,1.11]){for(const a of [-1,1])for(const b of [-1,1])k.box(s,x+a*.034,(S+.07)/2,b*.034,.016,S-.07,.016);for(let i=0;i<9;i++){const h=(S-.14)/9,y=.10+i*h,e=i%2?-1:1;for(const z of [-.04,.04])k.beam(s,[x-e*.034,y],[x+e*.034,y+h],z,.012,.007)}k.box(s,x,S+.01,0,.12,.03,.12);k.turn(au,[[.03,0],[.045,.03],[.02,.06],[.036,.09],[0,.15]],x,S+.025,0,{n:10})}
  k.box(s,c,.13,0,.74,.05,.05);k.box(s,c,S-.02,0,.74,.05,.05);k.box(s,c,.60*S,0,.74,.03,.04);for(let i=0;i<14;i++)k.ball(s,.37+i*.052,S-.02,.028,.007,5)
  // The whiplash: one line, mirrored, with a flower where it meets.
  const whip:P2[]=[[c,.18],[c+.05,.30],[c+.16,.40],[c+.27,.40],[c+.32,.31],[c+.27,.22],[c+.19,.23],[c+.17,.30],[c+.22,.33]],up:P2[]=[[c,.62*S+.02],[c+.04,.74*S],[c+.15,.80*S],[c+.27,.86*S],[c+.33,.94*S],[c+.28,.97*S],[c+.24,.92*S]],smooth=(q:P2[])=>{const o:P2[]=[];for(let i=0;i<q.length-1;i++){const a=q[max(0,i-1)],b=q[i],d=q[i+1],e=q[min(q.length-1,i+2)];for(let j=0;j<4;j++){const t=j/4,f=(m:0|1)=>.5*(2*b[m]+(d[m]-a[m])*t+(2*a[m]-5*b[m]+4*d[m]-e[m])*t*t+(3*b[m]-a[m]-3*d[m]+e[m])*t*t*t);o.push([f(0),f(1)])}}o.push(q[q.length-1]);return o}
  for(const q of [whip,up]){k.bar(s,smooth(q),0,.020,.034);k.bar(s,mirror(smooth(q),c),0,.020,.034)}for(const x of [-1,1]){k.bar(s,smooth([[c+x*.33,.16],[c+x*.30,.42],[c+x*.20,.55],[c+x*.06,.52],[c,.60*S]]),0,.014,.026);for(const [u,v] of [[.22,.33],[.24,.92*S],[.33,.56]])k.ball(au,c+x*u,v,0,[.026,.026,.03],8)}
  k.in(c,.60*S,.03,()=>{for(let i=0;i<8;i++)k.in(0,0,0,()=>k.ball(au,0,.05,0,[.018,.036,.010],7),{rz:i*PI/4});k.ball(au,0,0,.004,.026,9)})
  // The fan. Ribs part the panes, as the vault above does.
  const R=.36,o=S+.005;k.cut(glass,arc(c,o,R,R*.92,0,PI,22),0,.012,{b:0});k.bar(s,arc(c,o,R,R*.92,0,PI,22),0,.03,.05);k.bar(s,arc(c,o,R*.55,R*.50,0,PI,14),0,.012,.03);for(let i=1;i<8;i++){const a=i*PI/8;k.beam(s,[c+.07*cos(a),o+.065*sin(a)],[c+R*cos(a),o+R*.92*sin(a)],0,.012,.032)}k.bar(s,arc(c,o,.07,.065,0,PI,8),0,.016,.04);k.ball(au,c,o+R*.92+.03,0,.028,9)
 },
 // Monaco. The bow of a varnished launch, stood on its transom.
 ({k,H,p:[r,w]})=>{
  const wood=M('oak',0x8a3f1c,{rough:.12,wear:.05}),pale=M('oak',0xd9a566,{rough:.12,wear:.05}),white=painted(w,{rough:.14,wear:.15}),chrome=M('zinc',0xdfe6ea,{rough:.12,metal:1,wear:.05}),T=H+.12,y0=.10,L=T-y0,half=(t:number)=>.40*(1-t**2.6)**.62*(.90+.10*sin(PI*min(1,t*1.3)))
  k.box(M('wood',0x4a4038,{rough:.8}),CX,.05,0,.72,.10,.62,{b:.012});for(const s of [-1,1])k.cut(M('wood',0x4a4038,{rough:.8}),[[CX+s*.18,.09],[CX+s*.42,.09],[CX+s*.42,.34],[CX+s*.385,.34]],-.10,.07)
  // Hull behind, sheer line in white, deck of narrow planks before it.
  k.skin(wood,14,14,(u,v)=>{const g=(u-.5)*PI,h=half(v*.985);return [CX-h*sin(g),y0+L*v,-.01-.30*cos(g)**.8*(1-v**3)*(.6+.4*(1-v))-.004]},{back:false,scale:[.8,L]});k.skin(white,14,1,(u,v)=>{const g=(u-.5)*PI,h=half(.16*v+.02)*1.006;return [CX-h*sin(g),y0+L*(.02+.16*v),-.012-.303*cos(g)**.8*(.99-.02*v)]},{back:false})
  const n=9;for(let i=0;i<n;i++){const a=-1+2*i/n,b=-1+2*(i+1)/n;k.skin(i%8===0?pale:wood,1,16,(u,v)=>{const h=half(v*.985)-.006,q=a+(b-a)*(.03+.94*u);return [CX+h*q,y0+L*v,.028*(1-q*q)*(1-v*.6)+.004]},{back:false,t:0,scale:[.08,L]})}
  k.skin(M('canvas',0xf2ead8,{wear:0}),n,16,(u,v)=>{const h=half(v*.985)-.004,q=-1+2*u;return [CX+h*q,y0+L*v,.028*(1-q*q)*(1-v*.6)-.002]},{back:false,t:0})
  for(const s of [-1,1])k.bar(chrome,Array.from({length:17},(_,i):P2=>[CX+s*(half(i/16*.985)+.002),y0+L*i/16]),.002,.022,.026)
  k.turn(chrome,[[.05,0],[.045,.03],[.022,.07],[0,.085]],CX,T-.05,0,{n:10,s:[.7,1,1]})
  // Cockpit: the coaming, red leather, a windscreen, a cleat and the light.
  k.cut(painted(0x1c1512,{wear:0}),[[CX-.26,y0+.02],[CX+.26,y0+.02],[CX+.27,.50],...arc(CX,.50,.27,.10,0,PI,10)],.034,.012,{b:0});k.box(M('canvas',r,{rough:.5,wear:.1}),CX,.24,.05,.46,.15,.05,{b:.02});for(let i=0;i<7;i++)k.box(M('canvas',r,{rough:.5,wear:.1}),CX-.20+i*.067,.24,.078,.055,.14,.016,{b:.007});k.bar(chrome,[[CX-.27,y0+.02],[CX-.27,.50],...arc(CX,.50,.27,.10,PI,0,10).slice(1,-1),[CX+.27,.50],[CX+.27,y0+.02]],.044,.018,.026)
  k.skin(M('glaze',0xb9d2d8,{rough:.04,wear:0}),8,1,(u,v)=>{const g=PI*(.12+.76*u);return [CX-.27*cos(g),.52+.10*sin(g)+.03*v,.05+.13*v]},{t:.008});k.in(CX,.60,.19,()=>k.bar(chrome,Array.from({length:9},(_,i):P2=>[-.27*cos(PI*(.12+.095*i)),.03*sin(PI*(.12+.095*i))-.05]),0,.014,0))
  k.box(chrome,CX,1.02,.045,.03,.06,.03);k.rod(chrome,[CX-.055,1.02,.066],[CX+.055,1.02,.066],.010,.010,8);k.ball(chrome,CX,1.20,.035,[.03,.045,.028],10);k.ball(lamp(0xff6a5a,.6),CX-.018,1.215,.05,.013,7);k.ball(lamp(0x7ad58a,.6),CX+.018,1.215,.05,.013,7)
 },
 // Doha. A pierced screen, eight-pointed, and the evening behind it.
 ({k,H,p:[m,,b]})=>{
  const brass=M('brass',b,{rough:.32,metal:1,wear:.15}),wood=M('oak',m,{rough:.3,wear:.15}),glow=lamp(0xc27a35,.5),S=min(1.18,H-.38),x0=.33,x1=1.09,W=x1-x0
  k.box(M('marble',0x5c5149,{rough:.15}),CX,.05,0,.92,.10,.62,{b:.01});for(const x of [.295,1.125]){k.box(wood,x,S/2+.05,0,.07,S-.06,.10);prism(k,brass,[[.05,S+.02],[.055,S+.05],[.03,S+.08],[.05,S+.12],[.012,S+.18],[0,S+.24]],8,x,0,0);k.box(brass,x,.13,0,.085,.06,.115);k.box(brass,x,S-.02,0,.085,.04,.115)}
  k.box(wood,CX,.14,0,W,.08,.08);k.box(wood,CX,S-.01,0,W,.05,.08)
  // Panel of light; the screen in front throws its stars on the sand.
  k.box(glow,CX,(S+.16)/2,-.018,W-.02,S-.22,.008,{b:0});const cols=3,c=W/cols,rows=round((S-.24)/c),d=(S-.215)/rows
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const X=x0+c*(i+.5),Y=.18+d*(j+.5),R=c*.355;for(const q of [0,1])k.bar(wood,Array.from({length:4},(_,n):P2=>[X+R*1.0*cos(q*PI/4+n*PI/2),Y+R*sin(q*PI/4+n*PI/2)]),.022,.017,.022+.004*q,true);for(let n=0;n<8;n++){const a=n*PI/4,L=n%2?c*.70:c*.5;k.beam(wood,[X+R*cos(a),Y+R*sin(a)],[X+L*cos(a),Y+L*sin(a)],.02,.014,.018)}k.in(X,Y,.028,()=>prism(k,brass,[[.030,0],[.022,.014],[0,.018]],8,0,0,0,PI/8),{rx:PI/2})}
  // An ogee crown with a crescent of brass.
  const o:P2[]=[[x0,S+.015],[x0+.02,S+.09],[x0+.12,S+.15],[CX-.12,S+.20],[CX-.04,S+.29],[CX,S+.40]],crown=[...o,...mirror(o,CX).slice(1)];k.cut(wood,crown,0,.05,{holes:[arc(CX,S+.145,.075,.075,0,2*PI,16).slice(0,-1)]});k.bar(brass,crown,0,.018,.066);k.in(CX,S+.145,0,()=>{k.cut(glow,arc(0,0,.074,.074,0,2*PI,16).slice(0,-1),-.01,.01,{b:0});for(const q of [0,1])k.bar(brass,Array.from({length:4},(_,n):P2=>[.066*cos(q*PI/4+n*PI/2),.066*sin(q*PI/4+n*PI/2)]),.012,.010,.02,true)});k.ball(brass,CX,S+.42,0,.022,9)
 },
 // Geneva. A station clock on a red post. It keeps the time of the first rider.
 ({k,H,p:[r,w,b]})=>{
  const red=painted(r,{rough:.22,wear:.35}),white=painted(w,{rough:.2,wear:.12}),dark=painted(b,{rough:.35,wear:.1}),R=.40,y=H-.26,x=.74
  k.box(iron(0x2a2e33),x,.035,0,.76,.07,.70,{b:.012});for(const e of [-1,1])for(const q of [-1,1])k.turn(steel,[[.02,0],[.02,.014],[0,.018]],x+e*.33,.07,q*.30,{n:6})
  k.box(red,x,(y-R+.10)/2,0,.56,y-R-.02,.20,{b:.03});k.bar(white,[[x-.21,.15],[x+.21,.15],[x+.21,.57],[x-.21,.57]],.100,.018,.014,true);for(const [a,q] of [[.30,.10],[.10,.30]])k.box(white,x,.36,.106,a,q,.016,{b:.003});k.box(steel,x,y-R-.0,0,.60,.03,.23)
  // The case is as deep as a drum, rim turned, glass let in.
  k.in(x,y,0,()=>{k.turn(red,[[0,-.13],[R-.03,-.13],[R,-.10],[R,.10],[R-.025,.13],[R-.045,.13],[R-.05,.10],[0,.10]],0,0,0,{n:48,rx:PI/2});k.turn(white,[[R-.05,.108],[0,.109]],0,0,0,{n:40,rx:PI/2});k.turn(steel,[[R-.052,.10],[R-.052,.122],[R-.04,.126]],0,0,0,{n:48,rx:PI/2})
   for(let i=0;i<60;i++){const big=i%5===0,a=i*PI/30;k.in(0,0,.111,()=>k.box(dark,0,R-.068-(big?.042:.012),0,big?.026:.009,big?.085:.026,.004,{b:0}),{rz:a})}
   const hand=(m:typeof dark,a:number,L:number,b:number,t:number,z:number)=>k.in(0,0,z,()=>k.cut(m,[[-t*.6,-b],[t*.6,-b],[t*.45,L],[-t*.45,L]],0,.006,{b:0}),{rz:-a});hand(dark,PI*2*(10+9/60)/12,R*.52,.07,.048,.116);hand(dark,PI*2*9/60,R*.78,.08,.036,.123);const s=PI*2*.61;hand(red,s,R*.52,.12,.013,.130);k.ball(red,R*.55*sin(s),R*.55*cos(s),.130,[.033,.033,.005],14);k.ball(red,0,0,.131,[.018,.018,.008],10)})
  // A bracket on the side of the jump, with the bell of the last minute.
  k.bar(iron(0x2a2e33),[[.46,.30],[.34,.30],[.32,.34],[.32,.92]],0,.035,.05);k.turn(M('brass',0xcf9b4a,{rough:.25,metal:1}),[[.075,0],[.078,.01],[.055,.06],[.045,.10],[.02,.13],[0,.135]],.33,.95,0,{n:18});k.ball(M('brass',0xcf9b4a,{metal:1}),.33,.945,0,.02,8);k.box(iron(0x2a2e33),.33,1.10,0,.03,.05,.05)
 },
 // London. A garden front of brick with two columns and a pediment.
 ({k,H,p:[n,,a]})=>{
  const stone=M('stone',0xe6dfcd,{wear:.45}),brick=M('brick',0xa4604a,{wear:.45}),navy=painted(n,{rough:.18,wear:.2}),E=H-.34,z=.12
  k.box(stone,CX,.045,.04,.96,.09,.72,{b:.012});k.box(stone,CX,.13,.03,.92,.08,.60,{b:.012});k.box(brick,CX,(E+.17)/2,-.09,.84,E-.17,.20,{b:.004})
  for(const e of [-1,1])for(let i=0,c=round((E-.17)/.15);i<c;i++)k.box(stone,CX+e*(.42-(i%2?.055:.035)),.17+(i+.5)*(E-.17)/c,-.088,i%2?.12:.08,(E-.17)/c-.006,.215,{b:.007})
  panel(k,navy,navy,.53,.89,.17,E-.10,.02,.05,.045,2,3);k.box(stone,CX,E-.065,.015,.44,.05,.06);k.ball(gilt(),.86,.58,.05,.018,8);k.in(CX,.80,.045,()=>k.bar(gilt(),arc(0,0,.03,.036,-PI*1.2,PI*.2,12),.01,.011,0))
  // Doric: no base, twenty flutes, a cushion and a slab.
  for(const e of [-1,1]){const x=CX+e*.335,h=E-.17;k.turn(stone,[[.064,0],[.063,h*.3],[.053,h-.085],[.053,h-.075],[.050,h-.07],[.052,h-.06],[.072,h-.032]],x,.17,z,{n:20});for(let i=0;i<20;i++){const g=(i+.5)*PI/10;k.rod(M('stone',0xb9b2a0,{wear:.3}),[x+.0625*cos(g),.18,z+.0625*sin(g)],[x+.0515*cos(g),.17+h-.095,z+.0515*sin(g)],.0048,.004,4)}k.box(stone,x,.17+h-.016,z,.16,.032,.16)}
  k.box(stone,CX,E+.035,.02,.86,.07,.34);k.box(stone,CX,E+.105,.015,.84,.07,.33);for(let i=0;i<6;i++){const x=CX-.36+i*.144;for(const d of [-1,0,1])k.box(stone,x+d*.017,E+.105,.185,.012,.066,.014);k.box(stone,x,E+.062,.185,.055,.012,.018)}k.box(stone,CX,E+.155,.03,.95,.03,.42,{b:.008})
  const t=E+.17,ph=min(.23,H+.06-t);k.cut(stone,[[CX-.42,t],[CX+.42,t],[CX,t+ph]],.01,.28);for(const e of [-1,1])k.in(CX,0,.03,()=>k.beam(stone,[.485,t+.008],[0,t+ph+.035],0,.036,.42),{flip:e<0});k.in(CX,t+ph*.38,.155,()=>{k.turn(painted(a,{rough:.3}),[[.05,0],[.045,.012],[0,.014]],0,0,0,{n:20,rx:PI/2});k.bar(stone,arc(0,0,.058,.058,0,2*PI,20).slice(0,-1),.006,.014,.018,true)})
 },
 // Hickstead. The down with its chalk horse, white planks before it.
 ({k,l,H,p:[w]})=>{
  const white=painted(w,{wear:.6}),turf=M('moss',0x5f7d35,{rough:1,wear:.15}),chalk=M('plaster',0xfdfcf6,{wear:.1,rough:.9}),T=H-.06,hill=(x:number)=>.78+(T-.78)*sin(PI*min(1,max(0,(x-.02)/1.32)))**1.2+.035*sin(x*7)
  feet(k,M('wood',0x75695a,{rough:.85}),[.34,1.08])
  // Turf over a frame: a slope that leans back, thick at the foot.
  const D=(x:number,y:number)=>{const v=min(1,max(0,(y-.09)/(hill(x)-.09)));return (.20-.13*v)*Math.sqrt(max(.0,1-v**9))+.010*sin(x*13+y*9)*(1-v)},cov=(back:boolean)=>k.skin(turf,16,18,(u,v)=>{const x=back?X1-.90*u:X0+.90*u,y=.09+(hill(x)-.09)*v;return [x,y,back?-D(x,y)*.6:D(x,y)]},{t:0,back:false,scale:[.9,1.4]});cov(false);cov(true)
  for(const x of [X0,X1])k.cut(M('wood',0x75695a,{rough:.85}),[[x-.012,.09],[x+.012,.09],[x+.012,hill(x)-.01],[x-.012,hill(x)-.01]],.02,.24)
  // The horse is one piece of chalk, laid over the slope.
  const c=CX-.03,y=.52,z=.44,q=chalkHorse,n=q.length,body=q.flatMap((_,i)=>[0,.5].map((u):P2=>{const [a,b,d,e]=[-1,0,1,2].map(o=>q[(i+o+n)%n]),h=(o:0|1)=>.5*(2*b[o]+(d[o]-a[o])*u+(2*a[o]-5*b[o]+4*d[o]-e[o])*u*u+(3*b[o]-a[o]-3*d[o]+e[o])*u**3);return [c+(h(0)-.32)*z,y+h(1)*z]}))
  k.bend=D;k.cut(chalk,body,.013,.022,{b:.004});k.bend=undefined
  for(const x of [X0+.04,X1-.04]){k.box(white,x,.28,.29,.075,.56,.05,{b:.012});k.box(white,x,.565,.29,.095,.02,.07,{b:.006})}for(const v of [.20,.42])k.box(white,CX,v,.325,.92,.125,.022,{b:.005,rz:(k.r()-.5)*.014})
  for(const [x,q] of [[.42,.30],[1.0,.36]])l.tuft('daisies',x,0,.40,.24,q,3,{bloom:true});l.tuft('grass',.7,0,.40,.4,.24,4)
 },
 // Versailles. One leaf of the great gate, its sun, and the pier it hangs on.
 ({k,H,p:[b,s]})=>{
  const au=gilt(),ir=iron(0x16223d,{rough:.3,wear:.2}),st=M('stone',s,{wear:.45}),x0=.29,x1=.86,T=H-.18
  k.box(st,CX,.06,0,.94,.12,.62,{b:.012})
  k.box(st,1.02,(H+.12)/2,0,.24,H-.10,.30,{b:.01});for(const y of [.20,H-.02])k.box(st,1.02,y,0,.29,.05,.35);k.box(st,1.02,H+.03,0,.32,.05,.38,{b:.012});for(const z of [.155,-.155])k.bar(st,rect(.94,.32,.16,H-.50),z,.018,.014,true)
  k.turn(st,[[.10,0],[.06,.03],[.05,.06],[.13,.09],[.15,.18],[.13,.26],[.06,.31],[0,.32]],1.02,H+.055,0,{n:22});k.ball(au,1.02,H+.40,0,.03,9);k.in(1.02,H*.62,.162,()=>{k.bar(au,arc(0,0,.05,.05,0,2*PI,16).slice(0,-1),0,.012,.012,true);k.bar(au,[[-.02,.03],[-.02,-.03],[.02,-.03]],0,.012,.010)})
  // Square bars, spears above, a dog-rail below with rings.
  for(const [y,t] of [[.17,.035],[.44,.024],[.50,.024],[T-.16,.028],[T-.08,.028]])k.box(ir,(x0+x1)/2,y,0,x1-x0,t,.032);for(const x of [x0,x1])k.box(ir,x,(T+.12)/2,0,.036,T-.10,.04);const n=6,d=(x1-x0)/n
  for(let i=0;i<=n;i++){const x=x0+i*d,t=T+(i>0&&i<n?.10*sin(PI*i/n):.02);k.box(ir,x,(t+.15)/2,0,.017,t-.15,.017);k.turn(au,[[.012,0],[.022,.018],[.010,.032],[.024,.055],[0,.13]],x,t,0,{n:8,s:[1,1,.6]});if(i<n){k.bar(ir,arc(x+d/2,.47,.018,.018,0,2*PI,10).slice(0,-1),0,.008,.02,true);k.bar(au,arc(x+d/2,T-.12,.024,.026,0,2*PI,12).slice(0,-1),0,.009,.02,true);k.rod(ir,[x+d/2,.17,0],[x+d/2,.37,0],.007);k.turn(au,[[.008,0],[.014,.012],[0,.06]],x+d/2,.37,0,{n:7})}}
  // The face of the sun, beaten from one sheet, rays long and short.
  k.in((x0+x1)/2,.50+(T-.66)/2,.03,()=>{for(let i=0;i<24;i++){const L=i%2?.17:.245;k.in(0,0,0,()=>k.cut(au,i%2?[[-.011,.10],[.011,.10],[0,L]]:[[-.016,.10],[.016,.10],[.020,.16],[.004,.19],[.008,L],[-.012,.20],[-.004,.16]],0,.010,{b:.002}),{rz:i*PI/12})}
   k.turn(au,[[.112,-.004],[.112,.010],[.10,.018],[.092,.012]],0,0,0,{n:30,rx:PI/2});emboss(k,au,arc(0,0,.095,.10,0,2*PI,26).slice(0,-1),.008,.045,.09,.011)
   for(const e of [-1,1]){k.ball(au,e*.032,.020,.048,[.017,.009,.008],8);k.bar(au,arc(e*.034,.026,.026,.014,.3,PI-.3,6),.050,.007,.008);k.ball(au,e*.046,-.022,.040,[.018,.016,.012],7)}k.ball(au,0,-.004,.056,[.011,.030,.016],8);k.bar(au,arc(0,-.036,.026,.012,PI+.3,2*PI-.3,7),.050,.009,.010)})
  for(const e of [-1,1]){const c=(x0+x1)/2;k.bar(ir,spiral(c+e*.17,.31,.085,1.35,e>0?PI*.5:PI*.5,e,.2,18),0,.014,.026);k.bar(au,arc(c+e*.17,.31,.014,.014,0,2*PI,7).slice(0,-1),0,.012,.03,true)}void b
 },
 // Chantilly. A door of the Great Stables, a horse of stone looking out over it.
 ({k,H,p:[r,,g]})=>{
  const st=M('stone',0xe6dabb,{wear:.5}),oak=painted(r,{rough:.3,wear:.45}),S=min(.72,H-.86),c=CX,R=.235
  k.box(st,c,.05,.02,.94,.10,.60,{b:.014});archway(k,st,X0+.02,X1-.02,.10,H-.10,c,R,S,-.02,.28);for(let i=0,n=round((H-.24)/.17);i<n;i++)for(const e of [-1,1])k.box(st,c+e*(.42-(i%2?.02:.0)),.12+(i+.5)*(H-.24)/n,-.02,i%2?.12:.16,(H-.24)/n-.008,.315,{b:.010})
  voussoirs(k,st,c,S,R,R+.085,0,PI,9,-.02,.33,.02);k.box(st,c,H-.07,-.01,.96,.06,.40,{b:.014});k.box(st,c,H-.115,-.015,.90,.035,.35)
  // Lower door with a strapped brace; the upper door stands open against the wall.
  boards(k,oak,c-R+.006,c+R-.006,.11,.60,.02,{n:5,d:.034});for(const y of [.17,.54])k.box(oak,c,y,.045,2*R-.02,.065,.018);k.beam(oak,[c-R+.04,.20],[c+R-.04,.51],.045,.055,.016);for(const y of [.17,.54]){k.box(black,c-.09,y,.060,.28,.026,.007);k.ball(black,c+.05,y,.060,[.02,.02,.005],8)}k.box(black,c+R-.05,.44,.062,.05,.07,.012);k.rod(black,[c+R-.05,.44,.06],[c+R-.05,.40,.085],.008);k.box(st,c,.605,.03,2*R,.02,.07)
  k.box(painted(0x17100d,{wear:0,rough:.95}),c,S*.5+.3,-.10,2*R,S-.0,.01,{b:0});k.cut(painted(0x17100d,{wear:0,rough:.95}),arc(c,S,R,R,0,PI,12),-.10,.01,{b:0})
  // The head in half relief, as the sculptor of the stables set it over the door.
  const m=M('stone',0xf2e9d2,{wear:.15,rough:.65}),h:P2[]=[[-.02,-.17],[-.030,-.075],[-.058,-.088],[-.088,-.074],[-.106,-.050],[-.150,-.086],[-.188,-.122],[-.206,-.136],[-.222,-.132],[-.232,-.119],[-.246,-.110],[-.253,-.088],[-.249,-.062],[-.234,-.038],[-.195,.004],[-.150,.049],[-.115,.083],[-.086,.110],[-.068,.130],[-.066,.150],[-.060,.208],[-.046,.198],[-.030,.152],[.0,.146],[.045,.116],[.085,.066],[.110,.0],[.125,-.08],[.128,-.17]]
  k.in(c,H-.335,.125,()=>{k.in(0,0,0,()=>{k.turn(m,[[.185,-.02],[.185,.022],[.170,.030],[.158,.018],[.155,.004],[0,.004]],0,0,0,{n:40,rx:PI/2})});k.in(.045,-.005,.004,()=>{emboss(k,m,h.map(([x,y]):P2=>[x*.80,Math.max(y*.86,-.128)]),0,.050,.040,.0085)
   k.ball(m,-.062,-.028,.040,[.036,.040,.020],10);k.ball(m,-.086,.062,.034,[.012,.009,.012],8);k.bar(m,arc(-.086,.066,.017,.013,.2,PI-.1,6),.040,.006,.010);k.ball(painted(0x8b8068,{wear:0}),-.182,-.066,.024,[.008,.010,.010],6);k.bar(black,[[-.108,.080],[-.070,.022],[-.030,.120]],.047,.007,.010);k.bar(black,[[-.150,.032],[-.118,-.052]],.040,.007,.010);k.bar(black,[[-.137,-.012],[-.070,.022]],.047,.006,.010)
   for(let i=0;i<9;i++){const t=i/8,x=-.018+.105*t,y=.122-.20*t*t-.02*t;k.in(x,y,.040,()=>k.ball(m,.0,-.018,0,[.011,.034,.012],6),{rz:.5-.5*t})}})});for(const e of [-1,1])k.bar(m,arc(c,H-.335,.225,.215,e>0?-.9:PI-.5,e>0?.5:PI+.9,10),.130,.020,.020)
  for(const e of [-1,1]){k.turn(st,[[.05,0],[.04,.02],[.03,.04],[.065,.09],[.055,.14],[.02,.17],[0,.20]],c+e*.36,H-.04,0,{n:16})}void g
 },
 // La Baule. A bathing tent, its door tied back, a scalloped edge in the wind.
 ({k,H,p:[b,w,r]})=>{
  const blue=M('canvas',b,{rough:.85,wear:.25}),white=M('canvas',w,{rough:.85,wear:.25}),pole=painted(0xf3efe4,{wear:.4}),x=.72,W=.41,E=min(1.08,H-.46),top=H+.26,D=.32
  k.box(M('wood',0xb79c77,{rough:.8,wear:.5}),x,.025,.0,.92,.05,.74);for(let i=0;i<6;i++)k.box(M('wood',0xc2a681,{rough:.8,wear:.5}),x,.062,-.30+i*.12,.92,.024,.112)
  for(const e of [-1,1])for(const q of [-1,1])k.rod(pole,[x+e*W,.07,q*D],[x+e*W,E,q*D],.014);k.rod(pole,[x,E,0],[x,top+.10,0],.016,.012);k.ball(gilt(),x,top+.115,0,.022,9)
  // Walls hang in folds, one breadth of cloth to each stripe.
  const wall=(n:number,at:(u:number)=>P2,o:number)=>{for(let i=0;i<n;i++)k.skin((i+o)%2?white:blue,4,4,(u,v)=>{const t=(i+u)/n,[a,c]=at(t),f=.014*sin(t*n*PI*2+.6)*(1-v*.7),g=.010*(1-v)*sin(t*19);return [a+f*.4,.08+(E-.08)*v,c+f+g]},{t:.004,scale:[1/n,1]})}
  wall(7,t=>[x-W+2*W*t,-D],0);wall(5,t=>[x-W,-D+2*D*t],1);wall(5,t=>[x+W,D-2*D*t],1)
  // The two flaps at the front, drawn aside with a cord.
  for(const e of [-1,1])k.in(x,0,D,()=>{for(let i=0;i<3;i++)k.skin(i%2?blue:white,4,8,(u,v)=>{const t=(i+u)/3,g=v<.42?.40+.60*(1-v/.42)**2*.5:.40+.60*((v-.42)/.58)**1.5,q=W-.40*g*t;return [q,.08+(E-.08)*v,.012*sin(t*18)*(1.2-g)+.02*t]},{t:.004,scale:[.14,1]});k.turn(painted(r,{rough:.6}),[[.0,-.012],[.075,-.012],[.075,.012],[0,.012]],W-.075,.08+(E-.08)*.42,.01,{n:12,s:[1,1,.45]})},{flip:e<0})
  // Roof: four slopes that sag between ridge and eaves.
  const n=6;for(const [q] of [[0,1],[1,1],[2,1],[3,1]])k.in(x,E,0,()=>{const a=q%2?D:W,d=q%2?W:D;for(let i=0;i<n;i++)k.skin((i+q)%2?white:blue,2,6,(u,v)=>{const t=-1+2*(i+u)/n,f=1-v;return [t*(a+.03)*f,(top-E)*(v-.10*sin(PI*v)),(d+.03)*f]},{t:.004,scale:[.14,.6]});for(let i=0;i<n;i++)k.skin((i+q)%2?white:blue,5,2,(u,v)=>{const t=-1+2*(i+u)/n;return [t*(a+.032),-(.045+.05*sin(PI*u))*(1-v)+.004,d+.034+.012*(1-v)*sin(i*2+q)]},{t:.004,scale:[.14,.1]});k.bar(painted(r,{rough:.7,wear:.2}),Array.from({length:n*4+1},(_,i):P2=>[(-1+2*i/(n*4))*(a+.033),-(.048+.05*Math.abs(sin(PI*i/4)))]),d+.044,.012,.008)},{ry:q*PI/2})
  k.skin(painted(r,{rough:.7,wear:.1}),6,2,(u,v)=>[x+.012+.30*u,top+.095-.065*v*(1-u)-.0325*u-.02*u*u,.022*sin(u*7)*u],{t:.003})
  // A stool and a pair of clogs on the boards.
  k.box(painted(b,{wear:.5}),.70,.30,.02,.24,.022,.20);for(const e of [-1,1])for(const q of [-1,1])k.rod(painted(b,{wear:.5}),[.70+e*.11,.075,.02+q*.09],[.70+e*.08,.30,.02+q*.07],.010)
 },
 // Hamburg. A warehouse of the old free port: hatches one above the other, a hoist.
 ({k,H,p:[,s,g]})=>{
  const brick=M('brick',0xa96a55,{wear:.5}),dark=M('brick',0x7f4034,{wear:.4}),sand=M('sandstone',s,{wear:.5,rough:.85}),green=painted(g,{wear:.55}),c=.74,D=.36,x0=.27,x1=1.16
  k.box(M('granite',0x8c8a86,{wear:.4}),CX,.07,0,.94,.14,.50,{b:.02});k.box(brick,CX,(H-.36+.14)/2,0,x1-x0,H-.50,D,{b:.004});for(const y of [.30,H-.38])k.box(sand,CX,y,0,x1-x0+.02,.045,D+.03,{b:.008})
  // Crow steps, each with a cap of sandstone.
  const st:[number,number,number][]=[[.40,H-.36,H-.18],[.29,H-.18,H],[.165,H,H+.20]];for(const [q,a,d] of st){k.box(brick,c-(c-CX)*(q>.3?1:0),(a+d)/2,0,2*q,d-a,D-.04,{b:.004});k.box(sand,c-(c-CX)*(q>.3?1:0),d+.012,0,2*q+.04,.03,D,{b:.007})}
  for(let i=0;i<3;i++){const y=[.52,.93,H-.13][i],h=[.32,.30,.24][i],w=.24;k.box(sand,c,y-h/2-.02,D/2,w+.12,.035,.06);voussoirs(k,dark,c,y+h/2-.09,w/2+.0,w/2+.06,.55,PI-.55,7,D/2+.004,.03);k.box(painted(0x14100e,{wear:0}),c,y,D/2-.006,w,h,.02,{b:0});for(const e of [-1,1])k.in(c+e*w/2,y,D/2+.012,()=>{const a=e<0?0:-w/2,q=e<0?w/2:0;boards(k,green,a+.003,q-.003,-h/2,h/2,0,{n:2,d:.02});for(const v of [-.32,.32])k.box(black,(a+q)/2,v*h,.014,w/2-.01,.018,.006)},{ry:i===1?e*-1.15:0})}
  k.box(M('reed',0xb79a68,{wear:0}),c+.03,.86,D/2-.0,.13,.11,.05,{b:.03})
  // Hoist: the beam under its little roof, wheel, rope and a sack on its way up.
  k.box(M('wood',0x5d4a39),c,H+.09,D/2+.10,.05,.065,.30);for(const e of [-1,1])k.box(M('zinc',0x6d7f78,{metal:.4}),c+e*.055,H+.155,D/2+.09,.13,.012,.32,{rz:-e*.55});k.in(c,H+.02,D/2+.20,()=>k.turn(black,[[0,-.016],[.042,-.016],[.030,0],[.042,.016],[0,.016]],0,0,0,{n:14,rz:PI/2}));k.rod(M('canvas',0xb79a68),[c,H+.02,D/2+.242],[c,.66,D/2+.242],.007,.007,5);k.ball(M('canvas',0xcdb68c,{wear:.2}),c,.52,D/2+.235,[.085,.13,.075],12);k.turn(M('canvas',0xcdb68c),[[.03,0],[.022,.03],[.045,.06]],c,.635,D/2+.238,{n:9})
  for(const [x,y] of [[.36,.66],[.36,1.02],[1.10,.66],[1.10,1.02]]){k.bar(black,[[x-.03,y-.04],[x+.03,y+.04]],D/2+.004,.012,.012);k.bar(black,[[x-.03,y+.04],[x+.03,y-.04]],D/2+.004,.012,.012)}
 },
 // Stockholm. The tower of 1912: dark brick, slits, shutters in two colours.
 ({k,H,p:[b,y]})=>{
  const brick=M('brick',0x6b4038,{wear:.5}),dark=M('brick',0x452823,{wear:.4}),gr=M('granite',0x9d9a94,{wear:.4}),x=.87,W=.52,T=H+.20
  k.box(gr,CX,.08,0,.94,.16,.62,{b:.025});k.box(brick,x,(T-.10)/2+.08,0,W,T-.26,.50,{b:.005});for(const e of [-1,1])for(const z of [-1,1])k.box(dark,x+e*(W/2-.03),.53,z*.225,.08,.76,.07,{b:.005})
  // The wall of the arcade leans on it, low and with a round arch.
  archway(k,brick,X0,.62,.16,min(1.14,H-.42),.435,.12,.62,0,.26);voussoirs(k,dark,.435,.62,.12,.185,0,PI,9,0,.29);k.box(gr,.44,min(1.14,H-.42)+.018,0,.38,.036,.32,{b:.008})
  // Corbels carry the watch gallery, merlons close it.
  const G=T-.24;for(let i=0;i<5;i++)for(const z of [-1,1]){k.box(dark,x-W/2+.05+i*(W-.10)/4,G-.03,z*.262,.05,.07,.045);k.box(dark,x-W/2+.05+i*(W-.10)/4,G-.075,z*.255,.05,.03,.03)}for(let i=0;i<4;i++)for(const e of [-1,1])k.box(dark,x+e*(W/2+.006),G-.03,-.18+i*.12,.045,.07,.05);k.box(brick,x,G+.045,0,W+.07,.08,.57,{b:.005});for(let i=0;i<4;i++)for(const z of [-1,1])k.box(brick,x-W/2+.035+i*(W-.0)/3.35,G+.135,z*.255,.10,.11,.06,{b:.005});for(const e of [-1,1])for(let i=0;i<2;i++)k.box(brick,x+e*(W/2+.004),G+.135,-.075+i*.15,.06,.11,.09,{b:.005});k.box(gr,x,G+.09,0,W+.09,.014,.59)
  // Shutters: a chevron of blue and yellow, the arms of the town in little.
  const win=(X:number,Y:number,w:number,h:number)=>{k.box(painted(0x12100f,{wear:0}),X,Y,.248,w,h,.012,{b:0});k.box(gr,X,Y-h/2-.015,.258,w+.05,.03,.05);voussoirs(k,dark,X,Y+h/2-.01,w/2,w/2+.05,.25,PI-.25,6,.252,.025);for(const e of [-1,1])k.in(X+e*w/2,Y,.262,()=>k.in(e*w*.30,0,0,()=>{const m=6;for(let i=0;i<m;i++){const v0=-h/2+h*i/m,v1=v0+h/m;k.cut(painted(i%2?b:y,{wear:.45}),[[-w*.28,v0],[w*.28,v0],[w*.28,v1],[-w*.28,v1]],0,.022)}for(const q of [-.36,.36])k.box(black,0,q*h,.014,w*.54,.018,.006)}),{ry:-e*.18})}
  win(x,.50,.15,.30);win(x,G-.33,.15,.28);for(const z of [.252,-.252])for(const q of [-.17,.17])k.box(painted(0x0e0c0b,{wear:0}),x+q,.86,z,.022,.18,.01,{b:0})
  k.rod(painted(0xf4f1e8),[x,G+.09,0],[x,G+.52,0],.012,.009);k.ball(gilt(),x,G+.53,0,.018,8);k.skin(painted(b,{rough:.8,wear:.05}),8,3,(u,v)=>[x+.012+.27*u,G+.50-.17*v,.026*sin(u*7)*u],{t:.003});for(const z of [1,-1]){k.skin(painted(y,{rough:.8,wear:.05}),8,1,(u,v)=>[x+.012+.27*u,G+.433-.034*v,.026*sin(u*7)*u+z*.004],{t:.001});k.skin(painted(y,{rough:.8,wear:.05}),2,1,(u,v)=>[x+.085+.034*u,G+.50-.17*v,.026*sin((.27+.126*u)*7)*(.27+.126*u)+z*.004],{t:.001})}
 }
]
