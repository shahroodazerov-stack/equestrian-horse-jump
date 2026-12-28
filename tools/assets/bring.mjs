// A MODEL FROM OUTSIDE INTO THE GAME, SMALL AND QUICK TO LOAD, WITH ONE COMMAND.
//
//   node tools/assets/bring.mjs FILE.glb NAME --by="Who made it" --from=https://… --licence="CC BY 4.0"
//     --height=9        metres from its lowest to its highest point. Without it the size stays as it is
//     --triangles=20000 the most for the nearest shape (20000)
//     --picture=1024    the longest side of its pictures (1024)
//     --turn=90         degrees about the upright, so that its front looks along +Z
//     --moves           keep skeleton and movements. Without it the model stands still
//
// FILE.glb or FILE.gltf becomes public/models/NAME.glb, and tools/credits/models.json says whose it is.
// In the game: web/view/models.ts, `await model('NAME')`, then `standing(…)` for as many as you like.
//
// What happens to it: one unit is one metre, it stands on the ground with its middle at 0 0 0, parts with one
// material become one draw, there are three shapes for near, middle and far on the same corners, its
// pictures stay compressed on the card, and everything nobody sees is gone.
import {execFileSync} from 'node:child_process'
import {existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,statSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname,join,resolve} from 'node:path'
import {NodeIO,PropertyType} from '@gltf-transform/core'
import {ALL_EXTENSIONS,KHRTextureBasisu} from '@gltf-transform/extensions'
import {dedup,dequantize,flatten,getBounds,getTextureColorSpace,join as joined,listTextureSlots,metalRough,prune,quantize,reorder,simplifyPrimitive,transformMesh,weld} from '@gltf-transform/functions'
import draco from 'draco3dgltf'
import {MeshoptDecoder,MeshoptEncoder,MeshoptSimplifier} from 'meshoptimizer'
import sharp from 'sharp'
import {encoder} from './ktx.mjs'

const root=resolve(import.meta.dirname,'../..'),words=process.argv.slice(2),[file,name]=words.filter(w=>!w.startsWith('--'))
const said=(k,d)=>{const w=words.find(w=>w===`--${k}`||w.startsWith(`--${k}=`));return w?w.slice(k.length+3)||true:d}
const stop=why=>{console.error(why);process.exit(1)}
if(!file||!/^[a-z0-9][a-z0-9/-]*$/.test(name??''))stop('node tools/assets/bring.mjs FILE.glb name-in-small-letters --by= --from= --licence=')
const who={by:said('by'),from:said('from'),licence:said('licence')}
for(const [k,v] of Object.entries(who))if(typeof v!=='string')stop(`--${k}= is missing. What nobody may use does not go into the game, and whoever made it stands in the credits`)
// The game is going to be sold, and every model is changed on its way in.
if(/\bN[CD]\b|non.?commercial|no.?deriv|editorial|personal use/i.test(who.licence))stop(`"${who.licence}" does not allow a game that is sold or a model that was changed. Look for CC0 or CC BY`)

await Promise.all([MeshoptDecoder.ready,MeshoptEncoder.ready,MeshoptSimplifier.ready])
MeshoptSimplifier.useExperimentalFeatures=true // whole small pieces may go
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'draco3d.decoder':await draco.createDecoderModule(),'meshopt.decoder':MeshoptDecoder})
const doc=await io.read(file),r=doc.getRoot(),moves=!!said('moves',false),triangles=+said('triangles',20000),side=+said('picture',1024)
const count=()=>r.listMeshes().reduce((n,m)=>n+m.listPrimitives().reduce((k,p)=>k+(p.getIndices()?.getCount()??p.getAttribute('POSITION')?.getCount()??0)/3,0),0)
const before={bytes:statSync(file).size,triangles:count(),draws:r.listMeshes().reduce((n,m)=>n+m.listPrimitives().length,0)}

// ---- What nobody needs
for(const c of r.listCameras())c.dispose()
for(const e of r.listExtensionsUsed())if(/lights|variants|draco|meshopt|xmp/i.test(e.extensionName))e.dispose()
if(!moves){for(const a of r.listAnimations())a.dispose();for(const s of r.listSkins())s.dispose()}
for(const m of r.listMeshes())for(const p of m.listPrimitives()){
 if(p.getMode()!==4){p.dispose();continue}
 for(const a of p.listSemantics())if(a==='TANGENT'||/^TEXCOORD_[2-9]|^COLOR_[1-9]/.test(a)||!moves&&/^(JOINTS|WEIGHTS)/.test(a))p.setAttribute(a,null)
 if(!moves)for(const t of p.listTargets())p.removeTarget(t)
}
const scene=r.getDefaultScene()??r.listScenes()[0];if(!scene)stop('There is nothing in this file')
for(const s of r.listScenes())if(s!==scene)s.dispose()
await doc.transform(metalRough(),dequantize(),dedup(),prune())
if(!moves)await doc.transform(flatten(),joined({keepNamed:false}))
await doc.transform(weld())

