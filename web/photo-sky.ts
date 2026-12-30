// Photographed skies and the light they supply. Each plate holds the
// upper hemisphere of a high dynamic range panorama, turned so the sun
// sits in the first column. The solar disc has been removed from the
// plate because the scene has its own shadowed sun. A plate delivers
// unit irradiance on level ground, so one number sets the skylight.
import * as T from 'three'
import type {Course} from '../content/courses'
import {stops} from '../content/circuit'
import {floorOf} from '../content/small'
import {surveyed} from '../content/grounds'
import {clip} from './mesh'
import {decoded,onEvict,smaller} from './view/textures'
import {coming,squeeze,squeezes} from './view/squeeze'
import skies from '../content/skies.json'
import {biomes} from './wild-lands'
import {moodFor} from './light/moods'
import {spotFor} from './light/places'
import {driftShader} from './light/drift'
import {skyKind,closed,weatherLight,weatherPlate,weatherTurn} from './light/skies'

const {PI,sin,cos,atan2,sqrt,min,max,floor,abs}=Math
export const plateWidth=4096,plateHeight=1024
// Elevation of the sun in each source photograph, in degrees.
const newer=skies as unknown as Record<string,{elevation:number,rig:Rig}>
const photographed:Record<number,number>={0:53.1,1:47.9,2:28.3,3:23.1,4:12.9,5:43,6:42.9,7:12.2,9:16.3,10:37.9,11:36,12:47.9}
for(const [id,s] of Object.entries(newer))photographed[+id]=s.elevation

// Irradiance of the sun on a surface facing it, colour of that light,
// irradiance of the sky on level ground and the exposure of the camera.
// Clear skies keep the measured ratio of about five to one. pale: share of its
// colour that the light of the sky loses on the way to the ground, below zero nothing, as in the
// last minutes of sun, when the shade is as blue as the sky. relief: how much of
// the shape of its clouds the picture shows, 1 as the plate has it. A plate of a closed
// sky is softer than a photograph of one, and thin cloud round the sun is so bright that
// half of the picture would be white: there it is less than 1. white: how light the brightest cloud may be, .38 as light as
// a white rail in the sun. Photographs exposed for the shade of a stand have their summer clouds at .7 to .9.
// `dusk`: the sun is down and what `sun` says comes from the masts. It lies on the ring and the stands; the country behind them has the sky alone.
export type Rig={dusk?:boolean,sun:number,tint:[number,number,number],sky:number,exposure:number,haze:number,disc:boolean,polar?:number,mist?:number,filter?:number,pale?:number,relief?:number,white?:number,
 // How light the brightest cloud may come out, in times of what brightest() allows. A day of thin high cloud is a light sky.
 glare?:number,
 // How much paler the open sky gets towards the sun: 1 is a warm evening with some dust in the air. Off where nothing is said.
 aureole?:number,
 // The sky round a sun that is about to set, in times of the plate's red, green and blue, and how many degrees from the sun that ends.
 west?:readonly [number,number,number,number],
 // How light open blue comes out in the picture, 0 to 255 of its blue. See skyLevel.
 blue?:number,
 // With `blue`: how much of its colour the open sky has lost to thin haze, 0 to 1. Over a big town in summer it is half.
 // Below 0 the blue is deeper than the plate has it, as behind a filter or in dry northern air.
 milk?:number,
 // What a filter takes out of clear blue air, where the usual one leaves it greener than the photographs of the place.
 lens?:readonly [number,number,number],
 // The colour of the air just over the horizon, where a photograph of the place shows it bluer than clean mountain air.
 brim?:[number,number,number],
 // Clear air is darkest and bluest at a right angle to the sun and high up, pale at the horizon and round the point opposite the sun. How much of
 // that is put back, 1 as a photograph of a clear August evening over Tokyo has it. A plate that was levelled by `even` has lost it.
 deep?:number,
 // With `deep`: how much paler moist air is than the plate, least at a right angle to the sun and most across from it.
 dew?:number,
 // With `deep`: how light the last degrees over the land are. Dry air there is nearly white, never mauve.
 dust?:number,
 // With `deep`: a clean evening sky away from the sun as two photographs of the course walk at Baji Koen have it, pale blue green over the roofs and
 // blue above, and never mauve. How light, 1 as there.
 east?:number,
 // The colour of a hazy sky as photographs of the place have it, at a lightness of one: overhead, near the ground.
 // With a third number clouds that are white in the picture stay so.
 wash?:readonly [readonly [number,number,number],readonly [number,number,number],number?],
 // The least green for each blue in a sky with `deep`, .585 as elsewhere. Dry air over a desert goes lower.
 teal?:number,
 // A cloudless sky a quarter of an hour after sunset, as the pictures of the championship of 2012 at Markopoulo have it: brick and peach over the hills,
 // grey rose above, then blue; across from it the shadow of the earth. `at`: where the sun went down, right of straight ahead.
 ember?:{readonly at:number,readonly light:number,readonly cloud?:number,/* How far the rose of the dusk is taken back to a grey blue, away from the sunset most. */readonly pale?:number},
 // How much of the haze over the horizon is taken out of the plate, 0 to 1. Plates are made on hot days in the plain, and their lowest fifteen degrees,
 // all that a rider sees over the trees, were one mauve veil. In photographs of shows clouds are white down to the woods and the air between them is pale blue.
 clear?:number,
 // Times the light of that pale blue just over the woods, where a lens with a filter shows it darker than bright haze.
 rim?:number,
 // How much of the way from its darkest to its lightest blue is taken away, 0 to 1. A plate has ten times as much light round the sun as
 // opposite it, and with the sun in the back a midday sky came out navy. Photographs of one show from all sides differ by three.
 even?:number,
 // How much of what `even` adds across from the sun is kept off the clouds, 0 to 1. With all of it they were white from edge to edge there, and flat
 // as if cut out; without it they have their grey bellies and their heaps on every side.
 forms?:number,
 // The same for the light all round alone, `even` where it is left out. A sky with thin cloud wants little of the first, or its blue is one flat
 // colour with cut edges, and all of the second.
 round?:number,
 // How light the middle of its clouds lies against the open blue beside it: 1.3 to 1.6 times in photographs of a fair day.
 // as pale as in a photograph lifted every cloud above white, and with nothing left of its grey belly it looked cut out of paper.
 body?:number,
 // With `body`: how light the feet of its clouds are at least, against that middle. .5 to .75 in five photographs of one summer day in Tokyo.
 foot?:number,
 // Small clouds beside the sun have grey middles and never black ones: how much of what they are darker than the blue beside them is taken
 // away, 0 to 1. Their own form stays, for the darkest is lifted most.
 lift?:number,
 // Woods stand on the hills all round, 0 to 1: their outline is one of trees, and by day they are a greyed green and never navy.
 wooded?:number,
 // White air with a low sun in it behind the stands, on a summer evening. See light/air.ts.
 milky?:boolean,
  // The air over a lit stadium at night: what it adds in front of the photographed sky, and with it the stars are gone.
  air?:readonly [number,number,number]}
