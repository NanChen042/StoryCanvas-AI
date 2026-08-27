<script setup lang="ts">
import type { MotionType, Shot } from '~/types'

const props = defineProps<{ shot: Shot }>()
const emit = defineEmits<{ update: [patch: Partial<Shot>]; duplicate: []; remove: []; add: []; upload: [file: File]; voice: []; video: [] }>()

function value(event: Event) {
  return (event.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement).value
}
</script>

<template>
  <div class="space-y-4 p-4 scrollbar-thin">
    <div class="border-b border-slate-100 pb-2">
      <p class="text-xs font-bold uppercase tracking-wider text-slate-400">分镜属性节点</p>
    </div>

    <div class="space-y-1.5">
      <label class="block text-xs font-bold text-slate-800">标题</label>
      <input 
        :value="shot.title" 
        class="w-full rounded-[4px] border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 shadow-sm transition-all outline-none focus:border-slate-900" 
        @input="emit('update', { title: value($event) })" 
      />
    </div>

    <div class="space-y-1.5">
      <label class="block text-xs font-bold text-slate-800">画面描述</label>
      <textarea 
        :value="shot.description" 
        rows="4" 
        class="w-full resize-none rounded-[4px] border border-slate-200 bg-white px-3 py-2 text-xs font-medium leading-relaxed text-slate-900 shadow-sm transition-all outline-none focus:border-slate-900" 
        @input="emit('update', { description: value($event) })" 
      />
    </div>

    <div class="space-y-1.5">
      <label class="block text-xs font-bold text-slate-800">场景</label>
      <input 
        :value="shot.scene || ''" 
        class="w-full rounded-[4px] border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 shadow-sm transition-all outline-none focus:border-slate-900" 
        @input="emit('update', { scene: value($event) })" 
      />
    </div>

    <div class="space-y-1.5">
      <label class="block text-xs font-bold text-slate-800">对白</label>
      <textarea 
        :value="shot.dialogue || ''" 
        rows="2" 
        class="w-full resize-none rounded-[4px] border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 shadow-sm transition-all outline-none focus:border-slate-900" 
        @input="emit('update', { dialogue: value($event) })" 
      />
    </div>

    <div class="space-y-1.5">
      <label class="block text-xs font-bold text-slate-800">字幕</label>
      <textarea 
        :value="shot.subtitle || ''" 
        rows="2" 
        class="w-full resize-none rounded-[4px] border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 shadow-sm transition-all outline-none focus:border-slate-900" 
        @input="emit('update', { subtitle: value($event) })" 
      />
    </div>

    <div class="grid grid-cols-2 gap-3">
      <div class="space-y-1.5">
        <label class="block text-xs font-bold text-slate-800">时长</label>
        <input 
          :value="shot.duration" 
          type="number" 
          min="1" 
          max="20" 
          class="w-full rounded-[4px] border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 shadow-sm transition-all outline-none focus:border-slate-900" 
          @input="emit('update', { duration: Number(value($event)) })" 
        />
      </div>
      <div class="space-y-1.5">
        <label class="block text-xs font-bold text-slate-800">景别</label>
        <select 
          :value="shot.shotType" 
          class="w-full rounded-[4px] border border-slate-200 bg-white px-2 py-2 text-xs font-medium text-slate-900 shadow-sm transition-all outline-none focus:border-slate-900" 
          @change="emit('update', { shotType: value($event) as Shot['shotType'] })"
        >
          <option value="wide">远景</option>
          <option value="medium">中景</option>
          <option value="close-up">近景</option>
        </select>
      </div>
    </div>

    <div class="space-y-1.5">
      <label class="block text-xs font-bold text-slate-800">动态镜头效果</label>
      <select 
        :value="shot.motion" 
        class="w-full rounded-[4px] border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 shadow-sm transition-all outline-none focus:border-slate-900" 
        @change="emit('update', { motion: value($event) as MotionType })"
      >
        <option value="none">无</option>
        <option value="zoom-in">缓慢放大</option>
        <option value="zoom-out">缓慢缩小</option>
        <option value="pan-left">向左推镜</option>
        <option value="pan-right">向右推镜</option>
      </select>
    </div>

    <div class="pt-2 space-y-2">
      <label class="flex cursor-pointer items-center justify-center gap-1.5 rounded-[4px] border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-700 transition-all hover:bg-slate-100 hover:border-slate-400">
        上传或替换分镜图
        <input type="file" accept="image/jpeg,image/png,image/webp" class="sr-only" @change="($event.target as HTMLInputElement).files?.[0] && emit('upload', ($event.target as HTMLInputElement).files![0])" />
      </label>

      <button class="w-full rounded-[4px] border border-slate-200 bg-white py-2 text-xs font-bold text-slate-700 shadow-sm transition-all hover:bg-slate-50" @click="emit('voice')">
        {{ shot.voiceUrl ? '重新生成配音' : '生成对白配音' }}
      </button>

      <button class="w-full rounded-[4px] border border-slate-200 bg-white py-2 text-xs font-bold text-slate-700 shadow-sm transition-all hover:bg-slate-50 disabled:opacity-40" :disabled="!shot.imageUrl" @click="emit('video')">
        {{ shot.videoUrl ? '重新生成 AI 视频' : '生成 AI 视频' }}
      </button>

      <button class="w-full rounded-[4px] bg-slate-900 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-slate-800" @click="emit('add')">
        加入时间轴
      </button>

      <div class="grid grid-cols-2 gap-2 pt-1">
        <button class="rounded-[4px] border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm" @click="emit('duplicate')">复制镜头</button>
        <button class="rounded-[4px] border border-red-200 bg-red-50/50 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-100/60" @click="emit('remove')">删除镜头</button>
      </div>
    </div>

  </div>
</template>
