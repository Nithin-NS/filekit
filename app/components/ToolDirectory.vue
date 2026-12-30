<script setup lang="ts">
import { FileImage, FileText } from 'lucide-vue-next'
import { imageSubcategories, pdfSubcategories, searchTools, tools, type Category } from '~/data/tool-registry'
const props = defineProps<{ category: Category }>()
const query = ref('')
const filter = ref('All')
const all = computed(() => tools.filter(tool => tool.category === props.category))
const found = computed(() => searchTools(query.value, all.value).filter(tool => filter.value === 'All' || tool.subcategory === filter.value))
const title = computed(() => props.category === 'images' ? 'Image tools' : 'PDF tools')
const description = computed(() => props.category === 'images' ? 'Convert, edit, compress, and inspect images from one organized workspace.' : 'Organize, convert, edit, and inspect PDFs from one organized workspace.')
const siteUrl = useRuntimeConfig().public.siteUrl
useSeoMeta({ title: () => `${title.value} | FileKit`, description, ogTitle: () => `${title.value} | FileKit`, ogDescription: description, ogType: 'website', ogUrl: siteUrl ? `${siteUrl}/${props.category}` : undefined })
useHead({ link: siteUrl ? [{ rel: 'canonical', href: `${siteUrl}/${props.category}` }] : [] })
</script>
<template>
  <div class="page-wrap directory-page"><AppBreadcrumbs :items="[{ label: 'Home', to: '/' }, { label: title }]" /><div class="page-heading"><div class="heading-icon" :class="category"><FileImage v-if="category === 'images'" :size="28" /><FileText v-else :size="28" /></div><div><h1>{{ title }}</h1><p>{{ description }}</p></div></div>
    <div class="directory-controls"><div class="directory-search"><ToolSearch v-model="query" :placeholder="`Search ${category === 'images' ? 'image' : 'PDF'} tools...`" /></div><span class="tool-count">{{ found.length }} of {{ all.length }} tools</span></div>
    <ToolFilters v-model="filter" :items="category === 'images' ? imageSubcategories : pdfSubcategories" />
    <ToolGrid :items="found" empty="Try another keyword or subcategory." />
  </div>
</template>
