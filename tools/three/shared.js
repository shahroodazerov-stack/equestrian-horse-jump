// WHAT IS THE SAME FOR EVERY MATERIAL IS SENT ONCE. Three.js sends the camera, the sun, its shadow and the
// light of the sky to each of the hundred shaders of a picture, one number at a time. Here they lie in four
// small buffers that all shaders read, and each buffer is written when the camera changes.
//
// This text goes into three.module.js itself, see patch.ts. Nobody imports it.
const shares_ = [
	{ name: 'EqCamera', size: 36, of: /\buniform\s+(?:highp\s+)?(?:mat4\s+(?:projectionMatrix|viewMatrix)|vec3\s+cameraPosition)\s*;/g, first: /\buniform\s+(?:highp\s+)?mat4\s+(?:projectionMatrix|viewMatrix)\s*;/, text: 'highp mat4 projectionMatrix;highp mat4 viewMatrix;highp vec3 cameraPosition;' },
	{ name: 'EqSun', size: 64, of: /\buniform\s+(DirectionalLight\s+directionalLights\s*\[\s*(\d+)\s*\]\s*;)/g, most: 8 },
	{ name: 'EqSunShade', size: 128, of: /\buniform\s+(mat4\s+directionalShadowMatrix\s*\[\s*(\d+)\s*\]\s*;)/g, most: 8 },
	{ name: 'EqSky', size: 36, of: /\buniform\s+(vec3\s+lightProbe\s*\[\s*(\d+)\s*\]\s*;)/g, most: 9 }
];

function shareUniforms_( glsl ) {

	const camera = shares_[ 0 ];
	// In the place of the first line, because a buffer of the camera may only be named once.
	if ( camera.first.test( glsl ) ) glsl = glsl.replace( camera.first, 'layout(std140) uniform EqCamera{' + camera.text + '};' ).replace( camera.of, '' );

	for ( let i = 1; i < shares_.length; i ++ ) {

		const s = shares_[ i ];
		glsl = glsl.replace( s.of, ( line, text, count ) => Number( count ) > s.most ? line : 'layout(std140) uniform ' + s.name + '{' + text + '};' );

	}

	return glsl;

}

// Blocks of the game that have a place of their own, web/engine/render/block.ts. They lie before ours.
const others_ = [ 'EqPlace' ];

function placesOfOthers_( gl ) {

	const from = sharePoints_( gl ) - others_.length;
	return Object.fromEntries( others_.map( ( name, i ) => [ name, from + i ] ) );

}

// The last places of the card's table. Three.js and the lamps count from the first.
function sharePoints_( gl ) {

	return gl.getParameter( gl.MAX_UNIFORM_BUFFER_BINDINGS ) - shares_.length;

}

function bindShares_( gl, program ) {

	const from = sharePoints_( gl );

	[ ...others_, ...shares_.map( s => s.name ) ].forEach( ( name, i ) => {

		const at = gl.getUniformBlockIndex( program, name );
		if ( at !== gl.INVALID_INDEX ) gl.uniformBlockBinding( program, at, from - others_.length + i );

	} );

}

