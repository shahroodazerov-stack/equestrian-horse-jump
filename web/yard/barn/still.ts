// What is there before the barn is ready. Whoever comes in from the sun sees nothing
// at first: the barn stands there dark and out of focus, a small photograph from the
// same spot, and one hears that somebody is at home. Sharp it would be an empty box,
// and that is the wrong first thing to see of a horse of one's own. The files of the
// yard are fetched while the player looks at the first page, so that most never wait.
import {unpack} from '../../stable-set'
import {sets,type Hour} from './hour'
import {kindOf} from './outdoors'
import {fetchSound} from './sound'
import {loadThings} from './things'

const ready=new Map<string,HTMLImageElement>()
const tall=()=>innerWidth<innerHeight*.95
const light=(h:Hour,week:number)=>{const left=sets(((week%52)+52)%52)-h.at;return left<.25?'lamp':left<2.6?'evening':'day'}
export const stillOf=(h:Hour,week:number)=>`./stable/still-${light(h,week)}${tall()?'-tall':''}.webp`
// The field has one for each light. Winter and tall windows have none of their
// own yet: see tools/assets/yard/field-stills.py.
export const fieldStillOf=(h:Hour,week:number,seed=0)=>`./stable/field-${{dawn:'dawn',day:'day',fair:'day',evening:'evening',dusk:'evening',grey:'grey',winter:'dawn'}[kindOf(h,week,seed)]}.webp`
function picture(src:string){
 let i=ready.get(src);if(!i){i=new Image();i.decoding='sync';i.alt='';i.src=src;ready.set(src,i)}
 return i
}
export function showStill(h:Hour,week:number,src=stillOf(h,week)){
 hideStill(true);const i=picture(src).cloneNode() as HTMLImageElement
 i.id='yard-still';i.alt='';i.setAttribute('aria-hidden','true');i.classList.toggle('wet',h.wet>.3&&src.includes('day'))
 document.body.insertBefore(i,document.getElementById('arena'));document.body.classList.add('yard-first')
 // Seen before anything heavy begins, but never waited for.
 return Promise.race([i.decode().catch(()=>{}),new Promise<void>(go=>setTimeout(go,350))]).then(()=>new Promise<void>(go=>setTimeout(go,34)))
}
let going=0
// The real picture has come through.
export function hideStill(now=false){
 clearTimeout(going);const old=document.getElementById('yard-still');if(!old)return
 const off=()=>{old.remove();document.body.classList.remove('yard-first')};if(now)off();else going=window.setTimeout(off,1000)
}

// --- Quietly, while nobody waits ---------------------------------------------
type Line={saveData?:boolean,effectiveType?:string,type?:string}
// Somebody who pays for every megabyte, or has a slow line, gets them when they
// open the yard and not before.
export function spare(line=(navigator as Navigator&{connection?:Line}).connection){return !!line&&(!!line.saveData||line.type==='cellular'||/2g|3g/.test(line.effectiveType??''))}
const patience=4                                               // seconds the first page has stood still
export type Asks={home:()=>boolean,heavy:()=>boolean,hour:()=>[Hour,number],texture:()=>number,low:()=>boolean}
export function whileNobodyWaits(ask:Asks){
 let stood=0,step=0
 const jobs=[()=>{const [h,w]=ask.hour();return picture(stillOf(h,w)).decode()},()=>fetchSound(),()=>loadThings(),()=>unpack(ask.texture(),ask.low())]
 const look=()=>{
  let wait=1000
  try{
   if(document.hidden||!ask.home())stood=0
   else if(++stood>=(step?2:patience)){
    // The picture is small and for everybody. The rest is thirteen megabytes.
    if(step>0&&(spare()||!ask.heavy()))return
    const job=jobs[step++];if(!job)return
    // One thing after another, and a breath between them.
    void Promise.resolve(job()).catch(()=>{}).then(()=>{setTimeout(look,wait)});return
   }
  }catch{wait=3000}
  setTimeout(look,wait)
 }
 setTimeout(look,1000)
}
