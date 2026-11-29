/*! Papertrails, Copyright (c) 2026 Shikhar. MIT license.
MIT License

Copyright (c) 2026 Shikhar

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
import * as THREE from '../../../../dist/three.module.js';
import detailUrl from './card_albedo.png';
import normalUrl from './card_normal.jpg';
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const paperUniforms = {
  uPaperFibreTex: { value: null },
  uPaperFibre: { value: new THREE.Vector4(1 / 2.6, 0.2, 0.1, 0.6) }, // 1/scale, tooth, cloud, normal strength
  uPaperFibre2: { value: new THREE.Vector4(0.55, 3.73, 0, 0) }, // fine octave weight, fine octave frequency
  uPaperLight: { value: new THREE.Vector4(0.16, 0.3, 0.55, 0.05) }, // wrap, translucency, point-light wrap, tone variation
  uPaperTransTint: { value: new THREE.Color('#ffb070') },
  uPaperShadowLeak: { value: new THREE.Color('#2a1206') },
  // Art atlas (decision O10): sampled with uv1 on faces whose uv1.x > 0 (kit.art_card). x = alpha floor (1 = the
  // whole art face takes the atlas colour: the PNG is colour-bled outside the silhouettes and the card is already
  // cut to the outline; 0 = straight alpha over the vertex colour), y = 1 when an atlas is bound, z = strength.
  uPaperArtTex: { value: null },
  uPaperArt: { value: new THREE.Vector4(1, 0, 1, 0.4) },
  // Look pass. Hero cut-out: stand-up paper between the camera and the traveller is dithered away inside a cylinder
  // around the camera -> traveller line (lights.js writes these). xyz = traveller chest (world), w = radius;
  // uPaperHero2 = ( feet height, strength 0..1, share of pixels kept in the core, clear margin in front of him ).
  uPaperHero: { value: new THREE.Vector4(0, 0, 0, 0.45) },
  uPaperHero2: { value: new THREE.Vector4(0, 0, 0.25, 0.25) },
  // Warm ground pools of the lantern / lamp posts (life.js writes them; night only). xyz = lamp, w = strength.
  uPaperPool: { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector4(0, 0, 0, 0)) },
  uPaperPoolCol: { value: new THREE.Vector4(1, 0.78, 0.47, 0) }, // rgb (linear, pre-multiplied), w = radius (0 = off)
  // Gold pass. Pale die-cut rim from the art alpha: every printed card gets a cream band of even width along its
  // cut (outer silhouette and inner holes). x = world width, y / z = min / max width in screen px, w = strength.
  uPaperLightB: { value: new THREE.Vector4(1.2, 0, 0, 0) }, // x = weight of the broad mottle relative to the cloud
  uPaperRim: { value: new THREE.Vector4(0.016, 1.5, 3.4, 0.9) },
  uPaperRimCol: { value: new THREE.Vector4(1, 0.93, 0.78, 0.3) }, // rgb = rim albedo (linear), w = width wobble
  uPaperRim2: { value: new THREE.Vector4(0.5, 0, 0, 0) }, // x = coverage cut-off (0.5 without MSAA, ~0 with alpha-to-coverage)
};

function smooth(t) { return t * t * (3 - 2 * t); }

function addValueNoise(out, N, cells, amp, rng) {
  const g = new Float32Array(cells * cells);
  for (let i = 0; i < g.length; i++) g[i] = rng() - 0.5;
  for (let y = 0; y < N; y++) {
    const fy = (y / N) * cells;
    const iy = Math.floor(fy);
    const ty = smooth(fy - iy);
    const y0 = (iy % cells) * cells;
    const y1 = ((iy + 1) % cells) * cells;
    for (let x = 0; x < N; x++) {
      const fx = (x / N) * cells;
      const ix = Math.floor(fx);
      const tx = smooth(fx - ix);
      const x0 = ix % cells;
      const x1 = (ix + 1) % cells;
      const a = g[y0 + x0] + (g[y0 + x1] - g[y0 + x0]) * tx;
      const b = g[y1 + x0] + (g[y1 + x1] - g[y1 + x0]) * tx;
      out[y * N + x] += amp * (a + (b - a) * ty);
    }
  }
}

/** Tileable Worley F1 "pebbles": the embossed tooth of heavy handmade paper. */
function normalise(a) {
  let m = 0;
  for (let i = 0; i < a.length; i++) m += a[i];
  m /= a.length;
  let v = 0;
  for (let i = 0; i < a.length; i++) { a[i] -= m; v += a[i] * a[i]; }
  const s = 1 / Math.sqrt(v / a.length + 1e-12);
  for (let i = 0; i < a.length; i++) a[i] *= s;
  return a;
}

