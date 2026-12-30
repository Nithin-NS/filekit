<script setup lang="ts">
import { Star } from 'lucide-vue-next'
import { toolById, toolUrl, type Tool } from '~/data/tool-registry'
import { imageToolIds } from '~/lib/image-plan'
import { pdfToolIds } from '~/lib/pdf-plan'
const props = defineProps<{ tool: Tool }>()
const { favorites, toggleFavorite } = useToolPreferences()
const siteUrl = useRuntimeConfig().public.siteUrl
const title = computed(() => `${props.tool.name} | ${props.tool.category === 'pdf' ? 'PDF' : 'Image'} tools | FileKit`)
const description = computed(() => `${props.tool.description} ${imageToolIds.has(props.tool.id) || pdfToolIds.has(props.tool.id) ? 'Process files privately in your browser.' : 'Processing for this tool is planned.'}`)
const url = siteUrl ? `${siteUrl}${toolUrl(props.tool)}` : ''
useSeoMeta({ title, description, ogTitle: title, ogDescription: description, ogType: 'website', ogUrl: url || undefined, robots: props.tool.status === 'planned' ? 'noindex, follow' : undefined })
useHead({ link: url ? [{ rel: 'canonical', href: url }] : [], script: url && props.tool.status === 'ready' ? [{ type: 'application/ld+json', innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebApplication', name: props.tool.name, description: props.tool.description, url, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any' }) }] : [] })
const related = computed(() => props.tool.relatedTools.map(toolById).filter((tool): tool is Tool => !!tool))
</script>
<template>
  <div class="page-wrap tool-page"><AppBreadcrumbs :items="[{ label: 'Home', to: '/' }, { label: tool.category === 'pdf' ? 'PDF' : 'Images', to: `/${tool.category}` }, { label: tool.name }]" />
    <div class="tool-heading"><div class="heading-icon" :class="tool.category"><ToolIcon :name="tool.icon" :size="28" /></div><div class="tool-heading-copy"><div class="tool-title-line"><h1>{{ tool.name }}</h1><span v-if="tool.status === 'planned'" class="planned-badge">Planned</span></div><p>{{ tool.description }}</p></div><button class="icon-button tool-favorite" type="button" :aria-label="favorites.includes(tool.id) ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`" :aria-pressed="favorites.includes(tool.id)" @click="toggleFavorite(tool.id)"><Star :size="22" :fill="favorites.includes(tool.id) ? 'currentColor' : 'none'" /></button></div>
    <ToolWorkspace :key="tool.id" :tool="tool" />
    <div class="below-workspace"><section class="instructions-panel"><h2>How to use {{ tool.name }}</h2><ol><li v-for="step in tool.instructions" :key="step">{{ step }}</li></ol></section><section class="related-panel"><div class="section-heading"><h2>Related tools</h2><NuxtLink :to="`/${tool.category}`">View all {{ tool.category === 'pdf' ? 'PDF' : 'image' }} tools</NuxtLink></div><ToolGrid :items="related" /></section></div>
  </div>
</template>
