<script setup lang="ts">
import { toolBySlug } from '~/data/tool-registry'
const route = useRoute()
const tool = computed(() => toolBySlug('pdf', String(route.params.slug)))
if (!tool.value) throw createError({ statusCode: 404, statusMessage: 'PDF tool not found' })
</script>
<template><ToolPage v-if="tool" :tool="tool" /></template>
