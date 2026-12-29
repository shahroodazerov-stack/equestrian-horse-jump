// Who made what ships in public/. One entry per folder or file, used by the
// packer for dist/manifest.json. docs/assets.md is the version for readers.
// New files: a department writes tools/credits/<department>.mjs with
//   export default id=>id.startsWith('yard/')?{author,source,rights,modification}:undefined
import {existsSync,readdirSync} from 'node:fs'
const extra=new URL('./credits/',import.meta.url)
const more=await Promise.all((existsSync(extra)?readdirSync(extra):[]).filter(f=>f.endsWith('.mjs')).sort().map(async f=>(await import(new URL(f,extra))).default))
const haven=(...names)=>names.map(n=>'https://polyhaven.com/a/'+n).join(' ')
const acg=(...ids)=>ids.map(n=>'https://ambientcg.com/a/'+n).join(' ')
const cc0='CC0 1.0',ours='Showjumper'
const horse={author:'artylobster (sculpture), Showjumper (retopology, rig, hair, tack and maps)',
 source:'https://sketchfab.com/3d-models/f753ec2a20c24063ac0b9bccd04329b2 via tools/assets/horse',rights:'CC BY 4.0, "1801005 - Ping Pong" by artylobster, modified'}
const human={author:'MakeHuman team and community: toigo, Elvaerwyn, Joel Palmius, Namuhekam, cortu, jujube, AEthelraed Unraed, Mika Suominen; Showjumper (tailoring, pose and rig)',
 source:'http://www.makehumancommunity.org via tools/assets/people',rights:cc0}
// The public wears clothes from the CC BY packs as well.
const dressed={author:'MakeHuman team and community: toigo, Elvaerwyn, Joel Palmius, Namuhekam, Mindfront, punkduck, culturalibre; Showjumper (tailoring, pose and pictures)',
 source:'http://www.makehumancommunity.org via tools/assets/people/crowd.py',rights:'CC0 1.0 and CC BY 4.0: clothes by Elvaerwyn, Elvaerwyn and punkduck, Mindfront (Sweden), punkduck and culturalibre, modified. "Tightjeans" by punkduck CC BY 3.0, modified'}
