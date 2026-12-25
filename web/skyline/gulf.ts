// Towers of a bay in the Gulf that did not want to look like the next one: a drum in a lattice under
// a dome, one with a waist, a sail, a pair that leans together, a pile of drawers, a pointed arch.
import {luck,part,Site,type Skin} from './kit'
import {eight,fringe,ring} from './roofs'
import type {Look} from './towers'

const {sin,cos,max,min,PI}=Math
type XZ=[number,number]
const disc=(r:number,n:number,turn=0,q=1):XZ[]=>Array.from({length:n},(_,i)=>{const t=-2*PI*i/n+PI/2+turn;return [r*cos(t),r*q*sin(t)]})
const skin=(o:Look,more:Partial<Skin>={}):Skin=>({form:3,wall:o.wall??0x6d7f86,trim:o.trim??0x8a9698,glass:o.glass??0x3f6170,shine:.28,storey:4,bay:1.6,wide:1.5,tall:3,sill:.5,reveal:.04,foot:8,plant:24,blinds:.3,aged:.1,use:0,lit:o.lit??.3,warm:3.7,power:1.05,seed:luck(o.seed,7),away:o.away??0,...more})
const beacon=(s:Site,y:number,u=0,w=0)=>s.lamp(u,y,w,0xff2a14,3.6,1,1.1)

