<script setup lang="ts">
import { Clock3, Film, GripVertical, Mic, Play, Trash2, Volume2, VolumeX, WandSparkles, ChevronDown, ChevronUp } from 'lucide-vue-next'
import type { Shot, TimelineItem } from '~/types'

const props = withDefaults(defineProps<{ items: TimelineItem[]; shots: Shot[]; totalDuration: number; isCollapsed?: boolean }>(), {
  isCollapsed: false
})
const emit = defineEmits<{ remove: [id: string]; reorder: [ids: string[]]; duration: [id: string, value: number]; preview: []; previewItem: [item: TimelineItem]; addAll: []; toggleCollapse: [] }>()
const dragged = ref<string>()

function shot(id: string) { return props.shots.find(item => item.id === id) }
function drop(target: string) {
  if (!dragged.value || dragged.value === target) return
  const ids = props.items.map(i => i.id)
  const from = ids.indexOf(dragged.value)
  const to = ids.indexOf(target)
  ids.splice(to, 0, ids.splice(from, 1)[0])
  emit('reorder', ids)
  dragged.value = undefined
}

// Convert vertical mouse scroll to horizontal scroll for better UX
function onWheel(e: WheelEvent) {
  if (e.deltaY === 0) return
  const container = e.currentTarget as HTMLElement
  container.scrollLeft += e.deltaY
  e.preventDefault()
}
</script>
<template>
  <footer 
    class="relative flex shrink-0 flex-col border-t border-[#333] bg-[#111] text-[#e0e0e0] font-sans transition-all duration-300 overflow-hidden"
    :class="isCollapsed ? 'h-10' : 'h-[240px]'"
  >
    <!-- Top Toolbar -->
    <div class="flex h-10 shrink-0 items-center justify-between border-b border-[#222] bg-[#1a1a1a] px-4">
      <div class="flex items-center gap-4 text-xs">
        <span class="flex items-center gap-1.5 font-medium text-white/70">
          <Clock3 :size="14" /> 剪辑轴
        </span>
        <div class="h-4 w-px bg-white/10"></div>
        <span class="text-[11px] text-white/40">{{ items.length }} 个分镜 / 约 {{ totalDuration.toFixed(1) }}s</span>
      </div>
      
      <div class="flex items-center gap-2">
        <button 
          class="flex items-center gap-1 rounded-[4px] bg-[#262626] border border-[#383838] px-2.5 py-1 text-xs font-bold text-white/80 hover:bg-[#333] hover:text-white transition-all" 
          @click="emit('toggleCollapse')"
          :title="isCollapsed ? '展开剪辑轴' : '折叠剪辑轴'"
        >
          <ChevronUp v-if="isCollapsed" :size="13" />
          <ChevronDown v-else :size="13" />
          <span>{{ isCollapsed ? '展开时间轴' : '折叠面板' }}</span>
        </button>

        <button class="flex items-center gap-1.5 rounded-[4px] bg-white px-3 py-1 text-xs font-bold text-slate-900 shadow-sm transition-all hover:bg-slate-100" @click="emit('preview')">
          <Play :size="12" fill="currentColor" /> 预览全片
        </button>
      </div>
    </div>
    
    <!-- Timeline Area -->
    <div v-show="!isCollapsed" class="flex flex-1 overflow-hidden">
      <!-- Track Headers -->
      <div class="w-[60px] shrink-0 border-r border-[#222] bg-[#151515] pt-4">
        <div class="flex h-[76px] flex-col items-center justify-center gap-1 text-white/30 hover:text-white/80 transition-colors cursor-default">
          <Film :size="16" />
          <span class="text-[9px]">画面</span>
        </div>
        <div class="flex h-[40px] flex-col items-center justify-center gap-1 mt-2 text-white/30 hover:text-white/80 transition-colors cursor-default">
          <Mic :size="14" />
          <span class="text-[9px]">原声</span>
        </div>
      </div>
      
      <!-- Tracks Content -->
      <div class="relative flex-1 overflow-x-auto overflow-y-hidden bg-[#111] scrollbar-thin scrollbar-track-[#111] scrollbar-thumb-[#333]" @wheel="onWheel">
        <div class="relative min-w-max h-full p-4">
          
          <!-- Empty State Guidance Banner -->
          <div v-if="!items.length" class="flex h-full w-full min-w-[600px] flex-col items-center justify-center rounded-[4px] border border-dashed border-[#282828] bg-[#141414] p-6 text-center space-y-3">
            <div class="size-10 rounded-[4px] bg-[#1f1f1f] border border-[#2d2d2d] flex items-center justify-center text-white/40">
              <Film :size="18" />
            </div>
            <div>
              <b class="text-xs font-bold text-white/80 block">剪辑轨道暂无内容</b>
              <p class="text-[11px] text-white/40 mt-1 max-w-sm leading-relaxed">在画布中点击镜头卡片上的“加入时间轴”，或直接点击下方按钮将当前分镜一键排版入轨。</p>
            </div>
            <button 
              v-if="shots.length"
              class="flex items-center gap-1.5 rounded-[4px] bg-white px-4 py-2 text-xs font-bold text-slate-900 shadow-md hover:bg-slate-100 transition-all"
              @click="emit('addAll')"
            >
              <WandSparkles :size="13" />
              <span>一键将 {{ shots.length }} 个分镜序列推入轨道</span>
            </button>
          </div>

          <!-- Active Tracks -->
          <template v-else>
            <!-- Video Track (V1) -->
            <div class="flex h-[76px] gap-2 w-max">
              <article 
                v-for="item in items" 
                :key="item.id" 
                draggable="true" 
                class="group relative flex w-[180px] shrink-0 cursor-pointer overflow-hidden rounded-[4px] border border-[#333] bg-[#1e1e1e] transition-all hover:border-[#666]"
                @click="emit('previewItem', item)" 
                @dragstart="dragged = item.id" 
                @dragover.prevent 
                @drop="drop(item.id)"
              >
                <!-- Thumbnail section (object-contain to avoid cropping) -->
                <div class="relative h-full w-[76px] shrink-0 bg-black flex items-center justify-center">
                  <img v-if="shot(item.shotId)?.imageUrl" :src="shot(item.shotId)?.imageUrl || ''" class="max-h-full max-w-full object-contain opacity-80 group-hover:opacity-100" alt="" />
                  <div v-else class="grid size-full place-items-center text-white/20"><Film :size="16"/></div>
                  <div class="absolute inset-0 grid place-items-center bg-black/0 transition-colors group-hover:bg-black/40">
                    <Play :size="18" fill="currentColor" class="opacity-0 transition-opacity group-hover:opacity-100 text-white" />
                  </div>
                </div>
                
                <!-- Title & Duration -->
                <div class="flex min-w-0 flex-1 flex-col justify-between p-2">
                  <div class="flex items-start justify-between gap-1 pr-4">
                    <b class="line-clamp-2 text-[11px] font-medium leading-tight text-white/80" :title="shot(item.shotId)?.title">{{ shot(item.shotId)?.title }}</b>
                  </div>
                  <label class="flex w-max items-center text-[10px] text-white/40 mt-1" @click.stop>
                    <input :value="item.duration" type="number" min="1" max="20" class="w-6 bg-[#2a2a2a] rounded px-1 text-center text-white/90 outline-none hover:bg-[#333]" @change="emit('duration', item.id, Number(($event.target as HTMLInputElement).value))" />s
                  </label>
                </div>
                
                <!-- Delete Button -->
                <button class="absolute right-1 top-1 grid size-5 place-items-center rounded bg-red-500/80 text-white opacity-0 transition-all hover:bg-red-500 hover:scale-110 group-hover:opacity-100" title="移除" @click.stop="emit('remove', item.id)">
                  <Trash2 :size="11" />
                </button>

                <!-- Drag Handle Overlay -->
                <div class="absolute inset-y-0 left-0 w-5 cursor-grab bg-gradient-to-r from-black/60 to-transparent opacity-0 transition-opacity group-hover:opacity-100 flex items-center justify-start pl-0.5" @click.stop>
                  <GripVertical :size="12" class="text-white/70" />
                </div>
              </article>
            </div>
            
            <!-- Audio Track (A1) -->
            <div class="mt-2 flex h-[40px] gap-2 w-max">
              <div v-for="item in items" :key="'audio-' + item.id" class="w-[180px] shrink-0">
                <div v-if="shot(item.shotId)?.voiceUrl" class="group relative flex h-full w-full items-center overflow-hidden rounded-[4px] bg-[#163a3a] border border-[#215a5a] px-2 text-[11px] font-medium text-[#4dd0d0] transition-colors hover:border-[#388d8d]" title="配音已生成">
                  <Volume2 :size="13" class="shrink-0 mr-1.5" />
                  <span class="truncate leading-tight w-full" :title="shot(item.shotId)?.dialogue || undefined">{{ shot(item.shotId)?.dialogue || '暂无对白内容' }}</span>
                </div>
                <div v-else class="flex h-full w-full items-center justify-center rounded-[4px] border border-dashed border-[#222] bg-[#151515] text-[11px] text-white/20">
                  <VolumeX :size="13" class="mr-1" /> 暂无配音
                </div>
              </div>
            </div>
          </template>
          
        </div>
      </div>
    </div>
  </footer>
</template>
<style>
/* Custom scrollbar */
.scrollbar-thin::-webkit-scrollbar { height: 12px; width: 12px; }
.scrollbar-thin::-webkit-scrollbar-track { background: #111; }
.scrollbar-thin::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.25); border-radius: 6px; border: 3px solid #111; }
.scrollbar-thin::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.4); }

/* Hide number input spin buttons */
input[type="number"]::-webkit-inner-spin-button,
input[type="number"]::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
input[type="number"] {
  -moz-appearance: textfield; /* Firefox */
}
</style>
