<script setup lang="ts">
import { AppWindow, CalendarDays, Camera, Circle, Code2, Columns2, Copy, Crop, Eraser, Eye, FileText, Film, FlipHorizontal, Grid2X2, Image, Info, Layers, LockKeyhole, Minimize2, Monitor, Move, Palette, Paperclip, PenLine, RefreshCw, RotateCw, Ruler, Scan, Shield, SlidersHorizontal, Smartphone, Sparkles, Square, Stamp, Trash2, Type } from 'lucide-vue-next'
const props = defineProps<{ name: string; size?: number }>()
const icons = { app: AppWindow, calendar: CalendarDays, camera: Camera, circle: Circle, code: Code2, columns: Columns2, copy: Copy, crop: Crop, eraser: Eraser, eye: Eye, file: FileText, film: Film, flip: FlipHorizontal, grid: Grid2X2, image: Image, info: Info, layers: Layers, lock: LockKeyhole, minimize: Minimize2, monitor: Monitor, move: Move, palette: Palette, paperclip: Paperclip, pen: PenLine, refresh: RefreshCw, rotate: RotateCw, ruler: Ruler, scan: Scan, shield: Shield, sliders: SlidersHorizontal, smartphone: Smartphone, sparkles: Sparkles, square: Square, stamp: Stamp, trash: Trash2, type: Type }
const icon = computed(() => icons[props.name as keyof typeof icons] || FileText)
</script>

<template><component :is="icon" :size="size || 24" :stroke-width="2" aria-hidden="true" /></template>
