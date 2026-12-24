// The rides of the tests all follow the track at one pace, and then a good part
// of the lines never gets a turn: front rails, wide turns, a foot in the water.
// This takes a Grand Prix and changes what happened at the fences by the dice,
// in the jumps and in the moments alike, and lets the two talk about that.
import {dice} from '../../content/people'
import {comment,fresh,type Tongue} from '../../web/show/commentary'
import {logOf,ranking} from '../../web/show/facts'
import type {Jump,Moment,Reader} from '../../web/show/moments'
import type {Went} from '../../web/show/situation'
import {rest,type Class,type Round} from './gp'

export function upset(tongue:Tongue,cls:Class,seed:number,wildest=.16):Class{
 const r=dice('upset',seed),memory=fresh(),boards={first:[] as Went[],second:[] as Went[],jumpoff:[] as Went[]},falls={first:{} as Record<number,number>,second:{} as Record<number,number>,jumpoff:{} as Record<number,number>}
 const rounds=cls.rounds.map((old):Round=>{
  // Copied in one go, so that the moments still point at the same jumps.
  const {jumps,moments}=structuredClone({jumps:old.reader.jumps,moments:old.reader.moments}) as {jumps:Jump[],moments:Moment[]},stage=old.sit.class.stage,wild=r()*wildest
  for(const j of jumps){
   if(!j.land)continue
   j.speed*=.84+.36*r();if(Math.abs(j.turn)>60)j.radius*=.6+r();if(r()<.4)j.balance=.3+.7*r();if(r()<.12)j.aid=.2;j.straight*=.5+1.5*r();if(r()<.2&&j.part!==2&&j.part!==3)j.strides=Math.max(1,j.strides+(r()<.5?-1:1))
   const k=moments.findIndex(m=>m.jump===j&&(m.kind==='clear'||m.kind==='land')),more=(from:number)=>{for(const m of moments.slice(from))m.faults+=4}
   if(j.kind==='water'){
    if(!j.wet&&r()<.3){j.wet=true;moments[k].kind='land';more(k);moments.splice(k,0,{...moments[k],kind:'splash',tick:j.land-1,value:4})}
    continue
   }
   if(j.touched||r()<wild){
    if(!j.touched){
     j.touched=true;j.air=-.02-.12*r()
     if(r()<.75){j.down=true;moments[k].kind='land';more(k+1);moments.splice(k+1,0,{...moments[k],kind:'rail',tick:j.land+12,faults:moments[k].faults+4,value:4});moments.splice(k,0,{...moments[k],kind:'knock',tick:j.land-20,value:1})}
     else moments.splice(k,0,{...moments[k],kind:'rub',tick:j.land-20,value:.3})
    }
    j.leg=Math.floor(r()*4);if(j.kind==='oxer')j.plane=Number(r()<.6)
   }
  }
  moments.sort((a,b)=>a.tick-b.tick)
  const end=moments.find(m=>m.kind==='finish'||m.kind==='out')!,went=boards[stage],sit={...old.sit,went:went.slice(),falls:{...falls[stage]}},reader={jumps,moments} as unknown as Reader,before=structuredClone(memory)
  const talk=comment(tongue,old.course,sit,seed,moments,memory,14,rest(sit))
  went.push({name:sit.rider.name,horse:sit.horse.name,nation:sit.rider.nation,faults:end.faults,time:Math.round(end.clock*100)/100,...(end.kind==='out'?{out:true}:{}),...logOf(reader)})
  for(const j of jumps)if(j.down||j.wet)falls[stage][j.gate]=(falls[stage][j.gate]??0)+1
  return {...old,sit,reader,talk,before,seed}
 })
 return {...cls,opening:{said:[]} as unknown as Class['opening'],name:cls.name+', upset',rounds,board:ranking(boards.first),off:ranking(boards.jumpoff),made:true}
}
