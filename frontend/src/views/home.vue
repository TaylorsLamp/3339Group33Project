<template>
  <section class="page-section">
    <h1>Dashboard</h1>
    <section aria-labelledby="attendance-title">
      <h2 id="attendance-title">Events Attendance</h2>
      <p v-if="attendance.loading.value" role="status">Loading event attendance...</p>
      <div v-else-if="attendance.error.value" role="alert"><p>{{ attendance.error.value }}</p><button @click="attendance.execute()">Retry</button></div>
      <template v-else>
        <DataTable caption="Recent event attendance" :columns="attendanceColumns" :rows="recentEvents" @row-click="openEvent" />
        <AttendanceChart v-if="recentEvents.length" :label="labels" :chart-data="chartData" />
      </template>
    </section>
    <section aria-labelledby="zip-title">
      <h2 id="zip-title">Clients by ZIP Code</h2>
      <p v-if="zip.loading.value" role="status">Loading client ZIP totals...</p>
      <div v-else-if="zip.error.value" role="alert"><p>{{ zip.error.value }}</p><button @click="zip.execute()">Retry</button></div>
      <template v-else>
        <DataTable caption="Clients by ZIP code" :columns="zipColumns" :rows="zips" />
        <ZipChart v-if="zips.length" :label="zipLabels" :chart-data="zipChartData" />
      </template>
    </section>
  </section>
</template>
<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AttendanceChart from '../components/barChart.vue'
import ZipChart from '../components/donutZipChart.vue'
import DataTable from '../components/DataTable.vue'
import { getAttendance, getClientsByZipCode } from '../api/api'
import { useApi } from '../composables/useApi'
import { formatDate } from '../utils/formatDate'
const router = useRouter()
const attendance = useApi(getAttendance, { immediate: true })
const zip = useApi(getClientsByZipCode, { immediate: true })
const recentEvents = computed(() => attendance.data.value || [])
const zips = computed(() => zip.data.value || [])
const labels = computed(() => recentEvents.value.map(item => `${item.name} (${formatDate(item.date)})`))
const chartData = computed(() => recentEvents.value.map(item => item.attendees.length))
const zipLabels = computed(() => zips.value.map(item => item._id))
const zipChartData = computed(() => zips.value.map(item => item.count))
const attendanceColumns = [
  { label: 'Event Name', field: 'name' },
  { label: 'Event Date', field: 'date', render: row => formatDate(row.date) },
  { label: 'Number of Attendees', field: 'attendees', render: row => row.attendees.length, sortValue: row => row.attendees.length }
]
const zipColumns = [{ label: 'ZIP code', field: '_id' }, { label: 'Client count', field: 'count' }]
const openEvent = event => router.push('/eventdetails/' + event._id)
onMounted(() => { attendance.execute(); zip.execute() })
</script>
