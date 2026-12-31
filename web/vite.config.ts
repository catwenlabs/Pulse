import { sentryVitePlugin } from '@sentry/bundler-plugins/vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')

  return {
    plugins: [
      tanstackRouter({
        target: 'react',
        autoCodeSplitting: true,
      }),
      react(),
      tailwindcss(),
      // Must be last so source maps are generated and uploaded cleanly in production builds.
      ...(env.SENTRY_AUTH_TOKEN
        ? [
            sentryVitePlugin({
              org: env.SENTRY_ORG || 'catwen',
              project: env.SENTRY_PROJECT || 'pulse-web',
              authToken: env.SENTRY_AUTH_TOKEN,
              release: env.VITE_SENTRY_RELEASE
                ? { name: env.VITE_SENTRY_RELEASE }
                : undefined,
              telemetry: false,
            }),
          ]
        : []),
    ],
    server: {
      host: '0.0.0.0',
      port: 5173,
      proxy: {
        '/api': env.VITE_API_TARGET || 'http://127.0.0.1:8080',
        '/healthz': env.VITE_API_TARGET || 'http://127.0.0.1:8080',
      },
    },
    test: {
      environment: 'jsdom',
      setupFiles: './src/test/setup.ts',
      coverage: {
        provider: 'v8',
        reporter: ['text', 'json-summary'],
        thresholds: {
          lines: 80,
          functions: 80,
          statements: 80,
          branches: 70,
        },
      },
    },
  }
})