function makeCloud(N, rng) {
  const c = new Float32Array(N * N);
  addValueNoise(c, N, 9, 1.0, rng);
  addValueNoise(c, N, 17, 0.7, rng);
  addValueNoise(c, N, 36, 0.35, rng);
  return normalise(c);
}

function finishTexture(tex, anisotropy) {
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = anisotropy;
  tex.colorSpace = THREE.NoColorSpace;
  tex.flipY = false;
  tex.name = 'paper-fibre-packed';
  tex.needsUpdate = true;
  return tex;
}

function packFromAssets(detailTex, normalTex, anisotropy) {
  try {
    const dImg = detailTex && detailTex.image;
    const nImg = normalTex && normalTex.image;
    if (!dImg || !nImg || !dImg.width || !nImg.width) return null;
    const N = Math.min(1024, dImg.width);
    const read = (img) => {
      const c = document.createElement('canvas');
      c.width = c.height = N;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, N, N);
      return ctx.getImageData(0, 0, N, N).data;
    };
    const d = read(dImg);
    const n = read(nImg);
    const cloud = makeCloud(N, mulberry32(0x7a11c3));
    const data = new Uint8Array(N * N * 4);
    let mean = 0;
    for (let i = 0; i < N * N; i++) mean += d[i * 4];
    mean /= N * N;
    // canvas rows are top-down while this DataTexture is uploaded bottom-up (flipY = false): the image is
    // mirrored in v, so the green (v) component of the tangent normal is mirrored with it.
    const flipG = normalTex.flipY !== false;
    for (let i = 0; i < N * N; i++) {
      data[i * 4] = n[i * 4];
      data[i * 4 + 1] = flipG ? 255 - n[i * 4 + 1] : n[i * 4 + 1];
      data[i * 4 + 2] = Math.max(0, Math.min(255, Math.round(d[i * 4] - mean + 127.5)));
      data[i * 4 + 3] = Math.max(0, Math.min(255, Math.round((0.5 + cloud[i] * 0.16) * 255)));
    }
    return finishTexture(new THREE.DataTexture(data, N, N, THREE.RGBAFormat, THREE.UnsignedByteType), anisotropy);
  } catch (err) {
    return null;
  }
}

// ---------------------------------------------------------------------------------------------
// Shader extension
// ---------------------------------------------------------------------------------------------
const VERT_PARS = /* glsl */ `
varying vec3 vPaperPos;
varying vec3 vPaperNrm;
varying float vPaperTone;
// art atlas UVs: three only declares uv1 when one of its own maps uses channel 1. A geometry WITHOUT the attribute
// reads the constant (0,0) and a non-art face carries (-1,-1): both fail the x > 0 gate in the fragment shader.
#ifndef USE_UV1
attribute vec2 uv1;
#endif
uniform float uVillageUnit;
varying vec2 vPaperArtUv;
varying vec3 vPaperW;
float paperHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float paperVNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(paperHash(i), paperHash(i + vec2(1.0, 0.0)), f.x), mix(paperHash(i + vec2(0.0, 1.0)), paperHash(i + vec2(1.0, 1.0)), f.x), f.y);
}
// A mesh without a colour attribute reads the constant (0,0,0): treat that as "no vertex colour" (white).
vec3 paperVC(vec3 c) { return dot(c, vec3(1.0)) <= 0.0 ? vec3(1.0) : c; }
vec4 paperVC(vec4 c) { return dot(c.rgb, vec3(1.0)) <= 0.0 ? vec4(1.0) : c; }
`;

