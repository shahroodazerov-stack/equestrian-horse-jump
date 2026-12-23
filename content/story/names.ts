// Tomek has a second name for every horse in his care. Nobody else uses them.
// Each stands with what it means in both languages.
import {dice} from '../people'
import {said} from '../../web/career/memory'
import type {Memory} from '../../web/career/facts'

type Nick=[name:string,en:string,de:string]
const mares:Nick[]=[['Kluska','dumpling','Kloß'],['Żaba','frog','Frosch'],['Ciocia','auntie','Tantchen'],['Szyszka','pine cone','Tannenzapfen'],['Kawka','jackdaw','Dohle'],['Pestka','cherry stone','Kirschkern'],['Fasola','bean','Bohne'],['Babcia','grandmother','Oma']]
const others:Nick[]=[['Wróbel','sparrow','Spatz'],['Listonosz','postman','Briefträger'],['Borsuk','badger','Dachs'],['Grzyb','mushroom','Pilz'],['Dzięcioł','woodpecker','Specht'],['Organista','organist','Organist'],['Kartofel','potato','Kartoffel'],['Wujek','uncle','Onkel']]
export function nick(m:Memory,h:number,seed:number):Nick{
 const mare=m.horses[h]?.sex===0,r=dice(seed,'nick',Number(mare)),list=(mare?mares:others).map(n=>({n,z:r()})).sort((a,b)=>a.z-b.z).map(q=>q.n)
 const own=m.horses[h]?.call,at=Object.keys(m.horses).map(Number).filter(k=>k>0&&k<h&&(m.horses[k].sex===0)===mare).length
 return (own&&[...mares,...others].find(n=>n[0]===own))||list[at%list.length]
}
// Before he has told you the name, he says the one on the start list.
export const callOf=(m:Memory,h:number,seed:number)=>said(m,'notebook').some(s=>s.h===h)?nick(m,h,seed)[0]:m.horses[h].name
