// THREE.JS, WITH LESS WORK FOR EACH THING IT DRAWS. A few lines of its renderer are replaced while the game is
// built or served; the package itself stays as it was published. Every line has to be found exactly once, so
// another version of three.js stops the build here and does not draw something wrong.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import type {Plugin} from 'vite'
const added=readFileSync(new URL('./shared.js',import.meta.url),'utf8')
const changes:[was:string,is:string,times?:number][]=[
 // The shaders read the shared buffers.
 ['	const vertexGlsl = versionString + prefixVertex + vertexShader;\n	const fragmentGlsl = versionString + prefixFragment + fragmentShader;',
  '	const share_ = parameters.isRawShaderMaterial ? text => text : shareUniforms_;\n	const vertexGlsl = share_( versionString + prefixVertex + vertexShader );\n	const fragmentGlsl = share_( versionString + prefixFragment + fragmentShader );'],
 // Asked at the first use and not before, because the question waits until the shader is ready.
 ['		cachedUniforms = new WebGLUniforms( gl, program );','		bindShares_( gl, program );\n		cachedUniforms = new WebGLUniforms( gl, program );'],
 // What lies in a buffer has no place of its own.
 ['				addr = gl.getUniformLocation( program, info.name );\n','				addr = gl.getUniformLocation( program, info.name );\n\n			if ( addr === null ) continue;\n'],
 ['			uniformsGroups = new WebGLUniformsGroups( _gl, info, capabilities, state );','			uniformsGroups = new WebGLUniformsGroups( _gl, info, capabilities, state );\n			shared_ = new Shared_( _gl );\n			_this.places = placesOfOthers_( _gl );'],
 ['		let utils, bindingStates, uniformsGroups;','		let utils, bindingStates, uniformsGroups, shared_;'],
 ['			if ( refreshProgram || _currentCamera !== camera ) {','			if ( _currentCamera !== camera ) shared_.camera( camera );\n\n			if ( refreshProgram || _currentCamera !== camera ) {'],
 ['					markUniformsLightsNeedsUpdate( m_uniforms, refreshLights );','					if ( refreshLights ) shared_.lights( lights.state );\n\n					markUniformsLightsNeedsUpdate( m_uniforms, refreshLights );'],
 // Per-pass ambient, exposure and fog uniforms upload once per pass via EqPass UBO.
 ['			if ( refreshMaterial ) {\n\n				p_uniforms.setValue( _gl, \'toneMappingExposure\', _this.toneMappingExposure );',
  '			if ( refreshMaterial ) {\n\n				shared_.pass( fog, _this.toneMappingExposure, lights.state.ambient, _this );\n\n				p_uniforms.setValue( _gl, \'toneMappingExposure\', _this.toneMappingExposure );'],
 // Places for the pictures that everybody shares.
 ['	const unit = textures.allocateTextureUnit();','	const unit = places_[ this.id ] ?? textures.allocateTextureUnit();',4],
 ['	const units = allocTexUnits( textures, n );','	const units = placesFor_( this.id, n ) ?? allocTexUnits( textures, n );',4],
 // Zero-collision integer program-cache keys & O(1) program lookup map (eliminates per-draw string concatenation & linear scan).
 ['	const programs = [];','	const programs = [];\n	const programsByKey_ = new Map();'],
 ['	function getProgramCacheKey( parameters ) {','	function getProgramCacheKey( parameters ) {\n\t\treturn fastProgramCacheKey_( parameters, renderer.outputColorSpace );\n\t}\n\tfunction getProgramCacheKeyString_( parameters ) {'],
 ['		let program;\n\n		// Check if code has been already compiled',
  '		let program;\n		const hit_ = programsByKey_.get( cacheKey );\n		if ( hit_ !== undefined ) {\n\t\t\tif ( hit_.usedTimes > 0 ) { ++ hit_.usedTimes; return hit_; }\n\t\t\tprogramsByKey_.delete( cacheKey );\n\t\t}\n\n		// Check if code has been already compiled'],
 ['			program = new WebGLProgram( renderer, cacheKey, parameters, bindingStates );\n			programs.push( program );',
  '			const keyStr_ = typeof cacheKey === \'number\' ? getProgramCacheKeyString_( parameters ) : cacheKey;\n			program = new WebGLProgram( renderer, keyStr_, parameters, bindingStates );\n			program._cacheKeyId = cacheKey;\n			programsByKey_.set( cacheKey, program );\n			programs.push( program );'],
 ['			// Free WebGL resources\n			program.destroy();',
  '			// Free WebGL resources\n			if ( program._cacheKeyId !== undefined ) programsByKey_.delete( program._cacheKeyId );\n			program.destroy();'],
 // Unified LampField uber-shaders can opt out of NUM_RECT_AREA_LIGHTS program splitting via globalThis.__eqUnifiedLamps.
 ['			numRectAreaLights: lights.rectArea.length,',
  '			numRectAreaLights: globalThis.__eqUnifiedLamps ? 0 : lights.rectArea.length,'],
 // Cached pre-built render lists & shadow caster lists driven directly by C++ WASM visibility bitmasks.
 ['			projectObject( scene, camera, 0, _this.sortObjects );',
  '			const _cacheHit = fillCachedRenderList_( scene, camera, currentRenderList, currentRenderState, _frustum, _projScreenMatrix, objects, _this.sortObjects, _opaqueSort, _transparentSort, renderListStack.length );\n			if ( _cacheHit === 0 )\n			projectObject( scene, camera, 0, _this.sortObjects );'],
 ['			if ( _this.sortObjects === true ) {\n\n				currentRenderList.sort( _opaqueSort, _transparentSort );\n\n			}',
  '			if ( _this.sortObjects === true ) {\n\n				if ( _cacheHit !== 2 )\n				currentRenderList.sort( _opaqueSort, _transparentSort );\n\n			}'],
 ['				renderObject( scene, camera, shadow.camera, light, this.type );',
  '				if ( ! renderCachedShadows_( scene, camera, shadow.camera, light, this.type, _frustum, objects, getDepthMaterial, renderer ) )\n				renderObject( scene, camera, shadow.camera, light, this.type );'],
 // Fast identity/pure-translation modelViewMatrix, cached camera normalMatrix, and static frontFaceCW determinant.
 ['				object.modelViewMatrix.multiplyMatrices( shadowCamera.matrixWorldInverse, object.matrixWorld );',
  '				if ( false )\n				object.modelViewMatrix.multiplyMatrices( shadowCamera.matrixWorldInverse, object.matrixWorld );\n				fastShadowMV_( object, shadowCamera );'],
 ['			object.modelViewMatrix.multiplyMatrices( camera.matrixWorldInverse, object.matrixWorld );\n			object.normalMatrix.getNormalMatrix( object.modelViewMatrix );',
  '			if ( false ) {\n			object.modelViewMatrix.multiplyMatrices( camera.matrixWorldInverse, object.matrixWorld );\n			object.normalMatrix.getNormalMatrix( object.modelViewMatrix );\n			}\n			fastObjectMatrices_( object, camera, material );'],
 // Lightweight direct-GL state sync helpers on WebGLState & WebGLRenderer for Z-prepass and fused direct-GL post-FX.
 ['		reset: reset\n\n	};',
  `		syncFast: function ( opts ) {
			const prog = ! opts || opts.program !== false;
			const tex = ! opts || opts.textures !== false;
			const fbo = ! opts || opts.framebuffer !== false;
			const blend = ! opts || opts.blend !== false;
			const depth = ! opts || opts.depth !== false;
			const cull = ! opts || opts.cull !== false;
			const cmask = ! opts || opts.colorMask !== false;
			const scis = ! opts || opts.scissor !== false;
			if ( prog ) currentProgram = null;
			if ( tex ) {
				const maxSlot = opts && opts.maxTexSlot !== undefined ? opts.maxTexSlot : 16;
				currentTextureSlot = null;
				for ( let i = 0; i < maxSlot; i ++ ) {
					const b = currentBoundTextures[ gl.TEXTURE0 + i ];
					if ( b !== undefined ) { b.type = undefined; b.texture = undefined; }
				}
			}
			if ( fbo ) {
				currentBoundFramebuffers[ gl.FRAMEBUFFER ] = undefined;
				currentBoundFramebuffers[ gl.DRAW_FRAMEBUFFER ] = undefined;
				currentBoundFramebuffers[ gl.READ_FRAMEBUFFER ] = undefined;
				currentViewport.z = - 1;
				currentScissor.z = - 1;
			}
			if ( blend ) {
				gl.disable( gl.BLEND );
				enabledCapabilities[ gl.BLEND ] = false;
				currentBlendingEnabled = false;
				currentBlending = null;
				currentPremultipledAlpha = null;
				currentBlendEquation = null;
				currentBlendSrc = null;
				currentBlendDst = null;
				currentBlendEquationAlpha = null;
				currentBlendSrcAlpha = null;
				currentBlendDstAlpha = null;
				gl.blendColor( 0, 0, 0, 0 );
				currentBlendColor.set( 0, 0, 0 );
				currentBlendAlpha = 0;
			}
			if ( depth ) {
				enabledCapabilities[ gl.DEPTH_TEST ] = undefined;
				depthBuffer.reset();
			}
			if ( cull ) {
				enabledCapabilities[ gl.CULL_FACE ] = undefined;
				currentFlipSided = null;
				currentCullFace = null;
			}
			if ( cmask ) colorBuffer.reset();
			if ( scis ) enabledCapabilities[ gl.SCISSOR_TEST ] = undefined;
		},

		reset: reset

	};`],
 ['		this.resetState = function () {',
  `		this.syncDirectGL = function ( opts ) {
			state.syncFast( opts );
			if ( ! opts || opts.vao !== false ) {
				bindingStates.reset();
				if ( _gl.bindVertexArray ) _gl.bindVertexArray( null );
			}
			if ( ! opts || opts.program !== false ) {
				_currentMaterialId = - 1;
				_currentCamera = null;
			}
			if ( ( ! opts || opts.framebuffer !== false ) && ( ! opts || opts.keepRenderTarget !== true ) ) {
				_currentRenderTarget = null;
				_currentActiveCubeFace = 0;
				_currentActiveMipmapLevel = 0;
			}
			if ( opts && opts.rebindUBO === true ) shared_.rebind();
		};
		this.invalidateProgramState = function () {
			this.syncDirectGL( _eqZPrepassSyncOpts );
		};
		this.uploadSharedCamera = function ( camera ) {
			shared_.camera( camera );
		};
		this.getGLTexture = function ( texture ) {
			return texture ? properties.get( texture ).__webglTexture : undefined;
		};
		this.getGLFramebuffer = function ( renderTarget ) {
			return renderTarget ? properties.get( renderTarget ).__webglFramebuffer : undefined;
		};
		this.resetState = function () {`],
 // A name that no batch has: each of them looked for its shader again in every picture.
 ['materialProperties.batchingColor === true && object.colorTexture === null','materialProperties.batchingColor === true && object._colorsTexture === null'],
 ['materialProperties.batchingColor === false && object.colorTexture !== null','materialProperties.batchingColor === false && object._colorsTexture !== null'],
 // Backs first and then fronts, with the search for a shader each time: not where the order cannot be seen, because light is only added or only depth is written.
 ['material.transparent === true && material.side === DoubleSide && material.forceSinglePass === false','material.transparent === true && material.side === DoubleSide && material.forceSinglePass === false && material.colorWrite !== false && ( material.blending !== AdditiveBlending || material.depthWrite )',2],
 // A shadow map is only its depth. Three.js writes the same depth a second time as a colour and reads that: twice the memory, and
 // as much again to write for every point. A lamp that shines to all sides keeps its colour, because that holds a distance.
 ['				shadow.map = new WebGLRenderTarget( _shadowMapSize.x, _shadowMapSize.y, pars );','				shadow.map = new WebGLRenderTarget( _shadowMapSize.x, _shadowMapSize.y, pars );\n				if ( this.type !== VSMShadowMap && shadow.isPointLightShadow !== true ) { shadow.map.depthOnly = true; shadow.map.depthTexture = new DepthTexture( _shadowMapSize.x, _shadowMapSize.y, UnsignedShortType ); }'],
 ['( light.shadow && light.shadow.map ) ? light.shadow.map.texture : null','( light.shadow && light.shadow.map ) ? ( light.shadow.map.depthOnly ? light.shadow.map.depthTexture : light.shadow.map.texture ) : null'],
 ['		textureProperties.__renderTarget = renderTarget;\n\n		if ( ! renderTargetProperties.__hasExternalTextures ) {','		textureProperties.__renderTarget = renderTarget;\n\n		if ( renderTarget.depthOnly ) return;\n\n		if ( ! renderTargetProperties.__hasExternalTextures ) {'],
 ['				drawBuffers = [];\n				currentDrawbuffers.set( framebuffer, drawBuffers );\n\n			}\n','				drawBuffers = [];\n				currentDrawbuffers.set( framebuffer, drawBuffers );\n				if ( renderTarget.depthOnly ) gl.drawBuffers( [ gl.NONE ] );\n\n			}\n\n			if ( renderTarget.depthOnly ) return;\n'],
 ['float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {\\n\\t\\tfloat depth = unpackRGBAToDepth( texture2D( depths, uv ) );','#ifdef PACKED_SHADOW\\n\\t#define shadowDepth( look ) unpackRGBAToDepth( look )\\n\\t#else\\n\\t#define shadowDepth( look ) ( look ).r\\n\\t#endif\\n\\tfloat packedCompare( sampler2D depths, vec2 uv, float compare ) { return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) ); }\\n\\tfloat texture2DCompare( sampler2D depths, vec2 uv, float compare ) {\\n\\t\\tfloat depth = shadowDepth( texture2D( depths, uv ) );'],
 ['texture2DCompare( shadowMap, cubeToUV(','packedCompare( shadowMap, cubeToUV(',10],
 // One material writes the shadow of everything. Whenever a plain thing followed on a planted one or one with bones, three.js looked for
 // its shader again, a dozen times in every picture. So each kind has a copy of its own, shared.js says which kinds there are.
 ['			result = ( light.isPointLight === true ) ? _distanceMaterial : _depthMaterial;','			result = kindOfShade_( light.isPointLight === true ? _distanceMaterial : _depthMaterial, object );'],
 // Heavy meshes are drawn in pieces, web/engine/render/pieces.ts. Of what lies outside of the picture nothing is asked at all.
 ['			const frontFaceCW = ( object.isMesh && object.matrixWorld.determinant() < 0 );\n\n			const program = setProgram(',
  '			const cut_ = object.pieces !== undefined && group === null && material.wireframe !== true ? object.pieces.cut( camera, material, object, _currentViewport.w ) : undefined;\n			if ( cut_ !== undefined && cut_.ranges === 0 ) return;\n\n			const frontFaceCW = fastFrontFaceCW_( object );\n\n			const program = setProgram('],
 // Their indices go when the geometry goes.
 ['			attributes.remove( geometry.index );\n\n		}\n','			attributes.remove( geometry.index );\n\n		}\n\n		if ( geometry.ofPieces !== undefined ) attributes.remove( geometry.ofPieces );\n'],
 ['			let index = geometry.index;\n			let rangeFactor = 1;','			let index = cut_ !== undefined ? cut_.index : geometry.index;\n			let rangeFactor = 1;'],
 ['				renderer.render( drawStart, drawCount );\n\n			}\n\n		};',`				if ( cut_ === undefined ) renderer.render( drawStart, drawCount );
				else if ( extensions.has( 'WEBGL_multi_draw' ) ) renderer.renderMultiDraw( cut_.starts, cut_.counts, cut_.ranges );
				else for ( let i = 0; i < cut_.ranges; i ++ ) renderer.render( cut_.starts[ i ] / attribute.bytesPerElement, cut_.counts[ i ] );

			}

		};`],
 // The numbers of a matrix are compared and kept by lines of their own. In the lines for lists of every sort the browser makes each
 // matrix that comes along a list of single objects, and every write to it leaves rubbish behind (measured by the core of the engine).
 ['if ( arraysEqual( cache, elements ) ) return;','if ( sameMatrix_( cache, elements ) ) return;',3],
 ['copyArray( cache, elements );','keepMatrix_( cache, elements );',3],
 ['class WebGLUniforms {',added+'\nclass WebGLUniforms {']
]
export const faster=(text:string)=>{
 for(const [was,is,times=1] of changes){
  const parts=text.split(was);if(parts.length!==times+1)throw Error(`three.js has changed: "${was.trim().slice(0,70)}" is there ${parts.length-1} times and not ${times}. See tools/three/patch.ts`)
  text=parts.join(is)
 }
 return text
}
const mine=/[\\/]three[\\/]build[\\/]three\.module\.js$/
// The name changes with the text, so that Vite makes its copy of three.js anew.
export const patched='three-'+createHash('sha1').update(JSON.stringify(changes)).digest('hex').slice(0,8)
export function fasterThree():Plugin{
 const name=patched
 return {name,enforce:'pre',
  config:()=>({optimizeDeps:{esbuildOptions:{plugins:[{name,setup(b:{onLoad:(o:{filter:RegExp},f:(a:{path:string})=>{contents:string,loader:'js'})=>void}){b.onLoad({filter:mine},a=>({contents:faster(readFileSync(a.path,'utf8')),loader:'js'}))}}]}}}),
  transform(code,id){return mine.test(id.split('?')[0])?{code:faster(code),map:null}:undefined}
 }
}
