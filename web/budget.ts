// Measure intervals between actual draws, not polls of a capped loop.
// Only the live view uses this controller. Replays and explicit presets
// hold a fixed resolution. None of these values reach the riding model.
//
// A slow machine draws the scene with fewer points. The finished picture keeps
// its size, and the gathering in web/broadcast.ts fills it from the last pictures,
// so a step is hardly seen and can come at once. Only when fewer points do not
// help, or there are none left to give, the crowd and the trees move less often.
export const relief={part:1}
// The width of the scene as a share of the width of the picture. Each step has a sixth to a
// fifth fewer points than the one before. Under .58 the reins and the eye of the horse go.
export const parts=[1,.92,.84,.76,.7,.64,.58] as const
// The clock of the card. After a step its last answers are about another picture.
export type Clock={readonly ms:number|undefined,forget():void}
// What a ride shows of the computer, once a second: how long the card worked, if it says so, and at which share of the points.
export type Seen={card:number|undefined,part:number}
const few=9 // pictures that are measured before a step: .36 s at 40 ms, .22 s at 24
export class FrameBudget{
 private samples=new Float64Array(few)
 private sampleCount=0
 private sampleHead=0
 private sorted=new Float64Array(few)
 private missed:number[]=[]
 private prior=0
 private ready=0
 private good=0      // since when every picture has come in time
 private patience=5  // seconds in time before a step back is tried. More after each that was wrong
 private tried=0     // when that was
 private native=1
 private soft=false
 private before=0    // what a picture took before the last step down
 private from=0      // and where it stood
 private idle=0      // fewer points did not help, the processor is what is late: until then no more of them
 private at=0
 private clock?:Clock
 private doubt=0     // since when the card is asked again whether it is to blame
 // Slow with the fewest points and the least detail, in looks of 21 pictures.
 // Only prepareRide clears it, and Auto then builds a simpler picture (web/view/auto.ts).
 worn=0
 readonly seen:Seen[]=[]
 private noted=0
 level=0
 scale=1
 get part(){return parts[this.at]}
 reset(scale:number,software:boolean){
  this.native=this.scale=scale
  this.soft=software
  this.level=this.at=this.from=this.before=this.tried=this.idle=this.doubt=0;this.patience=5
  relief.part=1
  this.skip()
 }
 skip(){
  this.prior=0;this.sampleCount=this.sampleHead=0;this.missed.length=0;this.ready=0;this.good=0
 }
 private points(at:number,ms:number){
  this.at=at;relief.part=parts[at];this.clock?.forget();this.sampleCount=this.sampleHead=0;this.missed.length=0;this.good=0
  // The first pictures after a step are those that were under way.
  this.ready=ms+60
 }
 // `clock` knows how long the graphics card worked on a picture, where the browser says so (web/view/card.ts).
 frame(ms:number,capped:boolean,protect:boolean,clock?:Clock){
  this.clock=clock;const card=clock?.ms
  const interval=ms-this.prior
  const warm=!this.prior
  this.prior=ms
  if(warm||interval>750||interval<=0){this.sampleCount=this.sampleHead=0;this.good=0;return}
  if(ms<this.ready)return
  // One in twenty that comes a beat late is a judder that no mean shows. One in two seconds is not.
  while(this.missed.length&&ms-this.missed[0]>2000)this.missed.shift()
  if(interval>(capped?48:24))this.missed.push(ms)
  if(ms-this.noted>1000){this.noted=ms;this.seen.push({card,part:this.part});if(this.seen.length>90)this.seen.shift()}
  this.samples[this.sampleHead]=interval
  this.sampleHead=(this.sampleHead+1)%few
  if(this.sampleCount<few)this.sampleCount++
  if(this.sampleCount<few)return
  // Collect data during a jump, defer any visible change until landing.
  if(protect)return
  // Without the two slowest, which are somebody else's hiccup, and the quickest. The mean and
  // not the middle: a display of sixty shows a machine of 24 ms as 17 and 33 in turn.
  const s=this.sorted
  for(let i=0;i<few;i++){
   const v=this.samples[i]
   let j=i-1
   while(j>=0&&s[j]>v){s[j+1]=s[j];j--}
   s[j+1]=v
  }
  let sum=0
  for(let i=1;i<few-2;i++)sum+=s[i]
  const mid=sum/(few-3)
  // Late: under fifty pictures a second, or under twenty-seven where thirty are asked for.
  // Keep native 1.0 crisp on Cinematic unless the GPU genuinely misses its frame budget.
  const goal=capped?33.4:16.7,often=this.missed.length>4,late=mid>(capped?37:20)||often
  if(!late){
   this.doubt=0
   if(!this.good)this.good=ms
   if(!this.at&&!this.level)return
   // Where the card has told how long it works, one knows what the next step would take, and mostly need not try it to
   // find out. But a card with little to do goes slower to save power, so a no is a longer wait and not for ever.
   const next=!this.level&&card?3+Math.max(0,card-3)*(parts[this.at-1]/this.part)**2:undefined
   if(ms-this.good<this.patience*(next===undefined?1:next<goal*.75?.3:next>goal*.92?3:1)*1000)return
   // In time for a while. On a display of sixty nobody can see how much is left,
   // so one step is tried. If that was wrong, the next try has to wait more than twice as long.
   this.tried=ms;this.before=0
   if(this.level){this.good=ms;this.level--;return this.change()}
   this.points(this.at-1,ms);return
  }
  this.good=0
  if(this.tried&&ms-this.tried<3000){this.patience=Math.min(120,this.patience*2.5);this.tried=0}
  // Did the last step help? It should have brought a third of what fewer points can bring.
  if(this.before&&mid>this.before-.33*(this.before-3)*(1-(this.part/parts[this.from])**2)){this.idle=ms+20000;this.before=0;this.points(this.from,ms);return}
  this.before=0
  // The card is done long before the picture comes: the processor is what is late, and fewer points would only blur.
  // The answers may be from before the heavy corner, so it is asked once more first.
  if(this.doubt&&card===undefined&&ms-this.doubt<600)return
  if(card!==undefined&&card<goal*.78&&card<mid*.65){
   if(!this.doubt){this.doubt=ms;clock!.forget();return}
   this.idle=ms+5000
  }
  this.doubt=0
  if(!this.soft&&ms>this.idle&&this.at<parts.length-1){
   // As far as it needs in one go, if the time went into the points. A little of it never does.
   const work=card!==undefined&&card>goal*.78?card:mid,want=parts[this.at]*Math.sqrt(Math.max(.2,(goal*.94-3)/(Math.max(work,goal)-3)))
   let to=this.at+1;while(to<parts.length-1&&parts[to]>want)to++
   this.before=mid;this.from=this.at;this.points(to,ms);return
  }
  if(this.level>=2){if(mid>28&&!capped&&!this.soft)this.worn+=few/21;this.sampleCount=this.sampleHead=0;return}
  this.level++;this.sampleCount=this.sampleHead=0;this.missed.length=0;this.ready=ms+2750
  return this.change()
 }
 private change(){return {level:this.level,scale:this.scale}}
}
