// People at work as clay, without a browser and in a second: what crowd-tasks.ts makes of the bones of one of our figures, and the thing in the hands
// as a stick. For judging a posture while it is made.
//   npx tsx tools/shoot/workers-clay.ts OUT.png '{"does":["leans","behind"],"who":["job0"],"times":[0,1],"phases":[0.3],"views":["front","side","behind"],"W":300,"H":420}'
import {readFileSync,writeFileSync} from 'node:fs'
import {deflateSync} from 'node:zlib'
import {ask,ASKS,HOLD,LAID,scripted,STEP} from '../../web/people/crowd-body'
import {buildOf,does,doing,type Does} from '../../web/people/crowd-tasks'
import {joints,walk} from '../../web/people/crowd-walk'
import {unpack} from '../../web/people/crowd-pack'
const [out='workers.png',more='{}']=process.argv.slice(2),o=JSON.parse(more),W=o.W??300,H=o.H??420,raw=readFileSync('public/crowd/near.bin'),pack=await unpack(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length) as ArrayBuffer)
const views:Record<string,number>={front:.25,side:PI2(),behind:Math.PI+.35,left:-PI2(),quarter:.8,top:9};function PI2(){return Math.PI/2}
const rows:{does:string,who:string,phase:number,t:number,view:string}[]=[];for(const d of o.does??['leans'])for(const who of o.who??['job0'])for(const phase of o.phases??[.3])for(const t of o.times??[0])for(const view of o.views??['front','side','behind'])rows.push({does:d,who,phase,t,view})
const cols=o.cols??Math.min(rows.length,(o.views?.length??3)*Math.max(1,Math.floor(6/(o.views?.length??3)))),lines=Math.ceil(rows.length/cols),picture=new Uint8Array(cols*W*lines*H*3).fill(205),body=scripted(1),D=doing(),gait=new Float32Array(joints)
rows.forEach((q,n)=>{
 const folk=pack.people.get(q.who)!,s=folk.shape,J=s.joints,base=s.poses[pack.poses.indexOf(o.base??'stand')],b=buildOf(J,s.floor),r=new Float32Array(ASKS)
 does(q.does as Does,q.t,q.phase,b,D,o.aim??0,!!o.mirror,q.t,o.high??1.1)
 // `times` are then parts of two steps.
 if(o.walk){walk(gait,q.t*2*Math.PI,q.phase,o.walk);D.sinks=-gait[joints-1]*.79}
 r[ask.weight]=1;r[ask.up]=-s.floor-D.sinks;r[ask.forth]=D.forth;r[ask.over]=D.over;r[ask.lean]=D.lean;r[ask.sway]=D.sway;r[ask.legs]=1;r[ask.leg]=.75;r[ask.idles]=.2;r[ask.swing]=D.swing;r[ask.shoulders]=D.twist;r[ask.turned]=o.twist?D.twist:0;r[ask.look]=1;r[ask.looks]=D.yaw;r[ask.pitch]=D.pitch;r[ask.tip]=D.tip;r[ask.free]=1;r[ask.still]=1;r[ask.gap]=20;r[ask.size]=1;r[ask.low]=.12;r[ask.sunk]=.9
 if(o.walk){r[ask.goes]=1;r[ask.legs]=0;gait.subarray(0,10).forEach((v,k)=>r[ask.walk+k]=v);r[ask.swing]=-.6*gait[10];r[ask.shoulders]-=gait[11]-.6*gait[10];r[ask.lean]-=.045}
 D.hands.forEach((g,k)=>r.set([...g.at,g.with,...g.along,g.curl,...g.elbow,...g.fingers],ask.hold+k*HOLD));D.feet.forEach((f,k)=>r.set([...f.at,f.with,f.yaw,f.pitch,f.knee],ask.step+k*STEP))
 body.poses(0,J,[s.turns],[Math.max(0,base)*104],1);body.rows.set(r.subarray(ask.weight),ask.weight);body.lay(1);const L=body.laid
 // Vertices by three bones, as the shader does it.
 const P=new Float32Array(s.n*3);for(let i=0;i<s.n;i++){
  const p=[0,1,2].map(c=>s.position[i*4+c]/6000),a=[0,0,0,0,0,0,0,0];p[1]-=2000/6000*0
  for(let k=0;k<3;k++){const e=s.skin[i*8+k]*8,w=s.skin[i*8+4+k]/255,g=a[0]*L[e]+a[1]*L[e+1]+a[2]*L[e+2]+a[3]*L[e+3]<0?-w:w;for(let c=0;c<8;c++)a[c]+=L[e+c]*g}
  const l=1/Math.hypot(a[0],a[1],a[2],a[3]);for(let c=0;c<8;c++)a[c]*=l;const [x,y,z,w,dx,dy,dz,dw]=a,cx=y*p[2]-z*p[1]+w*p[0],cy=z*p[0]-x*p[2]+w*p[1],cz=x*p[1]-y*p[0]+w*p[2]
  P[i*3]=p[0]+2*(y*cz-z*cy)+2*(w*dx-dw*x+y*dz-z*dy);P[i*3+1]=p[1]+2*(z*cx-x*cz)+2*(w*dy-dw*y+z*dx-x*dz);P[i*3+2]=p[2]+2*(x*cy-y*cx)+2*(w*dz-dw*z+x*dy-y*dx)
 }
 const tris:number[][]=[];for(let i=0;i<s.full.length;i+=3){const f=[s.full[i],s.full[i+1],s.full[i+2]];if(!o.props&&s.skin[f[0]*8+3]===5&&s.skin[f[0]*8]>7&&s.skin[f[0]*8]<20)continue;tris.push([...f.flatMap(v=>[P[v*3],P[v*3+1],P[v*3+2]]),s.skin[f[0]*8+3]])}
 const stick=(a:number[],c:number[],r:number,what:number)=>{for(let k=0;k<6;k++){const p=(e:number[],u:number)=>[e[0]+r*Math.cos(u),e[1]+r*.3*Math.sin(u*2),e[2]+r*Math.sin(u)],u=k/6*2*Math.PI,v=(k+1)/6*2*Math.PI;tris.push([...p(a,u),...p(c,u),...p(c,v),what],[...p(a,u),...p(c,v),...p(a,v),what])}}
 if(D.tool){const at=D.tool.at.map((v,c)=>v-(q.does==='lifts'?D.tool!.along[c]*.6:0)),{along}=D.tool,long={leans:1.55,lifts:1.2,carries:1.2,leads:.3,rakes:1.6,sweeps:1.45,radio:.12,snaps:.38,low:.38,tripod:.35,shoulder:.32}[q.does as string]??1.5,from=q.does==='radio'?-.06:0;stick(at.map((v,c)=>v+along[c]*from),at.map((v,c)=>v+along[c]*(from+long)),q.does==='leans'||q.does==='leads'||q.does==='rakes'||q.does==='sweeps'?.014:q.does==='radio'?.022:.045,9)}
 const yaw=views[q.view],top=yaw>5,[near,tall]=o.zoom??[0.92,1.9],k=H/tall,Z=new Float32Array(W*H).fill(-1e9),ox=(n%cols)*W,oy=Math.floor(n/cols)*H
 // Whoever looks from `yaw` 0 looks him in the face; his right hand is then on the left of the picture.
 const proj=(x:number,y:number,z:number)=>top?[W/2+z*k,H*.5-x*k,y]:[W/2+(-z*Math.cos(yaw)+x*Math.sin(yaw))*k,H*.5-(y-near)*k,x*Math.cos(yaw)+z*Math.sin(yaw)]
 for(const t of tris){
  const a=proj(t[0],t[1],t[2]),b_=proj(t[3],t[4],t[5]),c=proj(t[6],t[7],t[8]),ux=b_[0]-a[0],uy=b_[1]-a[1],vx=c[0]-a[0],vy=c[1]-a[1],area=ux*vy-uy*vx;if(Math.abs(area)<1e-6)continue
  const uz=(b_[2]-a[2])*k,vz=(c[2]-a[2])*k,nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,l=Math.hypot(nx,ny,area),up=-ny/l*Math.sign(area),lit=.38+.42*Math.abs(area)/l+.20*Math.max(-1,up),tint=t[9]===1?[232,190,165]:t[9]===2?[120,125,140]:t[9]===9?[190,120,50]:t[9]===0?[165,175,190]:[95,85,80]
  for(let y=Math.max(0,Math.floor(Math.min(a[1],b_[1],c[1])));y<=Math.min(H-1,Math.max(a[1],b_[1],c[1]));y++)for(let x=Math.max(0,Math.floor(Math.min(a[0],b_[0],c[0])));x<=Math.min(W-1,Math.max(a[0],b_[0],c[0]));x++){
   const px=x+.5-a[0],py=y+.5-a[1],e=(px*vy-py*vx)/area,f=(ux*py-uy*px)/area;if(e<-.001||f<-.001||e+f>1.001)continue
   const z=a[2]+(b_[2]-a[2])*e+(c[2]-a[2])*f;if(z<=Z[y*W+x])continue;Z[y*W+x]=z;const i=((oy+y)*cols*W+ox+x)*3;for(let q_=0;q_<3;q_++)picture[i+q_]=Math.max(0,Math.min(255,tint[q_]*lit*1.15))
  }
 }
})
const crc=(b:Buffer)=>{let c=~0;for(const v of b){c^=v;for(let k=0;k<8;k++)c=c>>>1^(c&1?0xedb88320:0)}return ~c>>>0},chunk=(n:string,d:Buffer)=>{const h=Buffer.alloc(8+d.length+4);h.writeUInt32BE(d.length,0);h.write(n,4,'latin1');d.copy(h,8);h.writeUInt32BE(crc(h.subarray(4,8+d.length)),8+d.length);return h}
const wide=cols*W,high=lines*H,data=Buffer.alloc((wide*3+1)*high);for(let y=0;y<high;y++)data.set(picture.subarray(y*wide*3,(y+1)*wide*3),y*(wide*3+1)+1)
const head=Buffer.alloc(13);head.writeUInt32BE(wide,0);head.writeUInt32BE(high,4);head[8]=8;head[9]=2
writeFileSync(out,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',head),chunk('IDAT',deflateSync(data)),chunk('IEND',Buffer.alloc(0))]));void LAID
