// Rocks and cars that stand round the arenas.
const ours='Showjumper',haven=n=>'https://polyhaven.com/a/'+n
const wall={author:'University of Utah Geohazards (scan of the wall), '+ours+' (towers)',source:'https://sketchfab.com/3d-models/9eaa92eb8ac74be69979cb6fef86536e via tools/assets/places/crags',
 rights:'CC BY 4.0, "Courthouse - BETA" by University of Utah Geohazards (shmarch), modified',modification:'One wall laid flat, shadows and plants taken out, its relief pressed into towers that follow the real ones near AlUla'}
export default id=>{
 if(/^crags\/(alula|wall)/.test(id))return wall
 if(/^crags\/(flute|comb)\./.test(id))return {author:ours,source:'tools/assets/places/crags/skin.py',rights:'Original work',modification:'Grooves, beds and holes of sandstone drawn from random numbers'}
 if(/^crags\/worn\./.test(id))return {author:'Rob Tuytel, Dimitrios Savva',source:haven('worn_rock_natural_01')+' tools/assets/places/crags/tiles.py',rights:'CC0 1.0',modification:'Relief and lightness packed into one picture'}
 if(/^crags\/rubble\./.test(id))return {author:'Amal Kumar',source:haven('rubble')+' tools/assets/places/crags/tiles.py',rights:'CC0 1.0',modification:'Relief and lightness packed into one picture'}
 if(id.startsWith('cars/'))return {author:'Comrade1280 (cars), mmcworks (saloon), '+ours+' (paint, dust, fewer triangles)',source:'https://sketchfab.com/3d-models/20f9af9b8a404d5cb022ac6fe87f21f5 https://sketchfab.com/3d-models/58c33766470d46e7b2aed542650494e5 via tools/assets/cars',rights:'CC BY 4.0, "Generic passenger car pack" by Comrade1280 and "Generic Sedan Car" by mmcworks, modified',modification:'Seven cars on one sheet'}
}
