// What the two at the microphone know apart from the ride: the show, the class,
// the board so far, the rider and the horse. All of it is plain data. Whatever
// is left out is not known, and what is not known is never said.
export type Pronoun='she'|'he'|'they'
export type Weather='rain'|'wind'|'heat'|'cold'|'mist'|'dry'
// One round of this stage that is over. The rest is there if somebody kept it,
// always by the index of the fence in course.g: the clock at each landing, the
// strides ridden to it, the smallest radius on the way, every fault in order,
// and the fence at which the round stopped being clear. `logOf` writes it down.
export type Went={name:string,horse?:string,nation?:string,faults:number,time:number,out?:boolean,at?:Record<number,number>,strides?:Record<number,number>,radius?:Record<number,number>,downs?:readonly number[],lost?:number}
export type Situation={
 show:{venue:string,city:string,country?:string,nation?:string,level?:number,indoor:boolean,sand:boolean,light:'day'|'evening'|'night',weather?:Weather}
 // `tall` in centimetres. `fresh` is how many come back clear for a jump-off.
 // `second` is a round whose placing is not settled on the spot: `placed` false says that
 // the list so far makes no leader. `part` counts the rounds of such a class from 1.
 class:{name:string,kind:string,tall:number,stage:'first'|'second'|'jumpoff'|'only',purse?:number,seconds?:boolean,placed?:false,part?:number}
 // The place in the order of this stage, from 1.
 start:{pos:number,of:number}
 // Everybody who has gone in this stage, in that order.
 went:readonly Went[]
 // Faults today at each fence, a rail or a foot in the water, by its index in
 // course.g, before this round. An empty table says that nothing has fallen yet.
 // Leave it out when nobody counted, and no line speaks of it.
 falls?:Readonly<Record<number,number>>
 rider:{name:string,nation?:string,country?:string,rank?:number,age?:number,form?:number,wins?:number,champion?:boolean,you?:boolean,pronoun?:Pronoun,quick?:number,grass?:number}
 horse:{name:string,sex?:'mare'|'gelding'|'stallion',age?:number,colour?:string,last?:{city:string,faults:number,out?:boolean,place?:number},
  // Its last show: how many there were with this rider, this one counted.
  farewell?:number}
 // Whoever is at the screen has ridden only a few such rounds, so what things cost is said.
 learner?:boolean
 // What the rounds before this one have left: your own faults, your place with them, how far you
 // are in front of the next one or behind the first.
 sum?:{carry:number,lie:number,cushion?:number,chase?:number}
 // Two riders on one computer, in turns: this is the first of them or the second.
 duo?:1|2
 // The board is a list of names and times, as on the short course against the clock. Everybody
 // on it is clear, so nobody counts them.
 timed?:boolean
 // Who rides beside him there, and that one's time. A rail costs seconds in it and no faults.
 beside?:{name:string,time:number}
 // The clear round that brought this pair back for the jump-off.
 first?:{time:number,limit:number}
}
