// Who can still be beaten. As long as a round is clear it is the leader. A rail later the
// leader is gone, and then it is somebody with as many faults as you: the one just in front
// of your time, as with the next car on the road. The round is worth riding to the end.
export type Gone={name:string,faults:number,time:number,rival?:boolean}
// `pace` is the time this round would end on, as far as anybody can tell by now.
// `level` says that you have the same faults, so that the clock decides between you.
export type Reach={who:Gone,level:boolean}
export function inReach(faults:number,field:readonly Gone[],pace?:number):Reach|undefined{
 const same=field.filter(q=>q.faults===faults).sort((a,b)=>a.time-b.time)
 if(same.length){
  const rival=same.find(q=>q.rival),front=pace===undefined?undefined:same.filter(q=>q.time<pace).at(-1)
  return {who:rival??(pace===undefined?same.at(-1)!:front??same[0]),level:true}
 }
 // Nobody has as many: the next one behind you, who is waiting for another rail of yours.
 const more=field.filter(q=>q.faults>faults).sort((a,b)=>a.faults-b.faults||a.time-b.time)[0]
 return more&&{who:more,level:false}
}
