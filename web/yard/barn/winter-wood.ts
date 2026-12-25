// The wood behind the field in January. The photograph was taken in June, and with its leaves dimmed it was a wood in
// November mist. Here it is drawn bare: what the photograph has below stays as dark undergrowth and litter, and over it stand
// trees without leaves in four rows, the farther ones paler, each grown from a number like the oaks in bare-trees.ts. Between the
// twigs one sees the sky. It is one picture all the way round in the place of the other one and costs no triangle.
import type * as T from 'three'
import {clip,mix,rand} from '../../mesh'
import {bareTrees} from './bare-trees'

const {sin,cos,max,round}=Math,W=8192,H=910,ground=.9      // the horizon lies nine tenths down (backdrop in meadow-set.ts)
type Canvas=HTMLCanvasElement
const canvas=(w:number,h:number)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
// One tree, white where the light falls on it and grey behind, 420 points high. It is dyed when it is put into its row.
function tree(seed:number,kind:'broad'|'birch'|'slim'|'bush'|'fir'){
 const c=canvas(340,430),g=c.getContext('2d')!,r=rand(seed*733+11);g.lineCap='round'
 const limb=(x:number,y:number,a:number,long:number,w:number,level:number)=>{
  const n=level<2?5:3;let u=x,v=y,t=a
  for(let i=1;i<=n;i++){
   t+=(r()-.5)*(level<1?.10:.42)+(kind==='birch'&&level>1?.10*Math.sign(sin(t)||1):0);const s=long/n,p=u+s*sin(t),q=v-s*cos(t),k=w*mix(1,.66,i/n)
   const shade=kind==='birch'&&level<1?mix(104,150,r()):mix(48,88,r())-level*3
   g.strokeStyle=`rgb(${shade},${shade*(kind==='birch'&&level<1?.985:.93)},${shade*(kind==='birch'&&level<1?.95:.86)})`;g.lineWidth=max(.42,k);g.beginPath();g.moveTo(u,v);g.lineTo(p,q);g.stroke()
   if(k>1.7){// A trunk is round: it has a side to the light, a dark one, and furrows down its bark.
    g.strokeStyle='rgba(16,13,11,.72)';g.lineWidth=k*.50;g.beginPath();g.moveTo(u+k*.26,v);g.lineTo(p+k*.26,q);g.stroke();if(kind!=='birch'){g.strokeStyle='rgba(150,138,120,.50)';g.lineWidth=k*.20;g.beginPath();g.moveTo(u-k*.34,v);g.lineTo(p-k*.34,q);g.stroke();for(let j=0;j<4;j++){const o=(r()-.6)*k*.7,m=r();g.strokeStyle=`rgba(14,11,9,${mix(.35,.75,r())})`;g.lineWidth=.55;g.beginPath();g.moveTo(mix(u,p,m)+o,mix(v,q,m));g.lineTo(mix(u,p,m)+o+(r()-.5),mix(v,q,m)-s*.22);g.stroke()}}
    if(kind==='birch'&&r()<.7){g.fillStyle='rgba(20,17,15,.8)';g.fillRect(u-k*.4,v-s*r(),k*.7*r()+.6,1.1)}}
   u=p;v=q;if(level<6&&i>(level<1?(kind==='slim'?3:2):0)&&r()<(level<1?.9:.78))limb(u,v,t+(r()<.5?-1:1)*mix(.38,1.02,r()),long*mix(.36,.60,r()),k*.52,level+(r()<.6?1:2))
  }
  if(level<6){const m=level<1?4:2;for(let k=0;k<m;k++)limb(u,v,t+(k-(m-1)/2)*mix(.34,.66,r())+(r()-.5)*.3,long*mix(.46,.70,r()),w*.56,level+1)}
 }
 // A fir keeps its needles: boughs that hang, nearly black, and lighter where they end.
 if(kind==='fir'){for(let i=0;i<620;i++){const u=r()**.72,y=22+400*u,out=(8+118*u**1.1)*mix(.45,1,r()),side=r()<.5?-1:1,v=mix(24,58,r()**1.6);g.strokeStyle=`rgb(${v*.92},${v},${v*.86})`;g.lineWidth=mix(1.2,4.4,r())*(.4+u);g.beginPath();g.moveTo(170,y-10-20*u);g.quadraticCurveTo(170+side*out*.6,y-6,170+side*out,y+mix(6,22,r())*(.4+u));g.stroke()}
  // Its lowest boughs lie on the ground, or one looks under it as into a tent.
  for(let i=0;i<170;i++){const x=170+(r()-.5)*170,v=mix(22,46,r());g.strokeStyle=`rgb(${v*.94},${v},${v*.86})`;g.lineWidth=mix(2,5,r());g.beginPath();g.moveTo(x,mix(352,404,r()));g.quadraticCurveTo(x+(r()-.5)*14,414,x+(x-170)*.16,430);g.stroke()}
  return c}
 if(kind==='bush'){for(let i=0;i<9;i++)limb(170+(r()-.5)*70,428,(r()-.5)*1.1,mix(90,190,r()),mix(1.6,3.2,r()),2);return c}
 limb(170,428,(r()-.5)*.08,kind==='broad'?128:kind==='birch'?190:205,kind==='broad'?6.2:kind==='birch'?3.2:3.6,0);return c
}
const dyed=(t:Canvas,colour:string,much:number)=>{const c=canvas(t.width,t.height),g=c.getContext('2d')!;g.drawImage(t,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=much;g.fillStyle=colour;g.fillRect(0,0,c.width,c.height);return c}
let known:Canvas|undefined
export function winterWood(photo:HTMLImageElement):Canvas{
 if(known)return known
 // How high the wood stands in each direction, from the photograph itself.
 const s=canvas(512,228),q=s.getContext('2d',{willReadFrequently:true})!;q.drawImage(photo,0,0,512,228);const {data}=q.getImageData(0,0,512,228),y0=round(228*ground),tops=Array.from({length:512},(_,x)=>{for(let y=0;y<y0;y++)if(data[4*(y*512+x)+3]>150)return y;return y0})
 const high=(u:number)=>{const x=((u%1)+1)%1*512;let a=0;for(let k=-3;k<=3;k++)a+=tops[(Math.floor(x)+k+512)%512];return (y0-a/7)/228*H}
 const out=canvas(W,H),g=out.getContext('2d')!,base=H*ground
 // What is behind the trunks: the photograph without its green and without its light, thinning out upwards.
 g.filter='saturate(.16) brightness(.44) sepia(.26)';g.drawImage(photo,0,0,W,H);g.filter='none'
 {const cut=canvas(1024,228),k=cut.getContext('2d')!,r=rand(41),img=k.createImageData(1024,228);let lift=0
  for(let x=0;x<1024;x++){lift=lift*.86+(r()-.5)*.16;const tall=high(x/1024)/H*228,wood=clip((tall-16)/16);for(let y=0;y<228;y++){const up=(y0-y)/max(1,tall),keep=mix(1,1-clip((up-.10-lift)/.26)*.97,wood);img.data[4*(y*1024+x)+3]=255*keep}}
  k.putImageData(img,0,0);g.globalCompositeOperation='destination-in';g.drawImage(cut,0,0,W,H);g.globalCompositeOperation='source-over'}
 const kinds=['broad','slim','broad','birch','slim','broad','fir','slim','broad','bush','bush','bush'] as const,trees=kinds.map((k,i)=>tree(i+3,k)),r=rand(1207)
 for(const [step,size,colour,much] of [[50,.98,'#5d6268',.80],[74,.96,'#3f4145',.66],[104,.95,'#2a2624',.46],[150,1.02,'#171311',.24]] as const){
  const row=trees.map(t=>dyed(t,colour,much))
  for(let x=0;x<W;x+=step*mix(.55,1.5,r())){
   const tall=high(x/W);if(tall<70)continue
   const low_=r()<.42,i=low_?9+Math.floor(r()*3):step>40&&r()<.05?6:[0,1,2,3,4,5,7,8][Math.floor(r()*8)],h=low_?mix(50,150,r()**1.4):tall*size*mix(.72,1.20,r()),w=h*(i===6?.56:.79)*mix(.85,1.15,r()),y=base+mix(2,9,r());g.save();g.translate(x,y);if(r()<.5)g.scale(-1,1);for(const o of [0,x<w?W:x>W-w?-W:0]){if(o||!g.canvas)g.translate(o,0);g.drawImage(row[i],-w/2,-h,w,h);if(!o)continue}g.restore()
  }
 }
 // Brambles, dead bracken and young trees stand over the feet of the trunks, or they stand there like pillars.
 for(let i=0;i<9000;i++){
  const x=W*r(),tall=high(x/W);if(tall<70)continue
  const l=mix(5,30,r()**2.2),a=(r()-.5)*1.5,v=mix(26,64,r()),y=base+6-r()*5;g.strokeStyle=`rgba(${v*1.12},${v},${v*.82},${mix(.35,.85,r())})`;g.lineWidth=mix(.6,1.7,r());g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*.3*a,y-l*.7,x+l*a,y-l);g.stroke()
 }
 return known=out
}
// The oaks at the side of the field in January. Those of the first snow carry snow on every limb: here it is taken off, and on a cold
// morning a breath of frost stays on what lies open to the sky. The bark of a trunk is deep, dark in its furrows and pale on its ribs.
export function winterOaks(root:T.Object3D,plan:readonly {x:number,y:number,z:number,w:number,h:number,yaw:number}[],few:boolean,rime:number){
 const {group}=bareTrees(root,plan,few);group.name='Trees of the field'
 for(const o of group.children){
  const g=(o as T.Mesh).geometry,c=g.attributes.color as T.BufferAttribute,p=g.attributes.position as T.BufferAttribute,n=g.attributes.normal as T.BufferAttribute
  // A twig is as thick as a pencil, and from the middle of the field that is a quarter of a point of the picture: the crown was
  // a pollard. Drawn as thick as a thumb it is there, and as fine as it looks to the eye.
  for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+.013*n.getX(i),p.getY(i)+.013*n.getY(i),p.getZ(i)+.013*n.getZ(i))
  for(let i=0;i<c.count;i++){
   const lies=clip((c.getX(i)-.12)/.68),x=p.getX(i),y=p.getY(i),z=p.getZ(i),thick=clip((1.1-Math.hypot(x,z))/.5)*clip((5-y)/3),rib=sin(Math.atan2(z,x)*23+1.7*sin(y*2.3)+.9*sin(y*7.1+x*5))
   const bark=mix(.052,.094,clip(.5+.5*rib*thick+.25*sin(i*12.9898)))*(1-.25*thick),frost=lies*rime*.26
   c.setXYZ(i,mix(bark*1.06,.46,frost),mix(bark*.94,.49,frost),mix(bark*.80,.53,frost))
  }
  c.needsUpdate=true
 }
 return (_tick:number)=>{}
}
