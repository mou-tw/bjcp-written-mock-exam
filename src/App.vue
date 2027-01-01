<script setup lang="ts">
import Button from 'primevue/button'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { appName, screens } from './router'

const route = useRoute()
</script>

<template>
  <header class="app-bar">
    <span class="app-name">{{ appName }}</span>
    <nav class="app-nav">
      <Button
        v-for="screen in screens"
        :key="screen.path"
        v-slot="{ class: buttonClass }"
        as-child
        text
        severity="secondary"
      >
        <RouterLink :to="screen.path" :class="buttonClass">{{ screen.name }}</RouterLink>
      </Button>
    </nav>
  </header>
  <main class="app-main" :class="{ 'full-width': route.meta.fullWidth }">
    <RouterView />
  </main>
</template>

<style scoped>
.app-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1rem;
  padding: 0.5rem 1rem;
  background: var(--p-content-background);
  border-bottom: 1px solid var(--p-content-border-color);
}

.app-name {
  font-weight: 700;
  white-space: nowrap;
}

.app-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
}

.app-nav a {
  text-decoration: none;
}

/* Underline as well as colour, so the current screen does not rely on colour alone. */
.app-nav a[aria-current='page'] {
  color: var(--p-primary-700);
  background: var(--p-primary-50);
  box-shadow: inset 0 -2px var(--p-primary-700);
}

.app-main {
  max-width: 1100px;
  padding: 1.25rem;
}

.app-main.full-width {
  max-width: none;
  padding: 0;
}
</style>
