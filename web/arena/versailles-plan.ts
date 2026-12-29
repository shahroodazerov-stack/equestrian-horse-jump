// The Etoile Royale of Versailles in the summer of 2024, in metres of the ring: x to the right, -z towards the
// Grand Canal. The rows of trees and the walks are OpenStreetMap (ODbL), the stands, the pool, the screens and the
// tents were read from an aerial picture of that summer.
import {rand} from '../mesh'
import {height,placeOf} from '../estate'
import type {Plant} from '../groves'
import {lie,type Spot} from './real/ground'
import type {Walk} from './real/terrace'

const {abs,hypot,max,min,round,sin}=Math
// The survey leaves this box to us (`own` in tools/assets/places/sites.py).
export const box=[-125,-140,125,145] as const
export const half=38,near=60,far=-50
// The ring lies on a platform. At its end by the pool a wall of concrete blocks holds it.
export const edge=-53.5,lawn=-1.45
// The deck of the pool: from, to, and the water in it.
export const deck={x0:-23.7,x1:24.3,z0:-79.5,z1:-53.6,water:[-11.6,13.9,-73,-58] as const}
// Both screens: where the middle of the picture stands and which way it looks.
export const screens=[{x:-39.2,z:-80.6,yaw:.52},{x:37.6,z:-79.4,yaw:-.58}]
const rows=[
 [116.3,16.6,118.3,23.7,119.9,31,120.8,38.4,121.3,45.8,121.1,53.3,120.5,60.7,119.3,68.1,117.5,75.3,115.2,82.4],[-67.2,-58,-66.7,-140],[68.3,-50.4,68.4,-140],[119.6,-140,73,-75],[-106.8,-2.8,-103.6,-10.7,-96.7,-20.2,-85.2,-34.2,-76.8,-41.3],
 [54.3,-140,54.4,-40,65.2,-32.6,71.4,-27.5,77,-21.9,81.5,-16.8,85.1,-12.1,92.2,-.8,96,6.9,99.2,15.1,101.6,23.3,103.1,30.5,105.1,49.1,104.1,58.9,102.2,70.3,98.6,75.9],[-97.7,73.3,-99.6,66.1,-100.8,58.7,-101.4,51.3,-101,38.5,-97.4,22],
 [90.3,71.6,92,64.5,93.2,57.3,93.8,50,93.8,42.3,93.3,35.2,92.2,28.3,90.2,20.4,88.1,13.8,85.4,7.5,82.1,1,78.3,-5.2,74,-11.1,68.6,-17.2,58.5,-26.4],[-88.3,25.8,-90.6,35.9,-91.7,48.3,-90.4,61.5,-88.3,70.2],[89.5,-44.7,98.6,-35.4,106.7,-25.3,114.3,-13.2,119.5,-2.8],
 [-73.1,-140,-74,-67.5,-125,-137.3],[-125,-109.2,-84.3,-54.2],[78.9,-72.3,125,-133.8],[125,-104.6,92.6,-61.3],[95.8,-46.7,125,-86.2],[68.3,-50.4,80.3,-41.3,86.2,-35.9,92.1,-29.7,97.2,-23.6,102.2,-16.6,106.5,-9.5,110.3,-2.2],[49.4,137.3,41.4,141.5,31.6,145],[44.9,129,31.3,135.2],
 [81,90.5,77.1,97.8,72.4,104.6,68.2,109.2,60.5,116.1],[117.9,102.6,114.8,110.4,111,117.8,106.5,124.9,101.4,131.4,95.6,137.5,86.2,145],[94.1,93.4,88.9,103.3,85,108.9,76.8,118.3,67.3,126.9],[110.1,101.1,100.3,116.8,95.3,123.5,89.8,129.8,83.9,135.7,77.6,141.1],[-86.4,145,-91.2,140.8,-97,134.9,-106.2,123.6,-112.7,112.6],
 [-116.1,-6.6,-112.5,-14.2,-109,-19.9,-102.6,-28.7,-94.7,-38,-83.3,-48.9],[-117.2,70.5,-118.8,57.9,-118.8,44.7,-116.3,25.7,-114.5,16.6],[-68.7,-11.5,-73.1,-6.7,-81.9,7.6],[-91,3.5,-86.5,-4.3,-75.2,-19.4,-67.4,-26.6],[-53.3,-52.5,-55.2,-59.4,-54.3,-140],[-77.7,138.1,-89.8,126.9,-93.4,123,-97.2,117.4,-103,107.6],
 [-32.5,144.8,-43.3,140.1,-52.4,134.7],[-46,126.8,-31.9,134.5],[-68.9,123.2,-79.2,112.1,-86.6,101.3],[-76.6,97.6,-73.5,103,-68.5,108.8,-62.4,115]]
