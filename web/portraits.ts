// Small pictures of the horses for the menus. The six as they come have a
// photograph on disk. A horse that was changed is photographed when the
// player leaves the stable.
import {lookOf} from './wardrobe'
import {stock} from '../content/wardrobe'

const shelf='stride-heads'
type Head={of:string,src:string}
const now=(mount:number)=>JSON.stringify(lookOf(mount))
const stockKey=(mount:number)=>{const horse=stock.horses[mount];return JSON.stringify({mount,horse,who:horse.rider,rider:stock.riders[horse.rider]})}
function read():Record<string,Head>{
 try{
  const all=JSON.parse(localStorage.getItem(shelf)||'{}')
  return Object.fromEntries(Object.entries(all).filter((e):e is [string,Head]=>{
   const h=e[1] as Head
   return /^[0-5]$/.test(e[0])&&typeof h?.of==='string'&&typeof h.src==='string'&&/^data:image\/(webp|png);base64,[A-Za-z0-9+/=]+$/.test(h.src)
  }))
 }catch{return {}}
}
export function headOf(mount:number){
 if(now(mount)===stockKey(mount))return `<img alt="" src="./stable/head-${mount}.webp">`
 const kept=read()[mount]
 return kept?.of===now(mount)?`<img alt="" src="${kept.src}">`:''
}
export function keepHead(mount:number,take:()=>string){
 const of=now(mount),all=read()
 if(of===stockKey(mount)||all[mount]?.of===of)return
 try{all[mount]={of,src:take()};localStorage.setItem(shelf,JSON.stringify(all))}catch{}
}
