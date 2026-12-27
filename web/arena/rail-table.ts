// Which rail stands at which show, one row per arena in the order of `stops`.
// Construction first: no neighbour in the calendar and no two places of one country have
// the same. Where a kind comes twice, its proportions, its wood and its age differ.
export type Kind='tube'|'hedge'|'ranch'|'pickets'|'cross'|'hoops'|'teak'|'kerb'|'hall'|'baluster'|'planks'|'troughs'|'running'|'pales'|'brick'|'boards'|'lattice'|'gates'|'roundpole'|'deck'|'quay'|'render'|'blocks'|'fret'|'bamboo'|'mortise'|'rammed'|'cane'|'saddle'|'piers'|'mosaic'|'lacquer'
// a and b: the two paints or woods, c: what is small on it. `bars` are the heights that the
// eye and the shadow find, with their thickness; `solid` what lets no light through.
export type Row={kind:Kind,a:number,b:number,c:number,pitch:number,post:readonly [number,number],bars:readonly (readonly [number,number])[],solid?:readonly [number,number],thin?:number}
const row=(kind:Kind,a:number,b:number,c:number,pitch:number,post:[number,number],bars:[number,number][],o:Partial<Row>={}):Row=>({kind,a,b,c,pitch,post,bars,...o})
export const rows:readonly Row[]=[
 // Athens. Two white tubes on turned posts, as the Olympic ground has them.
 row('tube',0xfffdee,0xfffdee,0,2.76,[.15,1.31],[[.60,.094],[1.08,.094]]),
 // Aachen. A hedge clipped low, so that the boards behind it can be read, and before it the low brown rail of the old stadium.
 row('hedge',0x5b4433,0x46362a,0,3.1,[.14,.86],[[.34,.17],[.70,.17]],{solid:[0,.83]}),
 // Calgary. Peeled lodgepole pine in forked posts.
 row('ranch',0xb39a74,0x86694a,0x6d655b,2.9,[.17,1.12],[[.52,.13],[1.06,.14]]),
 // Dublin. White palings between box posts, as before the members' stand.
 row('pickets',0xf6f5ee,0xf4f2ea,0x1b5a3f,2.45,[.15,1.24],[[1.10,.06],[.18,.08]],{solid:[.12,1.08],thin:.45}),
 // Rome. Chestnut poles with a St Andrew's cross in every bay: so it stands in the Villa Borghese.
 row('cross',0x6e5640,0x7a604a,0x3c3630,2.25,[.12,1.12],[[1.04,.09],[.22,.08]],{thin:.3}),
 // Paris. No rail: the boards of the show are the edge of the sand, brown hide with a white seam.
 row('lacquer',0x15212f,0x0d141d,0xc2a05e,3,[.08,1.06],[[1.098,.05]],{solid:[0,1.08]}),
 // Monaco. A ship's rail: teak and white rope.
 row('teak',0x80603f,0x735334,0xf1ece0,2.15,[.10,1.12],[[1.13,.05],[.78,.034],[.44,.034]]),
 // Doha. Limestone with a line of light under the coping, bronze above it.
 row('kerb',0xd9c8a6,0x6b4f33,0xffd49a,1.52,[.03,1.08],[[1.10,.055],[.88,.012]],{solid:[0,.68]}),
 // Geneva. Hall boards, padded below, hired with the hall.
 row('hall',0xf2f1ee,0x6e7479,0xc9303a,2.44,[.05,1.10],[[1.10,.06]],{solid:[0,1.10]}),
 // London. Cast iron between piers of Portland stone.
 row('baluster',0x1a2028,0xd9d3c3,0xb08a3e,5.4,[.38,1.22],[[1.08,.045],[.28,.04],[.20,.12]],{solid:[.0,.17],thin:.2}),
 // Hickstead. White planks, true here for sixty years, and every one of those shows.
 row('planks',0xf4f1e6,0xf1ede0,0xa98e68,2.62,[.13,1.17],[[.44,.15],[.98,.15]]),
 // Versailles. Hedge in long white boxes, as the orange trees have them.
 row('troughs',0xf3eedf,0x24407a,0x23262a,2.35,[.10,.62],[[.30,.5]],{solid:[0,1.16]}),
 // Chantilly. The running rail of the racecourse, on posts that lean out of the way.
 row('running',0xf8f7f1,0x1f5a3d,0x9aa3a5,3.3,[.06,1.0],[[1.12,.11],[.58,.05]]),
 // La Baule. Split chestnut on wire, as it holds the dunes.
 row('pales',0xa58d6c,0x7d6447,0x8b8f8e,2.5,[.09,1.20],[[.24,.02],[1.0,.02]],{solid:[.04,1.10],thin:.5}),
 // Hamburg. Dark brick, an oak rail on forged brackets.
 row('brick',0x6e4238,0x7a6448,0x26292b,2.1,[.03,1.05],[[1.09,.11]],{solid:[0,.66]}),
 // Stockholm. Tongue and groove in the red of the farms, rounded capping.
 row('boards',0x702e24,0xf1ede1,0x3a2a22,2.7,[.12,1.12],[[1.12,.07]],{solid:[.03,1.10]}),
 // St. Gallen. Half-round larch crosswise, as round every garden there.
 row('lattice',0xa58a68,0x84694c,0x9aa0a2,2.35,[.11,1.20],[[.28,.07],[.92,.07]],{solid:[.06,1.08],thin:.42}),
 // Rotterdam. Galvanised gates off a lorry, pinned end to end for four days.
 row('gates',0xa9b1b4,0x8f979a,0xe9762b,3.05,[.045,1.12],[[1.10,.045],[.16,.045],[.48,.03],[.80,.03]]),
 // Falsterbo. Split spruce laid aslant and tied with withies.
 row('roundpole',0xa39a8c,0x8e8577,0xb39a6e,1.65,[.06,1.24],[[.9,.06],[.55,.06]],{solid:[.05,1.08],thin:.4}),
 // Wellington. Four narrow boards, painted every November.
 row('planks',0xfbfaf5,0xfbfaf5,0x1f6a4d,2.42,[.14,1.24],[[.24,.115],[.52,.115],[.80,.115],[1.09,.115]]),
 // Miami Beach. A low rounded wall and the rail of a liner.
 row('deck',0xf6efe2,0x7fcfc9,0xe99aa6,1.62,[.05,1.10],[[1.10,.052],[.86,.03]],{solid:[0,.60]}),
 // New York. Granite of the old pier, bollards and chain.
 row('quay',0x9a958b,0x24282b,0xc9a13a,2.85,[.24,1.12],[[.98,.03],[.78,.03]],{solid:[0,.50]}),
 // Mexico City. A thick rendered wall, a pole of mesquite on it.
 row('render',0xb8683f,0x6d4a30,0xf3e6cf,3.4,[.05,1.05],[[1.08,.12]],{solid:[0,.78]}),
 // Rio. Openwork blocks of concrete under an ipe cap, as on every balcony of the sixties.
 row('blocks',0xd6d1c4,0x7a4a2c,0xc3beb1,3.7,[.10,1.08],[[1.13,.07]],{solid:[0,1.08],thin:.62}),
 // Shanghai. Lacquered fretwork between posts.
 row('fret',0x9a2424,0x861f20,0xb98f45,2.2,[.12,1.20],[[1.08,.07],[.20,.06],[.66,.04]],{thin:.3}),
 // Tokyo. Bamboo tied with black palm cord, on posts of charred cedar.
 row('bamboo',0xb9a45e,0x2c2622,0x1c1a18,1.86,[.09,1.18],[[.30,.03],[.70,.03],[1.06,.035]],{thin:.2}),
 // Sydney. Split ironbark, tenoned into the posts, wire below.
 row('mortise',0x8f8a80,0x837c70,0x9a9f9f,2.75,[.19,1.24],[[.98,.14],[.58,.13],[.24,.006]]),
 // AlUla. Rammed earth in its layers, a palm trunk on tamarisk.
 row('rammed',0xb97a50,0x86654a,0xcf9a6c,3.0,[.09,1.04],[[1.08,.14]],{solid:[0,.74]}),
 // Saint-Tropez. Cane from the marsh in frames of old wood.
 row('cane',0xb79f68,0xa39480,0x5d5346,1.95,[.08,1.22],[[1.10,.05]],{solid:[.05,1.10]}),
 // Cascais. Stout tarred posts with one pole laid on top, another let in below.
 row('saddle',0x4d3a2d,0x43332a,0x9ea4a4,2.3,[.16,1.0],[[1.06,.13],[.55,.10]]),
 // Vejer. Whitewashed piers with two eucalyptus poles through them.
 row('piers',0xfaf7ee,0x94785a,0xc8a14e,2.95,[.42,1.20],[[1.02,.10],[.54,.10]]),
 // Barcelona. A low wall that will not run straight, in broken tile, iron above.
 row('mosaic',0xf0e8d6,0x2a4b46,0x2f7f93,1.9,[.03,1.05],[[1.10,.05]],{solid:[0,.60]})
]
export const railOf=(site:number)=>rows[site]??rows[0]

