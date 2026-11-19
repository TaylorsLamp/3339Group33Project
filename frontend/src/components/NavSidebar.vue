<template>
  <div>
    <button type="button" class="menu-toggle" :aria-expanded="expanded" aria-controls="primary-navigation" @click="expanded = !expanded">Menu</button>
    <aside id="primary-navigation" class="sidebar" :class="{ 'is-open': expanded }">
      <img class="sidebar-logo" :src="personaLogo" alt="Data Platform" />
      <nav aria-label="Main navigation">
        <RouterLink v-for="link in links" :key="link.to" :to="link.to" @click="expanded = false">{{ link.label }}</RouterLink>
        <button v-if="user.isLoggedIn" type="button" @click="logout">Logout</button>
      </nav>
    </aside>
  </div>
</template>
<script setup>
import { computed, ref } from 'vue'
import { useLoggedInUserStore } from '../store/loggedInUser'
import personaLogo from '../assets/DanPersona.svg'
const user = useLoggedInUserStore()
const expanded = ref(false)
const links = computed(() => {
  if (!user.isLoggedIn) return [{ to: '/login', label: 'Login' }]
  const result = [{ to: '/', label: 'Dashboard' }]
  if (user.role === 'editor') result.push(
    { to: '/clientform', label: 'Client Intake Form' },
    { to: '/eventform', label: 'Create Event' },
    { to: '/serviceform', label: 'Create Service' }
  )
  return [...result, { to: '/findclient', label: 'Find Client' }, { to: '/findevents', label: 'Find Event' }, { to: '/findservice', label: 'Find Service' }]
})
function logout() { expanded.value = false; user.logout() }
</script>
