// What the career has to ride at home this week, for the seven days of a horse. The
// yard does not know the career's pages, so they lay their answer down here.
//
// `day` counts from Monday, as the week of the yard does, and `horse` is its number.
export type Planned={day:number,horse:number,text:string}
export const planned:{of?:()=>Planned[]}={}
export const ridesOf=(horse:number):Planned[]=>(planned.of?.()??[]).filter(q=>q.horse===horse)
