// What each cross-country landscape is made of: its light, hills, ground,
// woods, flowers and water. The engine in wild.ts reads one of these.
import type {Rig} from './photo-sky'
import type {Species} from './groves'

export type Herb='fern'|'broad'|'meadow'|'poppy'|'alpine'|'lavender'|'heather'|'reed'|'dune'|'weeds'|'leaves'|'petals'|'green'|'dry'|'tall'|'wild'|'bracken'|'dock'|'thistle'|'rush'|'nettle'|'lavandin'|'campo'|'window'|'heliconia'|'taro'|'fronds'
// Layers of the ground sheet, in the order of tools/assets/wildground.py.
export const layer={turf:0,meadow:1,dry:2,leaves:3,litter:4,mossy:5,pebbles:6,sand:7,trail:8,moss:9,cliff:10,gravel:11}
export type Biome={
 plate:number,sun:readonly [number,number],rig:Partial<Rig>,haze:number,horizon?:string,swing?:number,murk?:number,dye?:readonly [number,number,number]
 view?:readonly [number,number,number] // compass of a great view, half its width, and what is left of the hills there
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
 mist:number,village?:string,style?:string,falls?:{back:number,rise:number,tall:number,peaks?:boolean}
 rows?:{kind:Species,gap:number,off:number,share:number,size:number},fence?:'board'|'wall'|'rail',stones:number,span?:'stone'|'red'|'timber'
}
const none={palm:[],cypress:[],pine:[],olive:[],scrub:[]} as Record<Species,string[]>
export const biomes:Record<string,Biome>={
 alps:{plate:14,sun:[31,118],rig:{sun:5.2,tint:[1.10,1,.80],sky:1.05,exposure:1.42,disc:true},haze:.00042,horizon:'flathead',murk:1.15,view:[320,62,.10],
  hills:{rise:92,near:46,far:420,knoll:3.4,crag:.62},rich:0x6f9a34,pale:0xa7ab52,litter:layer.moss,rock:layer.mossy,bank:layer.pebbles,trail:layer.trail,trailTint:[1.02,.96,.86],bare:.5,
  water:{deep:0x0f6e76,shallow:0x4fb3aa,clear:.72,rush:.9},
  woods:{...none,olive:['spruce0','spruce1'],pine:['pine1','pine2'],cypress:['spruce1','birch1+'],scrub:['bush0','small0'],palm:['birch1+','birch2+','spruce0!']},wood:[.020,.040,.014],
  dense:{near:.10,inside:.10,hills:.72,clear:16,shrubs:.06,size:15,mix:[.86,.08,.06]},
  herbs:[['alpine',.42,1.08,0],['meadow',.34,1.05,0],['green',.26,.95,0],['fern',.08,.8,1],['wild',.10,.9,.4]],
  canvas:0x7c2420,
  blade:{tall:1.25,cover:.95,base:[.105,.175,.032],ripe:[.20,.20,.075]},drift:'pollen',mist:.15,village:'ranch',style:'alps',falls:{back:120,rise:18,tall:.80,peaks:true},fence:'rail',stones:1.3,span:'timber'},
 jungle:{plate:1,sun:[34,64],rig:{sun:4.6,tint:[1.12,1,.78],sky:1.25,exposure:1.62,disc:true},haze:.0011,horizon:'gericino',murk:5,
  hills:{rise:66,near:34,far:330,knoll:4.2,crag:.2},rich:0x4f7d24,pale:0x7d8f3a,litter:layer.litter,rock:layer.mossy,bank:layer.gravel,trail:layer.trail,trailTint:[1.22,.82,.58],bare:.7,
  water:{deep:0x17382a,shallow:0x5b7b4c,clear:.55,rush:.55},
  woods:{...none,olive:['giant2','giant3','giant4','giant4'],pine:['giant4','giant3'],cypress:['treefern0','banana0','bamboo0'],palm:['palm3'],scrub:['banana1','treefern0','flower0','banana0','treefern0']},wood:[.018,.040,.010],
  dense:{near:.86,inside:.66,hills:.90,clear:8.5,shrubs:.42,size:21,mix:[.42,.33,.25]},
  herbs:[['fronds',.34,1.0,.5],['window',.24,.95,.6],['heliconia',.20,1.05,.2],['taro',.16,1.0,.4],['fern',.05,1.1,.6],['tall',.05,.9,0]],
  canvas:0x2c5a3c,
  blade:{tall:1.3,cover:.75,base:[.065,.135,.022],ripe:[.12,.17,.04]},drift:'mist',mist:.85,village:'fazenda',falls:{back:105,rise:22,tall:.45},stones:1.1,rows:{kind:'palm',gap:13,off:11.5,share:.34,size:13}},
 shore:{plate:9,sun:[16.3,304],rig:{sun:5.0,tint:[1.18,1,.74],sky:1.12,exposure:1.42,disc:true},haze:.0011,
  hills:{rise:12,near:40,far:260,knoll:4.6,crag:0},rich:0x8d9250,pale:0xb9a670,litter:layer.dry,rock:layer.sand,bank:layer.sand,trail:layer.sand,trailTint:[2.02,1.76,1.40],bare:1,
  water:{deep:0x23474b,shallow:0x8d9c80,clear:.55,rush:0,surf:1},
  woods:{...none,olive:['pine1','pine2'],pine:['pine1','pine2'],cypress:['pine2'],palm:['birch2'],scrub:['bush1','bush2']},wood:[.026,.040,.018],
  dense:{near:.0,inside:.0,hills:.42,clear:16,shrubs:.16,size:11,mix:[.6,.4,0]},
  herbs:[['dune',.36,.95,0],['dry',.40,.85,0],['weeds',.06,.7,0],['heather',.18,.7,0]],
  canvas:0x2b6d86,
  blade:{tall:2.5,cover:1.0,base:[.155,.190,.078],ripe:[.36,.30,.150],above:.70},drift:'spray',mist:.1,village:'shore',style:'estoril',stones:.15},
 autumn:{plate:4,sun:[19,226],rig:{sun:4.7,tint:[1.20,1,.66],sky:.95,exposure:1.66,disc:true},haze:.0011,horizon:'hickstead',murk:2.2,
  hills:{rise:24,near:60,far:460,knoll:3.2,crag:0},rich:0x6d8230,pale:0xa09a4c,litter:layer.leaves,rock:layer.mossy,bank:layer.gravel,trail:layer.trail,trailTint:[.94,.92,.88],bare:.42,
  water:{deep:0x1c2c28,shallow:0x5b6248,clear:.6,rush:.05},
  woods:{...none,olive:['oak0','maple0','oak1','beech0','oak1+'],pine:['beech1','oak3'],cypress:['birch1','birch2'],palm:['pine1','pine2','maple1'],scrub:['bush0','small0']},wood:[.36,.165,.030],
  dense:{near:.42,inside:.16,hills:.62,clear:13,shrubs:.07,size:16,mix:[.74,.20,.06]},
  herbs:[['bracken',.40,1,.5],['nettle',.10,1,.4],['dock',.07,.95,.1],['thistle',.045,.95,0],['rush',.14,1,0]],
  canvas:0x5d3a20,
  blade:{tall:1,cover:.9,base:[.110,.145,.036],ripe:[.24,.20,.08]},drift:'leaves',mist:.5,village:'hamlet',style:'weald',stones:.35,fence:'wall',span:'stone',rows:{kind:'olive',gap:11.5,off:12.5,share:.42,size:17}},
 blossom:{plate:26,sun:[27,140],rig:{sun:4.9,tint:[1.10,1,.82],sky:1.15,exposure:1.44,disc:true},haze:.00085,horizon:'asama',murk:2.0,view:[340,40,.10],
  hills:{rise:58,near:52,far:400,knoll:3.2,crag:.1},rich:0x6c9238,pale:0x9aa655,litter:layer.moss,rock:layer.mossy,bank:layer.pebbles,trail:layer.trail,trailTint:[1.0,.94,.86],bare:.45,
  water:{deep:0x1c4a48,shallow:0x679683,clear:.8,rush:.25},
  woods:{...none,olive:['cherry0','cherry1','cherry2'],pine:['pine2','spruce1'],cypress:['spruce1!'],palm:['bamboo0'],scrub:['flower0','flower1','bush0']},wood:[.46,.36,.38],
  dense:{near:.52,inside:.22,hills:.55,clear:12,shrubs:.10,size:9.5,mix:[.62,.22,.16]},
  herbs:[['petals',.70,1.5,.78],['green',.17,.95,0],['meadow',.15,.95,0],['fern',.05,.8,1],['wild',.06,.9,.3]],
  canvas:0x8a3346,
  blade:{tall:.95,cover:.95,base:[.105,.165,.036],ripe:[.17,.19,.07]},drift:'petals',mist:.35,village:'minka',style:'setagaya',stones:.8,span:'red',rows:{kind:'olive',gap:10.5,off:13.4,share:.66,size:9.5}},
 lavender:{plate:24,sun:[17,252],rig:{sun:4.9,tint:[1.22,1,.66],sky:.95,exposure:1.60,disc:true},haze:.00085,horizon:'vivaro',murk:2.2,view:[157,60,.35],
  hills:{rise:46,near:70,far:460,knoll:3,crag:.45},rich:0x8a8f48,pale:0xb9a565,litter:layer.dry,rock:layer.cliff,bank:layer.gravel,trail:layer.trail,trailTint:[1.28,1.16,1.0],bare:.7,
  water:{deep:0x18463f,shallow:0x6a9478,clear:.8,rush:.15},
  woods:{...none,olive:['olive2','olive3'],pine:['stone2','stone3','leaf1'],cypress:['cypress2','cypress3'],palm:['leaf2'],scrub:['bush1','bush2']},wood:[.036,.044,.020],
  dense:{near:.13,inside:.10,hills:.50,clear:14,shrubs:.10,size:8.5,mix:[.46,.24,.30]},
  herbs:[['campo',.62,1.05,0],['dry',.22,.95,0],['tall',.12,.95,0],['weeds',.05,.9,0]],
  canvas:0x5d4d88,
  blade:{tall:.95,cover:.8,base:[.235,.225,.082],ripe:[.47,.385,.195]},drift:'pollen',mist:.1,village:'mas',style:'maures',stones:.5,span:'stone',rows:{kind:'cypress',gap:6.2,off:13.3,share:.20,size:11}},
 heather:{plate:18,sun:[22,196],rig:{sun:4.3,tint:[1.12,1,.80],sky:1.35,exposure:1.55,disc:true},haze:.00066,horizon:'atholl',murk:2.0,dye:[1.35,.92,1.02],view:[226,50,.22],
  hills:{rise:84,near:54,far:430,knoll:4.6,crag:.5},rich:0x6f7d38,pale:0x9c8d52,litter:layer.moss,rock:layer.mossy,bank:layer.pebbles,trail:layer.trail,trailTint:[.72,.68,.64],bare:.45,
  water:{deep:0x14262c,shallow:0x4a5444,clear:.55,rush:.35},
  woods:{...none,olive:['pine3','birch1','pine4'],pine:['pine3','pine4'],cypress:['birch1'],palm:['birch2','birch1+','pine1'],scrub:['bush1','small0']},wood:[.030,.038,.018],
  dense:{near:.12,inside:.10,hills:.30,clear:13,shrubs:.04,size:13,mix:[.8,.12,.08]},
  herbs:[['heather',.74,1.02,0],['bracken',.36,1.04,.3],['rush',.12,1,0]],
  canvas:0x2d4840,
  blade:{tall:1,cover:.7,base:[.115,.125,.040],ripe:[.24,.185,.085]},drift:'pollen',mist:.6,village:'croft',style:'weald',stones:1.4,fence:'wall',span:'stone'},
 bluegrass:{plate:19,sun:[24,276],rig:{sun:5,tint:[1.16,1,.74],sky:1.0,exposure:1.50,disc:true},haze:.0009,horizon:'wellington',murk:2,
  hills:{rise:15,near:90,far:480,knoll:2.6,crag:0},rich:0x5f8f36,pale:0x8ea34e,litter:layer.moss,rock:layer.mossy,bank:layer.gravel,trail:layer.turf,trailTint:[.80,.86,.72],bare:.2,
  water:{deep:0x1b3630,shallow:0x5d7455,clear:.55,rush:.05},
  woods:{...none,olive:['oak0+','maple0+','oak1+','maple1+','oak2+'],pine:['maple2+','oak2+'],cypress:['small0'],palm:['maple3+'],scrub:['bush0','small0']},wood:[.026,.044,.014],
  dense:{near:.10,inside:.08,hills:.40,clear:15,shrubs:.03,size:17,mix:[.86,.10,.04]},
  herbs:[['meadow',.22,.95,0],['dock',.04,.95,.1],['thistle',.06,.95,0],['nettle',.07,1,.4],['wild',.03,.9,.3]],
  canvas:0x1c3a63,
  blade:{tall:.80,cover:.95,base:[.088,.146,.038],ripe:[.150,.170,.062]},drift:'pollen',mist:.4,village:'farm',style:'cumberland',stones:.12,fence:'board',rows:{kind:'olive',gap:14,off:13.5,share:.40,size:18}}
}
