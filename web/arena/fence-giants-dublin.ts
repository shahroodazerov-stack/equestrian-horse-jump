// Dublin: a round tower and a high cross, dry granite that has stood in the rain. The ornament is
// our own: a rope of three that turns back on itself, and a horse that nobody has explained.
import {M,type P2,type P3} from './fences-craft'
import {cos,max,min,PI,sin,type Job} from './fences-parts'
import {dice,round_,sledge,spots,tuft} from './fence-giants-stone'
import {block,carve,join,rough,soft,without} from './fence-giants-carve'
const stones=[0x8c8a80,0x9b978b,0x7d7c74,0xa39e8f,0x868377,0x757268].map(c=>M('granite',c,{rough:.94,wear:.75})),lime=M('stone',0x6f6b60,{rough:1,wear:.8})
export function tower(j:Job){
 const {k,H}=j,cx=.892,y0=.093,top=H+.10,r=(y:number)=>.318-.064*((y-y0)/(top-y0))**.8;sledge(j,.46,1.260,.36)
 k.in(cx,0,0,()=>{
  // A door high over the ground, where a ladder was pulled up, and four windows to the four roads.
  round_(k,{r,y0,top,tones:stones,lime,holes:[[.25,y0+.62,y0+.90,.105],...[.25,1.82,3.39,4.96].map(a=>[a,top-.28,top-.10,.066] as const)]})
  // The cap: courses that draw in, one corner of it struck by lightning and set again in lime.
  const cap=H+.70-top,m=k.low?2:6;for(let i=0;i<m;i++){const a=i/m,b=(i+1)/m,R=(t:number)=>(.264)*(1-t)**.92+.012;k.turn(stones[(i*2+1)%6],[[R(a)-.006,top+cap*a+.002],[R(a)+.006,top+cap*a+.014],[R(b)+.006,top+cap*b-.006],[R(b)-.004,top+cap*b]],0,0,0,{n:k.low?10:20,ry:i*.4})}
  k.turn(stones[2],[[.24,top-.006],[.286,top+.004],[.290,top+.026],[.262,top+.040]],0,0,0,{n:22});k.ball(stones[4],0,top+cap,0,[.024,.030,.024],8)
  spots(k,i=>{const a=2.4*i,y=y0+.1+(top-y0-.15)*dice(i,2),q=r(y)+.016,s=sin(a),c=cos(a);return {p:[q*s,y,q*c],n:[s,.1,c]}},150,.021)
 });for(const [x,z,s] of [[.50,.30,.15],[.93,.34,.17],[.70,.36,.11],[.62,-.34,.17],[.95,-.33,.15]] as const)tuft(j,x,z,s)
 // The wall that once went round it reaches the upright.
 drystone(j,.262,.56,.62,.17)
}
// Stones laid without mortar: long ones, wedges, and a row on edge that keeps the sheep in.
function drystone({k}:Job,x0:number,x1:number,h:number,d:number){
 let y=.02,c=0;while(y<h-.04){const t=min(h-y,.085+.06*dice(c,x0*9));let x=x0-.02;let i=0;while(x<x1-.03){const w=min(x1-x,.11+.13*dice(c,i,x1));for(const e of k.low?[0]:[-1,1]){const g=dice(c,i,e+3);k.box(stones[(g*6)|0],x+w/2,y+t/2,e*d*.48+.02*(g-.5),w-.005,t-.006,k.low?d*2:d*.98,{b:.016,rz:.09*(g-.5),ry:.10*(dice(i,c,e)-.5)})}x+=w;i++}y+=t;c++}
 const n=Math.max(2,Math.round((x1-x0)/.062));for(let i=0;i<n;i++)k.box(stones[(dice(i,8)*6)|0],x0+(x1-x0)*(i+.5)/n,h+.055+.02*dice(i,5),0,.050,.15+.04*dice(i,6),d*1.75,{b:.014,rz:.16*(dice(i,7)-.6),ry:.08*(dice(i,4)-.5)})
}

