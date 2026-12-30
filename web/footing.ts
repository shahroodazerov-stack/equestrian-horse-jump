import * as T from 'three'
import {clip,canvasTexture,mesh} from './mesh'
import {sandOf} from './nature/arena-sand'
import type {Furrow} from './jump/stop'
import {trim} from './ground-edge'
import {floorAt,inside,sheetOf} from '../content/small'
import {engine} from './engine/engine'
import {sandTiles} from './engine/stage'

// World axes +x and +v point right and forward from A. The outside
// apron goes ten metres past the short sides. Use integral tile IDs
// and sample both sides of a shared edge at the same grid coordinate.
// hard: how hard half a ton comes down on it behind a fence. push: how hard it went off over one.
// furrows: hooves that slide while he stops in front of a fence, told with the next foot that comes down.
// hard and push are 0 to 1, a metre is .4 and 1.60 m nearly all.
export type Impression={x:number,v:number,dir:number,tick:number,limb:number,speed:number,landing?:boolean,hard?:number,push?:number,off?:number,releaseDir?:number,late?:number,furrows?:Furrow[]} // late: seconds that the picture sets this foot down after its tick
const size=.4,extent=.19
function dimensions(jumping:boolean,ring=floorAt()){
 // Whole tiles only, whatever a ring measures: the rest lies under the boards, or behind the far end.
 const whole=(v:number)=>Math.ceil(v/size-1e-6)*size
 const w=jumping?whole(2*ring.half+2):40,l=jumping?whole(ring.north+ring.south+2):80,offset=jumping?l/2-ring.south-1:30
 const nx=Math.round(w/size),nv=Math.round(l/size),x0=w/2,v0=l/2-offset
 const ix=(x:number)=>Math.floor((x+x0)/size),iv=(v:number)=>Math.floor((v+v0)/size)
 const id=(i:number,j:number)=>j*nx+i
 return {nx,nv,ix,iv,id,x0,v0,w,l,offset}
}
const {sin,cos,exp,sqrt,min,max,abs}=Math
const smooth=(a:number)=>{a=clip(a);return a*a*(3-2*a)}
type Stamp=Impression & {c:number,s:number,load:number,weight:number,travel:number,
 contact:Impression,scuff:number,turn:number,revision:number}
