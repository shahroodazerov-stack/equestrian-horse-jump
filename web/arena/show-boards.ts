// What is printed and painted on the boards of a ring. One house buys them all, so there
// is one colour all the way round and one name every nine metres, with plain board between.
// At the far end stand the show itself and the four firms of the town, in the same colours.
// The sheet has nine bands of 1536 by 128, one band is one board of the ring or three
// boards side by side: 170 to the metre along, 88 up. The last band is the back.
import * as T from 'three'
import {canvasTexture} from '../mesh'
import {reverse,stock,weather} from './ring-boards'
import {paintShow} from './show-name'
import {boardsAt,houseOf,letter,paintBoard,type House,type Skin} from './sponsors'
type C2=CanvasRenderingContext2D
const {PI,sin,cos,max,min,abs,exp,floor,round,hypot}=Math
export const bands=9
const town=4,show=6,plain=7
// Where the name lies on its board. Nobody measured it from the last one.
const places=[.31,.60,.45,.68]
const turn=[0,2,1,3,0,1,3,2]
// The band of the j-th of n boards of a side. The firms of the town stand at the far end, right
// of the middle. Where two of three boards are a hedge, every board there is theirs.
export const bandOf=(site:number,side:number,j:number,n:number,second=false)=>{
 // Where the names stand at the sand already, the row behind the lane stays quiet.
 if(second&&site===5)return plain
 if(side===0){if(stock(site).hedge)return [show,town,town+1][floor(j/3)%3];if(n>4&&j>=n-4&&j<n-1)return [show,town,town+1][j-n+4]}
 return turn[(j+side*3)%turn.length]
}
const tone=(c:string,k:number,to=0)=>{const q=new T.Color(c);return '#'+(to?q.lerp(new T.Color(to>0?0xffffff:0),k):q.multiplyScalar(k)).getHexString()}
const light=(c:string)=>{const q=new T.Color(c);return .3*q.r+.59*q.g+.11*q.b}
const dice=(seed:number)=>{let q=seed*977+31;return ()=>(q=(q*16807)%2147483647)/2147483647}
// Dry sand and wet earth, whichever shows on the colour.
const soils=['198,176,142','92,72,48']

