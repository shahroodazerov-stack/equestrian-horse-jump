// A stallion of the stud book as the barn needs him: his coat and his marks, how
// he is built, how he meets you at the door, and what the slate beside him says.
import {horseOf} from '../../../content/wardrobe'
import {dice} from '../../../content/people'
import {books,type Stallion} from '../../../content/yard/stallions'
import {builds} from '../../horse/build'
import {wardrobe} from '../../wardrobe'
import {coatOf,markingsOf} from '../genes'
import type {Manner} from '../hands'
import type {Guest} from './play'

const looks=new Map<string,Guest['look']>()
const shapes:Record<string,number>={thoroughbred:1,pony:2,iberian:3}
export function guestOf(s:Stallion,years:number,about:string,own?:Partial<Guest['look']>):Omit<Guest,'hour'|'week'|'beside'>{
 const key=s.key+years,genes=(s.genes+' '+s.shades).trim(),r=dice('stallion',s.key),n=Math.floor(r()*997)
 // The same clothes stay the same object, so that nobody is built twice.
 let look=looks.get(key);if(!look){look={...horseOf(wardrobe(),0),name:s.name,...markingsOf(genes,r) as Pick<Guest['look'],'face'|'legs'>,coat:coatOf(genes,years),mane:'long',bonnet:'none',...own};looks.set(key,look)}
 const [calm,,,friendly]=s.nature,manner:Manner={itch:'neck',tickle:'belly',door:friendly>45?'comes':'looks',lively:(100-calm)/100,greed:.5,pull:.5,ease:calm/100,startles:[]}
 // A stallion carries more neck and more crest than the horses of the yard.
 const body={...builds[shapes[books[s.book]?.kind]??0],crest:.6,neck:.35,quarters:.35,topline:.35}
 return {look,mood:{manner,seed:n,lively:manner.lively},body,dirt:0,shine:92,weight:52,slate:{name:s.name,about,blood:'',rows:[],found:[],standing:'',trust:0}}
}
