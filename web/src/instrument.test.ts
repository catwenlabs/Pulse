import { describe, expect, it, vi, beforeEach } from 'vitest'

vi.mock('@sentry/react', () => ({
  init: vi.fn(),
  tanstackRouterBrowserTracingIntegration: vi.fn(() => ({ name: 'TanStackRouter' })),
  replayIntegration: vi.fn(() => ({ name: 'Replay' })),
  consoleLoggingIntegration: vi.fn(() => ({ name: 'ConsoleLogging' })),
}))

import * as Sentry from '@sentry/react'
import { initSentry, resolveTracesSampleRate } from './instrument'

describe('instrument', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('resolves trace sample rate by environment and valid override', () => {
    expect(resolveTracesSampleRate(undefined, true)).toBe(1.0)
    expect(resolveTracesSampleRate(undefined, false)).toBe(0.1)
    expect(resolveTracesSampleRate('0.5', false)).toBe(0.5)
    expect(resolveTracesSampleRate('invalid', false)).toBe(0.1)
    expect(resolveTracesSampleRate('2.0', true)).toBe(1.0)
  })

  it('skips Sentry.init when VITE_SENTRY_DSN is missing', () => {
    expect(initSentry({ VITE_SENTRY_DSN: '', DEV: true }, undefined)).toBe(false)
    expect(Sentry.init).not.toHaveBeenCalled()
  })

  it('prefers runtime window config injected by the backend', () => {
    const initialized = initSentry(
      { VITE_SENTRY_DSN: '', DEV: false },
      {
        dsn: 'https://runtime@o123.ingest.sentry.io/999',
        environment: 'production',
        release: 'abc123',
        tracesSampleRate: 0.2,
      },
    )

    expect(initialized).toBe(true)
    expect(Sentry.init).toHaveBeenCalledWith(
      expect.objectContaining({
        dsn: 'https://runtime@o123.ingest.sentry.io/999',
        environment: 'production',
        release: 'abc123',
        tracesSampleRate: 0.2,
      }),
    )
  })

  it('initializes Sentry with tracing, replay, and console logs when DSN is set', () => {
    const initialized = initSentry(
      {
        VITE_SENTRY_DSN: 'https://key@o123.ingest.sentry.io/456',
        VITE_SENTRY_ENVIRONMENT: 'production',
        VITE_SENTRY_RELEASE: 'pulse-web@1.0.0',
        DEV: false,
      },
      undefined,
    )

    expect(initialized).toBe(true)
    expect(Sentry.init).toHaveBeenCalledWith(
      expect.objectContaining({
        dsn: 'https://key@o123.ingest.sentry.io/456',
        environment: 'production',
        release: 'pulse-web@1.0.0',
        dataCollection: { userInfo: false },
        tracesSampleRate: 0.1,
        replaysSessionSampleRate: 0.1,
        replaysOnErrorSampleRate: 1.0,
      }),
    )
  })
})