function Shared_( gl ) {

	const from = sharePoints_( gl ), rounds = 16;
	const next = shares_.map( s => new Float32Array( s.size ) ), held = shares_.map( s => new Float32Array( s.size ).fill( NaN ) );
	// The card may still read what the draws before were given. So every change goes into the oldest of several buffers.
	const rows = shares_.map( s => Array.from( { length: rounds }, () => {

		const b = gl.createBuffer();
		gl.bindBuffer( gl.UNIFORM_BUFFER, b );
		gl.bufferData( gl.UNIFORM_BUFFER, s.size * 4, gl.DYNAMIC_DRAW );
		return b;

	} ) ), turn = shares_.map( () => 0 );
	let lit = null;

	function send( i ) {

		const now = next[ i ], was = held[ i ], n = now.length;
		let k = 0;
		while ( k < n && now[ k ] === was[ k ] ) k ++;
		if ( k === n ) return;
		was.set( now );
		const b = rows[ i ][ turn[ i ] = ( turn[ i ] + 1 ) % rounds ];
		gl.bindBufferBase( gl.UNIFORM_BUFFER, from + i, b );
		gl.bufferSubData( gl.UNIFORM_BUFFER, 0, now );

	}

	// A shader without light has the buffers in its table all the same, and the card wants something there.
	for ( let i = 0; i < shares_.length; i ++ ) gl.bindBufferBase( gl.UNIFORM_BUFFER, from + i, rows[ i ][ 0 ] );

	this.camera = function ( camera ) {

		const to = next[ 0 ], w = camera.matrixWorld.elements;
		to.set( camera.projectionMatrix.elements, 0 );
		to.set( camera.matrixWorldInverse.elements, 16 );
		to[ 32 ] = w[ 12 ]; to[ 33 ] = w[ 13 ]; to[ 34 ] = w[ 14 ];
		send( 0 );
		lit = null; // directions of light are counted from the camera

	};

	this.lights = function ( state ) {

		if ( lit === state ) return;
		lit = state;
		const sun = next[ 1 ], shade = next[ 2 ], sky = next[ 3 ];

		for ( let i = 0, n = Math.min( 8, state.directional.length ); i < n; i ++ ) {

			const l = state.directional[ i ], d = l.direction, c = l.color, k = i * 8;
			sun[ k ] = d.x; sun[ k + 1 ] = d.y; sun[ k + 2 ] = d.z;
			sun[ k + 4 ] = c.r; sun[ k + 5 ] = c.g; sun[ k + 6 ] = c.b;

		}

		for ( let i = 0, n = Math.min( 8, state.directionalShadowMatrix.length ); i < n; i ++ ) {

			const m = state.directionalShadowMatrix[ i ];
			if ( m ) shade.set( m.elements, i * 16 );

		}

		for ( let i = 0; i < 9; i ++ ) {

			const p = state.probe[ i ];
			sky[ i * 4 ] = p.x; sky[ i * 4 + 1 ] = p.y; sky[ i * 4 + 2 ] = p.z;

		}

		send( 1 ); send( 2 ); send( 3 );

	};

}

// Pictures that nearly every material asks for keep a place of their own on the card, above those that
// a material fills with its own. They are bound once and stay.
const places_ = { directionalShadowMap: 16, envMap: 20, openSky: 21, bouncedMap: 22, groundLight: 23, sandLay: 24 };
const placesOf_ = new Map();

function placesFor_( name, n ) {

	const from = places_[ name ];
	if ( from === undefined || n > 4 ) return undefined;
	const key = name + n;
	let r = placesOf_.get( key );
	if ( r === undefined ) placesOf_.set( key, r = Int32Array.from( { length: n }, ( _, i ) => from + i ) );
	return r;

}

// The copy of a shadow material for things of this kind. What is asked here is what three.js compares before it looks for a shader.
const kindsOfShade_ = new WeakMap();

function kindOfShade_( material, object ) {

	const morphs = object.geometry.morphAttributes, shape = morphs.position || morphs.normal || morphs.color;
	const kind = ( object.isInstancedMesh ? object.instanceColor !== null ? 3 : 1 : 0 ) + ( object.isInstancedMesh && object.morphTexture !== null ? 4 : 0 )
		+ ( object.isSkinnedMesh ? 8 : 0 ) + ( object.isBatchedMesh ? object._colorsTexture !== null ? 48 : 16 : 0 )
		+ ( morphs.position ? 64 : 0 ) + ( morphs.normal ? 128 : 0 ) + ( morphs.color ? 256 : 0 ) + ( shape ? 512 * shape.length : 0 );
	if ( kind === 0 ) return material;

	let copies = kindsOfShade_.get( material );
	if ( copies === undefined ) kindsOfShade_.set( material, copies = new Map() );
	let copy = copies.get( kind );
	if ( copy === undefined ) copies.set( kind, copy = material.clone() );
	return copy;

}

// Matrices only, see patch.ts.
function sameMatrix_( kept, elements ) {

	if ( kept.length !== elements.length ) return false;

	for ( let i = 0, l = elements.length; i < l; i ++ ) if ( kept[ i ] !== elements[ i ] ) return false;

	return true;

}

function keepMatrix_( kept, elements ) {

	for ( let i = 0, l = elements.length; i < l; i ++ ) kept[ i ] = elements[ i ];

}
