// Rio, beside the lagoon. A cast roof runs down the ring like surf, on limbs
// that open like a hand. Across the water stands the steep mountain with the
// open-armed statue on its top, fixed there, and further round the bare dome of
// rock at the mouth of the bay, a cable strung to it, and a hill of painted houses.
import * as T from 'three'
import type {Building} from '../estate'
import {canvasTexture,group} from '../mesh'
import type {Making} from '../tribunes'
import {lamp} from '../bulbs'
import {brothers} from './behind'
import {Body,along,type P3} from './body'
import type {Pony} from '../village'
import {herd,loft,onlookers,tables} from './far-end'
import {Face,hip,limb,membrane,plan,towers,type Tier} from './joinery'
import {P,begin,dice,words} from './parts'
import type {Setting} from './places'
import {aired,ease,massif,range,ripple,wilds} from './sward'
import {paint,settle,shelter} from './surfaces'

const {sin,cos,PI,abs,exp,hypot,max,min,pow,round,floor}=Math
const cast=()=>paint('render',0xf6f3ea),board=()=>paint('render',0xfffdf6)
const spread=(i:number)=>{const s=sin(i*127.1+11.7)*43758.5453;return s-floor(s)}

// ---------------------------------------------------------------- the roof
const span=16.5,nose=-2.2,tail=-19.4
const roofAt=(x:number,z:number)=>{const t=(z-tail)/(nose-tail);return 11.1+1.5*pow(max(0,(z+12)/9.8),1.7)+.9*pow(max(0,(-12-z)/7.4),1.6)+(.5+1.75*t*t)*cos(2*PI*x/span)}
const shade=(half:number)=>shelter([12.6,nose],[1.6,-3.3],-18.2,half,(x,z)=>roofAt(x,z)-.1)
function stand(m:Making){
 const half=57.75,low=m.low,{k,end}=begin(m,shade(half),171),{b}=k,W=cast(),C=board(),E=half+1.1
 // Thick over the limbs, a hand's breadth at the lip.
 const thick=(z:number)=>.2+.42*exp(-pow((z+11.5)/4.6,2)),nx=low?56:140,nz=low?6:14
 const at=(u:number,v:number,o:number):P3=>{const x=-E+2*E*u,z=nose+(tail-nose)*v;return [x,roofAt(x,z)+o*thick(z),z]}
 membrane(b,W,(u,v)=>at(u,v,1),nx,nz);membrane(b,C,(u,v)=>at(1-u,v,0),nx,nz,false,'v')
 for(let i=0;i<nx;i++)for(const [v,s] of [[0,1],[1,-1]]){const u=i/nx,w=(i+1)/nx,[p,q]=s>0?[u,w]:[w,u];b.quad(W,at(p,v,0),at(q,v,0),at(q,v,1),at(p,v,1));if(v===0){const d=(P:P3,y:number):P3=>[P[0],P[1]+y,P[2]-.16];b.quad(paint('concrete',0xb9b3a4),d(at(p,v,0),-.05),d(at(q,v,0),-.05),at(q,v,0),at(p,v,0))}}
 for(const s of [-1,1])for(let j=0;j<nz;j++){const u=s>0?1:0,p=j/nz,q=(j+1)/nz,[a,c]=s>0?[p,q]:[q,p];b.quad(W,at(u,a,0),at(u,c,0),at(u,c,1),at(u,a,1))}
 // One foot behind the rows, two arms that swing out under the crests of the wave.
 for(let i=0;i<8;i++){const x=min(half-2.4,max(-half+2.4,-half+i*span)),y0=5.2
  limb(b,C,[[x,0,-17.6],[x,2.4,-17.45],[x,y0,-17]],[[1.9,.9],[1.7,.95],[1.9,1]],[1,0,0]);b.slab(paint('stone',0x6f6a62),x,.12,-17.6,2.7,.24,1.7,'b')
  for(const s of [-1,1]){const X=min(half,max(-half,x+s*4.9)),n=low?4:8,pts=Array.from({length:n+1},(_,j)=>{const t=j/n,q=1-(1-t)**1.7;return [x+s*.42+(X-x-s*.42)*(t**1.35),y0+(roofAt(X,-9.6)+.05-y0)*q,-17+7.4*(t**1.5)] as P3});limb(b,C,pts,pts.map((_,j)=>{const t=j/n;return [.98-.42*t,.95-.5*t]}),[1,0,0])}}
 // A screen of pierced blocks behind the last row lets the wind from the lagoon through.
 const B=paint('render',0xf1ead9),f=new Face(b,0,0,-18.15),c=.62,n=round(2*half/c)
 f.box(B,-half,half,0,6.9,-.2,.05,'b');f.box(B,-half,half,6.9,7.15,-.28,.14);f.box(B,-half,half,9.35,9.6,-.28,.14)
 for(let i=0;i<=n;i++)if(!low||i%3===0)f.box(B,-half+i*c-.045,-half+i*c+.045,7.15,9.35,-.16,.04,'tb');for(let j=1;j<4;j++)f.box(B,-half,half,7.15+j*.55-.045,7.15+j*.55+.045,-.16,.04,'lr')
 if(!low)for(let i=0;i<n;i++)for(let j=0;j<4;j++){const u=-half+i*c,v=7.15+j*.55,s=(i+j)%2;b.bar(B,f.at(u,v+(s?0:.55),-.06),f.at(u+c,v+(s?.55:0),-.06),.16,.05,false)}
 b.slab(P.concrete(),0,6.83,-16.7,2*half,.26,2.8,'',[1,0,0])
 // End walls in stones of two colours: the wave of the promenade, stood on edge.
 const pic=k.print.face('wave',900,460,(q,w,h)=>{wavy(q,w,h,3,5)}),part=(z:number,y:number):[number,number]=>[pic[0]+(pic[2]-pic[0])*(-z-3.2)/15,pic[1]+(pic[3]-pic[1])*y/8]
 for(const s of [-1,1]){const x=s*(half+.02),q:[number,number][]=[[-3.3,0],[-3.3,2.1],[-15.6,7.7],[-18.2,7.7],[-18.2,0]],o=q.map(([z,y])=>[x,y,z] as P3);k.print.poly(s>0?[...o].reverse():o,(s>0?[...q].reverse():q).map(([z,y])=>part(z,y)));for(let i=1;i<3;i++)b.bar(W,o[i],o[i+1],.5,.2)}
 // Bowls of light sunk into the crests.
 for(let i=0;i<7;i++)for(const z of [-5.2,-9.4,-14]){const x=-half+(i+.5)*span;b.turn(paint('steel',0xd8d2c2),x,z,[[.42,roofAt(x,z)-.03],[.5,roofAt(x,z)-.12],[.34,roofAt(x,z)-.06]],low?8:16);lamp(k.glass,x,roofAt(x,z)-.09,z,.5,.04,.5)}
 for(let i=0,q=low?14:54;i<q;i++)k.person((k.r()-.5)*2*(half-2),6.96,-15.8-1.2*k.r(),false)
 return end()
}
// The pavement of the seafront: small split stones, black and white, in waves.
function wavy(c:CanvasRenderingContext2D,w:number,h:number,across:number,bands:number){
 c.fillStyle='#e9e4d8';c.fillRect(0,0,w,h);c.fillStyle='#24221f'
 for(let j=-1;j<=bands;j++){const y0=(j+.5)*h/bands,a=h/bands*.42,t=h/bands*.5;c.beginPath();for(let i=0;i<=120;i++){const x=w*i/120,y=y0+a*sin(2*PI*across*i/120);i?c.lineTo(x,y):c.moveTo(x,y)}for(let i=120;i>=0;i--){const x=w*i/120,q=2*PI*across*i/120;c.lineTo(x,y0+t*(1+.25*cos(q))+a*sin(q-.35))}c.fill()}
 let n=7;const r=()=>(n=n*16807%2147483647)/2147483647;for(let i=0;i<w*h/26;i++){c.fillStyle=r()<.5?'rgba(255,250,238,.13)':'rgba(20,16,12,.16)';c.fillRect(r()*w,r()*h,2+3*r(),2+3*r())}
}

