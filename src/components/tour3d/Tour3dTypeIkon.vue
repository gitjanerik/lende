<script setup>
defineProps({
  type: { type: String, default: 'sted' },
})
</script>

<template>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
       stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" :data-type-ikon="type">
    <path v-if="type === 'topp'" d="M2.5 20l6.5-12 4 7 2.5-4 6 9z"/>
    <path v-else-if="type === 'vann'" d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>
    <template v-else-if="type === 'hytte'">
      <path d="M3 11l9-7 9 7"/><path d="M5.5 9.500V20h13V9.5"/><path d="M10 20v-5h4v5"/>
    </template>
    <template v-else-if="type === 'kirke'">
      <path d="M12 2v5M10 4.500h4"/><path d="M7 21v-9l5-5 5 5v9z"/>
      <path d="M10.5 21v-4a1.5 1.5 0 0 1 3 0v4"/>
    </template>
    <template v-else-if="type === 'naturreservat'">
      <path d="M20 4c0 10-5 15-14 15-1-9 4-15 14-15z"/><path d="M4 21l9-10"/>
    </template>
    <template v-else-if="type === 'kulturminne'">
      <path d="M3 9l9-5 9 5z"/><path d="M6 9v8M10 9v8M14 9v8M18 9v8"/><path d="M4 20h16"/>
    </template>
    <template v-else-if="type === 'vannstasjon'">
      <path d="M12 3v11"/><path d="M12 5h3M12 8h2M12 11h3"/>
      <path d="M3 18c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4.5 0 3 1.5 4.5 0"/>
    </template>
    <template v-else-if="type === 'bru'">
      <path d="M2 16h20"/><path d="M7 20V5M17 20V5"/><path d="M2 13c2.500-1 4-4 5-8 2 9 8 9 10 0 1 4 2.500 7 5 8"/>
    </template>
    <template v-else-if="type === 'område'">
      <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>
    </template>
    <template v-else-if="type === 'veipunkt'">
      <path d="M5 21V4"/><path d="M5 4h12l-2.5 4 2.5 4H5"/>
    </template>
    <template v-else-if="type === 'parkering'">
      <rect x="4" y="4" width="16" height="16" rx="3"/><path d="M10 17V8h3a2.5 2.5 0 0 1 0 5h-3"/>
    </template>
    <template v-else-if="type === 'rast'">
      <path d="M5 8h14"/><path d="M8.5 8l-3 11M15.5 8l3 11"/><path d="M3 13.500h18"/>
    </template>
    <template v-else-if="type === 'dyp'">
      <path d="M5.5 8h10a2 2 0 0 1 2 2v3a3 3 0 0 1-3 3h-2l-2-2.5-2 2.5h-2a3 3 0 0 1-3-3v-3a2 2 0 0 1 2-2z"/>
      <path d="M12.5 20h4a4 4 0 0 0 4-4V4"/>
    </template>
    <template v-else>
      <path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>
    </template>
  </svg>
</template>
