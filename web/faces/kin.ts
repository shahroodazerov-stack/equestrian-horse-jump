// Faces of their own for the riders whom nobody has drawn. Each of them borrows a body, its
// clothes and its skin from one of the player's three, and has another head on it: forehead,
// nose, cheeks, mouth, chin and ears lie up to a centimetre and a half elsewhere. The files are
// made by tools/assets/people/kin.py from heads.json, invented like all heads in there.
import * as T from 'three'
import {dice,pickOf} from '../../content/people'
import type {Rider} from '../../content/wardrobe'

// Where a face may come from. Everybody can have any of them, some are likelier than others.
type Kind='north'|'south'|'east'
// The number of the eyes in web/people/eye-shader.ts, and how much beard was shaved this morning.
type Face={kind:Kind,iris:number,shaved:number}
const face=(kind:Kind,iris:number,shaved=0):Face=>({kind,iris,shaved})
const faces:readonly (readonly Face[])[]=[
 [face('north',5),face('north',0),face('south',1),face('east',4)],
 [face('north',3,.9),face('north',0,.35),face('north',2,.6),face('south',1,1),face('east',4,.15)],
 [face('north',3),face('north',2),face('north',0),face('south',1),face('east',4)]]
const names=['elena','marcus','marta']
export const faceOf=(who:number,like=0):Face|undefined=>faces[who]?.[like-1]
const isles=['JPN'],warm=['MEX','BRA','QAT','UAE'],both=['ESP','ITA','POR','GRE']
// The number of the face that goes with a name, from 1. `not` are the faces of this body that stand
// beside it already. Skin deeper than olive goes with the faces from the south.
export function likeOf(name:string,who:number,team:string,skin:number,not:readonly number[]=[]):number{
 const list=faces[who];if(!list)return 0
 const r=dice('kin',name),kind:Kind=isles.includes(team)?'east':skin>2.4||warm.includes(team)||both.includes(team)&&r()<.4?'south':'north'
 const all=list.map((_,i)=>i+1),mine=all.filter(n=>list[n-1].kind===kind),first=pickOf(r,mine)
 // Rather a face from elsewhere than the same one twice in one picture.
 return [first,...mine,...all].find(n=>!not.includes(n))??first
}

// While the round of somebody else is watched his clothes hang in the wardrobe of the player, which
// knows only what the player may choose. What he has beyond that lies here, by the number of the body.
export const lent=new Map<number,Partial<Rider>>()

type Heads={skin:T.BufferGeometry,strand:T.BufferGeometry}
const files=new Map<string,ArrayBuffer>(),asked=new Map<string,boolean>(),made=new Map<string,Heads>()
// True while the file of this face is on its way. Without it he comes with the face of the body.
export function faceComes(who:number,like=0):boolean{
 if(!faceOf(who,like))return false
 const key=names[who]+'-'+like;if(files.has(key))return false
 if(!asked.has(key)){asked.set(key,true);fetch(`./rider/kin/${key}.bin`).then(r=>{if(!r.ok)throw Error(key);return r.arrayBuffer()}).then(b=>{files.set(key,b)}).catch(()=>{}).then(()=>asked.set(key,false))}
 return asked.get(key)!
}
// The skin and the single hairs with this face, or undefined as long as it is not here. Everything
// but place and light is shared with the body, so a face costs half a megabyte.
export function headsOf(who:number,like:number,body:Heads):Heads|undefined{
 const key=names[who]+'-'+like,known=made.get(key);if(known)return known
 const file=files.get(key);if(!file){faceComes(who,like);return}
 const out=shaped(file,body);made.set(key,out);return out
}
export function shaped(file:ArrayBuffer,body:Heads):Heads{
 const size=new DataView(file).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(file,4,size))) as {rows:number,skin:number,strand:number,scale:number}
 let at=4+size
 const row=new Uint16Array(file.slice(at,at+=2*(head.skin+head.strand))),way=new Int16Array(file.slice(at,at+=6*head.rows)),turn=new Int8Array(file.slice(at,at+=3*head.rows))
 const one=(g:T.BufferGeometry,count:number,from:number)=>{
  const {position:p,normal:n}=g.attributes;if(p.count!==count)throw Error('This face belongs to another model')
  const place=new Float32Array(3*count),light=new Int8Array(4*count),v=new T.Vector3()
  for(let i=0;i<count;i++){
   const k=3*(row[from+i]-1),on=k>=0;v.fromBufferAttribute(n,i);if(on)v.set(v.x+turn[k]/127,v.y+turn[k+1]/127,v.z+turn[k+2]/127).normalize()
   for(let c=0;c<3;c++){place[3*i+c]=p.getComponent(i,c)+(on?way[k+c]*head.scale:0);light[4*i+c]=Math.round(v.getComponent(c)*127)}
  }
  const own=new T.BufferGeometry();for(const [name,a] of Object.entries(g.attributes))own.setAttribute(name,a)
  own.setAttribute('position',new T.BufferAttribute(place,3));own.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(light,4),3,0,true))
  own.setIndex(g.index);own.setDrawRange(g.drawRange.start,g.drawRange.count);own.boundingBox=g.boundingBox;own.boundingSphere=g.boundingSphere;own.userData={...g.userData};return own
 }
 return {skin:one(body.skin,head.skin,0),strand:one(body.strand,head.strand,head.skin)}
}