// ---------------------------------------------------------------- the mountains
const peak:[number,number]=[-6,-700],loaf:[number,number]=[400,-706]
const heights=(x:number,z:number)=>{
 const dx=x-peak[0],dz=z-peak[1],a=ripple(x*.013+4,z*.013),c=ripple(x*.041,z*.041+9),e=ripple(x*.11,z*.11)
 // A long wooded back that climbs from the left, steep again on the right.
 const w=ease(-46,46,dx),mix=(p:number,q:number)=>p+(q-p)*w
 const back=mix(92+30*sin(x*.012+1)+16*sin(x*.031),78*exp(-pow(max(0,dx-60)/190,2))),t=ease(-500,-705,z)*ease(-880,-760,z),far=ease(-560,-400,x)
 const lean=hypot(dx/mix(92,54),dz/70),top=158*exp(-pow(lean,mix(1.5,2.05)))
 const knee=46*exp(-pow((x+118)/46,2)-pow((z+640)/60,2))+34*exp(-pow((x-88)/36,2)-pow((z+640)/46,2))
 let h=(back*pow(t,1.25)*(.72+.56*a)+top+knee*t)*far;h+=(26*(a-.5)+15*(c-.5)+5*(e-.5))*min(1,h/70)*(1-exp(-pow(lean*2.4,2)))
 // The dome of rock and the lower one before it.
 const d=hypot((x-loaf[0])/80,(z-loaf[1])/74),D=214*exp(-pow(d,3.4))*(1+.05*(c-.5)),u=hypot((x-292)/92,(z+712)/70),U=84*exp(-pow(u,2.7))*(1+.16*(a-.5)),strip=13*ease(-545,-600,z)*ease(150,210,x)*(.6+.8*a)
 return max(h,D,U,strip)-3
}
const hill=(x:number,z:number)=>{const d=hypot((x-292)/112,(z+196)/84);return 66*exp(-pow(d,2.3))*(.86+.3*ripple(x*.03,z*.03))-2.5}
function mountains(root:T.Group,low:boolean){
 massif(root,wilds(2.2,3.4,{rock:0x857b6e,rock2:0x37332f,wood:0x17331a,wood2:0x41622a,steep:.5,crown:8}),{x0:-560,x1:560,z0:-880,z1:-500,nx:low?110:290,nz:low?36:92,h:heights,name:'Mountain'})
 massif(root,wilds(1.6,1.6,{rock:0xa89b87,wood:0x24431f,wood2:0x55762f,steep:.5,crown:6}),{x0:160,x1:460,z0:-330,z1:-96,nx:low?30:70,nz:low?20:50,h:hill,name:'Hill of houses'})
 // Blue behind blue: the range at the head of the bay.
 range(root,{from:[-1000,-1080],to:[1100,-1080],deep:200,foot:-6,murk:2,k:4.6,low,name:'Range',size:low?[512,64]:[1024,128],h:(u,v)=>{const s=(c:number,w:number,h:number,q:number)=>h*exp(-pow(abs(u-c)/w,q));return max(s(.16,.09,150,2),s(.33,.05,210,2.4),s(.56,.07,120,2),s(.7,.035,205,2.6),s(.765,.05,165,2.2),s(.92,.09,140,2),60)*(1-(1-v)**1.8)},
  paint(c,w,h){c.fillStyle='#3e5a3a';c.fillRect(0,0,w,h);for(let i=0;i<900;i++){c.fillStyle=['#4a6640','#35503a','#5d6f4c','#6d6f5c'][i%4];c.beginPath();c.ellipse(spread(i)*w,spread(i+900)*h,3+9*spread(i+3),2+5*spread(i+5),0,0,7);c.fill()}}})
 statue(root,low);cable(root,low)
}
// Thirty metres of soapstone: a robe that falls in folds, sleeves that hang
// from level arms, the head a little bowed over the city.
function statue(root:T.Group,low:boolean){
 const b=new Body(),S=paint('stone',0xc9c5b6),n=low?14:30,top=heights(...peak)
 const row=(y:number,w:number,d:number,o=0)=>({y,w,d,o}),robe=[row(8,3.9,3.5),row(9,4.1,3.6),row(13,3.5,3.1),row(19,3.1,2.7),row(24,2.95,2.45),row(27.6,3.15,2.3),row(30.4,3.5,2.05),row(31.9,2.9,1.75),row(32.8,1.5,1.3,.1),row(33.3,1.15,1.15,.15)]
 membrane(b,S,(u,v)=>{const t=(1-v)*(robe.length-1),i=min(robe.length-2,floor(t)),f=t-i,p=robe[i],q=robe[i+1],a=2*PI*(1-u),fold=1+(.07*sin(a*8+.6)+.035*sin(a*17))*ease(31,20,p.y+(q.y-p.y)*f),w=(p.w+(q.w-p.w)*f)*fold,d=(p.d+(q.d-p.d)*f)*fold;return [w*sin(a),p.y+(q.y-p.y)*f,(p.o+(q.o-p.o)*f)+d*cos(a)]},n*2,low?14:30)
 // Head: hair to the shoulders, beard, the chin down.
 membrane(b,S,(u,v)=>{const a=2*PI*(1-u),t=PI*v,r=max(.03,sin(t)),y=35.4+2.15*cos(t),face=cos(a)>.35?.12:0;return [1.36*r*sin(a)*(1+.16*ease(.4,.75,v)),y,.35+(1.55+face)*r*cos(a)+.5*(1-v)*0-.35*(v-.5)]},n,low?8:16);b.turn(S,0,.9,[[.05,32.7],[.75,33.7],[.9,34.6]],8)
 for(const s of [-1,1]){
  // The arm, and under it the wide sleeve that thins towards the hand.
  const L=(t:number)=>s*(2+12.2*t);membrane(b,S,(u,v)=>{const a=2*PI*(s>0?1-u:u),t=v,r=1.18-.42*t,drop=2.6*(1-t)**.8+.5,y=30.9-.35*t,c=cos(a),w=sin(a);return [L(t),y+(c>0?r*c:(r+drop*(.9+.1*sin(t*31)))*c),.1+r*1.05*w*(c<0?1-.35*-c:1)]},low?10:18,low?8:22)
  limb(b,S,[[s*13.9,30.65,.1],[s*15,30.6,.12],[s*16.4,30.5,.2],[s*17,30.45,.24]],[[.9,.9],[1.15,.6],[.9,.34],[.4,.2]],[0,0,1])
 }
 // The plinth of dark stone on its terrace, with the parapet round it.
 b.slab(paint('stone',0x6f675d),0,4,0,8.6,8,8.6,'b');b.slab(S,0,8.1,0,9.4,.5,9.4);b.turn(paint('stone',0x8a8073),0,0,[[8.6,-12],[9,1.2],[9.6,1.3],[9.6,2.3],[9.2,2.3],[9.2,1.4],[0,1.4]],low?10:22)
 const g=group(root,peak[0],top-.5,peak[1]);b.into(g);settle(g,{cast:false});g.scale.setScalar(1.55);g.rotation.y=.02;aired(g,1.9,2);g.name='Statue'
}
// Two cars on a cable from the lower dome to the high one.
function cable(root:T.Group,low:boolean){
 const b=new Body(),D=paint('steel',0x33383a),W=paint('render',0xe8e2d2),A:P3=[292,heights(292,-712)+4,-712],C:P3=[loaf[0],heights(...loaf)+4,loaf[1]],E:P3=[172,14,-600],sag=(p:P3,q:P3,t:number,d:number):P3=>{const o=along(p,q,t);return [o[0],o[1]-d*4*t*(1-t),o[2]]}
 for(const [p,q,d] of [[E,A,7],[A,C,9]] as [P3,P3,number][])for(const s of [-1.6,1.6])b.pipe(D,Array.from({length:17},(_,i)=>{const o=sag(p,q,i/16,d);return [o[0],o[1],o[2]+s] as P3}),.32,3)
 for(const [x,y,z] of [A,C]){b.slab(W,x,y-1,z,17,7,12,'b');b.slab(D,x,y+3,z,19,.8,14);b.slab(paint('glass',0x3b474c),x,y,z+6.1,15,2.4,.2)}
 for(const [p,q,t,d] of [[E,A,.45,7],[A,C,.55,9]] as [P3,P3,number,number][]){const o=sag(p,q,t,d);b.slab(paint('steel',0xe3b43a),o[0],o[1]-5.4,o[2]+1.6,7.4,3.6,4);b.slab(paint('glass',0x2b363b),o[0],o[1]-4.9,o[2]+1.6,7.5,1.7,4.1,'tb');b.bar(D,[o[0],o[1]-3.6,o[2]+1.6],[o[0],o[1],o[2]+1.6],.4,.4)}
 const g=group(root);b.into(g);settle(g,{cast:false});aired(g,1.9,2);g.name='Cable way';void low
}

