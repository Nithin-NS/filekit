<script setup lang="ts">
import { ArrowLeft, ArrowRight, Copy, RotateCw } from 'lucide-vue-next'
import type { PdfPage } from '~/composables/usePdfProcessor'
import type { PageRef } from '~/lib/pdf-plan'
const props = defineProps<{ pages: PdfPage[]; toolId: string; inspecting?: boolean; locked?: boolean; largePreviewUrl?: string }>()
const emit = defineEmits<{ toggle: [index: number]; selectAll: [selected: boolean]; move: [from: number, to: number]; rotate: [index: number]; duplicate: [index: number]; signature: [value: { text: string; page: PageRef; x: number; y: number }]; view: [page: PageRef] }>()
const active = ref(0)
const dragging = ref(-1)
const signatureText = ref('')
const position = ref({ x: 12, y: 82 })
const activePage = computed(() => props.pages[active.value] || props.pages[0])
watch(() => activePage.value?.key, () => { if (activePage.value && ['pdf:viewer', 'pdf:sign'].includes(props.toolId)) emit('view', { fileIndex: activePage.value.fileIndex, index: activePage.value.index }) })
const reorder = computed(() => ['pdf:reorder', 'pdf:organizer'].includes(props.toolId))
const selectable = computed(() => !['pdf:split', 'pdf:viewer', 'pdf:sign', 'pdf:compress', 'pdf:remove-metadata', 'pdf:reverse'].includes(props.toolId))
function place(event: MouseEvent) {
  if (props.toolId !== 'pdf:sign' || !activePage.value || props.locked) return
  const bounds = (event.currentTarget as HTMLElement).getBoundingClientRect()
  position.value = { x: Math.max(0, Math.min(85, Math.round((event.clientX - bounds.left) / bounds.width * 100))), y: Math.max(5, Math.min(95, Math.round((event.clientY - bounds.top) / bounds.height * 100))) }
  updateSignature()
}
function updateSignature() {
  if (activePage.value) emit('signature', { text: signatureText.value, page: { fileIndex: activePage.value.fileIndex, index: activePage.value.index }, ...position.value })
}
function choose(index: number) { active.value = index; updateSignature() }
function drop(index: number) { if (dragging.value >= 0 && dragging.value !== index) emit('move', dragging.value, index); dragging.value = -1 }
</script>
<template>
  <section v-if="pages.length || inspecting" class="pdf-pages" aria-label="PDF pages">
    <div class="pdf-pages-heading"><h3>Pages <span>({{ pages.length }}{{ inspecting ? '+' : '' }})</span></h3><span v-if="inspecting" role="status">Rendering thumbnails…</span></div>
    <div v-if="pages.length && (selectable || reorder)" class="pdf-page-actions"><template v-if="selectable"><button type="button" class="text-button" :disabled="locked" @click="emit('selectAll', true)">Select all</button><button type="button" class="text-button" :disabled="locked" @click="emit('selectAll', false)">Select none</button></template><span v-if="reorder">Drag pages to reorder.</span></div>
    <div v-if="activePage && ['pdf:viewer', 'pdf:sign'].includes(toolId)" class="pdf-large-preview">
      <div class="pdf-large-sheet" :class="{ placeable: toolId === 'pdf:sign' }" @click="place"><img v-if="largePreviewUrl || activePage.previewUrl" :src="largePreviewUrl || activePage.previewUrl" :alt="`Page ${activePage.index + 1}`"><span v-else>Preview unavailable for this page</span><span v-if="toolId === 'pdf:sign' && signatureText" class="signature-marker" :style="{ left: `${position.x}%`, top: `${position.y}%` }">{{ signatureText }}</span></div>
      <p>Page {{ activePage.index + 1 }} · {{ Math.round(activePage.width) }} × {{ Math.round(activePage.height) }} pt</p>
    </div>
    <div v-if="toolId === 'pdf:sign' && pages.length" class="pdf-signature-controls"><label for="pdf-signature-text">Visual signature text</label><input id="pdf-signature-text" v-model="signatureText" type="text" maxlength="80" placeholder="Your name" :disabled="locked" @input="updateSignature"><p>Choose a page below, then click the page preview to place the text. This adds a visible mark, not a cryptographic digital signature.</p></div>
    <div class="pdf-page-strip"><div v-for="(page, index) in pages" :key="page.key" class="pdf-page-tile" :draggable="reorder && !locked" @dragstart="dragging = index" @dragover.prevent @drop.prevent="drop(index)" @dragend="dragging = -1">
      <button type="button" class="pdf-page-thumb" :class="{ active: active === index }" :aria-label="`Preview page ${page.index + 1}`" @click="choose(index)"><img v-if="page.previewUrl" :src="page.previewUrl" :alt="''"><span v-else>Page {{ page.index + 1 }}</span></button>
      <label v-if="selectable" class="pdf-page-select"><input type="checkbox" :checked="page.selected" :disabled="locked" :aria-label="`Select page ${page.index + 1}`" @change="emit('toggle', index)"><span>Page {{ page.index + 1 }}<template v-if="page.rotation"> · {{ page.rotation }}°</template></span></label><span v-else class="pdf-page-select">Page {{ page.index + 1 }}</span>
      <div v-if="reorder" class="pdf-page-edit"><button type="button" class="icon-button" :disabled="locked || index === 0" :aria-label="`Move page ${page.index + 1} left`" @click="emit('move', index, index - 1)"><ArrowLeft :size="16" /></button><button type="button" class="icon-button" :disabled="locked || index === pages.length - 1" :aria-label="`Move page ${page.index + 1} right`" @click="emit('move', index, index + 1)"><ArrowRight :size="16" /></button><button v-if="toolId === 'pdf:organizer'" type="button" class="icon-button" :disabled="locked" :aria-label="`Rotate page ${page.index + 1}`" @click="emit('rotate', index)"><RotateCw :size="16" /></button><button v-if="toolId === 'pdf:organizer'" type="button" class="icon-button" :disabled="locked" :aria-label="`Duplicate page ${page.index + 1}`" @click="emit('duplicate', index)"><Copy :size="16" /></button></div>
    </div></div>
  </section>
</template>
