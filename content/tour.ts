import {rideable} from './distances'
import {arc,gate,lazyList,length,type Course,type Gate,type P} from './courses'

// Each line has a south and north abscissa. Paired turns meet the
// longitudinal lines at a vertical tangent. The middle of a line can
// cross another line, so keep the crossings clear when placing fences.
export type TourPlan=Plan
type Plan=[name:string,south:number[],north:number[],ends:number[],stations:number[][],water:number]
const plans:Plan[]=[
 ['Attica Cup',[-34,-11,12,34],[-34,12,-11,34],[30,-34,30],[[-30,-12,-1,18],[17,-18],[-15,16],[17,1,-15,-26]],8],
 ['Emperor’s Trophy',[34,11,-12,-34],[34,10,-14,-34],[36,-32,38],[[-30,-9,12,23],[21,3,-8,-19],[-19,1,20],[24,5,-11,-28]],10],
 ['Foothills Classic',[-33,12,-11,34],[-33,-11,12,34],[37,-32,37],[[-32,-14,5,23],[23,-18],[-19,20],[21,10,-9,-26]],3],
 ['Liffey Challenge',[32,9,-14,-36],[32,12,-8,-30],[31,-36,39],[[-27,-7,13],[17,-3,-14,-25],[-20,-9,9,24],[23,6,-11,-27]],2],
 ['Pine Terrace',[-32,-10,13,35],[-32,13,-10,35],[28,-36,28],[[-31,-15,1,12],[15,-19,-30],[-16,15],[14,-2,-13,-24]],0],
 ['Grand Nave',[35,13,-9,-32],[35,6,-16,-37],[36,-39,35],[[-28,-7,4,21],[22,4,-14,-25],[-25,-4,15],[21,3,-8,-26]],0],
 ['Yacht Club Cup',[-31,-9,11,32],[-31,-11,10,35],[39,-37,33],[[-32,-11,10,21],[25,5,-14,-25],[-21,0,20],[18,-1,-18,-29]],0],
 ['Pearl Classic',[34,-12,11,-35],[34,11,-12,-35],[34,-33,34],[[-31,-15,-4,17],[19,-19],[-18,17],[19,8,-11,-22]],0],
 ['Palexpo Masters',[-36,-16,6,31],[-36,-12,12,34],[37,-35,36],[[-29,-10,8,19],[22,5,-6,-17],[-22,-3,15],[23,4,-16,-27]],0],
 ['Chelsea Trophy',[33,11,-11,-33],[33,-11,11,-33],[29,-35,29],[[-31,-14,-3,14],[16,-18],[-15,15],[16,-1,-12,-28]],0]
]
const sprints:Plan[]=[
 ['Laurel sprint',[-31,-9,29],[-31,-9,29],[35,-29],[[-24,0,15],[17,6,-15],[-13,9,26]],0],
 ['Kaiser sprint',[30,6,-29],[30,5,-30],[24,-33],[[-29,-9,8],[9,-12],[-17,-6,17]],0],
 ['Spruce sprint',[-34,1,23],[-34,2,30],[29,-37],[[-27,-5,12],[14,-6,-20],[-19,2,13]],0],
 ['Clover sprint',[-29,-8,20],[-29,-7,33],[37,-22],[[-24,-1,10],[21,-5],[-8,12,29]],0],
 ['Borghese sprint',[31,-2,-28],[31,-4,-30],[26,-27],[[-25,-4,7],[10,-10],[-11,10,28]],0],
 ['Vault sprint',[-26,5,34],[-26,16,35],[27,-33],[[-24,3,14],[11,0,-16],[-18,4,24]],0],
 ['Marina sprint',[27,6,-21],[27,4,-30],[40,-25],[[-29,-11,9,20],[25,-8],[-9,11,28]],0],
 ['Moonlit sprint',[-32,7,31],[-32,-5,27],[33,-34],[[-24,-4,16],[16,-3,-14],[-17,7,25]],0],
 ['Lac sprint',[35,2,-21],[35,15,-33],[31,-34],[[-26,-3,8],[15,-10],[-18,0,17,28]],0],
 ['Thames sprint',[-28,-4,34],[-28,2,26],[24,-30],[[-29,-9,8],[8,-14],[-15,7,18]],0]
]
export function build([name,south,north,ends,stations,water]:Plan,site:number,off:boolean,asDrawn=false):Course{
 const heights=[1.25,1.34,1.29,1.39,1.31,1.37,1.27]
 const start:P=[south[0],-47],route:P[]=[start],g:Gate[]=[gate(start,[0,1])]
 let num=0
 for(const [i,row] of stations.entries()){
  const sign=i%2?-1:1
  const from=ends[i-1]??start[1],to=ends[i]??(sign*45)
  const a=sign===1?south[i]:north[i],b=sign===1?north[i]:south[i]
  const point=(v:number):P=>{
   const t=(v-from)/(to-from)
   return [a+(b-a)*t*t*(3-2*t),v]
  }
  const n=Math.ceil(Math.hypot(to-from,b-a)/.42)
  for(let j=1;j<=n;j++)route.push(point(from+(to-from)*j/n))
  // Along the line the plan counts metres from the middle of the ring, up on the
  // way there and down on the way back. The bend of the line is small enough.
  const parts:number[]=[];row.forEach((v,k)=>parts.push(Math.abs(v-row[k-1])<13?parts[k-1]+1:Math.abs(v-row[k+1])<13?1:0))
  const wide=parts.map((part,k)=>g.length+k===water?2.75:!part&&(g.length+k+site)%3===1?1.04:0)
  const placed=asDrawn?row:rideable(row.map(v=>sign*v+100),wide,parts.map(p=>p>1)).map(v=>sign*(v-100))
  for(const [j,v] of placed.entries()){
   const t=(v-from)/(to-from),dx=6*t*(1-t)*(b-a)/(to-from)
   const y=sign/Math.hypot(1,dx)
   const part=parts[j]
   if(part<2)num++
   const effort=g.length,style=effort===1?1:(num*3+site+(off?1:0))%7
   const open=water===effort,spread=!part&&(effort+site)%3===1
   const h=heights[(effort+2*site)%7]
   g.push(gate(point(v),[dx*y,y],num,open?.12:h,open?2.75:spread?1.04:0,style,part,open?2:1,open?4.8:4.3))
  }
  if(i<ends.length){
   const next=sign===1?north[i+1]:south[i+1],theta=b<next?Math.PI:0
   arc(route,(b+next)/2,to,Math.abs(b-next)/2,theta,theta+sign*Math.sign(b-next)*Math.PI)
  }
 }
 g.push(gate(route.at(-1)!,[0,off?1:-1],num+1))
 const len=length(route)
 return {id:'gp'+site+(off?'s':'m'),name,question:'',mode:off?3:0,night:false,route,g,spawn:[start[0],-54],yaw:0,len,limit:Math.ceil(len/(off?6.12:5.52))}
}
export const rounds=(site:number,asDrawn=false)=>[build(plans[site],site,false,asDrawn),build(sprints[site],site,true,asDrawn)]
export const tour=lazyList(plans.length,i=>rounds(i))
