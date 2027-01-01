<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { groupQuestions } from '../content/study'
import type { AnswerSection, Question } from '../content/types'
import { renderMarkdown } from '../markdown'
import QuestionList from './QuestionList.vue'

const props = defineProps<{
  questions: readonly Question[]
  answerSections: readonly AnswerSection[]
}>()

const groups = computed(() => groupQuestions(props.questions))

const inStudyOrder = groups.value.flatMap((group) => group.questions)
const selected = ref(inStudyOrder.find((q) => q.answer_status === '已有範本') ?? inStudyOrder[0])
const sections = computed(() =>
  props.answerSections
    .filter((s) => s.question_id === selected.value?.question_id)
    .sort((a, b) => a.section_order - b.section_order)
    .map((s) => ({ ...s, html: renderMarkdown(s.full_text, s.criterion) })),
)

// The list stays in view while a long answer scrolls, so start the next answer from the top.
watch(selected, () => window.scrollTo(0, 0))
</script>

<template>
  <h1 class="p-hidden-accessible">背範本</h1>
  <div class="study">
    <QuestionList v-model="selected" :groups="groups" />
    <article v-if="selected">
      <h2>
        <span class="label">{{ selected.question_id }}</span>{{ ' ' }}
        <span lang="en">{{ selected.title }}</span>
      </h2>
      <p>
        <span class="label">題目內容</span><br />
        <span lang="en">{{ selected.prompt }}</span>
      </p>
      <p data-ears="BR-06">建議作答時間：{{ selected.minutes }} 分鐘</p>
      <div v-if="sections.length" data-ears="US-001-E1">
        <h3>評分項目（配分）與完整版內容</h3>
        <section v-for="section in sections" :key="section.section_order">
          <h4>
            <span lang="en">{{ section.criterion }}</span>（{{ section.weight }}%）
          </h4>
          <!-- eslint-disable-next-line vue/no-v-html -- renderMarkdown escapes embedded HTML -->
          <div class="answer" lang="en" v-html="section.html" />
          <p class="source" data-ears="US-001-E5">出處：{{ section.source }}</p>
        </section>
      </div>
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

h2 {
  margin: 0 0 0.75rem;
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
