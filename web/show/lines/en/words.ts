// How English says a number, a fence number, a height, and who is meant.
import type {Tongue,Words} from '../../commentary'
const small=['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen']
const order=['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth'],tens=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety']
const word=(n:number):string=>small[n]??(n<100?tens[Math.floor(n/10)]+(n%10?'-'+small[n%10]:''):String(n))
export const nth=(n:number)=>order[n]??(n<20?small[n]+'th':n===20?'twentieth':n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]??'th'))
// Times keep both decimals. Numbers of fences stay figures, heights and widths
// are metres, ages are words. Everything else is a word up to twelve, and at the
// start of a sentence.
const exact=new Set(['time','leadT','firstT','leadBy','offBy','second','clock','firstIn']),figure=new Set(['num','nnum','tnum','water','treble','limit','speed','asked']),metre=new Set(['high','nhigh','wide','nwide','tall']),inWords=new Set(['age','hage'])
// Less than a second is spoken in tenths. `:gap` brings its own unit.
const short=(v:number)=>{const n=Math.round(v*10)/10;return Number.isInteger(n)&&n<=12?word(n):String(n)}
const tenths=(v:number)=>{const n=Math.round(v*10);return !n?'a few hundredths':n===5?'half a second':n===1?'a tenth':small[n]+' tenths'}
const gap=(v:number)=>v<1?tenths(v)+(v===.5?'':' of a second'):(Number.isInteger(v)&&v<13?word(v):v.toFixed(1))+' seconds'
// The figure for a number that is written as a word, and 21st for twenty-first.
const figures=new Map<string,string>(Array.from({length:100},(_,n)=>[[word(n),String(n)],[nth(n),n<21?n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]??'th'):nth(n)]] as [string,string][]).flat().filter(([w])=>w&&!/^\d/.test(w)))
// No caption begins with the figure of a fence: "Five. Six strides after that." Times and 3A stay.
export const opens=(s:string)=>s.replace(/^\d\d?(?=[ .,?](?!\d))/,n=>{const w=word(+n);return w[0].toUpperCase()+w.slice(1)})
export const number=(v:string)=>figures.get(v.toLowerCase())
// These have only a few words each. A phrase with one of them is recorded whole.
export const inside:ReadonlySet<string>=new Set(['hand','nhand','side','rein','sex','shape'])
export const say:Tongue['say']=(key,v,form,first)=>typeof v==='string'?v.split(' + ').join(', ').replace(/, ([^,]+)$/,v.includes(' + ')?' and $1':', $1'):(key==='up'||key==='down')&&v<1?tenths(v):form==='th'?nth(v):form==='gap'?gap(Math.round(v*10)/10):form==='one'?short(v):exact.has(key)?v.toFixed(2):figure.has(key)?String(v):metre.has(key)?(v/100).toFixed(2)+' m':Number.isInteger(v)&&(first||inWords.has(key)||v<=12)?word(v):String(v)

// {she} {her} {hers} speak of the rider, {hers} stands before a noun, {s} and
// {es} end a verb. {he} {him} {his} are the horse.
const third=(she:string,her:string,hers:string):Words=>({she,her,hers,herself:her+'self',s:'s',es:'es',is:'is',was:'was',has:'has',does:'does',"isn't":"isn't","wasn't":"wasn't","doesn't":"doesn't","hasn't":"hasn't","she's":she+"'s","she'd":she+"'d","she'll":she+"'ll","she'has":she+"'s"})
export const rider:Tongue['rider']={
 she:third('she','her','her'),he:third('he','him','his'),
 they:{she:'they',her:'them',hers:'their',herself:'themself',s:'',es:'',is:'are',was:'were',has:'have',does:'do',"isn't":"aren't","wasn't":"weren't","doesn't":"don't","hasn't":"haven't","she's":"they're","she'd":"they'd","she'll":"they'll","she'has":"they've"}
}
export const horse=(sex?:string):Words=>{
 const [he,him,his]=sex==='mare'?['she','her','her']:sex?['he','him','his']:['it','it','its']
 return {he,him,his,himself:sex==='mare'?'herself':sex?'himself':'itself',"he's":he+"'s","he'd":he+"'d","he'll":he+"'ll"}
}
// She asked and she jumped, and one of them is the mare. Then the horse is
// called the horse the first time.
const named:Words={he:'the horse',him:'the horse',his:'the horse’s',"he's":'the horse is',"he'd":'the horse would',"he'll":'the horse will'}
export const before=(p:string,say:Words)=>say.she!==say.he||!/\{(she|hers?|herself|she'\w+)\}/i.test(p)?p:p.replace(/\{(he|him|his|he's|he'd|he'll)\}/i,(_,w:string)=>{const v=named[w.toLowerCase()];return w[0]<'a'?v[0].toUpperCase()+v.slice(1):v})
// One second, not one seconds.
export const after=(s:string)=>s.replace(/'/g,'’').replace(/(?<![\d.,-])\b(one|1\u0002?|one\u0002) (second|centimetre|rail|jump|rider|round|effort|stride|time|starter|double|turn|metre|fence|fault|clear|touche|other)s\b/gi,(_,n:string,w:string)=>n+' '+(w==='touche'?'touch':w))