// Plate number in public/sky, Poly Haven name, photographers.
const skies={0:['pizzo_pernice','Andreas Mischok and Jarod Guest'],1:['kloofendal_48d_partly_cloudy','Greg Zaal and Jarod Guest'],
 2:['rustig_koppie','Greg Zaal and Jarod Guest'],3:['kloofendal_overcast','Greg Zaal'],4:['table_mountain_1','Greg Zaal and Jarod Guest'],
 5:['sunflowers','Sergej Majboroda and Jarod Guest'],6:['kloofendal_43d_clear','Greg Zaal'],7:['qwantani_dusk_2','Greg Zaal and Jarod Guest'],
 9:['evening_road_01','Sergej Majboroda and Jarod Guest'],10:['kloofendal_38d_partly_cloudy','Greg Zaal and Jarod Guest'],
 11:['qwantani_night','Greg Zaal and Jarod Guest'],12:['kloofendal_48d_partly_cloudy','Greg Zaal and Jarod Guest'],
 13:['kloppenheim_03','Greg Zaal and Jarod Guest'],
 14:['kloofendal_48d_partly_cloudy','Greg Zaal and Jarod Guest'],
 15:['autumn_field','Sergej Majboroda and Jarod Guest'],
 16:['drakensberg_solitary_mountain','Dimitrios Savva and Jarod Guest'],
 17:['aristea_wreck','Greg Zaal and Jarod Guest'],
 18:['sunflowers','Sergej Majboroda and Jarod Guest'],
 19:['kloofendal_38d_partly_cloudy','Greg Zaal and Jarod Guest'],
 20:['pizzo_pernice','Andreas Mischok and Jarod Guest'],
 21:['kloppenheim_07','Greg Zaal and Jarod Guest'],
 22:['farm_field','Dimitrios Savva and Jarod Guest'],
 23:['scythian_tombs','Sergej Majboroda and Jarod Guest'],
 24:['citrus_orchard','Dimitrios Savva and Jarod Guest'],
 25:['qwantani','Greg Zaal and Jarod Guest'],
 26:['rustig_koppie','Greg Zaal and Jarod Guest'],
 27:['qwantani_sunset','Greg Zaal and Jarod Guest'],
 28:['drackenstein_quarry','Andreas Mischok and Jarod Guest'],
 29:['wasteland_clouds','Sergej Majboroda and Jarod Guest'],
 30:['overcast_soil','Sergej Majboroda and Jarod Guest'],31:['mud_road','Sergey Rudavin and Jarod Guest'],32:['industrial_sunset','Sergej Majboroda and Jarod Guest'],
 33:['syferfontein_0d_clear','Greg Zaal and Jarod Guest'],34:['kloofendal_28d_misty','Greg Zaal and Jenelle van Heerden'],
 35:['rocky_ridge','Greg Zaal and Jarod Guest'],36:['snow_field_2','Sergej Majboroda and Jarod Guest'],37:['qwantani_dawn','Greg Zaal and Jarod Guest'],
 38:['industrial_sunset_02','Sergej Majboroda and Jarod Guest'],39:['table_mountain_2','Greg Zaal and Jarod Guest'],40:['kloofendal_misty_morning','Greg Zaal'],41:['kloppenheim_06','Greg Zaal and Jarod Guest'],42:['wasteland_clouds','Sergej Majboroda and Jarod Guest'],43:['rustig_koppie','Greg Zaal and Jarod Guest'],44:['kloppenheim_05','Greg Zaal and Jarod Guest'],45:['rosendal_plains_2','Dimitrios Savva and Jarod Guest'],46:['clarens_midday','Dimitrios Savva and Jarod Guest'],
 // Those with a third name had land under them, which was taken away, or are two skies in one.
 47:['pansy_shell_bank','Jenelle van Heerden and Greg Zaal','pansy_shell_bank'],49:['hay_bales','Grzegorz Wronkowski','hay_bales'],51:['horn-koppe_spring','Grzegorz Wronkowski','horn-koppe_spring'],
 52:['autumn_field_high_cloud','Sergej Majboroda, Greg Zaal and Jarod Guest','autumn_field'],61:['quarry_04','Sergej Majboroda and Jarod Guest'],62:['belfast_sunset','Dimitrios Savva, Greg Zaal and Jarod Guest'],
 63:['ingwe_beach_sunny','Dario Barresi and Jenelle van Heerden','ingwe_beach_sunny'],66:['fouriesburg_mountain_midday','Dimitrios Savva and Jarod Guest','fouriesburg_mountain_midday'],67:['quarry_02','Sergej Majboroda','quarry_02'],
 69:['golden_gate_hills','Dimitrios Savva and Jarod Guest','golden_gate_hills'],70:['derelict_airfield_01','Alexander Scholten','derelict_airfield_01'],71:['fransmanshoek_hill','Jenelle van Heerden','fransmanshoek_hill'],72:['rosendal_plains_1','Dimitrios Savva and Jarod Guest','rosendal_plains_1']}
const footing={
 sand:['ambientCG',acg('Ground054'),'Colour levelled and tiled'],
 'sand-groomed':[ours,'tools/assets/footing.py','Harrow lines, generated'],
 thrown:[ours,'tools/assets/thrown.py','Water, sand and soil in flight, drawn from random numbers'],
 turf:['ambientCG',acg('Grass005'),'Colour levelled and tiled'],
 meadow:['ambientCG',acg('Grass004'),'Colour levelled and tiled'],
 dry:['Charlotte Baglioni',haven('withered_grass'),'Colour levelled and tiled'],
 trail:['Amal Kumar',haven('rocky_trail_02'),'Colour levelled and tiled'],
 blades:[ours,'tools/assets/blades.py','Tufts of cut grass, generated']
}
const country={bark:['Dimitrios Savva',haven('pine_bark')],stone:['Amal Kumar',haven('rustic_stone_wall_02')],
 timber:['Rob Tuytel',haven('rough_wood')],ends:['ambientCG',acg('TreeEnd002','TreeEnd003','TreeEnd004','TreeEnd005')],birch:['Charlotte Baglioni',haven('sakura_bark')]}
