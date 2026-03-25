<script setup lang="ts">
const { message, variant = 'error' } = defineProps<{
  message: string
  variant?: 'error' | 'success'
}>()
</script>

<template>
  <p
    v-if="message"
    class="rounded-2xl px-4 py-3 text-sm"
    :class="
      variant === 'success' ? 'bg-emerald-500/10 text-emerald-200' : 'bg-rose-500/10 text-rose-200'
    "
  >
    {{ message }}
  </p>
</template>
