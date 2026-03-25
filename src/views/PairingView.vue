<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

import type { PairingPayload } from '@/lib/api'
import { api } from '@/lib/api'
import { copyToClipboard } from '@/lib/format'
import ErrorAlert from '@/components/ErrorAlert.vue'
import { useLocale } from '@/lib/locale'
import { useLoadState } from '@/lib/loadState'

const payload = ref<PairingPayload>()
const hosts = ref('localhost,127.0.0.1,::1')
const copied = ref<'fingerprint' | 'token' | 'command' | null>(null)
const { t } = useLocale()

const error = ref('')
const { loading, run: runLoad } = useLoadState(error)
const { loading: busy, run: runAction } = useLoadState(error)

async function load() {
  const result = await runLoad(() => api.pairingCurrent(), 'Failed to load pairing state')
  if (result) payload.value = result
}

async function pairingRun(fn: () => Promise<PairingPayload>) {
  const result = await runAction(fn, 'Pairing action failed')
  if (result) payload.value = result
}

const initialize = () => pairingRun(() => api.pairingInit(hosts.value))
const mintToken = () => pairingRun(api.pairingToken)

const pairCommand = computed(() => {
  const token = payload.value?.pairing.token
  if (!token) return null
  // this UI always runs on HTTPS; port is empty string on standard 443
  const port = window.location.port || '443'
  return `cli-box pair ${window.location.hostname}:${port} --token ${token}`
})

async function copy(key: 'fingerprint' | 'token' | 'command', value: string | undefined) {
  if (!value) return
  const ok = await copyToClipboard(value)
  if (ok) {
    copied.value = key
    setTimeout(() => {
      copied.value = null
    }, 2000)
  }
}

onMounted(load)
</script>

<template>
  <div class="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
    <section class="panel min-w-0 space-y-5">
      <div class="flex items-end justify-between">
        <div>
          <p class="panel-title">{{ t.pairing.sectionTitle }}</p>
          <h3 class="mt-3 text-2xl font-semibold">{{ t.pairing.title }}</h3>
        </div>
        <button
          class="action-secondary px-3 py-2 text-xs"
          type="button"
          :disabled="loading || busy"
          @click="load"
        >
          {{ t.common.refresh }}
        </button>
      </div>

      <div class="grid gap-4 md:grid-cols-2">
        <div class="rounded-2xl border border-white/10 bg-slate-950/30 p-4">
          <p class="text-sm text-slate-400">{{ t.pairing.initialized }}</p>
          <p class="mt-2 text-xl font-semibold">
            {{ payload?.pairing.initialized ? t.common.yes : t.pairing.notYet }}
          </p>
        </div>
        <div class="rounded-2xl border border-white/10 bg-slate-950/30 p-4">
          <p class="text-sm text-slate-400">{{ t.pairing.transport }}</p>
          <p class="mt-2 text-xl font-semibold">
            {{ payload?.transportState?.listening ? t.pairing.listening : t.pairing.waiting }}
          </p>
        </div>
      </div>

      <div class="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/30 p-4">
        <div class="flex items-center justify-between">
          <p class="text-sm text-slate-400">{{ t.pairing.fingerprint }}</p>
          <button
            v-if="payload?.pairing.serverFingerprint"
            class="text-xs text-slate-400 hover:text-slate-200 transition"
            type="button"
            @click="copy('fingerprint', payload?.pairing.serverFingerprint)"
          >
            {{ copied === 'fingerprint' ? t.pairing.copied : t.pairing.copy }}
          </button>
        </div>
        <p class="mono mt-3 break-all text-sm text-slate-100">
          {{ payload?.pairing.serverFingerprint ?? t.pairing.fingerprintUnavailable }}
        </p>
      </div>

      <label class="block space-y-2">
        <span class="panel-title">{{ t.pairing.certHosts }}</span>
        <input v-model="hosts" class="field mono" type="text" />
      </label>

      <div class="flex flex-wrap gap-3">
        <button class="action-secondary" type="button" :disabled="busy" @click="initialize">
          {{ t.pairing.initPki }}
        </button>
        <button class="action-primary" type="button" :disabled="busy" @click="mintToken">
          {{ t.pairing.mintToken }}
        </button>
      </div>

      <ErrorAlert :message="error" />
    </section>

    <section class="panel min-w-0 space-y-5">
      <div>
        <p class="panel-title">{{ t.pairing.currentToken }}</p>
        <h3 class="mt-3 text-2xl font-semibold">{{ t.pairing.operatorHandoff }}</h3>
      </div>

      <div class="rounded-2xl border border-white/10 bg-slate-950/30 p-4">
        <div class="flex items-center justify-between">
          <p class="text-sm text-slate-400">{{ t.pairing.token }}</p>
          <button
            v-if="payload?.pairing.token"
            class="text-xs text-slate-400 hover:text-slate-200 transition"
            type="button"
            @click="copy('token', payload?.pairing.token)"
          >
            {{ copied === 'token' ? t.pairing.copied : t.pairing.copy }}
          </button>
        </div>
        <p class="mono mt-2 text-lg text-amber-200">
          {{ payload?.pairing.token ?? t.pairing.noToken }}
        </p>
      </div>

      <div class="rounded-2xl border border-white/10 bg-slate-950/30 p-4">
        <p class="text-sm text-slate-400">{{ t.pairing.expiresAt }}</p>
        <p class="mono mt-2 text-sm text-slate-100">
          {{ payload?.pairing.tokenExpiresAt ?? t.pairing.noExpiry }}
        </p>
      </div>

      <div class="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/30 p-4">
        <div class="flex items-center justify-between">
          <p class="text-sm text-slate-400">{{ t.pairing.pairCommand }}</p>
          <button
            v-if="pairCommand"
            class="text-xs text-slate-400 hover:text-slate-200 transition"
            type="button"
            @click="copy('command', pairCommand)"
          >
            {{ copied === 'command' ? t.pairing.copied : t.pairing.copy }}
          </button>
        </div>
        <p class="mono mt-3 break-all text-sm text-slate-100">
          {{ pairCommand ?? t.pairing.pairCommandHint }}
        </p>
      </div>
    </section>
  </div>
</template>
