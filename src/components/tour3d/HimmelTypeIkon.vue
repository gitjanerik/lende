<script setup>
defineProps({
  type: { type: String, default: 'stjerne' },
})
</script>

<template>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
       stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
       class="inline-block w-[1.1em] h-[1.1em] align-[-0.18em] shrink-0" :data-himmel-ikon="type">
    <template v-if="type === 'sol'">
      <circle cx="12" cy="12" r="4"/>
      <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/>
    </template>
    <path v-else-if="type === 'mane'" d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>
    <template v-else-if="type === 'planet'">
      <circle cx="12" cy="12" r="5.5"/>
      <path d="M17.2 9.6c2.7-.4 4.5 0 4.8 1 .5 1.7-3.6 4.3-9 5.800s-10.4 1.4-10.9-.3c-.3-1 .9-2.3 3.1-3.6"/>
    </template>
    <template v-else-if="type === 'formasjon'">
      <path d="M5 17l5-8 5 5 4-9" stroke-width="1.5"/>
      <circle cx="5" cy="17" r="1.6" fill="currentColor"/><circle cx="10" cy="9" r="1.6" fill="currentColor"/>
      <circle cx="15" cy="14" r="1.6" fill="currentColor"/><circle cx="19" cy="5" r="1.6" fill="currentColor"/>
    </template>
    <path v-else d="M12 3c.6 5 2 8.4 9 9-7 .6-8.4 4-9 9-.6-5-2-8.4-9-9 7-.6 8.4-4 9-9z"/>
  </svg>
</template>
