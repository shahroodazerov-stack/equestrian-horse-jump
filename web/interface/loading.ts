// Something true about the sport while the horses are brought in. Each line
// has its source beside it, and a line without one does not go in.
import {tr} from '../../content/text'
const facts:[text:()=>string,source:string][]=[
 [()=>tr`The highest fence ever jumped with a rider was 2.47 m. The record has stood since 1949.`,'https://www.guinnessworldrecords.com/world-records/highest-jump-by-a-horse'],
 [()=>tr`A horse sees about 350 degrees around itself. What stands right in front of its forehead, it does not see.`,'https://en.wikipedia.org/wiki/Equine_vision'],
 [()=>tr`At the Olympic Games women and men ride against each other, on equal terms. It began with the dressage of 1952.`,'https://en.wikipedia.org/wiki/Equestrian_events_at_the_Summer_Olympics']
]
const sign=document.getElementById('load'),stage=document.getElementById('stage')
if(sign&&stage){const p=document.createElement('p');p.textContent=facts[Math.floor(Math.random()*facts.length)][0]();stage.before(p)}
