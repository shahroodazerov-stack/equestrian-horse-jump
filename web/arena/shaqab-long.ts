// The far end of Al Shaqab: the long restaurant with its white front, and behind it the pavilion of bare concrete.
// Photographs 0845 (the front, the posts, the room behind them, by day), 0748 (its corner at night, with the wall of
// holes beside it and the pavilion in violet light from below), 0566 and 1133 (how much of it one sees from the ring).
import type {Body,P3} from './body'
import type {Stage} from './real/stage'
import {Glow} from './shaqab-roof'
import {guests} from './shaqab-house'
import type {Put} from './shaqab-signs'
import {paint} from './surfaces'

const {PI,sin,cos,min,hypot,exp,floor}=Math
const times=(c:P3,k:number):P3=>[c[0]*k,c[1]*k,c[2]*k]
// What stands along the back wall, from left to right: where it begins, and what it is made of.
type Bay={x:number,what:'plaster'|'panel'|'niches'|'gold'|'lattice'|'pass'}
const bays:readonly Bay[]=[{x:-19,what:'plaster'},{x:-10.4,what:'pass'},{x:-6.8,what:'panel'},{x:-2.6,what:'niches'},{x:3.4,what:'lattice'},{x:5.1,what:'gold'},{x:15.2,what:'lattice'},{x:17.0,what:'niches'},{x:22.8,what:'plaster'},{x:28.2,what:'pass'},{x:31.1,what:'panel'},{x:34.4,what:'plaster'},{x:37,what:'plaster'}]
const base:Record<Bay['what'],P3>={plaster:[.105,.058,.030],panel:[.150,.100,.060],niches:[.100,.052,.025],gold:[.130,.074,.034],lattice:[.050,.026,.012],pass:[.022,.015,.011]}
export function longhouse(s:Stage,b:Body,g:Glow,put:Put){
 const {low}=s,{r,guest}=guests(s,2207),x0=-19,x1=37,z0=-83,z1=-67.8,y=.75,top=5.25
 const rust=paint('steel',0x6b3524),front=paint('steel',0xc9c6c0),seam=paint('render',0x77756f),floor_=paint('timber',0x7d6c58),dark=paint('render',0x1c1a1b),sofa=paint('canvas',0x8b98a3),taupe=paint('canvas',0x75675a),oak=paint('timber',0x7a5236),plaster=paint('render',0xd9d2c6),steel=paint('zinc',0x9a9ea0),green=paint('fibre',0x2b4426),pot=paint('stone',0x8f8a80)
 b.slab(floor_,(x0+x1)/2,y/2,(z0+z1)/2,x1-x0,y,z1-z0,'b',[1,0,0]);b.slab(dark,(x0+x1)/2,y*.5,z1+.02,x1-x0,y*.96,.04)
 // The front: three metres of white sheet over the opening, in five lengths of different height. Every sheet has a joint.
 for(const [a,c,h] of [[x0,-15.8,7.75],[-15.8,-5.9,8.05],[-5.9,17.2,8.55],[17.2,28.6,8.2],[28.6,x1,7.85]] as const){
  const Z=z1-(h-7.75)*.10;b.slab(front,(a+c)/2,(top+h)/2,Z,c-a,h-top,.34);b.slab(front,(a+c)/2,h-.14,(z0+Z)/2,c-a,.12,Z-z0-.3,'b')
  const n=floor((c-a)/2.9)+1;if(!low)for(let i=1;i<n;i++)b.slab(seam,a+(c-a)*i/n,(top+h)/2,Z+.174,.022,h-top,.006,'kbtlr');b.slab(seam,(a+c)/2,h+.02,Z,c-a+.06,.05,.42)
 }
 b.slab(dark,(x0+x1)/2,top-.05,z1-.08,x1-x0,.10,.22)
 // The ceiling: dark boards, a line of light where it meets the wall, small lamps let into it.
 const spots:{x:number,k:number}[]=[];for(let x=x0+1.3;x<x1;x+=2.1+.9*r())spots.push({x,k:.6+.7*r()})
 {const n=low?1:4;for(let i=0;i<n;i++){const a=z1-.4+(z0-z1+.4)*i/n,c=z1-.4+(z0-z1+.4)*(i+1)/n,q=(t:number):P3=>times([.050,.030,.017],.35+1.1*t*t);g.quad([[x0,top,a],[x1,top,a],[x1,top,c],[x0,top,c]],[q(i/n),q(i/n),q((i+1)/n),q((i+1)/n)])}}
 if(!low)for(const o of spots)for(const z of [z0+.75,z1-3.2-2*r(),z1-8.4-1.5*r()])if(r()<.86)g.quad([[o.x-.07,top-.02,z-.07],[o.x+.07,top-.02,z-.07],[o.x+.07,top-.02,z+.07],[o.x-.07,top-.02,z+.07]],[times([2.6,1.7,.85],o.k)])
 // The back wall. Every corner of it gets what the lamps over it throw there, and what comes back from the floor.
 const Z=z0+.16,lit=(x:number,h:number,c:P3):P3=>{let e=.30+.16*(1-(h-y)/(top-y));for(const o of spots){const dx=x-o.x,dy=top-h+.12;if(Math.abs(dx)>3)continue;const d=hypot(dx,dy,.62);e+=o.k*5.2*(dy/d)**5*.62/(d*d*d)}return times(c,min(e,5))}
 for(const [k,{x:a,what}] of bays.entries()){
  const c=bays[k+1]?.x??x1;if(c<=a)continue
  const n=low?2:Math.ceil((c-a)/.42),m=low?3:9,col=base[what]
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const A=a+(c-a)*i/n,C=a+(c-a)*(i+1)/n,p=y+(top-y)*j/m,q=y+(top-y)*(j+1)/m;g.quad([[A,p,Z],[C,p,Z],[C,q,Z],[A,q,Z]],[lit(A,p,col),lit(C,p,col),lit(C,q,col),lit(A,q,col)])}
  if(what==='gold')g.quad([[a,top-.62,Z+.02],[c,top-.62,Z+.02],[c,top-.04,Z+.02],[a,top-.04,Z+.02]],[[.20,.105,.036],[.20,.105,.036],[1.15,.60,.17],[1.15,.60,.17]])
  // Niches with a round head, three in a row, each with a small lamp in its top and a dark vase in it.
  if(what==='niches'&&!low)for(let i=0;i<3;i++){const X=a+(c-a)*(i+.5)/3,w=.50,h0=y+.9,h1=y+2.75,e=9;for(let j=0;j<e;j++){const u=-1+2*j/e,v=-1+2*(j+1)/e,H=(t:number)=>h1+w*Math.sqrt(Math.max(0,1-t*t)),hot=(t:number):P3=>times([1.05,.56,.19],1-.55*t*t);g.quad([[X+u*w,h0,Z+.03],[X+v*w,h0,Z+.03],[X+v*w,H(v),Z+.03],[X+u*w,H(u),Z+.03]],[[.13,.07,.03],[.13,.07,.03],hot(v),hot(u)])}b.turn(dark,X,Z+.2,[[.10,h0],[.21,h0+.34],[.10,h0+.72],[.13,h0+.86]],7)}
  // A screen cut through in squares.
  if(what==='lattice'&&!low)for(let j=0;j<17;j++)for(let i=0;i<6;i++){if((i*5+j*3)%7===0)continue;const w=(c-a)/6,X=a+w*i,Y=y+.12+j*.262,q=lit(X,Y,[.30,.165,.06]);g.quad([[X+.05,Y,Z+.02],[X+w-.05,Y,Z+.02],[X+w-.05,Y+.17,Z+.02],[X+.05,Y+.17,Z+.02]],[q])}
  if(what==='panel'&&!low){
   // A pale hanging with a rose of rings on it.
   const X=(a+c)/2,Y=y+2.5,w=(c-a)*.36,cream:P3=[.225,.165,.105];for(let i=0;i<4;i++)for(let j=0;j<6;j++){const A=X-w+2*w*i/4,C=A+w/2,p=y+.85+3.4*j/6,q=p+3.4/6;g.quad([[A,p,Z+.02],[C,p,Z+.02],[C,q,Z+.02],[A,q,Z+.02]],[lit(A,p,cream),lit(C,p,cream),lit(C,q,cream),lit(A,q,cream)])}
   for(let e=0;e<9;e++){const o=e?.42:0,cx=X+o*sin(e*PI/4),cy=Y+o*cos(e*PI/4),R=e?.40:.88;for(let i=0;i<16;i++){const A=i*PI/8,C=(i+1)*PI/8,p=(t:number,q:number):P3=>[cx+q*sin(t),cy+q*cos(t),Z+.035];g.quad([p(A,R),p(C,R),p(C,R-.035),p(A,R-.035)],[[.085,.045,.022]])}}
  }
  if(what==='pass'&&!low){
   // The way to the kitchen: a door frame, a strip of cold light inside, someone in it.
   g.quad([[a+.7,y,Z+.02],[c-.9,y,Z+.02],[c-.9,y+2.5,Z+.02],[a+.7,y+2.5,Z+.02]],[[.055,.052,.045],[.10,.095,.085],[.16,.155,.14],[.07,.066,.06]]);b.slab(dark,a+.62,y+1.3,z0+.24,.12,2.6,.12);b.slab(dark,c-.84,y+1.3,z0+.24,.12,2.6,.12);guest(a+1.5,y,z0+.9,.2,.34,false)
  }
 }
 // A gate of light in the golden part: a round arch with a bright edge.
 if(!low){const X=10.2,w=1.15,h=y+2.5;for(const [R,q,o] of [[w,[1.9,1.1,.36],.05],[w-.09,[.055,.030,.016],.06]] as const){g.quad([[X-R,y,Z+o],[X+R,y,Z+o],[X+R,h,Z+o],[X-R,h,Z+o]],[q as unknown as P3]);for(let i=0;i<14;i++){const A=-PI/2+PI*i/14,C=-PI/2+PI*(i+1)/14;g.quad([[X,h,Z+o],[X+R*sin(A),h+R*cos(A),Z+o],[X+R*sin(C),h+R*cos(C),Z+o],[X,h,Z+o]],[q as unknown as P3])}}
  // What is written on the wall beside it, in letters of light.
  for(const X0 of [6.3,12.4])for(let j=0;j<3;j++){let u=X0+(j===1?.12:0);for(let i=0;i<5+j;i++){const w=.10+.22*r();g.quad([[u,y+2.05-.24*j,Z+.05],[u+w,y+2.05-.24*j,Z+.05],[u+w,y+2.17-.24*j,Z+.05],[u,y+2.17-.24*j,Z+.05]],[[1.25,.72,.22]]);u+=w+.06}}}
 // The end walls, brown and dim.
 for(const [X,e] of [[x0,1],[x1,-1]] as const)g.quad([[X+e*.05,y,z0],[X+e*.05,y,z1-6],[X+e*.05,top,z1-6],[X+e*.05,top,z0]],[[.05,.028,.015],[.03,.018,.011],[.045,.026,.015],[.12,.066,.03]])
 // Posts of rusty red steel, far apart: one under every step of the front, more of them further in.
 for(const x of [x0+.3,-5.9,17.2,28.6,x1-.3])b.slab(rust,x,(y+top)/2,z1-.55,.58,top-y,.58,'bt');if(!low)for(const x of [-12.6,-1.4,12.6,23.2,33])b.slab(rust,x,(y+top)/2,z1-8.2,.46,top-y,.46,'bt')
 // Before the tables steel posts with glass between them that one does not see, and in the middle a white round wall with an oak top.
 for(let x=x0;x<=x1+.01;x+=low?7:1.75)if(x<-3.4||x>13.4)b.slab(steel,x,y+.52,z1-.14,.045,1.04,.045);for(const [a,c] of [[x0,-3.4],[13.4,x1]] as const)b.bar(steel,[a,y+1.05,z1-.14],[c,y+1.05,z1-.14],.05,.05,false)
 {const n=low?8:22,p=(i:number):P3=>{const t=i/n*PI;return [5-8.4*cos(t),0,z1-3.4+3.05*sin(t)**.7]};for(let i=0;i<n;i++){const A=p(i),C=p(i+1);b.quad(plaster,[A[0],y,A[2]],[C[0],y,C[2]],[C[0],y+1.0,C[2]],[A[0],y+1.0,A[2]]);b.bar(oak,[A[0],y+1.04,A[2]],[C[0],y+1.04,C[2]],.34,.07,false)}}
 // Tables and chairs of every kind, sofas in the round part, plants in pots, jars. Nobody sits in line.
 const chair=(x:number,z:number,a:number,m:Parameters<Body['slab']>[0])=>{b.slab(m,x,y+.40,z,.52,.16,.52,'b');b.bar(m,[x+.25*sin(a),y+.42,z+.25*cos(a)],[x+.30*sin(a),y+.86,z+.30*cos(a)],.50,.07)}
 for(let x=x0+1.4;x<x1-1;x+=low?3.6:2.15)for(const z of [z1-1.5,z1-4.1,z1-6.6,z1-9.4,z1-12]){
  if(r()<.20)continue;const X=x+.9*(r()-.5),Z_=z+.8*(r()-.5),round_=X>-2.6&&X<12.4&&z>z1-5;if(round_&&z>z1-2)continue
  if(round_){b.slab(sofa,X,y+.22,Z_-.5,1.9,.40,.8,'b');b.slab(sofa,X,y+.60,Z_-.86,1.9,.44,.2,'b');b.turn(oak,X,Z_+.5,[[.36,y+.36],[.38,y+.40],[0,y+.40]],low?6:10)}
  else{b.turn(r()<.35?plaster:oak,X,Z_,[[.10,y],[.05,y+.68],[.46,y+.70],[.46,y+.74],[0,y+.74]],low?6:10)}
  for(let e=0,n=round_?2:2+floor(2.6*r());e<n;e++){const a=round_?(e?.35:-.4):r()+e*2*PI/n,px=round_?X+a*1.4:X+.72*sin(a),pz=round_?Z_-.45:Z_+.72*cos(a),far=(z1-z)/13;if(!round_&&!low)chair(px,pz,a,r()<.5?taupe:dark);if(r()<.66)guest(px,y,pz,round_?.6*(r()-.5):a+PI+.5*(r()-.5),.62-.30*far,true)}
 }
 for(let i=0;i<(low?14:44);i++){const q=r();guest(x0+1+(x1-x0-2)*r(),y,z1-1-13*q,(r()<.5?0:PI)+1.8*(r()-.5),.60-.30*q,false)}
 // Every plant is a tuft of narrow leaves on thin stems: they bow, and the oldest hang.
 const leafy=(x:number,z:number,h:number)=>{b.turn(pot,x,z,[[.17,y],[.25,y+.42],[.22,y+.46]],low?6:9);const n=low?9:30;for(let i=0;i<n;i++){const a=i*2.39996+.7*r(),old=i/n,l=h*(.92-.5*old+.2*r()),d=h*(.10+.62*old+.12*r()),w=h*(.022+.018*r()),sx=w*cos(a),sz=-w*sin(a),P=(t:number,k:number):P3=>[x+d*t*sin(a)+sx*k,y+.44+l*(1.9*t-(.9+.55*old)*t*t),z+d*t*cos(a)+sz*k];b.hue=[.6+.5*r(),.65+.45*r(),.6];for(const [u,v,p,q] of [[.08,.42,.25,1],[.42,.76,1,.85],[.76,1,.85,.06]])b.quad(green,P(u,-p),P(u,p),P(v,q),P(v,-q));b.hue=undefined}}
 for(const [x,z,h] of [[-17.2,-69.4,1.5],[-11.4,-70.1,1.1],[-8,-75,1.8],[-4.2,-69.2,.9],[13.9,-69.6,1.6],[15.6,-74.4,1.9],[20.6,-69,1.0],[26.3,-71.2,1.5],[31.8,-69.3,1.2],[35.3,-70,1.7]] as const)leafy(x,z,h)
 for(const [x,h,w] of [[-7.5,1.25,.27],[-6.7,.8,.33],[-3.9,.95,.25]] as const)b.turn(plaster,x,z1-.7,[[w*.45,y],[w,y+h*.42],[w*.42,y+h*.80],[w*.62,y+h]],low?7:12)
 // Small lamps with a shade on some of the tables.
 if(!low)for(let i=0;i<17;i++){const x=x0+2+(x1-x0-4)*(i+.6*r())/17,z=z1-1.6-9*r(),h=y+.98,k=.5+.6*r();if(x>-3&&x<13&&z>z1-3)continue;g.quad([[x-.10,h,z],[x+.10,h,z],[x+.075,h+.17,z],[x-.075,h+.17,z]],[times([1.5,.95,.45],k),times([1.5,.95,.45],k),times([.7,.40,.17],k),times([.7,.40,.17],k)])}
 put([[-.4,z1+.12],[10.6,z1+.12]],6.0,1.54,'letters',.62)
 // Beside it a wall of white concrete with holes in it, lamps at its foot, and the way in between the two.
 {const a=-30.4,c=-20.6,Zw=-70.4,h=5.6,n=low?7:18,m=low?4:10;b.slab(paint('concrete',0xb9b6af),(a+c)/2,h/2,Zw-.16,c-a,h,.30);for(let i=0;i<n;i++)for(let j=0;j<m;j++){const X=a+(c-a)*(i+.5+.34*(r()-.5))/n,Y=.3+(h-.5)*(j+.5+.3*(r()-.5))/m,q=.11+.10*r(),e=5+floor(2*r()),t0=r()*6;for(let k=0;k<e-2;k++){const p=(v:number):P3=>[X+q*1.25*cos(t0+v*2*PI/e),Y+q*1.05*sin(t0+v*2*PI/e),Zw+.005];g.quad([p(0),p(k+1),p(k+2),p(0)],[[.016,.012,.020]])}}
  for(let i=0;i<4;i++){const X=a+1.3+i*2.5;b.slab(dark,X,.10,Zw+.7,.24,.2,.24);g.quad([[X-.08,.205,Zw+.62],[X+.08,.205,Zw+.62],[X+.08,.205,Zw+.78],[X-.08,.205,Zw+.78]],[[1.6,1.5,1.3]])}}
 // On the other side the way in for guests: a lower house of dark glass with a white edge, someone at the desk.
 {const X=41.3,w=7.6,Zg=z1-.6;b.slab(front,X,5.05,Zg-4,w,1.15,9);g.quad([[X-w/2,.05,Zg-4],[X+w/2,.05,Zg-4],[X+w/2,4.5,Zg-4],[X-w/2,4.5,Zg-4]],[[.06,.045,.032],[.05,.036,.026],[.20,.14,.085],[.24,.17,.10]]);b.slab(paint('concrete',0x6c675f),X,.03,Zg-2,w,.06,5,'b')
  for(let i=0;i<=5;i++)b.slab(dark,X-w/2+w*i/5,2.25,Zg,.07,4.5,.12);for(const h of [2.45,4.46])b.slab(dark,X,h,Zg,w,.07,.10);b.slab(oak,X+1.2,.55,Zg-2.8,2.2,1.1,.6,'b');guest(X+.9,.06,Zg-3.3,0,.5,false);guest(X+1.9,.06,Zg-3.4,.3,.48,false);guest(X-1.8,.06,Zg-1.5,PI-.4,.55,false);put([[X-1.0,Zg+.52],[X+1.0,Zg+.52]],4.62,.86,'mark',.7)}
}
// ---- The pavilion of bare concrete beyond it: two decks that sweep up to the left on leaning posts, violet light from below
export function pavilion(b:Body,g:Glow,low:boolean){
 const raw=paint('concrete',0x8a867e),edge=paint('concrete',0xa39e95),rail=paint('steel',0x55585c),n=low?14:40,cut=low?1:4
 // Where it runs, how high the walk and the roof lie there, and how wide the roof is.
 const at=(t:number)=>{const a=-.45+1.75*t,far=Math.max(0,1-t/.46),q=far*far*(3-2*far);return {x:-30+99*sin(a),z:-86-34*(1-cos(a*1.15))-8*t,deck:5.6+1.2*sin(t*PI)+1.1*q,roof:9.5+1.2*sin(t*PI)+6.6*q,w:4.2+7.5*q,d:3.6+3.4*q}}
 const mast=low?5:9,feet=[...Array(mast)].map((_,i)=>(i+.35)/mast)
 const violet=(t:number,v:number,k:number):P3=>{let e=.045;for(const f of feet){const d=hypot((t-f)*175/3.6,(v+.12)*1.5);e+=exp(-d*d)}return [.60*e*k+.004,.045*e*k+.004,.82*e*k+.006]}
 for(let i=0;i<n;i++){
  const A=at(i/n),C=at((i+1)/n)
  for(const [h,w,thick] of [['deck','d',.75],['roof','w',.42]] as const){
   b.bar(edge,[A.x,A[h],A.z],[C.x,C[h],C.z],(A[w]+C[w])/2,thick,false)
   for(let j=0;j<cut;j++)for(const [v0,v1] of low?[[-1,1]] as const:[[-1,-.33],[-.33,.33],[.33,1]] as const){const p=(t:number,v:number):P3=>{const q=at(t),e=at(min(1,t+.01)),f=at(Math.max(0,t-.01)),l=hypot(e.x-f.x,e.z-f.z),nx=-(e.z-f.z)/l,nz=(e.x-f.x)/l;return [q.x+nx*v*q[w]*.49,q[h]-thick/2-.03,q.z+nz*v*q[w]*.49]},a=(i+j/cut)/n,c=(i+(j+1)/cut)/n,k=h==='roof'?.62:.85;g.quad([p(a,v0),p(c,v0),p(c,v1),p(a,v1)],[violet(a,v0,k),violet(c,v0,k),violet(c,v1,k),violet(a,v1,k)])}
  }
  b.bar(rail,[A.x,A.deck+1.4,A.z+A.d*.46],[C.x,C.deck+1.4,C.z+C.d*.46],.06,.05,false)
 }
 for(const f of feet){const p=at(f);b.bar(raw,[p.x+.9,0,p.z],[p.x,p.deck,p.z],1.0,.8,false);b.bar(raw,[p.x-.7,p.deck,p.z-p.d*.25],[p.x+.5,p.roof,p.z-p.w*.12],.5,.7,false)}
}
