// What a slow picture sounds like. The camera runs slower and so does the tape: every hoof, the pole
// and his breath come later, deeper and a little duller, and nothing is left out. Not as deep as the
// picture is slow, for at an eighth of the pace a hoof would be a rumble that no loudspeaker plays.
export type Slowed={rate:number,cut?:number}
const {max,min}=Math
export const deeper=(pace:number)=>max(.46,pace**.5)
export const slowed=<T extends Slowed>(h:T,pace:number):T=>pace>=1?h:{...h,rate:h.rate*deeper(pace),cut:min(h.cut??2e4,15000*deeper(pace)**1.4)}
// When a list of hits is due, seconds of the sound card. They come with the picture that shows them.
// Two of one stride stay as far apart as they are seen, and none overtakes the one before.
export class SlowClock{
 private latest=-Infinity
 reset(){this.latest=-Infinity}
 times(list:readonly {tick:number}[],tick:number,now:number,pace:number){
  return list.map(h=>this.latest=max(this.latest+.0005,now+.003,now+.024-(tick-h.tick)/120/pace))
 }
}
