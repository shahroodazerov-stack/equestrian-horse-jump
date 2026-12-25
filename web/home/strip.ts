// The big things along the rails: what one sees of a yard from the far side of its ring.
// The waggon with the jumps that have not been unloaded, the hut where whoever watches
// gets out of the rain, and the straw under its sheet. All stand on ground no course needs.
import {Craft,M,iron,painted,type P2,type P3} from '../arena/fences-craft'
import {rand} from '../mesh'
import {faded,wing} from './gear'
const {PI,cos,sin,max,min}=Math
const dark=iron(0x26241f,{rough:.6,wear:.8}),oak=(c:number,wear=.7)=>M('oak',c,{wear}),wood=(c:number,wear=.7)=>M('wood',c,{wear})
type Ground=(x:number,z:number)=>number
export const waggon={x:-39.6,z:11.4,r:2.9,h:2.1} as const
const hut={x:-49.4,z:-13.2} as const,straw={x:51.4,z:-46.5} as const
export function strip(k:Craft,ground:Ground,low:boolean,lit:boolean,wet:boolean){
 const q=rand(3307)
 // --- the waggon
 k.in(waggon.x,0,waggon.z,()=>{
  const bed=.80,L=4.5,W=1.86,tyre=M('soil',0x1b1a19,{rough:.95})
  for(let i=0;i<9;i++)k.box(oak([0x6d5d4a,0x5f5141,0x786853][i%3],.95),-W/2+W*(i+.5)/9,bed,0,W/9-.008,.045,L+.05*q());for(const s of [-1,1])k.box(iron(0x5a3a2c,{wear:1,rough:.8}),s*.62,bed-.10,0,.08,.14,L);for(const z of [-1.9,0,1.9])k.box(iron(0x54382c,{wear:1,rough:.8}),0,bed-.09,z,W,.10,.07)
  for(const s of [-1,1])for(const z of [.42,1.22])k.in(s*.80,.33,z,()=>{k.turn(tyre,[[0,-.09],[.20,-.10],[.31,-.09],[.33,-.05],[.33,.05],[.31,.09],[.20,.10],[0,.09]],0,0,0,{n:low?14:20,rz:PI/2});k.turn(iron(0x7c7a70,{wear:1,rough:.7}),[[.19,.10],[.13,.108],[0,.11]],0,0,0,{n:12,rz:-s*PI/2})})
  // The drawbar lies on a block, as it was left when the tractor was wanted elsewhere.
  for(const s of [-1,1])k.rod(iron(0x5a3a2c,{wear:1,rough:.8}),[s*.60,bed-.12,-2.2],[0,.34,-3.75],.035);k.box(oak(0x6b5a46),0,.13,-3.62,.30,.26,.22,{ry:.2});k.rod(dark,[0,.34,-3.75],[0,.34,-3.98],.03)
  for(const [x,z] of [[-.88,-2.1],[.88,-2.1],[-.88,2.1],[.88,2.1],[-.88,0]])k.box(iron(0x4a332a,{wear:1,rough:.8}),x,bed+.36,z,.05,.74,.05);for(const y of [.20,.50])k.box(wood(0x5d5040,.95),-.91,bed+y,0,.028,.15,L,{rx:.004})
  // Poles lengthwise, longer than the bed, and wings that lean on each other in front of them.
  const pole=(x:number,y:number,z:number,c:number,ry:number,l=3.6)=>k.in(x,y,z,()=>{for(let i=0;i<5;i++)k.rod(painted(i%2?c:0xb3ab98,{wear:.95,rough:.6}),[0,0,-l/2+l/5*i],[0,0,-l/2+l/5*(i+1)],.0505,.0505,low?7:12)},{ry,rx:-.018*(1+q())})
  for(let i=0;i<(low?9:15);i++){const row=i<6?0:i<11?1:2,j=row?row===1?i-6:i-11:i;pole(-.62+.112*j+.056*row+.02*q(),bed+.075+.093*row,.75+.5*(q()-.5),faded[Math.floor(q()*6)],(q()-.5)*.07)}
  k.in(.34,bed+.02,-.62,()=>{for(let i=0;i<5;i++)k.in(.085*i,0,.07*(q()-.5),()=>wing(k,[0,1,0,2,1][i],[faded[2],0x9c9482,faded[4],0x716049,faded[0]][i],1.42+.10*q(),i%2>0),{rz:-.10-.035*i,ry:PI/2+.06*(q()-.5)})})
  for(const [x,z,c] of [[-.45,-1.72,0x3f5a74],[.05,-1.80,0x8a4a36]])k.turn(painted(c,{wear:.95,rough:.5}),[[0,0],[.27,0],[.285,.03],[.285,.28],[.295,.30],[.285,.32],[.285,.58],[.295,.60],[.285,.62],[.285,.86],[.26,.88],[0,.87]],x,bed+.03,z,{n:low?14:22})
 },{ry:.10})
 // --- the hut
 {const {x,z}=hut,y=ground(x,z)-.05;k.in(x,y,z,()=>{
  const w=3.1,d=2.3,h=2.15,up=.62,rise=.46
  for(const s of [-1,1])for(const e of [-1,1])k.box(M('stone',0x6a6358,{wear:.8}),s*(w/2-.15),.12,e*(d/2-.15),.34,up-.26,.34)
  k.box(oak(0x4d4235),0,up-.10,0,w,.18,d)
  // Boards that somebody painted green once. The wide window looks at the ring.
  const green=(j:number)=>M('wood',[0x4a5448,0x434d43,0x525b4c,0x3f473d][j%4],{wear:.95})
  for(const s of [-1,1]){let u=-w/2;while(u<w/2-.02){const b=min(.15+.05*q(),w/2-u),m=u+b/2,top=h+up+rise*(1-Math.abs(m)/(w/2));k.box(green(Math.floor(q()*4)),m,(up+top)/2,s*d/2,b-.006,top-up,.024);u+=b}}
  {let u=-d/2;while(u<d/2-.02){const b=min(.15+.05*q(),d/2-u),m=u+b/2,open=Math.abs(m+.05)<.86;for(const s of [-1,1])if(s>0&&open){k.box(green(Math.floor(q()*4)),w/2,up+.46,m,.024,.92,b-.006);k.box(green(1),w/2,up+h-.14,m,.024,.28,b-.006)}else k.box(green(Math.floor(q()*4)),s*w/2,up+h/2,m,.024,h,b-.006);u+=b}}
  k.box(lit?M('glaze',0xd9a45c,{rough:.3,glow:1.5}):M('glaze',0x141816,{rough:.08,metal:.15}),w/2-.03,up+1.40,-.05,.012,.94,1.74);for(const v of [-.92,-.05,.82])k.box(oak(0xa39a86),w/2+.012,up+1.40,v,.04,1.0,.055);for(const v of [.92,1.40,1.88])k.box(oak(0xa39a86),w/2+.012,up+v,-.05,.04,.05,1.80)
  // Corrugated iron on top, rusty where the nails are, and a pipe that has been hot this morning.
  for(const s of [-1,1])k.skin(M('rust',0x7a5a48,{wear:.9}),low?26:60,3,(u,v)=>{const a=s*(w/2+.24)*v,e=(u-.5)*(d+.56);return [a,up+h+rise-(rise+.07)*v/(1)*(1+.0)*((w/2+.24)/(w/2))+.05+.014*sin(u*PI*2*22),e]},{t:.004,scale:[2,1]})
  k.rod(iron(0x2b2a28,{rough:.8,wear:.9}),[-.7,up+h+.1,-.5],[-.7,up+h+rise+.72,-.5],.055,.055,10);k.turn(iron(0x2b2a28,{rough:.8}),[[.02,.16],[.13,.06],[.13,.05],[.02,.10]],-.7,up+h+rise+.70,-.5,{n:12})
  // Two steps, a bench along the front, and a broom.
  for(let i=0;i<2;i++)k.box(oak(0x6c5b47,.9),-.2,.14+.22*i,d/2+.52-.24*i,.95,.05,.30);k.box(M('wood',0x3b423a,{wear:.9}),-.2,up+.96,d/2+.016,.78,1.86,.03)
  for(const v of [-.75,.62])k.box(oak(0x5a4c3c),w/2+.34,.22,v,.28,.42,.07);for(const e of [0,1])k.box(oak(0x7a6851,.9),w/2+.26+.16*e,.45,-.06,.14,.045,1.75)
  k.rod(oak(0x927653),[-.95,.04,d/2+.30],[-1.02,1.42,d/2+.05],.014);k.box(M('reed',0x5c4a30,{wear:.3}),-.95,.12,d/2+.31,.34,.20,.07)
 },{ry:.07})}
 // --- straw: round bales, two and one, under a sheet that the wind has had
 {const {x,z}=straw,y=ground(x,z)-.06,R=.74;k.in(x,y,z,()=>{
  const bale=(a:number,b:number,c:number,t:number)=>{k.turn(M('reed',[0xa08a58,0x927d4e,0xab9565][Math.floor(t*3)],{wear:.4,rough:1}),[[0,-.60],[R*.55,-.615],[R*.96,-.59],[R,-.50],[R*1.012,0],[R,.50],[R*.96,.59],[R*.55,.615],[0,.60]],a,b,c,{n:low?14:26,rx:PI/2,s:[1,1,.97]});if(!low)for(let i=0;i<14;i++){const e=q()*6.3,r=R*Math.sqrt(q());k.rod(M('reed',0xb09a64,{wear:.1}),[a+r*cos(e),b+r*sin(e),c+.60],[a+r*cos(e)+.10*(q()-.5),b+r*sin(e)-.12*q(),c+.68],.004,.003,3)}}
  for(let j=0;j<3;j++){const c=-1.32*j+.05*q();bale(0,R,c,q());bale(1.52,R*.985,c+.06,q());if(j!==0)bale(.76,R*2.72,c+.1,q());if(j===1)bale(3.02,R,c+.2,q())}
  const cover=M('canvas',0x55645a,{wear:.8,rough:.8});k.skin(cover,low?14:30,low?8:16,(u,v)=>{const a=(u-.5)*2,s=Math.abs(a)*2.05,top=R*3.74,x0=s<.72?.76+Math.sign(a)*s:.76+Math.sign(a)*(.72+(s-.72)*.52),drop=s<.72?R*(1-Math.sqrt(max(0,1-(s/(R*1.02))**2)))*.92:R*.86+(s-.72)*1.02,fold=.045*sin(v*17+a*4)*min(1,s)+.02*sin(v*41);return [x0+fold*Math.sign(a),top-drop+.03+.02*sin(v*9),-3.35+v*2.95+.05*sin(a*7)]},{t:.006,scale:[3,3]})
  for(const [a,b,c] of [[-.95,.62,-1.1],[2.45,.7,-2.1]] as const){k.rod(M('canvas',0x8f8a78,{wear:.4}),[a+.25*Math.sign(-a+1),b+.75,c],[a,b-.35,c],.008,.008,4);k.turn(M('soil',0x1c1b1a,{rough:.95}),[[.17,-.06],[.27,-.07],[.31,0],[.27,.07],[.17,.06]],a,b-.52,c,{n:14,rz:PI/2-.1})}
 },{ry:1.18})}
 void wet
}
