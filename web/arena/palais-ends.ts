// The ends of the high blocks that the lap of honour rides past. The cloth was measured for
// another stand, so it closes the front half, and the rest is what the crew left when the
// doors opened: tubes, ply cheeks, a lamp on a hook, crates, the vest of the foreman.
import {blocks,canvas,edge,old,plank,ply,rake,tread,tube,up,type Block,type Side} from './palais-stands'
import {flight,opal,pool,shine} from './palais-boxes'
import type {P3} from './body'
import {membrane} from './joinery'
import {bin,lot,wire} from './lived'
import {words} from './parts'
import {paint} from './surfaces'

const {sin,cos,PI,abs,max,exp,round,floor}=Math
const share=[.47,.40,.60]
// White once, like the boards at the other blocks, and washed since.
const faded=[0xd8d6ce,0xcfcfca,0xdad7cd]
const grey=(g:number):P3=>[g,g*.985,g*.95]

function work(s:Side,o:Block,u:1|-1,way:number){
 const {k,a,d}=s,{b,low,print}=k,x=u>0?o.u1:o.u0,F=edge(o.first)-.02,L=(edge(o.last)-.86)-F,X=(q:number)=>x+u*q,S=(t:number)=>F+L*t,part=share[way],seed=way*7.3+x
 const high=(t:number,v:number):P3=>[X(.055),rake(S(t))-.386+v,S(t)],out:P3=[u,0,0],fields=round(-L*part/1.68)
 // Field by field, so that each has its own age. The last one is tied back.
 for(let i=0;i<fields;i++){const t0=part*i/fields,t1=part*(i+1)/fields,g=lot([seed,i,1]),lo=(q:number):P3=>[X(.06),.05+.03*sin(q*9+i),S(t0+(t1-t0)*(u<0?q:1-q))],hi=(q:number)=>high(t0+(t1-t0)*(u<0?q:1-q),1),end=i===fields-1
  canvas(b,g>.80?0x75796c:faded[way],end?q=>{const p=lo(q),e=u<0?q:1-q;return [p[0]+.05*e,p[1]+1.35*max(0,e-.3)**1.6,p[2]+.55*max(0,e-.25)]}:lo,hi,out,-L*part/fields,low,{seed:g,every:.84})
  // Where rain has run off the seam, and the line at which every lorry has rubbed.
  b.hue=[.62,.62,.60];const e=S(t1-.004),h=rake(e)+.45;b.quad(paint('canvas',faded[way]),...(u>0?[[X(.075),.1,e],[X(.075),.1,e-.07],[X(.075),h,e-.07],[X(.075),h,e]]:[[X(.075),.1,e-.07],[X(.075),.1,e],[X(.075),h,e],[X(.075),h,e-.07]]) as [P3,P3,P3,P3],[0,1,0]);b.hue=undefined}
 // Above the open part one length of cloth hangs from the rail to the treads.
 canvas(b,faded[(way+1)%3],q=>high(part+(1-part)*(u<0?q:1-q),-.30+.05*sin(q*14)),q=>high(part+(1-part)*(u<0?q:1-q),1.0),out,-L*(1-part),low,{every:1.68,seed:.4})
 // Inside: a sheet across the frame that takes the light of the lamp, and swept concrete.
 const z0=S(part)-.1,z1=S(1)+.15,mid=(z0+z1)/2,wide=z0-z1,back=X(-2.15),top=(z:number)=>rake(z)-.55,n=low?5:9,m=low?3:5,lampZ=mid+[.35,-.6,.1][way],lampY=[2.32,2.75,2.2][way],M=paint('canvas',0xbcb39c)
 const glow=(z:number,y:number)=>.40+1.75*exp(-(((z-lampZ)/1.7)**2)-(((y-lampY+.25)/1.35)**2)),wall=(i:number,j:number):P3=>{const z=z0-wide*i/n,h=top(z);return [back+.05*sin(i*2.1),h*j/m,z]}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const p=wall(i,j),q=wall(i+1,j),r=wall(i+1,j+1),v=wall(i,j+1),c=[p,q,r,v].map(e=>{const g=glow(e[2],e[1]);return [g*1.12,g,g*.84] as P3}),f=(A:P3,B:P3,C:P3,ca:P3,cb:P3,cc:P3)=>u>0?b.tri(M,A,B,C,[0,1,0],undefined,undefined,undefined,[ca,cb,cc]):b.tri(M,A,C,B,[0,1,0],undefined,undefined,undefined,[ca,cc,cb]);f(p,q,r,c[0],c[1],c[2]);f(p,r,v,c[0],c[2],c[3])}
 {const q:P3[]=[[back,.012,z0],[X(.3),.012,z0],[X(.3),.012,z1],[back,.012,z1]];if(u<0)q.reverse();b.hue=[1.0,.93,.80];b.quad(paint('render',0x8f8a7e),q[0],q[1],q[2],q[3],[0,0,1]);b.hue=undefined}
 // The lamp in its cage, on the hook where it hung for the last bolt.
 const at:P3=[X(-1.0),lampY,lampZ];wire(b,[at[0],top(lampZ),lampZ],[at[0],lampY+.12,lampZ],0,.010);wire(b,[at[0],top(lampZ)-.02,lampZ],[X(-.05),1.9,z1+.2],.45,.009);b.turn(paint('fibre',0xc8641e),at[0],lampZ,[[.02,lampY+.16],[.10,lampY+.10],[.12,lampY+.05]],low?6:9);const w=(p:P3):P3=>[p[0]*cos(a)+(p[2]-d)*sin(a),p[1],-p[0]*sin(a)+(p[2]-d)*cos(a)];opal(...w(at),.075,true)
 pool(s,[back+u*.05,lampY-.15,lampZ],[0,0,-2.0],[0,1.7,0],[.34,.25,.13]);pool(s,[at[0],.03,lampZ],[1.1,0,0],[0,0,-1.6],[.20,.145,.075])
 // Ply cheeks in the first fields: sawn for another hall, one upright, one on its side.
 const sheet=(z:number,y:number,w:number,h:number,g:number,lean:number,o=.075)=>{const P=(e:number,v:number,q=0):P3=>[X(o+q-lean*v),y+h*v,z-w*e];b.hue=grey(g);const q=[P(0,0),P(1,0),P(1,1),P(0,1)],r=[P(0,0,-.02),P(1,0,-.02),P(1,1,-.02),P(0,1,-.02)];u<0?b.quad(ply(),q[1],q[0],q[3],q[2],[0,1,0]):b.quad(ply(),q[0],q[1],q[2],q[3],[0,1,0]);u<0?b.quad(plank(),r[0],r[1],r[2],r[3],[0,1,0]):b.quad(plank(),r[1],r[0],r[3],r[2],[0,1,0]);b.hue=undefined}
 const text=(z:number,y:number,w:number,h:number,t:string,ink='#2a2a26',paper='#bfa679')=>{const f=print.face('stencil '+t,round(w*90),round(h*90),words(t,ink,paper,'700',.8)),q:[P3,P3,P3,P3]=[[X(.09),y,z],[X(.09),y,z-w],[X(.09),y+h,z-w],[X(.09),y+h,z]];if(u<0)print.quad(q[1],q[0],q[3],q[2],f);else print.quad(...q,f)}
 const c=(z:number,q:number)=>[X(-q),z] as const,box=(z:number,q:number,y:number,w:number,h:number,dd:number,yaw:number,col:number)=>{const [e,f]=c(z,q);flight(b,e,y,f,w,h,dd,PI/2+yaw,col)}
 // A vest or a jacket hung by its collar on the wedge of a tube.
 const coat=(z:number,y:number,col:number,stripes:boolean,l:number)=>{const P=(e:number,v:number):P3=>{const w=.20+.10*(1-v)-.09*max(0,v-.82)/.18;return [X(.10+.05*sin(e*7+v*3)*(1-v)+.03*sin(PI*e)),y-l*(1-v)+.05*abs(e-.5)*(v>.9?-1:0),z-(e-.5)*2*w+.03*sin(v*5)]};const q=u>0?P:(e:number,v:number)=>P(1-e,v);membrane(b,(_,v)=>stripes&&(abs(v-.24)<.07||abs(v-.48)<.07)?paint('canvas',0xe3e4d2):paint('canvas',col),q,low?4:9,low?8:14,true,'v');if(!low||!stripes)for(const f of [-1,1])b.pipe(paint('canvas',col),[[X(.11),y-.10,z+f*.20],[X(.13),y-.34,z+f*.29],[X(.10),y-.62,z+f*.27]],.055,low?4:7,.040)}
 if(way===0){
  sheet(z0-.05,.03,1.22,2.44,.98,0);text(z0-.18,1.62,.92,.34,'TRIBUNE B');sheet(z0-1.32,.03,2.44,1.22,.80,.03,.04)
  box(mid-.9,.85,0,1.15,.78,.72,.12,0x2b3236);box(mid-.86,.90,.79,.98,.52,.66,-.09,0x7a3a2c);box(z1+1.1,1.15,0,.86,1.24,.62,-.22,0x31424c);bin(b,X(-.55),0,z1+.45,0x35506a)
  coat(z0-1.66,2.02,0xd8601c,true,.72);coat(z0-3.05,1.86,0x2b3038,false,.66)
 }else if(way===1){
  sheet(z0-.02,.03,1.22,2.44,.74,.05);sheet(z0-1.0,.03,1.22,2.44,1.04,.11);sheet(z0-2.35,.03,1.22,1.6,.88,.02);text(z0-2.45,.95,.98,.26,'FRAGILE','#a8332a','#c2ad84')
  // Boards that were too many, on two trestles, and the drum of the cable.
  for(let i=0;i<(low?4:7);i++){b.hue=grey(.8+.3*lot([i,seed,2]));b.slab(plank(),X(-1.1+.03*sin(i*3)),.74+.045*i,mid-.7+.05*sin(i*5),.24+.02*(i%2),.04,2.6);b.hue=undefined}for(const q of [-.8,.8])b.bar(paint('timber',0x6f5636),[X(-1.35),0,mid-.7+q],[X(-1.0),.73,mid-.7+q],.05,.07),b.bar(paint('timber',0x6f5636),[X(-.8),0,mid-.7+q],[X(-1.1),.73,mid-.7+q],.05,.07)
  b.turn(paint('timber',0x8a6a44),X(-.7),z1+.9,[[.42,0],[.42,.04],[.16,.05],[.16,.42],[.42,.43],[.42,.47],[0,.471]],low?10:18);b.turn(paint('fibre',0x17191b),X(-.7),z1+.9,[[.30,.06],[.33,.24],[.30,.41]],low?10:18);coat(z0-3.75,1.95,0x3d4a34,false,.80)
 }else{
  sheet(z0-.05,.03,1.22,1.9,.90,0);box(mid-.3,1.0,0,1.2,.66,.66,.05,0x23282b);box(mid-.35,1.05,.67,.6,.4,.5,.3,0x9a8a3c);coat(z0-1.5,2.0,0xc9c42a,true,.70)
  // The ladder that everybody looked for on Thursday.
  const A=(e:number,v:number):P3=>[X(.10+.02*v),.02+3.1*v,z1+.75+.30*e+.55*v];for(const e of [-.5,.5])b.bar(paint('zinc',0xb4b9ba),A(e,0),A(e,1),.03,.07,false);for(let i=1;i<(low?8:11);i++)b.bar(paint('zinc',0xc3c7c6),A(-.5,i/(low?8:11)),A(.5,i/(low?8:11)),.025,.025,false)
 }
 // Red and white tape from tube to tube, at the height of a hand, gone slack.
 for(let i=0,q=low?8:16;i<q;i++){const f=(e:number):P3=>{const t=e/q;return [X(.10),1.12-.26*sin(PI*t)-.05*t,z0-.9-(wide-1.0)*t]},p=f(i),r=f(i+1),c=paint('fibre',i%2?0xc2332b:0xe9e6dc);b.leaf(c,p,r,[r[0],r[1]+.07,r[2]],[p[0],p[1]+.07,p[2]],[0,0,1])}
 // A wedge, two spare tubes and a bucket, where a foot finds them.
 for(let i=0;i<2;i++)b.pipe(i?tube():old(),[[X(.28+.07*i),.03,z0-.4-.5*i],[X(.24+.09*i),.03,z0-3.4]],.0242,low?4:6);if(floor(seed)%2)b.turn(paint('fibre',0x23262a),X(.35),z1+.5,[[.11,.01],[.15,.30],[.155,.31]],low?7:12)
}
// A small warm lamp in the half step of every second row, so that nobody falls who comes in late. Two are out.
function treads(s:Side){for(const [i,o] of blocks[s.side].entries())for(const x of o.aisles)for(let j=o.first+(i%2);j<o.last;j+=2){if(o.hole&&x+.6>o.hole.u0&&x-.6<o.hole.u1&&j>=o.hole.from-1&&j<=o.hole.to||lot([x,j,3])<.06)continue
 const y=tread(j)+up*.29,z=edge(j)-.42+.018,e=lot([x,j,4])<.5?-.30:.30,g=.8+.4*lot([x,j,5]);shine(s,[[x+e-.055,y-.014,z],[x+e+.055,y-.014,z],[x+e+.055,y+.014,z],[x+e-.055,y+.014,z]],[1.5*g,1.15*g,.66*g])}}
export function ends(s:Side){treads(s);let way=0;for(const [side,list] of Object.entries(blocks))for(const o of list)for(const [n,e] of o.ends.entries())if(e==='work'){if(+side===s.side)work(s,o,n?1:-1,way%3);way++}}
