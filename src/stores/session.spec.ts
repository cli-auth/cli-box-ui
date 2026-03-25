import { createPinia, setActivePinia } from 'pinia'
import { describe, expect, test } from 'vite-plus/test'

import { useSessionStore } from '@/stores/session'

describe('session store', () => {
  test('starts unauthenticated before restore', () => {
    setActivePinia(createPinia())

    const session = useSessionStore()

    expect(session.authenticated).toBe(false)
    expect(session.bootstrapNeeded).toBe(false)
    expect(session.initialized).toBe(false)
  })
})
