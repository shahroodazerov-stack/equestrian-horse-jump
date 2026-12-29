// Trees and herbs of the landscapes grown or drawn by tools/assets/plants.
const acg=(...ids)=>ids.map(n=>'https://ambientcg.com/a/'+n).join(' '),haven=(...names)=>names.map(n=>'https://polyhaven.com/a/'+n).join(' ')
const cc0='CC0 1.0',ours='Showjumper'
// Leaf sets, bark: a scan and who made it, or none for a bark painted by grow.py.
const grown={hazel:{},briar:{},azalea:{},snow:{only:/^snow-/},beech:{leaves:['LeafSet015','LeafSet011']},birch:{leaves:['LeafSet007'],only:/^birch([12]|-)/},pine:{bark:['pine_bark','Dimitrios Savva'],only:/^pine([1-6]|-)/},cherry:{},poplar:{bark:['tree_bark_03','Rob Tuytel']},lime:{bark:['tree_bark_03','Rob Tuytel']},spruce:{},fir:{only:/^fir-/},larch:{only:/^larch-/},sugi:{only:/^sugi-/},olive:{only:/^olive([23]|-)/},cypress:{only:/^cypress([2-7]|-)/},roman:{},pinea:{},plumes:{},cupressus:{},tufts:{},aleppo:{},monterey:{},abele:{},gum:{only:/^gum([2-9]|-)/},stone:{bark:['pine_bark','Dimitrios Savva'],only:/^stone([23]|-)/},giant:{only:/^giant([2-7]|-)/},embauba:{},quaresmeira:{},ipe:{},palm:{only:/^palm(3|-)/}}
const tree=(kind,near)=>{
 const {leaves,bark}=grown[kind],who=[leaves&&'ambientCG (leaves)',bark&&bark[1]+' (bark)',`${ours} (${[!leaves&&(/^(cherry|ipe)$/.test(kind)?'flowers':/^(spruce|pine|pinea|roman|stone|fir|larch|sugi)$/.test(kind)?'needles':'leaves'),!bark&&'bark','trees'].filter(Boolean).join(', ')})`].filter(Boolean).join(', ')
 return {author:who,source:[leaves&&acg(...leaves),bark&&haven(bark[0]),'tools/assets/plants/grow.py'].filter(Boolean).join(' '),rights:cc0,
  modification:near?'Grown and built from sprays of leaves by tools/assets/plants/grow.py':'Grown and drawn from nine sides with measured light by tools/assets/plants/grow.py'}
}
export default id=>{
 if(/^footing\/sand-(bed|prints|ridden)\./.test(id))return {author:`${ours} (hoofprints), Amal Kumar (crumbs of soil)`,source:haven('farm_soil')+' tools/assets/ridden.py',rights:cc0,modification:'Hoofprints worked out one after the other, with the relief of a scanned soil in them'}
 if(/^footing\/sward/.test(id))return {author:ours,source:'tools/assets/sward',rights:'Original work',modification:'A piece of mown lawn grown leaf by leaf, and its light, dry and clover patches from waves with chance phases'}
 if(/^footing\/sand-rows\./.test(id))return {author:ours,source:'tools/assets/rows.py',rights:'Original work',modification:'Furrows of a harrow worked out crumb by crumb with random numbers'}
 if(/^footing\/sand-crumb\./.test(id))return {author:ours,source:'tools/assets/ridden.py',rights:'Original work',modification:'Crumbs, grains and felt strewn by random numbers'}
 if(id==='land/heads.webp')return {author:ours+', Rob Tuytel and Charlotte Baglioni (bark), ambientCG (leaves)',source:acg('LeafSet010','LeafSet012','LeafSet016','LeafSet021')+' '+haven('tree_bark_03'),rights:cc0,modification:'Heads of the oaks, maples and the beech grown by tools/assets/plants/grow.py, cut out by tools/assets/places/heads.py'}
 if(/^land\/vista-/.test(id))return {author:ours,source:'tools/assets/vistas',rights:'Original work',modification:'Land lifted, worn by water and planted by tools/assets/vistas/make.py'}
 if(/^land\/glacier/.test(id))return {author:'U.S. Geological Survey (elevation), U.S. Department of Agriculture, National Agriculture Imagery Program (aerial pictures), Mapzen/Tilezen (tiles), '+ours,
  source:'https://registry.opendata.aws/terrain-tiles https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPPlus/ImageServer',rights:'Public domain; Terrain Tiles attribution',
  modification:'The head of Lake McDonald in Glacier National Park, laid out for the lens and dressed for June by tools/assets/terrain/glacier.py'}
 if(/^land\/(asama|atholl)-near/.test(id))return {author:'EOX IT Services GmbH (pictures from orbit, contains modified Copernicus Sentinel data 2016), Mapzen/Tilezen and the public surveys listed there (elevation), '+ours,
  source:'https://registry.opendata.aws/terrain-tiles https://cloudless.eox.at',rights:'CC BY 4.0; Terrain Tiles attribution',
  modification:(/asama/.test(id)?'Mount Asama with larch woods, ash and the last snow of April':"Beinn a' Ghlo with heather, burnt strips and scree")+', laid out for the lens and dressed by rule by tools/assets/terrain/cones.py'}
 if(/^flora\/park\./.test(id))return {author:`ambientCG (fallen leaves), Rob Tuytel and Rico Cilliers (dock), ${ours} (bracken, nettle, thistle, rush)`,source:acg('LeafSet011','LeafSet012','LeafSet015','LeafSet016','LeafSet028')+' '+haven('weed_plant_02'),rights:cc0,modification:'Drawn, coloured and packed by tools/assets/plants/park.py'}
 if(/^props\//.test(id))return {author:`Alexander Shulha, Amal Kumar, Anzor Lezhava, Charles Nderitu, Dario Barresi, Greg Zaal, James Ray Cock, Jenelle van Heerden, Jurita Burger, Kuutti Siitonen, Miroslav Turura, Oliver Harries, Rico Cilliers, Rob Tuytel, Tina, Ulan Cabanilla, colormass (Poly Haven, scans and pictures), ${ours} (cloth, parasol, rug, fruit crates, lid of the hamper)`,
  source:haven('wooden_picnic_table','wicker_basket_01','wicker_basket_02','food_apple_01','lemon','food_pears_asian_01','food_lime_01','food_pomegranate_01','croissant','bananas','tea_set_01','wine_bottles_01','jug_01','brass_goblets','wooden_crate_01','wine_barrel_01','wooden_bucket_01','wooden_bucket_02','metal_jug','watering_can_metal_01','wooden_lantern_01','wooden_axe','tree_stump_01','dead_tree_trunk_02','boulder_01','planter_pot_clay','antique_ceramic_vase_01','folding_wooden_stool','wooden_ladder','wood_planks_grey','rough_linen','distressed_painted_planks'),rights:cc0,
  modification:'Cut down to a near and a far form, shaded, filled with fruit and laid on common sheets by tools/assets/props/build.py'}
 if(/^flora\/south\./.test(id))return {author:ours,source:'tools/assets/plants/south.py tools/assets/plants/blades.py',rights:'Original work',modification:'Lavender, poppies, cornflowers, lupins and rainforest herbs drawn and built from random numbers'}
 const at=id.match(/^trees\/(near\/)?(.+)\.\w+$/);if(!at)return
 const name=at[2],kind=name.replace(/^bark-/,'').replace(/_bark$/,'').replace(/[\d-].*$/,'')
 if(/^hedge-/.test(name))return {author:ours,source:'tools/assets/plants/hedge.py',rights:'Original work',modification:'The face of a clipped hedge, needles and leaves drawn shoot by shoot from random numbers'}
 if(/^bark-(beech|birch|cherry|spruce|olive|palm)$/.test(name))return {author:ours,source:'tools/assets/plants/grow.py',rights:'Original work',modification:'Bark painted from random numbers'}
 if(name==='bark-cypress')return {author:ours,source:'tools/assets/plants/thatch.py',rights:'Original work',modification:'The skin of an old cypress, laid plume by plume out of our own drawn sprays'}
 if(name==='bark-pine_bark')return {author:'Dimitrios Savva',source:haven('pine_bark'),rights:cc0,modification:'Colour levelled by tools/assets/plants/grow.py'}
 if(grown[kind]&&(!grown[kind].only||grown[kind].only.test(name)))return tree(kind,!!at[1])
}
