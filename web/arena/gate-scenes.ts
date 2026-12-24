// The first second of every ride. A set dresser asks of each place who was here an hour
// ago and what he left: at one gate a dog sleeps, at the next two people carry a wing
// away, at a third there is nobody at all and only the view. No two places that follow
// each other in the season share an idea, and a quarter of them stay almost empty.
// One line per arena in `scenes`. Metres from the middle of the gate, x to the right as
// one rides in, z out of the ring. The way itself, 2.9 m to each side, stays free, and
// so does all the ground that ring-plan.ts keeps for the horse.
import * as T from 'three'
import {stops} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {attend} from '../crowd'
import {dyes} from '../flora'
import {extra} from './clutter'
import {entryOf} from './entry'
import {Craft,M,painted,type P3} from './fences-craft'
import {jacket,lefts,rows,rug,sill,strong,things,tops,wood,type Mast,type Row,type Thing,type Top} from './gate-frame'
import {gateGround} from './ground-gate'
import {gatePosts} from './gate-posts'
import * as Q from './gate-things'
import {railed} from './ringside'
import {ageOf} from './wear'
import {identity} from './identity'
import {Print} from './parts'
import {planter,type G,type Size} from './planters'
import {Leaves} from './planters-leaves'
import {ringLot} from './planters-lot'
import {bales,cypresses,hedge,planted,rocks} from './ring-props'
const {PI,sin,cos,round}=Math
type Look='chalk'|'white'|'sheets'
type Stage={k:Craft,g:G,q:Row,site:number,paint:number[],
 set:(fn:(g:G)=>void,x:number,z:number,ry?:number,s?:number)=>void
 thing:(t:Thing,x:number,z:number,ry:number)=>void,top:(...t:Top[])=>void,left:(m:Mast,x?:number,z?:number)=>void
 // Over the rail of the lane, at z metres from the gate. Its height is that of the rail.
 rail:(z:number,fn:()=>void)=>void
 who:(x:number,z:number,yaw:number,who?:number,size?:number)=>void,sit:(x:number,y:number,z:number,yaw:number,who:number,size?:number)=>void
 list:(look:Look,x:number,z:number,ry:number,lean?:number)=>void,green:(size:Size,x:number,z:number,yaw?:number)=>void}
