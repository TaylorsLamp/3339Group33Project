<template>
  <section class="page-section">
    <h1>Find Events</h1>
    <SearchBar label="Event" :options="searchOptions" @search="execute" @clear="execute(null)" />
    <p v-if="loading" role="status">Loading events...</p>
    <div v-else-if="error" role="alert">
      <p>{{ error }}</p>
      <button type="button" class="secondary-button" @click="execute()">Retry</button>
    </div>
    <DataTable v-else caption="Events" :columns="columns" :rows="rows" @row-click="openRow" />
  </section>
</template>
<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getEvents, searchEvents } from '../api/api'
import { useApi } from '../composables/useApi'
import DataTable from '../components/DataTable.vue'
import SearchBar from '../components/SearchBar.vue'
import { formatDate } from '../utils/formatDate'
const router = useRouter()
const { data, loading, error, execute } = useApi(query => query ? searchEvents(query) : getEvents(), { immediate: true })
const searchOptions = [
  { value: 'name', label: 'Event Name', fields: [{ key: 'name', label: 'Event name' }] },
  { value: 'date', label: 'Event Date', fields: [{ key: 'eventDate', label: 'Event date', type: 'date' }] }
]
const columns = [{ label: 'Event Name', field: 'name' }, { label: 'Event Date', field: 'date', render: row => formatDate(row.date) }, { label: 'Event Address', field: 'address.line1' }]
const rows = computed(() => data.value || [])
const openRow = row => router.push({ name: 'eventdetails', params: { id: row._id } })
onMounted(() => execute(null))
</script>
