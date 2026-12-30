// WHAT IS THE SAME FOR EVERY MATERIAL IS SENT ONCE. Three.js sends the camera, the sun, its shadow, the
// light of the sky, fog, ambient/hemisphere light and exposure to each of the shaders of a picture, one number
// at a time. Here they lie in small std140 buffers that all shaders read, and each buffer is written only when
// its values actually change. Also includes zero-collision integer program-cache keys, flat cached render lists
// driven by C++ WASM visibility bitmasks, fast identity/translation matrix shortcuts, and direct-GL state sync.
//
// This text goes into three.module.js itself, see patch.ts. Nobody imports it.
const shares_ = [
	{ name: 'EqCamera', size: 36, of: /\buniform\s+(?:highp\s+)?(?:mat4\s+(?:projectionMatrix|viewMatrix)|vec3\s+cameraPosition)\s*;/g, first: /\buniform\s+(?:highp\s+)?mat4\s+(?:projectionMatrix|viewMatrix)\s*;/, text: 'highp mat4 projectionMatrix;highp mat4 viewMatrix;highp vec3 cameraPosition;highp float eqOrtho_;' },
	{ name: 'EqSun', size: 64, of: /\buniform\s+(DirectionalLight\s+directionalLights\s*\[\s*(\d+)\s*\]\s*;)/g, most: 8 },
	{ name: 'EqSunShade', size: 128, of: /\buniform\s+(mat4\s+directionalShadowMatrix\s*\[\s*(\d+)\s*\]\s*;)/g, most: 8 },
	{ name: 'EqSky', size: 36, of: /\buniform\s+(vec3\s+lightProbe\s*\[\s*(\d+)\s*\]\s*;)/g, most: 9 },
	{ name: 'EqPass', size: 12, of: /\buniform\s+(?:(?:highp|mediump|lowp)\s+)?(?:vec3\s+(?:ambientLightColor|fogColor)|float\s+(?:toneMappingExposure|fogDensity|fogNear|fogFar))\s*;/g, text: 'highp vec3 ambientLightColor;highp float toneMappingExposure;highp vec3 fogColor;highp float fogDensity;highp float fogNear;highp float fogFar;highp float _eqPassP0;highp float _eqPassP1;' },
	{ name: 'EqHemi', size: 48, of: /\buniform\s+(HemisphereLight\s+hemisphereLights\s*\[\s*(\d+)\s*\]\s*;)/g, most: 4 }
];
const orthoRe_ = /\buniform\s+bool\s+isOrthographic\s*;/g;

function shareUniforms_( glsl ) {

	const camera = shares_[ 0 ], pass = shares_[ 4 ];
	// In the place of the first line, because a buffer of the camera may only be named once.
	if ( camera.first.test( glsl ) ) {

		let block = 'layout(std140) uniform EqCamera{' + camera.text + '};';
		const hasPass = pass.of.test( glsl );
		pass.of.lastIndex = 0;
		if ( hasPass ) block += '\nlayout(std140) uniform EqPass{' + pass.text + '};';
		glsl = glsl.replace( camera.first, block ).replace( camera.of, '' ).replace( orthoRe_, '#define isOrthographic (eqOrtho_ > 0.5)' );
		if ( hasPass ) glsl = glsl.replace( pass.of, '' );

	}

	for ( let i = 1; i < shares_.length; i ++ ) {

		if ( i === 4 ) continue;
		const s = shares_[ i ];
		glsl = glsl.replace( s.of, ( line, text, count ) => Number( count ) > s.most ? line : 'layout(std140) uniform ' + s.name + '{' + text + '};' );

	}

	return glsl;

}

// Blocks of the game that have a place of their own, web/engine/render/block.ts and web/view/shader-uber.ts. They lie before ours.
const others_ = [ 'EqPlace', 'EqUber', 'EqContact', 'EqNook', 'EqHide', 'EqSuit' ];
const shareBaseCache_ = new WeakMap();

// The last places of the card's table. Three.js and the lamps count from the first.
// Cached per WebGL context to avoid a synchronous getParameter IPC stall on every shader link.
function sharePoints_( gl ) {

	let base = shareBaseCache_.get( gl );
	if ( base === undefined ) {

		base = gl.getParameter( gl.MAX_UNIFORM_BUFFER_BINDINGS ) - shares_.length;
		shareBaseCache_.set( gl, base );

	}

	return base;

}

function placesOfOthers_( gl ) {

	const from = sharePoints_( gl ) - others_.length;
	return Object.fromEntries( others_.map( ( name, i ) => [ name, from + i ] ) );

}

