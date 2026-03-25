<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import { formatError } from '@/lib/api'
import ErrorAlert from '@/components/ErrorAlert.vue'
import { useSessionStore } from '@/stores/session'
import { useLocale } from '@/lib/locale'

const router = useRouter()
const session = useSessionStore()
const { t } = useLocale()

const password = ref('')
const confirmPassword = ref('')
const error = ref('')
const submitting = ref(false)

const passwordLengthOk = computed(() => password.value.length >= 10)
const passwordsMatch = computed(
  () => confirmPassword.value.length > 0 && password.value === confirmPassword.value,
)
const canSubmit = computed(() => passwordLengthOk.value && passwordsMatch.value)

async function submit() {
  if (!canSubmit.value) {
    error.value = t.value.bootstrap.validationError
    return
  }

  submitting.value = true
  error.value = ''

  try {
    await session.bootstrap(password.value)
    await router.push({ name: 'overview' })
  } catch (err) {
    error.value = formatError(err, 'Bootstrap failed')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center px-4">
    <div class="panel w-full max-w-2xl space-y-6">
      <div>
        <p class="panel-title">{{ t.bootstrap.sectionTitle }}</p>
        <h1 class="mt-3 text-4xl font-semibold">{{ t.bootstrap.title }}</h1>
        <p class="mt-3 max-w-xl text-sm text-slate-300/70">{{ t.bootstrap.desc }}</p>
      </div>

      <form class="space-y-4" @submit.prevent="submit">
        <div class="grid gap-4 md:grid-cols-2">
          <div class="space-y-1">
            <input
              v-model="password"
              class="field"
              type="password"
              :placeholder="t.bootstrap.newPassword"
            />
            <p
              v-if="password.length > 0"
              class="px-1 text-xs"
              :class="passwordLengthOk ? 'text-emerald-400' : 'text-rose-400'"
            >
              {{ passwordLengthOk ? t.bootstrap.lengthOk : t.bootstrap.lengthFail }}
            </p>
          </div>
          <div class="space-y-1">
            <input
              v-model="confirmPassword"
              class="field"
              type="password"
              :placeholder="t.bootstrap.confirmPassword"
            />
            <p
              v-if="confirmPassword.length > 0"
              class="px-1 text-xs"
              :class="passwordsMatch ? 'text-emerald-400' : 'text-rose-400'"
            >
              {{ passwordsMatch ? t.bootstrap.matchOk : t.bootstrap.matchFail }}
            </p>
          </div>
        </div>
        <ErrorAlert :message="error" />
        <button class="action-primary w-full" type="submit" :disabled="submitting">
          {{ submitting ? t.bootstrap.submitting : t.bootstrap.submit }}
        </button>
      </form>
    </div>
  </div>
</template>
