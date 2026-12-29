// What hangs from the front of a stand: the flags of the nations that ride, the long bent rows of
// loudspeakers, a cage for two men with a camera, lines of small pennants. All in the metres of the work.
import {drawn,flag} from '../../flags'
import type {P3} from '../body'
import {lot} from '../lived'
import {P,type Work} from '../parts'
import {paint} from '../surfaces'
const {sin,cos,PI,round,atan2}=Math
// The cloth of a nation, hung by its short side or by its long one. `top` is the middle of the upper edge,
// `way` the direction from its left end to its right, `out` where it is blown to. False for a nation without art.
export function nation(k:Work,team:string,top:P3,way:readonly [number,number],o:{w?:number,h?:number,upright?:boolean,wind?:number,pole?:boolean}={}){
 if(!drawn(team))return false
 const {b,print,low}=k,up=o.upright??true,w=o.w??(up?.95:1.8),h=o.h??(up?1.6:1.2),wind=o.wind??.07,[tx,tz]=way,n:readonly [number,number]=[-tz,tx],e=lot(top,3)*6
 // Where the stage has cloth in the wind it is a piece of that, and moves.
 if(up&&k.fly){k.fly({at:[top[0]+tx*w/2,top[1],top[2]+tz*w/2],w:h,h:w,team,dir:atan2(-tz,-tx),force:.3,hung:wind});if(o.pole!==false)b.pipe(P.zinc(),[[top[0]-tx*(w/2+.05),top[1],top[2]-tz*(w/2+.05)],[top[0]+tx*(w/2+.05),top[1],top[2]+tz*(w/2+.05)]],.016,4);return true}
 const f=print.face((up?'nation':'cloth')+team,up?60:120,up?120:80,c=>{if(up){c.translate(60,0);c.rotate(PI/2)}c.scale(up?2:2,up?1.5:2);flag(c,team)})
 const at=(x:number,v:number):P3=>{const g=wind*(v/h)*(sin(v*4.1+e)+.7*sin(x*3.3+e*1.7)),s=wind*.35*sin(v*2.6+e)*v/h;return [top[0]+tx*(x+s)+n[0]*g,top[1]-v,top[2]+tz*(x+s)+n[1]*g]},R=low?1:4
 for(let r=0;r<R;r++){const v0=h*r/R,v1=h*(r+1)/R,g=[f[0],f[1]+(f[3]-f[1])*(1-(r+1)/R),f[2],f[1]+(f[3]-f[1])*(1-r/R)];print.quad(at(-w/2,v1),at(w/2,v1),at(w/2,v0),at(-w/2,v0),g);print.quad(at(w/2,v1),at(-w/2,v1),at(-w/2,v0),at(w/2,v0),g)}
 if(o.pole!==false)b.pipe(P.zinc(),[at(-w/2-.05,0),at(w/2+.05,0)],.016,4)
 return true
}
// A row of loudspeakers as they fly at every concert: flat boxes on one frame, bent more and more towards the
// seats below. It looks along `yaw` (0 to +z).
export function array(k:Work,x:number,y:number,z:number,yaw:number,n=9,o:{w?:number,h?:number,bend?:number,chain?:number}={}){
 const {b,low}=k,w=o.w??1.05,h=o.h??.31,m=paint('steel',0x17181a),net=paint('fibre',0x0f1011),s=sin(yaw),c=cos(yaw),q=(u:number,v:number,d:number):P3=>[x+u*c+d*s,y+v,z-u*s+d*c];let v=0,d=0
 b.bar(m,q(-w*.4,.16,-.1),q(w*.4,.16,-.1),.1,.1);for(const e of [-1,1]){b.pipe(m,[q(e*w*.36,.16,-.35),q(e*w*.36,.16,.35)],.035,4);b.pipe(P.zinc(),[q(e*w*.3,.16,-.1),q(e*w*.3,.16+(o.chain??1.1),-.1)],.018,4)}
 for(let i=0;i<n;i++){
  const a=(o.bend??.07)*i*(1+i*.09),A=(u:number,f:number,t:number):P3=>q(u*w/2,v-t*h*cos(a)-f*.21*sin(a),d-t*h*sin(a)+f*.21*cos(a)),g=.02
  // Front in black cloth, the box behind it narrower than its face.
  const F=[A(-1,1,1-g),A(1,1,1-g),A(1,1,g),A(-1,1,g)],B=[A(-.8,-1,1-g),A(.8,-1,1-g),A(.8,-1,g),A(-.8,-1,g)]
  b.quad(net,F[0],F[1],F[2],F[3]);if(!low||i%2===0){b.quad(m,B[1],B[0],B[3],B[2]);b.quad(m,F[1],B[1],B[2],F[2]);b.quad(m,B[0],F[0],F[3],B[3])}
  if(i===n-1)b.quad(m,B[0],B[1],F[1],F[0]);if(!i)b.quad(m,F[3],F[2],B[2],B[3])
  v-=h*cos(a);d-=h*sin(a)
 }
}
// A basket of tubes for a camera, hung or standing. Without people: they are put in by the caller.
export function basket(k:Work,x:number,y:number,z:number,w:number,d:number,up:number,colour=0x2a2c2e){
 const {b,low}=k,m=paint('steel',colour);b.slab(m,x,y-.05,z,w,.09,d,'')
 for(const h of [.55,1.08])for(const [p,q] of [[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]]])b.pipe(m,[[x+p[0]*w/2,y+h,z+p[1]*d/2],[x+q[0]*w/2,y+h,z+q[1]*d/2]],.022,4)
 for(const e of [-1,1])for(const f of [-1,1])b.pipe(m,[[x+e*w/2,y,z+f*d/2],[x+e*w/2,y+up,z+f*d/2]],.03,4)
 if(!low)for(let i=1;i<round(w/.5);i++)for(const e of [-1,1])b.pipe(m,[[x-w/2+i*.5,y,z+e*d/2],[x-w/2+i*.5,y+1.08,z+e*d/2]],.012,4)
}