const VERT_MAIN = /* glsl */ `
{
  mat4 paperM = modelMatrix;
  float paperId = 0.0;
  #ifdef USE_BATCHING
    paperM = paperM * batchingMatrix;
    paperId = getIndirectIndex( gl_DrawID );
  #endif
  #ifdef USE_INSTANCING
    paperM = paperM * instanceMatrix;
    paperId = float( gl_InstanceID );
  #endif
  #ifdef PAPER_FIBRE_WORLD
    vPaperPos = ( paperM * vec4( transformed, 1.0 ) ).xyz;
    vPaperNrm = normalize( mat3( paperM ) * objectNormal );
  #else
    vPaperPos = transformed * length( paperM[0].xyz ) / uVillageUnit;
    vPaperNrm = objectNormal;
  #endif
  // per-sheet tone: smooth in the sheet's origin (so a moving sheet never flickers) + a hash of the instance id
  vec3 paperO = paperM[3].xyz;
  float paperTn = paperVNoise( paperO.xz * 1.13 + paperO.y * 2.71 );
  paperTn = fract( paperTn + paperHash( vec2( paperId, 3.7 ) ) * step( 0.5, paperId ) );
  vPaperTone = paperTn * 2.0 - 1.0;
  vPaperArtUv = uv1;
  vPaperW = ( paperM * vec4( transformed, 1.0 ) ).xyz;
}
`;

const FRAG_PARS = /* glsl */ `
uniform sampler2D uPaperFibreTex;
uniform vec4 uPaperFibre;
uniform vec4 uPaperFibre2;
uniform vec4 uPaperLight;
uniform vec3 uPaperTransTint;
uniform vec3 uPaperShadowLeak;
varying vec3 vPaperPos;
varying vec3 vPaperNrm;
varying float vPaperTone;
varying vec2 vPaperArtUv;
uniform sampler2D uPaperArtTex;
uniform vec4 uPaperArt;
uniform vec4 uPaperHero;
uniform vec4 uPaperHero2;
uniform vec4 uPaperPool[6];
uniform vec4 uPaperPoolCol;
uniform vec4 uPaperRim;
uniform vec4 uPaperLightB;
uniform vec4 uPaperRimCol;
uniform vec4 uPaperRim2;
varying vec3 vPaperW;
float gPaperCov = 1.0;
float paperHashF( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float paperVNoiseF( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( paperHashF( i ), paperHashF( i + vec2( 1.0, 0.0 ) ), f.x ), mix( paperHashF( i + vec2( 0.0, 1.0 ) ), paperHashF( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}
float gPaperShadow = 1.0;
float gPaperTrans = 1.0;
float gPaperPoint = 0.0;
`;

const FRAG_LIGHTING = /* glsl */ `
varying vec3 vViewPosition;

struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};

void RE_Direct_Paper( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float nl = dot( geometryNormal, directLight.direction );
	float wrap = mix( uPaperLight.x, uPaperLight.z, gPaperPoint );
	float front = saturate( ( nl + wrap ) / ( 1.0 + wrap ) );
	// key shadow with a warm leak (light bounced off the surrounding cream paper)
	vec3 irradiance = front * directLight.color * mix( uPaperShadowLeak, vec3( 1.0 ), gPaperShadow );
	// thin card lit from behind glows warm
	float back = saturate( ( - nl + 0.1 ) / 1.1 );
	irradiance += back * gPaperTrans * uPaperLight.y * uPaperTransTint * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	gPaperShadow = 1.0;
	gPaperTrans = 1.0;
}

void RE_IndirectDiffuse_Paper( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}

#define RE_Direct				RE_Direct_Paper
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Paper
`;

