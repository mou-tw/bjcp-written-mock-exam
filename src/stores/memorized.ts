import { defineStore } from 'pinia'
import { ref } from 'vue'
import { loadMemorized, saveMemorized } from './memorizedStorage'

/** Which questions are 已背熟 (FLD-024). */
export const useMemorizedStore = defineStore('memorized', () => {
  const questionIds = ref(loadMemorized())

  function isMemorized(questionId: string) {
    return questionIds.value.includes(questionId)
  }

  function setMemorized(questionId: string, memorized: boolean) {
    const others = questionIds.value.filter((id) => id !== questionId)
    questionIds.value = memorized ? [...others, questionId] : others
    saveMemorized(questionIds.value)
  }

  return { isMemorized, setMemorized }
})
