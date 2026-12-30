import { ref } from 'vue'

// Det knappene og visningene trenger av Lende-chatten: om den er åpen, og hvilket
// kart brukeren ser på. Modellen og verktøyene (useLendeChat) lastes først når
// chatten åpnes, så importer dem aldri herfra.
const chatOpen = ref(false)
const error = ref('')
const context = ref(null)

function openChat() {
  error.value = ''
  chatOpen.value = true
}

function closeChat() {
  chatOpen.value = false
}

function setChatContext(ctx) {
  context.value = ctx
}

export function useChatTilstand() {
  return { chatOpen, error, context, openChat, closeChat, setChatContext }
}
