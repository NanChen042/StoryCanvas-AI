<script setup lang="ts">
import { VueFlow, useVueFlow, type Connection, type NodeMouseEvent } from '@vue-flow/core'
import { Background } from '@vue-flow/background'; import { Controls } from '@vue-flow/controls'
import '@vue-flow/core/dist/style.css';import '@vue-flow/core/dist/theme-default.css';import '@vue-flow/controls/dist/style.css'
import { ArrowLeft, Check, LayoutGrid, LoaderCircle, Play, Redo2, Save, Sparkles, Undo2, WandSparkles, ChevronLeft, ChevronRight, Copy, Trash2, Plus } from 'lucide-vue-next'
import type { Shot, TimelineItem } from '~/types'
const route=useRoute();const projectId=computed(()=>String(route.params.id));const projectStore=useProjectStore();const canvasStore=useCanvasStore();const timelineStore=useTimelineStore();const activeTab=ref<'assistant'|'properties'>('properties');const selectedShotId=ref<string>();const selectedCharacterId=ref<string>();const generationStage=ref('');const isGeneratingVideo=ref(false);const {fitView, project: projectCoords}=useVueFlow()
const project=computed(()=>projectStore.currentProject);const selectedShot=computed(()=>project.value?.shots.find(s=>s.id===selectedShotId.value));const selectedCharacter=computed(()=>project.value?.characters.find(c=>c.id===selectedCharacterId.value));const totalDuration=computed(()=>timelineStore.items.reduce((sum,item)=>sum+item.duration,0));const previewItem=ref<TimelineItem>()
const viewMode = ref<'canvas' | 'table'>('canvas')
const isLeftCollapsed = ref(false)
const isRightCollapsed = ref(false)
const isBottomCollapsed = ref(false)

const contextMenu = ref<{
  isOpen: boolean
  x: number
  y: number
  canvasPos: { x: number; y: number }
  node: any
}>({
  isOpen: false,
  x: 0,
  y: 0,
  canvasPos: { x: 0, y: 0 },
  node: null
})

function onPaneContextMenu(event: MouseEvent) {
  event.preventDefault()
  const coords = projectCoords({ x: event.clientX, y: event.clientY })
  contextMenu.value = {
    isOpen: true,
    x: event.clientX,
    y: event.clientY,
    canvasPos: coords,
    node: null
  }
}

function onNodeContextMenu(param: NodeMouseEvent) {
  param.event.preventDefault()
  param.event.stopPropagation()
  const mouseEv = param.event as MouseEvent
  contextMenu.value = {
    isOpen: true,
    x: mouseEv.clientX || 100,
    y: mouseEv.clientY || 100,
    canvasPos: param.node.position,
    node: param.node
  }
}

function closeContextMenu() {
  contextMenu.value.isOpen = false
}

async function createNewShotAt(pos: { x: number; y: number }) {
  const res = await $fetch<{ success: boolean; data?: Shot }>(`/api/projects/${projectId.value}/shots`, {
    method: 'POST',
    body: { x: pos.x, y: pos.y }
  })
  const loaded = await projectStore.loadProject(projectId.value)
  if (loaded) {
    canvasStore.hydrate(loaded)
    if (res?.data?.id) {
      selectedShotId.value = res.data.id
      activeTab.value = 'properties'
    }
  }
}

onMounted(() => {
  window.addEventListener('click', closeContextMenu)
})
onUnmounted(() => {
  window.removeEventListener('click', closeContextMenu)
})
onMounted(async()=>{const loaded=await projectStore.loadProject(projectId.value);if(loaded){canvasStore.hydrate(loaded);timelineStore.hydrate(loaded);nextTick(()=>fitView({padding:.16}))}})
watch(()=>project.value?.nodes,()=>{if(project.value)canvasStore.hydrate(project.value)},{deep:false})
async function generate(){generationStage.value='正在理解故事…';const timer=setInterval(()=>{const stages=['正在创建角色…','正在拆分剧情…','正在生成镜头…','正在整理画布…'];generationStage.value=stages[Math.min(stages.indexOf(generationStage.value)+1,stages.length-1)]||stages[0]},1800);await projectStore.generateStoryboard(projectId.value);clearInterval(timer);generationStage.value='';if(project.value){canvasStore.hydrate(project.value);timelineStore.hydrate(project.value);nextTick(()=>fitView({padding:.15}))}}
function nodeClick(event:NodeMouseEvent){selectedShotId.value=String(event.node.data.shotId||'')||undefined;selectedCharacterId.value=String(event.node.data.entityId||'')||undefined;activeTab.value='properties'}
 async function connect(connection:Connection){if(!connection.source||!connection.target)return;canvasStore.addConnection(connection.source,connection.target,connection.sourceHandle,connection.targetHandle);await canvasStore.saveEdges(projectId.value)}
