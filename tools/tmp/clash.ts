import {french} from '../../web/arena/versailles-fences'
import {chantilly} from '../../web/arena/chantilly-fences'
import {labaule} from '../../web/arena/labaule-fences'
import {maas} from '../../web/arena/rotterdam-fences'
import {grassForms} from '../../web/arena/real/wings-grass'
import {forms} from '../../web/arena/real/lorry'
const seen=new Map<string,string>()
for(const [n,s] of Object.entries({french,chantilly,labaule,maas,grassForms}))for(const k of Object.keys(s)){if(seen.has(k))console.log('CLASH',k,seen.get(k),n);seen.set(k,n)}
console.log(seen.size,Object.keys(forms).length)
