<script setup lang="ts">
import { toolBySlug } from '~/data/tool-registry'
const route = useRoute()
const tool = computed(() => toolBySlug('images', String(route.params.slug)))
if (!tool.value) throw createError({ statusCode: 404, statusMessage: 'Image tool not found' })
</script>
<template><ToolPage v-if="tool" :tool="tool" /></template>
