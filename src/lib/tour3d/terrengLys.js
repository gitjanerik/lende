// Terrengets materiale: sanntidslys, slagskygge, høydekurver og vann, hektet på
// MeshBasicMaterial. Kartfargene kommer fortsatt fra karttekstur; flatt terreng
// i fullt lys får nøyaktig kartets farge.
//
// KURVENE ER REGNET, IKKE TEGNET: shaderen spør hvor langt punktet er fra
// nærmeste kote og måler streken i skjermpiksler (`fwidth`). De er derfor like
// skarpe på to meters avstand som i oversikt, og koster ingen geometri.

import {
  DataTexture, RGBAFormat, RedFormat, UnsignedByteType, LinearFilter, Vector2, Vector3, Color,
} from 'three'
import {
  terrengNormaler, lagSkyggekaster, solVektor, lysFarger, KARTLYS,
} from './solskygge.js'

function dataTekstur(data, w, h, format) {
  const t = new DataTexture(data, w, h, format, UnsignedByteType)
  t.minFilter = LinearFilter
  t.magFilter = LinearFilter
  t.unpackAlignment = 1
  t.needsUpdate = true
  return t
}

/**
 * @param {object} dem      rutenettet skyggene regnes på (terrengets eget)
 * @param {object} demFint  rutenettet normalene regnes på, gjerne finere
 */
export function lagTerrengLys(dem, coords, { ekvidistanse = 20, demFint = dem } = {}) {
  const normaler = terrengNormaler(demFint, { overdrivelse: coords.exaggeration })
  const normalTex = dataTekstur(normaler.data, normaler.cols, normaler.rows, RGBAFormat)
  let kast = lagSkyggekaster(dem)
  const skygge = new Uint8Array(dem.cols * dem.rows)
  const skyggeTex = dataTekstur(skygge, dem.cols, dem.rows, RedFormat)
  const tomMaske = dataTekstur(new Uint8Array(4), 1, 1, RGBAFormat)
  let maskeTex = tomMaske

  const ruteSkala = (d) => new Vector2(
    coords.widthM / Math.abs(d.transform.pixelWidth) / d.cols,
    coords.heightM / Math.abs(d.transform.pixelHeight) / d.rows,
  )
  const ruteForskyv = (d) => new Vector2(0.5 / d.cols, 0.5 / d.rows)
  const uniforms = {
    uNormaler: { value: normalTex },
    uSlagskygge: { value: skyggeTex },
    uMaske: { value: tomMaske },
    // uv (0–1 over arket) → rutenettets egne teksturkoordinater, i rutemidt.
    uRuteSkala: { value: ruteSkala(dem) },
    uRuteForskyv: { value: ruteForskyv(dem) },
    uFinSkala: { value: ruteSkala(demFint) },
    uFinForskyv: { value: ruteForskyv(demFint) },
    uReis: { value: 1 },
    uVekst: { value: 1 },
    uModellSkygge: { value: tomMaske },
    uModellPaa: { value: 1 },
    uTreRekk: { value: 1 },
    uSol: { value: new Vector3() },
    uSolFarge: { value: new Color() },
    uOmgivelse: { value: new Color() },
    uHorisont: { value: new Color() },
    uLysPaa: { value: 1 },
    uKurver: { value: 0 },
    uEkvidistanse: { value: ekvidistanse },
    uOverdrivelse: { value: coords.exaggeration },
    uVannStyrke: { value: 0 },
    uSkydekke: { value: 0 },
    uTid: { value: 0 },
    uNatt: { value: 0 },
  }
  const farger = { horisont: [0, 0, 0], senit: [0, 0, 0] }

  function settSol(azimut, hoyde) {
    kast(azimut, hoyde, skygge)
    skyggeTex.needsUpdate = true
    const [x, y, z] = solVektor(azimut, Math.max(hoyde, 0.5))
    uniforms.uSol.value.set(x, y, z)
    const f = lysFarger(hoyde)
    // Omgivelse + sol på flat mark = 1, så kartfargene står. Lav sol får ikke
    // full kompensasjon: da skal bakken være mørkere og bakkene mot sola lyse.
    const styrke = 0.58 / Math.max(y, 0.42)
    uniforms.uSolFarge.value.setRGB(...f.sol.map((v) => v * styrke))
    uniforms.uOmgivelse.value.setRGB(...f.omgivelse)
    uniforms.uHorisont.value.setRGB(...f.horisont, 'srgb')
    farger.horisont = f.horisont
    farger.senit = f.senit
  }
  settSol(KARTLYS.azimut, KARTLYS.hoyde)

  return {
    uniforms,
    settSol,
    /** Fjellene utenfor arket (fjellRundt.js). Synlig fra neste `settSol`. */
    settFjellRundt(rundt) { kast = lagSkyggekaster(dem, { rundt }) },
    get farger() { return farger },
    get skygge() { return skygge },
    /** Vannmasken (terrengMaske.js): R = vann, G = avstand til land. */
    settMaske({ data, px }) {
      maskeTex = dataTekstur(data, px, px, RGBAFormat)
      uniforms.uMaske.value = maskeTex
    },
    festTil(material) {
      const foer = material.onBeforeCompile
      material.onBeforeCompile = (shader, r) => {
        foer?.(shader, r)
        Object.assign(shader.uniforms, uniforms)
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', `#include <common>
            attribute float aKant;
            varying float vKant;
            varying float vHoyde;
            uniform float uOverdrivelse;`)
          .replace('#include <project_vertex>', `#include <project_vertex>
            vKant = aKant;
            vHoyde = position.y / uOverdrivelse;`)
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', `#include <common>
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
            }`)
          .replace('#include <color_fragment>', `#include <color_fragment>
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
            }`)
      }
      material.needsUpdate = true
    },
    dispose() {
      normalTex.dispose()
      skyggeTex.dispose()
      tomMaske.dispose()
      if (maskeTex !== tomMaske) maskeTex.dispose()
    },
  }
}