const boots=(k:Craft,x:number,z:number,ry:number,c=0x16110f,down=false)=>Q.wellies(k,x,z,c,ry,down)
// In the order of `stops`.
const scenes:((s:Stage)=>void)[]=[
 // Athens. An olive that was here first, and the dog of the man who waters it.
 s=>{s.set(Q.stem('olive'),4.95,2.25,.2);s.set(Q.dog(0xb48a55,0xeadfc8,false),4.98,.60,-.75);s.k.turn(M('clay',0xb5693f,{wear:.6}),[[.09,0],[.13,.06],[.125,.06],[.08,.015],[0,.015]],4.30,0,.70,{n:16})},
 // Aachen. Somebody has painted a wing before breakfast, and there it stays till it is dry.
 s=>{s.left('banner');s.set(Q.wetWing,4.55,.85,-.12);s.who(6.05,1.0,-1.5,28);s.who(6.95,.85,1.75,4)},
 // Calgary. The four-wheeler came for the poles and is in everybody's way.
 s=>{s.top('sign');s.set(Q.quad,4.75,1.35,PI-.10);s.who(3.45,.55,.6,28)},
 // Dublin. It has rained, it will rain, now it does not.
 s=>{wet(s,[[0x4a5238,1.02,false],[0x2c3a4c,.94,false],[0x5b4a34,1.05,false]],3.55,1.35);s.list('sheets',-3.30,-.30,.5);s.who(5.95,.75,PI-.2,8)},
 // Rome. A pine, its shade, and nothing else.
 s=>{s.set(Q.stem('pine'),4.75,1.9,.4);for(const z of [-1,1])s.set(cypresses([0,0,6.4],[z*1.3,.4,5.2]),z*7.6,3.7,0)},
 // Paris. The steward has brought his own seat.
 s=>{s.top('lantern');s.set(Q.crateSeat(),3.80,1.05,-.45);s.sit(3.80,0,1.05,PI-.35,0);s.rail(2.2,()=>jacket(s.k,s.q))},
 // Monaco. The press has its corner and its cases.
 s=>{s.left('pennon');s.who(3.62,.62,PI-.35,21);s.set(Q.camGear,4.35,1.05,.5);s.set(Q.crateSeat(0xd8cdb8),5.35,1.0,.6);s.sit(5.35,0,1.0,PI-.3,4)},
 // Doha. One sees half the ring through stars of stone, then all of it.
 s=>{s.set(Q.screenWall,3.35,.95)},
 // Geneva. The light crew left at four in the morning, their cases did not.
 s=>{s.set(Q.roadCases,4.45,1.10,-.30)},
 // London. Nobody has hung up the board. Somebody will.
 s=>{s.top('sign');s.list('chalk',4.35,.36,-.12,.24);s.who(5.95,1.05,-1.9,25);s.who(5.05,1.35,1.4,1);s.thing('boots',3.5,1.75,-.5)},
 // Hickstead. A barrow, a fork, and whoever had them went for tea.
 s=>{s.set(Q.workBarrow(0x3f6a45,'fork'),3.95,1.15,2.3);s.set(Q.broom(),3.02,.42,-.5);s.list('sheets',-3.25,-.25,.5);for(const e of [-1,1]){s.set(hedge(4.4,2.2,'plain'),e*7.3,3.9);s.set(hedge(3.2,1.7,'plain'),e*11.2,3.9)}},
 // Versailles. Stone, a chain and three hundred years of gravel.
 s=>{s.left('torch')},
 // Chantilly. A town of stable lads: somebody is always cleaning tack.
 s=>{s.top('lantern');s.set(Q.crateSeat(),3.75,.95,-.3);s.sit(3.75,0,.95,PI-.9,7,.96);s.thing('saddle',4.75,.85,-.55);s.rail(3.15,()=>rug(s.k,s.q,s.paint));s.set(extra.pail,4.12,1.42,.4);s.set(g=>{Q.wellies(g.k,0,0,0x3a2417,.2);Q.wellies(g.k,.18,.03,0x3a2417,-.1)},5.45,.55,.3)},
 // La Baule. Ices, cornets, and a queue later on.
 s=>{s.left('pennon');s.set(Q.stall('ices',0xf7f3e8,0x1f5fa8),5.35,1.25,-.42);s.who(5.05,.55,-.3,1);s.list('white',-3.35,-.25,.5)},
 // Hamburg. The last hose of the morning, still running.
 s=>{s.left('lamp');s.set(Q.tap([[-.55,.022,.05],[-1.25,.022,-.65],[-1.05,.022,-1.5],[-.35,.022,-2.15],[-.75,.022,-3.0],[-1.55,.022,-3.35]]),4.95,1.50,-.15);s.who(5.95,1.2,PI-.4,24)},
 // Stockholm. He has ridden already and changed on the spot.
 s=>{s.rail(1.9,()=>jacket(s.k,s.q));Q.helmet(s.k,2.86,1.24,3.0,.5);s.set(Q.kitBag(0x2b3a52,0xd8b24a),3.62,1.10,.55);boots(s.k,3.35,.62,.5);boots(s.k,3.60,.52,-1.1,0x16110f,true);s.list('chalk',6.30,1.50,-.75)},
 // St. Gallen. The same two on the same bench as last year.
 s=>{s.top('basket');s.set(Q.bench(0x9c7a52),4.75,.95,PI);s.sit(4.42,0,.93,PI+.05,18);s.sit(5.08,0,.93,PI-.12,19);s.green('wing',3.45,2.35,.3)},
 // Rotterdam. How one comes to a show here.
 s=>{s.top('pennants');s.set(({k})=>k.in(0,0,0,()=>Q.bicycle(0x1c1f22,0xb08a58)(s.g),{rx:-.15}),4.35,.52,.05);s.set(({k})=>k.in(0,0,0,()=>Q.bicycle(0x35603f,undefined)(s.g),{rx:-.17}),5.95,.62,PI+.08);s.list('sheets',7.25,.25,-.5)},
 // Falsterbo. Wind, a rope, somebody's bucket.
 s=>{s.set(Q.tipped(0x2d74a6),3.75,.95,.8)},
 // Wellington. The course designer is never far from his cart.
 s=>{s.set(Q.golfCart,4.85,1.30,2.25);s.sit(4.99,.33,1.50,PI-.45,2);s.list('white',-3.35,-.25,.5)},
 // Miami Beach. A towel keeps the chair.
 s=>{s.set(Q.shade(0xf2a7a0,0xfbf7ee),4.85,1.30,.15)},
 // New York. Yesterday's fences wait for the truck.
 s=>{s.left('lamp');s.top('bulbs');s.set(Q.poleStack(5),5.15,1.75,.06);s.set(Q.oldWings(3),7.6,.95,-.5);s.sit(4.55,.17,1.72,PI+.5,17);s.list('chalk',3.62,.42,-.35)},
 // Mexico City. Hibiscus, tamarind, rice milk.
 s=>{s.left('basket');s.top('paper');s.set(Q.stall('fruit',0xd1562c,0xf0c44a),5.25,1.25,-.36);s.who(5.0,.52,-.2,10)},
 // Rio. The shower is over, the capes drip.
 s=>{wet(s,[[0xe8c32c,1.0,true],[0x2f8a5e,.92,true],[0xe8c32c,.96,true]],3.5,1.5,true);s.list('sheets',-3.30,-.30,.5)},
 // Shanghai. Through the round door one sees one tree.
 s=>{s.left('lanterns');s.set(Q.moonWall,3.30,.90)},
 // Tokyo. The sand has been raked, the broom is back in its place.
 s=>{s.set(Q.broom(0xc9a878,0xb59a62),3.12,.34,-.2)},
 // Sydney. The best judge of a horse on this ground.
 s=>{s.set(Q.stem('gum'),4.95,2.2,.5);s.set(Q.dog(0x2a221d,0xa8673a,true,'up'),3.78,1.05,PI-.5);s.set(bales(2),5.0,.75,.15,.8)},
 // AlUla. A palm older than the road.
 s=>{s.set(Q.stem('palm'),4.75,1.9);s.set(rocks(0xb9643c,[0,0,.5,.42,.4],[.62,.2,.3,.22,.28]),5.4,.9)},
 // Saint-Tropez. A fish crate, a shade, no hurry.
 s=>{s.top('bough');s.set(Q.crateSeat(0x5f93a8),3.95,1.15,-.6);s.sit(3.95,0,1.15,PI-.55,2)},
 // Cascais. The board stands where it was put down.
 s=>{s.left('banner');s.list('white',3.95,.40,-.10,.26);s.who(5.6,.95,2.2,28);s.who(6.35,1.15,-1.7,13);s.thing('bucket',5.0,2.0,-.3)},
 // Vejer. The wall was here before the ring.
 s=>{s.set(Q.limeWall,3.30,.70)},
 // Barcelona. The best seats cost nothing.
 s=>{s.sit(4.35,.61,.15,PI+.1,9);s.sit(4.92,.61,.15,PI-.15,8);s.who(5.85,.72,PI-.1,1);s.thing('jars',5.3,2.05,-.4);s.list('sheets',7.35,.30,-.5)}
]
// Coats on a plank with pegs between two posts, the boots under them.
type Wet=[number,number,boolean]
function wet(s:Stage,coats:Wet[],x:number,z:number,line=false){
 const {k,q}=s,w=.62*coats.length,m=wood(q.wood)
 if(line){for(const e of [0,1])k.rod(m,[x-.15+e*(w+.4),0,z],[x-.15+e*(w+.4),2.05,z],.03,.026,8);Q.line(k,Q.rope,Q.curve([[x-.15,1.98,z],[x+w*.3,1.88,z],[x+w*.7,1.87,z],[x+w+.25,1.98,z]],5),.007,5)}
 else{for(const e of [0,1])k.box(m,x-.12+e*(w+.24),.98,z-.05,.09,1.96,.07,{b:.006});for(const y of [1.72,.30])k.box(m,x+w/2,y,z-.05,w+.34,.13,.03,{b:.005})}
 coats.forEach(([c,L,hood],i)=>Q.coat(k,x+.30+i*.62,(line?1.90-.02*sin(i*2):1.74)-.01*i,z+.03,c,L,.10*sin(i*3+s.site),hood))
 if(!line){boots(k,x+.34,z+.12,.2,0x2f4633);boots(k,x+.50,z+.14,-.1,0x2f4633);boots(k,x+1.40,z+.16,1.3,0x1c1d1f,true)}Q.umbrella(k,x+w+(line?.16:.02),z+.10,line?0x1b7a50:0x20262c,.10)
}
// The list of starters, in the words of the place. The names are written by hand and
// nobody can read them from a horse.
const titles:Record<number,string>={3:'Jumping order',9:'Running order',10:'Order of jumping',13:'Ordre de départ',15:'Startlista',17:'Startlijst',19:'Order of go',21:'Order of go',23:'Ordem de entrada',29:'Ordem de entrada',31:'Ordre de sortida'}
function starters(s:Stage,print:Print,look:Look,x:number,z:number,ry:number,lean:number){
 const {k,q,paint,site}=s,w=look==='sheets'?.62:look==='white'?.92:.74,h=look==='sheets'?.46:look==='white'?.70:1.0,y0=lean?.06:look==='sheets'?.98:look==='white'?.86:.76,o=wood(q.wood),P=(u:number,y:number,e:number):P3=>{const v=lean?y*cos(lean):y,b=(lean?-y*sin(lean):0)+e;return [x+u*cos(ry)+b*sin(ry),v,z-u*sin(ry)+b*cos(ry)]}
 k.in(x,0,z,()=>k.in(0,0,0,()=>{
  if(look==='chalk'){for(const e of [-1,1])k.box(o,e*(w/2+.03),y0+h/2,0,.055,h+.14,.05,{b:.006});for(const y of [y0-.04,y0+h+.04])k.box(painted(strong(paint),{wear:.8}),0,y,0,w+.12,.09,.06,{b:.008});k.box(o,0,y0+h/2,-.012,w,h,.03)}
  else if(look==='white'){k.box(M('zinc',0xc2c8ca,{metal:.6,rough:.4,wear:.5}),0,y0+h/2,-.004,w+.05,h+.05,.028,{b:.006});k.box(M('zinc',0xc2c8ca,{metal:.6,rough:.4}),0,y0-.03,.03,w*.6,.012,.06)}
  else k.box(o,0,y0+h/2,-.012,w+.10,h+.08,.022,{b:.004})
  if(!lean)for(const e of [-1,1]){if(look==='white')k.rod(M('zinc',0x9aa2a5,{metal:.6,rough:.4}),[e*.20,y0+h,-.02],[e*.44,0,.12],.013,.013,6);else{k.box(o,e*(w/2-.02),(y0+.05)/2,-.02,.055,y0+.12,.045,{b:.006});k.box(o,e*(w/2-.02),.03,-.02,.07,.06,.56)}}if(!lean&&look==='white')k.rod(M('zinc',0x9aa2a5,{metal:.6,rough:.4}),[0,y0+h,-.03],[0,0,-.52],.013,.013,6)
 },{rx:lean?-lean:0}),{ry})
 const W0=look==='white'?368:300,H0=look==='sheets'?224:look==='white'?280:400
 const f=print.face('order'+look,W0,H0,(c,W,H)=>{
  let a=site*31+7;const r=()=>(a=(a*16807)%2147483647)/2147483647,name=(x:number,y:number,e:number,g:number,ink:string,t:number)=>{c.strokeStyle=ink;c.lineWidth=t;c.beginPath();c.moveTo(x,y);while(x<e){const s=(5+6*r())*g;c.quadraticCurveTo(x+s*.4,y-(9*r()+1)*g,x+s,y+(4*r()-2)*g);x+=s+(r()<.18?6*g:0);c.moveTo(x,y)}c.stroke()}
  if(look==='sheets'){
   // Printed at the office, in plastic sleeves, one of them new since this morning.
   c.fillStyle='#8c7a5e';c.fillRect(0,0,W,H);for(const [i,[X,Y,t]] of ([[12,14,-.02],[156,10,.025]] as const).entries()){c.save();c.translate(X,Y);c.rotate(t);c.fillStyle='#f4f2ea';c.fillRect(0,0,132,194);c.fillStyle='#22262a';c.font='600 13px "Barlow Condensed",sans-serif';c.textAlign='left';c.fillText(titles[site]??'',10,20);c.fillStyle='rgba(30,34,38,.78)';for(let j=0;j<16;j++){c.fillRect(10,32+j*9.6,7,3.4);c.fillRect(22,32+j*9.6,34+34*r(),3.4);c.fillRect(96,32+j*9.6,14+10*r(),3.4)}if(i)name(64,150,118,.9,'#b0282c',2);c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=2;c.strokeRect(-3,-3,138,200);c.fillStyle='#b4b9bb';c.beginPath();c.arc(66,4,3.5,0,7);c.fill();c.restore()}
   return}
  const chalk=look==='chalk',ink=chalk?'#e9e5d8':'#27324a';c.fillStyle=chalk?'#2b3532':'#eceeea';c.fillRect(0,0,W,H)
  // Yesterday's list was wiped off with a sleeve.
  for(let i=0;i<26;i++){const x=W*r(),y=H*r(),s=30+70*r(),g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,chalk?'rgba(220,222,210,.10)':'rgba(80,96,130,.07)');g.addColorStop(1,'rgba(200,200,190,0)');c.save();c.translate(x,y);c.rotate(r()-.5);c.scale(s,s*.3);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
  c.fillStyle=ink;c.textBaseline='middle';c.textAlign='left';c.save();c.translate(18,24);c.rotate(-.012);c.font=`560 ${chalk?27:25}px Besley,Georgia,serif`;c.fillText(titles[site]??'',0,0,W*.8);c.restore()
  const n=chalk?11:8,d=(H-62)/n,gone=2+((r()*4)|0);for(let i=0;i<n;i++){const y=60+i*d+2*r(),e=150+110*r();c.fillStyle=ink;c.font='500 19px "Barlow Condensed",sans-serif';c.fillText(String(i+1),16,y);name(44,y,e,1.05,i===gone+3?(chalk?'#e6a49a':'#b0282c'):ink,chalk?2:2.2);if(i<gone){c.strokeStyle=ink;c.lineWidth=2.2;c.beginPath();c.moveTo(38,y+3*r());c.lineTo(e+6,y-3*r());c.stroke()}else if(i===gone+4){name(e+14,y-6,W-14,.8,chalk?'#e8cf7a':'#2f7a4a',1.8)}}
 })
 print.quad(P(-w/2,y0,.013),P(w/2,y0,.013),P(w/2,y0+h,.013),P(-w/2,y0+h,.013),f)
}
// Which places have something in flower beside the posts, and where: some on one side only.
export const potsAt=(site:number):[number,number][]=>[[],[[-3.95,2.5]],[[3.95,2.6]],[[-3.95,2.5]],[],[[-3.9,2.4],[4.15,2.6]],[],[],[],[[3.9,2.55]],[],[],[[-4.05,2.3]],[],[[-3.95,2.5],[3.75,2.6]],[],[],[[-4.1,2.2]],[],[[-3.95,2.5]],[[3.7,2.6]],[],[[-4.2,2.4]],[],[],[[4.1,2.3]],[],[],[[-3.95,2.5]],[],[],[[-3.95,2.4]]][site] as [number,number][]??[]
// Stone, setts or planks lie at the threshold where a paved way ends there. Elsewhere the
// ground of the lane simply goes over into the ground of the ring.
const paved=new Set([1,3,6,9,11,13,17,18,20,24,28,29])
export function frameGate(sc:T.Scene,c:Course,low:boolean){
 const lot=ringLot(sc);if(!lot)return
 const site=c.circuit?.site??0,q=rows[site]??rows[0],entry=entryOf(c),id=identity(site),k=new Craft(low,site+501,low?.35:.8),l=new Leaves(low,site+503,low?.4:.8),print=new Print(768,512),to=new T.Matrix4().makeTranslation(entry,0,60)
 const make=(k:Craft,l:Leaves):G=>({k,l,size:'wing',site,paint:id.paint,d:id.dyes.map(d=>[...dyes(d)]),r:k.r}),root=new T.Group();root.name='Gate boards';root.position.set(entry,0,60);sc.add(root)
 // Whatever is made about its own middle is set down with its leaves.
 const set:Stage['set']=(fn,x,z,ry=0,s=1)=>{const own=new Leaves(low,site*7+round(x*10),low?.4:.8);k.in(x,0,z,()=>fn(make(k,own)),{ry,s});l.take(own,new T.Matrix4().makeRotationY(ry).scale(new T.Vector3(s,s,s)).setPosition(x,0,z))}
 const art={print,city:stops[site].city,site},person=(x:number,y:number,z:number,yaw:number,o:object)=>attend(sc,new T.Vector3(entry+x,y,60+z),yaw,{phase:(x*1.7+z+site)%6.28,size:.96+.07*(((site*.37+x)%1+1)%1),...o})
 const stage:Stage={k,g:make(k,l),q,site,paint:id.paint,set,thing:(t,x,z,ry)=>set(g=>things[t](g,q),x,z,ry),top:(...t)=>set(g=>{for(const n of t)tops[n](g,q,art)},0,0),left:(m,x=-3.20,z=.02)=>set(g=>lefts[m](g,q),x,z,.42),
  rail:(z,fn)=>k.in(2.82,1.135,z,fn,{ry:-PI/2}),who:(x,z,yaw,who,size)=>person(x,0,z,yaw,{stand:true,...(who===undefined?{}:{who,dyed:who<16}),...(size?{size}:{})}),sit:(x,y,z,yaw,who,size)=>person(x,y,z,yaw,{who,dyed:true,...(size?{size}:{})}),
  list:(look,x,z,ry,lean=0)=>starters(stage,print,look,x,z,ry,lean),green:(size,x,z,yaw=0)=>set(planted(size),x,z,yaw)}
 if(c.circuit)gatePosts(k,site)
 if(paved.has(site)||!c.circuit)sill(k,site)
 // In an old ground a plank that split was wound with tape in April and is still there.
 if(ageOf(site)>.6){const h=railed(site)?.139:.099,d=railed(site)?.052:.093,tape=M('canvas',site%2?0x8f979a:0x2a2d30,{rough:.55,wear:.3}),x=(site%4<2?-1:1)*(4.0+site%5*.42);for(let i=0;i<3;i++)k.box(tape,x+i*.046,i%2?.696:.694,.103,.052,h+.003*(i%2),d+.003*(i%2),{rz:.05*(i-1),b:.002})}
 scenes[site]?.(stage)
 gateGround(sc,c,entry,k,low,paved.has(site))
 lot.craft.take(k,to);lot.leaves.take(l,to);print.into(root,'Gate boards')
 for(const [i,[x,z]] of potsAt(site).entries())planter(sc,site,{x:entry+x,z:60+z,yaw:PI/2*(x<0?1:-1)+.3*sin(site*3+i),size:'wing',seed:31+i+site%3,low})
}
