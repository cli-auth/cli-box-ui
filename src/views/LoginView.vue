<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

import { formatError } from '@/lib/api'
import ErrorAlert from '@/components/ErrorAlert.vue'
import { useSessionStore } from '@/stores/session'
import { useLocale } from '@/lib/locale'

const router = useRouter()
const session = useSessionStore()
const { t } = useLocale()

const password = ref('')
const error = ref('')
const submitting = ref(false)

async function submit() {
  submitting.value = true
  error.value = ''

  try {
    await session.login(password.value)
    await router.push({ name: 'overview' })
  } catch (err) {
    error.value = formatError(err, 'Login failed')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center px-4">
    <div class="panel w-full max-w-xl space-y-6">
      <div>
        <p class="panel-title">{{ t.login.sectionTitle }}</p>
        <h1 class="mt-3 text-4xl font-semibold">{{ t.login.title }}</h1>
        <p class="mt-3 text-sm text-slate-300/70">{{ t.login.desc }}</p>
      </div>

      <form class="space-y-4" @submit.prevent="submit">
        <input
          v-model="password"
          class="field"
          type="password"
          :placeholder="t.login.placeholder"
        />
        <ErrorAlert :message="error" />
        <button class="action-primary w-full" type="submit" :disabled="submitting">
          {{ submitting ? t.login.submitting : t.login.submit }}
        </button>
      </form>
    </div>
  </div>
</template>
