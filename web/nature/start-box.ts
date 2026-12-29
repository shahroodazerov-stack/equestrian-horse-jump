// The two ends of a ride across the country. The start box: three sides of post and rail, open towards the first fence, in
// the wood and the paint of its land, with straw or bark on trodden ground, a flag at each front corner and the name of
// the place on a board. He stands in it while somebody counts (web/show/ring/box.ts). And the finish: a gate twelve metres
// wide and six high out of whatever grows or is quarried there, and a rope with people behind it for the last sixty metres.
// Where both stand is in box-place.ts, who counts and who holds him in box-people.ts.
import * as T from 'three'
import {rand} from '../mesh'
import {cast,roster} from '../crowd'
import {sow} from '../flora'
import {fieldThings} from '../people/crowd-things'
import {Kit,L,type C,type P} from '../wild-houses'
import {noise,type Relief} from '../wild-relief'
import {crafted,H,solidOf,withSolid} from './crafted'
import {blades,limb,mix3,tone,turned} from './place-kit'
import {boxOf,finishOf,gate,pen,type Frame} from './box-place'
import {wayOf} from './progress'
import {placeProp} from './props'
import {squeeze} from '../view/squeeze'

type Q=()=>number
type Dye=Parameters<typeof sow>[5]
const {sin,cos,PI,max,min,hypot,abs}=Math,tau=2*PI
type Look={
 post:C,cap:C,rail:C,wood?:true,         // paint of the posts, of their tops, of the rails. `wood`: no paint at all
 kind:'round'|'bamboo'|'board'|'rope'|'cross',thick?:number
 litter:'straw'|'bark'|'sand'|'leaves',soil:C
 tub:'cask'|'tub'|'pot'|'crate',flowers:Dye,ink:string,letters:string
 gate:'logs'|'bamboo'|'masts'|'hazel'|'cedar'|'stone'|'larch'|'white',leaves:readonly C[]}
const cream:C=[.68,.645,.555],white:C=[.68,.665,.60]
export const looks:Record<string,Look>={
 alps:{post:[.40,.285,.160],cap:cream,rail:[.42,.31,.18],wood:true,kind:'round',thick:1.35,litter:'bark',soil:[.115,.080,.050],tub:'cask',flowers:['violet','white'],ink:'#22382c',letters:'#f3ead2',gate:'logs',leaves:[[.030,.066,.030],[.045,.090,.036],[.024,.050,.028],[.42,.05,.02]]},
 jungle:{post:cream,cap:[.30,.035,.018],rail:[.33,.31,.085],kind:'bamboo',litter:'bark',soil:[.150,.070,.034],tub:'crate',flowers:['orange','yellow'],ink:'#0d4a3a',letters:'#f7edcf',gate:'bamboo',leaves:[[.045,.120,.022],[.075,.165,.030],[.030,.085,.020],[.56,.09,.02],[.60,.30,.03]]},
 shore:{post:cream,cap:[.045,.115,.200],rail:[.40,.375,.33],kind:'rope',litter:'sand',soil:[.36,.29,.19],tub:'tub',flowers:['white','pink'],ink:'#17324f',letters:'#f5f0e2',gate:'masts',leaves:[[.20,.22,.10],[.33,.29,.15]]},
 autumn:{post:cream,cap:[.030,.085,.045],rail:cream,kind:'round',litter:'straw',soil:[.105,.074,.046],tub:'tub',flowers:['orange','yellow'],ink:'#1f3a2a',letters:'#f3e8c9',gate:'hazel',leaves:[[.50,.10,.018],[.58,.22,.025],[.42,.045,.015],[.55,.36,.05],[.20,.13,.03]]},
 blossom:{post:[.46,.062,.026],cap:[.030,.027,.025],rail:[.42,.37,.17],kind:'bamboo',litter:'sand',soil:[.200,.165,.125],tub:'pot',flowers:['pink','white'],ink:'#7a1d17',letters:'#f8efdc',gate:'cedar',leaves:[[.72,.44,.52],[.76,.60,.63],[.66,.32,.42],[.10,.16,.05]]},
 lavender:{post:[.27,.185,.110],cap:cream,rail:[.30,.21,.13],wood:true,kind:'cross',litter:'straw',soil:[.185,.130,.080],tub:'pot',flowers:['violet','lilac'],ink:'#6b2f1f',letters:'#f6ead0',gate:'stone',leaves:[[.115,.140,.070],[.170,.190,.110],[.27,.20,.42],[.34,.27,.50]]},
 heather:{post:cream,cap:[.040,.075,.160],rail:[.34,.315,.275],kind:'round',litter:'bark',soil:[.085,.062,.044],tub:'cask',flowers:['violet','rose'],ink:'#1c2c48',letters:'#efe7d4',gate:'larch',leaves:[[.30,.10,.26],[.38,.16,.33],[.070,.090,.030],[.46,.060,.020]]},
 bluegrass:{post:white,cap:[.022,.080,.050],rail:white,kind:'board',litter:'straw',soil:[.125,.080,.050],tub:'tub',flowers:['red','white'],ink:'#0f3b2a',letters:'#f6efda',gate:'white',leaves:[[.045,.100,.024],[.060,.130,.030],[.50,.020,.03],[.66,.62,.56]]}
}
// ---- Wood --------------------------------------------------------------------------------
// A round pole through these points. It knows where each of its corners lies in the trunk (crafted.ts), so the paint comes
// off its ridges, the foot of a post stays wet, and one that lies has no foot. `own` turns the pattern.
function pole(k:Kit,p:readonly P[],r0:number,r1:number,n:number,l:number,t:C|((u:number)=>C),own:number,foot:boolean,dome=.4){
 // A rail is a round that was peeled and planed: the dishes of the gouge are drawn out until no eye finds them.
 const smooth_=l===H.paint||l===H.wood,ey=!smooth_?1:foot?.5:.42,ex=l===H.paint?.32:l===H.wood?.40:1,solid=solidOf(k),rows:{q:P,n:P,s:P}[][]=[],m=p.length;let run=foot?smooth_?.17:0:1.6+own*17,side:P=[1,0,0]
 for(let i=0;i<m;i++){
  const a=p[max(0,i-1)],b=p[min(m-1,i+1)],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=hypot(...d)||1,x=d.map(v=>v/w) as P;if(!i&&abs(x[0])>.7)side=[0,0,1]
  const e=side[0]*x[0]+side[1]*x[1]+side[2]*x[2],o=[side[0]-e*x[0],side[1]-e*x[1],side[2]-e*x[2]],s_=hypot(...o)||1,s=o.map(v=>v/s_) as P,u:P=[x[1]*s[2]-x[2]*s[1],x[2]*s[0]-x[0]*s[2],x[0]*s[1]-x[1]*s[0]];side=s
  if(i)run+=ey*hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1],p[i][2]-p[i-1][2]);const R=r0+(r1-r0)*i/(m-1)
  rows.push(Array.from({length:n+1},(_,j)=>{const c=j%n/n*tau+own*40,q=R*(1+.05*(noise(cos(c)*1.3+own*31+run*.5,sin(c)*1.3+run*.35)-.5)),N=[0,1,2].map(v=>s[v]*cos(c)+u[v]*sin(c)) as P;return {q:[p[i][0]+q*N[0],p[i][1]+q*N[1],p[i][2]+q*N[2]],n:N,s:[ex*q*cos(c+own*9),run,ex*q*sin(c+own*9)]}}))
 }
 const dye=typeof t==='function'?t:()=>t,put=(a:{q:P,n:P,s:P},c:C)=>{k.p.push(...a.q);k.n.push(...a.n);k.m.push(0,0,l);k.c.push(...c);solid.push(...a.s)}
 for(let i=0;i+1<m;i++){const c=dye((i+.5)/(m-1));for(let j=0;j<n;j++)for(const a of [rows[i][j],rows[i][j+1],rows[i+1][j+1],rows[i][j],rows[i+1][j+1],rows[i+1][j]])put(a,c)}
 // Both ends are round: a head that sheds the rain.
 for(const [row,q,o,f] of [[rows[m-1],p[m-1],p[m-2],false],[rows[0],p[0],p[1],true]] as const){
  const w=hypot(q[0]-o[0],q[1]-o[1],q[2]-o[2])||1,x=[0,1,2].map(v=>(q[v]-o[v])/w) as P,R=f?r0:r1,c=dye(f?0:1),ring=(e:number,h:number)=>row.map(a=>({q:[0,1,2].map(v=>q[v]+(a.q[v]-q[v])*e+x[v]*h*R) as P,n:[0,1,2].map(v=>a.n[v]*e*.8+x[v]*(1.2-e)) as P,s:[a.s[0]*e,a.s[1]+ey*h*R,a.s[2]*e] as P}))
  const all=[row.map(a=>({...a})),ring(.72,dome*.66),ring(0,dome)];for(let i=0;i<2;i++)for(let j=0;j<n;j++)for(const a of f?[all[i][j+1],all[i][j],all[i+1][j],all[i][j+1],all[i+1][j],all[i+1][j+1]]:[all[i][j],all[i][j+1],all[i+1][j+1],all[i][j],all[i+1][j+1],all[i+1][j]])put(a,c)}
}
// Sawn and painted: a board between two places, on edge. No gouge has been on it (see `pole`).
function plank(k:Kit,a:P,b:P,h:number,d:number,t:C,own:number,l:number=H.paint){
 const ex=l===H.paint?.30:l===H.wood?.40:1,ey=l===H.paint||l===H.wood?.36:1,solid=solidOf(k),x=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=hypot(...x)||1,X=x.map(v=>v/w) as P,f=hypot(X[0],X[2])||1,Z:P=[-X[2]/f,0,X[0]/f],Y:P=[Z[1]*X[2]-Z[2]*X[1],Z[2]*X[0]-Z[0]*X[2],Z[0]*X[1]-Z[1]*X[0]].map(v=>-v) as P
 if(Y[1]<0)for(const i of [0,1,2])Y[i]=-Y[i]
 const p=(e:number,i:number,j:number):{q:P,s:P}=>{const o=e?b:a;return {q:[0,1,2].map(v=>o[v]+Y[v]*i*h/2+Z[v]*j*d/2) as P,s:[ex*i*h/2+own,1.6+own*13+ey*e*w,ex*j*d/2+.2]}}
 const face=(c:{q:P,s:P}[],N:P)=>{const u=c[1].q.map((v,i)=>v-c[0].q[i]),v=c[2].q.map((v,i)=>v-c[0].q[i]),e=(u[1]*v[2]-u[2]*v[1])*N[0]+(u[2]*v[0]-u[0]*v[2])*N[1]+(u[0]*v[1]-u[1]*v[0])*N[2];for(const i of e>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]){k.p.push(...c[i].q);k.n.push(...N);k.m.push(0,0,l);k.c.push(...t);solid.push(...c[i].s)}}
 const M=(v:P,s:number)=>v.map(e=>e*s) as P
 for(const s of [-1,1]){face([p(0,-1,s),p(1,-1,s),p(1,1,s),p(0,1,s)],M(Z,s));face([p(0,s,-1),p(1,s,-1),p(1,s,1),p(0,s,1)],M(Y,s));face([p(s<0?0:1,-1,-1),p(s<0?0:1,-1,1),p(s<0?0:1,1,1),p(s<0?0:1,1,-1)],M(X,s))}
}
// Rope that hangs a little between two places.
const slack=(k:Kit,a:P,b:P,deep:number,r:number,t:C,n=7)=>{const pts=Array.from({length:n+1},(_,i):P=>{const u=i/n;return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-4*deep*u*(1-u),a[2]+(b[2]-a[2])*u]});limb(k,pts,r,r,5,t,.05,L.plain)}
// A turn of cord where a rail is tied to a post.
const tied=(k:Kit,p:P,r:number,t:C,low:boolean)=>{for(const h of low?[0]:[-.035,0,.035])turned(k,p[0],p[2],[[r,p[1]+h-.014],[r+.012,p[1]+h],[r,p[1]+h+.014]],low?6:9,L.plain,t)}

