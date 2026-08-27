<script setup lang="ts">
import { Image, Map, Plus, Upload, UserRound } from 'lucide-vue-next'
import type { Character, Shot } from '~/types'
defineProps<{characters:Character[];shots:Shot[]}>(); const emit=defineEmits<{upload:[file:File]}>(); const tab=ref<'characters'|'scenes'|'assets'>('characters')
function pick(event:Event){const file=(event.target as HTMLInputElement).files?.[0];if(file)emit('upload',file)}
</script>
<template>
  <aside class="border-r border-slate-200 bg-white">
    <div class="grid grid-cols-3 border-b border-slate-100 p-2 gap-1 bg-slate-50/50">
      <button 
        v-for="item in [{id:'characters',label:'角色'},{id:'scenes',label:'场景'},{id:'assets',label:'素材'}]" 
        :key="item.id" 
        class="rounded-[4px] px-1 py-1.5 text-[11px] font-bold transition-all" 
        :class="tab===item.id?'bg-slate-900 text-white shadow-sm':'text-slate-500 hover:text-slate-900'" 
        @click="tab=item.id as typeof tab"
      >
        {{ item.label }}
      </button>
    </div>

    <div class="p-3">
      <template v-if="tab==='characters'">
        <label class="mb-3 flex cursor-pointer items-center justify-center gap-2 rounded-[4px] border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 transition-colors hover:bg-slate-100 hover:border-slate-400">
          <Upload :size="14" class="text-slate-500" /> 
          <span>上传参考图</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" class="sr-only" @change="pick" />
        </label>

        <div v-for="character in characters" :key="character.id" class="mb-2 rounded-[4px] border border-slate-200 bg-white p-2.5 transition-all hover:shadow-sm hover:border-slate-300">
          <div class="flex items-center gap-2.5">
            <div class="group relative grid size-10 place-items-center overflow-hidden rounded-[4px] bg-slate-100 border border-slate-200">
              <img v-if="character.referenceImage" :src="character.referenceImage" class="size-full object-cover transition-transform duration-300 group-hover:scale-125" alt="" />
              <UserRound v-else :size="18" class="text-slate-500" />
            </div>
            <div class="min-w-0">
              <b class="block truncate text-xs font-bold text-slate-900">{{ character.name }}</b>
              <span class="text-[10px] font-mono text-slate-400">{{ character.isLocked?'已锁定':'可编辑' }}</span>
            </div>
          </div>
        </div>

        <p v-if="!characters.length" class="py-8 text-center text-xs leading-5 text-slate-400">
          上传角色或生成故事后<br />角色立绘将显示在此
        </p>
      </template>

      <template v-else-if="tab==='scenes'">
        <div v-for="scene in [...new Set(shots.map(s=>s.scene).filter(Boolean))]" :key="scene||''" class="mb-2 flex items-center gap-2 rounded-[4px] border border-slate-200 bg-white p-3 text-xs font-bold text-slate-800 transition-all hover:shadow-sm">
          <Map :size="15" class="text-slate-600" />
          {{ scene }}
        </div>
        <p v-if="!shots.some(s=>s.scene)" class="py-8 text-center text-xs text-slate-400">暂无场景节点</p>
      </template>

      <template v-else>
        <div class="grid grid-cols-2 gap-2">
          <div v-for="shot in shots.filter(s=>s.imageUrl)" :key="shot.id" class="group aspect-square overflow-hidden rounded-[4px] border border-slate-200 bg-slate-100">
            <img :src="shot.imageUrl||''" class="size-full object-cover transition-transform duration-300 group-hover:scale-125" alt="分镜素材" />
          </div>
          <label class="grid aspect-square cursor-pointer place-items-center rounded-[4px] border border-dashed border-slate-300 bg-slate-50 text-slate-400 transition-colors hover:border-slate-400 hover:text-slate-600">
            <Plus :size="18" />
            <input type="file" class="sr-only" @change="pick" />
          </label>
        </div>
        <p v-if="!shots.some(s=>s.imageUrl)" class="py-8 text-center text-xs text-slate-400">
          <Image class="mx-auto mb-2 text-slate-300" :size="20" />
          暂无生成图片
        </p>
      </template>
    </div>
  </aside>
</template>
