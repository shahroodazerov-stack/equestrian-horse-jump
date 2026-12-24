import {test} from 'node:test'
import assert from 'node:assert/strict'
import {allowed,faults,minutes,outOf,parts,result,rider,seconds,timeOf} from '../../web/interface/names'
import {nations} from '../../content/people'
test('Riders stand on a list with the family name in capitals',()=>{
 for(const [a,b] of [['Elena Vardis','Elena VARDIS'],['Anna van der Berg','Anna VAN DER BERG'],['Lotte de Vries','Lotte DE VRIES'],['Khalid Al Mansouri','Khalid AL MANSOURI'],
  ['Victor Saint-Clar','Victor SAINT-CLAR'],['Anna Maria Bell','Anna Maria BELL'],['Jörg Großmann','Jörg GROSSMANN'],['Lina Åkerlund','Lina ÅKERLUND'],['Orla O’Shea','Orla O’SHEA'],
  ['Carlos Gomez Jr','Carlos GOMEZ JR'],['  Jo   Vale ','Jo VALE'],['Shadow','Shadow'],['Van Holm','Van HOLM'],['','']])assert.equal(rider(a),b)
 assert.deepEqual(parts('Anna van der Berg'),{first:'Anna',family:'van der Berg'})
 for(const n of Object.values(nations))for(const l of n.last.split(' '))assert.equal(rider(n.first.split(' ')[0]+' '+l),n.first.split(' ')[0]+' '+l.toUpperCase())
})
test('Jumping counts seconds, cross-country minutes',()=>{
 assert.equal(seconds(76.95),'76.95');assert.equal(seconds(41.2),'41.20');assert.equal(seconds(59.999),'60.00');assert.equal(seconds(126.4),'126.40')
 assert.equal(minutes(402.4),'6:42');assert.equal(minutes(59.99),'0:59');assert.equal(minutes(600),'10:00')
 assert.equal(timeOf({mode:0,limit:80},76.951),'76.95');assert.equal(timeOf({mode:3,limit:80},61),'61.00');assert.equal(timeOf({mode:2,limit:400},402.4),'6:42')
 assert.equal(allowed({mode:0,limit:76}),'76 s');assert.equal(allowed({mode:0,limit:75.2}),'76 s');assert.equal(allowed({mode:2,limit:402}),'6:42')
})
test('Results as they are printed',()=>{
 assert.equal(result({faults:[0,4],time:41.2}),'0/4 41.20');assert.equal(result({faults:[8],time:76.95}),'8 76.95');assert.equal(result({faults:[1],time:80}),'1 80.00')
 assert.equal(result({faults:[],out:'EL'}),'EL');assert.equal(result({faults:[0],out:'RT'}),'0/RT');assert.equal(result({faults:[4]}),'4')
 assert.equal(faults(12.4),'12.4');assert.equal(faults(4),'4')
 assert.deepEqual([0,1,2,3,4,5,6,7,8].map(outOf),[undefined,undefined,'EL','EL','EL','EL','RT','WD','EL'])
})
