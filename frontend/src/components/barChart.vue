<template>
  <div class="chart-card"><canvas ref="canvas" role="img" aria-label="Event attendance chart. The same data is available in the preceding table."></canvas></div>
</template>
<script setup>
import { ref } from 'vue'
import { useChart } from '../composables/useChart'
const props = defineProps({ label: { type: Array, default: () => [] }, chartData: { type: Array, default: () => [] } })
const canvas = ref(null)
useChart(canvas, props, 'bar', 'Event attendance')
</script>