const plants='Rob Tuytel, Rico Cilliers, Kless Gyzen, James Ray Cock and Jenelle van Heerden'
const grown=['island_tree_01','island_tree_02','jacaranda_tree'],exotic=['pine_sapling_small','island_tree_01','island_tree_02','fern_02','pachira_aquatica_01']
const trees={grove:['pine_sapling_small'],macro:['fir_sapling','pine_sapling_small'],norfolk:['fir_sapling','pine_sapling_small'],blossom:grown,beech:grown,giant:exotic,thicket:exotic,treefern:exotic,bamboo:['island_tree_01'],banana:['pine_sapling_small'],birch:['island_tree_01','island_tree_02'],gum:['jacaranda_tree','island_tree_01','island_tree_02'],palm:['palm_bark'],bush:['searsia_burchellii','searsia_lucida','didelta_spinosa'],cypress:['fir_sapling','pine_sapling_small'],fir:['fir_tree_01'],
 leaf:['jacaranda_tree','island_tree_01','island_tree_02'],olive:['island_tree_01','island_tree_02'],pine:['pine_tree_01'],small:['tree_small_02'],stone:['pine_sapling_small']}
// Trees grown by tools/assets/plants/grow.py: leaves from ambientCG, bark from Poly Haven.
const leafsets={oak:['LeafSet016','LeafSet012'],maple:['LeafSet010','LeafSet021','LeafSet027','LeafSet028']},barks={tree_bark_03:'Rob Tuytel',japanese_camphor_bark:'Charlotte Baglioni'}
export function credit(id){
 for(const own of more){const c=own(id);if(c)return c}
 const [folder,file='']=id.split('/'),name=file.replace(/\.\w+$/,'')
 if(folder==='sky'){
  const fine=id.startsWith('sky/fine/')&&id.slice(9).replace(/\.\w+$/,''),[plate,author,whole]=(fine?Object.values(skies).find(v=>v[0]===fine):skies[name])??[]
  return plate&&{author,source:haven(whole??plate+'_puresky'),rights:cc0,modification:whole?'Land under the sky taken away and the air carried down to the horizon, solar disc removed; tools/assets/places/open_skies.py, open_sky.py or high_cloud.py':'Upper hemisphere of a pure sky panorama, solar disc removed, encoded by tools/assets/skies.py'}
 }
 if(folder==='footing'){
  const [author,source,modification]=footing[name.replace(/-n$/,'')]??[]
  return author&&{author,source,rights:author===ours?'Original work':cc0,modification}
 }
 if(folder==='country'){
  if(name.startsWith('carved-'))return {author:'Showjumper; wood grain: Jenelle van Heerden',source:haven('oak_veneer_01'),rights:'Original work, the grain CC0 1.0',modification:'Figures drawn in web/nature/fence-relief.ts and cut by tools/assets/relief.ts and relief.py; the grain of the board is laid over them'}
  const [author,source]=country[name.replace(/-n$/,'')]??[]
  return author&&{author,source,rights:author===ours?'Original work':cc0,modification:name.startsWith('ends')?'Drawn out to true circles by tools/assets/ends.py':name.startsWith('birch')?'The relief of a cherry under the colours of a birch, tools/assets/birch.py':'Colour and relief sheets packed by tools/assets/country.py'}
 }
 if(folder==='wild'){
  if(name.startsWith('animals'))return {author:ours,source:'tools/assets/animals.py',rights:'Original work',modification:'Cattle, sheep and deer modelled from signed distances'}
  if(name.startsWith('horses'))return {...horse,modification:'The light horse of the game in thirty poses, as a mare and as a foal, tools/assets/herd.ts'}
  if(name.startsWith('homes'))return {author:'Rob Tuytel, Dario Barresi, Dimitrios Savva, Charlotte Baglioni and Amal Kumar',source:haven('dark_planks','weathered_planks','japanese_wooden_wall','painted_plaster_wall','stone_wall_04','white_stucco_02','rustic_stone_wall_02','thatch_roof_angled','clay_roof_tiles_02','roof_slates_02','roof_planks','weathered_plank_siding'),rights:cc0,modification:'Walls and roofs packed on one sheet by tools/assets/homesheet.py'}
  return {author:'Rob Tuytel, Dario Barresi, Dimitrios Savva, Amal Kumar and Rico Cilliers',source:haven('leaves_forest_ground','forest_leaves_03','mossy_rock','ganges_river_pebbles','coast_sand_01','forrest_ground_01','marble_cliff_04','river_small_rocks','brown_mud_03'),rights:cc0,modification:'Evened out and packed on one sheet by tools/assets/wildground.py, the paths trodden by tools/assets/mud.py'}
 }
 if(folder==='trees'&&file==='near'){
  const own=(id.split('/')[2]??'').replace(/\.\w+$/,'').replace(/-n$/,'')
  if(own.startsWith('roman'))return {author:ours+' (trees and needles), Dimitrios Savva (bark)',source:'tools/assets/plants/grow.py '+haven('pine_bark'),rights:'Original work, bark '+cc0,modification:'Umbrella pines of the Villa Borghese, grown and drawn by tools/assets/plants/grow.py'}
  if(own==='near')return {author:ours,source:'tools/assets/plants/near.py',rights:'Original work',modification:'Index of the built trees'}
  if(barks[own.slice(5)])return {author:barks[own.slice(5)],source:haven(own.slice(5)),rights:cc0,modification:'Halved in size by tools/assets/plants/grow.py'}
  if(leafsets[own.replace(/\d.*$|-.*$/,'')])return {author:'ambientCG (leaves), Showjumper (trees)',source:acg(...leafsets[own.replace(/\d.*$|-.*$/,'')]),rights:cc0,modification:'Scanned leaves set on grown twigs and drawn as sprays by tools/assets/plants/grow.py'}
  const scans=own.startsWith('bark-')?['jacaranda_tree','island_tree_01','island_tree_02','fir_tree_01','pine_tree_01','pine_sapling_small','tree_small_02']:trees[own.replace(/\d.*$/,'')]
  return scans&&{author:'Rob Tuytel, Rico Cilliers, James Ray Cock and Jenelle van Heerden',source:haven(...scans),rights:cc0,modification:'Wood reduced and leaves drawn as sprays by tools/assets/plants/near.py'}
 }
 if(folder==='trees'){
  if(name==='trees'||name==='wild')return {author:ours,source:'tools/assets/plants/trees.py',rights:'Original work',modification:'Index of the tree pictures'}
  if(name.startsWith('roman'))return {author:ours+' (trees and needles), Dimitrios Savva (bark)',source:'tools/assets/plants/grow.py '+haven('pine_bark'),rights:'Original work, bark '+cc0,modification:'Grown and drawn from eight sides with measured light by tools/assets/plants/grow.py'}
  const leaves=leafsets[name.replace(/\d.*$/,'')];if(leaves)return {author:'ambientCG (leaves), Rob Tuytel and Charlotte Baglioni (bark), Showjumper (trees)',source:acg(...leaves)+' '+haven(...Object.keys(barks)),rights:cc0,modification:'Grown and drawn from nine sides with measured light by tools/assets/plants/grow.py'}
  const scans=trees[name.replace(/\d.*$/,'')]
  return scans&&{author:'Rob Tuytel, Rico Cilliers, James Ray Cock and Jenelle van Heerden',source:haven(...scans),rights:cc0,modification:'Assembled and drawn from seven sides with measured light by tools/assets/plants/trees.py'}
 }
 if(folder==='flora'&&name==='wilds')return {author:plants,source:haven('fern_02','anthurium_botany_01','nettle_plant','weed_plant_02','celandine_01','grass_medium_01'),rights:cc0,modification:'Scans cut and packed by tools/assets/plants/wilds.py, the flowers and leaves drawn by tools/assets/plants/blossoms.py'}
 if(folder==='flora')return name.startsWith('palm')?{author:'Charlotte Baglioni (bark), Showjumper (fronds)',source:haven('palm_bark'),rights:cc0,modification:'Date palms built by tools/assets/plants/palm.py'}:
  {author:plants,source:haven('flower_gazania','fern_02','potted_plant_01','potted_plant_02','calathea_orbifolia_01','dandelion_01','grass_medium_01','grass_medium_02','rock_moss_set_01'),rights:cc0,modification:'Cut, thinned and packed by tools/assets/plants/beds.py. The sprays of the brush fences (fir, cypress, birch) are our own, tools/assets/plants/brush.py'}
 if(folder==='arena'&&name==='greens')return {author:ours,source:'tools/assets/blooms.py',rights:'Original work',modification:'Leaves, flowers and twigs of the arenas, modelled leaf by leaf and rendered with Blender'}
 if(folder==='arena'&&name.startsWith('craft'))return {author:'Rob Tuytel, Jenelle van Heerden, Dimitrios Savva, Amal Kumar, Rico Cilliers, colormass, Dario Barresi, Charlotte Baglioni, ambientCG and Showjumper (paint, glaze, leaf patterns)',source:haven('rough_wood','red_brick','sandstone_cracks','coral_mud_01','white_plaster_02','blue_metal_plate','reed_roof_03','oak_veneer_01','pine_bark','clay_plaster','farm_soil','ganges_river_pebbles','rust_coarse_01','rough_linen','concrete_wall_008','plywood')+' '+acg('Travertine003','Marble012','Granite002B','Metal051A','Metal048C','Wicker008A','WoodSiding013','Moss002','LeafSet009','Scratches005','SurfaceImperfections008','SurfaceImperfections013'),rights:cc0,modification:'27 finishes of fences, planters and numbers in two sheets by tools/assets/craft.py'}
 if(folder==='wear')return {author:'Rob Tuytel and ambientCG',source:haven('plywood')+' '+acg('SurfaceImperfections013','Scratches005','SurfaceImperfections008'),rights:cc0,modification:'Grain, chips and grime packed by tools/assets/wear.py'}
 if(folder==='cloth')return {author:'ambientCG',source:acg('Fabric019','Fabric036','Fabric061','Fabric062','Fabric063','Leather026','Leather030'),rights:cc0,modification:'Slope and height packed by tools/assets/detail.py'}
 if(folder==='land')return name==='land'?{author:ours,source:'tools/assets/terrain',rights:'Original work',modification:'Index of the horizons'}:
  {author:'Mapzen/Tilezen and its public sources (elevation), EOX IT Services GmbH (pictures)',source:'https://registry.opendata.aws/terrain-tiles https://cloudless.eox.at',
   rights:'Terrain Tiles attribution; EOxCloudless, contains modified Copernicus Sentinel data 2016, CC BY 4.0',modification:'Horizon rendered from the survey by tools/assets/terrain/panorama.py'}
 if(folder==='places'&&name.startsWith('finishes'))return {author:'Rob Tuytel, Dario Barresi, Michael Jenkins, Rico Cilliers, Charlotte Baglioni, Amal Kumar and ambientCG',source:haven('concrete_layers_02','granular_concrete','red_brick_03','concrete_wall_007','painted_plaster_wall')+' '+acg('Wood049'),rights:cc0,modification:'Twelve finishes of buildings on two sheets, half of them drawn, packed by tools/assets/places/finishes.py'}
 if(folder==='places')return {author:'OpenStreetMap contributors (buildings, water, trees), Mapzen/Tilezen and its public sources (elevation)',source:'https://www.openstreetmap.org/copyright https://registry.opendata.aws/terrain-tiles',
  rights:'Open Database License 1.0, Terrain Tiles attribution',modification:'Surveyed around each ground and drawn from above by tools/assets/places/survey.py'}
 if(folder==='horse')return {...horse,modification:'Built by tools/assets/horse'}
 if(folder==='crowd'&&name.startsWith('horses'))return {...horse,modification:'The game’s horses and riders pictured from twelve sides, tools/assets/horse/cards.mjs'}
 if(folder==='crowd')return {...dressed,modification:'Dressed figures pictured from several sides, tools/assets/people/crowd.py'}
 if(folder==='rider')return {...human,modification:'Three fictional riders with simulated cloth and painted skin, tools/assets/people/dress.py and skin.py'}
 if(folder==='stable'&&name==='loft')return {author:'Adrian Kubasa',source:haven('hayloft'),rights:cc0,modification:'Panorama of a hay barn, encoded by tools/assets/barn.py'}
 if(folder==='stable'||folder==='venues'||id.startsWith('home-'))return {author:ours,source:'tools/shoot/shoot.mjs',rights:'Photographed in the game. Includes the horse under CC BY 4.0, "1801005 - Ping Pong" by artylobster, modified',modification:'Still from the game, WebP'}
}
