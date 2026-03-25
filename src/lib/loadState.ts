import { ref } from 'vue'
import type { Ref } from 'vue'

import { formatError } from '@/lib/api'

export function useLoadState(externalError?: Ref<string>) {
  const loading = ref(false)
  const error = externalError ?? ref('')

  async function run<T>(fn: () => Promise<T>, fallback: string): Promise<T | undefined> {
    loading.value = true
    error.value = ''
    try {
      return await fn()
    } catch (err) {
      error.value = formatError(err, fallback)
    } finally {
      loading.value = false
    }
  }

  return { loading, error, run }
}