export function cross(j:Job){
 const {k,H}=j,cx=.905,y0=.093,T=H+.68,cy=T-.47;sledge(j,.50,1.260,.36)
 // The base is a block that a farmer has sharpened his scythe on.
 const f=(x:number,y:number,z:number)=>{
  const X=x-cx,Y=y-y0,s=Y/(T-y0),n=rough(x*.9,y*.9,z*.9)*.0055,w=.168-.040*s,d=.104-.018*s;let v=block(X,Y-.15,z,.300-.16*max(0,Y-.06),.15,.265-.16*max(0,Y-.06),.030);v=join(v,block(X,Y-.335,z,.215,.050,.17,.025),.02);v=join(v,block(X,Y-(T-y0)/2,z,w,(T-y0)/2,d,.020),.03)
  v=join(v,block(X,y-cy,z,.330,.104,.072,.018),.012);const R=Math.hypot(X,y-cy),ring=max(Math.abs(R-.238)-.038,Math.abs(z)-.050);v=join(v,ring,.012)
  // The four hollows where arm and shaft meet.
  for(const a of [-1,1])for(const b of [-1,1])v=without(v,Math.hypot(X-a*.142,y-cy-b*.140)-.056,.015)
  // Sunk panels, framed by a roll.
  const face=Math.abs(z);v=without(v,block(X,Y-.86,face-d-.004,w-.034,.36,.016,.006),.006);v=without(v,block(X,Y-.17,face-.262,.205,.075,.022,.006),.006)
  return v+n
 }
 carve(k,stones[1],f,[cx-.36,y0-.01,-.31],[cx+.36,T+.03,.31],.023,{size:1,shade:(x,y,z)=>{const n=rough(x*.35+2,y*.22,z*.4),wet=soft(.5,.0,y)*.25+.13*soft(.2,.9,Math.abs(sin(x*31+z*23))*soft(1.6,.6,y));return (1-wet)*(.92+.13*n)*(f(x*1,y+.02,z+(z>0?.018:-.018))<.006?.80:1)}})
 if(!k.low)for(const s of [-1,1])k.in(cx,0,0,()=>{
  // The rope: three strands, one always over the other two. The rain has had them for longest at the top.
  const y1=y0+.53,y2=y0+1.19,n=66,at=(y:number)=>.104-.018*(y-y0)/(T-y0)-.011;for(const e of [0,1,2]){const q=(t:number):P3=>{const g=2*PI*(1.5*t+e/3),y=y1+(y2-y1)*t;return [.082*sin(g)*(1-.10*t),y,at(y)+.007*cos(2*g)]};let a=q(0);for(let i=1;i<=n;i++){const b=q(i/n);k.rod(stones[3],a,b,.0165,.0165,5);a=b}}
  // Bosses on the arms, a ring of beads round the middle one.
  const w=.068;for(const [x,y,r] of [[0,0,.052],[-.252,0,.036],[.252,.002,.036],[0,.252,.036],[0,-.245,.036]] as const){k.ball(stones[3],x,cy+y,w+(y||x?.0:.008)+(x?0:.016),[r,r,.026],12);const u=x||y?7:11;for(let i=0;i<u;i++){const g=i*2*PI/u+.2;if(dice(i,x*9+y*7)>.1)k.ball(stones[0],x+(r+.020)*cos(g),cy+y+(r+.020)*sin(g),w+(x?0:.018),[.0115,.0115,.011],6)}}
  // On the base a horse goes round and round.
  k.in(0,y0+.17,.234,()=>{const q=(p:readonly P2[],r:number)=>{for(let i=1;i<p.length;i++)k.rod(stones[3],[p[i-1][0],p[i-1][1],0],[p[i][0],p[i][1],0],r,r*.8,5)};k.ball(stones[3],0,.006,0,[.066,.026,.016],9);q([[.045,.012],[.082,.042],[.105,.030]],.012);q([[.040,-.004],[.070,-.022],[.060,-.048]],.007);q([[.030,-.006],[.038,-.030],[.020,-.050]],.007);q([[-.042,-.004],[-.070,-.024],[-.092,-.044]],.007);q([[-.036,-.006],[-.036,-.032],[-.054,-.050]],.007);q([[-.050,.014],[-.085,.030],[-.110,.018]],.006)})
 },{ry:s>0?0:PI})
 spots(k,i=>{const s=i%3?1:-1,u=dice(i,1),y=i%4?y0+.4+(T-y0-.45)*dice(i,2):cy+.12*(dice(i,2)-.5),x=i%4?cx+(u-.5)*.20:cx+(u-.5)*.60,z=i%4?.098-.018*(y-y0)/(T-y0):.072;return {p:[x,y,s*(z+.001)],n:[0,0,s]}},120,.017)
 for(const [x,z,s] of [[.58,.31,.16],[.97,.31,.13],[.93,-.33,.16],[.70,-.33,.14]] as const)tuft(j,x,z,s)
 drystone(j,.262,.60,.80,.16)
}
