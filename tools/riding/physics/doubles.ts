// Two fences in a line. How far he misses the spot at the second one when
// nobody helps, for the distances that courses are built to.
import {Core,Happens,module,neutral,row,head,single,straight,quiet,St,Dev,type Jump} from './lib'
const wasm=await module()
const real:Record<string,number>={'one stride':7.5,'two strides':11,'three strides':14.6,'four strides':18.2,'five strides':21.8}
const first=(speed:number,h:number,l:number)=>{ // where the first fence has to stand so that he meets it well
 let at=34
 for(let i=0;i<9;i++){
  const core=new Core(wasm,straight([[at,h,l]]));core.tune({canter:speed,boldBase:6,eyeOff:0});let off=9
  while(!core.state[29]&&core.state[0]<1500&&off===9){const k=quiet();k[1]=.5;k[3]=.55;if(core.state[St.Left]*core.state[9]/core.state[4]<.2)k[5]=8;core.step(k,e=>{if(e.type===Happens.TakeOff)off=e.jump!.off})}
  if(Math.abs(off)<.01)break;at-=off===9?-.7:off
 }
 return at
}
console.log(head('at 5.9 m/s','landing','hind feet','first stride',...Object.keys(real).map(k=>k+' '+real[k]+' m')))
for(const [h,l,m=0] of [[1.1,0],[1.1,1],[1.1,0,1],[1.3,0],[1.3,1.2],[1.3,0,1.2],[1.5,0],[1.5,1.5],[1.5,0,1.5]]){
 const cells:string[]=[];let landing=0,stand=0,one=0
 for(const d of Object.values(real)){
  const at=first(5.9,h,l),core=new Core(wasm,straight([[at,h,l],[at+l+d,h,m]])),s=core.state
  core.tune({canter:5.9,boldBase:6,eyeOff:0,shyOften:0,buckOften:0})
  let asked=0;const jumps:Jump[]=[];let landed=0;const wraps:number[]=[];let phase=0
  while(!s[29]&&s[0]<1700&&jumps.length<2){
   const k=quiet();k[1]=.5;k[3]=.55
   if(s[19]<0&&s[20]>=0&&s[St.Left]>=0&&s[St.Left]*s[9]/s[4]<.2&&asked!==s[20]){k[5]=8;asked=s[20]}
   core.step(k,e=>{if(e.type===Happens.TakeOff)jumps.push(e.jump!);if(e.type===Happens.Landing){landed=s[2];phase=0}})
   if(landed&&s[7]<phase&&wraps.length<2)wraps.push(s[2]);phase=s[7]
  }
  if(process.argv[2]==='-v')console.log(h,l,d,'first off',jumps[0]?.off.toFixed(2),'lands',(landed-(-50+at+l)).toFixed(2),'under',(wraps[0]-landed).toFixed(2),'one',(wraps[1]-wraps[0]).toFixed(2),'left',jumps[1]?.dist?.toFixed(2))
  landing=landed-(-50+at+l);stand=wraps[0]-landed;one=wraps[1]-wraps[0]
  cells.push(jumps[1]?`${jumps[1].off.toFixed(2)} (${jumps[1].strides-1})`:'–')
 }
 console.log(row(h.toFixed(2)+(l?' × '+l:'')+(m?', then × '+m:''),landing,stand,one,...cells))
}