export function lattice(s:Site,o:Look){
 const {W,H,low}=o,k=s.k,r=W/2,n=low?14:28,f=k.skin(skin(o,{form:1,wall:o.wall??0xa99a80,trim:0x8c7f68,glass:0x3a4d50,bay:1.5,wide:.86,tall:2.7,warm:3.0,lit:.42,plant:0,flood:[H*.70,70,.85,3.0]})),Y=H*.72
 s.round(0,0,[[r*.97,0],[r,H*.12],[r,Y],[r*.95,H*.775],[r*.82,H*.825],[r*.6,H*.87],[r*.32,H*.9],[r*.1,H*.915]],n,f,0xffffff,part.face);s.solid(disc(r*.94,8),0,H*.8,f)
 // The lattice stands a step in front of the glass. Close to, two runs of bars that cross.
 if(!low)for(let i=0;i<n;i+=2)for(const e of [-1,1]){let a=i*2*PI/n;for(let j=0;j<9;j++){const y0=Y*j/9,y1=Y*(j+1)/9,b=a+e*PI/n*1.5,q=r+.7;if(sin(a)>-.35)s.strut([q*cos(a),y0,q*sin(a)],[q*cos(b),y1,q*sin(b)],.42,f,0xb7a789);a=b}}
 for(const [y,q] of [[Y,1.03],[H*.36,1.03],[H*.775,.985]])s.round(0,0,[[r*q,y],[r*q,y+1.7]],n,f,0xffd7a0,part.lamp,.55);s.round(0,0,[[r*.1,H*.9],[r*.055,H*.93],[.5,H*.95],[.15,H]],6,f,0xcabf9f);beacon(s,H+1)
}
export function waisted(s:Site,o:Look){
 const {W,H,low}=o,k=s.k,n=low?14:26,N=low?9:18,f=k.skin(skin(o,{glass:o.glass??0x3f6876,shine:.34,plant:0})),R=(t:number)=>W/2*(1-.36*sin(PI*min(1,t*1.12))**1.25+.04*t);s.round(0,0,Array.from({length:N+1},(_,i):XZ=>[R(i/N),H*.965*i/N]),n,f,0xffffff,part.face);s.solid(disc(W*.38,8),0,H*.95,f)
 const M=low?0:12;for(let i=0;i<M;i++)for(const e of [-1,1])for(let j=0;j<N;j+=2){const a=i*2*PI/M+e*j*.22,b=a+e*.44,q=(t:number,a_:number):[number,number,number]=>[(R(t)+.5)*cos(a_),H*.965*t,(R(t)+.5)*sin(a_)];if(sin(a)>-.3)s.strut(q(j/N,a),q((j+2)/N,b),.6,f,0xc3cbca)}
 s.round(0,0,[[R(1)+.4,H*.955],[R(1)+.6,H*.985]],n,f,0x9fe4e0,part.lamp,.75);s.round(0,0,[[R(1)*.7,H*.96],[R(1)*.66,H]],n,f,0xaeb8b8);beacon(s,H+1.5)
}
// Seen from the ring it is one line from the left foot over the top and straight down the right edge.
export function sail(s:Site,o:Look){
 const {W,D,H,low}=o,k=s.k,N=low?10:24,f=k.skin(skin(o,{form:2,storey:4.2,tall:2.7,wall:0x9aa4a4,glass:o.glass??0x3a5a68,plant:0})),w=(t:number)=>W*max(.05,Math.sqrt(max(0,1-t*t*.985))),plan=(t:number):XZ[]=>{const x1=W/2,x0=x1-w(t),d=D/2*(1-.4*t);return [[x0,d*.3],[x0+(x1-x0)*.35,d*.92],[x1-1,d],[x1,d*.8],[x1,-d*.8],[x0,-d*.3]]}
 for(let i=0;i<N;i++)s.tube(plan(i/N),plan((i+1)/N),H*i/N,H*(i+1)/N,f);s.solid(ring(W*.42,D*.42),0,H*.8,f)
 // A spine of light runs up the straight edge, and the mast goes on alone.
 for(let i=0;i<(low?5:12);i++){const a=i/(low?5:12),b=a+(low?.13:.06);s.box(W/2-.2,W/2+.9,D*.34*(1-.4*a),D*.44*(1-.4*a),H*a,H*b,f,part.lamp,0xffdca8,.5)}for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N;s.strut([W/2-w(a),H*a,D*.15],[W/2-w(b),H*b,D*.15],.8,f,0xd4d8d2)}s.round(W/2-1,0,[[.9,H*.9],[.6,H*1.05],[.15,H*1.12]],6,f,0xc9cbc4);beacon(s,H*1.12+1,W/2-1)
}
export function leaning(s:Site,o:Look){
 const {W,D,H,low}=o,k=s.k,f=k.skin(skin(o,{glass:o.glass??0x48666c,wall:0x8d867a,trim:0xb7ad98,form:1,bay:2.2,wide:1.7,tall:2.9,plant:0})),a=W*.21;for(const e of [-1,1]){const lo=eight(a,D/2,1.6).map(([u,w]):XZ=>[u+e*W*.36,w]),hi=eight(a*.9,D*.44,1.6).map(([u,w]):XZ=>[u+e*W*.12,w]),h=e>0?H:H*.93;s.tube(lo,hi,0,h,f);s.solid(ring(a,D*.45).map(([u,w]):XZ=>[u+e*W*.24,w]),0,h,f);s.tube(hi,hi,h,h+3.2,f,part.lamp,0xffd9a4,.6)}
 for(const y of low?[.55]:[.32,.55,.78])s.box(-W*.24,W*.24,-D*.22,D*.3,H*y,H*y+(low?9:7),f);beacon(s,H+5,W*.12)
}
// Five drawers that somebody pushed in without looking.
export function drawers(s:Site,o:Look){
 const {W,D,H,low,seed}=o,k=s.k,f=k.skin(skin(o,{form:0,wall:o.wall??0xb9ae98,trim:0x8f8672,glass:0x30444c,storey:3.5,bay:3,wide:2.1,tall:1.9,reveal:.3,sill:.8,use:1,lit:.4,warm:3.1,plant:0,foot:0})),n=6;for(let i=0;i<n;i++){const off=(luck(seed,i)-.5)*W*.42,q=W*(.40+.05*luck(seed,i,2)),y0=H*i/n,y1=H*(i+1)/n-2.6;s.box(off-q,off+q,-D/2,D/2*(.86+.3*luck(seed,i,3)),y0,y1,f);s.box(off*.6-W*.27,off*.6+W*.27,-D*.36,D*.36,y1,y1+2.7,f,part.lamp,0xffcf94,i%2?.34:.5);if(!low)s.lump(off-q-.3,off+q+.3,-D/2,D/2*1.17,y1-.4,y1+.2,f,0xd1c7b2)}fringe(s,W*.6,D*.6,H-2,f,seed,true);beacon(s,H+8)
}
// Two shells that meet in a point, a slot of dark glass between them.
export function ogive(s:Site,o:Look){
 const {W,D,H,low}=o,k=s.k,N=low?8:18,f=k.skin(skin(o,{form:1,wall:o.wall??0x9e9079,trim:0x6e6555,glass:0x33474e,bay:1.9,wide:1.1,tall:2.8,warm:3.1,lit:.36,plant:0})),g=k.skin(skin(o,{lit:.6,plant:0,foot:0})),q=(t:number)=>W/2*max(.04,1-t**2.3),d=(t:number)=>D/2*(1-.45*t)
 for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N,y0=H*a,y1=H*b;for(const e of [-1,1]){const p=(t:number):XZ[]=>{const u0=e*W*.055*min(1,q(t)/(W*.12)),u1=e*q(t),r:XZ[]=[[u0,d(t)],[u0+(u1-u0)*.7,d(t)*.9],[u1,d(t)*.45],[u1,-d(t)*.45],[u0,-d(t)]];return e>0?r:r.reverse()};s.tube(p(a),p(b),y0,y1,f)}s.box(-W*.06,W*.06,-d(a)*.8,d(a)*.72,y0,y1,g)}
 s.solid(ring(W*.42,D*.42),0,H*.72,f);for(let i=0;i<N;i++)for(const e of [-1,1])s.strut([e*q(i/N),H*i/N,d(i/N)*.5],[e*q((i+1)/N),H*(i+1)/N,d((i+1)/N)*.5],.7,f,0xe0cfa8);s.round(0,0,[[1.1,H*.97],[.7,H*1.05],[.15,H*1.13]],6,f,0xd4c7a6);beacon(s,H*1.13+1)
}
