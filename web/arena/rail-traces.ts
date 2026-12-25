// What a week of horses leaves on a rail: a lead rope that somebody tied on and forgot, a
// hose along the foot, hay in a corner, a shoe against a board, grass where no mower comes.
// One line per arena: what, on which side, and where along it. Most of the rail stays clean.
import {stops} from '../../content/circuit'
import {arc,M,painted,type P3} from './fences-craft'
import {potsOf} from './rail-table'
import {limb,slab,stick,tuft,type Run} from './rail-parts'
const {PI,sin,cos}=Math
// The sand of the ring as it looks once it is dry.
const lie:Record<number,number>={5:0xcdbb98,6:0xd6c6a2,7:0xd4bd90,8:0xb9ab94}
type What='halter'|'hose'|'hay'|'shoe'|'towel'|'tape'|'pail'|'glove'
type Left=[what:What,side:number,x:number]
const left:readonly Left[][]=[
 [['hose',3,-22]],[['halter',2,37.4],['shoe',1,14]],[['halter',2,26.0],['hay',1,-57]],[['towel',2,38.2]],[['pail',2,40.8],['hay',0,-41]],
 [['glove',2,19.1]],[['hose',2,8]],[],[['tape',2,37.9],['shoe',0,12]],[['halter',3,44]],
 [['tape',2,36.5],['halter',2,24.9],['hay',2,43.2],['shoe',3,31]],[],[['hose',1,-31]],[['towel',2,39.6]],[['hay',0,42],['pail',2,24.6]],
 [['shoe',0,-9]],[['halter',2,38.9]],[['tape',2,25.4],['hose',2,12]],[['halter',2,36.0]],[['hose',2,39]],
 [],[['halter',2,41.6]],[['hay',2,43.1],['shoe',1,8]],[['towel',2,24.0]],[],
 [],[['hay',2,26.0],['halter',2,40.4],['tape',2,24.6]],[['hay',2,42.6]],[['pail',2,41.3]],[['shoe',3,-12],['hose',2,18]],
 [['halter',2,24.2],['hay',0,40]],[['glove',2,39.8]]
]
// Where a hand would tie something on.
const tops=(r:Run)=>r.row.bars.reduce((a,b)=>b[0]>a[0]?b:a)
// Pots of the place where a board would hang: bought in three years, none in line.
function row(r:Run){
 const {k,site,side,low}=r
 for(const [s,from,to] of potsOf(site))if(s===side)for(let x=from+.4;x<to;x+=(low?2.2:1.15)+.85*r.r()){
  r.at(x);const h=.36+.16*r.r(),R=.20+.07*r.r(),z=-2.95+.12*(r.r()-.5),n=low?5:9,g=.26+.12*r.r(),c=[0xb5663f,0xc27a4e,0xa85a3a][(r.r()*3)|0]
  k.turn(M('clay',c,{wear:.8,rough:.9}),[[R*.66,0],[R*.72,.02],[R*.94,h*.86],[R*1.06,h*.88],[R*1.06,h],[R*.9,h],[0,h-.03]],x,0,z,{n});if(r.r()<.93)k.ball(M('hedge',[0x4a6630,0x5c7638,0x3c5a2e][(r.r()*3)|0],{rough:.8,wear:0}),x,h+g*.72,z,[g*(.9+.2*r.r()),g*(.85+.3*r.r()),g],low?4:7)
 }
}
export function traces(r:Run){
 row(r)
 const {k,site,side,low}=r,[top,thick]=tops(r),front=-.088,H=top+thick/2,grass=!stops[site]?.sand&&site!==0
 if(low)return
 for(const [what,s,x] of left[site]??[]){
  if(s!==side||x<r.a+.2||x>r.b-.2)continue
  r.at(x)
  if(what==='halter'){// A quick-release knot, one loop out, the clip nearly on the ground.
   const m=M('canvas',[0x3f5f8c,0x7a2f35,0x2d5a45,0x8a6b3d][site%4],{rough:.95,wear:.4}),z=front+.018
   for(let i=0;i<3;i++)limb(k,m,arc(0,0,thick/2+.020,.075,0,2*PI,9).map(([a,b])=>[x+.018*i,top+a,-.135+b] as P3),.0095,5)
   limb(k,m,[[x+.02,top-.03,z],[x+.05,top-.16,z+.008],[x+.02,top-.24,z],[x-.03,top-.15,z+.008],[x+.01,top-.03,z]],.0095,6);limb(k,m,[[x,top-.03,z],[x-.03,.62,z+.01],[x-.015,.30,z+.006],[x-.05,.16,z+.012]],.0095,6);slab(k,M('brass',0xa88848,{metal:.8,rough:.4}),x-.055,.13,z+.012,.016,.07,.012,'')
  }else if(what==='hose'){
   const m=M('glaze',site%2?0x3a6b4a:0x4c5a60,{rough:.55,wear:.6}),n=30,p:P3[]=Array.from({length:n+1},(_,i)=>{const t=i/n;return [x-8.5*t,.020,-.02-.035*(1+sin(t*17))-.05*t*sin(t*5)] as P3}).map(([a,b,c])=>[a,b,Math.min(-.062,c-.05)] as P3);limb(k,m,p,.013,6)
  }else if(what==='hay'){
   for(let i=0;i<70;i++){const a=r.r()*PI*2,l=.05+.12*r.r(),u=x+(r.r()+r.r()-1)*.42,z=-.085-.10*r.r(),y=.012+.07*r.r()*r.r();stick(k,M('reed',[0xc9b368,0xb39a52,0xd8c78a][i%3],{rough:1,wear:0}),[u,y,z],[u+l*cos(a),y+.02*r.r(),Math.min(-.06,z+l*.4*sin(a))],.0028,3)}
  }else if(what==='shoe'){// Two arcs where one kicked out: rubber, and the paint gone under it.
   for(const [dx,y,t] of [[0,.46,.3],[.21,.39,-.5]] as const)k.in(x+dx,y,-.066,()=>limb(k,M('rust',0x2a241f,{rough:.9}),arc(0,0,.055,.062,-.4,PI+.4,9).map(([a,b])=>[a,b,0] as P3),.0045,4),{rz:t})
  }else if(what==='towel'){
   const m=M('canvas',site===3?0xd9d5c8:0xc8d3d6,{rough:1,wear:.3});for(const s_ of [1,-1])k.skin(m,8,5,(u,v)=>[x+(u-.5)*(.44+.03*v)*s_,H+.012-(s_>0?.36:.24)*v-.012*sin(u*9)*v,(s_>0?Math.min(-.060,-.082+.010*sin(u*15+1)*v):-.21-.02*v)] as P3,{t:.008});slab(k,m,x,H+.012,-.145,.44,.010,.14,'b')
  }else if(what==='tape'){
   const m=M('canvas',site%2?0x8f979a:0x2a2d30,{rough:.55,wear:.3});for(let i=0;i<4;i++)limb(k,m,arc(0,0,thick/2+.012,.062,PI/4,PI*2.25,4).map(([a,b])=>[x+i*.040,top+a,-.125+b] as P3),.018,4)
  }else if(what==='pail'){
   const m=site===4?painted(0x5d3a30,{wear:.8}):M('zinc',0xaeb7ba,{metal:.7,rough:.42,wear:.8});k.turn(m,[[.112,0],[.115,.012],[.147,.28],[.155,.286],[.143,.29],[.108,.03],[0,.03]],x,0,-.44,{n:18});limb(k,m,arc(0,0,.15,.13,PI*.08,PI*.92,10).map(([a,b])=>[x+a,.275+b*.3,-.44+b] as P3),.004,4)
  }else if(what==='glove'){
   const m=M('canvas',0x23262b,{rough:.8,wear:.2});for(let j=0;j<2;j++)k.skin(m,6,4,(u,v)=>[x+j*.05+(u-.5)*(.085+.02*sin(v*PI)),H+.010+.006*j-(v>.45?(v-.45)*.24:0),v>.45?Math.min(-.060,-.082):-.15+.07*v/.45] as P3,{t:.012})
  }
 }
 // What the hooves throw comes to rest at the foot, more in some bays than in others.
 if(stops[site]?.sand)for(let x=r.a+2*r.r();x<r.b-1.2;x+=1.2+4.6*r.r()){
  const w=.7+2.2*r.r(),e=Math.min(x+w,r.b),n=4,h=.028+.045*r.r(),pos:number[]=[],nor:number[]=[],idx:number[]=[];r.at(x)
  for(let i=0;i<=n;i++){const t=i/n,u=x+(e-x)*t,q=sin(PI*t)*(.75+.5*r.r()),b=-.066;pos.push(u,-.004,b,u,h*q,b-.045,u,h*q*.55,b-.13,u,-.004,b-.13-.18*q);nor.push(0,.8,.6,0,1,.1,0,1,-.2,0,1,-.1);if(i)for(let j=0;j<3;j++){const o=4*i+j;idx.push(o-4,o,o+1,o-4,o+1,o-3)}}
  k.raw(M('soil',lie[site]??0xc9b48c,{rough:1,wear:0}),pos,nor,idx);x+=w*.6
 }
 // Along turf the mower keeps a hand's breadth away, and forgets a post altogether.
 if(grass){const g=[0x5f7a35,0x6d8440,0x8a8a4c].map(c=>M('moss',c,{rough:1,wear:0})),L=r.b-r.a,n=Math.round(L*(r.age>.8?1.5:.75));for(let i=0;i<n;i++){const x=r.a+L*r.r(),near=r.at(x),old=r.r();tuft(k,g[(r.r()*3)|0],x,-.10-.09*r.r(),.22+.35*old,(.07+.10*old*old)*(.7+r.age*.7),near?26:9,r.r)}}
}
