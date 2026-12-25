// The riders whom nobody has drawn: another head on a body of ours, and never twice the same in one picture.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {castFor} from '../../web/faces/rival'
import {faceOf,likeOf,shaped} from '../../web/faces/kin'
import {apartAll,looksOf} from '../../web/show/honour/company'
import type {Placed} from '../../web/show/honour/when'
const names=['elena','marcus','marta'],folder=new URL('../../public/rider/',import.meta.url),count=(who:number)=>[1,2,3,4,5,6,7].filter(n=>faceOf(who,n)).length
const kinds={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5126:Float32Array} as const
// One part of a body as the game loads it.
function part(name:string,which:string){
 const d=readFileSync(new URL(name+'.glb',folder)),size=d.readUInt32LE(12),doc=JSON.parse(d.toString('utf8',20,20+size)),blob=28+size,g=new T.BufferGeometry()
 for(const [key,n] of Object.entries(doc.meshes[0].primitives.find((q:{extras:{part:string}})=>q.extras.part===which).attributes) as [string,number][]){
  const a=doc.accessors[n],v=doc.bufferViews[a.bufferView],kind=kinds[a.componentType as keyof typeof kinds],wide=Number(a.type.slice(3)),bytes=kind.BYTES_PER_ELEMENT,step=v.byteStride??wide*bytes,out=new kind(wide*a.count)
  for(let i=0;i<a.count;i++){const at=blob+(v.byteOffset??0)+(a.byteOffset??0)+i*step;for(let c=0;c<wide;c++)out[wide*i+c]=kind===Float32Array?d.readFloatLE(at+4*c):kind===Int16Array?d.readInt16LE(at+2*c):kind===Int8Array?d.readInt8(at+c):d[at+c]}
  g.setAttribute(({POSITION:'position',NORMAL:'normal'} as Record<string,string>)[key]??key.toLowerCase(),new T.BufferAttribute(out,wide,!!a.normalized))
 }
 return g
}
const file=(who:number,n:number)=>{const b=readFileSync(new URL(`kin/${names[who]}-${n}.bin`,folder));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength) as ArrayBuffer}
test('every face is a head of its own, and eyes, strap and teeth fit it',()=>{
 for(const who of [0,1,2]){
  const body={skin:part(names[who],'skin'),strand:part(names[who],'strand')},from=body.skin.attributes.position,rest=body.skin.attributes._rest,tint=body.skin.attributes.color_0,ways:Float32Array[]=[]
  for(let n=1;n<=count(who);n++){
   const {skin,strand}=shaped(file(who,n),body),p=skin.attributes.position,light=skin.attributes.normal,way=new Float32Array(3*p.count);let most=0,lids=0,teeth=-9,lips=-9
   assert.equal(strand.attributes.position.count,body.strand.attributes.position.count);assert.equal(skin.attributes._rest,rest,'What does not change is shared')
   for(let i=0;i<p.count;i++){
    const d=[0,1,2].map(c=>p.getComponent(i,c)-from.getComponent(i,c)),off=Math.hypot(...d),[x,y,z]=[0,1,2].map(c=>2*rest.getComponent(i,c)),a=tint.getW(i);way.set(d,3*i)
    most=Math.max(most,off);if(Math.hypot(x,y,Math.abs(z)-.031)<.016)lids=Math.max(lids,off)
    assert.ok(Math.abs(Math.hypot(light.getX(i),light.getY(i),light.getZ(i))-1)<.02)
    if(Math.abs(z)<.012){if(a>.15&&a<.5){if(tint.getX(i)>.5)teeth=Math.max(teeth,p.getX(i))}else if(x>0&&y<-.045&&y>-.09)lips=Math.max(lips,p.getX(i))}
   }
   const name=`${names[who]}-${n}`
   assert.ok(most>.006&&most<.017,`${name} lies up to ${(1000*most).toFixed(1)} mm away`);assert.ok(lids<.0004,`${name}: the lids stay on the eye`);assert.ok(lips-teeth>.001,`${name}: teeth ${(1000*(lips-teeth)).toFixed(1)} mm behind the lips`)
   for(const other of ways){let s=0,k=0;for(let i=0;i<p.count;i++){const q=Math.hypot(way[3*i]-other[3*i],way[3*i+1]-other[3*i+1],way[3*i+2]-other[3*i+2]);if(q>1e-4){s+=q*q;k++}}assert.ok(Math.sqrt(s/k)>.0012,`${name} is somebody's twin`)}
   ways.push(way)
  }
 }
})
test('a name always has the same face, and it is none of the player',()=>{
 for(const n of ['Saoirse Keaveney','Eoin Quill','Noora Darwish','Alix Asteri','Yuki Mori'])for(const player of [-1,0,1,2]){
  const {who,kit}=castFor(n,player);assert.equal(kit.like,castFor(n,player).kit.like);assert.ok(kit.like&&faceOf(who,kit.like),n)
 }
 for(const who of [0,1,2])for(let i=0;i<60;i++)assert.ok(faceOf(who,likeOf('Name '+i,who,['JPN','BRA','IRL','ESP',''][i%5],i%6)))
 assert.equal(castFor('Halvard Nesset').kit.like,undefined,'Halvard comes as himself')
})
test('five men side by side are five men',()=>{
 const team=['Eoin','Cormac','Declan','Fionn','Padraig'].map((n,i):Placed=>({place:i+1,name:n+' Quill',team:'IRL',horse:'Horse '+i})),all=apartAll(team,1),looks=all.map(q=>looksOf(q,[],1))
 const seen=looks.map(l=>l.who+' '+l.rider.like);assert.equal(new Set(seen).size,seen.length,seen.join())
 const you:Placed={place:1,name:'Eoin Quill',team:'IRL',horse:'Mine',you:true};assert.equal(apartAll([you,...team],1)[0],you)
})