const FRAG_FIBRE = /* glsl */ `
#ifndef PAPER_NO_CUTOUT
if ( uPaperHero2.y > 0.0 && vPaperW.y > uPaperHero2.x + 0.07 ) {
  // hero cut-out: screen-door (no blending, depth stays correct for DOF / AO; the shadow pass is untouched)
  vec3 hD = uPaperHero.xyz - cameraPosition;
  float hL = length( hD );
  hD /= hL;
  vec3 hR = vPaperW - cameraPosition;
  float hT = dot( hR, hD );
  float hK = ( 1.0 - smoothstep( uPaperHero.w * 0.8, uPaperHero.w, length( hR - hD * hT ) ) ) * smoothstep( uPaperHero2.w, uPaperHero2.w + 0.16, hL - hT ) * uPaperHero2.y;
  if ( hK > 0.0 ) {
    vec2 hP = floor( gl_FragCoord.xy );
    float hN = fract( 52.9829189 * fract( dot( hP, vec2( 0.06711056, 0.00583715 ) ) ) );
    if ( hN < hK * ( 1.0 - uPaperHero2.z ) ) discard;
  }
}
#endif
{
  // printed art BEFORE fibre and lighting: albedo = mix( vertexColour, vertexColour * art, coverage ). Art faces are
  // authored white (times baked contact AO), so the art shows unmodified but keeps the AO, fibre, shadows, glow.
  vec4 paperArt = texture2D( uPaperArtTex, vPaperArtUv );
  float paperArtK = step( 0.0001, vPaperArtUv.x ) * uPaperArt.y * uPaperArt.z * max( paperArt.a, uPaperArt.x );
  // O10 build: die-cut holes inside art outlines (fence gaps, bridge arch, sails): w = alpha threshold on art faces.
  // Gold pass: the cut is anti-aliased (coverage from the alpha gradient -> alpha-to-coverage on the MSAA target).
  float paperIsArt = step( 0.0001, vPaperArtUv.x ) * uPaperArt.y;
  float paperAw = max( fwidth( paperArt.a ), 1e-4 );
  vec2 paperADx = dFdx( vPaperArtUv ), paperADy = dFdy( vPaperArtUv );
  float paperWpp = max( length( fwidth( vPaperW ) ) * 0.7071, 1e-5 );
  float paperRimK = 0.0;
  if ( paperIsArt > 0.5 ) {
    gPaperCov = clamp( ( paperArt.a - uPaperArt.w ) / paperAw + 0.5, 0.0, 1.0 );
    if ( gPaperCov < uPaperRim2.x ) discard;
    if ( uPaperRim.w > 0.0 ) {
      // pale cut-edge rim: the blurred alpha is probed on a ring of screen radius = rim width (even on screen at any
      // tilt; constant world width between the px clamps); a slow wobble keeps it hand-cut
      float rpx = clamp( uPaperRim.x / paperWpp, uPaperRim.y, uPaperRim.z );
      rpx *= 1.0 + uPaperRimCol.w * ( paperVNoiseF( vPaperW.xy * 9.0 + vPaperW.z * 5.0 ) - 0.5 ) * 2.0;
      vec2 ts = vec2( textureSize( uPaperArtTex, 0 ) );
      float lod = max( 0.0, log2( min( max( length( paperADx * ts ), length( paperADy * ts ) ), min( length( paperADx * ts ), length( paperADy * ts ) ) * 2.2 ) * max( rpx * 0.45, 1.0 ) ) ); // integrator: lod from the capped footprint too (edge-on cards sampled a mip so blurred that the whole card counted as rim)
      float amin = 1.0;
      float paperRimCap = min( length( paperADx ), length( paperADy ) ) * rpx * 2.2;
      for ( int i = 0; i < 6; i ++ ) {
        float an = float( i ) * 1.0471976 + 0.3;
        vec2 o = ( paperADx * cos( an ) + paperADy * sin( an ) ) * rpx;
        // integrator (gold pass): on a card seen nearly edge-on one screen pixel spans a large part of the sprite, so
        // the ring swallowed the whole card and it rendered as a white sliver; cap the probe in texture space
        float oL = length( o ); o *= min( 1.0, paperRimCap / max( oL, 1e-7 ) );
        amin = min( amin, textureLod( uPaperArtTex, vPaperArtUv + o, lod ).a );
      }
      paperRimK = ( 1.0 - smoothstep( 0.3, 0.7, amin ) ) * uPaperRim.w;
    }
  }
  diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * paperArt.rgb, paperArtK );
  // the rim keeps the baked contact AO of the vertex colour (vColor) but not the print
  diffuseColor.rgb = mix( diffuseColor.rgb, uPaperRimCol.rgb * min( vec3( 1.0 ), vColor.rgb * 1.15 ), paperRimK );
}
vec3 paperAN = abs( vPaperNrm );
vec2 paperUv = ( paperAN.y >= max( paperAN.x, paperAN.z ) ) ? vPaperPos.xz : ( ( paperAN.x > paperAN.z ) ? vPaperPos.zy : vPaperPos.xy );
paperUv *= uPaperFibre.x;
vec4 paperF1 = texture2D( uPaperFibreTex, paperUv, -0.6 );
vec4 paperF2 = texture2D( uPaperFibreTex, paperUv * uPaperFibre2.y + vec2( 0.37, 0.61 ), -0.4 );
float paperTooth = ( paperF1.b - 0.5 ) + ( paperF2.b - 0.5 ) * uPaperFibre2.x;
float paperCloud = paperF1.a - 0.5;
#ifndef PAPER_NO_FIBRE
// crumple: the same sheet sampled coarse and blurred = broad low-relief creases (lighting only, see FRAG_NORMAL)
vec4 paperF3 = texture2D( uPaperFibreTex, paperUv.yx * uPaperFibre2.w + vec2( 0.13, 0.71 ), 1.6 );
// gold pass: + a broad soft mottle (the coarse sample) so large sheets never read as a flat fill at gameplay distance
diffuseColor.rgb *= max( 0.0, 1.0 + paperTooth * uPaperFibre.y * 6.25 + ( paperCloud + ( paperF3.a - 0.5 ) * uPaperLightB.x ) * uPaperFibre.z * 6.25 );
#endif
#ifndef PAPER_NO_VARY
diffuseColor.rgb *= ( 1.0 + vPaperTone * uPaperLight.w ) * vec3( 1.0 + vPaperTone * uPaperLight.w * 0.35, 1.0, 1.0 - vPaperTone * uPaperLight.w * 0.5 );
#endif
`;

