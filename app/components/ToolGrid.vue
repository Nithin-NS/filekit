<script setup lang="ts">import type { Tool } from '~/data/tool-registry'; defineProps<{ items: Tool[]; empty?: string }>()</script>
<template><div v-if="items.length" class="tool-grid"><ToolCard v-for="tool in items" :key="tool.id" :tool="tool" /></div><div v-else class="empty-state"><h3>No tools found</h3><p>{{ empty || 'Try another search or filter.' }}</p></div></template>
