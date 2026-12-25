// The light on the face over the door. The barn is lit by its photograph, and
// that is right for boards and straw. A horse that puts its head out stands in
// the light of the aisle: the sun of the hour comes along the row from the far
// door and lies across the face, and the open yard behind you gives a little
// back, which is the light one sees in an eye. In the evening somebody has put
// the lamps on in the aisle.
import * as T from 'three'
import {coat} from '../../../content/coats'
import {clip,mix} from '../../mesh'
import {sets,type Hour} from './hour'
import type {Loose} from '../loose'
import type {Box} from './door'
import type {Stage} from './stage'

// `from` is in the frame of the box: to the right of the door, height, metres
// out. `air` is how much of the light from all sides is left, `lens` how far it
// is opened.
type Three=[number,number,number]
type Key={from:Three,sun:Three,power:number,fill:Three,catch_:number,air:number,lens:number}
const day:[number,Key][]=[
 [6.2,{from:[4.2,2.3,2.4],sun:[.95,.95,1.06],power:9,fill:[.62,.78,1.0],catch_:1.5,air:1.0,lens:1.9}],
 [7.6,{from:[4.4,2.3,2.1],sun:[1.16,.92,.70],power:19,fill:[.66,.80,1.0],catch_:1.3,air:.52,lens:1.66}],
 [10,{from:[3.9,3.2,2.5],sun:[1.06,.97,.86],power:18,fill:[.76,.86,1.0],catch_:1.3,air:.54,lens:1.62}],
 [13,{from:[3.6,3.7,2.7],sun:[1.04,.99,.90],power:18,fill:[.80,.88,1.0],catch_:1.3,air:.56,lens:1.62}],
 [16.4,{from:[4.0,2.9,2.4],sun:[1.10,.93,.74],power:19,fill:[.74,.84,1.0],catch_:1.2,air:.54,lens:1.62}],
 [18.2,{from:[4.4,2.15,2.1],sun:[1.22,.86,.54],power:20,fill:[.68,.80,1.0],catch_:1.3,air:.66,lens:1.68}],
 [19.4,{from:[3.4,2.9,2.6],sun:[1.20,.86,.56],power:11,fill:[.62,.76,1.0],catch_:1.5,air:1.1,lens:2.0}],
 [20.4,{from:[2.7,3.0,2.9],sun:[1.20,.84,.54],power:12,fill:[.62,.74,1.0],catch_:1.4,air:1.5,lens:2.1}]
]
const blend=(a:Key,b:Key,u:number)=>Object.fromEntries(Object.entries(a).map(([k,v])=>{const w=b[k as keyof Key];return [k,Array.isArray(v)?v.map((x,i)=>mix(x,(w as number[])[i],u)):mix(v as number,w as number,u)]})) as unknown as Key
export function keyOf({at,wet}:Hour,week=12):Key{
 const late=sets(((week%52)+52)%52)-19,t=at>13?13+(at-13)*6/(6+late):at,k=Math.max(1,day.findIndex(q=>q[0]>=t)),n=t>=day[day.length-1][0]?day.length-1:k
 const d=blend(day[n-1][1],day[n][1],clip((t-day[n-1][0])/(day[n][0]-day[n-1][0])))
 if(!wet)return d
 // Rain: a white sky in the open door. It comes from higher up and is weaker,
 // and the lens is opened for it.
 return blend(d,{from:[2.9,3.4,3.4],sun:[.95,1.0,1.06],power:.56*d.power,fill:[.84,.92,1.0],catch_:1.8,air:1.25*d.air,lens:1.16*d.lens},wet)
}
// A meter that knows the coat, as every photographer of horses does. On black a
// sun from in front lies as grey dust. So it comes from the side there, runs along
// the bones. The rest of him has only what it mirrors, so the open yard behind us moves to
// the left and lies as a sheen on neck and shoulder. It is the gloss of the hair that is turned
// up and never the colour under it: black that takes more light all over is dark grey. And the
// lens stays nearly where it was, or the boards round him would lose the shade that lies on them. A bay has a colour of his own and needs none of that. A grey burns out in the light of a bay.
export function metered(id:string){
 const [r,g,b]=coat(id).coat,y=.2126*r+.7152*g+.0722*b,dark=clip((.05-y)/.041),pale=Math.max(0,y-.09)
 return {power:mix(mix(1,.72,dark),1.02,dark**4)*Math.max(.42,1-pale*1.15),lens:mix(mix(1,1.46,dark),1.14,dark**4)*Math.max(.80,1-pale*.38),air:mix(mix(1,1.15,dark),.92,dark**4),side:mix(1.75*dark,.55,dark**4),back:mix(mix(1,.55,dark),1.15,dark**4),dark:dark**4}
}
const edge=.76                                                 // where the shade of it begins on the boards, metres right of the door
const grazing=1.3                                               // nearer to the wall the sun would only touch the edge of a face
const foot=-1.46                                                // it ends at the sill of the box, or the floor in front would be dark as well
const sheen=.55                                                 // how much more of the barn a black coat takes than the boards
const gloss=3.3                                                 // and how much more of it the lacquer of the hair throws back
const low=1.0                                                   // and how high the shade in the aisle reaches there
export type FaceLight=ReturnType<typeof faceLight>
export function faceLight(set:Stage){
 // Without a shadow and without falling off: it is the whole open yard. It stays
 // in the scene when it is dark, so that no shader has to be made again.
 const back=new T.PointLight(0xffffff,0,0,0);back.name='yard outside';set.world.add(back)
 // The door of a neighbour stands open and keeps the sun off the boards beside
 // the box, and something stands in the aisle that keeps it off the lower half of
 // yours, so that what is lit is the horse. One never sees either, only the shade.
 const shades=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([[0,foot,3,3],[-3,foot,0,low-1.42]].flatMap(([a,b,c,d])=>[a,b,0,c,b,0,c,d,0,a,b,0,c,d,0,a,d,0]),3))
 const leaf=new T.Mesh(shades,new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false,depthWrite:false}));leaf.castShadow=true;leaf.visible=false;leaf.name='open door';set.world.add(leaf)
 const air=()=>set.world.environmentIntensity
 let lens=1.42,mirrors:Loose|undefined,dull=1;const locks=new Map<T.MeshStandardMaterial,T.Color>()
 // His coat takes the light of the barn as everything else does.
 const plain=()=>{if(mirrors){mirrors.material.envMap=null;mirrors.material.envMapIntensity=1;mirrors.material.specularIntensity=dull;for(const [q,c] of locks)q.color.copy(c);locks.clear();mirrors=undefined}}
 return {
  // After `shine` of the barn, which has set the sun for the walls.
  on(b:Box,h:Hour,week:number|undefined,coatId:string,l?:Loose){
   const k0=keyOf(h,week),m=metered(coatId),k={...k0,from:[k0.from[0]+.4*m.side,k0.from[1],Math.max(grazing,k0.from[2]-m.side)] as Three},aim=b.at(0,1.42,.55),sun=set.sun
   sun.position.copy(b.at(...k.from)).sub(aim).setLength(9).add(aim);sun.target.position.copy(aim);sun.target.updateMatrixWorld()
   sun.color.setRGB(...k.sun);sun.intensity=k.power*m.power
   const d=b.at(...k.from).sub(aim).setY(0).normalize(),up=(k.from[1]-1.42)/Math.hypot(k.from[0],k.from[2]-.55)
   leaf.position.copy(b.at(edge,1.42+4.6*up,0)).addScaledVector(d,4.6);leaf.rotation.y=Math.atan2(d.x,d.z);leaf.visible=true
   back.position.copy(b.at(mix(-1.5,-3.3,m.dark),mix(2.05,2.25,m.dark),mix(3.6,2.3,m.dark)));back.color.setRGB(mix(k.fill[0],1,m.dark),mix(k.fill[1],.96,m.dark),mix(k.fill[2],.90,m.dark));back.intensity=k.catch_*Math.sqrt(m.power)*m.back
   set.world.environmentIntensity=air()*k.air*m.air;lens=k.lens*m.lens
   plain();if(l&&m.dark>.02){mirrors=l;l.material.envMap=set.world.environment;l.material.envMapIntensity=air()*mix(1,sheen,m.dark);dull=l.material.specularIntensity;l.material.specularIntensity=dull*mix(1,gloss,m.dark)
    // The dye of black hair is a little blue, and in the warm light of the barn that is violet.
    l.mane.traverse(o=>{for(const q of [(o as T.Mesh).material??[]].flat() as T.MeshStandardMaterial[])if(q.color&&!locks.has(q)){locks.set(q,q.color.clone());q.color.multiply(new T.Color(mix(1,.50,m.dark),mix(1,.52,m.dark),mix(1,.40,m.dark)))}})}
  },
  // Close to the wall beside the box: the same sun, from the shoulder of whoever
  // looks, so that it runs over the pleats and each thing has its shade.
  wall(b:Box,at:T.Vector3,h:Hour,week:number|undefined){
   const k=keyOf(h,week),sun=set.sun,o=b.at(0,0,0);sun.target.position.copy(at);sun.position.copy(b.at(2.7,2.1,2.0)).sub(o).setLength(9).add(at);sun.target.updateMatrixWorld()
   sun.color.setRGB(...k.sun);sun.intensity=9;leaf.visible=false;back.intensity=0;set.world.environmentIntensity=air()*.34;lens=1.12
  },
  // One goes along the wall, and what one looks at stays in the middle of the light.
  aim(at:T.Vector3){const s=set.sun;s.position.sub(s.target.position).add(at);s.target.position.copy(at);s.target.updateMatrixWorld()},
  // The hands have work, and the scene of the work has its own light.
  off(){plain();back.intensity=0;leaf.visible=false;set.sun.target.position.set(0,1,0);set.sun.target.updateMatrixWorld();set.sun.intensity=3.5;lens=1.42},
  get lens(){return lens},
  dispose(){plain();set.world.remove(back,leaf);back.dispose();leaf.geometry.dispose();leaf.material.dispose()}
 }
}
