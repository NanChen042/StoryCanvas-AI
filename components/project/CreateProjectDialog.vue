<script setup lang="ts">
import { ImagePlus, PenLine, Sparkles, Upload, Wand2, Palette, Check } from 'lucide-vue-next'
import type { AspectRatio } from '~/types'

defineProps<{ errorMessage?: string }>()

const emit = defineEmits<{
  close: []
  create: [payload: { title: string; story: string; style: string; aspectRatio: AspectRatio; referenceFile?: File }]
}>()

const isOpen = ref(true)

watch(isOpen, (val) => {
  if (!val) emit('close')
})

const title = ref('')
const story = ref('')
const style = ref('日系漫画')
const activeCategory = ref('anime')
const aspectRatio = ref<AspectRatio>('9:16')
const mode = ref<'story' | 'character'>('story')
const referenceFile = ref<File>()
const fileError = ref('')
const isGeneratingIdea = ref(false)

const toast = useToast()

async function generateIdea() {
  if (isGeneratingIdea.value) return
  isGeneratingIdea.value = true
  try {
    const res = await $fetch<{ success: boolean; data?: { title: string; story: string } }>('/api/projects/idea')
    if (res?.data?.title) title.value = res.data.title
    if (res?.data?.story) story.value = res.data.story
    toast.add({ title: '已生成随机故事', color: 'sky', timeout: 2000 })
  } catch (e) {
    console.error('Failed to generate idea:', e)
    toast.add({ title: '生成失败，请重试', color: 'red', timeout: 2500 })
  } finally {
    isGeneratingIdea.value = false
  }
}

function submit() {
  if (!title.value.trim() || !story.value.trim()) return
  emit('create', { title: title.value.trim(), story: story.value.trim(), style: style.value, aspectRatio: aspectRatio.value, referenceFile: referenceFile.value })
}

function chooseFile(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  fileError.value = ''
  if (!file) return
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { fileError.value = '只支持 JPG、PNG 或 WEBP 图片'; return }
  if (file.size > 5 * 1024 * 1024) { fileError.value = '图片不能超过 5MB'; return }
  referenceFile.value = file
}

const styleCategories = [
  {
    id: 'anime',
    name: '动漫漫画',
    styles: [
      { value: '日系漫画', label: '日系漫画', desc: '经典二次元分镜画风' },
      { value: '黑白线稿', label: '黑白线稿', desc: '黑白连环画线条' },
      { value: '吉卜力风', label: '吉卜力风', desc: '手绘治愈水彩风格' },
      { value: '美式美漫', label: '美式美漫', desc: '硬派复古美漫对比' },
      { value: '韩漫精绘', label: '韩漫精绘', desc: '全彩质感条漫风格' },
      { value: '热血国漫', label: '热血国漫', desc: '动感水墨国漫艺术' },
    ]
  },
  {
    id: 'cinematic',
    name: '影视写实',
    styles: [
      { value: '电影写实', label: '电影写实', desc: '真实胶片电影质感' },
      { value: '赛博朋克', label: '赛博朋克', desc: '霓虹夜景科技风格' },
      { value: '暗黑哥特', label: '暗黑哥特', desc: '戏剧暗黑光影沉郁' },
      { value: '科幻未来', label: '科幻未来', desc: '太空机械高精细节' },
      { value: '复古胶片', label: '复古胶片', desc: '老电影颗粒质感' },
    ]
  },
  {
    id: 'artistic',
    name: '艺术绘本',
    styles: [
      { value: '水彩绘本', label: '水彩绘本', desc: '温馨童话绘本插画' },
      { value: '唯美古风', label: '唯美古风', desc: '国风水墨唯美意境' },
      { value: '印象油画', label: '印象油画', desc: '经典油画笔触风格' },
      { value: '粘土定格', label: '粘土定格', desc: '手工粘土定格动画' },
      { value: '像素艺术', label: '像素艺术', desc: '怀旧8-bit像素风' },
    ]
  },
  {
    id: 'cg3d',
    name: '3D与CG',
    styles: [
      { value: '3D 动画', label: '3D 动画', desc: '三维立体动画质感' },
      { value: '虚幻引擎', label: '虚幻5渲染', desc: '次世代游戏CG画面' },
      { value: '盲盒玩具', label: '盲盒公仔', desc: 'Q萌手办陶瓷材质' },
      { value: '精美手办', label: '精美手办', desc: '写实模型收藏质感' },
    ]
  }
]

