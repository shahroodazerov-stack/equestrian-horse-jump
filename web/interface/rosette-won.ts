// What hangs on his door. One rule for the whole game, that of the shows in
// Britain and Ireland, because the notebook of the yard has it too: red is first,
// blue second, yellow third, green fourth, orange fifth and pink sixth.
import type {Disk} from '../vault'
export const ribbons=[
 {name:'red',cloth:'#b3121c'},{name:'blue',cloth:'#17449c'},{name:'yellow',cloth:'#e2a70c'},
 {name:'green',cloth:'#1c7440'},{name:'orange',cloth:'#d95d10'},{name:'pink',cloth:'#d96f92'}
] as const
export const most=3
// Placed is who gets a prize: at least the first five, and one in four of a
// longer list. Behind the sixth there is money and no ribbon. Nobody is given one
// for coming last.
export const placed=(place:number,of=99)=>place>=1&&place<=ribbons.length&&place<=Math.max(5,Math.ceil(of/4))&&(place===1||place<of)
// The places of the last classes this horse was placed in, the newest first.
export function won(disk:Pick<Disk,'career'|'rides'>,horse:{name:string,look:number}):number[]{
 const c=disk.career
 // A career writes down every class. Its horses are known by their names.
 if(c?.state)return c.state.log.filter(r=>r.o===horse.name&&placed(r.n,r.of)).slice(-most).reverse().map(r=>r.n)
 // Single rides keep the best place of each class, and the rides on the disk say
 // who was in it and when, the newest first.
 const out:number[]=[],seen=new Set<string>()
 for(const r of disk.rides){
  const id=r.c.id,mine=(r.c.circuit?.mount??r.horse)===horse.look,place=c?.places[id]??0
  if(mine&&r.result.status===1&&!seen.has(id)&&placed(place)){seen.add(id);out.push(place);if(out.length===most)break}
 }
 return out
}
