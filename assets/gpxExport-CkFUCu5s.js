import{c as e,n as t}from"./utm-Dj2gjbgn.js";function n(e){return String(e).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&apos;`})[e])}function r(t,r,i=`Lende tur`){if(!t?.points?.length)return``;let a=new Date(t.opprettet??Date.now()).toISOString(),o=n(t.navn||`Tur `+new Date(t.opprettet??Date.now()).toLocaleString(`no-NO`)),s=t.points.map(t=>{let n=e(t.x,t.y,r),i=new Date(t.t).toISOString(),a=t.accM==null?``:`\n        <hdop>${(t.accM/5).toFixed(1)}</hdop>`;return`      <trkpt lat="${n.lat.toFixed(7)}" lon="${n.lon.toFixed(7)}">
        <time>${i}</time>${a}
      </trkpt>`}).join(`
`);return`<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Lende"
     xmlns="http://www.topografix.com/GPX/1/1"
     xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
     xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd">
  <metadata>
    <name>${n(i)}</name>
    <time>${a}</time>
  </metadata>
  <trk>
    <name>${o}</name>
    <trkseg>
${s}
    </trkseg>
  </trk>
</gpx>
`}function i(e){if(!e?.points?.length)return``;let t=new Date(e.opprettet??Date.now()),r=t.toISOString(),i=n(e.navn||`Rute`),a=e.points.map(([e,t,n])=>{let r=Number.isFinite(n)?`\n      <ele>${n.toFixed(1)}</ele>`:``;return`    <rtept lat="${t.toFixed(7)}" lon="${e.toFixed(7)}">${r}
    </rtept>`}).join(`
`);return`<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Lende"
     xmlns="http://www.topografix.com/GPX/1/1"
     xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
     xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd">
  <metadata>
    <name>${i}</name>
    <copyright author="OpenStreetMap contributors">
      <year>${t.getUTCFullYear()}</year>
      <license>https://opendatacommons.org/licenses/odbl/1-0/</license>
    </copyright>
    <time>${r}</time>
  </metadata>
  <rte>
    <name>${i}</name>
${a}
  </rte>
</gpx>
`}function a({navn:e=`Lende`,opprettet:t=Date.now(),punkter:r=[],stier:i=[],spor:a=[]}={}){if(!r.length&&!i.length&&!a.length)return``;let o=new Date(t).toISOString(),s=(e,t)=>`lat="${e.toFixed(7)}" lon="${t.toFixed(7)}"`,c=e=>Number.isFinite(e)?`<ele>${e.toFixed(1)}</ele>`:``,l=r.filter(e=>Number.isFinite(e?.lat)&&Number.isFinite(e?.lon)).map(e=>`  <wpt ${s(e.lat,e.lon)}>${c(e.ele)}<name>${n(e.navn||`Punkt`)}</name>${e.type?`<type>${n(e.type)}</type>`:``}</wpt>`),u=(e,t)=>`  <trk>\n    <name>${n(e)}</name>\n    <trkseg>\n${t.join(`
`)}\n    </trkseg>\n  </trk>`,d=i.filter(e=>e?.points?.length>1).map(e=>u(e.navn||`Sti`,e.points.map(([e,t,n])=>`      <trkpt ${s(t,e)}>${c(n)}</trkpt>`))),f=a.filter(e=>e?.points?.length>1).map(e=>u(e.navn||`GPS-spor`,e.points.map(e=>`      <trkpt ${s(e.lat,e.lon)}>${Number.isFinite(e.t)?`<time>${new Date(e.t).toISOString()}</time>`:``}</trkpt>`)));return`<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Lende"
     xmlns="http://www.topografix.com/GPX/1/1"
     xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
     xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd">
  <metadata>
    <name>${n(e)}</name>
    <copyright author="OpenStreetMap contributors">
      <year>${new Date(t).getUTCFullYear()}</year>
      <license>https://opendatacommons.org/licenses/odbl/1-0/</license>
    </copyright>
    <time>${o}</time>
  </metadata>
${[...l,...d,...f].join(`
`)}
</gpx>
`}function o(e){u(a(e),l(e?.navn))}function s(e,t,n,i){u(r(e,t,n),i??l(n))}function c(e){u(i(e),l(e?.navn))}function l(e){return`${(e||`tur`).replace(/[^a-z0-9æøå]+/gi,`-`).replace(/^-|-$/g,``).toLowerCase()||`tur`}.gpx`}function u(e,t){if(!e)return;let n=new Blob([e],{type:`application/gpx+xml`}),r=URL.createObjectURL(n),i=document.createElement(`a`);i.href=r,i.download=t,document.body.appendChild(i),i.click(),document.body.removeChild(i),setTimeout(()=>URL.revokeObjectURL(r),1e3)}function d(e,n=1){let r=e?.points;if(!r||r.length<2)return 0;let i=0;for(let e=1;e<r.length;e++){let t=r[e].x-r[e-1].x,n=r[e].y-r[e-1].y;i+=Math.hypot(t,n)}return t(i,n)}function f(e){let t=e?.points;return!t||t.length<2?0:t[t.length-1].t-t[0].t}export{d as a,f as i,o as n,c as r,s as t};