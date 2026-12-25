// Who made what the yard brings along, in public/stable. The barn itself and
// the heads of the first six horses stand in tools/credits.mjs.
const haven=name=>'https://polyhaven.com/a/'+name,cc0='CC0 1.0'
const sounds=[['ldezem',223358],['bruno.auzet',542122],['miacx',611286],['TRP',715659],['TRP',577498]]
const made={
 'hands.glb':{author:'Showjumper; hand by the MakeHuman team and community',source:'tools/assets/yard/hands.py and https://github.com/makehumancommunity/makehuman',rights:'Original work, hand CC0 1.0',modification:'Base mesh posed three times, turned into a sewn work glove; peppermints modelled from numbers'},
 'hand-own':{author:'Showjumper; hand and forearm from the Human Base Meshes by the Blender community and Blender Studio',source:'https://download.blender.org/demo/asset-bundles/human-base-meshes/ via tools/assets/yard/hand-own.py',rights:'Base meshes CC0 1.0, everything else original work',modification:'Mean of the realistic man and woman, skeleton with every finger joint, shapes for bent joints, nails, folds, veins, pores and pigment drawn from numbers'},
 'yard.mp3':{author:'ldezem, bruno.auzet, miacx and TRP on Freesound',source:sounds.map(([who,n])=>`https://freesound.org/people/${who}/sounds/${n}/`).join(' and '),rights:cc0,modification:'Bolt, brush, horse blowing, sniffing and chewing, wind in a barn: cut, filtered, levelled and laid in rings by tools/assets/yard/sounds.py'},
 'yard.glb':{author:'Showjumper; glove by the MakeHuman team and community',source:'tools/assets/yard/props.py and http://www.makehumancommunity.org',rights:'Original work, glove CC0 1.0',modification:'Box, barn door, headcollar, rope snap, brushes, buckets, manger, bench, feed and the open hand, modelled from numbers'},
 boards:{author:'Rob Tuytel',source:haven('wood_planks_dirt'),rights:cc0,modification:'Encoded as WebP, the roughness laid into the normals'},
 straw:{author:'Showjumper',source:'tools/assets/yard/surfaces.py',rights:'Original work',modification:'Stalks laid at random and lit, generated'},
 wood:{author:'Andreas Mischok',source:haven('lilienstein'),rights:cc0,modification:'Panorama cut out of its sky, encoded by tools/assets/yard/wood.py'},
 field:{author:'Andreas Mischok',source:haven('lilienstein'),rights:cc0,modification:'The band a barn door can show, encoded by tools/assets/yard/field.py'}
}
export default id=>{const [folder,file='']=id.split('/');return folder==='stable'?made[file]??(/^hand-own\b/.test(file)?made['hand-own']:undefined)??made[file.replace(/(-n)?\.\w+$/,'')]:undefined}
