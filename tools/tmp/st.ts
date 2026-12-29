import {stops} from '../../content/circuit'
import {worlds,halls} from '../../web/sound/world'
for(const [i,s] of stops.entries()){const a=worlds[s.place??''],b=halls[s.city];if(!s.sides||a&&b)console.log(i,s.city,s.place,!!s.sides,!!a,!!b,'real' in s?(s as any).real:'')}
