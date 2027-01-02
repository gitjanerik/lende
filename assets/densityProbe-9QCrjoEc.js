import{r as e}from"./kulturminneWfs-A2PeUWGz.js";var t=[`https://overpass-api.de/api/interpreter`,`https://overpass.openstreetmap.fr/api/interpreter`],n={"Content-Type":`application/x-www-form-urlencoded`,Accept:`application/json`,"User-Agent":`lende/1.0 (https://github.com/gitjanerik/lende)`},r=6e4,i=12e4,a=4,o=[1500,4e3,8e3];async function s(e,{signal:i,timeoutMs:a=r}={}){if(i?.aborted)throw new DOMException(`Avbrutt`,`AbortError`);let o=t.map(()=>new AbortController),s=()=>o.forEach(e=>{try{e.abort()}catch{}});i&&i.addEventListener(`abort`,s,{once:!0});let c=!1,l=setTimeout(()=>{c=!0,s()},a),u=t.map((t,r)=>(async()=>{let i=await fetch(t,{method:`POST`,headers:n,body:e,signal:o[r].signal});if(!i.ok){let e=await i.text().catch(()=>``);throw Error(`Overpass-feil ${i.status} (${t}): ${e.slice(0,200)}`)}return{res:i,i:r}})());try{let e=await Promise.any(u);return o.forEach((t,n)=>{if(n!==e.i)try{t.abort()}catch{}}),await e.res.json()}catch(e){throw i?.aborted?new DOMException(`Avbrutt`,`AbortError`):c?Error(`Overpass svarte ikke innen ${Math.round(a/1e3)} s`):e?.errors?Error(`Alle Overpass-speil feilet: ${e.errors.map(e=>e?.message??String(e)).join(` | `)}`):Error(`Overpass-svaret brøt sammen: ${e?.message??String(e)}`)}finally{clearTimeout(l),i&&i.removeEventListener(`abort`,s)}}var c=(e,t)=>new Promise((n,r)=>{let i=setTimeout(n,e);t&&t.addEventListener(`abort`,()=>{clearTimeout(i),r(new DOMException(`Avbrutt`,`AbortError`))},{once:!0})}),l=`https://overpass-api.de/api/status`,u=5e3,d=45e3,f=15e3;function p(e){if(typeof e!=`string`)return null;let t=e.match(/(\d+)\s+slots? available now/i);if(t&&Number(t[1])>0)return 0;let n=[...e.matchAll(/in\s+(-?\d+)\s+seconds?/gi)].map(e=>Number(e[1]));return n.length?Math.max(0,Math.min(...n))*1e3:null}function m(e){let t=e==null?f:e+1e3;return Math.min(d,Math.max(u,t))}async function h(e){try{let t=new AbortController,n=setTimeout(()=>t.abort(),5e3),r=()=>t.abort();e?.addEventListener(`abort`,r,{once:!0});try{let e=await fetch(l,{signal:t.signal});return e.ok?p(await e.text()):null}finally{clearTimeout(n),e?.removeEventListener(`abort`,r)}}catch{return null}}var g=e=>/Overpass-feil 429\b/.test(e?.message??``);async function _(e,{signal:t,timeoutMs:n,onProgress:r}={}){let i;for(let l=0;l<a;l++){if(t?.aborted)throw new DOMException(`Avbrutt`,`AbortError`);if(l>0){let e=o[l-1]??o.at(-1);g(i)?(e=Math.max(e,m(await h(t))),r?.(`Overpass er opptatt — venter ${Math.round(e/1e3)} s på ledig plass …`)):r?.(`Henter kartdata … (forsøk ${l+1} av ${a})`),console.warn(`[Overpass] forsøk ${l} feilet (${i?.message??i}) — prøver igjen om ${e} ms`),await c(e,t)}try{return await s(e,{signal:t,timeoutMs:n})}catch(e){if(e?.name===`AbortError`||t?.aborted)throw e;i=e}}throw Error(`Overpass feilet etter ${a} forsøk: ${i?.message??i}`)}function v(e){if(!e)return 0;let t=(e.north+e.south)/2;return Math.abs(e.north-e.south)*111*(Math.abs(e.east-e.west)*111*Math.cos(t*Math.PI/180))}function y(e){if(!e)return r;let t=v(e),n=r+Math.max(0,t-16)*500;return Math.round(Math.min(i,Math.max(r,n)))}function b(e,{timeoutS:t=90,includeBuildings:n=!0}={}){return`
[out:json][timeout:${t}][bbox:${e.south},${e.west},${e.north},${e.east}];
(
  way["highway"~"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|service|living_street)$"];
  way["highway"~"^(motorway_link|trunk_link|primary_link|secondary_link|tertiary_link)$"];
  way["highway"~"^(path|track|bridleway|steps)$"];
  way["highway"~"^(footway|cycleway)$"]["bridge"]["bridge"!~"^no$"];
  way["route"="ferry"];
  way["natural"="water"];
  way["water"];
  way["natural"="coastline"];
  way["waterway"~"^(stream|river|canal|ditch)$"];
  way["natural"="wetland"];
  way["natural"~"^(wood|scree|bare_rock)$"];
  way["landuse"~"^(forest|meadow|grass|farmland)$"];
  way["natural"="glacier"];
  relation["natural"="glacier"];
  node["natural"="glacier"]["name"];
${n?`  way["building"];`:``}
  way["leisure"~"^(park|pitch|playground|stadium|sports_centre|track|horse_racing|ice_rink)$"];
  way["landuse"="cemetery"];
  way["amenity"="grave_yard"];
  relation["landuse"="cemetery"];
  relation["amenity"="grave_yard"];
  way["aeroway"~"^(aerodrome|apron|helipad)$"];
  relation["aeroway"="aerodrome"];
  way["landuse"="recreation_ground"];
  way["building"="stadium"];
  way["sport"="ski_jumping"];
  node["sport"="ski_jumping"];
  relation["leisure"~"^(stadium|sports_centre|track|horse_racing|pitch|ice_rink)$"];
  relation["landuse"="recreation_ground"];
  way["leisure"="nature_reserve"]["name"];
  way["boundary"="protected_area"]["protect_class"~"^(1|1a|1b|4)$"]["name"];
  way["boundary"="national_park"]["name"];
  way["barrier"~"^(fence|wall)$"];
  way["power"~"^(line|minor_line)$"];
  way["place"~"^(island|islet)$"];
  way["aerialway"];
  way["railway"~"^(rail|tram|narrow_gauge|light_rail|subway|funicular|monorail)$"];
  way["piste:type"];
  way["leisure"="track"]["sport"="skiing"];
  node["natural"="peak"];
  node["natural"="saddle"];
  node["natural"="cave_entrance"];
  node["man_made"~"^(adit|mineshaft)$"];
  node["historic"~"^(mine)$"];
  node["place"~"^(locality|hamlet|village|town|city|suburb|neighbourhood|quarter|isolated_dwelling|farm)$"];
  node["amenity"="place_of_worship"];
  node["building"~"^(church|chapel)$"];
  way["amenity"="place_of_worship"];
  way["building"~"^(church|chapel)$"];
  node["amenity"="parking"];
  way["amenity"="parking"];
  node["barrier"~"^(gate|lift_gate|swing_gate|bollard|block|cycle_barrier|cattle_grid)$"];
  node["man_made"="lighthouse"];
  way["man_made"="lighthouse"];
  node["seamark:type"];
  node["leisure"="marina"];
  way["leisure"="marina"];
  node["leisure"="slipway"];
  way["leisure"="slipway"];
  way["natural"="beach"];
  node["amenity"="toilets"];
  node["amenity"="drinking_water"];
  node["highway"="bus_stop"];
  node["railway"~"^(station|halt|tram_stop)$"];
  node["public_transport"="station"];
  node["natural"~"^(bay|cape|strait|shoal|reef|peninsula|isthmus)$"]["name"];
  way["natural"~"^(bay|cape|strait|shoal|reef|peninsula|isthmus)$"]["name"];
  node["place"~"^(island|islet)$"]["name"];
  relation["natural"="water"];
  relation["natural"~"^(bay|strait)$"];
  relation["place"~"^(sea|ocean)$"];
  relation["place"~"^(island|islet)$"];
  relation["piste:type"];
  relation["leisure"="nature_reserve"]["name"];
  relation["boundary"="protected_area"]["protect_class"~"^(1|1a|1b|4)$"]["name"];
  relation["boundary"="national_park"]["name"];
);
out geom;
`.trim()}var x=100;function S(e,{timeoutS:t=90}={}){return`
[out:json][timeout:${t}][bbox:${e.south},${e.west},${e.north},${e.east}];
(
  way["building"];
);
out geom;
`.trim()}async function C(e,{signal:t,query:n,onProgress:r}={}){let i=y(e),a=Math.ceil(i/1e3),o=!n&&v(e)>x,s=_(`data=`+encodeURIComponent(n??b(e,{timeoutS:a,includeBuildings:!o})),{signal:t,timeoutMs:i,onProgress:r});if(!o)return s;let c=_(`data=`+encodeURIComponent(S(e,{timeoutS:a})),{signal:t,timeoutMs:i}).catch(e=>(console.warn(`[Overpass] bygnings-spørringen feilet (${e?.message??e}) — kartet bygges uten bygninger`),null)),[l,u]=await Promise.all([s,c]);if(u?.elements?.length){let e=new Set((l.elements??[]).map(e=>`${e.type}/${e.id}`)),t=u.elements.filter(t=>!e.has(`${t.type}/${t.id}`));l.elements=[...l.elements??[],...t]}return l}function w(e){return`
[out:json][timeout:10][bbox:${e.south},${e.west},${e.north},${e.east}];
(
  way["natural"="coastline"];
  nwr["salt"="yes"];
  nwr["tidal"="yes"];
  nwr["place"~"^(sea|ocean)$"];
  node["natural"~"^(bay|strait)$"]["name"];
  way["natural"~"^(bay|strait)$"]["name"];
  relation["natural"~"^(bay|strait)$"];
  nwr["water"~"^(sea|bay|strait|lagoon|cove)$"];
);
out ids qt 1;
`.trim()}async function T(e,{signal:t}={}){return((await s(`data=`+encodeURIComponent(w(e)),{signal:t,timeoutMs:12e3}))?.elements?.length??0)>0}var E=Object.freeze([{key:`bygning`,selectors:[`way["building"];`]},{key:`kulturminne`,selectors:[`node["historic"];`,`way["historic"];`]},{key:`vei`,selectors:[`way["highway"];`]},{key:`parkering`,selectors:[`node["amenity"="parking"];`,`way["amenity"="parking"];`]},{key:`sted`,selectors:[`node["place"];`]},{key:`holdeplass`,selectors:[`node["highway"="bus_stop"];`,`node["railway"~"^(station|halt|tram_stop)$"];`,`node["public_transport"="station"];`]}]),D=20;function O(e,{timeoutS:t=D}={}){let n=E.map(e=>`(\n  ${e.selectors.join(`
  `)}\n);\nout count;`).join(`
`);return`
[out:json][timeout:${t}][bbox:${e.south},${e.west},${e.north},${e.east}];
${n}
`.trim()}function k(e){let t=(e?.elements??[]).filter(e=>e?.type===`count`),n={};return E.forEach((e,r)=>{let i=Number(t[r]?.tags?.total);n[e.key]=Number.isFinite(i)&&i>=0?i:0}),n}function A(e,t){let n=v(t);if(!e?.length||!(n>0))return null;let r=Object.fromEntries(E.map(e=>[e.key,0]));for(let{type:t,tags:n}of e){if(!n)continue;let e=t===`way`,i=t===`node`;e&&n.building&&r.bygning++,n.historic&&(e||i)&&r.kulturminne++,e&&n.highway&&r.vei++,n.amenity===`parking`&&(e||i)&&r.parkering++,i&&n.place&&r.sted++,i&&(n.highway===`bus_stop`||n.public_transport===`station`||/^(station|halt|tram_stop)$/.test(n.railway??``))&&r.holdeplass++}return{counts:r,arealKm2:n,perKm2:j(r)/n}}function j(e){return Object.values(e??{}).reduce((e,t)=>e+(Number.isFinite(t)?t:0),0)}async function M(t,{signal:n,timeoutMs:r=12e3}={}){if(!t||![t.south,t.west,t.north,t.east].every(Number.isFinite))return null;let i=v(t);if(!(i>0))return null;try{let a=Math.min(D,Math.ceil(r/1e3)),o=`data=`+encodeURIComponent(O(t,{timeoutS:a})),[c,l]=await Promise.all([s(o,{signal:n,timeoutMs:r}),e(t,{signal:n,timeoutMs:Math.min(r,8e3),retries:0}).catch(()=>null)]),u=k(c);return Number.isFinite(l)&&l>=0&&(u.fredet=l),{counts:u,arealKm2:i,perKm2:j(u)/i}}catch(e){return n?.aborted||console.warn(`[tetthet] sondering feilet (${e?.message??e}) — bygger med full detalj`),null}}var N=new Map,P=`lende-density-`,F=2592e6,I=40;function L(e){if(!e)return null;let t=e=>(Math.round(e*100)/100).toFixed(2);return`${t(e.south)},${t(e.west)},${t(e.north)},${t(e.east)}`}function R(e){let t=N.get(e);if(t)return t;try{let t=localStorage.getItem(P+e);if(!t)return null;let n=JSON.parse(t);if(!n||typeof n!=`object`||!Number.isFinite(n.ts)||Date.now()-n.ts>F)return null;let r={counts:n.counts,arealKm2:n.arealKm2,perKm2:n.perKm2};return N.set(e,r),r}catch{return null}}function z(e,t){N.size>=I&&N.delete(N.keys().next().value),N.set(e,t);try{localStorage.setItem(P+e,JSON.stringify({...t,ts:Date.now()}))}catch{}}async function B(e,t={}){let n=L(e);if(!n)return null;let r=R(n);if(r)return r;let i=await M(e,t);return i&&z(n,i),i}export{T as i,A as n,C as r,B as t};