<script setup lang="ts">
import { Clock3, FileImage, FileText, Grid2X2, Star } from 'lucide-vue-next'
import { toolById, toolUrl } from '~/data/tool-registry'
const route = useRoute()
const { favorites, recent } = useToolPreferences()
</script>

<template>
  <aside class="app-sidebar" aria-label="Tool navigation">
    <p class="sidebar-label">Workspace</p>
    <nav class="sidebar-links" aria-label="Categories">
      <NuxtLink to="/" :aria-current="route.path === '/' ? 'page' : undefined"><Grid2X2 :size="20" />All tools</NuxtLink>
      <NuxtLink to="/images" :aria-current="route.path.startsWith('/images') ? 'page' : undefined"><FileImage :size="20" />Images</NuxtLink>
      <NuxtLink to="/pdf" :aria-current="route.path.startsWith('/pdf') ? 'page' : undefined"><FileText :size="20" />PDF</NuxtLink>
      <NuxtLink to="/?filter=favorites#browse"><Star :size="20" />Favorites <span>{{ favorites.length }}</span></NuxtLink>
    </nav>
    <div class="sidebar-divider" />
    <p class="sidebar-label">Recently viewed</p>
    <nav class="sidebar-links" aria-label="Recently viewed tools">
      <template v-for="id in recent" :key="id"><NuxtLink v-if="toolById(id)" :to="toolUrl(toolById(id)!)"><Clock3 :size="18" /><span>{{ toolById(id)!.name }}</span></NuxtLink></template>
      <p v-if="!recent.length" class="sidebar-empty">Tools you open will appear here.</p>
    </nav>
    <div class="sidebar-privacy"><span class="privacy-dot" />Your files stay on your device.<br >Image and PDF processing run in your browser.</div>
  </aside>
</template>
