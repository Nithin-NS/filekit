<script setup lang="ts">
import type { Tool } from '~/data/tool-registry'
import type { ImageSettings } from '~/lib/image-plan'
const props = defineProps<{ tool: Tool; hasFiles: boolean; dimensions?: { width: number; height: number }; svgSource?: boolean; running?: boolean; locked?: boolean; available?: boolean }>()
const emit = defineEmits<{ process: [settings: ImageSettings] }>()
const values = reactive<Record<string, string | number | boolean>>({})
const svgOriginal = computed(() => props.svgSource && values.format === 'Original')
watch(() => props.tool.id, () => { for (const setting of props.tool.settings) values[setting.key] = setting.value }, { immediate: true })
watch(() => props.dimensions, dimensions => {
  if (!dimensions) return
  if (['images:resize', 'images:batch-resize', 'images:crop'].includes(props.tool.id)) {
    values.width = dimensions.width
    values.height = dimensions.height
  }
})
function numberInput(key: string, event: Event) {
  const number = Number((event.target as HTMLInputElement).value)
  values[key] = number
  if (props.tool.id !== 'images:resize' || !values.ratio || !props.dimensions || !number) return
  if (key === 'width') values.height = Math.max(1, Math.round(number * props.dimensions.height / props.dimensions.width))
  if (key === 'height') values.width = Math.max(1, Math.round(number * props.dimensions.width / props.dimensions.height))
}
const action = computed(() => ({ 'images:compress': 'Compress image', 'images:resize': 'Resize image', 'images:convert': 'Convert image', 'pdf:merge': 'Merge PDFs', 'pdf:split': 'Split PDF', 'pdf:compress': 'Compress PDF' })[props.tool.id as 'images:compress'] || `Use ${props.tool.name}`)
</script>
<template>
  <aside class="settings-panel" aria-label="Tool settings"><h2>Options</h2><p v-if="!tool.settings.length" class="settings-hint">No additional settings for this tool.</p>
    <form @submit.prevent="emit('process', { ...values })"><div v-for="setting in tool.settings" :key="setting.key" class="field-group">
      <label v-if="setting.type === 'checkbox'" class="checkbox-label"><input v-model="values[setting.key]" type="checkbox" ><span>{{ setting.label }}</span></label>
      <template v-else><label :for="`setting-${setting.key}`">{{ setting.label }}<span v-if="setting.type === 'range'">: {{ values[setting.key] }}{{ setting.unit }}</span></label>
        <input v-if="setting.type === 'range'" :id="`setting-${setting.key}`" v-model.number="values[setting.key]" type="range" :min="setting.min" :max="setting.max" :disabled="svgOriginal && tool.id === 'images:compress'" >
        <input v-else-if="setting.type === 'number'" :id="`setting-${setting.key}`" :value="values[setting.key]" type="number" :min="setting.min" required :disabled="svgOriginal && tool.id === 'images:compress'" @input="numberInput(setting.key, $event)" >
        <input v-else-if="setting.type === 'text'" :id="`setting-${setting.key}`" v-model="values[setting.key]" type="text" :required="setting.key !== 'range' || (tool.id === 'pdf:split' && values.mode !== 'Every page')" >
        <select v-else :id="`setting-${setting.key}`" v-model="values[setting.key]"><option v-for="option in setting.options" :key="option">{{ option }}</option></select>
      </template>
    </div><p v-if="svgOriginal" class="settings-hint">{{ ['images:compress', 'images:batch-compress', 'images:batch-images'].includes(tool.id) ? 'SVG stays vector. Quality and maximum width apply to raster images only. An already compact SVG may stay the same size.' : 'Choose PNG, JPG, or WebP to process SVG in this tool.' }}</p><button class="button-primary process-button" type="submit" :disabled="!hasFiles || running || locked">{{ running ? 'Processing…' : action }}</button></form>
    <p class="settings-footnote">{{ available ? `${tool.category === 'pdf' ? 'PDFs' : 'Images'} are processed locally in your browser.` : 'Processing for this tool is not available yet.' }}</p>
  </aside>
</template>
