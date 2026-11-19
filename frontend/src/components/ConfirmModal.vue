<template>
  <Teleport to="body">
    <div v-if="open" class="modal-backdrop">
      <section ref="dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-description" class="confirm-dialog" @keydown="handleKey">
        <h2 id="confirm-title">Confirm deletion</h2>
        <p id="confirm-description">{{ message }}</p>
        <div class="search-actions">
          <button ref="cancelButton" type="button" class="secondary-button" @click="close(false)">Cancel</button>
          <button type="button" class="primary-button" @click="close(true)">Delete</button>
        </div>
      </section>
    </div>
  </Teleport>
</template>
<script setup>
import { nextTick, onBeforeUnmount, ref } from 'vue'
const open = ref(false)
const message = ref('')
const dialog = ref(null)
const cancelButton = ref(null)
let resolveConfirmation
let previousFocus
let previousOverflow
async function confirm(text) {
  if (open.value) return false
  previousFocus = document.activeElement
  previousOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'
  message.value = text
  open.value = true
  const answer = new Promise(resolve => { resolveConfirmation = resolve })
  await nextTick()
  cancelButton.value?.focus()
  return answer
}
function close(answer) {
  if (!open.value) return
  open.value = false
  document.body.style.overflow = previousOverflow
  resolveConfirmation?.(answer)
  previousFocus?.focus()
}
function handleKey(event) {
  if (event.key === 'Escape') { event.preventDefault(); close(false) }
  if (event.key !== 'Tab') return
  const buttons = dialog.value.querySelectorAll('button')
  const first = buttons[0], last = buttons[buttons.length - 1]
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
}
onBeforeUnmount(() => close(false))
defineExpose({ confirm })
</script>
