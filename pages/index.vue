<script setup lang="ts">
import { 
  ArrowRight, Clapperboard, Film, LayoutDashboard, Play, Sparkles, Wand2, 
  Layers, Video, CheckCircle2, ChevronRight, Image as ImageIcon, Volume2, Move
} from 'lucide-vue-next'
</script>

<template>
  <main class="min-h-screen bg-[#fafafa] text-slate-900 font-sans selection:bg-slate-900 selection:text-white relative overflow-hidden">
    
    <!-- Architectural Grid & Radial Mask Background -->
    <div class="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_70%_55%_at_50%_30%,#000_60%,transparent_100%)] opacity-60 pointer-events-none" />

    <!-- Top Navigation Chrome -->
    <nav class="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/80 px-6 sm:px-10 backdrop-blur-md">
      <NuxtLink to="/" class="flex items-center gap-2.5 font-bold tracking-tight text-lg">
        <span class="grid size-8 place-items-center rounded-[4px] bg-slate-900 text-white shadow-sm">
          <Clapperboard :size="18" />
        </span>
        <span class="text-slate-900 font-extrabold tracking-tight">StoryCanvas AI</span>
      </NuxtLink>

      <div class="flex items-center gap-3">
        <NuxtLink 
          to="/projects" 
          class="flex items-center gap-2 rounded-[4px] border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-none"
        >
          <LayoutDashboard :size="15" class="text-slate-500" />
          <span>项目中心</span>
        </NuxtLink>

        <NuxtLink 
          to="/projects?create=1" 
          class="flex items-center gap-2 rounded-[4px] bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-bold text-white transition-all shadow-sm"
        >
          <Sparkles :size="15" />
          <span>新建项目</span>
        </NuxtLink>
      </div>
    </nav>

    <!-- Hero Section -->
    <section class="relative mx-auto max-w-7xl px-6 pt-16 pb-16 sm:px-10 lg:pt-22">
      
      <!-- Authentic Product Tag Badge -->
      <div class="text-center mb-6">
        <NuxtLink to="/projects?create=1" class="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-slate-200 bg-white/90 shadow-sm text-xs font-semibold text-slate-600 hover:border-slate-300 transition-all backdrop-blur-md">
          <span class="flex size-2 rounded-full bg-slate-900" />
          <span>StoryCanvas Studio 2.0 · 故事转视频分镜编辑器</span>
          <ChevronRight :size="13" class="text-slate-400" />
        </NuxtLink>
      </div>

      <!-- Main Headline -->
      <div class="max-w-4xl mx-auto text-center space-y-6">
        <h1 class="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl leading-[1.12]">
          智能分镜引擎，<br class="hidden sm:inline" />
          重塑 <span class="text-slate-900 font-black border-b-4 border-slate-300 pb-1">内容创作流程</span>
        </h1>
        
        <p class="max-w-2xl mx-auto text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
          StoryCanvas 结合本地智能解析与可视化编排，将剧本解构至每一个镜头。从画面生成、时间轴调度到最终成片渲染，提供全栈式的视觉化工作台。
        </p>

        <!-- CTA Action Buttons -->
        <div class="flex flex-wrap items-center justify-center gap-4 pt-2">
          <NuxtLink 
            to="/projects?create=1" 
            class="flex items-center gap-2 rounded-[4px] bg-slate-900 hover:bg-slate-800 px-6 py-3 font-bold text-sm text-white transition-all shadow-md hover:shadow-lg"
          >
            <span>进入工作台</span>
            <ArrowRight :size="17" />
          </NuxtLink>

          <NuxtLink 
            to="/projects" 
            class="flex items-center gap-2 rounded-[4px] border border-slate-200 bg-white hover:bg-slate-50 px-6 py-3 font-bold text-sm text-slate-700 transition-all shadow-sm"
          >
            <Play :size="15" class="text-slate-500" />
            <span>查阅产品文档</span>
          </NuxtLink>
        </div>

        <!-- Metric Badges -->
        <div class="flex items-center justify-center gap-6 text-xs font-semibold text-slate-500 pt-4">
          <span class="flex items-center gap-1.5"><CheckCircle2 :size="14" class="text-slate-900" /> 毫秒级多镜头重构</span>
          <span class="flex items-center gap-1.5"><CheckCircle2 :size="14" class="text-slate-900" /> 全局视觉资产管理</span>
          <span class="flex items-center gap-1.5"><CheckCircle2 :size="14" class="text-slate-900" /> 原生本地渲染管线</span>
        </div>
      </div>

      <!-- Real Product Stage Mockup (Clean Light Window) -->
      <div class="mt-14 max-w-5xl mx-auto rounded-[4px] border border-slate-200 bg-white shadow-2xl overflow-hidden">
        
        <!-- Window Bar -->
        <div class="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-slate-50/80">
          <div class="flex items-center gap-2">
            <span class="size-3 rounded-full bg-slate-300" />
            <span class="size-3 rounded-full bg-slate-300" />
            <span class="size-3 rounded-full bg-slate-300" />
            <span class="ml-2 text-xs font-mono text-slate-500 font-semibold">StoryCanvas Studio · 本地环境</span>
          </div>
          <div class="flex items-center gap-2 text-xs text-slate-400 font-medium">
            <span class="px-2 py-0.5 rounded-[4px] bg-slate-200/60 text-slate-700 font-bold">画布模式</span>
            <span>节点: 6</span>
          </div>
        </div>

        <!-- Canvas Stage Area -->
        <div class="p-6 bg-[#f8fafc] dot-grid min-h-[380px] relative flex flex-col justify-between">
          
          <!-- Top Nodes Row -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            <!-- Node 1: Character -->
            <div class="p-3.5 rounded-[4px] border border-slate-200 bg-white shadow-sm space-y-2">
              <div class="flex items-center justify-between border-b border-slate-100 pb-2">
                <span class="text-[11px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-[4px]">资产节点 · 角色</span>
                <span class="text-[10px] text-slate-400 font-mono">ASSET-01</span>
              </div>
              <div class="flex items-center gap-3">
                <div class="size-10 rounded-[4px] bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-700 text-lg">
                  REF
                </div>
                <div>
                  <b class="text-xs font-bold text-slate-900 block">全局角色立绘</b>
                  <p class="text-[11px] text-slate-500 leading-tight">约束维度: 形象 / 色彩</p>
                </div>
              </div>
            </div>

            <!-- Node 2: Shot 01 -->
            <div class="p-3.5 rounded-[4px] border border-slate-200 bg-white shadow-sm space-y-2">
              <div class="flex items-center justify-between border-b border-slate-100 pb-2">
                <span class="text-[11px] font-bold text-slate-900">镜头流序列 01</span>
                <span class="text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-[4px]">4s</span>
              </div>
              <div class="h-20 rounded-[4px] bg-slate-100 border border-slate-200/60 flex items-center justify-center text-slate-400">
                <ImageIcon :size="20" class="text-slate-400" />
              </div>
              <p class="text-[11px] text-slate-800 leading-snug font-mono">#01_SCENE_START</p>
            </div>

            <!-- Node 3: Shot 02 -->
            <div class="p-3.5 rounded-[4px] border border-slate-200 bg-white shadow-sm space-y-2">
              <div class="flex items-center justify-between border-b border-slate-100 pb-2">
                <span class="text-[11px] font-bold text-slate-900">镜头流序列 02</span>
                <span class="text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-[4px]">3s</span>
              </div>
              <div class="h-20 rounded-[4px] bg-slate-100 border border-slate-200/60 flex items-center justify-center text-slate-400">
                <ImageIcon :size="20" class="text-slate-400" />
              </div>
              <p class="text-[11px] text-slate-800 leading-snug font-mono">#02_CAMERA_PAN</p>
            </div>

          </div>

          <!-- Bottom Timeline Mockup -->
          <div class="mt-6 p-3 rounded-[4px] border border-slate-200 bg-white shadow-sm flex items-center justify-between gap-4">
            <div class="flex items-center gap-2 text-xs font-bold text-slate-700">
              <Film :size="15" class="text-slate-700" />
              <span>混合时间轴 (00:07:00)</span>
            </div>
            
            <div class="flex-1 flex gap-1.5 h-6 bg-slate-100 p-1 rounded-[4px]">
              <div class="w-1/2 bg-slate-900 rounded-[2px] text-[10px] text-white font-bold flex items-center justify-center font-mono">SEQ_01 [4.0s]</div>
              <div class="w-1/2 bg-slate-700 rounded-[2px] text-[10px] text-white font-bold flex items-center justify-center font-mono">SEQ_02 [3.0s]</div>
            </div>

            <div class="flex items-center gap-1 text-xs font-bold text-slate-900">
              <Play :size="13" /> 实时监视器
            </div>
          </div>

        </div>

      </div>

    </section>

    <!-- 3-Step Workflow Section -->
    <section class="border-t border-b border-slate-200/80 bg-white py-16 px-6 sm:px-10">
      <div class="mx-auto max-w-6xl text-center space-y-12">
        
        <div>
          <span class="text-xs font-bold uppercase tracking-wider text-slate-400">Core Architecture</span>
          <h2 class="mt-1 text-3xl font-extrabold text-slate-900 sm:text-4xl">标准工业级管线</h2>
        </div>

        <div class="grid gap-6 md:grid-cols-3">
          <div class="rounded-[4px] border border-slate-200 bg-slate-50/50 p-6 text-left space-y-3">
            <div class="size-8 rounded-[4px] bg-slate-900 text-white flex items-center justify-center font-bold text-sm">01</div>
            <h3 class="text-base font-bold text-slate-900">文本语义结构化</h3>
            <p class="text-xs leading-relaxed text-slate-500">解析剧本元数据，智能分离环境描述、对白文本与角色行为，构建基础镜头模型。</p>
          </div>

          <div class="rounded-[4px] border border-slate-200 bg-slate-50/50 p-6 text-left space-y-3">
            <div class="size-8 rounded-[4px] bg-slate-900 text-white flex items-center justify-center font-bold text-sm">02</div>
            <h3 class="text-base font-bold text-slate-900">空间与时间轴调度</h3>
            <p class="text-xs leading-relaxed text-slate-500">通过无界画布节点系统进行空间级图版映射，并利用高精度双轨时间轴控制音频同步。</p>
          </div>

          <div class="rounded-[4px] border border-slate-200 bg-slate-50/50 p-6 text-left space-y-3">
            <div class="size-8 rounded-[4px] bg-slate-900 text-white flex items-center justify-center font-bold text-sm">03</div>
            <h3 class="text-base font-bold text-slate-900">本地化集成封装</h3>
            <p class="text-xs leading-relaxed text-slate-500">支持独立离线运行，利用 SQLite 与系统级 FFmpeg 实现数据私有化与高效的媒体流输出。</p>
          </div>
        </div>

      </div>
    </section>

    <!-- Bottom CTA Banner -->
    <section class="py-16 px-6 text-center bg-[#fafafa]">
      <div class="mx-auto max-w-2xl space-y-5">
        <h2 class="text-2xl font-extrabold text-slate-900 sm:text-3xl">构建你的视觉流水线</h2>
        <p class="text-xs text-slate-500">面向现代创作团队的专业分镜管理方案。</p>
        <NuxtLink 
          to="/projects?create=1" 
          class="inline-flex items-center gap-2 rounded-[4px] bg-slate-900 hover:bg-slate-800 px-6 py-3 font-bold text-sm text-white transition-all shadow-sm"
        >
          <Sparkles :size="16" />
          <span>部署新项目</span>
        </NuxtLink>
      </div>
    </section>

  </main>
</template>