const FRAG_POOL = /* glsl */ `
if ( uPaperPoolCol.w > 0.0 ) {
  // lamp-post pools: warm light on the page and the paper around each lamp (cheap: no real lights, max 6)
  float pL = 0.0;
  for ( int i = 0; i < 6; i ++ ) {
    vec4 pp = uPaperPool[ i ];
    float pf = max( 0.0, 1.0 - distance( vPaperW, pp.xyz ) / uPaperPoolCol.w );
    pL += pp.w * pf * pf;
  }
  totalEmissiveRadiance += diffuseColor.rgb * uPaperPoolCol.rgb * pL;
}
`;

const FRAG_NORMAL = /* glsl */ `
#ifndef PAPER_NO_FIBRE
{
	vec2 pn = ( paperF1.rg - 0.5 ) * 2.0 + ( paperF2.rg - 0.5 ) * 2.0 * uPaperFibre2.x;
	pn += ( paperF3.gr - 0.5 ) * 2.0 * uPaperFibre2.z / max( uPaperFibre.w, 1e-3 );
	vec3 q0 = dFdx( vViewPosition );
	vec3 q1 = dFdy( vViewPosition );
	vec2 st0 = dFdx( paperUv );
	vec2 st1 = dFdy( paperUv );
	vec3 q1perp = cross( q1, normal );
	vec3 q0perp = cross( normal, q0 );
	vec3 pT = q1perp * st0.x + q0perp * st1.x;
	vec3 pB = q1perp * st0.y + q0perp * st1.y;
	float pdet = max( dot( pT, pT ), dot( pB, pB ) );
	float pscale = ( pdet == 0.0 ) ? 0.0 : inversesqrt( pdet );
	normal = normalize( normal + ( pT * pn.x + pB * pn.y ) * pscale * uPaperFibre.w );
}
#endif
`;

