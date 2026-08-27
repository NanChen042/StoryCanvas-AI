<script setup lang="ts">
import { Play } from 'lucide-vue-next'
import { Handle, Position } from '@vue-flow/core'
</script>

<template>
  <article class="relative grid h-28 w-44 place-items-center rounded-[4px] border border-slate-900 bg-slate-900 text-center text-white shadow-xl transition-all hover:shadow-2xl">
    <Handle type="target" :position="Position.Left" class="!bg-slate-400 !w-2.5 !h-2.5 !border-2 !border-white" />
    <div>
      <div class="size-9 rounded-full bg-white/10 mx-auto flex items-center justify-center mb-1.5 backdrop-blur-sm">
        <Play :size="16" fill="currentColor" class="ml-0.5 text-white" />
      </div>
      <b class="text-xs font-bold text-white block">最终合成成片</b>
    </div>
  </article>
</template>
