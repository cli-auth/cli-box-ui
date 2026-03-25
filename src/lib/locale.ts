import { readonly, ref, shallowRef } from 'vue'

import type { Locale } from '@/locales/types'
import en from '@/locales/en'

export type LocaleKey = 'en' | 'zh'

export const LOCALE_OPTIONS: { key: LocaleKey; label: string }[] = [
  { key: 'en', label: 'English' },
  { key: 'zh', label: '中文' },
]

const cache: Partial<Record<LocaleKey, Locale>> = { en }
const strings = shallowRef<Locale>(en)
const current = ref<LocaleKey>('en')

async function load(key: LocaleKey): Promise<Locale> {
  if (!cache[key]) {
    const mod = await import(`@/locales/${key}.ts`)
    cache[key] = mod.default as Locale
  }
  return cache[key]!
}

function detectLocale(): LocaleKey {
  const saved = localStorage.getItem('locale') as LocaleKey | null
  if (saved === 'en' || saved === 'zh') return saved
  return navigator.language.startsWith('zh') ? 'zh' : 'en'
}

export async function initLocale(): Promise<void> {
  const key = detectLocale()
  if (key !== 'en') {
    const locale = await load(key)
    strings.value = locale
  }
  current.value = key
}

export function useLocale() {
  return {
    t: readonly(strings),
    locale: readonly(current),
    async setLocale(key: LocaleKey) {
      if (key === current.value) return
      const locale = await load(key)
      strings.value = locale
      current.value = key
      localStorage.setItem('locale', key)
    },
  }
}
