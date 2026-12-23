// Who made what the yard brings along, in public/stable. The barn itself and
// the heads of the first six horses stand in tools/credits.mjs.
const haven=name=>'https://polyhaven.com/a/'+name,cc0='CC0 1.0'
const made={
 'yard.glb':{author:'The Last Stride; glove by the MakeHuman team and community',source:'tools/assets/yard/props.py and http://www.makehumancommunity.org',rights:'Original work, glove CC0 1.0',modification:'Box, barn door, headcollar, rope snap, brushes, buckets, manger, bench, feed and the open hand, modelled from numbers'},
 boards:{author:'Rob Tuytel',source:haven('wood_planks_dirt'),rights:cc0,modification:'Encoded as WebP, the roughness laid into the normals'},
 straw:{author:'The Last Stride',source:'tools/assets/yard/surfaces.py',rights:'Original work',modification:'Stalks laid at random and lit, generated'},
 field:{author:'Andreas Mischok',source:haven('lilienstein'),rights:cc0,modification:'The band a barn door can show, encoded by tools/assets/yard/field.py'}
}
export default id=>{const [folder,file='']=id.split('/');return folder==='stable'?made[file]??made[file.replace(/(-n)?\.\w+$/,'')]:undefined}