// ---- What is written ---------------------------------------------------------------------
// One sheet for the board, the cloth between the rails, the flags and the finish.
const W=2048,H_=1024,cells={board:[0,0,1024,512],cloth:[1024,0,1024,256],red:[1100,330,60,60],white:[1300,330,60,60],finish:[0,540,2048,300]} as const
function sheet(name:string,o:Look){
 if(typeof document==='undefined')return new T.Texture()
 const art=document.createElement('canvas');art.width=W;art.height=H_;const c=art.getContext('2d')!,q=rand(name.length*331+7),font='"Gill Sans","Gill Sans MT","Optima","Trebuchet MS",Arial,sans-serif'
 const fit=(s:string,x:number,y:number,wide:number,size:number,space:number)=>{c.letterSpacing=space+'px';c.font=`700 ${size}px ${font}`;const w=c.measureText(s).width;if(w>wide){size*=wide/w;c.letterSpacing=space*wide/w+'px';c.font=`700 ${size}px ${font}`}c.fillText(s,x,y)}
 c.fillStyle=o.ink;c.fillRect(0,0,1024,512);c.fillRect(0,512,W,512);c.fillStyle='#f1ebdc';c.fillRect(1024,0,1024,512);c.textAlign='center';c.textBaseline='middle'
 // The board: a line round it, the place in large letters.
 c.strokeStyle=o.letters;c.lineWidth=9;c.strokeRect(30,30,964,452);c.lineWidth=3;c.strokeRect(46,46,932,420);c.fillStyle=o.letters
 fit('CROSS COUNTRY',512,122,700,58,16);const words=name.toLocaleUpperCase('en').split(' ');fit(words[0],512,250,860,150,8);if(words[1])fit(words.slice(1).join(' '),512,382,560,84,18)
 for(const x of [130,894]){c.fillRect(x-34,379,68,5)}
 // The cloth between the rails.
 c.fillStyle=o.ink;c.fillRect(1024,0,1024,26);c.fillRect(1024,230,1024,26);fit(name.toLocaleUpperCase('en'),1536,130,920,118,10)
 c.fillStyle='#b3261c';c.fillRect(1024,262,240,250);c.fillStyle='#f4f0e4';c.fillRect(1264,262,240,250)
 c.fillStyle=o.letters;c.strokeStyle=o.letters;c.lineWidth=8;c.strokeRect(22,562,2004,256);fit('FINISH',1024,696,1080,214,70)
 for(const x0 of [60,1748])for(let i=0;i<5;i++)for(let j=0;j<4;j++){c.fillStyle=(i+j)%2?o.letters:'#15181b';c.fillRect(x0+i*48,594+j*48,48,48)}
 // Four summers of sun and rain.
 for(let i=0;i<900;i++){const x=q()*W,y=q()*H_,s=1+7*q()*q();c.fillStyle=q()<.5?'rgba(20,16,10,.10)':'rgba(255,250,235,.10)';c.fillRect(x,y,s*(1+3*q()),s)}
 for(const [x,y,w,h] of [cells.board,cells.finish]){const g=c.createLinearGradient(0,y+h*.6,0,y+h);g.addColorStop(0,'rgba(60,48,30,0)');g.addColorStop(1,'rgba(60,48,30,.30)');c.fillStyle=g;c.fillRect(x,y,w,h)}
 const t=new T.CanvasTexture(art);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return squeeze(t)
}
type Cell=keyof typeof cells
// Flat things with writing or colour on them; `wave` says how far the wind moves a corner.
class Cloths{
 p:number[]=[];n:number[]=[];uv:number[]=[];wave:number[]=[]
 // Corners anticlockwise from the lower left, as one reads it. `n` cuts it across, `belly` hangs it out.
 lay(cell:Cell,a:P,b:P,c:P,d:P,free:(u:number,v:number)=>number=()=>0,nu=1,nv=1){
  const [x,y,w,h]=cells[cell],at=(u:number,v:number):P=>[0,1,2].map(i=>(a[i]*(1-u)+b[i]*u)*(1-v)+(d[i]*(1-u)+c[i]*u)*v) as P,e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],N=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=hypot(...N)||1
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)for(const [s,t] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){const u=(i+s)/nu,v=(j+t)/nv;this.p.push(...at(u,v));this.n.push(N[0]/l,N[1]/l,N[2]/l);this.uv.push((x+w*u)/W,1-(y+h*(1-v))/H_);this.wave.push(free(u,v))}
 }
 raise(root:T.Object3D,name:string,skin:T.Material,far:number){
  if(!this.p.length)return;const g=new T.BufferGeometry();for(const [k,v,n] of [['position',this.p,3],['normal',this.n,3],['uv',this.uv,2],['wave',this.wave,1]] as const)g.setAttribute(k,new T.Float32BufferAttribute(v,n));g.computeBoundingSphere()
  const o=new T.Mesh(g,skin);o.name=name;o.castShadow=o.receiveShadow=true;o.userData.far=far;root.add(o)
 }
}
function written(map:T.Texture,clock:T.IUniform<number>){
 const m=new T.MeshStandardMaterial({map,roughness:.74,side:T.FrontSide,shadowSide:T.DoubleSide,name:'Written'})
 m.onBeforeCompile=s=>{s.uniforms.clock=clock;s.vertexShader='attribute float wave;uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;if(wave!=0.){float t=clock*4.1,w=abs(wave);transformed+=normal*sign(wave)*w*(.075*sin(t+w*5.5+position.x)+.040*sin(t*1.9+w*10.+position.y*5.));transformed.y-=w*w*.05*(1.+.5*sin(t*.7));}`)}
 m.customProgramCacheKey=()=>'written';return m
}

// ---- The box -----------------------------------------------------------------------------
export function startBox(root:T.Object3D,r:Relief,clock:T.IUniform<number>,low:boolean){
 const {c}=r,o=looks[c.land??''];if(!o)return
 const f=boxOf(r),k=new Kit(),q=rand(8800+c.land!.length*97),l=o.wood?H.wood:H.paint,n=low?6:12,cloth=new Cloths(),name=c.name;k.far=low
 const up=1.34,R=.074*(o.thick??1),{half,back,front}=pen
 const post=(a:number,b:number,h:number,size=1)=>{const lean=.022*(q()-.5),own=q();pole(k,[f.at(a,-.35,b),f.at(a,.25,b),f.at(a+lean*.5,h*.62,b),f.at(a+lean,h-.17,b),f.at(a+lean,h,b)],R*size*1.06,R*size*.98,n,l,u=>u>.75?o.cap:o.post,own,true)
  // Grass that no scythe has reached, and what the hooves have thrown against it.
  if(!low)for(let i=0;i<5;i++){const p=f.at(a+.26*(q()-.5),-.03,b+.26*(q()-.5));blades(k,p[0],p[1],p[2],.16+.12*q(),o.litter==='sand'?[.27,.24,.12]:[.11,.14,.04],q,5)}}
 const rail=(a0:number,b0:number,a1:number,b1:number,h:number)=>{
  const bow=.035*(q()-.5),own=q(),A=f.at(a0,h,b0),B=f.at(a1,h+.02*(q()-.5),b1)
  if(o.kind==='board')plank(k,A,B,.150,.034,tone(o.rail,.94+.1*q()),own)
  else if(o.kind==='bamboo')bamboo(k,A,B,.046,o.rail,q,low)
  else if(o.kind==='rope'&&h>1)slack(k,A,B,.055,.028,[.40,.32,.20],low?3:8)
  else{const m=low?2:6;pole(k,Array.from({length:m+1},(_,i):P=>{const u=i/m,e=4*u*(1-u);return [A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u+bow*e,A[2]+(B[2]-A[2])*u]}),R*.76,R*.68,low?6:12,l,tone(o.rail,.92+.14*q()),own,false,.3)}}
 // Three sides, posts every two metres, and the rails on the inside of them, where a horse leans.
 const side=[back,back+(front-back)/3,back+2*(front-back)/3,front],heights=o.kind==='board'?[.36,.72,1.09]:[.62,1.14],tie:C=o.kind==='bamboo'?[.055,.045,.035]:[.33,.26,.15],inner=half-R-.03
 for(const s of [-1,1]){for(const [i,b] of side.entries())post(s*half,b,i===3?1.62:up+.03*(q()-.5),i===3?1.16:1)
  for(let i=0;i<3;i++)for(const h of heights){rail(s*inner,side[i]-(i?.10:.02),s*inner,side[i+1]+(i<2?.10:.02),h);if(o.kind==='bamboo'||o.kind==='rope')for(const b of [side[i],side[i+1]])tied(k,f.at(s*half,h,b),R*1.12,tie,low)}
  if(o.kind==='cross')for(let i=0;i<3;i++)for(const e of [0,1])pole(k,[f.at(s*(half-.01+.05*e),e?1.10:.30,side[i]+.06),f.at(s*(half-.01+.05*e),e?.30:1.10,side[i+1]-.06)],R*.52,R*.46,low?5:8,l,tone(o.rail,.82+.2*q()),q(),false,.2)}
 // One post in the middle of the back, as high as the rail: the lens looks over it from half an arm behind.
 post(-.12,back,heights.at(-1)!+.07)
 for(const h of heights)for(const [a,b] of [[-half,-.12],[-.12,half]] as const)rail(a-.08,back+R+.03,b+.08,back+R+.03,h)
 // At the front corners a staff with a flag: red to his right hand, white to his left.
 for(const s of [-1,1]){
  const p=(h:number)=>f.at(s*half,h,front),top=2.72;pole(k,[p(1.55),p(2.1),p(top)],.020,.017,low?5:8,H.paint,white,q(),false,.8)
  const y=top-.05,w=.56,h=.38,out=(u:number,v:number)=>f.at(s*(half+.02+w*u),y-h*(1-v),front-.10*u);cloth.lay(s>0?'red':'white',out(0,0),out(1,0),out(1,1),out(0,1),u=>u,low?3:8,low?1:3);cloth.lay(s>0?'red':'white',out(1,0),out(0,0),out(0,1),out(1,1),u=>-(1-u),low?3:8,low?1:3)
  // The cloth with the name between the rails of the last length, to be read from the saddle and from the rope.
  const [h0,h1]=o.kind==='board'?[.44,1.01]:[.67,1.09],b0=side[2]+.13,b1=front-.13,z=inner-R-.012
  for(const e of [-1,1]){const x=s*(e<0?z:half+R+.012),[u0,u1]=(s<0)===(e<0)?[b0,b1]:[b1,b0];cloth.lay('cloth',f.at(x,h0,u0),f.at(x,h0,u1),f.at(x,h1,u1),f.at(x,h1,u0),(u,v)=>.32*4*v*(1-v)*sin(PI*u),low?2:8,low?1:3)}
  for(const b of [b0,b1])for(const h of [h0,h1])k.beam(f.at(s*z,h,b),f.at(s*inner,h+(h>.8?.05:-.05),b),.010,L.plain,[.60,.56,.46])
 }
 // The board with the name of the place on the left front post, turned a little to whoever waits.
 {const w=.98,h=.49,y=1.86,t=.20,a0=-half-.04,at=(u:number,v:number,d:number)=>f.at(a0+(u-.5)*w*cos(t)-d*sin(t),y+(v-.5)*h,front-.13+(u-.5)*w*sin(t)*-1+d*cos(t)*-1)
  const [A,B,D,E]=[[0,0],[1,0],[1,1],[0,1]] as const,base=f.at(a0,y,front-.13)[1],flat=(p:P,v:number):P=>[p[0],base+(v-.5)*h,p[2]]
  const face=(d:number,back_:boolean)=>{const c_=[A,B,D,E].map(([u,v])=>flat(at(u,v,d),v));if(back_)cloth.lay('board',c_[1],c_[0],c_[3],c_[2]);else cloth.lay('board',c_[0],c_[1],c_[2],c_[3])};face(.028,false);face(-.028,true)
  // Its frame.
  const e=(u0:number,v0:number,u1:number,v1:number)=>plank(k,flat(at(u0,v0,0),v0),flat(at(u1,v1,0),v1),.055,.075,o.wood?[.24,.165,.10]:o.cap,q(),o.wood?H.wood:H.paint);e(-.02,0,1.02,0);e(-.02,1,1.02,1);for(const u of [0,1]){const P0=flat(at(u,0,0),0),P1=flat(at(u,1,0),1);pole(k,[P0,P1],.036,.036,low?4:6,o.wood?H.wood:H.paint,o.wood?[.24,.165,.10]:o.cap,q(),false,.1)}
  // Small letters at home on its foot: the post goes up behind it.
  pole(k,[f.at(-half,1.5,front),f.at(-half,2.16,front)],R*1.02,R*.96,n,l,o.post,q(),false)}
 // Flowers at the front corners, outside.
 for(const s of [-1,1])for(const [i,[a,b,size]] of ([[half+.52,front+.12,1.05],[half+.98,front-.42,.86],[half+.62,front-1.05,.72]] as const).entries()){
  const p=f.at(s*a,0,b),top=o.tub==='crate'?.27:o.tub==='pot'?.34:o.tub==='cask'?.42:.34
  if(o.tub==='cask')placeProp(root,'cask',p[0],p[1]-.45*size,p[2],q()*6,{size});else placeProp(root,o.tub,p[0],p[1]-.01,p[2],o.tub==='crate'?-f.yaw+s*.3+.2*q():q()*6,{size:o.tub==='pot'?size*1.25:size})
  sow(root,`bed${(i+(s>0?1:0))%3}` as 'bed0',new T.Vector3(p[0],p[1]+top*size-.05,p[2]),q()*6.28,new T.Vector3(.46*size,.62*size,.46*size),o.flowers)}
 // ---- The ground: trodden soil, and on it what the groundsman has shaken out this morning.
 const many=low?260:o.litter==='sand'?420:o.litter==='bark'?1900:2300
 for(let i=0;i<many;i++){
  const along=q()<.55,u=along?(q()<.5?-1:1)*(1-.42*q()*q()):q()*2-1,b=back+.2+(front+2.6-back)*q()**(.9),a=u*(half+.25)*(b>front?.75:1);if(b>front&&q()<.55)continue
  const at=f.at(a,.012+.022*q(),b),t=q()*tau,w=q()
  if(o.litter==='bark'||o.litter==='sand'){const s=o.litter==='bark'?.009+.022*q()*q():.006+.012*q(),d=o.litter==='bark'?mix3([.105,.062,.038],[.30,.195,.115],q()*q()):mix3([.34,.28,.20],[.22,.19,.15],q()),x=s*(1+1.8*q()),h=.6*s*(q()-.3);k.face([at[0]-x*cos(t)-s*.5*sin(t),at[1],at[2]+x*sin(t)-s*.5*cos(t)],[at[0]+x*cos(t)-s*.5*sin(t),at[1]+h,at[2]-x*sin(t)-s*.5*cos(t)],[at[0]+x*cos(t)+s*.5*sin(t),at[1]+h+.004,at[2]-x*sin(t)+s*.5*cos(t)],[at[0]-x*cos(t)+s*.5*sin(t),at[1]+.008,at[2]+x*sin(t)+s*.5*cos(t)],L.plain,d,.75+.5*w)}
  else{const s=.04+.10*q(),e=.0021+.0012*q(),d=mix3([.44,.31,.115],[.62,.49,.23],q()),bend=.5*(q()-.5),x1=s*cos(t),z1=-s*sin(t),x2=s*cos(t+bend),z2=-s*sin(t+bend),lift=.03*q()*q(),m:P=[at[0]+x1,at[1]+lift,at[2]+z1],y:P=[m[0]+x2,at[1]+lift*.4,m[2]+z2],px=e*sin(t),pz=e*cos(t)
   k.face([at[0]-px,at[1],at[2]-pz],[at[0]+px,at[1],at[2]+pz],[m[0]+px,m[1],m[2]+pz],[m[0]-px,m[1],m[2]-pz],L.plain,d,.8+.4*w);k.face([m[0]-px,m[1],m[2]-pz],[m[0]+px,m[1],m[2]+pz],[y[0]+px,y[1],y[2]+pz],[y[0]-px,y[1],y[2]-pz],L.plain,d,.75+.4*w)}
 }
 trodden(root,f,o,low)
 // ---- The rope, and who has come to see him off.
 const rope:C=[.40,.32,.20];for(const s of [-1,1]){let was:P|undefined;for(let i=0;i<5;i++){const b=-3.6+i*2.7,p=f.at(s*(6.1+.25*q()),0,b),h=1.02,own=q();pole(k,[[p[0],p[1]-.3,p[2]],[p[0]+.03*(q()-.5),p[1]+h*.6,p[2]],[p[0]+.04*(q()-.5),p[1]+h,p[2]]],.040,.036,low?5:8,l,u=>u>.75?o.cap:o.post,own,true);const t:P=[p[0],p[1]+h-.10,p[2]];if(was)slack(k,was,t,.10,.013,rope,low?3:7);was=t}}
 const things:Parameters<typeof fieldThings>[0][number][]=[],face=(p:P,a:number,b:number)=>{const g=f.at(a,0,b);return Math.atan2(g[0]-p[0],g[2]-p[2])}
 const who=(a:number,b:number,w:number,more:object={})=>{const p=f.at(a,0,b);roster.push({x:p[0],y:p[1],z:p[2],yaw:face(p,0,.8+2*q())+.24*(q()-.5),size:.95+.09*q(),phase:q()*6.28,shade:1,stand:true,who:w,dyed:true,...more})}
 // In twos and threes, a child in front of one of them; nobody opposite somebody else.
 const party=(s:number,b:number,m:number,kid=false)=>{for(let j=0;j<m;j++)who(s*(6.85+.30*j*(j%2)+.2*q()),b+.62*(j-(m-1)/2)+.12*q(),cast.country[Math.floor(q()*12)],kid&&j===0?{size:.70}:{})}
 party(-1,-1.9,1);party(-1,1.2,3,true);party(-1,5.0,2);if(!low){party(1,-.4,2);party(1,3.4,3,q()<.5);party(1,6.3,1);who(4.9,7.4,cast.lens[c.land!.length%3],{dyed:false,size:.97})}
 // A dog beside the second party. It has not taken its eyes off the horse.
 {const p=f.at(-6.55,0,2.45),h=f.at(-6.9,.92,2.05);things.push({kind:c.land==='bluegrass'||c.land==='shore'?'terrier':'sits',x:p[0],y:p[1],z:p[2],yaw:face(p,0,1),colour:[0x2b2521,0x6e4a2a,0xb08a58,0x3a3632][c.land!.length%4],size:1,hand:[h[0],h[1],h[2]]})}
 const y=(x:number,z:number)=>r.height(x,-z);root.add(...fieldThings(things,y).children.slice())
 const map=sheet(name,o),skin=written(map,clock),kit=crafted(.25)
 const stand=(k:Kit,name:string,far:number)=>{const g=withSolid(k),m=new T.Mesh(g,kit);m.name=name;m.castShadow=m.receiveShadow=true;g.computeBoundingSphere();m.userData.far=far;root.add(m)}
 stand(k,'Landmark start box',low?130:220);cloth.raise(root,'Writing of the start box',skin,low?120:200)
 const e=finishOf(r);if(e){const k=new Kit(),cloth=new Cloths();k.far=low;finish(root,r,e,o,k,cloth,low);stand(k,'Landmark finish',low?200:320);cloth.raise(root,'Writing of the finish',skin,low?200:320)}
}
function bamboo(k:Kit,A:P,B:P,r:number,t:C,q:Q,low:boolean){
 const w=hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]),at=(u:number,d=0):P=>[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u+d,A[2]+(B[2]-A[2])*u],c=mix3(t,[.46,.36,.21],.6*q());limb(k,[at(0),at(.5,.02*(q()-.5)),at(1)],r,r*.86,low?5:9,c,.02,L.plain,true)
 // A joint every hand and a half, pale above and dark below.
 if(!low)for(let u=.12+.1*q();u<.98;u+=.34/w)limb(k,[at(u-.012/w),at(u),at(u+.012/w)],r*1.13,r*1.10,9,tone(c,.72),.02,L.plain)
}
// Soil that hooves have worn bare. It ends in tongues between the tufts of the grass, as every trodden place does.
function trodden(root:T.Object3D,f:Frame,o:Look,low:boolean){
 const pos:number[]=[],uv:number[]=[],index:number[]=[],nu=low?8:16,nv=low?12:26,a0=-4.4,a1=4.4,b0=-6.6,b1=9.5
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=a0+(a1-a0)*i/nu,b=b0+(b1-b0)*j/nv;pos.push(...f.at(a,.014,b));uv.push(a,b);if(i&&j){const n=j*(nu+1)+i;index.push(n-nu-2,n-nu-1,n,n-nu-2,n,n-1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere()
 if((g.getAttribute('normal') as T.BufferAttribute).getY(0)<0){for(let i=0;i<index.length;i+=3)[index[i],index[i+1]]=[index[i+1],index[i]];g.setIndex(index);g.computeVertexNormals()}
 const straw=o.litter==='straw'?1:o.litter==='bark'?.6:0,m=new T.MeshStandardMaterial({roughness:.95,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,name:'Trodden'})
 m.onBeforeCompile=s=>{s.uniforms.soil={value:new T.Vector3(...o.soil)};s.uniforms.strewn={value:new T.Vector4(...(o.litter==='bark'?[.25,.145,.080]:[.50,.375,.165]) as [number,number,number],straw)}
  s.vertexShader='varying vec2 on_;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\non_=uv;')
  s.fragmentShader=`varying vec2 on_;uniform vec3 soil;uniform vec4 strewn;float tn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(0.,1.,57.,58.)+dot(i,vec2(1.,57.)))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
   // Straw as it falls: short strokes, each cell its own way, three layers.
   float straws(vec2 p){float a=0.;for(int i=0;i<4;i++){vec2 q=p*(7.+2.3*float(i))+float(i)*17.3,c=floor(q),o=fract(q)-.5;vec2 h=fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3)))+float(i))*43758.5453);float t=h.x*6.283;o=mat2(cos(t),-sin(t),sin(t),cos(t))*(o+.3*(h.yx-.5));a=max(a,(1.-smoothstep(.022,.045,abs(o.y)))*(1.-smoothstep(.36,.46,abs(o.x)))*(.55+.45*h.y));}return a;}
   // Shoes of those who went before: an open ring pressed into the soil, most of them pointing out of the box.
   float prints(vec2 p){float a=0.;for(int i=0;i<2;i++){vec2 q=p*(i==0?2.6:3.3)+float(i)*vec2(5.3,9.1),c=floor(q),o=fract(q)-.5;vec2 h=fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3)))+float(i))*43758.5453);if(h.x<.60)continue;float t=(h.y-.5)*1.9;o=mat2(cos(t),-sin(t),sin(t),cos(t))*(o+.34*(h-.5))/(i==0?2.6:3.3);o.y*=.88;float d=abs(length(o)-.056);float worn=tn(p*31.+h.x*9.);a=max(a,(1.-smoothstep(.005,.021,d))*smoothstep(-.044,-.004,o.y)*smoothstep(.12,.62,worn)*(.30+.55*h.y)+.34*(1.-smoothstep(.026,.066,length(o))));}return a;}
   float high_(vec2 p){return tn(p*3.1)*.55+tn(p*9.)*.27+tn(p*27.)*.18-.17*prints(p);}\n`+s.fragmentShader
   .replace('#include <map_fragment>',`{vec2 p=on_;float n=tn(p*.9+3.)*.5+tn(p*2.7)*.3+tn(p*8.)*.2,far_=length(max(abs(p-vec2(0.,-.6))-vec2(1.9,3.1),0.));
     // Straight ahead the hooves have worn a lane out of the box.
     float lane=1.-smoothstep(.5,1.5,abs(p.x+.4*(tn(vec2(p.y*.4,1.))-.5)));far_=min(far_,mix(9.,max(0.,p.y-2.5)*.24,lane));
     float a=smoothstep(.98,.42,far_*.62+(n-.5)*1.25+.12);float fine=1.-smoothstep(.010,.050,length(fwidth(p)));
     vec3 c=soil*(.58+.86*high_(p))*(1.+fine*(.42*(tn(p*47.)-.5)+.34*(tn(p*113.)-.5)))*(1.-.24*prints(p));c=mix(c,c*vec3(.62,.60,.60),smoothstep(.55,.80,tn(p*1.3+11.))*.6);
     // Where he has turned round and round it is dug up and damp; the straw is thickest along the rails.
     float bed=strewn.w*smoothstep(.30,.66,tn(p*1.15+5.)*.55+.45*smoothstep(.6,2.4,abs(p.x))+.10)*smoothstep(3.4,1.4,p.y)*smoothstep(1.4,.2,far_);
     float s_=straws(p)*bed*fine;c=mix(c,strewn.rgb*(.55+.75*tn(p*23.)),max(bed*.42,s_));
     diffuseColor=vec4(c,a);}`)
   .replace('#include <normal_fragment_maps>',`{float e=.02,h0=high_(on_),hx=high_(on_+vec2(e,0.)),hy=high_(on_+vec2(0.,e));vec3 u=normalize(dFdx(-vViewPosition)),w=normalize(cross(normal,u));normal=normalize(normal+.85*((h0-hx)*u+(h0-hy)*w)/e*.06);}`)}
 m.customProgramCacheKey=()=>'trodden box'
 const e=new T.Mesh(g,m);e.name='Trodden ground of the start';e.receiveShadow=true;e.renderOrder=1;e.userData.far=low?60:110;e.userData.noShadow=true;root.add(e)
}

// ---- The finish --------------------------------------------------------------------------
// Leaves, blossom and berries bound round a pole, each a folded card in one of the colours of the land.
function garland(k:Kit,p:readonly P[],thick:number,many:number,tones:readonly C[],q:Q,size=1){
 const n=p.length-1;for(let i=0;i<many;i++){const u=q()*n,j=min(n-1,Math.floor(u)),f=u-j,c=[0,1,2].map(v=>p[j][v]+(p[j+1][v]-p[j][v])*f),a=q()*tau,b=q()*tau,g=thick*(.35+.75*q()),s=(.075+.085*q())*size,x=c[0]+g*cos(a)*cos(b),y=c[1]+g*sin(a)*.85-.05*q(),z=c[2]+g*cos(a)*sin(b),h=q()*tau,d=.9*(q()-.62),w=s*.38,dx=cos(h)*s,dz=sin(h)*s,t=tones[Math.floor(q()*q()*tones.length*.999+ (q()<.25?q()*tones.length*.4:0))%tones.length],o:P=[x,y,z],e:P=[x+dx*2,y+d*s*2,z+dz*2],m1:P=[x+dx-sin(h)*w*1.0,y+d*s+w*.5,z+dz+cos(h)*w],m2:P=[x+dx+sin(h)*w,y+d*s+w*.5,z+dz-cos(h)*w]
  const v=.62+.75*q();k.tri(o,m2,e,L.plain,t,[0,0],[0,0],[0,0],v);k.tri(o,e,m1,L.plain,t,[0,0],[0,0],[0,0],v*.86);k.tri(o,e,m2,L.plain,t,[0,0],[0,0],[0,0],v*.7);k.tri(o,m1,e,L.plain,t,[0,0],[0,0],[0,0],v*.6)}
}
function finish(root:T.Object3D,r:Relief,f:Frame,o:Look,k:Kit,cloth:Cloths,low:boolean){
 const {c}=r,q=rand(4400+c.land!.length*61),n=low?6:12,A=gate.half,mid=(f.at(-A,0,0)[1]+f.at(A,0,0)[1])/2,l=H.wood,many=low?.25:1
 // The top lies level, whatever the ground does.
 const lev=(a:number,h:number,b=0):P=>{const p=f.at(a,0,b);return [p[0],mid+h,p[2]]},foot=(a:number,b=0)=>f.at(a,-.45,b),log=(p:P[],r0:number,r1:number,t:C,m:number=l,own=q(),up=false)=>pole(k,p,r0,r1,n,m,t,own,up,.25)
 const post=(a:number,h:number,r0:number,t:C,m:number=l,b=0,to=a)=>{const g=f.at(a,.1,b);log([foot(a,b),g,lev(a+(to-a)*.5,h*.5,b*.5),lev(to,h,b*(to===a?1:0))],r0*1.12,r0*.92,t,m,q(),true)}
 const line=(a:number,b:number,h:(u:number)=>number,m=12)=>Array.from({length:m+1},(_,i)=>lev(a+(b-a)*i/m,h(i/m)))
 let sign=5.15
 if(o.gate==='logs'){const t:C=[.40,.285,.160];for(const s of [-1,1]){post(s*A,5.85,.20,t);post(s*(A+1.5),5.5,.16,tone(t,.9),l,0,s*(A+.1));for(const h of [1.5,3.2])log([lev(s*(A-.25),h),lev(s*(A+1.75-h*.27),h+.05)],.10,.09,tone(t,.95))}log([lev(-A-1.0,5.72),lev(0,5.80),lev(A+1.0,5.72)],.21,.19,t);log([lev(-A,4.62,.16),lev(A,4.62,.16)],.12,.11,tone(t,.92));garland(k,line(-A-.4,A+.4,()=>5.98),.24,900*many,o.leaves,q,1.05);for(const s of [-1,1])garland(k,[lev(s*A,5.7),lev(s*A,4.2),lev(s*A,3.2)],.30,240*many,o.leaves,q,1.05)}
 else if(o.gate==='bamboo'){const t:C=[.34,.33,.085];for(const s of [-1,1])for(let i=0;i<(low?3:6);i++){const a=i/6*tau,e=.20;bamboo(k,foot(s*A+e*cos(a),e*sin(a)),lev(s*A+e*cos(a)*.8,5.9+.9*q(),e*sin(a)*.8),.075,mix3(t,[.20,.26,.07],q()),q,low)}for(const s of [-1,1])for(const h of [1.2,2.9,4.6]){const p=lev(s*A,h);turned(k,p[0],p[2],[[.31,p[1]-.10],[.33,p[1]],[.31,p[1]+.10]],n,L.plain,[.20,.13,.07])}for(const [h,b] of [[5.62,.10],[5.62,-.10],[5.78,0],[4.62,0]] as const)bamboo(k,lev(-A-.8,h,b),lev(A+.8,h,b),.07,t,q,low);garland(k,line(-A-.5,A+.5,u=>5.86+.12*sin(u*9)),.38,900*many,o.leaves,q,2.0);for(const s of [-1,1])garland(k,[lev(s*A,5.8),lev(s*A,4.4),lev(s*A,3.4)],.42,260*many,o.leaves,q,2.1)}
 else if(o.gate==='masts'){const t:C=[.30,.255,.20];for(const s of [-1,1]){log([foot(s*A),f.at(s*A,.1,0),lev(s*A,2.6),lev(s*A,6.0),lev(s*A,7.6)],.19,.10,t,l,q(),true);log([lev(s*A,6.9),lev(s*A,7.65)],.125,.105,cream,H.paint);for(const h of [.9,1.1,1.3]){const p=f.at(s*A,h,0);turned(k,p[0],p[2],[[.19,p[1]-.05],[.225,p[1]],[.19,p[1]+.05]],n,L.plain,[.40,.32,.20])}for(const e of [-1,1])for(const b of [-1,1])if(e*s>0)slack(k,lev(s*A,6.8),f.at(s*(A+2.6),0,b*2.0),.05,.018,[.30,.24,.15],3)}log([lev(-A-.9,5.72),lev(0,5.80),lev(A+.9,5.72)],.12,.11,t);log([lev(-A,4.58),lev(A,4.58)],.075,.07,t)
  // A string of pennants from mast to mast, in the paint of the boats.
  const inks:C[]=[[.50,.035,.02],[.66,.64,.58],[.045,.12,.25],[.58,.40,.06]],m=low?14:30;for(const [h,d] of [[7.35,1.05]] as const){const at=(u:number)=>lev(-A+2*A*u,h-4*d*u*(1-u));slack(k,at(0),at(1),0,.01,[.4,.32,.2],2);for(let i=0;i<m;i++){const a=at((i+.18)/m),b=at((i+.82)/m),e=[0,1,2].map(v=>(a[v]+b[v])/2-(v===1?.40:0)) as P;e[0]+=f.fx*.06;e[2]-=f.fv*.06;k.tri(a,e,b,L.plain,inks[i%4]);k.tri(a,b,e,L.plain,inks[i%4])}}
  for(const s of [-1,1])for(let i=0;i<4;i++){const p=f.at(s*(A+.55+.42*(i%2)),.02,.5-.42*i);turned(k,p[0],p[2],[[.02,p[1]],[.17,p[1]+.09],[.20,p[1]+.24],[.13,p[1]+.40],[.03,p[1]+.47]],low?6:11,L.plain,i%2?[.62,.60,.54]:[.60,.13,.025])}}
 else if(o.gate==='hazel'){
  // Rods as they come from the coppice, bent towards each other and woven, with the leaves of the maples bound in.
  const bark:C=[.17,.125,.085],curve=(d:number,b:number)=>(u:number):P=>{const w=A+d,x=-cos(u*PI),a=w*Math.sign(x)*abs(x)**.42,h=(5.55+d*.55)*sin(u*PI)**.40;return lev(a,h-(u<.02||u>.98?.45:0),b*sin(u*PI*5+d*9)*.16+b*.10)}
  for(const [i,[d,b,r_]] of ([[0,0,.115],[.22,1,.07],[.10,-1,.075],[.34,.4,.06],[-.10,1,.055],[.28,-1,.05],[.04,1.4,.045]] as const).slice(0,low?4:7).entries()){const at=curve(d,b),m=low?14:30,p=Array.from({length:m+1},(_,i)=>at(i/m));limb(k,p,r_,r_*.9,low?5:8,mix3(bark,[.26,.20,.14],q()),.18,L.boards);void i}
  const at=curve(.12,0),p=Array.from({length:41},(_,i)=>at(.03+.94*i/40));garland(k,p,.34,2600*many,o.leaves,q,1.15);sign=4.98}
 else if(o.gate==='cedar'){const t:C=[.25,.165,.095],ink:C=[.030,.027,.025];for(const s of [-1,1]){post(s*A,5.9,.25,t);const p=f.at(s*A,0,0);turned(k,p[0],p[2],[[.42,p[1]-.3],[.42,p[1]+.20],[.34,p[1]+.30]],n,L.stucco,[.34,.325,.29]);const y=lev(s*A,5.9);turned(k,y[0],y[2],[[.27,y[1]-.05],[.30,y[1]+.02],[.20,y[1]+.12]],n,L.plain,ink)}
  for(const [h,w,d] of [[5.62,.9,.22],[4.55,.55,.15]] as const)log([lev(-A-w,h),lev(0,h+.03),lev(A+w,h)],d,d*.96,tone(t,1.05))
  // The rope of rice straw with its paper.
  const at=(u:number)=>lev(-A+2*A*u,4.42-.5*4*u*(1-u)*(.5)-.05*abs(sin(u*PI*3)),.20);let last=at(0);for(let i=1;i<=24;i++){const e=at(i/24);limb(k,[last,e],.055,.055,low?4:7,[.46,.36,.18],.2,L.plain);last=e;if(i%4===2)for(let j=0;j<3;j++){const w=.07,x=(j%2?.05:-.05),p=(a:number,h:number)=>[e[0]+f.fv*a,e[1]-.06-.14*j-h,e[2]+f.fx*a] as P;for(const g of [[p(x-w,.14),p(x+w,.14),p(x+w,0),p(x-w,0)],[p(x+w,.14),p(x-w,.14),p(x-w,0),p(x+w,0)]])k.face(...g as [P,P,P,P],L.plain,[.68,.67,.63])}}
  garland(k,line(-A-.6,A+.6,u=>5.95+.10*sin(u*13)),.36,1500*many,o.leaves,q,.85);for(const s of [-1,1])garland(k,[lev(s*(A+.1),5.9),lev(s*(A+.2),4.9),lev(s*(A+.1),4.1)],.36,380*many,o.leaves,q,.85)}
 else if(o.gate==='stone'){const s_:C=[.50,.40,.27];for(const s of [-1,1]){const p=f.at(s*A,0,0),h=lev(0,4.75)[1]-p[1];k.box(p[0],p[1]+h/2-.2,p[2],.94,h+.4,.94,L.ashlar,s_,-f.yaw);k.box(p[0],p[1]+h+.09,p[2],1.16,.18,1.16,L.stucco,[.54,.46,.34],-f.yaw);k.box(p[0],p[1]+.16,p[2],1.14,.42,1.14,L.stucco,[.46,.38,.27],-f.yaw);const y=p[1]+h+.18;turned(k,p[0]+0,p[2],[[.16,y],[.30,y+.12],[.36,y+.46],[.30,y+.60],[.35,y+.70]],n,L.stucco,[.44,.18,.08]);garland(k,[[p[0],y+.72,p[2]],[p[0],y+1.0,p[2]]],.44,420*many,o.leaves,q,1.0)}const t:C=[.25,.17,.10];for(const b of [-.26,.26])log([lev(-A-.2,5.02,b),lev(0,5.08,b),lev(A+.2,5.02,b)],.13,.12,t);for(let i=0;i<(low?5:11);i++){const a=-A+.8+(2*A-1.6)*i/((low?5:11)-1);log([lev(a,5.22,-.75),lev(a,5.22,.75)],.055,.05,tone(t,1.1))}garland(k,line(-A+.6,A-.6,u=>5.36+.08*sin(u*17)),.34,1300*many,o.leaves,q,.95);sign=5.72}
 else if(o.gate==='larch'){const t:C=[.31,.27,.22];for(const s of [-1,1]){for(const [a,b] of [[-.55,-.7],[.75,-.55],[.15,.95]] as const)log([foot(s*A+s*a,b),f.at(s*A+s*a*.96,.1,b*.96),lev(s*A,5.75),lev(s*A-s*a*.20,6.75,-b*.18)],.105,.075,mix3(t,[.36,.23,.14],q()),l,q(),true);const p=lev(s*A,5.72);turned(k,p[0],p[2],[[.17,p[1]-.14],[.21,p[1]],[.17,p[1]+.14]],n,L.plain,[.40,.32,.20])}log([lev(-A-.8,5.70),lev(0,5.78),lev(A+.8,5.70)],.15,.13,t);log([lev(-A-.1,4.56),lev(A+.1,4.56)],.09,.085,t);garland(k,line(-A-.3,A+.3,u=>5.92+.06*sin(u*21)),.27,1500*many,o.leaves,q,.72);for(const s of [-1,1])garland(k,[lev(s*A,5.9),lev(s*A,5.3)],.36,300*many,o.leaves,q,.72)}
 else{const t=white,g:C=[.022,.080,.050];for(const s of [-1,1]){for(const b of [-.55,.55]){post(s*A,5.5,.135,t,H.paint,b);const y=lev(s*A,5.5,b);turned(k,y[0],y[2],[[.16,y[1]],[.17,y[1]+.08],[.04,y[1]+.20]],n,L.plain,g)}for(const h of [.5,.95,1.4,1.85,4.55,5.3])plank(k,lev(s*A,h,-.7),lev(s*A,h,.7),.15,.04,t,q())}for(const b of [-.55,.55])for(const h of [5.40,4.60])plank(k,lev(-A-.35,h,b),lev(A+.35,h,b),.24,.07,t,q())
  // A gable of the horse barn over the middle, with its weather vane.
  const top=lev(0,7.0,0);for(const b of [-.55,.55])for(const s of [-1,1])plank(k,lev(s*2.7,5.52,b),lev(0,6.75,b),.20,.06,t,q());for(const s of [-1,1])k.face(...(s>0?[lev(2.95,5.52,.8),lev(2.95,5.52,-.8),lev(-.02,6.92,-.8),lev(-.02,6.92,.8)]:[lev(-2.95,5.52,-.8),lev(-2.95,5.52,.8),lev(.02,6.92,.8),lev(.02,6.92,-.8)]) as [P,P,P,P],L.shingle,[.10,.13,.11]);k.beam(lev(0,6.85),[top[0],top[1]+.7,top[2]],.03,L.plain,[.03,.03,.03]);for(const s of [-1,1])garland(k,[lev(s*(A-.0),5.6),lev(s*(A-1.6),5.55),lev(s*2.9,5.62)],.28,420*many,o.leaves,q,.9);for(const s of [-1,1])garland(k,[lev(s*A,5.4),lev(s*A,3.4),lev(s*A,2.1)],.34,420*many,o.leaves,q,.9)}
 // The board, to be read from far away, and its other side for whoever looks back.
 {const w=4.9,h=.72,S=(a:number,e:number,b:number)=>lev(a,sign+e,b);for(const s of [-1,1]){const b=s*.055;cloth.lay('finish',...(s<0?[S(-w/2,-h/2,b),S(w/2,-h/2,b),S(w/2,h/2,b),S(-w/2,h/2,b)]:[S(w/2,-h/2,b),S(-w/2,-h/2,b),S(-w/2,h/2,b),S(w/2,h/2,b)]) as [P,P,P,P])}
  const t:C=o.wood?[.24,.165,.10]:o.cap,m=o.wood?H.wood:H.paint;for(const e of [-1,1]){plank(k,S(-w/2-.06,e*h/2,0),S(w/2+.06,e*h/2,0),.075,.14,t,q(),m);pole(k,[S(e*w/2,-h/2,0),S(e*w/2,h/2,0)],.055,.055,low?4:7,m,t,q(),false,.1);if(o.gate==='hazel'||o.gate==='stone')for(const a of [.32,.12])k.beam(S(e*w*a,h/2,0),S(e*w*a,o.gate==='hazel'?.86:-.62,0),.022,L.plain,[.30,.24,.15])}}
 // Tubs of flowers at the foot of either post, on the side from which he comes.
 for(const s of [-1,1])for(const [i,[a,b,size]] of ([[.2,-1.1,1.15],[1.15,-.75,.95],[-.45,-.95,.8]] as const).entries()){const p=f.at(s*(A+a+.25),0,b),top=o.tub==='crate'?.27:o.tub==='cask'?.42:.34;if(o.tub==='cask')placeProp(root,'cask',p[0],p[1]-.45*size,p[2],q()*6,{size});else placeProp(root,o.tub,p[0],p[1]-.01,p[2],q()*6,{size:o.tub==='pot'?size*1.25:size});sow(root,`bed${i}` as 'bed0',new T.Vector3(p[0],p[1]+top*size-.05,p[2]),q()*6.28,new T.Vector3(.50*size,.68*size,.50*size),o.flowers)}
 // ---- The last sixty metres: a rope on both hands, and behind it everybody who has walked back from the last fence.
 const way=wayOf(r),end=way.nearest(f.x,f.v),p:[number,number,number]=[0,0,0],rope:C=[.40,.32,.20]
 for(const s of [-1,1]){let was:P|undefined;for(let m=end-gate.run;m<end+.5;m+=3.3){const off=6.35;way.point(min(m,end-.6),s*off,p);const [x,v]=p;if(r.near(x,v)<5.6||c.g.some(g=>g.k&&hypot(g.p[0]-x,g.p[1]-v)<9)){was=undefined;continue}const y=r.height(x,v);if(r.level[min(r.h.length-1,max(0,Math.round((-v-r.z0)/2.5)*r.nx+Math.round((x-r.x0)/2.5)))]>y-.05){was=undefined;continue}
   pole(k,[[x,y-.3,-v],[x,y+.62,-v],[x+.03*(q()-.5),y+1.04,-v]],.040,.036,low?5:7,o.wood?H.wood:H.paint,u=>u>.5?o.cap:o.post,q(),true);const t:P=[x,y+.94,-v];if(was)slack(k,was,t,.12,.013,rope,low?3:6);was=t}
  for(let m=end-gate.run+3*q();m<end-2.5;m+=(low?7:2.5)+(low?3:2.3)*q()){const many=q()<.3?1:q()<.65?2:3,kid=q()<.22;for(let j=0;j<many;j++){way.point(m+.60*(j-(many-1)/2),s*(7.05+.35*(j%2)+.5*q()*q()),p);const [x,v]=p;if(r.near(x,v)<6.4||c.g.some(g=>g.k&&hypot(g.p[0]-x,g.p[1]-v)<10))continue;const [u,w]=[x-p[0],v],to=wayPoint(way,m-9,p);void u;void w
    roster.push({x,y:r.height(x,v),z:-v,yaw:Math.atan2(to[0]-x,-(to[1]-v))+.3*(q()-.5),size:kid&&!j?.70:.95+.09*q(),phase:q()*6.28,shade:1,stand:true,who:q()<.16?cast.cheer[Math.floor(q()*3)]:cast.country[Math.floor(q()*12)],dyed:true})}}}
}
const wayPoint=(way:ReturnType<typeof wayOf>,m:number,p:[number,number,number])=>{way.point(m,0,p);return [p[0],p[1]] as const}