// ---- As large as in life, on the ground, with its middle over 0
const {min,max}=getBounds(scene),tall=max[1]-min[1],k=said('height')?+said('height')/tall:1,turn=+said('turn',0)*Math.PI/180
if(!(tall>0)||!Number.isFinite(k))stop('This model has no height')
const c=Math.cos(turn)*k,s=Math.sin(turn)*k,mx=(min[0]+max[0])/2,mz=(min[2]+max[2])/2
const place=[c,0,-s,0, 0,k,0,0, s,0,c,0, -(c*mx+s*mz),-min[1]*k,s*mx-c*mz,1]
if(moves){const top=doc.createNode(name).setMatrix(place);for(const n of scene.listChildren())top.addChild(n);scene.addChild(top)}
else for(const n of scene.listChildren()){
 // Every number of the corners is a metre, so that whoever places a thousand of them needs one matrix each.
 const m=n.getMesh();if(!m){n.dispose();continue}
 transformMesh(m,n.getWorldMatrix());transformMesh(m,place);n.setMatrix([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])
}
const size=getBounds(scene),wide=Math.hypot(size.max[0]-size.min[0],size.max[2]-size.min[2]),reach=Math.max(wide,size.max[1])

// ---- Near, middle and far
const lessen=(p,ratio,error)=>{simplifyPrimitive(p,{simplifier:MeshoptSimplifier,ratio,error,lockBorder:false,cleanup:false})}
const all=count();if(all>triangles)for(const m of r.listMeshes())for(const p of m.listPrimitives())lessen(p,triangles/all,.02)
const steps=[['near',1,0]]
if(!moves&&count()>600){
 const nodes=scene.listChildren().filter(n=>n.getMesh()),full=count()
 for(const [step,share,error] of [['middle',.28,.01],['far',Math.max(.05,Math.min(.1,400/full)),.04]]){
  for(const n of nodes){
   const m=doc.createMesh(step)
   for(const p of n.getMesh().listPrimitives()){
    // The corners are shared; only the list of triangles is a new one.
    const q=doc.createPrimitive().setMaterial(p.getMaterial()).setIndices(p.getIndices());for(const a of p.listSemantics())q.setAttribute(a,p.getAttribute(a))
    const index=p.getIndices(),at=p.getAttribute('POSITION'),list=new Uint32Array(index.getArray()),points=new Float32Array(at.getArray())
    const most=Math.max(3,Math.floor(list.length*share/3)*3);let [less]=MeshoptSimplifier.simplify(list,points,3,most,error,[])
    // Where two pieces of a picture meet, the corners are there twice, and no triangle goes away across such a
    // seam. From afar nobody sees the picture slip by a little there, so then every point counts once.
    if(step==='far'&&less.length>most){
     const first=new Map(),grid=size.max[1]*.002,one=Uint32Array.from({length:at.getCount()},(_,i)=>{const key=[0,1,2].map(n=>Math.round(points[3*i+n]/grid)).join();if(!first.has(key))first.set(key,i);return first.get(key)}),even=[]
     for(let i=0;i<list.length;i+=3){const [a,b,c]=[one[list[i]],one[list[i+1]],one[list[i+2]]];if(a!==b&&b!==c&&a!==c)even.push(a,b,c)}
     const [closed]=MeshoptSimplifier.simplify(Uint32Array.from(even),points,3,most,error,['Prune']);if(closed.length&&closed.length<less.length)less=closed
    }
    if(!less.length)continue
    q.setIndices(doc.createAccessor().setType('SCALAR').setArray(at.getCount()>65535?new Uint32Array(less):new Uint16Array(less)).setBuffer(r.listBuffers()[0]));m.addPrimitive(q)
   }
   scene.addChild(doc.createNode(step).setMesh(m))
  }
  steps.push([step,share,error])
 }
 for(const n of nodes)n.setName('near')
}else for(const n of scene.listChildren())if(!moves)n.setName('near')
// Which distance each is for: where its error is less than a point of a picture 1080 high.
const far=e=>e*reach*1080/(2*Math.tan(Math.PI/8))
scene.setExtras({size:[size.max[0]-size.min[0],size.max[1],size.max[2]-size.min[2]].map(v=>+v.toFixed(3)),from:Object.fromEntries(steps.map(([n,,e])=>[n,+far(e*.5).toFixed(1)]))})
await doc.transform(prune({propertyTypes:[PropertyType.ACCESSOR,PropertyType.MESH,PropertyType.PRIMITIVE,PropertyType.MATERIAL,PropertyType.TEXTURE,PropertyType.NODE,PropertyType.SKIN,PropertyType.BUFFER],keepExtras:true}))