const circle=[-68.5,-36,-79.1,-26.5,-85.5,-18.8,-90.9,-11.1,-96.8,-.4,-101.4,10.5,-104.7,21.2,-107.4,37.7,-107.9,50.9,-106.7,63.7,-101.7,85.3,-94.4,100.6,-88.4,110.3,-77.9,123.2,-64,135.7,-49.1,145],other=[53.3,145,66.4,137,76.3,128.9,84.9,120,94.1,108,103.1,91.2,107.4,79.4,110.7,64.8,112,51.1,111.4,35.8,109.2,22.8,103.6,5.4,99,-4.3,91.3,-16.6,83.9,-25.7,74.3,-35.2]
// The way round the pool for the lorries of the show, from one side of the circle to the other.
const loop=[-68.5,-36,-60,-49,-50,-62,-41,-73,-33,-84,-26,-90,-14,-92.5,2,-93,16,-92,27,-88,34,-79,42,-66,52,-57,62,-48,74.3,-35.2]
const tracks:[number[],number][]=[[circle,6.4],[other,6.4],[loop,5.6],[[-125,-123.8,-71.3,-50.5,-68.5,-36],4.6],[[74.3,-35.2,72.1,-44.8,74.2,-49.5,125,-118.1],4.6],[[-58.7,-140,-59.8,-48.4,-68.5,-36],3.6],[[64.8,-42.6,62.2,-46,62.7,-140],3.6],
 // The yards behind the corners, and the ways the people come in by.
 [[-52,60,-55,72,-62,86,-72,104,-80,114],9],[[-44,64,-50,80,-46,98],7],[[46,62,52,74,60,86,58,100,70,124],8],[[44,64,46,84,44,104,30,112,0,113,-30,112,-46,104],6]]
