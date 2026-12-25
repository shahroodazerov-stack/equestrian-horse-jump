// Whose is it? A mesh belongs to the file that made it, so new names and new
// materials change nothing here. A new file goes by its folder. Only what is
// neither listed nor in a known folder ends up under "unassigned".
// Through here, never import() of content/country: it has an export called `then`, so the promise would wait for ever.
export {trails} from '../../content/country'
export const parts=['pair','crowd','arena','ground','sky','unassigned'] as const
export type Part=typeof parts[number]
export const titles:Record<Part,string>={pair:'Horse, rider, tack',crowd:'Crowd',arena:'Arena and fences',ground:'Plants, ground, water',sky:'Sky, light, aids',unassigned:'Unassigned'}
const list=(text:string,part:Part)=>text.split(/\s+/).map(f=>[f,part] as const)
const files=new Map<string,Part>([
 ...list('anatomy back bearing bight carriage clavicle clearance coat equitation eyes field-load fit hair hide hoof keeper limb martingale pair pelvis pose rein tack tail rider cloth grip number-block saddle-view','pair'),
 ...list('answer attention celebrate crowd hand-flags home-colours officials ponies portraits press season seating terrace','crowd'),
 ...list('aegean anthemion aqueduct architecture borders boundary-house caique collecting-ring corners courtyard dates dressing eaves estate estate-styles fairs fascia fleet fountains glass-roof glazing grand-palais ground-line hunt-gate island jump-flags landmarks lane laurel line-post local-wings loges marquee mast meander media-box monuments notice-board open-water palexpo passage pegasus pergola perimeter poles rail-finish relay-stand rock salon span stand-kit standard standards timber timing travel tribunes venue village walkway wear wings led-wall number-block fence-contact fence-depth country-fence fence-dress wild-homes wild-houses impacts','arena'),
 ...list('bank banks clippings court-bed deposit divots dryfield excavate field-print flora in-sight flush foothills footing ford ford-plane forest ground ground-scan groves hall-floor harrow kick-up land lawn mowing near-trees park pasture pond relay-floor ring-soil shallows spray sward thrown track-wear turf verge wake water-mirror wild wild-falls wild-ground wild-lands wild-life wild-peaks wild-relief wild-water woodland','ground'),
 ...list('airlight arena-light athens-light bridge-light broadcast bulbs cover crosslight daylight daylit fence-light floodlights gallery-bounce gallery-shade ground-light hall-light lamps park-light photo-sky portrait-lens pursuit rail-shadow reflector riding-light roof-shadow sky-atlas sky-probe stadium-light sun sun-shadow sunbeams weather marker spot stride','sky')
])
const folders:[RegExp,Part][]=[
 [/^web\/venue\/(ground|soil)/,'ground'],[/^web\/venue\/(heaven|illumination|light|shade)/,'sky'],[/^web\/venue\//,'arena'],
 [/^web\/(riders?|people|crowd)\/.*(crowd|public|people|spectator|audience|stand|official|steward|press)/,'crowd'],[/^web\/crowd\//,'crowd'],[/^web\/(horse|riders?)\//,'pair'],
 [/^web\/arenas?\//,'arena'],[/^web\/(nature|countryside|country|plants|wild)\//,'ground'],[/^web\/(light|riding|show|sound)\//,'sky']
]
// These only build what another file asked them for.
const helpers=/^web\/(mesh|batches|cells|lite|scene|view\/\w+|venue\/(kit|parts)|surface-view|strips)\.ts$/
// venue.ts builds the ring and what grows in it. Its own names tell them apart.
const growing=/surface|surround|turf|grass|soil|sand|ground|footing|blade|water|pool|pond|lake|splash|divot|margin|field|bank/i
type Named={name:string,userData:Record<string,unknown>,parent:Named|null}
export function partOf(o:Named,made:string[],pair:Named){
 for(let q:Named|null=o;q;q=q.parent)if(q===pair)return {part:'pair' as Part,file:made[0]??'web/pair.ts'}
 const file=made.find(f=>!helpers.test(f))
 if(!file)return {part:'unassigned' as Part,file:made[0]??'?'}
 const name=/^web\/([\w-]+)\.ts$/.exec(file)?.[1]
 let part=name?files.get(name):folders.find(([q])=>q.test(file))?.[1]
 if(part==='arena'&&(o.userData.groundGrid||/ground$/i.test(o.name)||/^web\/venue/.test(file)&&growing.test(o.name)))part='ground'
 return {part:part??'unassigned' as Part,file}
}
// For one frame on Cinematic, shadows included. The reasons and the shares of the
// departments inside a part stand in audit/budget.md of the project files.
// Performance gets a quarter of the triangles and four fifths of the draws.
export const limits:Partial<Record<Part,[triangles:number,calls:number]>>={pair:[1000000,50],crowd:[500000,25],arena:[1200000,90],ground:[1200000,80]}
export const share={cinematic:[1,1],balanced:[1,1],performance:[.25,.8]} as Record<string,[triangles:number,calls:number]>
