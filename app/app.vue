<script setup lang="ts">
import { toolBySlug, tools } from '~/data/tool-registry'
const route = useRoute()
const { favorites, recent, remember } = useToolPreferences()
function rememberRoute() {
  const parts = route.path.split('/')
  if ((parts[1] === 'images' || parts[1] === 'pdf') && parts[2]) {
    const tool = toolBySlug(parts[1], parts[2])
    if (tool) remember(tool.id)
  }
}
onMounted(() => {
  try {
    const ids = new Set(tools.map(tool => tool.id))
    const savedFavorites: unknown = JSON.parse(localStorage.getItem('filekit:favorites') || '[]')
    const savedRecent: unknown = JSON.parse(localStorage.getItem('filekit:recent') || '[]')
    favorites.value = Array.isArray(savedFavorites) ? savedFavorites.filter((id): id is string => typeof id === 'string' && ids.has(id)) : []
    recent.value = Array.isArray(savedRecent) ? savedRecent.filter((id): id is string => typeof id === 'string' && ids.has(id)).slice(0, 8) : []
  } catch { favorites.value = []; recent.value = [] }
  rememberRoute()
})
watch(() => route.path, rememberRoute)
watch(favorites, value => { if (import.meta.client) localStorage.setItem('filekit:favorites', JSON.stringify(value)) })
watch(recent, value => { if (import.meta.client) localStorage.setItem('filekit:recent', JSON.stringify(value)) })
</script>
<template>
  <NuxtRouteAnnouncer /><a class="skip-link" href="#main">Skip to main content</a><AppHeader /><div class="app-shell"><AppSidebar v-if="route.path !== '/'" /><main id="main" :class="{ 'with-sidebar': route.path !== '/' }"><NuxtPage /></main></div><AppFooter />
</template>
