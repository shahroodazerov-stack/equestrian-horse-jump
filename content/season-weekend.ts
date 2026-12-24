// A show from the first warm-up to the last class: the words. Hanneke says them,
// the rules are in web/career/weekend.ts. Every number and every place in a
// sentence was counted there and nothing is made up here.
import {language} from './text'

export type Lang='en'|'de'
export const tongue=():Lang=>language==='de'?'de':'en'
type Say=Record<Lang,string>
// How much of a show you ride. What is left out costs nothing but what it would
// have given.
export type Much='grand'|'main'|'all'
export const muches:readonly Much[]=['grand','main','all']
export const muchName:Record<Much,Say>={grand:{en:'Only the Grand Prix',de:'Nur der Große Preis'},main:{en:'The main classes',de:'Die wichtigen Prüfungen'},all:{en:'Everything',de:'Alles'}}
export const muchAbout:Record<Much,Say>={
 grand:{en:'One class. You go early in it, and the horse has not seen the ring.',de:'Eine Prüfung. Du startest früh, und das Pferd kennt den Platz noch nicht.'},
 main:{en:'The class before it as well. It decides how late you start.',de:'Auch die Prüfung davor. Sie entscheidet, wie spät du startest.'},
 all:{en:'Every class your horses are ready for.',de:'Jede Prüfung, für die deine Pferde so weit sind.'}}
// At a star show the class before it decides who rides on Sunday.
export const grandLine:Say={en:'With its qualifier. The first places of it ride on Sunday.',de:'Mit der Qualifikation. Ihre ersten Plätze reiten am Sonntag.'}
export type Role='opening'|'qualifier'|'big'|'team'|'more'
export const roleName:Record<Role,Say>={opening:{en:'Opening class',de:'Eröffnung'},qualifier:{en:'Qualifier',de:'Qualifikation'},big:{en:'The big one',de:'Die große Prüfung'},team:{en:'For the team',de:'Für die Mannschaft'},more:{en:'One more class',de:'Noch eine Prüfung'}}
const dayNames:Record<Lang,string[]>={en:['Wednesday','Thursday','Friday','Saturday','Sunday'],de:['Mittwoch','Donnerstag','Freitag','Samstag','Sonntag']}
export const dayName=(n:number,l:Lang)=>dayNames[l][n]??''
// What a class gives to those after it. `day` is the day of the big one.
export function gives(r:Role,day:number,l:Lang):string{
 const d=dayName(day,l),de=l==='de'
 switch(r){
  case 'opening':return de?'Das Pferd sieht den Platz, und du siehst, welcher Sprung am meisten fällt.':'The horse sees the ring, and you see which fence falls most.'
  case 'qualifier':return de?`Entscheidet über die Startfolge am ${d}. Die Besten gehen zuletzt.`:`Decides the order of start on ${d}. The best go last.`
  case 'big':return de?'Die meisten Punkte und das meiste Geld.':'The most points and the most money.'
  case 'team':return de?'Drei andere rechnen mit deiner Runde.':'Three others count on your round.'
  default:return de?'Preisgeld und eine Runde mehr für das Pferd.':'Prize money, and one more round for the horse.'
 }
}

// --- The warm-up ------------------------------------------------------------
// `spot` good distances, `quiet` a fence from a quiet canter, `calm` nothing it
// looks at, `clean` a row without a touch, `double` through a combination.
export type GoalKind='spot'|'quiet'|'calm'|'clean'|'double'
export type Sort='upright'|'oxer'|'water'
export type Reason=
 {k:'stopped'|'looked',place:string}|{k:'waterAhead'}|{k:'rails',of:'upright'|'oxer'|'combination',n:number,all:number}
 |{k:'hot'}|{k:'shy'}|{k:'careless'}|{k:'ahead',what:'oxer'|'line'|'double',n:number}|{k:'height',tall:number}
