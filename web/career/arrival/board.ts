// The board of winners beside the gate: two posts, a board with the name of the show, and
// a slat for each year with the rider, the horse and the nation cut into it and painted.
// The newest one is on top, and above it hangs the slat of this year with nothing on it but
// the number. After a win it has a name.
//
//   standOf(course)          where it stands, where the lens stands, and where a pair stands
//                            beside it; nothing where there is no room or no ring
//   boardOf(course,rows)     the thing itself, in the paints of the place
//
// The place is found with the same map of free ground that every camera uses, so it is
// known without a picture and tests/career/walls.test.ts asks every ring for it.
import * as T from 'three'
import {stops} from '../../../content/circuit'
import type {Course} from '../../../content/courses'
import {places} from '../../../content/season-plan'
import {entryOf} from '../../arena/entry'
import {Body} from '../../arena/body'
import {identity} from '../../arena/identity'
import {paintShow} from '../../arena/show-name'
import {paint,settle} from '../../arena/surfaces'
import {rider} from '../../interface/names'
import {canvasTexture} from '../../mesh'
import {free} from '../../show/ground'
import type {At} from '../../show/replay/stock'
import {clear,type Lens} from './shots'
const {abs,atan,cos,sin,max,min,PI}=Math
// One slat. `you` is only read by who frames it, on the board everybody has the same letters.
export type Slat={year:number,name?:string,team?:string,horse?:string,you?:boolean,small?:boolean}

// --- Where it stands -----------------------------------------------------------------------
const wide=2.36,high=.112,gap=.01,foot=.74,headed=.40
// Fifteen years and the one that is being ridden.
export const slats=16
const top=foot+slats*(high+gap)+headed
export type Stand={x:number,z:number,yaw:number,eye:At,to:At,row:At,pair:{x:number,z:number,yaw:number},room:number,side:1|-1,dir:[number,number]}
// The board stands with its back to the gate and a little into the ring. Whoever comes in
// passes behind it, and from the lens the names are beside the horse.
const away=4.7
// Metres from the middle of the board, on the side of the gate, at which the lens sees a
// point of the ground: less than half its width, and the board is before it.
export function past({eye,side,dir}:{eye:At,side:1|-1,dir:[number,number]},[a,b]:[number,number]){
 const f=[a-eye[0],b-eye[2]],deep=-(f[0]*dir[0]+f[1]*dir[1]);return deep>0?side*(-f[0]*dir[1]+f[1]*dir[0])*away/deep:-9
}
export function standOf(c:Course):Stand|undefined{
 if(c.mode!==0&&c.mode!==3||c.land)return
 const entry=entryOf(c);let best:Stand|undefined,least=1e9
 for(const side of [1,-1] as const)for(const out of [6.6,7.4,5.9,8.2,9.2,10.3])for(const in_ of [55.6,55,54.2,56.2,53.2,52.2,51.2])for(const turn of [0,.14,.28,-.1]){
  const x=entry+side*out,z=in_,dir:[number,number]=[side*cos(turn),-sin(turn)]
  const eye:At=[x+away*dir[0],1.62,z+away*dir[1]]
  if(abs(eye[0])>42.4||abs(x)>42)continue
  // Half of the board to each side, and the ground that a horse needs. The pair stands behind
  // the edge that is nearer to the gate, however the board is turned, or it would be hidden.
  const across:[number,number]=[-dir[1],dir[0]],pair={x:x-1.7*dir[0]+2.4*side*across[0],z:z-1.7*dir[1]+2.4*side*across[1],yaw:side*(1.02-turn)},edge=(k:number,y:number):At=>[x+k*across[0],y,z+k*across[1]]
  // The lens comes nearer while he reads, and has to have room there as well.
  const nearer=[.5,.9].map((k):At=>[eye[0]-k*dir[0],eye[1],eye[2]-k*dir[1]])
  const room=min(free(c,x,-z)-.55,free(c,edge(1.1,0)[0],-edge(1.1,0)[2])-.25,free(c,edge(-1.1,0)[0],-edge(-1.1,0)[2])-.25,free(c,pair.x,-pair.z)-.75,clear(c,eye,[edge(-1.1,1.6),edge(1.1,1.6),[x,.9,z],[entry,1.5,60]]),...nearer.map(q=>clear(c,q,[edge(-1.1,2.3),edge(1.1,2.3)])))
  const cost=(side>0?0:.8)+2*max(0,wide/2+.5-past({eye,side,dir},[entry,58]))+abs(out-6.6)*.12+abs(in_-55.6)*.15+abs(turn)*.8+30*max(0,.12-room);if(cost>=least)continue
  least=cost;const yaw=Math.atan2(dir[0],dir[1])
  best={x,z,yaw,eye,to:[x,(foot+top)/2,z],row:[x,top-headed-high*.5,z],pair,room,side,dir}
 }
 return best&&best.room>.12?best:undefined
}
const degrees=(half:number,far:number)=>2*atan(half/far)*180/PI
// He reads it from five metres and comes half a metre nearer while he does. The names stand
// beside the gate, so the board is on one half of the frame, and on an upright screen it
// fills the width. `yours` begins at the new name.
export function boardLens(s:Stand,yours=false):Lens{
 return (t,_,aspect)=>{
  const k=t*t*(3-2*t),near=(yours?.9:.5)*k,d=[(s.x-s.eye[0])/away,(s.z-s.eye[2])/away],at:At=[s.eye[0]+near*d[0],s.eye[1],s.eye[2]+near*d[1]],far=away-near
  // To the right of the board is the ring for a board on the right of the gate.
  const slim=aspect<1.1,off=slim?0:(yours?.98:1.03)*s.side*-1,to:At=[s.x+off*-d[1],s.to[1]+(yours?.1:0),s.z+off*d[0]]
  return {at,to,fov:degrees(max(yours?1.36:1.49,(slim?1.34:2.35)/aspect),far),open:.010}
 }
}

