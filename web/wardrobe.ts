// What the player's horses and riders wear at the moment. Every pair that is
// built, for a ride, a replay or the stable, asks here for its look.
import {horseOf,riderOf,checkedYard,type Horse,type Rider,type Yard} from '../content/wardrobe'
import {nations} from './flags'

export type Look={mount:number,horse:Horse,rider:Rider,who:number}
let yard:Yard|undefined,turn=0
// Counts the changes, so that a scene knows when its pair is out of date.
export const fitting=()=>turn
export const wardrobe=()=>yard
export function hang(next:unknown){yard=checkedYard(next,nations);turn++;return yard}
export function lookOf(mount:number):Look{
 const horse=horseOf(yard,mount)
 return {mount,horse,who:horse.rider,rider:riderOf(yard,horse.rider)}
}
// Change one horse or rider and leave the rest of the yard alone.
export function change(kind:'horses'|'riders',index:number,part:Partial<Horse>|Partial<Rider>){
 const rows:Partial<Horse|Rider>[]=[...(yard?.[kind]??[])]
 while(rows.length<=index)rows.push({})
 rows[index]={...rows[index],...part}
 return hang({horses:yard?.horses??[],riders:yard?.riders??[],[kind]:rows})
}
