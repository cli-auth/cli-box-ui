<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'

import type { PolicySummary } from '@/lib/api'
import { api } from '@/lib/api'
import ErrorAlert from '@/components/ErrorAlert.vue'
import PolicyEditor from '@/components/PolicyEditor.vue'
import { useLocale } from '@/lib/locale'
import { useLoadState } from '@/lib/loadState'

const policies = ref<PolicySummary[]>([])
const selectedName = ref('')
const draftSource = ref('')
const savedSource = ref('')
const newPolicyName = ref('')
const error = ref('')
const validation = ref('')
const { t } = useLocale()
const { loading, run: runLoad } = useLoadState(error)
const { loading: saving, run: runSave } = useLoadState(error)

const selected = computed(() => policies.value.find((policy) => policy.name === selectedName.value))
const hasUnsavedChanges = computed(() => draftSource.value !== savedSource.value)

async function loadPolicies() {
  const response = await api.policies()
  policies.value = response.policies
  if (!selectedName.value && response.policies.length > 0) {
    selectedName.value = response.policies[0].name
  }
}

async function loadSelected(name: string) {
  if (!name) {
    draftSource.value = ''
    savedSource.value = ''
    return
  }
  const policy = await runLoad(() => api.policy(name), 'Failed to load policy')
  if (policy) draftSource.value = savedSource.value = policy.source
}

function selectPolicy(name: string) {
  if (hasUnsavedChanges.value && !confirm(t.value.policies.unsavedWarning)) return
  selectedName.value = name
}

async function deletePolicy() {
  if (!selectedName.value || !confirm(t.value.policies.deleteConfirm)) return
  await runSave(async () => {
    await api.deletePolicy(selectedName.value)
    selectedName.value = ''
    await loadPolicies()
    validation.value = t.value.policies.deleted
  }, 'Failed to delete policy')
}

async function togglePolicy() {
  if (!selectedName.value) return
  const isDisabled = selectedName.value.endsWith('.disabled')
  const baseName = selectedName.value.replace(/\.disabled$/, '')
  const newName = isDisabled ? baseName : baseName + '.disabled'
  await runSave(async () => {
    await api.togglePolicy(baseName)
    await loadPolicies()
    selectedName.value = newName
  }, 'Failed to toggle policy')
}

async function createPolicy() {
  if (!newPolicyName.value) {
    error.value = t.value.policies.nameRequired
    return
  }
  validation.value = ''
  const created = await runSave(async () => {
    const c = await api.createPolicy(
      `${newPolicyName.value}.star`,
      'def evaluate(ctx):\n    return None\n',
    )
    await loadPolicies()
    return c
  }, 'Failed to create policy')
  if (created) {
    selectedName.value = created.name
    newPolicyName.value = ''
  }
}

async function validate() {
  if (!selectedName.value) return
  validation.value = ''
  await runSave(
    () => api.validatePolicy(selectedName.value, draftSource.value),
    'Validation failed',
  )
  if (!error.value) validation.value = t.value.policies.validationPassed
}

async function save() {
  if (!selectedName.value) return
  validation.value = ''
  await runSave(async () => {
    await api.savePolicy(selectedName.value, draftSource.value)
    savedSource.value = draftSource.value
    validation.value = t.value.policies.saved
    await loadPolicies()
  }, 'Failed to save policy')
}

watch(selectedName, loadSelected)
onMounted(loadPolicies)
</script>

<template>
  <div class="grid gap-4 xl:grid-cols-[320px_1fr]">
    <section class="panel space-y-4">
      <p class="panel-title">{{ t.policies.sectionTitle }}</p>

      <div class="space-y-3 rounded-2xl border border-white/10 bg-slate-950/30 p-4">
        <input
          v-model="newPolicyName"
          class="field"
          type="text"
          :placeholder="t.policies.namePlaceholder"
        />
        <button
          class="action-primary w-full"
          type="button"
          :disabled="saving"
          @click="createPolicy"
        >
          {{ t.policies.create }}
        </button>
      </div>

      <div class="space-y-2">
        <button
          v-for="policy in policies"
          :key="policy.name"
          class="w-full rounded-2xl border px-4 py-3 text-left transition"
          :class="
            selectedName === policy.name
              ? 'border-amber-300/50 bg-amber-300/10'
              : policy.disabled
                ? 'border-white/5 bg-slate-950/10 opacity-50'
                : 'border-white/10 bg-slate-950/20 hover:bg-slate-900/80'
          "
          type="button"
          @click="selectPolicy(policy.name)"
        >
          <p
            class="mono flex items-center gap-2 text-sm"
            :class="policy.disabled ? 'text-slate-500' : 'text-slate-100'"
          >
            {{ policy.name.replace(/\.disabled$/, '') }}
            <span
              v-if="selectedName === policy.name && hasUnsavedChanges"
              class="size-1.5 rounded-full bg-amber-300"
            />
          </p>
          <p class="mt-1 text-xs text-slate-500">
            {{ policy.disabled ? t.policies.disabled : policy.updatedAt }}
          </p>
        </button>
      </div>
    </section>

    <section class="panel min-w-0 space-y-4">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p class="panel-title">{{ t.policies.editorTitle }}</p>
          <h3 class="mt-3 text-2xl font-semibold">
            {{ selected ? selected.name.replace(/\.disabled$/, '') : t.policies.selectPolicy }}
          </h3>
        </div>
        <div class="flex flex-wrap gap-3">
          <template v-if="selected">
            <button
              class="action-secondary"
              type="button"
              :disabled="loading || saving"
              @click="validate"
            >
              {{ t.policies.validate }}
            </button>
            <button
              class="action-primary transition-opacity"
              type="button"
              :class="!hasUnsavedChanges ? 'opacity-40' : ''"
              :disabled="loading || saving"
              @click="save"
            >
              {{ t.policies.save }}
            </button>
          </template>
          <template v-if="selected">
            <button class="action-secondary" type="button" :disabled="saving" @click="togglePolicy">
              {{ selected.disabled ? t.policies.enable : t.policies.disable }}
            </button>
            <button class="action-secondary" type="button" :disabled="saving" @click="deletePolicy">
              {{ t.policies.delete }}
            </button>
          </template>
        </div>
      </div>

      <ErrorAlert :message="validation" variant="success" />
      <ErrorAlert :message="error" />

      <PolicyEditor v-model="draftSource" :disabled="loading" />
    </section>
  </div>
</template>