const noon=[1.05,1,.9] as [number,number,number]
const rigs:Record<number,Rig>={
 0:{sun:5.4,tint:[1.06,1,.89],sky:1.02,exposure:1.37,haze:.0021,disc:true},
 1:{sun:5.1,tint:noon,sky:1.2,exposure:1.33,haze:.0021,disc:true},
 2:{sun:5,tint:[1.12,1,.76],sky:.86,exposure:1.63,haze:.0019,disc:true},
 3:{sun:.72,tint:[1.02,1,.97],sky:3,exposure:1.70,haze:.0032,disc:false},
 4:{sun:4.7,tint:[1.22,1,.62],sky:.86,exposure:1.82,haze:.0027,disc:true},
 5:{sun:3.9,tint:[1.04,1,.92],sky:1.3,exposure:1.41,haze:.0019,disc:false},
 6:{sun:5.4,tint:[1.06,1,.88],sky:1.05,exposure:1.19,haze:.0021,disc:true},
 7:{sun:0,tint:noon,sky:.2,exposure:1.41,haze:.0036,disc:false},
 8:{sun:0,tint:noon,sky:.1,exposure:1.41,haze:.0019,disc:false},
 9:{sun:4.5,tint:[1.16,1,.72],sky:.98,exposure:1.41,haze:.0025,disc:true},
 10:{sun:5,tint:[1.08,1,.84],sky:1.1,exposure:1.19,haze:.0023,disc:true},
 11:{sun:0,tint:noon,sky:.052,exposure:1.41,haze:.0042,disc:false},
 12:{sun:5.5,tint:[1.05,1,.92],sky:1.12,exposure:1.66,haze:.0019,disc:true}
}
for(const [id,s] of Object.entries(newer))rigs[+id]=s.rig
// Three golden skies: clear with a band of smoke, broken cloud, and high wisps.
export const dusk=(site:number)=>site===4?28:27+(site+2)%3
export function plateFor(c:Course){
 const weather=weatherPlate(c)
 if(weather!==undefined)return weather
 const spot=spotFor(c)
 if(spot)return spot.plate
 const site=c.circuit?.site??0
 if(c.land)return biomes[c.land].plate
 return c.mode===2?12:c.mode===1?0:c.circuit?.floodlights?11:c.circuit?.hour==='evening'?dusk(site):stops[site].sky??site
}
export function rigFor(c:Course):Rig{
 const rig=weatherLight(c,clearRig(c),rigs),mood=moodFor(c),polar=rig.polar??0
 // Over an open ring by day the sky is as light as in photographs of the place.
 if(mood?.blue&&!closed(skyKind(c)))return {...rig,blue:mood.blue,relief:rig.relief??(cloudless.has(plateFor(c))?1:.6),glare:rig.glare??2,clear:rig.clear??.85}
 // A clear blue sky is dark enough behind its polarizing filter.
 const filter=mood?1-(1-mood.sky)*(1-.75*polar):1
 return filter===1?rig:{...rig,filter}
}
function clearRig(c:Course):Rig{
 if(c.land){const b=biomes[c.land];return {...rigs[b.plate],...b.rig,haze:b.haze}}
 const spot=spotFor({...c,conditions:undefined})
 if(spot)return {...rigs[spot.plate],...spot.rig}
 let rig=rigs[plateFor({...c,conditions:undefined})]
 const murk=(stops[c.circuit?.site??0].murk??1)*(c.circuit?.hour==='evening'?1.2:1)
 // A sun that stands low is warmer, and the shade under it bluer and deeper.
 const day=(c.circuit?.site??0)>9&&!c.night&&c.circuit?.hour!=='evening'&&c.mode!==2,low=day?clip((.60-surveyed(stops[c.circuit!.site].place!).sun[1])/.14,0,1):0
 if(low)rig={...rig,sun:max(rig.sun,4.9)*(1+.14*low),sky:min(rig.sky,1.15)*(1-.14*low),tint:rig.tint.map((v,i)=>v+(([1.15,1,.72][i]-v)*.8*low)) as Rig['tint']}
 // The survey of a newer venue is true to scale, and so is its air.
 return stops[c.circuit?.site??0].murk&&c.mode!==1&&c.mode!==2?{...rig,haze:.00022*murk,polar:c.night||c.circuit?.hour==='evening'?0:[1,2,12,14,25,26].includes(plateFor({...c,conditions:undefined}))?.08:1}:rig
}

const plates=new Map<number,HTMLImageElement>(),loadingPlates=new Map<number,Promise<void>>()
const skyTextures=new Set<T.Texture>()
const maxVenuePlates=3,maxFines=2,maxSunless=2
let pending:Promise<void>|undefined
// A hall travels nowhere (web/travel.ts), so nobody fetches the grey skies for it later.
const grey=[30,31]
export const atStart=(id:number)=>id<13||grey.includes(id)
function dropImage(img:Plate['image']){
 const t=shown.get(img)
 if(t){skyTextures.delete(t);shown.delete(img);t.dispose()}
 if(sampler?.image===img)sampler=undefined
}
function prunePlates(keepId?:number){
 let extra=0;for(const id of plates.keys())if(!atStart(id))extra++
 if(extra<=maxVenuePlates)return
 for(const [id,img] of [...plates]){
  if(extra<=maxVenuePlates)break
  if(atStart(id)||id===keepId)continue
  plates.delete(id);dropImage(img);extra--
 }
}
export function loadPlates(){
 if(typeof Image==='undefined')return Promise.resolve()
 return pending??=Promise.all(Object.keys(photographed).filter(id=>atStart(+id)).map(id=>loadPlate(+id))).then(()=>{})
}
export const plateReady=(id:number)=>plates.has(id)||typeof Image==='undefined'
export function loadPlate(id:number){
 if(typeof Image==='undefined')return Promise.resolve()
 const had=plates.get(id)
 if(had){plates.delete(id);plates.set(id,had);return Promise.resolve()}
 const inFlight=loadingPlates.get(id);if(inFlight)return inFlight
 const p=new Promise<void>(done=>{
  const img=new Image()
  img.onload=()=>{if(img.naturalWidth===plateWidth&&img.naturalHeight===plateHeight){plates.delete(+id);plates.set(+id,img);prunePlates(+id)}done()}
  img.onerror=()=>done()
  img.src='./sky/'+id+'.webp'
 }).finally(()=>{loadingPlates.delete(id)})
 loadingPlates.set(id,p);return p
}