const pairs=(a:readonly number[]):Spot[]=>Array.from({length:a.length>>1},(_,i)=>[a[2*i],a[2*i+1]])
const taken=[[-89,-37,-41,69],[41,-37,91,70],[-43,60,42,113],[-45,-90,46,-50],[-59,60,-37,100],[38,60,72,100],[-78,72,-54,100]]
const off=(p:readonly number[],x:number,z:number)=>{let d=1e9;for(let i=2;i<p.length;i+=2){const a=p[i-2],b=p[i-1],e=p[i]-a,f=p[i+1]-b,t=max(0,min(1,((x-a)*e+(z-b)*f)/(e*e+f*f)));d=min(d,hypot(x-a-t*e,z-b-t*f))}return d}
export function trees(){
 const r=rand(1682),list:(Omit<Plant,'y'>&{up?:number})[]=[],names=['lime0+','lime1+','maple1+']
 for(const row of rows){
  // Young limes, clipped once and left to grow since, no two of a height: round heads, six to ten metres high, yellow where the sun comes through.
  const p=pairs(row);let left=2*r();for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[c,d]=p[i],l=hypot(c-a,d-b);let s=left;for(;s<l;s+=5.6+.8*r()){
   const x=a+(c-a)*s/l+.5*(r()-.5),z=b+(d-b)*s/l+.5*(r()-.5);if(abs(x)>124||z<-139||z>144)continue
   if(taken.some(([q,w,e,t])=>x>q&&x<e&&z>w&&z<t)||tracks.some(([t,w])=>off(t,x,z)<w/2+1.2)||r()<.07)continue
   const far=z<-62||abs(x)>112,h=(far?6.9:6.0)+3.1*r(),q=r(),k=r(),n=k<.22?0:k<.70?1:2;list.push({kind:'olive',name:names[n],x,z,h:n===2?.93*h:h,w:h*(n===2?.36+.07*r():.46+.14*r()),yaw:r()*6.283,tint:1.02+.46*r(),dye:n===2?[1.12+.22*q,1.02+.07*q,.62-.12*q]:[1.02+.22*q,1.0+.07*q,.80-.20*q],up:0})}left=s-l}
 }
 // Three shrubs on the lawn before the water, never clipped.
 for(const [x,z,h] of [[-.6,-190,2.2],[2.4,-188,1.3],[10.6,-191,2.4]])list.push({kind:'olive',name:'maple1+',x,z,h:h*1.3,w:h*.86,yaw:x*2,tint:.9,up:-.34*h})
 // Behind the boards of the pool, at both ends of the dam and where the walk meets the way: young shrubs out of the pot, loose and none like the next (photograph 477).
 for(const [x,z,h,k] of [[.6,-119.5,2.6,1],[-22.7,-127,2.0,0],[-21.4,-126,1.4,1],[-18.9,-122,1.0,0],[17.0,-124,1.7,0],[20.6,-129,2.1,1],[18.6,-124.5,1.0,0],[26.8,-126.5,1.6,1],[-3.6,-143.5,1.35,0],[4.8,-143.6,1.4,0],[-5.2,-181,1.9,1],[5.9,-180,2.1,1],[-19.6,-178,.8,0]])
  list.push(k?{kind:'olive',name:'lime1+',x,z,h:h*1.28,w:h*.66,yaw:x*2+z,tint:.9+.2*r(),dye:[.52,.60,.62],up:-.30*h}:{kind:'scrub',name:'hazel0',x,z,h,w:h*.86,yaw:x*2+z,tint:.95+.2*r(),dye:[1.0,1.0,.82],up:0})
 return list
}
// ---- what lies behind the survey, 700 to 2,900 metres ahead: the long canal with the basin where its arms cross it, the basin at
// its far end, the green carpet between the groves and the garden front of the palace. OpenStreetMap (ODbL) has every edge
// and every row of trees; how high things stand was read from a telephoto taken over the ring in the summer of 2024.
// Behind 1,100 metres ours has only sky. So whatever is further than 760 is drawn nearer and smaller in one: from the ring it looks the same.
const EYE=[0,10,20] as const
export function seen(x:number,y:number,z:number):[number,number,number,number]{
 const a=x-EYE[0],c=z-EYE[2],d=hypot(a,c),g=d<760?d:760+330*(1-Math.exp(-(d-760)/820)),k=g/d
 return [EYE[0]+a*k,EYE[1]+(y-EYE[1])*k,EYE[2]+c*k,k]
}
const level=-6.6
const along=(z:number,l:readonly (readonly [number,number])[])=>{let i=1;while(i<l.length-1&&z<l[i][0])i++;const [a,p]=l[i-1],[b,q]=l[i];return p+(q-p)*max(0,min(1,(z-a)/(b-a)))}
const axis=(z:number)=>along(z,[[-632,5],[-1816,10.3],[-2300,11.9],[-2812,16]])
// From here to there the water has these two edges, and at the end of the piece the other two if they differ.
const reaches:readonly (readonly [number,number,number,number,number?,number?])[]=[[-553,-574,-73.5,82.5],[-574,-632,-73.7,82.8,-45.9,55.3],[-632,-700,-26,36],[-700,-1124,-25,37],[-1124,-1158,-53.6,67.9],[-1158,-1183,-80,94],[-1183,-1261,-466,604],[-1261,-1287,-80,94],[-1287,-1319,-53.3,68.4],[-1319,-1816,-22,40],[-1816,-1922,-47,69],[-1922,-1938,-20,42]]
const climb=(z:number)=>along(z,[[-700,-5.9],[-1950,-5.9],[-2020,-4],[-2131,-2.7],[-2460,8.9],[-2560,15.4],[-2640,21],[-2700,25.5],[-2900,26]])
export function canal(){
 const v:number[]=[],i:number[]=[]
 for(const [z0,z1,l,r] of reaches.slice(3)){const n=max(1,round((z0-z1)/45)),m=max(2,round((r-l)/60)),o=v.length/3
  for(let j=0;j<=n;j++)for(let k=0;k<=m;k++){const [x,y,z]=seen(l+(r-l)*k/m,level,z0+(z1-z0)*j/n);v.push(x,y,z);if(j&&k){const a=o+j*(m+1)+k;i.push(a-m-2,a-1,a,a-m-2,a,a-m-1)}}}
 return {v,i,free:[-150,162,-553] as [number,number,number],walls:[-54,65,-618,22] as [number,number,number,number]}
}
// The land beside and behind it: a kerb of stone, a lawn, the sanded walk, and then the floor of the woods.
// What is drawn nearer than it is gets the air of the way that it has lost.
const through=(q:readonly number[],z:number)=>{const h=1-Math.exp(-max(0,-z-900)*1.05e-4);return q.map((v,k)=>v*(1-h)+[.50,.60,.66][k]*h)}
export function park(){
 const p:number[]=[],c:number[]=[],i:number[]=[],stone=[.20,.19,.15],wet=[.050,.050,.036],grass=[.112,.160,.030],sand=[.135,.120,.060],gravel=[.50,.455,.36],wood=[.007,.009,.0045]
 const strip=(z0:number,z1:number,edges:(z:number)=>readonly (readonly [number,readonly number[]])[],step=45)=>{
  const n=max(1,round((z0-z1)/step))
  for(let j=0;j<n;j++){const a=z0+(z1-z0)*j/n,b=z0+(z1-z0)*(j+1)/n,A=edges(a),B=edges(b)
   for(let k=1;k<A.length;k++){const o=p.length/3,q=A[k][1];for(const [x,z] of [[A[k-1][0],a],[A[k][0],a],[B[k][0],b],[B[k-1][0],b]]){const [X,Y,Z]=seen(x,climb(z),z);p.push(X,Y,Z);c.push(...through(q,z))}i.push(o,o+1,o+2,o,o+2,o+3)}}
 }
 for(const [z0,z1,l,r,l1=l,r1=r] of reaches){
  const narrow=r-l<64,own=(s:1|-1)=>(z:number)=>{const t=(z-z0)/(z1-z0),e=s<0?l+(l1-l)*t:r+(r1-r)*t,w=z0>-600?[.45,24,24.6,60,200]:narrow?[.45,20.6,22.8,46,200]:[.45,5,8,40,200]
   const row:(readonly [number,readonly number[]])[]=[[e,stone],[e+s*w[0],stone],[e+s*w[1],grass],[e+s*w[2],sand],[e+s*w[3],wood],[e+s*w[4],wood],[s*760,wood]]
   return s<0?row.map((q,k)=>[row[row.length-1-k][0],k?row[row.length-k][1]:wood] as const):row}
  strip(z0,z1,own(-1));strip(z0,z1,own(1))
 }
 // The quay: a wall of old stone from the grass down into the water, dark where it is damp. Along both banks, across where the
 // canal grows wide or narrow, and at its end.
 const wall=(x0:number,z0:number,x1:number,z1:number)=>{const n=max(1,round(hypot(x1-x0,z1-z0)/45))
  for(let k=0;k<n;k++)for(const [q,h0,h1] of [[wet,0,.42],[stone,.42,1]] as const){const o=p.length/3;for(const [t,h] of [[k/n,h0],[(k+1)/n,h0],[(k+1)/n,h1],[k/n,h1]]){const x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,y=climb(z),[X,Y,Z]=seen(x,level-.05+(y-level+.05)*h,z);p.push(X,Y,Z);c.push(...q)}i.push(o,o+1,o+2,o,o+2,o+3)}}
 wall(-73.5,-552.4,-250,-552.4);wall(82.5,-552.4,262,-552.4)
 reaches.forEach(([z0,z1,l,r,l1=l,r1=r],k)=>{
  const e=k?reaches[k-1]:undefined,n=reaches[k+1];wall(l,z0,l1,z1);wall(r,z0,r1,z1)
  if(e&&z0<-600){const [,,a,b,a1=a,b1=b]=e;if(abs(a1-l)>.1)wall(a1,z0,l,z0);if(abs(b1-r)>.1)wall(b1,z0,r,z0)}
  if(!n)wall(l1,z1,r1,z1)})
 // What stood on the banks that summer: a white tent and a fence of printed cloth on the right, a dark float moored on the left, a
 // mast of lattice where the arms cross, laths along the water, and the marbles round the last basin.
 const face=(q:readonly (readonly [number,number,number])[],tone:readonly number[])=>{const o=p.length/3;for(const [x,y,z] of q){p.push(...seen(x,y,z).slice(0,3));c.push(...tone)}i.push(o,o+1,o+2);if(q.length>3)i.push(o,o+2,o+3)}
 const stand=(x0:number,z0:number,x1:number,z1:number,h:number,tone:readonly number[],y=climb(z0))=>face([[x0,y,z0],[x1,y,z1],[x1,y+h,z1],[x0,y+h,z0]],tone)
 const block=(x:number,z:number,w:number,d:number,h:number,tone:readonly number[],y=climb(z))=>{const a=x-w/2,b=x+w/2,n=z+d/2,f=z-d/2,dim=tone.map(v=>v*.62);stand(a,n,b,n,h,dim,y);stand(a,f,a,n,h,dim,y);stand(b,n,b,f,h,tone,y);face([[a,y+h,n],[b,y+h,n],[b,y+h,f],[a,y+h,f]],tone)}
 {const x=56,z=-730,y=climb(z),w=3.3,white=[1.05,1.06,1.03];block(x,z,2*w,2*w,2.5,white,y);const ring=(h:number,k:number)=>[[x-w*k,y+h,z+w*k],[x+w*k,y+h,z+w*k],[x+w*k,y+h,z-w*k],[x-w*k,y+h,z-w*k]] as [number,number,number][]
  for(const [a,b] of [[ring(2.4,1.08),ring(3.5,.52)],[ring(3.5,.52),ring(5.3,.04)]])for(let k=0;k<4;k++)face([a[k],a[(k+1)%4],b[(k+1)%4],b[k]],white.map(v=>v*[.74,1.1,1,.86][k]));stand(x-1.4,z+w+.1,x+1.2,z+w+.1,2.1,[.10,.11,.11],y)}
 {const tones=[[.07,.42,.48],[.66,.40,.68],[.85,.92,.96],[.05,.09,.22],[.26,.66,.73],[.07,.42,.48],[.86,.64,.88]];for(let k=0;k<16;k++){const a=k/16,b=(k+1)/16,q=tones[(k*5+(k>>2))%7];stand(34+22*a,-716-44*a,34+22*b,-716-44*b,2.7,q);const m=a+(b-a)*(.4+.6*((k*3)%4)/4),[e,f,g,h]=[34+22*a,-715.8-44*a,34+22*m,-715.8-44*m],u=tones[(k*3+2)%7],y=climb(-740);face(k%2?[[e,y+.2,f],[g,y+.2,h],[g,y+2.6,h]]:[[e,y+.2,f],[g,y+1.5,h],[e,y+2.6,f]],u)}}
 block(-35,-870,6,4,1.4,[.030,.034,.032]);block(-33.4,-868,1.6,1.6,2.2,[.05,.06,.05])
 {const x=58,z=-1230,y=climb(z),m=[.40,.42,.43];for(const e of [-.9,.9])stand(x+e-.10,z,x+e+.10,z,31,m,y);for(let k=0;k<16;k++){const a=k%2?-.9:.9,Y=y+k*1.94;face([[x-a,Y,z],[x+a,Y+1.8,z],[x+a,Y+2.02,z],[x-a,Y+.22,z]],m)}block(x-3,z+3,13,7,2.6,[.12,.13,.13],y)}
 for(const [a,b,e,f] of [[38.5,-634,38.8,-700],[-27.5,-655,-60,-690]])for(let k=0;k<150;k++)stand(a+(e-a)*k/150,b+(f-b)*k/150,a+(e-a)*(k+.42)/150,b+(f-b)*(k+.42)/150,.86+.12*((k*7)%5)/5,[.36,.29,.19])
 for(let k=-7;k<=7;k++)if(k){const x=axis(-2012)+k*16.8+(k>0?4.2:-4.2),z=-2014-abs(k);block(x,z,1.7,1.5,1.7,[1.15,1.12,1.02]);block(x,z,1.0,.8,2.6,[1.38,1.35,1.27],climb(z)+1.7);block(x+.2,z,.5,.5,.7,[1.35,1.32,1.24],climb(z)+4.3)}
 const open=(l:[number,readonly number[]][])=>(z:number)=>l.map(([x,q])=>[x+axis(z),q] as const)
 strip(-1938,-2020,open([[-740,wood],[-90,wood],[-70,gravel],[70,grass],[90,gravel],[740,wood]]));strip(-2020,-2131,open([[-740,wood],[-70,wood],[-34,grass],[34,gravel],[70,grass],[740,wood]]))
 strip(-2131,-2460,open([[-740,wood],[-27,wood],[-13.8,gravel],[13.8,grass],[27,gravel],[740,wood]]));strip(-2460,-2700,open([[-740,wood],[-60,grass],[-34,wood],[34,gravel],[60,wood],[740,grass]]))
 return {p,c,i}
}
// The woods beside the ring in the first days of August (photographs 99, 477, 766): olive more than green, and the chestnuts have burnt leaves by then, whole groups of
// them on the right, one here and there on the left. Between them stand limes that are still fresh, and hornbeams almost black.
export const greens=(x:number,z:number):readonly [number,number,number]=>{
 const q=sin(x*12.9898+z*78.233)*43758.5453,k=q-Math.floor(q),g=.5+.28*sin(x*.071+1.7)+.22*sin(z*.083-.6+x*.021),burnt=(x>0?.44:.20)*g,f=.86+.30*((k*7.3)%1)
 const c=k<burnt?[1.46,1.02,.60]:k<burnt+.18?[1.24,1.16,.66]:k>.84?[.78,.82,.72]:[1.12,1.02,.76];return [c[0]*f,c[1]*f,c[2]*f]}
