<script setup lang="ts">
import Button from 'primevue/button'
import type { RoundMode } from './trueFalseRound'

defineProps<{ disabled?: boolean; showingAnswers?: boolean }>()
defineEmits<{ start: [mode: RoundMode]; showAnswers: [] }>()
</script>

<template>
  <div class="actions">
    <Button label="抽 20 題" :disabled="disabled" @click="$emit('start', 'draw20')" />
    <Button
      label="練全部 124 題"
      severity="secondary"
      variant="outlined"
      :disabled="disabled"
      @click="$emit('start', 'all')"
    />
    <Button
      v-if="!showingAnswers"
      label="看全部題目和答案"
      severity="secondary"
      variant="outlined"
      :disabled="disabled"
      @click="$emit('showAnswers')"
    />
  </div>
</template>

<style scoped>
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1rem;
}
</style>
