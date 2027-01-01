<script setup lang="ts">
import Button from 'primevue/button'
import Card from 'primevue/card'
import Column from 'primevue/column'
import DataTable from 'primevue/datatable'
import Message from 'primevue/message'
import SelectButton from 'primevue/selectbutton'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import type { TrueFalseQuestion } from '../content/types'
import { createRound, type RoundItem, type RoundMode } from './trueFalseRound'
import TrueFalseStartButtons from './TrueFalseStartButtons.vue'

const props = defineProps<{ trueFalseQuestions: readonly TrueFalseQuestion[] }>()

const answerOptions = [
  { label: '對', value: true },
  { label: '錯', value: false },
]

type Phase = 'notStarted' | 'answering' | 'submitted' | 'allAnswers'
const headings: Record<Phase, string> = {
  notStarted: '練是非題',
  answering: '練是非題',
  submitted: '這一輪的結果',
  allAnswers: '全部題目和答案',
}

// The round lives only in this component, so leaving the screen drops it (US-005-E5).
const phase = ref<Phase>('notStarted')
const mode = ref<RoundMode>('draw20')
const round = ref<RoundItem[]>([])
const answeredCount = computed(() => round.value.filter((item) => item.answer !== null).length)

const misses = computed(() => round.value.filter((item) => item.answer !== item.question.is_true))
const answerText = (answer: boolean | null) => (answer === null ? '沒有回答' : answer ? '對' : '錯')

const byNumber = computed(() => [...props.trueFalseQuestions].sort((a, b) => a.tf_no - b.tf_no))

const heading = useTemplateRef('heading')

function start(newMode: RoundMode) {
  mode.value = newMode
  round.value = createRound(props.trueFalseQuestions, newMode)
  return show('answering')
}

/** The pressed button disappears, so keyboard focus moves to the heading of what replaced it. */
async function show(newPhase: Phase) {
  phase.value = newPhase
  await nextTick()
  document.documentElement.scrollTop = 0
  heading.value?.focus({ preventScroll: true })
}

// Going back from another site can restore this page as it was left, round included.
function resetRestoredPage(event: PageTransitionEvent) {
  if (!event.persisted) return
  phase.value = 'notStarted'
  round.value = []
}
onMounted(() => window.addEventListener('pageshow', resetRestoredPage))
onBeforeUnmount(() => window.removeEventListener('pageshow', resetRestoredPage))
</script>

<template>
  <div>
    <h1 ref="heading" tabindex="-1">
      {{ headings[phase] }}
    </h1>

    <template v-if="trueFalseQuestions.length === 0">
      <p class="empty">還沒有是非題</p>
      <TrueFalseStartButtons disabled />
    </template>

    <Card v-else-if="phase === 'notStarted'" data-ears="US-005-E5">
      <template #content>
        <p>正式考試有 20 題是非題，答對不加分，答錯或沒回答每題扣 0.5 分</p>
        <p class="muted">抽 20 題：從 124 題隨機抽出，題目不重複，和正式考試的題數相同。</p>
        <p class="muted">練全部 124 題：全部題目隨機排序，每題出現一次，不計算扣分。</p>
        <p class="muted">還沒交卷就離開這個畫面，作答不會保留。</p>
        <TrueFalseStartButtons @start="start" @show-answers="show('allAnswers')" />
      </template>
    </Card>

    <template v-else-if="phase === 'answering'">
      <p class="muted">{{ round.length }} 題都在這一頁，可以跳著答，交卷前都能改。</p>
      <p v-if="mode === 'all'" class="muted">練全部：隨機排序，每題出現一次。</p>
      <DataTable :value="round" data-key="order" class="list" data-ears="US-005-E1 US-005-E7">
        <Column field="order" header="順序" />
        <Column field="question.tf_no" header="題號" body-class="muted" />
        <Column header="題目內容">
          <template #body="{ data }">
            <span lang="en">{{ data.question.statement }}</span>
          </template>
        </Column>
        <Column header="你的回答">
          <template #body="{ data }">
            <SelectButton
              v-model="data.answer"
              :options="answerOptions"
              option-label="label"
              option-value="value"
              :allow-empty="false"
              :aria-label="`第 ${data.order} 題`"
              class="answer"
            >
              <template #option="{ option }">
                <span class="dot" aria-hidden="true"></span>{{ option.label }}
              </template>
            </SelectButton>
          </template>
        </Column>
      </DataTable>
      <div class="submit-bar">
        <strong data-ears="US-005-E4" aria-live="polite"
          >已回答 {{ answeredCount }}／{{ round.length }}</strong
        >
        <Button label="交卷" @click="show('submitted')" />
      </div>
    </template>

    <template v-else-if="phase === 'allAnswers'">
      <TrueFalseStartButtons class="above-list" showing-answers @start="start" />
      <DataTable :value="byNumber" data-key="tf_no" class="list">
        <Column field="tf_no" header="題號" body-class="muted" />
        <Column header="題目內容">
          <template #body="{ data }">
            <span lang="en">{{ data.statement }}</span>
          </template>
        </Column>
        <Column header="正確答案" body-class="result">
          <template #body="{ data }">
            <strong>{{ answerText(data.is_true) }}</strong>
          </template>
        </Column>
      </DataTable>
    </template>

    <template v-else>
      <Message v-if="misses.length === 0" severity="success" data-ears="US-005-E6">
        <strong>{{ mode === 'draw20' ? '全部答對，不會被扣分' : '全部答對' }}</strong>
      </Message>
      <div v-else data-ears="US-005-E2">
        <Message severity="info">
          <template v-if="mode === 'draw20'">
            <strong
              >答對 {{ round.length - misses.length }} 題，會被扣
              {{ misses.length * 0.5 }} 分</strong
            >
            <div class="note">答錯或沒回答每題扣 0.5 分</div>
          </template>
          <strong v-else>答對 {{ round.length - misses.length }}／{{ round.length }} 題</strong>
        </Message>
        <h2>答錯與沒回答的題目（{{ misses.length }} 題）</h2>
        <DataTable :value="misses" data-key="order" class="list" data-ears="US-005-E3">
          <Column field="order" header="順序" />
          <Column field="question.tf_no" header="題號" body-class="muted" />
          <Column header="題目內容">
            <template #body="{ data }">
              <span lang="en">{{ data.question.statement }}</span>
            </template>
          </Column>
          <Column header="你的回答" body-class="result">
            <template #body="{ data }">{{ answerText(data.answer) }}</template>
          </Column>
          <Column header="正確答案" body-class="result">
            <template #body="{ data }">
              <strong>{{ answerText(data.question.is_true) }}</strong>
            </template>
          </Column>
        </DataTable>
      </div>
      <TrueFalseStartButtons @start="start" @show-answers="show('allAnswers')" />
    </template>
  </div>