const currentStyles = computed(() => {
  return styleCategories.find(c => c.id === activeCategory.value)?.styles || styleCategories[0].styles
})

function selectStyle(val: string) {
  style.value = val
}

interface StoryIdea {
  title: string
  story: string
  tagline: string
}

const recommendedIdeas = ref<StoryIdea[]>([])
const isRecommending = ref(false)

async function fetchRecommendations() {
  if (isRecommending.value) return
  isRecommending.value = true
  try {
    const res = await $fetch<{ success: boolean; data?: { ideas: StoryIdea[] } }>(`/api/projects/idea?style=${encodeURIComponent(style.value)}`)
    if (res?.data?.ideas) {
      recommendedIdeas.value = res.data.ideas
    }
  } catch (e) {
    console.error('Failed to fetch recommendations:', e)
  } finally {
    isRecommending.value = false
  }
}

function applyIdea(idea: StoryIdea) {
  title.value = idea.title
  story.value = idea.story
  toast.add({ title: `已采用灵感：《${idea.title}》`, color: 'sky', timeout: 2000 })
}

const aspectRatioOptions: Array<{ value: AspectRatio; label: string }> = [
  { value: '9:16', label: '竖屏' },
  { value: '16:9', label: '横屏' },
  { value: '1:1', label: '方形' },
]

// Reset recommendations when style changes without triggering API
watch(style, () => {
  recommendedIdeas.value = []
})
</script>

