<template>
  <section class="page-section">
    <h1>Find Services</h1>
    <SearchBar label="Service" :options="searchOptions" @search="execute" @clear="execute(null)" />
    <p v-if="loading" role="status">Loading services...</p>
    <div v-else-if="error" role="alert">
      <p>{{ error }}</p>
      <button type="button" class="secondary-button" @click="execute()">Retry</button>
    </div>
    <DataTable v-else caption="Services" :columns="columns" :rows="rows" @row-click="openRow" />
  </section>
</template>
<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getServices, searchServices } from '../api/api'
import { useApi } from '../composables/useApi'
import DataTable from '../components/DataTable.vue'
import SearchBar from '../components/SearchBar.vue'

const router = useRouter()
const { data, loading, error, execute } = useApi(query => query ? searchServices(query) : getServices(), { immediate: true })
const searchOptions = [
  { value: 'name', label: 'Service Name', fields: [{ key: 'name', label: 'Service name' }] },
  { value: 'description', label: 'Service Description', fields: [{ key: 'description', label: 'Description' }] }
]
const columns = [{ label: 'Service Name', field: 'name' }, { label: 'Description', field: 'description' }]
const rows = computed(() => data.value || [])
const openRow = row => router.push({ name: 'servicedetails', params: { id: row._id } })
onMounted(() => execute(null))
</script>
