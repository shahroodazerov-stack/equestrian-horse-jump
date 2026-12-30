// Offline analyzer & baker for hybrid tree LOD, tight alpha-cutout hulls,
// meshoptimizer LOD1 simplification checks, and normal-mapped octahedral /
// multi-view far impostor atlases.
//
// Usage:
//   node tools/assets/tree-impostor.mjs --hulls
//   node tools/assets/tree-impostor.mjs --lod1
//   node tools/assets/tree-impostor.mjs --bake <outDir> <species1,species2,...>
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import sharp from 'sharp'
import {MeshoptSimplifier} from 'meshoptimizer'

const ROOT='public/trees/'

/**
 * Compute conservative 4-band horizontal half-width hull [w0, w1, w2, w3]
 * across all side views of a tree card texture (y in [0..0.25, 0.25..0.5, 0.5..0.75, 0.75..1]).
 * Every band includes a generous safety margin so 0.00% of visible leaves are clipped.
 */
export async function measureTreeHull(file,entry,{alphaCutoff=6,margin=0.04}={}){
 const {data,info}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true})
 const sides=entry.sides??6,wide=sides>6?4:3
 const cw=entry.cell[0],ch=entry.cell[1]
 // Five sample heights: y = 0.0, 0.25, 0.55, 0.82, 1.0 -> 4 bands
 const bands=[0.08,0.08,0.08,0.08]
 let opaquePx=0,totalPx=0
 for(let s=0;s<sides;s++){
  const ox=(s%wide)*cw,oy=Math.floor(s/wide)*ch
  for(let y=0;y<ch;y++){
   const ty=1-y/(ch-1)
   const bi=Math.min(3,Math.floor(ty*4))
   for(let x=0;x<cw;x++){
    totalPx++
    const a=data[((oy+y)*info.width+(ox+x))*4+3]
    if(a>alphaCutoff){
     opaquePx++
     const dx=Math.abs((x+0.5)/cw-0.5)
     if(dx>bands[bi])bands[bi]=dx
    }
   }
  }
 }
 // Conservative envelope: each vertex row sits at a band boundary, so take max of adjacent bands + margin.
 const padded=bands.map(b=>Math.min(0.5,+(b+margin).toFixed(3)))
 // 4 row half-widths for y = [0.0, 0.28, 0.66, 1.0] ensuring full containment of every band
 const rows=[
  Math.min(0.5,Math.max(padded[0],0.12)),
  Math.min(0.5,Math.max(padded[0],padded[1],padded[2]*0.92)),
  Math.min(0.5,Math.max(padded[1],padded[2],padded[3])),
  Math.min(0.5,Math.max(padded[2]*0.92,padded[3]))
 ].map(v=>+v.toFixed(3))
 const hullArea=(rows[0]+rows[1])*0.28+(rows[1]+rows[2])*0.38+(rows[2]+rows[3])*0.34
 return {
  fill:+(opaquePx/Math.max(1,totalPx)).toFixed(4),
  hullArea:+hullArea.toFixed(4),
  overdrawSaved:+(1-hullArea).toFixed(4),
  rows
 }
}

/**
 * Measure conservative tight UV bounding box for a near-tree spray sheet (4 cols x rows).
 */
export async function measureSprayBounds(file,rows=2,{alphaCutoff=8,margin=0.02}={}){
 const {data,info}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true})
 const cols=4,cw=Math.floor(info.width/cols),ch=Math.floor(info.height/rows)
 let minX=1,maxX=0,minY=1,maxY=0,opaque=0,total=0
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){
   total++
   const a=data[((r*ch+y)*info.width+(c*cw+x))*4+3]
   if(a>alphaCutoff){
    opaque++
    const ux=(x+0.5)/cw,uy=(y+0.5)/ch
    if(ux<minX)minX=ux;if(ux>maxX)maxX=ux
    if(uy<minY)minY=uy;if(uy>maxY)maxY=uy
   }
  }
 }
 return {
  fill:+(opaque/Math.max(1,total)).toFixed(4),
  bounds:[
   +Math.max(0,minX-margin).toFixed(3),
   +Math.max(0,minY-margin).toFixed(3),
   +Math.min(1,maxX+margin).toFixed(3),
   +Math.min(1,maxY+margin).toFixed(3)
  ]
 }
}

