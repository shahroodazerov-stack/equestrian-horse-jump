// Trees and herbs of the landscapes grown or drawn by tools/assets/plants.
const acg=(...ids)=>ids.map(n=>'https://ambientcg.com/a/'+n).join(' '),haven=(...names)=>names.map(n=>'https://polyhaven.com/a/'+n).join(' ')
const cc0='CC0 1.0',ours='The Last Stride'
// Leaf sets, bark: a scan and who made it, or none for a bark painted by grow.py.
const grown={beech:{leaves:['LeafSet015','LeafSet011']},birch:{leaves:['LeafSet007'],only:/^birch([12]|-)/},pine:{bark:['pine_bark','Dimitrios Savva'],only:/^pine([12]|-)/},cherry:{},spruce:{}}
const tree=(kind,near)=>{
 const {leaves,bark}=grown[kind],who=[leaves&&'ambientCG (leaves)',bark&&bark[1]+' (bark)',`${ours} (${[!leaves&&(kind==='cherry'?'flowers':'needles'),!bark&&'bark','trees'].filter(Boolean).join(', ')})`].filter(Boolean).join(', ')
 return {author:who,source:[leaves&&acg(...leaves),bark&&haven(bark[0]),'tools/assets/plants/grow.py'].filter(Boolean).join(' '),rights:cc0,
  modification:near?'Grown and built from sprays of leaves by tools/assets/plants/grow.py':'Grown and drawn from nine sides with measured light by tools/assets/plants/grow.py'}
}
export default id=>{
 if(/^flora\/park\./.test(id))return {author:`ambientCG (fallen leaves), Rob Tuytel and Rico Cilliers (dock), ${ours} (bracken, nettle, thistle, rush)`,source:acg('LeafSet011','LeafSet012','LeafSet015','LeafSet016','LeafSet028')+' '+haven('weed_plant_02'),rights:cc0,modification:'Drawn, coloured and packed by tools/assets/plants/park.py'}
 const at=id.match(/^trees\/(near\/)?(.+)\.\w+$/);if(!at)return
 const name=at[2],kind=name.replace(/^bark-/,'').replace(/_bark$/,'').replace(/[\d-].*$/,'')
 if(/^bark-(beech|birch|cherry|spruce)$/.test(name))return {author:ours,source:'tools/assets/plants/grow.py',rights:'Original work',modification:'Bark painted from random numbers'}
 if(name==='bark-pine_bark')return {author:'Dimitrios Savva',source:haven('pine_bark'),rights:cc0,modification:'Colour levelled by tools/assets/plants/grow.py'}
 if(grown[kind]&&(!grown[kind].only||grown[kind].only.test(name)))return tree(kind,!!at[1])
}
