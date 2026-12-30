<script setup lang="ts">
import { Menu, Search, Star, X } from 'lucide-vue-next'
import { searchTools, tools, toolUrl } from '~/data/tool-registry'
const route = useRoute()
const { favorites } = useToolPreferences()
const menu = ref<HTMLDialogElement | null>(null)
const search = ref<HTMLDialogElement | null>(null)
const searchQuery = ref('')
const trigger = ref<HTMLElement | null>(null)
const hits = computed(() => searchTools(searchQuery.value, tools).slice(0, 12))
const active = ref(0)
watch(searchQuery, () => { active.value = 0 })
function open(dialog: HTMLDialogElement | null, event: Event) {
  trigger.value = event.currentTarget as HTMLElement
  dialog?.showModal()
}
function close(dialog: HTMLDialogElement | null) { dialog?.close(); trigger.value?.focus() }
function goToFirst() { const tool = hits.value[active.value]; if (tool) { close(search.value); navigateTo(toolUrl(tool)) } }
function onSearchKey(event: KeyboardEvent) {
  if (event.key === 'ArrowDown') { event.preventDefault(); active.value = Math.min(active.value + 1, hits.value.length - 1) }
  if (event.key === 'ArrowUp') { event.preventDefault(); active.value = Math.max(active.value - 1, 0) }
  if (event.key === 'Enter') { event.preventDefault(); goToFirst() }
}
function shortcut(event: KeyboardEvent) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); if (!search.value?.open) { trigger.value = document.activeElement as HTMLElement; search.value?.showModal() } }
}
onMounted(() => window.addEventListener('keydown', shortcut))
onUnmounted(() => window.removeEventListener('keydown', shortcut))
watch(() => route.fullPath, () => { menu.value?.close(); search.value?.close() })
</script>

<template>
  <header class="app-header">
    <div class="header-inner">
      <button class="icon-button mobile-only" type="button" aria-label="Open navigation" @click="open(menu, $event)"><Menu :size="22" /></button>
      <NuxtLink class="brand-link" to="/" aria-label="FileKit home"><img src="/logos/filekit-lime-logo.svg" alt="FileKit" ></NuxtLink>
      <nav class="header-nav" aria-label="Main navigation">
        <NuxtLink to="/images" :aria-current="route.path.startsWith('/images') ? 'page' : undefined">Images</NuxtLink>
        <NuxtLink to="/pdf" :aria-current="route.path.startsWith('/pdf') ? 'page' : undefined">PDF</NuxtLink>
      </nav>
      <div class="header-actions">
        <button class="header-search" type="button" aria-label="Search tools" @click="open(search, $event)"><Search :size="20" /><span>Search tools</span><kbd>Ctrl K</kbd></button>
        <NuxtLink class="icon-button" to="/?filter=favorites#browse" :aria-label="`Favorites, ${favorites.length} tools`"><Star :size="20" /><span v-if="favorites.length" class="favorite-count">{{ favorites.length }}</span></NuxtLink>
      </div>
    </div>
  </header>
  <dialog ref="menu" class="drawer-dialog" aria-label="Navigation" @close="trigger?.focus()" @keydown.esc.prevent="close(menu)">
    <div class="drawer-head"><strong>Menu</strong><button class="icon-button" type="button" aria-label="Close navigation" @click="close(menu)"><X :size="20" /></button></div>
    <nav class="drawer-links" aria-label="Mobile navigation">
      <NuxtLink to="/" @click="close(menu)">Home</NuxtLink><NuxtLink to="/images" @click="close(menu)">Image tools</NuxtLink><NuxtLink to="/pdf" @click="close(menu)">PDF tools</NuxtLink><NuxtLink to="/?filter=favorites#browse" @click="close(menu)">Favorites</NuxtLink>
    </nav>
  </dialog>
  <dialog ref="search" class="search-dialog" aria-label="Search tools" @close="trigger?.focus()" @keydown.esc.prevent="close(search)">
    <div class="dialog-heading"><h2>Search tools</h2><button class="icon-button" type="button" aria-label="Close search" @click="close(search)"><X :size="20" /></button></div>
    <label class="sr-only" for="global-search">Search tools</label>
    <div class="search-field"><Search :size="20" /><input id="global-search" v-model="searchQuery" autofocus type="search" role="combobox" aria-controls="global-search-results" aria-autocomplete="list" :aria-expanded="hits.length > 0" :aria-activedescendant="hits.length ? `global-hit-${active}` : undefined" placeholder="Search image and PDF tools..." @keydown="onSearchKey" ></div>
    <p class="sr-only" aria-live="polite">{{ hits.length }} results</p>
    <div id="global-search-results" class="search-results" role="listbox">
      <NuxtLink v-for="(tool, index) in hits" :id="`global-hit-${index}`" :key="tool.id" role="option" :aria-selected="active === index" :class="{ selected: active === index }" :to="toolUrl(tool)" @click="close(search)"><ToolIcon :name="tool.icon" :size="20" /><span>{{ tool.name }}</span><small>{{ tool.category === 'pdf' ? 'PDF' : 'Images' }}</small></NuxtLink>
      <p v-if="!hits.length" class="search-empty">No matching tools. Try another search.</p>
    </div>
  </dialog>
</template>
