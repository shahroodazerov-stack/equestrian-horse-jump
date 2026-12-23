// How strong the other riders are: one number from 0 to 110. It changes them
// and nothing else. The horse, the fences, the prizes and the world list stay
// as they are.
//
// 100 is the sport as it is. How many riders are clear in the first round at
// each height was counted in real results (`sport`) and tests/career/level.test.ts
// holds the fields against it. Nothing in here comes from web, so that the first
// minutes of the game can use it before there is a career.
export type Lang='en'|'de'
export const weakest=0,strongest=110,real=100
// The number, how often a rail falls beside a real field, and how fast they
// are against the clock. One line for every rung, smooth in between.
const rungs:readonly (readonly [level:number,rails:number,pace:number])[]=[
 [0,2.5,.87],[20,2.15,.895],[50,1.7,.935],[80,1.34,.973],[100,1,1],[110,.66,1.024]]
// What the rungs are called. The number stands beside the word on every page.
export const words:readonly {from:number,at:number,en:string,de:string,about:{en:string,de:string}}[]=[
 {from:0,at:20,en:'First shows',de:'Erste Turniere',about:{en:'They take their time, and rails fall.',de:'Sie lassen sich Zeit, und Stangen fallen.'}},
 {from:35,at:50,en:'National',de:'National',about:{en:'A clear round is worth a place.',de:'Eine Nullrunde bringt eine Platzierung.'}},
 {from:65,at:80,en:'International',de:'International',about:{en:'You need a clear round and a plan for the jump-off.',de:'Du brauchst eine Nullrunde und einen Plan für das Stechen.'}},
 {from:92,at:100,en:'As in real life',de:'Wie im echten Sport',about:{en:'As many clear rounds as at real shows of the same height.',de:'So viele Nullrunden wie auf echten Turnieren derselben Höhe.'}},
 {from:106,at:110,en:'The day of their life',de:'Der Tag ihres Lebens',about:{en:'Every one of them has the best day of the year.',de:'Jeder von ihnen hat den besten Tag des Jahres.'}}]
export const whole=(n:number)=>Math.min(strongest,Math.max(weakest,Math.round(Number.isFinite(n)?n:real)))
export const wordAt=(n:number)=>words.filter(w=>w.from<=whole(n)).at(-1)!
export const wordOf=(n:number,l:Lang='en')=>wordAt(n)[l]

// A curve through the rungs without a kink and without a bump (Fritsch and
// Carlson 1980), so that one more is always a little more and never a jump.
const slopes=(k:1|2)=>{
 const d=rungs.slice(1).map((b,i)=>(b[k]-rungs[i][k])/(b[0]-rungs[i][0]))
 return rungs.map((_,i)=>!i?d[0]:i===d.length?d[i-1]:2*d[i-1]*d[i]/(d[i-1]+d[i]))
}
const tilt={1:slopes(1),2:slopes(2)}
function along(k:1|2,n:number){
 const x=Math.min(strongest,Math.max(weakest,n)),i=Math.min(rungs.length-2,rungs.filter(r=>r[0]<=x).length-1),a=rungs[i],b=rungs[i+1],w=b[0]-a[0],t=(x-a[0])/w,m=tilt[k]
 return a[k]*(1+2*t)*(1-t)**2+w*m[i]*t*(1-t)**2+b[k]*t*t*(3-2*t)+w*m[i+1]*t*t*(t-1)
}
export type Field={rails:number,pace:number}
export const field=(n:number):Field=>({rails:along(1,n),pace:along(2,n)})

// Forgiving, True to life and Hard of careers from before the number, as the
// numbers that feel the same. Measured over whole fields, not chosen:
// npx tsx tools/career/strength.ts old
export const before=[86,99,108] as const
// The number of a career. `hard` is what an older save has.
export const levelOf=(y:{level?:number,hard?:number}):number=>y.level!==undefined?whole(y.level):before[y.hard as 0]??real

// Clear first rounds in real results, as a share of all who started. 1.10 to
// 1.50 m: counted on 23 December 2026 in the 67 classes of two South African
// shows (Championships 2025, Easter Festival 2021), 2,958 starts, from the lists
// of sashowjumping.co.za. 1.60 m: between the 18 % of La Baule since 2015 and
// the 30 % of the courses that one of the best horses met in 2021, both from
// EquiRatings, and the 11 of 50 of one Grand Prix in Fontainebleau.
export const sport:Readonly<Record<number,number>>={110:.53,120:.52,130:.47,135:.48,140:.31,150:.25,160:.24}
const shareAt=(tall:number)=>{
 const h=Object.keys(sport).map(Number),a=h.filter(x=>x<=tall).at(-1)??h[0],b=h.find(x=>x>=tall)??h.at(-1)!
 return a===b?sport[a]:sport[a]+(sport[b]-sport[a])*(tall-a)/(b-a)
}
// Share of clear first rounds that a field of this strength has at this height.
export const clearAt=(n:number,tall:number)=>shareAt(tall)**field(n).rails
// The number at which the others knock down about as many as somebody who had
// `down` rails over `fences` fences. For the first course of the game: a guess
// that starts careful, because one course says little.
export function like(o:{down:number,fences:number,tall:number}):number{
 const each=(o.down+.5)/(o.fences+4),theirs=-Math.log(shareAt(o.tall))/12;let n=real
 while(n>10&&theirs*field(n).rails<each)n--
 return n
}

// --- After a few classes -------------------------------------------------------------
// What a class says about the number: the place, 0 without one, and how many
// started.
export type Seen={n:number,of:number}
export const asks={least:6,looks:10} as const
export type Tip={to:number,wins:number,three:number,best:number,classes:number,easy:boolean}
// Looks at the last ten results ridden at `now`. Nothing if they are about
// right: a win now and then, a place among the first third more often than not.
export function tip(list:readonly Seen[],now:number):Tip|undefined{
 const last=list.slice(-asks.looks),n=last.length;if(n<asks.least)return
 const wins=last.filter(q=>q.n===1).length,three=last.filter(q=>q.n&&q.n<4).length,best=Math.min(...last.map(q=>q.n||q.of))
 const mean=last.reduce((s,q)=>s+(q.n?(q.n-.5)/Math.max(1,q.of):1),0)/n,easy=wins/n>=.4||wins/n>=.3&&mean<.15,lost=!wins&&three/n<.15&&mean>.6
 if(!easy&&!lost)return
 const step=easy?4+Math.round(14*(wins/n-.25)+16*Math.max(0,.2-mean)):-(4+Math.round(26*(mean-.55))),to=whole(now+step)
 return to===whole(now)?undefined:{to,wins,three,best,classes:n,easy}
}
