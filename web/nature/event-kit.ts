// WHAT STANDS BEHIND THE PUBLIC, as shapes: tents with drawn-up peaks in white and dark cloth, trade stands under awnings,
// cars with round shoulders and dark glass, a horse lorry with its ramp down, a screen on a frame, the tower of the
// commentator, flags, a van that sells something hot. One material draws all of it, its signs and its cloth, so that a whole
// place is one mesh. Everything is told in metres of its own: x to the right, y up, z towards those who look at it.
// Where it stands is in event.ts. Every name on it is invented.
import * as T from 'three'
import {rand} from '../mesh'
import type {C} from '../wild-houses'
import {windShader,breath} from './wind'

export type V=[number,number,number]
const {sin,cos,PI,abs,max,min,hypot,round,floor}=Math,tau=2*PI
// rough: 0 a mirror, 1 chalk. thin: how much light comes through from behind. wave: metres that the wind moves it. glow: light of its own.
export type Matter={rough?:number,thin?:number,wave?:number,glow?:number}
type Cell=readonly [x:number,y:number,w:number,h:number]
const W=2048,H=1024,blank:Cell=[2010,410,8,8]
export const cells={screen:[0,0,768,432],event:[784,0,1264,192],event2:[784,200,1264,192],menu:[1816,440,224,320]} as const satisfies Record<string,Cell>
export const sponsor=(i:number):Cell=>[i%2*512,440+(floor(i/2)%4)*128,512,126],feather=(i:number):Cell=>[1040+128*(i%6),440,126,512],shop=(i:number):Cell=>[i%6*320,960,318,60]
const tone=(c:C,k:number):C=>[c[0]*k,c[1]*k,c[2]*k]
export class Fair{
 p:number[]=[];n:number[]=[];c:number[]=[];uv:number[]=[];s:number[]=[]
 private x=0;private y=0;private z=0;private cs=1;private sn=0;private pitch=0
 constructor(readonly low:boolean){}
 // Where the next things stand, and how the ground falls under them.
 stand(x:number,y:number,z:number,turn:number,pitch=0){this.x=x;this.y=y;this.z=z;this.cs=cos(turn);this.sn=sin(turn);this.pitch=pitch}
 private put(a:V,n:V,c:C,u:number,v:number,cell:Cell,m:Matter){
  const y=a[1]+a[0]*this.pitch;this.p.push(this.x+a[0]*this.cs+a[2]*this.sn,this.y+y,this.z-a[0]*this.sn+a[2]*this.cs);this.n.push(n[0]*this.cs+n[2]*this.sn,n[1],-n[0]*this.sn+n[2]*this.cs);this.c.push(...c)
  this.uv.push((cell[0]+cell[2]*u)/W,1-(cell[1]+cell[3]*(1-v))/H);this.s.push(m.rough??.9,m.thin??0,m.wave??0,m.glow??0)}
 // Corners anticlockwise from the lower left, as one looks at it.
 quad(a:V,b:V,c:V,d:V,t:C,m:Matter={},cell:Cell=blank){
  const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...n)||1,N=n.map(e=>e/l) as V
  for(const [p,s,q] of [[a,0,0],[b,1,0],[c,1,1],[a,0,0],[c,1,1],[d,0,1]] as const)this.put(p,N,t,s,q,cell,m)}
 tri(a:V,b:V,c:V,t:C,m:Matter={}){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...n)||1,N=n.map(e=>e/l) as V;for(const p of [a,b,c])this.put(p,N,t,0,0,blank,m)}
 // A sheet that bends. Its light is round and each of its fields has one colour.
 sheet(nu:number,nv:number,f:(u:number,v:number)=>V,t:C|((i:number,j:number)=>C),m:Matter|((i:number,j:number)=>Matter)={},cell:Cell=blank,free?:(u:number,v:number)=>number){
  const at=(u:number,v:number)=>{const e=.004,a=f(min(1,u+e),v),b=f(max(0,u-e),v),c=f(u,min(1,v+e)),d=f(u,max(0,v-e)),x=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],y=[c[0]-d[0],c[1]-d[1],c[2]-d[2]],n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=hypot(...n)||1;return {p:f(u,v),n:n.map(k=>k/l) as V,u,v}}
  const row=Array.from({length:nv+1},(_,j)=>Array.from({length:nu+1},(_,i)=>at(i/nu,j/nv)))
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const c=typeof t==='function'?t(i,j):t,o=typeof m==='function'?m(i,j):m;for(const q of [row[j][i],row[j][i+1],row[j+1][i+1],row[j][i],row[j+1][i+1],row[j+1][i]])this.put(q.p,q.n,c,q.u,q.v,cell,free?{...o,wave:(o.wave??0)*free(q.u,q.v)}:o)}}
 box(x:number,y:number,z:number,w:number,h:number,d:number,t:C,m:Matter={},turn=0){
  const c=cos(turn),s=sin(turn),q=(i:number,j:number,k:number):V=>[x+i*w/2*c+k*d/2*s,y+j*h/2,z-i*w/2*s+k*d/2*c]
  this.quad(q(-1,-1,1),q(1,-1,1),q(1,1,1),q(-1,1,1),t,m);this.quad(q(1,-1,-1),q(-1,-1,-1),q(-1,1,-1),q(1,1,-1),t,m);this.quad(q(1,-1,1),q(1,-1,-1),q(1,1,-1),q(1,1,1),t,m);this.quad(q(-1,-1,-1),q(-1,-1,1),q(-1,1,1),q(-1,1,-1),t,m);this.quad(q(-1,1,1),q(1,1,1),q(1,1,-1),q(-1,1,-1),t,m)}
 rod(a:V,b:V,r:number,t:C,m:Matter={rough:.45},n=this.low?3:5){
  const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...d)||1,Y=d.map(e=>e/l),A=abs(Y[1])>.9?[1,0,0]:[0,1,0],X_=[Y[1]*A[2]-Y[2]*A[1],Y[2]*A[0]-Y[0]*A[2],Y[0]*A[1]-Y[1]*A[0]],k=hypot(...X_)||1,X=X_.map(e=>e/k),Z=[X[1]*Y[2]-X[2]*Y[1],X[2]*Y[0]-X[0]*Y[2],X[0]*Y[1]-X[1]*Y[0]],w=(i:number):V=>[0,1,2].map(e=>X[e]*cos(i/n*tau)+Z[e]*sin(i/n*tau)) as V
  for(let i=0;i<n;i++){const u=w(i),v=w(i+1),P=(o:V,e:V):V=>[o[0]+e[0]*r,o[1]+e[1]*r,o[2]+e[2]*r];for(const [p,e] of [[P(a,u),u],[P(b,u),u],[P(b,v),v],[P(a,u),u],[P(b,v),v],[P(a,v),v]] as const)this.put(p,e,t,0,0,blank,m)}}
 // A round of cloth, a barrel, a wheel seen from outside.
 disc(x:number,y:number,z:number,r:number,face:1|-1,t:C,m:Matter,n:number,axis:'z'|'x'='z'){for(let i=0;i<n;i++){const a=i/n*tau*face,b=(i+1)/n*tau*face,p=(e:number):V=>axis==='z'?[x+r*cos(e),y+r*sin(e),z]:[x,y+r*sin(e),z-r*cos(e)];this.tri([x,y,z],p(a),p(b),t,m)}}
 geometry(){const g=new T.BufferGeometry();for(const [k,a,n] of [['position',this.p,3],['normal',this.n,3],['color',this.c,3],['uv',this.uv,2],['stuff',this.s,4]] as const)g.setAttribute(k,new T.Float32BufferAttribute(a,n));return g}
}
// ── What every land brings ─────────────────────────────────────────────────────────────
export type Kind='hatch'|'estate'|'jeep'|'pickup'|'van'
export type Set={name:string,line:string,ink:string,ink2:string,paper:string,tents:readonly C[],trim:readonly C[],stripe:readonly [C,C],cars:readonly C[],kinds:readonly Kind[],lorry:readonly [C,C],truck:readonly [C,C],firms:readonly string[],shops:readonly string[],food:string,dishes:readonly string[],sky:readonly [string,string,string]}
const pale:C=[.72,.71,.68],cream:C=[.68,.63,.52],night:C=[.018,.022,.030],navy:C=[.018,.030,.072],bottle:C=[.018,.055,.034],wine:C=[.15,.016,.022],silver:C=[.42,.43,.44],coal:C=[.018,.019,.021],snow:C=[.68,.68,.66],slate:C=[.075,.088,.10],moss:C=[.040,.066,.045],stone:C=[.32,.29,.24],sky:C=[.10,.21,.34],red:C=[.36,.022,.020],teal:C=[.03,.17,.18]
export const sets:Record<string,Set>={
 alps:{name:'LARCH VALLEY',line:'THREE DAY EVENT',ink:'#1d3a34',ink2:'#8a2f22',paper:'#f3ecd8',tents:[pale,pale,cream,night],trim:[[.03,.09,.08],[.32,.06,.035]],stripe:[[.03,.09,.08],pale],cars:[snow,silver,wine,coal,slate,stone,snow],kinds:['pickup','jeep','pickup','estate','jeep'],lorry:[snow,[.10,.17,.16]],truck:[teal,cream],firms:['BIG SKY FEEDS','TALLOW LANE BOOTS','OX & ELDER TACK','PINE CREEK HAY','NORTHGATE VETS','LODGEPOLE TIMBER','SADDLE CREEK','GLACIER WOOL'],shops:['TACK & HATS','BOOTS','WOOL','JERKY','FEEDS','COFFEE'],food:'BISON BURGERS',dishes:['Bison burger','Huckleberry pie','Chili','Coffee'],sky:['#6fa3cf','#dfe9ee','#41603a']},
 jungle:{name:'SERRA VERDE',line:'CROSS COUNTRY',ink:'#0c4d38',ink2:'#c07a12',paper:'#f7f0dc',tents:[pale,pale,pale,[.02,.13,.10]],trim:[[.02,.17,.10],[.60,.34,.03]],stripe:[[.62,.38,.04],pale],cars:[snow,snow,silver,coal,slate,wine,snow],kinds:['hatch','hatch','jeep','van','estate'],lorry:[snow,[.02,.17,.10]],truck:[[.60,.34,.03],pale],firms:['CASA DO CAVALO','VERDE RACOES','BOTA & SELA','CAFE DA SERRA','MATA CLARA','SOL E SELA','RIO CLARO','PONTO DO CORRENTE'],shops:['SELARIA','BOTAS','CHAPEUS','SUCOS','FEIRA','CAFE'],food:'PASTEL & CALDO',dishes:['Pastel de queijo','Caldo de cana','Agua de coco','Cafe'],sky:['#8bb8d8','#f1e4c8','#2f5f38']},
 shore:{name:'SALTMARSH',line:'HORSE TRIALS',ink:'#17324f',ink2:'#a3392a',paper:'#f6f1e3',tents:[pale,cream,pale,navy],trim:[[.03,.09,.19],[.42,.075,.045]],stripe:[[.03,.09,.19],pale],cars:[silver,navy,snow,moss,sky,coal,stone],kinds:['estate','jeep','hatch','van','estate'],lorry:[navy,pale],truck:[sky,pale],firms:['HARBOUR FEEDS','GULL & GIRTH','SAMPHIRE SADDLERY','MARRAM BOOTS','STAITHE MARINE','FLINT & SON','LONG BARROW VETS','SEVEN TIDES'],shops:['OILSKINS','BOOTS','SADDLERY','PRINTS','CRAB','TEA'],food:'CRAB & CHIPS',dishes:['Dressed crab','Haddock & chips','Tea, mug','Flapjack'],sky:['#86a9c4','#e9eceb','#b59a6b']},
 autumn:{name:'FOXGLEN PARK',line:'HORSE TRIALS',ink:'#1f3b2a',ink2:'#6e1f22',paper:'#f4ead0',tents:[pale,pale,cream,bottle],trim:[[.03,.085,.045],[.28,.025,.030]],stripe:[[.03,.085,.045],pale],cars:[moss,silver,coal,snow,navy,slate,stone,wine],kinds:['estate','jeep','jeep','estate','van'],lorry:[bottle,cream],truck:[wine,cream],firms:['HARROW & BELL','OATFIELD FEEDS','TWELVE ACRE','THREE OAKS','BRIDLEWAY VETS','ASHLAR & CO','COPPER BEECH','FENWICK TWEED'],shops:['TWEED','BOOTS','SADDLERY','CHEESE','PRINTS','CIDER'],food:'HOG ROAST',dishes:['Hog roast roll','Apple crumble','Hot cider','Tea'],sky:['#9db2bd','#f3dfb9','#6b5a2c']},
 blossom:{name:'KUROMORI',line:'HORSE TRIALS',ink:'#7a1d17',ink2:'#2a3350',paper:'#f9f2e4',tents:[pale,pale,pale,[.23,.035,.030]],trim:[[.34,.040,.032],[.04,.055,.13]],stripe:[[.36,.045,.035],pale],cars:[snow,snow,coal,silver,slate,navy,snow],kinds:['hatch','van','hatch','estate'],lorry:[snow,[.34,.040,.032]],truck:[[.34,.040,.032],pale],firms:['ASAMA FEEDS','KITA SADDLERY','HOSHI BOOTS','YAMA TIMBER','SAKURA VETS','NAKA & SON','KAZE RUGS','MORI TEA'],shops:['SADDLES','BOOTS','PAPER','TEA','SWEETS','NOODLES'],food:'SOBA & TEA',dishes:['Hot soba','Dango','Onigiri','Green tea'],sky:['#9cc0dc','#fbe6ea','#5a7a46']},
 lavender:{name:'COLLE APERTO',line:'CONCORSO COMPLETO',ink:'#6b2f1f',ink2:'#2e4a34',paper:'#f8f0db',tents:[pale,cream,pale,[.035,.080,.050]],trim:[[.035,.13,.065],[.34,.045,.030]],stripe:[[.42,.27,.05],pale],cars:[silver,snow,wine,slate,coal,sky,red],kinds:['hatch','hatch','estate','van','jeep'],lorry:[silver,[.34,.045,.030]],truck:[cream,[.34,.045,.030]],firms:['SELLERIA MORI','OLIO DEL COLLE','FIENO & BIADA','STIVALI ROSSI','PIETRA CHIARA','VIGNA ALTA','TRE CIPRESSI','CASALE NUOVO'],shops:['SELLERIA','STIVALI','OLIO','VINO','GELATO','PANE'],food:'PORCHETTA',dishes:['Porchetta','Supplì','Gelato','Caffè'],sky:['#7fb0dc','#f3e6cc','#7a7a3c']},
 heather:{name:'GLEN ARDOCH',line:'HORSE TRIALS',ink:'#1c2c48',ink2:'#4a2342',paper:'#f0e8d6',tents:[pale,pale,cream,navy],trim:[[.025,.045,.12],[.11,.035,.10]],stripe:[[.025,.045,.12],pale],cars:[moss,moss,silver,coal,snow,slate,navy],kinds:['jeep','jeep','estate','pickup','van'],lorry:[navy,[.50,.42,.26]],truck:[[.05,.07,.10],cream],firms:['ARDOCH TWEED','HEATHER HONEY','OATS & BARLEY','STAG & STIRRUP','BURNSIDE VETS','CAIRN BOOTS','PEAT & PINE','LOCHSIDE WOOL'],shops:['TWEED','BOOTS','SADDLERY','HONEY','WOOL','SOUP'],food:'VENISON ROLLS',dishes:['Venison roll','Cullen skink','Shortbread','Tea'],sky:['#8b9cae','#e6e2dc','#6a4c62']},
 bluegrass:{name:'ELKHORN CREEK',line:'THREE DAY EVENT',ink:'#0f3b2a',ink2:'#7c1a24',paper:'#f6efda',tents:[pale,pale,pale,night],trim:[[.022,.085,.055],[.30,.028,.042]],stripe:[[.022,.085,.055],pale],cars:[snow,coal,silver,slate,wine,stone,navy,red],kinds:['jeep','pickup','jeep','estate','hatch'],lorry:[snow,[.022,.085,.055]],truck:[red,pale],firms:['ELKHORN FEEDS','LIMESTONE BOOTS','OLD FENCE SADDLERY','BLUE HOLLOW HAY','CANE RUN VETS','FOUR BOARD CO','DOGWOOD & DAUGHTERS','WHITE OAK STAVES'],shops:['TACK','HATS','BOOTS','PRINTS','LEMONADE','ICE CREAM'],food:'BARBECUE',dishes:['Brisket roll','Burgoo','Lemonade','Sweet tea'],sky:['#7fb2e0','#eef3f2','#3f7034']}
}
// ── The sheet with everything that is printed ──────────────────────────────────────────
function printed(o:Set,land:string){
 if(typeof document==='undefined')return new T.Texture()
 const art=document.createElement('canvas');art.width=W;art.height=H;const c=art.getContext('2d')!,q=rand(land.length*733+9),font='"Gill Sans","Gill Sans MT","Optima","Trebuchet MS",Arial,sans-serif'
 const fit=(s:string,x:number,y:number,wide:number,size:number,space=0,weight=700)=>{c.letterSpacing=space+'px';c.font=`${weight} ${size}px ${font}`;const w=c.measureText(s).width;if(w>wide){const k=wide/w;c.letterSpacing=space*k+'px';c.font=`${weight} ${size*k}px ${font}`}c.fillText(s,x,y)}
 c.fillStyle='#fff';c.fillRect(0,0,W,H);c.textAlign='center';c.textBaseline='middle'
 // The mark of the event: a horse's head would be somebody's. Three strokes that leap over a bar.
 const mark=(x:number,y:number,s:number,ink:string)=>{c.strokeStyle=ink;c.lineCap='round';c.lineWidth=s*.13;for(let i=0;i<3;i++){c.beginPath();c.moveTo(x-s*(.62-.18*i),y+s*(.28-.05*i));c.quadraticCurveTo(x-s*.05+s*.05*i,y-s*(.72-.20*i),x+s*(.62-.05*i),y+s*(.18+.05*i));c.stroke()}c.lineWidth=s*.10;c.beginPath();c.moveTo(x-s*.5,y+s*.48);c.lineTo(x+s*.55,y+s*.48);c.stroke()}
 for(const [[x,y,w,h],a,b] of [[cells.event,o.ink,o.paper],[cells.event2,o.paper,o.ink]] as const){c.fillStyle=a;c.fillRect(x,y,w,h);mark(x+112,y+h/2-4,82,b);c.fillStyle=b;fit(o.name,x+w/2+70,y+h*.40,w-330,104,10);fit(o.line,x+w/2+70,y+h*.78,w-420,40,14,600)}
 // What the screen shows: the fence, a horse over it, the clock.
 {const [x,y,w,h]=cells.screen,g=c.createLinearGradient(0,y,0,y+h*.62);g.addColorStop(0,o.sky[0]);g.addColorStop(1,o.sky[1]);c.fillStyle=g;c.fillRect(x,y,w,h);c.fillStyle=o.sky[2];c.fillRect(x,y+h*.60,w,h*.4);for(let i=0;i<46;i++){const X=x+w*q(),r=14+38*q();c.fillStyle=['#2c4427','#3b5630','#24381f'][i%3];c.beginPath();c.arc(X,y+h*.60-r*.25,r,0,tau);c.fill()}for(let i=0;i<700;i++){c.fillStyle=q()<.5?'rgba(255,255,220,.10)':'rgba(10,20,0,.14)';c.fillRect(x+w*q(),y+h*(.62+.38*q()),4+12*q(),2)}
  c.save();c.translate(x+w*.52,y+h*.50);c.fillStyle='#8a6036';c.fillRect(-150,70,300,44);c.fillStyle='#c79a5e';c.fillRect(-150,66,300,10);for(const s of [-158,150]){c.fillStyle='#f4f2ea';c.fillRect(s,-28,8,150)}
  // The pair, a dark shape against the light.
  c.fillStyle='#3a2015';c.beginPath();c.ellipse(-6,-6,78,31,-.22,0,tau);c.fill();c.beginPath();c.moveTo(52,-34);c.quadraticCurveTo(84,-78,112,-84);c.lineTo(146,-62);c.lineTo(138,-50);c.lineTo(108,-54);c.quadraticCurveTo(94,-28,70,-2);c.closePath();c.fill();c.lineCap='round';c.lineWidth=13;c.strokeStyle='#3a2015';for(const p of [[[48,6],[84,26],[62,46]],[[40,10],[70,36],[46,52]],[[-66,14],[-104,34],[-142,42]],[[-56,18],[-90,46],[-126,60]]]){c.beginPath();c.moveTo(p[0][0],p[0][1]);c.lineTo(p[1][0],p[1][1]);c.lineTo(p[2][0],p[2][1]);c.stroke()}c.lineWidth=9;c.beginPath();c.moveTo(-78,-6);c.quadraticCurveTo(-112,-14,-128,16);c.stroke();c.fillStyle='#f0ede4';c.beginPath();c.ellipse(8,-38,13,24,.4,0,tau);c.fill();c.fillStyle=o.ink2;c.beginPath();c.ellipse(26,-66,17,27,.75,0,tau);c.fill();c.fillStyle='#15181b';c.beginPath();c.arc(46,-98,14,0,tau);c.fill();c.restore()
  c.fillStyle='rgba(8,12,16,.86)';c.fillRect(x,y+h-74,w,74);c.fillStyle=o.ink2;c.fillRect(x,y+h-74,96,74);c.fillStyle='#fff';fit('41',x+48,y+h-36,80,50);c.textAlign='left';fit(o.name,x+118,y+h-36,340,38,3,600);c.textAlign='right';fit('4:12',x+w-24,y+h-36,150,50);c.textAlign='center'}
 const inks:readonly (readonly [string,string])[]=[[o.ink,o.paper],['#f7f5ee',o.ink],[o.ink2,'#f7f2e4'],['#f7f5ee','#23272b'],['#22262a','#f2efe6'],[o.paper,o.ink2],['#f7f5ee',o.ink2],[o.ink,'#f2d98c']]
 o.firms.forEach((s,i)=>{const [x,y,w,h]=sponsor(i),[a,b]=inks[i%8];c.fillStyle=a;c.fillRect(x,y,w,h);c.fillStyle=b;fit(s,x+w/2,y+h*.52,w-70,64,4);c.fillRect(x+26,y+h-19,w-52,4);c.fillRect(x+26,y+15,w-52,4)})
 for(let i=0;i<6;i++){const [x,y,w,h]=feather(i),[a,b]=inks[[0,2,1,7,5,4][i]];c.fillStyle=a;c.fillRect(x,y,w,h);c.save();c.translate(x+w/2,y+h*.50);c.rotate(-PI/2);c.fillStyle=b;fit(i%2?o.firms[i]:o.name,-20,4,h-170,62,5);c.restore();mark(x+w/2,y+58,36,b)}
 {const [x,y,w,h]=cells.menu;c.fillStyle='#1b2022';c.fillRect(x,y,w,h);c.fillStyle='#f3ead0';fit(o.food,x+w/2,y+36,w-28,30,1);c.textAlign='left';o.dishes.forEach((s,i)=>{fit(s,x+16,y+98+i*52,150,24,0,400);c.fillRect(x+178,y+98+i*52,30,3)});c.textAlign='center'}
 o.shops.forEach((s,i)=>{const [x,y,w,h]=shop(i),[a,b]=inks[[1,0,5,2,6,7][i]];c.fillStyle=a;c.fillRect(x,y,w,h);c.fillStyle=b;fit(s,x+w/2,y+h*.54,w-40,38,6)})
 const t=new T.CanvasTexture(art);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
// One skin for a land. Paint shines, cloth lets the sun through, a screen has a light of its own.
export function eventSkin(land:string,place:string,clock:T.IUniform<number>){
 const m=new T.MeshStandardMaterial({map:printed({...sets[land],name:place.toLocaleUpperCase('en')},land),vertexColors:true,side:T.DoubleSide,roughness:.9,name:'Event'})
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{clock,breath})
  s.vertexShader=`attribute vec4 stuff;varying vec4 stuff_;uniform float clock;${windShader}\n`+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   stuff_=stuff;if(stuff.z>0.){vec2 p_=position.xz;float g_=.35+gustAt(p_,clock),t_=clock*5.2+dot(p_,vec2(1.9,2.3))+position.y*1.1;transformed+=normal*stuff.z*g_*(.62*sin(t_-stuff.z*7.)+.30*sin(t_*1.83+position.y*3.));transformed.y-=stuff.z*.20*(1.-min(1.,g_));}`)
  s.fragmentShader='varying vec4 stuff_;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=stuff_.x;')
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*stuff_.w;')
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    #if NUM_DIR_LIGHTS>0
    reflectedLight.directDiffuse+=stuff_.y*diffuseColor.rgb*vec3(1.05,1.,.90)*directionalLights[0].color*RECIPROCAL_PI*.55*max(0.,-dot(normal,directionalLights[0].direction));
    #endif`)}
 m.customProgramCacheKey=()=>'event';return m
}
// ── Tents ──────────────────────────────────────────────────────────────────────────────
type Q=()=>number
const pick=<A>(a:readonly A[],q:Q)=>a[floor(q()*a.length)%a.length],cloth:Matter={rough:.86,thin:.55},steel:C=[.46,.47,.48],oak:C=[.24,.165,.095],pine:C=[.44,.31,.18],goods:readonly C[]=[[.045,.075,.16],[.28,.035,.04],[.10,.13,.07],[.33,.24,.14],[.50,.47,.40],[.03,.03,.034],[.05,.19,.20],[.42,.22,.05]]
// The roof of one tent: cloth that is drawn up to a mast in a curve, and hangs a little between its corners.
function peak(k:Fair,w:number,d:number,h:number,rise:number,t:C,trim:C|undefined){
 const nu=k.low?2:8,nv=k.low?3:7
 for(let j=0;j<4;j++){const a=j*PI/2,X=j%2?d:w,Z=j%2?w:d,p=(u:number,v:number):V=>{const r=1-.975*v,e=(u*2-1)*X/2*r,f=Z/2*r,s=sin(u*PI),y=h+rise*(.34*v+.66*v**2.7)-(.085+.09*v)*s*(1-v);return [e*cos(a)+f*sin(a),y,-e*sin(a)+f*cos(a)]}
  k.sheet(nu,nv,p,(i,v)=>tone(t,(.90+.10*v/nv)*(1-.035*(i%2))),cloth)
  // The edge hangs down in tongues.
  k.sheet(k.low?2:14,1,(u,v)=>{const q=p(u,0),o=1.004;return [q[0]*o,q[1]-(1-v)*(.24+.07*abs(sin(u*PI*7))),q[2]*o]},trim??tone(t,.92),cloth)}
 for(const x of [-1,1])for(const z of [-1,1])k.rod([x*w/2*.985,-.5,z*d/2*.985],[x*w/2*.985,h,z*d/2*.985],.035,steel)
 k.rod([0,h+rise-.12,0],[0,h+rise+.30,0],.03,steel)
}
const wall=(k:Fair,a:V,b:V,h:number,t:C,own:number,m:Matter=cloth)=>k.sheet(k.low?1:10,1,(u,v)=>{const f=.035*sin(u*41+own)*(1.2-v),dx=b[0]-a[0],dz=b[2]-a[2],l=hypot(dx,dz)||1;return [a[0]+dx*u-dz/l*f,-.4+(h+.4)*v,a[2]+dz*u+dx/l*f]},(i)=>tone(t,.80+.07*(i%2)),m)
// A trade stand: open to the front, a counter, a rail with coats, shelves, what hangs from the roof, the sign over it.
export function standOf(k:Fair,o:Set,q:Q,w=pick([3.2,4,4,5],q),dark=q()<.22){
 const d=min(w,4),h=2.35,t=dark?o.tents.at(-1)!:pick(o.tents.slice(0,-1),q),trim=q()<.45?pick(o.trim,q):undefined,no=floor(q()*6)
 peak(k,w,d,h,w*.42+.35,t,trim);wall(k,[-w/2,0,-d/2],[w/2,0,-d/2],h,tone(t,.62),q()*9);if(q()<.8)wall(k,[-w/2,0,d/2-.1],[-w/2,0,-d/2],h,tone(t,.74),q()*9);if(q()<.8)wall(k,[w/2,0,-d/2],[w/2,0,d/2-.1],h,tone(t,.74),q()*9)
 k.quad([-w*.40,h-.02,d/2+.045],[w*.40,h-.02,d/2+.045],[w*.40,h+.36,d/2+.03],[-w*.40,h+.36,d/2+.03],[.86,.86,.86],{rough:.7},shop(no));if(!k.low)k.quad([w*.40,h-.02,d/2+.044],[-w*.40,h-.02,d/2+.044],[-w*.40,h+.36,d/2+.029],[w*.40,h+.36,d/2+.029],[.5,.5,.5])
 // An awning over the front of every second one.
 if(q()<.55){const [a,b]=o.stripe,n=k.low?4:12;k.sheet(n,k.low?1:3,(u,v)=>[-w/2+w*u,h-.06-(1-v)*.40-.05*sin(v*PI),d/2+1.35*(1-v)],i=>i%2?a:b,cloth);k.sheet(n,1,(u,v)=>[-w/2+w*u,h-.46-(1-v)*.20,d/2+1.36],i=>i%2?tone(a,.9):tone(b,.9),cloth);for(const x of [-1,1])k.rod([x*w*.48,-.3,d/2+1.32],[x*w*.48,h-.46,d/2+1.34],.022,steel)}
 const top=pick(goods,q);k.box(-w*.10,.45,d/2-.45,w*.62,.92,.62,tone(top,.8),{rough:.9});k.box(-w*.10,.925,d/2-.45,w*.64,.03,.66,pine)
 const m=k.low?4:11;for(let i=0;i<m;i++){const x=-w*.38+w*.56*i/(m-1),s=.09+.10*q();k.box(x,.94+s*.5,d/2-.48+.12*(q()-.5),s*1.3,s,s*1.2,tone(pick(goods,q),1+.6*q()),{},q()*3)}
 const rail=w*.36;k.rod([rail,1.62,-d*.36],[rail,1.62,d*.44],.018,steel);for(let i=0;i<(k.low?4:12);i++){const z=-d*.34+d*.74*i/(k.low?4:12),c=tone(pick(goods,q),.8+.7*q()),l=.72+.25*q();k.quad([rail-.22,1.60-l,z],[rail+.22,1.60-l,z+.05],[rail+.17,1.58,z+.03],[rail-.17,1.58,z],c,{rough:.95});k.quad([rail+.22,1.60-l,z+.05],[rail-.22,1.60-l,z],[rail-.17,1.58,z],[rail+.17,1.58,z+.03],c,{rough:.95})}
 if(!k.low){for(const y of [1.05,1.45,1.85]){k.box(-w*.14,y,-d/2+.24,w*.62,.03,.30,pine);for(let i=0;i<8;i++)k.box(-w*.42+w*.56*i/7,y+.10,-d/2+.24,.16+.06*q(),.12+.12*q(),.2,tone(pick(goods,q),1+.7*q()))}
  // Something to look at stands outside.
  if(q()<.6){const x=w*(q()<.5?-.62:.62);k.quad([x-.30,.02,d/2+.95],[x+.30,.02,d/2+.95],[x+.27,1.02,d/2+.70],[x-.27,1.02,d/2+.70],[.7,.7,.7],{},cells.menu);k.quad([x+.30,.02,d/2+.45],[x-.30,.02,d/2+.45],[x-.27,1.02,d/2+.70],[x+.27,1.02,d/2+.70],oak)}
  else for(let i=0;i<4;i++){const x=-w*.5+.5*i;k.box(x,.16,d/2+.65+.1*q(),.44,.32,.34,pine);k.box(x,.34,d/2+.65,.36,.10,.28,tone(pick(goods,q),1.5))}}
}
// The long tent: frames, a roof that hangs between them, clear windows with round heads, doors rolled up, chairs seen inside.
export function marquee(k:Fair,o:Set,q:Q,bays=4,d=7){
 const b=4,w=bays*b,h=2.7,t=pick([o.tents[0],o.tents[1]],q),trim=pick(o.trim,q),glass:Matter={rough:.10}
 const roof=(u:number,v:number):V=>{const x=(u-.5)*w,o_=abs(sin(u*bays*PI)),e=1-abs(2*v-1);return [x,h+d*.27*e**1.12-.13*o_*(.35+e*.8),(.5-v)*d*1.03]}
 k.sheet(k.low?bays:bays*5,k.low?2:10,roof,(i,j)=>tone(t,.93+.05*((i+j)%2)*.4+.05*(j%2)),cloth)
 for(const f of [-1,1])k.sheet(k.low?bays*2:bays*12,1,(u,v)=>[(u-.5)*w*f,h-.10*abs(sin(u*bays*PI))-(1-v)*(.24+.09*abs(sin(u*bays*6*PI))),f*d*.516],i=>i%2?trim:tone(t,.95),cloth)
 for(const e of [-1,1]){k.sheet(k.low?1:8,k.low?2:4,(u,v)=>{const z=(.5-u)*d*e,top=h+d*.27*(1-abs(2*u-1))**1.12;return [e*w/2,-.4+(top+.4)*v,z]},()=>tone(t,.84),cloth)}
 for(let i=0;i<bays;i++)for(const f of [-1,1]){const x0=(-w/2+i*b)*f,x1=x0+b*f,z=f*d/2,open=f>0&&(i===1||i===bays-1);k.rod([x0,-.4,z],[x0,h,z],.05,tone(t,.95));if(!open)k.quad([x0,-.4,z],[x1,-.4,z],[x1,h,z],[x0,h,z],tone(t,.86),cloth)
  if(open){k.quad([x0,-.1,z-.9*f],[x1,-.1,z-.9*f],[x1,h,z-.9*f],[x0,h,z-.9*f],[.055,.048,.040]);if(!k.low)for(let j=0;j<3;j++){const x=x0+f*(.7+1.2*j);k.box(x,.74,z-.45*f,.78,.04,.6,[.62,.60,.55]);k.box(x,.38,z-.45*f,.70,.70,.52,[.60,.58,.53]);k.box(x,.86,z-.45*f,.12,.18,.12,pick(goods,q))}}
  else if(!k.low)for(let j=0;j<3;j++){const u=x0+f*(.35+1.2*j),u1=u+f*.90,Z=z+f*.02;k.quad([u,.75,Z],[u1,.75,Z],[u1,1.75,Z],[u,1.75,Z],[.045,.055,.062],glass);const n=6;for(let e=0;e<n;e++){const a=e/n*PI,c=(e+1)/n*PI,m=(u+u1)/2,r=.45*f;k.tri([m,1.75,Z],[m+r*cos(a),1.75+.40*sin(a),Z],[m+r*cos(c),1.75+.40*sin(c),Z],[.045,.055,.062],glass)}k.box(u+f*.45,1.25,Z,.035,1.0,.02,tone(t,.95));k.box(u+f*.45,1.25,Z,.90,.035,.02,tone(t,.95))}}
 if(!k.low)for(let i=0;i<=bays;i++)for(const f of [-1,1]){const x=-w/2+i*b;k.rod([x,h,f*d/2],[x,-.2,f*(d/2+1.5)],.012,[.40,.36,.27],{},3)}
 for(let i=0;i<=bays;i++)flagOf(k,(-w/2+i*b)*.985,h+d*.27-.2,0,1.5,.95,.55,pick(o.trim,q))
}
// A flag at the head of a pole that is `h` long.
export function flagOf(k:Fair,x:number,y:number,z:number,h:number,w:number,t:number,c:C|Cell,r=.022){
 k.rod([x,y,z],[x,y+h,z],r,[.62,.62,.60]);const cell=c.length===4?c as Cell:blank,dye:C=c.length===4?[.86,.86,.86]:c as C;k.sheet(k.low?2:9,k.low?1:3,(u,v)=>[x+r+w*u,y+h-t+t*v-.10*w*u*u,z+.06*w*sin(u*5.5)*u],dye,{rough:.85,thin:.6,wave:.16},cell,u=>u)
}
// The tall narrow flags that stand along a path, bent at their head by their own cloth.
export function featherOf(k:Fair,x:number,z:number,i:number,h=4.1){const w=.72,bend=(v:number):number=>.62*max(0,(v-.72)/.28)**2;k.box(x,.04,z,.6,.05,.6,coal_,{rough:.5});const n=k.low?3:9;for(let j=0;j<n;j++){const a=j/n,b=(j+1)/n;k.rod([x+bend(a),a*h,z],[x+bend(b),b*h-.10*max(0,(b-.72)/.28)**2,z],.016,[.05,.05,.055],{rough:.4},3)}
 k.sheet(k.low?1:3,k.low?3:10,(u,v)=>{const e=.17+.83*v,y=e*h-.10*max(0,(e-.72)/.28)**2;return [x+bend(e)+.01+(w-(v<.10?.25*(1-v/.10):0)-.16*max(0,v-.8)/.2)*u*(1-.55*max(0,(v-.86)/.14)),y-.06*u*(1-v),z+.03*sin(v*9+i)*u]},[.88,.88,.88],{rough:.8,thin:.5,wave:.10},feather(i),u=>u)}
