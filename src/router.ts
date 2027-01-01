import { createRouter, createWebHashHistory } from 'vue-router'
import { answerSections, questions, trueFalseQuestions } from './content'
import DirectionScreen from './screens/DirectionScreen.vue'
import StudyScreen from './screens/StudyScreen.vue'
import TrueFalseScreen from './screens/TrueFalseScreen.vue'

export const appName = 'BJCP 筆試範本複習'

// Listed in the order of the top menu.
export const screens = [
  { path: '/', name: '背範本', component: StudyScreen, props: { questions, answerSections } },
  {
    path: '/true-false',
    name: '練是非題',
    component: TrueFalseScreen,
    props: { trueFalseQuestions },
  },
  { path: '/direction', name: '準備方向', component: DirectionScreen },
]

export const router = createRouter({
  // GitHub Pages cannot rewrite URLs, so the screen lives in the hash.
  history: createWebHashHistory(),
  routes: [...screens, { path: '/:unknown(.*)*', redirect: '/' }],
})

router.afterEach((to) => {
  document.title = `${String(to.name)}｜${appName}`
})
