<script setup lang="ts">
import Button from 'primevue/button'
import Tab from 'primevue/tab'
import TabList from 'primevue/tablist'
import TabPanel from 'primevue/tabpanel'
import TabPanels from 'primevue/tabpanels'
import Tabs from 'primevue/tabs'
import Tag from 'primevue/tag'
import { computed, ref } from 'vue'
import { groupQuestions } from '../content/study'
import type { AnswerSection, Question } from '../content/types'
import { renderMarkdown } from '../markdown'
import { useMemorizedStore } from '../stores/memorized'
import QuestionList from './QuestionList.vue'

const modes = [
  { value: 'full', label: '完整版' },
  { value: 'keywords', label: '關鍵字提示' },
  { value: 'question', label: '只看題目' },
] as const
type Mode = (typeof modes)[number]['value']

const props = defineProps<{
  questions: readonly Question[]
  answerSections: readonly AnswerSection[]
}>()

const groups = computed(() => groupQuestions(props.questions))

const inStudyOrder = groups.value.flatMap((group) => group.questions)
const selected = ref(inStudyOrder.find((q) => q.answer_status === '已有範本') ?? inStudyOrder[0])
const hasAnswer = computed(() => selected.value?.answer_status === '已有範本')
const memorized = useMemorizedStore()
const isMemorized = computed(
  () => hasAnswer.value && memorized.isMemorized(selected.value.question_id),
)
const mode = ref<Mode>('full')
const sections = computed(() =>
  props.answerSections
    .filter((s) => s.question_id === selected.value?.question_id)
    .sort((a, b) => a.section_order - b.section_order)
    .map((s) => ({
      ...s,
      html: renderMarkdown(s.full_text, s.criterion),
      keywordList: s.keywords.split('\n'),
    })),
)

function open(question: Question) {
  selected.value = question
  mode.value = 'full'
  // The list stays in view while a long answer scrolls, so start the next answer from the top.
  document.documentElement.scrollTop = 0
}
</script>

<template>
  <h1 class="p-hidden-accessible">背範本</h1>
  <div class="study">
    <QuestionList :selected="selected" :groups="groups" @select="open" />
    <article v-if="selected" :data-ears="hasAnswer ? undefined : 'US-001-E4'">
      <div class="title-bar" :data-ears="hasAnswer ? 'US-001-E10 US-001-E11' : undefined">
        <h2>
          <span class="label">{{ selected.question_id }}</span>{{ ' ' }}
          <span lang="en">{{ selected.title }}</span>
        </h2>
        <Tag v-if="isMemorized" severity="secondary" value="已背熟" />
        <!-- One button with two labels, so keyboard focus stays on it after a press. -->
        <Button
          v-if="hasAnswer"
          :label="isMemorized ? '改回還沒背熟' : '標為背熟'"
          severity="secondary"
          variant="outlined"
          @click="memorized.setMemorized(selected.question_id, !isMemorized)"
        />
      </div>
      <p>
        <span class="label">題目內容</span><br />
        <span lang="en">{{ selected.prompt }}</span>
      </p>
      <p data-ears="BR-06">建議作答時間：{{ selected.minutes }} 分鐘</p>
      <!-- Without an answer no mode is on, so none of the tabs is selected. -->
      <Tabs :value="hasAnswer ? mode : ''" class="modes" @update:value="mode = $event as Mode">
        <TabList>
          <Tab
            v-for="{ value, label } in modes"
            :key="value"
            :value="value"
            :disabled="!hasAnswer"
            >{{ label }}</Tab
          >
        </TabList>
        <TabPanels v-if="hasAnswer">
          <!-- One panel for all modes: the criteria stay, only what is below them changes. -->
          <TabPanel :value="mode">
            <div data-ears="US-001-E1 US-001-E3">
              <h3>
                評分項目（配分）<template v-if="mode === 'full'">與完整版內容</template
                ><template v-else-if="mode === 'keywords'">與關鍵字</template>
              </h3>
              <section v-for="section in sections" :key="section.section_order">
                <h4>
                  <span lang="en">{{ section.criterion }}</span>（{{ section.weight }}%）
                </h4>
                <template v-if="mode === 'full'">
                  <!-- eslint-disable-next-line vue/no-v-html -- renderMarkdown escapes embedded HTML -->
                  <div class="answer" lang="en" v-html="section.html" />
                  <p class="source" data-ears="US-001-E5">出處：{{ section.source }}</p>
                </template>
                <ul v-else-if="mode === 'keywords'" lang="en" data-ears="US-001-E2">
                  <li v-for="keyword in section.keywordList" :key="keyword">{{ keyword }}</li>
                </ul>
              </section>
            </div>
          </TabPanel>
        </TabPanels>
      </Tabs>
      <p v-if="!hasAnswer" class="empty">這題還沒有範本</p>
    </article>
  </div>
</template>

<style scoped>
.study {
  display: flex;
  align-items: flex-start;
}

.question-list {
  position: sticky;
  top: 0;
  flex: none;
  box-sizing: border-box;
  width: 330px;
  /* Leaves room for the top menu, so the end of the list stays on screen. */
  height: calc(100vh - 100px);
  min-height: 420px;
}

article {
  flex: 1;
  min-width: 0;
  max-width: 1060px;
  margin: 1.25rem;
  padding: 1rem;
  background: var(--p-content-background);
  border: 1px solid var(--p-content-border-color);
  border-radius: var(--p-content-border-radius);
}

.title-bar {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.title-bar > :not(h2) {
  flex: none;
}

.title-bar > button {
  margin-inline-start: auto;
}

h2 {
  margin: 0;
  font-size: 1.25rem;
}

h3 {
  margin: 1.25rem 0 0.5rem;
  font-size: 1.0625rem;
}

h4 {
  margin: 1rem 0 0.375rem;
  font-size: 1rem;
}

p {
  margin: 0.375rem 0;
}

.label,
.source {
  font-size: 0.875rem;
  color: var(--p-surface-600);
}

.source {
  overflow-wrap: anywhere;
}

/* Aura's default colours for the selected tab are below 4.5:1. The line below it stays, so the
   selected mode does not rely on colour alone. */
.modes {
  --p-tabs-tab-active-color: var(--p-primary-700);
  --p-tabs-active-bar-background: var(--p-primary-700);
  --p-tabs-active-bar-height: 2px;
  --p-tabs-tab-color: var(--p-surface-600);
  --p-tabs-tab-padding: 0.625rem 1rem;
  --p-tabs-tabpanel-padding: 0;
  margin-top: 0.75rem;
}

.modes :deep(.p-tab) {
  font-size: 1rem;
}

.empty {
  margin: 0.75rem 0 0;
  padding: 2rem 1rem;
  text-align: center;
  border: 1px dashed var(--p-surface-400);
  border-radius: var(--p-content-border-radius);
}

section > ul {
  margin: 0.5rem 0;
  padding-inline-start: 1.5rem;
}

.answer :deep(:is(p, ul, ol, .table-scroll)) {
  margin: 0.5rem 0;
}

.answer :deep(:is(ul, ol)) {
  padding-inline-start: 1.5rem;
}

.answer :deep(.table-scroll) {
  overflow-x: auto;
}

.answer :deep(table) {
  border-collapse: collapse;
}

.answer :deep(:is(th, td)) {
  min-width: 8rem;
  padding: 0.5rem 0.75rem;
  text-align: start;
  vertical-align: top;
  border: 1px solid var(--p-content-border-color);
}

.answer :deep(th) {
  background: var(--p-surface-100);
}
</style>
