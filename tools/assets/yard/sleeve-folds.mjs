// Lays the folds of a sleeve as cloth lays them. A tube of cloth is put on an arm, its cuff is
// pushed up (wool) or stays at the wrist (quilt), the elbow is bent step by step, and after each
// step the cloth comes to rest. What it looks like then goes into public/stable/sleeve.bin.
//   node tools/assets/yard/sleeve-folds.mjs public/stable/sleeve.bin [LOOK-DIR]
// With LOOK-DIR it writes pictures of every bend as well. Nothing in it is by chance, so it makes
// the same file again. The path of the arm here is the one of `reach` in web/yard/barn/sleeve.ts.
import {writeFileSync} from 'node:fs'
import {deflateSync} from 'node:zlib'
const [out,look]=process.argv.slice(2),{PI,sin,cos,exp,max,min,sqrt,abs,hypot,atan2}=Math
export const ring=64,rows=128,bends=[0,40,80,112],bones={upper:.295,fore:.245},bend=.040
const clip=x=>max(0,min(1,x)),mix=(a,b,u)=>a+(b-a)*u,soft=x=>{const u=clip(x);return u*u*(3-2*u)}
const kinds={
 // How wide the cloth is, how much longer than the arm it covers, how stiff a fold is,
 // how thick two layers are, and where the cuff ends.
 wool:{bare:.44,wide:h=>mix(.0430,.0565,soft((h-.040)/.050))+.004*soft((h-.30)/.20),cuff:.042,tight:.0415,long:.534,stiff:.060,far:.110,thick:.0085,slide:.85,turn:.80},
 quilt:{bare:.035,wide:h=>mix(.0415,.0545,soft((h-.030)/.060))+.006*soft((h-.26)/.22),cuff:.032,tight:.0395,long:.566,stiff:.300,far:.450,thick:.0190,slide:.70,turn:.70}
}
const noise=(()=>{let s=1234567;return()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff}})()
// The middle line of the sleeve at `h` metres above the cuff: a point, the way it goes, and the crook side.
function path(lower,phi){
 const c=cos(phi),s=sin(phi),end=lower+bones.upper
 return h=>{
  let x,y,tx,ty;const d=h-lower
  if(d<-bend){x=d;y=0;tx=1;ty=0}
  else if(d<bend){const k=(d+bend)/(2*bend),v=1-k;x=-bend*v*v+c*bend*k*k;y=s*bend*k*k;tx=v+c*k;ty=s*k;const l=hypot(tx,ty);tx/=l;ty/=l}
  else{x=c*d;y=s*d;tx=c;ty=s}
  void end;return [x,y,tx,ty]
 }
}
function lay(kind){
 const o=kinds[kind],lower=bones.fore*(1-o.bare),all=lower+bones.upper,dh=o.long/rows,n=(rows+1)*ring,p=new Float64Array(3*n),q=new Float64Array(3*n),home=Float64Array.from({length:rows+1},(_,i)=>i*dh)
 // What is too long is spread along the arm, most of it behind the cuff and at the elbow, and it
 // stands out there in shallow waves that run aslant. The cloth makes folds of them by itself.
 const spare=o.long-all,at=(i,j)=>3*(i*ring+j%ring),much=home.map(h=>h<o.cuff?0:.55+1.0*exp(-(((h-o.cuff-.05)/.055)**2))*(kind==='wool'?1:.25)+.8*exp(-(((h-o.long+bones.upper)/.06)**2))),sum=much.reduce((a,b)=>a+b,0);let gone=0
 const waves=Array.from({length:9},()=>[noise()*2*PI,noise()*2*PI,(noise()-.5)*2.4,noise()]),away=home.map((h,i)=>gone+=spare*much[i]/sum)
 for(let i=0;i<=rows;i++)for(let j=0;j<ring;j++){const a=j/ring*2*PI,k=at(i,j),h=home[i];let w=0;for(const [f,g,s,l] of waves)w+=sin(2*PI*h/(kind==='wool'?.026+.022*l:.070+.050*l)+f+s*sin(a+g));const r=o.wide(h)+(h<o.cuff?0:.0022*w*min(1,much[i]+.2))*soft((h-o.cuff)/.02)+.0006*(noise()-.5);p[k]=h-away[i]-lower;p[k+1]=r*cos(a);p[k+2]=r*sin(a)}
 q.set(p)
 const links=[],add=(a,b,L,k,least)=>links.push([a,b,L,k,least?1:0])
 const round=i=>2*PI*o.wide(home[i])/ring
 for(let i=0;i<=rows;i++)for(let j=0;j<ring;j++){
  const cuffed=home[i]<o.cuff
  if(i<rows){add(at(i,j),at(i+1,j),dh,.9);const w=(round(i)+round(i+1))/2,L=hypot(dh,w);add(at(i,j),at(i+1,j+1),L,cuffed?.5:.10);add(at(i,j+1),at(i+1,j),L,cuffed?.5:.10)}
  add(at(i,j),at(i,j+1),round(i),cuffed?.9:.6)
  if(i<rows-1)add(at(i,j),at(i+2,j),2*dh,cuffed?.8:o.stiff*4)
  add(at(i,j),at(i,j+2),2*round(i)*.995,cuffed?.5:o.stiff*2)
  if(i<rows-4)add(at(i,j),at(i+5,j),5*dh*.97,cuffed?.8:o.far)
  add(at(i,j),at(i,j+5),5*round(i)*.96,o.far*.5)
  // Two layers of a fold do not go into each other.
  for(let k=4;k<=11;k++)if(i+k<=rows)add(at(i,j),at(i+k,j),o.thick,.5,true)
 }
 const m=links.length,A=new Int32Array(m),B=new Int32Array(m),L=new Float64Array(m),K=new Float64Array(m),M=new Uint8Array(m);links.sort((a,b)=>(a[0]*7919%10007)-(b[0]*7919%10007)).forEach(([a,b,l,k,e],i)=>{A[i]=a;B[i]=b;L[i]=l;K[i]=k;M[i]=e})
 // The arm in it: two long round bones of flesh that run into each other.
 function body(x,y,z,c,s){
  const one=(ax,ay,bx,by,ra,rb)=>{const dx=bx-ax,dy=by-ay,u=clip(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)),X=x-ax-dx*u,Y=y-ay-dy*u,l=max(1e-6,hypot(X,Y,z));return [l-mix(ra,rb,u),X/l,Y/l,z/l]}
  const a=one(-bones.fore,0,0,0,.031,.0445),b=one(0,0,c*.42,s*.42,.0450,.0520);return a[0]<b[0]?a:b
 }
 const states=[],g=9.81;let phi=0,push=0;// `push` is how far the hand has turned over, and the cuff with it.
 function run(seconds,goal,pushTo){
  const dt=1/500,steps=Math.round(seconds/dt),from=phi,push0=push
  for(let t=0;t<steps;t++){
   const u=soft(t/steps/.62);phi=mix(from,goal,u);push=mix(push0,pushTo,u);const c=cos(phi),s=sin(phi),calm=t>steps*.7?.90:.985
   // Down is away from the crook, as one holds one's arm at work.
   const gx=sin(phi/2)*g*.30,gy=-cos(phi/2)*g*.30
   for(let k=0;k<3*n;k+=3){const vx=(p[k]-q[k])*calm,vy=(p[k+1]-q[k+1])*calm,vz=(p[k+2]-q[k+2])*calm;q[k]=p[k];q[k+1]=p[k+1];q[k+2]=p[k+2];p[k]+=vx+gx*dt*dt;p[k+1]+=vy+gy*dt*dt;p[k+2]+=vz}
   for(let r=0;r<2;r++)for(let i=0;i<m;i++){const a=A[i],b=B[i],x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],l=sqrt(x*x+y*y+z*z)+1e-9;if(M[i]&&l>L[i])continue;const f=.5*K[i]*(l-L[i])/l;p[a]+=x*f;p[a+1]+=y*f;p[a+2]+=z*f;p[b]-=x*f;p[b+1]-=y*f;p[b+2]-=z*f}
   // No fold falls over the next one: along the arm each thread stays behind the one before it.
   {const line=path(lower,phi);for(let i=0;i<=rows-3;i++){const [,,tx,ty]=line(home[i+1]-away[i+1]);for(const w of [1,3])for(let j=0;j<ring;j++){const a=at(i,j),b=at(i+w,j),e=.5*(w*.0019-(p[b]-p[a])*tx-(p[b+1]-p[a+1])*ty);if(e>0){p[a]-=tx*e;p[a+1]-=ty*e;p[b]+=tx*e;p[b+1]+=ty*e}}}}
   // It gives way to the arm, and rubs on it.
   for(let k=0;k<3*n;k+=3){const [d,x,y,z]=body(p[k],p[k+1],p[k+2],c,s);if(d<.0018){const e=.0018-d;p[k]+=x*e;p[k+1]+=y*e;p[k+2]+=z*e;const f=o.slide*min(1,e/.0004);let vx=p[k]-q[k],vy=p[k+1]-q[k+1],vz=p[k+2]-q[k+2];const vn=vx*x+vy*y+vz*z;vx-=vn*x;vy-=vn*y;vz-=vn*z;p[k]-=vx*f;p[k+1]-=vy*f;p[k+2]-=vz*f}
    // In the crook the two halves meet at one plane.
    if(phi>.2){const i=Math.floor(k/3/ring),upper=home[i]-away[i]>lower,w=p[k]*sin(phi/2)*-1+p[k+1]*cos(phi/2);if(w>.03){const across=p[k]*cos(phi/2)+p[k+1]*sin(phi/2),lie=.0022;if(upper?across<lie:across>-lie){const e=(upper?lie:-lie)-across;p[k]+=cos(phi/2)*e;p[k+1]+=sin(phi/2)*e}}}}
   // The cuff sits tight, the other end is sewn to the shoulder.
   for(let j=0;j<ring;j++){const a=j/ring*2*PI
    for(let i=0;home[i]<o.cuff;i++){const k=at(i,j),x=-lower+home[i],r=o.tight+.0012*sin(home[i]/o.cuff*PI),b=a+o.turn*(push-.35);p[k]=q[k]=x;p[k+1]=r*cos(b);p[k+2]=r*sin(b);q[k+1]=p[k+1];q[k+2]=p[k+2]}
    for(let i=rows-1;i<=rows;i++){const k=at(i,j),d=bones.upper-(rows-i)*dh,r=o.wide(home[i])+.002;p[k]=q[k]=c*d-s*r*cos(a);p[k+1]=q[k+1]=s*d+c*r*cos(a);p[k+2]=q[k+2]=r*sin(a)}}
  }
 }
 // The jags of the net itself go out, twice there and once back, so that the folds keep their height.
 const smooth=x=>{let s=Float64Array.from(x);for(const f of [.5,.5,-.40,.5,.5,-.40]){const t=Float64Array.from(s);for(let i=1;i<rows;i++)for(let j=0;j<ring;j++)for(let c=0;c<3;c++){const k=at(i,j)+c,m=(s[at(i-1,j)+c]+s[at(i+1,j)+c]+s[at(i,j+1)+c]+s[at(i,j+ring-1)+c])/4;t[k]=s[k]+f*(m-s[k])}s=t}return s}
 const wad=x=>{let s=x;for(let e=0;e<14;e++){const t=Float64Array.from(s);for(let i=1;i<rows;i++)for(let j=0;j<ring;j++)for(let c=0;c<3;c++){const k=at(i,j)+c;t[k]=.5*s[k]+.125*(s[at(i-1,j)+c]+s[at(i+1,j)+c]+s[at(i,j+1)+c]+s[at(i,j+ring-1)+c])}s=t}return s}
 const deg=PI/180;run(.6,15*deg,.35);run(1.0,45*deg,1)
 for(const b of [...bends].reverse()){run(b===bends[bends.length-1]?1.6:1.4,b*deg,1);states[bends.indexOf(b)]=kind==='wool'?smooth(p):wad(smooth(p))}
 // Where each row lies along the arm, the same for all bends, so that one may go from one to the next.
 const mean=new Float64Array(rows+1)
 bends.forEach((b,e)=>{const line=path(lower,b*deg),s=states[e];for(let i=0;i<=rows;i++)for(let j=0;j<ring;j++){const k=at(i,j);let best=0,least=1e9;for(let w=-10;w<=440;w+=2){const h=w/1000,[x,y]=line(h),d=hypot(s[k]-x,s[k+1]-y);if(d<least){least=d;best=h}}mean[i]+=best/ring/bends.length}})
 for(let i=1;i<=rows;i++)mean[i]=max(mean[i],mean[i-1]+.0006)
 const off=bends.map((b,e)=>{const line=path(lower,b*deg),s=states[e],f=new Float32Array(4*n);

  // How much light gets in: every other bit of cloth that looks at this one takes some away.
  const N=new Float64Array(3*n),S=new Float64Array(n);for(let i=0;i<=rows;i++)for(let j=0;j<ring;j++){const a=at(max(0,i-1),j),c=at(min(rows,i+1),j),d=at(i,j+ring-1),h=at(i,j+1),ux=s[c]-s[a],uy=s[c+1]-s[a+1],uz=s[c+2]-s[a+2],vx=s[h]-s[d],vy=s[h+1]-s[d+1],vz=s[h+2]-s[d+2],x=vy*uz-vz*uy,y=vz*ux-vx*uz,z=vx*uy-vy*ux,l=hypot(x,y,z)+1e-12,k=at(i,j);N[k]=-x/l;N[k+1]=-y/l;N[k+2]=-z/l;S[k/3]=l/4}
  {let w=0;for(let j=0;j<ring;j++){const k=at(60,j);w+=N[k+2]*s[k+2]}if(w<0)for(let k=0;k<3*n;k++)N[k]=-N[k]}
  // Wadding does not crumple. What is narrower than a diamond goes out of its folds, and the diamonds stand up as round cushions: how sharp
  // the seam between them is cut, the net of the cloth is too wide to say, and it came out as a row of teeth. The shader draws that.
  if(kind==='quilt'){for(let i=0;i<=rows;i++)for(let j=0;j<ring;j++){const u=j/ring*.33,h=home[i],p=(u+h)/.066,q=(u-h)/.066,k=at(i,j),r=(.0068*(.5-.25*cos(2*PI*p)-.25*cos(2*PI*q))-.0034)*soft((h-o.cuff)/.02);for(let c=0;c<3;c++)s[k+c]+=N[k+c]*r}
   for(let i=0;i<=rows;i++)for(let j=0;j<ring;j++){const a=at(max(0,i-1),j),c=at(min(rows,i+1),j),d=at(i,j+ring-1),h=at(i,j+1),k=at(i,j),ux=s[c]-s[a],uy=s[c+1]-s[a+1],uz=s[c+2]-s[a+2],vx=s[h]-s[d],vy=s[h+1]-s[d+1],vz=s[h+2]-s[d+2],x=vy*uz-vz*uy,y=vz*ux-vx*uz,z=vx*uy-vy*ux,l=(hypot(x,y,z)+1e-12)*(x*N[k]+y*N[k+1]+z*N[k+2]<0?-1:1);N[k]=x/l;N[k+1]=y/l;N[k+2]=z/l}}
  const dark=new Float64Array(n);for(let a=0;a<n;a++){let w=0;for(let b=0;b<n;b++){if(a===b)continue;const x=s[3*b]-s[3*a],y=s[3*b+1]-s[3*a+1],z=s[3*b+2]-s[3*a+2],d2=x*x+y*y+z*z;if(d2>.0144)continue;const d=sqrt(d2)+1e-9,to=(N[3*a]*x+N[3*a+1]*y+N[3*a+2]*z)/d;if(to<=.02)continue;const fr=-(N[3*b]*x+N[3*b+1]*y+N[3*b+2]*z)/d;if(fr<=0)continue;w+=min(.30,S[b]*fr*to/(PI*d2))}dark[a]=1-min(1,w)}
  for(let i=0;i<=rows;i++){const [x,y,tx,ty]=line(mean[i]);for(let j=0;j<ring;j++){const k=at(i,j),X=s[k]-x,Y=s[k+1]-y,w=4*(i*ring+j);f[w]=X*tx+Y*ty;f[w+1]=-X*ty+Y*tx;f[w+2]=s[k+2]}}
  for(let a=0;a<n;a++)f[4*a+3]=dark[a];return {f,s,N,dark}})
 return {mean,off,lower,all}
}
function picture(name,s,N,dark){
 const W=600,H=500,img=new Float32Array(W*H),deep=new Float32Array(W*H).fill(-1e9),scale=900
 for(const [vx,vy,vz,ox] of [[0,0,1,0]]){void vx;void vy;void vz;void ox
  const P=k=>[W*.45+s[3*k]*scale,H*.72-s[3*k+1]*scale,s[3*k+2]*scale],lit=k=>{const l=max(0,N[3*k]*-.45+N[3*k+1]*.75+N[3*k+2]*.48);return (.25+.75*l)*(.15+.85*dark[k])}
  const tri=(a,b,c)=>{const A=P(a),B=P(b),C=P(c),la=lit(a),lb=lit(b),lc=lit(c),ar=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);if(abs(ar)<1e-6)return
   for(let y=max(0,Math.floor(min(A[1],B[1],C[1])));y<=min(H-1,max(A[1],B[1],C[1]));y++)for(let x=max(0,Math.floor(min(A[0],B[0],C[0])));x<=min(W-1,max(A[0],B[0],C[0]));x++){const u=((B[0]-x)*(C[1]-y)-(B[1]-y)*(C[0]-x))/ar,v=((C[0]-x)*(A[1]-y)-(C[1]-y)*(A[0]-x))/ar,w=1-u-v;if(u<0||v<0||w<0)continue;const z=A[2]*u+B[2]*v+C[2]*w;if(z>deep[y*W+x]){deep[y*W+x]=z;img[y*W+x]=la*u+lb*v+lc*w}}}
  for(let i=0;i<rows;i++)for(let j=0;j<ring;j++){const a=i*ring+j,b=i*ring+(j+1)%ring;tri(a,b,a+ring);tri(b,b+ring,a+ring)}
 }
 const raw=Buffer.alloc((W+1)*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)raw[y*(W+1)+x+1]=min(255,255*sqrt(img[y*W+x]))
 const crc=b=>{let c=~0;for(const x of b){c^=x;for(let k=0;k<8;k++)c=c&1?(c>>>1)^0xedb88320:c>>>1}return ~c>>>0},chunk=(t,d)=>{const b=Buffer.alloc(12+d.length);b.writeUInt32BE(d.length);b.write(t,4);d.copy(b,8);b.writeUInt32BE(crc(b.subarray(4,8+d.length)),8+d.length);return b},head=Buffer.alloc(13);head.writeUInt32BE(W);head.writeUInt32BE(H,4);head[8]=8
 writeFileSync(name,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',head),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]))
}
// One after the other, wool and quilt: the heights of the rows in tenths of a millimetre, then for
// each bend and each point three lengths in hundredths of a millimetre and the light in 255 parts.
const parts=[]
for(const kind of process.env.ONLY?[process.env.ONLY]:['wool','quilt']){
 const t=Date.now(),{mean,off}=lay(kind);let most=0,broken=0;for(const {f} of off)for(let i=0;i<f.length;i++){if(i%4<3)most=max(most,abs(f[i]));if(!Number.isFinite(f[i]))broken++}
 console.log(kind,((Date.now()-t)/1000).toFixed(1)+' s','farthest',most.toFixed(3),'broken',broken,'rows',[0,20,40,60,80,100,128].map(i=>mean[i].toFixed(3)).join(' '))
 parts.push(Buffer.from(Int16Array.from(mean,h=>Math.round(h*1e4)).buffer));for(const {f} of off)parts.push(Buffer.from(Int16Array.from(f,(x,i)=>i%4<3?Math.round(max(-.32,min(.32,x))*1e5):Math.round(x*255)).buffer))
 if(look)off.forEach(({s,N,dark},e)=>picture(`${look}/${kind}-${bends[e]}.png`,s,N,dark))
}
writeFileSync(out,Buffer.concat(parts))
