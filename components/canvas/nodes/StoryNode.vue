<script setup lang="ts">
import { BookOpenText } from 'lucide-vue-next'
import { Handle, Position } from '@vue-flow/core'

defineProps<{ title: string; story: string }>()
</script>

<template>
  <article class="relative w-80 rounded-[4px] border border-slate-200 bg-white shadow-md transition-all hover:shadow-xl hover:border-slate-300 overflow-hidden">
    <Handle type="source" :position="Position.Right" class="!bg-slate-900 !w-2.5 !h-2.5 !border-2 !border-white" />
    <div class="flex items-center gap-2 border-b border-slate-100 bg-slate-50/80 px-3.5 py-2 text-xs font-bold text-slate-800">
      <BookOpenText :size="14" class="text-slate-500" /> 
      <span>剧情主线剧本</span>
    </div>

    <div class="p-4 space-y-2">
      <b class="text-sm font-bold text-slate-900 block leading-snug">{{ title }}</b>
      <p class="line-clamp-4 text-xs leading-relaxed text-slate-600 font-normal">
        {{ story }}
      </p>
    </div>
  </article>
</template>
