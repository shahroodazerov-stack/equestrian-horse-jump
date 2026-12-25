import * as T from 'three'
import {box,canvasTexture,mesh,rod,V} from './mesh'

const black=0x17191c,cast=0x2a2d31,steel=0xaab2b6,shell=0xf1efe8
// Both posts of a line have the same board. They get one picture, until the ring goes.
const standing=new Map<string,T.CanvasTexture>()
function words(finish:boolean,ink:number){
 const key=ink+(finish?' finish':' start'),had=standing.get(key);if(had)return had
 const art=canvasTexture(1024,426,c=>{
  c.fillStyle='#f4f2ec';c.fillRect(0,0,1024,426)
  const base='#'+ink.toString(16).padStart(6,'0')
  c.fillStyle=base;c.fillRect(0,0,1024,74);c.fillRect(0,404,1024,22)
  c.textBaseline='middle';c.textAlign='center';c.letterSpacing='4px'
  c.fillStyle='#15181d';c.font='800 226px "Helvetica Neue",Arial,sans-serif';c.fillText(finish?'FINISH':'START',514,250,930);c.letterSpacing='0px'
  if(finish)for(let i=0;i<4;i++)for(let j=0;j<2;j++)for(const at of [0,936]){c.fillStyle=(i+j)%2?'#15181d':'#f4f2ec';c.fillRect(at+j*44,102+i*70,44,70)}
  // Rain leaves a little dust under the band and along the lower edge.
  const dust=c.createLinearGradient(0,330,0,426);dust.addColorStop(0,'#8a775800');dust.addColorStop(1,'#8a775848');c.fillStyle=dust;c.fillRect(0,330,1024,96)
 })
 art.anisotropy=8;standing.set(key,art);art.addEventListener('dispose',()=>{if(standing.get(key)===art)standing.delete(key)});return art
}
// One of the pair of photocells that stop the clock, at the height of a
// horse's chest. Where the place has no sign of its own for the line, see
// web/arena/ring-line.ts, a board stands beside it on wire legs, clear of the
// beam, and reads from both sides.
export function timePost(local:T.Group,p:T.Group,x:number,side:number,finish:boolean,ink:number,board=true){
 const up=(a:number,b:number,r:number,s:number,c:number,n=20)=>rod(p,c,V(x,a,0),V(x,b,0),r,s,n)
 up(0,.022,.205,.205,cast,28);up(.022,.05,.20,.115,cast,28);up(.05,.085,.040,.034,cast)
 up(.08,.99,.0215,.0215,steel);up(.60,.655,.031,.031,black);up(.955,.985,.029,.029,black)
 rod(p,black,V(x,.628,0),V(x,.628,.052),.010,.008,8);rod(p,black,V(x-.02,.628,.056),V(x+.02,.628,.056),.010,.010,8)
 // The sleeve carries the colour of the ground.
 rod(p,ink,V(x,.12,0),V(x,.58,0),.052,.052,24);for(const y of [.118,.575])rod(p,shell,V(x,y,0),V(x,y+.012,0),.0535,.0535,24)
 // The cell: a sealed box with a hooded lens towards its partner.
 box(p,black,x,1.055,0,.118,.150,.092);box(p,shell,x+side*.012,1.055,0,.098,.128,.0965);box(p,black,x,1.134,0,.128,.010,.104)
 rod(p,black,V(x-side*.055,1.066,0),V(x-side*.112,1.066,0),.033,.036,20)
 rod(p,0x0b1d3a,V(x-side*.088,1.066,0),V(x-side*.0905,1.066,0),.029,.029,20)
 rod(p,black,V(x-side*.055,1.014,0),V(x-side*.075,1.014,0),.012,.012,12)
 for(const f of [-1,1]){box(p,finish?0xd63a22:0x2fae58,x+side*.034,1.098,f*.0485,.010,.010,.002);box(p,cast,x+side*.012,1.045,f*.0484,.060,.038,.0016)}
 // Cable down the pole and away over the ground.
 const lead=[V(x+side*.03,.99,-.03),V(x+side*.034,.5,-.034),V(x+side*.04,.07,-.05),V(x+side*.21,.012,-.12),V(x+side*.75,.007,-.05)]
 mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(lead),28,.0052,6),black).castShadow=false
 if(!board)return
 const u=x+side*.62,W=.72,H=.30,y=.66
 for(const s of [-1,1])rod(p,steel,V(u+s*.24,-.02,0),V(u+s*.24,y+.10,0),.0075,.0075,10)
 box(p,shell,u,y,0,W,H,.016);box(p,cast,u,y,0,W+.012,H+.012,.010)
 const face=new T.MeshStandardMaterial({map:words(finish,ink),roughness:.46})
 for(const sign of [1,-1]){
  const panel=mesh(local,new T.PlaneGeometry(W-.012,H-.012),face,u,y,.0086*sign)
  panel.rotation.y=sign>0?0:Math.PI
  panel.name=finish?'Finish board':'Start board';panel.castShadow=false
 }
}
