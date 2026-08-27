export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  modules: ['@pinia/nuxt', '@nuxt/ui'],
  css: ['~/assets/css/main.css'],
  components: [
    { path: '~/components', pathPrefix: false },
  ],
  nitro: {
    errorHandler: '~/server/error.ts',
  },
  app: {
    head: {
      title: 'StoryCanvas AI',
      meta: [
        { name: 'description', content: '从故事到动态漫画的 AI 分镜画布' },
        { name: 'theme-color', content: '#f7f7f2' },
      ],
    },
  },
})