export type Goal={k:GoalKind,of?:Sort,n:number,why:Reason}
const num:Record<Lang,string[]>={en:['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'],de:['kein','ein','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf']}
export const count=(n:number,l:Lang)=>num[l][n]??String(n)
export const up=(s:string)=>s[0].toUpperCase()+s.slice(1)
const some=(n:number,l:Lang)=>l==='de'?n===1?'einer':count(n,l):count(n,l)
export const high=(cm:number,l:Lang)=>(cm/100).toFixed(2).replace('.',l==='de'?',':'.')+'\u00a0m'
export const nth=(n:number,l:Lang)=>l==='de'?n+'.':n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]??'th')
export function goalText(g:Goal,l:Lang):string{
 const de=l==='de',N=up(count(g.n,l)),one=g.n===1
 switch(g.k){
  case 'spot':{const at=g.of==='oxer'?de?' am Oxer':' to an oxer':g.of==='upright'?de?' am Steilsprung':' to an upright':'';return de?`${one?'Eine gute Distanz':N+' gute Distanzen'}${at}.`:`${N} good distance${one?'':'s'}${at}.`}
  case 'quiet':return g.of==='oxer'?de?`${one?'Ein':N} Oxer aus ruhigem Galopp.`:`${N} oxer${one?'':'s'} from a quiet canter.`:de?`${N} Steilspr${one?'ung':'ünge'} aus ruhigem Galopp.`:`${N} upright${one?'':'s'} from a quiet canter.`
  case 'calm':return g.of==='water'?de?'Über den Wassergraben, ohne zu gucken.':'Over the water without a look at it.':de?`${N} ${one?'Sprung':'Sprünge'}, ohne zu gucken.`:`${N} fence${one?'':'s'} without a look at ${one?'it':'them'}.`
  case 'clean':return de?`${N} hintereinander, ohne anzuschlagen.`:`${N} in a row and not a touch.`
  case 'double':return de?'Durch die Kombination, ohne anzuschlagen.':'Through the combination without a touch.'
 }
}
export function whyText(r:Reason,horse:string,l:Lang):string{
 const de=l==='de'
 switch(r.k){
  case 'stopped':return de?`${horse} ist in ${r.place} am Wasser stehen geblieben.`:`${horse} stopped at the water in ${r.place}.`
  case 'looked':return de?`${horse} hat in ${r.place} ins Wasser geguckt.`:`${horse} had a look at the water in ${r.place}.`
  case 'waterAhead':return de?'In der Prüfung ist er auch.':'There is one in the class as well.'
  case 'rails':{const at={upright:de?'am Steilsprung':'at an upright',oxer:de?'am Oxer':'at an oxer',combination:de?'in der Kombination':'in a combination'}[r.of]
   if(r.n===r.all&&r.n>1)return de?`Die letzten ${count(r.n,l)} Stangen fielen ${at}.`:`The last ${count(r.n,l)} rails fell ${at}.`
   if(r.all===1)return de?`Die letzte Stange fiel ${at}.`:`The last rail fell ${at}.`
   return de?`Von den letzten ${count(r.all,l)} Abwürfen war${r.n===1?'':'en'} ${some(r.n,l)} ${at}.`:`${up(count(r.n,l))} of the last ${count(r.all,l)} rails fell ${at}.`}
  case 'hot':return de?`${horse} wird schnell heftig.`:`${horse} gets strong early.`
  case 'shy':return de?`${horse} guckt bei allem, was neu ist.`:`${horse} looks at everything that is new.`
  case 'careless':return de?`${horse} stört es nicht, wenn es klappert.`:`${horse} does not mind the noise of a rail.`
  case 'ahead':return r.what==='oxer'?de?`In der Prüfung ${r.n===1?'steht ein Oxer':`stehen ${count(r.n,l)} Oxer`}.`:`There ${r.n===1?'is one oxer':`are ${count(r.n,l)} oxers`} in the class.`
   :r.what==='line'?de?`In der Prüfung ${r.n===1?'kommt ein Sprung':`kommen ${count(r.n,l)} Sprünge`} kurz nach dem davor.`:`In the class ${count(r.n,l)} fence${r.n===1?' comes':'s come'} soon after the one before.`
   :de?`In der Prüfung ${r.n===1?'steht eine Kombination':`stehen ${count(r.n,l)} Kombinationen`}.`:`There ${r.n===1?'is one combination':`are ${count(r.n,l)} combinations`} in the class.`
  case 'height':return de?`Bei ${high(r.tall,l)} entscheidet die Distanz.`:`At ${high(r.tall,l)} it is the distance that decides.`
 }
}
export type Gift={trust:number,temper:number}
export function warmText(n:number,of:number,g:Gift,horse:string,l:Lang):string{
 const de=l==='de'
 if(!n)return de?`${of===2?'Keins von beiden':'Keins davon'}. Für die Prüfung ändert das nichts.`:`${of===2?'Neither of them':'None of them'}. It changes nothing for the class.`
 const got=de?n===of?`Alle ${count(of,l)}.`:`${n===1?'Eins':up(count(n,l))} von ${count(of,l)}.`:n===of?of===2?'Both.':`All ${count(of,l)}.`:`${up(count(n,l))} of ${count(of,l)}.`
 return got+' '+(g.temper?de?`${horse} vertraut dir heute etwas mehr und ist ruhiger.`:`${horse} trusts you a little more today and is quieter.`:de?`${horse} vertraut dir heute etwas mehr.`:`${horse} trusts you a little more today.`)
}
export const warmName:Say={en:'Warm-up',de:'Abreiten'}

