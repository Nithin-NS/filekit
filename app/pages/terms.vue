<script setup lang="ts">
const siteUrl = useRuntimeConfig().public.siteUrl
const title = 'Terms of use | FileKit'
const description = 'Terms for using FileKit’s browser-local image and PDF tools.'
useSeoMeta({ title, description, ogTitle: title, ogDescription: description, ogType: 'website', ogUrl: siteUrl ? `${siteUrl}/terms` : undefined })
useHead({ link: siteUrl ? [{ rel: 'canonical', href: `${siteUrl}/terms` }] : [] })
</script>

<template>
  <div class="page-wrap legal-page">
    <AppBreadcrumbs :items="[{ label: 'Home', to: '/' }, { label: 'Terms of use' }]" />
    <header class="page-heading"><div><h1>Terms of use</h1><p>Guidelines for using FileKit. Last updated December 30, 2026.</p></div></header>
    <div class="legal-content">
      <section><h2>Using FileKit</h2><p>FileKit provides image and PDF tools that run in your browser. Tools marked Planned are listed for discovery and do not process files yet. You may use available tools to work with files you own or have permission to process. You remain responsible for your files and how you use the results.</p></section>
      <section><h2>Your files and results</h2><p>You keep your rights to the files you select and the results you download. FileKit does not receive your files for processing. Keep a copy of important originals and review downloaded results before using or sharing them. See our <NuxtLink to="/privacy">privacy policy</NuxtLink> for details about local processing and browser preferences.</p></section>
      <section><h2>Tool limits</h2><p>Available formats, file sizes, and output quality depend on your browser and device. Some files cannot be opened or reduced in size. PDF compression may leave an already optimized file unchanged or make it larger. A visual signature adds a visible mark; it is not a cryptographic digital signature. FileKit does not offer password removal or other unsupported security operations.</p></section>
      <section><h2>Availability</h2><p>FileKit is provided as available. We may update tools, limits, and these terms as the service changes. We do not promise uninterrupted access or that every output will suit a particular purpose. The latest terms will be published here with an updated date.</p></section>
      <section><h2>Questions</h2><p>Use the Contact link in the footer if you have a question about these terms or a tool.</p></section>
    </div>
  </div>
</template>