function patchColorVertex() {
  return THREE.ShaderChunk.color_vertex.replace('vColor *= color;', 'vColor *= paperVC( color );').replace('vColor.rgb *= color;', 'vColor.rgb *= paperVC( color );');
}


const shadow = {
    extent: 16, // legacy key (stub); the real frustum is fitted to the camera footprint each frame
    minExtent: 3.5,
    maxExtent: 20,
    fit: 1.12, // frustum half-size = visible ground radius * fit + pad
    pad: 1.5,
    near: 1,
    far: 70,
    distance: 35, // light position distance from the frustum centre
    bias: 0.0045, // world units along the light direction (layer gap is 0.004: flat layers cast no shadow)
    normalBias: 0.0015,
    radius: 4, // legacy (unused by the PCSS path)
    lightSize: 0.26, // penumbra width (world) per unit of blocker-receiver distance (gold pass: soft, was 0.2)
    maxPenumbra: 0.55, // world units (baked into the shader: also the night cap)
    minPenumbraTexels: 2.4,
    searchRadius: 0.3, // blocker search radius (world units)
    intensity: 1.0,
    leak: '#7c5634', // warm light leaking into the key shadow (bounce off cream paper)
    stockLeak: 0.05, // same for non-paper materials (scalar)
    sheetThickness: 0.07, // blockers closer than this (world, along the light) count as "the sheet itself" for back-lit translucency
  };
