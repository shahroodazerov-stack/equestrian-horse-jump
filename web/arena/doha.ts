// Doha, Al Shaqab at the blue hour. The two shells and their pierced lining are
// in monuments.ts. Here is the gilded star lattice that closes the far end like
// the side of a lantern, and over the lip of the shells the towers of the bay (web/skyline/doha.ts).
import * as T from 'three'
import {group} from '../mesh'
import {plan as city} from '../skyline/doha'
import type {Making} from '../tribunes'
import type {P3} from './body'
import {fort} from './doha-fort'
import {begin} from './parts'
import type {Setting} from './places'
import {paint} from './surfaces'

const {sin,cos,PI,abs,round,max,sqrt}=Math
// The great window: half its width, its foot and its top at x, as in monuments.ts.
const wide=36.3,foot=8,top=(x:number)=>foot+27.4*(.8+.2*sqrt(max(0,1-abs(x)/wide))),front=-92.2
function lattice(m:Making){
 const {k,end}=begin(m,()=>1,83),{b}=k,low=m.low,G=paint('zinc',0xc79a55),D=paint('zinc',0x8d6b3c),S=paint('stone',0xdcc9a4)
 // Two squares turned against each other make a star. The points touch, and crosses are left between.
 const cell=4.538,n=round(2*wide/cell),bar=(p:P3,q:P3,t:number)=>b.bar(G,p,q,t,t*1.5,false)
 for(let i=0;i<n;i++)for(let j=0;j<7;j++){
  const x=-wide+(i+.5)*cell,y=foot+.3+(j+.5)*cell,R=cell/2;if(y+R*.4>top(x))continue
  const P=(a:number,r:number):P3=>[x+r*sin(a),Math.min(y+r*cos(a),top(x+r*sin(a))-.1),front];for(const t of [0,PI/4])for(let q=0;q<4;q++)bar(P(t+q*PI/2,R),P(t+(q+1)*PI/2,R),.2)
  if(!low){for(let q=0;q<8;q++){bar(P(q*PI/4+PI/8,R*.765),P(q*PI/4+PI/8,R*.42),.11);bar(P(q*PI/4+PI/8,R*.42),P(q*PI/4+PI*3/8,R*.42),.11)}}
  if(i&&!low)bar([x-R,y-R*.29,front],[x-R,y+R*.29,front],.12)
 }
 // The frame follows the shells, with a pointed arch over the middle.
 const e=low?16:36,at=(i:number,o=0):P3=>{const x=-wide+2*wide*i/e;return [x,top(x)+o,front+.1]};for(let i=0;i<e;i++){b.bar(S,at(i,.35),at(i+1,.35),1.5,1.1);b.bar(G,at(i,-.3),at(i+1,-.3),.5,.22)}
 for(const s of [-1,1]){b.slab(S,s*(wide+.3),(foot+top(wide))/2,front+.1,1.2,top(wide)-foot+.6,1.4,'b');b.slab(D,s*(wide-.45),(foot+top(wide))/2,front+.4,.24,top(wide)-foot,.3,'tb')}b.slab(S,0,foot,front+.3,2*wide+1.8,.9,1.9)
 for(const x of [-.5,-.25,.25,.5].map(t=>t*2*wide*.5))b.slab(D,x,(foot+top(x))/2,front-.35,.34,top(x)-foot,.5,'tb')
 const root=end();root.name='Star lattice';return root
}

export const doha:Setting={build:m=>{fort(group(m.sc),m.night,m.low);return lattice(m)},land:{city}}
