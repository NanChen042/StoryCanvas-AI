import type { Config } from 'tailwindcss'

export default <Partial<Config>>{
  content: [
    './components/**/*.{vue,js,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './app.vue',
  ],
  theme: {
    extend: {
      colors: {
        ink: '#09090b',
        paper: '#ffffff',
        coral: '#000000',
        cyan: '#52525b',
        mist: '#f4f4f5',
      },
      fontFamily: {
        sans: ['"Avenir Next"', 'Inter', '"Noto Sans SC"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        panel: '0 8px 30px rgba(0, 0, 0, 0.04)',
      },
    },
  },
}
