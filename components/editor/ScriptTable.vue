<script setup lang="ts">
import { Film, LoaderCircle, Plus, Trash2, WandSparkles } from 'lucide-vue-next'
import type { Shot } from '~/types'

const props = defineProps<{ projectId: string; shots: Shot[] }>()
const emit = defineEmits<{ update: [id: string, data: Partial<Shot>]; remove: [id: string]; generate: [id: string] }>()

const isAdding = ref(false)

async function addShot() {
  if (isAdding.value) return
  isAdding.value = true
  try {
    await $fetch(`/api/projects/${props.projectId}/shots`, { method: 'POST' })
    window.location.reload()
  } finally {
    isAdding.value = false
  }
}
</script>

<template>
  <div class="flex h-full flex-col overflow-hidden bg-slate-50 text-slate-900 font-sans">
    
    <!-- Table Header Toolbar -->
    <div class="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3 shrink-0">
      <div class="flex items-center gap-2">
        <span class="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">SCRIPT GRID VIEW</span>
        <span class="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-[4px] border border-slate-200">
          共 {{ shots.length }} 个镜头序列
        </span>
      </div>
      <button 
        type="button"
        @click="addShot" 
        :disabled="isAdding" 
        class="inline-flex items-center gap-1.5 rounded-[4px] bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-slate-800 transition-all disabled:opacity-50"
      >
        <Plus :size="14" /> 增加分镜节点
      </button>
    </div>

    <!-- Table Container -->
    <div class="flex-1 overflow-auto p-6 scrollbar-thin">
      <div class="rounded-[4px] border border-slate-200 bg-white shadow-sm overflow-hidden">
        <table class="w-full min-w-[1100px] border-collapse text-xs">
          
          <thead class="sticky top-0 z-10 bg-slate-100/90 backdrop-blur-md text-slate-700 font-bold border-b border-slate-200">
            <tr>
              <th class="p-3 text-center w-12 border-r border-slate-200/60">#</th>
              <th class="p-3 text-left w-32 border-r border-slate-200/60">分镜画面</th>
              <th class="p-3 text-left w-20 border-r border-slate-200/60">时长(s)</th>
              <th class="p-3 text-left w-[30%] border-r border-slate-200/60">画面镜头描述 (Prompt)</th>
              <th class="p-3 text-left w-28 border-r border-slate-200/60">景别</th>
              <th class="p-3 text-left w-[25%] border-r border-slate-200/60">台词对白 / 字幕</th>
              <th class="p-3 text-left w-28 border-r border-slate-200/60">运镜角度</th>
              <th class="p-3 text-center w-28">操作</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-slate-100">
            <tr v-for="(shot, index) in shots" :key="shot.id" class="group hover:bg-slate-50/80 transition-colors">
              
              <!-- Index -->
              <td class="p-3 align-middle text-center font-mono font-bold text-slate-400 border-r border-slate-100">
                {{ String(index + 1).padStart(2, '0') }}
              </td>

              <!-- Thumbnail Stage -->
              <td class="p-3 align-middle border-r border-slate-100">
                <div class="relative aspect-video w-24 overflow-hidden rounded-[4px] border border-slate-200 bg-slate-900 flex items-center justify-center">
                  <img v-if="shot.imageUrl" :src="shot.imageUrl" class="size-full object-cover" :alt="shot.title" />
                  <div v-else-if="shot.status === 'generating'" class="text-center text-white">
                    <LoaderCircle class="mx-auto animate-spin" :size="16" />
                  </div>
                  <div v-else class="text-center text-slate-400">
                    <Film :size="16" class="mx-auto text-slate-500 mb-0.5" />
                    <span class="text-[9px] block text-slate-400">未绘制</span>
                  </div>
                </div>
              </td>

              <!-- Duration -->
              <td class="p-3 align-top border-r border-slate-100">
                <input 
                  :value="shot.duration" 
                  @change="emit('update', shot.id, { duration: Number(($event.target as HTMLInputElement).value) })" 
                  type="number" 
                  min="2" 
                  max="15" 
                  class="w-14 rounded-[4px] border border-slate-200 bg-white px-2 py-1.5 text-center text-xs font-bold text-slate-800 outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900" 
                />
              </td>

              <!-- Description / Prompt -->
              <td class="p-3 align-top border-r border-slate-100">
                <textarea 
                  :value="shot.description" 
                  @change="emit('update', shot.id, { description: ($event.target as HTMLTextAreaElement).value })" 
                  class="min-h-[72px] w-full resize-y rounded-[4px] border border-slate-200 bg-white p-2 text-xs leading-relaxed text-slate-800 outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900"
                  placeholder="描写画面中人物动作、场景与构图..."
                />
              </td>

              <!-- Shot Type -->
              <td class="p-3 align-top border-r border-slate-100">
                <select 
                  :value="shot.shotType" 
                  @change="emit('update', shot.id, { shotType: ($event.target as HTMLSelectElement).value as Shot['shotType'] })" 
                  class="w-full rounded-[4px] border border-slate-200 bg-white p-1.5 text-xs font-bold text-slate-700 outline-none focus:border-slate-900"
                >
                  <option value="wide">远景 / 全景</option>
                  <option value="medium">中景</option>
                  <option value="close-up">特写 / 近景</option>
                </select>
              </td>

              <!-- Dialogue / Subtitle -->
              <td class="p-3 align-top border-r border-slate-100">
                <textarea 
                  :value="shot.dialogue" 
                  @change="emit('update', shot.id, { dialogue: ($event.target as HTMLTextAreaElement).value })" 
                  class="min-h-[72px] w-full resize-y rounded-[4px] border border-slate-200 bg-white p-2 text-xs leading-relaxed text-slate-800 outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900" 
                  placeholder="暂无台词对白..."
                />
              </td>

              <!-- Motion -->
              <td class="p-3 align-top border-r border-slate-100">
                <select 
                  :value="shot.motion" 
                  @change="emit('update', shot.id, { motion: ($event.target as HTMLSelectElement).value as Shot['motion'] })" 
                  class="w-full rounded-[4px] border border-slate-200 bg-white p-1.5 text-xs font-bold text-slate-700 outline-none focus:border-slate-900"
                >
                  <option value="none">静止 (None)</option>
                  <option value="zoom-in">推镜头 (Zoom-In)</option>
                  <option value="zoom-out">拉镜头 (Zoom-Out)</option>
                  <option value="pan-left">向左平移 (Pan Left)</option>
                  <option value="pan-right">向右平移 (Pan Right)</option>
                </select>
              </td>

              <!-- Actions -->
              <td class="p-3 align-top text-center">
                <div class="flex flex-col gap-1.5">
                  <button 
                    @click="emit('generate', shot.id)" 
                    class="inline-flex items-center justify-center gap-1 rounded-[4px] border border-slate-200 bg-white py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100 transition-colors shadow-xs" 
                    title="生成画面"
                  >
                    <WandSparkles :size="12" class="text-slate-900" />
                    <span>{{ shot.imageUrl ? '重绘' : '生成' }}</span>
                  </button>
                  
                  <button 
                    @click="emit('remove', shot.id)" 
                    class="inline-flex items-center justify-center gap-1 rounded-[4px] py-1.5 text-[11px] font-bold text-rose-600 hover:bg-rose-50 transition-colors"
                  >
                    <Trash2 :size="12" />
                    <span>删除</span>
                  </button>
                </div>
              </td>

            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
