<template>
  <div class="data-table">
    <div class="table-scroll">
      <table>
        <caption>{{ caption }}</caption>
        <thead><tr>
          <th v-for="column in columns" :key="column.field" scope="col" :aria-sort="sortField === column.field ? (direction === 'asc' ? 'ascending' : 'descending') : 'none'">
            <button type="button" @click="sort(column.field)">{{ column.label }} <span aria-hidden="true">{{ sortField === column.field ? (direction === 'asc' ? '↑' : '↓') : '' }}</span></button>
          </th>
        </tr></thead>
        <tbody>
          <tr v-if="!rows.length"><td :colspan="columns.length">No results</td></tr>
          <tr v-for="row in visibleRows" :key="row._id || row.id || JSON.stringify(row)" :tabindex="interactive ? 0 : undefined" :class="{ 'interactive-row': interactive }" @click="activate(row)" @keydown.enter.prevent="activate(row)" @keydown.space.prevent="activate(row)">
            <td v-for="column in columns" :key="column.field">
              <slot :name="'cell-' + column.field" :row="row" :value="cell(column, row)">{{ cell(column, row) }}</slot>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="pagination">
      <span aria-live="polite">Showing {{ first }}-{{ last }} of {{ rows.length }}</span>
      <div><button type="button" :disabled="page === 1" @click="page--">Previous</button> <span>Page {{ page }} of {{ pages }}</span> <button type="button" :disabled="page === pages" @click="page++">Next</button></div>
    </div>
  </div>
</template>
<script setup>
import { computed, getCurrentInstance, ref, watch } from 'vue'
const props = defineProps({ columns: { type: Array, required: true }, rows: { type: Array, required: true }, caption: { type: String, default: 'Results' } })
const emit = defineEmits(['row-click'])
const instance = getCurrentInstance()
const interactive = computed(() => Boolean(instance.vnode.props?.onRowClick))
const page = ref(1)
const sortField = ref(null)
const direction = ref(null)
const pageSize = 10
const field = (row, key) => key.split('.').reduce((value, part) => value?.[part], row)
const cell = (column, row) => column.render ? column.render(row) : field(row, column.field) ?? ''
const sortedRows = computed(() => {
  if (!sortField.value) return props.rows
  const column = props.columns.find(item => item.field === sortField.value)
  const value = row => column.sortValue ? column.sortValue(row) : field(row, column.field)
  return [...props.rows].sort((a, b) => {
    const left = value(a), right = value(b)
    const result = typeof left === 'number' && typeof right === 'number' ? left - right : String(left ?? '').localeCompare(String(right ?? ''), undefined, { numeric: true, sensitivity: 'base' })
    return direction.value === 'asc' ? result : -result
  })
})
const pages = computed(() => Math.max(1, Math.ceil(props.rows.length / pageSize)))
const visibleRows = computed(() => sortedRows.value.slice((page.value - 1) * pageSize, page.value * pageSize))
const first = computed(() => props.rows.length ? (page.value - 1) * pageSize + 1 : 0)
const last = computed(() => Math.min(page.value * pageSize, props.rows.length))
function sort(key) {
  if (sortField.value !== key) { sortField.value = key; direction.value = 'asc' }
  else if (direction.value === 'asc') direction.value = 'desc'
  else { sortField.value = null; direction.value = null }
  page.value = 1
}
function activate(row) { if (interactive.value) emit('row-click', row) }
watch(() => props.rows, () => { page.value = 1; sortField.value = null; direction.value = null })
watch(pages, count => { page.value = Math.min(page.value, count) })
</script>
