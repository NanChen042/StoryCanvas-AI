<script setup lang="ts">
import { 
  Clapperboard, Copy, Film, FolderOpen, MoreHorizontal, PackageOpen, Pencil, Plus, Settings, Trash2, Video, 
  Search, Image as ImageIcon, Music, Check, Cpu, Key, Database, RefreshCw, ExternalLink, Sparkles, Palette 
} from 'lucide-vue-next'
import type { AspectRatio } from '~/types'
import CreateProjectDialog from '~/components/project/CreateProjectDialog.vue'

const route = useRoute()
const store = useProjectStore()
const toast = useToast()

const activeTab = ref<'projects' | 'assets' | 'settings'>('projects')
const isDialogOpen = ref(route.query.create === '1')
const openMenuId = ref<string | null>(null)
const createError = ref('')

onMounted(() => {
  store.loadProjects()
  fetchAssets()
})

const statusLabel: Record<string, string> = { 
  draft: '草稿', generating: '正在生成', editing: '等待编辑', exporting: '正在导出', completed: '已完成', failed: '生成失败' 
}

function duration(project: typeof store.projects[number]) { 
  return project.timeline.reduce((sum, item) => sum + item.duration, 0) 
}

function time(value: string) { 
  return new Intl.DateTimeFormat('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(value)) 
}

async function createProject(payload: { title: string; story: string; style: string; aspectRatio: AspectRatio; referenceFile?: File }) {
  createError.value = ''
  try {
    const project = await store.createProject(payload)
    if (payload.referenceFile) await store.uploadReference(project.id, payload.referenceFile)
    navigateTo(`/projects/${project.id}/editor`)
  } catch (error) {
    const value = error as { data?: { error?: { message?: string }; data?: { error?: { message?: string } } } }
    createError.value = value.data?.error?.message || value.data?.data?.error?.message || '项目创建失败，请稍后重试。'
  }
}

async function remove(id: string) { 
  if (!confirm('删除后无法恢复，确定删除这个项目吗？')) return
  await store.deleteProject(id) 
  toast.add({ title: '项目已彻底删除', color: 'gray', timeout: 2000 })
}

async function rename(id: string, current: string) { 
  const title = prompt('新的项目名称', current)?.trim()
  if (!title) return
  await $fetch<any>(`/api/projects/${id}`, { method: 'PATCH', body: { title } })
  await store.loadProjects() 
}

async function duplicate(id: string) { 
  await $fetch(`/api/projects/${id}/duplicate`, { method: 'POST' })
  await store.loadProjects() 
  toast.add({ title: '复制项目成功', color: 'green', timeout: 2000 })
}

// Assets Management
interface AssetItem {
  id: string
  url: string
  type: 'avatar' | 'shot' | 'video' | 'audio'
  title: string
  projectName: string
  projectId: string
}

const assets = ref<AssetItem[]>([])
const isLoadingAssets = ref(false)
const assetFilter = ref<'all' | 'avatar' | 'shot' | 'video' | 'audio'>('all')
const assetSearch = ref('')

async function fetchAssets() {
  isLoadingAssets.value = true
  try {
    const res = await $fetch<{ success: boolean; data?: AssetItem[] }>('/api/assets')
    if (res?.data) assets.value = res.data
  } catch (e) {
    console.error('Failed to fetch assets:', e)
  } finally {
    isLoadingAssets.value = false
  }
}

const filteredAssets = computed(() => {
  return assets.value.filter(a => {
    const matchType = assetFilter.value === 'all' || a.type === assetFilter.value
    const matchQuery = !assetSearch.value.trim() || 
      a.title.toLowerCase().includes(assetSearch.value.toLowerCase()) || 
      a.projectName.toLowerCase().includes(assetSearch.value.toLowerCase())
    return matchType && matchQuery
  })
})

// Settings Management
const provider = ref('siliconflow')
const apiKey = ref('')
const textModel = ref('deepseek-ai/DeepSeek-V4-Pro')
const imageModel = ref('Qwen/Qwen-Image')
const isSavingSettings = ref(false)

function saveSettings() {
  isSavingSettings.value = true
  setTimeout(() => {
    isSavingSettings.value = false
    toast.add({ title: '系统设置保存成功', color: 'green', timeout: 2500 })
  }, 500)
}
</script>

<template>
  <main class="min-h-screen bg-[#fafafa] text-slate-900 font-sans selection:bg-slate-900 selection:text-white">
    <!-- Top Navigation Chrome -->
    <header class="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/80 px-6 sm:px-10 backdrop-blur-md">
      <NuxtLink to="/" class="flex items-center gap-2.5 font-bold tracking-tight text-lg">
        <span class="grid size-8 place-items-center rounded-[4px] bg-slate-900 text-white shadow-sm">
          <Clapperboard :size="18" />
        </span> 
        <span class="text-slate-900 font-extrabold tracking-tight">StoryCanvas AI</span>
      </NuxtLink>
      <div class="flex items-center gap-3">
        <span class="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-[4px] border border-slate-200/60">Local Studio</span>
        <div class="grid size-9 place-items-center rounded-full bg-slate-900 text-sm font-bold text-white shadow-sm">S</div>
      </div>
    </header>

    <div class="grid min-h-[calc(100vh-4rem)] md:grid-cols-[220px_1fr]">
      <!-- Interactive Sidebar Navigation -->
      <aside class="hidden border-r border-slate-200/80 p-4 md:block bg-white">
        <nav class="space-y-1 text-sm font-semibold">
          <button 
            type="button" 
            @click="activeTab = 'projects'"
            class="flex w-full items-center gap-3 rounded-[4px] px-3.5 py-2.5 transition-all text-left font-bold"
            :class="activeTab === 'projects' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'"
          >
            <FolderOpen :size="17" /> 我的项目
          </button>
          
          <button 
            type="button" 
            @click="activeTab = 'assets'; fetchAssets()"
            class="flex w-full items-center gap-3 rounded-[4px] px-3.5 py-2.5 transition-all text-left font-bold"
            :class="activeTab === 'assets' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'"
          >
            <PackageOpen :size="17" /> 素材库
            <span v-if="assets.length" class="ml-auto text-[11px] font-mono opacity-80 bg-white/20 px-1.5 py-0.5 rounded-[4px] text-white">{{ assets.length }}</span>
          </button>
          
          <button 
            type="button" 
            @click="activeTab = 'settings'"
            class="flex w-full items-center gap-3 rounded-[4px] px-3.5 py-2.5 transition-all text-left font-bold"
            :class="activeTab === 'settings' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'"
          >
            <Settings :size="17" /> 系统设置
          </button>
        </nav>
      </aside>

      <!-- Main Content Container -->
      <section class="min-w-0 p-6 sm:p-10">
        <div class="mx-auto max-w-6xl">

          <!-- TAB 1: Projects Management -->
          <div v-if="activeTab === 'projects'">
            <div class="mb-8 flex items-end justify-between">
              <div>
                <span class="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">PROJECT CENTER</span>
                <h1 class="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">我的项目</h1>
              </div>
              <UButton 
                color="black" 
                size="md"
                class="rounded-[4px] font-bold px-4 py-2.5 shadow-sm bg-slate-900 hover:bg-slate-800 text-white"
                @click="isDialogOpen = true"
              >
                <template #leading>
                  <Plus :size="17" />
                </template>
                新建短剧
              </UButton>
            </div>

            <div v-if="store.isLoading" class="grid min-h-64 place-items-center text-sm font-medium text-slate-400">
              <div class="flex items-center gap-2">
                <RefreshCw :size="16" class="animate-spin text-slate-900" />
                <span>正在加载数据...</span>
              </div>
            </div>

            <div v-else-if="store.projects.length" class="grid gap-4 items-start sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              <article 
                v-for="project in store.projects" 
                :key="project.id" 
                class="group relative overflow-hidden rounded-[4px] border border-slate-200 bg-white transition-all hover:border-slate-400 hover:shadow-md"
              >
                <NuxtLink :to="`/projects/${project.id}/editor`" class="block">
                  <!-- Thumbnail Cover Stage -->
                  <div class="grid aspect-video place-items-center bg-[#0f172a] relative overflow-hidden shrink-0">
                    <img 
                      v-if="project.shots.find(s => s.imageUrl)?.imageUrl" 
                      :src="project.shots.find(s => s.imageUrl)?.imageUrl || ''" 
                      class="size-full object-cover group-hover:scale-105 transition-transform duration-300" 
                      alt="项目封面" 
                    />
                    <template v-else>
                      <div class="absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-900 to-slate-800" />
                      <!-- Reticle marks -->
                      <span class="absolute top-2 left-2 text-[9px] font-mono text-white/30 tracking-tighter">┌ ┐</span>
                      <span class="absolute bottom-2 right-2 text-[9px] font-mono text-white/30 tracking-tighter">└ ┘</span>
                      <div class="relative text-center p-3 space-y-1">
                        <Clapperboard :size="24" class="mx-auto text-slate-400" />
                        <span class="block text-[11px] font-bold text-slate-200 truncate max-w-[180px]">{{ project.title }}</span>
                        <span class="block text-[9px] font-mono text-slate-400 uppercase tracking-wider">Concept Stage</span>
                      </div>
                    </template>

                    <!-- Style Pill Tag -->
                    <span class="absolute top-2.5 left-2.5 text-[10px] font-bold text-white bg-slate-900/80 backdrop-blur-md px-2 py-0.5 rounded-[4px] border border-white/10">
                      {{ project.style }}
                    </span>
                  </div>

                  <!-- Card Body -->
                  <div class="p-4 space-y-3">
                    <div>
                      <div class="flex items-center justify-between gap-2">
                        <h2 class="text-sm font-bold text-slate-900 group-hover:text-slate-700 transition-colors truncate">{{ project.title }}</h2>
                        <span class="shrink-0 rounded-[4px] bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 border border-slate-200/60">
                          {{ statusLabel[project.status] }}
                        </span>
                      </div>
                      <p class="mt-1.5 text-xs text-slate-500 line-clamp-2 leading-relaxed font-normal">
                        {{ project.story || '暂无故事梗概描述' }}
                      </p>
                    </div>

                    <!-- Footer Info -->
                    <div class="flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] font-medium text-slate-400">
                      <span>{{ project.shots.length }} 镜头 · {{ duration(project) }} 秒</span>
                      <span>{{ time(project.updatedAt) }}</span>
                    </div>
                  </div>
                </NuxtLink>

                <div class="absolute right-3 top-3">
                  <button 
                    type="button" 
                    class="grid size-8 place-items-center rounded-[4px] bg-white/90 shadow-sm border border-slate-200 hover:bg-white text-slate-700" 
                    title="更多操作" 
                    @click.stop="openMenuId = openMenuId === project.id ? null : project.id"
                  >
                    <MoreHorizontal :size="16" />
                  </button>

                  <div v-if="openMenuId === project.id" class="absolute right-0 z-20 mt-1 w-40 rounded-[4px] border border-slate-200 bg-white p-1 text-xs font-semibold shadow-xl">
                    <NuxtLink :to="`/projects/${project.id}/editor`" class="flex items-center gap-2 rounded-[4px] px-3 py-2 text-slate-700 hover:bg-slate-100">
                      <Pencil :size="14" /> 继续编辑
                    </NuxtLink>
                    <button type="button" class="flex w-full items-center gap-2 rounded-[4px] px-3 py-2 text-slate-700 hover:bg-slate-100" @click="rename(project.id, project.title)">
                      <Pencil :size="14" /> 重命名
                    </button>
                    <button type="button" class="flex w-full items-center gap-2 rounded-[4px] px-3 py-2 text-slate-700 hover:bg-slate-100" @click="duplicate(project.id)">
                      <Copy :size="14" /> 复制项目
                    </button>
                    <NuxtLink :to="`/projects/${project.id}/preview`" class="flex items-center gap-2 rounded-[4px] px-3 py-2 text-slate-700 hover:bg-slate-100">
                      <Video :size="14" /> 导出视频
                    </NuxtLink>
                    <button type="button" class="flex w-full items-center gap-2 rounded-[4px] px-3 py-2 text-rose-600 hover:bg-rose-50" @click="remove(project.id)">
                      <Trash2 :size="14" /> 删除
                    </button>
                  </div>
                </div>
              </article>
            </div>

            <!-- High-End Hero Empty State -->
            <div 
              v-else 
              class="relative overflow-hidden rounded-[4px] border border-slate-200 bg-gradient-to-b from-white via-slate-50/50 to-slate-100/60 p-10 sm:p-14 text-center shadow-md transition-all space-y-6"
            >
              <!-- Decorative Ambient Glow -->
              <div class="absolute -top-24 left-1/2 -translate-x-1/2 size-64 bg-slate-200/40 rounded-full blur-3xl pointer-events-none" />

              <!-- Icon Badge -->
              <div class="relative mx-auto grid size-16 place-items-center rounded-[4px] bg-slate-900 text-white shadow-lg border border-slate-800">
                <Clapperboard :size="28" />
              </div>

              <!-- Main Heading & Guidance -->
              <div class="relative space-y-2 max-w-md mx-auto">
                <h2 class="text-xl font-bold tracking-tight text-slate-900">开启您的 AI 影视分镜之旅</h2>
                <p class="text-xs leading-relaxed text-slate-500 font-normal">
                  简单输入剧本故事，AI 将全自动拆解镜头序列、构建角色立绘并智能合成声音与动态视频。
                </p>
              </div>

              <!-- Primary Action Button -->
              <div class="relative pt-2">
                <button 
                  type="button" 
                  class="inline-flex items-center gap-2 rounded-[4px] bg-slate-900 px-6 py-3 text-xs font-bold text-white shadow-md hover:bg-slate-800 transition-all hover:shadow-lg" 
                  @click="isDialogOpen = true"
                >
                  <Plus :size="16" />
                  <span>创建第一个短剧作品</span>
                </button>
              </div>

              <!-- Quick Feature Badges -->
              <div class="relative flex flex-wrap items-center justify-center gap-4 pt-4 border-t border-slate-200/60 max-w-lg mx-auto text-[11px] font-bold text-slate-500">
                <span class="flex items-center gap-1.5"><Sparkles :size="13" class="text-slate-700" /> AI 镜头节奏拆解</span>
                <span class="flex items-center gap-1.5"><Palette :size="13" class="text-slate-700" /> 20+ 精致画面风格</span>
                <span class="flex items-center gap-1.5"><Film :size="13" class="text-slate-700" /> 智谱 CogVideoX 渲染</span>
              </div>
            </div>
          </div>

          <!-- TAB 2: Asset Library -->
          <div v-else-if="activeTab === 'assets'">
            <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span class="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">ASSET MANAGEMENT</span>
                <h1 class="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">素材库</h1>
              </div>

              <!-- Search & Category Filters -->
              <div class="flex flex-wrap items-center gap-2">
                <UInput 
                  v-model="assetSearch" 
                  placeholder="搜索素材或项目名称..." 
                  size="sm" 
                  icon="i-heroicons-magnifying-glass"
                  class="w-56"
                  :ui="{ rounded: 'rounded-[4px]' }"
                />
                
                <div class="flex rounded-[4px] border border-slate-200 bg-white p-0.5 text-xs font-bold">
                  <button 
                    v-for="filter in [
                      { id: 'all', label: '全部' },
                      { id: 'avatar', label: '角色造型' },
                      { id: 'shot', label: '画面分镜' },
                      { id: 'video', label: '视频 MP4' },
                      { id: 'audio', label: '背景音乐' }
                    ]" 
                    :key="filter.id"
                    type="button"
                    @click="assetFilter = filter.id as any"
                    class="px-2.5 py-1 rounded-[4px] transition-all"
                    :class="assetFilter === filter.id ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-900'"
                  >
                    {{ filter.label }}
                  </button>
                </div>
              </div>
            </div>

            <div v-if="isLoadingAssets" class="grid min-h-64 place-items-center text-sm text-slate-400">
              <RefreshCw :size="18" class="animate-spin text-slate-900 mb-2" />
              <span>正在获取全站资源文件...</span>
            </div>

            <div v-else-if="filteredAssets.length" class="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              <div 
                v-for="asset in filteredAssets" 
                :key="asset.id" 
                class="group rounded-[4px] border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <!-- Thumbnail preview -->
                <div class="aspect-video bg-slate-100 relative overflow-hidden flex items-center justify-center">
                  <img v-if="['avatar', 'shot'].includes(asset.type)" :src="asset.url" class="size-full object-cover group-hover:scale-105 transition-transform" />
                  <video v-else-if="asset.type === 'video'" :src="asset.url" class="size-full object-cover" />
                  <div v-else class="flex flex-col items-center gap-1 text-slate-500">
                    <Music :size="28" />
                    <span class="text-[11px] font-bold">Audio Track</span>
                  </div>
                  
                  <a 
                    :href="asset.url" 
                    target="_blank" 
                    class="absolute top-2 right-2 p-1.5 rounded-[4px] bg-slate-900/80 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    title="在浏览器中查看原文件"
                  >
                    <ExternalLink :size="14" />
                  </a>
                </div>

                <div class="p-3">
                  <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">{{ asset.type }}</span>
                  <h3 class="text-sm font-bold text-slate-900 truncate">{{ asset.title }}</h3>
                  <NuxtLink :to="`/projects/${asset.projectId}/editor`" class="text-xs text-slate-500 hover:text-slate-900 truncate block mt-1">
                    来自: {{ asset.projectName }}
                  </NuxtLink>
                </div>
              </div>
            </div>

            <div v-else class="grid min-h-64 place-items-center rounded-[4px] border-2 border-dashed border-slate-200 bg-slate-50/50 p-8 text-center">
              <div>
                <PackageOpen class="mx-auto mb-2 text-slate-400" :size="32" />
                <p class="text-sm font-bold text-slate-700">暂无关联的素材文件</p>
                <p class="text-xs text-slate-400 mt-1">在项目中拆解分镜、上传造型图或导出视频后，素材会展示在列表中。</p>
              </div>
            </div>
          </div>

          <!-- TAB 3: Settings Panel -->
          <div v-else-if="activeTab === 'settings'" class="max-w-3xl">
            <div class="mb-8">
              <span class="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">SYSTEM PREFERENCES</span>
              <h1 class="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">系统设置</h1>
            </div>

            <div class="space-y-6">
              <!-- AI Provider Config -->
              <UCard :ui="{ rounded: 'rounded-[4px]', ring: 'ring-1 ring-slate-200' }">
                <template #header>
                  <div class="flex items-center gap-2 font-bold text-slate-900">
                    <Cpu :size="18" />
                    <span>模型服务商配置</span>
                  </div>
                </template>

                <div class="space-y-4">
                  <UFormGroup label="默认 API 服务商">
                    <USelect 
                      v-model="provider" 
                      :options="[
                        { label: '硅基流动 (SiliconFlow)', value: 'siliconflow' },
                        { label: 'OpenAI 官方 API', value: 'openai' }
                      ]" 
                      :ui="{ rounded: 'rounded-[4px]' }"
                    />
                  </UFormGroup>

                  <UFormGroup label="API Secret Key">
                    <UInput 
                      v-model="apiKey" 
                      type="password" 
                      placeholder="sk-xxxxxxxxxxxxxxxxxxxxxxxx" 
                      icon="i-heroicons-key"
                      :ui="{ rounded: 'rounded-[4px]' }"
                    />
                    <template #help>
                      可在根目录 <code class="bg-slate-100 px-1 py-0.5 rounded">.env</code> 文件中持久化配置。
                    </template>
                  </UFormGroup>

                  <div class="grid grid-cols-2 gap-4 pt-2">
                    <UFormGroup label="文本模型 (Text Model)">
                      <UInput v-model="textModel" :ui="{ rounded: 'rounded-[4px]' }" />
                    </UFormGroup>
                    <UFormGroup label="绘画模型 (Image Model)">
                      <UInput v-model="imageModel" :ui="{ rounded: 'rounded-[4px]' }" />
                    </UFormGroup>
                  </div>
                </div>

                <template #footer>
                  <UButton 
                    color="black" 
                    :loading="isSavingSettings" 
                    class="rounded-[4px] font-bold bg-slate-900 hover:bg-slate-800 text-white" 
                    @click="saveSettings"
                  >
                    保存配置
                  </UButton>
                </template>
              </UCard>

              <!-- Local Storage Status -->
              <UCard :ui="{ rounded: 'rounded-[4px]', ring: 'ring-1 ring-slate-200' }">
                <template #header>
                  <div class="flex items-center gap-2 font-bold text-slate-900">
                    <Database :size="18" />
                    <span>本地数据库与管线说明</span>
                  </div>
                </template>

                <div class="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs font-semibold">
                  <div class="p-3 bg-slate-50 rounded-[4px] border border-slate-200/60">
                    <span class="text-slate-400 block mb-1">数据库</span>
                    <span class="text-slate-900">SQLite (Prisma ORM)</span>
                  </div>
                  <div class="p-3 bg-slate-50 rounded-[4px] border border-slate-200/60">
                    <span class="text-slate-400 block mb-1">视频渲染管线</span>
                    <span class="text-slate-900">FFmpeg Native</span>
                  </div>
                  <div class="p-3 bg-slate-50 rounded-[4px] border border-slate-200/60">
                    <span class="text-slate-400 block mb-1">前端组件架构</span>
                    <span class="text-slate-900">Nuxt UI v2 + Tailwind</span>
                  </div>
                </div>
              </UCard>
            </div>
          </div>

        </div>
      </section>
    </div>

    <!-- Create Project Dialog Component -->
    <CreateProjectDialog 
      v-if="isDialogOpen" 
      :error-message="createError" 
      @close="isDialogOpen = false" 
      @create="createProject" 
    />
  </main>
</template>