const coal_:C=[.03,.03,.032]
// Cloth with names on it along two rails.
export function hoarding(k:Fair,x0:number,x1:number,z:number,i:number,h=.92){const n=max(1,round((x1-x0)/3.1)),w=(x1-x0)/n;for(let j=0;j<=n;j++)k.rod([x0+w*j,-.35,z-.03],[x0+w*j,h+.10,z-.03],.03,pine,{rough:.85});for(let j=0;j<n;j++)k.sheet(k.low?1:7,1,(u,v)=>[x0+w*(j+.02+.96*u),.10+(h-.10)*v,z+.02+.035*sin(u*17+j)*(1-v)],(e)=>tone([.86,.86,.86],1-.05*(e%2)),{rough:.75,thin:.25},sponsor(i+j))}
// ── What came on wheels ────────────────────────────────────────────────────────────────
const glass:C=[.016,.020,.024],tyre:C=[.016,.016,.017],wheelOf=(k:Fair,x:number,r:number,z:number,f:1|-1)=>{const n=k.low?7:16;k.disc(x,r,z+f*.004,r*1.16,f,[.008,.008,.009],{rough:.95},n);k.disc(x,r,z+f*.03,r,f,tyre,{rough:.85},n);k.disc(x,r,z+f*.042,r*.64,f,[.34,.35,.36],{rough:.28},n);if(!k.low)for(let i=0;i<5;i++){const a=i*tau/5+x;k.tri([x,r,z+f*.05],[x+r*.58*cos(a-f*.17),r+r*.58*sin(a-f*.17),z+f*.05],[x+r*.58*cos(a+f*.17),r+r*.58*sin(a+f*.17),z+f*.05],[.05,.05,.052],{rough:.6})}}
type Body={w:number,belt:readonly (readonly [number,number])[],roof:readonly (readonly [number,number])[],sill:number,r:number,axle:readonly [number,number]}
const forms:Record<Kind,Body>={
 hatch:{w:1.74,sill:.22,belt:[[0,.62],[.05,.92],[.6,.96],[2.6,.93],[3.35,.84],[3.80,.70],[3.98,.55]],roof:[[.02,.93],[.42,1.38],[.9,1.47],[1.8,1.47],[2.25,1.36],[2.98,.90]],r:.31,axle:[.70,3.20]},
 estate:{w:1.82,sill:.22,belt:[[0,.64],[.05,.94],[.8,.98],[3.1,.94],[4.0,.84],[4.45,.70],[4.62,.54]],roof:[[.03,.95],[.40,1.40],[1.0,1.47],[2.2,1.47],[2.75,1.34],[3.45,.90]],r:.33,axle:[.84,3.70]},
 jeep:{w:1.96,sill:.34,belt:[[0,.78],[.04,1.10],[.9,1.15],[3.15,1.12],[4.05,1.05],[4.50,.92],[4.66,.70]],roof:[[.03,1.12],[.24,1.70],[.9,1.82],[2.2,1.82],[2.72,1.68],[3.38,1.08]],r:.39,axle:[.92,3.74]},
 pickup:{w:2.0,sill:.40,belt:[[0,.92],[.03,1.16],[1.9,1.17],[3.8,1.16],[4.7,1.10],[5.25,.96],[5.42,.74]],roof:[[1.84,1.14],[1.98,1.74],[2.35,1.86],[3.0,1.86],[3.38,1.72],[4.00,1.12]],r:.42,axle:[1.05,4.42]},
 van:{w:1.98,sill:.30,belt:[[0,.90],[.03,1.14],[1.2,1.16],[3.6,1.14],[4.35,1.02],[4.80,.86],[4.96,.64]],roof:[[.02,1.12],[.08,1.92],[.7,2.02],[2.9,2.02],[3.45,1.84],[4.25,1.08]],r:.34,axle:[.90,3.98]}
}
const bend=(l:readonly (readonly [number,number])[],x:number)=>{if(x<=l[0][0])return l[0][1];for(let i=1;i<l.length;i++)if(x<=l[i][0]){const u=(x-l[i-1][0])/(l[i][0]-l[i-1][0]);return l[i-1][1]+(l[i][1]-l[i-1][1])*u}return l.at(-1)![1]}
export function car(k:Fair,kind:Kind,t:C){
 const {w,belt,roof,sill,r,axle}=forms[kind],L=belt.at(-1)![0],n=k.low?6:20,paint:Matter={rough:.24},shine:Matter={rough:.08},lay=(x:number):number=>x-L/2,half=(x:number)=>w/2*(1-.16*max(0,(x-L+.75)/.75)**2-.09*max(0,(.45-x)/.45)**2)
 // The sheet metal from sill to sill over the bonnet: round shoulders, a crease at the height of the handles.
 const cut=[[1,.0],[1,.0],[1.0,.45],[.985,.80],[.93,.955],[.80,1.0],[0,1.03]] as const,m=12,ring=(i:number)=>{const j=i<=6?i:12-i,s=i<=6?1:-1;return [s*cut[j][0]*(j===0?.93:1),cut[j][1]] as const}
 const X=(u:number)=>{const e=u*L;return e}
 k.sheet(n,m,(u,v)=>{const x=X(u),f=v*m,i=min(m-1,floor(f)),g=f-i,[a,b]=ring(i),[c,d]=ring(i+1),y=b+(d-b)*g,top=bend(belt,x);return [lay(x),sill+(top-sill)*y,half(x)*(a+(c-a)*g)]},t,(_,j)=>j===0||j===m-1?{rough:.8}:paint)
 for(const [x,f] of [[0,-1],[L,1]] as const){const p=(i:number):V=>{const [a,b]=ring(i);return [lay(x),sill+(bend(belt,x)-sill)*b,half(x)*a]};for(let i=1;i<m/2;i++){const a=p(i),b=p(i+1),c=p(m-i-1),d=p(m-i);if(f<0)k.quad(d,a,b,c,t,paint);else k.quad(a,d,c,b,t,paint)}}
 // Glass and roof.
 const r0=roof[0][0],r1=roof.at(-1)![0],mm=10,sec=[[.92,0],[.90,.35],[.84,.86],[.74,.975],[.55,1.0],[0,1.015]] as const,rib=(i:number)=>{const j=i<=5?i:10-i;return [(i<=5?1:-1)*sec[j][0],sec[j][1]] as const},nn=k.low?5:18
 const xs=(u:number)=>r0+(r1-r0)*u,wind=(i:number)=>{const x=xs((i+.5)/nn);return x>roof[3][0]+.05||x<roof[1][0]+.02},pillar=(i:number)=>{const x=xs((i+.5)/nn);return abs(x-(roof[2][0]+roof[3][0])/2)<.10||x<roof[1][0]+.12&&x>roof[1][0]-.10&&kind!=='pickup'}
 const blind=(i:number)=>kind==='van'&&xs((i+.5)/nn)<roof[3][0]-.15
 k.sheet(nn,mm,(u,v)=>{const x=xs(u),f=v*mm,i=min(mm-1,floor(f)),g=f-i,[a,b]=rib(i),[c,d]=rib(i+1),y=b+(d-b)*g,lo=bend(belt,x)-.03,top=max(lo,bend(roof,x));return [lay(x),lo+(top-lo)*y,half(x)*(a+(c-a)*g)]},(i,j)=>{const side=j<2||j>7;return blind(i)?t:side?pillar(i)&&!k.low?tone(coal,1.4):glass:(j<3||j>6)?t:wind(i)?glass:t},(i,j)=>blind(i)?paint:(j<2||j>7)&&!pillar(i)||wind(i)&&j>2&&j<7?shine:paint)
 for(const f of [-1,1] as const){for(const a of axle)wheelOf(k,lay(a),r,f*w/2*.985,f);k.quad(...(f>0?[[lay(axle[0]+r),sill-.06,w/2*.97],[lay(axle[1]-r),sill-.06,w/2*.97],[lay(axle[1]-r),sill+.10,w/2*1.004],[lay(axle[0]+r),sill+.10,w/2*1.004]]:[[lay(axle[1]-r),sill-.06,-w/2*.97],[lay(axle[0]+r),sill-.06,-w/2*.97],[lay(axle[0]+r),sill+.10,-w/2*1.004],[lay(axle[1]-r),sill+.10,-w/2*1.004]]) as [V,V,V,V],tyre)
  if(k.low)continue
  const fy=bend(belt,L-.06)-.10,ry=bend(belt,.03)-.16,fz=half(L-.05);k.box(lay(L-.07),fy,f*fz*.76,.16,.13,fz*.34,[.72,.74,.74],{rough:.08});k.box(lay(.03),ry,f*half(.02)*.86,.09,.20,.20,[.34,.012,.010],{rough:.15});k.box(lay(roof[4][0]+.42),bend(belt,2)+.09,f*(w/2+.08),.13,.13,.17,t,paint)
  // The gaps of the doors.
  for(const x of [roof[1][0]+.55,(roof[2][0]+roof[3][0])/2,roof[4][0]+.25])k.box(lay(x),(sill+bend(belt,x))/2+.05,f*(w/2-.004),.012,bend(belt,x)-sill-.18,.014,coal);k.box(lay((roof[2][0]+roof[3][0])/2-.18),bend(belt,1.8)-.16,f*(w/2-.004),.15,.03,.03,tone(t,.7),paint)}
 if(!k.low){const fy=bend(belt,L)-.02;k.box(lay(L+.004),(sill+fy)/2+.02,0,.03,.15,half(L)*1.1,coal,{rough:.4});k.box(lay(L+.02),sill+.06,0,.04,.10,.46,[.66,.66,.60],{rough:.5});k.box(lay(-.012),bend(belt,0)-.10,0,.03,.10,.46,[.60,.52,.16],{rough:.5});k.box(lay(-.02),sill+.10,0,.10,.16,w*.86,tone(coal,1.5))}
}
// A lorry for four horses: a box with round edges, the bed over the cab, a skirt, a sweep of one other colour, windows for
// the horses, its ramp let down behind and an awning at its side.
export function lorry(k:Fair,[t,b]:readonly [C,C],q:Q){
 const w=2.5,x0=-4.2,x1=2.3,y0=.62,y1=3.72,paint:Matter={rough:.22},edge=(v:number,W=w,a=y0,c=y1,r=.14):readonly [number,number]=>{const P=[[W/2,a],[W/2,c-r],[W/2-r*.3,c-r*.3],[W/2-r,c],[-W/2+r,c],[-W/2+r*.3,c-r*.3],[-W/2,c-r],[-W/2,a]] as const,f=v*7,i=min(6,floor(f)),g=f-i;return [P[i][0]+(P[i+1][0]-P[i][0])*g,P[i][1]+(P[i+1][1]-P[i][1])*g]}
 k.sheet(k.low?1:10,7,(u,v)=>{const [z,y]=edge(v);return [x0+(x1-x0)*u,y,z]},t,paint);k.quad([x0,y0,-w/2],[x0,y0,w/2],[x0,y1-.05,w/2],[x0,y1-.05,-w/2],[.035,.030,.026])
 // The cab with the bed above it.
 k.sheet(1,7,(u,v)=>{const [z,y]=edge(v,w*.985,2.45,y1-.05);return [x1+(1.55-(y-2.45)*.42)*u,y,z]},t,paint);k.quad([x1+1.55,2.45,w*.49],[x1+1.55,2.45,-w*.49],[x1+1.03,y1-.08,-w*.49],[x1+1.03,y1-.08,w*.49],t,paint)
 const c0=x1+.05,c1=x1+2.0,ws=(y:number)=>c1-.04-max(0,y-1.45)*.26;k.sheet(1,7,(u,v)=>{const [z,y]=edge(v,w*.94,.45,2.42,.10);return [c0+(ws(y)-c0)*u,y,z]},t,paint);for(const [a,c,d,m] of [[.45,1.42,t,paint],[1.42,2.34,glass,{rough:.06}]] as const)k.quad([ws(a),a,w*.46],[ws(a),a,-w*.46],[ws(c),c,-w*.46],[ws(c),c,w*.46],d,m)
 k.box(c1+.02,.62,0,.10,.30,w*.95,tone(coal,1.6),{rough:.6});k.box(c1+.0,1.02,0,.04,.26,w*.62,coal,{rough:.4});for(const f of [-1,1] as const){k.box(c1+.03,.78,f*w*.37,.08,.20,.34,[.74,.75,.74],{rough:.08});k.box(c1-.02,2.02,f*(w/2+.10),.07,.48,.22,coal,{rough:.4})
  const z=f*(w*.47+.006),d=(a:number,e:number,c:number,g:number,u:C,m:Matter)=>k.quad(...((f>0?[[a,c,z],[e,c,z],[e,g,z],[a,g,z]]:[[e,c,z],[a,c,z],[a,g,z],[e,g,z]]) as [V,V,V,V]),u,m);d(c0+.35,c1-.42,1.42,2.22,glass,{rough:.06});if(!k.low)d(c0+.26,c0+.275,.55,2.25,coal,{})
  const Z=f*(w/2+.008),s=(a:number,e:number,c:number,g:number,h:number,i:number,u:C)=>k.quad(...((f>0?[[a,c,Z],[e,g,Z],[e,h,Z],[a,i,Z]]:[[e,g,Z],[a,c,Z],[a,i,Z],[e,h,Z]]) as [V,V,V,V]),u,paint);const N=k.low?2:9;for(let i=0;i<N;i++){const a=i/N,e=(i+1)/N,y=(u:number)=>1.05+1.25*u*u,h=(u:number)=>y(u)+.42-.22*u;s(x0+6.4*a,x0+6.4*e,y(a),y(e),h(e),h(a),b)}
  for(let i=0;i<3;i++){const x=x0+.9+1.55*i;k.quad(...((f>0?[[x,2.75,Z],[x+.85,2.75,Z],[x+.85,3.15,Z],[x,3.15,Z]]:[[x+.85,2.75,Z],[x,2.75,Z],[x,3.15,Z],[x+.85,3.15,Z]]) as [V,V,V,V]),glass,{rough:.08})}
  k.box(-.6,.55,f*(w/2-.06),4.0,.38,.05,tone(b,.8),paint);wheelOf(k,x1+1.05,.46,f*w*.475,f);wheelOf(k,-2.6,.46,f*w*.49,f);k.box(x0-.02,.86,f*w*.42,.05,.14,.30,[.36,.014,.010],{rough:.15})}
 // Ramp, partitions and hay behind it.
 const L=2.4;k.quad([x0-L,.03,-w*.44],[x0-L,.03,w*.44],[x0,y0,w*.44],[x0,y0,-w*.44],[.075,.072,.066]);for(let i=1;i<(k.low?3:9);i++){const u=i/(k.low?3:9);k.box(x0-L*(1-u),.05+y0*u,0,.05,.04,w*.84,pine)}for(const f of [-1,1]){k.quad([x0-L,.03,f*w*.44],[x0,y0,f*w*.44],[x0,y0+.85,f*w*.44],[x0-L*.45,y0*.55+.1,f*w*.44],t,paint);k.box(x0+.5,1.55,f*w*.16,1.0,1.1,.05,pine)}k.box(x0+.9,2.55,.5,.42,.62,.42,[.34,.27,.10])
 {const [a,c]=[b,[.70,.69,.65] as C],n=k.low?4:12;k.sheet(n,k.low?1:4,(u,v)=>[-2.6+4.2*u,3.45-.55*(1-v)-.07*sin(v*PI),w/2+2.3*(1-v)],i=>i%2?a:c,cloth);for(const x of [-2.55,1.55])k.rod([x,-.3,w/2+2.25],[x,2.92,w/2+2.27],.022,steel);if(!k.low){for(const x of [-1.6,-.4]){k.box(x,.44,w/2+1.2,.5,.05,.5,pick(goods,q));k.box(x,.72,w/2+.96,.5,.5,.04,pick(goods,q))}k.box(.6,.36,w/2+1.1,.9,.05,.6,pine);k.box(.6,.2,w/2+1.1,.1,.36,.1,steel)}}
}
// ── What is built up for a week ────────────────────────────────────────────────────────
export function screen(k:Fair){
 const w=6.8,h=3.83,y=2.3;for(const x of [-w/2-.35,w/2+.35]){for(const [a,b] of [[-.18,-.18],[.18,-.18],[.18,.18],[-.18,.18]])k.rod([x+a,-.4,b-.35],[x+a,y+h+.5,b-.35],.030,steel);if(!k.low)for(let i=0;i<14;i++){const e=i*.46,s=i%2?1:-1;k.rod([x-.18*s,e,-.17],[x+.18*s,e+.46,-.17],.016,steel,{rough:.4},3);k.rod([x-.18*s,e,-.53],[x+.18*s,e+.46,-.53],.016,steel,{rough:.4},3)}k.rod([x,y+h*.7,-.5],[x,0,-3.0],.04,steel);k.box(x,.25,-2.8,1.0,.6,1.0,[.34,.33,.31])}
 for(const e of [y-.12,y+h+.30])k.rod([-w/2-.5,e,-.35],[w/2+.5,e,-.35],.05,steel)
 k.box(0,y+h/2,-.12,w+.26,h+.26,.30,coal,{rough:.5});k.quad([-w/2,y,.05],[w/2,y,.05],[w/2,y+h,.05],[-w/2,y+h,.05],[.9,.9,.9],{rough:.35,glow:1.05},cells.screen);k.quad([-w/2,.35,.02],[w/2,.35,.02],[w/2,1.42,.02],[-w/2,1.42,.02],[.86,.86,.86],{rough:.8,thin:.2},cells.event)
 for(const x of [-w/2-1.4,w/2+1.4]){k.box(x,1.1,-.2,.75,2.2,.7,coal,{rough:.7});if(!k.low)for(const e of [.5,1.1,1.7])k.disc(x,e,.16,.24,1,[.05,.05,.052],{rough:.5},10)}
}
// The man with the microphone sits over everybody's heads.
export function tower(k:Fair,o:Set){
 const w=3.2,d=2.4,h=3.3;for(const x of [-1,0,1])for(const z of [-1,1]){k.rod([x*w/2,-.5,z*d/2],[x*w/2,h+2.5,z*d/2],.03,steel);if(x&&!k.low)k.box(x*w/2,0,z*d/2,.3,.06,.3,pine)}
 for(const y of [.35,1.8,h,h+1.05])for(const z of [-1,1]){k.rod([-w/2,y,z*d/2],[w/2,y,z*d/2],.024,steel);if(z>0)for(const x of [-1,1])k.rod([x*w/2,y,-d/2],[x*w/2,y,d/2],.024,steel)}
 for(const z of [-1,1]){k.rod([-w/2,.3,z*d/2],[0,h,z*d/2],.02,steel);k.rod([w/2,.3,z*d/2],[0,h,z*d/2],.02,steel)}
 k.box(0,h+.04,0,w+.1,.08,d+.1,pine);const t=o.tents[0];wall(k,[-w/2,0,-d/2],[w/2,0,-d/2],.2,t,1);k.sheet(k.low?1:6,1,(u,v)=>[(.5-u)*w,h+.1+2.3*v,-d/2-.02],tone(t,.75),cloth);for(const s of [-1,1])k.quad(...((s>0?[[w/2,h+.1,d/2],[w/2,h+.1,-d/2],[w/2,h+2.4,-d/2],[w/2,h+2.4,d/2]]:[[-w/2,h+.1,-d/2],[-w/2,h+.1,d/2],[-w/2,h+2.4,d/2],[-w/2,h+2.4,-d/2]]) as [V,V,V,V]),tone(t,.80),cloth)
 // Roof, desk, screens, and the name before it.
 k.sheet(k.low?2:8,k.low?2:6,(u,v)=>{const e=1-abs(2*v-1);return [(u-.5)*(w+.5),h+2.42+.62*e**1.1-.05*sin(u*PI)*e,(.5-v)*(d+.9)]},(i)=>i%2?t:tone(t,.95),cloth);k.quad([-w/2,h-.02,d/2+.05],[w/2,h-.02,d/2+.05],[w/2,h+1.03,d/2+.05],[-w/2,h+1.03,d/2+.05],[.86,.86,.86],{rough:.8,thin:.2},cells.event2);k.box(0,h+1.1,d/2-.35,w-.2,.04,.6,pine);if(!k.low)for(const x of [-.9,.1]){k.box(x,h+1.34,d/2-.30,.55,.36,.04,coal,{rough:.3},.1);k.box(x+.55,h+1.2,d/2-.3,.06,.18,.06,coal)}
 if(!k.low){for(let i=0;i<13;i++)k.rod([-w/2-.25-.55*(1-i/12),.05+i*.27,-.35],[-w/2-.25-.55*(1-i/12),.05+i*.27,.25],.016,steel,{rough:.4},3);for(const z of [-.35,.25])k.rod([-w/2-.85,-.1,z],[-w/2-.2,h+.9,z],.024,steel)}
 for(const s of [-1,1]){k.rod([s*w/2,h+2.3,d/2],[s*(w/2+.15),h+3.3,d/2],.025,steel);k.box(s*(w/2+.2),h+3.2,d/2+.12,.42,.34,.30,[.40,.40,.38],{},s*.7)}
}
export function foodVan(k:Fair,o:Set,q:Q){
 const w=4.4,d=2.1,y0=.42,y1=2.72,[t,b]=o.truck,paint:Matter={rough:.3};const ring=(v:number):V=>{const r=.18,P:[number,number][]=[[d/2,y0],[d/2,y1-r],[d/2-r*.3,y1-r*.3],[d/2-r,y1],[-d/2+r,y1],[-d/2+r*.3,y1-r*.3],[-d/2,y1-r],[-d/2,y0]],f=v*7,i=min(6,floor(f)),g=f-i;return [0,P[i][1]+(P[i+1][1]-P[i][1])*g,P[i][0]+(P[i+1][0]-P[i][0])*g]}
 k.sheet(1,7,(u,v)=>{const p=ring(v);return [-w/2+w*u,p[1],p[2]]},t,paint);for(const s of [-1,1])k.quad(...((s>0?[[w/2,y0,d/2],[w/2,y0,-d/2],[w/2,y1-.1,-d/2],[w/2,y1-.1,d/2]]:[[-w/2,y0,-d/2],[-w/2,y0,d/2],[-w/2,y1-.1,d/2],[-w/2,y1-.1,-d/2]]) as [V,V,V,V]),t,paint)
 // The hatch: a lit room, its flap held up by two stays, a shelf with what one takes.
 const Z=d/2+.012;k.quad([-1.7,1.16,Z],[1.1,1.16,Z],[1.1,2.22,Z],[-1.7,2.22,Z],[.11,.085,.055],{glow:.55});k.quad([-w/2+.02,y0+.05,Z],[w/2-.02,y0+.05,Z],[w/2-.02,.74,Z],[-w/2+.02,.74,Z],b,paint);k.sheet(k.low?2:9,1,(u,v)=>[-1.75+2.9*u,2.24+.42*(1-v),d/2+1.15*(1-v)],i=>i%2?b:t,{rough:.6});for(const x of [-1.7,1.08])k.rod([x,1.5,d/2],[x,2.62,d/2+1.05],.016,steel);k.box(-.3,1.12,d/2+.18,2.9,.05,.38,steel,{rough:.3})
 if(!k.low){for(let i=0;i<9;i++)k.box(-1.5+.3*i,1.22,d/2+.18,.11,.16+.06*q(),.11,pick([[.62,.60,.54],[.45,.04,.03],[.60,.42,.05],[.12,.09,.05]] as C[],q));for(let i=0;i<4;i++)k.box(-1.35+.62*i,1.80,d/2-.10,.42,.30,.02,pick(goods,q));k.box(-.3,2.10,d/2-.05,2.4,.04,.04,[.9,.8,.55],{glow:2.4})}
 k.quad([1.28,1.10,Z],[1.98,1.10,Z],[1.98,2.10,Z],[1.28,2.10,Z],[.85,.85,.85],{},cells.menu);k.quad([-1.72,y1+.02,d/2-.2],[1.12,y1+.02,d/2-.2],[1.12,y1+.52,d/2-.2],[-1.72,y1+.52,d/2-.2],[.86,.86,.86],{},shop(5))
 for(const f of [-1,1] as const)wheelOf(k,.15,.33,f*d/2*.99,f);k.rod([w/2,.45,0],[w/2+1.0,.42,0],.045,coal);k.box(-w/2-.55,.42,-.3,.6,.84,.6,[.42,.05,.04],{rough:.4})
 // Where one queues: four posts and a cord. Tables under round shades.
 for(let i=0;i<4;i++){const x=2.0,z=d/2+1.2+1.25*i;k.rod([x,0,z],[x,.95,z],.028,coal);k.disc(x,.02,z,.16,1,coal,{},8);if(i)k.sheet(k.low?1:5,1,(u,v)=>[x,.78+.05*v-.12*sin(u*PI),z-1.25*u],o.trim[1],{})}
 for(const [x,z] of [[-2.9,3.6],[-5.4,2.5],[-3.6,6.3]] as const)table(k,x,z,o,q)
}
export function table(k:Fair,x:number,z:number,o:Set,q:Q){const a=q()*3,c=cos(a),s=sin(a),p=(u:number,y:number,v:number):V=>[x+u*c+v*s,y,z-u*s+v*c];for(const v of [-.26,0,.26])k.box(x+v*s,.74,z+v*c,1.75,.045,.24,pine,{},a);for(const f of [-1,1]){k.box(x+f*.72*s,.44,z+f*.72*c,1.75,.045,.26,pine,{},a);k.rod(p(f*.6,.72,-.2),p(f*.6,0,-.78),.03,oak);k.rod(p(f*.6,.72,.2),p(f*.6,0,.78),.03,oak);k.rod(p(f*.6,.42,-.8),p(f*.6,.42,.8),.028,oak)}
 k.rod([x,.4,z],[x,2.45,z],.022,pine);const n=k.low?8:16,[t,b]=o.stripe;k.sheet(n,k.low?1:4,(u,v)=>{const w=(1-u)*tau,r=1.45*(1-v),rib=.05*abs(sin(w*4))*(1-v);return [x+r*cos(w),2.10+.42*v**.85-rib,z+r*sin(w)]},i=>floor(i/(n/8))%2?t:b,cloth);k.sheet(n,1,(u,v)=>{const w=(1-u)*tau;return [x+1.455*cos(w),2.10-.05*abs(sin(w*4))-.15*(1-v),z+1.455*sin(w)]},i=>floor(i/(n/8))%2?t:b,cloth)
 if(!k.low)for(let i=0;i<4;i++){const e=p(-.6+.4*i,.80,.2*(q()-.5));k.box(e[0],e[1],e[2],.09,.12,.09,pick([[.62,.60,.54],[.40,.04,.03],[.20,.13,.07]] as C[],q))}}
