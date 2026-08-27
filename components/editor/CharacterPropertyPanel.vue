<script setup lang="ts">
import { ImagePlus, LoaderCircle, WandSparkles } from 'lucide-vue-next'
import type { Character } from '~/types'

const props = defineProps<{ character: Character }>()
const emit = defineEmits<{
  update: [patch: Partial<Character>],
  generateAvatar: [characterId: string],
}>()

const isGenerating = ref(false)

async function handleGenerate() {
  isGenerating.value = true
  await emit('generateAvatar', props.character.id)
  isGenerating.value = false
}
</script>

<template>
  <div class="flex h-full flex-col bg-white">
    <!-- Header -->
    <div class="border-b border-slate-100 p-4 space-y-1">
      <h3 class="text-sm font-bold text-slate-900">角色设定</h3>
      <p class="text-xs text-slate-500 leading-relaxed">编辑角色的长相与性格，AI 将据此生成其头像及剧情动作。</p>
    </div>

    <div class="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-thin">
      
      <!-- Avatar Section -->
      <section class="space-y-2">
        <label class="block text-xs font-bold text-slate-800">角色头像</label>
        <div class="flex items-start gap-4">
          <div class="relative size-24 shrink-0 rounded-[4px] overflow-hidden border border-slate-200 bg-slate-50 shadow-sm">
            <img v-if="character.referenceImage" :src="character.referenceImage" class="size-full object-cover" />
            <div v-else class="grid size-full place-items-center text-slate-400">
              <ImagePlus :size="24" />
            </div>
            
            <div v-if="isGenerating" class="absolute inset-0 grid place-items-center bg-white/80 backdrop-blur-sm">
              <LoaderCircle class="animate-spin text-slate-900" :size="20" />
            </div>
          </div>
          
          <div class="flex flex-col gap-2 flex-1">
            <button 
              class="flex items-center justify-center gap-1.5 rounded-[4px] bg-slate-900 px-3 py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-slate-800 disabled:opacity-50"
              :disabled="isGenerating"
              @click="handleGenerate"
            >
              <WandSparkles :size="14" /> AI 生成头像
            </button>
            <p class="text-[11px] text-slate-400 leading-relaxed">AI 将根据下方的“外观”设定自动绘制肖像。可能需要 15-30 秒。</p>
          </div>
        </div>
      </section>

      <!-- Properties -->
      <section class="space-y-4">
        <div>
          <label class="mb-2 block text-xs font-bold text-slate-800">姓名</label>
          <input 
            :value="character.name" 
            class="w-full rounded-[4px] border border-slate-200 bg-white p-2.5 text-xs font-medium text-slate-900 shadow-sm transition-all outline-none focus:border-slate-900" 
            @input="emit('update', { name: ($event.target as HTMLInputElement).value })"
          />
        </div>
        
        <div>
          <label class="mb-2 block text-xs font-bold text-slate-800">外观设定 (Appearance)</label>
          <textarea 
            :value="character.appearance" 
            rows="3"
            class="w-full resize-none rounded-[4px] border border-slate-200 bg-white p-2.5 text-xs font-medium text-slate-900 leading-relaxed shadow-sm transition-all outline-none focus:border-slate-900"
            @input="emit('update', { appearance: ($event.target as HTMLTextAreaElement).value })"
          />
        </div>

        <div>
          <label class="mb-2 block text-xs font-bold text-slate-800">性格描述 (Personality)</label>
          <textarea 
            :value="character.description" 
            rows="3"
            class="w-full resize-none rounded-[4px] border border-slate-200 bg-white p-2.5 text-xs font-medium text-slate-900 leading-relaxed shadow-sm transition-all outline-none focus:border-slate-900"
            @input="emit('update', { description: ($event.target as HTMLTextAreaElement).value })"
          />
        </div>
      </section>
      
    </div>
  </div>
</template>
