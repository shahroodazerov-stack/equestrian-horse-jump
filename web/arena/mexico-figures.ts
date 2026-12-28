// What stands in the ring of Mexico City besides the fences, after photographs of 2023 to 2026: the painted animals (real/alebrijes.ts), a
// balloon woven of cane with a painted belt and ribbons, and the clocks of the tour. Where they stand is said in real/pots.ts.
import * as T from 'three'
import {lot} from './lived'
import {clock} from './real/craft'
import {alebrijes,type Stands} from './real/alebrijes'
import type {Stage} from './real/stage'
import type {Works} from './real/works'
import {aside} from './real/yard'
import {paint} from './surfaces'

const {PI,sin,cos,min,round}=Math
type Spot={x:number,z:number,what?:string}
// Its outline from the crown to the mouth: radius and height over the lawn, and how far down the picture that is.
const outline:[number,number][]=[[.05,5.06],[.42,5.02],[.80,4.86],[1.12,4.60],[1.32,4.28],[1.40,3.94],[1.41,3.62],[1.36,3.32],[1.22,2.98],[.98,2.66],[.70,2.42],[.50,2.28],[.46,2.20]]
function cane(){
 // Half of the way round. Flat strips of cane go over and under round uprights, no two of them of one colour; between the crown and the mouth
 // runs a belt of cloth that was painted by hand.
 const W=1024,H=1024,c=document.createElement('canvas'),e=document.createElement('canvas');c.width=e.width=W;c.height=e.height=H;const g=c.getContext('2d')!,r=e.getContext('2d')!;g.fillStyle='#5b3f22';g.fillRect(0,0,W,H);r.fillStyle='#303030';r.fillRect(0,0,W,H)
 const rows=58,cols=32,h=H/rows,w=W/cols,tone=['#d9bd84','#cfae72','#e2cb98','#c39f63','#d3b67c','#b98f55']
 for(let i=0;i<rows;i++)for(let j=-2;j<cols;j+=2){const x=(j+i%2)*w,y=i*h,l=w*1.93;g.fillStyle=tone[round(lot([i,(j+cols)%cols,7])*5)];g.fillRect(x,y+h*.07,l,h*.86);g.fillStyle='rgba(60,36,12,.30)';g.fillRect(x,y+h*.70,l,h*.23);g.fillRect(x,y+h*.07,w*.16,h*.86);g.fillRect(x+l-w*.16,y+h*.07,w*.16,h*.86);g.fillStyle='rgba(255,244,214,.28)';g.fillRect(x+w*.3,y+h*.14,l-w*.6,h*.18);r.fillStyle='#8a8a8a';r.fillRect(x,y+h*.10,l,h*.80);r.fillStyle='#e0e0e0';r.fillRect(x+w*.32,y+h*.16,l-w*.64,h*.66)}
 // The belt: petals that lean like the panels of a paper lantern, blue, green, pink and yellow, with a red band above and below.
 const y0=H*.36,y1=H*.60,dyes=['#1f57b8','#1f9a4c','#e0347e','#f2c81d','#1aa3b5','#e4572a','#7b3aa6','#f2c81d'],n=8;g.fillStyle='#c8203c';g.fillRect(0,y0-22,W,y1-y0+44);r.fillStyle='#9a9a9a';r.fillRect(0,y0-22,W,y1-y0+44)
 for(let i=-1;i<=n;i++){const x=i*W/n,p=W/n,k=((i%n)+n)%n;g.save();g.beginPath();g.moveTo(x+p*.05,y1);g.bezierCurveTo(x+p*.1,y0+60,x+p*.5,y0+4,x+p*1.32,y0);g.bezierCurveTo(x+p*1.16,y0+70,x+p*1.1,y1-40,x+p*1.0,y1);g.closePath();g.fillStyle=dyes[k];g.fill();g.lineWidth=5;g.strokeStyle='rgba(20,18,30,.8)';g.stroke();g.beginPath();g.moveTo(x+p*.42,y1-34);g.bezierCurveTo(x+p*.44,y0+90,x+p*.62,y0+50,x+p*.86,y0+30);g.lineWidth=9;g.lineCap='round';g.strokeStyle='rgba(255,250,235,.72)';g.stroke();g.restore()}
 // Brush marks, and the weave that shows through the cloth.
 for(let i=0;i<260;i++){const x=lot([i,1,3])*W,y=y0+(y1-y0)*lot([i,2,3]);g.fillStyle=i%2?'rgba(255,255,255,.05)':'rgba(0,0,0,.06)';g.fillRect(x,y,30+50*lot([i,3,3]),2+3*lot([i,4,3]))}for(let i=0;i<rows;i++){const y=i*h;if(y>y0-22&&y<y1+16){g.fillStyle='rgba(0,0,0,.10)';g.fillRect(0,y,W,2);r.fillStyle='#7c7c7c';r.fillRect(0,y,W,3)}}
 for(const y of [y0-22,y1+16]){g.fillStyle='#f0e2bd';g.fillRect(0,y,W,6)}
 const map=new T.CanvasTexture(c),bump=new T.CanvasTexture(e);map.colorSpace=T.SRGBColorSpace;for(const t of [map,bump]){t.wrapS=T.RepeatWrapping;t.repeat.x=2;t.anisotropy=8}
 return {map,bump}
}
function balloon(s:Stage,k:Works,x:number,z:number,turn:number){
 const {b,low}=k,steel=paint('steel',0x3b3f44),long=outline.reduce((a,p,i)=>i?a+Math.hypot(p[0]-outline[i-1][0],p[1]-outline[i-1][1]):0,0);let run=0
 const P=outline.map((p,i)=>{if(i)run+=Math.hypot(p[0]-outline[i-1][0],p[1]-outline[i-1][1]);return {r:p[0],y:p[1],v:1-run/long}}),n=low?18:44,at:number[]=[],uv:number[]=[],ix:number[]=[]
 // Woven by hand and carried on a lorry: it is not quite round, and it hangs a little to one side.
 P.forEach((p,i)=>{for(let j=0;j<=n;j++){const a=turn+j/n*2*PI,q=p.r*(1+.022*sin(2*a+.6)+.012*sin(3*a+i*.4));at.push(q*sin(a)+.05*(p.y-3.6),p.y,q*cos(a));uv.push(j/n,p.v)}});for(let i=0;i+1<P.length;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j;ix.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();{const N=g.getAttribute('normal');for(let i=0;i<P.length;i++){const a=i*(n+1),c=a+n;const m=[0,1,2].map(e=>(N.getComponent(a,e)+N.getComponent(c,e))/2);for(const o of [a,c])N.setXYZ(o,m[0],m[1],m[2])}}
 const {map,bump}=cane(),o=new T.Mesh(g,new T.MeshStandardMaterial({map,bumpMap:bump,bumpScale:low?0:2.2,roughness:.78,side:T.DoubleSide}));o.name='Balloon of cane';o.position.set(x,0,z);o.castShadow=o.receiveShadow=true;g.computeBoundingSphere();aside(s).add(o)
 // The mast that carries it, a round plate under it, eight cords and the basket in which a child could sit.
 const y=1.62;b.pipe(steel,[[x,.02,z],[x,4.9,z]],.045,6);b.turn(steel,x,z,[[.62,.02],[.62,.07],[0,.07]],low?8:16);const straw=paint('timber',0xb48a52),dark=paint('timber',0x8a6233),m=low?8:18
 b.turn(straw,x,z,[[.36,y-.52],[.40,y-.40],[.44,y],[.41,y],[.37,y-.40],[0,y-.42]],m);for(const h of [y-.50,y-.26,y])b.pipe(dark,Array.from({length:m+1},(_,i)=>[x+(.445-.08*min(1,(y-h)*2))*sin(i/m*2*PI),h,z+(.445-.08*min(1,(y-h)*2))*cos(i/m*2*PI)] as [number,number,number]),.022,low?3:5)
 for(let i=0;i<8;i++){const a=turn+i/8*2*PI;b.pipe(paint('canvas',0xd8c9a2),[[x+.43*sin(a),y,z+.43*cos(a)],[x+.47*sin(a),2.24,z+.47*cos(a)]],.008,3)}
 // Ribbons round the lower edge of the belt. Each hangs as the air has left it.
 const silk=[0xd9234f,0x1f6fc4,0xf0bd1c,0x1f9a4c,0xe2559a,0xe8672a,0x7d49b0].map(c=>paint('canvas',c));for(let i=0,c=low?12:30;i<c;i++){const a=turn+(i+.6*lot([i,5,1]))/c*2*PI,l=.55+.95*lot([i,5,2]),w=.022+.02*lot([i,5,3]),drift=.16*(lot([i,5,4])-.3),m2=low?2:5;let q:[number,number,number][]|undefined
  for(let j=0;j<=m2;j++){const t=j/m2,R=1.30+.05*t+.05*sin(t*5+i),A=a+drift*t*t+.05*sin(t*7+i*2),Y=3.20-l*t,tw=.9*sin(t*4+i),e=(o:number):[number,number,number]=>[x+(R+o*sin(tw))*sin(A)+o*cos(tw)*cos(A),Y,z+(R+o*sin(tw))*cos(A)-o*cos(tw)*sin(A)],p=[e(-w),e(w)] as [number,number,number][];if(q)b.leaf(silk[i%7],p[0],p[1],q[1],q[0]);q=p}}
}
export function figures(s:Stage,k:Works,spots:readonly Spot[]){
 // They look towards the red roofs, where most of the public stands, each a little past it.
 const stands:Stands[]=[],wood=paint('timber',0x2d3a31)
 spots.forEach(({x,z,what},i)=>{const to=Math.atan2(-42-x,-8-z)+.5*(lot([i,z,8])-.5)
  if(what==='bird'||what==='coyote'){const h=.30;k.b.slab(wood,x,h/2,z,1.5,h,1.5,'b');stands.push({kind:what,x,y:h,z,yaw:to})}else if(what==='balloon')balloon(s,k,x,z,1.1+i*.7);else if(what==='clock')clock(k,x,z,to+.35)})
 alebrijes(s,stands)
}
