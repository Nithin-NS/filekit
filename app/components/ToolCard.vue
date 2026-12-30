<script setup lang="ts">
import { ArrowUpRight, Star } from 'lucide-vue-next'
import { toolUrl, type Tool } from '~/data/tool-registry'
defineProps<{ tool: Tool }>()
const { favorites, toggleFavorite } = useToolPreferences()
</script>
<template>
  <article class="tool-card">
    <div class="card-top"><div class="tool-icon" :class="tool.category"><ToolIcon :name="tool.icon" /></div><button class="icon-button favorite-button" type="button" :aria-label="favorites.includes(tool.id) ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`" :aria-pressed="favorites.includes(tool.id)" @click="toggleFavorite(tool.id)"><Star :size="20" :fill="favorites.includes(tool.id) ? 'currentColor' : 'none'" /></button></div>
    <NuxtLink class="card-link" :to="toolUrl(tool)"><h3>{{ tool.name }}</h3><p>{{ tool.description }}</p><span class="card-bottom"><span>{{ tool.category === 'pdf' ? 'PDF' : 'Image' }} · {{ tool.subcategory }} <span v-if="tool.status === 'planned'" class="planned-badge">Planned</span></span><ArrowUpRight :size="18" aria-hidden="true" /></span></NuxtLink>
  </article>
</template>
