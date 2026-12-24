// Who made what the interface brings along. The two pictures of the first page
// are taken in the barn of the game itself, so whoever made the barn, the wood
// and the horse stands here. The names are those of tools/credits.mjs and yard.mjs.
const barn={author:'The Last Stride; barn photographed by Adrian Kubasa, wood by Rob Tuytel, horse sculpted by artylobster',
 source:'web/interface/barn-front-scene.ts with https://polyhaven.com/a/hayloft, https://polyhaven.com/a/wood_planks_dirt and https://sketchfab.com/3d-models/f753ec2a20c24063ac0b9bccd04329b2',
 rights:'Photographed in the game. Barn and wood CC0 1.0. Includes the horse under CC BY 4.0, "1801005 - Ping Pong" by artylobster, modified',modification:'Still from the game, WebP'}
export default id=>id==='home-wide.webp'||id==='home-tall.webp'?barn:undefined
