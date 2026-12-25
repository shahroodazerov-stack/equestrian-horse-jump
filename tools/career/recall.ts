// What a fence that a horse remembers does to a round: looks, how hard, stops, clear rounds.
//   RIDE22=module npx tsx tools/career/recall.ts SKILL HELP ROUNDS HEIGHT THING Z[,Z…] [knob:value,…]
import {round,rounds,entitled,clear,knobs} from '../riding/round'
import {presets,St} from '../../content/ride-events'
import {stops as sites} from '../../content/circuit'
import {skills} from '../riding/players'
import {knownOf,thingsAt,type Thing} from '../../web/career/recall/rules'
const [who='good',help='expert',n='40',tall='130',thing='wall',zs='0,-0.5,-1',turned='']=process.argv.slice(2),on=Number(process.env.AT??tall)
const DOUBT=+(process.env.DOUBT??0),LEG=+(process.env.LEG??0),NOLEG=+(process.env.NOLEG??0)
for(const z of zs.split(',').map(Number)){
 let m=0,c=0,stops=0,home=0,time=0,there=0,look=0,at=0,waver=0,slow=0,k_=0,rails=0
 const all=thing==='all'
 for(const [k,e] of rounds(Number(tall),Number(n)*(all?1:3)).map(e=>{const site=+(/^masters1(\d\d)/.exec(e.course.id)?.[1]??0);return {...e,course:{...e.course,circuit:{site,mount:0,sand:sites[site].sand}}}}).filter(e=>all||e.course.g.some(g=>thingsAt(e.course,g).includes(thing as Thing))).slice(0,Number(n)).entries()){
  const mine=e.course.g.map(g=>all?!!g.k:thingsAt(e.course,g).includes(thing as Thing)),known=all?mine.map(v=>v?z:0):knownOf({[thing]:{z}},e.course)
  const near=new Map<number,number>(),v=new Map<number,number>()
  const q=round(e.course,skills[who as 'good'],{seed:3000+k,traits:entitled(on),help:presets[help as 'club'],known,taught:process.env.TAUGHT?.split(',').map(Number),tune:knobs(turned),act:(s,m_,sim)=>{const i=s[24];if(DOUBT)sim.tune({doubtLook:.65*(1+DOUBT*Math.min(1,1.5*Math.max(0,-(known?.[i]??0))))});if(LEG&&s[St.LookAt]===i&&s[19]<0&&s[St.Left]>.6){m_[1]=1;m_[8]=m_[9]=Math.max(m_[8]??0,LEG)};if(NOLEG&&mine[i]&&s[19]<0&&s[St.Left]>=0&&s[St.Left]<6){m_[8]=m_[9]=0;m_[1]=0};if(mine[i]&&s[19]<0&&s[St.Left]>=0&&s[St.Left]<5){near.set(i,Math.max(near.get(i)??0,s[St.Wavers]));v.set(i,Math.min(v.get(i)??99,s[4]))}}})
  for(const f of q.fences)if(mine[f.i]){there++;look+=f.look;at+=+!!f.stop;rails+=+f.rail;waver+=near.get(f.i)??0;slow+=v.get(f.i)??0;k_++}
  m++;c+=+clear(q);stops+=q.stops;if(q.status===1){home++;time+=q.time}
 }
 console.log([who,help,tall+' on '+on,thing,'z '+z,'clear '+Math.round(100*c/m)+' %','stops '+(stops/m).toFixed(2),'home '+Math.round(100*home/m)+' %','time '+(time/home).toFixed(1),'| there: look '+(look/there).toFixed(2),'wavers '+(waver/k_).toFixed(2),'slowest '+(slow/k_).toFixed(2),'stop '+(100*at/there).toFixed(1)+' %','rail '+(100*rails/there).toFixed(1)+' %','of '+there].join('  '))
}