const allShareNames_ = [ ...others_, ...shares_.map( s => s.name ) ];

function bindShares_( gl, program ) {

	const base = sharePoints_( gl ) - others_.length;

	for ( let i = 0, l = allShareNames_.length; i < l; i ++ ) {

		const at = gl.getUniformBlockIndex( program, allShareNames_[ i ] );
		if ( at !== gl.INVALID_INDEX ) gl.uniformBlockBinding( program, at, base + i );

	}

}

const _eqFogRgb = { r: 0, g: 0, b: 0 };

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
	// Bind a shared zeroed buffer to every `others_` slot (EqPlace/EqUber/EqContact/...) so standalone
	// scenes without onVenue()/lampRig() never hit GL_INVALID_OPERATION on an unbound UBO binding point.
	const zeroOther_ = gl.createBuffer();
	gl.bindBuffer( gl.UNIFORM_BUFFER, zeroOther_ );
	gl.bufferData( gl.UNIFORM_BUFFER, 2048, gl.STATIC_DRAW );
	for ( let i = 0; i < others_.length; i ++ ) gl.bindBufferBase( gl.UNIFORM_BUFFER, from - others_.length + i, zeroOther_ );
	for ( let i = 0; i < shares_.length; i ++ ) gl.bindBufferBase( gl.UNIFORM_BUFFER, from + i, rows[ i ][ 0 ] );

	this.rebind = function () {

		for ( let i = 0; i < shares_.length; i ++ ) gl.bindBufferBase( gl.UNIFORM_BUFFER, from + i, rows[ i ][ turn[ i ] ] );

	};

	this.camera = function ( camera ) {

		const to = next[ 0 ], w = camera.matrixWorld.elements;
		to.set( camera.projectionMatrix.elements, 0 );
		to.set( camera.matrixWorldInverse.elements, 16 );
		to[ 32 ] = w[ 12 ]; to[ 33 ] = w[ 13 ]; to[ 34 ] = w[ 14 ];
		to[ 35 ] = camera.isOrthographicCamera === true ? 1 : 0;
		send( 0 );
		lit = null; // directions of light are counted from the camera

	};

	this.lights = function ( state ) {

		if ( lit === state ) return;
		lit = state;
		const sun = next[ 1 ], shade = next[ 2 ], sky = next[ 3 ], hemi = next[ 5 ];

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

		for ( let i = 0, n = Math.min( 4, state.hemi.length ); i < n; i ++ ) {

			const l = state.hemi[ i ], d = l.direction, s = l.skyColor, g = l.groundColor, k = i * 12;
			hemi[ k ] = d.x; hemi[ k + 1 ] = d.y; hemi[ k + 2 ] = d.z;
			hemi[ k + 4 ] = s.r; hemi[ k + 5 ] = s.g; hemi[ k + 6 ] = s.b;
			hemi[ k + 8 ] = g.r; hemi[ k + 9 ] = g.g; hemi[ k + 10 ] = g.b;

		}

		send( 1 ); send( 2 ); send( 3 ); send( 5 );

	};

	this.pass = function ( fog, exposure, ambient, renderer ) {

		const to = next[ 4 ];
		if ( ambient ) {

			to[ 0 ] = ambient[ 0 ]; to[ 1 ] = ambient[ 1 ]; to[ 2 ] = ambient[ 2 ];

		} else {

			to[ 0 ] = 0; to[ 1 ] = 0; to[ 2 ] = 0;

		}

		to[ 3 ] = exposure;

		if ( fog ) {

			fog.color.getRGB( _eqFogRgb, getUnlitUniformColorSpace( renderer ) );
			to[ 4 ] = _eqFogRgb.r; to[ 5 ] = _eqFogRgb.g; to[ 6 ] = _eqFogRgb.b;
			to[ 7 ] = fog.isFogExp2 ? fog.density : 0;
			to[ 8 ] = fog.isFog ? fog.near : 1;
			to[ 9 ] = fog.isFog ? fog.far : 2000;

		} else {

			to[ 4 ] = 0; to[ 5 ] = 0; to[ 6 ] = 0;
			to[ 7 ] = 0; to[ 8 ] = 1; to[ 9 ] = 2000;

		}

		send( 4 );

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

// ---- Zero-collision integer program-cache keys (eliminates per-draw string concatenation & GC) ----
const _pkStrMap = new Map();
let _pkNextStr = 1;

function internKeyStr_( v ) {

	if ( v === undefined ) return 0;
	if ( v === null ) return - 1;
	if ( v === false ) return - 2;
	if ( v === true ) return - 3;
	const s = typeof v === 'string' ? v : String( v );
	let id = _pkStrMap.get( s );
	if ( id === undefined ) _pkStrMap.set( s, id = _pkNextStr ++ );
	return id;

}

function uvCode_( v ) {

	if ( v === false || v === undefined || v === null ) return 0;
	if ( v === 'uv' ) return 1;
	if ( v === 'uv1' ) return 2;
	if ( v === 'uv2' ) return 3;
	if ( v === 'uv3' ) return 4;
	return 5;

}

let _pkBuf = new Int32Array( 96 );
const _pkBuckets = new Map();
let _pkNextId = 1;

function growPkBuf_( need ) {

	const next = new Int32Array( Math.max( need, _pkBuf.length * 2 ) );
	next.set( _pkBuf );
	_pkBuf = next;

}

function fastProgramCacheKey_( p, rendererOutputColorSpace ) {

	let len = 0;
	let buf = _pkBuf;

	if ( p.shaderID ) {

		buf[ len ++ ] = 1;
		buf[ len ++ ] = internKeyStr_( p.shaderID );

	} else {

		buf[ len ++ ] = 0;
		buf[ len ++ ] = internKeyStr_( p.customVertexShaderID );
		buf[ len ++ ] = internKeyStr_( p.customFragmentShaderID );

	}

	const defines = p.defines;
	if ( defines !== undefined ) {

		const mark = len ++;
		let count = 0;
		for ( const name in defines ) {

			if ( len + 2 >= buf.length ) { growPkBuf_( len + 32 ); buf = _pkBuf; }
			buf[ len ++ ] = internKeyStr_( name );
			buf[ len ++ ] = internKeyStr_( defines[ name ] );
			count ++;

		}

		buf[ mark ] = count;

	} else {

		buf[ len ++ ] = - 1;

	}

	if ( len + 32 >= buf.length ) { growPkBuf_( len + 48 ); buf = _pkBuf; }

	if ( p.isRawShaderMaterial === false ) {

		buf[ len ++ ] = 1;
		buf[ len ++ ] = internKeyStr_( p.precision );
		buf[ len ++ ] = internKeyStr_( p.outputColorSpace );
		buf[ len ++ ] = internKeyStr_( rendererOutputColorSpace );
		buf[ len ++ ] = p.envMapMode ? ( p.envMapMode | 0 ) : - 1;
		buf[ len ++ ] = p.envMapCubeUVHeight === null || p.envMapCubeUVHeight === undefined ? - 1 : ( p.envMapCubeUVHeight | 0 );

		// Pack all 23 UV channel codes (3 bits each) into 3 int32 words.
		buf[ len ++ ] =
			uvCode_( p.mapUv ) |
			( uvCode_( p.alphaMapUv ) << 3 ) |
			( uvCode_( p.lightMapUv ) << 6 ) |
			( uvCode_( p.aoMapUv ) << 9 ) |
			( uvCode_( p.bumpMapUv ) << 12 ) |
			( uvCode_( p.normalMapUv ) << 15 ) |
			( uvCode_( p.displacementMapUv ) << 18 ) |
			( uvCode_( p.emissiveMapUv ) << 21 ) |
			( uvCode_( p.metalnessMapUv ) << 24 ) |
			( uvCode_( p.roughnessMapUv ) << 27 );
		buf[ len ++ ] =
			uvCode_( p.anisotropyMapUv ) |
			( uvCode_( p.clearcoatMapUv ) << 3 ) |
			( uvCode_( p.clearcoatNormalMapUv ) << 6 ) |
			( uvCode_( p.clearcoatRoughnessMapUv ) << 9 ) |
			( uvCode_( p.iridescenceMapUv ) << 12 ) |
			( uvCode_( p.iridescenceThicknessMapUv ) << 15 ) |
			( uvCode_( p.sheenColorMapUv ) << 18 ) |
			( uvCode_( p.sheenRoughnessMapUv ) << 21 ) |
			( uvCode_( p.specularMapUv ) << 24 ) |
			( uvCode_( p.specularColorMapUv ) << 27 );
		buf[ len ++ ] =
			uvCode_( p.specularIntensityMapUv ) |
			( uvCode_( p.transmissionMapUv ) << 3 ) |
			( uvCode_( p.thicknessMapUv ) << 6 ) |
			( p.fogExp2 ? ( 1 << 9 ) : 0 ) |
			( p.sizeAttenuation ? ( 1 << 10 ) : 0 );

		buf[ len ++ ] = p.combine === undefined ? - 1 : ( p.combine | 0 );
		buf[ len ++ ] = p.morphTargetsCount | 0;
		buf[ len ++ ] = p.morphAttributeCount === undefined ? - 1 : ( p.morphAttributeCount | 0 );
		buf[ len ++ ] = ( p.numDirLights & 0xff ) | ( ( p.numPointLights & 0xff ) << 8 ) | ( ( p.numSpotLights & 0xff ) << 16 ) | ( ( p.numSpotLightMaps & 0xff ) << 24 );
		buf[ len ++ ] = ( p.numHemiLights & 0xff ) | ( ( p.numRectAreaLights & 0xff ) << 8 ) | ( ( p.numDirLightShadows & 0xff ) << 16 ) | ( ( p.numPointLightShadows & 0xff ) << 24 );
		buf[ len ++ ] = ( p.numSpotLightShadows & 0xff ) | ( ( p.numSpotLightShadowsWithMaps & 0xff ) << 8 ) | ( ( p.numLightProbes & 0xff ) << 16 ) | ( ( p.shadowMapType & 0xff ) << 24 );
		buf[ len ++ ] = ( p.toneMapping & 0xff ) | ( ( p.numClippingPlanes & 0xff ) << 8 ) | ( ( p.numClipIntersection & 0xff ) << 16 ) | ( ( p.depthPacking & 0xff ) << 24 );

		let b1 = 0;
		if ( p.supportsVertexTextures ) b1 |= 1;
		if ( p.instancing ) b1 |= 2;
		if ( p.instancingColor ) b1 |= 4;
		if ( p.instancingMorph ) b1 |= 8;
		if ( p.matcap ) b1 |= 16;
		if ( p.envMap ) b1 |= 32;
		if ( p.normalMapObjectSpace ) b1 |= 64;
		if ( p.normalMapTangentSpace ) b1 |= 128;
		if ( p.clearcoat ) b1 |= 256;
		if ( p.iridescence ) b1 |= 512;
		if ( p.alphaTest ) b1 |= 1024;
		if ( p.vertexColors ) b1 |= 2048;
		if ( p.vertexAlphas ) b1 |= 4096;
		if ( p.vertexUv1s ) b1 |= 8192;
		if ( p.vertexUv2s ) b1 |= 16384;
		if ( p.vertexUv3s ) b1 |= 32768;
		if ( p.vertexTangents ) b1 |= 65536;
		if ( p.anisotropy ) b1 |= 131072;
		if ( p.alphaHash ) b1 |= 262144;
		if ( p.batching ) b1 |= 524288;
		if ( p.dispersion ) b1 |= 1048576;
		if ( p.batchingColor ) b1 |= 2097152;
		if ( p.gradientMap ) b1 |= 4194304;
		buf[ len ++ ] = b1;

		let b2 = 0;
		if ( p.fog ) b2 |= 1;
		if ( p.useFog ) b2 |= 2;
		if ( p.flatShading ) b2 |= 4;
		if ( p.logarithmicDepthBuffer ) b2 |= 8;
		if ( p.reversedDepthBuffer ) b2 |= 16;
		if ( p.skinning ) b2 |= 32;
		if ( p.morphTargets ) b2 |= 64;
		if ( p.morphNormals ) b2 |= 128;
		if ( p.morphColors ) b2 |= 256;
		if ( p.premultipliedAlpha ) b2 |= 512;
		if ( p.shadowMapEnabled ) b2 |= 1024;
		if ( p.doubleSided ) b2 |= 2048;
		if ( p.flipSided ) b2 |= 4096;
		if ( p.useDepthPacking ) b2 |= 8192;
		if ( p.dithering ) b2 |= 16384;
		if ( p.transmission ) b2 |= 32768;
		if ( p.sheen ) b2 |= 65536;
		if ( p.opaque ) b2 |= 131072;
		if ( p.pointsUvs ) b2 |= 262144;
		if ( p.decodeVideoTexture ) b2 |= 524288;
		if ( p.decodeVideoTextureEmissive ) b2 |= 1048576;
		if ( p.alphaToCoverage ) b2 |= 2097152;
		buf[ len ++ ] = b2;

	} else {

		buf[ len ++ ] = 0;

	}

	buf[ len ++ ] = internKeyStr_( p.customProgramCacheKey );

	// Dual 32-bit FNV-1a / Murmur mix packed into a 53-bit exact JS integer key.
	let h1 = 0x811c9dc5, h2 = 0x9e3779b9;
	for ( let i = 0; i < len; i ++ ) {

		const v = buf[ i ];
		h1 = Math.imul( h1 ^ v, 0x01000193 );
		h2 = Math.imul( h2 ^ ( v + i ), 0x85ebca6b );

	}

	h1 = Math.imul( h1 ^ ( h1 >>> 16 ), 0x85ebca6b );
	h2 = Math.imul( h2 ^ ( h2 >>> 13 ), 0xc2b2ae35 );
	const hash53 = ( h1 >>> 0 ) * 0x200000 + ( h2 & 0x1fffff );

	const bucket = _pkBuckets.get( hash53 );
	if ( bucket !== undefined ) {

		if ( Array.isArray( bucket ) ) {

			for ( let b = 0, bl = bucket.length; b < bl; b ++ ) {

				const w = bucket[ b ].words;
				if ( w.length !== len ) continue;
				let same = true;
				for ( let i = 0; i < len; i ++ ) if ( w[ i ] !== buf[ i ] ) { same = false; break; }
				if ( same ) return bucket[ b ].id;

			}

			const id = _pkNextId ++;
			bucket.push( { id, words: buf.slice( 0, len ) } );
			return id;

		} else {

			const w = bucket.words;
			if ( w.length === len ) {

				let same = true;
				for ( let i = 0; i < len; i ++ ) if ( w[ i ] !== buf[ i ] ) { same = false; break; }
				if ( same ) return bucket.id;

			}

			const id = _pkNextId ++;
			_pkBuckets.set( hash53, [ bucket, { id, words: buf.slice( 0, len ) } ] );
			return id;

		}

	}

	const id = _pkNextId ++;
	_pkBuckets.set( hash53, { id, words: buf.slice( 0, len ) } );
	return id;

}

// ---- Fast identity/translation modelViewMatrix, cached camera normalMatrix, and static determinant ----
const _eqCamNormCache = new Matrix3();
const _eqCamViewHeld = new Float64Array( 12 ).fill( NaN );

function cameraNormalMatrix_( v ) {

	let same = true;
	for ( let i = 0; i < 12; i ++ ) if ( _eqCamViewHeld[ i ] !== v[ i ] ) { same = false; break; }
	if ( ! same ) {

		for ( let i = 0; i < 12; i ++ ) _eqCamViewHeld[ i ] = v[ i ];
		const n = _eqCamNormCache.elements;
		n[ 0 ] = v[ 0 ]; n[ 1 ] = v[ 1 ]; n[ 2 ] = v[ 2 ];
		n[ 3 ] = v[ 4 ]; n[ 4 ] = v[ 5 ]; n[ 5 ] = v[ 6 ];
		n[ 6 ] = v[ 8 ]; n[ 7 ] = v[ 9 ]; n[ 8 ] = v[ 10 ];
		_eqCamNormCache.invert().transpose();

	}

	return _eqCamNormCache.elements;

}

function isPureTranslation_( w ) {

	return w[ 0 ] === 1 && w[ 5 ] === 1 && w[ 10 ] === 1 && w[ 15 ] === 1 &&
		w[ 1 ] === 0 && w[ 2 ] === 0 && w[ 3 ] === 0 &&
		w[ 4 ] === 0 && w[ 6 ] === 0 && w[ 7 ] === 0 &&
		w[ 8 ] === 0 && w[ 9 ] === 0 && w[ 11 ] === 0;

}

function needsNormalMatrix_( material ) {

	if ( material.isMeshDepthMaterial || material.isMeshDistanceMaterial ||
		material.isLineBasicMaterial || material.isPointsMaterial || material.isSpriteMaterial ) return false;
	if ( material.isMeshBasicMaterial && ! material.envMap ) return false;
	if ( material.userData && material.userData.noNormalMatrix === true ) return false;
	return true;

}

function fastShadowMV_( object, shadowCamera ) {

	const w = object.matrixWorld.elements, v = shadowCamera.matrixWorldInverse.elements, mv = object.modelViewMatrix.elements;

	if ( isPureTranslation_( w ) ) {

		for ( let i = 0; i < 12; i ++ ) mv[ i ] = v[ i ];
		const tx = w[ 12 ], ty = w[ 13 ], tz = w[ 14 ];
		if ( tx === 0 && ty === 0 && tz === 0 ) {

			mv[ 12 ] = v[ 12 ]; mv[ 13 ] = v[ 13 ]; mv[ 14 ] = v[ 14 ]; mv[ 15 ] = v[ 15 ];

		} else {

			mv[ 12 ] = v[ 0 ] * tx + v[ 4 ] * ty + v[ 8 ] * tz + v[ 12 ];
			mv[ 13 ] = v[ 1 ] * tx + v[ 5 ] * ty + v[ 9 ] * tz + v[ 13 ];
			mv[ 14 ] = v[ 2 ] * tx + v[ 6 ] * ty + v[ 10 ] * tz + v[ 14 ];
			mv[ 15 ] = v[ 3 ] * tx + v[ 7 ] * ty + v[ 11 ] * tz + v[ 15 ];

		}

		return;

	}

	object.modelViewMatrix.multiplyMatrices( shadowCamera.matrixWorldInverse, object.matrixWorld );

}

function fastObjectMatrices_( object, camera, material ) {

	const w = object.matrixWorld.elements, v = camera.matrixWorldInverse.elements, mv = object.modelViewMatrix.elements;

	if ( isPureTranslation_( w ) ) {

		for ( let i = 0; i < 12; i ++ ) mv[ i ] = v[ i ];
		const tx = w[ 12 ], ty = w[ 13 ], tz = w[ 14 ];
		if ( tx === 0 && ty === 0 && tz === 0 ) {

			mv[ 12 ] = v[ 12 ]; mv[ 13 ] = v[ 13 ]; mv[ 14 ] = v[ 14 ]; mv[ 15 ] = v[ 15 ];

		} else {

			mv[ 12 ] = v[ 0 ] * tx + v[ 4 ] * ty + v[ 8 ] * tz + v[ 12 ];
			mv[ 13 ] = v[ 1 ] * tx + v[ 5 ] * ty + v[ 9 ] * tz + v[ 13 ];
			mv[ 14 ] = v[ 2 ] * tx + v[ 6 ] * ty + v[ 10 ] * tz + v[ 14 ];
			mv[ 15 ] = v[ 3 ] * tx + v[ 7 ] * ty + v[ 11 ] * tz + v[ 15 ];

		}

		if ( needsNormalMatrix_( material ) ) {

			const cn = cameraNormalMatrix_( v ), nm = object.normalMatrix.elements;
			for ( let i = 0; i < 9; i ++ ) nm[ i ] = cn[ i ];

		}

		return;

	}

	object.modelViewMatrix.multiplyMatrices( camera.matrixWorldInverse, object.matrixWorld );
	if ( needsNormalMatrix_( material ) ) object.normalMatrix.getNormalMatrix( object.modelViewMatrix );

}

function fastFrontFaceCW_( object ) {

	if ( ! object.isMesh ) return false;
	const w = object.matrixWorld.elements;
	if ( isPureTranslation_( w ) ) return false;
	const turn = object.turn_;
	if ( turn !== undefined && object.matrixAutoUpdate && object.matrixWorldAutoUpdate ) {

		if ( object._eqDetTurn === turn ) return object._eqFrontCW;
		const cw = object.matrixWorld.determinant() < 0;
		object._eqDetTurn = turn;
		object._eqFrontCW = cw;
		return cw;

	}

	return object.matrixWorld.determinant() < 0;

}

// ---- Flat Cached Render Lists & Shadow Casters Driven by C++ WASM Visibility Bitmasks ----
const _eqVec4 = new Vector4();

function ancestorsVisible_( anc ) {

	for ( let i = 0, l = anc.length; i < l; i ++ ) if ( anc[ i ].visible === false ) return false;
	return true;

}

function computeItemZ_( obj, geometry, isSprite, projScreenMatrix ) {

	if ( isSprite ) {

		_eqVec4.setFromMatrixPosition( obj.matrixWorld ).applyMatrix4( projScreenMatrix );
		return _eqVec4.z;

	}

	if ( obj.boundingSphere !== undefined ) {

		if ( obj.boundingSphere === null ) obj.computeBoundingSphere();
		_eqVec4.copy( obj.boundingSphere.center );

	} else {

		if ( geometry.boundingSphere === null ) geometry.computeBoundingSphere();
		_eqVec4.copy( geometry.boundingSphere.center );

	}

	_eqVec4.applyMatrix4( obj.matrixWorld ).applyMatrix4( projScreenMatrix );
	return _eqVec4.z;

}

function defaultReversePainterSort_( a, b ) {

	if ( a.groupOrder !== b.groupOrder ) return a.groupOrder - b.groupOrder;
	if ( a.renderOrder !== b.renderOrder ) return a.renderOrder - b.renderOrder;
	if ( a.z !== b.z ) return b.z - a.z;
	return a.id - b.id;

}

// Returns: 0 = bypass (run standard projectObject), 1 = filled (run full sort), 2 = filled & already sorted.
function fillCachedRenderList_( scene, camera, currentRenderList, currentRenderState, frustum, projScreenMatrix, objects, sortObjects, opaqueSort, transparentSort, stackDepth ) {

	const cache = scene.__renderListCache;
	if ( cache === undefined || ! cache.enabled ) return 0;
	if ( stackDepth > 1 || scene.overrideMaterial !== null ) return 0;
	if ( scene.children !== cache.rootChildren ) return 0;
	if ( scene.visible === false ) return 2;

	const topo = cache.getTopologyVersion();
	if ( cache.builtTopology !== topo || scene.children.length !== cache.rootLen ) {

		cache.rebuild( opaqueSort || undefined );

	} else if ( cache.opaqueOrderDirty || ( opaqueSort && opaqueSort !== cache.cachedOpaqueSort ) ) {

		cache.resortOpaque( opaqueSort || undefined );

	}

	const cameraLayers = camera.layers;
	const lights = cache.lights;
	for ( let i = 0, l = lights.length; i < l; i ++ ) {

		const e = lights[ i ], obj = e.light;
		if ( obj.visible === false ) continue;
		if ( e.ancestors !== null && ! ancestorsVisible_( e.ancestors ) ) continue;
		if ( ! obj.layers.test( cameraLayers ) ) continue;
		currentRenderState.pushLight( obj );
		if ( obj.castShadow ) currentRenderState.pushShadow( obj );

	}

	const lods = cache.lods;
	for ( let i = 0, l = lods.length; i < l; i ++ ) {

		const e = lods[ i ], obj = e.lod;
		if ( obj.visible === false ) continue;
		if ( e.ancestors !== null && ! ancestorsVisible_( e.ancestors ) ) continue;
		if ( obj.autoUpdate === true && obj.layers.test( cameraLayers ) ) obj.update( camera );

	}

	const rec = cache.getMaskRecord( camera );
	const mask = rec !== undefined ? rec.bits : null;
	const maskCount = rec !== undefined ? rec.count : 0;
	const outOpaque = currentRenderList.opaque;
	let opaqueNeedsSort = cache.sortOpaqueByZ === true;

	// Pre-sorted opaque flat loop.
	const opaque = cache.opaque;
	for ( let i = 0, l = opaque.length; i < l; i ++ ) {

		const e = opaque[ i ], obj = e.object;
		if ( obj.visible === false ) continue;
		if ( e.ancestors !== null && ! ancestorsVisible_( e.ancestors ) ) continue;
		if ( ! obj.layers.test( cameraLayers ) ) continue;

		if ( obj.frustumCulled ) {

			const ci = e.cullIndex;
			if ( mask !== null && ci >= 0 && ci < maskCount ) {

				if ( ( mask[ ci >>> 5 ] & ( 1 << ( ci & 31 ) ) ) === 0 ) continue;

			} else if ( e.isSprite ? ! frustum.intersectsSprite( obj ) : ! frustum.intersectsObject( obj ) ) {

				continue;

			}

		}

		const geometry = objects.update( obj );
		const rawMat = obj.material;
		let material, group;
		if ( e.groupIndex >= 0 ) {

			if ( ! Array.isArray( rawMat ) || e.groupIndex >= geometry.groups.length ) continue;
			group = geometry.groups[ e.groupIndex ];
			material = rawMat[ group.materialIndex ];

		} else {

			if ( Array.isArray( rawMat ) ) continue;
			group = null;
			material = rawMat;

		}

		if ( ! material || ! material.visible ) continue;

		if ( material.transmission > 0.0 || material.transparent === true ) {

			const z = sortObjects ? computeItemZ_( obj, geometry, e.isSprite, projScreenMatrix ) : 0;
			currentRenderList.push( obj, geometry, material, e.groupOrder, z, group );
			continue;

		}

		const item = e.renderItem;
		item.geometry = geometry;
		item.material = material;
		item.group = group;
		item.renderOrder = obj.renderOrder;
		if ( obj.renderOrder !== e.renderOrder || material !== e.lastMaterial ) opaqueNeedsSort = true;
		if ( opaqueNeedsSort && sortObjects ) item.z = computeItemZ_( obj, geometry, e.isSprite, projScreenMatrix );
		outOpaque.push( item );

	}

	// Transmissive & transparent flat loops (always compute exact z for back-to-front sorting).
	for ( let b = 0; b < 2; b ++ ) {

		const bucket = b === 0 ? cache.transmissive : cache.transparent;
		for ( let i = 0, l = bucket.length; i < l; i ++ ) {

			const e = bucket[ i ], obj = e.object;
			if ( obj.visible === false ) continue;
			if ( e.ancestors !== null && ! ancestorsVisible_( e.ancestors ) ) continue;
			if ( ! obj.layers.test( cameraLayers ) ) continue;

			if ( obj.frustumCulled ) {

				const ci = e.cullIndex;
				if ( mask !== null && ci >= 0 && ci < maskCount ) {

					if ( ( mask[ ci >>> 5 ] & ( 1 << ( ci & 31 ) ) ) === 0 ) continue;

				} else if ( e.isSprite ? ! frustum.intersectsSprite( obj ) : ! frustum.intersectsObject( obj ) ) {

					continue;

				}

			}

			const geometry = objects.update( obj );
			const rawMat = obj.material;
			let material, group;
			if ( e.groupIndex >= 0 ) {

				if ( ! Array.isArray( rawMat ) || e.groupIndex >= geometry.groups.length ) continue;
				group = geometry.groups[ e.groupIndex ];
				material = rawMat[ group.materialIndex ];

			} else {

				if ( Array.isArray( rawMat ) ) continue;
				group = null;
				material = rawMat;

			}

			if ( ! material || ! material.visible ) continue;
			const z = sortObjects ? computeItemZ_( obj, geometry, e.isSprite, projScreenMatrix ) : 0;
			currentRenderList.push( obj, geometry, material, e.groupOrder, z, group );
			if ( ! ( material.transmission > 0.0 ) && material.transparent !== true ) opaqueNeedsSort = true;

		}

	}

	if ( sortObjects ) {

		if ( opaqueNeedsSort ) return 1;
		const transSort = transparentSort || defaultReversePainterSort_;
		if ( currentRenderList.transmissive.length > 1 ) currentRenderList.transmissive.sort( transSort );
		if ( currentRenderList.transparent.length > 1 ) currentRenderList.transparent.sort( transSort );
		return 2;

	}

	return 2;

}

function renderCachedShadows_( scene, camera, shadowCamera, light, type, frustum, objects, getDepthMaterial, renderer ) {

	const cache = scene.__renderListCache;
	if ( cache === undefined || ! cache.enabled ) return false;
	if ( scene.children !== cache.rootChildren ) return false;
	if ( scene.visible === false ) return true;

	const topo = cache.getTopologyVersion();
	if ( cache.builtTopology !== topo || scene.children.length !== cache.rootLen ) cache.rebuild();

	const cameraLayers = camera.layers;
	const rec = cache.getMaskRecord( shadowCamera );
	const mask = rec !== undefined ? rec.bits : null;
	const maskCount = rec !== undefined ? rec.count : 0;
	const casters = cache.shadows;
	const isVSM = type === VSMShadowMap;

	for ( let i = 0, l = casters.length; i < l; i ++ ) {

		const e = casters[ i ], obj = e.object;
		if ( obj.visible === false ) continue;
		if ( ! ( obj.castShadow || ( obj.receiveShadow && isVSM ) ) ) continue;
		if ( e.ancestors !== null && ! ancestorsVisible_( e.ancestors ) ) continue;
		if ( ! obj.layers.test( cameraLayers ) ) continue;

		if ( obj.frustumCulled ) {

			const ci = e.cullIndex;
			if ( mask !== null && ci >= 0 && ci < maskCount ) {

				if ( ( mask[ ci >>> 5 ] & ( 1 << ( ci & 31 ) ) ) === 0 ) continue;

			} else if ( ! frustum.intersectsObject( obj ) ) {

				continue;

			}

		}

		fastShadowMV_( obj, shadowCamera );

		const geometry = objects.update( obj );
		const material = obj.material;

		if ( Array.isArray( material ) ) {

			const groups = geometry.groups;

			for ( let k = 0, kl = groups.length; k < kl; k ++ ) {

				const group = groups[ k ];
				const groupMaterial = material[ group.materialIndex ];

				if ( groupMaterial && groupMaterial.visible ) {

					const depthMaterial = getDepthMaterial( obj, groupMaterial, light, type );
					obj.onBeforeShadow( renderer, obj, camera, shadowCamera, geometry, depthMaterial, group );
					renderer.renderBufferDirect( shadowCamera, null, geometry, depthMaterial, obj, group );
					obj.onAfterShadow( renderer, obj, camera, shadowCamera, geometry, depthMaterial, group );

				}

			}

		} else if ( material.visible ) {

			const depthMaterial = getDepthMaterial( obj, material, light, type );
			obj.onBeforeShadow( renderer, obj, camera, shadowCamera, geometry, depthMaterial, null );
			renderer.renderBufferDirect( shadowCamera, null, geometry, depthMaterial, obj, null );
			obj.onAfterShadow( renderer, obj, camera, shadowCamera, geometry, depthMaterial, null );

		}

	}

	return true;

}

const _eqZPrepassSyncOpts = { program: true, vao: true, textures: false, framebuffer: false, keepRenderTarget: true, blend: true, depth: true, cull: true, colorMask: true, scissor: false, rebindUBO: false };
