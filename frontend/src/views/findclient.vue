<template>
  <section class="page-section">
    <h1>Find Clients</h1>
    <SearchBar label="Client" :options="searchOptions" @search="execute" @clear="execute(null)" />
    <p v-if="loading" role="status">Loading clients...</p>
    <div v-else-if="error" role="alert">
      <p>{{ error }}</p>
      <button type="button" class="secondary-button" @click="execute()">Retry</button>
    </div>
    <DataTable v-else caption="Clients" :columns="columns" :rows="rows" @row-click="openRow" />
  </section>
</template>
<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getClients, searchClients } from '../api/api'
import { useApi } from '../composables/useApi'
import DataTable from '../components/DataTable.vue'
import SearchBar from '../components/SearchBar.vue'

const router = useRouter()
const { data, loading, error, execute } = useApi(query => query ? searchClients(query) : getClients(), { immediate: true })
const searchOptions = [
  { value: 'name', label: 'Client Name', fields: [{ key: 'firstName', label: 'First name' }, { key: 'lastName', label: 'Last name' }] },
  { value: 'number', label: 'Client Number', fields: [{ key: 'phoneNumber', label: 'Phone number' }] }
]
const columns = [{ label: 'Name', field: '_name' }, { label: 'Phone number', field: 'phoneNumber.primary' }, { label: 'City', field: 'address.city' }]
const rows = computed(() => (data.value || []).map(client => ({ ...client, _name: [client.firstName, client.lastName].filter(Boolean).join(' ') })))
const openRow = row => router.push({ name: 'clientdetails', params: { id: row._id } })
onMounted(() => execute(null))
</script>