// The lowest third of some skies once more, twice as sharp (tools/assets/places/fine.py). A plate has eleven columns to a
// degree and a lens of 40 degrees asks for forty, so a bank of cumulus over the trees was a smear. For the dome only: light
// and reflections come from the plate. A minus is a mirrored one, like in skies.json.
const fineOf:Record<number,string>={1:'kloofendal_48d_partly_cloudy',12:'kloofendal_48d_partly_cloudy',14:'-kloofendal_48d_partly_cloudy',5:'sunflowers',18:'-sunflowers',13:'kloppenheim_03',22:'farm_field',44:'kloppenheim_05',10:'kloofendal_38d_partly_cloudy',19:'-kloofendal_38d_partly_cloudy',45:'rosendal_plains_2',46:'clarens_midday',47:'pansy_shell_bank',52:'autumn_field_high_cloud',49:'hay_bales',51:'horn-koppe_spring',63:'ingwe_beach_sunny',66:'fouriesburg_mountain_midday',67:'quarry_02',69:'golden_gate_hills',62:'belfast_sunset',32:'industrial_sunset',38:'industrial_sunset_02',15:'autumn_field',4:'table_mountain_1',39:'table_mountain_2',9:'evening_road_01',41:'kloppenheim_06',42:'wasteland_clouds',71:'fransmanshoek_hill',72:'rosendal_plains_1'}
const fineTop=33.75/90,fines=new Map<string,Promise<HTMLImageElement|undefined>>()
export function loadFine(id:number){
 const name=fineOf[id]?.replace(/^-/,'');if(!name||typeof Image==='undefined')return Promise.resolve(undefined)
 const had=fines.get(name)
 if(had){fines.delete(name);fines.set(name,had);return had}
 while(fines.size>=maxFines)fines.delete(fines.keys().next().value!)
 const p=new Promise<HTMLImageElement|undefined>(done=>{const img=new Image();img.onload=()=>void img.decode().then(()=>done(img),()=>done(undefined));img.onerror=()=>done(undefined);img.src='./sky/fine/'+name+'.webp'})
 fines.set(name,p);return p
}
// High thin cloud is as soft as open air. Taken for air it was wiped away in one place and left standing in the next, and the sky over Rio was
// painted with a wide brush: here only one step of the packed picture counts as nothing.
const thin=new Set([49,52,71])
// The full dome of a strong machine. It opens with the plate and takes the sharp picture when that is there.
export function sharpen(mat:T.ShaderMaterial,p:Plate){
 mat.defines={...mat.defines,MILD:thin.has(p.id)?'.28':'1.'}
 if(!fineOf[p.id])return
 const blank=new T.DataTexture(new Uint8Array(4),1,1);blank.needsUpdate=true
 mat.defines={...mat.defines,FINE:''};const u=Object.assign(mat.uniforms,{fine:{value:blank as T.Texture},fineOn:{value:0},fineTurn:{value:fineOf[p.id][0]==='-'?-1:1}});let gone=false
 mat.addEventListener('dispose',()=>{gone=true;skyTextures.delete(u.fine.value);u.fine.value.dispose()})
 const fineName=fineOf[p.id].replace(/^-/,'')
 const mount=(map:T.Texture)=>{
  if(gone){map.dispose();return}
  map.colorSpace=T.NoColorSpace;map.wrapS=T.RepeatWrapping;map.wrapT=T.ClampToEdgeWrapping;map.minFilter=map.magFilter=T.LinearFilter;map.generateMipmaps=false;map.needsUpdate=true
  skyTextures.add(map);blank.dispose();u.fine.value=map;u.fineOn.value=1
 }
 void (async()=>{
  // Prefer pre-encoded KTX2 directly when no per-venue sun-removal canvas is required (avoids 25 MB WebP decode + runtime BC7 encode).
  if(p.alone===undefined){
   const packedFine=await smaller('sky/fine/'+fineName,{up:true})
   if(packedFine){
    if(packedFine.mipmaps.length>1)packedFine.mipmaps=packedFine.mipmaps.slice(0,1)
    mount(packedFine);return
   }
  }
  const img=await loadFine(p.id);if(!img||gone)return
  // A mirrored picture runs the other way round.
  if(p.alone===undefined)coming(img,'./sky/fine/'+fineName+'.webp',{levels:false})
  const map=new T.Texture(p.alone===undefined?img:withoutSun(img,'fine '+fineOf[p.id],fineOf[p.id][0]==='-'?1-p.alone:p.alone))
  mount(squeeze(map))
 })()
}

// Slide the clouds vertically so the bright part of the sky surrounds
// the sun of this venue. Schlick's bias keeps the horizon and the
// zenith fixed with a continuous slope between them. Clear air can be pulled as far as it
// takes. Clouds can not: under a sun at 74 degrees those of Mexico stood four times as high
// over the horizon as in the photograph, and the sky was a curtain of smears.
const cloudless=new Set([0,2,6,7,11,15,16,20,25,26,33,34,37,52]),pulled=1.6
export function elevationBias(id:number,sun:T.Vector3,most=pulled){
 const a=Math.asin(clip(sun.clone().normalize().y,.02,.999))/(PI/2),b=(photographed[id]??45)/90,bias=(a/b-1)/(1-a)
 return cloudless.has(id)?bias:clip(bias,1/most-1,most-1)
}

// Skies without a bright part that would have to follow the sun.
const flat=new Set([30,33,36,40])
// A lens that follows a horse across country sees the lowest twelve degrees. Where the sun of the
// photograph stands much lower than that of the land they would be drawn out to three times their
// height, to one blur: there its glow stays on the hills under the sun.
const drawn=.25
export type Plate={id:number,image:HTMLImageElement|HTMLCanvasElement,azimuth:number,bias:number,alone?:number}
// Where the clouds are turned away from the sun, the bright part of the photograph stands somewhere else in the sky, and a
// rider in Stockholm saw two suns. Over it goes the sky from `from` further round, a share of the whole circle, with soft sides.
const sunless=new Map<string,HTMLCanvasElement>()
function withoutSun(image:HTMLImageElement,id:string,from:number){
 const key=id+' '+from,was=sunless.get(key)
 if(was){sunless.delete(key);sunless.set(key,was);return was}
 while(sunless.size>=maxSunless){
  const oldKey=sunless.keys().next().value!,old=sunless.get(oldKey)!
  sunless.delete(oldKey);dropImage(old);old.width=old.height=0
 }
 const W=image.naturalWidth,H=image.naturalHeight,wide=Math.round(W*.36),all=document.createElement('canvas'),part=document.createElement('canvas')
 all.width=W;all.height=part.height=H;part.width=wide
 const a=all.getContext('2d')!,b=part.getContext('2d')!,x=Math.round(W*from-wide/2),fade=b.createLinearGradient(0,0,wide,0)
 b.drawImage(image,-x,0);for(const [t,v] of [[0,0],[.10,.10],[.20,.5],[.30,.9],[.38,1],[.62,1],[.70,.9],[.80,.5],[.90,.10],[1,0]])fade.addColorStop(t,`rgba(0,0,0,${v})`)
 b.globalCompositeOperation='destination-in';b.fillStyle=fade;b.fillRect(0,0,wide,H)
 a.drawImage(image,0,0);a.drawImage(part,-wide/2,0);a.drawImage(part,W-wide/2,0)
 part.width=part.height=0
 sunless.set(key,all);return all
}
export function plate(c:Course,sun:T.Vector3):Plate|undefined{
 const id=plateFor(c),taken=plates.get(id),other=spotFor(c)?.alone
 if(!taken)return
 plates.delete(id);plates.set(id,taken)
 const image=other===undefined?taken:withoutSun(taken,id+'',other)
 // Under lamps the light comes from the masts. A row that says where the sun went down has the bright part of its sky there.
 const down=spotFor(c)?.glow?.map(v=>v*PI/180);if(down)sun=new T.Vector3(sin(down[0])*cos(down[1]),sin(down[1]),-cos(down[0])*cos(down[1]))
 // A closed sky has no bright part to turn to the sun. The one of a grey day is lighter on
 // one side all the same, and there it was white paper: that side lies behind the start.
 const ahead=skyKind(c)==='grey'&&stops[c.circuit?.site??0].scene!=='glass'?-PI/2-2*PI*(.50+.035*((c.circuit?.site??0)%5)):undefined
 return {id,image,alone:other,azimuth:ahead??atan2(sun.z,sun.x)+(spotFor(c)?.turn??weatherTurn(c))*PI/180,bias:closed(skyKind(c))||flat.has(id)?0:c.land?min(drawn,elevationBias(id,sun)):elevationBias(id,sun,spotFor(c)?.pull)}
}
// Immediately release previous-venue sky GPU textures, sunless canvases, fine bitmaps, and non-startup sky plates.
export function evictSkyPlates(keep?:ReadonlySet<T.Texture>){
 if(keep){
  for(const t of [...skyTextures])if(!keep.has(t)){skyTextures.delete(t);t.dispose()}
  for(const [k,canvas] of [...sunless]){
   const t=shown.get(canvas)
   if(!t||!keep.has(t)){sunless.delete(k);dropImage(canvas);canvas.width=canvas.height=0}
  }
  for(const [id,img] of [...plates]){
   const t=shown.get(img)
   if(t&&!keep.has(t)){skyTextures.delete(t);shown.delete(img);t.dispose()}
   if(!atStart(id)&&(!t||!keep.has(t))){plates.delete(id);if(sampler?.image===img)sampler=undefined}
  }
  fines.clear()
 }else{
  prunePlates()
  while(fines.size>1)fines.delete(fines.keys().next().value!)
  while(sunless.size>1){const k=sunless.keys().next().value!,c=sunless.get(k)!;sunless.delete(k);dropImage(c);c.width=c.height=0}
 }
}
onEvict(evictSkyPlates)

