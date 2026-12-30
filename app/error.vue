<script setup lang="ts">
const props = defineProps<{ error: { statusCode?: number; statusMessage?: string } }>()
const notFound = computed(() => props.error.statusCode === 404)
useSeoMeta({ title: () => `${notFound.value ? 'Page not found' : 'Something went wrong'} | FileKit`, robots: 'noindex, nofollow' })
</script>
<template>
  <div class="error-shell"><header><NuxtLink to="/" aria-label="FileKit home"><img src="/logos/filekit-lime-logo.svg" alt="FileKit"></NuxtLink></header><main><p class="eyebrow">{{ error.statusCode || 500 }}</p><h1>{{ notFound ? 'Page not found' : 'Something went wrong' }}</h1><p>{{ notFound ? 'That tool or page is unavailable. Browse the current image and PDF tools.' : 'The page could not be loaded. Please try again.' }}</p><button type="button" class="button-primary" @click="clearError({ redirect: '/' })">Go to FileKit home</button></main></div>
</template>
