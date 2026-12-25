// What a player may change is checked when it is read, costs what it says
// and falls back to the horse as it came.
import assert from 'node:assert/strict'
import {options,stock,turnouts,checkedYard,checkedOwned,horseOf,riderOf,owns,priceOf,tag,plainName,listOf,longest,type Horse,type Rider} from '../content/wardrobe'
import {coats,patches} from '../content/coats'
import {hang,change,lookOf,fitting,wardrobe} from '../web/wardrobe'
import {checked,fresh} from '../web/vault'
import {create,pairs} from '../web/competition'
import {mounts} from '../content/circuit'
import {nations} from '../web/flags'

// The horses and riders are the ones the rest of the game knows.
stock.horses.forEach((h,i)=>assert.equal(h.name,mounts[i][0]))
stock.riders.forEach((r,i)=>assert.deepEqual([r.name,r.team,r.number],[pairs[i].name,pairs[i].team,pairs[i].bib]))
assert.equal(new Set(Object.values(coats).map(c=>c.label)).size,Object.keys(coats).length)
for(const c of Object.values(coats)){
 for(const tone of [c.coat,c.pale,c.dark])assert.ok(tone.every(v=>v>.003&&v<.75),c.label+' is not a colour of hair')
 if('pied' in c)assert.equal(patches[c.pied-1].length,8)
}
// Everything a stock horse or a turnout uses is on the list and free.
const free=(o:Partial<Horse>|Partial<Rider>)=>{for(const [k,v] of Object.entries(o)){const list=listOf(k);if(list&&k!=='legs'){assert.ok(list.some(q=>q.id===v),k+' '+v);assert.equal(priceOf(k,String(v)),0,k+' '+v)}}}
for(const o of [...stock.horses,...stock.riders])free(o)
for(const t of turnouts){free(t.horse);free(t.rider);for(const v of [...Object.values(t.horse),...Object.values(t.rider)])if(String(v).startsWith('#'))assert.match(String(v),/^#[0-9a-f]{6}$/)}

// An old save has neither a yard nor a tack room.
const old=checked({version:2,rides:[],best:{},career:{season:1,cash:900,places:{}}})
assert.equal(old.yard,undefined);assert.equal(old.career!.owned,undefined)
assert.deepEqual(checked({...fresh(),version:1}).best,{})
assert.equal(hang(undefined),undefined);assert.deepEqual(lookOf(0).horse,stock.horses[0])

// A save keeps what was changed and nothing that is broken.
const mixed=checkedYard({horses:[{coat:'palomino',pad:'#123456',mane:'dreadlocks',legs:['sock','none','x','none'],name:'  Ze<b>us  ',rider:7}],riders:[{jacket:'red',team:'XXX',number:0,helmet:'suede'},{number:77}]},nations)!
assert.deepEqual(mixed.horses[0],{coat:'palomino',pad:'#123456',name:'Zebus'})
assert.deepEqual(mixed.riders.slice(0,2),[{helmet:'suede'},{number:77}])
for(const junk of [null,5,'x',[],{horses:5},{horses:[null],riders:'a'}])assert.equal(checkedYard(junk,nations),undefined)
const saved=checked({...fresh(),yard:mixed}),again=checked(JSON.parse(JSON.stringify(saved)))
assert.deepEqual(again.yard,saved.yard);assert.deepEqual(saved.yard,mixed)
assert.equal(plainName('x'.repeat(80)).length,longest)
assert.equal(plainName('Éclair d’Été'),'Éclair d’Été');assert.equal(plainName('<img onerror=1>'),'img onerror1')

// One change touches one horse, and scenes can tell that it happened.
hang(undefined);const turn=fitting()
change('horses',3,{coat:'black'});assert.ok(fitting()>turn)
assert.equal(lookOf(3).horse.coat,'black');assert.deepEqual(lookOf(0).horse,stock.horses[0])
change('riders',0,{jacket:'#a01c22'});assert.equal(lookOf(3).rider.jacket,'#a01c22');assert.equal(lookOf(3).horse.coat,'black')
change('horses',3,{coat:stock.horses[3].coat});change('riders',0,{jacket:stock.riders[0].jacket});assert.equal(wardrobe(),undefined)
change('horses',1,{rider:2});assert.equal(lookOf(1).rider.name,stock.riders[2].name);hang(undefined)
assert.deepEqual(horseOf(undefined,9),stock.horses[0]);assert.deepEqual(riderOf(undefined,9),stock.riders[0])

// Equipment is bought once. Free things never need buying.
assert.ok(priceOf('noseband','drop')>0);assert.ok(!owns(undefined,'noseband','drop'));assert.ok(owns([tag('noseband','drop')],'noseband','drop'));assert.ok(owns(undefined,'coat','black'))
assert.deepEqual(checkedOwned([tag('noseband','drop'),tag('noseband','drop'),'coat:black','x',4]),[tag('noseband','drop')]);assert.equal(checkedOwned('all'),undefined)
assert.ok(Object.values(options).flat().every(o=>!('price' in o)||Number.isInteger(o.price)&&o.price!>0))

// A championship is entered under the player's own name and nation.
const entered={name:'Ada Holm',team:'SWE',bib:77},q=create('jump',0,20482,entered)
assert.deepEqual(q.entrant,entered);assert.deepEqual(create('jump',0).entrant,undefined)
assert.deepEqual(checked({...fresh(),session:q}).session!.entrant,entered)
assert.throws(()=>checked({...fresh(),session:{...q,entrant:{name:'<b>',team:'SWE',bib:77}}}))
console.log(Object.keys(coats).length+' coats, '+Object.values(options).flat().length+' options and '+turnouts.length+' turnouts checked')
