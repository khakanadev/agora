import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin, type ProxyOptions } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const maxBridgeSrc = 'https://st.max.ru/js/max-web-app.js'

function maxBridge(): Plugin {
  return {
    name: 'agora-max-bridge',
    transformIndexHtml: () => [{ tag: 'script', attrs: { src: maxBridgeSrc }, injectTo: 'head-prepend' }],
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const isMax = mode === 'max'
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
      isMax && maxBridge(),
      VitePWA({
        disable: isMax,
        strategies: 'injectManifest',
        srcDir: 'src',
        filename: 'sw.ts',
        registerType: 'prompt',
        injectRegister: false,
        manifest: {
          id: '/',
          name: 'agora. — нормативные акты',
          short_name: 'agora.',
          description: 'Новые акты Калининградской области, проверка документов и генерация проектов актов.',
          lang: 'ru',
          dir: 'ltr',
          start_url: '/draft',
          scope: '/',
          display: 'standalone',
          background_color: '#f3f5f8',
          theme_color: '#f3f5f8',
          categories: ['productivity', 'business'],
          icons: [
            { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
          shortcuts: [
            { name: 'Генерация черновика', url: '/draft', icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }] },
            { name: 'Проверить документ', url: '/check', icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }] },
            { name: 'Новые документы', url: '/documents', icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }] },
          ],
          screenshots: [
            { src: '/screenshots/mobile-draft.png', sizes: '390x844', type: 'image/png', form_factor: 'narrow', label: 'Генерация проекта акта' },
            { src: '/screenshots/mobile-report.png', sizes: '390x844', type: 'image/png', form_factor: 'narrow', label: 'Итог проверки документа' },
            { src: '/screenshots/wide-documents.png', sizes: '1280x800', type: 'image/png', form_factor: 'wide', label: 'Лента новых документов' },
            { src: '/screenshots/wide-report.png', sizes: '1280x800', type: 'image/png', form_factor: 'wide', label: 'Итог проверки документа' },
          ],
        },
        injectManifest: {
          globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2}'],
          globIgnores: ['**/inter-{greek,greek-ext,vietnamese}-*.woff2', 'screenshots/**', 'assets/pdf-*.js'],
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
    preview: { proxy: apiProxy, allowedHosts: ['.trycloudflare.com'] },
  }
})