// ---------------------------------------------------------------- the shore
const quay=-86
function shore(m:Making,k:ReturnType<typeof begin>['k'],land:T.Group){
 const {b,r}=k,low=m.low,S=paint('stone',0xd9d2c2),K=paint('stone',0x8f887b)
 // The promenade follows the far end and the right side; its slope turns the pattern to the riders.
 const line:[number,number][]=[[-70,-65.5],[60,-65.5],[64.5,-61],[64.5,62]],p:number[]=[],uv:number[]=[],ix:number[]=[];let run=0
 const out:[number,number][]=[[0,-1],[.38,-.92],[.92,-.38],[1,0]],prof:[number,number][]=[[0,.06],[4.4,.95],[10,1.0]]
 const pts:{x:number,z:number,ox:number,oz:number,l:number}[]=[];for(let i=1;i<line.length;i++){const [a,c]=[line[i-1],line[i]],l=hypot(c[0]-a[0],c[1]-a[1]),n=max(1,round(l/8));for(let j=i===1?0:1;j<=n;j++){const t=j/n;pts.push({x:a[0]+(c[0]-a[0])*t,z:a[1]+(c[1]-a[1])*t,ox:out[i-1][0]+(out[i][0]-out[i-1][0])*t,oz:out[i-1][1]+(out[i][1]-out[i-1][1])*t,l:run+l*t})}run+=l}
 pts.forEach((q,i)=>{const w=hypot(q.ox,q.oz);prof.forEach(([d,y],j)=>{p.push(q.x+q.ox/w*d,y,q.z+q.oz/w*d);uv.push(q.l/9,d/9);if(i&&j){const a=i*3+j;ix.push(a-4,a-3,a-1,a-3,a,a-1)}})})
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const map=canvasTexture(low?512:1024,low?512:1024,c=>wavy(c,c.canvas.width,c.canvas.height,1,3));map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8
 const e=new T.Mesh(g,new T.MeshStandardMaterial({map,roughness:.62,side:T.DoubleSide}));e.name='Wave pavement';e.receiveShadow=true;land.add(e)
 // A kerb and a low wall to the water, lamps between the palms.
 b.slab(S,-5,.75,-76.2,134,1.5,.5,'b',[1,0,0]);b.slab(K,-5,.2,-81,150,.5,9,'b',[1,0,0]);b.slab(K,-5,-.7,-85.6,150,2.3,.5,'b',[1,0,0])
 for(let i=0;i<11;i++){const x=-64+i*12.2,z=-75.2;b.turn(P.dark(),x,z,[[.26,1],[.2,1.5],[.09,1.8],[.07,6.4],[.11,6.5],[.05,6.8]],low?6:10);for(const s of [-1,1]){b.pipe(P.dark(),[[x,6.2,z],[x+s*.5,6.5,z],[x+s*.8,6.3,z]],.04,5);b.turn(paint('glass',0xf4efe0),x+s*.8,z,[[.05,5.75],[.22,5.9],[.24,6.1],[.05,6.32]],low?6:10)}}
 for(let i=0,c=low?20:80;i<c;i++){const side=i%3===0;k.person(side?68+5*r():-52+108*r(),1,side?-56+110*r():-70.5-4.4*r(),false,side?-PI/2+(r()-.5):(r()-.5)*1.4+(r()<.3?PI:0))}
 boats(land,low);lagoonside(m,k,land)
}
// On the paving: two kiosks for coconuts, the house of the rowing club, a deck for the guests,
// riders who walk their horses along the water. Across the lagoon the flats of the other bank.
function lagoonside(m:Making,k:ReturnType<typeof begin>['k'],land:T.Group){
 const {b}=k,low=m.low,W=paint('render',0xf1ece0),B=paint('render',0x2f5f88),G=paint('glass',0x2a363a),D=paint('timber',0x8a6440),R=[0xb0593a,0xc06a45].map(c=>paint('brick',c)),y=.45
 // The club: two floors of 1922, a loggia above, boats in the arches below, a flagpole for the colours.
 {const f=new Face(b,-51,y,-77.4,.02),h=10.5,H=8.2;f.box(W,-h,h,0,H,-7.4,-1.6,'b');f.box(W,-h,h,3.7,4.05,-1.6,.1,'');for(let i=0;i<=6;i++){const u=-h+.3+i*(2*h-.6)/6;f.box(W,u-.28,u+.28,0,3.7,-.4,.1,'b');f.box(W,u-.13,u+.13,4.05,7.1,-.24,.02,'b');if(i<6){const v=u+(2*h-.6)/12;f.box(paint('render',0x2b2622),v-1.2,v+1.2,0,3,-1.62,-1.55,'k');if(i%3!==2)for(let j=0;j<3;j++)b.bar(paint('fibre',[0xf3efe4,0xd8362f,0xf0c342][(i+j)%3]),f.at(v-.7+j*.6,.6+j*.75,-1.5),f.at(v-.7+j*.6,.6+j*.75,-6),.36,.3);f.box(B,v-.95,v+.95,4.1,6.5,-1.6,-1.5,'k');f.box(G,v-.75,v+.75,4.2,6.35,-1.5,-1.47,'k');for(const e of [-.02,.75])f.box(W,v-e-.03,v-e+.03,4.2,6.35,-1.47,-1.43,'k')}}
  f.box(B,-h,h,3.62,3.74,.1,.16,'k');f.balustrade(W,-h+.2,h-.2,4.05,-.05,.92,low,.24,3.3);hip(f,{u0:-h-.7,u1:h+.7,o0:-8.1,o1:.8,v:7.1,rise:2.3,tiles:R,trim:R[0],step:low?1.4:.55});f.box(paint('timber',0xd9c8a4),-4.6,4.6,7.02,7.72,.82,.9,'');k.print.quad(f.at(-4.5,7.06,.93),f.at(4.5,7.06,.93),f.at(4.5,7.68,.93),f.at(-4.5,7.68,.93),k.print.face('club',900,64,words('CLUBE DE REMO DA LAGOA','#d9c8a4','#24405c','700',.8)))
  for(let i=0;i<(low?4:13);i++)k.person(...f.at(-h+1+i*1.55+.6*k.r(),4.05,-.5-.5*k.r()),false,(k.r()-.5));b.pipe(P.white(),[f.at(h+1.6,0,.6),f.at(h+1.6,12.5,.6)],.07,6,.04);b.leaf(paint('canvas',0x2f5f88),f.at(h+1.65,11,.6),f.at(h+4,10.5,.9),f.at(h+4,11.8,.9),f.at(h+1.65,12.3,.6))}
 // The kiosks: eight posts, a hat of green tin, fruit in nets, stools, not two chairs alike.
 for(const [x,z,q,s] of [[-26.5,-79.4,.2,1],[24.5,-78.9,.9,.88]]){const n=8,p=(i:number,r:number,v:number):P3=>[x+r*s*sin(q+i*2*PI/n),y+v,z+r*s*cos(q+i*2*PI/n)],G0=paint('sheet',s===1?0x2f6b4f:0xd2a13a),L=paint('timber',0xc9a878);b.turn(paint('timber',s===1?0x3b7a5a:0xe6d9b8),x,z,[[1.9*s,y],[1.9*s,y+1.05]],n);b.turn(L,x,z,[[1.8*s,y+1.05],[2.25*s,y+1.06],[2.25*s,y+1.13],[1.2*s,y+1.14]],n);b.turn(paint('render',0x33291f),x,z,[[1*s,y+1],[1*s,y+2.6]],n);for(let i=0;i<n;i++){b.pipe(L,[p(i,1.9,0),p(i,1.95,2.75)],.06,5);const a=p(i,3.3,2.5),c=p(i+1,3.3,2.5),e=p(i,.55,4),g=p(i+1,.55,4);b.leaf(G0,a,c,g,e);b.leaf(G0,[a[0],a[1]-.28,a[2]],[c[0],c[1]-.28,c[2]],c,a);b.leaf(G0,p(i,.8,4),p(i+1,.8,4),p(i+1,.05,4.9),p(i,.05,4.9))
   if(!low&&i%2===0)for(let j=0;j<5;j++){const o=p(i+.35,2.0,2.2-.22*j);b.turn(paint('render',j%2?0x6f8a3c:0x86993f),o[0]+.06*sin(j*3),o[2]+.06*cos(j*3),[[0,o[1]-.13],[.12,o[1]-.03],[.11,o[1]+.07],[0,o[1]+.13]],6)}}
  for(let i=0;i<(low?2:6);i++){const a=q+i*1.13+.3*k.r();k.person(x+3.1*s*sin(a),y,z+3.1*s*cos(a),false,a+PI)}k.person(x,y,z+1.45*s,false,0)}
 tables(k,[[-31.6,-78.2],[-21.6,-78.8],[-19,-77.5],[19.2,-78],[29.8,-78.4],[33,-79.8]],y,[0xf0c342,0xf4efe2,0x2f7d5a],231)
 loft(k,{x:46,y,z:-77.6,yaw:-.05,w:17,d:6,h:3.4,floor:D,post:D,front:[0xf4efe2,0xe9dfc4],shade:{c1:0xf4efe2,c2:0xf4efe2,rise:.5,wave:.16},seed:232,full:.8})
 onlookers(k,{x0:-44,x1:44,z:-66.4,y:.25,full:.3})
 const hack=(phase:number,coat:number):Pony=>({x:-4,y:1,z:-73.4,yaw:0,coat,gait:'walk',track:{x:-4,z:-73.4,a:33,b:1.0,yaw:.004,speed:1.55,phase}});herd(land,[hack(.3,.3),hack(.46,.88),hack(1.9,.55),hack(2.8,.12)])
 // The other bank: slabs of twelve and sixteen floors at the foot of the hill, trees and a road before them.
 const flats:Tier[]=[],r=dice(2323),wall=[0xece6d8,0xdccfb8,0xf3efe6,0xcfd2cc,0xe3c9a8,0xbfb09a];for(const [x0,x1,n] of [[-330,-92,17],[74,268,14]])for(let i=0;i<n;i++){const x=x0+(x1-x0)*(i+.6*r())/n,z=-524-26*r(),w=8+6*r(),h=20+30*r()**1.4;flats.push({p:plan(x,z,w,6.5,4,.3*(r()-.5)),b:-2,h,glass:[0x5b6f74,0x6d8084,0x4d5d60][floor(r()*3)],wall:wall[floor(r()*6)],way:([1,2,1,3] as const)[floor(r()*4)],storey:3.2,bay:2.2+r()});if(r()<.6)flats.push({p:plan(x+2*r(),z,2.6,2.4,4),b:h,h:h+3.4,glass:0,wall:0xcfc8b8,way:4})}
 towers(land,flats,{murk:2.2,k:3,lit:m.night?.4:0,name:'The other bank'})
}
// Eights and sails on the lagoon.
function boats(root:T.Group,low:boolean){
 const b=new Body(),W=paint('steel',0xf3efe4),D=paint('timber',0x9a6a3c),y=-1.05
 for(const [x,z,a] of [[-46,-132,.1],[58,-168,-.18]]){const c=cos(a),s=sin(a),at=(u:number,v:number,h:number):P3=>[x+c*u+s*v,y+h,z-s*u+c*v];b.bar(W,at(-8.6,0,.16),at(8.6,0,.16),.5,.34);for(let i=0;i<8;i++){const u=-5.6+i*1.4,e=i%2?1:-1;b.bar(D,at(u,0,.5),at(u+.5,e*3.6,.12),.07,.05);b.slab(paint('canvas',[0xd8362f,0x1f7a53,0xf0c342][i%3]),...at(u,0,.72),.42,.7,.42);b.slab(paint('render',0x8c5b41),...at(u,0,1.2),.24,.28,.24)}}
 for(const [x,z,h,c] of [[-88,-210,8,0xf4f0e6],[104,-250,9,0xf2c23e],[24,-300,8.6,0xf4f0e6],[150,-330,9,0x2f8f6a],[-150,-300,9,0xe85d3a],[70,-390,9,0xf4f0e6]]){b.bar(W,[x-2.6,y+.35,z],[x+2.8,y+.35,z],1.3,.6);b.pipe(P.zinc(),[[x+.6,y,z],[x+.6,y+h,z]],.07,4);b.leaf(paint('canvas',c),[x+.5,y+1.3,z],[x-2.7,y+1.35,z+.5],[x-1.4,y+h*.6,z+.35],[x+.5,y+h-.2,z]);b.leaf(paint('canvas',c),[x+2.7,y+.9,z],[x+.8,y+1.2,z+.3],[x+.75,y+h*.72,z+.05],[x+.72,y+h*.74,z])}
 const g=group(root);b.into(g);settle(g,{cast:false});g.name='Boats';void low
}
const paints=['#a9654a','#b8735a','#d8a45a','#7fa9a0','#d9d0bd','#b4705f','#8aa3b8','#dcc7a4','#a25f47','#e6e0d2','#c78a62','#c9907a','#9c5c46','#dccf9a']
// Houses climb the hill in steps, each a storey above its neighbour's roof.
const houses:Building[]=Array.from({length:210},(_,i)=>{
 const a=-2.5+2.0*spread(i+3),q=.16+.84*Math.sqrt(spread(i+41)),x=292+q*112*cos(a+PI*.5+.35)*-1,z=-196+q*84*abs(sin(a+PI*.5+.35)),y=hill(x,z),w=6+5*spread(i+9),d=6+3*spread(i+14),h=5.6+3*floor(2.4*spread(i+23)),t=(spread(i+31)-.5)*.5+.5,c=cos(t),s=sin(t)
 return {k:0,h:h+3,b:0,y:y-4,r:0,c:paints[floor(spread(i+57)*paints.length)],rc:'#b7afa2',m:'',n:'',p:[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].flatMap(([p,q])=>[x+c*p+s*q,z-s*p+c*q])}
}).filter(b=>hill(b.p[0],b.p[1])>3)
function build(m:Making){
 const {k,end}=begin(m,()=>1,633),land=group(m.sc);land.name='Lagoon';mountains(land,m.low);shore(m,k,land);brothers(land,m.low)
 const root=end();root.name='Promenade';return root
}
// Imperial palms: a hundred feet of bare trunk, one plume.
const palm=(x:number,z:number,h:number,i:number)=>({kind:'palm' as const,x,z,h,w:h*.27,yaw:i*2.4,tint:.86+.3*spread(i)})
export const rio:Setting={
 roofs:{1:{build:stand,way:'cast',open:shade,full:.82}},build,
 fair:{open:[false,false,true,false],clear:[40,28,30,30],halls:2,shops:1,rows:[{kind:'palm',h:15,gap:12,off:32,sides:[1]}],cameras:[[51.8,68.5,0]]},
 land:{quay,keep:(x,z,h)=>z>-78&&!(h&&x>40&&z<40&&x<420)&&!(x<-44&&x>-76&&abs(z)<66),built:houses,mark:()=>undefined,
  plants:[...[-64,-53,-42,-31,24,34,45,56].map((x,i)=>palm(x,-79.6,20+3*spread(i+2),i)),...Array.from({length:8},(_,i)=>palm(77+2*spread(i+8),-52+i*15,19+4*spread(i+11),i+20))]}
}
