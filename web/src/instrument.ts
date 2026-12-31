import * as Sentry from '@sentry/react'

import { router } from './router'

export interface RuntimeSentryConfig {
  dsn?: string
  environment?: string
  release?: string
  tracesSampleRate?: number
}

declare global {
  interface Window {
    __PULSE_SENTRY__?: RuntimeSentryConfig
  }
}

export function resolveTracesSampleRate(raw: string | number | undefined, isDev: boolean): number {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw >= 0 && raw <= 1) {
    return raw
  }
  if (typeof raw === 'string' && raw.trim() !== '') {
    const parsed = Number(raw)
    if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) {
      return parsed
    }
  }
  return isDev ? 1.0 : 0.1
}

export interface SentryEnv {
  VITE_SENTRY_DSN?: string
  VITE_SENTRY_ENVIRONMENT?: string
  VITE_SENTRY_RELEASE?: string
  VITE_SENTRY_TRACES_SAMPLE_RATE?: string
  MODE?: string
  DEV?: boolean
}

export function initSentry(
  env: SentryEnv = import.meta.env,
  runtimeConfig: RuntimeSentryConfig | undefined = typeof window !== 'undefined'
    ? window.__PULSE_SENTRY__
    : undefined,
): boolean {
  const dsn = runtimeConfig?.dsn?.trim() || env.VITE_SENTRY_DSN?.trim()
  if (!dsn) {
    return false
  }

  const isDev = Boolean(env.DEV)
  const environment =
    runtimeConfig?.environment?.trim() ||
    env.VITE_SENTRY_ENVIRONMENT?.trim() ||
    env.MODE ||
    (isDev ? 'development' : 'production')
  const release = runtimeConfig?.release?.trim() || env.VITE_SENTRY_RELEASE?.trim() || undefined
  const tracesSampleRate = resolveTracesSampleRate(
    runtimeConfig?.tracesSampleRate ?? env.VITE_SENTRY_TRACES_SAMPLE_RATE,
    isDev,
  )

  Sentry.init({
    dsn,
    environment,
    release,
    dataCollection: {
      userInfo: false,
    },
    integrations: [
      Sentry.tanstackRouterBrowserTracingIntegration(router),
      Sentry.replayIntegration(),
      Sentry.consoleLoggingIntegration({ levels: ['warn', 'error'] }),
    ],
    tracesSampleRate,
    tracePropagationTargets: [/^\//],
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,
  })

  return true
}

initSentry()
