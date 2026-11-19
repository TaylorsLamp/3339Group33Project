<template>
  <form class="search-bar" @submit.prevent="submit">
    <label>
      <span>Search {{ label }} by</span>
      <select v-model="selected" @change="values = {}">
        <option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
      </select>
    </label>
    <label v-for="field in active.fields" :key="field.key">
      <span>{{ field.label }}</span>
      <input v-model="values[field.key]" :type="field.type || 'text'" :placeholder="field.placeholder || ''" />
    </label>
    <div class="search-actions">
      <button type="submit" class="primary-button">Search {{ label }}</button>
      <button type="button" class="secondary-button" @click="clear">Clear Search</button>
    </div>
  </form>
</template>
<script setup>
import { computed, ref } from 'vue'
const props = defineProps({ label: { type: String, required: true }, options: { type: Array, required: true } })
const emit = defineEmits(['search', 'clear'])
const selected = ref(props.options[0].value)
const values = ref({})
const active = computed(() => props.options.find(option => option.value === selected.value) || props.options[0])
function submit() {
  const payload = { searchBy: selected.value }
  for (const field of active.value.fields) payload[field.key] = values.value[field.key]?.trim() || ''
  emit('search', payload)
}
function clear() {
  selected.value = props.options[0].value
  values.value = {}
  emit('clear')
}
</script>
