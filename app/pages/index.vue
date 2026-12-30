<script setup lang="ts">
import { ArrowUpRight, FileImage, FileText, ShieldCheck } from 'lucide-vue-next'
import { searchTools, tools, toolById, toolUrl, type Tool } from '~/data/tool-registry'
const route = useRoute()
const { favorites, recent } = useToolPreferences()
const query = ref('')
const filter = ref('All Tools')
watch(() => route.query.filter, value => { if (value === 'favorites') filter.value = 'Favorites' }, { immediate: true })
const filtered = computed(() => searchTools(query.value).filter(tool => filter.value === 'All Tools' || filter.value === 'Favorites' && favorites.value.includes(tool.id) || filter.value === 'Images' && tool.category === 'images' || filter.value === 'PDF' && tool.category === 'pdf'))
const searchHits = computed(() => filtered.value.slice(0, 6))
function openFirst() { if (query.value.trim() && searchHits.value[0]) navigateTo(toolUrl(searchHits.value[0])) }
const popular = tools.filter(tool => tool.featured)
const recentTools = computed(() => recent.value.map(toolById).filter((tool): tool is Tool => !!tool))
const { files, errors, add, remove, clear } = useLocalFiles('image/*,.pdf', false)
const pendingToolFile = usePendingToolFile()
const suggested = computed(() => files.value[0] ? tools.filter(tool => tool.category === (files.value[0]!.file.type === 'application/pdf' || /\.pdf$/i.test(files.value[0]!.file.name) ? 'pdf' : 'images') && tool.featured).slice(0, 3) : [])
function carryFile(tool: Tool) { const file = files.value[0]?.file; if (file) pendingToolFile.value = { toolId: tool.id, file } }
const siteUrl = useRuntimeConfig().public.siteUrl
const title = 'Private Online File Tools | FileKit'
const description = 'Convert, compress, resize, and organize images and PDFs in your browser. FileKit processes supported files locally with no uploads.'
useSeoMeta({ title, description, ogTitle: title, ogDescription: description, ogType: 'website', ogUrl: siteUrl || undefined })
useHead({ link: siteUrl ? [{ rel: 'canonical', href: `${siteUrl}/` }] : [], script: siteUrl ? [{ type: 'application/ld+json', innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'FileKit', url: `${siteUrl}/`, description }) }] : [] })
</script>
<template>
  <div class="page-wrap home-page"><section class="hero"><div class="hero-copy"><p class="eyebrow">Browser-local file tools</p><h1>Find a tool.<br >Keep files local.</h1><p class="hero-description">Search for a task, choose a tool, and process supported files on your device.</p><div class="hero-search-box"><ToolSearch v-model="query" placeholder="Search tools..." @submit="openFirst" /><div v-if="query.trim()" class="hero-search-results"><p class="sr-only" aria-live="polite">{{ filtered.length }} matching tools</p><NuxtLink v-for="tool in searchHits" :key="tool.id" :to="toolUrl(tool)"><ToolIcon :name="tool.icon" :size="18" /><span>{{ tool.name }}</span><small>{{ tool.category === 'pdf' ? 'PDF' : 'Images' }}</small></NuxtLink><p v-if="!searchHits.length">No matching tools. Try another search or filter.</p></div></div><p class="search-hint">Search {{ tools.length }} tools by name, category, or task.</p></div><div class="hero-upload"><div class="hero-upload-head"><span>Start with a file</span><ShieldCheck :size="20" /></div><FileDropzone accept="image/*,.pdf" label="Drop a file here or browse files" @select="add" /><div v-if="errors.length" class="file-errors" role="alert"><p v-for="error in errors" :key="error">{{ error }}</p></div><FileList :items="files" @remove="remove" @clear="clear" /><div v-if="suggested.length" class="suggested-tools"><strong>Try a tool for this file</strong><NuxtLink v-for="tool in suggested" :key="tool.id" :to="toolUrl(tool)" @click="carryFile(tool)">{{ tool.name }} <ArrowUpRight :size="16" /></NuxtLink></div><p class="hero-upload-foot">Your files stay on your device.</p></div></section>
    <section class="category-section">
      <div class="section-heading"><div><h2>Choose a workspace</h2><p>Find the right tool by file type.</p></div></div>
      <div class="category-grid">
        <NuxtLink class="category-card images" to="/images">
          <div class="category-card-head"><div class="category-card-icon images"><FileImage :size="26" aria-hidden="true" /></div><ArrowUpRight :size="20" aria-hidden="true" /></div>
          <div class="category-card-body"><h3>Images</h3><p>Convert, edit, compress, and inspect.</p><small>{{ tools.filter(tool => tool.category === 'images').length }} tools</small></div>
        </NuxtLink>
        <NuxtLink class="category-card pdf" to="/pdf">
          <div class="category-card-head"><div class="category-card-icon pdf"><FileText :size="26" aria-hidden="true" /></div><ArrowUpRight :size="20" aria-hidden="true" /></div>
          <div class="category-card-body"><h3>PDF</h3><p>Organize, convert, edit, and inspect.</p><small>{{ tools.filter(tool => tool.category === 'pdf').length }} tools</small></div>
        </NuxtLink>
      </div>
    </section>
    <section class="popular-section"><div class="section-heading"><div><h2>Popular tools</h2><p>Common tasks, one click away.</p></div></div><ToolGrid :items="popular" /></section>
    <section v-if="recentTools.length" class="recent-section"><div class="section-heading"><h2>Recently viewed</h2></div><ToolGrid :items="recentTools" /></section>
    <section id="browse" class="browse-section"><div class="section-heading"><div><h2>Browse all tools</h2><p>Use filters and search to narrow the list.</p></div><span class="tool-count">{{ filtered.length }} tools</span></div><ToolFilters v-model="filter" :items="['All Tools','Images','PDF','Favorites']" /><ToolGrid :items="filtered" :empty="filter === 'Favorites' ? 'Add tools to favorites using the star on any card.' : 'Try another search or category.'" /></section>
    <section id="privacy-details" class="privacy-section"><div class="privacy-icon"><ShieldCheck :size="32" /></div><div><h2>Private by design</h2><p>File selection, previews, and available image and PDF processing run on your device. Files are never uploaded for processing. Tools marked Planned do not process files yet.</p></div></section>
  </div>
</template>
