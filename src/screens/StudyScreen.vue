<script setup lang="ts">
import { answerSections, questions, trueFalseQuestions } from '../content'
</script>

<template>
  <h1>背範本</h1>
  <ul>
    <li>申論題 {{ questions.length }} 題</li>
    <li>範本 {{ answerSections.length }} 段</li>
    <li>是非題 {{ trueFalseQuestions.length }} 題</li>
  </ul>
</template>