// --- What the opening class shows, and the order of start ---------------------
export type Asks='last'|'line'|'combination'|'spread'|'turn'|'plain'
export type Lesson={fence:number,part?:number,down:number,of:number,asks:Asks,strides?:number,
 // The fence that asks the same in the big class, and its day.
 then?:{fence:number,part?:number,day:number,same?:1}}
const letter=(p?:number)=>p?' ABC'[p]:''
export function lessonText(q:Lesson,l:Lang):string{
 const de=l==='de',N=q.fence+letter(q.part),out:string[]=[]
 out.push(de?`Sprung ${N} fiel in ${q.of} Runden ${q.down===1?'einmal':(num.de[q.down]??q.down)+'mal'}.`:`Fence ${N} came down ${q.down===1?'once':q.down===2?'twice':count(q.down,l)+' times'} in ${q.of} rounds.`)
 out.push(({
  last:de?'Es ist der letzte.':'It is the last one.',
  line:de?`Er kommt ${count(q.strides??4,l)} Galoppsprünge nach dem davor.`:`It comes ${count(q.strides??4,l)} strides after the one before.`,
  combination:de?'Mitten in der Kombination.':'It is inside the combination.',
  spread:de?'Es ist ein Oxer.':'It is an oxer.',
  turn:de?'Er kommt gleich nach der Wendung.':'It comes straight out of the turn.',
  plain:de?'Man sieht ihm nichts an.':'It does not look like much.'} as Record<Asks,string>)[q.asks])
 if(q.then){const d=dayName(q.then.day,l),M=q.then.fence+letter(q.then.part)
  out.push(q.then.same?de?`Am ${d} steht er wieder da.`:`On ${d} it is there again.`:de?`Am ${d} fragt Sprung ${M} dasselbe.`:`On ${d} fence ${M} asks the same.`)}
 return out.join(' ')
}
// `q` is the place in the qualifier, 0 without one.
export function drawText(at:number,of:number,q:number,l:Lang):string{
 const de=l==='de'
 if(!q)return de?`Ohne Qualifikation startest du als ${nth(at,l)} von ${of}.`:`Without the qualifier you start ${nth(at,l)} of ${of}.`
 return de?`Platz ${q} in der Qualifikation: Du startest als ${nth(at,l)} von ${of}.`:`${nth(q,l)} in the qualifier: you start ${nth(at,l)} of ${of}.`
}
export function targetText(q:{gone:number,clear:number,time?:number},l:Lang):string{
 const de=l==='de',t=q.time===undefined?'':q.time.toFixed(2).replace('.',de?',':'.')
 if(!q.gone)return de?'Vor dir war noch niemand.':'Nobody has gone before you.'
 if(t)return de?`${t} Sekunden sind zu schlagen.`:`${t} seconds are to be beaten.`
 return de?`${q.clear?up(q.clear===1?'einer':count(q.clear,l)):'Keiner'} von ${q.gone} ${q.clear>1?'waren':'war'} bisher null.`:`${q.clear?up(count(q.clear,l)):'None'} of ${q.gone} so far ${q.clear===1?'has':'have'} gone clear.`
}
