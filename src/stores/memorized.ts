import { defineStore } from 'pinia'
import { ref } from 'vue'
import { loadMemorized, onMemorizedSaved, saveMemorized } from './memorizedStorage'

/** Which questions are 已背熟 (FLD-024). */
export const useMemorizedStore = defineStore('memorized', () => {
  const questionIds = ref<string[]>([])
  // Changes the browser refused to keep. They last until the page is closed.
  const unsaved = new Map<string, boolean>()

  /** Takes over what other tabs saved. When it cannot be read, what is on screen stays. */
  function refresh() {
    const ids = new Set(loadMemorized() ?? questionIds.value)
    for (const [id, memorized] of unsaved) {
      if (memorized) ids.add(id)
      else ids.delete(id)
    }
    questionIds.value = [...ids]
  }

  function isMemorized(questionId: string) {
    return questionIds.value.includes(questionId)
  }

  function setMemorized(questionId: string, memorized: boolean) {
    unsaved.set(questionId, memorized)
    refresh()
    if (saveMemorized(questionIds.value)) unsaved.clear()
  }

  refresh()
  onMemorizedSaved(refresh)

  return { isMemorized, setMemorized }
})
