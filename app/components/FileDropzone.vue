<script setup lang="ts">
import { ArrowUpFromLine } from 'lucide-vue-next'
const props = defineProps<{ accept: string; multiple?: boolean; label?: string; maxMb?: number; disabled?: boolean }>()
const emit = defineEmits<{ select: [files: File[]] }>()
const input = ref<HTMLInputElement | null>(null)
const dragging = ref(false)
const formats = computed(() => props.accept === 'image/*,.pdf' ? 'Images and PDF' : props.accept === 'image/*,.svg,.avif' ? 'JPG, PNG, WebP, AVIF, SVG and more' : props.accept === '.pdf' ? 'PDF' : props.accept.replaceAll(',', ', '))
function selected(event: Event) { const target = event.target as HTMLInputElement; if (!props.disabled) emit('select', Array.from(target.files || [])); target.value = '' }
function dropped(event: DragEvent) { dragging.value = false; if (!props.disabled) emit('select', Array.from(event.dataTransfer?.files || [])) }
</script>
<template>
  <div class="file-dropzone" :class="{ dragging }" @dragenter.prevent="dragging = true" @dragover.prevent="dragging = true" @dragleave.prevent="dragging = false" @drop.prevent="dropped">
    <ArrowUpFromLine :size="32" aria-hidden="true" />
    <h3>{{ label || 'Drop files here or browse files' }}</h3>
    <p>Choose files from this device. Nothing is uploaded.</p>
    <input ref="input" class="sr-only" tabindex="-1" type="file" :accept="accept" :multiple="multiple" :disabled="disabled" :aria-label="`Choose ${multiple ? 'files' : 'a file'}`" @change="selected" >
    <button type="button" class="button-primary" :disabled="disabled" @click="input?.click()">Select {{ multiple ? 'files' : 'file' }}</button>
    <small>Supported: {{ formats }} · Up to {{ maxMb || 100 }} MB per file</small>
  </div>
</template>
