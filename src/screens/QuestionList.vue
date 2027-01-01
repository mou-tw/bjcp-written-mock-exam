<script setup lang="ts">
import Accordion from 'primevue/accordion'
import AccordionContent from 'primevue/accordioncontent'
import AccordionHeader from 'primevue/accordionheader'
import AccordionPanel from 'primevue/accordionpanel'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import { ref } from 'vue'
import type { QuestionGroup } from '../content/study'
import type { Question } from '../content/types'
import { useMemorizedStore } from '../stores/memorized'

const props = defineProps<{ groups: readonly QuestionGroup[]; selected?: Question }>()
// An event, not a model: picking the question already on screen has to be reported too.
const emit = defineEmits<{ select: [question: Question] }>()

const memorized = useMemorizedStore()

const openGroups = ref(props.selected ? [props.selected.study_group] : [])
</script>

<template>
  <aside class="question-list" aria-labelledby="question-list-title">
    <div class="intro">
      <h2 id="question-list-title">題目清單</h2>
      <p>依準備組別分組<br />題目代號　標題　範本狀態</p>
    </div>
    <div class="groups">
      <Accordion v-model:value="openGroups" multiple>
        <AccordionPanel v-for="group in groups" :key="group.name" :value="group.name">
          <AccordionHeader>{{ group.name }}（{{ group.questions.length }} 題）</AccordionHeader>
          <AccordionContent>
            <ul>
              <li v-for="question in group.questions" :key="question.question_id">
                <Button
                  text
                  severity="secondary"
                  class="question"
                  :aria-current="question.question_id === selected?.question_id || undefined"
                  @click="emit('select', question)"
                >
                  <span class="question-id">{{ question.question_id }}</span>{{ ' ' }}
                  <span lang="en">{{ question.title }}</span>{{ ' ' }}
                  <Tag
                    v-if="question.answer_status === '尚無範本'"
                    severity="secondary"
                    value="尚無範本"
                    data-ears="US-001-E9"
                  />
                  <span v-else data-ears="US-001-E10 US-001-E11">
                    <Tag
                      v-if="memorized.isMemorized(question.question_id)"
                      severity="secondary"
                      value="已背熟"
                    />
                  </span>
                </Button>
              </li>
            </ul>
          </AccordionContent>
        </AccordionPanel>
      </Accordion>
    </div>
  </aside>
</template>

<style scoped>
.question-list {
  display: flex;
  flex-direction: column;
  padding: 0.75rem 0.5rem;
  background: var(--p-content-background);
  border-inline-end: 1px solid var(--p-content-border-color);
}

.intro {
  padding: 0 0.625rem 0.375rem;
}

.intro h2 {
  margin: 0;
  font-size: 1rem;
}

.intro p {
  margin: 0;
  font-size: 0.875rem;
  color: var(--p-surface-600);
}

.groups {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.groups :deep(.p-accordionheader) {
  padding: 0.5rem 0.625rem;
  color: var(--p-text-color);
}

.groups :deep(.p-accordioncontent-content) {
  padding: 0;
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

/* .p-button makes the selector strong enough to override the colours PrimeVue gives a text button. */
.question.p-button {
  display: block;
  width: 100%;
  padding: 0.5rem 0.625rem;
  text-align: start;
  color: var(--p-text-color);
}

/* About as tall as the title, so the rows below barely move when a tag comes or goes. */
.question .p-tag {
  padding-block: 0;
  vertical-align: middle;
}

.question-id {
  font-size: 0.875rem;
  color: var(--p-surface-600);
}

/* A bar as well as colour, so the selected question does not rely on colour alone. */
.question.p-button[aria-current='true'] {
  font-weight: 600;
  color: var(--p-primary-700);
  background: var(--p-primary-50);
  box-shadow: inset 3px 0 var(--p-primary-700);
}
</style>