async function autoLayout(){canvasStore.autoLayout();await Promise.all([canvasStore.savePositions(projectId.value),canvasStore.saveEdges(projectId.value)]);fitView({padding:.15})}
async function duplicateShot(){if(!selectedShot.value)return;await $fetch(`/api/projects/${projectId.value}/shots/${selectedShot.value.id}/duplicate`,{method:'POST'});const loaded=await projectStore.loadProject(projectId.value);if(loaded)canvasStore.hydrate(loaded)}
async function removeShot(forceId?: string){const idToRemove = forceId || selectedShot.value?.id; if(!idToRemove||!confirm('确定删除这个分镜吗？'))return;await $fetch(`/api/projects/${projectId.value}/shots/${idToRemove}`,{method:'DELETE'});if(selectedShotId.value === idToRemove) selectedShotId.value=undefined;const loaded=await projectStore.loadProject(projectId.value);if(loaded){canvasStore.hydrate(loaded);timelineStore.hydrate(loaded)}}
async function removeNodes(nodes:Array<{id:string}>){for(const node of nodes)await $fetch(`/api/projects/${projectId.value}/nodes/${node.id}`,{method:'DELETE'})}
function onAgentUpdated(shot:Shot){const index=project.value?.shots.findIndex(s=>s.id===shot.id)??-1;if(project.value&&index>=0)project.value.shots[index]=shot}
function setTimelineDuration(id:string,value:number){timelineStore.setDuration(projectId.value,id,value)}
async function uploadShot(file:File){if(!selectedShot.value)return;const data=new FormData();data.append('file',file);await $fetch(`/api/projects/${projectId.value}/shots/${selectedShot.value.id}/upload`,{method:'POST',body:data});await projectStore.loadProject(projectId.value)}
async function generateVoice(){if(!selectedShot.value)return;try{await $fetch(`/api/projects/${projectId.value}/shots/${selectedShot.value.id}/voice`,{method:'POST'});await projectStore.loadProject(projectId.value)}catch(e:any){alert('配音生成失败: '+(e.data?.error?.message||e.data?.message||e.message||''))}}
async function generateVideo(){if(!selectedShot.value)return;isGeneratingVideo.value=true;try{await $fetch(`/api/projects/${projectId.value}/shots/${selectedShot.value.id}/video`,{method:'POST'});await projectStore.loadProject(projectId.value)}catch(e:any){alert('视频生成失败: '+(e.data?.error?.message||e.data?.message||e.message||''))}isGeneratingVideo.value=false}
async function addAllShotsToTimeline(){for(const shot of project.value?.shots||[])await timelineStore.add(projectId.value,shot)}
</script>
<template>
  <main v-if="project" class="flex h-screen min-h-[720px] flex-col overflow-hidden bg-slate-100">
    <!-- Header Navbar -->
    <header class="z-20 flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 shadow-sm">
      <div class="flex min-w-0 items-center gap-3">
        <NuxtLink to="/projects" class="grid size-8 place-items-center rounded-[4px] text-slate-600 hover:bg-slate-100 transition-colors" title="返回项目中心">
          <ArrowLeft :size="18" />
        </NuxtLink>
        <h1 class="truncate text-sm font-bold text-slate-900">{{ project.title }}</h1>
        <span class="hidden items-center gap-1.5 text-xs font-medium text-slate-500 md:flex">
          <LoaderCircle v-if="projectStore.saveState==='saving'" :size="13" class="animate-spin text-slate-700" />
          <Check v-else :size="13" class="text-emerald-600" />
          {{ {unsaved:'未保存',saving:'保存中',saved:'已保存',failed:'保存失败'}[projectStore.saveState] }}
        </span>
      </div>

      <!-- Center View Mode Switcher -->
      <div class="flex items-center gap-1 rounded-[4px] border border-slate-200 bg-slate-50 p-1">
        <button 
          class="px-3 py-1 text-xs font-bold rounded-[4px] transition-all" 
          :class="viewMode==='canvas'?'bg-slate-900 text-white shadow-sm':'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'" 
          @click="viewMode='canvas'"
        >
          节点画布
        </button>
        <button 
          class="px-3 py-1 text-xs font-bold rounded-[4px] transition-all" 
          :class="viewMode==='table'?'bg-slate-900 text-white shadow-sm':'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'" 
          @click="viewMode='table'"
        >
          脚本表格
        </button>
      </div>

      <!-- Canvas Controls -->
      <div v-if="viewMode==='canvas'" class="flex items-center gap-1 rounded-[4px] border border-slate-200 bg-slate-50 p-1">
        <button class="grid size-7 place-items-center rounded-[4px] text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 transition-colors" title="撤销"><Undo2 :size="15" /></button>
        <button class="grid size-7 place-items-center rounded-[4px] text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 transition-colors" title="重做"><Redo2 :size="15" /></button>
        <button class="grid size-7 place-items-center rounded-[4px] text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 transition-colors" title="自动整理" @click="autoLayout"><LayoutGrid :size="15" /></button>
      </div>

      <!-- Action Buttons -->
      <div class="flex gap-2">
        <button 
          v-if="project.shots.length" 
          class="hidden items-center gap-2 rounded-[4px] border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm transition-all sm:flex" 
          :disabled="projectStore.isLoading" 
          @click="projectStore.generateAllShots(projectId)"
        >
          <WandSparkles :size="14" class="text-slate-500" /> 
          生成全部画面
        </button>

        <NuxtLink 
          :to="`/projects/${project.id}/preview`" 
          class="flex items-center gap-2 rounded-[4px] bg-slate-900 px-4 py-1.5 text-xs font-bold text-white hover:bg-slate-800 shadow-sm transition-all"
        >
          <Play :size="14" /> 
          成片预览
        </NuxtLink>
      </div>
    </header>

    <!-- Error Toast Banner -->
    <div v-if="projectStore.errorMessage" class="z-30 bg-red-600 px-4 py-2 text-center text-xs font-bold text-white">
      {{ projectStore.errorMessage }}
    </div>

    <!-- Main Workspace Grid -->
    <div 
      class="grid min-h-0 flex-1 transition-[grid-template-columns] duration-300 overflow-hidden"
      :style="{ gridTemplateColumns: `${isLeftCollapsed ? '0px' : '220px'} minmax(0,1fr) ${isRightCollapsed ? '0px' : '320px'}` }"
    >
      
      <!-- Left Asset Sidebar -->
      <div v-show="!isLeftCollapsed" class="hidden lg:block border-r border-slate-200 bg-white overflow-hidden h-full">
        <AssetSidebar :characters="project.characters" :shots="project.shots" class="h-full" @upload="projectStore.uploadReference(projectId,$event)" />
      </div>

      <!-- Central Canvas Stage -->
      <section class="relative min-w-0 bg-[#f8fafc]">
        
        <!-- Floating Left/Right Collapse Toggle Buttons -->
        <div class="absolute top-3 left-3 z-30 flex items-center gap-2">
          <button 
            type="button"
            @click="isLeftCollapsed = !isLeftCollapsed"
            class="grid size-8 place-items-center rounded-[4px] bg-white/90 backdrop-blur-sm border border-slate-200 shadow-sm text-slate-700 hover:bg-white hover:text-slate-900 transition-all"
            :title="isLeftCollapsed ? '展开左侧素材库' : '折叠左侧素材库'"
          >
            <ChevronRight v-if="isLeftCollapsed" :size="16" />
            <ChevronLeft v-else :size="16" />
          </button>
        </div>

        <div class="absolute top-3 right-3 z-30 flex items-center gap-2">
          <button 
            type="button"
            @click="isRightCollapsed = !isRightCollapsed"
            class="grid size-8 place-items-center rounded-[4px] bg-white/90 backdrop-blur-sm border border-slate-200 shadow-sm text-slate-700 hover:bg-white hover:text-slate-900 transition-all"
            :title="isRightCollapsed ? '展开右侧属性面板' : '折叠右侧属性面板'"
          >
            <ChevronLeft v-if="isRightCollapsed" :size="16" />
            <ChevronRight v-else :size="16" />
          </button>
        </div>

        <template v-if="viewMode === 'canvas'">
          <VueFlow 
            v-model:nodes="canvasStore.nodes" 
            v-model:edges="canvasStore.edges" 
            :min-zoom=".3" 
            :max-zoom="1.6" 
            fit-view-on-init 
            class="dot-grid" 
            @node-click="nodeClick" 
            @node-drag-stop="canvasStore.savePositions(projectId)" 
            @nodes-delete="removeNodes" 
            @connect="connect"
            @pane-context-menu="onPaneContextMenu"
            @node-context-menu="onNodeContextMenu"
          >
            <Background pattern-color="transparent"/>
            <Controls position="bottom-right"/>
            <template #node-character="{data}"><CharacterNode :character="project.characters.find(c=>c.id===data.entityId)"/></template>
            <template #node-story><StoryNode :title="project.title" :story="project.story"/></template>
            <template #node-final><FinalNode/></template>
            <template #node-shot="{data}"><ShotNode v-if="project.shots.find(s=>s.id===data.shotId)" :shot="project.shots.find(s=>s.id===data.shotId)!" :index="project.shots.findIndex(s=>s.id===data.shotId)" :is-in-timeline="timelineStore.items.some(i=>i.shotId===data.shotId)" @generate="projectStore.generateShot(projectId,data.shotId)" @add="timelineStore.add(projectId,project.shots.find(s=>s.id===data.shotId)!)"/></template>
          </VueFlow>

          <!-- Floating Right-Click Context Menu -->
          <div 
            v-if="contextMenu.isOpen" 
            class="fixed z-50 w-48 rounded-[4px] border border-slate-200 bg-white/95 p-1 text-xs font-semibold shadow-2xl backdrop-blur-md space-y-0.5"
            :style="{ top: `${contextMenu.y}px`, left: `${contextMenu.x}px` }"
            @click.stop
          >
            <template v-if="contextMenu.node">
              <div class="px-2.5 py-1 text-[10px] font-mono text-slate-400 border-b border-slate-100 uppercase truncate">
                节点: {{ contextMenu.node.id }}
              </div>

              <button 
                v-if="contextMenu.node.type === 'shot'"
                type="button" 
                class="flex w-full items-center gap-2 rounded-[4px] px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 transition-colors"
                @click="projectStore.generateShot(projectId, contextMenu.node.data.shotId); closeContextMenu()"
              >
                <Sparkles :size="14" class="text-slate-900" />
                <span>生成分镜画面</span>
              </button>

              <button 
                v-if="contextMenu.node.type === 'shot'"
                type="button" 
                class="flex w-full items-center gap-2 rounded-[4px] px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 transition-colors"
                @click="timelineStore.add(projectId, project.shots.find(s => s.id === contextMenu.node.data.shotId)!); closeContextMenu()"
              >
                <Plus :size="14" />
                <span>加入剪辑时间轴</span>
              </button>

              <button 
                v-if="contextMenu.node.type === 'shot'"
                type="button" 
                class="flex w-full items-center gap-2 rounded-[4px] px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 transition-colors"
                @click="selectedShotId = contextMenu.node.data.shotId; duplicateShot(); closeContextMenu()"
              >
                <Copy :size="14" />
                <span>复制该分镜</span>
              </button>

              <div class="my-1 border-t border-slate-100" />

              <button 
                type="button" 
                class="flex w-full items-center gap-2 rounded-[4px] px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 transition-colors"
                @click="removeShot(contextMenu.node.data.shotId); closeContextMenu()"
              >
                <Trash2 :size="14" />
                <span>删除此节点</span>
              </button>
            </template>

            <template v-else>
              <div class="px-2.5 py-1 text-[10px] font-mono text-slate-400 border-b border-slate-100 uppercase">
                画布快捷指令
              </div>

              <button 
                type="button" 
                class="flex w-full items-center gap-2 rounded-[4px] px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 transition-colors"
                @click="createNewShotAt(contextMenu.canvasPos); closeContextMenu()"
              >
                <Plus :size="14" class="text-slate-900" />
                <span>新增手写分镜节点</span>
              </button>

              <button 
                type="button" 
                class="flex w-full items-center gap-2 rounded-[4px] px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 transition-colors"
                @click="autoLayout(); closeContextMenu()"
              >
                <LayoutGrid :size="14" />
                <span>一键整理对齐节点</span>
              </button>
            </template>
          </div>

          <!-- Floating Empty Canvas Command Card -->
          <div v-if="!project.shots.length" class="absolute inset-0 z-10 pointer-events-none grid place-items-center p-6">
            <div class="pointer-events-auto w-full max-w-md rounded-[4px] border border-slate-200/90 bg-white/95 p-6 shadow-2xl backdrop-blur-md space-y-4">
              
              <!-- Card Header -->
              <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                <div class="flex items-center gap-2">
                  <span class="grid size-7 place-items-center rounded-[4px] bg-slate-900 text-white">
                    <Sparkles :size="14" />
                  </span>
                  <span class="text-xs font-mono font-bold tracking-wider text-slate-500 uppercase">Storyboard Engine</span>
                </div>
                <span class="text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-[4px] border border-slate-200">
                  画风: {{ project.style }}
                </span>
              </div>

              <!-- Story Context Preview -->
              <div class="space-y-1 bg-slate-50 p-3 rounded-[4px] border border-slate-100">
                <b class="text-xs font-bold text-slate-900 block truncate">{{ project.title }}</b>
                <p class="text-xs text-slate-500 leading-relaxed line-clamp-3 font-normal">{{ project.story }}</p>
              </div>

              <!-- Instruction Text -->
              <p class="text-xs text-slate-600 leading-relaxed font-normal">
                点击下方按钮，AI 将根据剧本节奏自动拆解 4-12 个镜头节点，并智能提取角色造型与画风约束面。
              </p>

              <!-- Generation Trigger Button -->
              <div class="space-y-2">
                <button 
                  class="flex w-full items-center justify-center gap-2 rounded-[4px] bg-slate-900 px-4 py-3 text-xs font-bold text-white shadow-md hover:bg-slate-800 transition-all disabled:opacity-50" 
                  :disabled="projectStore.isLoading" 
                  @click="generate"
                >
                  <LoaderCircle v-if="projectStore.isLoading" :size="15" class="animate-spin text-white"/>
                  <Sparkles v-else :size="15"/>
                  <span>{{ generationStage || '智能拆分镜头与角色节点' }}</span>
                </button>

                <!-- Progress Bar when loading -->
                <div v-if="projectStore.isLoading" class="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div class="h-full bg-slate-900 animate-pulse rounded-full w-2/3 transition-all duration-500" />
                </div>
              </div>

            </div>
          </div>
        </template>
        
        <ScriptTable v-else-if="viewMode === 'table'" class="absolute inset-0 z-20" :project-id="projectId" :shots="project.shots" @update="projectStore.updateShotLocal" @remove="removeShot" @generate="projectStore.generateShot(projectId, $event)" />
      </section>

      <!-- Right Inspector Panel -->
      <aside v-show="!isRightCollapsed" class="z-10 hidden min-h-0 border-l border-slate-200 bg-white lg:flex lg:flex-col overflow-hidden">
        <div class="grid grid-cols-2 border-b border-slate-200 p-2 gap-1 bg-slate-50/50">
          <button 
            class="rounded-[4px] px-3 py-1.5 text-xs font-bold transition-all" 
            :class="activeTab==='assistant'?'bg-slate-900 text-white shadow-sm':'text-slate-600 hover:text-slate-900'" 
            @click="activeTab='assistant'"
          >
            AI 助手
          </button>
          <button 
            class="rounded-[4px] px-3 py-1.5 text-xs font-bold transition-all" 
            :class="activeTab==='properties'?'bg-slate-900 text-white shadow-sm':'text-slate-600 hover:text-slate-900'" 
            @click="activeTab='properties'"
          >
            属性节点
          </button>
        </div>

        <div class="min-h-0 flex-1 overflow-y-auto relative">
          <div v-if="isGeneratingVideo" class="absolute inset-0 z-50 grid place-items-center bg-white/80 backdrop-blur-[1px]">
            <div class="text-center text-slate-900 space-y-2">
              <LoaderCircle class="mx-auto animate-spin text-slate-900" :size="24"/>
              <p class="text-xs font-bold">正在生成动态视频镜头<br/><span class="text-[11px] font-normal text-slate-500">请稍候 (约需 1-3 分钟)...</span></p>
            </div>
          </div>

          <AgentPanel v-if="activeTab==='assistant'" :project-id="projectId" :shot="selectedShot" @updated="onAgentUpdated"/>
          <PropertyPanel v-else-if="selectedShot" :shot="selectedShot" @update="projectStore.updateShotLocal(selectedShot.id,$event)" @duplicate="duplicateShot" @remove="removeShot" @add="timelineStore.add(projectId,selectedShot)" @upload="uploadShot" @voice="generateVoice" @video="generateVideo"/>
          <CharacterPropertyPanel v-else-if="selectedCharacter" :character="selectedCharacter" @update="projectStore.updateCharacterLocal(selectedCharacter.id, $event)" @generate-avatar="projectStore.generateAvatar(projectId, selectedCharacter.id)" />
          <div v-else class="grid h-full place-items-center p-6 text-center text-xs leading-relaxed text-slate-400">
            在画布中选中分镜、角色或节点<br/>即可在此查看并调整属性
          </div>
        </div>
      </aside>
    </div>

    <!-- Bottom Video Timeline -->
    <VideoTimeline 
      :items="timelineStore.items" 
      :shots="project.shots" 
      :total-duration="totalDuration" 
      :is-collapsed="isBottomCollapsed"
      @toggle-collapse="isBottomCollapsed = !isBottomCollapsed"
      @remove="timelineStore.remove(projectId,$event)" 
      @reorder="timelineStore.reorder(projectId,$event)" 
      @duration="setTimelineDuration" 
      @preview="navigateTo(`/projects/${projectId}/preview`)" 
      @preview-item="previewItem=$event" 
      @add-all="addAllShotsToTimeline" 
    />

    <!-- Fullscreen Video Preview Modal -->
    <div v-if="previewItem" class="absolute inset-0 z-[100] grid place-items-center bg-slate-950/80 p-6 backdrop-blur-sm" @click="previewItem=undefined">
      <div class="relative max-h-full max-w-full overflow-hidden rounded-[4px] bg-slate-900 shadow-2xl border border-slate-700" :class="project.aspectRatio==='9:16'?'aspect-[9/16] h-full':project.aspectRatio==='16:9'?'aspect-video w-full max-w-6xl':'aspect-square h-full'">
        <video v-if="project.shots.find(s=>s.id===previewItem?.shotId)?.videoUrl" :src="project.shots.find(s=>s.id===previewItem?.shotId)?.videoUrl!" class="size-full object-cover" autoplay loop playsinline />
        <img v-else :src="project.shots.find(s=>s.id===previewItem?.shotId)?.imageUrl||''" class="size-full object-cover" :class="'motion-'+project.shots.find(s=>s.id===previewItem?.shotId)?.motion" />
        <div class="absolute bottom-[8%] left-[8%] right-[8%] rounded-[4px] bg-slate-950/80 px-4 py-3 text-center text-xs font-bold text-white backdrop-blur-sm border border-slate-800 shadow-lg">
          {{ project.shots.find(s=>s.id===previewItem?.shotId)?.subtitle || project.shots.find(s=>s.id===previewItem?.shotId)?.dialogue }}
        </div>
      </div>
    </div>
  </main>

  <main v-else class="grid min-h-screen place-items-center bg-slate-50">
    <div class="text-center space-y-3">
      <LoaderCircle v-if="projectStore.isLoading" class="mx-auto animate-spin text-slate-700" :size="28" />
      <template v-else>
        <h1 class="text-xl font-bold text-slate-900">{{ projectStore.errorMessage||'未查找到目标项目' }}</h1>
        <NuxtLink to="/projects" class="inline-flex rounded-[4px] bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 transition-colors">
          返回项目中心
        </NuxtLink>
      </template>
    </div>
  </main>