// The bare board, before anybody letters it.
function ground(c:C2,h:House,row:number){
 const r=dice(row*3+7),{skin}=h,dark=light(h.paper)<.25
 c.fillStyle=h.paper;c.fillRect(0,0,1536,128)
 const blot=(x:number,y:number,a:number,b:number,rgb:string,k:number)=>{const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(${rgb},${k})`);g.addColorStop(1,`rgba(${rgb},0)`);c.save();c.translate(x,y);c.scale(a,b);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
 if(skin==='leather'){
  // Three hides, no two from one animal. Pulled over the edge they go lighter there.
  for(let i=0;i<3;i++){c.fillStyle=r()<.5?`rgba(255,214,170,${.05*r()})`:`rgba(0,0,0,${.16*r()})`;c.fillRect(i*512,0,512,128)}
  for(let i=0;i<60;i++)blot(1536*r(),128*r(),50+130*r(),16+40*r(),r()<.4?'128,88,60':'10,6,4',.03+.06*r())
  // The second row behind the lane is of the same hide, darker and without a seam.
  if(row===plain){c.fillStyle='rgba(10,6,4,.34)';c.fillRect(0,0,1536,128);return}
  for(const [y,e] of [[0,1],[128,-1]] as const){const g=c.createLinearGradient(0,y,0,y+e*13);g.addColorStop(0,'rgba(196,142,96,.30)');g.addColorStop(1,'rgba(196,142,96,0)');c.fillStyle=g;c.fillRect(0,min(y,y+e*13),1536,13)}
  // Two rows of saddle stitch, a little slanted, with the hole at either end of each.
  for(const [y,e] of [[12,1],[114,-1]] as const){c.fillStyle='rgba(8,4,2,.42)';c.fillRect(0,y-2.2,1536,4.6)
   for(let i=0;i<90;i++){const x=i*1536/90+2.5;c.save();c.translate(x,y);c.transform(1,-.035*e,0,1,0,0);c.fillStyle='rgba(6,3,2,.75)';c.fillRect(-1.4,-1,14.2,2.8);const v=round(226-26*r());c.fillStyle=`rgb(${v},${v-6},${v-19})`;c.fillRect(0,-1.1,11.4,2);c.fillStyle='rgba(120,100,76,.55)';c.fillRect(0,.5,11.4,.45);c.restore()}}
 }else if(skin==='paint'||skin==='enamel'){
  const n=skin==='paint'?3:6,w=1536/n
  // One board had its second coat from the next tin.
  for(let i=0;i<n;i++){c.fillStyle=r()<.5?`rgba(255,250,236,${.045*r()})`:`rgba(10,8,6,${.09*r()})`;c.fillRect(i*w,0,w,128)}
  if(skin==='paint')for(let i=0;i<120;i++){c.fillStyle=r()<.5?'rgba(255,252,242,.011)':'rgba(10,8,5,.014)';c.fillRect(1536*r(),0,22+18*r(),128)}
  for(let i=0;i<=n;i++){const x=i*w;c.fillStyle='rgba(6,5,4,.78)';c.fillRect(x-1.1,0,2.2,128);c.fillStyle=dark?'rgba(255,250,236,.26)':'rgba(255,255,255,.5)';c.fillRect(x+1.2,0,1,128);c.fillStyle='rgba(10,8,5,.22)';c.fillRect(x-3.4,0,2.2,128)
   for(const e of [-1,1])for(const y of skin==='paint'?[14,64,114]:[12,116]){c.fillStyle='rgba(8,6,4,.42)';c.beginPath();c.ellipse(x+e*9,y+.5,2.5,1.4,0,0,2*PI);c.fill();c.fillStyle=skin==='paint'?tone(h.paper,1.22):'#b9b6ab';c.beginPath();c.ellipse(x+e*9,y,1.9,1.05,0,0,2*PI);c.fill()}}
  if(skin==='enamel'){
   // Glass over steel: the light of the sky lies in the upper half, and where a wheelbarrow met it the steel is black.
   const g=c.createLinearGradient(0,0,0,128);g.addColorStop(0,'rgba(220,232,240,.13)');g.addColorStop(.42,'rgba(220,232,240,.03)');g.addColorStop(1,'rgba(0,0,0,.10)');c.fillStyle=g;c.fillRect(0,0,1536,128)
   for(let i=0;i<5;i++){const x=round(r()*n)*w+(r()-.5)*24,y=r()<.6?112+10*r():20+80*r(),s=1.4+3*r()*r();c.fillStyle='rgba(98,58,34,.8)';c.beginPath();c.ellipse(x,y,s*1.9,s,r(),0,2*PI);c.fill();c.fillStyle='#17130f';c.beginPath();c.ellipse(x,y,s*1.3,s*.62,r(),0,2*PI);c.fill()}}
 }else if(skin==='cloth'){
  for(let i=0;i<88;i++){const x=1536*i/88;c.strokeStyle=`rgba(8,12,20,${.02+.03*(1+sin(i*5.3))})`;c.lineWidth=3+2*sin(i*11);c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x+8*cos(i),67,x+sin(i*4.5)*11,128);c.stroke()}
  // It is laced every metre and pulls towards each eyelet.
  for(const y of [6,122])for(let i=0;i<=9;i++){const x=min(1526,max(10,i*170.6)),e=y<64?1:-1;for(let q=-2;q<=2;q++){c.strokeStyle=q%2?'rgba(255,250,238,.10)':'rgba(4,6,10,.16)';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+q*10,y+e*12,x+q*(26+8*r()),y+e*(24+14*r()));c.stroke()}
   for(const [s,t] of [[2.9,'#2c3236'],[2.4,'#c9c6ba'],[1.3,'#101417']] as const){c.fillStyle=t;c.beginPath();c.ellipse(x,y,s*1.94,s,0,0,2*PI);c.fill()}}
  for(const y of [0,123.8]){c.fillStyle='rgba(8,10,14,.24)';c.fillRect(0,y,1536,4.2)}for(const y of [9.5,118])for(let i=0;i<256;i++){c.fillStyle='rgba(248,240,220,.42)';c.fillRect(i*6,y,3.6,.6)}
 }else if(skin==='oak'){
  for(let j=0;j<4;j++)for(let i=0,x=0;x<1536;i++){const w=330+420*r(),y=j*32;c.fillStyle=r()<.5?`rgba(255,226,176,${.14*r()})`:`rgba(70,38,14,${.20*r()})`;c.fillRect(x,y,w,32)
   for(let q=0;q<26;q++){const v=y+2+28*r(),a=.05+.13*r();c.strokeStyle=`rgba(74,42,18,${a})`;c.lineWidth=.4+.8*r();const k=(r()-.5)*5;c.beginPath();c.moveTo(x,v);c.bezierCurveTo(x+w*.3,v+k,x+w*.6,v-k,x+w,v+k*.4);c.stroke()}
   if(r()<.35){const X=x+w*r(),Y=y+16;for(let q=5;q>0;q--){c.strokeStyle=`rgba(64,34,14,${.5-.07*q})`;c.lineWidth=.9;c.beginPath();c.ellipse(X,Y,q*3.6,q*1.5,.1,0,2*PI);c.stroke()}c.fillStyle='rgba(44,22,10,.85)';c.beginPath();c.ellipse(X,Y,3.6,1.8,0,0,2*PI);c.fill()}
   x+=w;c.fillStyle='rgba(20,11,5,.7)';c.fillRect(x-.8,y,1.5,32);if(j){c.fillStyle='rgba(20,11,5,.62)';c.fillRect(0,y-.6,1536,1.4);c.fillStyle='rgba(255,236,200,.22)';c.fillRect(0,y+.9,1536,.7)}}
 }else weather(c,skin,row)
}
// A season of it: the sand that every hoof throws, the wheel of a barrow, a boot, twice a horse.
function wear(c:C2,h:House,row:number,own:string){
 const r=dice(row*5+19),dark=light(h.paper)<.25,dust=soils[dark?0:1],k=dark?1:.8
 const g=c.createLinearGradient(0,84,0,128);g.addColorStop(0,`rgba(${dust},0)`);g.addColorStop(.7,`rgba(${dust},${.13*k})`);g.addColorStop(1,`rgba(${dust},${.42*k})`);c.fillStyle=g;c.fillRect(0,84,1536,44)
 // It lies higher where the horses turn towards the board.
 for(let i=0;i<15;i++){const x=1536*r(),a=50+130*r(),b=12+26*r()*r(),q=c.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,`rgba(${dust},${(.10+.16*r())*k})`);q.addColorStop(1,`rgba(${dust},0)`);c.save();c.translate(x,128);c.scale(a,b);c.fillStyle=q;c.fillRect(-1,-1,2,1);c.restore()}
 for(let i=0;i<420;i++){const y=128-78*r()**3.4*(.4+.6*r()),s=.35+.8*r()**3;c.fillStyle=`rgba(${dust},${(.12+.30*r())*k})`;c.beginPath();c.ellipse(1536*r(),y,s*1.94,s,0,0,2*PI);c.fill()}
 // Long rubs of a barrow or a pole that was carried past, and a few short ones.
 for(let i=0;i<9;i++){const x=1536*r(),y=60+52*r(),l=18+150*r()*r();c.strokeStyle=dark?`rgba(226,212,188,${.07+.10*r()})`:`rgba(60,50,40,${.08+.12*r()})`;c.lineWidth=.5+.9*r();c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l*.5,y+3*(r()-.5),x+l,y+5*(r()-.5));c.stroke()}
 // Rain has run from the top edge, once.
 for(let i=0;i<7;i++){const x=1536*r(),l=16+50*r(),q=c.createLinearGradient(0,0,0,l);q.addColorStop(0,dark?'rgba(232,222,204,.13)':'rgba(70,60,46,.15)');q.addColorStop(1,'rgba(120,110,96,0)');c.fillStyle=q;c.fillRect(x,3,1.5+3*r(),l)}
 // A shoe against the board: two bars of the iron, a smear, splinters of the coat.
 if(row===2||row===town)for(const [x,y,a] of row===2?[[1180,82,.3],[1214,96,-.5]]:[[1420,88,.8]]){c.save();c.translate(x,y);c.scale(1.94,1);c.rotate(a);c.lineCap='round'
  c.strokeStyle='rgba(12,9,7,.62)';c.lineWidth=2.1;c.beginPath();c.arc(0,0,5.2,-.5,PI+.5);c.stroke();c.strokeStyle=own;c.lineWidth=.8;c.beginPath();c.arc(.4,.9,5.2,-.2,PI+.2);c.stroke();c.fillStyle='rgba(12,9,7,.20)';c.beginPath();c.ellipse(1,-6,3.4,7,.2,0,2*PI);c.fill();c.restore()}
}
// The colour of the boards all in one picture, for the front and for the back.
function sheet(site:number,low:boolean){
 const own=stock(site),h=houseOf(site),firms=boardsAt(site).slice(1),width=low?1024:1536,band=low?176:256
 const map=canvasTexture(width,band*bands,ctx=>{
  ctx.scale(width/1536,band/128)
  // The scale is not square: 2.07 undoes it for letters and signs.
  const wide=(x:number,w:number,draw:(w:number,h:number)=>void)=>{ctx.save();ctx.translate(x,0);ctx.beginPath();ctx.rect(0,0,w,128);ctx.clip();ctx.scale(2.07,1);draw(w/2.07,128);ctx.restore()}
  for(let row=0;row<bands;row++){
   ctx.save();ctx.translate(0,row*128);ctx.beginPath();ctx.rect(0,0,1536,128);ctx.clip()
   if(row===8){reverse(ctx,own,site,parseInt((light(h.ink)<light(h.paper)?h.ink:h.paper).slice(1),16),wide);ctx.restore();continue}
   ground(ctx,h,row)
   if(row<town)wide(0,1536,(w,q)=>letter(ctx,h,w,q,places[row],h.skin==='leather'?.80:1))
   else if(row===show)wide(0,1536,(w,q)=>{ctx.translate(w*.09,q*.13);paintShow(ctx,site,w*.82,q*.76,h.ink)})
   else if(row<show)for(const i of [0,1])wide(i*768,768,(w,q)=>{ctx.translate(w*.08,q*.23);const f=firms[(row-town)*2+i];paintBoard(ctx,{...f,line:undefined},w*.84,q*.54,true)})
   wear(ctx,h,row,tone(h.paper,.35,1));ctx.restore()
  }
 })
 map.anisotropy=low?4:8;return map
}

// The relief: one picture for a metre and a half of board, repeated. It is worked out as
// a height and turned into the slope of the surface, so nothing of it is geometry.
const reliefs=new Map<Skin,T.DataTexture>()
function relief(skin:Skin){
 const was=reliefs.get(skin);if(was)return was
 const N=512,h=new Float32Array(N*N),grid=(q:number,seed:number)=>{const r=dice(seed),v=Float32Array.from({length:q*q},r);return (x:number,y:number)=>{x*=q;y*=q;const i=floor(x),j=floor(y);let a=x-i,b=y-j;a*=a*(3-2*a);b*=b*(3-2*b);const at=(i:number,j:number)=>v[(j%q)*q+i%q];return (at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b}}
 const a=grid(96,3),b=grid(200,5),c=grid(18,9),d=grid(6,4),dent=(v:number,w:number)=>exp(-v*v/(w*w))
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i/N,y=j/N;let q=0
  if(skin==='leather'){
   // Pores and creases, softer in the middle of the hide; it rolls over the edge, and the thread pulls it in.
   q=.55*abs(a(x,y)-.5)+.40*b(x,y)+.5*c(x,y);for(const e of [12/128,114/128]){const t=y-e,u=x*15%1;q-=2.6*dent(t,.020);q+=(u>.02&&u<.70?1:0)*2.9*max(0,1-(t/.0105)**2)*min(1,min(u-.02,.70-u)*14)-1.2*dent(t,.05)*(.5+.5*cos(2*PI*(u-.36)))}
   q-=3.2*(dent(y,.026)+dent(1-y,.026))
  }else if(skin==='paint')q=.30*c(x*3%1,y*2%1)+.42*a(x,y)+.8*d(x,y)-3*(dent(y,.018)+dent(1-y,.018))
  else if(skin==='enamel')q=1.1*d(x,y)+.5*c(x,y)-4*(dent(y,.03)+dent(1-y,.03))-3.5*(dent(x%.5,.010)+dent(.5-x%.5,.010))
  else if(skin==='cloth')q=.26*(sin(x*2*PI*170)*sin(y*2*PI*170)>0?1:0)+2.4*d(x,y)+.8*c(x,y)-1.8*(dent(y-.075,.010)+dent(y-.925,.010))
  else if(skin==='oak')q=.7*a(x*.08%1,y)+.5*b(x*.05%1,y)-2.6*dent((y*4)%1,.03)-2.6*dent(1-(y*4)%1,.03)
  else if(skin==='plank')q=.8*a(x*.06%1,y)+.4*c(x,y)-3.0*dent((y*4)%1,.04)-3.0*dent(1-(y*4)%1,.04)
  else q=2.4*d(x,y)+1.8*c(x,y)+.8*a(x,y)
  h[j*N+i]=q}
 const data=new Uint8Array(4*N*N),k=.95;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=(h[j*N+(i+1)%N]-h[j*N+(i+N-1)%N])*k,v=(h[((j+1)%N)*N+i]-h[((j+N-1)%N)*N+i])*k,l=hypot(u,v,1),o=4*(j*N+i);data[o]=round(127.5-127.5*u/l);data[o+1]=round(127.5+127.5*v/l);data[o+2]=round(127.5+127.5/l);data[o+3]=255}
 // Row 0 is the top of the board, and the last row of a picture made of numbers.
 const flip=new Uint8Array(data.length),line=4*N;for(let j=0;j<N;j++)flip.set(data.subarray(j*line,(j+1)*line),(N-1-j)*line)
 const t=new T.DataTexture(flip,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(6,bands);t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;reliefs.set(skin,t);return t
}
const rough:Record<Skin,number>={leather:.56,paint:.46,cloth:.9,oak:.62,enamel:.22,plank:.6,wall:.95},deep:Record<Skin,number>={leather:.9,paint:.42,cloth:.6,oak:.6,enamel:.30,plank:.7,wall:.8}
const coats=new WeakMap<T.Object3D,T.Material>()
// One for the whole ring, whoever asks first.
export function boardCoat(sc:T.Object3D,site:number,low:boolean){
 const was=coats.get(sc);if(was)return was as T.MeshStandardMaterial|T.MeshLambertMaterial
 const map=sheet(site,low),{skin}=houseOf(site),m=low?new T.MeshLambertMaterial({map,side:T.DoubleSide}):new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:rough[skin],metalness:0,normalMap:relief(skin),normalScale:new T.Vector2(deep[skin],deep[skin])})
 // Ink does not come through to the back. That has a band of its own.
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`{vec2 px=dFdx(vMapUv),py=dFdy(vMapUv);diffuseColor*=textureGrad(map,gl_FrontFacing?vMapUv:vec2(1.-vMapUv.x,fract(vMapUv.y*${bands}.)/${bands}.),px,py);}`)}
 m.customProgramCacheKey=()=>'printed-boards';m.name='Boards of the show';m.vertexColors=true;coats.set(sc,m);return m
}

// Where the board is the edge of the sand itself: three metre lengths on the line of the
// rail, each set down by hand, so each leans a little otherwise. side 4 is the lane.
export type Length={side:number,start:number,finish:number}
export const curb={foot:.015,top:1.075,face:-.066}
export function sandBoards(site:number,runs:Length[],place:(side:number,x:number,z:number)=>readonly [number,number],mat:T.Material,low:boolean){
 const p:number[]=[],uv:number[]=[],ink:number[]=[],idx:number[]=[],r=dice(site*13+5)
 for(const {side,start,finish} of runs){
  const n=max(1,round((finish-start)/3)),w=(finish-start)/n,whole=round(n/3)
  for(let i=0;i<n;i++){
   const j=floor(i/3),band=side===4||n<3?plain:bandOf(site,side,j,whole),third=i%3,x0=start+i*w+.004,x1=start+(i+1)*w-.004,lean=.010*r(),twist=.007*(r()-.5),drop=.006*r(),k=.94+.10*r()
   for(const back of [0,1]){
    const o=p.length/3,b=back?8:band
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){const [X,Z]=place(side,u?x1:x0,curb.face-.004-lean*v-(u-.5)*twist-abs(twist)*.5-back*.022);p.push(X,(v?curb.top:curb.foot)-drop,Z);const U=(third+.002+.996*u)/3;uv.push(back?1-U:U,1-(b+.03+.94*(1-v))/bands);ink.push(k,k,k)}
    back?idx.push(o,o+2,o+1,o,o+3,o+2):idx.push(o,o+1,o+2,o,o+2,o+3)
   }
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(ink,3));g.setIndex(idx);g.computeVertexNormals()
 const m=new T.Mesh(g,mat);m.name='Ring boards';m.castShadow=false;m.receiveShadow=!low;return m
}
