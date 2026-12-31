import './instrument'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import * as Sentry from '@sentry/react'
import { RouterProvider } from '@tanstack/react-router'

import { router } from './router'

createRoot(document.getElementById('root')!, {
  onUncaughtError: Sentry.reactErrorHandler(),
  onCaughtError: Sentry.reactErrorHandler(),
  onRecoverableError: Sentry.reactErrorHandler(),
}).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)

if ('serviceWorker' in navigator) {
  if (import.meta.env.PROD) {
    void navigator.serviceWorker.register('/service-worker.js')
  } else {
    void navigator.serviceWorker.getRegistrations().then((registrations) => {
      for (const registration of registrations) {
        void registration.unregister()
      }
    })
  }
}