const f = value => value.toFixed(6);
const S = shadow, range = S.far - S.near;
const SOFT_SHADOW = `
uniform sampler2D shopDepth;
uniform mat4 shopProjection;
uniform float shopExtent;
float paperIGN( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( 0.06711056, 0.00583715 ) ) ) ); }
		vec2 paperVogel( float i, float n, float phi ) {
			float r = sqrt( ( i + 0.5 ) / n );
			float t = i * 2.399963229728653 + phi;
			return vec2( cos( t ), sin( t ) ) * r;
		}

		// PCSS on the raw depth map: blocker search, receiver-plane depth bias, Vogel-disc PCF.
		// Returns ( lit fraction, lit fraction when blockers within one sheet thickness are ignored ).
		vec2 paperPCSS( sampler2D shadowMap, vec2 shadowMapSize, float worldPerUv, float lightSize, vec4 shadowCoord ) {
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
			float phi = paperIGN( gl_FragCoord.xy ) * 6.2831853;
			float rs = ${f(S.searchRadius)} / worldPerUv;
			float sumD = 0.0;
			float nB = 0.0;
			for ( int i = 0; i < PAPER_BLOCKER_TAPS; i ++ ) {
				vec2 o = paperVogel( float( i ), float( PAPER_BLOCKER_TAPS ), phi ) * rs;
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
					vec2 o = paperVogel( float( i ), 4.0, phi + 0.9 ) * rq;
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
				vec2 o = paperVogel( float( i ), float( PAPER_PCF_TAPS ), phi + 1.7 ) * rp;
				float d = sc.z + dot( grad, o ) - textureLod( shadowMap, sc.xy + o, 0.0 ).r;
				lit += step( d, bias );
				litT += step( d, thick );
			}
			return vec2( lit, litT ) / float( PAPER_PCF_TAPS );
		}

		
float shopShadow(){
 vec4 coord=shopProjection*vec4(vPaperW,1.);
 coord.xyz=coord.xyz*.5+.5;
 vec2 samplePair=paperPCSS(shopDepth,vec2(4096.),shopExtent,0.26,coord);
 gPaperShadow=samplePair.x;
 gPaperTrans=samplePair.y;
 return 1.;
}
`;
// Local integration for the walking map. Keep the village depth of field and its
// lights; render raw orthographic depth for the sample shop in reference units.
export async function mountPaperShop(root,renderer,sun,unit,streetShops=[]){
 const load=new THREE.TextureLoader();
 const [detail,normal]=await Promise.all([load.loadAsync(detailUrl),load.loadAsync(normalUrl)]);
 const packed=packFromAssets(detail,normal,8);
 if(!packed)throw new Error('南货店纸纤维贴图未能解码');
 detail.dispose();normal.dispose();
 const target=new THREE.WebGLRenderTarget(4096,4096);
 target.depthTexture=new THREE.DepthTexture(4096,4096,THREE.UnsignedIntType);
 const extent=shadow.minExtent;
 const cam=new THREE.OrthographicCamera(-extent*unit,extent*unit,extent*unit,-extent*unit,shadow.near*unit,shadow.far*unit);
 const depthScene=new THREE.Scene(),casters=[];
 const u=paperUniforms;
 u.uPaperFibreTex.value=packed;
 u.uPaperFibre.value.set(.5,.36,.085,1.25);
 u.uPaperFibre2.value.set(.45,3.73,.9,.27);
 u.uPaperLight.value.set(.3,.3,.55,.065);
 u.uPaperShadowLeak.value.set(shadow.leak);
 u.uPaperRim.value.set(.0075,1,1.7,0);
 u.uPaperRimCol.value.w=.28;
 Object.assign(u,{shopDepth:{value:target.depthTexture},shopProjection:{value:new THREE.Matrix4()},shopExtent:{value:2*extent},uVillageUnit:{value:unit}});
 const lights=THREE.ShaderChunk.lights_fragment_begin
   .replace(/getShadow\( directionalShadowMap\[ i \][^;]*?\)/,'shopShadow()')
   .replace('getPointLightInfo( pointLight, geometryPosition, directLight );','$&\ngPaperPoint=1.;');
 // The street buildings share the moving sun depth map, including neighbouring casters.
 const streetLighting=THREE.ShaderChunk.lights_fragment_begin.replace('getShadow( directionalShadowMap','streetPaperShadow( directionalShadowMap');
 const streetFilter=`
 #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0 && defined(PAPER_PCSS)
 float streetPaperShadow(sampler2D depths,vec2 size,float intensity,float bias,float radius,vec4 coord){
  vec2 lit=streetPCSS(depths,size,radius,bias,coord);
  gPaperShadow=mix(1.,lit.x,intensity);gPaperTrans=lit.y;return 1.;
 }
 #else
 #define streetPaperShadow getShadow
 #endif
 `;
 const privateStock=new Map(),streetStock=new Map();
 function stock(original,street=false){
  const cache=street?streetStock:privateStock;
  if(cache.has(original))return cache.get(original);
  const mat=original.isMeshLambertMaterial?original.clone():new THREE.MeshLambertMaterial();
  if(!original.isMeshLambertMaterial){
   THREE.Material.prototype.copy.call(mat,original);
   mat.color.copy(original.color);
   for(const key of ['map','alphaMap','aoMap','lightMap','emissiveMap','emissiveIntensity','flatShading','wireframe','aoMapIntensity','lightMapIntensity']){
    if(key in original)mat[key]=original[key];
   }
   if(original.emissive)mat.emissive.copy(original.emissive);
  }
  mat.vertexColors=true;
  mat.alphaToCoverage=!mat.transparent;
  mat.shadowSide=THREE.DoubleSide;
  mat.defines={...mat.defines,PAPER_BLOCKER_TAPS:12,PAPER_PCF_TAPS:20};
  const stockKey=street?'street-paper-pcss':'ningcun-paper-pcss';
  mat.customProgramCacheKey=()=>stockKey+'|'+original.customProgramCacheKey();
  mat.onBeforeCompile=(shader,renderer)=>{
   original.onBeforeCompile(shader,renderer);
   Object.assign(shader.uniforms,u);
   shader.vertexShader=shader.vertexShader
    .replace('#include <common>','#include <common>\n'+VERT_PARS)
    .replace('#include <color_vertex>',patchColorVertex())
    .replace('#include <project_vertex>','#include <project_vertex>\n'+VERT_MAIN);
   shader.fragmentShader=shader.fragmentShader
    .replace('#include <common>','#include <common>\n'+FRAG_PARS)
    .replace('#include <lights_lambert_pars_fragment>',FRAG_LIGHTING)
    .replace('#include <shadowmap_pars_fragment>','#include <shadowmap_pars_fragment>\n'+(street?streetFilter:SOFT_SHADOW))
    .replace('#include <color_fragment>','#include <color_fragment>\n'+FRAG_FIBRE)
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+FRAG_NORMAL)
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+FRAG_POOL)
    .replace('#include <lights_fragment_begin>',street?streetLighting:lights);
  };
  cache.set(original,mat);return mat;
 }
 const rawDepth=new THREE.MeshDepthMaterial({side:THREE.DoubleSide});
 rawDepth.colorWrite=false;
 root.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];
  if(materials.every(m=>m.isMeshLambertMaterial)){
   mesh.material=Array.isArray(mesh.material)?materials.map(m=>stock(m)):stock(mesh.material);
   mesh.receiveShadow=true;
  }
  if(mesh.castShadow){
   const proxy=mesh.clone(false);
   proxy.material=rawDepth;proxy.matrixAutoUpdate=false;
   if(mesh.isInstancedMesh)proxy.instanceMatrix=mesh.instanceMatrix;
   depthScene.add(proxy);casters.push([mesh,proxy]);
  }
 });
 for(const house of streetShops){
  if(house===root)continue;
  house.traverse(mesh=>{
   if(!mesh.isMesh)return;
   const convert=m=>(m.isMeshLambertMaterial||m.isMeshStandardMaterial||(m.isMeshBasicMaterial&&m.map&&m.depthWrite))?stock(m,true):m;
   mesh.material=Array.isArray(mesh.material)?mesh.material.map(convert):convert(mesh.material);
   mesh.receiveShadow=true;
  });
 }
 const direction=new THREE.Vector3(),previous=new THREE.Vector3(),center=new THREE.Vector3();
 let lastPose;
 return ()=>{
  direction.subVectors(sun.position,sun.target.position).normalize();
  if(lastPose===root.userData.paperPose&&previous.distanceToSquared(direction)<1e-12)return;
  previous.copy(direction);lastPose=root.userData.paperPose;
  center.copy(root.position);center.y+=unit*.7;
  cam.position.copy(center).addScaledVector(direction,shadow.distance*unit);
  cam.lookAt(center);cam.updateMatrixWorld();
  u.shopProjection.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  root.updateWorldMatrix(true,true);
  for(const [mesh,proxy] of casters){proxy.matrix.copy(mesh.matrixWorld);proxy.matrixWorldNeedsUpdate=true;proxy.visible=mesh.visible}
  const prior=renderer.getRenderTarget(),pending=renderer.shadowMap.needsUpdate;
  renderer.shadowMap.needsUpdate=false;
  renderer.setRenderTarget(target);
  renderer.render(depthScene,cam);
  renderer.setRenderTarget(prior);renderer.shadowMap.needsUpdate=pending;
 };
}
