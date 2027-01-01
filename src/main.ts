import { createPinia } from 'pinia'
import PrimeVue from 'primevue/config'
import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router'
import './style.css'
import { theme } from './theme'

createApp(App)
  .use(createPinia())
  .use(router)
  // Light mode only.
  .use(PrimeVue, { theme: { preset: theme, options: { darkModeSelector: false } } })
  .mount('#app')
