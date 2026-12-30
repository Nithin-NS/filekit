<script setup lang="ts">
import type { Tool } from '~/data/tool-registry'
import { imageToolIds, type ImageSettings } from '~/lib/image-plan'
import { pdfToolIds, type PageRef } from '~/lib/pdf-plan'
const props = defineProps<{ tool: Tool }>()
const available = imageToolIds.has(props.tool.id) || pdfToolIds.has(props.tool.id)
const { files, errors, validating, add, remove, clear, move } = useLocalFiles(props.tool.acceptedFormats, props.tool.multipleFiles, props.tool.id === 'images:to-base64' ? 20 : 100)
const processor = props.tool.category === 'pdf' ? usePdfProcessor() : useImageProcessor()
const pdf = props.tool.category === 'pdf' ? processor as ReturnType<typeof usePdfProcessor> : null
const { outputs, errors: processErrors, running, zipping, completed, total, status, run, cancel, reset: resetOutputs, downloadZip } = processor
const pages = computed(() => pdf?.pages.value || [])
const largePreviewUrl = computed(() => pdf?.largePreviewUrl.value)
const inspecting = computed(() => pdf?.inspecting.value || false)
const signature = ref<{ text: string; page: PageRef; x: number; y: number }>()
let copyId = 0
const dimensions = computed(() => files.value[0]?.width && files.value[0]?.height ? { width: files.value[0]!.width!, height: files.value[0]!.height! } : undefined)
const locked = computed(() => running.value || outputs.value.length > 0)
const notice = ref(false)
const pendingToolFile = usePendingToolFile()
watch(() => files.value.map(item => item.id).join(','), () => { signature.value = undefined; pdf?.inspect(files.value, props.tool.id) })
function process(settings: ImageSettings) { if (!files.value.length || inspecting.value) return; if (available) { if (pdf) pdf.run(props.tool.id, files.value, settings, signature.value); else run(props.tool.id, files.value, settings) } else notice.value = true }
function selectFiles(selected: File[]) { processErrors.value = []; notice.value = false; add(selected) }
onMounted(() => { const pending = pendingToolFile.value; if (pending?.toolId === props.tool.id) { pendingToolFile.value = null; selectFiles([pending.file]) } })
function reset() { resetOutputs(); clear(); notice.value = false }
function clearFiles() { resetOutputs(); clear(); notice.value = false }
function togglePage(index: number) { if (pdf?.pages.value[index]) pdf.pages.value[index]!.selected = !pdf.pages.value[index]!.selected }
function selectAllPages(selected: boolean) { if (pdf) pdf.pages.value = pdf.pages.value.map(page => ({ ...page, selected })) }
function movePage(from: number, to: number) { if (!pdf) return; const items = [...pdf.pages.value]; const [item] = items.splice(from, 1); if (item) items.splice(to, 0, item); pdf.pages.value = items }
function rotatePage(index: number) { if (pdf?.pages.value[index]) pdf.pages.value[index]!.rotation = ((pdf.pages.value[index]!.rotation || 0) + 90) % 360 }
function duplicatePage(index: number) { if (!pdf?.pages.value[index]) return; const items = [...pdf.pages.value]; items.splice(index + 1, 0, { ...items[index]!, key: `${items[index]!.key}-copy-${++copyId}`, selected: true }); pdf.pages.value = items }
function viewPage(page: PageRef) { const file = files.value[page.fileIndex]?.file; if (file) pdf?.view(file, page.index) }
</script>
<template>
  <div class="workspace-grid">
    <div class="workspace-main"><section class="workspace-panel"><div class="panel-heading"><h2>Files</h2><span>1. Select files</span></div><FileDropzone :accept="tool.acceptedFormats" :multiple="tool.multipleFiles" :max-mb="tool.id === 'images:to-base64' ? 20 : 100" :disabled="locked || validating" @select="selectFiles" /><p class="local-note">Your files stay on this device. Nothing is sent to a server.</p><p v-if="validating" class="local-note" role="status">Checking selected files…</p><div v-if="errors.length || processErrors.length" class="file-errors" role="alert"><strong>Check file</strong><ul><li v-for="error in [...errors, ...processErrors]" :key="error">{{ error }}</li></ul></div><FileList :items="files" :reorder="['pdf:merge', 'pdf:images-to-pdf'].includes(tool.id)" :locked="locked" @remove="remove" @clear="clearFiles" @move="move" /><PdfPages v-if="pdf" :pages="pages" :tool-id="tool.id" :inspecting="inspecting" :locked="locked" :large-preview-url="largePreviewUrl" @toggle="togglePage" @select-all="selectAllPages" @move="movePage" @rotate="rotatePage" @duplicate="duplicatePage" @signature="signature = $event" @view="viewPage" /></section><ToolResults :notice="notice" :outputs="outputs" :running="running" :completed="completed" :total="total" :status="status" :zipping="zipping" :available="available" :progress-unit="tool.id === 'pdf:images-to-pdf' ? 'images' : tool.id === 'pdf:split' ? 'parts' : pdf ? 'pages' : 'files'" @reset="reset" @cancel="cancel" @zip="downloadZip" /></div>
    <ToolSettings :tool="tool" :has-files="files.length > 0 && !validating && !inspecting && (!pdf || tool.id === 'pdf:images-to-pdf' || pages.length > 0)" :dimensions="dimensions" :svg-source="files.some(item => !!item.vectorFile)" :running="running" :locked="locked" :available="available" @process="process" />
  </div>
</template>
