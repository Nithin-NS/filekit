<script setup lang="ts">
import { ArrowDown, ArrowUp, FileText, X } from 'lucide-vue-next'
import type { LocalFile } from '~/composables/useLocalFiles'
defineProps<{ items: LocalFile[]; reorder?: boolean; locked?: boolean }>()
const emit = defineEmits<{ remove: [id: number]; clear: []; move: [id: number, direction: number] }>()
const size = (bytes: number) => bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`
</script>
<template>
  <section v-if="items.length" class="file-section" aria-label="Selected files">
    <div class="file-section-head"><h3>Selected files <span>({{ items.length }})</span></h3><button type="button" class="text-button" :disabled="locked" @click="emit('clear')">Clear all</button></div>
    <p class="sr-only" aria-live="polite">{{ items.length }} {{ items.length === 1 ? 'file' : 'files' }} selected</p>
    <ul class="file-list"><li v-for="(item, index) in items" :key="item.id" class="file-row">
      <div class="file-thumb"><img v-if="item.url && !item.previewError" :src="item.url" :alt="`Preview of ${item.file.name}`" @error="item.previewError = true" ><FileText v-else :size="24" aria-hidden="true" /></div>
      <div class="file-details"><strong :title="item.file.name">{{ item.file.name }}</strong><small>{{ item.file.type || item.file.name.split('.').pop()?.toUpperCase() }} · {{ size(item.file.size) }}<template v-if="item.width && item.height"> · {{ item.width }} × {{ item.height }} px</template></small><small v-if="item.previewError">Preview unavailable</small></div>
      <div class="file-actions"><template v-if="reorder"><button type="button" class="icon-button" :disabled="locked || index === 0" :aria-label="`Move ${item.file.name} up`" @click="emit('move', item.id, -1)"><ArrowUp :size="18" /></button><button type="button" class="icon-button" :disabled="locked || index === items.length - 1" :aria-label="`Move ${item.file.name} down`" @click="emit('move', item.id, 1)"><ArrowDown :size="18" /></button></template><button type="button" class="icon-button" :disabled="locked" :aria-label="`Remove ${item.file.name}`" @click="emit('remove', item.id)"><X :size="18" /></button></div>
    </li></ul>
  </section>
</template>
