// The strap with the time and the plate of the voices lie at the lower left of the picture, and
// the pair goes by behind them. A man at the camera knows that and holds the frame a little to
// the side of it or lower: so little that nobody sees it, and no hoof and no tail is behind a
// plate. Everything is a share of the window, from its upper left corner.
export type Box={l:number,t:number,r:number,b:number}
export type Dot=readonly [x:number,y:number]
// What has to be free of the pair: metres before its middle and above the ground.
export const outline=[[-1.95,1.2],[-1.75,.75],[-1.45,.06],[-1,.03],[-.55,.06],[.35,.06],[.8,.03],[1.35,.08],[2.25,1.75],[1.75,2.2],[.1,2.62]] as const
// How many metres the picture is high: so many as asked for, and on an upright screen as many as it
// takes to have the horse in it from the tail to the muzzle.
export const spanFor=(high:number,aspect:number)=>Math.max(high,4.7/aspect)
const air=.012,edge={side:.035,top:.05,low:.985}
// How far the pair moves in the picture: `x` to the right and `y` up.
export function hold(plates:readonly Box[],dots:readonly Dot[]):{x:number,y:number}{
 let best={x:0,y:0},least=1e9
 for(let i=-8;i<=10;i++)for(let j=0;j<=7;j++){
  const x=.02*i,y=.015*j;let bad=0
  for(const [a,b] of dots){
   const u=a+x,v=b-y
   if(plates.some(p=>u>p.l-air&&u<p.r+air&&v>p.t-air&&v<p.b+air))bad+=1
   if(u<edge.side||u>1-edge.side||v<edge.top||v>edge.low)bad+=1.5
  }
  const price=8*bad/dots.length+Math.abs(x)+.8*y;if(price<least-1e-9){least=price;best={x,y}}
 }
 return best
}