</template>

<style scoped>
/* Focused by script only, to tell screen readers what replaced the last view. */
h1:focus {
  outline: none;
}

.above-list {
  margin-block: 0 1rem;
}

h2 {
  margin: 1.25rem 0 0.5rem;
  font-size: 1.0625rem;
}

p {
  margin: 0.375rem 0;
}

.muted,
.list :deep(.muted) {
  font-size: 0.8125rem;
  color: var(--p-surface-600);
}

.note {
  font-size: 0.8125rem;
  font-weight: 400;
}

.empty {
  padding: 2rem 1rem;
  text-align: center;
  background: var(--p-content-background);
  border: 1px dashed var(--p-surface-400);
  border-radius: var(--p-content-border-radius);
}

.list {
  overflow: hidden;
  border: 1px solid var(--p-content-border-color);
  border-radius: var(--p-content-border-radius);
}

.list :deep(th),
.list :deep(.result) {
  white-space: nowrap;
}

.list :deep(td) {
  vertical-align: top;
}

/* Two separate buttons, as in the draft. The chosen one also gets a filled dot, a thicker
   border and bold text, so it does not rely on colour alone. */
.answer {
  gap: 0.5rem;
}

.answer :deep(.p-togglebutton) {
  min-height: 2.5rem;
  padding: 0 0.75rem;
  color: var(--p-text-color);
  background: var(--p-content-background);
  border: 1px solid var(--p-surface-500);
  border-radius: var(--p-content-border-radius);
  /* Keeps a button reached by keyboard clear of the sticky bar. */
  scroll-margin-block-end: 6rem;
}

.answer :deep(.p-togglebutton-content) {
  padding: 0;
  white-space: nowrap;
  background: none;
  box-shadow: none;
}

.answer :deep(.p-togglebutton-checked) {
  font-weight: 700;
  color: var(--p-primary-800);
  background: var(--p-primary-50);
  border-color: var(--p-primary-700);
  box-shadow: inset 0 0 0 1px var(--p-primary-700);
}

.dot {
  box-sizing: border-box;
  width: 0.875rem;
  height: 0.875rem;
  border: 1px solid currentcolor;
  border-radius: 50%;
}

.answer :deep(.p-togglebutton-checked) .dot {
  border-width: 5px;
}

.submit-bar {
  position: sticky;
  bottom: 0.5rem;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 0.75rem;
  padding: 0.625rem 1rem;
  background: var(--p-content-background);
  border: 1px solid var(--p-content-border-color);
  border-radius: var(--p-content-border-radius);
}
</style>
