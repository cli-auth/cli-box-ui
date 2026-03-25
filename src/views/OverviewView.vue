<script setup lang="ts">
import { onMounted, ref } from 'vue'

import type { ServerConfig, ServerStatus } from '@/lib/api'
import { api } from '@/lib/api'
import { formatUptime } from '@/lib/format'
import ErrorAlert from '@/components/ErrorAlert.vue'
import { useLocale } from '@/lib/locale'
import { useLoadState } from '@/lib/loadState'

const config = ref<ServerConfig>()
const status = ref<ServerStatus>()
const { t } = useLocale()
const { loading, error, run } = useLoadState()

async function load() {
  const result = await run(
    () => Promise.all([api.serverConfig(), api.serverStatus()]),
    'Failed to load overview',
  )
  if (result) [config.value, status.value] = result
}

onMounted(load)
</script>

<template>
  <div class="space-y-4">
    <ErrorAlert :message="error" />

    <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <article class="panel overflow-hidden">
        <p class="panel-title">{{ t.overview.transport }}</p>
        <p class="mt-4 text-3xl font-semibold">
          {{ status?.transport.listening ? t.overview.transportLive : t.overview.transportIdle }}
        </p>
        <p class="mt-2 text-sm text-slate-300/70">
          {{ status?.transport.address ?? status?.transport.listen }}
        </p>
      </article>
      <article class="panel overflow-hidden">
        <p class="panel-title">{{ t.overview.pairingState }}</p>
        <p class="mt-4 text-3xl font-semibold">
          {{
            status?.pairing.initialized ? t.overview.pairingInitialized : t.overview.pairingPending
          }}
        </p>
        <p class="mt-2 break-all text-sm text-slate-300/70">
          {{ status?.pairing.serverFingerprint ?? t.overview.pairingWaiting }}
        </p>
      </article>
      <article class="panel overflow-hidden">
        <p class="panel-title">{{ t.overview.policies }}</p>
        <p class="mt-4 text-3xl font-semibold">{{ status?.policyCount ?? 0 }}</p>
        <p class="mt-2 text-sm text-slate-300/70">{{ t.overview.policiesDesc }}</p>
      </article>
    </section>

    <section class="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
      <article class="panel space-y-4">
        <div class="flex items-end justify-between">
          <div>
            <p class="panel-title">{{ t.overview.snapshot }}</p>
            <h3 class="mt-3 text-2xl font-semibold">{{ t.overview.serverStatus }}</h3>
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
        <dl class="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt class="text-slate-400">{{ t.overview.started }}</dt>
            <dd class="mt-1 mono">{{ status?.startedAt ?? t.common.unavailable }}</dd>
          </div>
          <div>
            <dt class="text-slate-400">{{ t.overview.uptime }}</dt>
            <dd class="mt-1 mono">{{ status ? formatUptime(status.uptimeSeconds) : '—' }}</dd>
          </div>
          <div>
            <dt class="text-slate-400">{{ t.overview.bootstrapRequired }}</dt>
            <dd class="mt-1">{{ status?.bootstrapNeeded ? t.common.yes : t.common.no }}</dd>
          </div>
          <div>
            <dt class="text-slate-400">{{ t.overview.pairTokenPresent }}</dt>
            <dd class="mt-1">{{ status?.pairing.tokenPresent ? t.common.yes : t.common.no }}</dd>
          </div>
        </dl>
      </article>

      <article class="panel space-y-4">
        <div>
          <p class="panel-title">{{ t.overview.serverConfig }}</p>
          <h3 class="mt-3 text-2xl font-semibold">{{ t.overview.currentPaths }}</h3>
        </div>
        <dl class="space-y-3 text-sm">
          <div>
            <dt class="text-slate-400">{{ t.overview.stateDir }}</dt>
            <dd class="mono text-slate-100">{{ config?.stateDir }}</dd>
          </div>
          <div>
            <dt class="text-slate-400">{{ t.overview.policyDir }}</dt>
            <dd class="mono text-slate-100">{{ config?.policyDir }}</dd>
          </div>
          <div>
            <dt class="text-slate-400">{{ t.overview.secureDir }}</dt>
            <dd class="mono text-slate-100">{{ config?.secureDir }}</dd>
          </div>
          <div>
            <dt class="text-slate-400">{{ t.overview.sandboxMount }}</dt>
            <dd class="text-slate-100">
              {{ config?.sandbox ? t.overview.sandboxEnabled : t.overview.sandboxDisabled }} /
              {{ config?.mountPolicy }}
            </dd>
          </div>
        </dl>
      </article>
    </section>
  </div>
</template>