let sampler:{image:Plate['image'],data:Uint8ClampedArray,width:number,height:number}|undefined
const linear=Float32Array.from({length:256},(_,i)=>{const x=Math.min(.9975,(i/255)**2.2);return x/(1-x)})
function pixels(p:Plate){
 if(sampler?.image===p.image)return sampler
 const canvas=document.createElement('canvas'),width=canvas.width=512,height=canvas.height=128
 const ctx=canvas.getContext('2d',{willReadFrequently:true})!
 ctx.imageSmoothingQuality='high';ctx.drawImage(p.image,0,0,width,height)
 return sampler={image:p.image,data:ctx.getImageData(0,0,width,height).data,width,height}
}
// Radiance of the plate along a world direction, before the sky gain.
export function radiance(p:Plate,x:number,y:number,z:number,out:number[]){
 const s=pixels(p)
 const t=clip(Math.asin(clip(y,-1,1))/(PI/2),0,1),e=t/(p.bias*(1-t)+1)
 const u=((atan2(z,x)-p.azimuth)/(2*PI)%1+1)%1
 const i=Math.min(s.width-1,Math.floor(u*s.width)),j=Math.min(s.height-1,Math.floor((1-e)*s.height))
 const k=4*(j*s.width+i)
 out[0]=linear[s.data[k]];out[1]=linear[s.data[k+1]];out[2]=linear[s.data[k+2]]
 return out
}
// Mean colour of the air a few degrees above the horizon.
export function horizonColour(p:Plate,gain:number,relief=1){
 const c=[0,0,0],sum=new T.Color(0,0,0)
 for(let j=0;j<6;j++)for(let i=0;i<48;i++){
  const a=i/48*2*PI,y=.012+.018*j,r=sqrt(1-y*y)
  radiance(p,r*cos(a),y,r*sin(a),c)
  const k=relief===1?1:clip((.2126*c[0]+.7152*c[1]+.0722*c[2])*PI,.05,60)**(relief-1)
  sum.r+=k*c[0];sum.g+=k*c[1];sum.b+=k*c[2]
 }
 return sum.multiplyScalar(gain/288)
}

// Where the sun stands behind thin cloud the photographs have ten and twenty times the light of a white sheet, and a lens
// that is open for the ring made one white sheet of it, .99 of 1 over a third of the picture. A man at a camera has a
// grey filter for that. The brightest cloud comes out as light as a white rail in the sun, and what is darker keeps its
// form. Without a sun the sky itself is what lights the ring, and there it stays as it is.
export const brightest=(sun:T.Vector3,rig:Rig)=>rig.sun<2?1e4:(rig.white??.38)*(rig.sun*max(.25,sun.clone().normalize().y)+rig.sky)/PI

// How many times the light of its plate a sky gets in the picture. In 1,632 photographs with open sky from five shows its
// blue lies between 190 and 225 of 255, whether the air is pale or as deep as at noon in Rome, and clouds are white. A
// plate gives level ground the right light as a whole, but where half of it is cloud the blue between was three times too
// dark, the colour of dusk. The level is that of open sky from four to 35 degrees up, beside the light on the ground.
const levels=new Map<string,number>()
const openTo=(sun:T.Vector3,rig:Rig)=>.56*(rig.sun*max(.25,sun.clone().normalize().y)+rig.sky)/PI*((rig.blue??0)/198)**2.2
function openBlue(p:Plate,relief:number){
 const key=p.id+' '+relief,was=levels.get(key);if(was!==undefined)return was
 const s=pixels(p),blue:number[]=[]
 for(let j=0;j<s.height;j++){
  const el=(1-(j+.5)/s.height)*90;if(el<4||el>35)continue
  for(let i=0;i<s.width;i++){
   const k=4*(j*s.width+i),r=linear[s.data[k]],g=linear[s.data[k+1]],b=linear[s.data[k+2]]
   if(b>1.25*r)blue.push(b*clip((.2126*r+.7152*g+.0722*b)*PI,.05,60)**(relief-1))
  }
 }
 // A sky that is nearly closed has nothing to measure.
 const v=blue.length<.12*s.width*s.height*31/90?0:blue.sort((a,b)=>a-b)[blue.length>>1]
 levels.set(key,v);return v
}
export function skyLevel(p:Plate,sun:T.Vector3,rig:Rig){
 const plain=rig.sky*1.25*(rig.filter??1),blue=rig.blue?openBlue(p,rig.relief??1):0;if(!blue)return plain
 return openTo(sun,rig)/blue
}

// What brings the middle of the clouds of a plate down to rig.body. It never makes them lighter.
const bellies=new Map<string,number>()
function cloudLevel(p:Plate,relief:number){
 const key=p.id+' '+relief,was=bellies.get(key);if(was!==undefined)return was
 const s=pixels(p),own:number[]=[]
 for(let j=0;j<s.height;j++){
  const el=(1-(j+.5)/s.height)*90;if(el<4||el>35)continue
  for(let i=0;i<s.width;i++){const k=4*(j*s.width+i),r=linear[s.data[k]],g=linear[s.data[k+1]],b=linear[s.data[k+2]],y=.2126*r+.7152*g+.0722*b;if(b<1.2*r)own.push(y*clip(y*PI,.05,60)**(relief-1))}
 }
 const v=own.length<.03*s.width*s.height*31/90?0:own.sort((a,b)=>a-b)[own.length>>1]
 bellies.set(key,v);return v
}
const bodyOf=(p:Plate,sun:T.Vector3,rig:Rig)=>{const v=rig.body&&rig.blue?skyLevel(p,sun,rig)*cloudLevel(p,rig.relief??1):0;return v?clip(rig.body!*.60*openTo(sun,rig)/v,.25,1):1}

// How light open blue is towards each of 64 points of the compass, against its middle: round the sun ten times as light as opposite
// it. The fourth part of the veil below says what takes `even` of that away. Clouds go with it: with the sun in one's back they are white.
function roundIt(p:Plate,relief:number,even:number){
 const s=pixels(p),n=64,bins=Array.from({length:n},()=>[] as number[]),all=openBlue(p,relief)
 for(let j=0;j<s.height;j++){
  const el=(1-(j+.5)/s.height)*90;if(el<4||el>35)continue
  for(let i=0;i<s.width;i++){const k=4*(j*s.width+i),r=linear[s.data[k]],g=linear[s.data[k+1]],b=linear[s.data[k+2]];if(b>1.25*r)bins[floor(i*n/s.width)].push(b*clip((.2126*r+.7152*g+.0722*b)*PI,.05,60)**(relief-1))}
 }
 const mid=bins.map(b=>b.length<8||!all?0:Math.log(b.sort((a,c)=>a-c)[b.length>>1]/all))
 return mid.map((_,i)=>{let w=0,v=0;for(let d=-9;d<=9;d++){const j=(i+d+n)%n;if(bins[j].length<8)continue;const k=(10-Math.abs(d))*bins[j].length;w+=k;v+=k*mid[j]}return w?clip(Math.exp(-even*v/w),.25,4):1})
}
// The colour of the haze all round, 64 pictures wide: what the lowest two degrees of the plate have in common.
function veilOf(p:Plate,rig:Rig){
 const s=pixels(p),n=64,raw=new Float32Array(3*n),out=new Float32Array(4*n),count=new Float32Array(n)
 for(let j=0;j<s.height;j++){
  const t=1-(j+.5)/s.height;if(t>.05)continue
  for(let i=0;i<s.width;i++){const k=4*(j*s.width+i),b=floor(i*n/s.width);for(let q=0;q<3;q++)raw[3*b+q]+=linear[s.data[k+q]];count[b]++}
 }
 for(let i=0;i<n;i++){let w=0;for(let d=-4;d<=4;d++){const j=(i+d+n)%n,k=5-abs(d);w+=k;for(let q=0;q<3;q++)out[4*i+q]+=k*raw[3*j+q]/max(1,count[j])}for(let q=0;q<3;q++)out[4*i+q]/=w}
 if(rig.blue&&rig.even){const k=roundIt(p,rig.relief??1,rig.round??rig.even);for(let i=0;i<n;i++)out[4*i+3]=k[i]}else for(let i=0;i<n;i++)out[4*i+3]=1
 const t=new T.DataTexture(out,n,1,T.RGBAFormat,T.FloatType);t.wrapS=T.RepeatWrapping;t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t
}

