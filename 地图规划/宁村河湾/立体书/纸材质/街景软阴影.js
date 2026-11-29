/*! Papertrails · Shikhar · MIT. See LICENSE in this directory. */
import * as THREE from '../../../../dist/three.module.js';
import {CONFIG} from './日景参数.js';
let originalShadowChunk = null;
/** pcss = false when the global shadow patch could not be applied (lights.js then feeds the stock filter). */
export const paperState = { pcss: true };
export function patchShadowChunk(q) {
  const S = CONFIG.lights.shadow;
  const taps = q.shadowTaps || [8, 12];
  const f = (v) => Number(v).toFixed(6);
  const range = S.far - S.near;
  const code = /* glsl */ `	#else // SHADOWMAP_TYPE_BASIC (paper PCSS)

		#define PAPER_PCSS 1
		#ifndef PAPER_BLOCKER_TAPS
			#define PAPER_BLOCKER_TAPS ${taps[0]}
		#endif
		#ifndef PAPER_PCF_TAPS
			#define PAPER_PCF_TAPS ${taps[1]}
		#endif

		float streetIGN( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( 0.06711056, 0.00583715 ) ) ) ); }
		vec2 streetVogel( float i, float n, float phi ) {
			float r = sqrt( ( i + 0.5 ) / n );
			float t = i * 2.399963229728653 + phi;
			return vec2( cos( t ), sin( t ) ) * r;
		}

		// PCSS on the raw depth map: blocker search, receiver-plane depth bias, Vogel-disc PCF.
		// Returns ( lit fraction, lit fraction when blockers within one sheet thickness are ignored ).
		vec2 streetPCSS( sampler2D shadowMap, vec2 shadowMapSize, float worldPerUv, float lightSize, vec4 shadowCoord ) {
			vec3 sc = shadowCoord.xyz / shadowCoord.w;
			vec3 dx = dFdx( sc );
			vec3 dy = dFdy( sc );
			if ( sc.x <= 0.0 || sc.x >= 1.0 || sc.y <= 0.0 || sc.y >= 1.0 || sc.z >= 1.0 ) return vec2( 1.0 );
			const float range = ${f(range)};
			float det = dx.x * dy.y - dx.y * dy.x;
			vec2 grad = vec2( 0.0 );
			if ( abs( det ) > 1e-14 ) grad = vec2( dy.y * dx.z - dx.y * dy.z, dx.x * dy.z - dy.x * dx.z ) / det;
			float slope = length( grad ) * range / worldPerUv;
			grad *= min( 1.0, 4.0 / max( slope, 1e-4 ) );
			float bias = ${f(S.bias)} / range;
			float thick = ${f(S.sheetThickness)} / range;
			float phi = streetIGN( gl_FragCoord.xy ) * 6.2831853;
			float rs = ${f(S.searchRadius)} / worldPerUv;
			float sumD = 0.0;
			float nB = 0.0;
			for ( int i = 0; i < PAPER_BLOCKER_TAPS; i ++ ) {
				vec2 o = streetVogel( float( i ), float( PAPER_BLOCKER_TAPS ), phi ) * rs;
				float d = sc.z + dot( grad, o ) - textureLod( shadowMap, sc.xy + o, 0.0 ).r;
				if ( d > bias ) { sumD += d; nB += 1.0; }
			}
			float penMin = ${f(S.minPenumbraTexels)} * worldPerUv / shadowMapSize.x;
			if ( nB < 0.5 ) {
				// The sparse search can miss a thin contact sliver, which would turn it into dots:
				// catch it with 4 tight taps (the tight filter is what such a sliver would get anyway).
				float rq = 0.5 * penMin / worldPerUv;
				vec2 l4 = vec2( 0.0 );
				for ( int i = 0; i < 4; i ++ ) {
					vec2 o = streetVogel( float( i ), 4.0, phi + 0.9 ) * rq;
					float d = sc.z + dot( grad, o ) - textureLod( shadowMap, sc.xy + o, 0.0 ).r;
					l4 += vec2( step( d, bias ), step( d, thick ) );
				}
				return l4 * 0.25;
			}
			float dAvg = sumD / nB * range;
			float pen = clamp( lightSize * dAvg, penMin, ${f(S.maxPenumbra)} );
			float rp = 0.5 * pen / worldPerUv;
			float lit = 0.0;
			float litT = 0.0;
			for ( int i = 0; i < PAPER_PCF_TAPS; i ++ ) {
				vec2 o = streetVogel( float( i ), float( PAPER_PCF_TAPS ), phi + 1.7 ) * rp;
				float d = sc.z + dot( grad, o ) - textureLod( shadowMap, sc.xy + o, 0.0 ).r;
				lit += step( d, bias );
				litT += step( d, thick );
			}
			return vec2( lit, litT ) / float( PAPER_PCF_TAPS );
		}

		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float lit = streetPCSS( shadowMap, shadowMapSize, shadowRadius, shadowBias, shadowCoord ).x;
			return mix( 1.0, mix( ${f(S.stockLeak ?? 0.07)}, 1.0, lit ), shadowIntensity );
		}
`;
  if (!originalShadowChunk) originalShadowChunk = THREE.ShaderChunk.shadowmap_pars_fragment;
  const src = originalShadowChunk;
  // the Basic variant is the single-tab `#else` branch after the VSM variant (the npm build strips comments)
  const v = src.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )');
  const a = v >= 0 ? src.indexOf('\n\t#else', v) + 1 : -1;
  const b = a > 0 ? src.indexOf('\n\t#endif', a) : -1;
  if (a <= 0 || b < 0) {
    console.warn('[materials] three.js shadow chunk layout changed; falling back to stock hard shadows');
    return false;
  }
  THREE.ShaderChunk.shadowmap_pars_fragment = src.slice(0, a) + code + src.slice(b);
  return true;
}

