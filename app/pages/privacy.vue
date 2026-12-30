<script setup lang="ts">
const siteUrl = useRuntimeConfig().public.siteUrl
const title = 'Privacy policy | FileKit'
const description = 'How FileKit handles files, browser preferences, site requests, and contact messages.'
useSeoMeta({ title, description, ogTitle: title, ogDescription: description, ogType: 'website', ogUrl: siteUrl ? `${siteUrl}/privacy` : undefined })
useHead({ link: siteUrl ? [{ rel: 'canonical', href: `${siteUrl}/privacy` }] : [] })
</script>

<template>
  <div class="page-wrap legal-page">
    <AppBreadcrumbs :items="[{ label: 'Home', to: '/' }, { label: 'Privacy policy' }]" />
    <header class="page-heading"><div><h1>Privacy policy</h1><p>How FileKit handles your files and site preferences. Last updated December 30, 2026.</p></div></header>
    <div class="legal-content">
      <section><h2>Your files stay in your browser</h2><p>FileKit reads selected images and PDFs in your browser and processes them on your device. Selected files, their contents, and generated results are not uploaded to FileKit for processing. Downloads are saved to your device when you choose to download them.</p><p>Selected files and results remain in browser memory while you use a tool. FileKit releases temporary preview and download URLs when you remove a file, reset a result, or leave the page. Closing the tab also clears this temporary browser state.</p></section>
      <section><h2>Preferences stored on this device</h2><p>FileKit stores favorite and recently viewed tool IDs in your browser’s local storage so those preferences remain available on later visits. These entries do not contain filenames or file contents. You can remove them by clearing this site’s data in your browser. FileKit does not use analytics or tracking cookies in the current application.</p></section>
      <section><h2>Site requests</h2><p>Your browser requests the FileKit website, fonts, workers, and processing libraries from the site host. As with other websites, the host may receive routine connection details such as your IP address and requested pages. These requests do not include the files you select for processing. Hosting log practices depend on the service used to deploy FileKit.</p></section>
      <section><h2>When you contact us</h2><p>The Contact link in the footer opens your email application. If you send a message, we receive the address and information you choose to include and use it to respond. Email services may store those messages under their own policies. Please avoid sending sensitive files unless they are needed for your request. You can use the same contact link to ask about a message you sent.</p></section>
      <section><h2>Changes</h2><p>We will update this page when FileKit’s data practices change. The date above shows when this policy was last revised. For questions, use the Contact link in the footer.</p></section>
    </div>
  </div>
</template>
