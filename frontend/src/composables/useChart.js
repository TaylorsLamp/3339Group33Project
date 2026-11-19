import { onBeforeUnmount, onMounted, shallowRef, watch } from 'vue'
import { Chart, registerables } from 'chart.js'
Chart.register(...registerables)
export function useChart(canvas, props, type, title) {
  const instance = shallowRef(null)
  const chartData = () => ({ labels: [...props.label], datasets: [{ borderWidth: 1, data: [...props.chartData] }] })
  onMounted(() => {
    instance.value = new Chart(canvas.value, {
      type, data: chartData(),
      options: { responsive: true, maintainAspectRatio: true, plugins: { legend: { display: false }, title: { display: true, text: title } }, ...(type === 'bar' ? { scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } } : {}) }
    })
  })
  watch(() => [props.label, props.chartData], () => {
    if (instance.value) { instance.value.data = chartData(); instance.value.update() }
  }, { deep: true })
  onBeforeUnmount(() => { instance.value?.destroy(); instance.value = null })
  return instance
}
