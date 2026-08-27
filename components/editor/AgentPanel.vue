<script setup lang="ts">
import { Send, Sparkles } from 'lucide-vue-next'
import type { Shot } from '~/types'
const props=defineProps<{projectId:string;shot?:Shot}>(); const emit=defineEmits<{updated:[shot:Shot]}>(); const prompt=ref('');const isLoading=ref(false);const message=ref('')
async function submit(){if(!prompt.value.trim()||!props.shot)return;isLoading.value=true;message.value='';try{const response=await $fetch<{success:true;data:Shot}>(`/api/projects/${props.projectId}/shots/${props.shot.id}/rewrite`,{method:'POST',body:{instruction:prompt.value}});emit('updated',response.data);prompt.value='';message.value='已更新当前分镜'}catch{message.value='修改失败，原分镜已保留'}finally{isLoading.value=false}}
</script>
<template>
  <div class="flex h-full flex-col p-4 bg-white">
    <div class="rounded-[4px] border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 space-y-1">
      <Sparkles :size="15" class="text-slate-800" />
      <div>{{ shot ? `当前分镜上下文：${shot.title}` : '请先在画布中选中一个镜头分镜' }}</div>
    </div>

    <div class="mt-4 flex-1 space-y-2">
      <button 
        v-for="text in ['把这个镜头改得更有冲突感','让字幕对白更短更精炼','切换为夸张的特写镜头']" 
        :key="text" 
        class="block w-full rounded-[4px] border border-slate-200 bg-white px-3 py-2 text-left text-xs font-bold text-slate-700 shadow-sm transition-all hover:border-slate-400 hover:bg-slate-50" 
        @click="prompt = text"
      >
        {{ text }}
      </button>
    </div>

    <p v-if="message" class="mb-2 text-xs font-medium text-slate-500">{{ message }}</p>

    <form class="relative" @submit.prevent="submit">
      <textarea 
        v-model="prompt" 
        rows="3" 
        :disabled="!shot" 
        placeholder="描述你想怎样润色或修改当前分镜..." 
        class="w-full resize-none rounded-[4px] border border-slate-200 bg-white p-3 pr-10 text-xs font-medium text-slate-900 shadow-sm transition-all outline-none focus:border-slate-900" 
      />
      <button 
        class="absolute bottom-3 right-2.5 grid size-7 place-items-center rounded-[4px] bg-slate-900 text-white shadow-sm transition-all hover:bg-slate-800 disabled:opacity-30" 
        :disabled="!shot || !prompt.trim() || isLoading" 
        title="发送指令"
      >
        <Send :size="14" />
      </button>
    </form>
  </div>
</template>
