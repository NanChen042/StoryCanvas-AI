<script setup lang="ts">
import { LockKeyhole, UserRound } from 'lucide-vue-next'
import { Handle, Position } from '@vue-flow/core'

defineProps<{ character?: { name: string; description: string; appearance: string; referenceImage?: string | null; isLocked: boolean } }>()
</script>

<template>
  <article class="relative w-52 overflow-hidden rounded-[4px] border border-slate-200 bg-white shadow-md transition-all hover:shadow-xl hover:border-slate-300">
    <Handle type="source" :position="Position.Right" class="!bg-slate-900 !w-2.5 !h-2.5 !border-2 !border-white" />
    <div class="flex items-center justify-between border-b border-slate-100 bg-slate-900 px-3.5 py-2 text-xs font-bold text-white">
      <span class="truncate">角色设定</span>
      <LockKeyhole v-if="character?.isLocked" :size="13" class="text-slate-300" />
    </div>

    <div class="p-3">
      <div class="mb-2.5 aspect-square w-full overflow-hidden rounded-[4px] border border-slate-200 bg-slate-100 flex items-center justify-center">
        <img v-if="character?.referenceImage" :src="character.referenceImage" class="size-full object-cover" alt="角色参考图" />
        <UserRound v-else :size="32" class="text-slate-400" />
      </div>

      <b class="block truncate text-xs font-bold text-slate-900">{{ character?.name || '未指定角色' }}</b>
      <p class="mt-1 line-clamp-3 text-[11px] leading-relaxed text-slate-500 font-normal">
        {{ character?.appearance || '角色外观设定解构中...' }}
      </p>
    </div>
  </article>
</template>
