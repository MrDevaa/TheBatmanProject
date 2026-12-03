import { createApp } from 'vue'
import { createPinia } from 'pinia'
import '@fontsource/bebas-neue'
import '@fontsource/poppins/200.css'
import '@fontsource/poppins/300.css'
import '@fontsource/poppins/400.css'
import '@fontsource/poppins/500.css'
import './styles/main.css'
import App from './App.vue'
import router from './router'
import { vReveal } from './directives/reveal'

createApp(App).use(createPinia()).use(router).directive('reveal', vReveal).mount('#app')
