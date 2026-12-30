<script setup lang="ts">
import { Search, X } from 'lucide-vue-next'
defineProps<{ modelValue: string; placeholder?: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: string]; submit: [] }>()
</script>
<template><div class="search-field"><Search :size="20" aria-hidden="true" /><input type="search" :value="modelValue" :placeholder="placeholder || 'Search tools...'" aria-label="Search tools" @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)" @keydown.enter.prevent="emit('submit')" ><button v-if="modelValue" class="clear-search" type="button" aria-label="Clear search" @click="emit('update:modelValue', '')"><X :size="18" /></button></div></template>
