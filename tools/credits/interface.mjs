// Who made what the interface brings along. The pictures behind the menus are
// taken in the barn of the game itself, so whoever made the barn, the wood
// and the horse stands here. The names are those of tools/credits.mjs and yard.mjs.
const barn={author:'Showjumper; barn photographed by Adrian Kubasa, wood by Rob Tuytel, horse sculpted by artylobster',
 source:'web/interface/barn-front-scene.ts with https://polyhaven.com/a/hayloft, https://polyhaven.com/a/wood_planks_dirt and https://sketchfab.com/3d-models/f753ec2a20c24063ac0b9bccd04329b2',
 rights:'Photographed in the game. Barn and wood CC0 1.0. Includes the horse under CC BY 4.0, "1801005 - Ping Pong" by artylobster, modified',modification:'Still from the game, WebP'}
// From the aisle and at the open door one sees the field of the yard as well.
const field={...barn,author:barn.author+', field photographed by Andreas Mischok',source:barn.source.replace(' and https://sketchfab',', https://polyhaven.com/a/lilienstein and https://sketchfab'),
 rights:'Photographed in the game. Barn, wood and field CC0 1.0. Includes the horse under CC BY 4.0, "1801005 - Ping Pong" by artylobster, modified'}
// The film behind the main menu is a round in Geneva, drawn by the game.
const film={author:'Showjumper; horse sculpted by artylobster, surfaces and sky from Poly Haven and ambientCG',
 source:'tools/interface/film.mjs with https://sketchfab.com/3d-models/f753ec2a20c24063ac0b9bccd04329b2 and the surfaces listed under their own names',
 rights:'Filmed in the game. Surfaces CC0 1.0. Includes the horse under CC BY 4.0, "1801005 - Ping Pong" by artylobster, modified',modification:'A ridden round, drawn picture by picture, WebM and WebP'}
// The close pictures of assists and tack: the same pair, photographed by the game in Geneva and Athens.
const close={...film,source:film.source.replace('tools/interface/film.mjs','tools/interface/closeups.mjs'),rights:film.rights.replace('Filmed','Photographed'),modification:'Stills of a ridden round, WebP'}
export default id=>/^closeups\//.test(id)?close:/^film\//.test(id)?film:/^home-(wide|tall)\.webp$|^barn-wall\.webp$|^stable\/door-\d\.webp$/.test(id)?barn:/^barn-(aisle|light)\.webp$/.test(id)?field:undefined
