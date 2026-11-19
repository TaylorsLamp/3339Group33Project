import { ref } from 'vue'
export function useApi(apiCall, { immediate = false } = {}) {
  const data = ref(null)
  const loading = ref(immediate)
  const error = ref(null)
  let sequence = 0
  let lastArgs = []
  async function execute(...args) {
    // Retry buttons call execute() again without losing the failed search.
    if (args.length) lastArgs = args
    const current = ++sequence
    loading.value = true
    error.value = null
    try {
      const result = await apiCall(...lastArgs)
      if (current === sequence) data.value = result
      return current === sequence ? result : null
    } catch (failure) {
      if (current === sequence) error.value = failure.message
      return null
    } finally {
      if (current === sequence) loading.value = false
    }
  }
  return { data, loading, error, execute }
}
