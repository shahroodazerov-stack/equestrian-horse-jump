// The wood behind the field in January. The photograph was taken in June, and with its leaves dimmed it was a wood in
// November mist. Here it is drawn bare: what the photograph has below stays as dark undergrowth and litter, and over it stand
// trees without leaves in four rows, the farther ones paler, each grown from a number like the oaks in bare-trees.ts. Between the
// twigs one sees the sky. It is one picture all the way round in the place of the other one and costs no triangle.
import {clip,mix,rand} from '../../mesh'

const {sin,cos,max,round}=Math,W=8192,H=910,ground=.9      // the horizon lies nine tenths down (backdrop in meadow-set.ts)
type Canvas=HTMLCanvasElement
const canvas=(w:number,h:number)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
// One tree, white where the light falls on it and grey behind, 420 points high. It is dyed when it is put into its row.
function tree(seed:number,kind:'broad'|'birch'|'slim'){
 const c=canvas(340,430),g=c.getContext('2d')!,r=rand(seed*733+11);g.lineCap='round'
 const limb=(x:number,y:number,a:number,long:number,w:number,level:number)=>{
  const n=level<2?5:3;let u=x,v=y,t=a
  for(let i=1;i<=n;i++){
   t+=(r()-.5)*(level<1?.10:.42)+(kind==='birch'&&level>1?.10*Math.sign(sin(t)||1):0);const s=long/n,p=u+s*sin(t),q=v-s*cos(t),k=w*mix(1,.66,i/n)
   const shade=kind==='birch'&&level<1?mix(150,205,r()):mix(62,104,r())-level*3
   g.strokeStyle=`rgb(${shade},${shade*(kind==='birch'&&level<1?.985:.93)},${shade*(kind==='birch'&&level<1?.95:.86)})`;g.lineWidth=max(.42,k);g.beginPath();g.moveTo(u,v);g.lineTo(p,q);g.stroke()
   if(k>2.4){g.strokeStyle='rgba(28,24,22,.55)';g.lineWidth=k*.45;g.beginPath();g.moveTo(u+k*.24,v);g.lineTo(p+k*.24,q);g.stroke();if(kind==='birch'&&r()<.7){g.fillStyle='rgba(20,17,15,.8)';g.fillRect(u-k*.4,v-s*r(),k*.7*r()+.6,1.1)}}
   u=p;v=q;if(level<6&&i>(level<1?(kind==='slim'?3:2):0)&&r()<(level<1?.9:.78))limb(u,v,t+(r()<.5?-1:1)*mix(.38,1.02,r()),long*mix(.36,.60,r()),k*.52,level+(r()<.6?1:2))
  }
  if(level<6){const m=level<1?4:2;for(let k=0;k<m;k++)limb(u,v,t+(k-(m-1)/2)*mix(.34,.66,r())+(r()-.5)*.3,long*mix(.46,.70,r()),w*.56,level+1)}
 }
 limb(170,428,(r()-.5)*.08,kind==='broad'?128:kind==='birch'?190:205,kind==='broad'?8.6:kind==='birch'?4.6:5.2,0);return c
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
 g.filter='saturate(.16) brightness(.36) sepia(.26)';g.drawImage(photo,0,0,W,H);g.filter='none'
 {const cut=canvas(1024,228),k=cut.getContext('2d')!,r=rand(41),img=k.createImageData(1024,228);let lift=0
  for(let x=0;x<1024;x++){lift=lift*.86+(r()-.5)*.16;const tall=high(x/1024)/H*228,wood=clip((tall-16)/16);for(let y=0;y<228;y++){const up=(y0-y)/max(1,tall),keep=mix(1,1-clip((up-.20-lift)/.40)*.95,wood);img.data[4*(y*1024+x)+3]=255*keep}}
  k.putImageData(img,0,0);g.globalCompositeOperation='destination-in';g.drawImage(cut,0,0,W,H);g.globalCompositeOperation='source-over'}
 const kinds=['broad','slim','birch','broad','slim','broad','slim','broad'] as const,trees=kinds.map((k,i)=>tree(i+3,k)),r=rand(1207)
 for(const [step,size,colour,much] of [[19,.98,'#71777f',.84],[25,.95,'#575a5f',.72],[37,.92,'#3d3a38',.62],[64,.86,'#28231f',.52]] as const){
  const row=trees.map(t=>dyed(t,colour,much))
  for(let x=0;x<W;x+=step*mix(.55,1.5,r())){
   const tall=high(x/W);if(tall<70)continue
   const i=Math.floor(r()*row.length),h=tall*size*mix(.74,1.12,r()),w=h*.79*mix(.85,1.15,r()),y=base+mix(2,9,r());g.save();g.translate(x,y);if(r()<.5)g.scale(-1,1);for(const o of [0,x<w?W:x>W-w?-W:0]){if(o||!g.canvas)g.translate(o,0);g.drawImage(row[i],-w/2,-h,w,h);if(!o)continue}g.restore()
  }
 }
 // Brambles, dead bracken and young trees stand over the feet of the trunks, or they stand there like pillars.
 for(let i=0;i<9000;i++){
  const x=W*r(),tall=high(x/W);if(tall<70)continue
  const l=mix(5,30,r()**2.2),a=(r()-.5)*1.5,v=mix(34,82,r()),y=base+6-r()*5;g.strokeStyle=`rgba(${v*1.12},${v},${v*.82},${mix(.35,.85,r())})`;g.lineWidth=mix(.6,1.7,r());g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*.3*a,y-l*.7,x+l*a,y-l);g.stroke()
 }
 return known=out
}
