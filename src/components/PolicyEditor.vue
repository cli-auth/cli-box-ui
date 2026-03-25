<script setup lang="ts">
import { indentWithTab } from '@codemirror/commands'
import { indentUnit } from '@codemirror/language'
import { python } from '@codemirror/lang-python'
import { oneDark } from '@codemirror/theme-one-dark'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Compartment, EditorState } from '@codemirror/state'
import { EditorView, keymap } from '@codemirror/view'
import { basicSetup } from 'codemirror'

const props = defineProps<{ disabled?: boolean }>()
const model = defineModel<string>({ default: '' })

const container = ref<HTMLDivElement>()
let view: EditorView | null = null

// Compartment lets us reconfigure readOnly without recreating the editor
const readOnly = new Compartment()

onMounted(() => {
  view = new EditorView({
    state: EditorState.create({
      doc: model.value,
      extensions: [
        basicSetup,
        python(),
        oneDark,
        indentUnit.of('    '),
        keymap.of([indentWithTab]),
        readOnly.of(EditorState.readOnly.of(!!props.disabled)),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) model.value = update.state.doc.toString()
        }),
      ],
    }),
    parent: container.value!,
  })
})

// Sync external content changes (e.g. selecting a different policy)
watch(model, (val) => {
  if (view && view.state.doc.toString() !== val) {
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: val } })
  }
})

// Sync disabled prop
watch(
  () => props.disabled,
  (disabled) => {
    view?.dispatch({ effects: readOnly.reconfigure(EditorState.readOnly.of(!!disabled)) })
  },
)

onBeforeUnmount(() => {
  view?.destroy()
  view = null
})
</script>

<template>
  <div ref="container" class="policy-editor" />
</template>

<style>
/* Match the .field + .mono look from main.css and fit the dark app theme */
.policy-editor .cm-editor {
  min-height: 560px;
  border-radius: 1rem;
  overflow: hidden;
  font-family: 'IBM Plex Mono', ui-monospace, monospace;
  font-size: 0.875rem;
}

.policy-editor .cm-editor.cm-focused {
  outline: none;
  box-shadow: 0 0 0 2px rgb(251 191 36 / 0.4); /* amber-300/40 to match the app accent */
}

.policy-editor .cm-scroller {
  min-height: 560px;
  overscroll-behavior-x: none; /* prevent horizontal swipe from triggering browser back/forward */
}
</style>
