<script setup>
// En liten bit av kartet: laget vist med sitt eget symbol, og hake når det er på.
defineProps({
  lag: { type: String, required: true },
  paa: { type: Boolean, default: false },
})

const FLATE = {
  vann: '#a4d8f0', skog: '#b5d99c', aapen: '#f6e3a4', aker: '#f3d27a', myr: '#dcecf3', isbre: '#f4f9fc',
  strand: '#f3e2b3', naturreservat: '#cfe8b4', bymasse: '#c9c2b6', kirkegard: '#d5dfc0', baner: '#8fca7a',
  flyplass: '#d2d0d6', slalombakke: '#dff0fa', idrettsanlegg: '#9fd18b',
}
const KANT = { vann: '#2a86b8', isbre: '#7fb1cc', naturreservat: '#3f8f3a', slalombakke: '#7fb1cc' }
const LINJE = {
  sti: ['#1c1a17', 2.4, '4.500 2.500'], kontur: ['#b0693a', 1.5], bekk: ['#2a8cc4', 2], stupkant: ['#1c1a17', 2.6],
  'vei-stor': ['#d98a1f', 5], 'vei-liten': ['#c9a26a', 3.4], 'vei-skogs': ['#6b5a45', 2.2, '7 2.500'], tog: ['#1c1a17', 3.2, '5 3'],
  linje: ['#4b463e', 1.6, '2 2'], kraftlinje: ['#4b463e', 1.4], spor: ['#d3127c', 2.8], lysloype: ['#2467c9', 2.6, '6 3'],
  heistrase: ['#4b463e', 1.6], batrute: ['#2467c9', 1.8, '3 3'], kai: ['#1c1a17', 3.4], dybde: ['#2a86b8', 1.5],
}
const TEGN = {
  parkering: ['P', '#1f5d8a'], holdeplass: ['H', '#1f5d8a'], veinummer: ['E18', '#2c7a3f'],
  'sjo-poi': ['✦', '#1f6d99'], vannstasjon: ['≈', '#1f6d99'],
}
const NAVN = { navn: 'Aa', 'stedsnavn-major': 'By', 'stedsnavn-mid': 'Bygd', 'stedsnavn-minor': 'gård', 'sjo-navn': 'Vik' }
const paaVann = ['batrute', 'kai', 'dybde', 'sjo-navn']
const IKON = {
  bygning: 'M8 18V10h7v8zM19 13h5v5h-5z',
  stein: 'M9 17l3-6 5-1 4 7z',
  kirke: 'M15 5v5M12.500 7.500h5M10 19v-6l5-3 5 3v6z',
  kulturminne: 'M15 6l8 5H7zM9 12v6M13 12v6M17 12v6M21 12v6M7 19h16',
  'fredet-kulturminne': 'M9 7l6 6 6-6M9 18l6-6 6 6',
  bro: 'M5 9l3 3h14l3-3M5 18l3-3h14l3 3',
  bom: 'M7 18V9M7 11h17M12 9l-2 4M17 9l-2 4',
}
</script>

<template>
  <span class="prove" :class="{ paa }">
    <svg aria-hidden="true" viewBox="0 0 30 24" width="38" height="30">
      <rect width="30" height="24" :fill="paaVann.includes(lag) ? '#a4d8f0' : '#fbf8ef'"/>
      <path v-if="FLATE[lag]" d="M-1 8C6 3 11 10 17 7s9-5 14-2v20H-1z" :fill="FLATE[lag]"
            :stroke="KANT[lag] ?? 'none'" stroke-width="1.4"/>
      <path v-if="lag === 'myr'" d="M4 12h9M10 16h11M17 12h8M5 20h9" stroke="#2a86b8" stroke-width="1.3"/>
      <template v-else-if="LINJE[lag]">
        <path v-if="lag === 'kontur' || lag === 'dybde'" d="M-1 8C8 0 14 10 31 3M-1 21C8 13 16 23 31 16"
              fill="none" :stroke="LINJE[lag][0]" stroke-width="1"/>
        <path d="M-1 15C7 6 14 18 31 9" fill="none" :stroke="LINJE[lag][0]" :stroke-width="LINJE[lag][1]"
              :stroke-dasharray="LINJE[lag][2]"/>
        <path v-if="lag === 'stupkant'" d="M6 12v5M12 13v5M18 13v5M24 11v5" stroke="#1c1a17" stroke-width="1.6"/>
      </template>
      <template v-else-if="TEGN[lag]">
        <rect x="6" y="4" width="18" height="16" rx="3" :fill="TEGN[lag][1]"/>
        <text x="15" y="16" text-anchor="middle" :font-size="TEGN[lag][0].length > 1 ? 8.5 : 12" font-weight="700" fill="#fff">{{ TEGN[lag][0] }}</text>
      </template>
      <text v-else-if="NAVN[lag]" x="15" y="16.500" text-anchor="middle" font-size="11"
            :font-style="lag === 'sjo-navn' ? 'italic' : 'normal'"
            :fill="lag === 'sjo-navn' ? '#0f4f78' : '#1c1a17'" font-weight="600">{{ NAVN[lag] }}</text>
      <path v-else-if="IKON[lag]" :d="IKON[lag]" stroke="#1c1a17" stroke-width="1.7" stroke-linejoin="round"
            :fill="lag === 'bygning' || lag === 'stein' || lag === 'kirke' ? '#1c1a17' : 'none'"/>
    </svg>
    <span v-if="paa" class="hake">
      <svg aria-hidden="true" viewBox="0 0 12 12" width="10" height="10"><path d="M2.500 6.300l2.400 2.400 4.600-5.200" fill="none"
        stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </span>
  </span>
</template>

<style scoped>
.prove { position: relative; order: -1; flex: none; width: 38px; height: 30px; }
.prove > svg { display: block; border-radius: 6px; filter: grayscale(1); opacity: .45; }
.prove.paa > svg { filter: none; opacity: 1; }
.hake {
  position: absolute; right: -6px; bottom: -6px; width: 16px; height: 16px; border-radius: 50%;
  display: grid; place-items: center; background: var(--color-aksent-600); color: var(--color-on-aksent);
  box-shadow: 0 0 0 2px var(--color-modal);
}
</style>
