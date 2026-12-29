import {outer,marks,behind,rise} from '/home/user/equestrian-horse-jump/web/arena/rome-ground'
const a=[58.9,-112.4],b=[19.84,-66.84];console.log(marks,outer.length,behind)
for(let k=0;k<=1;k+=.05){const x=a[0]+(b[0]-a[0])*k,z=a[1]+(b[1]-a[1])*k,n=outer.near(x,z);console.log((k*60).toFixed(0),n.s.toFixed(1),JSON.stringify(n),rise(x,z).toFixed(2),'line',(6.04-k*60*Math.tan(7.9*Math.PI/180)).toFixed(2))}
