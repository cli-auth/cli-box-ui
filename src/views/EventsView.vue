<script setup lang="ts">
import { onMounted, onUnmounted, ref, computed, watch } from 'vue'

import type { RuntimeEvent } from '@/lib/api'
import { api, formatError } from '@/lib/api'
import ErrorAlert from '@/components/ErrorAlert.vue'
import { useLocale } from '@/lib/locale'

const events = ref<RuntimeEvent[]>([])
const error = ref('')
const loading = ref(false)
const total = ref(0)
const knownNonEmpty = ref(false)
const paused = ref(false)
const { t } = useLocale()

const searchQuery = ref('')
const minLevel = ref('info')
const currentPage = ref(1)
const PAGE_SIZE = 25

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / PAGE_SIZE)))

const expandedIds = ref<Set<string>>(new Set())
function toggleExpand(id: string) {
  const s = new Set(expandedIds.value)
  if (s.has(id)) s.delete(id)
  else s.add(id)
  expandedIds.value = s
}

function formatTs(ts: string): string {
  const d = new Date(ts)
  if (isNaN(d.getTime())) return ts
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

function levelClass(level: string): string {
  if (level === 'error') return 'text-rose-400'
  if (level === 'warn') return 'text-amber-400'
  if (level === 'verbose') return 'text-slate-500'
  return 'text-slate-300'
}

function activeLevelClass(level: string): string {
  if (level === 'error') return 'bg-rose-400/20 text-rose-400'
  if (level === 'warn') return 'bg-amber-400/20 text-amber-400'
  return 'bg-slate-300/20 text-slate-300'
}

let refreshTimer: ReturnType<typeof setTimeout> | undefined
let searchDebounce: ReturnType<typeof setTimeout> | undefined

async function load() {
  if (events.value.length === 0) loading.value = true
  error.value = ''
  try {
    const res = await api.runtimeEvents({
      minLevel: minLevel.value,
      q: searchQuery.value || undefined,
      limit: PAGE_SIZE,
      offset: (currentPage.value - 1) * PAGE_SIZE,
    })
    const newEvents = res.events ?? []
    const newTotal = res.total ?? 0
    if (newEvents[0]?.id !== events.value[0]?.id || newTotal !== total.value) {
      events.value = newEvents
      total.value = newTotal
      if (newTotal > 0) knownNonEmpty.value = true
    }
  } catch (err) {
    error.value = formatError(err, 'Failed to load events')
  } finally {
    loading.value = false
    if (!paused.value) refreshTimer = setTimeout(load, 1_000)
  }
}

function reload() {
  clearTimeout(refreshTimer)
  load()
}

function togglePause() {
  paused.value = !paused.value
  if (!paused.value) reload()
  else clearTimeout(refreshTimer)
}

watch(minLevel, () => {
  currentPage.value = 1
  reload()
})

watch(searchQuery, () => {
  clearTimeout(searchDebounce)
  searchDebounce = setTimeout(() => {
    currentPage.value = 1
    reload()
  }, 300)
})

watch(currentPage, (page) => {
  if (page > 1) paused.value = true
  reload()
})

onMounted(load)

onUnmounted(() => {
  clearTimeout(refreshTimer)
  clearTimeout(searchDebounce)
})
</script>

<template>
  <section class="panel space-y-4">
    <!-- Header -->
    <div class="flex items-start justify-between">
      <div>
        <p class="panel-title">{{ t.events.sectionTitle }}</p>
        <h3 class="mt-3 text-2xl font-semibold">{{ t.events.subtitle }}</h3>
      </div>
      <div class="flex items-center gap-3">
        <span class="flex items-center gap-1.5 text-xs">
          <span
            :class="[
              'h-1.5 w-1.5 rounded-full',
              paused ? 'bg-slate-500' : 'bg-emerald-400 animate-pulse',
            ]"
          />
          <span :class="paused ? 'text-slate-500' : 'text-emerald-400'">
            {{ paused ? t.events.paused : t.events.live }}
          </span>
        </span>
        <button class="action-secondary px-3 py-2 text-xs" type="button" @click="togglePause">
          {{ paused ? t.events.resume : t.events.pause }}
        </button>
      </div>
    </div>

    <!-- Controls -->
    <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
      <input
        v-model="searchQuery"
        type="search"
        class="field flex-1"
        :placeholder="t.events.searchPlaceholder"
      />
      <div class="flex gap-1">
        <button
          v-for="lvl in ['verbose', 'info', 'warn', 'error']"
          :key="lvl"
          type="button"
          :class="[
            'rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors',
            minLevel === lvl
              ? activeLevelClass(lvl)
              : 'bg-white/5 text-slate-400 hover:bg-white/10',
          ]"
          @click="minLevel = lvl"
        >
          {{ lvl }}
        </button>
      </div>
    </div>

    <ErrorAlert :message="error" />

    <!-- Loading -->
    <div
      v-if="loading && events.length === 0"
      class="rounded-2xl border border-dashed border-white/10 p-8 text-sm text-slate-300/70"
    >
      {{ t.events.loading }}
    </div>

    <!-- Empty states -->
    <div
      v-else-if="total === 0 && !loading"
      class="rounded-2xl border border-dashed border-white/10 p-8 text-sm text-slate-300/70"
    >
      {{ knownNonEmpty ? t.events.noMatch : t.events.empty }}
    </div>

    <!-- Event list -->
    <TransitionGroup
      v-else
      name="event"
      tag="div"
      class="overflow-hidden rounded-2xl border border-white/10"
    >
      <div
        v-for="event in events"
        :key="event.id"
        :class="[
          'border-b border-white/5 px-4 py-3 last:border-b-0',
          event.data && Object.keys(event.data).length > 0
            ? 'cursor-pointer hover:bg-white/[0.03]'
            : '',
        ]"
        @click="event.data && Object.keys(event.data).length > 0 ? toggleExpand(event.id) : null"
      >
        <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span class="mono text-xs text-slate-500 shrink-0">{{ formatTs(event.timestamp) }}</span>
          <span :class="['text-xs font-semibold uppercase shrink-0', levelClass(event.level)]">{{
            event.level
          }}</span>
          <span class="mono text-xs uppercase tracking-widest text-slate-400 shrink-0">{{
            event.type
          }}</span>
          <span class="text-sm text-slate-200 min-w-0 truncate">{{ event.message }}</span>
        </div>

        <dl
          v-if="expandedIds.has(event.id) && event.data && Object.keys(event.data).length > 0"
          class="mt-3 grid gap-2 sm:grid-cols-2"
          @click.stop
        >
          <div
            v-for="(value, key) in event.data"
            :key="key"
            class="rounded-xl bg-slate-900/70 px-3 py-2"
          >
            <dt class="text-xs uppercase tracking-[0.25em] text-slate-500">{{ key }}</dt>
            <dd class="mono mt-1 text-sm text-slate-100 break-all">{{ value }}</dd>
          </div>
        </dl>
      </div>
    </TransitionGroup>

    <!-- Pagination -->
    <div v-if="totalPages > 1" class="flex items-center justify-center gap-4">
      <button
        class="action-secondary px-3 py-2 text-xs"
        type="button"
        :disabled="currentPage === 1"
        @click="currentPage--"
      >
        ←
      </button>
      <span class="text-sm text-slate-400">
        {{ t.events.page }} {{ currentPage }} {{ t.events.of }} {{ totalPages }}
      </span>
      <button
        class="action-secondary px-3 py-2 text-xs"
        type="button"
        :disabled="currentPage === totalPages"
        @click="currentPage++"
      >
        →
      </button>
    </div>
  </section>
</template>

<style scoped>
.event-enter-active {
  transition:
    opacity 0.25s ease,
    transform 0.25s ease;
}
.event-enter-from {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
