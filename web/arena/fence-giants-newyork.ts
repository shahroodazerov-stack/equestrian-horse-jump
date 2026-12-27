// New York: one old yellow cab, sawn through the middle and driven apart until a horse fits in
// between. The left half says TA, the right half says XI, and both halves are still on the meter.
import {iron,lamp,M,painted,type Mat,type P2,type P3} from './fences-craft'
import {cos,max,min,PI,sin,steel,type Job} from './fences-parts'
import {block,carve,join,rough,soft,without} from './fence-giants-carve'
import {numeral,patch,sandbag} from './fence-posts'
const cab=painted(0xe0a21a,{rough:.24,wear:.50}),black=painted(0x15161a,{rough:.3,wear:.5}),chrome=M('zinc',0xc9ced0,{rough:.16,metal:1,wear:.45}),dull=iron(0x2b2d2f,{rough:.6,wear:.8}),glass=M('glaze',0x1b2326,{rough:.05,wear:0}),lens=M('glaze',0xe9e6da,{rough:.09,wear:0}),amber=M('glaze',0xb8601c,{rough:.12,wear:0}),tyre=M('rust',0x201f1f,{rough:.95,wear:.4}),wall=M('plaster',0xd9d3c2,{rough:.8,wear:.7}),ply=M('wood',0xb99a6c,{rough:.85,wear:.6}),batten=M('wood',0x9b7d55,{rough:.85,wear:.6}),white=painted(0xf1ead6,{rough:.35,wear:.45})
const X=.262,back=-.50
// The sheet metal, x outwards from the cut, z to him who comes. `d` is where somebody has backed into it.
const metal=(d:P3)=>(x:number,y:number,z:number)=>{
 const top=1.02+.16*soft(.34,-.24,z),w=.40+.10*soft(.40,-.2,z)
 // Bonnet with a crease along its middle, the apron under it, the cabin behind.
 let v=block(x-.26,y-(top-.30),z-.05,w,.30,.36,.15);v=join(v,Math.hypot((x-.27)*1.3,y-top+.012)*.8-.030+max(0,z-.36)*2,.05)
 v=join(v,block(x-.30,y-.47,z-.10,.66,.17,.27,.10),.06)
 // The mudguard is a loaf of its own: it bulges, comes down behind the lamp and runs back into the door.
 const q=max(-.40-z,min(0,.16-z)*-1,0),e=Math.hypot((x-.965)/1.03,(y-.60-.02*cos(z*3))/1.28,q)-.262;v=join(v,e,.075)
 v=without(v,block(x-1.02,y-.27,z-.10,.17,.335,.30,.14),.03)
 const lean=(y-1.1)*.22,side=.94-.10*soft(1.05,1.75,y);let c=block(x-.20,y-1.36,z+.44+lean*.5,side-.20,.43,.23-lean*.18,.12);
 // The windscreen and the side window are let in.
 const screen=block(x-.42,y-1.37,z+.205+lean*.95,.345,.195,.05,.05);c=without(c,screen,.018);v=join(v,c,.05)
 // The mouth for the grille.
 v=without(v,block(x-.40,y-.612,z-.44,.275-.06*Math.abs(y-.612)/.15,.148,.075,.05),.020)
 // A visor over the glass, a gutter along the roof.
 v=join(v,block(x-.42,y-1.625-.10*(z+.12),z+.155,.405,.013,.105,.012),.02)
 const s=Math.hypot(x-d[0],y-d[1],z-d[2]);v+=.030*soft(.20,.02,s)+.0016*rough(x*.5,y*.5,z*.5)
 return max(v,X-x,back-z)
}
const letters:Record<string,P2[][]>={T:[[[-1,2],[1,2]],[[0,2],[0,-2]]],A:[[[-1,-2],[0,2],[1,-2]],[[-.6,-.6],[.6,-.6]]],X:[[[-1,2],[1,-2]],[[1,2],[-1,-2]]],I:[[[0,2],[0,-2]]]}
function half(j:Job,two:string,right:boolean){
 const {k,H}=j,S=min(1.05,H/1.86),f=metal(right?[1.10,.66,.38]:[.60,.92,.36]),shade=(x:number,y:number,z:number)=>{const hem=soft(.75,.25,y);return (1-.30*hem)*(.96+.05*rough(x*.3,y*.4,z*.3))*(1-.35*soft(.006,-.004,f(x*1.0,y+.012,z+.022)+.012)*0)}
 k.in(0,.028,0,()=>{
  carve(k,cab,f,[X-.02,.22,back-.03],[1.262,1.84,.50],.0262,{shade})
  // Glass with the sky of the ring in it, a wiper that stopped half way, the driver's licence behind it.
  k.in(.42,1.375,-.166,()=>{k.box(glass,.092,0,-.010,.495,.37,.012,{b:0,rx:-.20});k.box(chrome,.092,-.188,.036,.505,.014,.014,{b:.003});k.box(chrome,.338,0,-.002,.014,.38,.014,{b:.003,rx:-.20});k.rod(black,[right?.10:.05,-.185,.050],[right?.02:.26,-.01,.018],.006,.005,5);k.rod(black,[right?-.07:.18,-.075,.030],[right?.09:.34,.07,.004],.007,.005,5);if(!k.low){k.box(white,right?.20:-.16,-.10,.020,.105,.07,.002,{b:0,rx:-.2,rz:.05});k.box(painted(0x7b2b22),right?.20:-.16,-.080,.026,.095,.018,.001,{b:0,rx:-.2,rz:.05})}})
  // Lamp in its ring. One of the two has been out since March.
  k.in(.968,.795,.405,()=>{k.turn(chrome,[[.128,-.05],[.134,-.01],[.124,.014],[.104,.018],[.100,.004]],0,0,0,{n:28,rx:PI/2});k.turn(right?lens:M('glaze',0xb9b29c,{rough:.3,wear:.2}),[[.103,.0],[.085,.022],[.05,.038],[0,.044]],0,0,0,{n:24,rx:PI/2});if(!k.low)for(let i=0;i<7;i++)k.box(M('zinc',0xdfe2e2,{rough:.1,metal:.6}),-.078+.026*i,0,.034-.006*Math.abs(i-3)*Math.abs(i-3)*.35,.0035,.15-.018*Math.abs(i-3),.003,{b:0})})
  k.in(.955,.592,.420,()=>{k.turn(chrome,[[.052,-.02],[.054,0],[.044,.008]],0,0,0,{n:16,rx:PI/2});k.turn(amber,[[.045,0],[.030,.020],[0,.026]],0,0,0,{n:14,rx:PI/2})})
  // The grille grins from one half to the other. A tooth is gone.
  k.box(M('soil',0x0c0c0d,{rough:1}),.455,.612,.372,.38,.27,.02,{b:.0});for(let i=0;i<5;i++){const y=.495+.053*i,l=.40-.018*Math.abs(i-2);k.skin(chrome,k.low?3:8,k.low?2:5,(u,v)=>{const a=v*PI;return [X+l*u,y+.016*cos(a),.408+.026*sin(a)-.045*u*u]},{t:.002,back:false,scale:[l,.06]})}
  for(let i=0;i<4;i++)if(!(right&&i===2))k.box(chrome,.315+.105*i,.605,.418-.010*i*i*.45,.026,.285-.02*i,.030,{b:.010})
  k.bar(chrome,[[X,.775],[.50,.765],[.66,.70],[.70,.60],[.66,.49],[.50,.455],[X,.45]],.392,.020,.034)
  // Bumper: rolled, a hair out of true, with a horn to push other people's cars.
  k.skin(chrome,k.low?5:18,k.low?4:10,(u,v)=>{const a=(v-.5)*PI*1.25,x=X+(1.235-X)*u,b=u**3;return [x,.375+.062*sin(a)+(right?.018*soft(.5,1,u):0),.446+.030*cos(a)-.115*b]},{t:.004,scale:[1,.2]});for(const x of [.62])k.skin(chrome,k.low?5:12,k.low?4:10,(u,v)=>{const a=2*PI*u,q=sin(PI*(.04+.92*v))**.6;return [x+.034*q*cos(a),.29+.19*v,.474+.030*q*sin(a)]},{t:.002,back:false});k.box(dull,.62,.37,.36,.05,.05,.17,{b:.004})
  if(right){k.box(black,.40,.375,.482,.215,.105,.006,{b:.002});k.box(painted(0xd9a02a,{rough:.4,wear:.5}),.40,.375,.4855,.200,.090,.003,{b:0});numeral(k,black,'4417',.40,.352,.4878,.050)}else k.box(chrome,.36,.84,.418,.10,.022,.010,{b:.004,rz:-.1})
  // Tyre with a white wall, and the hub that lost its cap.
  k.in(1.035,.315,.03,()=>{k.turn(tyre,[[.20,-.085],[.285,-.092],[.325,-.070],[.335,-.035],[.335,.035],[.325,.070],[.285,.092],[.20,.085]],0,0,0,{n:30,rz:-PI/2});k.turn(wall,[[.215,.0895],[.280,.0945]],0,0,0,{n:30,rz:-PI/2});k.turn(chrome,[[.205,.080],[.19,.090],[.12,.070],[.06,.085],[0,.09]],0,0,0,{n:20,rz:-PI/2});if(!k.low)for(let i=0;i<26;i++){const a=i*2*PI/26;k.in(0,.336*cos(a),.336*sin(a),()=>k.box(tyre,0,0,0,.13,.008,.028,{b:0,ry:.4}),{rx:a})}})
  // The bonnet ends in something with wings that its maker thought was speed.
  if(right)k.in(.285,1.045,.33,()=>{k.ball(chrome,0,.02,0,[.018,.022,.09],10);k.skin(chrome,5,4,(u,v)=>[.012+.09*u,.03+.045*u*u,.03-.15*v-.05*u],{t:.005})})
  // Checks along the edge of the roof.
  const w=.058;for(let i=0;i<10;i++)for(let r=0;r<2;r++)if((i+r)%2===0)patch(k,black,[[X+.02+w*i,1.706+.034*r],[X+.02+w*(i+1),1.706+.034*r],[X+.02+w*(i+1),1.740+.034*r],[X+.02+w*i,1.740+.034*r]],-.2635+.0*r)
  // The sign on the roof still gets its current from somewhere.
  k.in(.79,1.795,-.36,()=>{k.box(black,0,.014,0,.40,.028,.17,{b:.006});k.box(lamp(0xffdf9a,.55),0,.115,0,.37,.17,.105,{b:.024});k.box(chrome,0,.205,0,.375,.014,.112,{b:.004});for(const s of [-1,1])for(const [i,q] of [...two].entries())for(const l of letters[q])for(let n=1;n<l.length;n++){const o=-.088+.176*i,z=s*.055;k.beam(black,[o+l[n-1][0]*.052,.115+l[n-1][1]*.033],[o+l[n][0]*.052,.115+l[n][1]*.033],z,.028,.003,0)}for(const e of [-1,1])k.box(dull,e*.13,-.03,0,.03,.08,.03,{b:0})})
  if(right){k.rod(steel,[1.03,1.10,-.30],[1.12,1.62,-.42],.004,.002,5)}else k.in(1.09,1.20,-.22,()=>{k.rod(chrome,[-.06,-.08,0],[.05,0,.02],.007,.007,6);k.turn(chrome,[[0,-.03],[.045,-.02],[.066,.0],[.064,.008]],.07,.03,.03,{n:16,rx:-PI/2})})
  // The saw cut, closed with a board. Behind it is a frame, as behind everything on a stage.
  k.box(ply,X-.004,.68,.05,.010,.62,.70,{b:0});k.box(ply,X-.004,1.10,-.37,.010,1.10,.22,{b:0});k.box(ply,.60,1.02,back-.012,.66,1.36,.018,{b:0});k.box(ply,1.03,.62,back-.012,.24,.56,.018,{b:0});for(const y of [.40,1.02,1.58])k.box(batten,.60,y,back-.040,.64,.07,.036,{b:.004});for(const x of [.32,.86])k.box(batten,x,.88,back-.045,.07,1.60,.045,{b:.004});k.beam(batten,[.36,.44],[.84,.98],back-.036,.06,.028)
 },{s:[1,S,1]})
 for(const x of [.34,.80]){k.box(dull,x,.022,-.02,.08,.044,1.02,{b:.004});k.box(dull,x,.14,.05,.06,.22,.06,{b:.003});k.box(dull,x,.14,-.42,.06,.22,.06,{b:.003})}
 sandbag(k,right?.80:.36,.044,-.46,.2,0x8a8d86);if(!right)sandbag(k,.80,.044,-.44,1.7,0xa99b78)
}
export const ta=(j:Job)=>half(j,'AT',false),xi=(j:Job)=>half(j,'XI',true)
// A length of kerb between them, and what lies in every gutter.
export function kerb({k,w}:Job){
 const c=[0x8f8c85,0x9a968c,0x85827b].map(q=>M('granite',q,{rough:.92,wear:.7}));let x=-w;const l=[1.12,.94,1.30,.93];for(const [i,q] of l.entries()){const e=min(w,x+q);k.box(c[i%3],(x+e)/2,.062+.003*(i%2),.075,e-x-.010,.124,.17,{b:.016,ry:.006*(i%2?1:-1)});if(!k.low)k.box(M('zinc',0x8b8d8c,{rough:.4,metal:.8,wear:.7}),(x+e)/2,.121+.003*(i%2),.152,e-x-.03,.012,.022,{b:.002});x=e}
 for(const [a,b] of [[-.95,.55],[.62,.30]] as const)patch(k,painted(0xc99a1e,{rough:.7,wear:.95}),[[a,.03],[a+b,.03],[a+b,.105],[a,.105]],.1605)
}
