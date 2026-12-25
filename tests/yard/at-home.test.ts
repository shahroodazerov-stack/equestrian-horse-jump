// A mare in foal stays at home, and the way to the next show knows it: no show is offered
// that she would be refused at. Run: npx tsx tests/yard/at-home.test.ts
import {strict as ok} from 'node:assert'
import {barredFor} from '../../content/yard/breeding'
import {kept} from '../../web/yard/calendar'
import {hooks} from '../../web/yard/hooks'
import {waited} from '../../tools/yard/waited'
import * as K from '../../web/career'
import {blank} from '../../web/career/facts'
import {join} from '../../web/career/desk'
import {inTime,ready} from '../../web/career/onward'
import {due,propose} from '../../web/career/plan'
import {inWeek} from '../../content/season-plan'

// As web/yard/feature.ts does it in the game.
hooks.barred=(y,h,season)=>{const why=kept(y as K.State,h as K.Horse,season);return why?barredFor(why,h.name):''}
let asked=0,free=0
for(const weeks of [2,10,30,46])for(const season of [1,2]){
 const c=waited(weeks),y=c.state!,m=blank(),mare=y.horses[0];c.season=season;join(c,m)
 for(let n=0;n<30&&c.season===season;n++){
  const show=inWeek(season,y.week).find(s=>K.admission(c,s).open&&!s.level);if(!show){K.endWeek(c);continue}
  const p=propose(c,m),stop={...p.stops[0],show:show.id,week:y.week,h:[mare.id]};p.stops=[stop];p.season=season
  const why=K.stays(c,mare),to=ready(c,p);asked++
  if(why){free++;ok.equal(to,undefined,`${why} And yet the lorry leaves.`);ok.deepEqual(due(c,p)?.h,[]);ok.equal(inTime(c,stop),false);ok.equal(K.arrive(c,show.id,[mare.id]),why)}
  else if(to)ok.equal(K.arrive(c,to.show.id,to.h),'')
  K.endWeek(c)
 }
}
ok.ok(free>40&&asked>free,`${free} of ${asked}`)
console.log(`At home: ${free} of ${asked} weeks a mare stays, and nobody is asked to leave with her`)
