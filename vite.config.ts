import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type ProxyOptions } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.API_PROXY_TARGET || 'http://127.0.0.1:8000'
  const withToken = (path: string) => {
    if (!env.API_TOKEN) return path
    const url = new URL(path, 'http://proxy')
    url.searchParams.set('token', env.API_TOKEN)
    return `${url.pathname}${url.search}`
  }
  const apiProxy: Record<string, ProxyOptions> = {
    '^/api/v1/(checks/ws|drafts/ws|ws)': {
      target,
      ws: true,
      changeOrigin: true,
      rewrite: withToken,
    },
    '/api': {
      target,
      changeOrigin: true,
      headers: env.API_TOKEN ? { 'X-API-Token': env.API_TOKEN } : {},
    },
    '/ready': { target, changeOrigin: true },
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        strategies: 'injectManifest',
        srcDir: 'src',
        filename: 'sw.ts',
        registerType: 'prompt',
        injectRegister: false,
        manifest: {
          name: 'agora.',
          short_name: 'agora.',
          lang: 'ru',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          orientation: 'portrait',
          background_color: '#f3f5f8',
          theme_color: '#f3f5f8',
          icons: [{ src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
        },
        injectManifest: {
          globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2}'],
          globIgnores: ['**/inter-{greek,greek-ext,vietnamese}-*.woff2'],
        },
        devOptions: {
          enabled: false,
          type: 'module',
        },
      }),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: { proxy: apiProxy },
    preview: { proxy: apiProxy },
  }
})
