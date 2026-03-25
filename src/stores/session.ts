import { defineStore } from 'pinia'

import { api } from '@/lib/api'

type SessionStoreState = {
  authenticated: boolean
  bootstrapNeeded: boolean
  initialized: boolean
  inFlight?: Promise<void>
}

export const useSessionStore = defineStore('session', {
  state: (): SessionStoreState => ({
    authenticated: false,
    bootstrapNeeded: false,
    initialized: false,
  }),
  actions: {
    async restore(force = false) {
      if (this.initialized && !force) return
      if (this.inFlight && !force) {
        await this.inFlight
        return
      }

      this.inFlight = (async () => {
        try {
          const session = await api.session()
          this.authenticated = session.authenticated
          this.bootstrapNeeded = session.bootstrapNeeded
          this.initialized = true
        } finally {
          this.inFlight = undefined
        }
      })()

      await this.inFlight
    },
    async bootstrap(password: string) {
      await api.bootstrap(password)
      this.authenticated = true
      this.bootstrapNeeded = false
      this.initialized = true
    },
    async login(password: string) {
      await api.login(password)
      this.authenticated = true
      this.initialized = true
    },
    async logout() {
      await api.logout()
      this.authenticated = false
    },
  },
})