// Where the second row, behind the walk, has no board: nothing at all before some stands, a
// hedge or a row of pots before others. From and to in metres along the side.
type Free='none'|'hedge'|'pots'
const free:Record<number,readonly [side:number,from:number,to:number,what:Free][]>={
 2:[[3,-40,-22,'hedge'],[1,10,30,'none']],3:[[1,-14,14,'none'],[2,8,18,'hedge']],4:[[1,-60,60,'none'],[3,-28,28,'pots']],
 5:[[0,-12,12,'none']],6:[[1,-8,22,'none']],7:[[0,-22,-4,'none'],[3,-14,10,'none']],8:[[0,-12.6,10.4,'none']],9:[[1,-30,-6,'hedge'],[3,6,26,'none']],12:[[1,20,48,'none']],13:[[3,-20,0,'none']],
 14:[[1,-26,4,'hedge']],16:[[1,14,36,'pots'],[3,-36,-16,'none']],17:[[3,8,34,'none']],18:[[1,-46,-10,'none'],[2,-10,14,'none']],19:[[1,-20,20,'hedge']],20:[[3,-40,-20,'pots'],[1,0,22,'none']],
 22:[[3,4,30,'pots']],23:[[1,-34,-10,'none']],25:[[1,-20,10,'none'],[3,-6,16,'hedge']],26:[[3,-46,-16,'none'],[1,18,34,'none']],27:[[1,-24,24,'none']],28:[[3,-12,14,'pots'],[1,22,44,'none']],
 29:[[1,-32,-12,'hedge']],30:[[1,-8,26,'none'],[2,-30,-8,'pots']],31:[[1,24,46,'none'],[3,-24,-8,'hedge']]
}
export const openAt=(site:number,side:number,x:number)=>free[site]?.find(([s,a,b])=>s===side&&x>a&&x<b)?.[3]
export const potsOf=(site:number)=>free[site]?.filter(f=>f[3]==='pots')??[]
