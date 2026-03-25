<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'

import { Bars3Icon, LanguageIcon, XMarkIcon } from '@heroicons/vue/24/outline'

import { useSessionStore } from '@/stores/session'
import { LOCALE_OPTIONS, useLocale, type LocaleKey } from '@/lib/locale'

const route = useRoute()
const router = useRouter()
const session = useSessionStore()
const { t, locale, setLocale } = useLocale()

const navKeys = ['overview', 'pairing', 'policies', 'events', 'settings'] as const

const currentLabel = computed(
  () => t.value.nav[route.name as (typeof navKeys)[number]] ?? t.value.nav.overview,
)

const drawerOpen = ref(false)

async function logout() {
  await session.logout()
  await router.push({ name: 'login' })
}
</script>

<template>
  <div class="min-h-screen">
    <header
      class="sticky top-0 z-20 flex items-center gap-3 border-b border-white/10 bg-slate-900/95 px-4 py-3 backdrop-blur lg:hidden"
    >
      <button
        type="button"
        class="rounded-xl p-1.5 text-slate-300 transition hover:bg-slate-800"
        @click="drawerOpen = true"
      >
        <Bars3Icon class="size-5" />
      </button>
      <span class="font-semibold">{{ t.nav.adminConsole }}</span>
    </header>

    <Transition
      enter-from-class="opacity-0"
      enter-active-class="transition"
      leave-to-class="opacity-0"
      leave-active-class="transition"
    >
      <div
        v-if="drawerOpen"
        class="fixed inset-0 z-30 bg-black/60 lg:hidden"
        @click="drawerOpen = false"
      />
    </Transition>

    <div class="px-4 py-4 sm:px-6 lg:px-8">
      <div
        class="mx-auto grid max-w-7xl gap-4 lg:min-h-[calc(100vh-2rem)] lg:grid-cols-[260px_1fr]"
      >
        <aside
          class="panel fixed inset-y-0 left-0 z-40 flex w-72 flex-col justify-between overflow-y-auto transition-transform duration-300 max-lg:rounded-l-none lg:static lg:z-auto lg:w-auto lg:translate-x-0 lg:overflow-visible"
          :class="drawerOpen ? 'translate-x-0' : '-translate-x-full'"
        >
          <div class="space-y-8">
            <div class="flex items-start justify-between gap-4">
              <div>
                <p class="panel-title">{{ t.nav.appTitle }}</p>
                <h1 class="mt-3 text-3xl font-semibold">{{ t.nav.adminConsole }}</h1>
                <p class="mt-3 text-sm text-slate-300/70">{{ t.nav.appDesc }}</p>
              </div>
              <button
                type="button"
                class="mt-1 shrink-0 rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-800 lg:hidden"
                @click="drawerOpen = false"
              >
                <XMarkIcon class="size-5" />
              </button>
            </div>

            <nav class="space-y-2">
              <RouterLink
                v-for="key in navKeys"
                :key="key"
                :to="{ name: key }"
                class="block rounded-2xl px-4 py-3 text-sm font-medium transition"
                :class="
                  route.name === key
                    ? 'bg-amber-300 text-slate-950'
                    : 'bg-slate-950/30 text-slate-200 hover:bg-slate-800/80'
                "
                @click="drawerOpen = false"
              >
                {{ t.nav[key] }}
              </RouterLink>
            </nav>
          </div>

          <div class="space-y-3">
            <div
              class="hidden rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-sm text-slate-300/80 lg:block"
            >
              {{ t.nav.builtFor }}
            </div>
            <div class="relative">
              <LanguageIcon
                class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              />
              <select
                class="field pl-9 text-sm"
                :value="locale"
                @change="setLocale(($event.target as HTMLSelectElement).value as LocaleKey)"
              >
                <option v-for="opt in LOCALE_OPTIONS" :key="opt.key" :value="opt.key">
                  {{ opt.label }}
                </option>
              </select>
            </div>
            <button class="action-secondary w-full" type="button" @click="logout">
              {{ t.nav.logOut }}
            </button>
          </div>
        </aside>

        <main class="min-w-0 space-y-4">
          <header class="panel flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p class="panel-title">{{ t.nav.currentSection }}</p>
              <h2 class="mt-2 text-3xl font-semibold">{{ currentLabel }}</h2>
            </div>
          </header>

          <RouterView />
        </main>
      </div>
    </div>
  </div>
</template>