// The rim of the finished sky, a degree or two over the horizon, once round: what the dome below makes of its haze. The air before far hills ends in
// this and not in the light of the plate, or a cape against the light is whiter than the sky and passes for snow.
export function skyRim(p:Plate,sun:T.Vector3,rig:Rig){
 if(!rig.blue||!rig.clear)return null
 const t=veilOf(p,rig),d=t.image.data as Float32Array,n=64,gain=skyLevel(p,sun,rig),relief=rig.relief??1,most=brightest(sun,rig)*(rig.glare??1),milk=rig.milk??0,s=sun.clone().normalize(),of=(c:number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2]
 for(let i=0;i<n;i++){
  const y0=1.22*of([d[4*i],d[4*i+1],d[4*i+2]]),k=gain*clip(y0*PI,.05,60)**(relief-1)*(rig.even?d[4*i+3]:1),a=(i+.5)/n*2*PI+p.azimuth
  let c=[rig.even?.885:.88,1,rig.even?1.15:1.19].map(v=>v*y0*k),l=of(c);c=c.map((v,q)=>v*(1-milk)+l*[.90,1.01,1.16][q]*milk)
  const far=Math.acos(clip(cos(a)*s.x+sin(a)*s.z,-1,1))*180/PI
  l=of(c)/most;c=c.map((v,q)=>v/sqrt(1+l*l)+(rig.aureole??0)*[.84,.96,1.06][q]*most*(.16*Math.exp(-far/20)+.22*Math.exp(-far/6)))
  for(let q=0;q<3;q++)d[4*i+q]=c[q]
 }
 t.needsUpdate=true;return t
}
export function skyDome(p:Plate,sun:T.Vector3,rig:Rig){
 const map=plateMap(p),veil=rig.clear?veilOf(p,rig):null
 const mat=new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,fog:false,
  uniforms:{plate:{value:map},azimuth:{value:p.azimuth},bias:{value:p.bias},gain:{value:skyLevel(p,sun,rig)},relief:{value:rig.relief??1},
   sun:{value:sun.clone().normalize()},disc:{value:rig.disc?rig.sun:0},aureole:{value:rig.aureole??0},most:{value:brightest(sun,rig)*(rig.glare??1)},polar:{value:rig.blue?-(rig.milk??0):rig.polar??0},air:{value:new T.Vector3(...rig.air??[0,0,0])},tint:{value:new T.Vector3(...rig.tint)},gone:{value:new T.Vector4()},over:{value:0},aged:{value:0},veil:{value:veil},clear:{value:rig.clear??0},even:{value:rig.blue?rig.even??0:0},wanted:{value:openTo(sun,rig)},belly:{value:bodyOf(p,sun,rig)}},
  vertexShader:`varying vec3 ray;
   void main(){ray=mat3(modelMatrix)*position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;gl_Position.z*=.9999995;}`,
  fragmentShader:`varying vec3 ray;uniform sampler2D plate;uniform float azimuth,bias,gain,relief,disc,polar,most,aureole;uniform vec3 sun,tint,air;uniform highp sampler2D veil;uniform float clear,even,wanted,belly;
   vec3 decode(vec3 x){x=min(pow(x,vec3(2.2)),.9975);return x/(1.-x);}
   float shaped(vec3 c,float relief){return pow(clamp(dot(c,vec3(.2126,.7152,.0722))*3.14159,.05,60.),relief-1.);}
   #ifdef MISTY
   uniform vec3 murky;uniform float mist;
   #endif
   #ifdef TURNS
   uniform sampler2D nextPlate;uniform float nextAzimuth,nextBias,nextGain,nextRelief,turned;uniform vec2 upwind;
   #endif
   #ifdef FINE
   uniform sampler2D fine;uniform float fineOn,fineTurn;
   #endif
   ${driftShader}
   // Through a long lens one point of the plate covers four of the picture and more, and the squares it was packed in stand at the
   // edge of every cloud. There the sky is as soft as a lens leaves what lies kilometres behind the horse.
   // What the plate no longer holds is drawn: the edge of a cloud is torn into rags of rags, down to a quarter of a point. A smooth
   // patch of white in a replay looked like a picture out of focus.
   float lens_=1.;
   float speck_(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float rag_(vec2 p){vec2 i=floor(p),f=p-i;f*=f*(3.-2.*f);return mix(mix(speck_(i),speck_(i+vec2(1.,0.)),f.x),mix(speck_(i+vec2(0.,1.)),speck_(i+vec2(1.,1.)),f.x),f.y)-.5;}
   vec2 torn_(vec2 p){vec2 w=vec2(0.);float a=9.;p/=13.;for(int i=0;i<6;i++){w+=a*vec2(rag_(p),rag_(p+vec2(37.7,91.3)));p=mat2(.8,.6,-.6,.8)*(p+w*.02)*2.07;a*=.56;}return w;}
   vec3 drawn(sampler2D s,vec2 at){
    float long_=smoothstep(.55,.28,lens_*float(textureSize(s,0).x)*.15915);if(long_<=0.)return texture2D(s,at).rgb;
    vec2 px=1./vec2(textureSize(s,0));at+=long_*px*torn_(at/px);px*=1.7;vec4 sum=vec4(0.);for(int i=-2;i<3;i++)for(int j=-2;j<3;j++)sum+=vec4(texture2D(s,at+vec2(i,j)*px).rgb,1.)*exp(-.30*float(i*i+j*j));
    return mix(texture2D(s,at).rgb,sum.rgb/sum.a,long_);
   }
   // Open blue changes so slowly that one step of eight bits is a stripe as wide as a hand in the picture. Where the sky round a
   // point is all but the same it is the mean of eight places nearby; clouds stay as they are. The eight are the same for every pixel: turned
   // by chance from one to the next they lay like hatching on the grey belly of a cloud.
   #ifdef MILD
   vec3 taken(sampler2D s,vec2 at){
    vec3 a=drawn(s,at);
    vec2 px=1./vec2(textureSize(s,0)),d=vec2(19.3,8.1)*px,q=vec2(-8.1,19.3)*px,e=vec2(4.2,10.4)*px,f=vec2(-10.4,4.2)*px;
    // All four have to be alike: in the shaded belly of a cloud their mean may be, and the points taken from it were scratches.
    vec3 A=texture2D(s,at+d).rgb,B=texture2D(s,at-d).rgb,C=texture2D(s,at+q).rgb,D=texture2D(s,at-q).rgb,o=max(max(A,B),max(C,D))-min(min(A,B),min(C,D)),m=.125*(A+B+C+D+texture2D(s,at+e).rgb+texture2D(s,at-e).rgb+texture2D(s,at+f).rgb+texture2D(s,at-f).rgb);
    // Clear air goes from pale to deep across them, and that is no cloud: there two points opposite each other have the light of the one
    // between them. Held to be alike all four, the squares of the packed picture stood in every cloudless sky, as wide as a hand.
    vec3 bent=max(abs(A+B-C-D)*.5,abs(m-a));
    float own_=max(smoothstep(.014*MILD,.026*MILD,max(bent.r,max(bent.g,bent.b))),smoothstep(.07,.12,max(o.r,max(o.g,o.b))));
    // A packed picture keeps its hue in squares of sixteen points, one step apart, and under a long lens they lay on the sky like tiles. The light
    // stays as it is, a difference in hue that is no more than two or three steps goes.
    vec3 tint_=m-a;tint_-=dot(tint_,vec3(.2126,.7152,.0722));
    return mix(m,a,own_)+own_*tint_*(1.-smoothstep(.008,.022,max(abs(tint_.r),max(abs(tint_.g),abs(tint_.b)))));
   }
   #else
   vec3 taken(sampler2D s,vec2 at){return drawn(s,at);}
   #endif
   vec3 skyAt(vec3 d){
    float t=clamp(asin(clamp(d.y,0.,1.))/1.5707963,0.,1.);
    float e=t/(bias*(1.-t)+1.);
    float u=fract((atan(d.z,d.x)-azimuth)/6.2831853);
    vec3 c=decode(taken(plate,vec2(u,max(.0008,e))));
    #ifdef FINE
    float v=e*${(1/fineTop).toFixed(5)},near=fineOn*smoothstep(1.,.86,v);
    if(near>0.)c=mix(c,decode(taken(fine,vec2(u*fineTurn,max(.0007,v)))),near);
    #endif
    return c;
   }
   void main(){
    vec3 d=normalize(ray),s=drifted(d,sun,gone.xy);lens_=max(length(dFdx(d)),length(dFdy(d)));
    vec3 c=skyAt(s);
    if(over>0.)c=mix(c,skyAt(drifted(d,sun,gone.zw)),over);
    if(clear>0.){
     // What the haze has added is taken away again, and what stays of it over the woods is the pale blue of clean air.
     float up_=asin(clamp(d.y,0.,1.))*57.29578,x_=fract((atan(d.z,d.x)-azimuth)/6.2831853)*64.-.5,k_=clear*.92*exp(-up_/11.);
     vec3 V=mix(texture2D(veil,vec2((floor(x_)+.5)/64.,.5)).rgb,texture2D(veil,vec2((floor(x_)+1.5)/64.,.5)).rgb,fract(x_)),q=max((c-V*k_)/(1.-k_),c*.6);
     // Light that came through so much air is yellow and rose in the plate. A cloud over the woods is white and grey.
     float g_=dot(q,vec3(.2126,.7152,.0722)),blue_=smoothstep(1.15,1.6,q.b/max(q.r,.001));q=mix(q,vec3(.93,1.,1.14)*g_,(1.-blue_)*clear*.85*exp(-up_/30.));
     // The cloud banks far off keep their light and their shade: only what lies between them changes.
     vec3 pale_=(${rig.brim&&(rig.even??0)<=.1?`vec3(${rig.brim.map(v=>v.toFixed(3))})`:`even>0.?vec3(.885,1.,1.15):${rig.rim?'vec3(.79,1.03,1.22)':'vec3(.88,1.,1.19)'}`})*dot(V,vec3(.2126,.7152,.0722))*${(1.22*(rig.rim??1)).toFixed(3)};c=mix(q,max(pale_+(q-V)*.62*smoothstep(0.,2.5,up_),pale_*.45),clear*.9*(1.-smoothstep(0.,10.,up_)));
     // The plates were taken in dry mountain air. Over 282 rings the open sky has six to seven tenths as much red as blue, seldom less than half.
     float y0=dot(c,vec3(.2126,.7152,.0722));c.g=max(c.g,mix(c.g,.5*(c.r+c.b),smoothstep(.62,.84,c.r/max(1e-5,c.b))));c.rg=max(c.rg,mix(c.rg,vec2(.30,.55)*c.b,.75));c*=y0/max(1e-5,dot(c,vec3(.2126,.7152,.0722)));
    }
    // Round the mean of a plate, one over pi: the ground gets the same light.
    c*=gain*shaped(c,relief);
    if(even>0.){float x_=fract((atan(d.z,d.x)-azimuth)/6.2831853)*64.-.5;float all_=mix(texture2D(veil,vec2((floor(x_)+.5)/64.,.5)).a,texture2D(veil,vec2((floor(x_)+1.5)/64.,.5)).a,fract(x_)),k_=smoothstep(.44,.68,(c.b-c.r)/max(c.b,1e-4));c*=${rig.forms?`mix(pow(all_,${(1-rig.forms).toFixed(3)}),all_,k_)`:'all_'};c*=mix(1.,pow(clamp(wanted/max(c.b,1e-4),.1,10.),even*.70),k_);
     // The blue of a film is milder than that of a plate: 47, 61 and 76 of a hundred in the middle of all photographs.
     c=mix(c,c.b*vec3(.36,.62,1.),.75*even*k_);}
    // Clouds come down to where a photograph has them, and with their light their form comes back. The rim of a cloud, half of it blue, stays
    // as light as the blue beside it: set apart by colour it got a white line round it.
    if(belly<1.){float y=max(dot(c,vec3(.2126,.7152,.0722))/most,1e-4),y0=.60*wanted/most,a_=min(y,y0+(y-y0)*.04),b_=belly*y;c*=pow(pow(a_,6.)+pow(b_,6.),1./6.)/y;}
    ${rig.foot?`// The feet of its clouds are no darker than photographs have them.
    {float y=max(dot(c,vec3(.2126,.7152,.0722))/most,1e-4),f_=${rig.foot.toFixed(2)}*.60*wanted/most;c*=mix(1.,pow(pow(y,4.)+pow(f_,4.),.25)/y,1.-smoothstep(.18,.42,(c.b-c.r)/max(c.b,1e-4)));}`:''}
    ${rig.lift&&rig.blue?`{float y=max(dot(c,vec3(.2126,.7152,.0722)),1e-5),y0=.69*wanted;if(y<y0)c*=pow(y0/y,${rig.lift.toFixed(3)}*(1.-smoothstep(.30,.55,(c.b-c.r)/max(c.b,1e-4))));}`:''}
    // A filter on the lens takes the glare out of clear blue air.
    // Below nought: haze that takes the blue out of the sky, and leaves it mauve over dry land at dusk. By day what is left is the
    // pale blue of 490 photographs, 66 and 85 of a hundred beside the blue: haze without a colour of its own turned the sky violet.
    if(polar<0.)c=mix(c,dot(c,vec3(.2126,.7152,.0722))*${rig.dusk?'vec3(1.10,.95,1.12)':'vec3(.90,1.01,1.16)'},-polar);else
    c*=mix(vec3(1.),vec3(${(rig.lens??[.46,.76,1.02]).map(v=>v.toFixed(3))}),polar*clamp((c.b-c.r)/max(c.b,1e-4)*1.15,0.,1.));
    ${rig.wash?`{float l_=dot(c,vec3(.2126,.7152,.0722)),k_=smoothstep(0.,.75,d.y);vec3 w_=l_*max(vec3(0.),mix(vec3(${rig.wash[1].map(v=>v.toFixed(3)).join()}),vec3(${rig.wash[0].map(v=>v.toFixed(3)).join()}),k_));c=mix(c,w_,${rig.wash[2]?'.95*smoothstep(.06,.34,(c.b-c.r)/max(c.b,1e-4))':'.9'});}`:''}${rig.deep?`{float e_=asin(clamp(d.y,0.,1.))*57.29578,g_=dot(d,sun);c.g=max(c.g,c.b*${(rig.teal??.585).toFixed(3)});float up_=max(0.,(e_-7.)/13.7);up_=min(up_,1.+.62*(1.-exp(-max(0.,up_-1.)/.62)));c*=pow(vec3(.30,.34,.57),vec3(up_*max(.2,1.15-1.4*g_*g_)*${rig.deep.toFixed(3)}));${rig.dust?`{float l_=dot(c,vec3(.2126,.7152,.0722)),w_=exp(-e_/5.);c=mix(c,l_*(1.+.35*w_)*vec3(1.02,1.,1.04),min(1.,1.25*w_)*${rig.dust.toFixed(3)});c.g=max(c.g,mix(c.g,.5*(c.r+c.b),${rig.dust.toFixed(3)}));}`:''}${rig.dew?`c*=mix(vec3(1.),mix(vec3(1.45,1.08,1.),vec3(2.2,1.4,1.15),min(1.,g_*min(g_,0.)*2.2)),${rig.dew.toFixed(3)});`:''}${rig.east?`
     {vec3 e0=mix(vec3(.76,1.36,1.77),vec3(.46,.86,1.32),smoothstep(3.,18.,e_));e0=mix(e0,vec3(.19,.42,.86),smoothstep(16.,30.,e_));e0=mix(e0,vec3(.10,.26,.60),smoothstep(28.,65.,e_));c=mix(c,e0*most*${rig.east.toFixed(3)},.9*(1.-smoothstep(0.,.75,g_)));}`:''}}`:''}
    ${rig.ember?`{float e_=asin(clamp(d.y,0.,1.))*57.29578,t_=dot(normalize(d.xz+1e-5),vec2(${Math.sin(rig.ember.at*PI/180).toFixed(4)},${(-Math.cos(rig.ember.at*PI/180)).toFixed(4)})),n_=pow(max(t_,0.),14.);
     vec3 over=mix(vec3(.40,.43,.50),vec3(.115,.17,.33),smoothstep(16.,55.,e_));
     vec3 here_=mix(mix(vec3(.55,.235,.17),vec3(.61,.37,.30),smoothstep(0.,5.5,e_)),mix(vec3(.53,.42,.40),over,smoothstep(9.,20.,e_)),smoothstep(5.,10.,e_));
     here_=mix(here_,vec3(1.02,.74,.46),n_*.75*exp(-e_/7.));
     vec3 there=mix(mix(vec3(.235,.225,.30),vec3(.40,.31,.36),smoothstep(0.,9.,e_)),over,smoothstep(9.,26.,e_));
     vec3 dusk_=mix(there,here_,smoothstep(-.75,.55,t_))*${rig.ember.light.toFixed(3)};${rig.ember.pale?`dusk_=mix(dusk_,dot(dusk_,vec3(.2126,.7152,.0722))*mix(vec3(.72,.93,1.20),vec3(.70,1.0,1.50),smoothstep(0.,11.,e_)),${rig.ember.pale.toFixed(2)}*(1.-.65*smoothstep(-.1,.9,t_)));`:''}float own_=dot(c,vec3(.2126,.7152,.0722)),its=dot(dusk_,vec3(.2126,.7152,.0722));
     // Only as much of the plate's thin cloud as keeps the air from being a wash of paint.
     c=dusk_*mix(1.,clamp(own_/max(its,1e-4),.7,1.3),${(rig.ember.cloud??.12).toFixed(3)});}`:''}
    // And nothing of the sky is lighter than white cloth in the sun.
    {float y_=dot(c,vec3(.2126,.7152,.0722))/most;c/=sqrt(1.+y_*y_);}
    #ifdef TURNS
    // The other sky comes up from where the wind blows.
    float here=smoothstep(0.,1.,turned*1.7-.7*(.5-.5*dot(normalize(d.xz+1e-4),upwind)));
    float t=clamp(asin(clamp(s.y,0.,1.))/1.5707963,0.,1.);
    vec3 coming=decode(texture2D(nextPlate,vec2(fract((atan(s.z,s.x)-nextAzimuth)/6.2831853),max(.0008,t/(nextBias*(1.-t)+1.)))).rgb);
    c=mix(c,coming*nextGain*shaped(coming,nextRelief),here);
    #endif
    #ifdef MISTY
    c=mix(c,murky,mist*exp(-max(0.,d.y)*(5.-4.2*mist)));
    #endif
    ${rig.milky?`// The white air of the evening is brightest low over the land on the side of the sun: 234, 241 and 244 in the picture of the Hauptstadion, over fields of gold.
    {float up_=asin(clamp(d.y,0.,1.))*57.29578,to_=dot(normalize(d.xz+1e-5),normalize(sun.xz));float side_=mix(.18,1.,smoothstep(.1,.95,to_));
    // Above it the blue begins at once, and between the small clouds it has more green in it than the plate.
    c*=mix(vec3(1.),vec3(.78,.93,.96),side_*smoothstep(1.5,4.3,up_)*(1.-smoothstep(9.,24.,up_))*(1.-.7*smoothstep(.80,1.05,dot(c,vec3(.2126,.7152,.0722))/most)));
    c=mix(c,vec3(1.0,1.03,.93)*most*1.16,.82*(1.-smoothstep(.8,3.9,up_))*side_);}`:''}
    if(air.b>0.){float l=dot(c,vec3(.2126,.7152,.0722));c=c/(1.+l*400.)+air*(.42+.58*exp(-max(0.,d.y)*2.6));}
    if(disc>0.){
     // The sun covers half a degree. Limit it well above white so the
     // camera optics can spread it without a single pixel dominating.
     float a=acos(clamp(dot(d,sun),-1.,1.))*57.29578;
     // Dust and moisture throw the light forwards: the plates were shot in dry air with the sun masked out, and stay dark there.
     ${rig.west?`{float w_=exp(-pow(a/${rig.west[3].toFixed(1)},3.)),n_=exp(-a*a/60.);c*=mix(vec3(1.),vec3(${rig.west.slice(0,3).map(v=>v.toFixed(3)).join()}),w_)*(1.+n_*vec3(1.2,1.25,.95))*(1.+.45*w_*exp(-max(0.,d.y)*9.5));c.g=max(c.g,mix(c.g,.97*c.r,w_));}`:''}
     if(aureole>0.)c+=(1.-.55*smoothstep(.35,1.1,dot(c,vec3(.2126,.7152,.0722))/most))*mix(vec3(.84,.96,1.06),tint*1.05,exp(-a/9.))*most*aureole*(.16*exp(-a/20.)+.22*exp(-a/6.));
     c+=tint*disc*(9.*smoothstep(.42,.2,a)+.16*exp(-a*a/3.4)+.05*exp(-a/3.2));
    }
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
 })
 mat.name='Photographed sky'
 // Mist hides the sky as well, from the horizon upwards.
 if(rig.mist){mat.defines={MISTY:''};Object.assign(mat.uniforms,{mist:{value:rig.mist},murky:{value:horizonColour(p,rig.sky)}})}
 mat.addEventListener('dispose',()=>{skyTextures.delete(map);map.dispose();veil?.dispose()})
 return mat
}

// The dome and the air before the hills show the same sky, so they share one
// picture on the card. Both leave with the venue, and the next one that needs
// the picture sends it to the card again. In the card's blocks a sky is off by less than half a step of its 256 (55 decibels
// and more, all 44 of them), and takes a quarter of the 17 MB.
const shown=new WeakMap<Plate['image'],T.Texture>()
export const plateMap=(p:Plate)=>{
 const was=shown.get(p.image),url='./sky/'+p.id+'.webp',ready=(t:T.Texture)=>{skyTextures.add(t);return squeezes()?squeeze(t):decoded(t,url)};if(was)return ready(was)
 const map=new T.Texture(p.image);shown.set(p.image,map);// One with its sun painted out is pressed from what was painted, for the file still has it.
 if(!('getContext' in p.image))coming(p.image,url,{levels:false})
 map.colorSpace=T.NoColorSpace;map.wrapS=T.RepeatWrapping;map.wrapT=T.ClampToEdgeWrapping
 map.minFilter=T.LinearFilter;map.magFilter=T.LinearFilter;map.generateMipmaps=false;map.needsUpdate=true
 return ready(map)
}
// Give a sky a second plate to turn into during the ride. Returns its uniforms:
// turned goes from 0 to 1, upwind is where the new clouds come from, x and z.
export function skyTurns(mat:T.ShaderMaterial,p:Plate,rig:Rig){
 const map=plateMap(p)
 mat.defines={...mat.defines,TURNS:''}
 Object.assign(mat.uniforms,{nextPlate:{value:map},nextAzimuth:{value:p.azimuth},nextBias:{value:p.bias},nextGain:{value:rig.sky*1.25*(rig.filter??1)},nextRelief:{value:rig.relief??1},turned:{value:0},upwind:{value:new T.Vector2(0,-1)}})
 if(rig.mist&&!mat.uniforms.mist){mat.defines.MISTY='';Object.assign(mat.uniforms,{mist:{value:0},murky:{value:horizonColour(p,rig.sky)}})}
 mat.addEventListener('dispose',()=>{skyTextures.delete(map);map.dispose()});mat.needsUpdate=true
 return mat.uniforms
}

export type Surround={ground:[number,number,number],total:number,stands?:(x:number,z:number)=>number,crowd?:[number,number,number]}
// How much of its colour a sky has to lose until its light on level ground is no bluer
// than measured skylight, about 11000 K. The plates with a clear sky were photographed
// far bluer than that, up to 1.9 parts of blue to one of green, and drew blue shadows
// on grey sand. In nine photographs of sunny rings they are grey. After sunset the sky
// may be as blue as it is.
const bluest=1.42,paled=new Map<number,number>()
export function tooBlue(r:number,g:number,b:number){
 const grey=.2126*r+.7152*g+.0722*b
 return b<=bluest*g?0:clip((b-bluest*g)/((b-bluest*g)+grey*(bluest-1)),0,1)
}
function palest(p:Plate){
 const was=paled.get(p.id);if(was!==undefined)return was
 const s=pixels(p),sum=[0,0,0]
 for(let j=0;j<s.height;j++){
  const e=(1-(j+.5)/s.height)*PI/2,w=sin(e)*cos(e)
  for(let i=0;i<s.width;i++)for(let q=0;q<3;q++)sum[q]+=w*linear[s.data[4*(j*s.width+i)+q]]
 }
 const share=tooBlue(sum[0],sum[1],sum[2]);paled.set(p.id,share)
 return share
}
// An environment as seen from the riding line: the photographed sky,
// a band of stands along the horizon, and footing lit by sun and sky.
export function skyProbe(p:Plate,rig:Rig,sun:T.Vector3,s:Surround){
 const width=256,height=128,out=new Float32Array(4*width*height),c=[0,0,0]
 const axis=sun.clone().normalize(),lit=s.total/PI,pale=(rig.pale??0)<0?0:max(rig.pale??0,rig.sun?palest(p):0)
 for(let j=0;j<height;j++){
  const el=((j+.5)/height-.5)*PI,y=sin(el),r=cos(el)
  for(let i=0;i<width;i++){
   const a=((i+.5)/width-.5)*2*PI,x=r*cos(a),z=r*sin(a),k=4*(j*width+i)
   if(y<0){
    // Contact with the horse darkens the patch directly underneath.
    const open=.62+.38*Math.min(1,r*1.3)
    for(let q=0;q<3;q++)c[q]=s.ground[q]*lit*open
   }else if(s.stands&&el<s.stands(cos(a),sin(a))){
    // Seats that face the sun reflect more of it.
    const face=.34+.66*clip(.5+.62*(-axis.x*cos(a)-axis.z*sin(a)))
    const rows=.86+.14*sin(el*210+3*sin(a*23))
    for(let q=0;q<3;q++)c[q]=(s.crowd??[.17,.15,.14])[q]*lit*face*rows
   }else{
    radiance(p,x,y,z,c)
    // Air that is not quite clear hands on a whiter light than the photographed sky.
    const grey=pale*(.2126*c[0]+.7152*c[1]+.0722*c[2])
    for(let q=0;q<3;q++)c[q]=(c[q]*(1-pale)+grey)*rig.sky
   }
   out[k]=c[0];out[k+1]=c[1];out[k+2]=c[2];out[k+3]=1
  }
 }
 return equirect(out,width,height,'Photographed surround')
}
export function equirect(data:Float32Array,width:number,height:number,name:string){
 const half=new Uint16Array(data.length)
 for(let i=0;i<data.length;i++)half[i]=T.DataUtils.toHalfFloat(Math.min(data[i],60000))
 const tex=new T.DataTexture(half,width,height,T.RGBAFormat,T.HalfFloatType)
 tex.mapping=T.EquirectangularReflectionMapping;tex.minFilter=tex.magFilter=T.LinearFilter
 tex.colorSpace=T.LinearSRGBColorSpace;tex.name=name;tex.needsUpdate=true
 return tex
}

// Nine spherical harmonics carry the diffuse part of an environment to
// every lit material, including those without an environment lookup.
export function diffuseProbe(tex:T.DataTexture,intensity:number,turn=0){
 const {data,width,height}=tex.image as {data:Uint16Array|Float32Array,width:number,height:number}
 const read=data instanceof Uint16Array?T.DataUtils.fromHalfFloat:(v:number)=>v
 const sh=new T.SphericalHarmonics3(),b=new Array(9).fill(0),d=new T.Vector3(),colour=new T.Vector3()
 const step=Math.max(1,Math.floor(width/128))
 let total=0
 for(let j=0;j<height;j+=step){
  const el=((j+.5*step)/height-.5)*PI,y=sin(el),r=cos(el)
  for(let i=0;i<width;i+=step){
   const a=((i+.5*step)/width-.5)*2*PI-turn,k=4*(j*width+i)
   d.set(r*cos(a),y,r*sin(a));total+=r
   colour.set(read(data[k]),read(data[k+1]),read(data[k+2]))
   T.SphericalHarmonics3.getBasisAt(d,b as unknown as number[])
   for(let q=0;q<9;q++)sh.coefficients[q].addScaledVector(colour,b[q]*r)
  }
 }
 for(const v of sh.coefficients)v.multiplyScalar(4*PI/total)
 const probe=new T.LightProbe(sh,intensity);probe.name='Diffuse surround'
 return probe
}

// Height of the stands above the eye, as an elevation, around the ring.
export function standLine(c:Course){
 if(c.mode===2)return undefined
 const dress=c.mode===1,scene=stops[c.circuit?.site??0].scene,f=floorOf(c),wide=dress?24:f.half+7
 const roof=['cable','athens','crescent'].includes(scene)
 return (x:number,z:number)=>{
  const deep=dress?46:(z<0?f.north:f.south)+7,long=Math.abs(x)*deep>Math.abs(z)*wide
  const distance=long?wide/Math.abs(x):deep/Math.abs(z)
  const height=dress?4.6:long?(x<0&&roof?14:9.5):4.4
  return atan2(height,distance)
 }
}
let shared=false
// Standard materials would add the diffuse environment again on top of
// the harmonics. Keep their specular lookup and drop the second copy. The
// halls and the floodlit nights have no harmonics: there it stays, also after
// a visit to the stable or to a sunny ring.
export function shareDiffuse(){
 if(shared)return
 shared=true
 const chunk=T.ShaderChunk.lights_fragment_maps,line='iblIrradiance += getIBLIrradiance( geometryNormal );'
 if(!chunk.includes(line))throw Error('Unexpected lighting shader')
 T.ShaderChunk.lights_fragment_maps=chunk.replace(line,`\n#ifndef USE_LIGHT_PROBES\n${line}\n#endif\n`)
}
