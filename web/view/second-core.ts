// What the second core can do, see second.ts. A job gets plain values and gives plain values
// back. It must not ask for the page, the scene or the card: none of them exists here.
import {combed} from '../people/cast-strands'
import {paintThere} from '../soil-paint'
const jobs={ground:paintThere,hair:combed}
export type Jobs=typeof jobs
type Asked={id:number,job:keyof Jobs,with:never}
// Large rows of numbers are handed over and not copied.
const rows=(v:unknown,out=new Set<ArrayBuffer>())=>{
 if(ArrayBuffer.isView(v)){if(v.buffer instanceof ArrayBuffer)out.add(v.buffer)}else if(v&&typeof v==='object')for(const q of Object.values(v))rows(q,out)
 return out
}
const page=self as unknown as {onmessage:((e:MessageEvent<Asked>)=>void)|null,postMessage(m:unknown,give:Transferable[]):void}
page.onmessage=({data:{id,job,with:asked}})=>{
 try{const answer=jobs[job](asked);page.postMessage({id,answer},[...rows(answer)])}
 catch(e){page.postMessage({id,failed:(e as Error).message},[])}
}