const settling=12
// The contact tick is the first sample of load. Pressure builds faster
// on the first forefoot after a jump. Let the heel print settle before
// the toe pushes a small fan of material towards the landing line.
export function pressure(age:number,landing:boolean,pace:number){
 const take=smooth((age+.75)/(landing?5:8)),settle=smooth((age-2)/10)
 return {
  weight:(.16+.84*take)*(1+(landing?.33:.068)*take*(1-settle)),
  travel:settle*pace*(landing?.017:.005)
 }
}
// Underside of an open-heeled shoe. The toe shears a little more sand
// forward than the heels. Ridges move outwards with increasing load.
export function relief(dx:number,dv:number,fore:boolean,load:number){
 const z=dv/(fore?.086:.091),a=dx/(fore?.078:.069)
 const r=sqrt(a*a*(1+.07*z)+z*z)
 if(r>=1.58)return 0
 const toe=clip(z+.08),ends=smooth((z+.85)*4.6)+.13*clip(-z)
 const groove=exp(-((r-.788)**2)*32)*ends
 const hollow=smooth((1.03-r)*3.1)*(.86+.14*toe)
 const lip=exp(-((r-1.105-.092*toe)**2)*43)*(.51+.71*toe)*ends
 return load*(.0081*lip-.0064*hollow-.0073*groove)*smooth((1.58-r)*5)
}
export function sandGrid(jumping=false,ring=floorAt()){
 const {w,l,offset,ix,iv,id,nx,nv}=dimensions(jumping,ring)
 const tiles=new Map<number,Stamp[]>()
 const keys:number[]=[]
 const impressions:Stamp[]=[]
 let last=-Infinity,revision=0
 function advance(tick:number){
  if(tick===last)return false
  const from=Math.min(tick,last)-settling
  revision++
  last=tick
  let touched=false
  for(let i=impressions.length-1;i>=0;i--){
   const m=impressions[i]
   // A planted heel can lift long after the print stopped settling.
   // Read the same release as the spray, even on a restored contact.
   const {off,releaseDir}=m.contact
   if(m.tick<=from){
    if(!jumping)break
    if(off===undefined||off<=from)continue
   }
   const age=tick-m.tick-120*(m.contact.late??0),land=!!m.landing,pace=clip((m.speed-1)/5)
   const take=smooth((age+.75)/(land?5:8)),settle=smooth((age-2)/10)
   const weight=(.16+.84*take)*(1+(land?.33:.068)*take*(1-settle))
   const travel=settle*pace*(land?.017:.005)
   const kick=jumping&&off!==undefined?smooth((tick-off)/9)*clip((m.speed-1.05)/6.6):0
   const scuff=kick*(m.limb%2?.52:1)
   const turn=scuff?clip(sin((releaseDir??m.dir)-m.dir)*1.7,-.45,.45):0
   if(weight!==m.weight||travel!==m.travel||scuff!==m.scuff||turn!==m.turn){
    m.scuff=scuff;m.turn=turn;m.revision=revision
    m.weight=weight;m.travel=travel;touched=true
   }
  }
  return touched
 }
 function add(m:Impression){
  if(abs(m.x)>w/2+extent||abs(m.v-offset)>l/2+extent||m.limb<0||m.limb>3)return
  const dir=m.dir+(m.limb<2?-.026:.026)
  last=Math.min(last,m.tick-1)
  const stamp={...m,contact:m,scuff:0,turn:0,revision:0,weight:1,travel:0,s:sin(dir),c:cos(dir),load:.69+.23*clip(m.speed/3.3)+.08*Number(m.limb%2===1)}
  impressions.push(stamp)
  for(let j=max(0,iv(m.v-extent));j<=min(nv-1,iv(m.v+extent));j++)
   for(let i=max(0,ix(m.x-extent));i<=min(nx-1,ix(m.x+extent));i++){
    const key=id(i,j)
    let bin=tiles.get(key)
    if(!bin){tiles.set(key,bin=[]);keys.push(key)}
    bin.push(stamp)
   }
 }
 function depth(x:number,v:number,bin=tiles.get(id(ix(x),iv(v)))){
  let h=0
  if(bin)for(const m of bin){
   const dx=x-m.x,dv=v-m.v
   if(dx*dx+dv*dv>.0256)continue
   const side=dx*m.c-dv*m.s,forward=dx*m.s+dv*m.c
   const load=m.load*min(m.weight,1+.33*smooth((forward+.07)*10))
   let k=relief(side,forward-m.travel*smooth((forward+.015)*11),!!(m.limb%2),load)
   if(m.scuff&&forward<.035){
    // The loose heel opens into a narrow scrape. The trailing bank
    // follows the turn of the shoe as the last grains leave it.
    const t=smooth((.035-forward)/.093)*smooth((.15+forward)/.034)
    const across=side-m.turn*forward
    const lane=clip(1-(across/.083)**2)
    const rim=clip(1-((abs(across)-.071)/.031)**2)
    const bank=clip(1-((forward+.121)/.031)**2)
    const cut=clip(1-((forward+.063)/.069)**2)
    k+=m.scuff*t*smooth((.0256-dx*dx-dv*dv)/.005)*((.008*bank-.009*cut)*lane+.005*rim*cut)
   }
   // A new impression compresses old ridges without excavating an
   // arbitrarily deep pit even during repeated steps on the spot.
   if(k<0)h=min(0,h)*.49+k
   else h+=k*.86
  }
  return clip(h,-.018,.0105)
 }
 return {add,depth,advance,tiles,keys,impressions,get revision(){return revision},clear(){last=-Infinity;tiles.clear();keys.length=0;impressions.length=0}}
}
// Passes parallel to the long side, overlapping on the return. The
// compacted perimeter follows the dressage track inside the boards.
function tone(x:number,v:number,jumping:boolean,ring=floorAt()){
 const edge=jumping?inside(ring,x,-v):min(10-abs(x),30-abs(v-30))
 const wear=exp(-((edge-.84)**2)*2.95)
 if(jumping)return .966+.021*sin(x*.49+.17*v)*cos(v*.37)-.105*wear
 const strip=x+.061*sin(.24*v+x*.078)+.01*sin(1.11*v)
 return .948+.043*Math.tanh(sin(strip*1.42)*5)+.018*sin(x*.68)*cos(v*.5)
     -.164*wear-(jumping?0:.04*exp(-x*x*.93)*smooth((v+7)/4))
}
export function courtSurface(sc:T.Scene,tex:T.Texture,low:boolean,jumping=false,light?:(x:number,z:number)=>number,ring=floorAt()){
 const {w,l,offset,nx,nv,id,x0,v0}=dimensions(jumping,ring),grid=sandGrid(jumping,ring)
 // Its pictures are painted for a whole field, whatever part of it lies here.
 const of=sheetOf(ring),[span,long,u0,w0]=jumping?[of.wide,of.long,of.x,of.z]:[w,l,x0,v0]
 const segments=low?14:24,capacity=low?52:112
 const width=segments+1,step=size/segments,samples=width*width
 const geo=new T.PlaneGeometry(w,l,nx,nv)
 geo.rotateX(-Math.PI/2);geo.translate(0,0,-offset)
 if(jumping&&(w!==span||l!==long)){const {position:p,uv}=geo.attributes;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+u0)/span,(w0-p.getZ(i))/long)}
 if(ring.outline&&jumping)trim(geo,ring,span,long)
 const index=geo.index!,original=index.array.slice(),positions=geo.attributes.position
 const colour=new T.BufferAttribute(new Float32Array(positions.count*3),3)
 geo.userData.held=true // its index and its colours are read again under every hoof (view/let-go.ts)
 for(let i=0;i<positions.count;i++){
  const x=positions.getX(i),z=positions.getZ(i)
  const l=tone(x,-z,jumping,ring)*(light?.(x,z)??1)
  colour.setXYZ(i,l,l,l)
 }
 geo.setAttribute('color',colour)
 tex.repeat.set(span/1.75,long/1.75)
 const mat=low?new T.MeshLambertMaterial({map:tex,vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true,map:tex,bumpMap:tex,bumpScale:.0021,roughness:.94})
 const floor=mesh(sc,geo,mat);floor.name='Competition surface';floor.castShadow=false
 floor.userData.groundGrid='court';geo.userData.floorIndex=original
 const g=new T.BufferGeometry(),count=capacity*samples
 function attribute(name:string,n=3){
  const a=new T.BufferAttribute(new Float32Array(count*n),n).setUsage(T.DynamicDrawUsage)
  g.setAttribute(name,a);return a
 }
 const p=attribute('position'),normal=attribute('normal'),color=attribute('color'),uv=attribute('uv',2)
 const triangles:number[]=[]
 for(let k=0;k<capacity;k++)for(let j=0;j<segments;j++)for(let i=0;i<segments;i++){
  const a=k*samples+j*width+i
  triangles.push(a,a+1,a+width,a+1,a+width+1,a+width)
 }
 g.setIndex(triangles);g.setDrawRange(0,0)
 const reliefMesh=mesh(sc,g,mat);reliefMesh.name='Pressed sand';reliefMesh.castShadow=false;reliefMesh.frustumCulled=false
 // A low-contrast shoe profile remains when the elevated detail fades.
 const stamp=canvasTexture(96,96,ctx=>{
  const rgba=ctx.createImageData(96,96)
  for(let j=0;j<96;j++)for(let i=0;i<96;i++){
   const h=relief((i-48)/320,(48-j)/320,true,1)
   const shade=h<0?[74,66,56]:[222,212,196]
   rgba.data.set([...shade,Math.round(abs(h)*(h<0?7680:4200))],(i+96*j)*4)
  }
  ctx.putImageData(rgba,0,0)
 })
 const far=new T.InstancedMesh(new T.PlaneGeometry(.30,.30).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:stamp,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),8192)
 far.frustumCulled=false;far.count=0;far.name='Compacted sand';sc.add(far)
 const previous:number[]=[]
 const core=engine(),tiles=core&&sandTiles(core,capacity,segments,step,x0,v0,p,normal,color)
 if(tiles)g.addEventListener('dispose',()=>tiles.free())
 // Retain one height field per resident patch. Only rim patches need
 // a new fade as the camera travels. All cached data can be discarded
 // and reconstructed directly from the world contact history.
 const stride=width+2,halo=stride*stride
 const cache=Array.from({length:capacity},()=>({
  key:-1,revision:-1,h:new Float32Array(core?0:halo),stampCount:-1,complete:false,
  tint:new Float32Array(core?0:samples),source:new Float32Array(core?0:halo)
 }))
 const attributes=[p,normal,color,uv]
 const base=(key:number)=>id(key%nx,nv-1-Math.floor(key/nx))
 let dirty=true,px=Infinity,pv=Infinity,reach=0
 function clear(){
  grid.clear();sandOf(mat)?.clear();far.count=0;dirty=true;for(const entry of cache)entry.key=-1
 }
 function stepAt(m:Impression){
  grid.add(m);dirty=true
  // The same foot in the sheet of fine relief. As a rule the physics draws its own
  // holes there, see `follow`. This only guesses depth and slide where it is missing.
  const front=m.limb%2===1,pace=clip(m.speed/7)
  const bed=sandOf(mat);m.furrows?.forEach(q=>bed?.plough(q))
  if(bed&&!bed.told)bed.press(m.x,-m.v,sin(m.dir),-cos(m.dir),(front?.60:.52)+.22*pace+(m.landing?.22:0),.012+.035*pace+(m.landing?.03:0),!!m.landing)
 }

 // Every picture asks again which tiles are near. What it needs for that is kept, so that nothing has to be thrown away.
 type Near={key:number,d:number}
 const byNear=(a:Near,b:Near)=>a.d-b.d||a.key-b.key
 const fadeAt=(u:number,w:number,cx:number,cv:number,r:number)=>{const du=u-cx,dw=w-cv;return smooth((r-sqrt(du*du+dw*dw))/1.18)}
 const rangePools=attributes.map(()=>[] as {start:number,count:number}[])
 const markRange=(ai:number,attr:T.BufferAttribute,start:number,len:number)=>{
  const ranges=attr.updateRanges,n=ranges.length
  if(n>0){
   const last=ranges[n-1]
   if(last.start+last.count===start){last.count+=len;return}
   if(start>=last.start&&start+len<=last.start+last.count)return
  }
  const pool=rangePools[ai],r=pool[n]??(pool[n]={start:0,count:0})
  r.start=start;r.count=len;ranges.push(r)
 }
 const newer=(bin:readonly {revision:number}[],than:number)=>{for(let k=0;k<bin.length;k++)if(bin[k].revision>than)return true;return false}
 const pool:Near[]=[],near:Near[]=[],adding:Near[]=[]
 const tileTotal=nx*nv
 const oldGen=new Uint16Array(tileTotal),activeGen=new Uint16Array(tileTotal),heldGen=new Uint16Array(tileTotal)
 const activeDist=new Float64Array(tileTotal)
 let gen=0
 function update(x:number,v:number,tick=Infinity){
  if(jumping&&grid.advance(tick))dirty=true
  x=Math.round(x*12.5)*.08;v=Math.round(v*12.5)*.08
  if(!dirty&&x===px&&v===pv)return
  dirty=false;px=x;pv=v
  const radius=low?3.45:5.8,maxFar=(radius+.33)**2
  near.length=0
  const tileKeys=grid.keys
  for(let idx=0;idx<tileKeys.length;idx++){
   const key=tileKeys[idx]
   const u=(key%nx+.5)*size-x0-x,w=(Math.floor(key/nx)+.5)*size-v0-v,far=u*u+w*w
   if(far<maxFar){const d=sqrt(far),q=pool[near.length]??={key,d};q.key=key;q.d=d;near.push(q)}
  }
  if(near.length>capacity)near.sort(byNear)
  reach=min(radius,(near[capacity]?.d??Infinity)-.32)
  let chosen=0;const limit=reach+.30
  for(let k=0;k<near.length;k++){const q=near[k];if(q.d<=limit)near[chosen++]=q}
  if(++gen===0xffff){oldGen.fill(0);activeGen.fill(0);heldGen.fill(0);gen=1}
  for(let k=0;k<previous.length;k++)oldGen[previous[k]]=gen
  adding.length=0
  for(let k=0;k<chosen;k++){
   const q=near[k];activeGen[q.key]=gen;activeDist[q.key]=q.d
   const ck=cache[k].key;if(ck>=0)heldGen[ck]=gen
  }
  for(let k=0;k<chosen;k++){const q=near[k];if(heldGen[q.key]!==gen)adding.push(q)}
  let changes=false
  const ia=index.array
  for(let k=0;k<previous.length;k++){
   const key=previous[k]
   if(activeGen[key]!==gen){
    const base6=base(key)*6
    for(let c=0;c<6;c++)ia[base6+c]=original[base6+c]
    changes=true
   }
  }
  let uploads=false
  // The renderer consumes pending ranges after upload. A second
  // update before the draw must keep every earlier write.
  for(let slot=chosen;slot<previous.length;slot++)cache[slot].key=-1
  previous.length=chosen
  for(let slot=0;slot<chosen;slot++){
   const info=cache[slot],infoKey=info.key,key=infoKey>=0&&activeGen[infoKey]===gen?infoKey:adding.pop()!.key,d=activeDist[key]
   previous[slot]=key
   if(oldGen[key]!==gen){
    const base6=base(key)*6
    for(let c=0;c<6;c++)ia[base6+c]=0
    changes=true
   }
   const bin=grid.tiles.get(key)!
   const full=d<=reach-1.53
   // Refresh on the final release sample too, including skipped
   // ticks and reverse seeks. Adjacent tiles share stamp revisions.
   const moved=infoKey!==key,refresh=moved||info.stampCount!==bin.length||(jumping&&newer(bin,info.revision))
   info.revision=grid.revision
   if(!refresh&&full&&info.complete)continue
   const a=key%nx,b=Math.floor(key/nx),left=a*segments,top=b*segments
   const {h,source}=info,tint=tiles&&moved?tiles.tint(slot):info.tint
   if(tiles&&refresh)tiles.press(slot,left,top,bin)
   // Prints that still settle change nothing about where a tile lies and how it is dyed.
   if(moved||(refresh&&!tiles)){
    const row=(nv-b-1)*(nx+1)+a
    const l00=colour.getX(row+nx+1),l10=colour.getX(row+nx+2),l01=colour.getX(row),l11=colour.getX(row+1)
    for(let j=-1;j<=width;j++)for(let i=-1;i<=width;i++){
     const u=(left+i)*step-x0,w=(top+j)*step-v0
     if(!tiles)source[(j+1)*stride+i+1]=grid.depth(u,w,i<0||j<0||i>=width||j>=width?undefined:bin)
     if(i>=0&&j>=0&&i<width&&j<width){
      const du=i/segments,dv=j/segments
      tint[j*width+i]=l00+(l10-l00)*du+(l01-l00)*dv+(l00+l11-l10-l01)*min(du,dv)
      uv.setXY(slot*samples+j*width+i,(u+u0)/span,(w+w0)/long)
     }
    }
   }
   if(refresh){info.key=key;info.stampCount=bin.length}
   if(tiles)tiles.cover(slot,left,top,x,v,reach,full,low?25:4)
   else if(full)h.set(source)
   else for(let j=-1;j<=width;j++)for(let i=-1;i<=width;i++){
    const q=(j+1)*stride+i+1
    h[q]=source[q]?source[q]*fadeAt((left+i)*step-x0,(top+j)*step-v0,x,v,reach):0
   }
   info.complete=full
   if(!tiles)for(let j=0;j<width;j++)for(let i=0;i<width;i++){
    const u=(left+i)*step-x0,w=(top+j)*step-v0,n=slot*samples+j*width+i,q=(j+1)*stride+i+1
    const y=h[q],dx=h[q-1]-h[q+1],dz=h[q+stride]-h[q-stride]
    const inv=1/sqrt(dx*dx+dz*dz+4*step*step)
    const l=tint[j*width+i]*(1+(low?25:4)*y)
    p.setXYZ(n,u,y,-w)
    normal.setXYZ(n,dx*inv,2*step*inv,dz*inv)
    color.setXYZ(n,l,l,l)
   }
   uploads=true
   for(let ai=0;ai<attributes.length;ai++){
    const attr=attributes[ai]
    if(attr!==uv||moved)markRange(ai,attr,slot*samples*attr.itemSize,samples*attr.itemSize)
   }
  }
  if(changes)index.needsUpdate=true
  const drawCount=previous.length*segments*segments*6
  if(g.drawRange.count!==drawCount)g.setDrawRange(0,drawCount)
  if(uploads)for(let ai=0;ai<attributes.length;ai++){
   const attr=attributes[ai]
   if(attr.updateRanges.length>capacity*2){
    attr.clearUpdateRanges();attr.addUpdateRange(0,attr.count*attr.itemSize)
   }
   if(attr.updateRanges.length)attr.needsUpdate=true
  }
  far.count=0;let fresh=false;const lie=far.instanceMatrix.array as Float32Array,{fround}=Math
  const sheet=sandOf(mat)?.area,imps=grid.impressions
  for(let i=0;i<imps.length;i++){
   const m=imps[i]
   if(sheet?.w&&max(abs(m.x-sheet.x),abs(-m.v-sheet.y))<sheet.z-1.2)continue
   if(fadeAt(m.x,m.v,x,v,reach)>=1||far.count>=8192)continue
   // Turned the way of the hoof. Written out, because a long round leaves thousands of them.
   const at=16*far.count++,c=fround(m.c),s=fround(m.s),px=fround(m.x),pz=fround(-m.v)
   if(lie[at]!==c||lie[at+2]!==s||lie[at+12]!==px||lie[at+14]!==pz){
    lie[at]=lie[at+10]=c;lie[at+2]=s;lie[at+8]=-s;lie[at+5]=lie[at+15]=1;lie[at+12]=px;lie[at+13]=.0006;lie[at+14]=pz;fresh=true
   }
  }
  // There is room for eight thousand, and mostly a hundred lie there. Only those go to the card, and only when one is new.
  if(fresh){
   const a=far.instanceMatrix,ranges=a.updateRanges,to=Math.max(16*far.count,ranges[0]?.count??0)
   if(ranges.length===1){ranges[0].start=0;ranges[0].count=to}
   else{a.clearUpdateRanges();a.addUpdateRange(0,to)}
   a.needsUpdate=true
  }
 }
 return {grid,update,stepAt,clear,geo,g,far,get radius(){return reach},get active(){return previous.length},capacity}
}
