import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { initLocale } from '@/lib/locale'

const app = createApp(App)

app.use(createPinia())
app.use(router)

await initLocale()
app.mount('#app')
