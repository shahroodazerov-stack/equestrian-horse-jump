// Which photographs of the menus are older than what they show: the place, the horse or the rider.
//   node tools/shoot/stale.mjs            the places that have changed since, the oldest first
//   node tools/shoot/stale.mjs --names    only their names, for menu.mjs
// It reads the dates of the commits. What stands behind a name is the last change to it.
import {execFileSync} from 'node:child_process'
import {readdirSync} from 'node:fs'
const git=(...a)=>execFileSync('git',a,{encoding:'utf8',maxBuffer:1e8}).trim()
const drawn=readdirSync('web/arena'),town=(...n)=>drawn.filter(f=>n.some(k=>f.startsWith(k))).map(f=>'web/arena/'+f)
// The files that draw each place, in the order of content/circuit.ts.
const files=['athens','aachen','calgary','dublin','rome',['paris','palais','fences-paris'],'monaco','doha','palexpo','london','hickstead','versailles','chantilly','labaule','hamburg','stockholm','stgallen','rotterdam','falsterbo','wellington','miami','newyork','mexico','rio','shanghai','tokyo','sydney','alula','tropez','cascais','vejer','barcelona'].map(n=>town(...[n].flat()))
const last=paths=>{const [at,id,...said]=git('log','-1','--format=%ct %h %s','--',...paths).split(' ');return {at:+at||0,id,said:said.join(' ')}}
const pair=[['the horse',['web/horse','web/hide.ts','web/tail.ts']],['the rider',['web/costume','web/pair.ts','web/rider.ts']],['the light',['web/light']]].map(([what,p])=>({what,...last(p)}))
const day=s=>new Date(s*1000).toISOString().slice(5,16).replace('T',' '),list=files.flatMap((f,i)=>{
 if(!f.length)throw Error('No file draws place '+i)
 const photo=last([`public/venues/${i}.webp`]),place=last(f),newer=[{what:'the place',...place},...pair].filter(q=>q.at>photo.at)
 return newer.length?[{i,photo,newer}]:[]
}).sort((a,b)=>a.photo.at-b.photo.at)
if(process.argv.includes('--names'))console.log(list.filter(q=>q.newer[0].what==='the place').map(q=>q.i).join(' '))
else{
 for(const {i,photo,newer} of list)console.log(String(i).padStart(2),day(photo.at),' older than '+newer.map(q=>q.what).join(', ')+(newer[0].what==='the place'?`: ${newer[0].id} ${newer[0].said}`:''))
 console.log(list.length?list.length+' of '+files.length+' photographs are older than what they show':'Every photograph shows today’s game')
}