export const gone=(x:number,z:number)=>z<-553&&abs(x-5)<152
// Limes and planes, clipped to a wall seventeen metres high where they face the water, and grown woods behind them. A clipped
// tree has leaves down to the grass, so its stem stands in the ground here.
export function avenue(){
 const r=rand(1668),list:(Omit<Plant,'y'>&{up?:number,on?:number})[]=[],names=['oak1+','oak2+','maple1+','oak1+']
 // No two are of one green: a chestnut that browns early, a lime still fresh, oaks almost black. The further woods lie in the haze of August.
 const tree=(x:number,z:number,h:number,sunk:number,w:number,tint=.58+.50*r(),haze=1+1.0*ease(900,1900,-z))=>{
  const q=r(),f=.52+.74*r(),own=(q<.05?[.86,.78,.42]:q<.44?[.80,.92,.44]:q<.74?[.66,.80,.50]:[.70,.76,.56]).map(v=>v*f) as [number,number,number]
  const g=climb(z),[X,Y,Z,k]=seen(x,g-sunk,z),p={kind:'olive' as const,name:names[Math.floor(4*r())],x:X,z:Z,h:h*k,w:h*w*k,yaw:6.283*r(),tint,away:min(5,haze/k),dye:own}
  list.push({...p,on:Y})}
 const row=(l:readonly number[],step:number,h:number,sunk:number,w=.46)=>{for(let q=2;q<l.length;q+=2){const a=l[q-2],b=l[q-1],e=l[q]-a,f=l[q+1]-b,n=hypot(e,f);for(let s=step*r();s<n;s+=step*(.9+.2*r()))if(r()>.025)tree(a+e*s/n+.8*(r()-.5),b+f*s/n+.8*(r()-.5),h*(.90+.14*r()+(r()<.12?.10+.08*r():0)),sunk,w*(.86+.28*r()))}}
 const fill=(x0:number,z0:number,x1:number,z1:number,n:number,h:number)=>{for(let q=0;q<n;q++)tree(x0+(x1-x0)*r(),z0+(z1-z0)*(q+r())/n,h*(.80+.32*r()+(r()<.10?.12:0)),1.5,.40+.20*r(),.62+.26*r())}
 for(const s of [-1,1]){const m=(...l:number[])=>l.map((v,q)=>q%2?v:s<0?v:10.6-v)
  // Before the arms cross.
  row(m(-51.3,-651,-50.2,-1099),6.4,21,3.2,.44);row(m(-62.7,-664,-61.2,-1088),7.4,29,3,.46);row(m(-132.4,-588.2,-99.6,-588.7,-63,-651),6.4,21,3.2,.44);row(m(-143.3,-598.6,-106.4,-600,-71,-663),6.8,30,3)
  const f=(a:number,b:number,c:number,d:number,n:number,h:number)=>fill(s<0?a:10.6-a,b,s<0?c:10.6-c,d,n,h)
  f(-76,-672,-145,-752,26,28);f(-68,-770,-102,-1085,44,31);row(m(-76,-1099,-76.4,-1131,-103,-1158),7,20,3)
  // Behind them, as far as the last basin.
  row(m(-102,-1283,-75.7,-1309,-76.3,-1341,-49.2,-1342,-45.8,-1777),6.6,21,3.2,.44);row(m(-58.5,-1356,-57.1,-1760),7,26,3);f(-66,-1360,-104,-1770,40,26.5)
  f(-72,-1800,-128,-2030,34,24);f(-40,-2062,-105,-2125,16,24)
  // Two and two between the marbles stand limes shorn to balls.
  for(let k=0;k<16;k++){const x=axis(-2030)+s*(25+8.4*k+(k%2?-.9:.9)+.8*(r()-.5));tree(x,-2034-.8*abs(k-2)-2*r(),8.4+1.0*r(),.4,.92+.10*r(),.95+.15*r())}
  // The tops of the great park behind them, wood after wood, each further into the haze.
  for(const [z,x0,x1,h] of [[-840,-118,-560,27],[-935,-112,-600,28],[-1045,-116,-640,29],[-1150,-130,-700,29],[-1310,-112,-740,30],[-1450,-112,-740,31],[-1620,-112,-740,31],[-1810,-136,-740,32]] as const)for(let x=x0;x>x1;x-=11.5+6*r()+.012*-x)tree(s<0?x:10.6-x,z+30*(r()-.5),h*(.80+.26*r()+(r()<.08?.14:0)),1.5,.44+.20*r(),.8+.3*r(),2.6)
  // The green carpet between its groves, and the woods below the terrace.
  row(m(-20.5,-2131,-19.5,-2465),9,19,1);f(-28,-2135,-120,-2460,50,20);f(-120,-2300,-300,-2560,40,19);f(-38,-2470,-190,-2650,26,17)
 }
 return list
}
const ease=(a:number,b:number,v:number)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
// How high the ground lies: level on the platform, a lawn below its end, and the lie of the park towards the woods.
export function rise(x:number,z:number){
 const d=z<edge&&abs(x)<43.4?99:max(abs(x)-44.5,edge+.4-z,0),park=lawn+(-lawn+.1)*ease(-44,34,z)-.006*max(0,-80-z),y=park*ease(0,z<-40?6:16,d),land=placeOf('versailles')
 const rim=min(x-box[0],box[2]-x,z-box[1],box[3]-z),w=1-ease(0,26,rim);return land&&w>0?y+(height(land,x,z)-y)*w-.02*w:y
}
export function ground(sc:Parameters<typeof lie>[0],rail:Walk,low:boolean){
 const n=low?120:240,L=rail.length,base=Array.from({length:n},(_,k)=>L*k/n),[x0,z0,x1,z1]=box,r=rand(91)
 const lines:Spot[][]=[-.35,1.6,3.42,3.58,5,7.5,10,14].map(d=>base.map((s):Spot=>rail.at(s,d))),last=lines[lines.length-1]
 const rim=base.map((s,k):Spot=>{const [x,z]=last[k],a=x/(half+14),b=(z-5)/(55+14),l=hypot(a,b),u=a/l,v=b/l,t=min(u>0?(x1-x)/u:u<0?(x0-x)/u:1e9,v>0?(z1-z)/v:v<0?(z0-z)/v:1e9);return [x+u*t,z+v*t]})
 for(const [x,z] of [[x0,z0],[x1,z0],[x1,z1],[x0,z1]]){let best=0,e=1e9;rim.forEach((p,k)=>{const q=hypot(p[0]-x,p[1]-z);if(q<e){e=q;best=k}});rim[best]=[x,z]}
 for(const u of low?[.15,.35,.6,.82]:[.07,.15,.24,.34,.45,.57,.70,.80,.90])lines.push(last.map((p,k):Spot=>[p[0]+(rim[k][0]-p[0])*u,p[1]+(rim[k][1]-p[1])*u]));lines.push(rim)
 const all=trees(),stroke=(c:CanvasRenderingContext2D,p:readonly number[],w:number)=>{c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();pairs(p).forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z));c.stroke()}
 return lie(sc,{lines,box:[...box],rise,low,name:'Ground of the Etoile Royale',tones:{grass:0x5b763a,dry:0x676c3b,gravel:0xc6bba5,paving:0x8d8a84,litter:0x8a6f4c},
  paint:c=>{
   for(const p of all){const q=p.w*1.5,g=c.createRadialGradient(p.x,p.z,q*.1,p.x,p.z,q);g.addColorStop(0,'rgba(0,190,0,.8)');g.addColorStop(1,'rgba(0,120,0,0)');c.fillStyle=g;c.fillRect(p.x-q,p.z-q,2*q,2*q)}
   // Ground nobody has sown again: under the scaffolding, along the fence of the builders, where the crane stood.
   c.fillStyle='rgba(0,200,0,.85)';for(const [a,b,d,e] of [[-88,-34,-42,66],[42,-34,88,67],[-42,62,38,108]])c.fillRect(a,b,d-a,e-b);c.fillStyle='rgba(0,150,0,.5)';for(let i=0;i<46;i++){const x=-60+120*r(),z=-52-34*r();c.beginPath();c.ellipse(x,z,1+4*r(),.5+1.6*r(),r()*3,0,7);c.fill()}
   c.fillStyle=c.strokeStyle='#f00';c.fillRect(-44.4,edge,88.8,122);c.fillRect(-58,58,100,8);for(const [t,w] of tracks)stroke(c,t,w)
   // Wheels have pressed two darker lines into the gravel, and grass creeps in from its edges.
   c.strokeStyle='rgba(150,60,40,.5)';for(const [t] of tracks.slice(0,3))stroke(c,t,.5)
   c.fillStyle='#f00';for(const [a,b,d,e] of [[-50,-96,-32,-76],[30,-94,49,-74],[-58,66,-40,100],[38,66,70,98],[30.2,60,35.8,114]])c.fillRect(a,b,d-a,e-b)
  },
  shade:c=>{
   for(const p of all){const q=p.w*2.1,g=c.createRadialGradient(p.x,p.z,0,p.x,p.z,q);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(.6,'rgba(0,0,0,.3)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(p.x-q,p.z-q,2*q,2*q)}
   c.fillStyle='rgba(0,0,0,.72)';for(const [a,b,d,e] of [[-86,-32,-48,66],[48,-32,86,67],[-36,68,34,104]])c.fillRect(a,b,d-a,e-b)
  }
 })
}
void round
