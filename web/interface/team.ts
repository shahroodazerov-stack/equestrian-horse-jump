// The colour a rider has on every page and on the ride display. It is the colour of her coat,
// clear enough to be read across a room: a navy coat gives blue, a red one red. Who rides in
// black or grey takes it from the saddle cloth, and who has no colour at all gets a pale grey.
import type {Horse,Rider} from '../../content/wardrobe'
import {lookOf} from '../wardrobe'
const pale='#c9ced8'
const channels=(c:string)=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255)
// The hue in degrees and how much colour there is in it, 0 to 1.
function hue([r,g,b]:number[]){
 const top=Math.max(r,g,b),low=Math.min(r,g,b),d=top-low
 if(!d)return [0,0]
 const h=top===r?((g-b)/d+6)%6:top===g?(b-r)/d+2:(r-g)/d+4
 return [h*60,d/top]
}
// A green coat is the darkest of all and a yellow one the lightest: each hue has the lightness
// at which it is still itself, so that all of them stand equally strong on the dark plate.
export function bright(coat:string){
 let [h,s]=hue(channels(coat));if(s<.36)return
 // A bottle green looks greener than its numbers say.
 if(h>140&&h<176)h-=17
 const [v,low]=h<30||h>330?[.98,.21]:h<75?[.94,.16]:h<170?[.78,.1]:h<200?[.86,.14]:h<260?[1,.18]:[.9,.32]
 const c=v-v*low,x=c*(1-Math.abs(h/60%2-1)),m=v*low
 const [r,g,b]=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x]
 return '#'+[r,g,b].map(q=>Math.round((q+m)*255).toString(16).padStart(2,'0')).join('')
}
type Look={rider:Pick<Rider,'jacket'|'silk'|'collar'>,horse:Pick<Horse,'pad'|'edge'>}
const worn=({rider,horse}:Look)=>[rider.jacket,horse.pad,rider.silk,rider.collar,horse.edge].map(bright).filter(q=>!!q) as string[]
export const colourOf=(mount:number)=>worn(lookOf(mount))[0]??pale
// The one who stands opposite. Two riders in navy could not be told apart, so the second then takes
// the next colour that she wears, and red where she has no other.
const like=(a:string,b:string)=>{const [[h,s],[g,t]]=[hue(channels(a)),hue(channels(b))],d=Math.abs(h-g);return s>.3&&t>.3&&Math.min(d,360-d)<34||s<=.3&&t<=.3}
export const colourBeside=(look:Look,own:string)=>[...worn(look),'#fa3447','#2e74ff',pale].find(q=>!like(q,own))!
// Letters on the colour are white as long as they can be read, otherwise as dark as the page.
export const onColour=(c:string)=>{const [r,g,b]=channels(c).map(q=>q<=.03928?q/12.92:((q+.055)/1.055)**2.4);return 1.05/(.2126*r+.7152*g+.0722*b+.05)>=3?'#fff':'#0a0c12'}
export const teamStyle=(c:string)=>`--team:${c};--onteam:${onColour(c)}`
// The colour of the pair that is about to ride, for the whole page.
export function wearTeam(mount:number){
 const c=colourOf(mount),s=document.documentElement.style
 s.setProperty('--team',c);s.setProperty('--onteam',onColour(c))
}