// Which of the rings have a roof.
const places_:boolean[]=[];for(const p of Object.values(places))if(p.site!==undefined&&p.indoor)places_[p.site]=true

// --- The thing -------------------------------------------------------------------------------
const hex=(c:number,k=1)=>'#'+new T.Color(c).multiplyScalar(k).getHexString(),bright=(c:number)=>{const q=new T.Color(c);return .2126*q.r+.7152*q.g+.0722*q.b+.05},ratio=(a:number,b:number)=>max(bright(a)/bright(b),bright(b)/bright(a))
const legible=(on:number,want:number)=>ratio(on,want)>4.5?want:ratio(on,0xfbf7ee)>3.4?0xfbf7ee:0x1d2126
// Dots across a slat and down it.
const W=1888,H=98,sheet=2048
type C2=CanvasRenderingContext2D
// A row of dice for the marks of the brush and of the rain.
const lots=(n:number)=>{let q=n*977+31;return ()=>(q=q*16807%2147483647)/2147483647}
function slat(c:C2,q:Slat,i:number,ground:number,ink:string,plank:boolean){
 // Each has hung there for as long as its number says, and lost some paint to the sun.
 const age=max(0,i-1),r=lots(q.year*3+(q.small?1:0)),tone=new T.Color(ground),fade=min(.3,age*.022),g=tone.clone().lerp(new T.Color(0xb9b4a6),fade)
 c.fillStyle='#'+g.getHexString();c.fillRect(0,0,W,H)
 for(let k=0;k<(plank?34:10);k++){const y=H*r(),x=W*r();c.strokeStyle=r()<.5?`rgba(255,250,235,${.05+.05*r()})`:`rgba(15,10,6,${.05+.07*r()})`;c.lineWidth=.6+1.4*r();c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+130,y+2*(r()-.5),x+320,y+2*(r()-.5),x+300+700*r(),y+3*(r()-.5));c.stroke()}
 // The edge is planed off: light above, shade below.
 c.fillStyle='rgba(255,252,240,.20)';c.fillRect(0,0,W,3);c.fillStyle='rgba(8,6,4,.34)';c.fillRect(0,H-4,W,4)
 for(const x of [22,W-22]){c.fillStyle='rgba(10,10,10,.5)';c.beginPath();c.arc(x,H/2+1.5,8.5,0,2*PI);c.fill();c.fillStyle='#a9adb0';c.beginPath();c.arc(x,H/2,7.5,0,2*PI);c.fill();c.strokeStyle='#4b4f52';c.lineWidth=2;const a=r()*3;c.beginPath();c.moveTo(x-6*cos(a),H/2-6*sin(a));c.lineTo(x+6*cos(a),H/2+6*sin(a));c.stroke()}
 c.textBaseline='middle';const mid=H*.535
 // Cut with a chisel and painted: the upper edge of a stroke is in the shade, the lower one catches the light.
 const put=(t:string,x:number,px:number,face:string,room:number,align:CanvasTextAlign='left')=>{
  c.font=`${face} ${px}px "Barlow Condensed",sans-serif`;c.textAlign=align;const w=c.measureText(t).width,k=min(1,room/w);c.save();c.translate(x,mid);c.scale(k,1)
  c.fillStyle='rgba(0,0,0,.55)';c.fillText(t,-1,-2);c.fillStyle='rgba(255,255,255,.28)';c.fillText(t,1,2.2);c.globalAlpha=1-fade*.9;c.fillStyle=ink;c.fillText(t,0,0);c.restore();return w*k
 }
 put(q.small?'':String(q.year),52,72,'700',150)
 if(!q.name)return
 const big=q.small?58:70;put(rider(q.name),q.small?262:222,big,'600',q.small?800:840);if(q.horse)put(q.horse,1096,big*.9,'500',600);if(q.team)put(q.team,W-52,big*.78,'600',120,'right')
}
export type Board={root:T.Group,drop():void}
export function boardOf(c:Course,s:Stand,list:readonly Slat[],low=false):Board{
 const site=c.circuit?.site??0,[body,second,accent]=identity(site).paint,indoor=places_[site],plank=!indoor&&site%3!==1
 // A pale place has dark letters, a dark one pale ones. What is hardly told from grass or
 // sand would be lost there, so the paler of the two paints is the frame.
 const ground=body,ink=hex(legible(ground,second)),post=paint(plank?'timber':'steel',plank?second:0x3a4046),edge=paint(plank?'timber':'steel',accent),root=new T.Group(),b=new Body()
 root.name='Board of winners';root.position.set(s.x,0,s.z);root.rotation.y=s.yaw
 const n=min(slats,list.length),t=top-(slats-n)*(high+gap),y0=foot,mid=(y0+t)/2
 for(const k of [-1,1]){
  const x=k*(wide/2+.065);b.slab(post,x,(t+.12)/2,-.03,.11,t+.12,.11,'b',[0,1,0]);b.slab(edge,x,t+.15,-.03,.15,.05,.15)
  // A foot on each side of the post, held with a peg, because it goes home with the show.
  b.bar(post,[x,.05,-.55],[x,.05,.5],.09,.09);b.bar(post,[x,.75,-.05],[x,.08,-.5],.05,.06);b.bar(post,[x,.52,.02],[x,.08,.42],.05,.06)
 }
 b.slab(paint(plank?'timber':'steel',plank?body:0x2c3236),0,mid,-.045,wide+.02,t-y0+.02,.02);b.slab(edge,0,t+.02,-.02,wide+.02,.05,.11);b.slab(edge,0,y0-.035,-.02,wide+.02,.05,.09)
 const back=new T.Group();root.add(back);b.into(back);settle(back)
 // The slats, all on one sheet and in one mesh, each a box with its face printed.
 const at:number[]=[],uv:number[]=[],no:number[]=[],map=canvasTexture(sheet,sheet,x=>{
  x.fillStyle=hex(ground);x.fillRect(0,0,sheet,sheet)
  // The board above them says whose it is, as the show writes itself.
  const h=230;x.save();x.beginPath();x.rect(0,0,W,h);x.clip();x.fillStyle=hex(ground,.94);x.fillRect(0,0,W,h);x.fillStyle=hex(accent);x.fillRect(0,h-12,W,12)
  x.save();x.translate(0,8);paintShow(x,site,W,150,ink);x.restore();x.fillStyle=ink;x.textAlign='center';x.textBaseline='middle';x.font='600 54px "Barlow Condensed",sans-serif';x.fillText('G R A N D   P R I X',W/2,182);x.restore()
  for(let i=0;i<n;i++){x.save();x.translate(0,240+i*(H+4));x.beginPath();x.rect(0,0,W,H);x.clip();slat(x,list[i],i,ground,ink,plank);x.restore()}
 })
 map.anisotropy=low?4:16
 const face=(x0:number,x1:number,y:number,Y:number,z:number,v0:number,v1:number,thick:number)=>{
  const U=W/sheet,q=(p:number[][],n_:number[],w:number[][])=>{for(const i of [0,1,2,0,2,3]){at.push(...p[i]);no.push(...n_);uv.push(...w[i])}},e=2/sheet
  q([[x0,y,z],[x1,y,z],[x1,Y,z],[x0,Y,z]],[0,0,1],[[0,v0],[U,v0],[U,v1],[0,v1]])
  // Upper and lower edge, in the paint of its own rim.
  q([[x0,Y,z],[x1,Y,z],[x1,Y,z-thick],[x0,Y,z-thick]],[0,1,0],[[.01,v1-e],[U,v1-e],[U,v1-2*e],[.01,v1-2*e]]);q([[x0,y,z-thick],[x1,y,z-thick],[x1,y,z],[x0,y,z]],[0,-1,0],[[.01,v0+e],[U,v0+e],[U,v0+2*e],[.01,v0+2*e]])
 }
 face(-wide/2,wide/2,t-headed+.012,t,.02,1-230/sheet,1,.05)
 for(let i=0;i<n;i++){const Y=t-headed-i*(high+gap),v=240+i*(H+4),r=lots(list[i].year)(),out=.012+.004*r;face(-wide/2,wide/2,Y-high,Y,out,1-(v+H)/sheet,1-v/sheet,.022)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('normal',new T.Float32BufferAttribute(no,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const m=new T.MeshStandardMaterial({map,roughness:plank?.62:.42}),o=new T.Mesh(g,m);o.name='Winners';o.castShadow=o.receiveShadow=true;root.add(o)
 return {root,drop(){root.removeFromParent();g.dispose();map.dispose();m.dispose();back.traverse(q=>{if(q instanceof T.Mesh)q.geometry.dispose()})}}
}
export const cityOf=(c:Course)=>stops[c.circuit?.site??0].city
