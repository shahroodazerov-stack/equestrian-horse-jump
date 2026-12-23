import {estate} from './estate'
import {closeTrees} from './forest'
import {regions} from './estate-styles'
import {scan,photographField} from './ground-scan'
import {castLight} from './mast'
import {photographed,lightVenue} from './daylit'
import {fieldPrints} from './field-print'
import {woodland} from './woodland'
import {horizon} from './land'
import {ledWall} from './led-wall'
import {airlight,bridgeAir,floodAir} from './airlight'
import {monitors} from './notice-board'
import {hosts} from './loges'
import {bridgeKey,bridgeFill,bridgeRim} from './bridge-light'
import {approachSoil} from './passage'
import {mediaBox} from './media-box'
import {glazing} from './glazing'
import {judgesBoxes} from './officials'
import type {Rails} from './rail-motion'
import {galleryBounce} from './gallery-bounce'
import {laurel} from './laurel'
import {huntGate} from './hunt-gate'
import {standard,sortSockets,socketRange,wingBoard} from './standard'
import {groundLine} from './ground-line'
import {fenceDepth} from './fence-depth'
import {numberBlock} from './number-block'
import {ochre} from './anthemion'
import {eaves} from './eaves'
import {walnut} from './pergola'
import {lagoon} from './island'
import {gunwale} from './caique'
import {thrown} from './thrown'
import {ultramarine} from './courtyard'
import {housing,results} from './lamps'
import {coldDish,daylightBank} from './reflector'
import {daylightAxis,eveningAxis} from './mast'
import {canopyStrength,grassLight,grassBanks} from './sward'
import {verge,margin} from './verge'
import {surface,poolside} from './open-water'
import {pole,cup} from './poles'
import {railFinish} from './rail-finish'
import {pot,sown,flora} from './flora'
import {timePost} from './line-post'
import {aqueductPanel,coping} from './aqueduct'
import {attend,cast,crowd,roster} from './crowd'
import {answers} from './answer'
import {corners,islands} from './corners'
import {hoistFlag,jumpFlags} from './jump-flags'
import {colour as meanderColour} from './meander'
import {sandSpray} from './spray'
import {fieldLight} from './stadium-light'
import {garden,orchard,park} from './park'
import {atmosphere} from './weather'
import {ringSoil} from './ring-soil'
import {photographers} from './press'
import {handFlags} from './hand-flags'
import {decorateWing,filler,marker,wingStyle} from './wings'
import {cabinet,scoreOffset,timingEnd} from './timing'
import {switchOn} from './bulbs'
import {clearance,fairs,openSides} from './fairs'
import {arenaLight,projectedRoof,seatLight,terraceLight} from './arena-light'
import {galleryShade} from './gallery-shade'
import {architecture} from './architecture'
import {stops} from '../content/circuit'
import {lightBank,bankAxis,relief} from './floodlights'
import {followSun,contactShade,grassShadow,barrelShade,barrelLight,soleShade,soleLight,soleSpan} from './sun'
import {bookings} from './season'
import {reservation,tierSeat,visitors,lowerTier} from './seating'
import {marquee} from './marquee'
import {enclosure,perimeter,courtFlags} from './perimeter'
import {sections,chair} from './batches'
import {drySoil,fieldPath} from './dryfield'
import {pondWater,poolWater} from './pond'
import {countryJump,skins,shore,type Skins} from './country-fence'
import {water,wet,polePose,fall} from './impacts'
export {water,wet} from './impacts'
import {courtSurface,Impression} from './footing'
import {turf} from './turf'
import {lawn,meadow} from './lawn'
import {clippings} from './clippings'
import {borders} from './borders'
import {lane} from './lane'
import {terraces,Bay,Patron} from './terrace'
import {wakes} from './shallows'
import {fordLight,shimmer} from './ford'
import {wildLand,landSun} from './wild'
import {waterAt} from '../content/country'
import {fieldTrees,groves,type Plant} from './groves'
import {fieldAudience,audience} from './banks'
import * as T from 'three'
import {fieldMargin} from './dressing'
import {rollingField,cellWidth} from './ground'
import {V,mesh,group,box,rod,bake,rand,canvasTexture,clip} from './mesh'
import {Course,Gate,label,terrain} from '../content/courses'
const white=0xfffbeb,navy=0x0e2e58,blue=0x1156ac,gold=0xd5a34c,red=0xbf2e25,stone=0xcdc5b5,metal=0x9da5aa
const {sin,cos,PI:pi}=Math
export const field=(course:Course,x:number,z:number)=>course.mode===2?terrain(x,-z):0
function sign(w:number,h:number,draw:(ctx:CanvasRenderingContext2D)=>void,lit=true){
 let map=canvasTexture(w,h,draw);return lit?new T.MeshStandardMaterial({map,side:T.DoubleSide}):new T.MeshBasicMaterial({map,side:T.DoubleSide})
}
function plane(r:T.Object3D,c:T.Material,w:number,h:number,x:number,y:number,z:number){
 let o=mesh(r,new T.PlaneGeometry(w,h),c,x,y,z);o.castShadow=false;return o
}
function plaque(r:T.Group,text:string,x:number,y:number,z:number,size=.45){
 let m=sign(192,160,c=>{c.fillStyle='#fffaef';c.fillRect(0,0,192,160);c.fillStyle='#122749';c.textAlign='center';c.font='bold '+(text.length>2?52:112)+'px sans-serif';c.fillText(text,96,text.length>2?102:120)})
 m.side=T.FrontSide
 plane(r,m,size*1.2,size,x,y,z)
 plane(r,m,size*1.2,size,x,y,z-.003).rotation.y=pi
}
const stripe=(amber=false)=>sign(2048,192,c=>{
 let grad=c.createLinearGradient(0,0,2048,0);grad.addColorStop(0,'#113b8c');grad.addColorStop(.7,'#006ec7');grad.addColorStop(1,'#0b4bb9');c.fillStyle=grad;c.fillRect(0,0,2048,192)
 for(let i=0;i<9;i++){c.strokeStyle=i===8?'#f5bb46':'#ffffff44';c.lineWidth=i===8?5:2;c.beginPath();c.moveTo(0,185-i*7);c.bezierCurveTo(480,172+i*26,490,-102+i*17,910,8+i*14);c.stroke()}
 if(amber){
  const sun=c.createLinearGradient(0,0,2048,0);sun.addColorStop(0,'#eaa020');sun.addColorStop(.6,'#facc54');sun.addColorStop(1,'#ecae29')
  c.fillStyle=sun;c.fillRect(0,0,2048,192)
  for(let i=0;i<5;i++){c.strokeStyle='#fff2bb77';c.lineWidth=3;c.beginPath();c.moveTo(0,30+10*i);c.bezierCurveTo(780,355-i*30,1340,-10*i,2048,87);c.stroke()}
 }else{c.textAlign='center';c.fillStyle='#fff9ee';c.font='bold 82px sans-serif';c.fillText('M A R K O P O U L O',1480,121)}
 for(let i=0;i<20;i++){c.fillStyle='#ffffff15';c.fillRect(102.4*i,0,2,192)}
})
// The ring is built from the same seeded pixels every time. Reuse the
// canvas only. Each surface still owns its sampler, tiling and GPU lifetime.
let grassTile:HTMLCanvasElement|undefined
function soil(sand:boolean,xc:boolean){
 const r=rand()
 const grass=!sand&&!xc
 const tex=grass&&grassTile?new T.CanvasTexture(grassTile):canvasTexture(1024,1024,c=>{
  let d=c.createImageData(1024,1024)
  // Give the short grass a natural, tileable fleck. Randomise each
  // octave independently, with no sinusoidal checker at riding distance.
  function grain(n:number){
   const a=Float32Array.from({length:n*n},()=>r()-.5),mask=n-1
   return (x:number,y:number)=>{
    const u=x*n/1024,v=y*n/1024,i=u|0,j=v|0
    const left=i&mask,right=(i+1)&mask,top=(j&mask)*n,down=((j+1)&mask)*n
    const dx=u-i,dy=v-j
    return ((1-dx)*a[top+left]+dx*a[top+right])*(1-dy)+((1-dx)*a[down+left]+dx*a[down+right])*dy
   }
  }
  const clump=[grain(16),grain(64),grain(256)]
  for(let i=0;i<1024*1024;i++){
   let x=i%1024,y=i>>10,t=
    (r()-.5)*.46+.046*clump[0](x,y)+.109*clump[1](x,y)+.19*clump[2](x,y)
   if(sand){
    // 1.75 m repeat. Fine parallel teeth wander inside wider groomer passes.
    const a=.00613592315*x,b=.00613592315*y
    const phase=31*a+.41*sin(b)+.081*sin(9*b+3*a)
    t=.78*t+.022*sin(phase)+.009*sin(2*phase+.41)
   }
   const col=sand?[218,186,143]:xc?[162,145,84]:[111,139,65]
   for(let k=0;k<3;k++)d.data[4*i+k]=col[k]*(1+t)
   d.data[4*i+3]=255
  }
  c.putImageData(d,0,0)
  for(let i=0;i<50000;i++){
   let x=r()*1024,y=r()*1024
   c.fillStyle=r()>.52?'#f5db9635':'#2a301e32';c.fillRect(x,y,1.2,sand?1.5:2+r()*4)
  }
 })
 if(grass)grassTile=tex.image
 tex.colorSpace=T.SRGBColorSpace
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8;return tex
}
export function illumination(c:Course){
 if(c.land)return {sun:landSun(c.land),late:false,soft:false,sky:0xfff4d9,mid:0x88bfe9,zenith:0x245a9a,key:0xffefd6,fill:0xe0eeff,fog:0xdde4e5}
 const site=c.circuit?.site??0,scene=stops[site].scene,evening=c.circuit?.hour==='evening'
 const late=evening||['alpine','villa','royal'].includes(scene),soft=!evening&&scene==='glass'
 const sun=scene==='hall'?bridgeKey():c.night?bankAxis(1,-1):evening?eveningAxis(site):daylightAxis(site,c.mode===1)
 return {sun,late,soft,
  sky:c.night?scene==='crescent'?0x795576:0x303960:late?0xffc286:soft?0xe2e8ee:0xfff4d9,
  mid:c.night?0x121e3b:late?0xf7c9b0:soft?0xc3d4dd:0x88bfe9,
  zenith:c.night?0x050a1b:late?0x4973a0:soft?0x748ba6:0x245a9a,
  key:c.night?0xe6f1ff:late?0xffce88:soft?0xfffaf1:0xffefd6,
  fill:c.night?0xb4d0fc:late?0xd6deff:0xe0eeff,
  fog:c.night?0x1b2538:late?0xf4ceaf:0xdde4e5}
}
function landscape(sc:T.Scene,c:Course,performanceMode:boolean,photo:ReturnType<typeof photographed>){
 const irradiance=arenaLight(c.circuit?.site??0,c.night)
 // The projected sunlight pass uses the full cover texture per pixel.
 // Leave vertex colour for surface variation, including the shoe inserts.
 const projected=!c.night&&projectedRoof(c.circuit?.site??0)&&(c.mode===0||c.mode===3)
 const xc=c.mode===2,dress=c.mode===1,r=rand(111)
 const [w,l]=xc?[2280,2180]:dress?[40,80]:[90,120]
 let court:ReturnType<typeof courtSurface>|undefined
 let updateGround=(s:Float32Array)=>{},wild:ReturnType<typeof verge>
 const open=c.land?wildLand(sc,c,performanceMode):undefined
 if(open){updateGround=open.step;wild=open.wild as ReturnType<typeof verge>}
 else if(xc){
  const tex=drySoil(false,performanceMode)
  updateGround=rollingField(sc,c,tex,performanceMode)
 }else if(dress||c.circuit?.sand){
  const tex=soil(true,false)
  if(performanceMode)tex.anisotropy=1
  court=courtSurface(sc,tex,performanceMode,!!c.circuit?.sand,dress||projected?undefined:irradiance)
  updateGround=s=>court!.update(s[1],s[2],s[0])
 }else{
 const response=canopyStrength(c.circuit?.site??0,c.night)
 const geo=new T.PlaneGeometry(w,l,performanceMode?60:90,performanceMode?80:120);geo.rotateX(-pi/2)
 let p=geo.getAttribute('position'),colors=[]
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),z=p.getZ(i);p.setY(i,field(c,x,z))
  let brightness=.896+.034*sin(x*.43)*cos(z*.37)+r()*.082
  brightness*=1-.08*clip((Math.max(Math.abs(z)-59,Math.abs(x)-44)+1.6)/2.6)
  const [red,green,blue]=grassLight(projected?1:irradiance(x,z),response)
  colors.push(brightness*red,brightness*green,brightness*blue)
 }
 geo.computeVertexNormals();geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 let tex=soil(dress,xc);if(performanceMode)tex.anisotropy=1;tex.repeat.set(w/3.83,l/3.41)
 // A dense, dry bed of overlapping grass leaves reflects less of
 // the four lamp banks toward the observer than a smooth dielectric.
 // Keep the normal scan and grazing response in the lighting pass.
 const bed={map:tex,bumpMap:tex,bumpScale:.003,roughness:.94,vertexColors:true}
 const matte=grassBanks(c)
 const ground=mesh(sc,geo,performanceMode?new T.MeshLambertMaterial({map:tex,vertexColors:true}):
  matte?new T.MeshPhysicalMaterial({...bed,specularIntensity:.17}):new T.MeshStandardMaterial(bed))
 if(ground.material instanceof T.MeshLambertMaterial)grassShadow(ground.material)
 ground.name='Competition surface';ground.castShadow=false
 ground.userData.groundGrid=true
 }
 const stop=stops[c.circuit?.site??0],surroundings=!xc&&!dress?stop.place:undefined
 if(!xc&&!surroundings){
  for(let j of [-1,1]){
   let offset=dress?-30:0
   box(sc,0xb5a174,(w*.5+340)*j,-.61,offset,680,1.1,1500)
   box(sc,0xb5a174,0,-.61,offset+(l*.5+340)*j,w,1.1,680)
  }
 }
 if(xc&&!open){
  const trail=fieldPath(c,r)
  const tt=drySoil(true,performanceMode)
  const path=new T.MeshStandardMaterial({map:tt,color:0xfff7ed,vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide})
  photographField(path,true)
  // One translucent surface. Rendering separate front/back passes
  // doubles work and darkens overlapping fragments at the turn.
  path.forceSinglePass=true
  const strips=sections(trail,cellWidth).map(piece=>{
   const lane=mesh(sc,piece,path)
   lane.name='Worn trail';lane.castShadow=false
   return {lane,box:piece.boundingBox!}
  })
  const terrainStep=updateGround,trees=woodland(sc,performanceMode)
  wild=verge(sc,c,performanceMode)
  updateGround=s=>{
   terrainStep(s);wild?.update(s);trees?.(s)
   // Never submit trail sections beyond the resident ground window.
   const left=(Math.floor(s[1]/cellWidth)-3)*cellWidth
   const front=(-Math.floor(s[2]/cellWidth)-4)*cellWidth
   for(const {lane,box} of strips)lane.visible=box.max.x>=left&&box.min.x<=left+7*cellWidth&&box.max.z>=front&&box.min.z<=front+7*cellWidth
  }
 }
 // Atmosphere is fixed to the camera horizontally. Ridges are independently shaded strips.
 const sky=group(sc)
 const night=c.night,light=illumination(c),axis=light.sun.clone().normalize()
 const surveyed=!!photo&&horizon(sky,c,photo.plate,photo.rig,light.sun,performanceMode)
 sc.userData.dusk=c.circuit?.hour==='evening'
 atmosphere(sky,c.circuit?.site??0,night,light,performanceMode,photo,!surveyed&&!c.land)
 // Continue the field haze up the three hills behind the new tree line.
 // Keep the solar disc and the cloud layer clear of terrain fog.
 if(xc)for(const part of sky.children)if(part instanceof T.Mesh&&(part.name.startsWith('Distant ridge ')||part.name==='Lower mountain woodland'))part.material.fog=true
 if(!photo&&!night&&!light.soft){
  const haze=canvasTexture(256,256,ctx=>{
   const glow=ctx.createRadialGradient(128,128,0,128,128,128)
   for(const [q,col] of [[0,'#ffffff'],[.048,'#fffce3'],[.061,'#ffeed497'],[.22,'#ffe6bf54'],[1,'#ffbb8200']] as const)glow.addColorStop(q,col)
   ctx.fillStyle=glow;ctx.fillRect(0,0,256,256)
  })
  const flare=new T.Sprite(new T.SpriteMaterial({map:haze,fog:false,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  flare.position.copy(axis).multiplyScalar(1080);flare.scale.setScalar(470);sky.add(flare)
 }
 sky.renderOrder=20
 if(xc)fieldAudience(audience(c))
 const show=surroundings?estate(sc,surroundings,{...regions[stop.region!],fair:{trim:stop.trim,...fairs[surroundings],open:openSides(c.circuit?.site??0),clear:clearance(c.circuit?.site??0)},scans:{turf:scan('turf'),relief:scan('turf-n')}},light.sun,(stop.murk??1)*(c.circuit?.hour==='evening'?1.4:1),night,performanceMode,c.circuit?.hour==='evening',photo&&!night?(photo.rig.sun*axis.y+photo.rig.sky)/Math.PI:.8):undefined
 const grove=show?show.step:open?undefined:xc?groves(sc,performanceMode):park(sc,c.circuit?.site??0,performanceMode,night,dress)
 return {sky,updateGround,grove,court,wild,open,crowns:show?.plan.filter(p=>Math.abs(p.x)<92&&Math.abs(p.z)<108)}
}
// Group instances by location for view-frustum culling and shorter field submissions.
function cells(sc:T.Object3D,geo:T.BufferGeometry,items:number[][],size=140){
 let blocks=new Map<string,number[][]>()
 for(let a of items){const k=Math.floor(a[0]/size)+'/'+Math.floor(a[2]/size)
  if(!blocks.has(k))blocks.set(k,[])
  blocks.get(k)!.push(a)}
 for(let values of blocks.values()){
   const m=instances(sc,geo,values);m.computeBoundingSphere();m.userData.cell=true
 }
}
function instances(sc:T.Object3D,geo:T.BufferGeometry,items:number[][]){
 let m=new T.InstancedMesh(geo,new T.MeshLambertMaterial({vertexColors:!!geo.attributes.color}),items.length)
 items.forEach(([x,y,z,a,b,d,col,angle],i)=>{
  m.setMatrixAt(i,new T.Matrix4().makeRotationY(angle||0).scale(V(a,b,d)).setPosition(x,y,z));m.setColorAt(i,new T.Color(col))
 })
 sc.add(m);return m
}
function stands(sc:T.Scene,c:Course,performanceMode:boolean,cinematic:boolean,crowns?:Plant[]){
 const dress=c.mode===1,z0=dress?-30:0,W=dress?20:45,L=dress?40:60,publicRows=rand(227),clothes=rand(24319)
 const stop=stops[c.circuit?.site??0],sun=illumination(c).sun
 const evening=!dress&&stop.scene==='athens'&&c.night
 const shadeAt=(side:number,x:number,j:number)=>dress?1:evening?terraceLight(side,x,j):seatLight(stop.scene,side,x,j,sun,c.night)
 const athensDay=!dress&&!c.night&&stop.scene==='athens'
 const broadcasts:((s:Float32Array)=>void)[]=[]
 const guests:Patron[]=[],bays:Bay[]=[],seats:number[][]=[],backs:number[][]=[]
 const fabric=dress?stripe():undefined,structure=group(sc)
 const relay=!dress&&!c.circuit?.site?timingEnd(sc,c,performanceMode):undefined
 const posts:T.Vector3[]=[]
 const chairs:number[][]=[],boundary=dress?undefined:perimeter(sc,c,performanceMode,sun,guests,chairs)
 for(let side=0;side<4;side++){
  const long=side%2>0,ang=side*pi/2,w=long?L:W,d=long?W:L
  // local Z points inwards
  let st=group(structure,-sin(ang)*d,0,z0-cos(ang)*d),signs=group(sc,st.position.x,0,st.position.z);st.rotation.y=signs.rotation.y=ang
  if(!dress&&side===2){
   if(c.circuit?.site&&stop.scene!=='glass'&&stop.scene!=='hall'){
    for(const {start,finish} of enclosure(side,c.g[0].p[0]))
     marquee(st,start,finish,c.circuit.site,performanceMode,guests)
   }
   continue
  }
  if(relay&&side===0)continue
  if(!dress&&(stop.sides?.[side].open||stop.sides?.[side].stand==='gradoni'))continue
  let sections=Math.round(w*2/11)
  if(fabric)for(let j=0;j<sections;j++){
   let x=(2*j+1)*w/sections-w
   box(st,navy,x,.609,-.18,w*2/sections,1.218,.24);box(st,white,x,1.247,-.15,w*2/sections,.064,.26)
   plane(signs,fabric,w*2/sections-.05,1.16,x,.616,-.049)
   if(j%2===1&&(long||Math.abs(x)>12)){
    rod(st,metal,V(x,0,-1.5),V(x,6.2,-1.5),.044)
    const base=V(x,5.052,-1.5)
    posts.push(st.localToWorld(base))
    rod(st,gold,V(x,6.156,-1.5),V(x,6.243,-1.5),.071,.058,8)
    for(const y of [5.056,6.032])rod(st,white,V(x,y-.026,-1.5),V(x,y+.026,-1.5),.061,.061,8)
   }
  }
  if(!long&&side===2)continue
  const rows=long?dress?8:14:dress?6:12,nBay=Math.floor(w/5.25)
  for(let b=0;b<nBay;b++){
   let x=(b+.5-nBay/2)*10.5,roof=!c.circuit?.site&&side===1&&b>0&&b<nBay-1
   if(!long&&Math.abs(x)<11)continue
   const portal=b===1||b===nBay-2
   const booth=portal&&side===3&&!dress&&stop.scene==='athens'
   // Athens and dressage keep their original reservations.
   const r=booth?rand(2361+b):publicRows,wardrobe=booth?rand(2186+b):clothes
   const cols=booth?12:15,tierRows=booth?10:rows
   if(portal&&!booth&&(dress||long)){
    broadcasts.push(mediaBox(sc,st,x,side,c.circuit?.site??0,dress,performanceMode))
    continue
   }
   const tour=bookings(stop.scene,side,b,nBay,tierRows)
   const bay:Bay={x:x*cos(ang)-(d+4.84)*sin(ang),z:z0-x*sin(ang)-(d+4.84)*cos(ang),people:[]}
   bays.push(bay)
   const audienceStart=seats.length
   const next=tour?.rng??r
   const shirt=tour?.shirt??(()=>wardrobe()<.294?0:wardrobe()<.625?1:2)
   let last=-1
   // Front apron, recessed undercroft, edge beam and stair landing.
   box(st,0x555d67,x,.683,-4.71,10.25,1.4,.49)
   box(st,0xc0b9ae,x,1.38,-3.55,10.5,.31,.56)
   for(let X of [x-4.9,x,x+4.9]){
    box(st,stone,X,.768,-3.908,.291,1.46,.73)
    box(st,metal,X,1.803,-3.263,.048,.56,.046)
   }
   if(long&&!dress){
    // Narrow vertical balusters between the advertising apron and front seats.
    for(const h of [1.735,2.515])box(st,0xc6c5b9,x,h,-3.224,10.5,.049,.049)
    for(let k=0;k<63;k++){
     const w=k%9?.021:.042
     box(st,0xa7a89e,x-5.25+k/6,2.125,-3.224,w,.779,w)
    }
   }else box(st,white,x,2.084,-3.263,10.5,.052,.052)
   // A continuous painted guard behind the top row separates the
   // audience from the dark bank. Keep the service portals open.
   if(evening){
    const top=1.59+rows*.386
    box(st,0x25465e,x,top+.17,-4-rows*.84,10.48,1.46,.146)
    box(st,0x668da2,x,top+.94,-4-rows*.84,10.5,.085,.149)
   }
   for(let j=0;j<tierRows;j++){
    let y=1.59+j*.386,z=-4-j*.84
    box(st,new T.Color(stone).multiplyScalar(shadeAt(side,x,j)).getHex(),x,y-.22,z,10.49,.416,.87)
    const sunlit=(side===3&&b>=5&&b<=7||side===0&&b<2)
    const density=tour?0:booth?.67+r()*.14:(c.night?.805:dress?.44:c.circuit?(sunlit?.536:.731):sunlit?.375:.582)+(roof?.07:0)+r()*.147
    let occupied=false,span=0,kind=tour?last:Math.floor(r()*8)
    for(let k=0;k<cols;k++){
     const X=tierSeat(x,k,booth)
     const at=(depth:number)=>[X*cos(ang)+(depth-d)*sin(ang),z0-X*sin(ang)+(depth-d)*cos(ang)]
     const [u,v]=at(z-.089)
     const wear=.855+.125*sin(j*18.42+k*13.17+x*1.7)
     const bounce=athensDay?1:!evening&&roof?.77-.35*j/rows:.99*shadeAt(side,X,j)
     const paint=new T.Color(roof&&!evening?0x3587ad:dress?0x477394:stop.seat).multiplyScalar(wear*bounce).getHex()
     seats.push([u,y+.211,v,.478,.422,.4,paint,ang])
     const [bx,bz]=at(z-.276)
     backs.push([bx,y+.637,bz,.445,.418,.071,paint,ang])
     if(tour){
      const slot=tour.places[bay.people.length]
      if(slot?.row!==j||slot.col!==k)continue
     }else{
      if(span--<=0){span=Math.floor(3*r());occupied=r()<density}
      if(!occupied)continue
     }
     // Limit repeats within a group, and reserve lenses for a few spectators.
     let id=tour?Math.floor(next()*8):(kind+1+Math.floor(next()*7))%8
     if((id===0||id===6)&&next()<.68)id=(id+1+Math.floor(next()*4))%8
     if(id===kind)id=(id+1+(tour?Math.floor(next()*7):0))%8
     last=kind=id
     const [px,pz]=at(z-.02)
     bay.people.push({x:px,y,z:pz,yaw:ang-.177*x/w+(next()-.5)*.32,size:.846+.213*next(),width:.798+.259*next(),
      kind,shirt:shirt(),phase:next()*Math.PI*2,lean:-.035+.323*next(),shade:.98*(.78+.32*next()),row:j})
    }
    if(evening){
     const gain=shadeAt(side,x+4.92,j)
     const paint=(c:number)=>new T.Color(c).multiplyScalar(gain).getHex()
     // Two treads per row with a dark strip at the leading edge.
     box(st,paint(0xb8bfc0),x+4.94,y+.09,z-.216,.62,.20,.42)
     for(const k of [0,1])
      box(st,paint(0x29313c),x+4.94,y-.013+k*.193,z+.414-k*.42,.62,.052,.048)
     box(st,paint(0x938e82),x-.31,y-.044,z+.41,9.5,.052,.056)
    }else{
     box(st,0x9b9688,x,y-.044,z+.41,10.12,.052,.056)
     box(st,white,x+4.92,y-.097,z+.18,.6,.21,.43)
    }
   }
   const places=tour?.places??reservation(tierRows,cols,bay.people.length,side*31+b)
   const visiting=!dress&&stop.scene==='athens'&&side===3&&b===7
   const brazilian=!dress&&stop.scene==='athens'&&side===3&&b===4
   const danish=!dress&&stop.scene==='athens'&&side===3&&b===6
   const swedish=!dress&&stop.scene==='athens'&&side===3&&b===8
   const pressSide=!dress&&!c.night&&stop.scene==='athens'&&side===3&&b>=2&&b<=8
   if(visiting||pressSide||danish||brazilian||swedish){
    const guests=rand(visiting?1437:4127+121*b)
    const extra=visiting?visitors(places):pressSide?lowerTier(places,b):[]
    // Keep the same parties and pairs of cloth corners after dusk.
    const reserved=places.concat(extra)
    const party=brazilian?[[11,6],[11,8]]:
     danish?[[10,6],[10,8],[11,3],[12,6],[11,11],[13,9],[13,4],[9,10]]:
     swedish?[[11,6],[11,9],[11,4],[11,11],[12,5],[12,8],[12,10],[13,6],[13,9]]:[]
    for(const [row,col] of party){
     if(!reserved.some(p=>p.row===row&&p.col===col))extra.push({row,col,score:0})
    }
    for(const slot of extra){
     places.push(slot)
     bay.people.push({x:0,y:0,z:0,yaw:ang-.177*x/w+.34*(guests()-.5),
      size:.86+.193*guests(),width:.823+.22*guests(),kind:Math.floor(guests()*8),
      shirt:Math.floor(guests()*3),phase:guests()*2*pi,lean:.25*guests(),shade:.79+.31*guests(),row:slot.row})
    }
   }
   bay.people.forEach((p,i)=>{
    const {row,col}=places[i],seat=seats[audienceStart+row*cols+col]
    // The local +Z axis points out of the seat. Move to the new row
    // before applying the shading so both character meshes agree.
    const shift=.025*sin(p.phase*7)
    p.x=seat[0]+.069*sin(ang)+shift*cos(ang)
    p.z=seat[2]+.069*cos(ang)-shift*sin(ang)
    p.y=seat[1]-.211;p.row=row
    if(!athensDay)p.shade*=shadeAt(side,tierSeat(x,col,booth),row)
    if(!evening&&c.night)p.shade*= (.76+.22*cos((p.x+p.z)*.215)**2)*(1-.47*row/Math.max(1,rows-1))
    if(!athensDay&&!evening&&roof){
     const margin=Math.min(b-1+col/15,nBay-2-b+1-col/15)
     const coverage=clip((margin+.2)*1.2)*clip((row+2.9+.35*sin(col*.7))/6)
     p.shade*=1-coverage*(c.night?.29:.47)
    }
    // Reserve one waving hand in every few occupied seats. Restrict
    // these to the upper tier, which has a fixed pose across all LODs.
    if(!dress&&long&&[2,5,7].includes(b)&&row>=5&&row<=12&&col>=3&&col<=11){
     const team=b===7?(tour?5:1):b===5?2:stop.scene==='cable'?1:0
     if((col+row*3+side)%9===0)p.team=team
    }
    if(brazilian&&row>=10&&col>=4&&col<=11){
     p.brazil=true
     if(row===11&&(col===6||col===8)){
      p.corner=col===6?-1:1
      p.rise=.407;p.lean=.058;p.yaw=ang
     }
    }
    if(danish&&row>=9&&col>=3&&col<=11){
     if(row===10&&(col===6||col===8)){
      p.corner=col===6?-1:1
      p.rise=.43;p.lean=.042;p.yaw=ang
     }else if((row===11&&(col===3||col===11))||(row===13&&(col===4||col===9))||
      (row===12&&col===6)||(row===9&&col===10)){
      p.team=4
      p.rise=.39+.057*sin(p.phase);p.lean=.063
     }
    }
    if(swedish&&row>=9&&col>=4&&col<=11){
     p.sweden=true;p.supporter=true
     if(row===11&&(col===6||col===9)){
      // The outside hands span four seats. Keep the banner in
      // the gap between this row and the backs of the seats in front.
      p.corner=col===6?-1:1
      p.rise=.433;p.lean=.046;p.yaw=ang
      p.size=.997+.014*cos(p.phase);p.width=.97+.018*sin(p.phase)
     }else if(row===11&&(col===7||col===8)){
      // Sit back behind the cloth with both hands free.
      p.kind=col===7?4:3;p.lean=-.02;p.width=.885;p.yaw=ang
     }else if((row>=12&&sin(p.phase*3)>.04)||(row===11&&(col===4||col===11))){
      p.rise=.411+.04*sin(p.phase);p.lean=.067
     }
    }
    // A visiting party occupies a block opposite the TV stand.
    // Reserve separated poles to allow room for the wider cloth.
    if(visiting&&row>=5&&col>0&&col<14){
     p.team=(col+2*row)%5===1?3:undefined
     const stand=row>=10&&sin(p.phase*4.25)>(p.team===3?-.82:.08)
     if(stand){p.rise=.419+.047*sin(p.phase*2);p.lean=.046+.086*cos(p.phase)}
    }
    if(visiting&&row>8&&col>=4&&col<=10&&cos(p.phase)>.05){
     p.supporter=true
    }
   })
   let y=1.59+tierRows*.386
   for(let X of [x-5.15,x+5.15]){
    rod(st,metal,V(X,2.53,-3.65),V(X,y+.96,-3.65-tierRows*.84),.033)
    for(let j=0;j<tierRows;j+=3)rod(st,metal,V(X,1.53+j*.386,-3.65-j*.84),V(X,2.53+j*.386,-3.65-j*.84),.032)
   }
   if(roof){
    box(st,0xeee9d9,x,y+3.68,-10,10.51,.28,13).rotation.x=-.066
    box(st,0xf7f4eb,x,y+4.07,-3.61,10.52,.48,.22)
    for(const offset of [-2.9,-5.1,-7.4,-9.7,-12,-14.4])
     box(st,0x868680,x,y+3.373+.066*(offset+10),offset,10.49,.117,.089)
    box(st,0x354758,x,y+3.67,-3.63,10.48,.113,.147)
    if(!dress)eaves(st,x,y,b===2,b===nBay-3)
    for(let X of [x-(dress?5:5.25),x]){
     box(st,metal,X,y+3.1,-14,.439,.194,.585)
     for(let j=0;j<6;j++){
      const t=j/6,z=-14+10.28*t
      rod(st,white,V(X,y+2.3+1.64*t,z),V(X,y+3.39+.608*(t+1/6),z+1.71),.049)
     }
     if(dress)rod(st,white,V(X,1,-14),V(X,y+3.43,-14),.18)
     rod(st,metal,V(X,y+2.3,-14),V(X,y+3.94,-3.72),.11)
     rod(st,metal,V(X,y+3.39,-14),V(X,y+3.998,-3.72),.11)
    }
   }
  }
 }
 const outdoor=!['hall','glass'].includes(stop.scene)
 const mastX=W+5,mastZ=L-3
 const weather=dress?courtFlags(sc,c,performanceMode,posts):boundary
 if(dress)judgesBoxes(structure,performanceMode)
 glazing(sc,structure,c.night,stop.scene==='hall'||stop.scene==='glass','Broadcast windows')
 bake(structure,true,32)
 switchOn(sc,c.night)
 let indirect:T.Data3DTexture|undefined
 structure.userData.gallerySeats=true
 {
  const roots=dress?[structure]:[structure,architecture(sc,c.circuit?.site??0,c.night,c.g[0].p[0])]
  const {cover}=galleryShade(roots,sun,illumination(c).soft,c.night,performanceMode)
  if(cinematic&&!c.night&&sun.y>0&&stop.scene!=='hall')sc.userData.airlight=airlight(illumination(c),cover,crowns??(dress?orchard():garden(c.circuit?.site??0)),c.circuit?.hour==='evening')
  if(cinematic&&c.night&&outdoor)sc.userData.airlight=floodAir(mastX,mastZ,z0)
  if(cinematic&&stop.scene==='hall')sc.userData.airlight=bridgeAir()
  indirect=galleryBounce(roots,{...illumination(c),site:c.circuit?.site??0,sand:dress||!!c.circuit?.sand,night:c.night,low:performanceMode,cover},
   cinematic?(dress?(x,z)=>1-.57*cover(x,0,z):arenaLight(c.circuit?.site??0,c.night)):undefined).indirect
  if(athensDay||dress){
   // The canopy shadow reaches the seats before it reaches eye level.
   // Sample on both sides of a spectator so that a slender support
   // casts a partial shadow. Use the same light for both crowd meshes.
   const tint=new T.Color()
   for(const seat of [seats,backs])for(const a of seat){
    const shade=cover(a[0],a[1]+a[4]*.37,a[2])
    tint.setHex(a[6]).multiplyScalar(1-.64*shade)
    tint.r*=1-.16*shade;tint.b*=1+.13*shade
    a[6]=tint.getHex()
   }
   for(const bay of bays)for(const p of bay.people){
    const y=p.y+(.88+(p.rise??0))*p.size
    const shade=.4*cover(p.x,y+.33,p.z)+.3*cover(p.x,y,p.z-.17)+.3*cover(p.x,y,p.z+.17)
    p.shade*=1.09-.68*shade
   }
  }
 }
 const balconies=!dress&&stop.scene==='hall'?hosts():[]
 terraces(bays,guests,balconies)
 if(!dress)photographers()
 const flags=handFlags(sc,bays,c)
 const seating=(s:Float32Array)=>{flags?.(s);for(const track of broadcasts)track(s)}
 // One moulded shell per place, standing on the tread.
 cells(sc,chair(performanceMode),seats.map(([x,y,z,,,,paint,angle])=>[x,y-.211,z,1,1,1,paint,angle]).concat(chairs),34)
 const tower=group(sc)
 const optics=outdoor&&!c.night&&!sc.userData.dusk?{
  root:group(sc),dish:coldDish(performanceMode),
  silver:new T.MeshStandardMaterial({vertexColors:true,metalness:.68,roughness:.32})
 }:undefined
 if(outdoor)for(let side of [-1,1])for(let end of [-1,1]){
  const x=side*mastX,z=z0+end*mastZ
  if(optics)daylightBank(tower,optics.root,optics.dish,optics.silver,x,z,z0,performanceMode)
  else{
   rod(tower,metal,V(x,0,z),V(x,19.31,z),.295,.154)
   // Late classes start with the lamps already warming up.
   lightBank(sc,tower,x,z,c.night?1:.34)
  }
 }
 if(optics){
  bake(optics.root)
  optics.root.name='Daylight reflectors'
  optics.root.children[0].castShadow=false
 }
 tower.userData.courtCaster=dress
 bake(tower,true)
 // The jumping surface and moving subjects share the precomputed
 // daylight footprint, including beyond the rider's shadow camera.
 if(!c.night)for(const o of tower.children)o.castShadow=false
 const spot=dress?undefined:stop.screen,high=typeof spot==='object'?spot:undefined
 const score=group(sc,relay?scoreOffset:high?.x??(spot as number|undefined)??0,high?.y??0,high?.z??z0-L-4)
 score.userData.courtCaster=dress
 if(relay)housing(score)
 else cabinet(score,0x1c292d,0,6,.315,16.9,6.1,.63,.257)
 bake(score)
 if(!relay)box(score,navy,0,9,0,17,.28,1.78)
 if(!high)for(let side of [-1,1])box(score,metal,side*6.29,2,0,.45,5,.45)
 if(relay)return {indirect,seating,weather,board:results(score,c),relay}
 const {mat:board,draw:drawBoard,tune}=ledWall(c)
 tune(plane(score,board,16.45,5.61,0,6,.325))
 const displays=sc.getObjectByName('Ringside rooms')?.userData.displays
 if(displays)monitors(sc,displays,c,performanceMode,board)
 return {indirect,seating,weather,board:drawBoard,relay}
}
export function obstacle(sc:T.Scene,c:Course,g:Gate,i:number,low=false,skin?:Skins,enamel?:T.Material){
 const [x,v]=g.p,local=group(sc,x,field(c,x,-v),-v),p=group(local)
 local.userData.fence=true
 local.rotation.y=-Math.atan2(...g.d)
 const w=g.w*.5,h=g.h,k=g.k,style=g.style,ink=c.circuit?.site&&style%3===1?stops[c.circuit.site].trim:[navy,blue,0x2b80bc,0xae4528,0x406247,0x167b85,0x8e2635][style]
 const design=wingStyle(c,g)
 const fan=design==='anthemion'
 const trim=fan?ochre:design==='pergola'?walnut:design==='island'?lagoon:design==='caique'?gunwale:design==='courtyard'?ultramarine:design==='pegasus'?0x183747:design==='ionic'?0xf09829:design==='lattice'?0xe7dabc:design&&c.circuit?.site?stops[c.circuit.site].trim:ink
 const parts:T.Group[]=[]
 for(let side of [-1,1]){
  let x=(w+.14)*side,y=design==='aqueduct'?h+.095:k?Math.max(1.55,h+.44):2.08
  if(k!==2&&(c.mode!==2||!k))rod(p,white,V(x,0,0),V(x,y+.29,0),.032)
  if(c.mode!==2){if(k<3)for(const z of k===2?[.02,-g.l]:[0])hoistFlag(p,k===2?side*(w+.17):x,k===2?1.93:y+.282,z,side)}
  else if(!k)marker(p,x,y,side)
  else if(k<3){
   let flag=new T.BufferGeometry(),f=side===1?.405:.335
   const pts=[0,0,0,side*f,0,0,side*f,-.224,0,0,-.224,0]
   if(side>0)pts[4]=-.112
   flag.setAttribute('position',new T.Float32BufferAttribute(pts,3));flag.setIndex(side>0?[0,3,1]:[0,1,3,1,2,3])
   flag.computeVertexNormals()
   // Slim posts stand at all four corners of an open water.
   for(const z of k===2?[.02,-g.l]:[0])mesh(p,flag,side<0?white:red,k===2?side*(w+.17):x,k===2?1.93:y+.276,z).castShadow=true
  }
  if(!k){
   timePost(local,p,x,side,!!g.num,c.circuit?stops[c.circuit.site].trim:navy)
   continue
  }
  if(k!==1){
   if(c.mode===2){
    const h0=field(c,g.p[0]+x*g.d[1],-v+x*g.d[0])-local.position.y,at=(y:number)=>V(x,h0*Math.max(0,1-y)+y,0)
    // A plastic pole clipped to a driven stake, ringed for the longer way round.
    rod(p,0x5b5148,at(-.12),at(.62),.034,.032,8);rod(p,white,at(.42),at(1.98),.021,.021,10)
    rod(p,0x23262a,at(.44),at(.48),.039,.039,10);rod(p,0x23262a,at(.55),at(.59),.039,.039,10)
    rod(p,side>0?red:white,at(1.36),at(1.52),.024,.024,10);if(g.alt)rod(p,0x15181b,at(1.2),at(1.30),.024,.024,10)
    if(side>0){
     const u=x+.34,ground=field(c,g.p[0]+u*g.d[1],-v+u*g.d[0])-local.position.y,centre=ground+.60
     box(p,0x6a5a48,u,ground+.26,.105,.055,.72,.045)
     box(p,g.alt?0x14181c:navy,u,centre,.135,.47,.47,.018)
     plaque(local,label(g).replace(' • wide',' +'),u,centre,.151,.43)
    }
    continue
   }
   if(side>0){
    const u=side*(w+.62)
    if(c.circuit?.site){plaque(local,label(g),u,.28,.85,.52);box(p,navy,u,.28,.815,.654,.559,.058)}
    else numberBlock(local,label(g),u,1.02)
   }
   continue
  }
  const X=x+.365*side
  const foot=design==='span'?0x467624:design==='aqueduct'?0x64746b:design==='meander'?meanderColour(side):trim
  if(design)decorateWing(local,p,c,g,side,y,low)
  else if(style===3||style===5)huntGate(p,side,w,y,ink,low)
  else{
   wingBoard(p,'post',white,X+.307*side,y*.432,0,.104,y*.86,.106)
   wingBoard(p,'shoe',ink,X+.307*side,.069,0,.193,.138,.77)
   if(style===0){
    relief(local,X,low)
   }else if(style===2||style===6){
    for(let j=-2;j<3;j++)rod(p,white,V(X+.104*j,.14,0),V(X+.104*j,y*.83,0),.056,.05,8)
    for(let j of [.175,y*.8,y*.861])box(p,ink,X,j,0,.7,.095,.208)
   }else if(style===4){
    laurel(p,X-.019*side,side,y,ink,low)
   }
  }
  for(let j=0;j<(g.l?2:1);j++){
   let z=-j*g.l,level=h-(g.l&&!j?.11:0)
   const span=design==='span',top=j&&span?level+.14:y
   const paint=fan?ochre:design==='pergola'?walnut:design==='aqueduct'?0xa6b5a3:!j&&design==='meander'?foot:white
   standard(p,side,w,z,top,level,paint,foot,!j||span,design!=='aqueduct',low)
   if(design==='aqueduct')box(p,metal,side*(w+.039),level-.075,z,.155,.048,.18)
  }
  if(!design)pot(p,X,.43,style)
  if(side===1&&!c.circuit?.site&&c.mode!==2)numberBlock(local,label(g),X+.36,1.133)
  else if(side===1){
   const z=design?.968:.85
   plaque(local,label(g),X+.36,.28,z,.52);box(p,navy,X+.36,.28,z-.035,.654,.559,.058)
   if(design){
    box(p,navy,X+.36,.558,z-.119,.653,.082,.227)
    box(p,blue,X+.36,.595,z-.119,.667,.025,.234)
    box(p,navy,X+.36,.038,z-.119,.665,.074,.236)
   }
  }
 }
 if(k===1){
  if(design==='aqueduct'){
   // Offset the imitation stonework towards the takeoff side. The
   // coping must slip off the cups and fall behind the entire panel.
   aqueductPanel(p,g.w,h,low)
   const rail=group(local,0,h,0)
   coping(rail,g.w+.162)
   bake(rail,true);parts.push(rail)
  }else{
   filler(p,g,design,low)
   const cream=design==='lattice',wave=(design==='athens'||design==='ionic')&&h-(g.l?.11:0)>.9
   for(let j=0;j<(g.l?2:1);j++){
    let z=-j*g.l,level=h-(g.l&&!j?.11:0)
    for(let b=0;b<3;b++){
     if(b&&(fan&&(j||b===2)||design==='courtyard'||design==='caique'))continue
     if(!j&&b===2&&(wave||cream||design==='meander'))continue
     const rail=b===0?group(local,0,level,z):p
     const height=level-b*.305,depth=z+.045*b
     for(const side of [-1,1])cup(p,side,w,height,depth,low,b)
     const layout=design==='meander'||(style===0&&c.night)?-1:style+(c.circuit?.site??0)
     // The loose pole is already a single coloured mesh. Keep its UVs
     // outside the static wing batch so the wear follows the fall.
     const finish=b?undefined:enamel??railFinish()
     pole(rail,g.w+.162,b?height:0,b?depth:0,layout,low,a=>
      fan?(a%2?0xffdb86:ochre):design==='pergola'?(Math.abs(a-4)===2?0xffebbb:a%2?0xa46439:walnut):design==='island'?(a%2?0x9fdcf3:0x3b8ac5):design==='caique'?white:design==='ionic'?(Math.abs(a-4)===3?0x164898:0xf38c23):design==='courtyard'?ultramarine:design==='span'?(a===4||Math.abs(a-4)===3?white:0xcd251e):design==='pegasus'?(a%2?0xe5a83b:0xffda75):design==='meander'?(a===4?white:meanderColour(a-4)):a%2||(!b&&style===0&&c.night)?white:trim,finish,(.381966*i+.5437*j)%1)
     if(b===0)parts.push(rail)
    }
   }
  }
  // The rear edge of the sill clears the lowest fixed rail.
  if(!design&&(style===4||style===3))groundLine(p,g.w,ink,low)
 }
 let wind:ReturnType<typeof shimmer>|undefined
 let pool:ReturnType<typeof surface>|undefined,ford:T.MeshStandardMaterial|undefined
 if(k===2||water(g,c)){
  const still=k===2?undefined:pondWater(),pool_=k===2?poolWater([g.w/2,g.l/2]):undefined
  const l=still?14:g.l,width=g.w+(still?6:0)
  const water_=still??pool_!
  const pond=mesh(local,new T.PlaneGeometry(width,l,k===2?(low?32:60):low?32:52,k===2?(low?24:46):low?46:72),water_.material)
  pond.geometry.rotateX(-pi/2);pond.position.z=-l*.5;pond.castShadow=false
  const pos=pond.geometry.getAttribute('position'),shades:number[]=[]
  for(let j=0;j<pos.count;j++){
   let a=pos.getX(j),b=pos.getZ(j)-l*.5
   const u=Math.abs(a)/(width/2),vEdge=Math.abs(b+l*.5)/(l*.5)
   if(still){
    a*=1+.042*sin(1.3*b)+.028*sin(2.9*b)+.019*cos(b*4.86)
    b+=vEdge*(.21*sin(a*1.15)+.091*cos(a*3.7))
    pos.setX(j,a);pos.setZ(j,b+l*.5)
   }
   // The pond keeps its depth in the last channel, the pool its foam.
   shades.push(1,1,1,still?.99-.79*clip((Math.max(u,vEdge)-.77)*4):0)
   pos.setY(j,still?.068+field(c,x+a*g.d[1]-b*g.d[0],-v+a*g.d[0]+b*g.d[1])-local.position.y:.052)
  }
  pond.geometry.setAttribute('color',new T.Float32BufferAttribute(shades,4))
  pond.geometry.computeVertexNormals()
  if(still){
   pond.renderOrder=2
   shore(local,g,low,skin??=skins())
   pond.name='Crossing '+g.num
   pond.userData.crossing=true
   const swell=shimmer(pond.geometry)
   wind=tick=>{swell(tick);still.set(tick)}
   ford=still.material
  }else{
   pond.name='Open water'
   pool=surface(pond.geometry as T.PlaneGeometry,g)
   wind=tick=>water_.set(tick)
   poolside(local,p,c,g)
  }
 }
 const cloth=k>=3?countryJump(local,g,low,skin??=skins()):undefined
 const sockets=k===1?sortSockets(p):0
 bake(p,true)
 let range:ReturnType<typeof socketRange>|undefined
 if(k===1)for(const o of p.children)if(o instanceof T.Mesh){
  fenceDepth(o.geometry)
  if(sockets)range=socketRange(o.geometry,sockets)
 }
 for(const rail of parts)rail.userData.jumpingPole=true
 const drops=parts.map((_,j)=>fall(g,j))
 return {local,parts,pool,ford,range,update:(s:Float32Array,cam=0,rails?:Rails)=>{
  pool?.draw(s[0])
  wind?.(s[0])
  cloth?.(s[0])
  const tick=s[64+i]
  parts.forEach((rail,j)=>{
   const t=tick&&(j===0?tick<0:tick>0)?Math.max(0,(s[0]-Math.abs(tick))/120):0
   const motion=t&&rails?.get(tick)
   rail.userData.rolling=!!motion&&t<motion.duration
   if(motion){
    const {y,slide,tilt,yaw,spin}=motion.at(t)
    rail.position.set(0,y,-g.l*j-slide)
    rail.rotation.set(spin,yaw,tilt,'YZX')
   }else{
    // A standalone course inspection can supply a state without
    // a ride history. Restore all three axes on every rewind.
    const {y,slide,tilt}=polePose(drops[j],t)
    rail.position.set(0,y,-g.l*j-slide)
    rail.rotation.set(0,0,tilt*(i%2?-1:1),'YZX')
   }
  })
 }}
}
export const letters:Array<[string,number,number]>=[['A',0,0],['C',0,60]]
for(let j=0;j<5;j++){letters.push(['KVESH'[j],-10,6+12*j],['FPBRM'[j],10,6+12*j])}
function rectangle(sc:T.Scene,low:boolean){
 const p=group(sc)
 p.userData.courtCaster=true
 for(let side of [-1,1]){
  for(let j=0;j<30;j++){
   box(p,white,10.14*side,.176,-1-2*j,.093,.2,1.943)
   box(p,white,10.14*side,.076,-.127-2*j,.267,.152,.121)
  }
  for(let j=0;j<10;j++)if(j!==4&&j!==5||side<0)box(p,white,-9+2*j,.175,-30+side*30,1.943,.21,.084)
 }
 for(let [letter,x,y] of letters){
  let g=group(sc,x*1.06,0,y===0?1.75:y===60?-60.85:-y)
  g.userData.courtCaster=true
  g.rotation.y=x>0?-pi/2:x<0?pi/2:y?0:pi
  box(g,white,0,.32,0,.53,.64,.39)
  plaque(g,letter,0,.37,.198,.42)
  pot(p,x*1.06+.56,.5-y,1)
 }
 bake(p,true)
}
function inGate(sc:T.Scene,c:Course,low:boolean){
 const x=c.g[0].p[0],p=group(sc,x,0,60),building=group(p)
 const soilMat=soil(true,false);soilMat.repeat.set(1.4,4)
 const {sun,soft}=illumination(c)
 const floor=c.circuit?.site?approachSoil(sun,c.night,soft,low):new T.PlaneGeometry(6,26)
 const apron=mesh(p,floor,new T.MeshStandardMaterial({map:soilMat,vertexColors:!!floor.attributes.color}),0,-.005,13)
 apron.castShadow=false
 apron.rotation.x=-pi/2
 for(const sign of [-1,1]){
  for(let j=0;j<=7;j++){
   box(building,white,sign*2.86,.67,3*j,.17,1.34,.17)
   if(j<7)for(let k of [.53,1.11])box(building,white,sign*2.86,k,3*j+1.5,.13,.12,2.97)
  }
  box(building,navy,sign*2.835,.84,0,.27,1.68,.27)
  box(building,gold,sign*2.835,1.6,0,.28,.095,.28)
  for(let y of [.35,1.13])rod(building,metal,V(sign*2.71,y-.075,.05),V(sign*2.71,y+.075,.05),.033)
  for(let n=0;n<4;n++)pot(building,sign*(3.28+.49*n),-.52,2+n)
 }
 const gate=group(p,-2.71,0,.05)
 for(let y of [.35,.74,1.13])box(gate,white,2.71,y,0,5.42,.095,.085)
 for(let x of [.095,2.71,5.3])box(gate,navy,x,.74,0,.118,1.1,.13)
 box(gate,metal,5.3,1.08,.084,.21,.047,.06)
 attend(p,V(2.37,0,1.42),Math.PI-.5,{who:cast.steward[1],phase:2.1,stand:true})
 bake(building,true);bake(gate,true)
 return (s:Float32Array)=>{
  const t=clip((s[2]+71)/7),open=t*t*(3-2*t)
  gate.rotation.y=open*Math.PI/2
 }
}
export function venue(sc:T.Scene,c:Course,performanceMode=false,cinematic=false){
 roster.length=0;sown.length=0
 const photo=photographed(c),lit=!!photo&&!c.night
 castLight(lit)
 const enter=c.mode===0||c.mode===3?inGate(sc,c,performanceMode):()=>{}
 const {sky,updateGround,grove,court,wild,open,crowns}=landscape(sc,c,performanceMode,photo),arena=c.mode===2?undefined:stands(sc,c,performanceMode,cinematic,crowns),board=arena?.board??(()=>{})
 if(c.mode===1)rectangle(sc,performanceMode)
 const border=c.mode===0||c.mode===3?borders(sc,c):undefined
 const skin=c.mode===2?skins():undefined
 const enamel=c.mode!==1&&c.g.some(g=>g.k===1)?railFinish():undefined
 const obs=c.mode===1?[]:c.g.map((g,i)=>obstacle(sc,c,g,i,performanceMode,skin,enamel))
 if(c.mode===2)obs.forEach((o,i)=>fieldMargin(o.local,c,c.g[i]))
 corners(sc,c,performanceMode);islands(sc,c,performanceMode)
 const planted=flora(sc,performanceMode,border!=='glass'&&border!=='hall')
 const colours=jumpFlags(sc,border!=='glass'&&border!=='hall'),beds={step:(t:number)=>{planted?.step(t);colours?.step(t)},select(camera:T.PerspectiveCamera,height:number){planted?.select(camera,height);wild?.select(camera);closeTrees(sc,camera,performanceMode?0:cinematic?36:24,cinematic?26:12)}}
 const light=illumination(c)
 sc.userData.punch=c.mode===2?undefined:c.night?[.3,.012]:[.5,.03]
 // Fixed casters are already in the full court projection. The light
 // travelling with the horse still handles the moving pair.
 if(c.mode===1)for(const root of sc.children)if(root.userData.gallerySeats||root.userData.courtCaster)
  root.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=false})
 const grass=border||c.mode===1?ringSoil(sc,c,performanceMode,light.sun):undefined
 const measured=lit&&photo?lightVenue(sc,c,photo,performanceMode,cinematic):undefined
 // Separate hard summer sun from cooler diffuse light. Limit the
 // adjustment to the three open-air midday rings.
 const noon=(c.mode===0||c.mode===3)&&!c.night&&['athens','cable','harbour'].includes(stops[c.circuit?.site??0].scene)
 const indoor=stops[c.circuit?.site??0].scene==='hall'
 const main=measured?.sun??new T.DirectionalLight(indoor?0xf5f6ff:noon?0xfff0d8:light.key,indoor?1.09:c.night?2.42:light.soft?1.68:light.late?3.46:noon?4.04:2.88)
 if(!measured)sc.add(main,main.target,new T.HemisphereLight(noon?0xb9d9ff:light.fill,court?0xffdfbe:0xd4c7a6,indoor?1.35:c.night?1.21:light.soft?2.05:noon?1.22:1.47))
 const rim=new T.DirectionalLight(indoor?0xffefdb:c.night?0xfff2cf:0xfff4d6,indoor?1.04:c.night?1.61:noon?.34:.7)
 if(measured){/* The photograph supplies all of the fill. */}
 else if(indoor){
  rim.position.copy(bridgeFill())
  const side=new T.DirectionalLight(0xe5f0ff,1.31)
  side.position.copy(bridgeRim())
  sc.add(side)
 }else if(c.night)rim.position.copy(bankAxis(-1,1))
 else rim.position.set(-light.sun.x,7,-light.sun.z*.46)
 if(!measured){sc.add(rim);fieldLight(sc,c,light.sun)}
 if(c.mode===2&&!c.land&&sc.environment instanceof T.DataTexture){
  const daylight=sc.environment
  obs.forEach(({ford},i)=>{
   if(!ford)return
   const reflected=fordLight(daylight,c.g[i],fieldTrees())
   ford.envMap=reflected
   ford.addEventListener('dispose',()=>reflected.dispose())
  })
 }
 if(c.mode===2&&c.land&&measured)sc.fog=measured.fog
 open?.finish()
 sc.fog=measured?.fog??new T.FogExp2(c.mode===2?0xb4cade:noon?0xc1d4e6:light.fog,c.night?.0042:light.late?.00235:noon?.00271:.00185)
 main.castShadow=true;main.shadow.mapSize.setScalar(performanceMode?512:cinematic?3072:1536);Object.assign(main.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:.5,far:98})
 const sun=followSun(main,c.mode===1?21:31,light.sun)
 if(indoor)main.shadow.intensity=.71
 main.shadow.normalBias=.012;main.shadow.bias=-.00019
 const shoe=canvasTexture(64,64,ctx=>{let gradient=ctx.createRadialGradient(32,32,1,32,32,32);gradient.addColorStop(0,'#18100adc');gradient.addColorStop(.47,'#2e190d88');gradient.addColorStop(1,'#44291500');ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64)})
 const waves=c.mode===2?wakes():undefined
 const fragments=new T.InstancedMesh(new T.IcosahedronGeometry(.014,0),new T.MeshLambertMaterial(),360)
 fragments.count=0;fragments.frustumCulled=false;sc.add(fragments)
 let impacts:{x:number,y:number,z:number,t:number,vx:number,vy:number,vz:number}[]=[]
 const habitats=sc.children.filter((m):m is T.InstancedMesh=>m.userData.cell===true&&m instanceof T.InstancedMesh)
 const diffuse=border||court?canvasTexture(96,128,ctx=>{
  const pixels=ctx.createImageData(96,128)
  for(let y=0;y<128;y++)for(let x=0;x<96;x++){
   const fraction=barrelShade((63.5-y)*5.8/128,(x-47.5)*4.4/96)
   pixels.data[4*(96*y+x)+3]=Math.round(255*fraction)
  }
  ctx.putImageData(pixels,0,0)
 }):undefined
 const soles=border||court?[false,true].map(fore=>canvasTexture(96,112,ctx=>{
  const pixels=ctx.createImageData(96,112)
  for(let y=0;y<112;y++)for(let x=0;x<96;x++){
   const shade=soleShade(fore,(55.5-y)*soleSpan.length/112,(x-47.5)*soleSpan.width/96)
   pixels.data[4*(96*y+x)+3]=Math.round(255*shade)
  }
  ctx.putImageData(pixels,0,0)
 })):undefined
 const marks=[0,1,2,3,4].map(i=>{
  const body=i===4,sky=body&&diffuse
  const mat=new T.MeshBasicMaterial({map:sky||soles?.[i%2]||shoe,transparent:true,depthWrite:false})
  const o=plane(sc,mat,body?sky?4.4:2.3:soles?soleSpan.width:.321,body?sky?5.8:3.3:soles?soleSpan.length:.364,0,0,0)
  o.name=body?'Body shade':'Shoe shade '+i
  o.rotation.order='YXZ';o.rotation.x=-pi/2
  return o
 })
 const guide=c.mode===0||c.mode===3?lane(sc):undefined
 const base=arenaLight(c.circuit?.site??0,c.night)
 const turfLayer=guide&&!court?turf(sc,(x,v)=>wet(c,x,v)):undefined
 const blades=turfLayer&&grass?lawn(sc,grass.map,grass.ground,(x,z)=>wet(c,x,-z)?0:1-.55*clip(grass.wear(x,z)*1.1)-.45*(grass.torn?.(x,z)??0),turfLayer.records,performanceMode,light.sun):open?open.blades?.(light.sun):c.mode===2?meadow(sc,c,margin(c),[],performanceMode,light.sun):undefined
 const spray=c.circuit?.sand&&court?sandSpray(c.circuit.site,performanceMode):undefined
 const mow=turfLayer?clippings(grass):undefined
 if(mow)fragments.name='Loose grass'
 if(spray)fragments.name='Loose sand'
 const print=spray&&court?{
  stepAt(m:Impression){if(!wet(c,m.x,m.v)){court.stepAt(m);spray.strike(m)}},
  clear(){court.clear();spray.clear();fragments.count=0}
 }:court||turfLayer||(c.mode===2?fieldPrints(sc,c,performanceMode):undefined)
 const flung=thrown(performanceMode,c.circuit?.site??0,(x,v)=>wet(c,x,v)?{ground:'water',y:c.land?waterAt(c,x,v)!+.01:field(c,x,-v)+.062}:
  {ground:court?'sand':'turf',y:field(c,x,-v)+(c.mode===2?.045:.004)})
 sc.add(flung.mesh)
 // Every contact marks the ground and throws some of it up.
 const footing=print&&{stepAt(m:Impression){print.stepAt(m);flung.strike(m);open?.tread(m)},clear(){print.clear();flung.clear();open?.settle()}}
 const lenses=roster.filter(p=>p.stand&&cast.lens.includes(p.who??-1)),seats=roster.filter(p=>!p.stand)
 const reply=answers(sc,c,{press:lenses.map(p=>({x:p.x,y:p.y+1.52,z:p.z})),crowd:seats.filter((_,i)=>i%Math.max(1,Math.round(seats.length/260))===0).map(p=>({x:p.x,y:p.y+.95,z:p.z})),night:c.night,low:performanceMode,open:!c.night&&!['hall','glass'].includes(stops[c.circuit?.site??0].scene),light:(sc.userData.white as number|undefined)??1,late:c.circuit?.hour==='evening'})
 const people=crowd(sc,roster.splice(0),c,performanceMode,c.night||light.soft?undefined:light.sun)
 let level=0,peopleFrame=-Infinity,treeFrame=-Infinity
 function load(pressure:number){
  level=pressure
  const span=pressure>=2?11:14
  Object.assign(main.shadow.camera,{left:-span,right:span,top:span,bottom:-span})
  main.shadow.camera.updateProjectionMatrix()
  peopleFrame=treeFrame=-Infinity
 }
 const pools=obs.flatMap(o=>o.pool?[o.pool]:[])
  function crossed(s:Float32Array,index:number,limb:number,plane:number){
  const pool=obs[index]?.pool
  if(!pool||limb<0||limb>3)return
  // The penalty refers to a board crossing. The hoof centre can be
  // beyond the edge by the end of this tick. Project to that board.
  const g=c.g[index],f=48+4*limb
  const x=s[1]+sin(s[3])*s[f]+cos(s[3])*s[f+2]-g.p[0]
  const v=s[2]+cos(s[3])*s[f]-sin(s[3])*s[f+2]-g.p[1]
  const u=clip(x*g.d[1]-v*g.d[0],.1-g.w/2,g.w/2-.1)
  const b=plane?g.l-.09:.09
  const px=g.p[0]+u*g.d[1]+b*g.d[0],pv=g.p[1]-u*g.d[0]+b*g.d[1]
  pool.add(px,pv,s[0])
  flung.splash(px,pv,s[3],s[0],limb,s[4])
 }
 function selectSockets(camera:T.PerspectiveCamera,height:number){
  const focal=.5*height*camera.projectionMatrix.elements[5]
  for(const o of obs)o.range?.(camera.position.distanceTo(o.local.position),focal)
 }
 return {distant:measured?.distant,key:main,indirect:arena?.indirect,beds,selectSockets,crossed,load,board,relay:arena?.relay,guide,court,turfLayer,footing,blades,clear:()=>{load(0);blades?.clear();footing?.clear();guide?.();impacts=[];fragments.count=0;waves?.clear();pools.forEach(p=>p.clear())},step:(x:number,v:number,dir:number,tick:number,limb:number,speed=3.3,mark?:Impression)=>{
  if(wet(c,x,v)){
   flung.strike(mark||{x,v,dir,tick,limb,speed})
   waves?.add(x,-v,dir,tick,speed);pools.forEach(p=>p.add(x,v,tick));return
  }
  const r=rand(tick*13+limb)
  for(let i=0;i<(spray||mow?0:court?6:4);i++){
   const amp=.76
   impacts.push({x,y:field(c,x,-v)+(c.mode===2?.066:.02),z:-v,t:tick,vx:(r()-.5)*amp-sin(dir)*r(),vy:.55+1.52*r()*amp,vz:(r()-.5)*amp+cos(dir)*r()})
  }
  footing?.stepAt(mark||{x,v,dir,tick,limb,speed})
 },update:(s:Float32Array,cam=0,touchdown=Infinity,shoes?:number[],rails?:Rails)=>{
  beds.step(s[0]);turfLayer?.update(s)
  enter(s);updateGround(s);waves?.update(s[0])
  people(s,touchdown);reply(s,touchdown)
  if(!level||s[0]<peopleFrame||s[0]-peopleFrame>=6){
   arena?.seating(s);arena?.weather?.(s[0]);peopleFrame=s[0]
  }
  if(level<2||s[0]<treeFrame||s[0]-treeFrame>=8){
   grove?.(s);treeFrame=s[0]
  }
  const x=s[1],z=-s[2]
  let n=0
  flung.draw(s[0])
  impacts=impacts.filter(o=>{
   let t=(s[0]-o.t)/120,h=o.vy*t-4.905*t*t
   if(h<0||n>=360||t<0)return false
   fragments.setMatrixAt(n,new T.Matrix4().makeRotationZ(11*t).scale(court?V(.37,.48,.35):V(.33,1.03,.61)).setPosition(o.x+o.vx*t,o.y+h,o.z+o.vz*t))
   fragments.setColorAt(n++,new T.Color(court?0xe8cca6:0x829052));return true
  })
  if(mow&&turfLayer)n=mow(fragments,turfLayer.records,s[0],n)
  if(spray)n=spray.draw(fragments,s[0],n)
  fragments.count=n;if(n){fragments.instanceMatrix.needsUpdate=true;fragments.instanceColor!.needsUpdate=true}
  if(c.mode===2){
   const reach=4*s[4],aheadX=x+sin(s[3])*reach,aheadZ=z-cos(s[3])*reach
   for(let m of habitats){
    const a=m.boundingSphere!,r=a.radius+(performanceMode?128:212)
    m.visible=Math.hypot(x-a.center.x,z-a.center.z)<r||Math.hypot(aheadX-a.center.x,aheadZ-a.center.z)<r
   }
  }
  sky.position.set(x,0,z);const dx=sin(s[3]),dz=cos(s[3])
  sun(x+dx*5,s[33],z-dz*5)
  obs.forEach(o=>{o.local.visible=c.mode!==2||Math.hypot(x-o.local.position.x,z-o.local.position.z)<235;if(o.local.visible)o.update(s,cam,rails)})
  marks.forEach((o,i)=>{
   let a=i===4?0:s[48+i*4],b=i===4?0:s[50+i*4],u=x+dx*a+dz*b,v=z-dz*a+dx*b
   const height=field(c,u,v)
   o.position.set(u,height+(c.mode===2?.062:.006),v)
   o.rotation.y=-s[3]
   let opacity=i===4?.27*(1-clip(s[17]/.65))**2:contactShade(s[33]+s[49+i*4]-height)
   if(i<4&&soles){
    const light=soleLight(i%2===1,s[33]+s[49+i*4]-height,s[51+i*4])
    const yaw=-s[3]+(shoes?.[i]??0)
    o.rotation.y=yaw
    o.position.set(u-sin(yaw)*light.offset,height+(court?.014:.006),v-cos(yaw)*light.offset)
    o.scale.set(light.across,light.along,1)
    opacity=light.opacity
   }
   if(i===4&&diffuse){
    const incident=(base(x,z)+base(x+.78*dx,z-.78*dz)+base(x-.78*dx,z+.78*dz))/3
    const light=barrelLight(s[16],incident)
    o.scale.set(light.scale,light.scale,1)
    if(court)o.position.y=.014
    opacity=light.opacity
   }
   ;(o.material as T.MeshBasicMaterial).opacity=opacity
   o.visible=opacity>0
  })
 }}
}