// ---- Pictures that stay compressed on the card
const dir=mkdtempSync(join(tmpdir(),'bring-'));let card=0
try{
 const {ktx,env}=encoder();let basis
 for(const [i,t] of r.listTextures().entries()){
  const slots=listTextureSlots(t),eye=getTextureColorSpace(t)==='srgb',fine=slots.some(s=>/normal/i.test(s)),raw=sharp(t.getImage()),{width,height,hasAlpha}=await raw.metadata()
  const seen=hasAlpha&&t.listParents().some(m=>m.propertyType==='Material'&&m.getAlphaMode()!=='OPAQUE'&&m.getBaseColorTexture()===t)
  // Sides that four goes into, or a card refuses them.
  const f=Math.min(1,side/Math.max(width,height)),w=Math.max(4,Math.round(width*f/4)*4),h=Math.max(4,Math.round(height*f/4)*4),from=join(dir,i+'.png'),to=join(dir,i+'.ktx2')
  const p=raw.resize(w,h,{fit:'fill',kernel:'lanczos3'});await (seen?p.ensureAlpha():p.removeAlpha()).toColourspace('srgb').png({compressionLevel:1}).toFile(from)
  execFileSync(ktx,['create','--format',(seen?'R8G8B8A8_':'R8G8B8_')+(eye?'SRGB':'UNORM'),'--assign-tf',eye?'srgb':'linear','--generate-mipmap','--mipmap-filter','box','--mipmap-wrap','wrap',...(fine?['--encode','uastc','--uastc-quality','2','--uastc-rdo','--uastc-rdo-l','1','--zstd','18']:['--encode','basis-lz','--clevel','2','--qlevel','200']),from,to],{env,stdio:['ignore','ignore','inherit']})
  basis??=doc.createExtension(KHRTextureBasisu).setRequired(true);t.setImage(readFileSync(to)).setMimeType('image/ktx2').setURI('');card+=w*h*4/3
 }
}finally{rmSync(dir,{recursive:true,force:true})}
await doc.transform(reorder({encoder:MeshoptEncoder,target:'size',cleanup:false}),quantize({quantizePosition:14,quantizeNormal:10,quantizeTexcoord:12,cleanup:false,...(moves?{}:{quantizationVolume:'scene'})}),prune({keepExtras:true}))

const out=join(root,'public/models',name+'.glb');mkdirSync(dirname(out),{recursive:true});await io.write(out,doc)
const book=join(root,'tools/credits/models.json'),all_=existsSync(book)?JSON.parse(readFileSync(book,'utf8')):{};all_[name]=who
writeFileSync(book,JSON.stringify(Object.fromEntries(Object.entries(all_).sort(([a],[b])=>a<b?-1:1)),null,1)+'\n')

// ---- What it costs
const tri=n=>Math.round(scene.listChildren().filter(q=>q.getName()===n&&q.getMesh()).reduce((t,q)=>t+q.getMesh().listPrimitives().reduce((k,p)=>k+(p.getIndices()?.getCount()??0)/3,0),0)),near=moves?Math.round(count()):tri('near'),mb=n=>(n/1048576).toFixed(2)+' MB'
const draws=r.listMaterials().length
console.log(`public/models/${name}.glb   ${scene.getExtras().size.join(' x ')} m
file      ${mb(before.bytes)} -> ${mb(statSync(out).size)}
draws     ${before.draws} -> ${draws}
triangles ${Math.round(before.triangles)} -> ${near}${steps.length>1?`, from ${scene.getExtras().from.middle} m ${tri('middle')}, from ${scene.getExtras().from.far} m ${tri('far')}`:''}
pictures  ${mb(card)} on the card`)
if(draws>4)console.log(`${draws} materials are ${draws} draws for each kind of model. A picture may have 200 in all: join materials in Blender, or take another model.`)
if(card>16*1048576)console.log('That is much for one model: Cinematic has 600 MB for the whole place. Try --picture=512')
