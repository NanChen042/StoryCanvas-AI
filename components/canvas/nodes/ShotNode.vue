<script setup lang="ts">
import { AlertTriangle, Clapperboard, ImagePlus, LoaderCircle, Check, Plus, Sparkles } from 'lucide-vue-next'
import { Handle, Position } from '@vue-flow/core'
import type { Shot } from '~/types'

defineProps<{ shot: Shot; index: number; isInTimeline: boolean }>()
const emit = defineEmits<{ generate: []; add: [] }>()
</script>

<template>
  <article class="relative w-64 overflow-hidden rounded-[4px] border border-slate-200 bg-white shadow-md transition-all hover:shadow-xl hover:border-slate-300">
    <Handle type="target" :position="Position.Left" class="!bg-slate-400 !w-2.5 !h-2.5 !border-2 !border-white" />
    <Handle type="source" :position="Position.Right" class="!bg-slate-900 !w-2.5 !h-2.5 !border-2 !border-white" />
    <!-- Node Header -->
    <div class="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-3.5 py-2 text-xs font-bold text-slate-800">
      <span class="truncate font-mono">#{{ String(index + 1).padStart(2, '0') }} · {{ shot.title }}</span>
      <span class="shrink-0 rounded-[4px] bg-slate-200/60 px-1.5 py-0.5 text-[10px] font-mono text-slate-600">{{ shot.duration }}s</span>
    </div>

    <!-- Image Stage -->
    <div 
      class="relative aspect-video h-[144px] w-full shrink-0 overflow-hidden border-b border-slate-100 flex items-center justify-center cursor-pointer group/stage"
      :class="shot.imageUrl ? 'bg-slate-900' : 'bg-[#0f172a] text-white'"
      @click.stop="!shot.imageUrl && emit('generate')"
    >
      <img v-if="shot.imageUrl" :src="shot.imageUrl" class="absolute inset-0 size-full object-cover" :alt="shot.title" />
      
      <div v-else-if="shot.status==='generating'" class="text-center text-slate-300 p-4">
        <LoaderCircle class="mx-auto animate-spin text-white mb-2" :size="22" />
        <span class="block text-[11px] font-bold text-slate-200">正在生成画面...</span>
        <span class="block text-[10px] text-slate-400 font-mono mt-0.5">Prompt Processing</span>
      </div>

      <div v-else-if="shot.status==='failed'" class="text-center text-red-400 p-4">
        <AlertTriangle class="mx-auto mb-1.5" :size="22" />
        <span class="block text-[11px] font-bold text-red-300">生成失败，点击重试</span>
      </div>

      <!-- Viewfinder Concept Draft Stage (When image not generated) -->
      <template v-else>
        <!-- Corner Viewfinder Marks -->
        <span class="absolute top-2 left-2 text-[10px] font-mono text-white/30 tracking-tighter select-none">┌ ┐</span>
        <span class="absolute bottom-2 right-2 text-[10px] font-mono text-white/30 tracking-tighter select-none">└ ┘</span>
        
        <!-- Shot Spec Badges -->
        <div class="absolute top-2 right-2.5 flex items-center gap-1">
          <span v-if="shot.shotType" class="text-[9px] font-mono uppercase bg-white/10 px-1.5 py-0.5 rounded-[2px] text-white/60 backdrop-blur-sm">
            {{ {wide:'远景', medium:'中景', 'close-up':'近景'}[shot.shotType] || shot.shotType }}
          </span>
          <span v-if="shot.motion && shot.motion !== 'none'" class="text-[9px] font-mono uppercase bg-white/10 px-1.5 py-0.5 rounded-[2px] text-white/60 backdrop-blur-sm">
            {{ { 'zoom-in':'推镜', 'zoom-out':'拉镜', 'pan-left':'左移', 'pan-right':'右移' }[shot.motion] || shot.motion }}
          </span>
        </div>

        <!-- Normal State Content -->
        <div class="text-center space-y-1 transition-all group-hover/stage:opacity-20">
          <Clapperboard class="mx-auto text-slate-400" :size="22" />
          <span class="block text-[11px] font-bold text-slate-300">待生成分镜画面</span>
          <span class="block text-[10px] font-mono text-slate-500">点击舞台一键绘图</span>
        </div>

        <!-- Hover Action Overlay -->
        <div class="absolute inset-0 bg-slate-900/90 backdrop-blur-xs flex flex-col items-center justify-center gap-1.5 opacity-0 transition-opacity group-hover/stage:opacity-100">
          <span class="size-8 rounded-full bg-white/10 flex items-center justify-center text-white border border-white/20">
            <Sparkles :size="16" />
          </span>
          <span class="text-xs font-bold text-white">✨ 点击一键绘制画面</span>
          <span class="text-[10px] font-mono text-slate-400">AI Rendering Stage</span>
        </div>
      </template>
    </div>

    <!-- Shot Subtitle / Description -->
    <p class="line-clamp-2 min-h-[44px] p-3 text-xs leading-relaxed text-slate-600 font-normal">
      {{ shot.subtitle || shot.description || '暂无字幕对白' }}
    </p>

    <!-- Bottom Actions -->
    <div class="flex items-center gap-2 border-t border-slate-100 p-2 bg-slate-50/40">
      <button 
        type="button"
        class="flex flex-1 items-center justify-center gap-1.5 rounded-[4px] border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 shadow-sm transition-all hover:bg-slate-50 hover:border-slate-300" 
        @click.stop="emit('generate')"
      >
        <ImagePlus :size="13" class="text-slate-500" /> 
        <span>{{ shot.imageUrl ? '重新生成' : '生成画面' }}</span>
      </button>

      <button 
        type="button"
        class="flex items-center justify-center gap-1 rounded-[4px] bg-slate-900 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-slate-800 disabled:border disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 disabled:shadow-none" 
        :disabled="isInTimeline" 
        @click.stop="emit('add')"
      >
        <Check v-if="isInTimeline" :size="12" stroke-width="3" />
        <Plus v-else :size="12" stroke-width="3" />
        <span>{{ isInTimeline ? '已编排' : '加入时间轴' }}</span>
      </button>
    </div>
  </article>
</template>
