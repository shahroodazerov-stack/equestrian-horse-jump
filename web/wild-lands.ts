// What each cross-country landscape is made of: its light, hills, ground,
// woods, flowers and water. The engine in wild.ts reads one of these.
import type {Rig} from './photo-sky'
import {landLight} from './light/places'
import type {Species} from './groves'

export type Herb='fern'|'broad'|'meadow'|'poppy'|'alpine'|'lavender'|'heather'|'reed'|'dune'|'weeds'|'leaves'|'petals'|'green'|'dry'|'tall'|'wild'|'bracken'|'dock'|'thistle'|'rush'|'nettle'|'lavandin'|'campo'|'lupin'|'window'|'heliconia'|'taro'|'fronds'
// Layers of the ground sheet, in the order of tools/assets/wildground.py.
export const layer={turf:0,meadow:1,dry:2,leaves:3,litter:4,mossy:5,pebbles:6,sand:7,trail:8,moss:9,cliff:10,gravel:11}
export type Biome={
 plate:number,sun:readonly [number,number],rig:Partial<Rig>,haze:number,horizon?:string,swing?:number,murk?:number,dye?:readonly [number,number,number]
 view?:readonly [number,number,number] // compass of a great view, half its width, and what is left of the hills there
 own?:readonly [number,number] // compass and half the width of the part of the circle where wild-peaks.ts builds the mountains: the painted ones end low there
 hills:{rise:number,near:number,far:number,knoll:number,crag:number}
 rich:number,pale:number,litter:number,rock:number,bank:number,trail:number,trailTint:readonly [number,number,number],bare:number
 water:{deep:number,shallow:number,clear:number,rush:number,surf?:number}
 woods:Record<Species,string[]>,wood:readonly [number,number,number]
 // Chance of a wood beside the track, inside the loop and on the hills.
 dense:{near:number,inside:number,hills:number,clear:number,shrubs:number,size:number,mix:readonly [number,number,number]}
 herbs:readonly (readonly [Herb,number,number,number])[] // kind, share, size, 0 in the sun .. 1 in the shade
 blade:{tall:number,cover:number,base:readonly [number,number,number],ripe:readonly [number,number,number],above?:number}
 canvas:number
 drift?:'leaves'|'petals'|'pollen'|'mist'|'spray'
 mist:number,village?:string,style?:string,falls?:{back:number,rise:number,tall:number} // a wall across the whole river. One beside the crossing is laid out in nature/cascade.ts
 rows?:{kind:Species,gap:number,off:number,share:number,size:number},fence?:'board'|'wall'|'rail',stones:number,span?:'stone'|'red'|'timber'
}
const none={palm:[],cypress:[],pine:[],olive:[],scrub:[]} as Record<Species,string[]>
export const biomes:Record<string,Biome>={
 alps:{...landLight('alps'),horizon:'flathead',murk:1.15,view:[320,62,.10],
  hills:{rise:92,near:46,far:420,knoll:3.4,crag:.62},rich:0x6f9a34,pale:0xa7ab52,litter:layer.moss,rock:layer.mossy,bank:layer.pebbles,trail:layer.trail,trailTint:[1.02,.96,.86],bare:.5,
  water:{deep:0x0f6e76,shallow:0x4fb3aa,clear:.72,rush:.9},
  woods:{...none,olive:['spruce0','spruce1','spruce2'],pine:['pine1','spruce3'],cypress:['spruce3','birch1+'],scrub:['hazel1','briar0+','hazel0'],palm:['birch1+','birch2+','spruce4']},wood:[.020,.040,.014],
  dense:{near:.10,inside:.10,hills:.72,clear:16,shrubs:.06,size:15,mix:[.86,.08,.06]},
  herbs:[['lupin',.46,1.20,0],['meadow',.42,1.05,0],['green',.30,.95,0],['fern',.26,.8,.8],['wild',.14,.9,.55]],
  canvas:0x7c2420,
  blade:{tall:1.25,cover:.95,base:[.105,.175,.032],ripe:[.20,.20,.075]},drift:'pollen',mist:.15,village:'ranch',style:'alps',fence:'rail',stones:1.3,span:'timber'},
 jungle:{...landLight('jungle'),horizon:'gericino',murk:1.5,view:[272,80,.24],
  hills:{rise:66,near:34,far:330,knoll:4.2,crag:.2},rich:0x7da52c,pale:0xb3b24a,litter:layer.litter,rock:layer.mossy,bank:layer.gravel,trail:layer.trail,trailTint:[1.22,.82,.58],bare:.7,
  water:{deep:0x17382a,shallow:0x5b7b4c,clear:.55,rush:.55},
  woods:{...none,olive:['giant2','giant3','giant4','giant4'],pine:['giant4','giant3','giant5','giant6','giant7'],cypress:['treefern0','banana0','bamboo0'],palm:['palm3'],scrub:['banana1','treefern0','azalea0','banana0','treefern0']},wood:[.018,.040,.010],
  dense:{near:.86,inside:.66,hills:.90,clear:8.5,shrubs:.42,size:21,mix:[.42,.33,.25]},
  herbs:[['fronds',.34,1.0,.5],['window',.24,.95,.6],['heliconia',.20,1.05,.2],['taro',.16,1.0,.4],['fern',.05,1.1,.6],['tall',.05,.9,0]],
  canvas:0x2c5a3c,
  blade:{tall:1.3,cover:.75,base:[.120,.190,.026],ripe:[.225,.235,.050]},drift:'mist',mist:.85,village:'fazenda',stones:1.1,rows:{kind:'palm',gap:13,off:11.5,share:.34,size:13}},
 shore:{...landLight('shore'),
  hills:{rise:12,near:40,far:260,knoll:4.6,crag:0},rich:0x8d9250,pale:0xb9a670,litter:layer.dry,rock:layer.sand,bank:layer.sand,trail:layer.sand,trailTint:[2.02,1.76,1.40],bare:1,
  water:{deep:0x23474b,shallow:0x8d9c80,clear:.55,rush:0,surf:1},
  woods:{...none,olive:['pine1','pine2'],pine:['pine1','pine2'],cypress:['pine2'],palm:['birch2'],scrub:['bush1','bush2']},wood:[.026,.040,.018],
  dense:{near:.0,inside:.0,hills:.42,clear:16,shrubs:.16,size:11,mix:[.6,.4,0]},
  herbs:[['dune',.44,1.12,0],['dry',.34,.90,0],['weeds',.06,.7,0],['heather',.18,.7,0]],
  canvas:0x2b6d86,
  blade:{tall:2.5,cover:1.0,base:[.155,.190,.078],ripe:[.36,.30,.150],above:.70},drift:'spray',mist:.1,village:'shore',style:'estoril',stones:.15},
 autumn:{...landLight('autumn'),horizon:'hickstead',murk:2.2,
  hills:{rise:24,near:60,far:460,knoll:3.2,crag:0},rich:0x6d8230,pale:0xa09a4c,litter:layer.leaves,rock:layer.mossy,bank:layer.gravel,trail:layer.trail,trailTint:[.94,.92,.88],bare:.42,
  water:{deep:0x1c2c28,shallow:0x5b6248,clear:.6,rush:.05},
  woods:{...none,olive:['oak0','maple0','oak1','beech0','oak1+'],pine:['beech1','oak3'],cypress:['birch1','birch2'],palm:['pine1','pine2','maple1'],scrub:['briar0','hazel0','hazel1']},wood:[.36,.165,.030],
  dense:{near:.42,inside:.16,hills:.62,clear:13,shrubs:.07,size:16,mix:[.74,.20,.06]},
  herbs:[['bracken',.40,1,.5],['nettle',.16,1,.4],['dock',.07,.95,.1],['thistle',.045,.95,0],['rush',.14,1,0]],
  canvas:0x5d3a20,
  blade:{tall:1,cover:.9,base:[.110,.145,.036],ripe:[.24,.20,.08]},drift:'leaves',mist:1.25,village:'hamlet',style:'weald',stones:.35,fence:'wall',span:'stone',rows:{kind:'olive',gap:11.5,off:12.5,share:.42,size:17}},
 blossom:{...landLight('blossom'),horizon:'asama',murk:1.0,view:[340,40,.10],own:[338,64],
  hills:{rise:58,near:52,far:400,knoll:3.2,crag:.1},rich:0x74a03a,pale:0xa3b25a,litter:layer.moss,rock:layer.mossy,bank:layer.pebbles,trail:layer.trail,trailTint:[1.0,.94,.86],bare:.45,
  water:{deep:0x1c4a48,shallow:0x679683,clear:.8,rush:.25},
  woods:{...none,olive:['cherry0','cherry1','cherry2'],pine:['pine2','spruce5'],cypress:['spruce6'],palm:['bamboo0','spruce4!'],scrub:['hazel1','azalea1','hazel0','azalea0']},wood:[.46,.36,.38],
  dense:{near:.52,inside:.22,hills:.55,clear:12,shrubs:.10,size:9.5,mix:[.62,.22,.16]},
  herbs:[['petals',.70,1.5,.78],['green',.17,.95,0],['meadow',.15,.95,0],['fern',.26,.92,.85],['fronds',.15,.74,.85],['wild',.08,.9,.4]],
  canvas:0x8a3346,
  blade:{tall:.95,cover:.95,base:[.105,.165,.036],ripe:[.17,.19,.07]},drift:'petals',mist:.35,village:'minka',style:'setagaya',stones:.8,span:'red',rows:{kind:'olive',gap:10.5,off:13.4,share:.66,size:9.5}},
 lavender:{...landLight('lavender'),horizon:'vivaro',murk:2.2,view:[157,60,.35],
  hills:{rise:46,near:70,far:460,knoll:3,crag:.45},rich:0x8a8f48,pale:0xb9a565,litter:layer.dry,rock:layer.cliff,bank:layer.gravel,trail:layer.trail,trailTint:[1.28,1.16,1.0],bare:.7,
  water:{deep:0x18463f,shallow:0x6a9478,clear:.8,rush:.15},
  woods:{...none,olive:['olive2','olive3'],pine:['stone2','stone3','leaf1'],cypress:['cypress2','cypress3'],palm:['leaf2'],scrub:['bush1','bush2']},wood:[.036,.044,.020],
  dense:{near:.13,inside:.10,hills:.50,clear:14,shrubs:.10,size:8.5,mix:[.46,.24,.30]},
  herbs:[['campo',.62,1.05,0],['dry',.22,.95,0],['tall',.12,.95,0],['weeds',.05,.9,0]],
  canvas:0x5d4d88,
  blade:{tall:.95,cover:.8,base:[.235,.225,.082],ripe:[.47,.385,.195]},drift:'pollen',mist:.1,village:'mas',style:'maures',stones:.5,span:'stone',rows:{kind:'cypress',gap:6.2,off:13.3,share:.20,size:11}},
 heather:{...landLight('heather'),horizon:'atholl',murk:2.0,dye:[1.35,.92,1.02],view:[226,50,.22],own:[226,68],
  hills:{rise:84,near:54,far:430,knoll:4.6,crag:.5},rich:0x6f7d38,pale:0x9c8d52,litter:layer.moss,rock:layer.mossy,bank:layer.pebbles,trail:layer.trail,trailTint:[.72,.68,.64],bare:.45,
  water:{deep:0x14262c,shallow:0x4a5444,clear:.55,rush:.35},
  woods:{...none,olive:['pine3','birch1','pine4'],pine:['pine3','pine4'],cypress:['birch1'],palm:['birch2','birch1+','pine1'],scrub:['hazel1','briar0','bush1']},wood:[.030,.038,.018],
  dense:{near:.12,inside:.10,hills:.30,clear:13,shrubs:.04,size:13,mix:[.8,.12,.08]},
  herbs:[['heather',.74,1.02,0],['bracken',.36,1.04,.3],['rush',.12,1,0]],
  canvas:0x2d4840,
  blade:{tall:1,cover:.7,base:[.115,.125,.040],ripe:[.24,.185,.085]},drift:'pollen',mist:.6,village:'croft',style:'weald',stones:1.4,fence:'wall',span:'stone'},
 // The plate of Wellington has a radio mast in it that climbs thirty degrees into the sky. Low woods all round are right for the Bluegrass.
 bluegrass:{...landLight('bluegrass'),horizon:'chantilly',murk:2,
  hills:{rise:15,near:90,far:480,knoll:2.6,crag:0},rich:0x5c9455,pale:0x7ca35f,litter:layer.moss,rock:layer.mossy,bank:layer.gravel,trail:layer.turf,trailTint:[.66,.86,.70],bare:.06,
  water:{deep:0x1b3630,shallow:0x5d7455,clear:.55,rush:.05},
  woods:{...none,olive:['oak0+','maple0+','oak1+','maple1+','oak2+'],pine:['maple2+','oak2+'],cypress:['small0','cherry1','cherry2'],palm:['maple3+'],scrub:['hazel0','hazel1','briar0+']},wood:[.040,.062,.016],
  dense:{near:.10,inside:.08,hills:.40,clear:15,shrubs:.03,size:17,mix:[.86,.10,.04]},
  herbs:[['meadow',.22,.95,0],['dock',.04,.95,.1],['thistle',.06,.95,0],['nettle',.12,1,.4],['fern',.16,.85,.7],['wild',.03,.9,.3]],
  canvas:0x1c3a63,
  blade:{tall:.86,cover:1.0,base:[.044,.150,.064],ripe:[.066,.168,.074]},drift:'pollen',mist:.08,village:'farm',style:'cumberland',stones:.12,fence:'board',rows:{kind:'olive',gap:14,off:13.5,share:.40,size:18}}
}
