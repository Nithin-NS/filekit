<script setup lang="ts">
import { Download } from 'lucide-vue-next'
import type { ImageOutput } from '~/composables/useImageProcessor'
const props = defineProps<{ notice: boolean; outputs?: ImageOutput[]; running?: boolean; completed?: number; total?: number; status?: string; zipping?: boolean; available?: boolean; progressUnit?: string }>()
const emit = defineEmits<{ reset: []; cancel: []; zip: [] }>()
const copied = ref('')
const size = (bytes: number) => bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`
const saving = (original: number, output: number) => !original ? 'Size comparison unavailable' : original === output ? 'Same size' : output < original ? `${Math.round((original - output) / original * 100)}% saved` : `${Math.round((output - original) / original * 100)}% larger`
const exactSaving = (original: number, output: number) => `${(original - output).toLocaleString()} bytes saved (${((original - output) / original * 100).toFixed(2)}%)`
async function copy(output: ImageOutput) {
  if (!output.text) return
  try { await navigator.clipboard.writeText(output.text); copied.value = output.filename }
  catch { copied.value = 'Copy failed. Select the text to copy it.' }
}
const message = computed(() => props.available ? 'Select a file and process it to see a real output here.' : 'Processing for this tool is not available yet.')
</script>
<template>
  <section class="results-panel" aria-label="Results"><h2>Results</h2>
    <div v-if="running" class="processing-status" role="status"><p aria-live="polite">{{ status }}</p><progress :value="total && total > 1 ? completed : undefined" :max="total && total > 1 ? total : undefined" /><p v-if="total && total > 1">{{ completed }} of {{ total }} {{ progressUnit || 'files' }} complete</p><button type="button" class="button-secondary" @click="emit('cancel')">Cancel processing</button></div>
    <div v-if="outputs?.length" class="output-list"><p class="complete-label" role="status">{{ running ? 'Ready' : 'Complete' }} · {{ outputs.length }} {{ outputs.length === 1 ? 'file' : 'files' }} ready</p><div v-for="output in outputs" :key="output.filename" class="output-card">
      <div v-if="output.originalUrl && output.mime.startsWith('image/')" class="comparison-preview"><figure><div class="preview-frame"><img :src="output.originalUrl" :alt="`Before: ${output.originalName}`" ></div><figcaption>Before · {{ output.originalName }}</figcaption></figure><figure><div class="preview-frame"><img :src="output.url" :alt="`After: ${output.filename}`" ></div><figcaption>After · {{ output.filename }}</figcaption></figure></div>
      <div v-if="output.previewUrl" class="pdf-output-preview preview-frame"><img :src="output.previewUrl" :alt="`Preview of ${output.filename}`"></div>
      <div v-if="output.text" class="base64-preview"><label :for="`base64-${output.filename}`">{{ output.mime === 'text/plain' ? 'Extracted text' : 'Base64 data URL' }}</label><textarea :id="`base64-${output.filename}`" :value="output.text" readonly rows="3" /><button type="button" class="button-secondary" @click="copy(output)">Copy text</button><span v-if="copied === output.filename || copied.startsWith('Copy failed')" role="status">{{ copied === output.filename ? 'Copied' : copied }}</span></div>
      <div class="output-row"><div><strong>{{ output.filename }}</strong><span>{{ output.mime }}<template v-if="output.width && output.height"> · {{ output.width }} × {{ output.height }} px</template></span><span>Original {{ size(output.originalBytes) }} · Output {{ size(output.outputBytes) }}<template v-if="output.savingsComparable === true"> · {{ exactSaving(output.originalBytes, output.outputBytes) }}</template><template v-else-if="output.savingsComparable !== false"> · {{ saving(output.originalBytes, output.outputBytes) }}</template></span></div><a class="button-primary" :href="output.url" :download="output.filename"><Download :size="18" />Download</a></div>
    </div><div class="result-actions"><button v-if="outputs.length > 1" type="button" class="button-primary" :disabled="zipping || running" @click="emit('zip')">{{ zipping ? 'Preparing ZIP…' : 'Download all as ZIP' }}</button><button type="button" class="button-secondary" :disabled="running || zipping" @click="emit('reset')">Process another file</button></div></div>
    <div v-else-if="notice" class="phase-notice" role="status"><strong>Processing is not available yet</strong><p>Your files and options are ready. This tool does not create an output file yet.</p></div>
    <p v-else-if="!running" class="muted-copy">{{ message }}</p>
    <p v-if="status && !running && !outputs?.length" class="result-status" role="status">{{ status }}</p>
  </section>
</template>