export function loos(k:Fair,q:Q){const t=pick([[.03,.13,.09],[.03,.09,.22],[.26,.28,.28]] as C[],q);for(let i=0;i<4;i++){const x=(i-1.5)*1.28;k.box(x,1.08,0,1.12,2.2,1.12,t,{rough:.5});k.sheet(k.low?1:4,2,(u,v)=>{const e=1-abs(2*v-1);return [x-.58+1.16*u,2.18+.17*e**.7,(.5-v)*1.18]},[.55,.56,.55],{rough:.5,thin:.4});k.box(x,1.02,.565,.78,1.86,.02,tone(t,1.35),{rough:.45});k.box(x+.28,1.05,.58,.05,.16,.03,[.6,.6,.58]);k.box(x,1.78,.58,.26,.14,.01,[.7,.7,.68])}}
export function bins(k:Fair,x:number,z:number,n:number,q:Q){for(let i=0;i<n;i++){const c=pick([[.03,.065,.04],[.045,.05,.055],[.03,.07,.17]] as C[],q),a=.3*(q()-.5);k.box(x+.68*i,.55,z,.54,.95,.62,c,{rough:.5},a);k.box(x+.68*i,1.06,z+.02,.60,.07,.70,tone(c,1.5),{rough:.45},a)}}
export function bales(k:Fair,x:number,z:number,q:Q){for(const [a,y,b] of [[-.55,.23,0],[.55,.23,.06],[0,.69,.02]] as const)k.box(x+a,y,z+b,1.02,.45,.48,tone([.46,.34,.13],.85+.3*q()),{rough:1},.08*(q()-.5))}
// Little flags on a line from one place to another.
export function bunting(k:Fair,a:V,b:V,sag:number,dyes:readonly C[]){const l=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=max(3,round(l/(k.low?1.1:.42))),at=(u:number):V=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-4*sag*u*(1-u),a[2]+(b[2]-a[2])*u],dx=(b[0]-a[0])/l*.13,dz=(b[2]-a[2])/l*.13;for(let i=0;i<n;i++){const p=at((i+.5)/n),c=dyes[i%dyes.length];k.tri([p[0]-dx,p[1],p[2]-dz],[p[0]+.02,p[1]-.30,p[2]],[p[0]+dx,p[1],p[2]+dz],c,{rough:.85,thin:.6,wave:.05})}if(!k.low){const m=8;for(let i=0;i<m;i++)k.rod(at(i/m),at((i+1)/m),.007,[.5,.48,.42],{},3)}}