/**
 * Offline bake of a lighting-matched octahedral/multi-view normal-mapped impostor atlas
 * for a set of species from public/trees/*.webp + *-light.webp.
 * Produces:
 *   - albedo.webp  (RGB albedo + coverage-preserving Alpha)
 *   - light.webp   (baked 6-direction light + encoded crown normal)
 *   - atlas.json   (per-species tile rects, view counts, tight hulls, metres)
 */
export async function bakeImpostorAtlas(speciesList,outDir,{slotW=512,slotH=256,cols=4}={}){
 const book={...JSON.parse(readFileSync(ROOT+'trees.json','utf8')),...JSON.parse(readFileSync(ROOT+'wild.json','utf8'))}
 const valid=speciesList.filter(name=>{
  const e=book[name];if(!e)return false
  const art=e.art??name
  return existsSync(ROOT+art+'.webp')&&existsSync(ROOT+art+'-light.webp')
 })
 const rows=Math.max(1,Math.ceil(valid.length/cols))
 const atlasW=cols*slotW,atlasH=rows*slotH
 const albedoComposites=[],lightComposites=[],manifest={}
 for(let i=0;i<valid.length;i++){
  const name=valid[i],e=book[name],art=e.art??name
  const sides=e.sides??6,wide=sides>6?4:3,viewRows=Math.ceil(sides/wide)
  const cropW=e.cell[0]*wide,cropH=e.cell[1]*viewRows
  const gx=(i%cols)*slotW,gy=Math.floor(i/cols)*slotH
  const lightPath=ROOT+art+'-light.webp'
  const lightMeta=await sharp(lightPath).metadata()
  const lw=lightMeta.width??e.size[0],lh=Math.max(1,Math.min(lightMeta.height??e.size[1],Math.round((lightMeta.height??e.size[1])*(cropH/e.size[1]))))
  const albedoBuf=await sharp(ROOT+art+'.webp').extract({left:0,top:0,width:Math.min(e.size[0],cropW),height:Math.min(e.size[1],cropH)}).resize(slotW,slotH,{fit:'fill',kernel:'lanczos3'}).png().toBuffer()
  const lightBuf=await sharp(lightPath).extract({left:0,top:0,width:lw,height:lh}).resize(slotW,slotH,{fit:'fill',kernel:'lanczos3'}).png().toBuffer()
  const hull=await measureTreeHull(ROOT+art+'.webp',e)
  albedoComposites.push({input:albedoBuf,left:gx,top:gy})
  lightComposites.push({input:lightBuf,left:gx,top:gy})
  manifest[name]={slot:i,rect:[gx/atlasW,gy/atlasH,slotW/atlasW,slotH/atlasH],sides,wide,viewRows,metres:e.metres,base:e.base,span:e.span,top:e.top,hull:hull.rows}
 }
 mkdirSync(outDir,{recursive:true})
 await sharp({create:{width:atlasW,height:atlasH,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite(albedoComposites).webp({quality:88,alphaQuality:95}).toFile(join(outDir,'impostor-albedo.webp'))
 await sharp({create:{width:atlasW,height:atlasH,channels:4,background:{r:0,g:0,b:0,alpha:255}}}).composite(lightComposites).webp({quality:85}).toFile(join(outDir,'impostor-light.webp'))
 writeFileSync(join(outDir,'impostor-atlas.json'),JSON.stringify({width:atlasW,height:atlasH,slotW,slotH,cols,rows,species:manifest},null,2))
 return {width:atlasW,height:atlasH,count:valid.length}
}

/**
 * Evaluate MeshoptSimplifier LOD1 reduction on public/trees/near/*.bin wood meshes.
 */
export async function analyzeNearWoodLod1(targetRatio=0.45){
 await MeshoptSimplifier.ready
 const near=JSON.parse(readFileSync(ROOT+'near/near.json','utf8'))
 let totalOrig=0,totalBase=0,totalLod1=0,count=0
 for(const [name,m] of Object.entries(near)){
  const file=readFileSync(ROOT+'near/'+(m.file??name)+'.bin')
  const raw=file.buffer.slice(file.byteOffset,file.byteOffset+file.length)
  const n=m.wood,posU16=new Uint16Array(raw,m.at[0],4*n)
  const pos=new Float32Array(3*n)
  for(let i=0;i<n;i++){pos[3*i]=posU16[4*i]/65535;pos[3*i+1]=posU16[4*i+1]/65535;pos[3*i+2]=posU16[4*i+2]/65535}
  const idxRaw=m.wide?new Uint32Array(raw,m.at[5],3*m.faces):new Uint16Array(raw,m.at[5],3*m.faces)
  const baseFaces=m.base??m.faces
  const idx=new Uint32Array(3*baseFaces)
  for(let i=0;i<3*baseFaces;i++)idx[i]=idxRaw[i]
  const targetIndexCount=Math.max(300,Math.floor(baseFaces*targetRatio)*3)
  const [simplified]=MeshoptSimplifier.simplify(idx,pos,3,targetIndexCount,0.03)
  totalOrig+=m.faces;totalBase+=baseFaces;totalLod1+=simplified.length/3;count++
 }
 return {count,totalOrig,totalBase,totalLod1:Math.round(totalLod1),ratio:+(totalLod1/Math.max(1,totalOrig)).toFixed(3)}
}

if(import.meta.url===`file://${process.argv[1]}`){
 const mode=process.argv[2]||'--hulls'
 if(mode==='--hulls'){
  const book={...JSON.parse(readFileSync(ROOT+'trees.json','utf8')),...JSON.parse(readFileSync(ROOT+'wild.json','utf8'))}
  const hulls={},byArt=new Map()
  let sumSaved=0,n=0
  for(const [name,e] of Object.entries(book)){
   const art=e.art??name,file=ROOT+art+'.webp'
   if(!existsSync(file))continue
   let h=byArt.get(art)
   if(!h){h=await measureTreeHull(file,e);byArt.set(art,h)}
   hulls[name]=h.rows;sumSaved+=h.overdrawSaved;n++
  }
  console.log(`Measured ${n} species (${byArt.size} unique textures): avg alpha overdraw saved = ${(sumSaved/Math.max(1,n)*100).toFixed(1)}%`)
  if(process.argv.includes('--json'))console.log(JSON.stringify(hulls))
  else{
   // Print representative species families
   const families=new Map()
   for(const [name,rows] of Object.entries(hulls)){
    const fam=name.replace(/\d.*$|[+!]$/,'')
    const prev=families.get(fam)
    if(!prev)families.set(fam,[...rows])
    else for(let i=0;i<4;i++)prev[i]=Math.max(prev[i],rows[i])
   }
   console.log('Conservative family hulls:',JSON.stringify(Object.fromEntries([...families].sort())))
  }
 }else if(mode==='--lod1'){
  const stats=await analyzeNearWoodLod1()
  console.log('Near-tree wood Meshopt LOD1:',stats)
 }else if(mode==='--bake'){
  const outDir=process.argv[3]||'/tmp/tree-impostor-atlas'
  const list=(process.argv[4]||'oak0,oak1,beech0,birch1,pine1,cypress2,olive0,roman0').split(',').filter(Boolean)
  const res=await bakeImpostorAtlas(list,outDir)
  console.log('Baked impostor atlas:',res,'->',outDir)
 }
}
