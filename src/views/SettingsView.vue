<script setup lang="ts">
import { onMounted, ref } from 'vue'

import type { ServerConfig } from '@/lib/api'
import { api } from '@/lib/api'
import ErrorAlert from '@/components/ErrorAlert.vue'
import { useLocale } from '@/lib/locale'
import { useLoadState } from '@/lib/loadState'

const config = ref<ServerConfig>()
const { t } = useLocale()
const { loading, error, run } = useLoadState()

async function load() {
  const result = await run(() => api.serverConfig(), 'Failed to load settings')
  if (result) config.value = result
}

onMounted(load)
</script>

<template>
  <section class="panel space-y-4">
    <div class="flex items-end justify-between">
      <div>
        <p class="panel-title">{{ t.settings.sectionTitle }}</p>
        <h3 class="mt-3 text-2xl font-semibold">{{ t.settings.subtitle }}</h3>
      </div>
      <button
        class="action-secondary px-3 py-2 text-xs"
        type="button"
        :disabled="loading"
        @click="load"
      >
        {{ t.common.refresh }}
      </button>
    </div>

    <ErrorAlert :message="error" />

    <dl class="grid gap-4 md:grid-cols-2">
      <div class="rounded-2xl border border-white/10 bg-slate-950/25 p-4">
        <dt class="text-sm text-slate-400">{{ t.settings.transportListen }}</dt>
        <dd class="mono mt-2">{{ config?.listen }}</dd>
      </div>
      <div class="rounded-2xl border border-white/10 bg-slate-950/25 p-4">
        <dt class="text-sm text-slate-400">{{ t.settings.stateDir }}</dt>
        <dd class="mono mt-2">{{ config?.stateDir }}</dd>
      </div>
      <div class="rounded-2xl border border-white/10 bg-slate-950/25 p-4">
        <dt class="text-sm text-slate-400">{{ t.settings.policyDir }}</dt>
        <dd class="mono mt-2">{{ config?.policyDir }}</dd>
      </div>
      <div class="rounded-2xl border border-white/10 bg-slate-950/25 p-4">
        <dt class="text-sm text-slate-400">{{ t.settings.secureDir }}</dt>
        <dd class="mono mt-2">{{ config?.secureDir }}</dd>
      </div>
      <div class="rounded-2xl border border-white/10 bg-slate-950/25 p-4">
        <dt class="text-sm text-slate-400">{{ t.settings.mountPolicy }}</dt>
        <dd class="mt-2">
          {{ config?.mountPolicy }} /
          {{ config?.sandbox ? t.settings.sandboxed : t.settings.plainExec }}
        </dd>
      </div>
    </dl>
  </section>
</template>
