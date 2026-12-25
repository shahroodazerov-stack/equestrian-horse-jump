// The big moment of a course across the country has a sound: it comes from where it is, grows
// as it comes near, and what sounds once in it sounds once.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {band,bedOf,blowsOf,burns,onceOf,place,sights} from '../../web/sound/sights'
import {lands} from '../../content/country'
const has=(p:string)=>Object.keys((JSON.parse(readFileSync(`public/sound/${p}.json`,'utf8')) as {takes:object}).takes),all=['sights','nature','horse'].flatMap(has),takes=(g:string)=>all.filter(k=>k.replace(/-\d+$/,'')===g).length
const state=(u:number,v:number,yaw=0)=>{const s=new Float32Array(200);s[0]=5000;s[1]=u;s[2]=v;s[3]=yaw;return s},at=(x:number,y:number,z:number,level=1)=>({level,at:{x,y,z}})
for(const [id,v] of Object.entries(sights)){
 assert.ok(lands.some(l=>l.id===id),id);if(v.bed)assert.equal(takes(v.bed),2,v.bed+' has one stretch for each ear')
 for(const [t,sound,db] of v.once??[]){assert.ok(takes(sound)>0,sound);assert.ok(t>=0&&db<-25&&db>-50)}
}
// He rides towards v and it is on his right, then he has turned round.
assert.ok(place(at(30,2,0),state(0,0)).pan>.5&&place(at(30,2,0),state(0,0,Math.PI)).pan<-.5&&Math.abs(place(at(0,60,0),state(0,0)).pan)<.05)
const near=bedOf('heather',at(85,0,0),state(0,0))!,far=bedOf('heather',at(300,0,0),state(0,0))!,faint=bedOf('heather',at(85,0,0,.1),state(0,0))!
assert.ok(near.db>far.db+9&&near.db>faint.db+9&&near.db<-28,'never louder than his hooves')
assert.equal(bedOf('heather',at(85,0,0,0),state(0,0)),undefined);assert.equal(bedOf('jungle',at(1,1,1),state(0,0)),undefined);assert.equal(bedOf('shore',undefined,state(0,0)),undefined)
// Asked ten times a second, everything comes once.
for(const [id,v] of Object.entries(sights)){let n=0;for(let k=0,was=0;k<300;k++){n+=onceOf(id,was,k/10).length;was=k/10}assert.equal(n,v.once?.length??0,id)}
// The burner follows its flame: on above one half, off below a third, and then no fixed times.
{let was=false;const heard=[0,.4,.6,.4,.31,.29,.4,.6,0].map(p=>was=burns(was,p));assert.deepEqual(heard,[false,false,true,true,true,false,false,true,false])}
assert.equal(onceOf('bluegrass',0,60,true).length,0);assert.equal(onceOf('jungle',0,60,true).length,5)
// A band that runs beside him while balloons rise is heard as well, on its side, and not when it stands.
{const l=band(at(3,1.2,-11),state(0,0))!;assert.ok(l.bed==='herd'&&l.db<-28&&l.db>-40,String(l.db));assert.ok(Math.sign(l.pan)===Math.sign(place(at(3,1.2,-11),state(0,0)).pan));assert.equal(band(at(3,1.2,-11,0),state(0,0)),undefined);assert.equal(blowsOf(0,30).length,2)}
console.log('sights ok,',Object.keys(sights).length,'moments')
