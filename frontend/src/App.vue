<template>
  <div class="app-layout">
    <a class="skip-link" href="#page-content">Skip to content</a>
    <NavSidebar />
    <div class="app-content">
      <header class="organization-header"><p>{{ orgName }}</p></header>
      <main id="page-content" tabindex="-1"><RouterView /></main>
    </div>
  </div>
</template>
<script setup>
import { onMounted, ref } from 'vue'
import { useToast } from 'vue-toastification'
import NavSidebar from './components/NavSidebar.vue'
import { getOrgName } from './api/api'
import { errorMessage } from './utils/errors'
const orgName = ref('Data Platform')
const toast = useToast()
onMounted(async () => {
  try { orgName.value = await getOrgName() }
  catch (error) {
    toast.error(errorMessage(error))
    console.error('Unable to load organization name', error)
  }
})
</script>
