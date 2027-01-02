const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/contourLines-DengcQ4E.js","assets/turretning-caJoAwrB.js","assets/index-C3Rg3cX7.js","assets/rolldown-runtime-XKyaHtl9.js","assets/runtime-dom.esm-bundler-D46HRLXd.js","assets/runtime-core.esm-bundler-De6xv7lm.js","assets/useApi-CUWMwLLw-DZVKag8z.js","assets/mapStorage-Dtr2unTV.js","assets/lagredeStier-BjTDZwvE.js","assets/osmFlisFetcher-DwDWYPHc.js","assets/useUiTextScale-vpmN2fKC.js","assets/useScreenWakeLock-BvRUIkY9.js","assets/kartUtsnitt-Cxb2zD4n.js","assets/mapDensityRules-BjUyj_lE.js","assets/index-C6g66yll.css","assets/routing-7yVDc2yf.js","assets/rbush-BGP4jYJX.js","assets/utm-Dj2gjbgn.js","assets/demSampling-DsRiSd2Z.js","assets/labelDeclutter-BGWO1XLL.js","assets/protectedAreaCache-D4Ny7M3f.js","assets/demFetcher-C1hU2qK8.js","assets/astronomi-Oo9KBzdq.js"])))=>i.map(i=>d[i]);
import{n as e}from"./rolldown-runtime-XKyaHtl9.js";import{$ as t,$n as n,A as r,Ar as i,At as a,B as o,Bn as s,Bt as c,C as l,Cr as u,Ct as d,D as f,Dr as p,Dt as m,Er as h,Et as g,Fr as _,Ft as v,G as y,Gn as b,Gt as x,H as S,Hn as C,Ht as w,In as T,Ir as E,It as D,J as O,Jt as k,K as A,Kt as j,L as M,Ln as N,Lr as ee,Lt as P,Mr as te,Mt as F,Nr as ne,O as I,Or as re,Ot as L,Pr as ie,Pt as R,Q as ae,Qn as oe,Qt as z,R as se,Rn as B,Rr as V,Rt as ce,Sr as le,T as ue,Tr as de,Tt as H,Un as fe,Ut as pe,V as U,Vn as W,Vt as me,W as he,Wn as ge,Wt as _e,X as ve,Xn as ye,Xt as be,Y as G,Yt as xe,Zn as Se,Zt as Ce,_t as K,a as we,an as q,ar as Te,at as Ee,br as De,bt as Oe,c as J,cr as ke,ct as Y,dr as X,dt as Z,er as Ae,et as je,fr as Me,ft as Ne,gr as Pe,h as Fe,ht as Ie,i as Le,it as Re,j as ze,jr as Be,jt as Ve,k as He,kr as Ue,kt as We,l as Ge,lr as Ke,lt as qe,m as Je,mr as Ye,mt as Xe,n as Ze,nr as Qe,nt as $e,o as et,on as tt,or as nt,ot as rt,p as it,pr as at,pt as ot,q as st,qt as ct,r as lt,rr as ut,rt as dt,s as ft,st as pt,t as mt,tn as ht,tt as gt,ur as _t,ut as vt,vr as yt,vt as bt,w as xt,wr as St,wt as Ct,xr as wt,xt as Tt,yr as Et,yt as Dt,z as Ot,zr as kt,zt as At}from"./turretning-caJoAwrB.js";import{o as jt,s as Mt}from"./routing-7yVDc2yf.js";import{a as Nt,i as Pt,n as Ft}from"./demSampling-DsRiSd2Z.js";import{c as It,f as Lt,i as Rt,o as zt,r as Bt,u as Vt}from"./astronomi-Oo9KBzdq.js";import{F as Ht,L as Ut,N as Wt,P as Gt,d as Kt,j as qt,k as Jt,r as Yt,t as Xt,z as Zt}from"./labelDeclutter-BGWO1XLL.js";import{n as Qt,t as $t}from"./svgLayerStrip-C7jsmePs.js";import{a as en,i as tn,n as nn,o as rn,s as an,t as on}from"./solskygge-oPRpets0.js";import{a as sn,r as cn,t as ln}from"./register-emT5FtiA.js";import{c as un,r as dn}from"./utm-Dj2gjbgn.js";import{j as fn}from"./index-C3Rg3cX7.js";import{i as pn,n as mn,t as hn}from"./protectedAreaCache-D4Ny7M3f.js";import{c as gn,n as _n}from"./demFetcher-C1hU2qK8.js";import{r as vn}from"./poiColors-eWEoCasm.js";import{c as yn,d as bn,f as xn,h as Sn,i as Cn,l as wn,m as Tn,n as En,o as Dn,p as On,r as kn,s as An,t as jn,u as Mn}from"./exploreData-CvY4_sZo.js";import{samleBruer as Nn}from"./stibruer-klN-1_R3.js";function Pn(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function Fn(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var Q={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,cube_uv_reflection_fragment:`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureCubeUV( envMap, envMapRotation * retroVec, roughness );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_CUBE_UV
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},$={common:{diffuse:{value:new O(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new v},alphaMap:{value:null},alphaMapTransform:{value:new v},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new v}},envmap:{envMap:{value:null},envMapRotation:{value:new v},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new v}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new v}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new v},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new v},normalScale:{value:new le(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new v},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new v}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new v}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new v}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new O(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new u},probesMax:{value:new u},probesResolution:{value:new u}},points:{diffuse:{value:new O(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new v},alphaTest:{value:0},uvTransform:{value:new v}},sprite:{diffuse:{value:new O(16777215)},opacity:{value:1},center:{value:new le(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new v},alphaMap:{value:null},alphaMapTransform:{value:new v},alphaTest:{value:0}}},In={basic:{uniforms:E([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.fog]),vertexShader:Q.meshbasic_vert,fragmentShader:Q.meshbasic_frag},lambert:{uniforms:E([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.fog,$.lights,{emissive:{value:new O(0)},envMapIntensity:{value:1}}]),vertexShader:Q.meshlambert_vert,fragmentShader:Q.meshlambert_frag},phong:{uniforms:E([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.fog,$.lights,{emissive:{value:new O(0)},specular:{value:new O(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Q.meshphong_vert,fragmentShader:Q.meshphong_frag},standard:{uniforms:E([$.common,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.roughnessmap,$.metalnessmap,$.fog,$.lights,{emissive:{value:new O(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Q.meshphysical_vert,fragmentShader:Q.meshphysical_frag},toon:{uniforms:E([$.common,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.gradientmap,$.fog,$.lights,{emissive:{value:new O(0)}}]),vertexShader:Q.meshtoon_vert,fragmentShader:Q.meshtoon_frag},matcap:{uniforms:E([$.common,$.bumpmap,$.normalmap,$.displacementmap,$.fog,{matcap:{value:null}}]),vertexShader:Q.meshmatcap_vert,fragmentShader:Q.meshmatcap_frag},points:{uniforms:E([$.points,$.fog]),vertexShader:Q.points_vert,fragmentShader:Q.points_frag},dashed:{uniforms:E([$.common,$.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Q.linedashed_vert,fragmentShader:Q.linedashed_frag},depth:{uniforms:E([$.common,$.displacementmap]),vertexShader:Q.depth_vert,fragmentShader:Q.depth_frag},normal:{uniforms:E([$.common,$.bumpmap,$.normalmap,$.displacementmap,{opacity:{value:1}}]),vertexShader:Q.meshnormal_vert,fragmentShader:Q.meshnormal_frag},sprite:{uniforms:E([$.sprite,$.fog]),vertexShader:Q.sprite_vert,fragmentShader:Q.sprite_frag},background:{uniforms:{uvTransform:{value:new v},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Q.background_vert,fragmentShader:Q.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new v}},vertexShader:Q.backgroundCube_vert,fragmentShader:Q.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Q.cube_vert,fragmentShader:Q.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Q.equirect_vert,fragmentShader:Q.equirect_frag},distance:{uniforms:E([$.common,$.displacementmap,{referencePosition:{value:new u},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Q.distance_vert,fragmentShader:Q.distance_frag},shadow:{uniforms:E([$.lights,$.fog,{color:{value:new O(0)},opacity:{value:1}}]),vertexShader:Q.shadow_vert,fragmentShader:Q.shadow_frag}};In.physical={uniforms:E([In.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new v},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new v},clearcoatNormalScale:{value:new le(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new v},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new v},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new v},sheen:{value:0},sheenColor:{value:new O(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new v},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new v},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new v},transmissionSamplerSize:{value:new le},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new v},attenuationDistance:{value:0},attenuationColor:{value:new O(0)},specularColor:{value:new O(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new v},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new v},anisotropyVector:{value:new le},anisotropyMap:{value:null},anisotropyMapTransform:{value:new v}}]),vertexShader:Q.meshphysical_vert,fragmentShader:Q.meshphysical_frag};var Ln={r:0,b:0,g:0},Rn=new D,zn=new v;zn.set(-1,0,0,0,1,0,0,0,1);function Bn(e,t,r,i,a,s){let c=new O(0),l=a===!0?0:1,u,d,f=null,p=0,m=null;function h(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function g(t){let n=!1,i=h(t);i===null?v(c,l):i&&i.isColor&&(v(i,1),n=!0);let a=e.xr.getEnvironmentBlendMode();a===`additive`?r.buffers.color.setClear(0,0,0,1,s):a===`alpha-blend`&&r.buffers.color.setClear(0,0,0,0,s),(e.autoClear||n)&&(r.buffers.depth.setTest(!0),r.buffers.depth.setMask(!0),r.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function _(t,r){let a=h(r);a&&(a.isCubeTexture||a.mapping===306)?(d===void 0&&(d=new P(new o(1,1,1),new n({name:`BackgroundCubeMaterial`,uniforms:Ue(In.backgroundCube.uniforms),vertexShader:In.backgroundCube.vertexShader,fragmentShader:In.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),d.geometry.deleteAttribute(`normal`),d.geometry.deleteAttribute(`uv`),d.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(d)),d.material.uniforms.envMap.value=a,d.material.uniforms.backgroundBlurriness.value=r.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=r.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(Rn.makeRotationFromEuler(r.backgroundRotation)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&d.material.uniforms.backgroundRotation.value.premultiply(zn),d.material.toneMapped=G.getTransfer(a.colorSpace)!==Se,(f!==a||p!==a.version||m!==e.toneMapping)&&(d.material.needsUpdate=!0,f=a,p=a.version,m=e.toneMapping),d.layers.enableAll(),t.unshift(d,d.geometry,d.material,0,0,null)):a&&a.isTexture&&(u===void 0&&(u=new P(new be(2,2),new n({name:`BackgroundMaterial`,uniforms:Ue(In.background.uniforms),vertexShader:In.background.vertexShader,fragmentShader:In.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute(`normal`),Object.defineProperty(u.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(u)),u.material.uniforms.t2D.value=a,u.material.uniforms.backgroundIntensity.value=r.backgroundIntensity,u.material.toneMapped=G.getTransfer(a.colorSpace)!==Se,a.matrixAutoUpdate===!0&&a.updateMatrix(),u.material.uniforms.uvTransform.value.copy(a.matrix),(f!==a||p!==a.version||m!==e.toneMapping)&&(u.material.needsUpdate=!0,f=a,p=a.version,m=e.toneMapping),u.layers.enableAll(),t.unshift(u,u.geometry,u.material,0,0,null))}function v(t,n){t.getRGB(Ln,ie(e)),r.buffers.color.setClear(Ln.r,Ln.g,Ln.b,n,s)}function y(){d!==void 0&&(d.geometry.dispose(),d.material.dispose(),d=void 0),u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0)}return{getClearColor:function(){return c},setClearColor:function(e,t=1){c.set(e),l=t,v(c,l)},getClearAlpha:function(){return l},setClearAlpha:function(e){l=e,v(c,l)},render:g,addToRenderList:_,dispose:y}}function Vn(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.stride,p=s.offset;if(t.isInstancedInterleavedBuffer){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function Hn(e,t,n){let r;function i(e){r=e}function a(t,i){e.drawArrays(r,t,i),n.update(i,r,1)}function o(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}function s(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}this.setMode=i,this.render=a,this.renderInstances=o,this.renderMultiDraw=s}function Un(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(V(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.logarithmicDepthBuffer===!0,f=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`);n.reversedDepthBuffer===!0&&f===!1&&V(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:d,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function Wn(e){let t=this,n=null,r=0,i=!1,a=!1,o=new xe,s=new v,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var Gn=4,Kn=6,qn=20,Jn=256,Yn=new ct,Xn=new O,Zn=null,Qn=0,$n=0,er=!1,tr=new u,nr=new u,rr=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=tr}=i;Zn=this._renderer.getRenderTarget(),Qn=this._renderer.getActiveCubeFace(),$n=this._renderer.getActiveMipmapLevel(),er=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,r,s,o),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ur(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=lr(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=2**this._lodMax}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(Zn,Qn,$n),this._renderer.xr.enabled=er,e.scissorTest=!1,or(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Zn=this._renderer.getRenderTarget(),Qn=this._renderer.getActiveCubeFace(),$n=this._renderer.getActiveMipmapLevel(),er=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:L,minFilter:L,generateMipmaps:!1,type:bt,format:q,colorSpace:Ve,depthBuffer:!1},r=ar(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=ar(e,t,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=ir(r)),this._blurMaterial=cr(r,e,t),this._ggxMaterial=sr(r,e,t)}return r}_compileMaterial(e){let t=new P(new S,e);this._renderer.compile(t,Yn)}_sceneToCubeUV(e,t,n,r,i){let a=new k(90,1,t,n),s=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],l=this._renderer,u=l.autoClear,d=l.toneMapping;l.getClearColor(Xn),l.toneMapping=0,l.autoClear=!1,l.state.buffers.depth.getReversed()&&(l.setRenderTarget(r),l.clearDepth(),l.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new P(new o,new ce({name:`PMREM.Background`,side:1,depthWrite:!1,depthTest:!1})));let f=this._backgroundBox,p=f.material,m=!1,h=e.background;h?h.isColor&&(p.color.copy(h),e.background=null,m=!0):(p.color.copy(Xn),m=!0);for(let t=0;t<6;t++){let n=t%3;n===0?(a.up.set(0,s[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x+c[t],i.y,i.z)):n===1?(a.up.set(0,0,s[t]),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y+c[t],i.z)):(a.up.set(0,s[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y,i.z+c[t]));let o=this._cubeSize;or(r,n*o,t>2?o:0,o,o),l.setRenderTarget(r),m&&l.render(f,a),l.render(e,a)}l.toneMapping=d,l.autoClear=u,e.background=h}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===301||e.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=ur()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=lr());let i=r?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=i;let o=i.uniforms;o.envMap.value=e;let s=this._cubeSize;or(t,0,0,3*s,2*s),n.setRenderTarget(t),n.render(a,Yn)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodMeshes.length;for(let t=1;t<r;t++)this._applyGGXFilter(e,t-1,t);t.autoClear=n}_applyGGXFilter(e,t,n){let r=this._renderer,i=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;let s=a.uniforms,c=n/(this._lodMeshes.length-1),l=t/(this._lodMeshes.length-1),u=Math.sqrt(c*c-l*l)*(c*1.25),{_lodMax:d}=this,f=this._sizeLods[n],p=3*f*(n>d-Gn?n-d+Gn:0),m=4*(this._cubeSize-f);s.envMap.value=e.texture,s.roughness.value=u,s.mipInt.value=d-t,or(i,p,m,3*f,2*f),r.setRenderTarget(i),r.render(o,Yn),s.envMap.value=i.texture,s.roughness.value=0,s.mipInt.value=d-n,or(e,p,m,3*f,2*f),r.setRenderTarget(e),r.render(o,Yn)}_blur(e,t,n,r){let i=this._pingPongRenderTarget,a=Math.min(r,Math.PI)/Math.SQRT2;this._blurPass(e,i,t,n,a),this._blurPass(i,e,n,n,a)}_blurPass(e,t,n,r,i){let a=this._renderer,o=this._blurMaterial,s=this._lodMeshes[r];s.material=o;let c=o.uniforms;c.envMap.value=e.texture,c.sigma.value=i,c.mipInt.value=this._lodMax-n;let l=this._sizeLods[r];or(t,3*l*(r>this._lodMax-Gn?r-this._lodMax+Gn:0),4*(this._cubeSize-l),3*l,2*l),a.setRenderTarget(t),a.render(s,Yn)}};function ir(e){let t=[],n=[],r=e,i=e-Gn+1+Kn;for(let e=0;e<i;e++){let e=2**r;t.push(e);let i=1/(e-2),a=-i,o=1+i,s=[a,a,o,a,o,o,a,a,o,o,a,o],c=new Float32Array(108),l=new Float32Array(108);for(let e=0;e<6;e++){let t=e%3*2/3-1,n=e>2?0:-1,r=[t,n,0,t+2/3,n,0,t+2/3,n+1,0,t,n,0,t+2/3,n+1,0,t,n+1,0];c.set(r,18*e);for(let t=0;t<6;t++){let n=s[t*2]*2-1,r=s[t*2+1]*2-1;e===0?nr.set(1,r,n):e===1?nr.set(-n,1,-r):e===2?nr.set(-n,r,1):e===3?nr.set(-1,r,-n):e===4?nr.set(-n,-1,r):nr.set(n,r,-1),nr.toArray(l,(e*6+t)*3)}}let u=new S;u.setAttribute(`position`,new U(c,3)),u.setAttribute(`outputDirection`,new U(l,3)),n.push(new P(u,null)),r>Gn&&r--}return{lodMeshes:n,sizeLods:t}}function ar(e,t,n){let r=new h(e,t,n);return r.texture.mapping=306,r.texture.name=`PMREM.cubeUv`,r.scissorTest=!0,r}function or(e,t,n,r,i){e.viewport.set(t,n,r,i),e.scissor.set(t,n,r,i)}function sr(e,t,r){return new n({name:`PMREMGGXConvolution`,defines:{GGX_SAMPLES:Jn,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/r,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:dr(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function cr(e,t,r){return new n({name:`SphericalGaussianBlur`,defines:{SAMPLES:qn,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/r,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:dr(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float sigma;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359
			#define GOLDEN_ANGLE 2.39996322973

			void main() {

				if ( sigma == 0.0 ) {

					gl_FragColor = vec4( bilinearCubeUV( envMap, vOutputDirection, mipInt ), 1.0 );
					return;

				}

				vec3 outputDirection = normalize( vOutputDirection );

				vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, outputDirection ) );
				vec3 bitangent = cross( outputDirection, tangent );

				// Truncate the kernel at three standard deviations or at the antipode.
				float thetaMax = min( 3.0 * sigma, PI );
				float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

				vec3 accumColor = vec3( 0.0 );
				float accumWeight = 0.0;

				for ( int i = 0; i < SAMPLES; i ++ ) {

					// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
					float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
					float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
					float phi = float( i ) * GOLDEN_ANGLE;

					vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
					vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

					// Correct the planar sample density to solid angle.
					float weight = sin( theta ) / theta;

					accumColor += weight * bilinearCubeUV( envMap, sampleDirection, mipInt );
					accumWeight += weight;

				}

				gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function lr(){return new n({name:`EquirectangularToCubeUV`,uniforms:{envMap:{value:null}},vertexShader:dr(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function ur(){return new n({name:`CubemapToCubeUV`,uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:dr(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function dr(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}var fr=class extends h{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new je(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let r={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new o(5,5,5),a=new n({name:`CubemapFromEquirect`,uniforms:Ue(r.uniforms),vertexShader:r.vertexShader,fragmentShader:r.fragmentShader,side:1,blending:0});a.uniforms.tEquirect.value=t;let s=new P(i,a),c=t.minFilter;return t.minFilter===1008&&(t.minFilter=L),new ae(1,10,this).update(e,s),t.minFilter=c,s.geometry.dispose(),s.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}};function pr(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n)){let e=t.get(n).texture;return s(e,n.mapping)}{let r=n.image;if(r&&r.height>0){let i=new fr(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new rr(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new rr(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function mr(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&kt(`WebGLRenderer: `+e+` extension not supported.`),t}}}function hr(e,t,n,r){let i={},a=new WeakMap;function o(e){let s=e.target;s.index!==null&&t.remove(s.index);for(let e in s.attributes)t.remove(s.attributes[e]);s.removeEventListener(`dispose`,o),delete i[s.id];let c=a.get(s);c&&(t.remove(c),a.delete(s)),r.releaseStatesOfGeometry(s),s.isInstancedBufferGeometry===!0&&delete s._maxInstanceCount,n.memory.geometries--}function s(e,t){return i[t.id]===!0||(t.addEventListener(`dispose`,o),i[t.id]=!0,n.memory.geometries++),t}function c(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function l(e){let n=[],r=e.index,i=e.attributes.position,o=0;if(i===void 0)return;if(r!==null){let e=r.array;o=r.version;for(let t=0,r=e.length;t<r;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];n.push(r,i,i,a,a,r)}}else{let e=i.array;o=i.version;for(let t=0,r=e.length/3-1;t<r;t+=3){let e=t+0,r=t+1,i=t+2;n.push(e,r,r,i,i,e)}}let s=new(i.count>=65535?Me:X)(n,1);s.version=o;let c=a.get(e);c&&t.remove(c),a.set(e,s)}function u(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)}return{get:s,update:c,getWireframeAttribute:u}}function gr(e,t,n){let r;function i(e){r=e}let a,o;function s(e){a=e.type,o=e.bytesPerElement}function c(t,i){e.drawElements(r,i,a,t*o),n.update(i,r,1)}function l(t,i,s){s!==0&&(e.drawElementsInstanced(r,i,a,t*o,s),n.update(i,r,s))}function u(e,i,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,i,0,a,e,0,o);let s=0;for(let e=0;e<o;e++)s+=i[e];n.update(s,r,1)}this.setMode=i,this.setIndex=s,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function _r(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:te(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function vr(e,t,n){let r=new WeakMap,i=new St;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new dt(h,p,m,u);g.type=ot,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new le(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function yr(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var br={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function xr(e,t,n,r,i,a){let o=new h(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=new S;l.setAttribute(`position`,new Ne([-1,3,0,-1,-1,0,3,-1,0],3)),l.setAttribute(`uv`,new Ne([0,2,0,0,2,0],2));let u=new B({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new P(l,u),f=new ct(-1,1,1,-1,0,1),p=null,m=null,g=!1,_,v=null,y=[],b=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new h(t,n,{type:bt,depthBuffer:!1,stencilBuffer:!1}),c=new h(t,n,{type:bt,depthBuffer:!1,stencilBuffer:!1}));for(let e=0;e<y.length;e++){let r=y[e];r.setSize&&r.setSize(t,n)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<y.length;i++){let a=y[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(p!==e.outputColorSpace||m!==e.toneMapping){p=e.outputColorSpace,m=e.toneMapping,u.defines={},G.getTransfer(p)===`srgb`&&(u.defines.SRGB_TRANSFER=``);let t=br[m];t&&(u.defines[t]=``),u.needsUpdate=!0}u.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(v),e.render(d,f),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l.dispose(),u.dispose()}}var Sr=new ke,Cr=new pt(1,1),wr=new dt,Tr=new $e,Er=new je,Dr=[],Or=[],kr=new Float32Array(16),Ar=new Float32Array(9),jr=new Float32Array(4);function Mr(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=Dr[i];if(a===void 0&&(a=new Float32Array(i),Dr[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function Nr(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function Pr(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function Fr(e,t){let n=Or[t];n===void 0&&(n=new Int32Array(t),Or[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function Ir(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function Lr(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Nr(n,t))return;e.uniform2fv(this.addr,t),Pr(n,t)}}function Rr(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(Nr(n,t))return;e.uniform3fv(this.addr,t),Pr(n,t)}}function zr(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Nr(n,t))return;e.uniform4fv(this.addr,t),Pr(n,t)}}function Br(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Nr(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),Pr(n,t)}else{if(Nr(n,r))return;jr.set(r),e.uniformMatrix2fv(this.addr,!1,jr),Pr(n,r)}}function Vr(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Nr(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),Pr(n,t)}else{if(Nr(n,r))return;Ar.set(r),e.uniformMatrix3fv(this.addr,!1,Ar),Pr(n,r)}}function Hr(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Nr(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),Pr(n,t)}else{if(Nr(n,r))return;kr.set(r),e.uniformMatrix4fv(this.addr,!1,kr),Pr(n,r)}}function Ur(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function Wr(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Nr(n,t))return;e.uniform2iv(this.addr,t),Pr(n,t)}}function Gr(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Nr(n,t))return;e.uniform3iv(this.addr,t),Pr(n,t)}}function Kr(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Nr(n,t))return;e.uniform4iv(this.addr,t),Pr(n,t)}}function qr(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function Jr(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Nr(n,t))return;e.uniform2uiv(this.addr,t),Pr(n,t)}}function Yr(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Nr(n,t))return;e.uniform3uiv(this.addr,t),Pr(n,t)}}function Xr(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Nr(n,t))return;e.uniform4uiv(this.addr,t),Pr(n,t)}}function Zr(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;this.type===e.SAMPLER_2D_SHADOW?(Cr.compareFunction=n.isReversedDepthBuffer()?518:515,a=Cr):a=Sr,n.setTexture2D(t||a,i)}function Qr(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||Tr,i)}function $r(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTextureCube(t||Er,i)}function ei(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||wr,i)}function ti(e){switch(e){case 5126:return Ir;case 35664:return Lr;case 35665:return Rr;case 35666:return zr;case 35674:return Br;case 35675:return Vr;case 35676:return Hr;case 5124:case 35670:return Ur;case 35667:case 35671:return Wr;case 35668:case 35672:return Gr;case 35669:case 35673:return Kr;case 5125:return qr;case 36294:return Jr;case 36295:return Yr;case 36296:return Xr;case 35678:case 36198:case 36298:case 36306:case 35682:return Zr;case 35679:case 36299:case 36307:return Qr;case 35680:case 36300:case 36308:case 36293:return $r;case 36289:case 36303:case 36311:case 36292:return ei}}function ni(e,t){e.uniform1fv(this.addr,t)}function ri(e,t){let n=Mr(t,this.size,2);e.uniform2fv(this.addr,n)}function ii(e,t){let n=Mr(t,this.size,3);e.uniform3fv(this.addr,n)}function ai(e,t){let n=Mr(t,this.size,4);e.uniform4fv(this.addr,n)}function oi(e,t){let n=Mr(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function si(e,t){let n=Mr(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function ci(e,t){let n=Mr(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function li(e,t){e.uniform1iv(this.addr,t)}function ui(e,t){e.uniform2iv(this.addr,t)}function di(e,t){e.uniform3iv(this.addr,t)}function fi(e,t){e.uniform4iv(this.addr,t)}function pi(e,t){e.uniform1uiv(this.addr,t)}function mi(e,t){e.uniform2uiv(this.addr,t)}function hi(e,t){e.uniform3uiv(this.addr,t)}function gi(e,t){e.uniform4uiv(this.addr,t)}function _i(e,t,n){let r=this.cache,i=t.length,a=Fr(n,i);Nr(r,a)||(e.uniform1iv(this.addr,a),Pr(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?Cr:Sr;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function vi(e,t,n){let r=this.cache,i=t.length,a=Fr(n,i);Nr(r,a)||(e.uniform1iv(this.addr,a),Pr(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||Tr,a[e])}function yi(e,t,n){let r=this.cache,i=t.length,a=Fr(n,i);Nr(r,a)||(e.uniform1iv(this.addr,a),Pr(r,a));for(let e=0;e!==i;++e)n.setTextureCube(t[e]||Er,a[e])}function bi(e,t,n){let r=this.cache,i=t.length,a=Fr(n,i);Nr(r,a)||(e.uniform1iv(this.addr,a),Pr(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||wr,a[e])}function xi(e){switch(e){case 5126:return ni;case 35664:return ri;case 35665:return ii;case 35666:return ai;case 35674:return oi;case 35675:return si;case 35676:return ci;case 5124:case 35670:return li;case 35667:case 35671:return ui;case 35668:case 35672:return di;case 35669:case 35673:return fi;case 5125:return pi;case 36294:return mi;case 36295:return hi;case 36296:return gi;case 35678:case 36198:case 36298:case 36306:case 35682:return _i;case 35679:case 36299:case 36307:return vi;case 35680:case 36300:case 36308:case 36293:return yi;case 36289:case 36303:case 36311:case 36292:return bi}}var Si=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=ti(t.type)}},Ci=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=xi(t.type)}},wi=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},Ti=/(\w+)(\])?(\[|\.)?/g;function Ei(e,t){e.seq.push(t),e.map[t.id]=t}function Di(e,t,n){let r=e.name,i=r.length;for(Ti.lastIndex=0;;){let a=Ti.exec(r),o=Ti.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){Ei(n,l===void 0?new Si(s,e,t):new Ci(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new wi(s),Ei(n,e)),n=e}}}var Oi=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);Di(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function ki(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var Ai=37297,ji=0;function Mi(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var Ni=new v;function Pi(e){G._getMatrix(Ni,G.workingColorSpace,e);let t=`mat3( ${Ni.elements.map(e=>e.toFixed(4))} )`;switch(G.getTransfer(e)){case F:return[t,`LinearTransferOETF`];case Se:return[t,`sRGBTransferOETF`];default:return V(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function Fi(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+Mi(e.getShaderSource(t),r)}return i}function Ii(e,t){let n=Pi(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,`}`].join(`
`)}var Li={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function Ri(e,t){let n=Li[t];return n===void 0?(V(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var zi=new u;function Bi(){return G.getLuminanceCoefficients(zi),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${zi.x.toFixed(4)}, ${zi.y.toFixed(4)}, ${zi.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function Vi(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(Wi).join(`
`)}function Hi(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function Ui(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function Wi(e){return e!==``}function Gi(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Ki(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var qi=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ji(e){return e.replace(qi,Xi)}var Yi=new Map;function Xi(e,t){let n=Q[t];if(n===void 0){let e=Yi.get(t);if(e!==void 0)n=Q[e],V(`WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.`,t,e);else throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`)}return Ji(n)}var Zi=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Qi(e){return e.replace(Zi,$i)}function $i(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function ea(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var ta={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function na(e){return ta[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var ra={301:`ENVMAP_TYPE_CUBE`,302:`ENVMAP_TYPE_CUBE`,306:`ENVMAP_TYPE_CUBE_UV`};function ia(e){return e.envMap===!1?`ENVMAP_TYPE_CUBE`:ra[e.envMapMode]||`ENVMAP_TYPE_CUBE`}var aa={302:`ENVMAP_MODE_REFRACTION`};function oa(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:aa[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var sa={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function ca(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:sa[e.combine]||`ENVMAP_BLENDING_NONE`}function la(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let n=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(2**n,112)),texelHeight:r,maxMip:n}}function ua(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=na(n),l=ia(n),u=oa(n),d=ca(n),f=la(n),p=Vi(n),m=Hi(a),h=i.createProgram(),g,_,v=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(Wi).join(`
`),g.length>0&&(g+=`
`),_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(Wi).join(`
`),_.length>0&&(_+=`
`)):(g=[ea(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(Wi).join(`
`),_=[ea(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,f?`#define CUBEUV_TEXEL_WIDTH `+f.texelWidth:``,f?`#define CUBEUV_TEXEL_HEIGHT `+f.texelHeight:``,f?`#define CUBEUV_MAX_MIP `+f.maxMip+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.numLightProbeGrids>0?`#define USE_LIGHT_PROBES_GRID`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:Q.tonemapping_pars_fragment,n.toneMapping===0?``:Ri(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,Q.colorspace_pars_fragment,Ii(`linearToOutputTexel`,n.outputColorSpace),Bi(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(Wi).join(`
`)),o=Ji(o),o=Gi(o,n),o=Ki(o,n),s=Ji(s),s=Gi(s,n),s=Ki(s,n),o=Qi(o),s=Qi(s),n.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[p,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+g,_=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+_);let y=v+g+o,b=v+_+s,x=ki(i,i.VERTEX_SHADER,y),S=ki(i,i.FRAGMENT_SHADER,b);i.attachShader(h,x),i.attachShader(h,S),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(h,0,`position`):i.bindAttribLocation(h,0,n.index0AttributeName),i.linkProgram(h);function C(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(h)||``,r=i.getShaderInfoLog(x)||``,a=i.getShaderInfoLog(S)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(h,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,h,x,S);else{let e=Fi(i,x,`vertex`),n=Fi(i,S,`fragment`);te(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(h,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):V(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:g},fragmentShader:{log:c,prefix:_}})}i.deleteShader(x),i.deleteShader(S),w=new Oi(i,h),T=Ui(i,h)}let w;this.getUniforms=function(){return w===void 0&&C(this),w};let T;this.getAttributes=function(){return T===void 0&&C(this),T};let E=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=i.getProgramParameter(h,Ai)),E},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(h),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=ji++,this.cacheKey=t,this.usedTimes=1,this.program=h,this.vertexShader=x,this.fragmentShader=S,this}var da=0,fa=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new pa(e),t.set(e,n)),n}},pa=class{constructor(e){this.id=da++,this.code=e,this.usedTimes=0}};function ma(e){return e===1030||e===37490||e===36285}function ha(e,t,n,r,i,a){let o=new Ct,s=new fa,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f=r.precision,p={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function m(e){return c.add(e),e===0?`uv`:`uv${e}`}function h(i,o,l,u,h,g){let _=u.fog,v=h.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=x&&x.mapping===306?x.image.height:null,C=p[i.type];i.precision!==null&&(f=r.getMaxPrecision(i.precision),f!==i.precision&&V(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,f,`instead.`));let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0;v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3);let D,O,k,A;if(C){let e=In[C];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),M=e.state.buffers.depth.getReversed(),N=h.isInstancedMesh===!0,ee=h.isBatchedMesh===!0,P=!!i.map,te=!!i.matcap,F=!!x,ne=!!i.aoMap,I=!!i.lightMap,re=!!i.bumpMap&&i.wireframe===!1,L=!!i.normalMap,ie=!!i.displacementMap,R=!!i.emissiveMap,ae=!!i.metalnessMap,oe=!!i.roughnessMap,z=i.anisotropy>0,se=i.clearcoat>0,B=i.dispersion>0,ce=i.retroreflectivity>0,le=i.iridescence>0,ue=i.sheen>0,de=i.transmission>0,H=z&&!!i.anisotropyMap,fe=se&&!!i.clearcoatMap,pe=se&&!!i.clearcoatNormalMap,U=se&&!!i.clearcoatRoughnessMap,W=le&&!!i.iridescenceMap,me=le&&!!i.iridescenceThicknessMap,he=ue&&!!i.sheenColorMap,ge=ue&&!!i.sheenRoughnessMap,_e=!!i.specularMap,ve=!!i.specularColorMap,ye=!!i.specularIntensityMap,be=de&&!!i.transmissionMap,xe=de&&!!i.thicknessMap,Se=!!i.gradientMap,Ce=!!i.alphaMap,K=i.alphaTest>0,we=!!i.alphaHash,q=!!i.extensions,Te=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(Te=e.toneMapping);let Ee={shaderID:C,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:f,batching:ee,batchingColor:ee&&h._colorsTexture!==null,instancing:N,instancingColor:N&&h.instanceColor!==null,instancingMorph:N&&h.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:G.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:P,matcap:te,envMap:F,envMapMode:F&&x.mapping,envMapCubeUVHeight:S,aoMap:ne,lightMap:I,bumpMap:re,normalMap:L,displacementMap:ie,emissiveMap:R,normalMapObjectSpace:L&&i.normalMapType===1,normalMapTangentSpace:L&&i.normalMapType===0,packedNormalMap:L&&i.normalMapType===0&&ma(i.normalMap.format),metalnessMap:ae,roughnessMap:oe,anisotropy:z,anisotropyMap:H,clearcoat:se,clearcoatMap:fe,clearcoatNormalMap:pe,clearcoatRoughnessMap:U,dispersion:B,retroreflection:ce,iridescence:le,iridescenceMap:W,iridescenceThicknessMap:me,sheen:ue,sheenColorMap:he,sheenRoughnessMap:ge,specularMap:_e,specularColorMap:ve,specularIntensityMap:ye,transmission:de,transmissionMap:be,thicknessMap:xe,gradientMap:Se,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Ce,alphaTest:K,alphaHash:we,combine:i.combine,mapUv:P&&m(i.map.channel),aoMapUv:ne&&m(i.aoMap.channel),lightMapUv:I&&m(i.lightMap.channel),bumpMapUv:re&&m(i.bumpMap.channel),normalMapUv:L&&m(i.normalMap.channel),displacementMapUv:ie&&m(i.displacementMap.channel),emissiveMapUv:R&&m(i.emissiveMap.channel),metalnessMapUv:ae&&m(i.metalnessMap.channel),roughnessMapUv:oe&&m(i.roughnessMap.channel),anisotropyMapUv:H&&m(i.anisotropyMap.channel),clearcoatMapUv:fe&&m(i.clearcoatMap.channel),clearcoatNormalMapUv:pe&&m(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:U&&m(i.clearcoatRoughnessMap.channel),iridescenceMapUv:W&&m(i.iridescenceMap.channel),iridescenceThicknessMapUv:me&&m(i.iridescenceThicknessMap.channel),sheenColorMapUv:he&&m(i.sheenColorMap.channel),sheenRoughnessMapUv:ge&&m(i.sheenRoughnessMap.channel),specularMapUv:_e&&m(i.specularMap.channel),specularColorMapUv:ve&&m(i.specularColorMap.channel),specularIntensityMapUv:ye&&m(i.specularIntensityMap.channel),transmissionMapUv:be&&m(i.transmissionMap.channel),thicknessMapUv:xe&&m(i.thicknessMap.channel),alphaMapUv:Ce&&m(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(L||z),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:h.isPoints===!0&&!!v.attributes.uv&&(P||Ce),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&L===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:M,skinning:h.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:g.length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Te,decodeVideoTexture:P&&i.map.isVideoTexture===!0&&G.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:R&&i.emissiveMap.isVideoTexture===!0&&G.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:q&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(q&&i.extensions.multiDraw===!0||ee)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Ee.vertexUv1s=c.has(1),Ee.vertexUv2s=c.has(2),Ee.vertexUv3s=c.has(3),c.clear(),Ee}function g(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(_(n,t),v(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function _(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapCubeUVHeight),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.morphAttributeCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function v(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function y(e){let t=p[e.type],n;if(t){let e=In[t];n=at.clone(e.uniforms)}else n=e.uniforms;return n}function b(t,n){let r=u.get(n);return r===void 0?(r=new ua(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function x(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function S(e){s.remove(e)}function C(){s.dispose()}return{getParameters:h,getProgramCacheKey:g,getUniforms:y,acquireProgram:b,releaseProgram:x,releaseShaderCache:S,programs:l,dispose:C}}function ga(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function _a(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function va(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function ya(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||_a),r.length>1&&r.sort(t||va),i.length>1&&i.sort(t||va)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function ba(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new ya,e.set(t,[i])):n>=r.length?(i=new ya,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function xa(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new u,color:new O};break;case`SpotLight`:n={position:new u,direction:new u,color:new O,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new u,color:new O,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new u,skyColor:new O,groundColor:new O};break;case`RectAreaLight`:n={color:new O,position:new u,halfWidth:new u,halfHeight:new u}}return e[t.id]=n,n}}}function Sa(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new le};break;case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new le};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new le,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var Ca=0;function wa(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function Ta(e){let t=new xa,n=Sa(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new u);let i=new u,a=new D,o=new D;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(wa);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=$.LTC_FLOAT_1,r.rectAreaLTC2=$.LTC_FLOAT_2):(r.rectAreaLTC1=$.LTC_HALF_1,r.rectAreaLTC2=$.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=Ca++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function Ea(e){let t=new Ta(e),n=[],r=[],i=[];function a(e){d.camera=e,n.length=0,r.length=0,i.length=0}function o(e){n.push(e)}function s(e){r.push(e)}function c(e){i.push(e)}function l(){t.setup(n)}function u(e){t.setupView(n,e)}let d={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:d,setupLights:l,setupLightsView:u,pushLight:o,pushShadow:s,pushLightProbeGrid:c}}function Da(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new Ea(e),t.set(n,[a])):r>=i.length?(a=new Ea(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var Oa=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ka=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Aa=[new u(1,0,0),new u(-1,0,0),new u(0,1,0),new u(0,-1,0),new u(0,0,1),new u(0,0,-1)],ja=[new u(0,-1,0),new u(0,-1,0),new u(0,0,1),new u(0,0,-1),new u(0,-1,0),new u(0,-1,0)],Ma=new D,Na=new u,Pa=new u;function Fa(e,r,i){let a=new Ie,o=new le,s=new le,l=new St,u=new At,d=new c,f={},p=i.maxTextureSize,m={0:1,1:0,2:2},g=new n({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new le},radius:{value:4}},vertexShader:Oa,fragmentShader:ka}),_=g.clone();_.defines.HORIZONTAL_PASS=1;let v=new S;v.setAttribute(`position`,new U(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new P(v,g),b=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let x=this.type;this.render=function(n,r,i){if(b.enabled===!1||b.autoUpdate===!1&&b.needsUpdate===!1||n.length===0)return;this.type===2&&(V(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),u=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let m=x!==this.type;m&&r.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,u=n.length;c<u;c++){let u=n[c],d=u.shadow;if(d===void 0){V(`WebGLShadowMap:`,u,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;o.copy(d.mapSize);let g=d.getFrameExtents();o.multiply(g),s.copy(d.mapSize),(o.x>p||o.y>p)&&(o.x>p&&(s.x=Math.floor(p/g.x),o.x=s.x*g.x,d.mapSize.x=s.x),o.y>p&&(s.y=Math.floor(p/g.y),o.y=s.y*g.y,d.mapSize.y=s.y));let _=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=_,d.map===null||m===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(u.isPointLight){V(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new h(o.x,o.y,{format:T,type:bt,minFilter:L,magFilter:L,generateMipmaps:!1}),d.map.texture.name=u.name+`.shadowMap`,d.map.depthTexture=new pt(o.x,o.y,ot),d.map.depthTexture.name=u.name+`.shadowMapDepth`,d.map.depthTexture.format=Ee,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=pe,d.map.depthTexture.magFilter=pe}else u.isPointLight?(d.map=new fr(o.x),d.map.depthTexture=new t(o.x,yt)):(d.map=new h(o.x,o.y),d.map.depthTexture=new pt(o.x,o.y,yt)),d.map.depthTexture.name=u.name+`.shadowMap`,d.map.depthTexture.format=Ee,this.type===1?(d.map.depthTexture.compareFunction=_?518:515,d.map.depthTexture.minFilter=L,d.map.depthTexture.magFilter=L):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=pe,d.map.depthTexture.magFilter=pe);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==o.x||d.map.height!==o.y)&&d.map.setSize(o.x,o.y);let v=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();u.isPointLight!==!0&&d.updateMatrices(u,i);for(let t=0;t<v;t++){let n=d.getCamera(t);if(u.isPointLight){let e=d.camera,n=d.matrix,r=u.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),Na.setFromMatrixPosition(u.matrixWorld),e.position.copy(Na),Pa.copy(e.position),Pa.add(Aa[t]),e.up.copy(ja[t]),e.lookAt(Pa),e.updateMatrixWorld(),n.makeTranslation(-Na.x,-Na.y,-Na.z),Ma.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(Ma,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);l.set(s.x*n.x,s.y*n.y,s.x*n.z,s.y*n.w),f.viewport(l)}a=d.getFrustum(t),E(r,i,n,u,this.type)}d.isPointLightShadow!==!0&&this.type===3&&C(d,i),d.needsUpdate=!1}x=this.type,b.needsUpdate=!1,e.setRenderTarget(c,u,d)};function C(t,n){let i=r.update(y);g.defines.VSM_SAMPLES!==t.blurSamples&&(g.defines.VSM_SAMPLES=t.blurSamples,_.defines.VSM_SAMPLES=t.blurSamples,g.needsUpdate=!0,_.needsUpdate=!0),t.mapPass===null?t.mapPass=new h(o.x,o.y,{format:T,type:bt}):(t.mapPass.width!==t.map.width||t.mapPass.height!==t.map.height)&&t.mapPass.setSize(t.map.width,t.map.height),g.uniforms.shadow_pass.value=t.map.depthTexture,g.uniforms.resolution.value.set(t.map.width,t.map.height),g.uniforms.radius.value=t.radius,e.setRenderTarget(t.mapPass),e.clear(),e.renderBufferDirect(n,null,i,g,y,null),_.uniforms.shadow_pass.value=t.mapPass.texture,_.uniforms.resolution.value.set(t.map.width,t.map.height),_.uniforms.radius.value=t.radius,e.setRenderTarget(t.map),e.clear(),e.renderBufferDirect(n,null,i,_,y,null)}function w(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?d:u,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=f[e];r===void 0&&(r={},f[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,D)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?m[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function E(t,n,i,o,s){if(t.visible===!1)return;if(t.layers.test(n.layers)&&(t.isMesh||t.isLine||t.isPoints)&&(t.castShadow||t.receiveShadow&&s===3)&&(!t.frustumCulled||t.intersectsFrustum(a))){t.modelViewMatrix.multiplyMatrices(i.matrixWorldInverse,t.matrixWorld);let a=r.update(t),c=t.material;if(Array.isArray(c)){let r=a.groups;for(let l=0,u=r.length;l<u;l++){let u=r[l],d=c[u.materialIndex];if(d&&d.visible){let r=w(t,d,o,s);t.onBeforeShadow(e,t,n,i,a,r,u),e.renderBufferDirect(i,null,a,r,t,u),t.onAfterShadow(e,t,n,i,a,r,u)}}}else if(c.visible){let r=w(t,c,o,s);t.onBeforeShadow(e,t,n,i,a,r,null),e.renderBufferDirect(i,null,a,r,t,null),t.onAfterShadow(e,t,n,i,a,r,null)}}let c=t.children;for(let e=0,t=c.length;e<t;e++)E(c[e],n,i,o,s)}function D(e){e.target.removeEventListener(`dispose`,D);for(let t in f){let n=f[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function Ia(e,t){function n(){let t=!1,n=new St,r=null,i=new St(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?z(e.DEPTH_TEST):se(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=ge[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?z(e.STENCIL_TEST):se(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c=new WeakMap,l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new O(0,0,0),T=0,E=!1,D=null,k=null,A=null,j=null,M=null,N=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),ee=!1,P=0,F=e.getParameter(e.VERSION);F.indexOf(`WebGL`)===-1?F.indexOf(`OpenGL ES`)!==-1&&(P=parseFloat(/^OpenGL ES (\d)/.exec(F)[1]),ee=P>=2):(P=parseFloat(/^WebGL (\d)/.exec(F)[1]),ee=P>=1);let ne=null,I={},re=e.getParameter(e.SCISSOR_BOX),L=e.getParameter(e.VIEWPORT),ie=new St().fromArray(re),R=new St().fromArray(L);function ae(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let oe={};oe[e.TEXTURE_2D]=ae(e.TEXTURE_2D,e.TEXTURE_2D,1),oe[e.TEXTURE_CUBE_MAP]=ae(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),oe[e.TEXTURE_2D_ARRAY]=ae(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),oe[e.TEXTURE_3D]=ae(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),z(e.DEPTH_TEST),o.setFunc(3),fe(!1),pe(1),z(e.CULL_FACE),de(0);function z(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function se(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function B(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function V(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function ce(t){return h!==t&&(e.useProgram(t),h=t,!0)}let le={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};le[103]=e.MIN,le[104]=e.MAX;let ue={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function de(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(se(e.BLEND),g=!1);else if(g===!1&&(z(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:te(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:te(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:te(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:te(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a||=n,o||=r,s||=i,(n!==v||a!==x)&&(e.blendEquationSeparate(le[n],le[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(ue[r],ue[i],ue[o],ue[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function H(t,n){t.side===2?se(e.CULL_FACE):z(e.CULL_FACE);let r=t.side===1;n&&(r=!r),fe(r),t.blending===1&&t.transparent===!1?de(0):de(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),W(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?z(e.SAMPLE_ALPHA_TO_COVERAGE):se(e.SAMPLE_ALPHA_TO_COVERAGE)}function fe(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function pe(t){t===0?se(e.CULL_FACE):(z(e.CULL_FACE),t!==k&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),k=t}function U(t){t!==A&&(ee&&e.lineWidth(t),A=t)}function W(t,n,r){t?(z(e.POLYGON_OFFSET_FILL),(j!==n||M!==r)&&(j=n,M=r,o.getReversed()&&(n=-n),e.polygonOffset(n,r))):se(e.POLYGON_OFFSET_FILL)}function me(t){t?z(e.SCISSOR_TEST):se(e.SCISSOR_TEST)}function he(t){t===void 0&&(t=e.TEXTURE0+N-1),ne!==t&&(e.activeTexture(t),ne=t)}function _e(t,n,r){r===void 0&&(r=ne===null?e.TEXTURE0+N-1:ne);let i=I[r];i===void 0&&(i={type:void 0,texture:void 0},I[r]=i),(i.type!==t||i.texture!==n)&&(ne!==r&&(e.activeTexture(r),ne=r),e.bindTexture(t,n||oe[t]),i.type=t,i.texture=n)}function ve(){let t=I[ne];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function ye(){try{e.compressedTexImage2D(...arguments)}catch(e){te(`WebGLState:`,e)}}function be(){try{e.compressedTexImage3D(...arguments)}catch(e){te(`WebGLState:`,e)}}function G(){try{e.texSubImage2D(...arguments)}catch(e){te(`WebGLState:`,e)}}function xe(){try{e.texSubImage3D(...arguments)}catch(e){te(`WebGLState:`,e)}}function Se(){try{e.compressedTexSubImage2D(...arguments)}catch(e){te(`WebGLState:`,e)}}function Ce(){try{e.compressedTexSubImage3D(...arguments)}catch(e){te(`WebGLState:`,e)}}function K(){try{e.texStorage2D(...arguments)}catch(e){te(`WebGLState:`,e)}}function we(){try{e.texStorage3D(...arguments)}catch(e){te(`WebGLState:`,e)}}function q(){try{e.texImage2D(...arguments)}catch(e){te(`WebGLState:`,e)}}function Te(){try{e.texImage3D(...arguments)}catch(e){te(`WebGLState:`,e)}}function Ee(t){return d[t]===void 0?e.getParameter(t):d[t]}function De(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function Oe(t){ie.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ie.copy(t))}function J(t){R.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),R.copy(t))}function ke(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),r.set(t,i))}function Y(t,n){let r=l.get(n).get(t);c.get(n)!==r&&(e.uniformBlockBinding(n,r,t.__bindingPointIndex),c.set(n,r))}function X(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},ne=null,I={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new O(0,0,0),T=0,E=!1,D=null,k=null,A=null,j=null,M=null,ie.set(0,0,e.canvas.width,e.canvas.height),R.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:z,disable:se,bindFramebuffer:B,drawBuffers:V,useProgram:ce,setBlending:de,setMaterial:H,setFlipSided:fe,setCullFace:pe,setLineWidth:U,setPolygonOffset:W,setScissorTest:me,activeTexture:he,bindTexture:_e,unbindTexture:ve,compressedTexImage2D:ye,compressedTexImage3D:be,texImage2D:q,texImage3D:Te,pixelStorei:De,getParameter:Ee,updateUBOMapping:ke,uniformBlockBinding:Y,texStorage2D:K,texStorage3D:we,texSubImage2D:G,texSubImage3D:xe,compressedTexSubImage2D:Se,compressedTexSubImage3D:Ce,scissor:Oe,viewport:J,reset:X}}function La(e,t,n,r,i,o,s){let c=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,l=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),u=new le,d=new WeakMap,f=new Set,p,m=new WeakMap,h=!1;try{h=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function g(e,t){return h?new OffscreenCanvas(e,t):Be(`canvas`)}function _(e,t,n){let r=1,i=Ee(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);p===void 0&&(p=g(n,a));let o=t?g(n,a):p;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),V(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&V(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function v(e){return e.generateMipmaps}function y(t){e.generateMipmap(t)}function b(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];V(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||V(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?F:G.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,V(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function T(e,t){return v(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps!==void 0&&e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function E(e){let t=e.target;t.removeEventListener(`dispose`,E),O(t),t.isVideoTexture&&d.delete(t),t.isHTMLTexture&&f.delete(t)}function D(e){let t=e.target;t.removeEventListener(`dispose`,D),A(t)}function O(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=m.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&k(e),Object.keys(i).length===0&&m.delete(n)}r.remove(e)}function k(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=m.get(i);delete a[n.__cacheKey],s.memory.textures--}function A(t){let n=r.get(t);if(t.depthTexture&&(t.depthTexture.dispose(),r.remove(t.depthTexture)),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let i=t.textures;for(let t=0,n=i.length;t<n;t++){let n=r.get(i[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),s.memory.textures--),r.remove(i[t])}r.remove(t)}let j=0;function M(){j=0}function N(){return j}function ee(e){j=e}function P(){let e=j;return e>=i.maxTextures&&V(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),j+=1,e}function I(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function re(t,i){let a=r.get(t);if(t.isVideoTexture&&q(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)V(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)V(`WebGLRenderer: Texture marked for update but image is incomplete`);else{H(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function ie(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?H(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))}function R(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?H(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)}function ae(t,i){let a=r.get(t);t.isCubeDepthTexture!==!0&&t.version>0&&a.__version!==t.version?U(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let oe={[fe]:e.REPEAT,[st]:e.CLAMP_TO_EDGE,[w]:e.MIRRORED_REPEAT},z={[pe]:e.NEAREST,[x]:e.NEAREST_MIPMAP_NEAREST,[_e]:e.NEAREST_MIPMAP_LINEAR,[L]:e.LINEAR,[a]:e.LINEAR_MIPMAP_NEAREST,[We]:e.LINEAR_MIPMAP_LINEAR},se={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function B(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&V(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,oe[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,oe[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,oe[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,z[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,z[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,se[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function ce(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,E));let i=n.source,a=m.get(i);a===void 0&&(a={},m.set(i,a));let o=I(n);if(o!==t.__cacheKey){a[o]===void 0&&(a[o]={texture:e.createTexture(),usedTimes:0},s.memory.textures++,r=!0),a[o].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&k(n)),t.__cacheKey=o,t.__webglTexture=a[o].texture}return r}function ue(e,t,n){return Math.floor(Math.floor(e/n)/t)}function de(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=ue(n.start,r.width,4),c=ue(t.start,r.width,4);n.start<=i+1&&a===c&&ue(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function H(t,a,s){let c=e.TEXTURE_2D;(a.isDataArrayTexture||a.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),a.isData3DTexture&&(c=e.TEXTURE_3D);let l=ce(t,a),u=a.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let d=r.get(u);if(u.version!==d.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&a.image instanceof ImageBitmap)){let t=G.getPrimaries(G.workingColorSpace),r=a.colorSpace===``?null:G.getPrimaries(a.colorSpace),i=a.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,a.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,a.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,a.unpackAlignment);let t=_(a.image,!1,i.maxTextureSize);t=Te(a,t);let r=o.convert(a.format,a.colorSpace),p=o.convert(a.type),m=S(a.internalFormat,r,p,a.normalized,a.colorSpace,a.isVideoTexture);B(c,a);let h,g=a.mipmaps,b=a.isVideoTexture!==!0,x=d.__version===void 0||l===!0,w=u.dataReady,E=T(a,t);if(a.isDepthTexture)m=C(a.format===rt,a.type),x&&(b?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(a.isDataTexture){if(g.length>0){b&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],b?w&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);a.generateMipmaps=!1}else b?(x&&n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height),w&&de(a,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(a.isCompressedTexture){if(a.isCompressedArrayTexture){b&&x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,g[0].width,g[0].height,t.depth);for(let i=0,o=g.length;i<o;i++)if(h=g[i],a.format!==1023){if(r!==null){if(b){if(w){if(a.layerUpdates.size>0){let t=ne(h.width,h.height,a.format,a.type);for(let o of a.layerUpdates){let a=h.data.subarray(o*t/h.data.BYTES_PER_ELEMENT,(o+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,o,h.width,h.height,1,r,a)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else V(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else b?w&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);a.layerUpdates.size>0&&a.clearLayerUpdates()}else{b&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],a.format===1023?b?w&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?V(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):b?w&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(a.isDataArrayTexture){if(b){if(x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,t.width,t.height,t.depth),w){if(a.layerUpdates.size>0){let i=ne(t.width,t.height,a.format,a.type);for(let o of a.layerUpdates){let a=t.data.subarray(o*i/t.data.BYTES_PER_ELEMENT,(o+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,o,t.width,t.height,1,r,p,a)}a.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(a.isData3DTexture)b?(x&&n.texStorage3D(e.TEXTURE_3D,E,m,t.width,t.height,t.depth),w&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(a.isFramebufferTexture){if(x){if(b)n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<E;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(a.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),f.add(a),n.onpaint=e=>{let t=e.changedElements;for(let e of f)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(b&&x){let t=Ee(g[0]);n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height)}for(let t=0,i=g.length;t<i;t++)h=g[t],b?w&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);a.generateMipmaps=!1}else if(b){if(x){let r=Ee(t);n.texStorage2D(e.TEXTURE_2D,E,m,r.width,r.height)}w&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);v(a)&&y(c),d.__version=u.version,a.onUpdate&&a.onUpdate(a)}t.__version=a.version}function U(t,a,s){if(a.image.length!==6)return;let c=ce(t,a),l=a.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=G.getPrimaries(G.workingColorSpace),r=a.colorSpace===``?null:G.getPrimaries(a.colorSpace),d=a.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,a.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,a.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,a.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=a.isCompressedTexture||a.image[0].isCompressedTexture,p=a.image[0]&&a.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=_(a.image[e],!0,i.maxCubemapSize):m[e]=p?a.image[e].image:a.image[e],m[e]=Te(a,m[e]);let h=m[0],g=o.convert(a.format,a.colorSpace),b=o.convert(a.type),x=S(a.internalFormat,g,b,a.normalized,a.colorSpace),C=a.isVideoTexture!==!0,w=u.__version===void 0||c===!0,E=l.dataReady,D=T(a,h);B(e.TEXTURE_CUBE_MAP,a);let O;if(f){C&&w&&n.texStorage2D(e.TEXTURE_CUBE_MAP,D,x,h.width,h.height);for(let t=0;t<6;t++){O=m[t].mipmaps;for(let r=0;r<O.length;r++){let i=O[r];a.format===1023?C?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,b,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,b,i.data):g===null?V(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):C?E&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(O=a.mipmaps,C&&w){O.length>0&&D++;let t=Ee(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,D,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){C?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,b,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,b,m[t].data);for(let r=0;r<O.length;r++){let i=O[r].image[t].image;C?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,b,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,b,i.data)}}else{C?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,b,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,b,m[t]);for(let r=0;r<O.length;r++){let i=O[r];C?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,b,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,b,i.image[t])}}}v(a)&&y(e.TEXTURE_CUBE_MAP),u.__version=l.version,a.onUpdate&&a.onUpdate(a)}t.__version=a.version}function W(t,i,a,s,l,u){let d=o.convert(a.format,a.colorSpace),f=o.convert(a.type),p=S(a.internalFormat,d,f,a.normalized,a.colorSpace),m=r.get(i),h=r.get(a);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),we(i)?c.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,s,l,h.__webglTexture,0,K(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,s,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function me(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),s=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;we(n)?c.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,K(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,K(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,s,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let a=t[i],s=o.convert(a.format,a.colorSpace),l=o.convert(a.type),u=S(a.internalFormat,s,l,a.normalized,a.colorSpace);we(n)?c.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,K(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,K(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function he(t,i,a){let s=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let l=r.get(i.depthTexture);if(l.__renderTarget=i,l.__webglTexture&&i.depthTexture.image.width===i.width&&i.depthTexture.image.height===i.height||(i.depthTexture.image.width=i.width,i.depthTexture.image.height=i.height,i.depthTexture.needsUpdate=!0),s){if(l.__webglInit===void 0&&(l.__webglInit=!0,i.depthTexture.addEventListener(`dispose`,E)),l.__webglTexture===void 0){l.__webglTexture=e.createTexture(),n.bindTexture(e.TEXTURE_CUBE_MAP,l.__webglTexture),B(e.TEXTURE_CUBE_MAP,i.depthTexture);let t=o.convert(i.depthTexture.format),r=o.convert(i.depthTexture.type),a;i.depthTexture.format===1026?a=e.DEPTH_COMPONENT24:i.depthTexture.format===1027&&(a=e.DEPTH24_STENCIL8);for(let n=0;n<6;n++)e.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0,a,i.width,i.height,0,t,r,null)}}else re(i.depthTexture,0);let u=l.__webglTexture,d=K(i),f=s?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)we(i)?c.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)we(i)?c.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function ge(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)he(i.__webglFramebuffer[e],t,e);else{let e=t.texture.mipmaps;e&&e.length>0?he(i.__webglFramebuffer[0],t,0):he(i.__webglFramebuffer,t,0)}}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),me(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else{let r=t.texture.mipmaps;if(r&&r.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),me(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}}n.bindFramebuffer(e.FRAMEBUFFER,null)}function ve(t,n,i){let a=r.get(t);n!==void 0&&W(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&ge(t)}function ye(t){let i=t.texture,a=r.get(t),c=r.get(i);t.addEventListener(`dispose`,D);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,s.memory.textures++),u){a.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps&&i.mipmaps.length>0){a.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)a.__webglFramebuffer[t][n]=e.createFramebuffer()}else a.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps&&i.mipmaps.length>0){a.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)a.__webglFramebuffer[t]=e.createFramebuffer()}else a.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),s.memory.textures++)}if(t.samples>0&&we(t)===!1){a.__webglMultisampledFramebuffer=e.createFramebuffer(),a.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,a.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];a.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,a.__webglColorRenderbuffer[n]);let i=o.convert(r.format,r.colorSpace),s=o.convert(r.type),c=S(r.internalFormat,i,s,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=K(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,a.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(a.__webglDepthRenderbuffer=e.createRenderbuffer(),me(a.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),B(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps&&i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)W(a.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else W(a.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);v(i)&&y(e.TEXTURE_CUBE_MAP),n.unbindTexture()}else if(d){for(let i=0,o=l.length;i<o;i++){let o=l[i],s=r.get(o),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,s.__webglTexture),B(c,o),W(a.__webglFramebuffer,t,o,e.COLOR_ATTACHMENT0+i,c,0),v(o)&&y(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),B(r,i),i.mipmaps&&i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)W(a.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else W(a.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);v(i)&&y(r),n.unbindTexture()}t.depthBuffer&&ge(t)}function be(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(v(a)){let t=b(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),y(t),n.unbindTexture()}}}let xe=[],Se=[];function Ce(t){if(t.samples>0){if(we(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,c=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer);let f=t.texture.mipmaps;f&&f.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),l===!0&&(xe.length=0,Se.length=0,xe.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&(xe.push(c),Se.push(c),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,Se)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,xe))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&l){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}}function K(e){return Math.min(i.maxSamples,e.samples)}function we(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function q(e){let t=s.render.frame;d.get(e)!==t&&(d.set(e,t),e.update())}function Te(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(G.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&V(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):te(`WebGLTextures: Unsupported texture color space:`,n)),t}function Ee(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(u.width=e.naturalWidth||e.width,u.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(u.width=e.displayWidth,u.height=e.displayHeight):(u.width=e.width,u.height=e.height),u}this.allocateTextureUnit=P,this.resetTextureUnits=M,this.getTextureUnits=N,this.setTextureUnits=ee,this.setTexture2D=re,this.setTexture2DArray=ie,this.setTexture3D=R,this.setTextureCube=ae,this.rebindTextures=ve,this.setupRenderTarget=ye,this.updateRenderTargetMipmap=be,this.updateMultisampleRenderTarget=Ce,this.setupDepthRenderbuffer=ge,this.setupFrameBufferTexture=W,this.useMultisampledRTT=we,this.isReversedDepthBuffer=function(){return n.buffers.depth.getReversed()}}function Ra(e,t){function n(n,r=``){let i,a=G.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var za=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Ba=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Va=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Z(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,r=new n({vertexShader:za,fragmentShader:Ba,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new P(new be(20,20),r)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Ha=class extends vt{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,d=null,f=null,m=null,g=null,_=typeof XRWebGLBinding<`u`,v=new Va,y={},b=t.getContextAttributes(),x=null,S=null,C=[],w=[],T=new le,E=null,D=null,O=new k;O.viewport=new St;let A=new k;A.viewport=new St;let j=[O,A],M=new se,N=null,ee=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=C[e];return t===void 0&&(t=new p,C[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=C[e];return t===void 0&&(t=new p,C[e]=t),t.getGripSpace()},this.getHand=function(e){let t=C[e];return t===void 0&&(t=new p,C[e]=t),t.getHandSpace()};function P(e){let t=w.indexOf(e.inputSource);if(t===-1)return;let n=C[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function te(){r.removeEventListener(`select`,P),r.removeEventListener(`selectstart`,P),r.removeEventListener(`selectend`,P),r.removeEventListener(`squeeze`,P),r.removeEventListener(`squeezestart`,P),r.removeEventListener(`squeezeend`,P),r.removeEventListener(`end`,te),r.removeEventListener(`inputsourceschange`,F);for(let e=0;e<C.length;e++){let t=w[e];t!==null&&(w[e]=null,C[e].disconnect(t))}N=null,ee=null,v.reset();for(let e in y)delete y[e];if(e.setRenderTarget(x),m=null,f=null,d=null,r=null,S=null,oe.stop(),n.isPresenting=!1,e.setPixelRatio(E),e.setSize(T.width,T.height,!1),D!==null){let e=D.camera;e.fov=D.fov,e.zoom=D.zoom,e.updateProjectionMatrix(),D=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&V(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&V(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return f===null?m:f},this.getBinding=function(){return d===null&&_&&(d=new XRWebGLBinding(r,t)),d},this.getFrame=function(){return g},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(x=e.getRenderTarget(),r.addEventListener(`select`,P),r.addEventListener(`selectstart`,P),r.addEventListener(`selectend`,P),r.addEventListener(`squeeze`,P),r.addEventListener(`squeezestart`,P),r.addEventListener(`squeezeend`,P),r.addEventListener(`end`,te),r.addEventListener(`inputsourceschange`,F),b.xrCompatible!==!0&&await t.makeXRCompatible(),E=e.getPixelRatio(),e.getSize(T),_&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;b.depth&&(o=b.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=b.stencil?rt:Ee,a=b.stencil?Pe:yt);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};d=this.getBinding(),f=d.createProjectionLayer(s),r.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),S=new h(f.textureWidth,f.textureHeight,{format:q,type:Ye,depthTexture:new pt(f.textureWidth,f.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:b.stencil,colorSpace:e.outputColorSpace,samples:b.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let n={antialias:b.antialias,alpha:!0,depth:b.depth,stencil:b.stencil,framebufferScaleFactor:i};m=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),S=new h(m.framebufferWidth,m.framebufferHeight,{format:q,type:Ye,colorSpace:e.outputColorSpace,stencilBuffer:b.stencil,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1,storeMultisampledDepthBuffer:m.ignoreDepthValues===!1,storeMultisampledStencilBuffer:m.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),oe.setContext(r),oe.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function F(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=w.indexOf(n);r>=0&&(w[r]=null,C[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=w.indexOf(n);if(r===-1){for(let e=0;e<C.length;e++)if(e>=w.length){w.push(n),r=e;break}else if(w[e]===null){w[e]=n,r=e;break}if(r===-1)break}let i=C[r];i&&i.connect(n)}}let ne=new u,I=new u;function re(e,t,n){ne.setFromMatrixPosition(t.matrixWorld),I.setFromMatrixPosition(n.matrixWorld);let r=ne.distanceTo(I),i=t.projectionMatrix.elements,a=n.projectionMatrix.elements,o=i[14]/(i[10]-1),s=i[14]/(i[10]+1),c=(i[9]+1)/i[5],l=(i[9]-1)/i[5],u=(i[8]-1)/i[0],d=(a[8]+1)/a[0],f=o*u,p=o*d,m=r/(-u+d),h=m*-u;if(t.matrixWorld.decompose(e.position,e.quaternion,e.scale),e.translateX(h),e.translateZ(m),e.matrixWorld.compose(e.position,e.quaternion,e.scale),e.matrixWorldInverse.copy(e.matrixWorld).invert(),i[10]===-1)e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse);else{let t=o+m,n=s+m,i=f-h,a=p+(r-h),u=c*s/n*t,d=l*s/n*t;e.projectionMatrix.makePerspective(i,a,u,d,t,n),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}}function L(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;v.texture!==null&&(v.depthNear>0&&(t=v.depthNear),v.depthFar>0&&(n=v.depthFar)),M.near=A.near=O.near=t,M.far=A.far=O.far=n,(N!==M.near||ee!==M.far)&&(r.updateRenderState({depthNear:M.near,depthFar:M.far}),N=M.near,ee=M.far),M.layers.mask=e.layers.mask|6,O.layers.mask=M.layers.mask&-5,A.layers.mask=M.layers.mask&-3;let i=e.parent,a=M.cameras;L(M,i);for(let e=0;e<a.length;e++)L(a[e],i);a.length===2?re(M,O,A):M.projectionMatrix.copy(O.projectionMatrix),D===null&&e.isPerspectiveCamera&&(D={camera:e,fov:e.fov,zoom:e.zoom}),ie(e,M,i)};function ie(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=ht*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(f!==null||m!==null)return s},this.setFoveation=function(e){s=e,f!==null&&(f.fixedFoveation=e),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=e)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(M)},this.getCameraTexture=function(e){return y[e]};let R=null;function ae(t,i){if(l=i.getViewerPose(c||a),g=i,l!==null){let t=l.views;m!==null&&(e.setRenderTargetFramebuffer(S,m.framebuffer),e.setRenderTarget(S));let i=!1;t.length!==M.cameras.length&&(M.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(m!==null)a=m.getViewport(r);else{let t=d.getViewSubImage(f,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(S,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(S))}let o=j[n];o===void 0&&(o=new k,o.layers.enable(n),o.viewport=new St,j[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(M.matrix.copy(o.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),i===!0&&M.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&_){d=n.getBinding();let e=d.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&v.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&_){e.state.unbindTexture(),d=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=y[n];e||(e=new Z,y[n]=e);let t=d.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<C.length;e++){let t=w[e],n=C[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}R&&R(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),g=null}let oe=new Pn;oe.setAnimationLoop(ae),this.setAnimationLoop=function(e){R=e},this.dispose=function(){}}},Ua=new D,Wa=new v;Wa.set(-1,0,0,0,1,0,0,0,1);function Ga(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,ie(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(Ua.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(Wa),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessRange[0],e.iridescenceThicknessMaximum.value=t.iridescenceThicknessRange[1],t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function Ka(e,t,n,r){let i={},a={},o=[],s=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(e,t){let n=t.program;r.uniformBlockBinding(e,n)}function l(e,n){let o=i[e.id];o===void 0&&(g(e),o=u(e),i[e.id]=o,e.addEventListener(`dispose`,v));let s=n.program;r.updateUBOMapping(e,s);let c=t.render.frame;a[e.id]!==c&&(f(e),a[e.id]=c)}function u(t){let n=d();t.__bindingPointIndex=n;let r=e.createBuffer(),i=t.__size,a=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,r),e.bufferData(e.UNIFORM_BUFFER,i,a),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,n,r),r}function d(){for(let e=0;e<s;e++)if(o.indexOf(e)===-1)return o.push(e),e;return te(`WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.`),0}function f(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)p(t[n],e,n,a);else p(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function p(t,n,r,i){if(h(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=_(i);m(i,t.__data,e),typeof i!=`number`&&typeof i!=`boolean`&&!i.isMatrix3&&!ArrayBuffer.isView(i)&&(e+=a.storage/Float32Array.BYTES_PER_ELEMENT)}}else m(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function m(e,t,n){typeof e==`number`||typeof e==`boolean`?t[0]=e:e.isMatrix3?(t[0]=e.elements[0],t[1]=e.elements[1],t[2]=e.elements[2],t[3]=0,t[4]=e.elements[3],t[5]=e.elements[4],t[6]=e.elements[5],t[7]=0,t[8]=e.elements[6],t[9]=e.elements[7],t[10]=e.elements[8],t[11]=0):ArrayBuffer.isView(e)?t.set(new e.constructor(e.buffer,e.byteOffset,t.length)):e.toArray(t,n)}function h(e,t,n,r){let i=e.value,a=t+`_`+n;if(r[a]===void 0)return r[a]=typeof i==`number`||typeof i==`boolean`?i:ArrayBuffer.isView(i)?i.slice():i.clone(),!0;{let e=r[a];if(typeof i==`number`||typeof i==`boolean`){if(e!==i)return r[a]=i,!0}else if(ArrayBuffer.isView(i))return!0;else if(e.equals(i)===!1)return e.copy(i),!0}return!1}function g(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let e=0,t=r.length;e<t;e++){let t=r[e],i=Array.isArray(t.value)?t.value:[t.value];for(let e=0,r=i.length;e<r;e++){let r=i[e],a=_(r),o=n%16,s=o%a.boundary,c=o+s;n+=s,c!==0&&16-c<a.storage&&(n+=16-c),t.__data=new Float32Array(a.storage/Float32Array.BYTES_PER_ELEMENT),t.__offset=n,n+=a.storage}}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function _(e){let t={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(t.boundary=4,t.storage=4):e.isVector2?(t.boundary=8,t.storage=8):e.isVector3||e.isColor?(t.boundary=16,t.storage=12):e.isVector4?(t.boundary=16,t.storage=16):e.isMatrix3?(t.boundary=48,t.storage=48):e.isMatrix4?(t.boundary=64,t.storage=64):e.isTexture?V(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(t.boundary=16,t.storage=e.byteLength):V(`WebGLRenderer: Unsupported uniform value type.`,e),t}function v(t){let n=t.target;n.removeEventListener(`dispose`,v);let r=o.indexOf(n.__bindingPointIndex);o.splice(r,1),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function y(){for(let t in i)e.deleteBuffer(i[t]);o=[],i={},a={}}return{bind:c,update:l,dispose:y}}var qa=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Ja=null;function Ya(){return Ja===null&&(Ja=new Re(qa,16,16,T,bt),Ja.name=`DFG_LUT`,Ja.minFilter=L,Ja.magFilter=L,Ja.wrapS=st,Ja.wrapT=st,Ja.generateMipmaps=!1,Ja.needsUpdate=!0),Ja}var Xa=class{constructor(e={}){let{canvas:t=i(),context:n=null,depth:r=!0,stencil:a=!1,alpha:o=!1,antialias:s=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:d=`default`,failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:p=!1,outputBufferType:m=Ye}=e;this.isWebGLRenderer=!0;let g;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);g=n.getContextAttributes().alpha}else g=o;let v=m,y=new Set([tt,N,C]),b=new Set([Ye,yt,wt,Pe,Et,De]),x=new Uint32Array(4),S=new Int32Array(4),w=new u,T=null,E=null,k=[],A=[],j=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let M=this,P=!1,F=null,ne=null,I=null,re=null;this._outputColorSpace=ye;let L=0,ie=0,R=null,ae=-1,oe=null,z=new St,se=new St,B=null,ce=new O(0),le=0,ue=t.width,H=t.height,fe=1,pe=null,U=null,W=new St(0,0,ue,H),me=new St(0,0,ue,H),he=!1,ge=new Ie,_e=!1,ve=!1,be=new D,xe=new u,Se=new St,Ce={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},K=!1;function we(){return R===null?fe:1}let q=n;function Te(e,n){return t.getContext(e,n)}let Ee,Oe,J,ke,Y,X,Z,Ae,je,Me,Ne,Fe,Le,Re,ze,Be,Ve,He,Ue,Ge,Ke,qe,Je;try{let e={alpha:!0,depth:r,stencil:a,antialias:s,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:d,failIfMajorPerformanceCaveat:f};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r186`),t.addEventListener(`webglcontextlost`,Qe,!1),t.addEventListener(`webglcontextrestored`,$e,!1),t.addEventListener(`webglcontextcreationerror`,et,!1),q===null){let t=`webgl2`;if(q=Te(t,e),q===null)throw Te(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}Xe()}catch(e){throw t.removeEventListener(`webglcontextlost`,Qe,!1),t.removeEventListener(`webglcontextrestored`,$e,!1),t.removeEventListener(`webglcontextcreationerror`,et,!1),te(`WebGLRenderer: `+e.message),e}function Xe(){Ee=new mr(q),Ee.init(),Ke=new Ra(q,Ee),Oe=new Un(q,Ee,e,Ke),J=new Ia(q,Ee),Oe.reversedDepthBuffer&&p&&J.buffers.depth.setReversed(!0),ne=q.createFramebuffer(),I=q.createFramebuffer(),re=q.createFramebuffer(),ke=new _r(q),Y=new ga,X=new La(q,Ee,J,Y,Oe,Ke,ke),Z=new pr(M),Ae=new Fn(q),qe=new Vn(q,Ae),je=new hr(q,Ae,ke,qe),Me=new yr(q,je,Ae,qe,ke),He=new vr(q,Oe,X),ze=new Wn(Y),Ne=new ha(M,Z,Ee,Oe,qe,ze),Fe=new Ga(M,Y),Le=new ba,Re=new Da(Ee),Ve=new Bn(M,Z,J,Me,g,c),Be=new Fa(M,Me,Oe),Je=new Ka(q,ke,Oe,J),Ue=new Hn(q,Ee,ke),Ge=new gr(q,Ee,ke),ke.programs=Ne.programs,M.capabilities=Oe,M.extensions=Ee,M.properties=Y,M.renderLists=Le,M.shadowMap=Be,M.state=J,M.info=ke}v!==1009&&(j=new xr(v,t.width,t.height,s,r,a));let Ze=new Ha(M,q);this.xr=Ze,this.getContext=function(){return q},this.getContextAttributes=function(){return q.getContextAttributes()},this.forceContextLoss=function(){let e=Ee.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Ee.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return fe},this.setPixelRatio=function(e){e!==void 0&&(fe=e,this.setSize(ue,H,!1))},this.getSize=function(e){return e.set(ue,H)},this.setSize=function(e,n,r=!0){Ze.isPresenting?V(`WebGLRenderer: Can't change size while VR device is presenting.`):(ue=e,H=n,t.width=Math.floor(e*fe),t.height=Math.floor(n*fe),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),j!==null&&j.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ue*fe,H*fe).floor()},this.setDrawingBufferSize=function(e,n,r){ue=e,H=n,fe=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(v===1009)te(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){V(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}j.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(z)},this.getViewport=function(e){return e.copy(W)},this.setViewport=function(e,t,n,r){e.isVector4?W.set(e.x,e.y,e.z,e.w):W.set(e,t,n,r),J.viewport(z.copy(W).multiplyScalar(fe).round())},this.getScissor=function(e){return e.copy(me)},this.setScissor=function(e,t,n,r){e.isVector4?me.set(e.x,e.y,e.z,e.w):me.set(e,t,n,r),J.scissor(se.copy(me).multiplyScalar(fe).round())},this.getScissorTest=function(){return he},this.setScissorTest=function(e){J.setScissorTest(he=e)},this.setOpaqueSort=function(e){pe=e},this.setTransparentSort=function(e){U=e},this.getClearColor=function(e){return e.copy(Ve.getClearColor())},this.setClearColor=function(){Ve.setClearColor(...arguments)},this.getClearAlpha=function(){return Ve.getClearAlpha()},this.setClearAlpha=function(){Ve.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(R!==null){let t=R.texture.format;e=y.has(t)}if(e){let e=R.texture.type,t=b.has(e),n=Ve.getClearColor(),r=Ve.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(x[0]=i,x[1]=a,x[2]=o,x[3]=r,q.clearBufferuiv(q.COLOR,0,x)):(S[0]=i,S[1]=a,S[2]=o,S[3]=r,q.clearBufferiv(q.COLOR,0,S))}else r|=q.COLOR_BUFFER_BIT}t&&(r|=q.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=q.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),r!==0&&q.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),F=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,Qe,!1),t.removeEventListener(`webglcontextrestored`,$e,!1),t.removeEventListener(`webglcontextcreationerror`,et,!1),Ve.dispose(),Le.dispose(),Re.dispose(),Y.dispose(),Z.dispose(),Me.dispose(),qe.dispose(),Je.dispose(),Ne.dispose(),Ze.dispose(),Ze.removeEventListener(`sessionstart`,ct),Ze.removeEventListener(`sessionend`,lt),ut.stop()};function Qe(e){e.preventDefault(),_(`WebGLRenderer: Context Lost.`),P=!0}function $e(){_(`WebGLRenderer: Context Restored.`),P=!1;let e=ke.autoReset,t=Be.enabled,n=Be.autoUpdate,r=Be.needsUpdate,i=Be.type;Xe(),ke.autoReset=e,Be.enabled=t,Be.autoUpdate=n,Be.needsUpdate=r,Be.type=i}function et(e){te(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function nt(e){let t=e.target;t.removeEventListener(`dispose`,nt),rt(t)}function rt(e){it(e),Y.remove(e)}function it(e){let t=Y.get(e).programs;t!==void 0&&(t.forEach(function(e){Ne.releaseProgram(e)}),e.isShaderMaterial&&Ne.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=Ce);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=Ct(e,t,n,r,i);J.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=je.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;qe.setup(i,r,s,n,c);let h,g=Ue;if(c!==null&&(h=Ae.get(c),g=Ge,g.setIndex(h)),i.isMesh)r.wireframe===!0?(J.setLineWidth(r.wireframeLinewidth*we()),g.setMode(q.LINES)):g.setMode(q.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),J.setLineWidth(e*we()),i.isLineSegments?g.setMode(q.LINES):i.isLineLoop?g.setMode(q.LINE_LOOP):g.setMode(q.LINE_STRIP)}else i.isPoints?g.setMode(q.POINTS):i.isSprite&&g.setMode(q.TRIANGLES);if(i.isBatchedMesh){if(Ee.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Ae.get(c).bytesPerElement:1,o=Y.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(q,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function at(e,t,n,r){F!==null&&e.isNodeMaterial&&F.setObject(r,e),_e===!0&&ze.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,gt(e,t,r),e.side=0,e.needsUpdate=!0,gt(e,t,r),e.side=2):gt(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),F!==null&&F.renderStart(e,t,n),E=Re.get(n),E.init(t),A.push(E),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(E.pushLight(e),e.castShadow&&E.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(E.pushLight(e),e.castShadow&&E.pushShadow(e))}),E.setupLights(),F!==null&&F.updateLights(E.state.lightsArray),ve=this.localClippingEnabled,_e=ze.init(this.clippingPlanes,ve),_e===!0&&ze.setGlobalState(this.clippingPlanes,t),F!==null&&Be.render(E.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];at(o,n,t,e),r.add(o)}else at(i,n,t,e),r.add(i)}}),E=A.pop(),F!==null&&F.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=Y.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Ee.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let ot=null;function st(e){ot&&ot(e)}function ct(){ut.stop()}function lt(){ut.start()}let ut=new Pn;ut.setAnimationLoop(st),typeof self<`u`&&ut.setContext(self),this.setAnimationLoop=function(e){ot=e,Ze.setAnimationLoop(e),e===null?ut.stop():ut.start()},Ze.addEventListener(`sessionstart`,ct),Ze.addEventListener(`sessionend`,lt),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){te(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(P===!0)return;F!==null&&F.renderStart(e,t);let n=Ze.enabled===!0&&Ze.isPresenting===!0,r=j!==null&&(R===null||n)&&j.begin(M,R);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),Ze.enabled===!0&&Ze.isPresenting===!0&&(j===null||j.isCompositing()===!1)&&(Ze.cameraAutoUpdate===!0&&Ze.updateCamera(t),t=Ze.getCamera()),e.isScene===!0&&e.onBeforeRender(M,e,t,R),E=Re.get(e,A.length),E.init(t),E.state.textureUnits=X.getTextureUnits(),A.push(E),be.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),ge.setFromProjectionMatrix(be,de,t.reversedDepth),ve=this.localClippingEnabled,_e=ze.init(this.clippingPlanes,ve),T=Le.get(e,k.length),T.init(),k.push(T),Ze.enabled===!0&&Ze.isPresenting===!0){let e=M.xr.getDepthSensingMesh();e!==null&&dt(e,t,-1/0,M.sortObjects)}dt(e,t,0,M.sortObjects),T.finish(),F!==null&&F.updateLights(E.state.lightsArray),M.sortObjects===!0&&T.sort(pe,U),K=Ze.enabled===!1||Ze.isPresenting===!1||Ze.hasDepthSensing()===!1,K&&Ve.addToRenderList(T,e),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),_e===!0&&ze.beginShadows();let i=E.state.shadowsArray;if(Be.render(i,e,t),_e===!0&&ze.endShadows(),(r&&j.hasRenderPass())===!1){let n=T.opaque,r=T.transmissive;if(E.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++){let a=i[t];pt(n,r,e,a)}K&&Ve.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];ft(T,e,n,n.viewport)}}else r.length>0&&pt(n,r,e,t),K&&Ve.render(e),ft(T,e,t)}R!==null&&ie===0&&(X.updateMultisampleRenderTarget(R),X.updateRenderTargetMipmap(R)),r&&j.end(M),e.isScene===!0&&e.onAfterRender(M,e,t),qe.resetDefaultState(),ae=-1,oe=null,A.pop(),A.length>0?(E=A[A.length-1],X.setTextureUnits(E.state.textureUnits),_e===!0&&ze.setGlobalState(M.clippingPlanes,E.state.camera)):E=null,k.pop(),T=k.length>0?k[k.length-1]:null,F!==null&&F.renderEnd()};function dt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLightProbeGrid)E.pushLightProbeGrid(e);else if(e.isLight)E.pushLight(e),e.castShadow&&E.pushShadow(e);else if(e.isSprite){if(!e.frustumCulled||e.intersectsFrustum(ge)){r&&Se.setFromMatrixPosition(e.matrixWorld).applyMatrix4(be);let i=Me.update(e),a=e.material;a.visible&&T.push(e,i,a,n,Se.z,null,t)}}else if((e.isMesh||e.isLine||e.isPoints)&&(!e.frustumCulled||e.intersectsFrustum(ge))){let i=Me.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),Se.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),Se.copy(e.boundingSphere.center)),Se.applyMatrix4(e.matrixWorld).applyMatrix4(be)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&T.push(e,i,c,n,Se.z,s,t)}}else a.visible&&T.push(e,i,a,n,Se.z,null,t)}}let i=e.children;for(let e=0,a=i.length;e<a;e++)dt(i[e],t,n,r)}function ft(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;E.setupLightsView(n),_e===!0&&ze.setGlobalState(M.clippingPlanes,n),r&&J.viewport(z.copy(r)),i.length>0&&mt(i,t,n),a.length>0&&mt(a,t,n),o.length>0&&mt(o,t,n),J.buffers.depth.setTest(!0),J.buffers.depth.setMask(!0),J.buffers.color.setMask(!0),J.setPolygonOffset(!1)}function pt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(E.state.transmissionRenderTarget[r.id]===void 0){let e=Ee.has(`EXT_color_buffer_half_float`)||Ee.has(`EXT_color_buffer_float`);E.state.transmissionRenderTarget[r.id]=new h(1,1,{generateMipmaps:!0,type:e?bt:Ye,minFilter:We,samples:Math.max(4,Oe.samples),stencilBuffer:a,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:G.workingColorSpace})}let i=E.state.transmissionRenderTarget[r.id],o=r.viewport||z;i.setSize(o.z*M.transmissionResolutionScale,o.w*M.transmissionResolutionScale);let s=M.getRenderTarget(),c=M.getActiveCubeFace(),l=M.getActiveMipmapLevel();M.setRenderTarget(i),M.getClearColor(ce),le=M.getClearAlpha(),le<1&&M.setClearColor(16777215,.5),M.clear(),K&&Ve.render(n);let u=M.toneMapping;M.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),E.setupLightsView(r),_e===!0&&ze.setGlobalState(M.clippingPlanes,r),mt(e,n,r),X.updateMultisampleRenderTarget(i),X.updateRenderTargetMipmap(i),Ee.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,ht(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(X.updateMultisampleRenderTarget(i),X.updateRenderTargetMipmap(i))}M.setRenderTarget(s,c,l),M.setClearColor(ce,le),d!==void 0&&(r.viewport=d),M.toneMapping=u}function mt(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&ht(o,t,n,s,l,c)}}function ht(e,t,n,r,i,a){F!==null&&i.isNodeMaterial&&F.setObject(e,i),e.onBeforeRender(M,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(M,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,M.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,M.renderBufferDirect(n,t,r,i,e,a),i.side=2):M.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(M,t,n,r,i,a)}function gt(e,t,n){t.isScene!==!0&&(t=Ce);let r=Y.get(e),i=E.state.lights,a=E.state.shadowsArray,o=i.state.version,s=Ne.getParameters(e,i.state,a,t,n,E.state.lightProbeGridArray),c=Ne.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Z.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,nt),l=new Map,r.programs=l);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return vt(e,s),d}else s.uniforms=Ne.getUniforms(e),F!==null&&e.isNodeMaterial&&F.build(e,n,s),e.onBeforeCompile(s,M),d=Ne.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=ze.uniform),vt(e,s),r.needsLights=Dt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.lightProbeGrid=E.state.lightProbeGridArray.length>0,r.currentProgram=d,r.uniformsList=null,d}function _t(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=Oi.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function vt(e,t){let n=Y.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function xt(e,t){if(e.length===0)return null;if(e.length===1)return e[0].texture===null?null:e[0];w.setFromMatrixPosition(t.matrixWorld);for(let t=0,n=e.length;t<n;t++){let n=e[t];if(n.texture!==null&&n.boundingBox.containsPoint(w))return n}return null}function Ct(e,t,n,r,i){t.isScene!==!0&&(t=Ce),X.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=R===null?M.outputColorSpace:R.isXRRenderTarget===!0?R.texture.colorSpace:G.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Z.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(R===null||R.isXRRenderTarget===!0)&&(h=M.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=Y.get(r),y=E.state.lights;if(_e===!0&&(ve===!0||e!==oe)){let t=e===oe&&r.id===ae;ze.setState(r,e,t)}let b=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version?b=!0:v.outputColorSpace===s?i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==ze.numPlanes||v.numIntersection!==ze.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.toneMapping===h&&v.morphTargetsCount===_?!!v.lightProbeGrid!=E.state.lightProbeGridArray.length>0&&(b=!0):b=!0:b=!0:b=!0:(b=!0,v.__version=r.version);let x=v.currentProgram;b===!0&&(x=gt(r,t,i),F&&r.isNodeMaterial&&F.onUpdateProgram(r,x,v));let S=!1,C=!1,w=!1,T=x.getUniforms(),D=v.uniforms;if(J.useProgram(x.program)&&(S=!0,C=!0,w=!0),r.id!==ae&&(ae=r.id,C=!0),v.needsLights){let e=xt(E.state.lightProbeGridArray,i);v.lightProbeGrid!==e&&(v.lightProbeGrid=e,C=!0)}if(S||oe!==e){J.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),T.setValue(q,`projectionMatrix`,e.projectionMatrix),T.setValue(q,`viewMatrix`,e.matrixWorldInverse);let t=T.map.cameraPosition;t!==void 0&&t.setValue(q,xe.setFromMatrixPosition(e.matrixWorld)),Oe.logarithmicDepthBuffer&&T.setValue(q,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&T.setValue(q,`isOrthographic`,e.isOrthographicCamera===!0),oe!==e&&(oe=e,C=!0,w=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&T.setValue(q,`sunShadowMap`,y.state.sunShadowMap,X),y.state.directionalShadowMap.length>0&&T.setValue(q,`directionalShadowMap`,y.state.directionalShadowMap,X),y.state.spotShadowMap.length>0&&T.setValue(q,`spotShadowMap`,y.state.spotShadowMap,X),y.state.pointShadowMap.length>0&&T.setValue(q,`pointShadowMap`,y.state.pointShadowMap,X)),i.isSkinnedMesh){T.setOptional(q,i,`bindMatrix`),T.setOptional(q,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),T.setValue(q,`boneTexture`,e.boneTexture,X))}i.isBatchedMesh&&(T.setOptional(q,i,`batchingTexture`),T.setValue(q,`batchingTexture`,i._matricesTexture,X),T.setOptional(q,i,`batchingIdTexture`),T.setValue(q,`batchingIdTexture`,i._indirectTexture,X),T.setOptional(q,i,`batchingColorTexture`),i._colorsTexture!==null&&T.setValue(q,`batchingColorTexture`,i._colorsTexture,X));let O=n.morphAttributes;if((O.position!==void 0||O.normal!==void 0||O.color!==void 0)&&He.update(i,n,x),(C||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,T.setValue(q,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(D.envMapIntensity.value=t.environmentIntensity),D.dfgLUT!==void 0&&(D.dfgLUT.value=Ya()),C){if(T.setValue(q,`toneMappingExposure`,M.toneMappingExposure),v.needsLights&&Tt(D,w),a&&r.fog===!0&&Fe.refreshFogUniforms(D,a),Fe.refreshMaterialUniforms(D,r,fe,H,E.state.transmissionRenderTarget[e.id]),v.needsLights&&v.lightProbeGrid){let e=v.lightProbeGrid;D.probesSH.value=e.texture,D.probesMin.value.copy(e.boundingBox.min),D.probesMax.value.copy(e.boundingBox.max),D.probesResolution.value.copy(e.resolution)}Oi.upload(q,_t(v),D,X)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(Oi.upload(q,_t(v),D,X),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&T.setValue(q,`center`,i.center),T.setValue(q,`modelViewMatrix`,i.modelViewMatrix),T.setValue(q,`normalMatrix`,i.normalMatrix),T.setValue(q,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];Je.update(n,x),Je.bind(n,x)}}return x}function Tt(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function Dt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return L},this.getActiveMipmapLevel=function(){return ie},this.getRenderTarget=function(){return R},this.setRenderTargetTextures=function(e,t,n){let r=Y.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),Y.get(e.texture).__webglTexture=t,Y.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=Y.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){R=e,L=t,ie=n;let r=null,i=!1,a=!1;if(e){let o=Y.get(e);if(o.__useDefaultFramebuffer!==void 0){J.bindFramebuffer(q.FRAMEBUFFER,o.__webglFramebuffer),z.copy(e.viewport),se.copy(e.scissor),B=e.scissorTest,J.viewport(z),J.scissor(se),J.setScissorTest(B),ae=-1;return}if(o.__webglFramebuffer===void 0)X.setupRenderTarget(e);else if(o.__hasExternalTextures)X.rebindTextures(e,Y.get(e.texture).__webglTexture,Y.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&Y.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);X.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=Y.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&X.useMultisampledRTT(e)===!1?Y.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,z.copy(e.viewport),se.copy(e.scissor),B=e.scissorTest}else z.copy(W).multiplyScalar(fe).floor(),se.copy(me).multiplyScalar(fe).floor(),B=he;if(n!==0&&(r=ne),J.bindFramebuffer(q.FRAMEBUFFER,r)&&J.drawBuffers(e,r),J.viewport(z),J.scissor(se),J.setScissorTest(B),i){let r=Y.get(e.texture);q.framebufferTexture2D(q.FRAMEBUFFER,q.COLOR_ATTACHMENT0,q.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=Y.get(e.textures[t]);q.framebufferTextureLayer(q.FRAMEBUFFER,q.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=Y.get(e.texture);q.framebufferTexture2D(q.FRAMEBUFFER,q.COLOR_ATTACHMENT0,q.TEXTURE_2D,t.__webglTexture,n)}ae=-1};function Ot(e){let t=Y.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Oe.textureFormatReadable(e.format),t.__typeReadable=Oe.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){te(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=Y.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){J.bindFramebuffer(q.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&q.readBuffer(q.COLOR_ATTACHMENT0+s);let u=Ot(o);if(u.__formatReadable===!1){te(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){te(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&q.readPixels(t,n,r,i,Ke.convert(c),Ke.convert(l),a)}finally{let e=R===null?null:Y.get(R).__webglFramebuffer;J.bindFramebuffer(q.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=Y.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){J.bindFramebuffer(q.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&q.readBuffer(q.COLOR_ATTACHMENT0+s);let d=Ot(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=q.createBuffer();q.bindBuffer(q.PIXEL_PACK_BUFFER,f),q.bufferData(q.PIXEL_PACK_BUFFER,a.byteLength,q.STREAM_READ),q.readPixels(t,n,r,i,Ke.convert(l),Ke.convert(u),0),q.bindBuffer(q.PIXEL_PACK_BUFFER,null);let p=R===null?null:Y.get(R).__webglFramebuffer;J.bindFramebuffer(q.FRAMEBUFFER,p);let m=q.fenceSync(q.SYNC_GPU_COMMANDS_COMPLETE,0);return q.flush(),await ee(q,m,4),q.bindBuffer(q.PIXEL_PACK_BUFFER,f),q.getBufferSubData(q.PIXEL_PACK_BUFFER,0,a),q.bindBuffer(q.PIXEL_PACK_BUFFER,null),q.deleteBuffer(f),q.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;X.setTexture2D(e,0),q.copyTexSubImage2D(q.TEXTURE_2D,n,0,0,o,s,i,a),J.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=Ke.convert(t.format),_=Ke.convert(t.type),v;t.isData3DTexture?(X.setTexture3D(t,0),v=q.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(X.setTexture2DArray(t,0),v=q.TEXTURE_2D_ARRAY):(X.setTexture2D(t,0),v=q.TEXTURE_2D),J.activeTexture(q.TEXTURE0),J.pixelStorei(q.UNPACK_FLIP_Y_WEBGL,t.flipY),J.pixelStorei(q.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),J.pixelStorei(q.UNPACK_ALIGNMENT,t.unpackAlignment);let y=J.getParameter(q.UNPACK_ROW_LENGTH),b=J.getParameter(q.UNPACK_IMAGE_HEIGHT),x=J.getParameter(q.UNPACK_SKIP_PIXELS),S=J.getParameter(q.UNPACK_SKIP_ROWS),C=J.getParameter(q.UNPACK_SKIP_IMAGES);J.pixelStorei(q.UNPACK_ROW_LENGTH,h.width),J.pixelStorei(q.UNPACK_IMAGE_HEIGHT,h.height),J.pixelStorei(q.UNPACK_SKIP_PIXELS,l),J.pixelStorei(q.UNPACK_SKIP_ROWS,u),J.pixelStorei(q.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=Y.get(e),r=Y.get(t),h=Y.get(n.__renderTarget),g=Y.get(r.__renderTarget);J.bindFramebuffer(q.READ_FRAMEBUFFER,h.__webglFramebuffer),J.bindFramebuffer(q.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(q.framebufferTextureLayer(q.READ_FRAMEBUFFER,q.COLOR_ATTACHMENT0,Y.get(e).__webglTexture,i,d+n),q.framebufferTextureLayer(q.DRAW_FRAMEBUFFER,q.COLOR_ATTACHMENT0,Y.get(t).__webglTexture,a,m+n)),q.blitFramebuffer(l,u,o,s,f,p,o,s,q.DEPTH_BUFFER_BIT,q.NEAREST);J.bindFramebuffer(q.READ_FRAMEBUFFER,null),J.bindFramebuffer(q.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||Y.has(e)){let n=Y.get(e),r=Y.get(t);J.bindFramebuffer(q.READ_FRAMEBUFFER,I),J.bindFramebuffer(q.DRAW_FRAMEBUFFER,re);for(let e=0;e<c;e++)w?q.framebufferTextureLayer(q.READ_FRAMEBUFFER,q.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):q.framebufferTexture2D(q.READ_FRAMEBUFFER,q.COLOR_ATTACHMENT0,q.TEXTURE_2D,n.__webglTexture,i),T?q.framebufferTextureLayer(q.DRAW_FRAMEBUFFER,q.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):q.framebufferTexture2D(q.DRAW_FRAMEBUFFER,q.COLOR_ATTACHMENT0,q.TEXTURE_2D,r.__webglTexture,a),i===0?T?q.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):q.copyTexSubImage2D(v,a,f,p,l,u,o,s):q.blitFramebuffer(l,u,o,s,f,p,o,s,q.COLOR_BUFFER_BIT,q.NEAREST);J.bindFramebuffer(q.READ_FRAMEBUFFER,null),J.bindFramebuffer(q.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?q.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?q.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):q.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?q.texSubImage2D(q.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?q.compressedTexSubImage2D(q.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):q.texSubImage2D(q.TEXTURE_2D,a,f,p,o,s,g,_,h);J.pixelStorei(q.UNPACK_ROW_LENGTH,y),J.pixelStorei(q.UNPACK_IMAGE_HEIGHT,b),J.pixelStorei(q.UNPACK_SKIP_PIXELS,x),J.pixelStorei(q.UNPACK_SKIP_ROWS,S),J.pixelStorei(q.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps&&q.generateMipmap(v),J.unbindTexture()},this.initRenderTarget=function(e){Y.get(e).__webglFramebuffer===void 0&&X.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?X.setTextureCube(e,0):e.isData3DTexture?X.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?X.setTexture2DArray(e,0):X.setTexture2D(e,0),J.unbindTexture()},this.resetState=function(){L=0,ie=0,R=null,J.reset(),qe.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return de}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=G._getDrawingBufferColorSpace(e),t.unpackColorSpace=G._getUnpackColorSpace()}},Za=new Ot,Qa=new u,$a=class extends Dt{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type=`LineSegmentsGeometry`,this.setIndex([0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5]),this.setAttribute(`position`,new Ne([-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],3)),this.setAttribute(`uv`,new Ne([-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],2))}applyMatrix4(e){let t=this.attributes.instanceStart,n=this.attributes.instanceEnd;return t!==void 0&&(t.applyMatrix4(e),n.applyMatrix4(e),t.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let n=new Oe(t,6,1);return this.setAttribute(`instanceStart`,new d(n,3,0)),this.setAttribute(`instanceEnd`,new d(n,3,3)),this.instanceCount=this.attributes.instanceStart.count,this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let n=new Oe(t,6,1);return this.setAttribute(`instanceColorStart`,new d(n,3,0)),this.setAttribute(`instanceColorEnd`,new d(n,3,3)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new re(e.geometry)),this}fromLineSegments(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ot);let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;e!==void 0&&t!==void 0&&(this.boundingBox.setFromBufferAttribute(e),Za.setFromBufferAttribute(t),this.boundingBox.union(Za))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Qe),this.boundingBox===null&&this.computeBoundingBox();let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;if(e!==void 0&&t!==void 0){let n=this.boundingSphere.center;this.boundingBox.getCenter(n);let r=0;for(let i=0,a=e.count;i<a;i++)Qa.fromBufferAttribute(e,i),r=Math.max(r,n.distanceToSquared(Qa)),Qa.fromBufferAttribute(t,i),r=Math.max(r,n.distanceToSquared(Qa));this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error(`THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.`,this)}}toJSON(){}};$.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new le},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}},In.line={uniforms:at.merge([$.common,$.fog,$.line]),vertexShader:`
		#include <common>
		#include <color_pars_vertex>
		#include <fog_pars_vertex>
		#include <logdepthbuf_pars_vertex>
		#include <clipping_planes_pars_vertex>

		uniform float linewidth;
		uniform vec2 resolution;

		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;

		attribute vec3 instanceColorStart;
		attribute vec3 instanceColorEnd;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#ifdef USE_DASH

			uniform float dashScale;
			attribute float instanceDistanceStart;
			attribute float instanceDistanceEnd;
			varying float vLineDistance;

		#endif

		float trimSegmentAlpha( const in vec4 start, const in vec4 end ) {

			// compute the interpolation factor needed to trim the segment so it terminates
			// between the camera plane and the near plane

			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column

			// we need different nearEstimate formula for reversed and default depth buffer
			// a is positive with a reversed depth buffer so it can be used for controlling the code flow
			float nearEstimate = ( a > 0.0 ) ? ( - b / ( a + 1.0 ) ) : ( - 0.5 * b / a );

			return ( nearEstimate - start.z ) / ( end.z - start.z );

		}

		void main() {

			#ifdef USE_COLOR

				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

			#endif

			float aspect = resolution.x / resolution.y;

			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

			#ifdef USE_DASH

				float lineDistanceStart = dashScale * instanceDistanceStart;
				float lineDistanceEnd = dashScale * instanceDistanceEnd;

			#endif

			#ifdef WORLD_UNITS

				worldStart = start.xyz;
				worldEnd = end.xyz;

			#else

				vUv = uv;

			#endif

			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley

			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

			if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( start, end );
					end.xyz = mix( start.xyz, end.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceEnd = mix( lineDistanceStart, lineDistanceEnd, alpha );

					#endif

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( end, start );
					start.xyz = mix( end.xyz, start.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceStart = mix( lineDistanceEnd, lineDistanceStart, alpha );

					#endif

				}

			}

			#ifdef USE_DASH

				vLineDistance = ( position.y < 0.5 ) ? lineDistanceStart : lineDistanceEnd;
				vUv = uv;

			#endif

			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

			// ndc space
			vec3 ndcStart = clipStart.xyz / clipStart.w;
			vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

			// direction
			vec2 dir = ndcEnd.xy - ndcStart.xy;

			// account for clip-space aspect ratio
			dir.x *= aspect;
			dir = normalize( dir );

			#ifdef WORLD_UNITS

				vec3 worldDir = normalize( end.xyz - start.xyz );
				vec3 tmpFwd = normalize( mix( start.xyz, end.xyz, 0.5 ) );
				vec3 worldUp = normalize( cross( worldDir, tmpFwd ) );
				vec3 worldFwd = cross( worldDir, worldUp );
				worldPos = position.y < 0.5 ? start: end;

				// height offset
				float hw = linewidth * 0.5;
				worldPos.xyz += position.x < 0.0 ? hw * worldUp : - hw * worldUp;

				// don't extend the line if we're rendering dashes because we
				// won't be rendering the endcaps
				#ifndef USE_DASH

					// cap extension
					worldPos.xyz += position.y < 0.5 ? - hw * worldDir : hw * worldDir;

					// add width to the box
					worldPos.xyz += worldFwd * hw;

					// endcaps
					if ( position.y > 1.0 || position.y < 0.0 ) {

						worldPos.xyz -= worldFwd * 2.0 * hw;

					}

				#endif

				// project the worldpos
				vec4 clip = projectionMatrix * worldPos;

				// shift the depth of the projected points so the line
				// segments overlap neatly
				vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;
				clip.z = clipPose.z * clip.w;

			#else

				vec2 offset = vec2( dir.y, - dir.x );
				// undo aspect ratio adjustment
				dir.x /= aspect;
				offset.x /= aspect;

				// sign flip
				if ( position.x < 0.0 ) offset *= - 1.0;

				// endcaps
				if ( position.y < 0.0 ) {

					offset += - dir;

				} else if ( position.y > 1.0 ) {

					offset += dir;

				}

				// adjust for linewidth
				offset *= linewidth;

				// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
				offset /= resolution.y;

				// select end
				vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

				// back to clip space
				offset *= clip.w;

				clip.xy += offset;

			#endif

			gl_Position = clip;

			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

			#include <logdepthbuf_vertex>
			#include <clipping_planes_vertex>
			#include <fog_vertex>

		}
		`,fragmentShader:`
		uniform vec3 diffuse;
		uniform float opacity;
		uniform float linewidth;

		#ifdef USE_DASH

			uniform float dashOffset;
			uniform float dashSize;
			uniform float gapSize;

		#endif

		varying float vLineDistance;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#include <common>
		#include <color_pars_fragment>
		#include <fog_pars_fragment>
		#include <logdepthbuf_pars_fragment>
		#include <clipping_planes_pars_fragment>

		vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

			float mua;
			float mub;

			vec3 p13 = p1 - p3;
			vec3 p43 = p4 - p3;

			vec3 p21 = p2 - p1;

			float d1343 = dot( p13, p43 );
			float d4321 = dot( p43, p21 );
			float d1321 = dot( p13, p21 );
			float d4343 = dot( p43, p43 );
			float d2121 = dot( p21, p21 );

			float denom = d2121 * d4343 - d4321 * d4321;

			float numer = d1343 * d4321 - d1321 * d4343;

			mua = numer / denom;
			mua = clamp( mua, 0.0, 1.0 );
			mub = ( d1343 + d4321 * ( mua ) ) / d4343;
			mub = clamp( mub, 0.0, 1.0 );

			return vec2( mua, mub );

		}

		void main() {

			float alpha = opacity;
			vec4 diffuseColor = vec4( diffuse, alpha );

			#include <clipping_planes_fragment>

			#ifdef USE_DASH

				if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

				if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

			#endif

			#ifdef WORLD_UNITS

				// Find the closest points on the view ray and the line segment
				vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
				vec3 lineDir = worldEnd - worldStart;
				vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

				vec3 p1 = worldStart + lineDir * params.x;
				vec3 p2 = rayEnd * params.y;
				vec3 delta = p1 - p2;
				float len = length( delta );
				float norm = len / linewidth;

				#ifndef USE_DASH

					#ifdef USE_ALPHA_TO_COVERAGE

						float dnorm = fwidth( norm );
						alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

					#else

						if ( norm > 0.5 ) {

							discard;

						}

					#endif

				#endif

			#else

				#ifdef USE_ALPHA_TO_COVERAGE

					// artifacts appear on some hardware if a derivative is taken within a conditional
					float a = vUv.x;
					float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
					float len2 = a * a + b * b;
					float dlen = fwidth( len2 );

					if ( abs( vUv.y ) > 1.0 ) {

						alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

					}

				#else

					if ( abs( vUv.y ) > 1.0 ) {

						float a = vUv.x;
						float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
						float len2 = a * a + b * b;

						if ( len2 > 1.0 ) discard;

					}

				#endif

			#endif

			#include <logdepthbuf_fragment>
			#include <color_fragment>

			gl_FragColor = vec4( diffuseColor.rgb, alpha );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>
			#include <fog_fragment>
			#include <premultiplied_alpha_fragment>

		}
		`};var eo=class extends n{constructor(e){super({type:`LineMaterial`,uniforms:at.clone(In.line.uniforms),vertexShader:In.line.vertexShader,fragmentShader:In.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(e)}get color(){return this.uniforms.diffuse.value}set color(e){this.uniforms.diffuse.value=e}get worldUnits(){return`WORLD_UNITS`in this.defines}set worldUnits(e){e===!0!==this.worldUnits&&(this.needsUpdate=!0),e===!0?this.defines.WORLD_UNITS=``:delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(e){this.uniforms.linewidth&&(this.uniforms.linewidth.value=e)}get dashed(){return`USE_DASH`in this.defines}set dashed(e){e===!0!==this.dashed&&(this.needsUpdate=!0),e===!0?this.defines.USE_DASH=``:delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(e){this.uniforms.dashScale.value=e}get dashSize(){return this.uniforms.dashSize.value}set dashSize(e){this.uniforms.dashSize.value=e}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(e){this.uniforms.dashOffset.value=e}get gapSize(){return this.uniforms.gapSize.value}set gapSize(e){this.uniforms.gapSize.value=e}get opacity(){return this.uniforms.opacity.value}set opacity(e){this.uniforms&&(this.uniforms.opacity.value=e)}get resolution(){return this.uniforms.resolution.value}set resolution(e){this.uniforms.resolution.value.copy(e)}get alphaToCoverage(){return`USE_ALPHA_TO_COVERAGE`in this.defines}set alphaToCoverage(e){this.defines&&(e===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),e===!0?this.defines.USE_ALPHA_TO_COVERAGE=``:delete this.defines.USE_ALPHA_TO_COVERAGE)}},to=new St,no=new u,ro=new u,io=new St,ao=new St,oo=new St,so=new u,co=new D,lo=new H,uo=new u,fo=new Ot,po=new Qe,mo=new St,ho,go;function _o(e,t,n){return mo.set(0,0,-t,1).applyMatrix4(e.projectionMatrix),mo.multiplyScalar(1/mo.w),mo.x=go/n.width,mo.y=go/n.height,mo.applyMatrix4(e.projectionMatrixInverse),mo.multiplyScalar(1/mo.w),Math.abs(Math.max(mo.x,mo.y))}function vo(e,t){let n=e.matrixWorld,r=e.geometry,i=r.attributes.instanceStart,a=r.attributes.instanceEnd,o=Math.min(r.instanceCount,i.count);for(let r=0,s=o;r<s;r++){lo.start.fromBufferAttribute(i,r),lo.end.fromBufferAttribute(a,r),lo.applyMatrix4(n);let o=new u,s=new u;ho.distanceSqToSegment(lo.start,lo.end,s,o),s.distanceTo(o)<go*.5&&t.push({point:s,pointOnLine:o,distance:ho.origin.distanceTo(s),object:e,face:null,faceIndex:r,uv:null,uv1:null})}}function yo(e,t,n){let r=t.projectionMatrix,i=e.material.resolution,a=e.matrixWorld,o=e.geometry,s=o.attributes.instanceStart,c=o.attributes.instanceEnd,l=Math.min(o.instanceCount,s.count),d=-t.near;ho.at(1,oo),oo.w=1,oo.applyMatrix4(t.matrixWorldInverse),oo.applyMatrix4(r),oo.multiplyScalar(1/oo.w),oo.x*=i.x/2,oo.y*=i.y/2,oo.z=0,so.copy(oo),co.multiplyMatrices(t.matrixWorldInverse,a);for(let t=0,o=l;t<o;t++){if(io.fromBufferAttribute(s,t),ao.fromBufferAttribute(c,t),io.w=1,ao.w=1,io.applyMatrix4(co),ao.applyMatrix4(co),io.z>d&&ao.z>d)continue;if(io.z>d){let e=io.z-ao.z,t=(io.z-d)/e;io.lerp(ao,t)}else if(ao.z>d){let e=ao.z-io.z,t=(ao.z-d)/e;ao.lerp(io,t)}io.applyMatrix4(r),ao.applyMatrix4(r),io.multiplyScalar(1/io.w),ao.multiplyScalar(1/ao.w),io.x*=i.x/2,io.y*=i.y/2,ao.x*=i.x/2,ao.y*=i.y/2,lo.start.copy(io),lo.start.z=0,lo.end.copy(ao),lo.end.z=0;let o=lo.closestPointToPointParameter(so,!0);lo.at(o,uo);let l=R.lerp(io.z,ao.z,o),f=l>=-1&&l<=1,p=so.distanceTo(uo)<go*.5;if(f&&p){lo.start.fromBufferAttribute(s,t),lo.end.fromBufferAttribute(c,t),lo.start.applyMatrix4(a),lo.end.applyMatrix4(a);let r=new u,i=new u;ho.distanceSqToSegment(lo.start,lo.end,i,r),n.push({point:i,pointOnLine:r,distance:ho.origin.distanceTo(i),object:e,face:null,faceIndex:t,uv:null,uv1:null})}}}var bo=class extends P{constructor(e=new $a,t=new eo({color:Math.random()*16777215})){super(e,t),this.isLineSegments2=!0,this.type=`LineSegments2`}computeLineDistances(){let e=this.geometry,t=e.attributes.instanceStart,n=e.attributes.instanceEnd,r=new Float32Array(2*t.count);for(let e=0,i=0,a=t.count;e<a;e++,i+=2)no.fromBufferAttribute(t,e),ro.fromBufferAttribute(n,e),r[i]=i===0?0:r[i-1],r[i+1]=r[i]+no.distanceTo(ro);let i=new Oe(r,2,1);return e.setAttribute(`instanceDistanceStart`,new d(i,1,0)),e.setAttribute(`instanceDistanceEnd`,new d(i,1,1)),this}raycast(e,t){let n=this.material.worldUnits,r=e.camera;if(r===null&&!n&&console.error(`LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.`),n===!1&&(this.material.resolution.x===0||this.material.resolution.y===0))return;let i=e.params.Line2===void 0?0:e.params.Line2.threshold||0;ho=e.ray;let a=this.matrixWorld,o=this.geometry,s=this.material;go=s.linewidth+i,o.boundingSphere===null&&o.computeBoundingSphere(),po.copy(o.boundingSphere).applyMatrix4(a);let c;if(c=n?go*.5:_o(r,Math.max(r.near,po.distanceToPoint(ho.origin)),s.resolution),po.radius+=c,ho.intersectsSphere(po)===!1)return;o.boundingBox===null&&o.computeBoundingBox(),fo.copy(o.boundingBox).applyMatrix4(a);let l;l=n?go*.5:_o(r,Math.max(r.near,fo.distanceToPoint(ho.origin)),s.resolution),fo.expandByScalar(l),ho.intersectsBox(fo)!==!1&&(n?vo(this,t):yo(this,r,t))}onBeforeRender(e){let t=this.material.uniforms;t&&t.resolution&&(e.getViewport(to),this.material.uniforms.resolution.value.set(to.z,to.w))}};function xo(e){return Math.floor((e?.length??0)/6)}function So(e,t,{kapasitet:n=0}={}){let r=xo(t),i=Math.max(r,n)+1,a=new Float32Array(i*6);return r>0&&a.set(t.length===r*6?t:Array.prototype.slice.call(t,0,r*6)),e.setPositions(a),e.instanceCount=r,r}var Co=.78,wo=.37,To=2.6,Eo=`#ff4d3d`;function Do(e){return!e||e.type===`formasjon`||e.harGlobe?!1:Number.isFinite(e.azimut)&&Number.isFinite(e.hoyde)}function Oo(e){return!Number.isFinite(e)||e<0||e>=1.15?null:[0,wo].map(t=>{let n=(e-t)/Co;return n<0||n>=1?{vei:0,opasitet:0}:{vei:1-(1-n)**3,opasitet:(1-n)**1.5}})}function ko({radius:e=25e3,avstand:t=null}={}){let r=t??e*.82,i=new be(1,1),a=new n({transparent:!0,depthWrite:!1,side:2,uniforms:{uFarge:{value:new O(Eo)},uR:{value:[0,0]},uA:{value:[0,0]},uStrek:{value:.02}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform vec3 uFarge;
      uniform float uR[2];
      uniform float uA[2];
      uniform float uStrek;
      varying vec2 vUv;

      void main() {
        vec2 q = (vUv - 0.5) * 2.0;
        float rq = length(q);
        if (rq > 1.0) discard;
        float a = 0.0;
        for (int i = 0; i < 2; i++) {
          if (uA[i] <= 0.0) continue;
          a += (1.0 - smoothstep(uStrek * 0.4, uStrek, abs(rq - uR[i]))) * uA[i];
        }
        if (a < 0.004) discard;
        gl_FragColor = vec4(uFarge, min(a, 0.92));
      }
    `}),o=new P(i,a);o.frustumCulled=!1,o.visible=!1;let s=new K;s.add(o);let c=900,l=55,u=null,d=0,f=1;function p(){let e=2*r*Math.tan(l*Math.PI/180/2)/c,t=104*e*1.12;o.scale.setScalar(t),d=12*e/t,f=104*e/t,a.uniforms.uStrek.value=To*e*2/t}return p(),{group:s,mesh:o,geometries:[i],materials:[a],start({azimut:e,hoyde:t}={}){if(!Number.isFinite(e)||!Number.isFinite(t))return!1;let[n,i,a]=Rt(e,t,r);return o.position.set(n,i,a),u=null,o.visible=!0,!0},update(e,t=null){if(!o.visible||(e&&o.quaternion.copy(e.quaternion),!Number.isFinite(t)))return;u===null&&(u=t);let n=Oo(t-u);if(!n)o.visible=!1,u=null;else for(let e=0;e<2;e++)a.uniforms.uR.value[e]=d+(f-d)*n[e].vei,a.uniforms.uA.value[e]=n[e].opasitet},settSkjermHoyde(e,t=55){!Number.isFinite(e)||e<1||(c=e,l=t,p())},stopp(){o.visible=!1,u=null},get aktiv(){return o.visible},dispose(){i.dispose(),a.dispose()}}}function Ao({widthM:e,heightM:t,exaggeration:n=1.15}){let r=e/2,i=t/2;return{widthM:e,heightM:t,exaggeration:n,toWorld(e,t,a=0){return[e-r,a*n,t-i]},toSvg(e,t){return{x:e+r,y:t+i}},elevToWorldY(e){return e*n},worldYToElev(e){return e/n},uvOf(n,r){return[n/e,1-r/t]}}}function jo(e,t=512){let n=Math.max(e.cols,e.rows);if(n<=t)return e;let r=Math.abs(e.transform.pixelWidth)*Math.ceil(n/t);return Ft(e,r)}function Mo(e,t,{skirtDropM:n=40}={}){let{data:r,cols:i,rows:a,transform:o,noData:s}=e,c=o.pixelWidth,l=o.pixelHeight,u=i*a,d=2*i+2*(a-2),f=new Float32Array((u+d)*3),p=new Float32Array((u+d)*2),m=1/0,h=-1/0;for(let e=0;e<a;e++)for(let n=0;n<i;n++){let a=e*i+n,o=r[a];o!==s&&Number.isFinite(o)||(o=0),o<m&&(m=o),o>h&&(h=o);let u=n*c,d=e*l,[g,_,v]=t.toWorld(u,d,o);f[a*3]=g,f[a*3+1]=_,f[a*3+2]=v;let[y,b]=t.uvOf(u,d);p[a*2]=y,p[a*2+1]=b}Number.isFinite(m)||(m=0,h=0);let g=[];for(let e=0;e<i;e++)g.push(e);for(let e=1;e<a-1;e++)g.push(e*i+i-1),g.push(e*i);for(let e=0;e<i;e++)g.push((a-1)*i+e);let _=n*t.exaggeration,v=new Map;g.forEach((e,t)=>{let n=u+t;f[n*3]=f[e*3],f[n*3+1]=f[e*3+1]-_,f[n*3+2]=f[e*3+2],p[n*2]=p[e*2],p[n*2+1]=p[e*2+1],v.set(e,n)});let y=(i-1)*(a-1),b=2*(i-1)+2*(a-1),x=new Uint32Array((y+b)*6),S=0;for(let e=0;e<a-1;e++)for(let t=0;t<i-1;t++){let n=e*i+t,r=n+1,a=n+i,o=a+1;x[S++]=n,x[S++]=a,x[S++]=r,x[S++]=r,x[S++]=a,x[S++]=o}let C=(e,t)=>{let n=v.get(e),r=v.get(t);x[S++]=e,x[S++]=n,x[S++]=t,x[S++]=t,x[S++]=n,x[S++]=r};for(let e=0;e<i-1;e++)C(e+1,e);for(let e=0;e<i-1;e++)C((a-1)*i+e,(a-1)*i+e+1);for(let e=0;e<a-1;e++)C(e*i,(e+1)*i);for(let e=0;e<a-1;e++)C((e+1)*i+i-1,e*i+i-1);return{positions:f,uvs:p,indices:x,cols:i,rows:a,minElev:m,maxElev:h}}function No(e,t,n,{skirtDropM:r=40,blokk:i=!1}={}){let a=jo(e),o=Mo(a,t,{skirtDropM:r}),s=a.cols*a.rows,c=o.positions.length/3,l=new Float32Array(c),u=Math.max(90,Math.max(t.widthM,t.heightM)*.022),d=(o.minElev-u)*t.exaggeration;for(let e=s;e<c;e++)l[e]=1,i&&(o.positions[e*3+1]=d);let f=new S;f.setAttribute(`aKant`,new U(l,1)),f.setAttribute(`position`,new U(o.positions,3)),f.setAttribute(`uv`,new U(o.uvs,2)),f.setIndex(new U(o.indices,1)),f.computeBoundingSphere();let p=new ce({map:n,side:2}),m=new P(f,p);return m.frustumCulled=!1,{mesh:m,geometry:f,material:p,minElev:o.minElev,maxElev:o.maxElev,bunnY:d,dem:a}}var Po=[`user-layer`,`annotation-layer`,`track-layer`,`measure-layer`,`stifinner-layer`,`hydro-layer`],Fo=`data-layer`;function Io(e){return $t(e,RegExp(`<g\\b[^>]*${Fo}="kontur"[^>]*>`))}function Lo(e){let t=$t(e,/<g\b[^>]*id="hillshade-layer"[^>]*>/);return t=$t(t,/<g\b[^>]*data-ghost-relief[^>]*>/),t.replace(/<image\b[^>]*(?:id="hillshade-layer"|data-ghost-relief)[^>]*\/?>(<\/image>)?/g,``)}var Ro=[RegExp(`<g\\b[^>]*${Fo}="parkering"[^>]*>`),RegExp(`<g\\b[^>]*${Fo}="holdeplass"[^>]*>`),/<g\b[^>]*data-iso="554"[^>]*>/,RegExp(`<g\\b[^>]*${Fo}="bymasse"[^>]*>`)];function zo(e){let t=e;for(let e of Ro)t=$t(t,e);return t}function Bo(e){let t=Qt(e,Po);return t=Io(t),t=Lo(t),t=zo(t),t.includes(`xmlns:xlink`)||(t=t.replace(/<svg\b([^>]*)>/,`<svg$1 xmlns:xlink="http://www.w3.org/1999/xlink">`)),t}function Vo(e){let t=e?.capabilities?.maxTextureSize??4096,n=typeof navigator<`u`?navigator.deviceMemory??4:4;return t>=8192&&n>=6?4096:2048}var Ho=1024;function Uo(e){let t=e?.image;if(!t||!t.width||!t.height)return!1;try{let e=t.getContext(`2d`);if(!e)return!1;let n=t.width,r=t.height,i=[[n>>1,r>>1],[n>>2,r>>2],[n*3>>2,r>>2],[n>>2,r*3>>2],[n*3>>2,r*3>>2]];for(let[t,n]of i)if(e.getImageData(t,n,1,1).data[3]!==0)return!1;return!0}catch{return!1}}var Wo=`#fffbf0`;function Go(e,t,n){return e.replace(/<svg\b([^>]*)>/,(e,r)=>`<svg${r.replace(/\s(?:width|height|preserveAspectRatio)="[^"]*"/g,``)} width="${Math.max(1,Math.round(t))}" height="${Math.max(1,Math.round(n))}" preserveAspectRatio="none">`)}async function Ko(e,{wPx:t,hPx:n}){let r=Go(Bo(e),t,n),i=new Blob([r],{type:`image/svg+xml;charset=utf-8`}),a=URL.createObjectURL(i),o=new Image;try{await new Promise((e,t)=>{o.onload=e,o.onerror=()=>t(Error(`SVG-rasterisering feilet`)),o.src=a})}catch(e){throw URL.revokeObjectURL(a),e}return{img:o,bytes:r.length,dispose:()=>URL.revokeObjectURL(a)}}async function qo(e,{sizePx:t=4096}={}){let{tiles:n=[],widthM:r,heightM:i}=e??{};if(!n.length||!(r>0)||!(i>0))throw Error(`Tomt tekstur-utsnitt`);let a=(await Promise.allSettled(n.map(e=>Ko(e.svg,{wPx:e.w/r*t,hPx:e.h/i*t}).then(t=>({...t,rect:e}))))).filter(e=>e.status===`fulfilled`).map(e=>e.value),o=n.length-a.length;if(!a.length)throw Error(`Ingen av ${n.length} kartfliser lot seg rasterisere`);o&&console.warn(`[3D] ${o} av ${n.length} kartfliser lot seg ikke rasterisere`);let s=null;return{background:e.background||Wo,tileCount:n.length,missing:o,bytes:a.reduce((e,t)=>e+t.bytes,0),draw(e,t){for(let n of a)e.drawImage(n.img,n.rect.x/r*t,n.rect.y/i*t,n.rect.w/r*t,n.rect.h/i*t)},shade(e){return!s&&e&&(s=Xo(e)),s},dispose(){for(let e of a)e.dispose()}}}function Jo(e,t,{sizePx:n,renderer:r,night:i=!1}={}){let a=n??Vo(r),o=document.createElement(`canvas`);o.width=a,o.height=a;let s=o.getContext(`2d`);if(!s)throw Error(`Canvas-context utilgjengelig`);s.fillStyle=e.background||Wo,s.fillRect(0,0,a,a),e.draw(s,a),t&&Zo(s,e.shade(t),a,i);let c=new y(o);return c.colorSpace=ye,c.minFilter=We,c.generateMipmaps=!0,r?.capabilities?.getMaxAnisotropy&&(c.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy())),c}async function Yo(e,t,{sizePx:n,renderer:r,night:i=!1}={}){let a=n??Vo(r),o=await qo(e,{sizePx:a});try{return Jo(o,t,{sizePx:a,renderer:r,night:i})}finally{o.dispose()}}function Xo(e){let t=Yt(e),n=document.createElement(`canvas`);n.width=t.cols,n.height=t.rows;let r=n.getContext(`2d`);return r?(r.putImageData(new ImageData(t.rgba,t.cols,t.rows),0,0),n):null}function Zo(e,t,n,r=!1){t&&(e.save(),e.globalCompositeOperation=r?`screen`:`multiply`,e.globalAlpha=r?.3:.55,e.imageSmoothingEnabled=!0,e.drawImage(t,0,0,n,n),e.restore())}function Qo(e){let t=Yt(e),n=document.createElement(`canvas`);n.width=t.cols,n.height=t.rows;let r=n.getContext(`2d`);r.fillStyle=`#fffbf0`,r.fillRect(0,0,t.cols,t.rows);let i=document.createElement(`canvas`);i.width=t.cols,i.height=t.rows,i.getContext(`2d`).putImageData(new ImageData(t.rgba,t.cols,t.rows),0,0),r.globalCompositeOperation=`multiply`,r.drawImage(i,0,0);let a=new y(n);return a.colorSpace=ye,a}var $o=`#3d7ec9`,es=`#dbe9f5`,ts=`#cfe0ee`,ns=`#070b1a`,rs=`#1a2947`,is=`#111a30`;function as({radius:e=25e3}={}){let t=new ut(e,24,12),r=new n({side:1,depthWrite:!1,uniforms:{uZenith:{value:new O($o)},uHorizon:{value:new O(es)},uSolRetn:{value:new u(0,1,0)},uSolPaa:{value:0},uSolGlod:{value:new O(`#fff1d6`)}},vertexShader:`
      varying float vH;
      varying vec3 vRetn;
      void main() {
        vRetn = position;
        vH = normalize(position).y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform vec3 uZenith;
      uniform vec3 uHorizon;
      uniform vec3 uSolRetn;
      uniform vec3 uSolGlod;
      uniform float uSolPaa;
      varying float vH;
      varying vec3 vRetn;
      void main() {
        float t = smoothstep(-0.03, 0.38, vH);
        vec3 himmel = mix(uHorizon, uZenith, t);
        // Fugleperspektivet ser under horisonten: litt fall der gir arket et rom.
        himmel = mix(himmel, uHorizon * vec3(0.66, 0.74, 0.82), smoothstep(0.05, -0.75, vH));
        float c = max(dot(normalize(vRetn), uSolRetn), 0.0);
        himmel = mix(himmel, uSolGlod, (pow(c, 14.0) * 0.45 + pow(c, 180.0) * 0.5) * uSolPaa);
        himmel = mix(himmel, vec3(1.0, 0.98, 0.92), smoothstep(0.99955, 0.9998, c) * uSolPaa);
        gl_FragColor = vec4(himmel, 1.0);
        #include <colorspace_fragment>
      }
    `}),i=new P(t,r);return i.frustumCulled=!1,i.renderOrder=-1,{mesh:i,geometry:t,material:r,settDag({horisont:e,senit:t,sol:n=null,glod:i=null}){r.uniforms.uZenith.value.setRGB(...t,`srgb`),r.uniforms.uHorizon.value.setRGB(...e,`srgb`),r.uniforms.uSolPaa.value=+!!n,n&&r.uniforms.uSolRetn.value.set(...n),i&&r.uniforms.uSolGlod.value.setRGB(...i)},setNight(e){e&&(r.uniforms.uSolPaa.value=0),r.uniforms.uZenith.value.set(e?ns:$o),r.uniforms.uHorizon.value.set(e?rs:es)}}}function os(e){return new Xe(new O(ts),e*.6,e*2.6)}var ss=1.6,cs=.055;function ls({radius:e=25e3,avstand:t=null}={}){return hs({radius:e,avstand:t??e*.82,grader:ss,farge:`#ffd35c`,jordskinn:1,ring:!0})}function us({radius:e=25e3,avstand:t=null}={}){return hs({radius:e,avstand:t??e*.82,grader:ss,farge:`#fdf6df`,jordskinn:cs,ring:!0})}var ds=46,fs=1.8,ps=2.6,ms=5;function hs({radius:e=25e3,avstand:t=null,grader:r=ss,farge:i=`#ffffff`,jordskinn:a=cs,ring:o=!1}={}){let s=t??e*.82,c=new be(1,1),l=new n({transparent:!0,depthWrite:!1,side:2,uniforms:{uLysAndel:{value:.75},uLysside:{value:0},uFarge:{value:new O(i)},uJordskinn:{value:a},uSkive:{value:1},uRing:{value:+!!o},uRingR:{value:0},uRingStrek:{value:.02},uTid:{value:0},uPeriode:{value:ps}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uLysAndel;
      uniform float uLysside;
      uniform vec3 uFarge;
      uniform float uJordskinn;
      uniform float uSkive;
      uniform float uRing;
      uniform float uRingR;
      uniform float uRingStrek;
      uniform float uTid;
      uniform float uPeriode;
      varying vec2 vUv;

      void main() {
        // Planets enheter: q i [-1, 1]². Skiva selv har radius uSkive; resten
        // av planet er luft, og der ligger eventuelt ringen.
        vec2 q = (vUv - 0.5) * 2.0;
        float rq = length(q);
        if (rq > 1.0) discard;

        // RINGEN: en pulserende ripple rundt legemet, som en radar-ping.
        //
        // Den er en AFFORDANSE og ikke pynt: den sier «dette kan du trykke på»,
        // og på en natthimmel er bevegelse det eneste øyet finner av seg selv.
        // Tre lag: et svakt FAST omriss, så det alltid er et mål å sikte på selv
        // i det øyeblikket pulsene er svakest, pluss to pulser som utvider seg
        // utover og dør ut, et halvt omløp i utakt.
        //
        // GUARDEN rq > uSkive er ikke valgfri: uten den kan en puls som passerer
        // over legemet overskrive det, og da blinker Mars i stedet for å ligge
        // stille inni ringen sin.
        if (uRing > 0.5 && rq > uSkive) {
          float a = (1.0 - smoothstep(uRingStrek * 0.45, uRingStrek, abs(rq - uRingR))) * 0.30;
          float indre = uSkive + (uRingR - uSkive) * 0.25;
          for (int i = 0; i < 2; i++) {
            float f = fract(uTid / uPeriode + float(i) * 0.5);
            float rr = mix(indre, uRingR, f);
            float d = abs(rq - rr);
            // Dør ut mot ytterkanten, så pulsen forsvinner der den slutter i
            // stedet for å bli klippet av planet.
            a += (1.0 - smoothstep(uRingStrek * 0.45, uRingStrek, d)) * 0.62 * (1.0 - f);
          }
          if (a > 0.004) {
            gl_FragColor = vec4(uFarge, min(a, 0.9));
            return;
          }
          discard;
        }

        // Enhetsskiva: p i [-1, 1]². Alt utenfor r = 1 finnes ikke.
        vec2 p = q / uSkive;
        float r = length(p);
        if (r > 1.0) discard;

        // Roter inn i lyssidas system: u peker MOT den lyse randen.
        float c = cos(uLysside);
        float sn = sin(uLysside);
        // «Opp» dreid mot klokka med uLysside blir (-sin, cos).
        vec2 lys = vec2(-sn, c);
        float u = dot(p, lys);
        float v = dot(p, vec2(lys.y, -lys.x));

        // Terminatoren på en kule projisert på skiva er en halv ellipse:
        //   u_t = -cos(fasevinkel) * sqrt(1 - v²),  cos(fase) = 2k - 1
        // k = 1 gir u_t på venstre kant (alt lyst), k = 0 på høyre (alt mørkt),
        // k = 0,5 gir u_t = 0 — en rett skillelinje, altså halvmåne.
        float kant = sqrt(max(0.0, 1.0 - v * v));
        float ut = -(2.0 * uLysAndel - 1.0) * kant;
        // Mykning på tvers av terminatoren. Skalert med kant slik at overgangen
        // ikke blir en hard hakk der terminatoren møter randen.
        float myk = 0.035 + 0.10 * (1.0 - kant);
        float lyst = smoothstep(ut - myk, ut + myk, u);

        // Randen: en myk kant i stedet for en trappet sirkel. Bredden er i
        // skive-enheter, så den følger skalaen og ikke pikslene.
        float rand = 1.0 - smoothstep(0.965, 1.0, r);

        float styrke = mix(uJordskinn, 1.0, lyst);
        gl_FragColor = vec4(uFarge * (0.55 + 0.45 * styrke), styrke * rand);
      }
    `}),u=new P(c,l);u.frustumCulled=!1;let d=900,f=55,p=r;function m(){let e=2*s*Math.tan(f*Math.PI/180/2)/d,t=Math.max(2*s*Math.tan(p*Math.PI/180/2),ms*e),n=o?ds*e*1.18:0,r=Math.max(t,n);u.scale.setScalar(r),l.uniforms.uSkive.value=t/r,l.uniforms.uRingR.value=o?ds*e/r:0,l.uniforms.uRingStrek.value=fs*e*2/r}m();let h=new K;return h.add(u),{group:h,mesh:u,geometries:[c],materials:[l],sett(e){if(!e||!Number.isFinite(e.azimut)||!Number.isFinite(e.hoyde))return;let[t,n,r]=Rt(e.azimut,e.hoyde,s);u.position.set(t,n,r),l.uniforms.uLysAndel.value=Math.max(0,Math.min(1,e.lysAndel??.75)),l.uniforms.uLysside.value=Number.isFinite(e.lyssideVinkel)?e.lyssideVinkel:0,u.visible=e.hoyde>-2*Math.PI/180},update(e,t=null){e&&u.quaternion.copy(e.quaternion),Number.isFinite(t)&&(l.uniforms.uTid.value=t)},settSkjermHoyde(e,t=55){!Number.isFinite(e)||e<1||(d=e,f=t,m())},settGrader(e){!Number.isFinite(e)||e<=0||(p=e,m())},get skiveAndel(){return l.uniforms.uSkive.value},get ringAndel(){return l.uniforms.uRingR.value},dispose(){c.dispose(),l.dispose()}}}function gs(e){return Math.max(1.7,Math.min(6.2,5.5-.66*e))}function _s(e){return Math.max(.45,Math.min(1,1.1-.1*e))}var vs=-1*Math.PI/180,ys=.26,bs=1.7,xs=.85,Ss=2.6,Cs=Math.max(1,...He.map(e=>e.linjer.length)),ws=1.6,Ts=.45,Es=.02;function Ds({radius:e=25e3,lat:t=null,lon:i=null,dato:a=null,starCount:o=160,pikselForhold:s=1,tvingHimmel:c=!1}={}){let l=new K;l.visible=!1;let u=e*.9,d=Number.isFinite(t)&&Number.isFinite(i),f=[],p=[],m=[],h=new Map;if(d){let e=a??new Date,n=zt(e,i);for(let r=0;r<ze.length;r++){let i=ze[r],a=It(i.ra,i.dek,e),{azimut:o,hoyde:s}=Lt(a.ra,a.dek,n,t);if(s<vs)continue;let[c,l,d]=Rt(o,s,u);h.set(r,f.length/3),f.push(c,l,d),p.push(gs(i.mag)),m.push(_s(i.mag))}}else{let e=Os(1337);for(let t=0;t<o;t++){let t=e()*Math.PI*2,n=.12+e()*.88,r=Math.sqrt(Math.max(0,1-n*n));f.push(Math.cos(t)*r*u,n*u,Math.sin(t)*r*u),p.push(1.6+e()*1.6),m.push(.55+e()*.4)}}let g=new S;g.setAttribute(`position`,new U(new Float32Array(f),3)),g.setAttribute(`storrelse`,new U(new Float32Array(p),1)),g.setAttribute(`styrke`,new U(new Float32Array(m),1));let _=new n({transparent:!0,depthWrite:!1,blending:2,uniforms:{uFarge:{value:new O(`#ffeec4`)},uPikselForhold:{value:Math.max(1,s)}},vertexShader:`
      attribute float storrelse;
      attribute float styrke;
      uniform float uPikselForhold;
      varying float vStyrke;
      void main() {
        vStyrke = styrke;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = storrelse * uPikselForhold;
      }
    `,fragmentShader:`
      uniform vec3 uFarge;
      varying float vStyrke;
      void main() {
        // Rund prikk med myk kant. Uten dette er hver stjerne en firkant, og
        // det ser man på de lyseste.
        float d = length(gl_PointCoord - vec2(0.5));
        float a = (1.0 - smoothstep(0.22, 0.5, d)) * vStyrke;
        if (a <= 0.0) discard;
        gl_FragColor = vec4(uFarge, a);
      }
    `}),v=new Ce(g,_);v.frustumCulled=!1,l.add(v);let y=[g],b=[_],x=[],C=null,w=null,T=null,E=e=>{let t=[];for(let[n,r]of e){let e=h.get(n),i=h.get(r);e!=null&&i!=null&&(t.push(f[e*3],f[e*3+1],f[e*3+2]),t.push(f[i*3],f[i*3+1],f[i*3+2]))}return t};if(d){let e=E(r);if(e.length){let t=new $a;So(t,e);let n=new eo({color:new O(`#9fb6d8`),linewidth:bs,transparent:!0,opacity:ys,depthWrite:!1}),r=new bo(t,n);r.frustumCulled=!1,l.add(r),y.push(t),b.push(n),x.push(n)}C=new $a,So(C,[],{kapasitet:Cs}),T=C.attributes.instanceStart.data.array;let t=new eo({color:new O(`#ffe9a3`),linewidth:Ss,transparent:!0,opacity:xs,depthWrite:!1});w=new bo(C,t),w.frustumCulled=!1,w.visible=!1,l.add(w),y.push(C),b.push(t),x.push(t)}let D=new Map;if(d)for(let t of xt){let n=hs({radius:e,avstand:e*.86,grader:Ts,farge:t.farge,jordskinn:Es,ring:I(t.id)});n.mesh.visible=!1,l.add(n.group),y.push(...n.geometries),b.push(...n.materials),D.set(t.id,n)}let k=null,A=!!c;function j(e){if(!d)return[];let n=ue({lat:t,lon:i,dato:e,tving:A}),r=new Set;for(let e of n){let t=D.get(e.id);t&&(r.add(e.id),e.id===k?t.mesh.visible=!1:t.sett({azimut:e.azimut,hoyde:e.hoyde,lysAndel:e.lysAndel,lyssideVinkel:0}))}for(let[e,t]of D)r.has(e)||(t.mesh.visible=!1);return n}let M=j(a??new Date),N=ls({radius:e});l.add(N.group),y.push(...N.geometries),b.push(...N.materials);let ee=()=>{if(!d){N.mesh.visible=!1;return}let e=Bt({lat:t,lon:i,dato:a??new Date}).sol;N.sett({azimut:e.azimut,hoyde:e.hoyde,lysAndel:1,lyssideVinkel:0}),N.mesh.visible=k!==`sol`},P=us({radius:e});l.add(P.group),y.push(...P.geometries),b.push(...P.materials);let te=()=>{P.sett(Bt({lat:t,lon:i,dato:a??new Date,tvingMane:A}).mane)};d?te():P.sett({azimut:2.3,hoyde:.67,lysAndel:.5,lyssideVinkel:Math.PI/2}),d?ee():N.mesh.visible=!1;let F=ko({radius:e});return l.add(F.group),y.push(...F.geometries),b.push(...F.materials),{group:l,mane:P,sol:N,get stjerneAntall(){return f.length/3},get astronomisk(){return d},get synligeStjerner(){return new Set(h.keys())},get synligePlaneter(){return M},settPlaneter:j,geometries:y,materials:b,textures:[],setNight(e){l.visible=!!e,e||F.stopp()},update(e,t=null){N.update(e,t),P.update(e,t);for(let n of D.values())n.update(e,t);F.update(e,t)},startValgRipple(e){return F.start(e??{})},stoppValgRipple(){F.stopp()},get valgRippleAktiv(){return F.aktiv},planetSkive(e){return D.get(e)??null},settGlobeLegeme(e){k=e??null},settSol:ee,settTvingHimmel(e){A=!!e,d&&(te(),M=j(a??new Date))},get tvingHimmel(){return A},setResolution(e,t){for(let n of x)n.resolution.set(e,t);P.settSkjermHoyde(t,Kt(e,t));for(let n of D.values())n.settSkjermHoyde(t,Kt(e,t));F.settSkjermHoyde(t,Kt(e,t))},settValgt(e){let t=g.getAttribute(`storrelse`),n=g.getAttribute(`styrke`);for(let[e,r]of h){let i=ze[e].mag;t.array[r]=gs(i),n.array[r]=_s(i)}if(e?.stjerner?.length)for(let r of e.stjerner){let e=h.get(r);e!=null&&(t.array[e]*=ws,n.array[e]=1)}if(t.needsUpdate=!0,n.needsUpdate=!0,!w)return;let r=e?.linjer??[],i=E(r),a=Math.min(i.length/6,Cs);if(C.instanceCount=a,!a)w.visible=!1;else{for(let e=0;e<a*6;e++)T[e]=i[e];C.attributes.instanceStart.data.needsUpdate=!0,C.boundingSphere=null,w.visible=!0}},dispose(){for(let e of y)e.dispose();for(let e of b)e.dispose()}}}function Os(e){return function(){e|=0,e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}function ks({widthM:e,heightM:t,toppY:n=2200,maks:r=700}={}){let i=new K;i.visible=!1;let a=e*1.6,o=t*1.6,s=Math.max(600,n),c=Os(4711),l=new Float32Array(r*3),u=new Float32Array(r);for(let e=0;e<r;e++)l[e*3]=(c()-.5)*a,l[e*3+1]=c()*s,l[e*3+2]=(c()-.5)*o,u[e]=.7+c()*.6;let d=new S,f=new U(l,3);d.setAttribute(`position`,f),d.setDrawRange(0,0);let p=new z({color:new O(`#ffffff`),size:3.2,sizeAttenuation:!1,transparent:!0,opacity:.62,depthWrite:!1,fog:!1}),h=new Ce(d,p);h.frustumCulled=!1,h.visible=!1,i.add(h);let _=new Float32Array(r*2*3),v=new S,y=new U(_,3);v.setAttribute(`position`,y),v.setDrawRange(0,0);let b=new g({color:new O(`#cfe0ee`),transparent:!0,opacity:.5,depthWrite:!1,fog:!1}),x=new m(v,b);x.frustumCulled=!1,x.visible=!1,i.add(x);let C={regn:{fall:300,drift:.3,strek:95,opacity:.48,farge:`#cfe0ee`,punkt:!1},sludd:{fall:190,drift:.42,strek:50,opacity:.55,farge:`#e4eef8`,punkt:!1},sno:{fall:70,drift:.7,strek:0,opacity:.62,farge:`#ffffff`,punkt:!0}},w=null,T=0;return{group:i,geometries:[d,v],materials:[p,b],setNedbor(e,t){if(w=C[e]?e:null,T=w?Math.max(0,Math.min(r,Math.round(t||0))):0,i.visible=T>0,!w){h.visible=!1,x.visible=!1,d.setDrawRange(0,0),v.setDrawRange(0,0);return}let n=C[w];h.visible=n.punkt,x.visible=!n.punkt,d.setDrawRange(0,n.punkt?T:0),v.setDrawRange(0,n.punkt?0:T*2),n.punkt?(p.opacity=n.opacity,p.color.set(n.farge)):(b.opacity=n.opacity,b.color.set(n.farge))},update(e,t=0,n=0){if(!T||!w)return;let r=C[w],i=t*r.fall*r.drift,c=n*r.fall*r.drift;for(let t=0;t<T;t++){let n=t*3;l[n+1]-=r.fall*u[t]*e,l[n]+=i*e,l[n+2]+=c*e,l[n+1]<0&&(l[n+1]=s,l[n]=(l[n]+a*1.5)%a-a/2,l[n+2]=(l[n+2]+o*1.5)%o-o/2)}if(r.punkt){f.needsUpdate=!0;return}let d=r.strek,p=-i,m=r.fall,h=-c,g=Math.hypot(p,m,h)||1,v=p/g*d,b=m/g*d,x=h/g*d;for(let e=0;e<T;e++){let t=e*3,n=e*6;_[n]=l[t],_[n+1]=l[t+1],_[n+2]=l[t+2],_[n+3]=l[t]+v,_[n+4]=l[t+1]+b,_[n+5]=l[t+2]+x}y.needsUpdate=!0},dispose(){d.dispose(),v.dispose(),p.dispose(),b.dispose()}}}function As({toppY:e=2e3,lengde:t=1400,former:n=3,ledd:r=9}={}){let i=new K;i.visible=!1;let a=Os(913),o=[];for(let e=0;e<n;e++){let e=[],n=0,i=0,s=0;for(let o=0;o<r;o++){let c=i-t/r,l=n+(a()-.5)*t*.16,u=s+(a()-.5)*t*.1;if(e.push(n,i,s,l,c,u),n=l,i=c,s=u,o===Math.floor(r*.45)){let o=n,c=i,l=s;for(let n=0;n<2;n++){let n=o+(a()-.35)*t*.22,i=c-t/r*.7,s=l+(a()-.5)*t*.12;e.push(o,c,l,n,i,s),o=n,c=i,l=s}}}let c=new S;c.setAttribute(`position`,new U(new Float32Array(e),3)),o.push(c)}let s=new g({color:new O(`#f4f8ff`),transparent:!0,opacity:.95,depthWrite:!1,fog:!1}),c=o.map(e=>{let t=new m(e,s);return t.frustumCulled=!1,t.visible=!1,i.add(t),t}),l=0;return{group:i,geometries:o,materials:[s],blink(t,n,r=e,a=0){for(let e of c)e.visible=!1;l=(l+1)%c.length;let o=c[l];o.position.set(t,r,n),o.rotation.y=a,o.visible=!0,i.visible=!0},slukk(){i.visible=!1;for(let e of c)e.visible=!1},dispose(){for(let e of o)e.dispose();s.dispose()}}}function js(e,t,n,r){let i=new Re(e,t,n,r,Ye);return i.minFilter=L,i.magFilter=L,i.unpackAlignment=1,i.needsUpdate=!0,i}function Ms(e,t,{ekvidistanse:n=20,demFint:r=e}={}){let i=an(r,{overdrivelse:t.exaggeration}),a=js(i.data,i.cols,i.rows,q),o=tn(e),s=new Uint8Array(e.cols*e.rows),c=js(s,e.cols,e.rows,W),l=js(new Uint8Array(4),1,1,q),d=l,f=e=>new le(t.widthM/Math.abs(e.transform.pixelWidth)/e.cols,t.heightM/Math.abs(e.transform.pixelHeight)/e.rows),p=e=>new le(.5/e.cols,.5/e.rows),m={uNormaler:{value:a},uSlagskygge:{value:c},uMaske:{value:l},uRuteSkala:{value:f(e)},uRuteForskyv:{value:p(e)},uFinSkala:{value:f(r)},uFinForskyv:{value:p(r)},uReis:{value:1},uVekst:{value:1},uModellSkygge:{value:l},uModellPaa:{value:1},uTreRekk:{value:1},uSol:{value:new u},uSolFarge:{value:new O},uOmgivelse:{value:new O},uHorisont:{value:new O},uLysPaa:{value:1},uKurver:{value:0},uEkvidistanse:{value:n},uOverdrivelse:{value:t.exaggeration},uVannStyrke:{value:0},uSkydekke:{value:0},uTid:{value:0},uNatt:{value:0}},h={horisont:[0,0,0],senit:[0,0,0]};function g(e,t){o(e,t,s),c.needsUpdate=!0;let[n,r,i]=rn(e,Math.max(t,.5));m.uSol.value.set(n,r,i);let a=en(t),l=.58/Math.max(r,.42);m.uSolFarge.value.setRGB(...a.sol.map(e=>e*l)),m.uOmgivelse.value.setRGB(...a.omgivelse),m.uHorisont.value.setRGB(...a.horisont,`srgb`),h.horisont=a.horisont,h.senit=a.senit}return g(on.azimut,on.hoyde),{uniforms:m,settSol:g,settFjellRundt(t){o=tn(e,{rundt:t})},get farger(){return h},get skygge(){return s},settMaske({data:e,px:t}){d=js(e,t,t,q),m.uMaske.value=d},festTil(e){let t=e.onBeforeCompile;e.onBeforeCompile=(e,n)=>{t?.(e,n),Object.assign(e.uniforms,m),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
            attribute float aKant;
            varying float vKant;
            varying float vHoyde;
            uniform float uOverdrivelse;`).replace(`#include <project_vertex>`,`#include <project_vertex>
            vKant = aKant;
            vHoyde = position.y / uOverdrivelse;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
            varying float vKant;
            varying float vHoyde;
            uniform sampler2D uNormaler, uSlagskygge, uMaske, uModellSkygge;
            uniform float uModellPaa, uVekst, uTreRekk;
            uniform vec2 uRuteSkala, uRuteForskyv, uFinSkala, uFinForskyv;
            uniform float uReis;
            uniform vec3 uSol, uSolFarge, uOmgivelse, uHorisont;
            uniform float uLysPaa, uKurver, uEkvidistanse, uVannStyrke, uSkydekke, uTid, uNatt;
            float kurve(float h, float steg, float px) {
              float f = max(fwidth(h), 1e-4);
              float d = abs(fract(h / steg - 0.5) - 0.5) * steg / f;
              // Står kurvene tettere enn streken selv, tones de ut til ingenting.
              return (1.0 - smoothstep(px - 0.5, px + 0.7, d)) * smoothstep(2.5, 7.0, steg / f);
            }`).replace(`#include <color_fragment>`,`#include <color_fragment>
            {
              vec2 tk = vec2(vMapUv.x, 1.0 - vMapUv.y);
              vec2 rute = tk * uRuteSkala + uRuteForskyv;
              vec4 nt = texture2D(uNormaler, tk * uFinSkala + uFinForskyv);
              vec3 n = vec3(nt.r * 2.0 - 1.0, 0.0, nt.g * 2.0 - 1.0) * uReis;
              n.y = sqrt(max(0.02, 1.0 - dot(n.xz, n.xz)));
              vec4 maske = texture2D(uMaske, tk);
              float vann = smoothstep(0.42, 0.58, maske.r) * uVannStyrke;
              float snitt = step(0.004, vKant);

              // Snittflata: arket er en blokk, og kotene går tvers gjennom den.
              if (snitt > 0.5) {
                vec3 papir = mix(vec3(0.80, 0.73, 0.62), vec3(0.05, 0.07, 0.12), uNatt);
                float lag = kurve(vHoyde, uEkvidistanse * 2.0, 0.5) * 0.5;
                diffuseColor.rgb = mix(papir, papir * 0.55, lag);
                diffuseColor.rgb *= mix(1.0, 0.72, smoothstep(0.0, 1.0, vKant));
              } else {
                vec3 kart = diffuseColor.rgb;
                float s = mix(1.0, texture2D(uSlagskygge, rute).r, uReis);
                // Skyggene kommer med trærne og husene. Treskyggene tones også ut med
                // avstanden, som trærne selv.
                if (uModellPaa * uVekst > 0.001 && uNatt < 1.0) {
                  vec2 ms = texture2D(uModellSkygge, tk, 0.7).rg;
                  ms.g *= (1.0 - smoothstep(0.55, 1.0, distance(cameraPosition, vVerden) / uTreRekk));
                  s *= 1.0 - max(ms.r, ms.g) * uVekst * uReis;
                }
                float sol = max(dot(n, uSol), 0.0) * mix(s, 0.75, uSkydekke);
                float sokk = mix(1.0, mix(0.80, 1.10, nt.b), uReis);
                vec3 lys = uOmgivelse * (0.55 + 0.45 * n.y) * sokk + uSolFarge * sol;
                // Kartpapiret er nesten hvitt: lyset flates ut mot 1,1, ellers brenner solsiden.
                vec3 over = max(lys - 0.8, 0.0);
                lys = min(lys, vec3(0.8)) + over / (1.0 + over / 0.3);
                kart *= mix(vec3(1.0), lys, uLysPaa * (1.0 - vann * 0.75));

                if (uKurver > 0.0 && vann < 0.5) {
                  float liten = kurve(vHoyde, uEkvidistanse, 0.3) * mix(0.10, 0.27, smoothstep(0.55, 0.9, n.y));
                  float tell = kurve(vHoyde, uEkvidistanse * 5.0, 0.7) * mix(0.34, 0.58, smoothstep(0.55, 0.9, n.y));
                  vec3 blekk = mix(vec3(0.27, 0.095, 0.03) * mix(vec3(1.0), lys, uLysPaa), vec3(0.62, 0.42, 0.28), uNatt);
                  kart = mix(kart, blekk, max(liten, tell) * uKurver);
                }

                if (vann > 0.0) {
                  vec3 blikk = normalize(cameraPosition - vVerden);
                  vec2 p = vVerden.xz;
                  // Krusninger som er finere enn en piksel blir til støy: de
                  // tones ut med avstanden.
                  float naer = 1.0 - smoothstep(6.0, 40.0, length(fwidth(p)));
                  vec2 b = vec2(0.0);
                  b += vec2(0.86, 0.50) * cos(dot(p, vec2(0.86, 0.50)) * 0.060 + uTid * 0.9);
                  b += vec2(-0.42, 0.91) * cos(dot(p, vec2(-0.42, 0.91)) * 0.093 - uTid * 1.1);
                  b += vec2(0.17, -0.98) * cos(dot(p, vec2(0.17, -0.98)) * 0.151 + uTid * 1.4);
                  vec3 vn = normalize(vec3(b.x * 0.030 * naer, 1.0, b.y * 0.030 * naer));
                  float fresnel = 0.03 + 0.97 * pow(1.0 - max(dot(blikk, vn), 0.0), 5.0);
                  float m = maske.g * 255.0 * 4.0;
                  vec3 blaa = diffuseColor.rgb * mix(1.0, 0.92, smoothstep(0.0, 60.0, m));
                  blaa *= mix(vec3(1.0), 0.45 + 0.55 * vec3(s), uLysPaa * 0.55 * (1.0 - uSkydekke));
                  blaa = mix(blaa, uHorisont * mix(1.0, 0.16, uNatt), fresnel * 0.75);
                  // Vannlinjer: strandlinja gjentatt utover, som i eldre kobberstikk.
                  float fm = max(fwidth(m), 1e-3);
                  float linjer = 0.0;
                  linjer += (1.0 - smoothstep(0.4, 1.5, abs(m - 14.0) / fm)) * 0.55;
                  linjer += (1.0 - smoothstep(0.4, 1.5, abs(m - 34.0) / fm)) * 0.38;
                  linjer += (1.0 - smoothstep(0.4, 1.5, abs(m - 62.0) / fm)) * 0.24;
                  linjer *= 1.0 - smoothstep(4.0, 14.0, fm);
                  blaa = mix(blaa, mix(vec3(0.93, 0.98, 1.0) * mix(vec3(1.0), min(uOmgivelse + uSolFarge * s * 0.6, vec3(1.0)), uLysPaa), vec3(0.25, 0.42, 0.62), uNatt), linjer);
                  vec3 halv = normalize(blikk + uSol);
                  float glimt = pow(max(dot(vn, halv), 0.0), 420.0) * s * uLysPaa * (1.0 - uSkydekke);
                  blaa += uSolFarge * glimt * 0.9;
                  kart = mix(kart, blaa, vann);
                }
                diffuseColor.rgb = kart;
              }
            }`)},e.needsUpdate=!0},dispose(){a.dispose(),c.dispose(),l.dispose(),d!==l&&d.dispose()}}}var Ns=[`bygning`,`bymasse`,`vei-stor`,`vei-liten`,`vei-skogs`,`sti`,`tog`,`baner`,`idrettsanlegg`,`kirkegard`,`flyplass`,`lysloype`,`slalombakke`],Ps=e=>e.map(e=>`svg [data-layer="${e}"]`).join(`,`),Fs=`
svg{background:#000!important}
svg text,svg use,svg image{display:none!important}
svg [data-layer]{display:none!important}
svg>rect{fill:#000!important}
svg [data-layer="vann"],svg [data-layer="skog"],${Ps(Ns)}{display:inline!important;opacity:1!important}
svg [data-layer="skog"] *{fill:#0f0!important;stroke:none!important;opacity:1!important}
svg [data-layer="vann"] *{fill:#f00!important;stroke:none!important;opacity:1!important}
${Ps(Ns).split(`,`).map(e=>`${e} *`).join(`,`)}{fill:none!important;stroke:#00f!important;stroke-width:7px!important;vector-effect:none!important;stroke-dasharray:none!important;opacity:1!important}
svg [data-layer="bygning"] *,svg [data-layer="bymasse"] *{fill:#00f!important}
${Ps(Ns)}{mix-blend-mode:lighten!important}
`;function Is(e){let t=Bo(e);t=$t(t,/<g\b[^>]*data-label="[^"]*"[^>]*>/);let n=t.lastIndexOf(`</svg>`);return n<0?t:`${t.slice(0,n)}<style>${Fs}</style>${t.slice(n)}`}async function Ls(e){let t=URL.createObjectURL(new Blob([e],{type:`image/svg+xml;charset=utf-8`}));try{let e=new Image;return await new Promise((n,r)=>{e.onload=n,e.onerror=()=>r(Error(`Masken kunne ikke tegnes`)),e.src=t}),{img:e,slipp:()=>URL.revokeObjectURL(t)}}catch(e){throw URL.revokeObjectURL(t),e}}async function Rs({tiles:e,widthM:t,heightM:n},{px:r=1024}={}){let i=document.createElement(`canvas`);i.width=r,i.height=r;let a=i.getContext(`2d`,{willReadFrequently:!0});a.fillStyle=`#000`,a.fillRect(0,0,r,r);for(let i of e){let e=i.w/t*r,o=i.h/n*r;try{let{img:s,slipp:c}=await Ls(Go(Is(i.svg),e,o));a.drawImage(s,i.x/t*r,i.y/n*r,e,o),c()}catch{}}return zs(a.getImageData(0,0,r,r).data,r,(t+n)/2/r)}function zs(e,t,n){let r=t*t,i=new Uint8Array(r),a=new Uint8Array(r*4),o=0,s=0;for(let t=0;t<r;t++){let[n,r,c]=[e[t*4],e[t*4+1],e[t*4+2]],l=Math.max(0,n-r),u=Math.max(0,r-Math.max(n,c));l>127&&(i[t]=1,o++),u>127&&s++,a[t*4]=l,a[t*4+2]=u,a[t*4+3]=Math.max(0,c-Math.max(n,r))}if(o){let e=nn(i,t,t);for(let t=0;t<r;t++)a[t*4+1]=Math.min(255,Math.round(e[t]*n/4))}return{data:a,px:t,harVann:o>0,harSkog:s>0}}var Bs=150,Vs=e=>Math.sqrt(Math.min(1,Math.max(0,e)/Bs)),Hs=`(color.a * color.a * ${Bs}.0)`,Us=1024,Ws=3072,Gs=220,Ks=3,qs=Math.tan(8*Math.PI/180);function Js([e,t,n]){let r=Math.hypot(e,n);if(t<=0)return null;if(r<1e-6)return[0,0];let i=1/Math.max(t/r,qs);return[-e/r*i,-n/r*i]}function Ys({widthM:e,heightM:t,maksTekstur:n=Ws}){let r=Math.min(1,Math.min(n,Ws)/Math.max(e,t));return[Math.max(1,Math.round(e*r)),Math.max(1,Math.round(t*r))]}function Xs(e,t,n){return new B({uniforms:{uForskyv:t,uArk:n},vertexShader:`
      precision highp float;
      attribute vec3 position;
      ${e?`attribute mat4 instanceMatrix;`:`attribute vec4 color;`}
      uniform vec2 uForskyv, uArk;
      void main() {
        ${e?`vec4 fot = instanceMatrix * vec4(position.x, 0.0, position.z, 1.0);
        float h = position.y * instanceMatrix[1].y;`:`vec4 fot = vec4(position, 1.0);
        float h = ${Hs};`}
        gl_Position = vec4((fot.xz + uForskyv * max(h, 0.0)) / uArk * 2.0, 0.0, 1.0);
      }`,fragmentShader:`
      precision mediump float;
      void main() { gl_FragColor = vec4(${e?`0.0, 1.0`:`1.0, 0.0`}, 0.0, 1.0); }`,side:2,depthTest:!1,depthWrite:!1,blending:5,blendSrc:201,blendDst:201})}function Zs({renderer:e,coords:t,uniforms:n}){let r=new oe,i=new he,a={value:new le},o={value:new le(t.widthM,t.heightM)},s=Xs(!1,a,o),c=Xs(!0,a,o),l=Ys({widthM:t.widthM,heightM:t.heightM,maksTekstur:e.capabilities.maxTextureSize}),u=Math.min(1,Us/Math.max(...l)),d={},f=0,p=Ks,m=null;function g(e){if(d[e])return d[e];let[t,n]=e===`skarp`?l:l.map(e=>Math.max(1,Math.round(e*u))),r=new h(t,n,{format:T,depthBuffer:!1,generateMipmaps:!0,minFilter:We,magFilter:L});return d[e]=r}function _(t){let a=g(t),o=e.getRenderTarget();e.setRenderTarget(a),e.render(r,i),e.setRenderTarget(o),n.uModellSkygge.value=a.texture,m=t}return{get tegnet(){return m},leggTil(e){for(let t of e?.mesh.children??[]){let e;t.isInstancedMesh?(e=new Tt(t.geometry,c,0),e.instanceMatrix=t.instanceMatrix,e.count=t.count):e=new P(t.geometry,s),e.frustumCulled=!1,r.add(e)}f=0,p=Ks,m=null},fjern(e){let t=new Set(e?.mesh.children.map(e=>e.geometry));r.remove(...r.children.filter(e=>t.has(e.geometry))),m=null},solFlyttet(){f=performance.now(),p=0,m=null},oppdater(){if(m===`skarp`||!r.children.length&&!d.skarp)return;let e=Js(n.uSol.value.toArray());if(!e)return;let t=++p>Ks&&performance.now()-f>Gs;(t||m!==`grov`)&&(a.value.set(...e),_(t?`skarp`:`grov`))},dispose(){for(let e of Object.values(d))e.dispose();s.dispose(),c.dispose()}}}var Qs=16e3,$s=1.3,ec=10,tc=4.5,nc=400,rc=2e4,ic=4,ac=600,oc=700,sc=900,cc=2200;function lc({avstandM:e,valgtNaal:t=!1,fri:n=!0}){return t?1:!n||!Number.isFinite(e)?0:Math.min(1,Math.max(0,(sc-e)/450))}var uc=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)};function dc({maske:e,widthM:t,heightM:n,maks:r=Qs}){let{data:i,px:a}=e,o=0;for(let e=0;e<a*a;e++)i[e*4+2]>127&&o++;let s=o/(a*a)*t*n;if(!s)return{traer:new Float32Array,avstand:0};let c=Math.max(17,Math.sqrt(s/r)*1.04),l=Math.floor(t/c),u=Math.floor(n/c),d=[];for(let e=0;e<u&&d.length<r*4;e++)for(let o=0;o<l&&d.length<r*4;o++){let r=(o+.5+(uc(o,e)-.5)*.9)*c,s=(e+.5+(uc(e+31,o+7)-.5)*.9)*c,l=(Math.min(a-1,Math.floor(s/n*a))*a+Math.min(a-1,Math.floor(r/t*a)))*4;i[l+2]<128||i[l]>40||i[l+3]>40||d.push(r,s,$s-uc(o+3,e+17)*.6,uc(o+91,e+5))}return{traer:new Float32Array(d),avstand:c}}function fc(e,t,n,r=ec){let i=Array.from({length:r*r},()=>[]),a=(e,t)=>Math.min(r-1,Math.max(0,Math.floor(e/t*r)));for(let o=0;o<e.length/4;o++)i[a(e[o*4+1],n)*r+a(e[o*4],t)].push(o);return i.filter(e=>e.length)}var pc=(e,t)=>e*t*nc/tc;function mc(e,t,n,{krymp:r=0,skygge:i=.62}={}){e.onBeforeCompile=e=>{Object.assign(e.uniforms,t,{uArk:{value:new le(n.widthM,n.heightM)},uKrymp:{value:r}}),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
        uniform sampler2D uSlagskygge;
        uniform vec2 uArk, uRuteSkala, uRuteForskyv;
        uniform vec3 uSol, uSolFarge, uOmgivelse;
        uniform float uNatt, uSkydekke, uKrymp, uVekst;
        varying vec3 vLys;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
        {
          vec4 fot = vec4(0.0, 0.0, 0.0, 1.0);
          vec3 nv = normal;
          #ifdef USE_INSTANCING
            fot = instanceMatrix * fot;
            nv = mat3(instanceMatrix) * nv;
            transformed *= uVekst;
            if (uKrymp > 0.0) {
              float langt = distance((modelMatrix * fot).xyz, cameraPosition);
              float hoydePx = length(instanceMatrix[1].xyz) * projectionMatrix[1][1] * ${nc}.0 / max(langt, 1.0);
              transformed *= smoothstep(${tc}, 9.0, hoydePx)
                * (1.0 - smoothstep(${(cc*.6).toFixed(1)}, ${cc.toFixed(1)}, langt));
            }
          #else
            transformed.y -= ${Hs} * ${n.exaggeration.toFixed(2)} * (1.0 - uVekst);
            fot = vec4(position, 1.0);
          #endif
          vec2 rute = (fot.xz / uArk + 0.5) * uRuteSkala + uRuteForskyv;
          float s = mix(texture2D(uSlagskygge, rute).r, 0.75, uSkydekke);
          vec3 n = normalize(nv);
          vLys = uOmgivelse * (${i.toFixed(2)} + ${(1-i).toFixed(2)} * n.y) + uSolFarge * max(dot(n, uSol) * 0.85 + 0.15, 0.0) * s;
          vLys = mix(vLys, vec3(0.10, 0.13, 0.20), uNatt);
        }`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
        varying vec3 vLys;`).replace(`#include <color_fragment>`,`#include <color_fragment>
        diffuseColor.rgb *= vLys;`)}}function hc({maske:e,dem:t,coords:n,uniforms:r}){let{traer:i,avstand:a}=dc({maske:e,widthM:n.widthM,heightM:n.heightM});if(!(i.length/4))return null;let o=Math.min(46,Math.max(15,a*.72)),s=new ve(.3,1,6,1,!0).translate(0,.46,0),c=new ce;mc(c,r,n,{krymp:1});let l=new K,u=new D,d=new O,f=0;for(let e of fc(i,n.widthM,n.heightM)){let r=new Tt(s,c,e.length),a=0;for(let s of e){let[e,c,l,f]=i.subarray(s*4,s*4+4),p=Nt(t,e,c);if(!Number.isFinite(p))continue;let m=o*l;u.makeScale(m,m*1.05,m).setPosition(...n.toWorld(e,c,p)),r.setMatrixAt(a,u),r.setColorAt(a,d.setHSL(.29+f*.07,.3,.3+f*.1)),a++}a?(r.count=a,r.computeBoundingSphere(),f+=a,l.add(r)):r.dispose()}return{mesh:l,antall:f,oppdater(e){if(l.visible=r.uVekst.value>.001,!l.visible)return;let t=Math.min(cc,pc(o*$s*1.05,e.projectionMatrix.elements[5]));r.uTreRekk.value=t;for(let n of l.children){let{center:r,radius:i}=n.boundingSphere;n.visible=e.position.distanceTo(r)-i<t}},dispose(){for(let e of l.children)e.dispose();s.dispose(),c.dispose()}}}var gc=e=>{let t=0;for(let n=0,r=e.length-1;n<e.length;r=n++)t+=e[r].x*e[n].y-e[n].x*e[r].y;return t/2},_c=[`#f1ece2`,`#efe6d8`,`#ead9b0`,`#d8b06a`,`#a65a45`,`#c9ccca`].map(e=>new O(e)),vc=[`#b0644a`,`#9c4f3c`,`#5a5450`,`#6e5a4c`].map(e=>new O(e)),yc=new O(`#efe6d8`),bc=new O(`#8c8a86`);function xc(e,t=rc){let n=[];for(let t of e){let e=t.map(([e,t])=>new le(e,t));if(e.length>3&&e[0].distanceTo(e[e.length-1])<.05&&(e=e.slice(0,-1)),e.length<3)continue;gc(e)<0&&e.reverse();let r=gc(e);r>=12&&n.push({p:e,a:r,flate:t})}return n.length>t?n.sort((e,t)=>t.a-e.a).slice(0,t):n}function Sc({a:e,fot:t,topp:n}){let r=n-t;return r>=2?e<400?Math.min(r,1.1*Math.sqrt(e)):r:e<45?4:e<400?7.5:e<2500?11:14}function Cc(e,t,n,r){let i=[],a=[],o=[],s=0,c=(e,t,r,c,l,u,d)=>{let[f,p,m]=n.toWorld(e,t,r);i.push(f,p,m),a.push(c,l,u,0),o.push(d.r,d.g,d.b,Vs(r-s))},l=0,u=0,d=(e,t,n,r)=>{e.forEach((r,i)=>{let a=e[(i+1)%e.length],o=Math.hypot(a.x-r.x,a.y-r.y)||1,l=(a.y-r.y)/o,u=-(a.x-r.x)/o;for(let[e,i]of[[r,s-3],[r,t],[a,s-3],[a,s-3],[r,t],[a,t]])c(e.x,e.y,i,l,0,u,n)});for(let[n,i,a]of Ae.triangulateShape(e,[]))for(let o of[e[n],e[a],e[i]])c(o.x,o.y,t,0,1,0,r)};for(let{p:n,a:i,flate:a}of e){s=1/0;for(let e of n){let n=Nt(t,e.x,e.y);Number.isFinite(n)&&(s=Math.min(s,n))}if(!Number.isFinite(s))continue;let e=r?.get(a);e&&u++;let o=s+Sc({a:i,fot:s,topp:e?.topp}),f=n.length===4&&i<ac,p=uc(Math.round(n[0].x),Math.round(n[0].y)),m=f?_c[Math.floor(p*_c.length)]:yc,h=f?vc[Math.floor(p*97%1*vc.length)]:i<ac?vc[0]:bc;if(l++,!f){d(n,o,m,h);for(let t of e?.tarn??[])d(xc([t.ring])[0].p,t.topp,m,h);continue}let g=n[0].distanceTo(n[1])<n[1].distanceTo(n[2])?[n[1],n[2],n[3],n[0]]:n,_=g[1].distanceTo(g[2])/2,v=Math.min(5,_*.7,(o-s)*.5),y=o-v;for(let e=0;e<g.length;e++){let t=g[e],n=g[(e+1)%g.length],r=Math.hypot(n.x-t.x,n.y-t.y)||1,i=(n.y-t.y)/r,a=-(n.x-t.x)/r;for(let[e,r]of[[t,s-3],[t,y],[n,s-3],[n,s-3],[t,y],[n,y]])c(e.x,e.y,r,i,0,a,m);let l=(e,t)=>({x:(e.x+t.x)/2,y:(e.y+t.y)/2});if(e%2){let e=l(t,n);for(let[r,s]of[[t,y],[e,o],[n,y]])c(r.x,r.y,s,i,0,a,m)}else{let r=l(n,g[(e+2)%4]),s=l(t,g[(e+3)%4]),u=Math.hypot(v,_)||1;for(let[e,l]of[[t,y],[s,o],[n,y],[n,y],[s,o],[r,o]])c(e.x,e.y,l,i*v/u,_/u,a*v/u,h)}}}return{antall:l,maalte:u,position:new Float32Array(i),normal:Int8Array.from(a,e=>Math.round(e*127)),color:Uint8Array.from(o,e=>Math.round(e*255))}}async function wc({flater:e,tak:t=null,dem:n,coords:r,uniforms:i,voks:a=!1}){let o=new Map,s=(e,t)=>Math.min(3,Math.max(0,Math.floor(e/t*ic)));for(let t of xc(e)){let e=s(t.p[0].y,r.heightM)*ic+s(t.p[0].x,r.widthM);o.has(e)||o.set(e,[]),o.get(e).push(t)}let c=new ce({vertexColors:!0,side:2}),l={value:0};mc(c,{...i,uVekst:l},r,{skygge:.95});let u=new K,d=0,f=0;for(let e of o.values()){await new Promise(e=>{setTimeout(e,0)});let i=Cc(e,n,r,t);if(!i.antall)continue;let a=new S;a.setAttribute(`position`,new U(i.position,3)),a.setAttribute(`normal`,new U(i.normal,4,!0)),a.setAttribute(`color`,new U(i.color,4,!0)),u.add(new P(a,c)),d+=i.antall,f+=i.maalte}return d?{mesh:u,antall:d,maalte:f,oppdater(){let e=i.uVekst.value;u.visible=e>.001,u.visible||(a=!1),a===!0&&(a=performance.now());let t=a?Math.min(1,(performance.now()-a)/oc):1;l.value=e*(1-(1-t)**3)},dispose(){for(let e of u.children)e.geometry.dispose();c.dispose()}}:(c.dispose(),null)}function Tc(e){let t=new K;e.add(t);let n=[];return{group:t,leggTil(e){e&&(n.push(e),t.add(e.mesh))},fjern(e){e&&(n.splice(n.indexOf(e),1),t.remove(e.mesh),e.dispose())},oppdater(e){if(t.visible)for(let t of n)t.oppdater?.(e)},dispose(){for(let e of n)e.dispose()}}}var Ec=1500,Dc=40,Oc=(e,t,n)=>Math.min(n,Math.max(t,e)),kc=e=>new O(e),Ac={Betong:kc(`#c8c4ba`),Spennbetong:kc(`#c8c4ba`),Stål:kc(`#6f8794`),Aluminium:kc(`#aeb8bd`),Tre:kc(`#96633a`),Stein:kc(`#958d82`)},jc=kc(`#b8b5ad`),Mc=kc(`#6a6c70`),Nc=kc(`#b98a58`),Pc=kc(`#a8a096`),Fc=kc(`#7d766c`),Ic=kc(`#4b4744`),Lc=kc(`#e3e6e6`),Rc={Stibro:1.6,Traktorbro:3.2,"G/S-bru":3.5,Jernbanebru:6},zc=new Set([`heng`,`skraastag`,`bue`,`fagverk`,`flyte`]),Bc=e=>!!e.kjent||(e.lengde??0)>=100||zc.has(e.form)&&Math.max(e.spenn??0,(e.lengde??0)*.6)>=40,Vc=.12;function Hc(e){let t=e.filter(e=>e[2]!=null);if(!t.some((e,n)=>n&&Math.abs(e[2]-t[n-1][2])>Vc*(e[3]-t[n-1][3])+.5)||t.length<3)return e;let n=t[0],r=t.at(-1),i=r[3]-n[3],a=e=>n[2]+(r[2]-n[2])*e,o=t.map(e=>[(e[3]-n[3])/i,e[2]]).filter(([e])=>e>.1&&e<.9).map(([e,t])=>(t-a(e))/(4*e*(1-e))).sort((e,t)=>e-t),s=o.length?o[o.length>>1]:0;return e.map(e=>{let t=(e[3]-n[3])/i;return[e[0],e[1],a(t)+s*4*Math.max(0,t*(1-t)),e[3]]})}function Uc(e,t,n){if(!n){let n=Oc(Math.round(e/t),1,20),r=e/n;return Array.from({length:n},(e,n)=>({fra:n*r,til:(n+1)*r,c:(n+.5)*r,r:Math.min(t,r*.86)/2}))}let r=n.reduce((e,t)=>e+t,0),i=Math.min(1,e*.92/r),a=(e-r*i)/(n.length+1),o=a;return n.map((t,r)=>{let s=t*i/2,c=o+s;return o+=2*s+a,{fra:r?c-s-a/2:0,til:r<n.length-1?c+s+a/2:e,c,r:s}})}function Wc(e,t){let n=Ht(e),r=Oc(n/24,3,30),i=[],a=0;e.forEach((t,n)=>{if(n){let o=e[n-1],s=Math.hypot(t[0]-o[0],t[1]-o[1]),c=Math.max(1,Math.ceil(s/r));for(let e=1;e<c;e++){let n=e/c;i.push([o[0]+(t[0]-o[0])*n,o[1]+(t[1]-o[1])*n,o[2]!=null&&t[2]!=null?o[2]+(t[2]-o[2])*n:null,a+s*n])}a+=s}i.push([t[0],t[1],t[2],a])}),i=Hc(i);let o=i.map(([e,n])=>t(e,n)),s=o.find(Number.isFinite),c=o.findLast(Number.isFinite);if(s===void 0)return null;let l=Number.isFinite(o[0])?o[0]:s,u=Number.isFinite(o.at(-1))?o.at(-1):c,d=i.filter(e=>e[2]!=null),f=i.map(e=>{if(e[2]!=null)return e[2];let t=d.findLast(t=>t[3]<=e[3]),r=d.find(t=>t[3]>=e[3]);return t&&r?t[2]+(r[2]-t[2])*(e[3]-t[3])/(r[3]-t[3]||1):t?.[2]??r?.[2]??l+.5+(u-l)*e[3]/(n||1)}),p=Math.max(0,l+.3-f[0]),m=Math.max(0,u+.3-f.at(-1));return i.map((e,t)=>[e[0],e[1],Math.max(f[t]+p+(m-p)*e[3]/(n||1),Number.isFinite(o[t])?o[t]+.4:-1/0)])}function Gc(e,t,n){let r={pos:[],nor:[],col:[]};if(!e.linje||e.linje.length<2)return r;let i=Wc(e.linje,t);if(!i)return r;let a=Zt(i,.3),o=[0];for(let e=1;e<a.length;e++)o.push(o[e-1]+Math.hypot(a[e][0]-a[e-1][0],a[e][1]-a[e-1][1]));let s=o.at(-1);if(!(s>1))return r;let c=Math.min(...i.map(([e,n])=>t(e,n)).filter(Number.isFinite)),l=(e,n)=>{let r=t(e,n);return Number.isFinite(r)?r:c},u=([e,t,i],a,o)=>{r.pos.push(...n.toWorld(e,t,i)),r.nor.push(a[0],a[2],a[1],0),r.col.push(o.r,o.g,o.b,Vs(i-l(e,t)))},d=(e,t,n,r,i,a)=>{for(let o of[e,t,n,e,n,r])u(o,i,a)},f=e=>{let t=1;for(;t<a.length-1&&o[t]<e;)t++;let n=a[t-1],r=a[t],i=o[t]-o[t-1]||1,s=(e-o[t-1])/i,c=(r[0]-n[0])/i,l=(r[1]-n[1])/i,u=e-o[t-1]<.001?t-1:o[t]-e<.001?t:0;if(u>0&&u<a.length-1){let e=a[u+1][0]-a[u-1][0],t=a[u+1][1]-a[u-1][1],n=Math.hypot(e,t)||1;return c=e/n,l=t/n,{x:a[u][0],y:a[u][1],z:a[u][2],dx:c,dy:l}}return{x:n[0]+c*i*s,y:n[1]+l*i*s,z:n[2]+(r[2]-n[2])*Oc(s,0,1),dx:c,dy:l}},p=(e,t,n)=>{let r=f(e);return[r.x-r.dy*t,r.y+r.dx*t,n]},m=(e,t,n,r,i=r,a=!0)=>{for(let o=1;o<e.length;o++){let[s,c,l]=e[o-1],[u,m,h]=e[o],g=f((s+u)/2),_=[-g.dy,g.dx,0],v=[g.dy,-g.dx,0],[y,b]=[(e,t)=>p(s+1e-4,e,t),(e,t)=>p(u-1e-4,e,t)];d(y(n,c),b(n,m),b(n,h),y(n,l),_,r),d(y(t,c),b(t,m),b(t,h),y(t,l),v,r),d(y(t,c),b(t,m),b(n,m),y(n,c),[0,0,-1],r),a&&d(y(t,l),b(t,h),b(n,h),y(n,l),[0,0,1],i)}},h=(e,t,n,r,i=n)=>{let a=[t[0]-e[0],t[1]-e[1],t[2]-e[2]],o=Math.hypot(...a);if(!(o>.05))return;let[c,l,u]=a.map(e=>e/o),p=Math.hypot(c,l),m=f(s/2),h=p>.02?[-l/p,c/p,0]:[-m.dy,m.dx,0],g=[h[1]*u,-h[0]*u,h[0]*l-h[1]*c],_=(e,t,r)=>e.map((e,a)=>e+(h[a]*t*i+g[a]*r*n)/2);for(let[n,i,a,o,s]of[[1,1,1,-1,h],[-1,1,-1,-1,h.map(e=>-e)],[1,1,-1,1,g],[1,-1,-1,-1,g.map(e=>-e)]])d(_(e,n,i),_(e,a,o),_(t,a,o),_(t,n,i),s,r)},g=(e,t,n,r,i,a,o)=>h(p(e,t,n),p(e,t,r),i,a,o),_=e.materiale===`Tre`,v=Ac[e.materiale]??(e.form===`hvelv`?Ac.Stein:jc),y=e.kategori===`G/S-bru`||e.kategori===`Stibro`,b=Oc((Wt(e)?Math.max(e.bredde??0,Ut(e)??0)||null:e.bredde)??Rc[e.kategori]??8,1.2,45),x=b/2,S=e.form,C=Oc(e.spenn??(zc.has(S)?s*(s>120?.5:.8):Math.min(s,22)),2,s),w=s/2,T=[`heng`,`skraastag`,`bue`,`fagverk`,`sprengverk`,`flyte`].includes(S)?Oc(C/120,.5,3.5):S===`kasse`?Oc(C/18,1,5):S===`plate`?Oc(C/22,.4,1.4):Oc(C/18,.5,2.6),E=Wt(e),D=E?Fc:_||y&&S===`heng`?Nc:Mc,O=a.map((e,t)=>[o[t],e[2]]),k=e=>{let t=f(e);return l(t.x,t.y)};if(E)for(let t of e.spor??[0])for(let e of[-.75,.75])m(O.map(([e,t])=>[e,t,t+.25]),t+e-.15,t+e+.15,Ic);if(S===`hvelv`){let t=[];for(let{fra:n,til:r,c:i,r:a}of Uc(s,C,e.hvelv)){let e=f(i).z-Oc(a*.16,.5,1.2),o=Math.max(Math.min(k(i-a),k(i),k(i+a))-1,e-a*1.05),s=e=>Math.min(o,k(e))-2;t.push([n,s(n),f(n).z],[i-a-.01,s(i-a),f(i-a).z]);for(let n=0;n<=12;n++){let r=i-a*Math.cos(Math.PI*n/12);t.push([r,o+(e-o)*Math.sin(Math.PI*n/12),f(r).z])}t.push([i+a+.01,s(i+a),f(i+a).z],[r,s(r),f(r).z])}m(t,-x,x,v,D);for(let e of[-1,1])m(O.map(([e,t])=>[e,t,t+.9]),e>0?x-.4:-x,e>0?x:-x+.4,Pc);return r}if(m(O.map(([e,t])=>[e,t-T,t]),-x,x,v,D),_||y){let e=.16,t=Math.max(1,Math.round(s/3));for(let n of[-x+e,x-e]){for(let r=0;r<=t&&t<120;r++){let i=f(r/t*s);g(r/t*s,n,i.z,i.z+1.2,e,v)}m(O.map(([e,t])=>[e,t+1.05,t+1.25]),n-e/2,n+e/2,v)}}else for(let e of[-1,1])m(O.map(([e,t])=>[e,t,t+.8]),e>0?x-.3:-x,e>0?x:-x+.3,v);for(let e of[0,s]){let t=f(e).z-T;if(t-k(e)>.3){let n=Math.min(1.5,s/6);m([[e?s-n:0,k(e)-2,t],[e?s:n,k(e)-2,t]],-x,x,v)}}let A=(e,t=b*.7)=>{let n=f(e).z-T,r=k(e);e>1&&e<s-1&&n-r>.8&&g(e,0,r-2,n,Oc(C/22,.6,3.5),_?v:Ac.Betong,t)},j=(e,t,n)=>{let r=Math.round((t-e)/n);for(let n=1;n<r;n++)A(e+(t-e)*n/r)},M=Oc(C*.45,12,60),N=w-C/2,ee=w+C/2,P=()=>{for(let[e,t]of[[0,N],[ee,s]])t-e<4||j(e,t,M);for(let e of[N,ee])A(e)};if(S===`heng`){let t=Oc(C/9.5,2.5,150),n=Oc(C/75,.35,8),r=Oc(C/260,.12,2),i=x+n/2,a=Math.max(f(N).z,f(ee).z)+t;for(let t of[N,ee]){for(let r of[-i,i])g(t,r,Math.min(k(t),f(t).z)-2,a+n*.3,n,_||e.materiale===`Stål`&&C<120?v:Ac.Betong);for(let e of[a-n*.5,f(t).z-T-n*.5])h(p(t,-i,e),p(t,i,e),n*.9,_?v:Ac.Betong)}let o=Oc(Math.round(C/Math.max(3,C/28)),6,28),c=f(w).z+Math.min(1.3,t*.3);for(let e of[-i,i]){let n=null;for(let t=0;t<=o;t++){let i=N+C*t/o,s=p(i,e,c+(a-c)*(2*t/o-1)**2);n&&h(n,s,r,Lc),t&&t<o&&h(s,p(i,e,f(i).z),r*.45,Lc),n=s}let i=Math.max(N,t*2.2);for(let[t,n]of[[N,N-i],[ee,ee+i]]){let i=f(n),o=n<0||n>s?l(i.x,i.y):i.z;h(p(t,e,a),p(n,e,o),r,Lc)}}P()}else if(S===`skraastag`){let e=s<C*1.7,t=e?[Oc(s-C,s*.12,s*.5)]:[N,ee],n=e?C:C/2,r=Oc(n/2.1,6,160),i=Oc(C/70,.5,7),a=Oc(C/420,.1,.8);for(let e of t){let t=f(e);for(let n of[-x,x])h(p(e,n*1.15,Math.min(k(e),t.z)-2),p(e,n*.35,t.z+r),i,v===jc?Ac.Betong:v);for(let i=1;i<=8;i++)for(let o of[-1,1]){let c=e+o*n*i/8.3;if(!(c<0||c>s))for(let n of[-x,x])h(p(e,n*(1.15-.8*(.45+i*.065)),t.z+r*(.45+i*.065)),p(c,n,f(c).z),a,Lc)}}for(let[t,n]of e?[]:[[0,N-C*.45],[ee+C*.45,s]])n-t>15&&j(t,n,35)}else if(S===`bue`){let e=f(w).z-T-k(w)>=Math.max(4,C/9),t=Oc(C/60,.45,4),[n,r]=e?[Math.max(f(w).z-T-C*.32,Math.max(k(N),k(ee),k(w))-1),f(w).z-T-t/2]:[Math.min(f(N).z,f(ee).z),f(w).z+Oc(C/6,2.5,60)],i=e=>n+(r-n)*(1-((e-w)/(C/2))**2);for(let n of e?[-x*.75,x*.75]:[-x-t/2,x+t/2])for(let r=0;r<16;r++){let a=N+C*r/16,o=N+C*(r+1)/16;h(p(a,n,i(a)),p(o,n,i(o)),t,v),r&&h(p(a,n,i(a)),p(a,n,f(a).z-(e?T:0)),e?t*.6:Oc(C/300,.15,.6),v)}if(!e&&C>35)for(let e of[5,6.5,8,9.5,11]){let n=N+C*e/16;h(p(n,-x-t/2,i(n)),p(n,x+t/2,i(n)),t*.7,v)}P()}else if(S===`fagverk`){let e=Oc(Math.round(s/C),1,12),t=Oc(C/7.5,2.2,13),n=Oc(C/120,.25,1);for(let r=0;r<e;r++){let i=s*r/e,a=s/e,o=Oc(Math.round(a/(t*1.1)),3,16),c=e=>i+a*e/o;for(let e of[-x-n/2,x+n/2])for(let r=0;r<o;r++){let i=r===0||r===o-1;i||h(p(c(r),e,f(c(r)).z+t),p(c(r+1),e,f(c(r+1)).z+t),n,v);let[a,s]=r===0||r>=o/2&&!i?[0,t]:[t,0];h(p(c(r),e,f(c(r)).z+a),p(c(r+1),e,f(c(r+1)).z+s),n,v),r&&g(c(r),e,f(c(r)).z,f(c(r)).z+t,n*.8,v)}if(t>4.5)for(let e=1;e<o;e++)h(p(c(e),-x-n/2,f(c(e)).z+t),p(c(e),x+n/2,f(c(e)).z+t),n*.8,v);r&&A(i)}}else if(S===`sprengverk`){for(let[e,t]of[[N,N+C*.3],[ee,ee-C*.3]]){let n=f(t).z-T,r=Math.max(k(e+(t-e)*.15)-.5,n-C*.35);for(let i of[-x*.8,x*.8])h(p(e+(t-e)*.1,i,r),p(t,i,n),Oc(C/45,.3,1.6),v)}P()}else if(S===`flyte`){let e=Oc(Math.round(s/110),2,24);for(let t=1;t<e;t++){let n=s*t/e,r=k(n),i=Oc(s/e/5,3,22);if(!(f(n).z-r<1)){m([[n-i/2,r-1,r+2.5],[n+i/2,r-1,r+2.5]],-x-i*.6,x+i*.6,Ac.Betong);for(let e of[-x*.5,x*.5])g(n,e,r,f(n).z-T,Oc(b/8,.5,2),Ac.Betong)}}}else s>C*1.25&&j(0,s,C);return r}function Kc(e,t,n){let r=Wc(e.linje,t);return r?Zt(r,1.5).map(e=>n.toWorld(...e)):null}async function qc({bruer:e,dem:t,coords:n,uniforms:r}){let i=(e,n)=>Nt(t,e,n),a=e.filter(e=>e.linje?.length>1).sort((e,t)=>(t.lengde??0)-(e.lengde??0)).slice(0,Ec),o=[],s=[];for(let e of[!0,!1]){let t=a.filter(t=>Bc(t)===e),c={value:+!!e},l=new ce({vertexColors:!0,side:2});mc(l,{...r,uVekst:c},n,{skygge:.95});let u=new K,d=0;for(let r=0;r<t.length;r+=Dc){await new Promise(e=>{setTimeout(e,0)});let a={pos:[],nor:[],col:[]};for(let s of t.slice(r,r+Dc)){let t=Gc(s,i,n);if(t.pos.length&&t.pos.every(Number.isFinite)){for(let e of[`pos`,`nor`,`col`])for(let n of t[e])a[e].push(n);o.push({bru:s,stor:e,linje:Kc(s,i,n)}),d++}}if(!a.pos.length)continue;let s=new S;s.setAttribute(`position`,new U(new Float32Array(a.pos),3)),s.setAttribute(`normal`,new U(Int8Array.from(a.nor,e=>Math.round(e*127)),4,!0)),s.setAttribute(`color`,new U(Uint8Array.from(a.col,e=>Math.round(e*255)),4,!0)),u.add(new P(s,l))}d?s.push({mesh:u,antall:d,oppdater(){e||(c.value=r.uVekst.value,u.visible=c.value>.001)},dispose(){for(let e of u.children)e.geometry.dispose();l.dispose()}}):l.dispose()}return{deler:s,trykk:o,antall:s.reduce((e,t)=>e+t.antall,0)}}function Jc(e,t,n,r,{terskel:i=20,medSmaa:a=!0}={}){let o=null,s=i;for(let i of e){if(!i.linje||!i.stor&&!a)continue;let e=i.linje.map(e=>t(...e));for(let t=1;t<e.length;t++){let a=e[t-1],c=e[t];if(a.behind||c.behind)continue;let l=c.x-a.x,u=c.y-a.y,d=Oc(((n-a.x)*l+(r-a.y)*u)/(l*l+u*u||1),0,1),f=Math.hypot(a.x+l*d-n,a.y+u*d-r);if(f<s){s=f;let[e,n]=[i.linje[t-1],i.linje[t]];o={bru:i.bru,world:e.map((e,t)=>e+(n[t]-e)*d)}}}}return o}function Yc({linje:e,lengde:t},n){let r=Math.max(30,(t??(e?Ht(e):30))*.55);if(!e)return{radiusM:r};let i=e[0],a=e.at(-1),o=a[0]-i[0],s=a[1]-i[1],c=Math.hypot(o,s);if(!c)return{radiusM:r};let l=-s*n[0]+o*n[1]>0?-1:1;return{radiusM:r,headingXY:[-s/c*l,o/c*l]}}var Xc=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)/255),Zc=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],Qc=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],$c=e=>{let t=Math.hypot(...e)||1;return e.map(e=>e/t)};function el(){let e={pos:[],nor:[],col:[]},t={pos:[],nor:[],col:[]},n=(t,n,r=e)=>{let i=$c(Zc(Qc(t[1],t[0]),Qc(t[2],t[0]))),a=Xc(n);for(let e=1;e<t.length-1;e++)for(let n of[t[0],t[e],t[e+1]])r.pos.push(...n),r.nor.push(...i),r.col.push(...a)},r=(e,t,r,i,a)=>e.forEach((o,s)=>{let c=(s+1)%e.length,l=e[c],u=r[s]??r,d=r[c]??r;n([[...o,t],[...l,t],[...l,d],[...o,u]],i,a)}),i=(e,t,n,r)=>[[e,t],[n,t],[n,r],[e,r]],a=(t,i,a,o,s=o,c=e)=>{r(t,i,a,o,c),n(t.map((e,t)=>[...e,a[t]??a]),s,c)};return{form:e,detalj:t,flate:n,vegger:r,prisme:a,kloss:(e,t,n,r,o,s,c,l,u)=>a(i(e,t,n,r),o,s,c,l,u),firkant:i,valmtakU:(e,t,r,i,a,o,s,{valm:c=[0,0],gavl:l=s}={})=>{let u=(t+i)/2,d=[e+c[0],u,o],f=[r-c[1],u,o];n([[e,t,a],[r,t,a],f,d],s),n([[r,i,a],[e,i,a],d,f],s),n([[r,t,a],[r,i,a],f],c[1]?s:l),n([[e,i,a],[e,t,a],d],c[0]?s:l)},valmtakV:(e,t,r,i,a,o,s,{valm:c=[0,0],gavl:l=s}={})=>{let u=(e+r)/2,d=[u,t+c[0],o],f=[u,i-c[1],o];n([[r,t,a],[r,i,a],f,d],s),n([[e,i,a],[e,t,a],d,f],s),n([[e,t,a],[r,t,a],d],c[0]?s:l),n([[r,i,a],[e,i,a],f],c[1]?s:l)},soyle:(t,r,i,a,o,s,{kanter:c=8,r1:l=i,ut:u=e}={})=>{for(let e=0;e<c;e++){let d=e/c*Math.PI*2,f=(e+1)/c*Math.PI*2;n([[t+Math.cos(d)*i,r+Math.sin(d)*i,a],[t+Math.cos(f)*i,r+Math.sin(f)*i,a],[t+Math.cos(f)*l,r+Math.sin(f)*l,o],[t+Math.cos(d)*l,r+Math.sin(d)*l,o]],s,u)}},vinduer:(e,r,i,{antall:a,bredde:o,farge:s=`#39424c`,kant:c=null,marg:l=1,lofte:u=.12,ut:d=t})=>{let f=Math.hypot(r[0]-e[0],r[1]-e[1]),p=[(r[0]-e[0])/f,(r[1]-e[1])/f],m=[p[1],-p[0]],h=(t,n,r)=>[e[0]+p[0]*t+m[0]*r,e[1]+p[1]*t+m[1]*r,n],g=(e,t,r,i,a,o)=>n([h(e,r,o),h(t,r,o),h(t,i,o),h(e,i,o)],a,d),_=(f-2*l)/a;for(let[e,t]of i)for(let n=0;n<a;n++){let r=l+_*(n+.5);c&&g(r-o/2-.25,r+o/2+.25,e-.25,t+.35,c,u),g(r-o/2,r+o/2,e,t,s,c?u*2:u)}}}}var tl={barcode:JSON.parse(`{"tak":[10,1020,355,30,1180,355,-110,1200,355,-110,1200,355,-110,1400,355,-480,1410,355,-480,1410,355,-500,1210,355,-460,1180,355,-220,1170,355,-220,980,355,30,990,355,10,1020,355,-110,1200,355,-480,1410,355,-480,1410,355,-460,1180,355,-220,1170,355,-220,1170,355,30,990,355,10,1020,355,10,1020,355,-480,1410,355,-220,1170,355,-40,-1120,161,-140,-1120,161,-150,-1200,151,-150,-1200,151,140,-1200,150,130,-1140,158,140,-1110,162,160,-1150,156,170,-1060,168,-490,-1050,170,-490,-1200,151,-350,-1130,160,-330,-1180,154,-350,-1130,160,-490,-1200,151,-160,-1110,162,-140,-1120,161,-40,-1120,161,-30,-1150,157,-40,-1120,161,-150,-1200,151,-150,-1200,151,130,-1140,158,110,-1120,160,110,-1120,160,140,-1110,162,170,-1060,168,-490,-1050,170,-350,-1130,160,-300,-1110,162,-330,-1180,154,-490,-1200,151,-190,-1200,151,-160,-1110,162,-40,-1120,161,10,-1120,161,-30,-1150,157,-150,-1200,151,110,-1120,160,110,-1120,160,170,-1060,168,-490,-1050,170,-280,-1170,155,-330,-1180,154,-190,-1200,151,10,-1120,161,-30,-1150,157,110,-1120,160,-300,-1110,162,-280,-1170,155,-190,-1200,151,-160,-1110,162,10,-1120,161,110,-1120,160,-300,-1110,162,-190,-1200,151,-210,-1140,158,-160,-1110,162,110,-1120,160,-490,-1050,170,-300,-1110,162,-210,-1140,158,-160,-1110,162,-160,-1110,162,-490,-1050,170,-300,-1110,162,170,-80,514,280,-90,514,280,20,510,280,20,510,270,20,510,170,0,511,170,0,511,170,-80,514,280,20,510,-110,1200,642,100,1240,642,100,1310,642,170,1240,642,100,1240,642,-110,1200,642,-110,1200,642,30,1180,642,140,1200,642,140,1200,642,220,1180,642,250,1190,642,220,1410,642,-110,1400,642,-110,1200,642,170,1240,642,-110,1200,642,140,1200,642,220,1410,642,-110,1200,642,100,1310,642,170,1240,642,140,1200,642,250,1190,642,220,1410,642,100,1310,642,180,1290,642,180,1290,642,170,1240,642,250,1190,642,250,1190,642,220,1410,642,180,1290,642,570,-760,346,550,-700,346,490,-700,349,490,-700,349,480,-920,351,560,-910,346,560,-910,346,570,-760,346,490,-700,349,-490,1140,662,-500,990,662,-220,980,662,-220,980,662,-220,1170,662,-460,1180,662,-460,1180,662,-510,1170,662,-490,1140,662,-490,1140,662,-220,980,662,-460,1180,662,-80,-1630,461,-90,-1560,467,-400,-1560,472,-400,-1560,472,-390,-1610,467,-280,-1620,465,-240,-1640,463,-240,-1680,459,-180,-1670,459,-160,-1630,462,-80,-1630,461,-400,-1560,472,-240,-1640,463,-180,-1670,459,-160,-1630,462,-160,-1630,462,-400,-1560,472,-280,-1620,465,-280,-1620,465,-240,-1640,463,-160,-1630,462,-490,1640,541,-490,1510,541,-410,1490,541,-360,1510,541,210,1490,541,230,1500,541,230,1500,541,220,1730,541,-20,1730,541,-170,1680,541,-490,1640,541,-410,1490,541,-360,1510,541,230,1500,541,-20,1730,541,-20,1730,541,-170,1680,541,-410,1490,541,-410,1490,541,-360,1510,541,-20,1730,541,300,-390,672,290,-270,672,-10,-280,672,-30,-310,672,-200,-340,672,-200,-410,672,-140,-420,672,-140,-470,672,-50,-490,672,-50,-490,672,-40,-540,672,-10,-590,672,-10,-590,672,550,-590,672,550,-510,672,420,-510,672,420,-410,672,390,-400,672,300,-390,672,-10,-280,672,-30,-310,672,-30,-310,672,-200,-410,672,-140,-420,672,-10,-590,672,550,-510,672,420,-510,672,420,-510,672,390,-400,672,300,-390,672,300,-390,672,-30,-310,672,-140,-420,672,-50,-490,672,-10,-590,672,420,-510,672,420,-510,672,300,-390,672,-140,-420,672,-140,-420,672,-50,-490,672,420,-510,672,280,100,496,290,220,518,230,210,518,-330,190,514,-340,220,518,-500,220,518,-500,220,518,-500,130,501,-350,120,499,-330,140,503,-310,90,492,-230,110,497,-230,110,497,-140,90,493,-110,110,497,280,100,496,230,210,518,230,190,516,-330,190,514,-500,220,518,-350,120,499,-330,140,503,-230,110,497,-110,110,497,-110,110,497,280,100,496,230,190,516,-330,190,514,-350,120,499,-330,140,503,-330,140,503,-110,110,497,230,190,516,100,180,513,-330,190,514,-330,140,503,-330,140,503,230,190,516,100,180,513,-70,500,673,40,470,673,70,500,673,-490,510,673,-500,490,673,-490,310,673,-490,310,673,40,320,673,40,440,673,-70,500,673,70,500,673,-490,510,673,-490,310,673,40,440,673,-120,440,673,-120,480,673,-70,500,673,-490,510,673,-490,510,673,-490,310,673,-120,440,673,-120,440,673,-120,480,673,-490,510,673,-270,-590,440,-10,-590,566,-40,-540,566,-40,-540,566,-260,-520,481,-270,-590,440,-350,-360,566,-230,-300,571,-230,-280,557,-230,-280,557,-400,-270,484,-400,-320,518,-400,-320,518,-350,-360,566,-230,-280,557,140,-90,416,140,20,429,10,20,416,10,20,416,10,-100,402,80,-140,404,80,-140,404,210,-140,417,200,-110,419,140,-90,416,10,20,416,80,-140,404,80,-140,404,200,-110,419,140,-90,416,-50,-910,593,90,-910,596,80,-700,590,80,-700,590,-40,-700,588,-50,-910,593,320,0,591,320,-50,594,350,-70,597,350,-70,597,410,-50,597,400,0,595,400,0,595,320,0,591,350,-70,597,230,430,518,290,440,518,300,500,518,300,500,518,70,500,518,40,470,518,40,440,518,40,320,518,370,310,518,370,310,518,350,420,518,330,380,518,230,430,518,300,500,518,40,470,518,40,470,518,40,440,518,370,310,518,370,310,518,330,380,518,220,390,518,220,390,518,230,430,518,40,470,518,40,470,518,370,310,518,220,390,518,-200,-340,637,-30,-310,648,-210,-320,641,-210,-320,641,-230,-300,645,-350,-360,628,-350,-360,628,-350,-450,609,-260,-510,598,-220,-470,608,-140,-470,610,-140,-420,621,-200,-410,621,-200,-340,637,-210,-320,641,-210,-320,641,-350,-360,628,-260,-510,598,-220,-470,608,-140,-420,621,-200,-410,621,-200,-410,621,-210,-320,641,-260,-510,598,-260,-510,598,-220,-470,608,-200,-410,621,490,-700,374,410,-700,394,450,-810,382,450,-810,382,410,-910,390,480,-920,372,480,-920,372,490,-700,374,450,-810,382,220,-920,489,280,-910,474,290,-690,467,290,-690,467,220,-700,484,220,-920,489,-180,-910,503,-110,-920,517,-110,-700,518,-110,-700,518,-170,-700,506,-190,-730,502,-190,-730,502,-180,-910,503,-110,-700,518,180,1150,443,90,1160,443,90,1080,443,90,1080,443,180,1080,443,180,1150,443,10,1020,415,90,1080,420,90,1160,423,180,1080,423,90,1080,420,10,1020,415,10,1020,415,30,990,415,260,1000,422,260,1000,422,260,1150,426,220,1180,426,220,1180,426,140,1200,426,30,1180,422,30,1180,422,10,1020,415,90,1160,423,180,1080,423,10,1020,415,260,1000,422,220,1180,426,30,1180,422,90,1160,423,180,1150,426,180,1080,423,260,1000,422,220,1180,426,90,1160,423,180,1150,426,180,1150,426,260,1000,422,220,1180,426,-210,-320,637,-30,-310,560,-10,-280,549,-10,-280,549,-230,-280,637,-230,-300,637,-230,-300,637,-210,-320,637,-10,-280,549,-350,-450,507,-350,-360,585,-400,-320,581,-400,-320,581,-480,-370,474,-440,-410,471,-440,-410,471,-440,-460,427,-380,-480,457,-380,-480,457,-380,-580,382,-270,-590,449,-270,-590,449,-260,-520,518,-260,-510,526,-350,-450,507,-400,-320,581,-440,-410,471,-440,-410,471,-380,-480,457,-270,-590,449,-270,-590,449,-260,-510,526,-350,-450,507,-350,-450,507,-440,-410,471,-270,-590,449,-510,-750,343,-510,-910,339,-450,-910,347,-450,-910,347,-470,-700,351,-500,-700,346,-500,-700,346,-510,-750,343,-450,-910,347,180,1290,658,100,1310,658,100,1240,658,100,1240,658,170,1240,658,180,1290,658,330,-320,552,300,-270,511,290,-270,512,290,-270,512,300,-390,619,390,-400,617,390,-400,617,440,-370,582,400,-330,551,330,-320,552,290,-270,512,390,-400,617,390,-400,617,400,-330,551,330,-320,552,-120,840,493,-40,880,491,-20,900,490,-20,900,490,-450,900,476,-360,880,481,-360,880,481,-380,810,488,-320,860,484,-170,830,493,-170,790,497,-150,790,498,-20,900,490,-360,880,481,-320,860,484,-170,830,493,-150,790,498,-120,840,493,-20,900,490,-320,860,484,-240,860,487,-240,860,487,-170,830,493,-120,840,493,-120,840,493,-20,900,490,-240,860,487,90,-1550,511,110,-1600,511,180,-1600,511,180,-1600,511,270,-1580,511,240,-1570,511,240,-1570,511,250,-1550,511,250,-1480,511,340,-1480,511,350,-1550,511,410,-1550,511,430,-1400,511,30,-1400,511,30,-1550,511,180,-1600,511,240,-1570,511,250,-1480,511,340,-1480,511,410,-1550,511,430,-1400,511,430,-1400,511,30,-1550,511,90,-1550,511,130,-1570,511,90,-1550,511,180,-1600,511,250,-1480,511,340,-1480,511,430,-1400,511,90,-1550,511,130,-1570,511,130,-1550,511,200,-1560,511,130,-1570,511,180,-1600,511,250,-1480,511,430,-1400,511,90,-1550,511,200,-1560,511,180,-1600,511,250,-1480,511,250,-1480,511,90,-1550,511,130,-1550,511,130,-1550,511,200,-1560,511,250,-1480,511,-500,-370,455,-480,-370,455,-400,-320,373,-400,-320,373,-400,-270,345,-510,-280,430,-510,-280,430,-500,-370,455,-400,-320,373,-500,-90,117,-410,-140,122,-330,-130,130,-400,-100,126,-400,30,134,-490,20,125,-500,-90,117,-330,-130,130,-400,-100,126,-400,-100,126,-490,20,125,-500,-90,117,530,-380,418,510,-270,377,300,-270,494,300,-270,494,330,-320,494,400,-330,473,400,-330,473,440,-370,468,530,-380,418,530,-380,418,300,-270,494,400,-330,473,10,-100,344,10,20,358,-130,30,341,-130,30,341,-130,-100,326,-50,-140,332,-50,-140,332,80,-140,348,10,-100,344,10,-100,344,-130,30,341,-50,-140,332,-130,-100,271,-130,30,286,-260,20,270,-260,20,270,-260,-100,256,-190,-140,260,-190,-140,260,-50,-140,275,-130,-100,271,-130,-100,271,-260,20,270,-190,-140,260,100,180,536,230,190,537,230,210,539,230,210,539,-340,220,540,-330,190,537,-330,190,537,100,180,536,230,210,539,-40,-540,606,-50,-490,625,-140,-470,610,-140,-470,610,-220,-470,589,-260,-510,562,-260,-510,562,-260,-520,562,-40,-540,606,-40,-540,606,-140,-470,610,-260,-510,562,350,-1130,692,350,-1200,700,460,-1200,700,460,-1200,700,450,-1140,694,350,-1130,692,350,-920,447,360,-720,435,340,-690,436,340,-690,436,290,-690,441,280,-910,453,280,-910,453,350,-920,447,340,-690,436,-260,-100,198,-260,20,213,-400,30,199,-400,30,199,-400,-100,183,-330,-130,187,-330,-130,187,-190,-140,201,-260,-100,198,-260,-100,198,-400,30,199,-330,-130,187,300,720,634,300,900,653,-20,900,591,-20,900,591,-40,880,584,-40,850,579,90,760,594,50,730,581,300,720,634,300,720,634,-20,900,591,-40,850,579,-40,850,579,90,760,594,300,720,634,540,-1060,671,170,-1060,671,160,-1150,671,160,-1150,671,130,-1140,671,140,-1200,671,140,-1200,671,350,-1200,671,350,-1130,671,450,-1140,671,460,-1200,671,510,-1200,671,540,-1060,671,160,-1150,671,140,-1200,671,450,-1140,671,510,-1200,671,540,-1060,671,540,-1060,671,140,-1200,671,350,-1130,671,350,-1130,671,450,-1140,671,540,-1060,671,-380,730,461,-340,740,461,-170,790,461,-170,790,461,-170,830,461,-240,860,461,-240,860,461,-320,860,461,-380,810,461,-380,810,461,-360,880,461,-450,900,461,-450,900,461,-480,820,461,-470,750,461,-400,760,461,-380,730,461,-170,790,461,-170,790,461,-240,860,461,-380,810,461,-380,810,461,-450,900,461,-470,750,461,-400,760,461,-170,790,461,-380,810,461,-380,810,461,-470,750,461,-400,760,461,250,-1480,538,250,-1550,530,350,-1550,534,350,-1550,534,340,-1480,540,250,-1480,538,-310,-910,440,-250,-910,452,-240,-700,453,-240,-700,453,-310,-690,439,-310,-910,440,-390,-880,387,-380,-700,390,-470,-700,364,-450,-910,370,-370,-910,393,-390,-880,387,-390,-880,387,-470,-700,364,-450,-910,370,420,100,450,400,220,450,290,220,450,290,220,450,280,100,450,420,100,450,-190,-730,485,-170,-700,490,-240,-700,473,-240,-700,473,-250,-910,470,-180,-910,488,-180,-910,488,-190,-730,485,-240,-700,473,420,-510,647,550,-510,625,530,-380,509,530,-380,509,440,-370,553,390,-400,612,420,-410,604,420,-510,647,530,-380,509,530,-380,509,390,-400,612,420,-410,604,-500,740,489,-380,730,484,-400,760,484,-480,820,484,-450,900,479,-490,900,481,-500,740,489,-400,760,484,-470,750,487,-480,820,484,-490,900,481,-500,740,489,-500,740,489,-470,750,487,-480,820,484,-370,-910,408,-310,-910,420,-310,-690,421,-310,-690,421,-380,-700,407,-390,-880,404,-390,-880,404,-370,-910,408,-310,-690,421,170,0,492,270,20,508,140,20,491,200,-110,479,210,-140,476,350,-140,495,350,-140,495,280,-90,493,170,-80,480,170,-80,480,170,0,492,140,20,491,140,-90,474,200,-110,479,350,-140,495,170,-80,480,140,20,491,140,-90,474,140,-90,474,350,-140,495,170,-80,480,90,-910,562,220,-920,501,220,-700,494,220,-700,494,80,-700,560,90,-910,562,220,390,492,330,380,494,350,420,500,350,420,500,340,500,510,300,500,508,290,440,499,230,430,493,220,390,492,350,420,500,300,500,508,290,440,499,290,440,499,220,390,492,350,420,500,410,-910,409,450,-810,399,410,-700,406,410,-700,406,340,-690,422,360,-720,417,360,-720,417,350,-920,422,410,-910,409,410,-910,409,410,-700,406,360,-720,417,-40,850,566,-40,880,568,-120,840,555,-120,840,555,-150,790,548,-90,760,554,10,760,568,10,730,566,50,730,571,50,730,571,90,760,578,-40,850,566,-40,850,566,-120,840,555,-90,760,554,10,760,568,50,730,571,-40,850,566,-40,850,566,-90,760,554,10,760,568,-500,-1560,449,-500,-1680,433,-240,-1680,401,-240,-1680,401,-240,-1640,406,-280,-1620,414,-390,-1610,429,-400,-1560,437,-500,-1560,449,-240,-1680,401,-280,-1620,414,-390,-1610,429,-390,-1610,429,-500,-1560,449,-240,-1680,401,280,-90,553,320,-50,558,320,0,560,350,-70,560,320,-50,558,280,-90,553,280,-90,553,350,-140,557,510,-140,572,510,-140,572,520,-70,576,460,-80,570,280,20,558,280,-90,553,320,0,560,350,-70,560,280,-90,553,510,-140,572,440,30,573,280,20,558,320,0,560,410,-50,567,350,-70,560,510,-140,572,440,30,573,320,0,560,400,0,568,410,-50,567,510,-140,572,460,-80,570,460,-80,570,440,30,573,400,0,568,400,0,568,410,-50,567,460,-80,570,-110,-920,537,-50,-910,558,-40,-700,560,-40,-700,560,-110,-700,535,-110,-920,537,-120,480,637,-120,440,637,40,440,644,40,440,644,40,470,645,-70,500,640,-70,500,640,-120,480,637,40,440,644,-90,760,535,-150,790,518,-170,790,513,-340,740,476,10,730,554,10,760,554,-90,760,535,-170,790,513,-340,740,476,-340,740,476,10,760,554,-90,760,535,-440,-460,418,-440,-410,454,-480,-370,454,-480,-370,454,-500,-370,454,-510,-590,309,-510,-590,309,-380,-580,345,-380,-480,430,-440,-460,418,-480,-370,454,-510,-590,309,-510,-590,309,-380,-480,430,-440,-460,418],"vegger":[-500,-1680,-240,-1680,null,null,433,401,-500,-1560,-500,-1680,null,null,449,433,-400,-1560,-500,-1560,null,null,437,449,-240,-1680,-180,-1670,null,null,459,459,-180,-1670,-160,-1630,null,null,459,462,-160,-1630,-80,-1630,null,null,462,461,-80,-1630,-90,-1560,null,null,461,467,-90,-1560,-400,-1560,null,null,467,472,-240,-1640,-240,-1680,406,401,463,459,-280,-1620,-240,-1640,414,406,465,463,-390,-1610,-280,-1620,429,414,467,465,-400,-1560,-390,-1610,437,429,472,467,240,-1570,250,-1550,null,null,511,511,270,-1580,240,-1570,null,null,511,511,180,-1600,270,-1580,null,null,511,511,110,-1600,180,-1600,null,null,511,511,90,-1550,110,-1600,null,null,511,511,30,-1550,90,-1550,null,null,511,511,30,-1400,30,-1550,null,null,511,511,430,-1400,30,-1400,null,null,511,511,410,-1550,430,-1400,null,null,511,511,350,-1550,410,-1550,null,null,511,511,250,-1550,350,-1550,null,null,530,534,250,-1480,250,-1550,511,511,538,530,340,-1480,250,-1480,511,511,540,538,350,-1550,340,-1480,511,511,534,540,-150,-1200,140,-1200,null,null,151,150,-140,-1120,-150,-1200,null,null,161,151,-160,-1110,-140,-1120,null,null,162,161,-210,-1140,-160,-1110,null,null,158,162,-190,-1200,-210,-1140,null,null,151,158,-490,-1200,-190,-1200,null,null,151,151,-490,-1050,-490,-1200,null,null,170,151,170,-1060,-490,-1050,null,null,168,170,140,-1200,350,-1200,null,null,671,671,130,-1140,140,-1200,158,150,671,671,350,-1200,460,-1200,null,null,700,700,350,-1130,350,-1200,671,671,692,700,450,-1140,350,-1130,671,671,694,692,460,-1200,450,-1140,671,671,700,694,460,-1200,510,-1200,null,null,671,671,510,-1200,540,-1060,null,null,671,671,540,-1060,170,-1060,null,null,671,671,130,-1140,110,-1120,null,null,158,160,110,-1120,140,-1110,null,null,160,162,140,-1110,160,-1150,null,null,162,156,160,-1150,130,-1140,null,null,671,671,170,-1060,160,-1150,168,156,671,671,-450,-910,-370,-910,null,null,370,393,-510,-910,-450,-910,null,null,339,347,-510,-750,-510,-910,null,null,343,339,-500,-700,-510,-750,null,null,346,343,-470,-700,-500,-700,null,null,351,346,-470,-700,-450,-910,351,347,364,370,-370,-910,-310,-910,null,null,408,420,-390,-880,-370,-910,387,393,404,408,-380,-700,-390,-880,390,387,407,404,-310,-910,-250,-910,null,null,440,452,-310,-690,-310,-910,421,420,439,440,-250,-910,-180,-910,null,null,470,488,-240,-700,-250,-910,453,452,473,470,-180,-910,-110,-920,null,null,503,517,-190,-730,-180,-910,485,488,502,503,-170,-700,-190,-730,490,485,506,502,-110,-920,-50,-910,null,null,537,558,-110,-700,-110,-920,518,517,535,537,-50,-910,90,-910,null,null,593,596,-40,-700,-50,-910,560,558,588,593,90,-910,220,-920,null,null,562,501,90,-910,80,-700,562,560,596,590,220,-920,280,-910,null,null,489,474,220,-920,220,-700,489,484,501,494,280,-910,350,-920,null,null,453,447,280,-910,290,-690,453,441,474,467,350,-920,410,-910,null,null,422,409,350,-920,360,-720,422,417,447,435,360,-720,340,-690,417,422,435,436,410,-910,480,-920,null,null,390,372,410,-910,450,-810,390,382,409,399,450,-810,410,-700,382,394,399,406,480,-920,560,-910,null,null,351,346,560,-910,570,-760,null,null,346,346,570,-760,550,-700,null,null,346,346,550,-700,490,-700,null,null,346,349,480,-920,490,-700,351,349,372,374,-380,-700,-470,-700,null,null,390,364,-310,-690,-380,-700,null,null,421,407,-170,-700,-240,-700,null,null,490,473,-240,-700,-310,-690,null,null,453,439,-110,-700,-170,-700,null,null,518,506,-40,-700,-110,-700,null,null,560,535,80,-700,-40,-700,null,null,590,588,220,-700,80,-700,null,null,494,560,290,-690,220,-700,null,null,467,484,410,-700,340,-690,null,null,406,422,490,-700,410,-700,null,null,374,394,340,-690,290,-690,null,null,436,441,-510,-590,-380,-580,null,null,309,345,-500,-370,-510,-590,null,null,454,309,-380,-580,-270,-590,null,null,382,449,-380,-480,-380,-580,430,345,457,382,-440,-460,-380,-480,418,430,427,457,-440,-410,-440,-460,454,418,471,427,-480,-370,-440,-410,454,454,474,471,-270,-590,-10,-590,null,null,440,566,-270,-590,-260,-520,440,481,449,518,-10,-590,550,-590,null,null,672,672,550,-590,550,-510,null,null,672,672,-40,-540,-10,-590,566,566,672,672,-260,-520,-40,-540,481,566,562,606,-50,-490,-40,-540,625,606,672,672,-140,-470,-50,-490,610,625,672,672,-260,-510,-260,-520,526,518,562,562,-350,-450,-260,-510,507,526,609,598,-350,-360,-350,-450,585,507,628,609,-260,-510,-220,-470,562,589,598,608,-220,-470,-140,-470,589,610,608,610,550,-510,420,-510,625,647,672,672,420,-510,420,-410,647,604,672,672,420,-410,390,-400,604,612,672,672,550,-510,530,-380,null,null,625,509,-140,-420,-140,-470,621,610,672,672,-200,-410,-140,-420,621,621,672,672,-200,-340,-200,-410,637,621,672,672,-30,-310,-200,-340,648,637,672,672,390,-400,300,-390,617,619,672,672,300,-390,290,-270,619,512,672,672,390,-400,440,-370,612,553,617,582,530,-380,440,-370,418,468,509,553,530,-380,510,-270,null,null,418,377,510,-270,300,-270,null,null,377,494,-510,-280,-500,-370,null,null,430,455,-400,-270,-510,-280,null,null,345,430,440,-370,400,-330,468,473,582,551,400,-330,330,-320,473,494,551,552,330,-320,300,-270,494,494,552,511,-400,-320,-480,-370,373,455,581,474,-350,-360,-400,-320,566,518,585,581,-230,-300,-350,-360,571,566,645,628,-400,-270,-400,-320,345,373,484,518,-30,-310,-210,-320,560,637,648,641,-210,-320,-230,-300,637,637,641,645,-10,-280,-30,-310,549,560,672,672,-230,-280,-230,-300,557,571,637,637,-10,-280,-230,-280,null,null,549,637,-230,-280,-400,-270,null,null,557,484,290,-270,-10,-280,null,null,672,672,300,-270,290,-270,null,null,511,512,-410,-140,-330,-130,null,null,122,130,-500,-90,-410,-140,null,null,117,122,-490,20,-500,-90,null,null,125,117,-400,30,-490,20,null,null,134,125,-330,-130,-190,-140,null,null,187,201,-400,-100,-330,-130,126,130,183,187,-400,30,-400,-100,134,126,199,183,-190,-140,-50,-140,null,null,260,275,-260,-100,-190,-140,198,201,256,260,-260,20,-260,-100,213,198,270,256,-50,-140,80,-140,null,null,332,348,-130,-100,-50,-140,271,275,326,332,-130,30,-130,-100,286,271,341,326,80,-140,210,-140,null,null,404,417,10,-100,80,-140,344,348,402,404,10,20,10,-100,358,344,416,402,210,-140,350,-140,null,null,476,495,200,-110,210,-140,419,417,479,476,140,-90,200,-110,416,419,474,479,140,20,140,-90,429,416,491,474,350,-140,510,-140,null,null,557,572,510,-140,520,-70,null,null,572,576,520,-70,460,-80,null,null,576,570,460,-80,440,30,null,null,570,573,440,30,280,20,null,null,573,558,280,-90,350,-140,493,495,553,557,170,-80,280,-90,480,493,514,514,170,0,170,-80,492,480,511,514,270,20,170,0,508,492,510,511,280,20,280,-90,510,514,558,553,-260,20,-400,30,null,null,213,199,-130,30,-260,20,null,null,286,270,10,20,-130,30,null,null,358,341,140,20,10,20,null,null,429,416,270,20,140,20,null,null,508,491,280,20,270,20,null,null,510,510,-110,110,280,100,null,null,497,496,-140,90,-110,110,null,null,493,497,-230,110,-140,90,null,null,497,493,-310,90,-230,110,null,null,492,497,-330,140,-310,90,null,null,503,492,-350,120,-330,140,null,null,499,503,-500,130,-350,120,null,null,501,499,-500,220,-500,130,null,null,518,501,-340,220,-500,220,null,null,518,518,280,100,420,100,null,null,450,450,420,100,400,220,null,null,450,450,400,220,290,220,null,null,450,450,280,100,290,220,450,450,496,518,230,190,230,210,516,518,537,539,100,180,230,190,513,516,536,537,-330,190,100,180,514,513,537,536,-340,220,-330,190,518,514,540,537,290,220,230,210,null,null,518,518,230,210,-340,220,null,null,539,540,-490,310,40,320,null,null,673,673,-500,490,-490,310,null,null,673,673,-490,510,-500,490,null,null,673,673,70,500,-490,510,null,null,673,673,40,320,370,310,null,null,518,518,370,310,350,420,null,null,518,518,40,320,40,440,518,518,673,673,350,420,330,380,500,494,518,518,330,380,220,390,494,492,518,518,220,390,230,430,492,493,518,518,230,430,290,440,493,499,518,518,290,440,300,500,499,508,518,518,350,420,340,500,null,null,500,510,340,500,300,500,null,null,510,508,40,440,-120,440,644,637,673,673,-120,440,-120,480,637,637,673,673,-120,480,-70,500,637,640,673,673,-70,500,40,470,640,645,673,673,40,440,40,470,518,518,644,645,40,470,70,500,518,518,673,673,300,500,70,500,null,null,518,518,-340,740,10,730,null,null,476,554,10,730,50,730,null,null,566,571,10,760,10,730,554,554,568,566,-90,760,10,760,535,554,554,568,-150,790,-90,760,518,535,548,554,50,730,300,720,null,null,581,634,300,720,300,900,null,null,634,653,300,900,-20,900,null,null,653,591,90,760,50,730,578,571,594,581,-40,850,90,760,566,578,579,594,-40,880,-40,850,568,566,584,579,-500,740,-380,730,null,null,489,484,-490,900,-500,740,null,null,481,489,-450,900,-490,900,null,null,479,481,-380,730,-340,740,null,null,461,461,-380,730,-400,760,461,461,484,484,-400,760,-470,750,461,461,484,487,-470,750,-480,820,461,461,487,484,-480,820,-450,900,461,461,484,479,-170,790,-340,740,461,461,513,476,-150,790,-170,790,498,497,518,513,-170,830,-170,790,461,461,493,497,-240,860,-170,830,461,461,487,493,-320,860,-240,860,461,461,484,487,-380,810,-320,860,461,461,488,484,-360,880,-380,810,461,461,481,488,-450,900,-360,880,461,461,476,481,-120,840,-150,790,493,498,555,548,-40,880,-120,840,491,493,568,555,-20,900,-40,880,490,491,591,584,-20,900,-450,900,null,null,490,476,-500,990,-220,980,null,null,662,662,-490,1140,-500,990,null,null,662,662,-510,1170,-490,1140,null,null,662,662,-460,1180,-510,1170,null,null,662,662,-220,980,30,990,null,null,355,355,-220,980,-220,1170,355,355,662,662,-220,1170,-460,1180,355,355,662,662,30,990,260,1000,null,null,415,422,260,1000,260,1150,null,null,422,426,260,1150,220,1180,null,null,426,426,10,1020,30,990,355,355,415,415,30,1180,10,1020,355,355,422,415,-500,1210,-460,1180,null,null,355,355,-480,1410,-500,1210,null,null,355,355,-110,1400,-480,1410,null,null,355,355,-110,1200,30,1180,355,355,642,642,-110,1400,-110,1200,355,355,642,642,30,1180,140,1200,422,426,642,642,140,1200,220,1180,426,426,642,642,220,1180,250,1190,null,null,642,642,250,1190,220,1410,null,null,642,642,220,1410,-110,1400,null,null,642,642,200,-1560,130,-1570,null,null,511,511,130,-1550,200,-1560,null,null,511,511,130,-1570,130,-1550,null,null,511,511,-280,-1170,-330,-1180,null,null,155,154,-300,-1110,-280,-1170,null,null,162,155,-350,-1130,-300,-1110,null,null,160,162,-330,-1180,-350,-1130,null,null,154,160,10,-1120,-30,-1150,null,null,161,157,-40,-1120,10,-1120,null,null,161,161,-30,-1150,-40,-1120,null,null,157,161,350,-70,410,-50,560,567,597,597,410,-50,400,0,567,568,597,595,400,0,320,0,568,560,595,591,320,0,320,-50,560,558,591,594,320,-50,350,-70,558,560,594,597,90,1080,180,1080,420,423,443,443,180,1080,180,1150,423,426,443,443,180,1150,90,1160,426,423,443,443,90,1160,90,1080,423,420,443,443,100,1240,170,1240,642,642,658,658,170,1240,180,1290,642,642,658,658,180,1290,100,1310,642,642,658,658,100,1310,100,1240,642,642,658,658,-410,1490,-360,1510,null,null,541,541,-360,1510,210,1490,null,null,541,541,210,1490,230,1500,null,null,541,541,230,1500,220,1730,null,null,541,541,220,1730,-20,1730,null,null,541,541,-20,1730,-170,1680,null,null,541,541,-170,1680,-490,1640,null,null,541,541,-490,1640,-490,1510,null,null,541,541,-490,1510,-410,1490,null,null,541,541]}`),deichman:{tak:[20,-90,378,-10,20,378,-50,60,378,-90,70,375,-140,150,370,-260,240,356,-260,240,356,-390,230,340,-370,-50,339,-370,-50,339,-390,-240,334,-110,-230,369,-60,-170,376,20,-90,378,-50,60,378,-90,70,375,-260,240,356,-370,-50,339,-370,-50,339,-110,-230,369,-60,-170,376,-60,-170,376,-50,60,378,-90,70,375,-90,70,375,-370,-50,339,-60,-170,376,310,-250,335,370,-160,333,280,30,344,230,30,350,130,100,362,10,50,373,10,50,373,-20,80,375,-50,60,375,20,-90,369,-60,-170,375,40,-210,365,160,-210,352,170,-240,350,310,-250,335,310,-250,335,280,30,344,230,30,350,10,50,373,-50,60,375,-10,20,375,20,-90,369,40,-210,365,160,-210,352,160,-210,352,310,-250,335,230,30,350,230,30,350,10,50,373,-10,20,375,-10,20,375,20,-90,369,160,-210,352,160,-210,352,230,30,350,-10,20,375,160,250,333,-260,240,360,-140,150,362,-140,150,362,-90,70,365,-50,60,365,-20,80,361,10,50,362,130,100,348,130,100,348,230,30,349,280,30,345,160,250,333,-140,150,362,-50,60,365,130,100,348,280,30,345,160,250,333,160,250,333,-50,60,365,-20,80,361,-20,80,361,130,100,348,160,250,333,40,-210,350,-60,-170,361,-110,-230,354,-110,-230,354,170,-240,341,160,-210,345,160,-210,345,40,-210,350,-110,-230,354],vegger:[-110,-230,170,-240,null,null,354,341,170,-240,310,-250,null,null,350,335,310,-250,370,-160,null,null,335,333,370,-160,280,30,null,null,333,344,160,-210,170,-240,345,341,352,350,40,-210,160,-210,350,345,365,352,-60,-170,40,-210,361,350,375,365,-390,-240,-110,-230,null,null,334,369,-370,-50,-390,-240,null,null,339,334,-390,230,-370,-50,null,null,340,339,-260,240,-390,230,null,null,356,340,-110,-230,-60,-170,354,361,369,376,-60,-170,20,-90,375,369,376,378,20,-90,-10,20,369,375,378,378,-10,20,-50,60,375,375,378,378,280,30,230,30,345,349,344,350,230,30,130,100,349,348,350,362,130,100,10,50,348,362,362,373,10,50,-20,80,362,361,373,375,-20,80,-50,60,361,365,375,375,280,30,160,250,null,null,345,333,160,250,-260,240,null,null,333,360,-50,60,-90,70,365,365,378,375,-90,70,-140,150,365,362,375,370,-140,150,-260,240,362,360,370,356]},stortinget:{tak:[-290,0,309,-220,-30,307,-190,60,314,-110,70,315,-90,0,309,-50,-80,302,-170,-110,299,-220,-30,307,-290,0,309,-290,0,309,-240,-110,300,-150,-140,297,-120,-210,291,-310,-250,288,-280,-290,284,-280,-290,284,-160,-300,283,-30,-310,282,10,-20,307,20,-80,302,60,-110,299,60,-110,299,40,-180,293,100,-230,288,100,-230,288,70,-250,287,80,-310,281,80,-310,281,320,-310,281,360,-300,281,360,-300,281,360,-250,286,310,-250,286,290,-220,289,310,-50,303,270,-40,304,130,-110,299,200,-90,300,230,-40,304,230,-40,304,180,50,312,30,140,321,30,140,321,10,170,323,-20,170,323,-30,120,319,-70,140,321,-160,140,321,-160,140,321,-250,100,318,-290,0,309,-170,-110,299,-290,0,309,-150,-140,297,-280,-290,284,-30,-310,282,-60,-280,284,100,-230,288,80,-310,281,360,-300,281,290,-220,289,270,-40,304,270,-190,291,130,-110,299,230,-40,304,30,140,321,30,140,321,-20,170,323,-30,120,319,-160,140,321,-290,0,309,-190,60,314,-70,-130,297,-170,-110,299,-150,-140,297,-120,-210,291,-280,-290,284,-60,-280,284,100,-230,288,360,-300,281,310,-250,286,290,-220,289,270,-190,291,160,-200,291,130,-170,293,130,-110,299,30,140,321,-30,120,319,-160,140,321,-190,60,314,-70,-130,297,-150,-140,297,-110,-150,296,-110,-150,296,-120,-210,291,-60,-280,284,100,-230,288,310,-250,286,290,-220,289,130,-170,293,30,140,321,-30,120,319,-30,120,319,-190,60,314,-110,70,315,-70,-130,297,-110,-150,296,-60,-280,284,100,-230,288,290,-220,289,160,-200,291,-30,120,319,-110,70,315,-50,-80,302,-70,-130,297,-60,-280,284,-60,-210,290,60,-110,299,100,-230,288,160,-200,291,-50,-80,302,-70,-130,297,-60,-210,290,60,-110,299,160,-200,291,130,-170,293,-30,120,319,-50,-80,302,-60,-210,290,10,-20,307,60,-110,299,130,-170,293,-30,120,319,-60,-210,290,-20,-20,307,10,-20,307,130,-170,293,-30,120,319,-30,120,319,-20,-20,307,10,-20,307,-340,-310,275,-160,-300,275,-280,-290,275,-120,-210,275,-110,-150,275,-150,-140,275,-150,-200,275,-330,-190,275,-340,-210,275,-340,-310,275,-280,-290,275,-310,-250,275,-120,-210,275,-150,-140,275,-150,-200,275,-340,-210,275,-340,-310,275,-310,-250,275,-310,-250,275,-120,-210,275,-150,-200,275,-150,-200,275,-340,-210,275,-310,-250,275,290,230,279,340,250,277,340,290,276,340,290,276,310,310,276,10,310,286,10,310,286,60,250,286,120,220,285,120,220,285,50,210,288,30,140,290,180,50,288,230,-40,289,260,-20,288,260,-20,288,250,20,287,210,80,286,270,180,282,280,40,285,310,70,284,290,230,279,340,290,276,10,310,286,180,50,288,260,-20,288,210,80,286,270,180,282,310,70,284,290,230,279,290,230,279,10,310,286,120,220,285,30,140,290,180,50,288,210,80,286,140,190,285,270,180,282,290,230,279,30,140,290,210,80,286,130,110,288,140,190,285,290,230,279,120,220,285,120,220,285,30,140,290,130,110,288,130,110,288,140,190,285,120,220,285,0,290,287,60,250,293,10,310,287,10,310,287,-340,300,267,-330,180,274,-150,180,285,-160,140,286,-70,140,291,-70,270,284,0,290,287,10,310,287,-180,200,282,-150,180,285,-70,140,291,-70,270,284,10,310,287,-330,180,274,-180,200,282,-70,140,291,-70,270,284,-70,270,284,-330,180,274,-180,200,282,50,210,308,120,220,309,60,250,306,60,250,306,0,290,303,-70,270,302,-70,270,302,-70,140,308,-30,120,310,10,170,309,30,140,310,50,210,308,50,210,308,60,250,306,-70,270,302,-70,270,302,-30,120,310,-20,170,308,-20,170,308,10,170,309,50,210,308,50,210,308,-70,270,302,-20,170,308,-60,-280,305,-30,-310,301,80,-310,294,70,-250,299,100,-230,299,40,-180,307,40,-180,307,60,-110,311,20,-80,316,20,-80,316,10,-20,320,-20,-20,320,-20,-20,320,-60,-210,311,-60,-280,305,-60,-280,305,80,-310,294,70,-250,299,40,-180,307,20,-80,316,-20,-20,320,-60,-280,305,70,-250,299,40,-180,307,40,-180,307,-20,-20,320,-60,-280,305,310,-250,300,360,-250,332,360,70,346,360,70,346,310,70,331,280,40,309,280,40,309,250,20,288,260,-20,291,260,-20,291,270,-40,295,310,-50,319,310,-50,319,290,-220,291,310,-250,300,360,70,346,280,40,309,260,-20,291,310,-50,319,310,-250,300,360,70,346,360,70,346,260,-20,291,310,-50,319,-70,-130,313,-50,-80,323,-90,0,347,-90,0,347,-170,20,352,-220,-30,336,-220,-30,336,-170,-110,313,-70,-130,313,-70,-130,313,-90,0,347,-220,-30,336,290,230,293,310,70,338,360,70,344,360,70,344,360,290,294,340,290,293,340,250,300,290,230,293,360,70,344,360,70,344,340,290,293,340,250,300,-170,20,334,-90,0,343,-110,70,336,-190,60,330,-220,-30,333,-170,20,334,-170,20,334,-110,70,336,-190,60,330],vegger:[-160,-300,-30,-310,null,null,283,282,-30,-310,80,-310,null,null,301,294,-60,-280,-30,-310,284,282,305,301,-60,-210,-60,-280,290,284,311,305,-20,-20,-60,-210,307,290,320,311,10,-20,-20,-20,307,307,320,320,20,-80,10,-20,302,307,316,320,60,-110,20,-80,299,302,311,316,40,-180,60,-110,293,299,307,311,100,-230,40,-180,288,293,299,307,70,-250,100,-230,287,288,299,299,80,-310,70,-250,281,287,294,299,80,-310,320,-310,null,null,281,281,320,-310,360,-300,null,null,281,281,360,-300,360,-250,null,null,281,286,-340,-310,-160,-300,null,null,275,275,-340,-210,-340,-310,null,null,275,275,-330,-190,-340,-210,null,null,275,275,-150,-200,-330,-190,null,null,275,275,-150,-140,-150,-200,null,null,275,275,-280,-290,-160,-300,275,275,284,283,-310,-250,-280,-290,275,275,288,284,-120,-210,-310,-250,275,275,291,288,-110,-150,-120,-210,275,275,296,291,-150,-140,-110,-150,275,275,297,296,310,-250,360,-250,286,286,300,332,290,-220,310,-250,289,286,291,300,310,-50,290,-220,303,289,319,291,270,-40,310,-50,304,303,295,319,360,-250,360,70,null,null,332,346,-240,-110,-150,-140,null,null,300,297,-290,0,-240,-110,null,null,309,300,-250,100,-290,0,null,null,318,309,-160,140,-250,100,null,null,321,318,200,-90,230,-40,null,null,300,304,130,-110,200,-90,null,null,299,300,130,-170,130,-110,null,null,293,299,160,-200,130,-170,null,null,291,293,270,-190,160,-200,null,null,291,291,270,-40,270,-190,null,null,304,291,230,-40,180,50,289,288,304,312,180,50,30,140,288,290,312,321,230,-40,260,-20,null,null,289,288,260,-20,270,-40,null,null,291,295,-220,-30,-170,-110,307,299,336,313,-170,-110,-70,-130,299,297,313,313,-70,-130,-50,-80,297,302,313,323,-50,-80,-90,0,302,309,323,347,-170,20,-220,-30,334,333,352,336,-90,0,-170,20,343,334,347,352,-190,60,-220,-30,314,307,330,333,-110,70,-190,60,315,314,336,330,-90,0,-110,70,309,315,343,336,250,20,260,-20,287,288,288,291,280,40,250,20,null,null,309,288,250,20,210,80,null,null,287,286,210,80,130,110,null,null,286,288,130,110,140,190,null,null,288,285,140,190,270,180,null,null,285,282,270,180,280,40,null,null,282,285,310,70,280,40,284,285,331,309,310,70,360,70,331,346,338,344,290,230,310,70,279,284,293,338,340,250,290,230,277,279,300,293,340,290,340,250,276,277,293,300,360,70,360,290,null,null,344,294,360,290,340,290,null,null,294,293,-70,140,-160,140,291,286,321,321,-150,180,-160,140,null,null,285,286,-180,200,-150,180,null,null,282,285,-330,180,-180,200,null,null,274,282,-340,300,-330,180,null,null,267,274,10,310,-340,300,null,null,287,267,30,140,10,170,310,309,321,323,10,170,-20,170,309,308,323,323,-20,170,-30,120,308,310,323,319,-30,120,-70,140,310,308,319,321,30,140,50,210,290,288,310,308,50,210,120,220,288,285,308,309,120,220,60,250,285,286,309,306,-70,270,-70,140,284,291,302,308,0,290,-70,270,287,284,303,302,60,250,0,290,293,287,306,303,60,250,10,310,286,286,293,287,340,290,310,310,null,null,276,276,310,310,10,310,null,null,276,286]},domkirken:{tak:[320,-150,242,290,-140,218,250,-170,204,250,-200,217,230,-200,203,230,-240,220,230,-240,220,320,-240,260,320,-150,242,320,-150,242,250,-170,204,250,-200,217,250,-200,217,230,-240,220,320,-150,242,-300,-40,478,-170,-40,482,-160,-20,473,-160,-20,473,-170,80,423,-300,70,423,-300,70,423,-300,-40,478,-160,-20,473,70,20,261,180,80,169,190,130,169,190,130,169,160,170,181,120,160,217,120,160,217,120,220,216,30,230,294,30,230,294,20,50,294,20,-10,294,20,-10,294,20,-230,294,120,-220,217,120,-220,217,130,-80,208,80,-20,252,70,20,261,190,130,169,120,160,217,120,160,217,30,230,294,20,-10,294,20,-10,294,120,-220,217,80,-20,252,70,20,261,120,160,217,20,-10,294,20,-10,294,80,-20,252,70,20,261,310,20,279,280,90,220,180,80,220,180,80,220,70,20,272,80,-20,306,80,-20,306,290,-20,306,310,20,279,310,20,279,180,80,220,80,-20,306,280,-90,215,300,-80,221,290,-20,279,290,-20,279,80,-20,275,130,-80,217,130,-80,217,280,-90,215,290,-20,279,-230,-60,401,-180,-80,378,-170,-40,415,-170,-40,415,-300,-40,415,-290,-70,394,-290,-70,394,-230,-60,401,-170,-40,415,20,-10,296,20,50,250,-50,100,216,-50,100,216,-170,80,231,-160,-20,296,-10,-10,296,20,-10,296,-50,100,216,-50,100,216,-160,-20,296,-10,-10,296,-50,100,218,20,50,278,30,230,278,30,230,278,-50,220,218,-50,100,218,-50,-220,227,20,-230,265,20,-10,282,20,-10,282,-10,-10,266,-80,-110,223,-50,-130,234,-50,-220,227,20,-10,282,20,-10,282,-80,-110,223,-50,-130,234,-290,-120,231,-320,-150,253,-320,-240,297,-320,-240,297,-190,-240,265,-190,-190,240,-190,-190,240,-240,-120,218,-290,-120,231,-290,-120,231,-320,-240,297,-190,-190,240,-90,-80,235,-80,-110,225,-10,-10,273,-10,-10,273,-160,-20,276,-170,-40,264,-170,-40,264,-180,-80,241,-90,-80,235,-90,-80,235,-10,-10,273,-170,-40,264,300,220,224,270,160,234,300,80,270,300,80,270,320,80,270,320,220,232,320,220,232,300,220,224,300,80,270,150,-150,181,170,-200,178,230,-200,175,230,-200,175,250,-170,175,230,-120,178,230,-120,178,170,-120,181,150,-150,181,150,-150,181,230,-200,175,230,-120,178],vegger:[-50,-220,20,-230,null,null,227,265,-50,-130,-50,-220,null,null,234,227,-80,-110,-50,-130,null,null,223,234,20,-230,120,-220,null,null,294,217,120,-220,130,-80,null,null,217,208,20,-10,20,-230,282,265,294,294,230,-200,230,-240,null,null,203,220,230,-240,320,-240,null,null,220,260,320,-240,320,-150,null,null,260,242,320,-150,290,-140,null,null,242,218,290,-140,250,-170,null,null,218,204,170,-200,230,-200,null,null,178,175,150,-150,170,-200,null,null,181,178,170,-120,150,-150,null,null,181,181,230,-120,170,-120,null,null,178,181,250,-170,230,-120,null,null,175,178,250,-200,230,-200,null,null,217,203,250,-170,250,-200,null,null,204,217,230,-200,250,-170,null,null,175,175,-90,-80,-80,-110,null,null,235,225,-180,-80,-90,-80,null,null,241,235,-80,-110,-10,-10,223,266,225,273,130,-80,280,-90,null,null,217,215,280,-90,300,-80,null,null,215,221,300,-80,290,-20,null,null,221,279,80,-20,130,-80,252,208,275,217,-230,-60,-180,-80,null,null,401,378,-290,-70,-230,-60,null,null,394,401,-300,-40,-290,-70,null,null,415,394,-180,-80,-170,-40,241,264,378,415,-300,-40,-170,-40,415,415,478,482,-300,70,-300,-40,null,null,423,478,-170,80,-300,70,null,null,423,423,-170,-40,-160,-20,264,276,482,473,-160,-20,-10,-10,276,273,296,296,-160,-20,-170,80,296,231,473,423,80,-20,290,-20,275,279,306,306,290,-20,310,20,null,null,306,279,310,20,280,90,null,null,279,220,280,90,180,80,null,null,220,220,-10,-10,20,-10,266,282,296,296,20,50,20,-10,250,296,294,294,70,20,80,-20,261,252,272,306,180,80,70,20,169,261,220,272,-50,100,20,50,216,250,218,278,30,230,20,50,278,278,294,294,-50,100,-170,80,null,null,216,231,180,80,190,130,null,null,169,169,190,130,160,170,null,null,169,181,160,170,120,160,null,null,181,217,120,160,120,220,null,null,217,216,120,220,30,230,null,null,216,294,-50,220,-50,100,null,null,218,218,30,230,-50,220,null,null,278,218,-320,-240,-190,-240,null,null,297,265,-190,-240,-190,-190,null,null,265,240,-190,-190,-240,-120,null,null,240,218,-240,-120,-290,-120,null,null,218,231,-290,-120,-320,-150,null,null,231,253,-320,-150,-320,-240,null,null,253,297,300,80,320,80,null,null,270,270,320,80,320,220,null,null,270,232,320,220,300,220,null,null,232,224,300,220,270,160,null,null,224,234,270,160,300,80,null,null,234,270]},nationaltheatret:{tak:[230,20,249,360,50,236,390,100,246,390,100,246,240,90,268,190,50,265,-40,-120,253,-160,-110,276,-200,-120,280,-140,-150,261,-180,-180,259,-150,-210,245,100,-10,262,230,20,249,390,100,246,-40,-120,253,-200,-120,280,-140,-150,261,-140,-150,261,-150,-210,245,220,-180,192,100,-10,262,390,100,246,190,50,265,0,-120,247,-40,-120,253,-140,-150,261,100,-10,262,190,50,265,0,20,288,0,-120,247,-140,-150,261,220,-180,192,220,-180,192,100,-10,262,0,20,288,0,20,288,0,-120,247,220,-180,192,-360,-10,253,-200,0,266,-200,80,278,-200,80,278,-350,70,268,-370,30,259,-370,30,259,-390,40,259,-390,-120,231,-300,-120,238,-250,-200,227,-150,-210,233,-180,-180,236,-140,-150,244,-200,-120,245,-200,-120,245,-200,-40,259,-350,-50,246,-360,-10,253,-200,80,278,-370,30,259,-300,-120,238,-150,-210,233,-180,-180,236,-180,-180,236,-200,-120,245,-350,-50,246,-360,-30,249,-360,-10,253,-370,30,259,-300,-120,238,-180,-180,236,-350,-50,246,-360,-30,249,-370,30,259,-390,-120,231,-390,-120,231,-300,-120,238,-350,-50,246,-350,-50,246,-360,-30,249,-390,-120,231,-160,130,246,-10,110,256,10,190,245,10,190,245,-20,230,237,-190,230,230,-190,230,230,-290,190,231,-290,120,242,-290,120,242,-390,110,239,-390,40,249,-390,40,249,-370,30,252,-350,70,247,-350,70,247,-200,80,252,-200,90,250,-200,120,246,-160,130,246,10,190,245,10,190,245,-190,230,230,-290,120,242,-290,120,242,-390,40,249,-350,70,247,-350,70,247,-200,90,250,-200,120,246,-200,120,246,10,190,245,-290,120,242,-290,120,242,-350,70,247,-200,120,246,370,-140,222,460,-50,230,450,0,242,450,0,242,230,20,274,100,-10,282,100,-10,282,220,-180,232,370,-210,206,370,-140,222,450,0,242,100,-10,282,100,-10,282,370,-210,206,370,-140,222,240,90,243,390,100,242,390,110,238,390,110,238,360,200,197,270,200,195,230,170,207,10,190,193,-10,110,228,-10,110,228,-10,100,232,0,20,258,0,20,258,190,50,258,240,90,243,240,90,243,390,110,238,270,200,195,230,170,207,-10,110,228,0,20,258,240,90,243,270,200,195,230,170,207,230,170,207,0,20,258,240,90,243,420,60,217,390,110,274,390,100,266,360,50,252,230,20,275,450,0,152,450,0,152,460,50,181,420,60,217,420,60,217,390,100,266,360,50,252,360,50,252,450,0,152,420,60,217,-40,-120,324,-30,-70,361,-60,-10,406,-60,-10,406,-120,10,422,-140,-10,408,-140,-10,408,-170,-60,371,-160,-110,334,-160,-110,334,-40,-120,324,-60,-10,406,-60,-10,406,-140,-10,408,-160,-110,334,-120,10,387,-60,-10,393,-40,80,355,-40,80,355,-150,90,355,-160,60,368,-160,60,368,-140,-10,396,-120,10,387,-120,10,387,-40,80,355,-160,60,368,-150,90,329,-40,80,345,-10,100,320,-10,100,320,-10,110,306,-160,130,281,-160,130,281,-200,120,286,-200,90,327,-200,90,327,-160,60,345,-150,90,329,-150,90,329,-10,100,320,-160,130,281,-160,130,281,-200,90,327,-150,90,329,-360,-30,271,-350,-50,269,-200,-40,275,-200,-40,275,-200,0,280,-360,-10,273,-360,-10,273,-360,-30,271,-200,-40,275,-140,-10,370,-160,60,361,-200,90,299,-200,-40,292,-200,-120,288,-160,-110,351,-170,-60,338,-140,-10,370,-200,90,299,-200,0,294,-200,-40,292,-160,-110,351,-170,-60,338,-200,90,299,-200,80,299,-200,80,299,-200,0,294,-160,-110,351,-160,-110,351,-170,-60,338,-200,80,299,0,-120,285,0,20,285,-10,100,302,-10,100,302,-40,80,350,-60,-10,365,-30,-70,333,-40,-120,348,0,-120,285,0,-120,285,-10,100,302,-60,-10,365,-60,-10,365,-30,-70,333,0,-120,285],vegger:[-250,-200,-150,-210,null,null,227,233,-300,-120,-250,-200,null,null,238,227,-390,-120,-300,-120,null,null,231,238,-390,40,-390,-120,null,null,259,231,-150,-210,220,-180,null,null,245,192,-180,-180,-150,-210,236,233,259,245,-140,-150,-180,-180,244,236,261,259,-200,-120,-140,-150,245,244,280,261,220,-180,370,-210,null,null,232,206,370,-210,370,-140,null,null,206,222,370,-140,460,-50,null,null,222,230,460,-50,450,0,null,null,230,242,100,-10,220,-180,262,192,282,232,230,20,100,-10,249,262,274,282,-200,-40,-200,-120,259,245,292,288,-200,-120,-160,-110,280,276,288,351,-160,-110,-40,-120,276,253,334,324,-170,-60,-160,-110,338,351,371,334,-140,-10,-170,-60,370,338,408,371,-40,-120,0,-120,253,247,348,285,0,-120,0,20,247,288,285,285,-40,-120,-30,-70,348,333,324,361,-30,-70,-60,-10,333,365,361,406,-350,-50,-200,-40,246,259,269,275,-360,-30,-350,-50,249,246,271,269,-360,-10,-360,-30,253,249,273,271,-200,0,-360,-10,266,253,280,273,-200,0,-200,-40,280,275,294,292,-160,60,-140,-10,361,370,368,396,-120,10,-140,-10,387,396,422,408,-60,-10,-120,10,393,387,406,422,-60,-10,-40,80,365,350,393,355,-200,80,-200,0,278,266,299,294,450,0,230,20,152,275,242,274,450,0,460,50,null,null,152,181,460,50,420,60,null,null,181,217,420,60,390,110,null,null,217,274,190,50,0,20,258,258,265,288,240,90,190,50,243,258,268,265,390,100,240,90,242,243,246,268,0,20,-10,100,258,232,285,302,360,50,230,20,236,249,252,275,390,100,360,50,246,236,266,252,-370,30,-390,40,252,249,259,259,-350,70,-370,30,247,252,268,259,-200,80,-350,70,252,247,278,268,-390,110,-390,40,null,null,239,249,-290,120,-390,110,null,null,242,239,-290,190,-290,120,null,null,231,242,-190,230,-290,190,null,null,230,231,-20,230,-190,230,null,null,237,230,10,190,-20,230,null,null,245,237,-200,90,-160,60,299,361,327,345,-150,90,-160,60,329,345,355,368,-40,80,-150,90,345,329,355,355,-200,90,-200,80,250,252,299,299,-40,80,-10,100,350,302,345,320,-200,120,-200,90,246,250,286,327,-160,130,-200,120,246,246,281,286,-10,110,-160,130,256,246,306,281,-10,100,-10,110,232,228,320,306,390,110,390,100,238,242,274,266,-10,110,10,190,228,193,256,245,390,110,360,200,null,null,238,197,360,200,270,200,null,null,197,195,270,200,230,170,null,null,195,207,230,170,10,190,null,null,207,193]},universitetet:JSON.parse(`{"tak":[40,230,269,60,180,271,140,320,254,140,320,254,120,350,248,-30,340,250,-30,340,250,-40,390,243,-190,390,243,-220,340,250,-370,350,248,-380,290,259,-380,290,259,-320,190,271,-290,200,271,-270,230,269,40,230,269,140,320,254,-30,340,250,-190,390,243,-220,340,250,-220,340,250,-380,290,259,-290,200,271,-270,230,269,140,320,254,-30,340,250,-220,340,250,-290,200,271,-270,230,269,-270,230,269,-30,340,250,-220,340,250,150,300,238,150,310,238,140,320,237,60,180,249,-10,220,245,-230,210,244,-230,210,244,-280,170,247,-290,100,254,-330,90,254,-350,160,248,-380,170,247,-380,130,250,-420,100,253,-420,-40,265,-330,-40,266,-330,-60,268,-320,-90,270,-320,-90,270,-290,-70,269,-280,-30,265,-280,-30,265,-180,-20,265,-170,10,262,-170,10,262,-170,90,255,-230,120,252,-20,170,249,-10,110,254,20,60,259,20,60,259,40,-150,271,80,-140,271,80,-140,271,90,-70,271,90,-30,268,90,-30,268,420,-20,269,420,20,265,420,20,265,370,60,261,120,60,260,130,120,254,150,220,246,150,260,242,150,260,242,150,300,238,140,320,237,-330,90,254,-380,170,247,-380,130,250,-380,130,250,-420,-40,265,-330,-40,266,-330,-40,266,-320,-90,270,-280,-30,265,-280,-30,265,-170,10,262,-230,120,252,20,60,259,80,-140,271,90,-30,268,90,-30,268,420,20,265,120,60,260,120,60,260,130,120,254,150,260,242,150,260,242,140,320,237,60,180,249,-330,90,254,-380,130,250,-330,-40,266,-330,-40,266,-280,-30,265,-230,120,252,-20,170,249,20,60,259,90,-30,268,90,-30,268,120,60,260,150,260,242,-290,100,254,-330,90,254,-330,-40,266,-330,-40,266,-230,120,252,-220,170,248,90,-30,268,150,260,242,60,180,249,-230,210,244,-290,100,254,-330,-40,266,-20,170,249,90,-30,268,60,180,249,-230,210,244,-330,-40,266,-220,170,248,-220,170,248,-20,170,249,60,180,249,60,180,249,-230,210,244,-220,170,248,-270,-140,266,-290,-70,271,-320,-90,268,-320,-90,268,-330,-60,271,-380,-230,255,-380,-230,255,-390,-340,245,-370,-350,245,-210,-340,251,-200,-390,247,-60,-380,252,-60,-320,257,90,-300,263,80,-170,272,80,-170,272,80,-140,272,40,-150,272,-250,-200,261,-270,-140,266,-320,-90,268,-320,-90,268,-380,-230,255,-370,-350,245,-210,-340,251,-60,-380,252,-60,-320,257,80,-170,272,40,-150,272,30,-180,271,-250,-200,261,-320,-90,268,-370,-350,245,-370,-350,245,-210,-340,251,-60,-320,257,80,-170,272,30,-180,271,10,-220,267,10,-220,267,-250,-200,261,-370,-350,245,-60,-320,257,80,-170,272,10,-220,267,10,-220,267,-370,-350,245,-60,-320,257,-230,-110,240,-160,-90,234,-170,-20,254,-170,-20,254,-170,10,262,-180,-20,256,-180,-20,256,-280,-30,263,-290,-70,260,-290,-70,260,-270,-140,238,-240,-140,233,-230,-110,240,-170,-20,254,-180,-20,256,-290,-70,260,-240,-140,233,-230,-110,240,-230,-110,240,-180,-20,256,-290,-70,260,390,-130,240,420,-130,240,420,-20,262,420,-20,262,90,-30,258,90,-70,251,90,-70,251,130,-120,241,160,-90,247,160,-90,247,250,-100,246,370,-90,248,370,-90,248,390,-130,240,420,-20,262,420,-20,262,90,-70,251,160,-90,247,160,-90,247,370,-90,248,420,-20,262,420,20,260,420,70,255,350,110,248,210,90,246,130,120,242,120,60,246,370,60,254,420,20,260,350,110,248,350,110,248,210,90,246,120,60,246,120,60,246,370,60,254,350,110,248,-10,220,260,60,180,260,40,230,260,-270,230,260,-290,200,260,-280,170,260,-230,210,260,-10,220,260,40,230,260,-270,230,260,-280,170,260,-230,210,260,-230,210,260,40,230,260,-270,230,260,-20,-20,221,-10,-50,227,-10,80,198,-10,80,198,-170,90,205,-170,10,223,-170,10,223,-170,-20,229,-20,-20,221,-20,-20,221,-10,80,198,-170,10,223,120,-350,240,130,-260,251,80,-170,262,-60,-320,246,-60,-380,238,-30,-340,243,120,-350,240,80,-170,262,90,-300,247,90,-300,247,-60,-320,246,-30,-340,243,-30,-340,243,120,-350,240,90,-300,247,80,-170,264,130,-260,236,130,-120,227,130,-120,227,90,-70,258,80,-140,264,80,-140,264,80,-170,264,130,-120,227,-160,-90,201,-10,-80,197,-10,-50,203,-10,-50,203,-20,-20,210,-170,-20,216,-170,-20,216,-160,-90,201,-10,-50,203,10,-220,257,30,-180,248,-10,-120,231,-210,-170,242,-240,-140,233,-270,-140,233,10,-220,257,-10,-120,231,-50,-170,244,-210,-170,242,-270,-140,233,-250,-200,250,-250,-200,250,10,-220,257,-50,-170,244,-50,-170,244,-210,-170,242,-250,-200,250,-380,-130,235,-380,-230,230,-330,-60,258,-330,-60,258,-330,-40,258,-420,-40,210,-420,-40,210,-430,-100,200,-380,-130,235,-380,-130,235,-330,-60,258,-420,-40,210,40,-150,263,20,60,255,-10,110,239,-10,-80,238,-10,-120,238,30,-180,259,30,-180,259,40,-150,263,-10,110,239,-10,-50,238,-10,-80,238,30,-180,259,30,-180,259,-10,110,239,-10,80,239,-10,80,239,-10,-50,238,30,-180,259,-290,100,269,-280,170,269,-290,200,269,-320,190,263,-380,290,243,-380,170,243,-350,160,250,-330,90,258,-290,100,269,-290,100,269,-290,200,269,-320,190,263,-320,190,263,-380,170,243,-350,160,250,-350,160,250,-290,100,269,-320,190,263,280,180,326,330,250,326,290,390,307,290,390,307,160,400,288,150,310,295,150,260,300,150,220,303,180,190,310,180,190,310,280,180,326,290,390,307,290,390,307,150,310,295,150,300,296,150,300,296,150,260,300,180,190,310,180,190,310,290,390,307,150,300,296,440,70,330,440,230,314,420,240,302,420,240,302,410,240,297,400,230,293,400,230,293,380,230,282,340,190,267,340,190,267,350,110,283,420,70,325,420,70,325,440,70,330,420,240,302,420,240,302,400,230,293,340,190,267,340,190,267,420,70,325,420,240,302,310,-380,311,400,-380,262,440,-300,318,400,-300,340,390,-250,389,320,-250,389,310,-380,311,440,-300,318,400,-300,340,400,-300,340,320,-250,389,310,-380,311,400,-300,344,440,-300,314,410,-150,331,410,-150,331,340,-130,383,310,-140,391,310,-140,391,320,-250,391,390,-250,350,390,-250,350,400,-300,344,410,-150,331,410,-150,331,310,-140,391,390,-250,350,310,-140,363,340,-130,370,310,-120,365,310,-120,365,240,-210,308,240,-330,296,240,-330,296,160,-340,240,160,-400,234,160,-400,234,310,-400,336,310,-380,338,310,-380,338,320,-250,358,310,-140,363,310,-140,363,310,-120,365,240,-330,296,240,-330,296,160,-400,234,310,-380,338,310,-380,338,310,-140,363,240,-330,296,350,370,312,290,390,276,330,250,251,380,260,291,380,230,280,400,230,294,410,240,306,420,240,313,440,250,332,440,250,332,440,400,390,370,400,339,370,400,339,350,370,312,330,250,251,380,260,291,400,230,294,410,240,306,410,240,306,440,250,332,370,400,339,370,400,339,330,250,251,380,260,291,380,260,291,410,240,306,370,400,339,410,-150,342,420,-130,348,390,-130,337,390,-130,337,370,-90,335,250,-100,293,250,-100,293,220,-150,276,240,-210,276,310,-120,311,340,-130,320,410,-150,342,410,-150,342,390,-130,337,250,-100,293,250,-100,293,240,-210,276,310,-120,311,310,-120,311,410,-150,342,250,-100,293],"vegger":[-200,-390,-60,-380,null,null,247,252,-210,-340,-200,-390,null,null,251,247,-370,-350,-210,-340,null,null,245,251,-390,-340,-370,-350,null,null,245,245,-380,-230,-390,-340,null,null,255,245,-60,-380,-30,-340,null,null,238,243,-30,-340,120,-350,null,null,243,240,120,-350,130,-260,null,null,240,251,-60,-380,-60,-320,238,246,252,257,-60,-320,90,-300,246,247,257,263,90,-300,80,-170,247,262,263,272,310,-400,310,-380,null,null,336,338,160,-400,310,-400,null,null,234,336,160,-340,160,-400,null,null,240,234,240,-330,160,-340,null,null,296,240,240,-210,240,-330,null,null,308,296,310,-380,400,-380,null,null,311,262,400,-380,440,-300,null,null,262,318,320,-250,310,-380,358,338,389,311,400,-300,440,-300,340,318,344,314,400,-300,390,-250,344,350,340,389,390,-250,320,-250,350,391,389,389,440,-300,410,-150,null,null,314,331,130,-260,80,-170,236,264,251,262,130,-260,130,-120,null,null,236,227,310,-140,320,-250,363,358,391,391,340,-130,310,-140,370,363,383,391,-380,-130,-380,-230,null,null,235,230,-430,-100,-380,-130,null,null,200,235,-420,-40,-430,-100,null,null,210,200,-330,-60,-380,-230,258,230,271,255,310,-120,240,-210,311,276,365,308,340,-130,310,-120,320,311,370,365,220,-150,240,-210,null,null,276,276,250,-100,220,-150,null,null,293,276,30,-180,10,-220,248,257,271,267,10,-220,-250,-200,257,250,267,261,-250,-200,-270,-140,250,233,261,266,40,-150,30,-180,263,259,272,271,-10,-120,30,-180,231,248,238,259,80,-170,80,-140,264,264,272,272,20,60,40,-150,255,263,259,271,-10,110,20,60,239,255,254,259,410,-150,340,-130,342,320,331,383,410,-150,420,-130,null,null,342,348,-270,-140,-240,-140,233,233,238,233,-270,-140,-290,-70,238,260,266,271,-210,-170,-240,-140,null,null,242,233,-50,-170,-210,-170,null,null,244,242,-10,-120,-50,-170,null,null,231,244,-240,-140,-230,-110,null,null,233,240,-230,-110,-160,-90,null,null,240,234,80,-140,90,-70,264,258,271,271,420,-130,390,-130,240,240,348,337,390,-130,370,-90,240,248,337,335,370,-90,250,-100,248,246,335,293,420,-130,420,-20,null,null,240,262,-10,-80,-10,-120,null,null,238,238,90,-70,130,-120,258,227,251,241,130,-120,160,-90,null,null,241,247,160,-90,250,-100,null,null,247,246,-160,-90,-10,-80,null,null,201,197,-160,-90,-170,-20,201,216,234,254,-10,-50,-10,-80,203,197,238,238,-290,-70,-320,-90,269,270,271,268,-320,-90,-330,-60,270,268,268,271,-290,-70,-280,-30,260,263,269,265,-280,-30,-180,-20,263,256,265,265,-180,-20,-170,10,256,262,265,262,90,-70,90,-30,251,258,271,268,90,-30,420,-20,258,262,268,269,-330,-40,-330,-60,258,258,266,268,-420,-40,-330,-40,210,258,265,266,-10,80,-10,-50,198,227,239,238,-20,-20,-10,-50,210,203,221,227,-170,-20,-20,-20,216,210,229,221,-420,100,-420,-40,null,null,253,265,-380,130,-420,100,null,null,250,253,-380,170,-380,130,null,null,247,250,-170,-20,-170,10,229,223,254,262,420,-20,420,20,null,null,269,265,-170,10,-170,90,223,205,262,255,420,20,370,60,260,254,265,261,370,60,120,60,254,246,261,260,120,60,130,120,246,242,260,254,420,20,420,70,null,null,260,255,350,110,420,70,248,255,283,325,420,70,440,70,null,null,325,330,440,70,440,230,null,null,330,314,440,230,420,240,null,null,314,302,-10,80,-170,90,null,null,198,205,-10,110,-10,80,null,null,239,239,-170,90,-230,120,null,null,255,252,-230,120,-220,170,null,null,252,248,-220,170,-20,170,null,null,248,249,-20,170,-10,110,null,null,249,254,350,110,210,90,null,null,248,246,210,90,130,120,null,null,246,242,340,190,350,110,null,null,267,283,380,230,340,190,null,null,282,267,130,120,150,220,null,null,254,246,-350,160,-380,170,250,243,248,247,-350,160,-330,90,248,254,250,258,-330,90,-290,100,254,254,258,269,-290,100,-280,170,254,247,269,269,-380,290,-380,170,null,null,243,243,-280,170,-230,210,247,244,260,260,-230,210,-10,220,244,245,260,260,-10,220,60,180,245,249,260,260,-280,170,-290,200,260,260,269,269,60,180,140,320,249,237,271,254,40,230,60,180,260,260,269,271,-270,230,40,230,260,260,269,269,-290,200,-270,230,260,260,271,269,-320,190,-290,200,263,269,271,271,-380,290,-320,190,243,263,259,271,150,220,180,190,null,null,303,310,180,190,280,180,null,null,310,326,280,180,330,250,null,null,326,326,150,260,150,220,242,246,300,303,400,230,380,230,294,280,293,282,380,260,380,230,null,null,291,280,330,250,380,260,null,null,251,291,410,240,400,230,null,null,297,293,400,230,410,240,null,null,294,306,410,240,420,240,297,302,306,313,420,240,440,250,null,null,313,332,440,250,440,400,null,null,332,390,440,400,370,400,null,null,390,339,370,400,350,370,null,null,339,312,350,370,290,390,null,null,312,276,330,250,290,390,251,276,326,307,150,260,150,300,null,null,242,238,150,300,150,260,null,null,296,300,-370,350,-380,290,null,null,248,259,-220,340,-370,350,null,null,250,248,-190,390,-220,340,null,null,243,250,-40,390,-190,390,null,null,243,243,-30,340,-40,390,null,null,250,243,120,350,-30,340,null,null,248,250,140,320,120,350,null,null,254,248,150,310,150,300,238,238,295,296,150,310,140,320,null,null,238,237,160,400,150,310,null,null,288,295,290,390,160,400,null,null,307,288]}`),spektrum:{tak:[-490,-270,287,-480,-380,290,-420,-380,290,-400,-320,288,-330,-350,288,-260,-330,287,-260,-330,287,-230,-380,289,480,-380,284,480,-380,284,490,-360,283,490,-80,275,490,-80,275,430,130,269,390,180,268,390,250,265,490,280,264,490,330,262,490,330,262,410,360,262,410,300,264,380,290,264,30,380,264,-80,380,264,-270,290,268,-350,300,269,-370,210,272,-370,210,272,-420,180,273,-410,130,274,-410,130,274,-480,-10,279,-490,-270,287,-490,-270,287,-420,-380,290,-400,-320,288,-400,-320,288,-260,-330,287,480,-380,284,480,-380,284,490,-80,275,390,180,268,390,250,265,490,330,262,410,300,264,380,290,264,-80,380,264,-270,290,268,-270,290,268,-370,210,272,-410,130,274,-410,130,274,-490,-270,287,-400,-320,288,-400,-320,288,480,-380,284,390,180,268,390,250,265,410,300,264,380,290,264,380,290,264,-270,290,268,-410,130,274,-410,130,274,-400,-320,288,390,180,268,390,180,268,390,250,265,380,290,264,380,290,264,-410,130,274,390,180,268,-420,-380,307,-230,-380,339,-260,-330,318,-330,-350,313,-400,-320,296,-420,-380,307,-420,-380,307,-260,-330,318,-330,-350,313],vegger:[-480,-380,-420,-380,null,null,290,290,-490,-270,-480,-380,null,null,287,290,-480,-10,-490,-270,null,null,279,287,-410,130,-480,-10,null,null,274,279,-420,180,-410,130,null,null,273,274,-370,210,-420,180,null,null,272,273,-350,300,-370,210,null,null,269,272,-270,290,-350,300,null,null,268,269,-80,380,-270,290,null,null,264,268,30,380,-80,380,null,null,264,264,380,290,30,380,null,null,264,264,410,300,380,290,null,null,264,264,410,360,410,300,null,null,262,264,490,330,410,360,null,null,262,262,490,280,490,330,null,null,264,262,390,250,490,280,null,null,265,264,390,180,390,250,null,null,268,265,430,130,390,180,null,null,269,268,490,-80,430,130,null,null,275,269,490,-360,490,-80,null,null,283,275,480,-380,490,-360,null,null,284,283,-230,-380,480,-380,null,null,289,284,-420,-380,-230,-380,null,null,307,339,-400,-320,-420,-380,288,290,296,307,-330,-350,-400,-320,288,288,313,296,-260,-330,-330,-350,287,288,318,313,-230,-380,-260,-330,289,287,339,318]},akershus:{tak:[130,110,343,150,120,338,180,280,333,180,280,333,110,280,348,120,220,345,120,220,345,70,50,358,60,-110,360,70,-190,358,10,-200,367,30,-230,367,30,-230,367,50,-250,363,120,-240,346,180,-260,333,180,-240,333,140,-240,341,140,-240,341,140,-130,341,120,-100,346,120,-100,346,170,50,334,140,50,341,130,110,343,180,280,333,120,220,345,120,220,345,60,-110,360,80,-120,356,70,-190,358,30,-230,367,120,-240,346,120,-240,346,180,-260,333,140,-240,341,120,-100,346,140,50,341,130,110,343,130,110,343,120,220,345,80,-120,356,80,-120,356,70,-190,358,120,-240,346,120,-240,346,140,-240,341,120,-100,346,120,-100,346,130,110,343,80,-120,356,80,-120,356,120,-240,346,120,-100,346,140,-130,330,140,-240,330,180,-240,309,180,-240,309,220,-190,282,210,-130,290,210,-130,290,140,-130,330,180,-240,309,-110,390,404,-110,350,451,-40,340,456,-40,340,456,-10,330,456,190,320,456,190,320,456,200,390,385,90,390,392,90,390,392,70,410,370,-120,420,370,-120,420,370,-150,390,407,-110,390,404,-110,390,404,-40,340,456,190,320,456,190,320,456,90,390,392,-120,420,370,-120,420,370,-110,390,404,190,320,456,180,-310,416,130,-300,422,10,-290,422,10,-290,422,-100,-300,422,-140,-330,385,-140,-330,385,-140,-360,338,70,-360,338,70,-360,338,80,-390,290,170,-390,290,170,-390,290,180,-310,416,10,-290,422,10,-290,422,-140,-330,385,70,-360,338,70,-360,338,170,-390,290,10,-290,422,-60,220,380,-20,240,394,-20,250,394,-20,250,394,-50,280,383,-80,270,373,-100,20,365,-120,0,358,-120,-180,358,-120,-180,358,-150,-210,347,-140,-330,350,-140,-330,350,-100,-300,364,-100,-260,364,-100,-260,364,10,-290,402,130,-300,443,130,-300,443,120,-280,440,30,-270,409,30,-270,409,30,-230,409,10,-200,402,10,-200,402,-10,-190,396,-60,-200,378,-60,-200,378,-50,10,383,-80,30,372,-60,220,380,-20,250,394,-80,270,373,-120,-180,358,-140,-330,350,-100,-260,364,-100,-260,364,130,-300,443,30,-270,409,30,-270,409,10,-200,402,-60,-200,378,-80,30,372,-60,220,380,-80,270,373,-100,20,365,-120,-180,358,-100,-260,364,-100,-260,364,30,-270,409,-60,-200,378,-80,30,372,-80,270,373,-100,20,365,-100,20,365,-100,-260,364,-60,-200,378,-60,-200,378,-80,30,372,-100,20,365,130,-300,396,180,-310,394,180,-260,365,180,-260,365,120,-240,364,50,-250,380,50,-250,380,30,-230,371,30,-270,395,120,-280,386,130,-300,396,180,-260,365,180,-260,365,50,-250,380,30,-270,395,30,-270,395,120,-280,386,180,-260,365,70,-190,333,80,-120,315,60,-110,315,30,-180,376,-10,-190,430,10,-200,410,70,-190,333,60,-110,315,30,-180,376,30,-180,376,10,-200,410,70,-190,333,-50,280,433,-20,250,465,-10,330,467,-10,330,467,-40,340,437,-90,300,393,-90,300,393,-110,320,372,-150,320,334,-150,320,334,-170,50,340,-170,20,343,-170,20,343,-120,0,393,-100,20,410,-80,270,405,-50,280,433,-10,330,467,-90,300,393,-150,320,334,-170,20,343,-170,20,343,-100,20,410,-80,270,405,-80,270,405,-10,330,467,-90,300,393,-90,300,393,-170,20,343,-80,270,405,120,220,332,110,280,325,100,280,321,80,100,326,50,80,317,50,50,319,120,220,332,100,280,321,80,100,326,80,100,326,50,50,319,70,50,326,70,50,326,120,220,332,80,100,326,110,280,399,180,280,395,190,320,430,-10,330,451,-20,250,380,-20,240,371,-20,240,371,0,240,370,0,290,415,0,290,415,100,280,400,110,280,399,110,280,399,190,320,430,-10,330,451,-10,330,451,-20,240,371,0,290,415,0,290,415,110,280,399,-10,330,451,-100,-260,389,-100,-300,402,10,-290,414,-110,320,417,-90,300,398,-40,340,445,-40,340,445,-110,350,445,-110,320,417],vegger:[-140,-330,-140,-360,null,null,385,338,-140,-360,70,-360,null,null,338,338,70,-360,80,-390,null,null,338,290,80,-390,170,-390,null,null,290,290,170,-390,180,-310,null,null,290,416,-100,-300,-140,-330,364,350,422,385,-150,-210,-140,-330,null,null,347,350,-120,-180,-150,-210,null,null,358,347,-120,0,-120,-180,null,null,358,358,180,-310,130,-300,394,396,416,422,180,-310,180,-260,null,null,394,365,10,-290,130,-300,422,422,402,443,130,-300,120,-280,396,386,443,440,120,-280,30,-270,386,395,440,409,30,-270,30,-230,395,371,409,409,10,-290,-100,-300,414,402,422,422,-100,-260,-100,-300,364,364,389,402,10,-290,-100,-260,402,364,414,389,180,-260,120,-240,333,346,365,364,120,-240,50,-250,346,363,364,380,50,-250,30,-230,363,367,380,371,180,-260,180,-240,null,null,333,333,180,-240,140,-240,309,330,333,341,140,-240,140,-130,330,330,341,341,180,-240,220,-190,null,null,309,282,220,-190,210,-130,null,null,282,290,210,-130,140,-130,null,null,290,330,30,-230,10,-200,367,367,409,402,-10,-190,10,-200,396,402,430,410,10,-200,70,-190,367,358,410,333,80,-120,70,-190,315,333,356,358,60,-110,80,-120,315,315,360,356,-10,-190,-60,-200,null,null,396,378,-60,-200,-50,10,null,null,378,383,-50,10,-80,30,null,null,383,372,-80,30,-60,220,null,null,372,380,-60,220,-20,240,null,null,380,394,30,-180,-10,-190,null,null,376,430,60,-110,30,-180,null,null,315,376,140,-130,120,-100,null,null,341,346,120,-100,170,50,null,null,346,334,170,50,140,50,null,null,334,341,140,50,130,110,null,null,341,343,130,110,150,120,null,null,343,338,150,120,180,280,null,null,338,333,70,50,60,-110,null,null,358,360,-170,20,-120,0,null,null,343,393,-170,50,-170,20,null,null,340,343,-150,320,-170,50,null,null,334,340,-110,320,-150,320,null,null,372,334,-120,0,-100,20,358,365,393,410,-100,20,-80,270,365,373,410,405,-80,270,-50,280,373,383,405,433,-50,280,-20,250,383,394,433,465,50,50,70,50,null,null,319,326,50,80,50,50,null,null,317,319,80,100,50,80,null,null,326,317,100,280,80,100,null,null,321,326,120,220,70,50,332,326,345,358,110,280,120,220,325,332,348,345,-20,240,0,240,null,null,371,370,0,240,0,290,null,null,370,415,0,290,100,280,null,null,415,400,-20,240,-20,250,371,380,394,394,-20,250,-10,330,380,451,465,467,100,280,110,280,321,325,400,399,110,280,180,280,348,333,399,395,180,280,190,320,null,null,395,430,-110,320,-90,300,372,393,417,398,-90,300,-40,340,393,437,398,445,-110,350,-110,320,null,null,445,417,-10,330,190,320,451,430,456,456,190,320,200,390,null,null,456,385,200,390,90,390,null,null,385,392,90,390,70,410,null,null,392,370,70,410,-120,420,null,null,370,370,-120,420,-150,390,null,null,370,407,-150,390,-110,390,null,null,407,404,-110,390,-110,350,null,null,404,451,-40,340,-10,330,437,467,456,456,-110,350,-40,340,445,445,451,456]},nidarosdomen:{tak:[80,80,342,80,110,304,70,130,289,70,130,289,40,110,304,40,80,342,90,40,392,80,-10,450,350,0,441,350,0,441,390,-10,450,420,30,403,420,30,403,420,50,378,390,70,352,350,60,365,340,80,340,190,70,354,80,80,342,70,130,289,40,80,342,40,80,342,90,40,392,350,0,441,350,0,441,420,30,403,390,70,352,190,70,354,80,80,342,40,80,342,350,0,441,390,70,352,350,60,365,190,70,354,40,80,342,350,0,441,350,0,441,350,60,365,190,70,354,350,-60,365,350,0,430,80,-10,423,80,-10,423,70,-70,341,110,-70,342,110,-70,342,240,-80,336,350,-80,338,350,-80,338,350,-60,365,80,-10,423,80,-10,423,110,-70,342,350,-80,338,70,130,311,100,130,281,100,220,253,80,220,274,80,250,264,30,240,318,30,240,318,20,270,319,-10,260,352,-10,90,404,-30,70,431,0,50,407,0,50,407,40,80,357,40,110,348,40,110,348,70,130,311,100,220,253,30,240,318,-10,260,352,-10,90,404,-10,90,404,0,50,407,40,110,348,40,110,348,100,220,253,80,220,274,80,220,274,30,240,318,-10,90,404,-10,90,404,40,110,348,80,220,274,-70,-250,294,10,-240,387,20,-40,403,20,-40,403,10,-30,392,-20,-70,356,-20,-70,356,-60,-70,310,-100,-80,263,-100,-80,263,-110,-130,251,-80,-130,285,-70,-150,296,-70,-250,294,20,-40,403,-20,-70,356,-100,-80,263,-80,-130,285,-80,-130,285,-70,-150,296,20,-40,403,20,-40,403,-20,-70,356,-80,-130,285,-30,70,348,-10,90,368,-10,260,364,-10,260,364,-30,260,344,-30,240,345,-30,240,345,-90,240,284,-80,140,296,-90,120,287,-120,120,257,-120,80,257,-120,80,257,-70,70,308,-30,70,348,-30,70,348,-10,260,364,-30,240,345,-90,120,287,-120,80,257,-30,70,348,-30,70,348,-30,240,345,-80,140,296,-80,140,296,-90,120,287,-30,70,348,-10,30,508,0,50,537,-30,70,564,-30,70,564,-70,70,564,-80,10,483,-120,0,470,-510,-10,475,-500,-110,351,-500,-110,351,-430,-110,351,-430,-90,356,-430,-90,356,-100,-80,354,-60,-70,366,-60,30,511,-10,30,508,-30,70,564,-120,0,470,-500,-110,351,-430,-90,356,-430,-90,356,-60,-70,366,-80,-50,396,-60,30,511,-30,70,564,-80,10,483,-80,10,483,-120,0,470,-430,-90,356,-430,-90,356,-80,-50,396,-80,0,468,-80,0,468,-60,30,511,-80,10,483,-80,10,483,-430,-90,356,-80,0,468,120,-100,258,110,-70,258,70,-70,308,70,-70,308,20,-40,370,10,-240,386,10,-240,386,90,-240,286,90,-100,284,90,-100,284,120,-100,258,70,-70,308,70,-70,308,10,-240,386,90,-100,284,-80,10,461,-70,70,357,-120,80,335,-320,70,337,-430,70,329,-430,50,363,-430,50,363,-510,50,357,-510,-10,462,-510,-10,462,-120,0,467,-80,10,461,-80,10,461,-120,80,335,-200,70,347,-200,70,347,-320,70,337,-430,50,363,-430,50,363,-510,-10,462,-80,10,461,-80,10,461,-200,70,347,-430,50,363,-410,-220,522,-410,-140,487,-430,-110,473,-430,-110,473,-500,-110,470,-510,-210,514,-450,-200,512,-410,-220,522,-430,-110,473,-430,-110,473,-510,-210,514,-450,-200,512,510,-40,226,500,-70,223,510,-130,237,510,-130,237,530,-130,248,530,-40,240,530,-40,240,510,-40,226,510,-130,237,-510,190,519,-510,90,515,-430,90,479,-430,90,479,-420,100,474,-420,150,477,-420,150,477,-400,150,468,-410,180,473,-510,190,519,-430,90,479,-420,150,477,-420,150,477,-410,180,473,-510,190,519,490,-10,266,440,10,291,440,-30,268,410,-40,270,350,-60,274,350,-80,262,350,-80,262,240,-80,292,240,-110,274,420,-110,226,490,-10,266,440,-30,268,440,-30,268,410,-40,270,350,-80,262,350,-80,262,240,-110,274,260,-110,269,420,-110,226,440,-30,268,350,-80,262,350,-80,262,260,-110,269,420,-110,226,-410,-140,246,-110,-130,246,-100,-80,289,-100,-80,289,-430,-90,292,-430,-110,274,-430,-110,274,-410,-140,246,-100,-80,289,490,-10,234,500,40,230,460,60,267,460,60,267,420,50,312,420,30,313,420,30,313,440,10,290,490,-10,234,490,-10,234,460,60,267,420,30,313,-320,70,286,-200,70,290,-190,130,242,-190,130,242,-300,130,242,-330,110,251,-310,90,269,-320,70,286,-190,130,242,-190,130,242,-330,110,251,-310,90,269,420,50,288,460,60,261,400,110,251,380,80,284,340,90,295,340,80,303,340,80,303,350,60,313,390,70,287,390,70,287,420,50,288,400,110,251,380,80,284,340,80,303,390,70,287,390,70,287,400,110,251,380,80,284,340,90,249,380,80,267,400,110,249,400,110,249,400,130,229,320,130,213,320,130,213,340,90,249,400,110,249,240,-110,250,240,-80,280,110,-70,287,110,-70,287,120,-100,257,200,-110,249,200,-110,249,200,-130,230,260,-130,230,260,-130,230,260,-110,250,240,-110,250,240,-110,250,110,-70,287,200,-110,249,200,-110,249,260,-130,230,240,-110,250,-200,70,297,-120,80,292,-120,120,256,-120,120,256,-190,130,244,-200,70,297,-320,70,290,-310,90,281,-330,110,267,-330,110,267,-330,130,256,-350,130,253,-350,110,264,-410,120,249,-420,100,258,-420,100,258,-430,90,262,-430,70,273,-430,70,273,-320,70,290,-330,110,267,-330,110,267,-350,130,253,-350,110,264,-350,110,264,-420,100,258,-430,70,273,-430,70,273,-330,110,267,-350,110,264,80,80,285,190,70,283,200,110,255,200,110,255,80,110,261,80,80,285,-430,70,320,-430,90,289,-510,90,348,-510,90,348,-510,50,376,-430,50,350,-430,50,350,-430,70,320,-510,90,348,340,80,310,340,90,291,320,130,213,320,130,213,200,130,213,200,110,230,200,110,230,190,70,304,340,80,310,340,80,310,320,130,213,200,110,230,80,-10,482,90,40,434,40,80,552,40,80,552,0,50,680,-10,30,719,-10,30,719,10,-30,691,20,-40,668,20,-40,668,70,-70,540,80,-10,482,80,-10,482,40,80,552,-10,30,719,-10,30,719,20,-40,668,80,-10,482,410,-40,333,440,-30,292,440,10,330,440,10,330,420,30,400,390,-10,415,390,-10,415,410,-40,333,440,10,330,350,-60,317,410,-40,317,390,-10,389,390,-10,389,350,0,431,350,-60,317,-60,-70,472,-20,-70,593,10,-30,730,10,-30,730,-10,30,741,-60,30,590,-60,30,590,-80,0,494,-80,-50,444,-80,-50,444,-60,-70,472,10,-30,730,10,-30,730,-60,30,590,-80,-50,444],vegger:[-70,-250,10,-240,null,null,294,387,-70,-150,-70,-250,null,null,296,294,-80,-130,-70,-150,null,null,285,296,-110,-130,-80,-130,null,null,251,285,10,-240,90,-240,null,null,386,286,90,-240,90,-100,null,null,286,284,90,-100,120,-100,null,null,284,258,10,-240,20,-40,386,370,387,403,-410,-220,-410,-140,null,null,522,487,-450,-200,-410,-220,null,null,512,522,-510,-210,-450,-200,null,null,514,512,-500,-110,-510,-210,null,null,470,514,-410,-140,-110,-130,null,null,246,246,-410,-140,-430,-110,246,274,487,473,-110,-130,-100,-80,251,263,246,289,-430,-110,-500,-110,351,351,473,470,-510,-10,-500,-110,null,null,475,351,-430,-110,-430,-90,274,292,351,356,-430,-90,-100,-80,292,289,356,354,260,-130,260,-110,null,null,230,250,200,-130,260,-130,null,null,230,230,200,-110,200,-130,null,null,249,230,120,-100,200,-110,null,null,257,249,240,-110,260,-110,250,250,274,269,240,-80,240,-110,280,250,292,274,260,-110,420,-110,null,null,269,226,420,-110,490,-10,null,null,226,266,110,-70,120,-100,258,258,287,257,-100,-80,-60,-70,263,310,354,366,110,-70,240,-80,287,280,342,336,240,-80,350,-80,292,262,336,338,350,-80,350,-60,262,274,338,365,-80,-50,-60,-70,396,366,444,472,-80,0,-80,-50,468,396,494,444,-60,30,-80,0,511,468,590,494,-10,30,-60,30,508,511,741,590,-60,-70,-20,-70,310,356,472,593,-20,-70,10,-30,356,392,593,730,70,-70,110,-70,308,258,341,342,20,-40,70,-70,370,308,668,540,70,-70,80,-10,341,423,540,482,350,-60,410,-40,274,270,317,317,350,-60,350,0,317,431,365,430,10,-30,20,-40,392,403,691,668,10,-30,-10,30,691,719,730,741,410,-40,440,-30,270,268,333,292,440,-30,440,10,268,291,292,330,390,-10,410,-40,389,317,415,333,-120,0,-510,-10,467,462,470,475,-80,10,-120,0,461,467,483,470,-70,70,-80,10,357,461,564,483,-510,50,-510,-10,null,null,357,462,80,-10,350,0,423,430,450,441,80,-10,90,40,450,392,482,434,90,40,40,80,392,342,434,552,350,0,390,-10,431,389,441,450,390,-10,420,30,415,400,450,403,490,-10,440,10,234,290,266,291,490,-10,500,40,null,null,234,230,500,40,460,60,null,null,230,267,440,10,420,30,290,313,330,400,0,50,-10,30,537,508,680,719,420,30,420,50,313,312,403,378,-510,50,-430,50,357,363,376,350,-430,70,-430,50,320,350,329,363,-510,90,-510,50,null,null,348,376,0,50,-30,70,407,431,537,564,40,80,0,50,357,407,552,680,420,50,390,70,288,287,378,352,390,70,350,60,287,313,352,365,350,60,340,80,313,303,365,340,460,60,420,50,261,288,267,312,-320,70,-430,70,290,273,337,329,-430,70,-430,90,273,262,320,289,-30,70,-70,70,348,308,564,564,-70,70,-120,80,308,257,357,335,-10,90,-30,70,368,348,404,431,-10,260,-10,90,364,368,352,404,460,60,400,110,null,null,261,251,-200,70,-320,70,290,286,347,337,-320,70,-310,90,286,269,290,281,-310,90,-330,110,269,251,281,267,-120,80,-200,70,292,297,335,347,-190,130,-200,70,242,290,244,297,40,80,40,110,342,304,357,348,40,110,70,130,304,289,348,311,190,70,80,80,283,285,354,342,80,80,80,110,285,261,342,304,340,80,190,70,310,304,340,354,190,70,200,110,304,230,283,255,340,80,340,90,303,295,310,291,-510,90,-430,90,348,289,515,479,-510,190,-510,90,null,null,519,515,-410,180,-510,190,null,null,473,519,-400,150,-410,180,null,null,468,473,-420,150,-400,150,null,null,477,468,-420,100,-420,150,null,null,474,477,-430,90,-420,100,262,258,479,474,-120,80,-120,120,257,257,292,256,380,80,340,90,267,249,284,295,400,110,380,80,249,267,251,284,340,90,320,130,249,213,291,213,-410,120,-420,100,null,null,249,258,-350,110,-410,120,null,null,264,249,-350,130,-350,110,null,null,253,264,-330,130,-350,130,null,null,256,253,-330,110,-330,130,null,null,267,256,-300,130,-330,110,null,null,242,251,-190,130,-300,130,null,null,242,242,80,110,70,130,null,null,304,289,200,110,80,110,null,null,255,261,200,130,200,110,null,null,213,230,320,130,200,130,null,null,213,213,-90,120,-120,120,null,null,287,257,-80,140,-90,120,null,null,296,287,-90,240,-80,140,null,null,284,296,-30,240,-90,240,null,null,345,284,-30,260,-30,240,null,null,344,345,-10,260,-30,260,null,null,364,344,-120,120,-190,130,null,null,256,244,400,110,400,130,null,null,249,229,400,130,320,130,null,null,229,213,70,130,100,130,null,null,311,281,100,130,100,220,null,null,281,253,100,220,80,220,null,null,253,274,80,220,80,250,null,null,274,264,80,250,30,240,null,null,264,318,30,240,20,270,null,null,318,319,20,270,-10,260,null,null,319,352,510,-130,530,-130,null,null,237,248,530,-130,530,-40,null,null,248,240,530,-40,510,-40,null,null,240,226,510,-40,500,-70,null,null,226,223,500,-70,510,-130,null,null,223,237]},kristiansten:{tak:[80,-90,802,70,80,799,-10,90,832,-10,90,832,20,-100,828,80,-90,802,-90,80,782,-80,-70,777,20,-100,829,20,-100,829,-10,90,829,-90,80,782],vegger:[-80,-70,20,-100,null,null,777,829,-90,80,-80,-70,null,null,782,777,-10,90,-90,80,null,null,829,782,20,-100,80,-90,null,null,828,802,80,-90,70,80,null,null,802,799,70,80,-10,90,null,null,799,832,-10,90,20,-100,829,829,832,828]},haakonshallen:{tak:[-190,80,189,-200,0,290,200,0,286,200,0,286,190,90,168,-160,90,175,-160,90,175,-190,80,189,200,0,286,160,-100,150,200,-70,194,200,0,289,200,0,289,-200,0,288,-190,-90,157,120,-80,178,160,-100,150,200,0,289,200,0,289,-190,-90,157,120,-80,178],vegger:[-200,0,-190,-90,null,null,288,157,-190,-90,120,-80,null,null,157,178,120,-80,160,-100,null,null,178,150,160,-100,200,-70,null,null,150,194,200,-70,200,0,null,null,194,289,200,0,-200,0,286,290,289,288,-190,80,-200,0,null,null,189,290,-160,90,-190,80,null,null,175,189,190,90,-160,90,null,null,168,175,200,0,190,90,null,null,286,168]},rosenkrantz:{tak:[-80,-10,305,80,0,305,90,20,302,90,20,302,100,50,269,10,80,223,10,80,223,-110,80,207,-100,10,287,-80,10,290,-80,-10,305,90,20,302,90,20,302,10,80,223,-100,10,287,-100,10,287,-80,10,290,90,20,302,90,-30,267,90,20,301,80,0,301,80,0,301,-80,-10,301,-40,-60,246,-40,-60,246,40,-60,238,40,-30,272,40,-30,272,90,-30,267,80,0,301,80,0,301,-40,-60,246,40,-30,272,120,-50,238,120,50,202,100,50,208,100,50,208,90,20,223,90,-30,241,90,-30,241,40,-30,257,40,-60,268,120,-50,238,100,50,208,90,-30,241,90,-30,241,40,-60,268,120,-50,238,-60,-80,212,-40,-60,270,-80,-10,278,-80,-10,278,-80,10,285,-100,10,276,-100,10,276,-100,-70,165,-60,-80,212,-60,-80,212,-80,-10,278,-100,10,276],vegger:[-60,-80,-40,-60,null,null,212,270,-100,-70,-60,-80,null,null,165,212,-100,10,-100,-70,null,null,276,165,-40,-60,40,-60,null,null,246,238,-40,-60,-80,-10,246,301,270,278,40,-60,120,-50,null,null,268,238,120,-50,120,50,null,null,238,202,120,50,100,50,null,null,202,208,40,-30,40,-60,272,238,257,268,40,-30,90,-30,257,241,272,267,90,-30,90,20,241,223,267,301,-80,-10,80,0,301,301,305,305,80,0,90,20,301,301,305,302,-80,10,-80,-10,285,278,290,305,-100,10,-80,10,276,285,287,290,-110,80,-100,10,null,null,207,287,10,80,-110,80,null,null,223,207,100,50,10,80,null,null,269,223,90,20,100,50,223,208,302,269]},stavangerdomkirke:{tak:[-210,-100,162,60,-80,166,50,-40,198,-20,-50,191,-180,-20,216,-250,-50,193,-210,-100,162,50,-40,198,-20,-50,191,-20,-50,191,-250,-50,193,-210,-100,162,-320,120,313,-320,40,279,-300,50,283,-300,80,297,-270,80,296,-250,120,313,-320,120,313,-300,50,283,-300,80,297,-300,80,297,-250,120,313,-320,120,313,280,-30,248,320,-10,260,320,40,288,320,40,288,290,50,288,240,30,287,240,30,287,80,30,288,-320,10,282,-320,10,282,-310,-60,237,-250,-50,243,50,-40,245,60,-80,219,120,-100,209,120,-100,209,160,-90,211,160,-70,224,160,-70,224,220,-70,223,240,-20,255,240,-20,255,280,-30,248,320,40,288,-320,10,282,-250,-50,243,-180,-20,261,50,-40,245,120,-100,209,160,-70,224,160,-70,224,240,-20,255,320,40,288,240,30,287,-320,10,282,-180,-20,261,10,-10,264,50,-40,245,160,-70,224,160,-70,224,320,40,288,240,30,287,240,30,287,-180,-20,261,10,-10,264,10,-10,264,160,-70,224,240,30,287,80,90,179,110,90,180,100,120,162,30,100,170,10,120,162,-60,100,168,-60,100,168,-220,110,162,-230,80,177,-230,80,177,-230,70,185,80,70,194,80,90,179,100,120,162,30,100,170,30,100,170,-60,100,168,-230,80,177,-230,80,177,80,70,194,80,90,179,80,90,179,30,100,170,-230,80,177,80,30,254,240,30,266,240,120,213,170,100,220,100,120,206,110,90,221,110,90,221,80,90,219,80,70,231,80,70,231,-230,70,207,-170,40,230,80,30,254,240,120,213,170,100,220,170,100,220,110,90,221,80,70,231,80,70,231,-170,40,230,80,30,254,80,30,254,170,100,220,80,70,231,320,40,268,330,120,265,280,120,313,280,120,313,270,70,318,290,70,299,290,70,299,290,50,298,320,40,268,320,40,268,280,120,313,290,70,299,-170,40,254,-230,70,234,-240,70,234,-240,70,234,-300,50,242,-320,40,253,-320,40,253,-320,10,275,80,30,266,-170,40,254,-240,70,234,-320,40,253,-320,40,253,80,30,266,-170,40,254,-180,-20,231,-20,-50,204,50,-40,210,50,-40,210,10,-10,251,-180,-20,231,270,70,286,280,120,298,240,120,264,240,30,258,290,50,302,290,70,303,270,70,286,240,120,264,240,30,258,240,30,258,290,70,303,270,70,286,-240,70,250,-230,80,247,-220,110,259,-220,110,259,-250,120,293,-270,80,284,-270,80,284,-300,80,299,-300,50,290,-300,50,290,-240,70,250,-220,110,259,-220,110,259,-270,80,284,-300,50,290,220,-70,231,250,-110,266,290,-80,317,290,-80,317,280,-30,310,240,-20,260,240,-20,260,220,-70,231,290,-80,317,290,-80,309,330,-90,283,320,-10,213,320,-10,213,280,-30,294,290,-80,309,250,-110,243,330,-120,172,330,-90,257,330,-90,257,290,-80,288,250,-110,243],vegger:[220,-70,250,-110,null,null,231,266,250,-110,330,-120,null,null,243,172,330,-120,330,-90,null,null,172,257,250,-110,290,-80,243,288,266,317,290,-80,330,-90,288,257,309,283,330,-90,320,-10,null,null,283,213,60,-80,120,-100,null,null,219,209,120,-100,160,-90,null,null,209,211,160,-90,160,-70,null,null,211,224,160,-70,220,-70,null,null,224,223,-210,-100,60,-80,null,null,162,166,-250,-50,-210,-100,null,null,193,162,50,-40,60,-80,198,166,245,219,240,-20,220,-70,255,223,260,231,280,-30,240,-20,248,255,310,260,290,-80,280,-30,309,294,317,310,-310,-60,-250,-50,null,null,237,243,-320,10,-310,-60,null,null,282,237,-250,-50,-180,-20,193,216,243,261,-20,-50,50,-40,191,198,204,210,-180,-20,-20,-50,216,191,231,204,10,-10,50,-40,251,210,264,245,-180,-20,10,-10,231,251,261,264,280,-30,320,-10,294,213,248,260,320,-10,320,40,null,null,260,288,80,30,-320,10,266,275,288,282,-320,40,-320,10,null,null,253,275,80,30,-170,40,254,230,266,254,-170,40,-230,70,230,207,254,234,240,30,80,30,266,254,287,288,-320,40,-300,50,253,242,279,283,-320,120,-320,40,null,null,313,279,-250,120,-320,120,null,null,313,313,290,50,240,30,302,258,288,287,240,120,240,30,213,266,264,258,320,40,290,50,268,298,288,288,320,40,330,120,null,null,268,265,330,120,280,120,null,null,265,313,-300,50,-240,70,242,234,290,250,-300,80,-300,50,297,283,299,290,-300,80,-270,80,299,284,297,296,-270,80,-250,120,284,293,296,313,290,50,290,70,298,299,302,303,270,70,290,70,286,303,318,299,280,120,270,70,298,286,313,318,-230,70,-240,70,null,null,234,234,80,70,-230,70,194,185,231,207,80,90,80,70,179,194,219,231,110,90,80,90,180,179,221,219,100,120,110,90,162,180,206,221,-230,80,-230,70,null,null,177,185,-240,70,-230,80,null,null,250,247,-230,80,-220,110,177,162,247,259,-220,110,-250,120,null,null,259,293,-60,100,-220,110,null,null,168,162,10,120,-60,100,null,null,162,168,30,100,10,120,null,null,170,162,100,120,30,100,null,null,162,170,170,100,100,120,null,null,220,206,240,120,170,100,null,null,213,220,280,120,240,120,null,null,298,264]},bragerneskirke:{tak:[180,120,233,150,120,238,140,100,250,140,100,250,150,70,259,180,50,255,180,50,255,200,60,242,180,120,233,180,120,233,140,100,250,180,50,255,140,-50,332,160,-40,340,140,10,394,140,10,394,-250,20,449,-260,-60,367,-170,-50,367,-170,-70,346,-120,-60,351,-120,-90,320,-160,-110,304,140,-110,280,140,-110,280,150,-90,289,150,-80,299,140,10,394,-260,-60,367,-170,-50,367,-120,-60,351,-120,-90,320,140,-110,280,140,-110,280,150,-80,299,140,-50,332,140,-50,332,140,10,394,-170,-50,367,-170,-50,367,-120,-60,351,140,-110,280,140,-110,280,140,-50,332,-170,-50,367,140,20,373,150,70,320,140,100,289,140,100,289,140,120,268,100,100,292,100,100,292,80,120,273,-90,100,306,-90,100,306,-110,120,287,-170,110,301,-190,40,376,-260,60,360,-270,40,382,-270,40,382,-250,20,401,140,10,383,140,20,373,140,100,289,100,100,292,-90,100,306,-170,110,301,-170,50,364,-190,40,376,-270,40,382,140,10,383,140,10,383,140,20,373,100,100,292,100,100,292,-90,100,306,-170,50,364,-170,50,364,-190,40,376,140,10,383,140,10,383,100,100,292,-170,50,364,260,-30,290,260,30,319,240,30,326,240,30,326,140,20,340,140,10,340,140,10,340,160,-40,318,200,-60,295,200,-60,295,260,-30,290,240,30,326,240,30,326,140,10,340,200,-60,295,240,30,311,240,60,272,200,60,279,180,50,295,150,70,274,140,20,336,140,20,336,240,30,311,200,60,279,200,60,279,180,50,295,140,20,336,150,-90,243,190,-80,243,200,-60,243,200,-60,243,160,-40,294,140,-50,295,150,-80,251,150,-90,243,200,-60,243,200,-60,243,140,-50,295,150,-80,251,-120,-60,370,-170,-70,363,-160,-110,327,-160,-110,327,-120,-90,344,-120,-60,370],vegger:[-160,-110,140,-110,null,null,304,280,140,-110,150,-90,null,null,280,289,-170,-70,-160,-110,null,null,363,327,-160,-110,-120,-90,304,320,327,344,-120,-90,-120,-60,320,351,344,370,-120,-60,-170,-70,351,346,370,363,150,-90,150,-80,null,null,289,299,150,-90,190,-80,null,null,243,243,190,-80,200,-60,null,null,243,243,150,-80,150,-90,null,null,251,243,150,-80,140,-50,251,295,299,332,140,-50,160,-40,295,294,332,340,-170,-50,-170,-70,null,null,367,346,-260,-60,-170,-50,null,null,367,367,-250,20,-260,-60,null,null,449,367,200,-60,260,-30,null,null,295,290,260,-30,260,30,null,null,290,319,260,30,240,30,null,null,319,326,160,-40,200,-60,294,243,318,295,160,-40,140,10,318,340,340,394,140,10,-250,20,383,401,394,449,140,10,140,20,340,340,383,373,-270,40,-250,20,null,null,382,401,-260,60,-270,40,null,null,360,382,-190,40,-260,60,null,null,376,360,-170,50,-190,40,null,null,364,376,-170,110,-170,50,null,null,301,364,-110,120,-170,110,null,null,287,301,-90,100,-110,120,null,null,306,287,80,120,-90,100,null,null,273,306,100,100,80,120,null,null,292,273,140,120,100,100,null,null,268,292,140,100,140,120,null,null,289,268,240,30,140,20,311,336,326,340,140,20,150,70,336,274,373,320,240,30,240,60,null,null,311,272,240,60,200,60,null,null,272,279,200,60,180,50,242,255,279,295,180,50,150,70,255,259,295,274,200,60,180,120,null,null,242,233,180,120,150,120,null,null,233,238,150,120,140,100,null,null,238,250,150,70,140,100,259,250,320,289]},tromsodomkirke:{tak:[130,-60,182,140,-10,222,130,10,239,130,10,239,30,30,258,-270,30,267,-270,30,267,-250,-20,225,-200,-30,215,-200,-30,215,-200,-70,183,-80,-70,179,-80,-70,179,-80,-100,161,10,-100,161,10,-70,177,110,-80,166,130,-60,182,130,-60,182,130,10,239,-270,30,267,-270,30,267,-200,-30,215,-80,-70,179,-80,-70,179,10,-100,161,10,-70,177,10,-70,177,130,-60,182,-270,30,267,-270,30,267,-80,-70,179,10,-70,177,30,30,225,130,10,237,180,60,191,180,60,191,180,80,174,150,90,167,70,80,180,0,110,158,-80,110,162,-110,90,180,-150,100,174,-160,80,191,-160,80,191,-190,90,184,-210,50,220,-210,50,220,-250,60,213,-270,30,240,-270,30,240,30,30,225,180,60,191,180,60,191,150,90,167,70,80,180,70,80,180,-80,110,162,-110,90,180,-110,90,180,-160,80,191,-210,50,220,-210,50,220,-270,30,240,180,60,191,180,60,191,70,80,180,-110,90,180,-110,90,180,-210,50,220,180,60,191,140,-10,218,200,0,182,180,60,184,180,60,184,130,10,220,140,-10,218,130,-60,175,190,-40,165,200,0,190,200,0,190,140,-10,202,130,-60,175],vegger:[110,-80,130,-60,null,null,166,182,10,-70,110,-80,null,null,177,166,10,-100,10,-70,null,null,161,177,-80,-100,10,-100,null,null,161,161,-80,-70,-80,-100,null,null,179,161,-200,-70,-80,-70,null,null,183,179,-200,-30,-200,-70,null,null,215,183,-250,-20,-200,-30,null,null,225,215,-270,30,-250,-20,null,null,267,225,130,-60,190,-40,null,null,175,165,190,-40,200,0,null,null,165,190,130,-60,140,-10,175,202,182,222,140,-10,200,0,202,190,218,182,140,-10,130,10,218,220,222,239,200,0,180,60,null,null,182,184,130,10,30,30,237,225,239,258,30,30,-270,30,225,240,258,267,130,10,180,60,220,184,237,191,-250,60,-270,30,null,null,213,240,-210,50,-250,60,null,null,220,213,-190,90,-210,50,null,null,184,220,-160,80,-190,90,null,null,191,184,-150,100,-160,80,null,null,174,191,-110,90,-150,100,null,null,180,174,-80,110,-110,90,null,null,162,180,0,110,-80,110,null,null,158,162,70,80,0,110,null,null,180,158,150,90,70,80,null,null,167,180,180,80,150,90,null,null,174,167,180,60,180,80,null,null,191,174]},roroskirke:{tak:[-260,-40,6607,-190,-40,6615,-190,-10,6615,-190,-10,6615,-210,40,6613,-260,40,6608,-260,40,6608,-260,-40,6607,-190,-10,6615,150,-10,6775,170,40,6724,170,60,6703,170,60,6703,100,130,6624,50,120,6631,50,120,6631,40,150,6598,-10,150,6597,-30,120,6625,-90,120,6620,-100,90,6651,-100,90,6651,-100,10,6735,-70,-10,6758,-70,-10,6758,150,-10,6775,170,60,6703,50,120,6631,-10,150,6597,-30,120,6625,-30,120,6625,-100,90,6651,-70,-10,6758,-70,-10,6758,170,60,6703,50,120,6631,50,120,6631,-30,120,6625,-70,-10,6758,110,-120,6619,170,-50,6700,150,-10,6739,150,-10,6739,-70,-10,6739,-90,-20,6732,-90,-20,6732,-90,-100,6640,-80,-120,6618,-20,-120,6618,0,-150,6596,30,-150,6596,30,-120,6619,110,-120,6619,150,-10,6739,150,-10,6739,-90,-20,6732,-80,-120,6618,-20,-120,6618,30,-150,6596,30,-120,6619,150,-10,6739,-80,-120,6618,-20,-120,6618,-20,-120,6618,30,-120,6619,150,-10,6739,-100,10,6705,-100,90,6624,-130,70,6635,-130,70,6635,-200,70,6619,-210,40,6640,-210,40,6640,-190,-10,6697,-90,-20,6731,-90,-20,6731,-70,-10,6731,-100,10,6705,-100,10,6705,-130,70,6635,-210,40,6640,-210,40,6640,-90,-20,6731,-100,10,6705,-110,-100,6597,-90,-100,6598,-90,-20,6699,-90,-20,6699,-190,-10,6688,-190,-40,6650,-190,-40,6650,-190,-80,6600,-120,-70,6629,-120,-70,6629,-110,-100,6597,-90,-20,6699,-90,-20,6699,-190,-40,6650,-120,-70,6629,240,-50,6805,260,-20,6814,250,10,6829,250,10,6829,220,20,6839,220,-10,6826,180,-10,6834,170,40,6857,150,-10,6840,150,-10,6840,170,-50,6819,240,-50,6805,240,-50,6805,250,10,6829,220,-10,6826,200,-20,6826,180,-10,6834,150,-10,6840,240,-50,6805,220,-10,6826,200,-20,6826,200,-20,6826,150,-10,6840,240,-50,6805,250,10,6849,250,60,6765,170,60,6813,170,60,6813,170,40,6847,180,-10,6903,180,-10,6903,200,-20,6903,220,-10,6901,220,20,6851,250,10,6849,170,60,6813,170,60,6813,180,-10,6903,220,-10,6901,220,-10,6901,220,20,6851,170,60,6813],vegger:[-90,-100,-80,-120,null,null,6640,6618,-80,-120,-20,-120,null,null,6618,6618,-20,-120,0,-150,null,null,6618,6596,0,-150,30,-150,null,null,6596,6596,30,-150,30,-120,null,null,6596,6619,30,-120,110,-120,null,null,6619,6619,110,-120,170,-50,null,null,6619,6700,-110,-100,-90,-100,null,null,6597,6598,-120,-70,-110,-100,null,null,6629,6597,-190,-80,-120,-70,null,null,6600,6629,-190,-40,-190,-80,null,null,6650,6600,-90,-20,-90,-100,6699,6598,6732,6640,170,-50,240,-50,null,null,6819,6805,240,-50,260,-20,null,null,6805,6814,260,-20,250,10,null,null,6814,6829,150,-10,170,-50,6739,6700,6840,6819,-260,-40,-190,-40,null,null,6607,6615,-260,40,-260,-40,null,null,6608,6607,-210,40,-260,40,null,null,6613,6608,-190,-10,-190,-40,6615,6615,6688,6650,-190,-10,-90,-20,6688,6699,6697,6731,-70,-10,-90,-20,6731,6731,6739,6732,-210,40,-190,-10,6613,6615,6640,6697,-70,-10,150,-10,6739,6739,6758,6775,-100,10,-70,-10,6705,6731,6735,6758,-100,90,-100,10,6624,6705,6651,6735,170,40,150,-10,6724,6775,6857,6840,220,20,250,10,6839,6829,6851,6849,220,-10,220,20,6826,6839,6901,6851,200,-20,220,-10,6826,6826,6903,6901,180,-10,200,-20,6834,6826,6903,6903,170,40,180,-10,6857,6834,6847,6903,250,10,250,60,null,null,6849,6765,250,60,170,60,null,null,6765,6813,-200,70,-210,40,null,null,6619,6640,-130,70,-200,70,null,null,6635,6619,-100,90,-130,70,null,null,6624,6635,170,60,170,40,6703,6724,6813,6847,170,60,100,130,null,null,6703,6624,100,130,50,120,null,null,6624,6631,50,120,40,150,null,null,6631,6598,40,150,-10,150,null,null,6598,6597,-10,150,-30,120,null,null,6597,6625,-30,120,-90,120,null,null,6625,6620,-90,120,-100,90,null,null,6620,6651]},kongsbergkirke:{tak:[100,100,1848,100,170,1847,-10,110,1941,-10,110,1941,-10,-140,1941,20,-150,1918,20,-150,1918,70,-220,1875,100,-220,1849,100,-220,1849,120,-120,1833,60,-40,1883,70,0,1874,130,100,1833,100,100,1848,100,100,1848,-10,110,1941,20,-150,1918,20,-150,1918,100,-220,1849,60,-40,1883,70,0,1874,100,100,1848,20,-150,1918,20,-150,1918,60,-40,1883,70,0,1874,-80,-220,1890,-10,-140,1928,-10,110,1930,-10,110,1930,-120,190,1872,-160,80,1850,-130,80,1866,-120,40,1871,-80,40,1892,-110,-30,1875,-180,-50,1838,-170,-120,1843,-130,-130,1864,-120,-240,1868,-90,-240,1884,-90,-240,1884,-80,-220,1890,-10,110,1930,-10,110,1930,-160,80,1850,-130,80,1866,-110,-30,1875,-170,-120,1843,-130,-130,1864,-130,-130,1864,-90,-240,1884,-10,110,1930,-10,110,1930,-130,80,1866,-80,40,1892,-80,20,1892,-110,-30,1875,-130,-130,1864,-10,110,1930,-80,40,1892,-80,20,1892,-80,20,1892,-130,-130,1864,-10,110,1930,50,-240,1822,100,-220,1841,70,-220,1842,70,-220,1842,20,-150,1914,-10,-140,1914,-10,-140,1914,-80,-220,1850,50,-240,1822,50,-240,1822,70,-220,1842,-10,-140,1914,-120,190,1853,-10,110,1916,100,170,1852,100,170,1852,100,200,1815,-70,200,1835,-70,200,1835,-90,230,1800,-120,190,1853,-120,190,1853,100,170,1852,-70,200,1835,120,-120,1847,160,-120,1830,160,-10,1877,140,-10,1885,140,10,1894,70,0,1906,70,0,1906,60,-40,1906,120,-120,1847,120,-120,1847,160,-10,1877,140,-10,1885,140,-10,1885,70,0,1906,120,-120,1847,160,-10,1881,160,100,1828,130,100,1841,130,100,1841,70,0,1895,140,10,1879,140,10,1879,140,-10,1889,160,-10,1881,160,-10,1881,130,100,1841,140,10,1879,-120,40,1961,-130,80,1852,-160,80,1822,-160,80,1822,-180,-50,2034,-110,-30,2128,-110,-30,2128,-80,20,2088,-80,40,2044,-120,40,1961,-160,80,1822,-110,-30,2128,-110,-30,2128,-80,40,2044,-120,40,1961],vegger:[-90,-240,-80,-220,null,null,1884,1890,-120,-240,-90,-240,null,null,1868,1884,-130,-130,-120,-240,null,null,1864,1868,-170,-120,-130,-130,null,null,1843,1864,-180,-50,-170,-120,null,null,1838,1843,-80,-220,50,-240,null,null,1850,1822,50,-240,100,-220,null,null,1822,1841,-80,-220,-10,-140,1850,1914,1890,1928,70,-220,100,-220,1842,1841,1875,1849,20,-150,70,-220,1914,1842,1918,1875,-10,-140,20,-150,1914,1914,1941,1918,100,-220,120,-120,null,null,1849,1833,-10,110,-10,-140,1930,1928,1941,1941,120,-120,160,-120,null,null,1847,1830,160,-120,160,-10,null,null,1830,1877,60,-40,120,-120,1883,1833,1906,1847,70,0,60,-40,1874,1883,1906,1906,-180,-50,-110,-30,1838,1875,2034,2128,-110,-30,-80,20,1875,1892,2128,2088,-80,20,-80,40,1892,1892,2088,2044,-80,40,-120,40,1892,1871,2044,1961,-120,40,-130,80,1871,1866,1961,1852,-160,80,-130,80,1822,1852,1850,1866,-160,80,-180,-50,null,null,1822,2034,140,-10,160,-10,1885,1877,1889,1881,140,-10,140,10,1889,1879,1885,1894,140,10,70,0,1879,1895,1894,1906,160,-10,160,100,null,null,1881,1828,160,100,130,100,null,null,1828,1841,130,100,70,0,1833,1874,1841,1895,-120,190,-160,80,null,null,1872,1850,130,100,100,100,null,null,1833,1848,100,100,100,170,null,null,1848,1847,-10,110,-120,190,1916,1853,1930,1872,100,170,-10,110,1852,1916,1847,1941,100,170,100,200,null,null,1852,1815,100,200,-70,200,null,null,1815,1835,-70,200,-90,230,null,null,1835,1800,-90,230,-120,190,null,null,1800,1853]},fredriksten:{tak:[-540,-570,1211,-520,-600,1208,-290,-510,1224,-290,-510,1224,-310,-410,1233,-430,-410,1229,-520,-450,1223,-530,-420,1225,-700,-360,1226,-700,-360,1226,-750,-440,1217,-750,-480,1213,-590,-540,1212,-590,-560,1210,-540,-570,1211,-540,-570,1211,-290,-510,1224,-430,-410,1229,-520,-450,1223,-700,-360,1226,-750,-480,1213,-590,-540,1212,-540,-570,1211,-430,-410,1229,-520,-450,1223,-750,-480,1213,-590,-540,1212,-590,-540,1212,-430,-410,1229,-520,-450,1223,420,520,1142,460,550,1156,460,580,1155,460,580,1155,430,590,1144,390,570,1130,390,570,1130,340,580,1111,320,450,1107,310,60,1115,430,70,1157,430,120,1157,420,520,1142,460,580,1155,390,570,1130,390,570,1130,320,450,1107,310,60,1115,310,60,1115,430,120,1157,400,150,1145,400,200,1144,420,520,1142,390,570,1130,390,570,1130,310,60,1115,400,150,1145,400,150,1145,400,200,1144,390,570,1130,-270,500,1012,-270,440,1012,-220,430,1012,-220,430,1012,-160,440,1012,-160,510,1012,-160,510,1012,-230,520,1012,-270,500,1012,-270,500,1012,-220,430,1012,-160,510,1012,-340,600,1045,-340,630,1048,-460,620,1047,-480,610,1042,-520,640,1048,-550,650,1048,-550,650,1048,-580,560,1021,-550,510,1005,-460,530,1016,-380,510,1013,-380,580,1037,-380,580,1037,-340,600,1045,-460,620,1047,-480,610,1042,-550,650,1048,-550,510,1005,-550,510,1005,-460,530,1016,-380,580,1037,-380,580,1037,-460,620,1047,-480,610,1042,-480,610,1042,-550,510,1005,-380,580,1037,400,150,1140,430,120,1147,440,220,1120,440,220,1120,400,200,1124,400,150,1140,-180,150,1014,-160,160,1017,-170,240,1046,-170,240,1046,-280,250,1052,-460,220,1044,-460,220,1044,-460,190,1033,-450,180,1029,-450,180,1029,-460,160,1022,-420,140,1014,-310,160,1019,-180,150,1014,-170,240,1046,-170,240,1046,-460,220,1044,-450,180,1029,-450,180,1029,-420,140,1014,-310,160,1019,-310,160,1019,-170,240,1046,-450,180,1029,-30,150,1064,260,180,1068,260,260,1107,260,260,1107,-150,240,1107,-150,150,1064,-150,150,1064,-30,150,1064,260,260,1107,-470,240,985,-460,270,969,-470,280,963,-470,280,963,-740,270,958,-730,170,1009,-730,170,1009,-470,190,1009,-470,240,985,-470,240,985,-470,280,963,-730,170,1009,-550,650,1038,-520,640,1043,-580,770,1034,-580,770,1034,-650,770,1007,-650,750,1006,-650,750,1006,-600,570,1015,-580,560,1022,-580,560,1022,-550,650,1038,-580,770,1034,-580,770,1034,-650,750,1006,-580,560,1022,-150,310,1057,-150,240,1099,260,260,1099,260,260,1099,250,330,1060,70,330,1055,70,330,1055,-150,310,1057,260,260,1099,-460,160,989,-450,180,999,-460,190,1003,-460,190,1003,-470,190,1003,-730,170,1001,-730,170,1001,-720,100,964,-530,110,964,-530,110,964,-470,130,972,-460,160,989,-460,160,989,-460,190,1003,-730,170,1001,-730,170,1001,-530,110,964,-460,160,989,-170,300,1024,-440,300,1006,-470,280,1011,-460,270,1015,-470,240,1026,-460,220,1034,-280,250,1034,-170,240,1044,-170,300,1024,-170,300,1024,-470,280,1011,-460,270,1015,-460,270,1015,-460,220,1034,-280,250,1034,-280,250,1034,-170,300,1024,-460,270,1015,-460,620,1023,-510,770,1010,-580,770,1027,-580,770,1027,-520,640,1036,-480,610,1031,-480,610,1031,-460,620,1023,-580,770,1027,420,520,1131,400,200,1129,440,220,1118,440,220,1118,460,550,1121,420,520,1131,470,320,1108,470,210,1112,560,190,1115,560,190,1115,610,210,1115,610,310,1111,610,310,1111,470,320,1108,560,190,1115,170,490,1076,0,470,1073,10,390,1075,10,390,1075,160,400,1078,180,420,1078,180,420,1078,170,490,1076,10,390,1075],vegger:[430,70,430,120,null,null,1157,1157,310,60,430,70,null,null,1115,1157,320,450,310,60,null,null,1107,1115,340,580,320,450,null,null,1111,1107,390,570,340,580,null,null,1130,1111,430,590,390,570,null,null,1144,1130,460,580,430,590,null,null,1155,1144,460,550,460,580,null,null,1156,1155,430,120,400,150,1147,1140,1157,1145,400,150,400,200,1140,1124,1145,1144,430,120,440,220,null,null,1147,1120,-460,160,-420,140,null,null,1022,1014,-420,140,-310,160,null,null,1014,1019,-310,160,-180,150,null,null,1019,1014,-180,150,-160,160,null,null,1014,1017,-160,160,-170,240,null,null,1017,1046,-470,130,-460,160,null,null,972,989,-530,110,-470,130,null,null,964,972,-720,100,-530,110,null,null,964,964,-730,170,-720,100,null,null,1001,964,-450,180,-460,160,999,989,1029,1022,-730,170,-470,190,1001,1003,1009,1009,-740,270,-730,170,null,null,958,1009,-470,280,-740,270,null,null,963,958,-450,180,-460,190,null,null,999,1003,-460,190,-450,180,null,null,1033,1029,-460,190,-470,190,null,null,1003,1003,-460,220,-460,190,null,null,1044,1033,-470,190,-470,240,null,null,1009,985,400,200,440,220,1124,1120,1129,1118,400,200,420,520,1129,1131,1144,1142,420,520,460,550,1131,1121,1142,1156,-280,250,-460,220,1034,1034,1052,1044,-170,240,-280,250,1044,1034,1046,1052,-470,240,-460,220,null,null,1026,1034,440,220,460,550,null,null,1118,1121,-460,270,-470,240,null,null,1015,1026,-470,240,-460,270,null,null,985,969,-170,240,-170,300,null,null,1044,1024,-170,300,-440,300,null,null,1024,1006,-440,300,-470,280,null,null,1006,1011,-150,240,-150,150,null,null,1107,1064,-150,150,-30,150,null,null,1064,1064,-30,150,260,180,null,null,1064,1068,260,180,260,260,null,null,1068,1107,260,260,-150,240,1099,1099,1107,1107,-150,310,-150,240,null,null,1057,1099,70,330,-150,310,null,null,1055,1057,250,330,70,330,null,null,1060,1055,260,260,250,330,null,null,1099,1060,-470,280,-460,270,963,969,1011,1015,-580,560,-550,510,null,null,1021,1005,-550,510,-460,530,null,null,1005,1016,-460,530,-380,510,null,null,1016,1013,-380,510,-380,580,null,null,1013,1037,-380,580,-340,600,null,null,1037,1045,-340,600,-340,630,null,null,1045,1048,-340,630,-460,620,null,null,1048,1047,-600,570,-580,560,null,null,1015,1022,-650,750,-600,570,null,null,1006,1015,-650,770,-650,750,null,null,1007,1006,-580,770,-650,770,null,null,1034,1007,-550,650,-580,560,1038,1022,1048,1021,-520,640,-550,650,1043,1038,1048,1048,-460,620,-480,610,1023,1031,1047,1042,-480,610,-520,640,1031,1036,1042,1048,-460,620,-510,770,null,null,1023,1010,-510,770,-580,770,null,null,1010,1027,-520,640,-580,770,1036,1027,1043,1034,-520,-600,-290,-510,null,null,1208,1224,-290,-510,-310,-410,null,null,1224,1233,-310,-410,-430,-410,null,null,1233,1229,-430,-410,-520,-450,null,null,1229,1223,-520,-450,-530,-420,null,null,1223,1225,-530,-420,-700,-360,null,null,1225,1226,-700,-360,-750,-440,null,null,1226,1217,-750,-440,-750,-480,null,null,1217,1213,-750,-480,-590,-540,null,null,1213,1212,-590,-540,-590,-560,null,null,1212,1210,-590,-560,-540,-570,null,null,1210,1211,-540,-570,-520,-600,null,null,1211,1208,560,190,610,210,null,null,1115,1115,610,210,610,310,null,null,1115,1111,610,310,470,320,null,null,1111,1108,470,320,470,210,null,null,1108,1112,470,210,560,190,null,null,1112,1115,10,390,160,400,null,null,1075,1078,160,400,180,420,null,null,1078,1078,180,420,170,490,null,null,1078,1076,170,490,0,470,null,null,1076,1073,0,470,10,390,null,null,1073,1075,-220,430,-160,440,null,null,1012,1012,-160,440,-160,510,null,null,1012,1012,-160,510,-230,520,null,null,1012,1012,-230,520,-270,500,null,null,1012,1012,-270,500,-270,440,null,null,1012,1012,-270,440,-220,430,null,null,1012,1012]},kristiansanddomkirke:{tak:[-70,30,227,-100,100,188,-160,110,188,-160,110,188,-150,80,188,-130,80,188,-130,80,188,-140,50,205,-140,20,225,-140,20,225,-220,10,222,-220,-40,255,-220,-40,255,240,-20,298,260,10,281,260,10,281,330,10,289,330,60,256,270,80,235,270,120,209,250,130,200,140,110,199,30,120,188,-20,90,193,-70,30,227,-160,110,188,-130,80,188,-140,20,225,-220,-40,255,260,10,281,260,10,281,330,60,256,270,80,235,270,80,235,250,130,200,140,110,199,140,110,199,-20,90,193,-40,40,224,-70,30,227,-130,80,188,-140,20,225,260,10,281,270,80,235,140,110,199,-70,30,227,-140,20,225,260,10,281,260,10,281,140,110,199,-40,40,224,-40,40,224,-70,30,227,260,10,281,270,-50,233,320,-60,226,330,10,269,330,10,269,260,10,270,240,-20,252,240,-20,252,-220,-40,246,-220,-50,240,-220,-50,240,-140,-70,227,-140,-50,239,-120,-100,208,-150,-120,196,-150,-150,190,-150,-150,190,-120,-150,190,-120,-130,190,-120,-130,190,-90,-130,190,-70,-70,226,-40,-60,231,-10,-120,194,50,-140,190,50,-110,199,270,-110,196,270,-50,233,270,-50,233,330,10,269,240,-20,252,240,-20,252,-220,-50,240,-140,-50,239,-90,-70,226,-120,-100,208,-150,-150,190,-150,-150,190,-120,-130,190,-70,-70,226,-40,-60,231,50,-140,190,50,-110,199,50,-110,199,270,-50,233,240,-20,252,240,-20,252,-140,-50,239,-100,-50,238,-90,-70,226,-150,-150,190,-70,-70,226,-40,-60,231,50,-110,199,240,-20,252,-100,-50,238,-90,-70,226,-70,-70,226,-40,-60,231,240,-20,252,-100,-50,238,-100,-50,238,-70,-70,226,-40,-60,231,-110,-210,184,-20,-210,261,-40,-60,261,-40,-60,261,-70,-70,248,-90,-130,218,-90,-130,218,-120,-130,191,-120,-150,187,-110,-210,184,-40,-60,261,-90,-130,218,-90,-130,218,-120,-150,187,-110,-210,184,-40,40,259,-40,140,259,-70,200,243,-70,200,243,-140,190,190,-140,130,191,-140,130,191,-160,110,179,-100,100,222,-100,100,222,-70,30,245,-40,40,259,-70,200,243,-140,130,191,-100,100,222,-100,100,222,-40,40,259,-70,200,243,20,-180,204,50,-140,198,-10,-120,226,-10,-120,226,-40,-60,249,-20,-210,238,-20,-210,238,30,-210,198,20,-180,204,20,-180,204,-10,-120,226,-20,-210,238,-220,10,183,-140,20,203,-140,50,208,-140,50,208,-220,40,188,-230,10,181,-230,10,181,-280,0,168,-270,-90,156,-270,-90,156,-220,-90,167,-220,-50,173,-220,10,183,-140,50,208,-230,10,181,-230,10,181,-270,-90,156,-220,-50,173,-220,-40,175,-220,10,183,-230,10,181,-230,10,181,-220,-50,173,-220,-40,175,-140,-70,205,-220,-50,222,-220,-90,192,-220,-90,192,-150,-100,176,-130,-80,194,-130,-80,194,-120,-100,174,-90,-70,201,-90,-70,201,-100,-50,221,-140,-50,222,-140,-70,205,-220,-90,192,-130,-80,194,-130,-80,194,-90,-70,201,-140,-50,222,-140,-50,222,-140,-70,205,-130,-80,194,-20,90,229,30,120,203,0,140,208,0,140,208,-10,190,205,-70,200,238,-40,140,231,-40,40,243,-20,90,229,0,140,208,-70,200,238,-40,140,231,-40,140,231,-20,90,229,0,140,208,-280,0,153,-230,10,170,-220,40,166,-220,40,166,-280,40,143,-280,0,153],vegger:[-110,-210,-20,-210,null,null,184,261,-120,-150,-110,-210,null,null,187,184,-20,-210,30,-210,null,null,238,198,30,-210,20,-180,null,null,198,204,20,-180,50,-140,null,null,204,198,-20,-210,-40,-60,238,249,261,261,-150,-150,-120,-150,null,null,190,190,-150,-120,-150,-150,null,null,196,190,-120,-100,-150,-120,null,null,208,196,-120,-150,-120,-130,187,191,190,190,-90,-130,-120,-130,190,190,218,191,-70,-70,-90,-130,226,190,248,218,-40,-60,-70,-70,231,226,261,248,50,-140,-10,-120,190,194,198,226,-10,-120,-40,-60,194,231,226,249,50,-140,50,-110,null,null,190,199,50,-110,270,-110,null,null,199,196,270,-110,270,-50,null,null,196,233,270,-50,320,-60,null,null,233,226,320,-60,330,10,null,null,226,269,-90,-70,-120,-100,201,174,226,208,-100,-50,-90,-70,221,201,238,226,-140,-50,-100,-50,222,221,239,238,-140,-70,-140,-50,205,222,227,239,-220,-50,-140,-70,222,205,240,227,-130,-80,-120,-100,null,null,194,174,-150,-100,-130,-80,null,null,176,194,-220,-90,-150,-100,null,null,192,176,-270,-90,-220,-90,null,null,156,167,-280,0,-270,-90,null,null,168,156,-220,-50,-220,-90,173,167,222,192,-220,-40,-220,-50,175,173,246,240,-220,-40,240,-20,246,252,255,298,240,-20,260,10,252,270,298,281,260,10,330,10,270,269,281,289,-220,10,-220,-40,183,175,222,255,-140,20,-220,10,203,183,225,222,-140,50,-140,20,208,203,205,225,-230,10,-280,0,170,153,181,168,-220,40,-230,10,166,170,188,181,-280,40,-280,0,null,null,143,153,-220,40,-280,40,null,null,166,143,330,10,330,60,null,null,289,256,330,60,270,80,null,null,256,235,270,80,270,120,null,null,235,209,270,120,250,130,null,null,209,200,250,130,140,110,null,null,200,199,140,110,30,120,null,null,199,188,-140,50,-220,40,null,null,208,188,-70,30,-40,40,227,224,245,259,-100,100,-70,30,188,227,222,245,-160,110,-100,100,188,188,179,222,-40,40,-20,90,224,193,243,229,-20,90,30,120,193,188,229,203,-40,40,-40,140,243,231,259,259,-40,140,-70,200,231,238,259,243,-130,80,-140,50,null,null,188,205,-150,80,-130,80,null,null,188,188,-160,110,-150,80,null,null,188,188,-140,130,-160,110,null,null,191,179,-140,190,-140,130,null,null,190,191,-70,200,-140,190,null,null,243,190,30,120,0,140,null,null,203,208,0,140,-10,190,null,null,208,205,-10,190,-70,200,null,null,205,238]},vaagankirke:{tak:[170,-60,181,170,30,247,80,40,267,80,40,267,-190,30,290,-250,20,288,-250,20,288,-260,-10,263,-210,-40,231,-210,-40,231,-210,-80,196,-150,-60,206,-150,-60,206,-60,-70,187,-40,-50,202,-40,-50,202,20,-70,181,50,-20,218,70,0,233,90,-50,187,130,-60,181,130,-60,181,130,-90,181,150,-90,181,150,-90,181,170,-60,181,80,40,267,80,40,267,-250,20,288,-210,-40,231,-210,-40,231,-150,-60,206,-40,-50,202,-40,-50,202,50,-20,218,50,0,235,130,-60,181,150,-90,181,80,40,267,80,40,267,-210,-40,231,-40,-50,202,70,0,233,130,-60,181,80,40,267,80,40,267,-40,-50,202,50,0,235,50,0,235,70,0,233,80,40,267,100,60,218,80,140,232,50,140,234,-170,70,233,-180,100,239,-210,100,240,-210,100,240,-250,20,229,-190,30,228,-190,50,231,10,40,219,50,60,221,80,60,219,80,40,216,170,30,210,170,30,210,170,-60,195,200,-30,198,200,-30,198,230,-30,197,230,40,208,230,40,208,170,50,213,100,60,218,100,60,218,50,140,234,40,80,224,-210,100,240,-190,30,228,-190,50,231,170,30,210,200,-30,198,230,40,208,100,60,218,40,80,224,20,70,224,-170,70,233,-210,100,240,-190,50,231,80,60,219,170,30,210,230,40,208,230,40,208,100,60,218,20,70,224,20,70,224,-170,70,233,-190,50,231,80,60,219,230,40,208,20,70,224,20,70,224,-190,50,231,50,60,221,50,60,221,80,60,219,20,70,224,90,-100,198,150,-90,180,130,-90,186,130,-90,186,130,-60,196,90,-50,210,90,-50,210,90,-100,198,130,-90,186,-170,70,194,20,70,197,10,100,180,10,100,180,-180,100,178,-170,70,194,20,70,199,40,80,224,50,140,231,50,140,231,10,130,189,10,100,189,10,100,189,20,70,199,50,140,231,80,40,228,80,60,225,50,60,227,10,40,232,-190,50,242,-190,30,245,80,40,228,50,60,227,10,40,232,10,40,232,-190,30,245,80,40,228,230,40,198,180,100,149,160,100,152,160,100,152,170,50,197,230,40,198,60,-110,236,90,-100,225,90,-50,230,90,-50,230,70,0,244,50,0,246,50,0,246,50,-20,246,60,-110,236,60,-110,236,90,-50,230,50,0,246,100,60,213,170,50,198,160,100,185,160,100,185,150,130,179,110,130,194,110,130,194,110,150,188,80,140,202,80,140,202,100,60,213,160,100,185,160,100,185,110,130,194,80,140,202,10,-120,185,60,-110,228,50,-20,228,50,-20,228,20,-70,191,10,-120,185],vegger:[10,-120,60,-110,null,null,185,228,20,-70,10,-120,null,null,191,185,50,-20,60,-110,228,228,246,236,60,-110,90,-100,null,null,236,225,90,-100,150,-90,null,null,198,180,90,-100,90,-50,198,210,225,230,150,-90,130,-90,181,181,180,186,130,-90,130,-60,181,181,186,196,130,-60,90,-50,181,187,196,210,150,-90,170,-60,null,null,181,181,-40,-50,20,-70,null,null,202,181,-60,-70,-40,-50,null,null,187,202,-150,-60,-60,-70,null,null,206,187,-210,-80,-150,-60,null,null,196,206,-210,-40,-210,-80,null,null,231,196,-260,-10,-210,-40,null,null,263,231,-250,20,-260,-10,null,null,288,263,50,-20,20,-70,218,181,228,191,90,-50,70,0,187,233,230,244,70,0,50,0,233,235,244,246,50,0,50,-20,235,218,246,246,170,-60,200,-30,null,null,195,198,200,-30,230,-30,null,null,198,197,230,-30,230,40,null,null,197,208,170,-60,170,30,195,210,181,247,170,30,80,40,210,216,247,267,-190,30,-250,20,228,229,290,288,-210,100,-250,20,null,null,240,229,-180,100,-210,100,null,null,239,240,80,40,-190,30,228,245,267,290,-190,50,-190,30,231,228,242,245,10,40,-190,50,219,231,232,242,50,60,10,40,221,219,227,232,80,60,50,60,219,221,225,227,80,40,80,60,216,219,228,225,230,40,170,50,198,197,208,213,230,40,180,100,null,null,198,149,180,100,160,100,null,null,149,152,170,50,100,60,198,213,213,218,100,60,80,140,213,202,218,232,170,50,160,100,197,152,198,185,20,70,-170,70,197,194,224,233,-170,70,-180,100,194,178,233,239,40,80,20,70,224,199,224,224,50,140,40,80,231,224,234,224,10,100,20,70,180,197,189,199,10,100,-180,100,null,null,180,178,10,130,10,100,null,null,189,189,50,140,10,130,null,null,231,189,160,100,150,130,null,null,185,179,150,130,110,130,null,null,179,194,110,130,110,150,null,null,194,188,110,150,80,140,null,null,188,202,80,140,50,140,null,null,232,234]}},nl=(e,t,n,r=.6)=>{let i=(t-e)/n;return Array.from({length:n},(t,n)=>[e+i*(n+(1-r)/2),e+i*(n+(1+r)/2)])};function rl(e){let t=`#ead9a8`,n=`#f4efe2`,r=`#75807b`,i=`#c9c0ab`;e.kloss(-45,-29,58,-3,31,58.4,t),e.kloss(-45.3,-29.3,58.3,-2.7,31,36,i),e.kloss(-45.5,-29.5,58.5,-2.5,57.6,58.6,n),e.valmtakU(-45.5,-29.5,58.5,-2.5,58.6,61,r,{valm:[9,9]});for(let[a,o]of[[-45,-28],[42,58]])e.kloss(a,-3,o,37,31,50,t),e.kloss(a-.4,-3,o+.4,37.4,49.6,50.5,n),e.valmtakV(a-.4,-3,o+.4,37.4,50.5,51.5,r,{valm:[0,5]}),e.kloss(a-.2,-3,o+.2,37.2,31,36,i);e.kloss(-5,-3,18,.5,31,58.6,t),e.valmtakV(-6,-36.5,19,.8,58.6,61.2,r,{gavl:n}),e.kloss(-7,-37,20,-29,31,42.3,n),e.kloss(-5.5,-36.3,18.5,-29,54.6,58.6,n);for(let t=0;t<6;t++){let r=-4.1+t*4.24;e.kloss(r-1,-36.2,r+1,-34.2,42.3,42.9,n),e.soyle(r,-35.2,.78,42.9,53.6,n,{kanter:10,r1:.66}),e.kloss(r-.95,-36.1,r+.95,-34.3,53.6,54.6,n)}e.vinduer([-7,-37],[20,-37],[[34.6,40.2]],{antall:5,bredde:3.2,farge:`#5b5347`});for(let t=-6.6;t<20;t+=.9)e.soyle(t,-36.7,.12,42.3,43.3,n,{kanter:4,ut:e.detalj});e.kloss(-7,-36.9,20,-36.5,43.3,43.5,n,n,e.detalj);let a=[[37.6,40.6],[43.2,47.6],[51,54]],o={bredde:1.5,farge:`#4a5560`,kant:n};e.vinduer([-45,-29],[-7,-29],a,{...o,antall:10}),e.vinduer([20,-29],[58,-29],a,{...o,antall:10}),e.vinduer([-5,-29],[18,-29],a.slice(1),{...o,antall:7}),e.vinduer([58,-29],[58,-3],a,{...o,antall:7}),e.vinduer([-45,-3],[-45,-29],a,{...o,antall:7}),e.vinduer([42,-3],[18,-3],a,{...o,antall:6}),e.vinduer([-5,-3],[-28,-3],a,{...o,antall:6});let s=[[37.6,40.4],[43.6,46.8]];for(let[t,n]of[[[58,-3],[58,37]],[[42,37],[42,-3]],[[-28,-3],[-28,37]],[[-45,37],[-45,-3]]])e.vinduer(t,n,s,{...o,antall:10});for(let[t,n]of[[[58,37],[42,37]],[[-28,37],[-45,37]]])e.vinduer(t,n,s,{...o,antall:4});e.soyle(6.5,-10,.16,60,71,`#e9e6dc`,{kanter:5}),e.flate([[6.6,-10,68.2],[10.6,-10,68.2],[10.6,-10,70.8],[6.6,-10,70.8]],`#c8102e`),e.flate([[6.6,-9.98,70.8],[10.6,-9.98,70.8],[10.6,-9.98,68.2],[6.6,-9.98,68.2]],`#c8102e`)}function il(e){let t=`#f1f0ec`,n=`#dfe1e1`,r=`#c4cacd`,i=(e,t)=>14.1+.083*(e-15)-.137*(t-63),a=e=>e.map(([e,t])=>i(e,t)),o=n=>e.prisme(n,-2,a(n),t);o([[-50,66],[-16,66],[13,66],[-14,99],[-60,99],[-60,66]]),e.prisme([[-60,-66],[-50,-66],[-50,66],[-60,66]],-2,[23,23,9.2,9.2],t),o([[-16,66],[9,20],[41,20],[41,35],[13,66]]),e.prisme([[9,20],[-12,20],[-12,-28],[47,-22],[41,20]],-2,[21.4,22.3,21.4,21.9,20.4],n,t),e.prisme([[-50,-28],[-12,-28],[-12,20],[-50,20]],-2,[21.4,21.4,22.3,23.2],n,t),e.vegger([[-50,20],[8,20],[-17,66],[-50,66]],9,[23.2,21.4,24.6,25.4],`#7fa0ad`),e.flate([[-51,19,23.4],[9,19,21.7],[-16,67.5,24.9],[-51,67.5,25.7]],t),e.vegger([[-51,19],[9,19],[-16,67.5],[-51,67.5]],22.2,[23.4,21.7,24.9,25.7],t),e.kloss(-40,-1,-9,23,20,36.1,r,`#d9dcdc`),e.kloss(-40,-1,-9,1.5,36,38.3,r),e.kloss(6,-20,30,1,20,26.5,r,`#d9dcdc`),e.prisme([[-60,-95],[-42,-92],[-42,-66],[-60,-66]],-2,20,n,r),e.kloss(-50,-66,-42,-28,-2,22.3,n,t),e.prisme([[-42,-92],[-12,-88],[-12,-62],[-42,-62]],-2,24.4,r,`#cfd3d4`),e.kloss(-42,-35,-16,-28,-2,23,n,r),e.kloss(-16,-62,-12,-28,-2,24.6,r),e.prisme([[-12,-88],[4,-86],[4,-35],[-12,-35]],-2,20,r),e.kloss(-12,-35,20,-26,-2,21.9,n,t),e.prisme([[4,-76],[50,-80],[50,-24],[20,-35],[4,-35]],-2,16.9,r,`#cfd3d4`),e.kloss(-42,-62,-16,-35,-2,2.9,n,`#b9bcba`),e.vinduer([8,20],[-17,66],[[12,22.6]],{antall:20,bredde:2.3,farge:`#9dbac4`}),e.vinduer([-17,66],[-50,66],[[11,23.4]],{antall:13,bredde:2.2,farge:`#9dbac4`}),e.vinduer([-50,66],[-50,20],[[15,23]],{antall:16,bredde:2.5,farge:`#9dbac4`});let s={bredde:2.6,farge:`#5c6b73`};e.vinduer([50,-80],[50,-24],[[4.6,6.6],[8.6,10.6],[12.6,14.6]],{...s,antall:15}),e.vinduer([4,-76],[50,-80],[[4.6,6.6],[8.6,10.6],[12.6,14.6]],{...s,antall:12}),e.vinduer([-42,-92],[-12,-88],[[4.6,6.6],[9,11],[13.4,15.4],[18,20]],{...s,antall:8}),e.vinduer([-60,-66],[-60,-95],[[4.6,6.6],[9,11],[13.4,15.4]],{...s,antall:8})}function al(e){let t=`#b6bcbf`,n=`#cfd4d6`;e.prisme([[-35,-18],[44,-30],[44,22.5],[4,22.5],[-35,17.5]],-1,16.7,`#8ca3ad`,`#c6c9c7`),e.prisme([[-35.4,-18.4],[44.4,-30.4],[44.4,22.9],[4,22.9],[-35.4,17.9]],15.2,16.9,`#d8dad8`,`#c6c9c7`);let[r,i,a,o]=[-27.5,38.5,38,60.3],s=e=>{let t=e<=a?0:(e-a)/(o-a)*10;return[-30+t,-4+t]};for(let[c,l]of[[-1,a],[a,o]]){let[a,o]=s(c),[u,d]=s(l);e.flate([[r,a,c],[i,a,c],[i,u,l],[r,u,l]],t),e.flate([[i,o,c],[r,o,c],[r,d,l],[i,d,l]],t),e.flate([[i,a,c],[i,o,c],[i,d,l],[i,u,l]],n),e.flate([[r,o,c],[r,a,c],[r,u,l],[r,d,l]],n)}e.flate([[r,-20,o],[i,-20,o],[i,6,o],[r,6,o]],`#9aa1a4`);for(let t=19;t<59;t+=4.1){let[n,a]=s(t),[o,c]=s(t+1.5),l=.15;e.flate([[r,n-l,t],[i,n-l,t],[i,o-l,t+1.5],[r,o-l,t+1.5]],`#87949b`,e.detalj),e.flate([[i,a+l,t],[r,a+l,t],[r,c+l,t+1.5],[i,c+l,t+1.5]],`#87949b`,e.detalj),e.flate([[i+l,n,t],[i+l,a,t],[i+l,c,t+1.5],[i+l,o,t+1.5]],`#98a4aa`,e.detalj),e.flate([[r-l,a,t],[r-l,n,t],[r-l,o,t+1.5],[r-l,c,t+1.5]],`#98a4aa`,e.detalj)}e.vinduer([44,22.5],[4,22.5],[[4,13.5]],{antall:14,bredde:2.4,farge:`#5f747e`}),e.vinduer([44,-30],[44,22.5],[[4,13.5]],{antall:18,bredde:2.4,farge:`#5f747e`})}function ol(e){let t=`#7c919d`;e.prisme([[-21.5,-5.5],[30,-5.5],[30,0],[-21.5,0]],1,103.1,`#8fa6b3`,t),e.prisme([[-25,0],[37.5,0],[37.5,5],[34,10],[34,14.5],[-22,14.5],[-22,10],[-25,5]],1,[113.5,113.5,109.3,104,100.1,100.1,104,109.3],`#a9bcc6`,t);let n=Array.from({length:31},(e,t)=>[6+t*3.1,7.5+t*3.1]),r={antall:1,marg:.3,farge:`#64808f`};e.vinduer([-21.5,-5.5],[30,-5.5],n,{...r,bredde:50.5}),e.vinduer([34,14.5],[-22,14.5],n.slice(0,30),{...r,bredde:55}),e.vinduer([37.5,0],[37.5,5],n,{...r,bredde:4.2}),e.vinduer([-25,5],[-25,0],n,{...r,bredde:4.2}),e.vinduer([34,10],[34,14.5],n.slice(0,30),{...r,bredde:3.8}),e.vinduer([-22,14.5],[-22,10],n.slice(0,30),{...r,bredde:3.8})}function sl(e){let t=`#c9ccc9`,n=`#dcdedb`,r=`#a3a8a6`,i=`#4d5d68`;e.kloss(-9.5,-11,9.5,25,1,111.3,n,r),e.kloss(-13.5,-2,13.5,25,1,107.7,t,r),e.kloss(-9.5,25,9.5,31,1,100.1,i,r),e.kloss(-13.5,31,13.5,58,1,100.4,t,r),e.kloss(-6,46,5,54,100,102.9,n,r);let a=e=>Array.from({length:e},(e,t)=>[8+t*3.72,10+t*3.72]),o={antall:1,marg:.3,farge:i};e.vinduer([13.5,-2],[13.5,25],a(26),{...o,bredde:25}),e.vinduer([-13.5,25],[-13.5,-2],a(26),{...o,bredde:25}),e.vinduer([13.5,31],[13.5,58],a(24),{...o,bredde:25}),e.vinduer([-13.5,58],[-13.5,31],a(24),{...o,bredde:25}),e.vinduer([13.5,58],[-13.5,58],a(24),{...o,antall:2,bredde:11}),e.vinduer([-9.5,-11],[9.5,-11],a(27),{...o,antall:2,bredde:7.5})}function cl(e){let t=`#8d4c3b`,n=`#7c4133`,r=`#b9ab98`,i=`#7b7f78`,a=`#3f4649`;e.kloss(-37,-31,-33.5,30.5,1,11.2,r),e.kloss(-33.5,-31,14.5,30.5,1,31.5,t,i),e.valmtakU(-25,-20,14.5,16,33,34.2,`#8b9a8f`),e.vegger(e.firkant(-25,-20,14.5,16),31,33,n),e.kloss(14.5,-15.5,35,14.5,1,38.2,t,i),e.kloss(35,-15.5,49,-12.5,1,16,t,i),e.kloss(35,9.5,49,14.5,1,17,t,i);for(let[o,s,c]of[[-32.5,-15.5,79],[14.5,31,70.4]]){e.kloss(14.5,o,48.5,s,1,66.4,t,i),e.vegger(e.firkant(14.5,o,48.5,s),66.4,70.3,n),e.vegger(e.firkant(15.1,o+.6,47.9,s-.6).reverse(),66.4,70.3,n),e.flate([[14.5,o,70.3],[48.5,o,70.3],[48.5,o+.6,70.3],[14.5,o+.6,70.3]],r),e.flate([[14.5,s-.6,70.3],[48.5,s-.6,70.3],[48.5,s,70.3],[14.5,s,70.3]],r),e.flate([[14.5,o,70.3],[15.1,o,70.3],[15.1,s,70.3],[14.5,s,70.3]],r),e.flate([[47.9,o,70.3],[48.5,o,70.3],[48.5,s,70.3],[47.9,s,70.3]],r),e.kloss(22,o+4.5,42,s-5,66.4,71,n,i),c>72&&e.kloss(39.5,o+5,45.5,o+9,66.4,c,n,i);let l=nl(12,63,14,.5),u={bredde:1.3,farge:a};e.vinduer([14.5,o],[48.5,o],l,{...u,antall:11}),e.vinduer([48.5,s],[14.5,s],l,{...u,antall:11}),e.vinduer([48.5,o],[48.5,s],l,{...u,antall:5}),e.vinduer([14.5,s],[14.5,o],l.slice(5),{...u,antall:5})}let o=(t,n,r)=>{let i=Array.from({length:20},(e,t)=>{let n=t/20*Math.PI*2;return[Math.cos(n),Math.sin(n)]});e.flate(i.map(([e,i])=>[t+r*.25,n+e*4.1*r,58+i*4.1]),`#d9c68f`),e.flate(i.map(([e,i])=>[t+r*.4,n+e*3.2*r,58+i*3.2]),`#4b3a30`)};o(48.5,22.7,1),o(14.5,-24,-1);let s={bredde:1.5,farge:a,kant:r};e.vinduer([-33.5,30.5],[-33.5,-31],[[14,20],[23,27.5]],{...s,antall:14,bredde:2}),e.vinduer([-33.5,-31],[14.5,-31],nl(6,30,6,.5),{...s,antall:12}),e.vinduer([14.5,30.5],[-33.5,30.5],nl(6,30,6,.5),{...s,antall:12}),e.vinduer([35,-12.5],[35,9.5],nl(12,36,5,.55),{...s,antall:6})}function ll(e,t){let{tak:n,vegger:r}=tl[t.id],{vegg:i,takfarge:a=`#9a9f9d`,glass:o=`#56646e`,etasje:s=3.8,vindu:c=2.4,spir:l=[]}=t.laser,u=(e,t,n)=>Math.hypot(...[0,1].map(r=>{let i=e.map(e=>e[r]),a=r?n:t;return Math.max(0,Math.min(...i)-a,a-Math.max(...i))})),d=(e,n)=>Array.isArray(i)?i[t.fot.map((t,r)=>[u(t,e,n),r]).sort((e,t)=>e[0]-t[0])[0][1]]:i;for(let[t,n,r,i,o]of l)e.kloss(t-r,n-r,t+r,n+r,i-10,i,d(t,n)),e.soyle(t,n,r*1.25,i,o,a,{r1:.1});for(let t=0;t<n.length;t+=9)e.flate([0,3,6].map(e=>[n[t+e]/10,n[t+e+1]/10,n[t+e+2]/10]),a);for(let n=0;n<r.length;n+=8){let[i,a,l,u,f,p,m,h]=r.slice(n,n+8).map(e=>e===null?null:e/10),g=[f??t.bakke-4,p??t.bakke-4];e.flate([[i,a,g[0]],[l,u,g[1]],[l,u,h],[i,a,m]],d((i+l)/2,(a+u)/2));let _=Math.hypot(l-i,u-a),v=Math.max(...g,t.bakke)+1.2,y=Math.min(m,h)-.8,b=Math.floor((y-v)/s);if(!c||_<6||b<1)continue;let x=Array.from({length:b},(e,t)=>[v+t*s,v+t*s+s*.55]);e.vinduer([i,a],[l,u],x,{antall:1,bredde:_-1.6,farge:o})}}function ul(e){let t=`#c3c8ca`,n=`#e2e5e5`,r=`#8e9699`,i=[[-21,421,406],[-12,415.5,402],[0,408,395.5],[12,399.5,388],[24,390,379],[36,382.5,371],[48,377,364],[60,375.5,364]];for(let a=1;a<i.length;a++){let[o,s,c]=i[a-1],[l,u,d]=i[a];for(let r of[-6,5])e.flate([[o,r,c],[l,r,d],[l,r,u+2.5],[o,r,s+2.5]],t),e.flate([[l,r+1,d],[o,r+1,c],[o,r+1,s+2.5],[l,r+1,u+2.5]],t),e.flate([[o,r,s+2.5],[l,r,u+2.5],[l,r+1,u+2.5],[o,r+1,s+2.5]],n);e.flate([[o,-5,s],[l,-5,u],[l,5,u],[o,5,s]],`#f3f5f4`),e.flate([[o,5,c],[l,5,d],[l,-5,d],[o,-5,c]],r)}e.flate([[60,-6,364],[60,6,364],[60,6,375.5],[60,-6,375.5]],t),e.vegger([[-37,-6.5],[-20,-6.5],[-20,6.5],[-37,6.5]],408,423.4,t),e.flate([[-37,-6.5,423.4],[-20,-6.5,423.4],[-20,6.5,423.4],[-37,6.5,423.4]],n),e.flate([[-37,6.5,408],[-20,6.5,408],[-20,-6.5,408],[-37,-6.5,408]],r);let a={antall:1,farge:`#7f95a0`,marg:.6};e.vinduer([-37,-6.5],[-20,-6.5],[[418,421.5]],{...a,bredde:15}),e.vinduer([-20,6.5],[-37,6.5],[[418,421.5]],{...a,bredde:15}),e.vinduer([-37,6.5],[-37,-6.5],[[411,421.5]],{...a,bredde:11});for(let t of[[[36,-6],[54,-10.5],[66,-14],[78,-19],[96,-26]],[[36,6],[54,11],[66,16],[78,20],[96,28]]]){let r=[382.5,384,386,388,386];for(let i=1;i<t.length;i++){let[a,o]=[t[i-1],t[i]],s=[[...a,360],[...o,360],[...o,r[i]],[...a,r[i-1]]];e.flate(s,n),e.flate([...s].reverse(),n)}}}function dl(e){let t=`#eef0ee`,n=e=>(e-25)/2.4,r=[57,55.5,52.5,49.5,47.5,45,43,43.5,44.5,46,47.5],i=e=>-25+e*4.55;r.forEach((r,a)=>{let o=i(a),s=i(a+1),c=n(r);e.flate([[o,-c,22],[s,-c,22],[s,-.8,r],[o,-.8,r]],t),e.flate([[s,c,22],[o,c,22],[o,-.8,r],[s,-.8,r]],t);for(let[t,n]of[[o,1],[s,-1]]){let i=[[t,c,22],[t,-c,22],[t,-.8,r]];e.flate(n===1?i:[...i].reverse(),a===0||a===10?`#4f6a78`:`#cfd4d3`)}});let a=-25.25,o=(n,r,i,o)=>e.flate([[a,r,i],[a,n,i],[a,n,o],[a,r,o]],t);o(-1.3,-.3,27,54.5),o(-4.6,3,43,44);for(let e of[30,35])o(-n(56.5-(e-25))+.6,n(56.5-(e-25))-.6,e,e+.35)}function fl(e){let t=`#a98a63`,n=[`#b9bdbb`,`#cbcfcc`,`#bcc0be`,`#cdd1ce`,`#c0c4c2`],r=[[-127,130,129,.5],[-120,136,130.5,9],[-110,141,132,16],[-100,144,133,23],[-80,151,135.5,35.5],[-60,155,137,44.5],[-40,156.5,138,50],[-20,158,138.5,52.5],[0,158.3,138.5,53],[20,157.3,138.3,51.5],[40,156,137.5,48],[60,153.3,136.5,42.5],[80,148.3,135,33.5],[100,141.3,132,20],[110,136.5,130.5,11.5],[120,132,129,4],[126,129.5,128.5,.5]],i=[0,.05,.28,.5,.72,1],a=[1,.87,.74,.55,.32,0];for(let o=1;o<r.length;o++)for(let s of[-1,1]){let c=([e,t,n,r],o,c=0)=>[e,s*i[o]*r,n+(t-n)*a[o]-c*Math.min(1,r/20)],l=(t,n,r,i,a)=>e.flate(s<0?[t,n,r,i]:[i,r,n,t],a),[u,d]=[r[o-1],r[o]];for(let e=1;e<i.length;e++)l(c(u,e),c(d,e),c(d,e-1,e>1?1.1:0),c(u,e-1,e>1?1.1:0),n[e-1]),e>1&&l(c(u,e-1,1.1),c(d,e-1,1.1),c(d,e-1),c(u,e-1),t);let f=([e,,,t],n)=>[e,s*Math.max(.3,t-1.5),n];l(f(u,124),f(d,124),f(d,d[2]),f(u,u[2]),`#5d6f78`),l([u[0],s*u[3],u[2]],f(u,u[2]-.3),f(d,d[2]-.3),[d[0],s*d[3],d[2]],t)}}function pl(e){let t=`#a9c6cf`,n=`#bcd5dc`,r=[[6.8,135],[5.2,149],[.5,153],[-5,150.5],[-7,148.5],[-7,135]],i=(t,r,i,a)=>{for(let n=1;n<t.length;n++){let[o,s]=t[n-1],[c,l]=t[n];e.flate([[i,o,s],[i,c,l],[r,c,l],[r,o,s]],a);let u=Math.round((i-r)/3.5);for(let t=0;t<=u;t++){let n=r+(i-r)*t/u;e.flate([[n+.15,o,s+.12],[n+.15,c,l+.12],[n-.15,c,l+.12],[n-.15,o,s+.12]],`#e6ecec`,e.detalj)}}e.flate(t.map(([e,t])=>[i,e,t]),n),e.flate(t.map(([e,t])=>[r,e,t]).reverse(),n)};i(r,-31,31,t),i([[-7,148.5],[-25,138.5],[-25.5,135],[-7,135]],-31,-2,t),i([[-7,148.5],[-20,138.8],[-20.5,135],[-7,135]],9,31,t)}function ml(e){let t=`#5b4030`,n=`#453229`,r=249.5;e.kloss(-8.5,-3,5.5,3.6,r,254.8,t),e.valmtakU(-9,-3.7,6,4.3,254.3,260.3,n,{gavl:t}),e.kloss(5.5,-2.2,10,2.8,r,254.2,t),e.valmtakU(5.5,-2.8,10.5,3.4,253.8,258.3,n,{gavl:t}),e.kloss(-1.8,-6,2.4,7,r,254.6,t),e.valmtakV(-2.4,-6.5,3,7.5,254.2,258.4,n,{gavl:t}),e.kloss(-1.1,-.9,1.3,1.5,258,262.3,t),e.soyle(.1,.3,1.9,262.2,266.5,n,{kanter:4,r1:.05}),e.kloss(-9,.15,6,.45,260.1,260.5,`#6d4f3c`)}function hl(e){let t=`#a9835c`,n=`#c39d74`,r=201.5;e.kloss(-5,7,20,9,125,133,t),e.kloss(-19,-9,19,7.5,125,r,t,`#8d9193`);let i=nl(133,r,17,.5),a={farge:`#55636b`,bredde:1.5};e.vinduer([-19,-9],[19,-9],i,{...a,antall:12}),e.vinduer([19,7.5],[-19,7.5],i,{...a,antall:12}),e.vinduer([19,-9],[19,7.5],i,{...a,antall:4}),e.vinduer([-19,7.5],[-19,-9],i,{...a,antall:4});for(let t=1;t<17;t++)e.kloss(-18,-11,18,-9,133+t*4.03,133.4+t*4.03,n);for(let t=-19;t<=19;t+=7.6)for(let i of[-9,6.7])e.kloss(t-.4,i,t+.4,i+.8,r,212,n);for(let t of[-9,6.7])e.kloss(-19.4,t,19.4,t+.8,211.4,212.6,n);for(let t=-19;t<=19;t+=3.8)e.kloss(t-.25,-9,t+.25,7.5,211.8,212.5,n)}function gl(e){let t=`#6a4630`,n=`#4a3628`,r=(r,i,a,o,s,c,l)=>{e.kloss(r,i,a,o,20,s,t),e.valmtakU(r-.5,i-.5,a+.5,o+.5,s-.2,c,n,l)};r(-9,-7,5,6.5,25,31,{valm:[3,3]}),r(-6.5,-4.6,4,4.6,30.5,35,{valm:[1,1]}),r(-5,-3,3.4,3,34.5,39.5,{gavl:t}),e.valmtakV(-2.4,-8.6,1.4,8,26.5,31,n,{gavl:t}),r(4,-4.4,14,3.8,24.5,27.5,{valm:[0,3]}),r(4,-2.4,11.5,2,29,33.5,{gavl:t});let i=(r,i,a,o,s)=>{e.kloss(r-i,-i,r+i,i,a,o,t),e.soyle(r,0,i*1.6,o-.1,s,n,{kanter:4,r1:.05})};i(-.8,1.9,37,41.5,44),i(-.8,1.1,42,44.5,48.3),i(8,.9,32,35,38.5),e.soyle(13,0,1.6,25,29,t),e.soyle(13,0,2,28.8,32.5,n,{r1:.05})}function _l(e){let t=`#f2f1ec`,n=`#b3322a`;e.kloss(-4.2,-10.2,5.2,-3.6,34,42.6,t),e.valmtakU(-4.6,-10.6,5.6,-3.2,42.4,45,`#4b4f52`,{gavl:t}),e.soyle(0,.5,2.9,34,48.5,t,{kanter:16,r1:2.3}),e.soyle(0,.5,3.1,48.3,49,n,{kanter:16}),e.flate(Array.from({length:16},(e,t)=>[3.1*Math.cos(t*Math.PI/8),.5+3.1*Math.sin(t*Math.PI/8),49]),n),e.soyle(0,.5,2,49,52,`#8fb0bb`,{kanter:16}),e.soyle(0,.5,2.3,51.9,54.2,n,{kanter:16,r1:.1})}function vl(e){let t=`#bdb39c`,n=`#cfc6b0`,r=[5,-1],i=ln.find(e=>e.id===`nordlyskatedralen`).fot[0],a=(e,t,n,i)=>{let a=Math.atan2(e[1]-r[1],e[0]-r[0])*180/Math.PI;return t+(n-t)*((i-a)%360+360)%360/360},o=(t,n,i,o,s)=>{let c=t.map(e=>a(e,n,i,o));e.vegger(t,48,c,s),t.forEach((n,i)=>{let a=(i+1)%t.length;e.flate([[...n,c[i]],[...t[a],c[a]],[...r,(c[i]+c[a])/2]],`#a79d87`)})};o(i,55,62.5,-125,t),o([[-9,-16],[-1.5,-16],[10.5,-8.5],[10.5,-2],[8,3],[4,5],[-2,7.5],[-5,6],[-7,1],[-9,-6]],65,69.5,-115,n),e.soyle(...r,4.2,66,84,t,{kanter:14,r1:2.6}),e.soyle(...r,2.6,84,97.3,n,{kanter:14,r1:.1})}function yl(e){let t=`#dfddd5`,n=`#5c7c8c`,r=(n,r,i,a,o)=>{e.flate([[n,2-i,14],[r,2-i,14],[r,2,a],[n,2,a]],o),e.flate([[r,2+i,14],[n,2+i,14],[n,2,a],[r,2,a]],o),e.flate([[r,2-i,14],[r,2+i,14],[r,2,a]],t),e.flate([[n,2+i,14],[n,2-i,14],[n,2,a]],t)};r(-23,14,8.8,32.5,`#77807f`),e.flate([[-23.1,7,18],[-23.1,-3,18],[-23.1,2,29.5]],n),r(13,20,6,48,t),e.flate([[20.1,-.5,19],[20.1,4.5,19],[20.1,2,31]],n)}function bl(e){let t=`#eceae2`,n=`#5a6164`;e.kloss(-7.5,-5.8,15,7.8,9,22,t),e.valmtakU(-7.5,-6.3,15.5,8.3,21.8,30,n,{gavl:t}),e.kloss(-16.5,-2.3,-7.3,6.5,9,38,t),e.valmtakU(-16.9,-2.7,-6.9,6.9,37.8,45,n,{valm:[4.8,4.8]});let r={farge:`#55636b`,bredde:1.2};e.vinduer([-7,-5.8],[15,-5.8],[[15,20]],{...r,antall:6}),e.vinduer([15,7.8],[-7,7.8],[[15,20]],{...r,antall:6});for(let[t,n]of[[[-16.5,-2.3],[-7.3,-2.3]],[[-7.3,6.5],[-16.5,6.5]],[[-16.5,6.5],[-16.5,-2.3]]])e.vinduer(t,n,[[31,35]],{...r,antall:3})}function xl(e){let t=`#8f8d80`,n=`#eeebe0`,r=`#d9b65c`,i=ln.find(e=>e.id===`vardohus`).fot[0],a=i.map(([e,t])=>{let n=26/Math.hypot(e,t);return[e*n,t*n]});e.vegger(i,5,13.6,t),i.forEach((n,r)=>{let o=(r+1)%i.length;for(let t of[[n,i[o],a[o]],[n,a[o],a[r]]])e.flate(t.map(e=>[...e,13.6]),`#9db07a`);e.flate([[...a[o],7],[...a[r],7],[...a[r],13.6],[...a[o],13.6]],t)});let o=(t,n,r,i,a,o,s)=>{e.kloss(t,n,r,i,7,a-2.6,s),e[o?`valmtakV`:`valmtakU`](t-.5,n-.5,r+.5,i+.5,a-2.8,a,`#8b5140`,{gavl:s})};o(-12.5,18,12.5,27,16.5,!1,r),o(16.5,-16,23.5,27,15.5,!0,n),o(-21,-1,-15,10,14.5,!0,n),o(-8,-12.5,8.5,-4.5,16,!1,r),o(-22,-17,-10,-9.5,13.9,!1,n)}var Sl={mjostaarnet:hl,heddal:gl,lindesnes:_l,nordlyskatedralen:vl,hammerfestkirke:yl,svolvaerkirke:bl,vardohus:xl,ishavskatedralen:dl,vikingskipet:fl,hamardomen:pl,garmo:ml,slottet:rl,operaen:il,munch:al,plaza:ol,posthuset:sl,raadhuset:cl,holmenkollen:ul};function Cl(e){let t=el(),n=ln.find(t=>t.id===e);return n.laser?ll(t,n):Sl[e](t),{form:t.form,detalj:t.detalj}}var wl=1500;function Tl(e,t,{minE:n,minN:r,heightM:i},a,o){let s=Math.cos(t.vinkel*Math.PI/180),c=Math.sin(t.vinkel*Math.PI/180),l=e.pos.length,u={pos:new Float32Array(l),nor:new Int8Array(l/3*4),col:new Uint8Array(l/3*4)},d=a.toWorld(0,0,0),f=a.toWorld(1,0,0),p=a.toWorld(0,1,0),m=f.map((e,t)=>e-d[t]),h=p.map((e,t)=>e-d[t]);for(let d=0,f=0;d<l;d+=3,f+=4){let[l,p,g]=[e.pos[d],e.pos[d+1],Math.max(o,e.pos[d+2])],_=t.midt[0]+l*s-p*c,v=t.midt[1]+l*c+p*s;u.pos.set(a.toWorld(_-n,i-(v-r),g),d);let[y,b,x]=[e.nor[d],e.nor[d+1],e.nor[d+2]],S=y*s-b*c,C=y*c+b*s;u.nor.set([S*m[0]-C*h[0],x,S*m[2]-C*h[2]].map(e=>Math.round(e*127)),f),u.col.set([e.col[d],e.col[d+1],e.col[d+2],Vs(g-o)].map(e=>Math.round(e*255)),f)}return u}async function El({landemerker:e,dem:t,meta:n,coords:r,uniforms:i}){let a={minE:n.minE,minN:n.minN,heightM:r.heightM},o=new ce({vertexColors:!0,side:2});mc(o,{...i,uVekst:{value:1}},r,{skygge:.95});let s=new K,c=new K,l=e=>{let t=new S;return t.setAttribute(`position`,new U(e.pos,3)),t.setAttribute(`normal`,new U(e.nor,4,!0)),t.setAttribute(`color`,new U(e.col,4,!0)),new P(t,o)};for(let n of e){await new Promise(e=>{setTimeout(e,0)});let e=Math.min(n.bakke,...n.omriss.flat().map(([e,n])=>Nt(t,e,n)).filter(Number.isFinite))-1,i=Cl(n.id);s.add(l(Tl(i.form,n,a,r,e)));let o=l(Tl(i.detalj,n,a,r,e)),[u,d,f]=r.toWorld(n.x,n.y,n.bakke);o.userData.vis=e=>Math.hypot(e.position.x-u,e.position.y-d,e.position.z-f)<wl,c.add(o)}let u=e=>{for(let t of e.children)t.geometry.dispose()};return[{mesh:s,skygge:!0,antall:s.children.length,dispose(){u(s),o.dispose()}},{mesh:c,oppdater(e){for(let t of c.children)t.visible=t.userData.vis(e)},dispose:()=>u(c)}]}function Dl(e){return function(){e|=0,e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}var Ol=`
  attribute vec3 aSenter;      // puffens midtpunkt i sky-lokale meter
  attribute vec2 aHjorne;      // -1..1 i firkanten
  attribute float aRadius;     // puffens radius i meter
  varying vec2 vHjorne;
  varying float vHoyde;        // 0 = klyngens bunn, 1 = toppen — for fargetoning
  uniform float uKlyngeHoyde;
  void main() {
    vHjorne = aHjorne;
    vHoyde = clamp(aSenter.y / max(uKlyngeHoyde, 1.0) + 0.5, 0.0, 1.0);
    // Billboard i view-space: flytt hjørnet i kameraets eget plan, så puffen
    // alltid vender rett mot betrakteren uten at vi trenger kameraets akser.
    vec4 vp = modelViewMatrix * vec4(aSenter, 1.0);
    vp.xy += aHjorne * aRadius;
    gl_Position = projectionMatrix * vp;
  }
`,kl=`
  precision mediump float;
  varying vec2 vHjorne;
  varying float vHoyde;
  uniform vec3 uSolView;       // sol-retning i view-space, oppdatert pr frame
  uniform vec3 uLys;           // farge i lyset
  uniform vec3 uSkygge;        // farge i skyggen
  uniform float uTetthet;      // 0..1, hvor solid puffen er
  uniform float uKantMyk;      // hvor tidlig alfa faller
  uniform float uKontrast;     // kule-skyggingens styrke
  uniform float uGlimt;        // 0..1 — lyn INNE i skya
  uniform vec3 uGlimtFarge;
  void main() {
    float r = length(vHjorne);
    if (r > 1.0) discard;
    // Kule-normal av firkantens koordinater. Dette er hele grunnen til at det
    // leses som volum: hver puff får en rund, skyggelagt overflate.
    vec3 n = vec3(vHjorne, sqrt(max(0.0, 1.0 - r * r)));
    // Dempet kontrast med vilje: full kule-skyggelegging gir blanke biljardkuler.
    // Skyer er tett dis — lyset skal antyde form, ikke modellere en overflate.
    float lys = clamp(dot(n, uSolView) * uKontrast + (1.0 - uKontrast), 0.0, 1.0);
    // Litt ekstra lys mot toppen av klyngen, mørkere mot bunnen — cumulus har
    // flat, dempet base og lys, bulende topp.
    lys = clamp(lys * (0.82 + 0.26 * vHoyde), 0.0, 1.0);
    vec3 farge = mix(uSkygge, uLys, lys);
    // Lyn INNE i skya. Lyset kommer fra puffens KJERNE og ut, ikke fra sola:
    // derfor vektes glimtet mot midten. Det er den vektingen som gjør at det
    // leses som en blits inni en tett masse framfor et lag lagt oppå.
    //
    // Bevisst OVERDREVET (eieren ba om at Tor får vise vreden). To ledd, og
    // begge trengs: mix-leddet drar fargen mot glimtfargen, og det ADDITIVE leddet
    // lar den gå forbi hvitt, som er det som gjør at den blømmer framfor bare å
    // bli lys grå. Uten det additive leddet forsvant glimtet helt i en grå
    // tordensky — målt: knapt til å skille fra uopplyst.
    float kjerne = 1.0 - smoothstep(0.0, 1.05, r);
    float g = clamp(uGlimt, 0.0, 1.0);
    farge = mix(farge, uGlimtFarge, clamp(g * (0.35 + kjerne * 0.9), 0.0, 1.0));
    farge += uGlimtFarge * g * kjerne * 0.85;
    // Svært myk kant: alfa begynner å falle allerede midt i puffen, så puffene
    // SMELTER sammen framfor å ligge som separate kuler oppå hverandre. Det er
    // overlappet, ikke den enkelte puffen, som skal lese som en sky.
    float a = smoothstep(1.0, uKantMyk, r);
    // Glimtet gjør skya litt mer solid mens det står på — en opplyst sky ser
    // tettere ut, og uten dette lyser det «gjennom» henne.
    gl_FragColor = vec4(farge, clamp(a * uTetthet * (1.0 + uGlimt * 1.6), 0.0, 1.0));
  }
`;function Al(e,t,n){let r=new Float32Array(156),i=new Float32Array(104),a=new Float32Array(52),o=new Uint16Array(78),s=1;for(let c=0;c<13;c++){let l=c===0?0:e(),u=1-.55*l,d=e()*Math.PI*2,f=Math.sqrt(e())*u,p=Math.cos(d)*f*t*.42,m=Math.sin(d)*f*t*.42*.72,h=(l*.4+e()*.05)*t*.5,g=t*(n-.38*n*l)*(.88+e()*.26);h>s&&(s=h);let _=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let e=0;e<4;e++){let t=c*4+e;r[t*3]=p,r[t*3+1]=h,r[t*3+2]=m,i[t*2]=_[e][0],i[t*2+1]=_[e][1],a[t]=g}let v=c*4;o.set([v,v+1,v+2,v,v+2,v+3],c*6)}let c=new S;return c.setAttribute(`aSenter`,new U(r,3)),c.setAttribute(`aHjorne`,new U(i,2)),c.setAttribute(`aRadius`,new U(a,1)),c.setIndex(new U(o,1)),c.boundingSphere=new Qe(new u(0,s*.5,0),t),{geo:c,maksY:s}}function jl({widthM:e,heightM:t,baseY:r=1200,count:i=14,solRetning:a=new u(-.5,.707,-.5).normalize(),radiusFaktor:o=.34,kantMyk:s=.18,tetthet:c=.62,lysKontrast:l=.42}={}){let d=new K,f=Dl(42),p=e*1.9,m=t*1.9,h=new O(`#ffffff`),g=new O(`#c6d6e6`),_=[],v=[],y=[];for(let e=0;e<i;e++){let e=1500+f()*2600,{geo:t,maksY:i}=Al(f,e,o),a=new n({vertexShader:Ol,fragmentShader:kl,transparent:!0,depthWrite:!1,uniforms:{uSolView:{value:new u(0,1,0)},uLys:{value:h.clone()},uSkygge:{value:g.clone()},uTetthet:{value:c},uKantMyk:{value:s},uKontrast:{value:l},uGlimt:{value:0},uGlimtFarge:{value:new O(`#ffffff`)},uKlyngeHoyde:{value:i*2}}}),b=new P(t,a);b.frustumCulled=!1,b.position.set((f()-.5)*p,r+f()*800,(f()-.5)*m),b.userData.driftM=8+f()*14,b.userData.skyggeRadius=e*.55,d.add(b),_.push(a),v.push(t),y.push(b)}let b=1,x=0,S=1,C=new u,w=[[0,.55],[.05,.15],[.09,1],[.2,.75],[.34,.22],[.48,0]],T=w[w.length-1][0],E=-1,D=0;function k(e){if(e<=0||e>=T)return 0;for(let t=1;t<w.length;t++){let[n,r]=w[t];if(e<=n){let[i,a]=w[t-1],o=(e-i)/Math.max(n-i,1e-6);return a+(r-a)*o}}return 0}return{group:d,materials:_,geometries:v,skyer:y,glimt(e){let t=y.map((e,t)=>e.visible?t:-1).filter(e=>e>=0);if(!t.length)return null;if(e!=null&&y[e]?.visible)E=e;else{let e=[...t].sort((e,t)=>y[t].scale.x-y[e].scale.x),n=e.slice(0,Math.max(1,Math.ceil(e.length/2)));E=n[Math.floor(Math.random()*n.length)]}return D=0,y[E].position},solRetning:a,setVaer(e){E>=0&&(_[E].uniforms.uGlimt.value=0,E=-1);let t=e?Math.max(1,Math.min(y.length,Math.round(e.antall??y.length))):y.length;for(let e=0;e<y.length;e++)y[e].visible=e<t;let n=e?.gratone??1;for(let t of _)t.uniforms.uTetthet.value=(e?.opasitet??.85)*(c/.85),t.uniforms.uLys.value.setRGB(h.r*n,h.g*n,h.b*n),t.uniforms.uSkygge.value.setRGB(g.r*n,g.g*n,g.b*n);let r=Math.hypot(e?.driftX??1,e?.driftZ??0)||1;b=(e?.driftX??1)/r,x=(e?.driftZ??0)/r,S=e?.driftFart??1},update(e,t){for(let t of y)t.position.x+=b*t.userData.driftM*S*e,t.position.z+=x*t.userData.driftM*S*e,t.position.x>p/2?t.position.x-=p:t.position.x<-p/2&&(t.position.x+=p),t.position.z>m/2?t.position.z-=m:t.position.z<-m/2&&(t.position.z+=m);if(E>=0){D+=e;let t=k(D);_[E].uniforms.uGlimt.value=t,t<=0&&(_[E].uniforms.uGlimt.value=0,E=-1)}if(t){C.copy(a).transformDirection(t.matrixWorldInverse);for(let e of _)e.uniforms.uSolView.value.copy(C)}},dispose(){for(let e of v)e.dispose();for(let e of _)e.dispose()}}}var Ml=48,Nl=10;function Pl({radius:e=24e3,maksAntall:t=7}={}){let n=new K;n.visible=!1,n.renderOrder=3;let r=[];for(let i=0;i<t;i++){let t=Fl(e,i);t.visible=!1,n.add(t),r.push(t)}let i=0,a=.05;return{group:n,setPreg(e){if(!e){n.visible=!1;for(let e of r)e.visible=!1;i=0;return}i=e.styrke,a=e.fart;let t=Math.min(r.length,e.antall),o=new O(Ge.gronn),s=new O(Ge.rod),c=new O(Ge.fiolett);for(let n=0;n<r.length;n++){let i=r[n];if(i.visible=n<t,!i.visible)continue;let a=i.material.uniforms,l=e.bueGrader*Math.PI/180,u=t===1?0:n/(t-1)-.5;a.uAsimut.value=u*l,a.uFra.value=e.fraGrader*Math.PI/180,a.uTil.value=e.tilGrader*Math.PI/180,a.uStyrke.value=e.styrke,a.uRod.value=e.rodAndel,a.uFiolett.value=e.fiolettAndel,a.uStraaler.value=e.straaleAndel??1,a.uFoldUtslag.value=e.foldeUtslag??.1,a.uUro.value=e.uro??.5,a.uGronnFarge.value.copy(o),a.uRodFarge.value.copy(s),a.uFiolettFarge.value.copy(c),a.uFase.value=n*2.399963}n.visible=!0},update(e){if(n.visible)for(let t of r)t.visible&&(t.material.uniforms.uTid.value=e*a)},get styrke(){return i},get antallSynlige(){return r.filter(e=>e.visible).length},dispose(){for(let e of r)e.geometry.dispose(),e.material.dispose()}}}function Fl(e,t){let r=[],i=[],a=[];for(let e=0;e<=Nl;e++)for(let t=0;t<=Ml;t++)r.push(0,0,0),i.push(t/Ml,e/Nl);for(let e=0;e<Nl;e++)for(let t=0;t<Ml;t++){let n=e*49+t;a.push(n,n+1,n+49,n+1,n+49+1,n+49)}let o=new S;o.setAttribute(`position`,new Ne(r,3)),o.setAttribute(`uv`,new Ne(i,2)),o.setIndex(a),o.computeBoundingSphere(),o.boundingSphere.radius=e*2;let s=new n({transparent:!0,depthWrite:!1,depthTest:!1,blending:2,uniforms:{uTid:{value:0},uFase:{value:t*2.399963},uRadius:{value:e},uAsimut:{value:0},uFra:{value:.2},uTil:{value:1},uStyrke:{value:0},uRod:{value:0},uFiolett:{value:0},uStraaler:{value:1},uFoldUtslag:{value:.1},uUro:{value:.5},uGronnFarge:{value:new O(Ge.gronn)},uRodFarge:{value:new O(Ge.rod)},uFiolettFarge:{value:new O(Ge.fiolett)}},vertexShader:`
      uniform float uTid, uFase, uRadius, uAsimut, uFra, uTil, uFoldUtslag;
      varying vec2 vUv;
      varying float vFold;

      void main() {
        vUv = uv;
        // u spenner ut draperiet i asimut, v fra nedre til øvre kant i høyde.
        float bredde = 0.55;
        float a = uAsimut + (uv.x - 0.5) * bredde;

        // HVER GARDIN HAR SIN EGEN HØYDE, og underkanten er ikke en sirkelbue
        // (v6.5.16). Uten disse to sto de sju gardinene som en jevn mur med
        // matematisk lik topp og bunn — det leses som en flate, ikke som et
        // draperi. Begge er deterministiske funksjoner av uFase, så ingen
        // tilfeldighet og ingen buffer å skrive om.
        // Aldri OVER uTil: taket der er satt for å unngå senit-degenerasjonen
        // (MAKS_TOPP_GRADER), og en faktor over 1 ville spist det opp igjen.
        float toppFaktor = 0.86 + 0.14 * sin(uFase * 3.3);
        float kantBolge = sin(uv.x * 6.2831 * 1.7 + uFase) * 0.035;
        // Klemt mot horisonten: gardinene tegnes uten depthTest, så en bølget
        // underkant under 0 ville malt grønt OVER terrenget — den ene løgnen
        // dette laget ikke skal fortelle.
        float fra = max(0.0, uFra + kantBolge);
        float h = mix(fra, fra + (uTil - fra) * toppFaktor, uv.y);

        // TRE FOLDER I UTAKT. Periodene er valgt til å IKKE gå opp i hverandre
        // (1 : 2,3 : 5,1), ellers gjentar mønsteret seg synlig hvert par sekund.
        //
        // FOLDEN ER SKJEVET MED HØYDEN (v6.5.17): «uv.y * 1.1» i fasen gjør at
        // samme fold treffer toppen litt senere enn bunnen, altså at bølgen
        // FORPLANTER SEG oppover gardinen framfor å svinge som en stiv plate.
        // Det er den enkleste endringen som gjør at draperiet vrir seg, og
        // det er også det et ekte nordlys gjør — foldene løper langs båndet.
        float t = uTid + uFase;
        float tv = t + uv.y * 1.1;
        float f1 = sin(uv.x * 6.2831 * 1.0 + tv * 1.00);
        float f2 = sin(uv.x * 6.2831 * 2.3 - tv * 0.61) * 0.55;
        float f3 = sin(uv.x * 6.2831 * 5.1 + tv * 0.33) * 0.22;
        float fold = f1 + f2 + f3;
        vFold = fold;

        // Folden slår ut i ASIMUT og ikke i høyde: en gardin bølger sidelengs
        // langs himmelen, den hopper ikke opp og ned. Utslaget vokser oppover,
        // slik en fri nedre kant henger roligere enn toppen.
        a += fold * uFoldUtslag * (0.35 + uv.y * 0.65);

        // Nord er −Z (samme konvensjon som horisontTilWorld i astronomi.js).
        float r = cos(h) * uRadius;
        vec3 p = vec3(sin(a) * r, sin(h) * uRadius, -cos(a) * r);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,fragmentShader:`
      uniform float uStyrke, uRod, uFiolett, uStraaler, uUro, uTid, uFase;
      uniform vec3 uGronnFarge, uRodFarge, uFiolettFarge;
      varying vec2 vUv;
      varying float vFold;

      void main() {
        // FARGEN SKIFTER MED HØYDEN, ikke på tvers: grønt nederst, rødt over,
        // fiolett frynse helt nede. Snudd er dette den ene feilen alle som har
        // sett nordlys kjenner igjen uten å kunne si hvorfor.
        // Toner ut i BEGGE ender: skarpe kanter avslører geometrien. Nedre kant
        // er hardere enn den øvre, fordi et ekte nordlys har en tydelig underkant
        // (der partiklene stopper) og en diffus topp.
        float loddrett = smoothstep(0.0, 0.10, vUv.y) * (1.0 - smoothstep(0.55, 0.96, vUv.y));
        // SIDEKANTENE ER LANGE MED VILJE (v6.5.21). Platået var 56 % av bredden,
        // så nabogardinene møttes med full styrke mot full styrke — og additivt
        // er det dobbelt lys nøyaktig der de krysser. Med 32 % platå og lange
        // utoninger møtes kant mot kant, altså svakt mot svakt, og bunken av sju
        // gardiner leses som et draperi framfor én sammenhengende vegg.
        float sidelengs = smoothstep(0.0, 0.34, vUv.x) * (1.0 - smoothstep(0.66, 1.0, vUv.x));

        // FARGEN SKIFTER MED HØYDEN, ikke på tvers: grønt nederst, rødt over,
        // fiolett frynse helt nede. Snudd er dette den ene feilen alle som har
        // sett nordlys kjenner igjen uten å kunne si hvorfor.
        //
        // PORTENE MÅ LIGGE DER «loddrett» FAKTISK SLIPPER LYS GJENNOM, og det er
        // feilen som ble rettet i v6.5.16: rødt var portet på smoothstep(0.45,
        // 1.0) mens loddrett begynte å tone ut allerede på 0.55 og var null på
        // 1.0 — altså full rødblanding nøyaktig der alfaen var borte. Fiolett
        // hadde samme feil speilvendt: smoothstep(0.18, 0.0) er full på vUv.y = 0,
        // som er der den nedre utoningen er null. Begge fargene var i praksis
        // multiplisert bort, og resultatet var et nordlys som alltid var grønt.
        // Rører du den ene, se på den andre.
        vec3 farge = uGronnFarge;
        farge = mix(farge, uRodFarge, smoothstep(0.30, 0.85, vUv.y) * uRod);
        farge = mix(farge, uFiolettFarge, smoothstep(0.28, 0.04, vUv.y) * uFiolett);

        // LODDRETTE STRÅLER. Uten dem er gardinen en jevn flate, og en jevn flate
        // er ikke nordlys. To frekvenser i utakt så strålene ikke blir en kam.
        //
        // FREKVENSEN ER MÅLT I STRÅLER PER GRAD, ikke i «en pen verdi»: gardinen
        // er 0,55 rad ≈ 31° bred, så 190 ga tretti stråler over den — altså én
        // per grad, som på en telefon er skanline-striper og ikke et nordlys.
        // 58 gir ni, med drøye tre grader mellom, som er størrelsesordenen på
        // ekte stråler. «uStraaler» demper dem helt bort i svake bånd, som ER
        // diffuse buer uten struktur.
        float r1 = sin(vUv.x * 58.0 + vFold * 2.0 - uTid * 1.6);
        float r2 = sin(vUv.x * 23.0 - uTid * 0.4 + uFase);
        // Utslaget er dempet i v6.5.21: strålene er STRUKTUR og ikke styrke, og
        // toppene deres kom oppå både bølgen under og nabogardinene ved siden av.
        float s = 1.0 + uStraaler * (0.34 * r1 + 0.22 * r2);
        s = clamp(s, 0.0, 1.6);

        // SPILLET: en LYSBØLGE som løper langs båndet (v6.5.17). Det er dette
        // øyet leser som «dansende» nordlys, og det er lys og ikke form: en
        // gardin som fysisk svinger så fort ville sett ut som en animasjonsfeil,
        // mens en lysstyrke som bølger langs den er nettopp det man ser i et
        // kraftig utbrudd. To bølger i motsatt retning, så mønsteret ikke leses
        // som en marsjerende stripe.
        //
        // FARTEN MÅ VÆRE STOR HER. «uTid» er sekunder ganget med «fart» (0,045–
        // 0,095), så en koeffisient på 1 gir en periode på over et minutt. 15
        // gir rundt seks sekunder, som er størrelsesordenen på ekte strålespill.
        // «uUro» demper det bort i svake bånd, som står nesten stille.
        float surge = sin(vUv.x * 13.0 - uTid * 15.0 + uFase * 2.1)
                    + 0.6 * sin(vUv.x * 5.0 + uTid * 9.0 - uFase);
        float bolge = 1.0 + uUro * 0.24 * surge;

        // Svært langsom pulsering i intensitet — det er sånn et nordlys puster.
        float puls = 0.82 + 0.18 * sin(uTid * 0.7 + uFase * 1.7);

        // GRUNNIVÅET ER HALVERT (v6.5.21). Ved full styrke var toppen av en
        // ENKELT gardin alfa ≈ 0,55, og fire–sju av dem overlapper: summen
        // klippet i alle tre kanalene, som er derfor et «svært sterkt» nordlys
        // kom ut hvitgrønt og flatt i stedet for sterkt grønt med struktur. Det
        // er hodetallet som må tåles her, ikke enkeltgardinen.
        float a = uStyrke * s * max(0.0, bolge) * loddrett * sidelengs * puls * 0.24;
        if (a <= 0.002) discard;

        // IKKE «farge * a». AdditiveBlending i three er SRC_ALPHA + ONE, så en
        // ferdig premultiplisert farge blir ganget med alfaen ÉN GANG TIL: ved
        // a = 0,07 ga det 0,005 på skjermen, altså ingenting. Det var
        // hovedgrunnen til at de svake stegene i demoen var usynlige. Skal noen
        // premultiplisere her, må materialet samtidig få «premultipliedAlpha».
        gl_FragColor = vec4(farge, a);
      }
    `}),c=new P(o,s);return c.frustumCulled=!1,c}function Il({styrke:e=.3}={}){let t=new Float32Array(42),n={uSkySenter:{value:t},uSkyAntall:{value:0},uSkyHoyde:{value:1500},uSolRetning:{value:new u(-.5,.707,-.5).normalize()},uSkyggeStyrke:{value:e}};return{uniforms:n,oppdater(e,r,i){let a=0,o=0;for(let n of e){if(a>=14)break;n.visible&&(t[a*3]=n.position.x,t[a*3+1]=n.position.z,t[a*3+2]=n.userData.skyggeRadius??r,o+=n.position.y,a++)}n.uSkyAntall.value=a,a&&(n.uSkyHoyde.value=o/a),i&&n.uSolRetning.value.copy(i)},festTil(e){e.onBeforeCompile=e=>{Object.assign(e.uniforms,n),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
            varying vec3 vVerden;`).replace(`#include <project_vertex>`,`#include <project_vertex>
            vVerden = (modelMatrix * vec4(transformed, 1.0)).xyz;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
            varying vec3 vVerden;
            uniform vec3 uSkySenter[14];
            uniform int uSkyAntall;
            uniform float uSkyHoyde;
            uniform vec3 uSolRetning;
            uniform float uSkyggeStyrke;`).replace(`#include <dithering_fragment>`,`#include <dithering_fragment>
            {
              // Gå opp mot sola til skyhøyden, og se om vi treffer en sky.
              float t = (uSkyHoyde - vVerden.y) / max(uSolRetning.y, 0.15);
              vec2 traff = vVerden.xz + uSolRetning.xz * t;
              float skygge = 0.0;
              for (int i = 0; i < 14; i++) {
                if (i >= uSkyAntall) break;
                vec3 sky = uSkySenter[i];
                vec2 d = traff - sky.xy;
                float r = sky.z;
                // Kvadrert avstand: ingen kvadratrot per sky per fragment.
                float q = dot(d, d) / max(r * r, 1.0);
                // Myk kant hele veien fra kjernen og ut: en skarpt avgrenset
                // flekk leses som en tekstur-feil, ikke som en skygge.
                skygge = max(skygge, 1.0 - smoothstep(0.0, 1.0, q));
              }
              gl_FragColor.rgb *= 1.0 - skygge * uSkyggeStyrke;
            }`)},e.needsUpdate=!0}}}function Ll({renderer:e,camera:t,container:n,onFrame:r,onResize:i=null,onContextLost:a=null,onContextRestored:o=null,onVisible:s=null,onDead:c=null}){let l=new Set,u=[],d=0,f=!1,p=0,m=!1,h=0,g=!1,_=0,v=e=>(e&&typeof e.dispose==`function`&&l.add(e),e),y=e=>{if(!f||m)return;let t=p?e-p:0,n=Math.min(.1,p?t/1e3:.016);p=e,h++;try{r(n,e/1e3,t)}catch(e){g||(g=!0,console.error(`[3D] feil i render-loopen (loopen går videre):`,e))}d=requestAnimationFrame(y)},b=()=>{f||m||(f=!0,p=0,d=requestAnimationFrame(y))},x=()=>{f=!1,d&&cancelAnimationFrame(d),d=0},S=(e,t,n,r)=>{e.addEventListener(t,n,r),u.push([e,t,n,r])},C=()=>{if(m)return;let r=n.clientWidth,a=n.clientHeight;r&&a&&(e.setSize(r,a,!1),t.aspect=r/a,t.fov=Kt(r,a),t.updateProjectionMatrix(),i?.(r,a))},w=new ResizeObserver(C);w.observe(n),C(),S(e.domElement,`webglcontextlost`,e=>{e.preventDefault(),x(),a?.()}),S(e.domElement,`webglcontextrestored`,()=>{b(),o?.()});let T=()=>{if(m||document.hidden)return;b(),C(),s?.(),clearTimeout(_);let e=h;_=setTimeout(()=>{if(m||document.hidden||h>e)return;x(),b();let t=h;_=setTimeout(()=>{m||document.hidden||h>t||c?.()},1500)},1500)};return S(document,`visibilitychange`,()=>{document.hidden?x():T()}),S(document,`resume`,T),S(window,`pageshow`,T),S(window,`focus`,T),{track:v,start:b,stop:x,resize:C,get running(){return f},get frames(){return h},dispose(){if(!m){m=!0,x(),clearTimeout(_),w.disconnect();for(let[e,t,n,r]of u)e.removeEventListener(t,n,r);u.length=0;for(let e of l)try{e.dispose()}catch{}l.clear();try{e.dispose(),e.forceContextLoss()}catch{}e.domElement?.remove()}}}}var Rl=8,zl=60,Bl=.55;function Vl({start:e,sett:t}){let n={dag:e,natt:e},r=Math.min(e,Bl),i=`dag`,a=[];return{get forhold(){return n[i]},settModus(e){a=[],e!==i&&(i=e,t(n[i]))},bilde(e){if(n[i]<=r||(a.push(e),a.length<Rl))return;let o=[...a].sort((e,t)=>e-t)[4];if(a=[],o<zl)return;let s=Math.max(.6,Math.min(.85,Math.sqrt(zl/2/o)));n[i]=Math.max(r,n[i]*s),t(n[i])}}}var Hl=Math.PI/180,Ul=.25;function Wl(e){return e.colorSpace=ye,e.wrapS=fe,e.offset.x=Ul,e}function Gl(e,t){let n=e*Hl,r=t*Hl;return[Math.cos(n)*Math.sin(r),Math.sin(n),Math.cos(n)*Math.cos(r)]}function Kl(e){if(!e?.length||typeof document>`u`)return null;let t=document.createElement(`canvas`);t.width=4,t.height=256;let n=t.getContext(`2d`);if(!n)return null;let r=n.createLinearGradient(0,0,0,t.height);for(let[t,n]of e)r.addColorStop(t,n);n.fillStyle=r,n.fillRect(0,0,t.width,t.height);let i=new y(t);return i.colorSpace=ye,i.wrapS=fe,i.wrapT=st,i}function ql(){if(typeof document>`u`)return null;let e=document.createElement(`canvas`);e.width=256,e.height=128;let t=e.getContext(`2d`);if(!t)return null;t.fillStyle=`#ffe7a4`,t.fillRect(0,0,e.width,e.height);for(let n of[16,-16]){let r=(.5-n/180)*e.height,i=t.createLinearGradient(0,r-14,0,r+14);i.addColorStop(0,`rgba(190,120,30,0)`),i.addColorStop(.5,`rgba(190,120,30,0.16)`),i.addColorStop(1,`rgba(190,120,30,0)`),t.fillStyle=i,t.fillRect(0,r-14,e.width,28)}let n=1,r=()=>(n=n*1103515245+12345&2147483647,n/2147483647);for(let n=0;n<9e3;n++){let n=r()*e.width,i=r()*e.height,a=.7+r()*1.5,o=r();t.fillStyle=o>.5?`rgba(255,253,240,${.05+(o-.5)*.18})`:`rgba(214,150,52,${.04+(.5-o)*.14})`,t.beginPath(),t.arc(n,i,a,0,Math.PI*2),t.fill()}let i=new y(e);return i.colorSpace=ye,i.wrapS=fe,i.wrapT=st,i}function Jl({legeme:e=`mane`,radius:t=1,teksturUrl:r=null,onTekstur:i=null}={}){let a=f[e]??f.mane,o=new K;o.visible=!1;let s=new ut(t,48,32),c=new me({color:new O(a.farge),roughness:1,metalness:0,fog:!1}),l=new P(s,c);l.frustumCulled=!1;let d=a.granulasjon?ql():Kl(a.band);d&&(c.map=d,c.color.set(`#ffffff`));let p=e=>{e.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
         float muSol = clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0);
         totalEmissiveRadiance *= 0.40 + 0.60 * muSol;`)},e.needsUpdate=!0},m=e=>{a.selvlysende&&(c.emissive.set(`#ffffff`),c.emissiveMap=e??null,c.emissiveIntensity=1,c.color.set(e?`#000000`:a.farge),e||c.emissive.set(a.farge),c.needsUpdate=!0)};a.selvlysende&&p(c),m(d);let h=new Y(16774886,a.selvlysende?0:3.1);h.position.set(1,0,0),h.target=l,o.add(h);let g=new M(16777215,a.selvlysende?0:a.ambient??.055);o.add(g);let _=(a.akseHelling??0)*Hl,v=null;if(a.ringer){let{indre:e,ytre:r,deling:i}=a.ringer,o=new b(t*e,t*r,96,1),s=new n({transparent:!0,side:2,depthWrite:!1,fog:!1,uniforms:{uIndre:{value:e},uYtre:{value:r},uDeling:{value:i},uRadius:{value:t},uFarge:{value:new O(`#e8ddc4`)}},vertexShader:`
        varying vec3 vLokal;
        void main() {
          vLokal = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,fragmentShader:`
        uniform float uIndre;
        uniform float uYtre;
        uniform float uDeling;
        uniform float uRadius;
        uniform vec3 uFarge;
        varying vec3 vLokal;
        void main() {
          // Avstand fra sentrum i PLANETRADIER. RingGeometry legger uv-en langs
          // ringen, ikke radielt, så vi regner den ut selv — og deler på
          // planetradien, siden posisjonene er i scene-enheter.
          float rr = length(vLokal.xy) / max(0.0001, uRadius);
          float t = (rr - uIndre) / max(0.0001, uYtre - uIndre);
          // Cassini-delingen: et mørkt gap. Det er det ENE trekket ved ringene
          // som er synlig i en liten kikkert, og derfor det som gjør dem ekte.
          float gap = smoothstep(0.0, 0.035, abs(rr - uDeling));
          // Innerst tynn, tettest på midten, tynn ut mot A-ringens kant.
          float tetthet = smoothstep(0.0, 0.12, t) * (1.0 - smoothstep(0.72, 1.0, t));
          gl_FragColor = vec4(uFarge, tetthet * gap * 0.85);
        }
      `});v=new P(o,s),v.rotation.x=-Math.PI/2,v.frustumCulled=!1}let y=new K;y.rotation.x=_,y.add(l),v&&y.add(v),o.add(y);let x=null;r&&new Ke().load(r,e=>{Wl(e),x=e,c.map=e,c.color.set(`#ffffff`),m(e),c.needsUpdate=!0;try{i?.(!0)}catch{}},void 0,()=>{try{i?.(!1)}catch{}});let S=new u,C=0,w=0;return{group:o,mesh:l,legeme:e,navn:a.navn,geometries:v?[s,v.geometry]:[s],materials:v?[c,v.material]:[c],get harTekstur(){return!!x},get harRinger(){return!!v},settRenderLag(e){!Number.isInteger(e)||e<0||e>31||o.traverse(t=>t.layers.set(e))},settFase(e,t){let n=Number.isFinite(e)?e:0,r=Number.isFinite(t)?t:0,i=Math.sin(n);h.position.set(-i*Math.sin(r),i*Math.cos(r),Math.cos(n))},vendMot(e){o.lookAt(e),o.rotateZ(C)},settRull(e){C=Number.isFinite(e)?e:0},settSkala(e){o.scale.setScalar(Math.max(.001,e))},get skala(){return o.scale.x},settRotasjon(e,t){l.rotation.y=e;let n=Number.isFinite(t)?t:0,r=80*Hl;w=Math.max(-r-_,Math.min(r-_,n)),y.rotation.x=_+w},get rotasjon(){return{lengde:l.rotation.y,bredde:w}},synligeTrekk(){let e=[];o.updateMatrixWorld(!0),y.updateMatrixWorld(!0);for(let n of a.trekk??[]){let[r,i,a]=Gl(n.lat,n.lon);S.set(r,i,a).applyQuaternion(l.quaternion).applyQuaternion(y.quaternion),S.z<=.18||(S.multiplyScalar(t*1.02).applyMatrix4(o.matrixWorld),e.push({...n,verden:[S.x,S.y,S.z]}))}return e},setVisible(e){o.visible=!!e},dispose(){s.dispose(),c.dispose(),v?.geometry.dispose(),v?.material.dispose(),x?.dispose(),d?.dispose()}}}var Yl=800,Xl=class extends Error{constructor(e,t){super(t??e),this.code=e}};async function Zl(e,{dem:t,meta:n,getTextureSpec:r,onProgress:i=null,onTextureNote:a=null,options:o={}},s={}){if(!t)throw new Xl(`no-dem`,`Kartet mangler høydedata`);let{exaggeration:c=1.15,tvingHimmel:l=!1}=o,d=e=>{try{i?.(e)}catch{}},p=e=>{try{a?.(e)}catch{}},m=Math.min(window.devicePixelRatio||1,(navigator.deviceMemory??4)<=4?1.5:2),h;try{h=new Xa({antialias:m<1.8,powerPreference:`high-performance`,alpha:!1,stencil:!1})}catch{throw new Xl(`no-webgl`,`WebGL utilgjengelig`)}h.setPixelRatio(m),h.outputColorSpace=ye,h.toneMapping=0,e.appendChild(h.domElement),h.domElement.style.cssText=`width:100%;height:100%;display:block;touch-action:none;`;let g=new oe;g.background=new O(ts),g.fog=os(Math.max(n.widthM,n.heightM));let _=new k(55,1,1,6e4),v=Ao({widthM:n.widthM,heightM:n.heightM,exaggeration:c});d(`Tegner kartet på terrenget …`);let y=Vo(h),b=Math.min(Ho,y),x=!o.terrengDem,S=x?null:t,C,w=null;try{w=await qo(r(),{sizePx:y}),C=Jo(w,S,{renderer:h,sizePx:b}),w.missing&&p(`${w.missing} av ${w.tileCount} kartfliser kunne ikke tegnes på terrenget`)}catch(e){w?.dispose(),w=null,C=Qo(t),b=y,console.warn(`[3D] Kartbildet kunne ikke rasteriseres:`,e),p(`Kartbildet kunne ikke tegnes på terrenget — viser terrengformene alene`)}let T=!w,E=null,D=!1,A=!1;d(`Bygger terrengmodellen …`);let j=No(o.terrengDem??t,v,C,{blokk:x});o.terrengDem&&(j.dem=jo(t)),g.add(j.mesh),x&&(g.fog.near*=2.2,g.fog.far*=2);{let{data:e,noData:n}=t,r=0;for(let t=0;t<e.length;t++)e[t]!==n&&Number.isFinite(e[t])||r++;let i=e.length?r/e.length:0;i>.33&&p(`${Math.round(i*100)} % av utsnittet mangler høydedata — terrenget der vises på havnivå`)}let M=as();g.add(M.mesh);let N=jl({widthM:n.widthM,heightM:n.heightM,baseY:Math.max(1200,j.maxElev*c+350)});N.group.visible=!1,g.add(N.group);let ee=ks({widthM:n.widthM,heightM:n.heightM,toppY:Math.max(2200,j.maxElev*c+1400),maks:700});g.add(ee.group);let P=As({toppY:Math.max(1800,j.maxElev*c+900)});g.add(P.group);let te=Il(),F=.3,ne=1;te.uniforms.uSolRetning.value.copy(N.solRetning),te.festTil(j.material);let re=Number.isFinite(n.equidistance)&&n.equidistance>0?n.equidistance:20,L=x?Ms(j.dem,v,{ekvidistanse:re,demFint:jo(t,1024)}):null;L?.festTil(j.material),L&&T&&(L.uniforms.uLysPaa.value=0);let ie=x?Tc(g):null,R=x?Tc(g):null,ae=x?Tc(g):null,z=x?Tc(g):null;z&&(z.group.visible=!1);let se=[],B=null,V=[],ce=[],le=0,ue=L?Zs({renderer:h,coords:v,uniforms:L.uniforms}):null,de={uVannY:{value:0},uVannPaa:{value:0}};{let e=j.material.onBeforeCompile;j.material.onBeforeCompile=(t,n)=>{e(t,n),Object.assign(t.uniforms,de),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
          uniform float uVannY;
          uniform float uVannPaa;`).replace(`#include <fog_fragment>`,`#ifdef USE_FOG
          {
            float dybde = vFogDepth;
            if (uVannPaa > 0.5 && vVerden.y > uVannY) {
              dybde *= clamp((uVannY - cameraPosition.y) / max(vVerden.y - cameraPosition.y, 0.001), 0.0, 1.0);
            }
            gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, smoothstep(fogNear, fogFar, dybde));
          }
          #endif`)},j.material.needsUpdate=!0}let H=4e3,fe=(e,t)=>{let n=e===`sol`?ve.sol:e===`mane`?ve.mane:ve.planetSkive?.(e);n&&(n.mesh.visible=!t,ve.settGlobeLegeme?.(t?e:null))},pe=new Map,U=null,W=null,me=0,he=0,ge=null,_e=null;try{let e=un(n.widthM/2,n.heightM/2,n);Number.isFinite(e?.lat)&&Number.isFinite(e?.lon)&&(ge=e.lat,_e=e.lon)}catch{}let ve=Ds({lat:ge,lon:_e,dato:new Date,pikselForhold:h.getPixelRatio(),tvingHimmel:l}),be=Pl({radius:24e3});ve.group.add(be.group),g.add(ve.group);let G=null,xe=!1,Se=()=>D&&E?E:C;async function Ce(){if(A)return;let e=Se();if(!Uo(e)){e.needsUpdate=!0,j.material.needsUpdate=!0;return}console.warn(`[3D] Terrengteksturen var tømt — bygger den på nytt`);let n=r?.({dark:D});if(n)try{let r=await Yo(n,D?t:S,{renderer:h,sizePx:b,night:D});if(A){r.dispose();return}Ve.track(r);let i=e;D&&E?E=r:C=r,j.material.map=Se(),j.material.needsUpdate=!0,i.dispose()}catch{let e=Qo(t);Ve.track(e),D&&E?E=e:C=e,j.material.map=Se(),j.material.needsUpdate=!0}}let K=1,we=0,q=!1;function Te(){let e=q&&!D&&!ke;N.group.visible=e,te.uniforms.uSkyggeStyrke.value=e?F:0}let Ee=null;function De(){be.setPreg(D?Ee:null)}let Oe=g.fog.near,J=g.fog.far,ke=null,Y=null,X=!1,Z=typeof matchMedia==`function`&&matchMedia(`(prefers-reduced-motion: reduce)`).matches,Ae=3,je=0,Me=new O(ts),Ne=null,Pe=0;function Fe(){if(!L)return;let{azimut:e,hoyde:t}=Ne??on;L.settSol(e,t),ue.solFlyttet(),L.uniforms.uSkydekke.value=Ne?0:Pe;let[n,r,i]=rn(e,Math.max(t,4));N.solRetning.set(n,r,i),te.uniforms.uSolRetning.value.copy(N.solRetning),D||(M.settDag({...L.farger,sol:Ne?rn(e,t):null,glod:L.uniforms.uSolFarge.value.toArray().map(e=>Math.min(1,e))}),Ie(),!ke&&je<=0&&(g.fog.color.copy(Me),g.background.copy(Me)))}function Ie(){D?Me.set(is):L?Me.setRGB(...L.farger.horisont,`srgb`):Me.set(ts)}let Le=new O(`#e8f1ff`);function Re(e){if(!X||Z||ke)return;if(je>0){je-=e,je<=0&&(g.fog.color.copy(Me),g.background.copy(Me),P.slukk());return}if(Ae-=e,Ae>0)return;Ae=3+Math.random()*6,je=.3,g.fog.color.copy(Le),g.background.copy(Le);let t=N.glimt();P.blink(t?t.x:(Math.random()-.5)*n.widthM*1.1,t?t.z:(Math.random()-.5)*n.heightM*1.1,t?t.y-120:void 0,Math.random()*Math.PI*2)}function ze(){X=!1,je=0,P.slukk(),Ie(),g.fog.color.copy(Me),g.background.copy(Me)}let Be=Vl({start:m,sett:e=>h.setPixelRatio(e)}),Ve=Ll({renderer:h,camera:_,container:e,onResize(e,t){G?.setResolution(e,t),ve.setResolution(e,t),s.onResize?.(e,t)},onFrame(e,t,n){n&&Be.bilde(n),s.onFrame?.(e,t)},onContextLost:()=>s.onContextLost?.(),onDead:()=>s.onDead?.(),onContextRestored:()=>{Ce()},onVisible:()=>{Ce()}});async function He(){if(!(A||b>=y))try{d(`Skjerper kartbildet …`);let e=Jo(w??await qo(r({dark:!1}),{sizePx:y}),S,{renderer:h,sizePx:y});if(A){e.dispose();return}Ve.track(e);let t=C;C=e,b=y,D||(j.material.map=C,j.material.needsUpdate=!0),t.dispose()}catch{}finally{w?.dispose(),w=null,d(null)}}if(b<y){let e=()=>{He()};typeof requestIdleCallback==`function`?requestIdleCallback(e,{timeout:2500}):setTimeout(e,600)}for(let e of[C,j.geometry,j.material,M.geometry,M.material,N,ee,P,ve])Ve.track(e);L&&(Ve.track(L),Ve.track(ie),Ve.track(R),Ve.track(ae),Ve.track(z),Ve.track(ue),Fe());async function Ue({hus:e=[],husUnder:t=[],tak:n=null,onHus:i=null,voks:a=!0}={}){if(!L||A)return;let o=await Rs(r({dark:!1}),{px:(navigator.deviceMemory??4)>=6?1024:768});if(A||(L.settMaske(o),L.uniforms.uVannStyrke.value=1,await new Promise(e=>{setTimeout(e,0)}),A))return;let s={dem:j.dem,coords:v,uniforms:L.uniforms},c=hc({maske:o,...s});ie.leggTil(c),ue.leggTil(c);let l=null;async function u(n,r){let a=await wc({flater:e,tak:n,...r,...s});if(A){a?.dispose();return}if(ue.fjern(l),ie.fjern(l),l=a,ie.leggTil(l),ue.leggTil(l),i?.({hus:l?.antall??0,maalte:l?.maalte??0}),!t.length)return;let o=await wc({flater:t,tak:n,...s});A?o?.dispose():(ue.fjern(B),z.fjern(B),B=o,z.leggTil(o),z.group.visible&&ue.leggTil(o))}let d=await Promise.race([n,new Promise(e=>{setTimeout(e,Yl)})]);if(A)return;await u(d);let f=d?null:await n;f?.size&&!A&&await u(f,{voks:a})}async function We(e){if(!L||A)return 0;let t=++le,{deler:n,trykk:r,antall:i}=await qc({bruer:e,dem:j.dem,coords:v,uniforms:L.uniforms});if(A||t!==le){for(let e of n)e.dispose();return null}for(let e of V)ue.fjern(e),R.fjern(e);V=n,ce=r;for(let e of n)R.leggTil(e),R.group.visible&&ue.leggTil(e);return i}async function Ge(e){if(!L||A||!e.length)return 0;let t=await El({landemerker:e,dem:j.dem,meta:n,coords:v,uniforms:L.uniforms});if(A){for(let e of t)e.dispose();return 0}se=t;for(let e of t)ae.leggTil(e),e.skygge&&ae.group.visible&&ue.leggTil(e);return e.length}function Ke(){let e=ie.group.visible&&!ae.group.visible;z.group.visible!==e&&(z.group.visible=e,e?ue.leggTil(B):ue.fjern(B))}d(null);let qe=new u;function Je(t,n,r){qe.set(t,n,r).project(_);let i=e.clientWidth,a=e.clientHeight;return{x:(qe.x+1)/2*i,y:(1-qe.y)/2*a,behind:qe.z>1}}return{renderer:h,scene:g,camera:_,coords:v,terrain:j,loop:Ve,track:e=>Ve.track(e),start:()=>Ve.start(),resize:()=>Ve.resize(),byggModell:Ue,settBruer:We,setBruerVisible(e){if(R&&R.group.visible!==!!e){R.group.visible=!!e;for(let t of V)e?ue.leggTil(t):ue.fjern(t)}},settLandemerker:Ge,setLandemerkerVisible(e){if(ae&&ae.group.visible!==!!e){ae.group.visible=!!e;for(let t of se.filter(e=>e.skygge))e?ue.leggTil(t):ue.fjern(t);Ke()}},get bruTrykk(){return R?.group.visible?ce:[]},settVekst(e){L&&(L.uniforms.uVekst.value=e)},setModellVisible(e){ie&&(ie.group.visible=!!e,Ke(),L.uniforms.uModellPaa.value=+!!e)},get modellSkygge(){return ue?.tegnet??``},get levende(){return x},settSoltid(e){return Ne=!L||!e||ge===null?null:Vt({lat:ge,lon:_e,dato:e,nordavvik:dn(n)}),Fe(),Ne},settFjellRundt(e){L&&!A&&(L.settFjellRundt(e),Ne&&Fe())},get reis(){return ne},settReis(e){ne=e;let t=Math.max(.002,e);j.mesh.scale.y=t,ie&&(ie.group.scale.y=t),R&&(R.group.scale.y=t),ae&&(ae.group.scale.y=t),z&&(z.group.scale.y=t),L&&(L.uniforms.uReis.value=Math.min(1,e))},render(){_.layers.set(0),ie?.oppdater(_),R?.oppdater(_),ae?.oppdater(_),z?.oppdater(_),ie?.group.visible&&!D&&L.uniforms.uVekst.value>.001&&ue.oppdater(),h.render(g,_),U?.group.visible&&(h.autoClear=!1,h.clearDepth(),_.layers.set(1),h.render(g,_),h.autoClear=!0,_.layers.set(0))},updateAmbient(e,t=null){if(L&&!Z&&t!==null&&(L.uniforms.uTid.value=t%3600),M.mesh.position.copy(_.position),ve.group.position.copy(_.position),U?.group.visible&&W&&(U.group.position.set(_.position.x+W[0],_.position.y+W[1],_.position.z+W[2]),U.vendMot(_.position),me!==he)){let t=1-Math.exp(-e/.18);me+=(he-me)*t,Math.abs(he-me)<.004&&(me=he),U.settSkala(me),me===0&&(U.setVisible(!1),fe(U.legeme,!1))}ve.update(_,t),be.update(t),N.group.visible&&(N.update(e,_),te.oppdater(N.skyer,900,N.solRetning)),ee.update(e,K,we),Re(e)},project:Je,async setContoursVisible(t){if(xe=!!t,L)L.uniforms.uKurver.value=+!!xe;else{if(xe&&!G){let{buildContourLines:t}=await fn(async()=>{let{buildContourLines:e}=await import(`./contourLines-DengcQ4E.js`);return{buildContourLines:e}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22]));G=t(j.dem,v,{intervalM:re}),G.setResolution(e.clientWidth,e.clientHeight),Ve.track(G),g.add(G.group)}G&&(G.group.visible=xe)}},get contoursVisible(){return xe},get erNatt(){return D},async setNightMode(e){if(D=!!e,Be.settModus(D?`natt`:`dag`),D&&!E)try{E=await Yo(r({dark:!0}),t,{renderer:h,sizePx:y,night:!0}),Ve.track(E)}catch{}let n=Se();j.material.map!==n&&(j.material.map=n,j.material.needsUpdate=!0),M.setNight(D),ve.setNight(D),!D&&U&&(he=0,me=0,U.settSkala(.001),U.setVisible(!1),fe(U.legeme,!1)),Te(),De(),Ie(),L&&(L.uniforms.uNatt.value=+!!D,L.uniforms.uLysPaa.value=D||T?0:1,D||Fe()),je=0,g.fog.color.copy(Me),g.background.copy(Me)},setVaer(e){q=!!e,N.setVaer(e);let t=e?.siktFaktor??1;ke?(Y.near=Oe*t,Y.far=J*t):(g.fog.near=Oe*t,g.fog.far=J*t);let n=e?.dekning??.55;Pe=e?n*.45:0,L&&(L.uniforms.uSkydekke.value=Ne?0:Pe),F=.3*(1-n*.6)*(t<.3?.15:1),Te(),ee.setNedbor(e?.nedbor??null,e?.nedborTetthet??0),ke&&(Y.nedbor=ee.group.visible,ee.group.visible=!1),K=e?.driftX??1,we=e?.driftZ??0,Ie(),e?.torden?X=!0:ze()},setUnderVann(e){e?(ke||(Y={near:g.fog.near,far:g.fog.far,nedbor:ee.group.visible},ee.group.visible=!1,je=0,P.slukk()),ke=e,de.uVannPaa.value=1,de.uVannY.value=e.flateY??0,ve.group.visible=!1,g.fog.color.setHex(e.farge),g.background.setHex(e.farge),g.fog.near=e.near,g.fog.far=e.far,M.mesh.visible=!1,Te()):ke&&(ke=null,de.uVannPaa.value=0,ve.group.visible=D,g.fog.near=Y.near,g.fog.far=Y.far,ee.group.visible=Y.nedbor,Y=null,g.fog.color.copy(Me),g.background.copy(Me),M.mesh.visible=!0,Te())},setNordlys(e){Ee=e??null,De()},get nordlysStyrke(){return be.styrke},get nordlysGardiner(){return be.antallSynlige},get nightOn(){return D},settValgtFormasjon(e){ve.settValgt(e)},startValgRipple(e){return ve.startValgRipple(e)},stoppValgRipple(){ve.stoppValgRipple()},settTvingHimmel(e){ve.settTvingHimmel(e)},get tvingHimmel(){return ve.tvingHimmel},aapneGlobe(e){return!e||!Number.isFinite(e.azimut)||!I(e.legeme)?!1:(U&&U.legeme!==e.legeme&&(U.setVisible(!1),U.settSkala(.001)),U=pe.get(e.legeme)??null,U||(U=Jl({legeme:e.legeme,radius:H*Math.tan(17*Math.PI/180),teksturUrl:f[e.legeme].tekstur?`/lende/data/${f[e.legeme].tekstur}`:null}),U.settRenderLag(1),g.add(U.group),Ve.track(U),pe.set(e.legeme,U)),W=Rt(e.azimut,e.hoyde,H),U.settFase(e.faseVinkel??0,e.lyssideVinkel??0),U.settRull(-(e.parallaktisk??0)),U.settRotasjon(0,0),me=.05,he=1,U.settSkala(me),U.setVisible(!0),fe(e.legeme,!0),!0)},lukkGlobe(){he=0},get globeAapen(){return!!U?.group.visible&&he>0},dreiGlobe(t,n){if(!U?.group.visible)return;let r=e.clientHeight||1,i=2*Math.PI/r,a=U.rotasjon;U.settRotasjon(a.lengde+t*i,a.bredde+n*i)},globeTrekkPaaSkjerm(){if(!U?.group.visible||me<.6)return[];let e=[];for(let t of U.synligeTrekk()){let n=Je(t.verden[0],t.verden[1],t.verden[2]);n.behind||e.push({navn:t.navn,norsk:t.norsk,merk:t.merk,type:t.type,x:n.x,y:n.y})}return e},get globeHarTekstur(){return!!U?.harTekstur},get globeLegeme(){return U?.group.visible&&he>0?U.legeme:null},get globeNavn(){return U?.navn??null},get synligePlaneter(){return ve.synligePlaneter},revalidateTexture:Ce,dispose(){A=!0,w?.dispose(),w=null,Ve.dispose()}}}var Ql=1e3,$l=5,eu=Ql/$l,tu=4,nu=2.5,ru=400,iu=12,au=150,ou={url:`https://wcs.geonorge.no/skwms1/wcs.hoyde-dom-nhm-25832`,coverage:`NHM_DOM_25832`,bboxCrs:`EPSG:25832`},su=(e,t)=>`${e}:${t}`;function cu(e,{minE:t,minN:n,heightM:r},i=64){let a=new Map;for(let i of e)for(let[e,o]of i){let i=su(Math.floor((t+e)/Ql),Math.floor((n+r-o)/Ql));a.set(i,(a.get(i)??0)+1)}return[...a].sort((e,t)=>t[1]-e[1]).slice(0,i).map(([e])=>e.split(`:`).map(Number))}async function lu(e,t,n){let r=`dom5:${su(e,t)}`,i=await mn(r);if(i)return i;let a=e*Ql,o=t*Ql,{data:s}=await _n({minE:a,minN:o,maxE:a+Ql,maxN:o+Ql},$l,ou,{signal:n}),c=Uint16Array.from(s,e=>e>-100?Math.max(1,Math.round(e*10)):0);return pn(r,c,hn.husHoyder),c}function uu(e,t,n){let r=!1;for(let i=0,a=e.length-1;i<e.length;a=i++){let[o,s]=e[i],[c,l]=e[a];s>n!=l>n&&t<(c-o)*(n-s)/(l-s)+o&&(r=!r)}return r}function du(e){let t=[...e].sort((e,t)=>e[0]-t[0]||e[1]-t[1]),n=e=>{let t=[];for(let n of e){for(;t.length>1;){let[e,r]=t.slice(-2);if((r[0]-e[0])*(n[1]-e[1])-(r[1]-e[1])*(n[0]-e[0])>0)break;t.pop()}t.push(n)}return t.slice(0,-1)};return[...n(t),...n(t.reverse())]}function fu(e){let t=new Map(e.map(e=>[su(e.k,e.r),e])),n=[];for(let r of e){if(!t.delete(su(r.k,r.r)))continue;let e=[r];for(let n of e)for(let[r,i]of[[n.k+1,n.r],[n.k-1,n.r],[n.k,n.r+1],[n.k,n.r-1]]){let n=t.get(su(r,i));n&&(t.delete(su(r,i)),e.push(n))}n.push(e)}return n}var pu=(e,t)=>e[Math.min(e.length-1,Math.floor(e.length*t))];function mu(e,t){let n=1/0,r=1/0,i=-1/0,a=-1/0;for(let[t,o]of e)n=Math.min(n,t),i=Math.max(i,t),r=Math.min(r,o),a=Math.max(a,o);let o=Math.max(nu,Math.sqrt((i-n)*(a-r)/ru)),s=[];for(let c=0;r+(c+.5)*o<a;c++)for(let a=0;n+(a+.5)*o<i;a++){let i=n+(a+.5)*o,l=r+(c+.5)*o;if(!uu(e,i,l))continue;let u=t(i,l);Number.isFinite(u)&&s.push({h:u,x:i,y:l,k:a,r:c})}if(!s.length)return null;let c=s.map(e=>e.h).sort((e,t)=>e-t),l=pu(c,.5),u=fu(s.filter(e=>e.h>l+iu)).filter(e=>e.length*o*o>=au).map(e=>{let t=o/2,n=du(e.flatMap(({x:e,y:n})=>[[e-t,n-t],[e+t,n-t],[e+t,n+t],[e-t,n+t]])),r=gn(n);return{ring:e.length*o*o>r.bredde*r.lengde*.65?r.hjorner:n,topp:pu(e.map(e=>e.h).sort((e,t)=>e-t),.7)}});return{topp:u.length?l:pu(c,.6),tarn:u}}async function hu(e,t,{signal:n}={}){let{minE:r,minN:i,heightM:a}=t,o=new Map;if(![r,i,a].every(Number.isFinite))return o;let s=cu(e,t),c=new Map,l=null;if(await Promise.all(Array.from({length:tu},async()=>{for(;s.length&&!n?.aborted;){let[e,t]=s.shift();try{c.set(su(e,t),await lu(e,t,n))}catch(e){l=e}}})),n?.aborted||(l&&console.warn(`[hushøyder] Noen ruter uteble:`,l?.message??l),!c.size))return o;let u=(e,t)=>{let n=r+e,o=i+a-t,s=Math.floor(n/Ql),l=Math.floor(o/Ql),u=c.get(su(s,l))?.[(199-Math.floor((o-l*Ql)/$l))*eu+Math.floor((n-s*Ql)/$l)];return u?u/10:NaN},d=performance.now();for(let t of e){let e=mu(t,u);if(e&&o.set(t,e),performance.now()-d>8){if(await new Promise(e=>{setTimeout(e,0)}),n?.aborted)return o;d=performance.now()}}return o}var gu=new Set([`505`,`506`,`507`]),_u=14038815,vu=9067038,yu=25;function bu(e,t,n,{liftM:r=4}={}){let i=new K,a=[],o=[],s=(e,i)=>{let a=Nt(t,e,i);return Number.isFinite(a)?n.toWorld(e,i,a+r):null},c=(e,t,n,r,i)=>{let a=Math.hypot(r-t,i-n),o=Math.max(1,Math.ceil(a/yu)),c=s(t,n);for(let a=1;a<=o;a++){let l=a/o,u=s(t+(r-t)*l,n+(i-n)*l);c&&u&&e.push(c[0],c[1],c[2],u[0],u[1],u[2]),c=u}},l=t=>{let n=[];for(let r of e??[]){if(gu.has(r.isomCode)!==t)continue;let e=r.coordinates;for(let t=0;t+1<e.length;t++)c(n,e[t][0],e[t][1],e[t+1][0],e[t+1][1])}if(!n.length)return;let r=new $a;So(r,n);let s=new eo({color:t?_u:vu,linewidth:t?2.6:3.4,transparent:!0,opacity:t?.95:.8,depthTest:!0});a.push(r),o.push(s);let l=new bo(r,s);l.frustumCulled=!1,i.add(l)};return l(!1),l(!0),{group:i,geometries:a,materials:o,get isEmpty(){return a.length===0},setVisible(e){i.visible=!!e},setResolution(e,t){for(let n of o)n.resolution.set(e,t)},dispose(){for(let e of a)e.dispose();for(let e of o)e.dispose()}}}var xu=2.2,Su=5,Cu=1200,wu=.12,Tu=60.4,Eu=1e6;function Du(e,t,n,r,i=0){let a=Nt(e,n,r);return t.toWorld(n,r,(Number.isFinite(a)?a:0)+i)}function Ou(e){return Math.min(Su,Math.max(1,e/Cu))}function ku(e,t,n,r){if(![t,n,r].every(Number.isFinite))return 0;let i=Ou(Math.hypot(e.x-t,e.y-n,e.z-r)),a=e.y-n,o=(e.x-t)**2+(e.z-r)**2,s=wu*wu,c=81-s*Tu*Tu,l=2*s*Tu*a,u=(-l+Math.sqrt(l*l+4*c*s*(a*a+o)))/(2*c),d=Math.min(i,u);return Number.isFinite(d)?d:0}function Au(e,t,n,{stemColor:r=16777215}={}){let i=e.length,a=new gt(xu,xu,55,8),o=new ut(9,12,10),s=new ce({color:r}),c=new ce({vertexColors:!1}),l=new Tt(a,s,Math.max(1,i)),d=new Tt(o,c,Math.max(1,i));l.frustumCulled=!1,d.frustumCulled=!1,l.instanceMatrix.setUsage(qe),d.instanceMatrix.setUsage(qe);let f=new Float32Array(i*3),p=new j,m=new O,h=new Set;for(let r=0;r<i;r++){let i=e[r],[a,o,s]=Number.isFinite(i.moh)?n.toWorld(i.x,i.y,i.moh):Du(t,n,i.x,i.y);[a,o,s].every(e=>Number.isFinite(e)&&Math.abs(e)<=Eu)?(f[r*3]=a,f[r*3+1]=o,f[r*3+2]=s):h.add(r)}let g=new u,_=new u(NaN,NaN,NaN),v=!0,y=new Int32Array(i).fill(-1),b=new Float32Array(i*3),x=0,S=!0,C=t=>{let n=0;for(let e=0;e<i;e++){if(h.has(e))continue;let r=f[e*3],i=f[e*3+1],a=f[e*3+2],o=t(e,r,i,a);o>0&&(p.position.set(r,i+55/2*o,a),p.scale.setScalar(o),p.rotation.set(0,0,0),p.updateMatrix(),l.setMatrixAt(n,p.matrix),p.position.set(r,i+Tu*o,a),p.updateMatrix(),d.setMatrixAt(n,p.matrix),b[n*3]=p.position.x,b[n*3+1]=p.position.y,b[n*3+2]=p.position.z,y[n]!==e&&(y[n]=e,S=!0),n++)}if(x=n,l.count=n,d.count=n,l.instanceMatrix.needsUpdate=!0,d.instanceMatrix.needsUpdate=!0,l.boundingSphere=null,d.boundingSphere=null,l.boundingBox=null,d.boundingBox=null,S){for(let t=0;t<n;t++)m.set(e[y[t]].color),d.setColorAt(t,m);d.instanceColor&&(d.instanceColor.needsUpdate=!0),S=!1}};C(e=>+!h.has(e));let w=null;return{stems:l,heads:d,geometries:[a,o],materials:[s,c],get count(){return i},get invalidIndices(){return h},isUgyldig(e){return h.has(e)},basePosition(e){return[f[e*3],f[e*3+1],f[e*3+2]]},setVisibleSet(e){w=e,v=!0},isVisible(e){return!w||w.has(e)},update(t){g.copy(t.position),!v&&g.distanceToSquared(_)<.0625||(v=!1,_.copy(g),C((t,n,r,i)=>{if(w&&!w.has(t))return 0;let a=ku(g,n,r,i);return e[t].krymp?a*Math.min(1,Math.max(.12,Math.hypot(g.x-n,g.y-r,g.z-i)/300)):a}))},naermesteISkjerm(e,t,n,r){let i=null,a=r;for(let r=0;r<x;r++){let o=e(b[r*3],b[r*3+1],b[r*3+2]);if(!o||o.behind)continue;let s=Math.hypot(o.x-t,o.y-n);s<a&&(a=s,i=y[r])}return i!=null&&i>=0?i:null},raycast(e){let t=e.intersectObjects([d,l],!1);for(let e of t){if(e.instanceId==null||e.instanceId>=x)continue;let t=y[e.instanceId];if(t>=0)return t}return null},dispose(){a.dispose(),o.dispose(),s.dispose(),c.dispose(),l.dispose(),d.dispose()}}}var ju=220,Mu=120,Nu=5,Pu=.15,Fu=11,Iu=14;function Lu({scene:e,dem:t,coords:n,project:r,maxVisible:i=Mu}){let a=new K;e.add(a);let o=[],s=null,c=null,l=!0,d=new Set,f=0,p=new u,m=!1,h=()=>{s&&=(a.remove(s.stems),a.remove(s.heads),s.dispose(),null)},g=()=>o.map((e,t)=>({f:e,i:t})).filter(({f:e,i:t})=>!s?.isUgyldig(t)&&(!c||c.has(An(e.kind)))),_=()=>{if(!s)return;let e=[];for(let{f:t,i:n}of g()){let[i,a,o]=s.basePosition(n),c=m?Math.hypot(p.x-i,p.y-a,p.z-o):0,l=r(i,a+60.4*(m?ku(p,i,a,o):1),o);if(l.behind)continue;let u=r(i,a,o),d=Math.max(Iu,Math.abs(u.y-l.y)/2),f=Sn(t.kind,t.categories);e.push({id:String(n),score:(f?.priority??3)*10+1/(1+c/1e3),sx:(u.x+l.x)/2,sy:(u.y+l.y)/2,halfW:Math.max(Fu,d*2*Pu),halfH:d,group:(f?.priority??0)>=5?`priority`:`quota`})}let t=Xt(e,{cellPx:150,K:3,pad:Nu,prevShown:d,maxVisible:i});d=t,s.setVisibleSet(new Set([...t].map(Number)))},v=e=>{if(e==null||!o[e])return null;let t=o[e];return{feature:t,world:s.basePosition(e),radiusM:t.areaM2?Math.sqrt(t.areaM2/Math.PI):60}};return{group:a,get visible(){return l},get count(){return o.length},get visibleIndices(){return new Set([...d].map(Number))},setFeatures(e){if(h(),o=e??[],o.length&&(s=Au(o.map(e=>({x:e.x,y:e.y,color:vn(e),...e.detail?.bru?.linje?{moh:e.ele,krymp:!0}:null})),t,n),a.add(s.stems),a.add(s.heads),s.invalidIndices.size)){let e=[...s.invalidIndices].slice(0,5).map(e=>`${o[e]?.kind??`?`}:${o[e]?.name??`?`}`);console.warn(`[3D] ${s.invalidIndices.size} nål(er) hadde ubrukelig posisjon og er utelatt: ${e.join(`, `)}`)}d=new Set,a.visible=l,_()},setVisible(e){l=!!e,a.visible=l},setGroups(e){c=e,d=new Set,_()},update(e){p.copy(e.position),m=!0,s&&l&&s.update(e)},maybeDeclutter(e){s&&l&&(e-f<=ju||(f=e,_()))},raycast(e){return!s||!l?null:v(s.raycast(e))},naermesteISkjerm(e,t,n,r){return!s||!l?null:v(s.naermesteISkjerm(e,t,n,r))},dispose(){h(),e.remove(a)}}}function Ru(e,t,{now:n=()=>performance.now(),slopPx:r=12,maxMs:i=600}={}){let a=null,o=e=>{a={x:e.clientX,y:e.clientY,t:n()}},s=e=>{let o=a;a=null,o&&(Math.hypot(e.clientX-o.x,e.clientY-o.y)>r||n()-o.t>i||t(e))};return e.addEventListener(`pointerdown`,o),e.addEventListener(`pointerup`,s),{dispose(){e.removeEventListener(`pointerdown`,o),e.removeEventListener(`pointerup`,s)}}}function zu(e,t,n,{stepM:r=5,offsetM:i=3,maxPoints:a=2500}={}){let o=Vu(e,r,a),s=o.length,c=new Float32Array(s),l=0;for(let e=0;e<s;e++){let n=t?Nt(t,o[e][0],o[e][1]):NaN;l=Number.isFinite(n)?n:l,c[e]=l}let u=0;for(;u<s&&c[u]===0&&t;){let e=Nt(t,o[u][0],o[u][1]);if(Number.isFinite(e))break;u++}for(let e=0;e<u&&u<s;e++)c[e]=c[u];let d=Hu(c),f=new Float32Array(s*3),p=new Float32Array(s),m=0;for(let e=0;e<s;e++){let[t,r]=o[e],[a,s,c]=n.toWorld(t,r,d[e]+i);f[e*3]=a,f[e*3+1]=s,f[e*3+2]=c,e>0&&(m+=Math.hypot(t-o[e-1][0],r-o[e-1][1])),p[e]=m}return{points3:f,cumM:p,totalM:m}}function Bu(e,t,{offsetM:n=3}={}){let r=[],i=e.cumM.length;for(let a=0;a<i;a++)r.push({distM:e.cumM[a],elev:t.worldYToElev(e.points3[a*3+1])-n});return r}function Vu(e,t,n){if(!e||e.length<2)return(e??[]).map(e=>[e[0],e[1]]);let r=0;for(let t=1;t<e.length;t++)r+=Math.hypot(e[t][0]-e[t-1][0],e[t][1]-e[t-1][1]);let i=Math.max(t,r/Math.max(2,n-1)),a=[[e[0][0],e[0][1]]];for(let t=1;t<e.length;t++){let[n,r]=e[t-1],[o,s]=e[t],c=Math.hypot(o-n,s-r),l=Math.max(1,Math.ceil(c/i));for(let e=1;e<=l;e++)a.push([n+(o-n)*e/l,r+(s-r)*e/l])}return a}function Hu(e){let t=e.length;if(t<3)return e;let n=new Float32Array(t);n[0]=e[0],n[t-1]=e[t-1];for(let r=1;r<t-1;r++)n[r]=(e[r-1]+e[r]+e[r+1])/3;return n}function Uu({points3:e,cumM:t,totalM:n}){let r=t.length,i=(i,a=[0,0,0])=>{if(r===0)return a;let o=Math.max(0,Math.min(n,i)),s=0,c=r-1;for(;s<c;){let e=s+c>>1;t[e]<o?s=e+1:c=e}let l=Math.max(1,s),u=l-1,d=t[l]-t[u]||1,f=(o-t[u])/d;for(let t=0;t<3;t++)a[t]=e[u*3+t]+(e[l*3+t]-e[u*3+t])*f;return a};return{at:i,tangentAt:(e,t=[0,0,0])=>{let r=Math.max(1,n/500),a=i(Math.max(0,e-r)),o=i(Math.min(n,e+r),t),s=o[0]-a[0],c=o[1]-a[1],l=o[2]-a[2],u=Math.hypot(s,c,l)||1;return t[0]=s/u,t[1]=c/u,t[2]=l/u,t},totalM:n}}var Wu=new O(`#dc2626`),Gu=new O(`#f8b4b4`);function Ku(e,{radiusM:t=5}={}){let n=[];for(let t=0;t<e.points3.length/3;t++)n.push(new u(e.points3[t*3],e.points3[t*3+1],e.points3[t*3+2]));let r=new A(n,!1,`centripetal`),i=Math.min(2200,Math.max(16,n.length-1)),a=new _t(r,i,t,6,!1),o=a.attributes.position.count,s=new Float32Array(o);for(let t=0;t<=i;t++){let n=t/i*e.totalM;for(let e=0;e<7;e++){let r=t*7+e;r<o&&(s[r]=n)}}a.setAttribute(`aAlongM`,new U(s,1));let c={uProgressM:{value:0}},l=new ce({color:16777215});l.onBeforeCompile=e=>{e.uniforms.uProgressM=c.uProgressM,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float aAlongM;
varying float vAlongM;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vAlongM = aAlongM;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uProgressM;
varying float vAlongM;
const vec3 doneColor = vec3(${Wu.r.toFixed(4)}, ${Wu.g.toFixed(4)}, ${Wu.b.toFixed(4)});
const vec3 remainColor = vec3(${Gu.r.toFixed(4)}, ${Gu.g.toFixed(4)}, ${Gu.b.toFixed(4)});`).replace(`#include <color_fragment>`,`#include <color_fragment>
diffuseColor.rgb = mix(doneColor, remainColor, step(uProgressM, vAlongM));
// Glødende front rundt nåværende posisjon.
float glow = 1.0 - smoothstep(0.0, 30.0, abs(vAlongM - uProgressM));
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 1.0, 1.0), glow * 0.55);`)};let d=new P(a,l);return d.frustumCulled=!1,{mesh:d,geometry:a,material:l,setProgress(e){c.uProgressM.value=e}}}function qu({radiusM:e=9}={}){let t=new ut(e,16,12),n=new ce({color:14427686}),r=new P(t,n),i=new b(e*1.6,e*2.2,32),a=new ce({color:14427686,transparent:!0,opacity:.5,side:2}),o=new P(i,a);return o.rotation.x=-Math.PI/2,{sphere:r,ring:o,geometries:[t,i],materials:[n,a],setPosition(e,t,n){r.position.set(e,t,n),o.position.set(e,t-6,n)},pulse(e){let t=1+.15*Math.sin(e*3);o.scale.setScalar(t),a.opacity=.35+.2*Math.sin(e*3)}}}function Ju(e){return Number.isFinite(e)?e<3e3?64:e<=12e3?128:256:128}function Yu({totalM:e,estWalkMinutes:t=null,cumAscent:n=null,speedKmh:r=4.5,timeScale:i=128}={}){let a=0,o=!1,s=1,c=0,l=!1,u=e=>{if(!n||!n.dM.length)return 0;let{dM:t,aM:r}=n,i=0,a=t.length-1;if(e<=t[0])return r[0];if(e>=t[a])return r[a];for(;i<a;){let n=i+a>>1;t[n]<e?i=n+1:a=n}let o=i-1,s=t[i]-t[o]||1,c=(e-t[o])/s;return r[o]+(r[i]-r[o])*c},d=n?.aM.length?n.aM[n.aM.length-1]:0;return{play(){l||(o=!0)},pause(){o=!1},restart(){a=0,c=0,l=!1,o=!0},seek(t){a=Math.max(0,Math.min(e,t)),l=a>=e,l&&(o=!1)},setSpeed(e){r=Math.max(.5,e)},setTimeScale(e){i=Math.max(.1,e)},setSpeedFactor(e){s=Math.max(0,Math.min(1,e))},tick(t){if(!o||l)return{alongM:a,finished:l};let n=Math.min(t,.1);return a+=r/3.6*i*n*s,c+=n*i*s,a>=e&&(a=e,l=!0,o=!1),{alongM:a,finished:l}},stats(){let n=Math.max(0,e-a),f=u(a),p=Math.max(0,d-f);return{alongM:a,totalM:e,remainingM:n,pctDone:e>0?a/e:0,ascentSoFarM:f,remainingClimbM:p,etaMin:t?t(n,p):null,virtualElapsedMin:c/60,playing:o,finished:l,speedKmh:r,timeScale:i,speedFactor:s}},get playing(){return o},get alongM(){return a},get finished(){return l}}}function Xu(e){let t=(e??[]).filter(e=>e.elev!=null&&Number.isFinite(e.elev));if(t.length<2)return null;let n=new Float32Array(t.length),r=new Float32Array(t.length),i=0;n[0]=t[0].distM;for(let e=1;e<t.length;e++){let a=t[e].elev-t[e-1].elev;a>0&&(i+=a),n[e]=t[e].distM,r[e]=i}return{dM:n,aM:r}}var Zu=.25,Qu=2e3;function $u(e=[],{onEnter:t=null,onExit:n=null}={}){let r=e.slice(),i=0,a=`CRUISE`,o=0,s=0,c=null,l=!0,u=e=>{i=r.findIndex(t=>t.alongM>e),i<0&&(i=r.length)},d=()=>{c&&n&&n(c),c=null,a=`RESUME`,s=Qu,i++};return{tick(e,n){if(!l||!r.length)return{speedFactor:1,state:a,active:c};let u=r[i]??null;if(a===`CRUISE`&&u&&e>=u.alongM-u.approachM&&(a=`APPROACH`),a===`APPROACH`){if(!u)return a=`CRUISE`,{speedFactor:1,state:a,active:c};if(e>=u.alongM)a=`HOLD`,o=u.holdMs,c=u,t&&t(u);else{let t=Math.max(0,Math.min(1,(u.alongM-e)/u.approachM));return{speedFactor:Zu+.75*(t*t*(3-2*t)),state:a,active:c}}}if(a===`HOLD`){if(o-=n,o<=0)d();else return{speedFactor:0,state:a,active:c}}if(a===`RESUME`){if(s-=n,s<=0)a=`CRUISE`;else return{speedFactor:Zu+.75*(1-s/Qu),state:a,active:c}}return{speedFactor:1,state:a,active:c}},skip(){a===`HOLD`&&d()},seek(e){a===`HOLD`&&c&&n&&n(c),c=null,a=`CRUISE`,u(e)},setEvents(e,t=0){r=(e??[]).slice(),u((a===`HOLD`||a===`APPROACH`)&&c?c.alongM:t)},setEnabled(e){l=!!e,!l&&a===`HOLD`&&d()},eventNear(e,t=150){let n=null,i=1/0;for(let a of r){let r=Math.abs(a.alongM-e);r<=t&&r<i&&(i=r,n=a)}return n},get state(){return a},get active(){return c},get pending(){return r.length-i}}}var ed=1483594,td=14427686,nd=16096779;function rd(){let e=document.createElement(`canvas`);e.width=128,e.height=128;let t=e.getContext(`2d`);t.fillStyle=`#1d4ed8`,id(t,8,8,112,112,26),t.fill(),t.strokeStyle=`#fff`,t.lineWidth=6,id(t,8,8,112,112,26),t.stroke(),t.fillStyle=`#fff`,t.font=`bold 84px system-ui, sans-serif`,t.textAlign=`center`,t.textBaseline=`middle`,t.fillText(`P`,64,70);let n=new y(e);return n.colorSpace=ye,n}function id(e,t,n,r,i,a){e.beginPath(),e.moveTo(t+a,n),e.arcTo(t+r,n,t+r,n+i,a),e.arcTo(t+r,n+i,t,n+i,a),e.arcTo(t,n+i,t,n,a),e.arcTo(t,n,t+r,n,a),e.closePath()}function ad(){let e=document.createElement(`canvas`);e.width=128,e.height=128;let t=e.getContext(`2d`);t.fillStyle=`#92400e`,id(t,8,8,112,112,26),t.fill(),t.strokeStyle=`#fff`,t.lineWidth=6,id(t,8,8,112,112,26),t.stroke(),t.strokeStyle=`#fff`,t.lineWidth=11,t.lineCap=`round`,t.beginPath(),t.moveTo(82,98),t.lineTo(82,58),t.arc(64,58,18,0,Math.PI,!0),t.lineTo(46,76),t.stroke(),t.fillStyle=`#fff`,t.beginPath(),t.moveTo(32,74),t.lineTo(60,74),t.lineTo(46,100),t.closePath(),t.fill();let n=new y(e);return n.colorSpace=ye,n}function od({route:e=null,sted:t=null,via:n=[],isLoop:r=!1,parkingSpots:i=[],pauseSpots:a=[]},o,s){let c=new K,l=new K;c.add(l);let u=[],d=[],f=[],p=[],m=new Map,h=(e,t,n,r)=>{let i=new K,a=new gt(xu,xu,55,8),l=new ce({color:16777215}),h=new P(a,l);h.position.y=55/2;let g=new ut(9,16,12),_=new ce({color:n}),v=new P(g,_);v.position.y=60.4,i.add(h),i.add(v);let[y,b,x]=Du(o,s,e,t);i.position.set(y,b,x),u.push(a,g),d.push(l,_),c.add(i),f.push(i);let S={...r,world:[y,b,x]};for(let e of[h,v])p.push(e),m.set(e,S)};if(t&&h(t.x,t.y,td,{kind:`sted`,name:t.navn||`Stedet du valgte`}),e){let t=e.coordinates,[n,i]=t[0];if(h(n,i,ed,{kind:`start`,name:r?`Start og mål`:`Start`}),!r){let[e,n]=t[t.length-1];h(e,n,td,{kind:`mål`,name:`Mål`})}}for(let e of n)h(e.svgX,e.svgY,nd,{kind:`via`,name:`Vendepunkt`});let g=(e,t,{sizeM:n,liftM:r,parent:i,kind:a,label:c})=>{if(!e.length)return;let l=t(),u=new nt({map:l,transparent:!0,depthWrite:!1});d.push(u),u.userData={tex:l};for(let t of e){let e=new Te(u);e.scale.set(n,n,1);let[l,d,f]=Du(o,s,t.x,t.y,r);e.position.set(l,d,f),i.add(e),p.push(e),m.set(e,{kind:a,name:t.name||c,world:Du(o,s,t.x,t.y)})}};return g(i,rd,{sizeM:46,liftM:40,parent:c,kind:`parkering`,label:`Parkering`}),g(a,ad,{sizeM:42,liftM:95,parent:l,kind:`rast`,label:`Rasteplass`}),{group:c,geometries:u,materials:d,hitMeshes:p,pick(e){for(let t of e.intersectObjects(p,!1)){if(t.object.parent&&t.object.parent.visible===!1)continue;let e=m.get(t.object);if(e)return e}return null},setPinsVisible(e){l.visible=!!e},update(e){for(let t of f){let n=ku(e.position,t.position.x,t.position.y,t.position.z);t.visible=n>0,n>0&&t.scale.setScalar(n)}},dispose(){for(let e of u)e.dispose();for(let e of d)e.userData?.tex?.dispose(),e.dispose()}}}function sd({color:e=16498468}={}){let t=new K,n=new b(24,34,40),r=new ce({color:e,transparent:!0,opacity:.7,side:2,depthWrite:!1}),i=new P(n,r);i.rotation.x=-Math.PI/2,t.add(i);let a=new be(14,220),o=new ce({color:e,transparent:!0,opacity:.35,blending:2,depthWrite:!1,side:2}),s=new P(a,o);return s.position.y=110,t.add(s),t.visible=!1,{group:t,geometries:[n,a],materials:[r,o],showAt(e,n,r){t.position.set(e,n+2,r),t.visible=!0},hide(){t.visible=!1},update(e,n){if(!t.visible)return;let a=1+.2*Math.sin(e*2.5);i.scale.setScalar(a),r.opacity=.5+.25*Math.sin(e*2.5);let o=n.position.x-t.position.x,c=n.position.z-t.position.z;s.rotation.y=Math.atan2(o,c)}}}var cd=959977,ld=3718648,ud=1.5,dd=15,fd=120,pd=3,md=2.6;function hd(e,t){let n=new K;n.visible=!1;let r=new K,i=new gt(xu,xu,55,8),a=new ce({color:16777215}),o=new P(i,a);o.position.y=55/2;let s=new ut(9,16,12),c=new ce({color:cd}),l=new P(s,c);l.position.y=60.4,r.add(o),r.add(l),n.add(r);let u=new b(.9,1,48),d=[];for(let e=0;e<pd;e++){let t=new ce({color:ld,transparent:!0,opacity:0,side:2,depthWrite:!1}),r=new P(u,t);r.rotation.x=-Math.PI/2,r.position.y=ud,n.add(r),d.push({mesh:r,mat:t,phase:e/pd})}for(let e of[n,r,o,l,...d.map(e=>e.mesh)])e.frustumCulled=!1;let f=30;return{group:n,hitMeshes:[l,o],get visible(){return n.visible},get position(){return n.position},setPosition(r){let i=r&&Number.isFinite(r.x)&&Number.isFinite(r.y)&&r.x>=0&&r.x<=t.widthM&&r.y>=0&&r.y<=t.heightM;if(n.visible=!!i,!i)return;let a=Nt(e,r.x,r.y),[o,s,c]=t.toWorld(r.x,r.y,Number.isFinite(a)?a:0);n.position.set(o,s,c),f=Math.min(fd,Math.max(dd,r.accuracyM??30))},update(e,t){if(!n.visible)return;for(let t of d){let n=(e/md+t.phase)%1,r=Math.max(.001,f*n);t.mesh.scale.set(r,r,1),t.mat.opacity=.5*(1-n)}let i=ku(t.position,n.position.x,n.position.y,n.position.z);r.visible=i>0,i>0&&r.scale.setScalar(i)},dispose(){i.dispose(),s.dispose(),u.dispose(),a.dispose(),c.dispose();for(let e of d)e.mat.dispose()}}}var gd=3e5,_d=30;function vd({windowMs:e=gd,minMoveM:t=_d}={}){let n=[],r=t=>{for(;n.length&&n[0].t<t-e;)n.shift()};return{push(e,t,i){Number.isFinite(e)&&Number.isFinite(t)&&Number.isFinite(i)&&(n.length&&i<=n[n.length-1].t||(n.push({x:e,y:t,t:i}),r(i)))},heading(e){if(r(e),n.length<2)return null;let i=n[0],a=n[n.length-1],o=a.x-i.x,s=a.y-i.y,c=Math.hypot(o,s);return c<t?null:[o/c,s/c]},reset(){n.length=0}}}function yd(e,t=3){if(!e||e.length<4)return!1;let[n,r]=e[0],[i,a]=e[e.length-1];return Math.hypot(n-i,r-a)<=t}function bd({cols:e,rows:t,transform:n},r){let i=n.pixelWidth,a=n.pixelHeight,o=new Uint8Array(e*t),s=[];for(let n=0;n<t;n++){let t=n*a;s.length=0;for(let e of r)for(let n=0,r=e.length;n<r;n++){let[i,a]=e[n],[o,c]=e[(n+1)%r];(a<=t&&t<c||c<=t&&t<a)&&s.push(i+(t-a)/(c-a)*(o-i))}if(!(s.length<2)){s.sort((e,t)=>e-t);for(let t=0;t+1<s.length;t+=2){let r=Math.max(0,Math.ceil(s[t]/i)),a=Math.min(e-1,Math.floor(s[t+1]/i));for(let t=r;t<=a;t++)o[n*e+t]=1}}}return o}function xd(e){if(!e.length)return null;let t=Float64Array.from(e).sort();return t[t.length>>1]}function Sd(e,t,{maksIter:n=4e3,toleranse:r=.005}={}){let{cols:i,rows:a,transform:o,data:s,noData:c}=e,l=o.pixelWidth,u=o.pixelHeight;if(!t?.omriss?.length)return null;let d=bd(e,t.omriss),f=t.kurver.filter(e=>e.type===2&&yd(e.punkter)).map(e=>e.punkter);if(f.length){let t=bd(e,f);for(let e=0;e<d.length;e++)t[e]&&(d[e]=0)}let p=0,m=i,h=-1,g=a,_=-1;for(let e=0;e<a;e++)for(let t=0;t<i;t++)d[e*i+t]&&(p++,t<m&&(m=t),t>h&&(h=t),e<g&&(g=e),e>_&&(_=e));if(!p)return null;let v=[],y=[];for(let e=Math.max(0,g-1);e<=Math.min(a-1,_+1);e++)for(let t=Math.max(0,m-1);t<=Math.min(i-1,h+1);t++){let n=e*i+t,r=s[n];r!==c&&Number.isFinite(r)&&(d[n]?v.push(r):(t>0&&d[n-1]||t<i-1&&d[n+1]||e>0&&d[n-i]||e<a-1&&d[n+i])&&y.push(r))}let b=v.length>=p/2?xd(v):xd(y)??xd(v)??0,x=new Float32Array(i*a).fill(NaN),S=new Uint8Array(i*a),C=Math.min(Math.abs(l),Math.abs(u))/2,w=0;for(let e of t.kurver){if(!Number.isFinite(e.dybde))continue;e.dybde>w&&(w=e.dybde);let t=e.punkter;for(let n=0;n+1<t.length;n++){let[r,o]=t[n],[s,c]=t[n+1],f=Math.max(1,Math.ceil(Math.hypot(s-r,c-o)/C));for(let t=0;t<=f;t++){let n=Math.round((r+(s-r)*t/f)/l),p=Math.round((o+(c-o)*t/f)/u);if(n<0||n>=i||p<0||p>=a)continue;let m=p*i+n;d[m]&&(x[m]=e.dybde,S[m]=1)}}}let T=0,E=0;for(let e=0;e<x.length;e++)S[e]&&(T+=x[e],E++);let D=E?T/E:0;for(let e=g;e<=_;e++)for(let t=m;t<=h;t++){let n=e*i+t;d[n]&&!S[n]&&(x[n]=D)}let O=e=>d[e]?x[e]:0;for(let e=0;e<n;e++){let e=0;for(let t=g;t<=_;t++)for(let n=m;n<=h;n++){let r=t*i+n;if(!d[r]||S[r])continue;let o=(O(n>0?r-1:r)+O(n<i-1?r+1:r)+O(t>0?r-i:r)+O(t<a-1?r+i:r))/4,s=x[r]+1.85*(o-x[r]),c=Math.abs(s-x[r]);c>e&&(e=c),x[r]=s}if(e<r)break}return{maske:d,dybde:x,nivaa:b,maksDybde:w,celler:p,ramme:{c0:m,c1:h,r0:g,r1:_}}}function Cd(e,{transform:t}){if(!e?.maksDybde)return 1;let n=Math.sqrt(e.celler*Math.abs(t.pixelWidth*t.pixelHeight));return Math.max(1,Math.min(6,Math.round(.06*n/e.maksDybde)))}function wd(e,t,n=1){let r=Float32Array.from(e.data);for(let e=0;e<r.length;e++)t.maske[e]&&(r[e]=t.nivaa-Math.max(0,t.dybde[e])*n);return{...e,data:r}}var Td=.12,Ed=[106,192,200],Dd=[44,122,146];function Od(e){return e>0?Math.min(1,Math.log1p(e)/Math.log1p(150)):0}function kd(e){return Td*Od(e)}function Ad(e){let t=Od(e),n=0;for(let e=0;e<3;e++)n=n<<8|Math.round(Ed[e]+(Dd[e]-Ed[e])*t);return n}function jd(e,t){let n=1100-500*Od(e);return{near:10,far:Math.max(n,2.5*Math.max(0,t)+400)}}var Md=(()=>{let e=315*Math.PI/180,t=Math.PI/4;return[Math.sin(e)*Math.cos(t),Math.cos(e)*Math.cos(t),Math.sin(t)]})();function Nd(e,t,{cols:n,rows:r,transform:i},a=1){let o=new Float32Array(n*r).fill(1),s=Math.abs(i.pixelWidth),c=Math.abs(i.pixelHeight),l=(t,i)=>e[Math.min(r-1,Math.max(0,i))*n+Math.min(n-1,Math.max(0,t))];for(let e=0;e<r;e++)for(let r=0;r<n;r++){let i=e*n+r;if(!t[i])continue;let u=(l(r+1,e)-l(r-1,e))*a/(2*s),d=(l(r,e-1)-l(r,e+1))*a/(2*c),f=Math.hypot(u,d,1),p=Math.max(0,(-u*Md[0]-d*Md[1]+Md[2])/f);o[i]=Math.min(1.35,Math.max(.3,1+.9*(p/Md[2]-1)))}return o}function Pd(e,t,{cols:n,rows:r,transform:i},a,o,{radiusM:s=400}={}){let c=Math.max(1,Math.round(s/Math.abs(i.pixelWidth))),l=[];for(let i=1;i<r-1;i++)for(let o=1;o<n-1;o++){let s=i*n+o;if(!t[s]||t[s-1]&&t[s+1]&&t[s-n]&&t[s+n])continue;let u=0,d=0;for(let s=Math.max(0,i-c);s<=Math.min(r-1,i+c);s++)for(let r=Math.max(0,o-c);r<=Math.min(n-1,o+c);r++){let i=s*n+r,o=e[i]-a;t[i]?-o>u&&(u=-o):o>d&&(d=o)}l.push({c:o,r:i,score:u+d,under:u,over:d})}l.sort((e,t)=>t.score-e.score);for(let e of l)if(Fd(t,n,o,e))return{...e,x:e.c*i.pixelWidth,y:e.r*i.pixelHeight};return null}function Fd(e,t,n,r){let i=Math.max(Math.abs(r.c-n.c),Math.abs(r.r-n.r))*2;for(let a=0;a<=i;a++){let o=i?a/i:0,s=Math.round(n.c+(r.c-n.c)*o);if(!e[Math.round(n.r+(r.r-n.r)*o)*t+s])return!1}return!0}function Id(e,t,n,r){return Math.atan2(n-e,-(r-t))}function Ld(e,{cols:t,rows:n,transform:r},i,{andel:a=.5,minLengdeM:o=400}={}){let s=Math.abs(r.pixelWidth),c=Math.abs(r.pixelHeight),l=i.r*t+i.c,u=e.dybde[l];if(!e.maske[l]||!(u>0))return null;let d=a*u,f=t*n,p=new Float64Array(f).fill(1/0),m=new Int32Array(f).fill(-1),h=new Rd;p[l]=0,h.push(0,l);let g=0,_=l;for(;h.size;){let[r,i]=h.pop();if(r>p[i])continue;g++,r>p[_]&&(_=i);let a=i%t,o=(i-a)/t;for(let l=-1;l<=1;l++)for(let f=-1;f<=1;f++){if(!l&&!f)continue;let g=a+f,_=o+l;if(g<0||_<0||g>=t||_>=n)continue;let v=_*t+g;if(!e.maske[v]||e.dybde[v]<d)continue;let y=Math.hypot(f*s,l*c)*(1+2*(1-e.dybde[v]/u));r+y<p[v]&&(p[v]=r+y,m[v]=i,h.push(r+y,v))}}let v=[];for(let e=_;e>=0;e=m[e])v.push(e);v.reverse();let y=v.map(e=>{let n=e%t;return[n*r.pixelWidth,(e-n)/t*r.pixelHeight]}),b=0;for(let e=1;e<y.length;e++)b+=Math.hypot(y[e][0]-y[e-1][0],y[e][1]-y[e-1][1]);let x=g*s*c;return b<o||b*b<2*x?null:{punkter:y,lengde:b}}var Rd=class{constructor(){this.a=[]}get size(){return this.a.length}push(e,t){let n=this.a;n.push([e,t]);let r=n.length-1;for(;r>0;){let e=r-1>>1;if(n[e][0]<=n[r][0])break;[n[e],n[r]]=[n[r],n[e]],r=e}}pop(){let e=this.a,t=e[0],n=e.pop();if(e.length){e[0]=n;let t=0;for(;;){let n=2*t+1,r=n+1,i=t;if(n<e.length&&e[n][0]<e[i][0]&&(i=n),r<e.length&&e[r][0]<e[i][0]&&(i=r),i===t)break;[e[i],e[t]]=[e[t],e[i]],t=i}}return t}};function zd(e,{cols:t,rows:n,transform:r},i,a,o,s=-1){let c=Math.abs(r.pixelWidth),l=Math.abs(r.pixelHeight),u=t*n,d=new Float64Array(u).fill(1/0),f=new Int32Array(u).fill(-1),p=new Rd;for(d[i]=0,p.push(0,i);p.size;){let[r,i]=p.pop();if(r>d[i])continue;if(i===s)break;let u=i%t,m=(i-u)/t;for(let s=-1;s<=1;s++)for(let h=-1;h<=1;h++){if(!s&&!h)continue;let g=u+h,_=m+s;if(g<0||_<0||g>=t||_>=n)continue;let v=_*t+g;if(!e.maske[v]||e.dybde[v]<a)continue;let y=Math.hypot(h*c,s*l)*(1+2*(1-e.dybde[v]/o));r+y<d[v]&&(d[v]=r+y,f[v]=i,p.push(r+y,v))}}return{dist:d,forrige:f}}function Bd(e,t,n,{andel:r=.15,sektorer:i=8,minLengdeM:a=1200,maksCeller:o=2e4}={}){let s=e.dybde[n.r*t.cols+n.c];if(!e.maske[n.r*t.cols+n.c]||!(s>0))return null;let c=Math.max(1,Math.ceil(Math.sqrt(t.cols*t.rows/o))),l=Math.ceil(t.cols/c),u=Math.ceil(t.rows/c),d={maske:new Uint8Array(l*u),dybde:new Float32Array(l*u)},f=new Int32Array(l*u).fill(-1);for(let n=0;n<t.rows;n++)for(let r=0;r<t.cols;r++){let i=n*t.cols+r;if(!e.maske[i])continue;let a=Math.floor(n/c)*l+Math.floor(r/c);(f[a]<0||e.dybde[i]>d.dybde[a])&&(f[a]=i,d.dybde[a]=e.dybde[i],d.maske[a]=1)}let p={cols:l,rows:u,transform:{pixelWidth:t.transform.pixelWidth*c,pixelHeight:t.transform.pixelHeight*c}},m=Math.abs(p.transform.pixelWidth),h=Math.abs(p.transform.pixelHeight),g=Math.floor(n.c/c),_=Math.floor(n.r/c),v=_*l+g,y=r*s,{dist:b}=zd(d,p,v,y,s),x=Array(i).fill(null),S=0;for(let e=0;e<l*u;e++){if(b[e]===1/0||e===v)continue;let t=e%l,n=(e-t)/l,r=(t-g)*m,a=(n-_)*h,o=Math.hypot(r,a);o>S&&(S=o);let s=Math.floor((Math.atan2(a,r)+Math.PI)/(2*Math.PI)*i)%i;(!x[s]||o>x[s].d)&&(x[s]={i:e,d:o,c:t,r:n})}let C=[];for(let e of x){if(!e||e.d<.3*S)continue;let t=C.at(-1);t&&Math.hypot((e.c-t.c)*m,(e.r-t.r)*h)<.2*S?e.d>t.d&&(C[C.length-1]=e):C.push(e)}if(C.length<2)return null;let w=[v,...C.map(e=>e.i),v],T=[v];for(let e=1;e<w.length;e++){let t=w[e-1],n=w[e],{forrige:r}=zd(d,p,t,y,s,n),i=[];for(let e=n;e>=0&&e!==t;e=r[e])i.push(e);i.reverse(),T.push(...i)}let E=T.map(e=>{let n=f[e],r=n%t.cols;return[r*t.transform.pixelWidth,(n-r)/t.cols*t.transform.pixelHeight]}),D=0;for(let e=1;e<E.length;e++)D+=Math.hypot(E[e][0]-E[e-1][0],E[e][1]-E[e-1][1]);return D<a?null:{punkter:E,lengde:D}}function Vd(e){let t=[0];for(let n=1;n<e.length;n++)t.push(t[n-1]+Math.hypot(e[n][0]-e[n-1][0],e[n][1]-e[n-1][1]));let n=t.at(-1);return{L:n,punkt:r=>{let i=Math.min(n,Math.max(0,r)),a=1;for(;a<e.length-1&&t[a]<i;)a++;let o=t[a]-t[a-1]||1,s=(i-t[a-1])/o;return[e[a-1][0]+(e[a][0]-e[a-1][0])*s,e[a-1][1]+(e[a][1]-e[a-1][1])*s]}}}function Hd(e,t=3){return e.map((n,r)=>{if(r===0||r===e.length-1)return n;let i=Math.min(t,r,e.length-1-r),a=0,o=0;for(let t=r-i;t<=r+i;t++)a+=e[t][0],o+=e[t][1];return[a/(2*i+1),o/(2*i+1)]})}function Ud({fra:e,ring:t,flateY:n,land:r=null,azimut:i=0}){let a=e.x-t.x,o=e.z-t.z,s=Math.hypot(a,o);s<1?(a=-Math.sin(i),o=Math.cos(i)):(a/=s,o/=s);let c=Math.max(.8*s,150),l=t.x+a*c,u=t.z+o*c,d=n+.6*c;if(r)for(let e=0;e<=4;e++)d=Math.max(d,r(t.x+a*c*(e/4),t.z+o*c*(e/4))+.25*c);return{pos:[l,d,u],hoyde:-Math.atan2(d-n,c),azimut:Id(l,u,t.x,t.z)}}function Wd({fra:e,mot:t=null,rute:n=null,lukket:r=!1,ring:i=null,flateY:a,gulv:o,land:s=null,klaring:c=6,redusert:l=!1}){let u=a-3,d,f;if(n?.length>=2)d=Hd([[e.x,e.z],...n]),f=d.at(-1);else{let n=Math.hypot(t.x-e.x,t.z-e.z),r=Math.min(250,.4*n),i=e=>n?e/n:0,a=n=>[e.x+(t.x-e.x)*i(n),e.z+(t.z-e.z)*i(n)];d=[[e.x,e.z],a(Math.max(0,n-r))],f=a(Math.max(0,n-r)+r*.45)}let p=Vd(d),m=p.L,h=e=>{let t=Math.min(80,m/4),n=p.punkt(e-t),r=p.punkt(e+t);return Id(n[0],n[1],r[0],r[1])},g=m<30?Id(e.x,e.z,f[0],f[1]):h(m),_=m<30?g:h(0),v=m<30,y=v||r?g:_+Math.PI,b={pos:[e.x,u,e.z],hoyde:Qd(30),azimut:y,tid:i?7:8,ease:`inn-ut`,fase:`stig`},x=[];if(i){let t=r?p.punkt(m*.85):f,n=Math.hypot(t[0]-e.x,t[1]-e.z),o=n>0?Math.min(1,500/n):0,c=Ud({fra:{x:e.x+(t[0]-e.x)*o,z:e.z+(t[1]-e.z)*o},ring:i,flateY:a,land:s,azimut:y});x.push({pos:[e.x,a+6,e.z],hoyde:Qd(20),azimut:y,tid:1.4,ease:`inn-ut`,fase:`gjennom`},{...c,tid:5,ease:`inn-ut`,fase:`fugl`})}if(l)return[{...x.at(-1)??b,tid:0}];let S=[{pos:[e.x,e.y,e.z],hoyde:Qd(5),azimut:_,tid:1.2,ease:`inn-ut`,fase:`snu`}];if(v)return[...S,b,...x];let C=Math.max(6,Math.min(r?200:n?60:30,Math.round(m/80))),w=m/Math.max(8,Math.min(r?120:n?30:18,m/(r?60:120))),T=([e,t])=>Math.min(u,o(e,t)+c),E=[];for(let e=1;e<=C;e++)E.push(T(p.punkt(m*e/C)));let D=E.map((e,t)=>{let n=0,r=0;for(let e=Math.max(0,t-2);e<=Math.min(C-1,t+2);e++)n+=E[e],r++;return Math.max(E[t],Math.min(u,n/r))}),O=m/C/Math.max(1,w),k=e=>e===0?`inn-kvad`:e===C-1?`ut-kvad`:`lineaer`,A=[];for(let e=0;e<C;e++){let t=m*(e+1)/C,[r,i]=p.punkt(t),a=k(e);A.push({pos:[r,D[e],i],hoyde:Qd(8),azimut:n?h(t):g,tid:a===`lineaer`?O:2*O,ease:a,fase:`glid`})}S.push(...A),r||S.push({...A[C-1],azimut:A[C-1].azimut+Math.PI,tid:2.5,ease:`inn-ut`,fase:`vend`});for(let t=0;t<C&&!r;t++){let n=C-2-t,r=k(t);S.push({pos:n>=0?A[n].pos:[e.x,e.y,e.z],hoyde:Qd(8),azimut:n>=0?A[n].azimut+Math.PI:y,tid:r===`lineaer`?O:2*O,ease:r,fase:`glid`})}return S.push({pos:[e.x,e.y,e.z],hoyde:Qd(5),azimut:y,tid:6,ease:`lineaer`,fase:`dyp`}),S.push(b,...x),S}function Gd(e,{cols:t,rows:n,transform:r},i,a){let o=i/r.pixelWidth,s=a/r.pixelHeight,c=Math.floor(o),l=Math.floor(s),u=0,d=0;for(let r=0;r<=1;r++)for(let i=0;i<=1;i++){let a=c+i,f=l+r;if(a<0||f<0||a>=t||f>=n)continue;let p=f*t+a,m=(i?o-c:1-(o-c))*(r?s-l:1-(s-l));e.maske[p]&&(u+=m*e.dybde[p]),d+=m}return d>0?u/d:0}function Kd(e,t,n,r){let i=0,a=n,o=r;for(let n=t;n<e.length;n++){let[t,,r]=e[n].pos;e[n].fase===`glid`&&(i+=Math.hypot(t-a,r-o)),a=t,o=r}return i}function qd(e,{cols:t,transform:n}){let r=-1,i=-1/0;for(let t=0;t<e.maske.length;t++)e.maske[t]&&e.dybde[t]>i&&(i=e.dybde[t],r=t);if(r<0)return null;let a=r%t,o=(r-a)/t;return{c:a,r:o,x:a*n.pixelWidth,y:o*n.pixelHeight,dybde:i}}function Jd(e,{cols:t,rows:n,transform:r},i,a){let o=Math.round(i/r.pixelWidth),s=Math.round(a/r.pixelHeight);return o<0||s<0||o>=t||s>=n?!1:!!e.maske[s*t+o]}var Yd=new Set([`vann-navn`,`vann-omrade`]);function Xd(e,t,n){return!t||!e?.length?e??[]:e.filter(e=>!(Yd.has(e.kind)&&Jd(t,n,e.x,e.y)))}function Zd(e,t,n,r,i){let a=Fe(e,t,n,r,0),o=i-a,s=a+Math.min(8,Math.max(0,o)*.3);return Math.min(s,i-2)}var Qd=e=>e*Math.PI/180;function $d({x:e,z:t,flateY:n,bunnY:r,redusert:i=!1}){if(i)return[{pos:[e,r,t],hoyde:Qd(55),tid:0,fase:`bunn`}];let a=Math.max(1,n-r),o=2*(1+.5*Math.min(1,a/300));return[{pos:[e,n+60,t],hoyde:Qd(-70),tid:1,ease:`inn-ut`,fase:`inn`},{pos:[e,n-Math.min(4,a*.2),t],hoyde:Qd(-70),tid:.35,ease:`lineaer`,fase:`flate`},{pos:[e,r,t],hoyde:Qd(40),tid:o,ease:`inn-ut`,fase:`ned`},{pos:[e,r,t],hoyde:Qd(55),tid:.6,ease:`ut`,fase:`bunn`}]}function ef({x:e,z:t,flateY:n,redusert:r=!1}){return r?[{pos:[e,n+60,t],hoyde:Qd(-70),tid:0,fase:`over`}]:[{pos:[e,n-2,t],hoyde:Qd(70),tid:1.2,ease:`inn-ut`,fase:`opp`},{pos:[e,n+60,t],hoyde:Qd(-60),tid:.8,ease:`ut`,fase:`over`}]}function tf({camY:e,flateY:t,coords:n,faktor:r}){let i=n.elevToWorldY(1)-n.elevToWorldY(0);return Math.max(0,(t-e)/(i*(r||1)))}var nf=new O(.86,.95,1),rf=new O(.34,.52,.76),af=3112900,of=14350066,sf=15267583,cf=44;function lf(e,t,n,r,i,a=1){let{cols:o,rows:s}=r,c=e.getAttribute(`position`).count,l=new Float32Array(c*3).fill(1),u=new O,d=n.maksDybde||1,f=Nd(i.data,n.maske,r,a);for(let e=0;e<o*s;e++){if(!n.maske[e])continue;let t=Math.min(1,Math.max(0,n.dybde[e]/d));u.copy(nf).lerp(rf,Math.sqrt(t)).multiplyScalar(f[e]),l[e*3]=u.r,l[e*3+1]=u.g,l[e*3+2]=u.b}e.setAttribute(`color`,new U(l,3)),t.vertexColors=!0,t.needsUpdate=!0}function uf(e,{color:t,linewidth:n,opacity:r}){let i=new $a;So(i,e);let a=new eo({color:t,linewidth:n,transparent:r<1,opacity:r}),o=new bo(i,a);return o.frustumCulled=!1,{obj:o,geo:i,mat:a}}function df({bunn:e,dem:t,coords:n,innsjo:r,faktor:i,dykkPunkt:a=null}){let{cols:o,rows:s,transform:c}=t,l=c.pixelWidth,u=c.pixelHeight,d=new K,f=[],p=[],m=[],h=n.elevToWorldY(e.nivaa)+.4,{c0:g,c1:_,r0:v,r1:y}=e.ramme,x=[],C=[],w=new Map,T=(e,t)=>{let r=t*o+e,i=w.get(r);if(i===void 0){i=x.length/3;let[a,,o]=n.toWorld(e*l,t*u,0);x.push(a,h,o),w.set(r,i)}return i};for(let t=Math.max(0,v-1);t<=Math.min(s-2,y);t++)for(let n=Math.max(0,g-1);n<=Math.min(o-2,_);n++){let r=t*o+n;if(!(e.maske[r]||e.maske[r+1]||e.maske[r+o]||e.maske[r+o+1]))continue;let i=T(n,t),a=T(n+1,t),s=T(n,t+1),c=T(n+1,t+1);C.push(i,s,a,a,s,c)}let E=null,D=null;if(C.length){let e=new S;e.setAttribute(`position`,new U(new Float32Array(x),3)),e.setIndex(C),e.computeBoundingSphere();let t=new ce({color:af,transparent:!0,opacity:.3,depthWrite:!1,side:2});E=t;let n=new P(e,t);n.renderOrder=2,d.add(n),f.push(e),p.push(t)}let O=[];for(let e of r.omriss)for(let t=0;t+1<e.length;t++){let r=n.toWorld(e[t][0],e[t][1],0),i=n.toWorld(e[t+1][0],e[t+1][1],0);O.push(r[0],h+.3,r[2],i[0],h+.3,i[2])}if(O.length){let e=uf(O,{color:sf,linewidth:2,opacity:.9});D=e.mat,d.add(e.obj),f.push(e.geo),m.push(e.mat)}let k=[];for(let t of r.kurver){if(t.type!==0||!(t.dybde>0))continue;let r=n.elevToWorldY(e.nivaa-t.dybde*i)+.6,a=t.punkter;for(let e=0;e+1<a.length;e++){let t=n.toWorld(a[e][0],a[e][1],0),i=n.toWorld(a[e+1][0],a[e+1][1],0);k.push(t[0],r,t[2],i[0],r,i[2])}}if(k.length){let e=uf(k,{color:735854,linewidth:1.4,opacity:.7});d.add(e.obj),f.push(e.geo),m.push(e.mat)}let A=null;if(a){let[e,,t]=n.toWorld(a.x,a.y,0);A=new K;for(let[e,t,n]of[[.86,1,.95],[.3,.4,.8]]){let r=new b(e,t,48),i=new ce({color:sf,transparent:!0,opacity:n,depthWrite:!1,side:2,fog:!1}),a=new P(r,i);a.rotation.x=-Math.PI/2,a.renderOrder=3,A.add(a),f.push(r),p.push(i)}A.position.set(e,h+.5,t),d.add(A)}let[j,,M]=n.toWorld((g+_)/2*l,(v+y)/2*u,0),N=Math.max((_-g)*Math.abs(l),(y-v)*Math.abs(u))/2;return{group:d,senter:{x:j,y:h,z:M},radius:N,flateY:h,setResolution(e,t){for(let n of m)n.resolution.set(e,t)},settUnderside(e){E&&(E.color.setHex(e?of:af),E.opacity=e?.34:.3),D&&(D.fog=!e,D.linewidth=e?3:2,D.opacity=e?1:.9,D.needsUpdate=!0)},oppdaterRing(e,t,n,r=0){if(!A||(A.visible=n,!n))return;let i=2*e.position.distanceTo(A.position)*Math.tan(e.fov*Math.PI/360)/Math.max(1,t),a=1+.08*Math.sin(r*3);A.scale.setScalar(cf/2*i*a)},get ringPunkt(){return A?A.position:null},dispose(){for(let e of f)e.dispose();for(let e of p)e.dispose();for(let e of m)e.dispose()}}}var ff=2.6,pf=.55,mf=320,hf=250,gf=120,_f=50*Math.PI/180,vf=1.5,yf=90,bf=25,xf=120,Sf=30;async function Cf(e,{dem:t,meta:n,getTextureSpec:r,onProgress:i=null,onTextureNote:a=null,pathFeatures:o=[],barrierFeatures:c=[],bymasseHus:d=[],features:f=[],tour:p=null,innsjo:m=null,sted:h=null,options:g={}}){if(!t)throw new Xl(`no-dem`,`Kartet mangler høydedata`);if(p&&(!p.route?.coordinates||p.route.coordinates.length<2))throw new Xl(`no-route`,`Ingen rute å vise`);let{exaggeration:_=1.15,speedKmh:v=4.5,timeScale:y=null}=g,b=null;if(m?.omriss?.length)try{let e=jo(t),n=Sd(e,m);if(n){let t=Cd(n,e);b={grov:e,bunn:n,faktor:t,terrengDem:wd(e,n,t),dykk:qd(n,e)}}}catch(e){console.warn(`[3D] Innsjøbunnen kunne ikke bygges:`,e)}let x={},S=await Zl(e,{dem:t,meta:n,getTextureSpec:r,onProgress:i,onTextureNote:a,options:{exaggeration:_,tvingHimmel:g.tvingHimmel??!1,terrengDem:b?.terrengDem??null}},x),{scene:C,camera:w,coords:T,terrain:E,loop:D}=S,O=null;if(b){let{grov:t,bunn:n,faktor:r}=b;lf(E.geometry,E.material,n,t,b.terrengDem,T.exaggeration),O=df({bunn:n,dem:t,coords:T,innsjo:m,faktor:r,dykkPunkt:b.dykk}),C.add(O.group),D.track(O),O.setResolution(e.clientWidth,e.clientHeight)}let k=null,A=null,j=0,M=null,N=0,ee=0,P=null,te=!1,F=e=>{S.settReis(e);let t=Math.max(.002,e);for(let e of[z.group,ie.group,V?.group,B.group,de?.group])e&&(e.scale.y=t)},ne=new Map,I=(e,t)=>{for(let n of ne.get(e)??[])try{n(t)}catch{}},re=p?.estWalkMinutes??g.estWalkMinutes??null,L=y??(p?Ju(p.route.lengthM):128),ie=bu(o,t,T),R=!0;C.add(ie.group),D.track(ie),ie.setResolution(e.clientWidth,e.clientHeight);let ae=null,oe=()=>(ae===null&&(ae=o?.length?Mt(o,{...jt,elevationAt:Pt(t),barriers:c}):!1),ae||null),z=Lu({scene:C,dem:t,coords:T,project:S.project}),se=e=>Xd(e??[],b?.bunn,b?.grov);f?.length&&z.setFeatures(se(f));let B=sd();C.add(B.group),D.track({dispose:()=>{for(let e of B.geometries)e.dispose();for(let e of B.materials)e.dispose()}});let V=null,ce=vd(),ue=e=>{e&&!V&&(V=hd(t,T),C.add(V.group),D.track(V)),V?.setPosition(e),e?ce.push(e.x,e.y,Date.now()):ce.reset()},de=null;(p||h&&!h.modell)&&(de=od({sted:h,route:p?.route??null,via:p?.via??[],isLoop:!!p?.isLoop,parkingSpots:p?.parkingSpots??[],pauseSpots:p?.pauseSpots??[]},t,T),C.add(de.group),D.track(de));let H=null,fe=null,pe=null,U=null,W=null,me=null,he=0,ge=null,_e=!1,ve=null,ye=null,be=null;function G(e){(e||ye)&&(ye=e,I(`retningsvalg`,{valg:e?.valg??null,valgt:e?.valgt??null}))}let xe=`free`,Se=!1,Ce=Pt(t),K=e=>{let n=Nt(t,e.x,e.y);return T.toWorld(e.x,e.y,Number.isFinite(n)?n:0)},q=$u([],{onEnter:e=>{let[t,n,r]=K(e);B.showAt(t,n,r),xe===`follow`&&me?.setFrameTarget({x:t,y:n,z:r,radius:e.areaM2?Math.sqrt(e.areaM2/Math.PI):60}),I(`feature-enter`,{feature:{...e,ele:wn(e,Ce)}})},onExit:e=>{B.hide(),me?.clearFrameTarget(),I(`feature-exit`,{feature:e})}}),Te=!1;q.setEnabled(!1);let Ee=()=>{if(pe&&=(C.remove(pe.mesh),pe.geometry.dispose(),pe.material.dispose(),null),U){C.remove(U.sphere),C.remove(U.ring);for(let e of U.geometries)e.dispose();for(let e of U.materials)e.dispose();U=null}},De=()=>{Ee(),me?.dispose(),me=null,W=null,fe=null,H=null,ge=null,ve=null,he=0,G(null),q.setEvents([],0)};function Oe(e,{alongM:n=0,autoplay:r=!1,animateCamera:i=!0}={}){Ee(),be=null,H=e;let a=zu(e.coordinates,t,T);fe=Uu(a),pe=Ku(a),C.add(pe.mesh),U=qu(),C.add(U.sphere),C.add(U.ring);let o=e.fixed&&!e.snudd&&p?.profileSamples?.length?p.profileSamples:Bu(a,T);for(W=Yu({totalM:a.totalM,estWalkMinutes:re,cumAscent:Xu(o),speedKmh:v,timeScale:L}),n>0&&W.seek(Math.min(n,a.totalM)),me?me.setRouteLookup(fe):(me=Je({camera:w,dem:t,coords:T,routeLookup:fe,domElement:S.renderer.domElement}),me.onHold(e=>I(`camera-hold`,{holding:e}))),q.setEvents(p?.routeFeatures?.length?Tn(p.routeFeatures,e.coordinates):[],W.alongM),q.setEnabled(Te),he=0,ge=null,ve=null;he<(H.junctions?.length??0)&&H.junctions[he].alongM<=W.alongM;)he++;ke({inherit:!1,animate:i}),r&&W.play(),X(),I(`retur`,{retur:!!e.utgang})}function ke({inherit:e=!0,animate:t=!0}={}){H&&me&&(xe=`follow`,Se=!1,B.hide(),Z.setEnabled(!1),me.enter(W.alongM,{inherit:e,animate:t}),me.setInputEnabled(W.playing),I(`camera`,{detached:!1}))}function Y(){if(!H||xe===`free`)return;xe=`free`,Se=!1,me?.setInputEnabled(!1),me?.clearFrameTarget();let e=fe.at(W.alongM),t=Math.hypot(w.position.x-e[0],w.position.y-e[1],w.position.z-e[2]);Z.armFromCamera(t),I(`camera`,{detached:!0})}function X(){if(!H||xe!==`follow`)return;let e=W.playing;Z.setEnabled(!e),me?.setInputEnabled(e)}let Z=await it({camera:w,dem:t,coords:T,domElement:S.renderer.domElement,autoRotate:!p&&g.snurr!==!1,enabled:!p});if(O){let{senter:e,radius:t}=O;Z.flyTo(e.x,e.y,e.z,{radiusM:Math.max(150,t*.9)})}Z.onTakeOver(()=>{H&&!W?.playing&&Y()}),Z.onTakeOverCancelled(()=>{H&&xe===`free`&&(Se=!0)});let Ae=null,je=!1,Me=0,Ne,Pe;function Ie(){if(Ne!==void 0)return Ne;Ne=null;try{let{grov:e,bunn:t,terrengDem:n,dykk:r}=b;Ne=Pd(n.data,t.maske,e,t.nivaa,r)}catch(e){console.warn(`[3D] Fant ingen vegg for dykketuren:`,e)}return Ne}function Re(){if(Pe!==void 0)return Pe;Pe=null;try{let{grov:e,bunn:t,dykk:n}=b,r=Ld(t,e,n);r&&(Pe=r.punkter.map(([e,t])=>{let[n,,r]=T.toWorld(e,t,0);return[n,r]}))}catch(e){console.warn(`[3D] Fant ingen renne for dykketuren:`,e)}return Pe}let ze;function Be(){if(ze!==void 0)return ze;ze=null;try{let{grov:e,bunn:t,dykk:n}=b,r=Bd(t,e,n);r&&(ze=r.punkter.map(([e,t])=>{let[n,,r]=T.toWorld(e,t,0);return[n,r]}))}catch(e){console.warn(`[3D] Fant ingen rundtur i bassenget:`,e)}return ze}function Ve(){return b?Be()?`runde`:Re()?`renne`:Ie()?`vegg`:null:null}function He({redusert:e=!1}={}){let t=We(),n=Ve();if(!t||!n||Ae!==`bunn`)return!1;let r=null;if(n===`vegg`){let[e,,t]=T.toWorld(Ne.x,Ne.y,0);r={x:e,z:t}}let i=w.position;return Ae=`tur`,Z.spillSekvens(Wd({fra:{x:i.x,y:i.y,z:i.z},mot:r,rute:n===`runde`?ze.slice(1):n===`renne`?Pe:null,lukket:n===`runde`,ring:{x:t.x,z:t.z},flateY:t.flateY,gulv:(e,n)=>Zd(b.terrengDem,T,e,n,t.flateY),land:(e,t)=>Fe(b.terrengDem,T,e,t,0),klaring:6*T.exaggeration,redusert:e}),{friBlikk:!0,underVann:()=>w.position.y<t.flateY,blikkpunkt:[t.x,t.flateY,t.z],tempo:Ue,ferdig:()=>{Ae===`tur`&&(w.position.y<t.flateY?Ae=`bunn`:(Ae=null,Z.settGulv(null)),Ye(!0))}}),Ye(!0),!0}let Ue=1;function We(){let e=b?.dykk;if(!e||!O)return null;let[t,,n]=T.toWorld(e.x,e.y,0),r=O.flateY;return{x:t,z:n,flateY:r,bunnY:Zd(b.terrengDem,T,t,n,r)}}function Ge({redusert:e=!1}={}){let t=We();return!t||Ae?!1:(H&&(W?.pause(),Y(),Se=!1),B.hide(),Ae=`ned`,Z.settGulv((e,n)=>w.position.y<t.flateY?Zd(b.terrengDem,T,e,n,t.flateY):-1/0),Z.spillSekvens($d({...t,redusert:e}),{underVann:!0,ferdig:()=>{Ae=`bunn`,Ye(!0),!e&&Ve()&&setTimeout(()=>{Ae===`bunn`&&He()},1500)}}),Ye(!0),!0)}function Ke({redusert:e=!1}={}){if(!Ae||Ae===`opp`)return;let t=w.position;Ae=`opp`,Z.spillSekvens(ef({x:t.x,z:t.z,flateY:O.flateY,redusert:e}),{ferdig:()=>{Ae=null,Z.settGulv(null),Ye(!0);let{senter:e,radius:t}=O;Z.flyTo(e.x,e.y,e.z,{radiusM:Math.max(150,t*.9)})}}),Ye(!0)}function qe(e){if(Ae!==`tur`)return{pauset:!1};let t=Z.sekvensStatus,n=w.position,{x:r,y:i}=T.toSvg(n.x,n.z);return{pauset:Z.pauset,bunnDybde:e?Gd(b.bunn,b.grov,r,i):null,igjen:t?Kd(t.steg,t.i,n.x,n.z):0}}function Ye(e=!1,t=0){if(!e&&t-Me<gf)return;Me=t;let n=!!O&&w.position.y<O.flateY,r=n?tf({camY:w.position.y,flateY:O.flateY,coords:T,faktor:b.faktor}):0;I(`dykk`,{tilstand:Ae,tur:Ae===`bunn`?Ve():null,fase:Z.sekvensFase,under:n,dybde:r,morke:n?kd(r):0,...qe(n)})}function Xe(t){if(!O)return;let n=O.flateY,r=w.position.y<n;if(r){let e=tf({camY:w.position.y,flateY:n,coords:T,faktor:b.faktor}),{near:t,far:r}=jd(e,n-w.position.y);S.setUnderVann({farge:Ad(e),near:t,far:r,flateY:n})}else je&&S.setUnderVann(null);r===je?Ae&&Ye(!1,t):(je=r,O.settUnderside(r),Ye(!0,t));let i=(!Ae||Z.sekvensFase===`fugl`)&&!r;O.oppdaterRing(w,e.clientHeight,i,t/1e3)}function Qe(e){let t=O?.ringPunkt;if(!t||Ae||w.position.y<O.flateY)return!1;let n=S.project(t.x,t.y,t.z);if(n.behind)return!1;let r=S.renderer.domElement.getBoundingClientRect(),i=e.clientX-r.left-n.x,a=e.clientY-r.top-n.y;return Math.hypot(i,a)>34?!1:Ge({redusert:$e()})}function $e(){return typeof matchMedia==`function`&&matchMedia(`(prefers-reduced-motion: reduce)`).matches}function tt(e,t){let n=oe();if(!n)return!1;let r=Z.cameraSvgXY(),i=J(n,[e,t],r,{tolM:yf});if(!i)return!1;let a=ft(n,i.nodeId,{headingXY:i.headingXY});if(a.coordinates.length<2)return!1;Oe({...a,fixed:!1},{autoplay:!1}),I(`trip-start`,{lengthM:a.lengthM,junctions:a.junctions.length,fixed:!1});let o=we(n,i.nodeId);return G(o.length?{valg:o,valgt:a.nodeIds[1],start:i.nodeId}:null),!0}function nt(){let{coordinates:e,lengthM:t}=p.route,n=e[e.length-1],r=Math.hypot(n[0]-e[0][0],n[1]-e[0][1])<30;return Ze([{nodeId:`fram`,retning:lt(e),lengthM:t,fra:r?`slik turen er lagt`:`fra start`},{nodeId:`mot`,retning:lt([...e].reverse()),lengthM:t,fra:r?`motsatt vei`:`fra mål`}])}function rt(e){if(!H||!ye)return!1;let t;t=H.fixed?e===`mot`?{...Le(p.route),snudd:!0}:p.route:ft(oe(),ye.start,{firstNodeId:e});let n=H.fixed;return G(null),Oe({...t,fixed:n},{autoplay:!0}),W.playing}function at(){if(!H||!W)return!1;let{alongM:e}=W,{totalM:t}=fe,{utgang:n}=H;return!n&&e<5||(G(null),ge&&I(`junction`,{junction:null}),n?Oe(n.trip,{alongM:Math.max(0,n.alongM-e),autoplay:!0}):Oe({...Le(H,e/t),fixed:H.fixed,snudd:!0,utgang:{trip:H,alongM:e}},{autoplay:!0})),W.playing}function ot(){if(!H)return;let e={trip:H,alongM:W?.alongM??0,retningsvalg:ye},t=fe?.at(W?.alongM??0),n=t?Math.hypot(w.position.x-t[0],w.position.y-t[1],w.position.z-t[2]):400;De(),be=e,B.hide(),xe=`free`,Z.armFromCamera(n),I(`trip-end`,{})}function st(){if(H||!be)return!1;let e=be;return Oe(e.trip,{alongM:e.alongM}),I(`trip-start`,{lengthM:H.lengthM,junctions:H.junctions?.length??0,fixed:!!H.fixed}),G(e.retningsvalg),!0}let ct=new s,ut=new le;function dt(e,{radiusM:t=60,headingXY:n=null}={}){H&&(W.pause(),Y(),Se=!1),Z.flyTo(e[0],e[1],e[2],{radiusM:t,headingXY:n})}let pt=new u;function ht(){return w.getWorldDirection(pt),{azimut:Math.atan2(pt.x,-pt.z)*180/Math.PI,hoyde:Math.asin(Math.max(-1,Math.min(1,pt.y)))*180/Math.PI,avstand:Z.avstand,traer:Math.round(j*100),hus:M?.hus??0,maalteHus:M?.maalte??0,bruer:N,landemerker:ee,modellSkygge:S.modellSkygge}}let gt=null,_t=[],vt=null,yt={x:0,y:0},bt={sol:18,mane:18,planet:18,stjerne:8};function xt(){if(!_t.length)return!1;let e=S.renderer.domElement.clientWidth,t=S.renderer.domElement.clientHeight,n=(yt.x+1)/2*e,r=(1-yt.y)/2*t,i=({azimut:e,hoyde:t})=>{let[n,r,i]=Rt(e,t,2e4),a=S.project(w.position.x+n,w.position.y+r,w.position.z+i);return{x:a.x,y:a.y,bak:a.behind}},a=null,o=1/0;for(let e of _t){let t;if(e.type===`formasjon`)t=l(n,r,(e.punkter??[]).map(i),e.segmenter);else{let a=i(e);if(a.bak)continue;t=Math.hypot(a.x-n,a.y-r)}if(t>46)continue;let s=t-(bt[e.type]??0);s<o&&(o=s,a=e)}return a?(St(a),I(`himmel-valgt`,{objekt:a}),!0):!1}function St(e){vt=e??null;let t=e?.type===`formasjon`||e?.type===`stjerne`?e:null;S.settValgtFormasjon(t),Do(e)?S.startValgRipple(e):S.stoppValgRipple(),e&&Z.seMot(e.azimut,e.hoyde),e&&(e.type===`sol`||e.type===`mane`||e.type===`planet`)?wt(e):Tt()}let Ct=null;function wt(e){let t=e.type===`mane`?`mane`:String(e.id??``).replace(/^planet:/,``);S.aapneGlobe({...e,legeme:t})?(Z.setEnabled(!1),I(`globe`,{apen:!0,legeme:t,navn:S.globeNavn,harTekstur:S.globeHarTekstur})):Tt()}function Tt(){S.globeAapen&&(S.lukkGlobe(),Ct=null,H&&xe!==`free`&&W?.playing||Z.setEnabled(!0),I(`globe`,{apen:!1}))}function Et(){return S.globeAapen?(Tt(),I(`globe-avsluttet`,{objekt:vt}),!0):!1}let Dt=e=>{S.globeAapen&&(Ct={x:e.clientX,y:e.clientY})},Ot=e=>{Ct&&S.globeAapen&&(S.dreiGlobe(e.clientX-Ct.x,e.clientY-Ct.y),Ct={x:e.clientX,y:e.clientY})},kt=()=>{Ct=null};function At(e){if(xe===`follow`&&me?.holdConsumed)return;if(S.globeAapen){Et();return}if(Ae||Qe(e))return;let t=S.renderer.domElement.getBoundingClientRect();if(ut.x=(e.clientX-t.left)/t.width*2-1,ut.y=-((e.clientY-t.top)/t.height)*2+1,ct.setFromCamera(ut,w),yt={x:ut.x,y:ut.y},V?.visible&&ct.intersectObjects(V.hitMeshes,!1)[0]){let e=V.position;B.hide(),dt([e.x,e.y,e.z],{radiusM:90,headingXY:ce.heading(Date.now())}),I(`fly-to-gps`,{});return}let n=S.renderer.domElement.clientWidth,r=S.renderer.domElement.clientHeight,i=(ut.x+1)/2*n,a=(1-ut.y)/2*r,o=e=>{gt=Z.hentPose?.()??null,e.bru.linje&&S.levende?B.hide():B.showAt(...e.world),dt(e.world,Yc(e.bru,[w.position.x-e.world[0],w.position.z-e.world[2]])),I(`feature`,{feature:{...Jt(e.bru),type:`bru`}})},s=z.raycast(ct)??z.naermesteISkjerm?.(S.project,i,a,34);if(s?.feature.detail?.bru){o({bru:s.feature.detail.bru,world:s.world});return}if(s){gt=Z.hentPose?.()??null,B.showAt(...s.world),dt(s.world,{radiusM:s.radiusM}),I(`feature`,{feature:{...s.feature,type:Dn(s.feature),ele:wn(s.feature,Ce)}});return}let c=de?.pick(ct);if(c){B.showAt(...c.world),dt(c.world,{radiusM:70}),I(`feature`,{feature:{name:c.name,type:[`parkering`,`rast`,`sted`].includes(c.kind)?c.kind:`veipunkt`,waypoint:c.kind,ele:wn(T.toSvg(c.world[0],c.world[2]),Ce)}});return}let l=ct.intersectObject(E.mesh,!1)[0];if(!H&&!R&&!S.erNatt){let e=Jc(S.bruTrykk,S.project,i,a,{medSmaa:j>.5}),t=e&&w.position.distanceTo(new u(...e.world));if(e&&(!l||t<l.distance*1.15+30)){o(e);return}}if(!l)return void xt();if(S.erNatt&&xt())return;let{x:d,y:f}=T.toSvg(l.point.x,l.point.z),p=()=>{let e=oe();return!!e&&!!J(e,[d,f],Z.cameraSvgXY(),{tolM:yf})};H?H.fixed&&R&&p()&&I(`tour-locked`,{}):R?tt(d,f)||I(`no-path`,{x:d,y:f}):p()&&I(`paths-hidden`,{x:d,y:f})}let Ft=Ru(S.renderer.domElement,At);{let e=S.renderer.domElement;e.addEventListener(`pointerdown`,Dt),e.addEventListener(`pointermove`,Ot),e.addEventListener(`pointerup`,kt),e.addEventListener(`pointercancel`,kt)}let It=0,Lt=0,zt=0,Bt=!1;Object.assign(x,{onResize(e,t){ie.setResolution(e,t),O?.setResolution(e,t)},onFrame(e,t){if(k){k.t+=e;let t=Math.min(1,Math.max(0,(k.t-.35)/2.25));F(1-(1-t)**3),t===1&&(k=null,$t())}if(A){A.t+=e;let t=Math.min(1,A.t/pf);F(A.fra*(1-t)**2),t===1&&!A.meldt&&(A.meldt=!0,I(`kart-klart`,A.blikk))}let n=lc({avstandM:Z.avstand,valgtNaal:B.group.visible,fri:xe===`free`&&!Ae});if(j!==n){let t=$e()?1:e/.5;j+=Math.min(t,Math.max(-t,n-j)),S.settVekst(j)}if(Se&&ke({inherit:!0,animate:!1}),H&&W){let n=e*1e3,r=W.finished;W.tick(e);let i=W.alongM;!r&&W.finished&&(q.seek(i),X());let a=W.playing?q.tick(i,n):{speedFactor:1,state:q.state,active:q.active};W.setSpeedFactor(a.speedFactor);let o=fe.at(i);U.setPosition(o[0],o[1],o[2]),U.pulse(t),pe.setProgress(i),xe===`follow`?me.update(e,i):Z.update(e),Vt(i)}else Z.update(e);B.update(t,w),V?.update(t,w),de?.update(w),S.updateAmbient(e,t),z.update(w),Xe(t*1e3),S.render();let r=t*1e3;if(z.maybeDeclutter(r),S.globeAapen&&r-Lt>gf&&(Lt=r,I(`globe-trekk`,{trekk:S.globeTrekkPaaSkjerm()})),r-zt>gf&&(zt=r,I(`blikk`,ht())),r-It>hf){if(It=r,H&&W){let e=W.stats(),t=fe.at(W.alongM);I(`progress`,{...e,walking:!0,fixed:!!H.fixed,detached:xe===`free`,serOpp:xe===`free`&&Z.himmelVipp>0,elevM:T.worldYToElev(t[1])-3}),e.finished&&I(`finished`,e)}else I(`progress`,{walking:!1,autoRotating:Z.autoRotating,serOpp:Z.himmelVipp>0,elevM:T.worldYToElev(w.position.y)})}},onContextLost:()=>I(`context-lost`,{}),onDead:()=>I(`engine-dead`,{})});function Vt(e){if(!H.junctions?.length)return;let t=H.junctions[he];if(t&&e>=t.alongM-xf&&ge!==t){ge=t;let e=oe();I(`junction`,{junction:e?{...t,options:mt(e,t)}:t})}_e&&ge&&ve!==ge&&W.playing&&e>=ge.alongM-bf&&(ve=ge,W.pause(),X(),I(`junction-pause`,{junction:ge})),t&&e>t.alongM+Sf&&(he++,ve===t&&(ve=null),ge===t&&(ge=null,I(`junction`,{junction:null})))}p&&(Oe({...p.route,fixed:!0},{autoplay:!1,animateCamera:!1}),G({valg:nt(),valgt:`fram`,start:null}));let Ht=()=>{let[e,n,r]=Du(t,T,h.x,h.y),{vinkelFra:i}=h,a=Number.isFinite(i)?i*Math.PI/180:null;return{x:e,z:r,y:n+(h.loft??0),radiusM:h.radiusM??mf,dirXZ:a===null?null:[Math.cos(a),-Math.sin(a)]}},Ut=!p&&S.levende?g.startBlikk:null;if(Ut){let e=$e();e||(k={t:0},F(0)),Z.aapneFraKart(Ut,e?0:ff)}else!p&&S.levende&&g.reis&&!$e()?(k={t:0},F(0),Z.aapneOvenfra(ff,h&&Ht())):!p&&h&&Z.visSted(Ht());!p&&S.levende&&Z.settNedsveip(e=>{if(H||A||S.globeAapen)return;k=null;let t=$e()?0:pf,n=Z.leggNedMotKart(e,t);I(`kart-start`),t?A={t:0,fra:S.reis,blikk:n,meldt:!1}:I(`kart-klart`,n)}),D.start();let Wt=S.levende?cn(n):[],Gt=c.filter(e=>String(e.isomCode)===`521`).map(e=>e.coordinates).concat(d),Kt=sn(Gt,Wt),qt=new Set(Kt),Yt=Gt.filter(e=>!qt.has(e)),Xt=new AbortController,Zt=S.levende?hu(xc(Gt).map(e=>e.flate),n,{signal:Xt.signal}).catch(e=>(console.warn(`[3D] Hushøydene uteble:`,e),null)):null;function Qt(){if(!P||!te)return;let e=P;P=null,S.settBruer(e).then(e=>{N=e??N}).catch(e=>console.warn(`[3D] Broene uteble:`,e))}function $t(){setTimeout(()=>{te=!0,Qt(),S.settLandemerker(Wt).then(e=>{ee=e}).catch(e=>console.warn(`[3D] Landemerkene uteble:`,e)),S.byggModell({hus:Kt,husUnder:Yt,tak:Zt,onHus:e=>{M=e},voks:!$e()}).catch(e=>console.warn(`[3D] Skog og hus uteble:`,e))},60)}return S.settVekst(0),k||$t(),I(`ready`,{pathCount:o?.length??0,fixed:!!p}),{setFeatures(e){z.setFeatures(se(e))},setPinsVisible(e){z.setVisible(e),de?.setPinsVisible(e),e||B.hide()},setPinGroups(e){z.setGroups(e)},setPathsVisible(e){R=!!e,ie.setVisible(R)},get hasPaths(){return!ie.isEmpty},setUserPosition:ue,innsjo:b?{navn:m.navn??null,faktor:b.faktor,maksDybde:m.maks??b.bunn.maksDybde}:null,get kanDykke(){return!!b?.dykk},dykkNed(e){return Ge(e)},dykkOpp(e){Ke(e)},dykketur(e){return He(e)},fortsettDykk(){Ae===`tur`&&Z.sekvensFase===`dyp`&&(Z.settPause(!1),Z.hoppSteg(),Ye(!0))},pauseDykketur(e){Ae===`tur`&&(Z.settPause(e),Ye(!0))},settDykkeTempo(e){e>0&&(Ue=e,Ae===`tur`&&Z.settTempo(e))},tilInnsjoen(){if(!O)return;if(Ae){Ke({redusert:$e()});return}let{senter:e,radius:t}=O;Z.flyTo(e.x,e.y,e.z,{radiusM:Math.max(150,t*.9)})},overview(){B.hide(),Ae&&(Ae=null,Z.settGulv(null),Ye(!0)),St(null),H&&(W.pause(),Y(),Se=!1),Z.resetToOverview()},get detached(){return xe===`free`},get autoRotating(){return Z.autoRotating},get himmelVipp(){return Z.himmelVipp},get blikk(){return ht()},settTvingHimmel(e){S.settTvingHimmel(e)},seMotNord(){Z.vendMotNord()},settBlikkHoyde(e){Number.isFinite(e)&&Z.settBlikkHoyde(e*Math.PI/180)},settBlikkRetning(e,t){Number.isFinite(t)&&Z.settBlikkRetning(Number.isFinite(e)?e*Math.PI/180:null,t*Math.PI/180)},get avstand(){return Z.avstand},avstandsGrenser(){return Z.avstandsGrenser()},settAvstand(e){Z.settAvstand(e)},seOppMotHimmelen(e=_f){Z.seMot(Z.blikkAzimut,e,{tid:vf,ease:`ut`})},apneStjernehimmel(e=_f){B.hide(),H&&(W.pause(),Y(),Se=!1),Z.settOversiktStraks(),Z.seMot(Z.blikkAzimut,e,{tid:vf,ease:`ut`})},setHimmelObjekter(e){_t=Array.isArray(e)?e:[],vt&&!_t.some(e=>e.id===vt.id)&&St(null)},velgHimmel:St,fokuserHimmel(){return vt?(Z.seMot(vt.azimut,vt.hoyde),!0):!1},get valgtHimmel(){return vt},get globeAapen(){return S.globeAapen},lukkGlobe:Tt,avsluttGlobe:Et,globeTrekkPaaSkjerm:()=>S.globeTrekkPaaSkjerm(),get walking(){return!!H},get isFixedTour(){return!!H?.fixed},get tripLengthM(){return H?.lengthM??0},get totalM(){return fe?.totalM??0},play(){W&&(G(null),ke({inherit:!1,animate:!0}),W.play(),X())},pause(){W?.pause(),X()},restart(){W&&(G(null),W.restart(),q.seek(0),ke({inherit:!1,animate:!0}),X())},stopTrip(){ot()},gjenopptaTur:st,get harTurstopp(){return!!(H?.fixed&&p?.routeFeatures?.length)},get spiller(){return!!W?.playing},get retningsvalg(){return ye},velgRetning:rt,snu:at,scrubStart(){W?.pause(),xe===`free`&&ke({inherit:!0}),X()},scrub(e){if(W&&H){for(G(null),W.seek(e),q.seek(e),he=0;he<(H.junctions?.length??0)&&H.junctions[he].alongM<=W.alongM;)he++;ge&&(ge=null,ve=null,I(`junction`,{junction:null}))}},scrubEnd(){X()},setTimeScale(e){L=e,W?.setTimeScale(e)},setAutoPauseJunctions(e){_e=!!e},chooseBranch(e){let t=oe();if(!t||!H||H.fixed||!ge)return;let n=et(t,H,ge,e);if(n===H)return;let r=W.alongM;ge=null,I(`junction`,{junction:null}),Oe({...n,fixed:!1},{alongM:r,autoplay:!0})},setPoiStops(e){Te=!!e,q.setEnabled(Te),Te&&W&&q.seek(W.alongM)},skipFeature(){q.skip()},angreFeature(){B.hide(),gt&&=(Z.settPose?.(gt),null)},setModellVisible:e=>S.setModellVisible(e),settBruer(e){P=e,Qt()},setBruerVisible:e=>S.setBruerVisible(e),landemerker:Wt.map(({id:e,navn:t,kort:n,x:r,y:i})=>({id:e,navn:t,kort:n,x:r,y:i})),settSnurr:e=>Z.settSnurr(e),setLandemerkerVisible:e=>S.setLandemerkerVisible(e),settSoltid:e=>S.settSoltid(e),settFjellRundt:e=>S.settFjellRundt(e),get levende(){return S.levende},setContoursVisible:e=>S.setContoursVisible(e),get contoursVisible(){return S.contoursVisible},setNightMode:e=>S.setNightMode(e),setVaer:e=>S.setVaer(e),setNordlys:e=>S.setNordlys(e),get nordlysStyrke(){return S.nordlysStyrke},get nordlysGardiner(){return S.nordlysGardiner},on:(e,t)=>{ne.has(e)||ne.set(e,new Set),ne.get(e).add(t)},off:(e,t)=>ne.get(e)?.delete(t),resize:()=>S.resize(),get state(){return W?{...W.stats(),walking:!0,fixed:!!H?.fixed,detached:xe===`free`}:{walking:!1}},dispose(){if(!Bt){Bt=!0,Ft.dispose();{let e=S.renderer.domElement;e.removeEventListener(`pointerdown`,Dt),e.removeEventListener(`pointermove`,Ot),e.removeEventListener(`pointerup`,kt),e.removeEventListener(`pointercancel`,kt)}De(),Z.dispose(),z.dispose(),ne.clear(),Xt.abort(),S.dispose()}}}}var wf=e({PIN_GROUPS:()=>jn,bruNaaler:()=>qt,clusterFeaturesByMeters:()=>En,collectAllFeatures:()=>kn,collectMapFeatures:()=>Mn,countByGroup:()=>Cn,create3dScene:()=>Cf,findParkingSpots:()=>bn,findPauseSpots:()=>xn,hentBruer:()=>Gt,loadHeritageForMap:()=>yn,loadNveFeatures:()=>On,samleBruer:()=>Nn});export{jn as PIN_GROUPS,$a as a,qt as bruNaaler,En as clusterFeaturesByMeters,kn as collectAllFeatures,Mn as collectMapFeatures,Cn as countByGroup,Cf as create3dScene,bn as findParkingSpots,xn as findPauseSpots,Gt as hentBruer,eo as i,yn as loadHeritageForMap,On as loadNveFeatures,So as n,bo as r,Nn as samleBruer,wf as t};