</template>

<style>
.vue-flow__node {
  border: 0;
  background: transparent;
  width: auto;
}
.vue-flow__node.selected article {
  box-shadow: 0 0 0 2px #0f172a, 0 4px 12px rgba(15, 23, 42, 0.15);
}
.vue-flow__controls {
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}
.vue-flow__controls-button {
  width: 30px;
  height: 30px;
  border: 0;
  border-bottom: 1px solid #f1f5f9;
  background: white;
  color: #475569;
}

.motion-zoom-in { animation: zoom-in 8s linear both; }
.motion-zoom-out { animation: zoom-out 8s linear both; }
.motion-pan-left { animation: pan-left 8s linear both; }
.motion-pan-right { animation: pan-right 8s linear both; }

@keyframes zoom-in { from { transform: scale(1); } to { transform: scale(1.12); } }
@keyframes zoom-out { from { transform: scale(1.12); } to { transform: scale(1); } }
@keyframes pan-left { from { transform: scale(1.12) translateX(4%); } to { transform: scale(1.12) translateX(-4%); } }
@keyframes pan-right { from { transform: scale(1.12) translateX(-4%); } to { transform: scale(1.12) translateX(4%); } }

@media (prefers-reduced-motion: reduce) {
  img { animation: none !important; }
}
</style>
