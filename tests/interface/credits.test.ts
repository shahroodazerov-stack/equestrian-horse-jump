// Whoever asks for a credit stands on the credits page of the game: the names
// under "Attribution required" in docs/assets.md, with their work and licence.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {creditsPage} from '../../web/interface/credits'
const page=creditsPage(),doc=readFileSync('docs/assets.md','utf8').split('## Attribution required')[1].split('\n## ')[0]
const rows=doc.split('\n').filter(l=>l.startsWith('| ')&&!/^\| (Used for|---)/.test(l)).map(l=>l.split(' | '))
assert.ok(rows.length>8)
for(const [use,,author,licence] of rows){
 for(const name of ['danyelev','Giorch','GoochFauxRock','mmcworks','University of Utah Geohazards','Comrade1280','Gerhald','Benjamin Bardou','mrkingstoun1','gravityjack','Carnegie Mellon University','Microsoft Rocketbox','Panayiotis Lipiridis','artylobster','Donsky','olmagon','Bailey Duncan','Hunter Hammil','Melissa Meadows','Thomas Wilson','Sandy Wolkenberg','Emmett Collins-Sussman','Ricard Busquets Reverte','Fátima Helena Yáñez','Nico Hernandez','dobroide','IGN France','EOX IT Services GmbH','Mapzen','OpenStreetMap contributors','Elvaerwyn','punkduck','Mindfront (Sweden)','culturalibre','ERH','GoodListener','Thimblerig','imagefilm.berlin','aguasonic','Benboncan','inchadney','viertelnachvier','SilverPadfoot','belloisec','YleArkisto','straget','MeicalJones','klankbeeld','Troutpack','RTB45','naturenotesuk','iainmccurdy','Jon5515','USC Institute for Creative Technologies','EvanBoyerman','kevp888','ricardoemfield','designerschoice','dhi67540','sean.townsend','Renderpeople','in3D','Digital Reality Lab'].filter(n=>author.includes(n)))assert.ok(page.includes(name),`${name} is missing on the credits page: ${use}`)
 for(const [,url] of licence.matchAll(/\]\((https[^)]+)\)/g))assert.ok(page.includes(url),`The licence of ${use} is missing: ${url}`)
}
// A new author in the list needs a name in the test and on the page.
const known=/danyelev|Giorch|GoochFauxRock|mmcworks|Renderpeople|Digital Reality Lab|Microsoft|Carnegie Mellon University|artylobster|Donsky|olmagon|Bailey Duncan|Hunter Hammil|Melissa Meadows|Thomas Wilson|Sandy Wolkenberg|Emmett Collins-Sussman|Ricard Busquets Reverte|Fátima Helena Yáñez|Nico Hernandez|dobroide|EOX|Mapzen|OpenStreetMap|Elvaerwyn|punkduck|Mindfront|culturalibre|ERH|GoodListener|Thimblerig|imagefilm|aguasonic|Benboncan|inchadney|viertelnachvier|SilverPadfoot|belloisec|YleArkisto|straget|MeicalJones|klankbeeld|Troutpack|RTB45|naturenotesuk|iainmccurdy|Jon5515|USC Institute|EvanBoyerman|kevp888|ricardoemfield|designerschoice|dhi67540|sean\.townsend|Utah Geohazards|Comrade1280|Lassi Kaukonen|floraZia|33V1|7midaart|GRIP420|Guy in a Poncho|Horrd|OmarVFX|PT34|PolyDavid|Tech developers|selefthe|truthanddoc|Gerhald|Benjamin Bardou|mrkingstoun1|gravityjack|Panayiotis Lipiridis|IGN France/
assert.deepEqual(rows.filter(r=>!known.test(r[2])).map(r=>r[2]),[])
// Every recording in the sound packs has its author on the page.
const takes=JSON.parse(readFileSync('tools/sound/sources.json','utf8'))
for(const pack of ['rail','hooves','crowd','stand','horse','moments','menu','nature','world','sights','flight'])for(const i of JSON.parse(readFileSync(`public/sound/${pack}.json`,'utf8')).from)if(!takes[i].author.startsWith('deleted_user'))assert.ok(page.includes(takes[i].author),takes[i].author)
assert.ok(!/undefined|\{\d\}/.test(page))
console.log('Everybody who asks for a credit has one')
