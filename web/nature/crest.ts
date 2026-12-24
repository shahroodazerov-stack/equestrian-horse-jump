// What is printed on the banners: a plaited horse in a wreath of laurel, and
// the figures of the fence. Drawn here, so it belongs to nobody else.
type P=readonly [number,number]
// The head from the left, on a field of a hundred by a hundred. A third number makes a sharp corner.
const head:readonly (readonly number[])[]=[[57,5,1],[51,16],[45,21],[38,31],[31,43],[23,54.5],[15.5,62],[11.4,68.5],[12.4,74],[17,75.6,1],[16,78.4],[18.6,82],[24.4,81.6],[29,77.6],[37,73.4],[47,70.6],[54,66],[57.4,62,1],[56.6,71],[52,83],[44,95,1],[58,99.4],[76,98.6],[94,92,1],[92.6,77],[88,59.5],[80.4,42],[72,27.4],[64.6,18.6],[62,16.5,1]]
function smooth(c:CanvasRenderingContext2D,p:readonly (readonly number[])[]){
 const n=p.length,at=(i:number)=>p[(i+n)%n];c.beginPath();c.moveTo(p[0][0],p[0][1])
 for(let i=0;i<n;i++){const o=at(i-1),a=at(i),b=at(i+1),d=at(i+2),k=1/6,u=a[2]?0:k,v=b[2]?0:k;c.bezierCurveTo(a[0]+(b[0]-o[0])*u,a[1]+(b[1]-o[1])*u,b[0]-(d[0]-a[0])*v,b[1]-(d[1]-a[1])*v,b[0],b[1])}
 c.closePath()
}
function line(c:CanvasRenderingContext2D,w:number,...p:P[]){c.lineWidth=w;c.beginPath();c.moveTo(...p[0]);if(p.length===2)c.lineTo(...p[1]);else if(p.length===3)c.quadraticCurveTo(...p[1],...p[2]);else c.bezierCurveTo(...p[1],...p[2],...p[3]);c.stroke()}
export function horse(c:CanvasRenderingContext2D){
 c.lineCap=c.lineJoin='round';smooth(c,head);c.fill()
 // Nine plaits along the crest, as for a show.
 for(let i=0;i<9;i++){const t=(i+.3)/9,x=66.5+29.5*Math.pow(t,.82),y=18.5+66*t;c.beginPath();c.ellipse(x+1.6,y,4.3,3.1,.62+.25*t,0,7);c.fill()}
 // What stays bare: bridle, eye, nostril, the round of the cheek.
 c.globalCompositeOperation='destination-out'
 line(c,2.5,[27.6,47.5],[36,52],[42.6,71.6]);line(c,2.5,[62.5,19.5],[58,40],[36.8,54.6]);line(c,2.3,[45.6,21],[52,27],[60,26.4]);line(c,2.3,[61,24],[63,46],[57.4,62])
 line(c,1.5,[56,42.5],[58.6,58],[46.6,64.5]);line(c,2.3,[21,72.6],[48,82],[91,70])
 c.beginPath();c.ellipse(45.4,33.4,2.9,1.9,.5,0,7);c.fill();c.beginPath();c.ellipse(16.6,66.6,2.2,1.5,-.7,0,7);c.fill();line(c,1.4,[17,75.6],[21.6,74.6]);line(c,1.6,[56.4,10],[57.4,15])
 for(let i=0;i<8;i++){const t=(i+.85)/9;line(c,1.3,[64+29*Math.pow(t,.82),20+66*t],[70+29*Math.pow(t,.82),17.5+66*t])}
 c.beginPath();c.arc(22.4,71.6,2.6,0,7);c.fill();c.globalCompositeOperation='source-over'
}
// Two boughs, tied at the foot and open at the top.
export function wreath(c:CanvasRenderingContext2D){
 for(const s of [-1,1]){
  c.lineWidth=1.3;c.beginPath();c.arc(50,50,43,Math.PI/2,Math.PI/2-s*2.55,s>0);c.stroke()
  for(let i=0;i<13;i++){const a=Math.PI/2-s*(.16+i*.187),x=50+43*Math.cos(a),y=50+43*Math.sin(a),l=6.6-.13*i;for(const e of [-1,1]){const w=a-s*(Math.PI/2)+e*s*.62;c.save();c.translate(x,y);c.rotate(w);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.75,-l*.52,l*1.75,0);c.quadraticCurveTo(l*.75,l*.52,0,0);c.fill();c.restore()}}
 }
 line(c,2.2,[50,92],[42,99.5]);line(c,2.2,[50,92],[58,99.5]);c.beginPath();c.arc(50,92.6,2.9,0,7);c.fill()
}
// One sheet for all: red the emblem, green the ten figures in four columns and three rows.
export const figures=[4,3] as const
export function print(size:number){
 const out=document.createElement('canvas');out.width=out.height=size;const o=out.getContext('2d')!
 const part=(draw:(c:CanvasRenderingContext2D)=>void,ink:string)=>{const e=document.createElement('canvas');e.width=e.height=size;const c=e.getContext('2d')!;c.fillStyle=c.strokeStyle=ink;draw(c);o.globalCompositeOperation='lighter';o.drawImage(e,0,0)}
 o.fillStyle='#000';o.fillRect(0,0,size,size)
 part(c=>{c.save();c.scale(size/100,size/100);wreath(c);c.restore();const e=document.createElement('canvas');e.width=e.height=size;const h=e.getContext('2d')!;h.fillStyle=h.strokeStyle='#f00';h.setTransform(size*.0062,0,0,size*.0062,size*.175,size*.165);horse(h);c.drawImage(e,0,0)},'#f00')
 part(c=>{const [n,m]=figures,w=size/n,h=size/m;c.textAlign='center';c.textBaseline='alphabetic';c.font=`700 ${h*1.02}px "Georgia","Libre Baskerville","DejaVu Serif",serif`;for(let i=0;i<10;i++){const s=String(i),k=c.measureText(s),f=Math.min(1,w*.86/(k.actualBoundingBoxLeft+k.actualBoundingBoxRight)),tall=k.actualBoundingBoxAscent+k.actualBoundingBoxDescent;c.save();c.translate((i%n+.5)*w+(k.actualBoundingBoxLeft-k.actualBoundingBoxRight)/2*f,Math.floor(i/n)*h+h*.5);c.scale(f,h*.88/tall);c.fillText(s,0,tall/2-k.actualBoundingBoxDescent);c.restore()}},'#0f0')
 return out
}