<template>
  <UModal 
    v-model="isOpen" 
    prevent-close 
    :ui="{ 
      width: 'sm:max-w-4xl',
      overlay: { background: 'bg-slate-950/60 backdrop-blur-sm' },
      rounded: 'rounded-[4px]',
      shadow: 'shadow-2xl'
    }"
  >
    <UCard :ui="{ ring: '', rounded: 'rounded-[4px]', divide: 'divide-y divide-slate-100', header: { padding: 'px-6 sm:px-8 py-4' }, body: { padding: 'p-0 sm:p-0' }, footer: { padding: 'px-6 sm:px-8 py-4 bg-slate-50/70' } }">
      
      <!-- Fixed Header -->
      <template #header>
        <div class="flex items-center justify-between">
          <div>
            <span class="text-xs font-mono font-semibold text-slate-400 block mb-0.5">NEW PROJECT</span>
            <h2 class="text-xl font-bold tracking-tight text-slate-900">新建分镜作品</h2>
          </div>
          <UButton color="gray" variant="ghost" icon="i-heroicons-x-mark-20-solid" class="-my-1 rounded-[4px]" @click="isOpen = false" />
        </div>
      </template>

      <!-- Scrollable Form Body -->
      <form id="create-project-form" class="max-h-[75vh] overflow-y-auto p-6 sm:p-8 space-y-6 scrollbar-thin" @submit.prevent="submit">
        
        <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          
          <!-- Left Column: Story & Title Inputs -->
          <div class="md:col-span-7 space-y-5">
            
            <!-- Mode Switcher -->
            <div class="grid grid-cols-2 gap-3">
              <button 
                type="button"
                class="flex items-center gap-2.5 rounded-[4px] border-2 p-2.5 transition-all text-left" 
                :class="mode === 'story' ? 'border-slate-900 bg-slate-900 text-white font-bold' : 'border-slate-200 bg-white hover:border-slate-300 text-slate-600'" 
                @click="mode = 'story'"
              >
                <PenLine :size="16" :class="mode === 'story' ? 'text-white' : 'text-slate-400'" />
                <div>
                  <b class="block text-xs leading-tight">文字剧本</b>
                  <small class="text-[10px] opacity-75 leading-tight block mt-0.5">文本生成镜头</small>
                </div>
              </button>

              <button 
                type="button"
                class="flex items-center gap-2.5 rounded-[4px] border-2 p-2.5 transition-all text-left" 
                :class="mode === 'character' ? 'border-slate-900 bg-slate-900 text-white font-bold' : 'border-slate-200 bg-white hover:border-slate-300 text-slate-600'" 
                @click="mode = 'character'"
              >
                <ImagePlus :size="16" :class="mode === 'character' ? 'text-white' : 'text-slate-400'" />
                <div>
                  <b class="block text-xs leading-tight">指定角色造型</b>
                  <small class="text-[10px] opacity-75 leading-tight block mt-0.5">上传参考图</small>
                </div>
              </button>
            </div>

            <!-- AI Recommended Stories based on current style -->
            <div class="rounded-[4px] border border-slate-200 bg-slate-50/70 p-3 space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Sparkles :size="13" class="text-slate-900" />
                  AI 剧本灵感
                </span>
                <button 
                  type="button" 
                  @click="fetchRecommendations"
                  class="text-[11px] font-bold text-slate-800 hover:text-slate-900 flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-white border border-slate-200 shadow-sm transition-all hover:bg-slate-50"
                  :disabled="isRecommending"
                >
                  <Wand2 :size="12" :class="isRecommending ? 'animate-spin text-slate-900' : 'text-slate-500'" />
                  <span>{{ recommendedIdeas.length ? '换一批灵感' : `推荐【${style}】剧本` }}</span>
                </button>
              </div>

              <!-- Recommendation Cards (Only when user clicked) -->
              <div v-if="recommendedIdeas.length" class="grid grid-cols-1 gap-2 pt-0.5">
                <button 
                  v-for="(item, idx) in recommendedIdeas" 
                  :key="idx"
                  type="button"
                  @click="applyIdea(item)"
                  class="p-2.5 text-left rounded-[4px] border border-slate-200 bg-white hover:border-slate-400 hover:shadow-sm transition-all group"
                >
                  <div class="flex items-center justify-between mb-1">
                    <span class="text-xs font-bold text-slate-900 group-hover:text-slate-800">{{ item.title }}</span>
                    <span class="text-[10px] font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded-[4px] border border-slate-200">{{ item.tagline }}</span>
                  </div>
                  <p class="text-[11px] leading-relaxed text-slate-500 line-clamp-2">{{ item.story }}</p>
                </button>
              </div>

              <div v-else class="text-[11px] text-slate-400 text-center py-1 font-medium">
                点击右侧按钮，智能生成匹配【{{ style }}】画风的微型剧本
              </div>
            </div>

            <!-- Project Title -->
            <UFormGroup required>
              <template #label>
                <span class="text-[13px] font-bold text-slate-800">项目名称</span>
              </template>
              <UInput 
                v-model="title" 
                placeholder="例如：橘猫迟到记" 
                size="lg" 
                maxlength="60"
                :ui="{ rounded: 'rounded-[4px]', color: { white: { outline: 'shadow-none ring-1 ring-slate-200 focus:ring-2 focus:ring-slate-900' } } }"
              />
            </UFormGroup>

            <!-- Story Content -->
            <UFormGroup required>
              <template #label>
                <span class="text-[13px] font-bold text-slate-800">故事内容</span>
              </template>
              <UTextarea 
                v-model="story" 
                placeholder="填写简短剧本故事，系统将自动拆解分镜画面与对白音频……" 
                :rows="5" 
                maxlength="2000"
                size="lg"
                resize
                :ui="{ rounded: 'rounded-[4px]', color: { white: { outline: 'shadow-none ring-1 ring-slate-200 focus:ring-2 focus:ring-slate-900' } } }"
              />
              <div class="mt-1 text-right text-xs font-mono text-slate-400">{{ story.length }} / 2000</div>
            </UFormGroup>

          </div>

          <!-- Right Column: Settings & Visual Options -->
          <div class="md:col-span-5 space-y-5 border-t md:border-t-0 md:border-l border-slate-100 pt-5 md:pt-0 md:pl-6">
            
            <!-- Aspect Ratio -->
            <UFormGroup>
              <template #label>
                <span class="text-[13px] font-bold text-slate-800">画面比例</span>
              </template>
              <div class="flex gap-2">
                <button 
                  v-for="opt in aspectRatioOptions" 
                  :key="opt.value" 
                  type="button"
                  @click="aspectRatio = opt.value"
                  class="flex flex-1 flex-col items-center justify-center gap-1.5 py-2.5 rounded-[4px] border transition-all"
                  :class="aspectRatio === opt.value ? 'border-slate-900 bg-slate-900 text-white shadow-sm' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'"
                >
                  <!-- Visual Icon -->
                  <div 
                    class="border-2 rounded-[2px] transition-colors"
                    :class="[
                      aspectRatio === opt.value ? 'border-white bg-white/20' : 'border-slate-400 bg-slate-100',
                      opt.value === '9:16' ? 'w-3 h-[18px]' : opt.value === '16:9' ? 'w-[18px] h-3' : 'w-3.5 h-3.5'
                    ]"
                  />
                  <span class="text-[11px] font-bold leading-none">{{ opt.label }} ({{ opt.value }})</span>
                </button>
              </div>
            </UFormGroup>

            <!-- Visual Styles (Pill Tag Cloud) -->
            <UFormGroup>
              <template #label>
                <div class="flex items-center justify-between w-full mb-0.5">
                  <span class="text-[13px] font-bold text-slate-800 flex items-center gap-1.5">
                    <Palette :size="14" class="text-slate-500" /> 视觉画面风格
                  </span>
                </div>
              </template>

              <div class="flex flex-wrap gap-2 mt-2">
                <template v-for="cat in styleCategories" :key="cat.id">
                  <button 
                    v-for="opt in cat.styles"
                    :key="opt.value"
                    type="button"
                    @click="style = opt.value"
                    class="px-3 py-1 text-xs font-bold rounded-full border transition-all"
                    :class="style === opt.value ? 'border-slate-900 bg-slate-900 text-white shadow-sm' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'"
                  >
                    {{ opt.label }}
                  </button>
                </template>
              </div>
            </UFormGroup>

            <!-- Character Reference Upload -->
            <UFormGroup v-if="mode === 'character'" :error="fileError">
              <template #label>
                <span class="text-[13px] font-bold text-slate-800">角色参考图</span>
              </template>
              <div class="rounded-[4px] border border-dashed border-slate-300 bg-slate-50 p-3 text-center">
                <label class="flex cursor-pointer items-center justify-center gap-2 text-xs text-slate-800 hover:text-slate-900 transition-colors">
                  <Upload :size="14" class="text-slate-500" />
                  <span class="font-semibold">{{ referenceFile?.name || '选择 JPG / PNG / WEBP 图片' }}</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" class="sr-only" @change="chooseFile" />
                </label>
                <p class="mt-1 text-[10px] text-slate-400">单张图片不能超过 5MB</p>
              </div>
            </UFormGroup>

          </div>

        </div>

        <!-- Error Message -->
        <div v-if="errorMessage" class="rounded-[4px] bg-red-50 p-3 text-xs font-semibold text-red-600">
          {{ errorMessage }}
        </div>

      </form>

      <!-- Fixed Footer Submit Button -->
      <template #footer>
        <UButton 
          type="submit" 
          form="create-project-form"
          color="black" 
          block 
          size="xl" 
          :disabled="!title.trim() || !story.trim()"
          class="rounded-[4px] font-bold py-3.5 shadow-md bg-slate-900 hover:bg-slate-800 text-white"
        >
          <template #leading>
            <Sparkles :size="18" />
          </template>
          创建分镜项目
        </UButton>
      </template>

    </UCard>
  </UModal>
</template>
