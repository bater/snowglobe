import { createApp } from 'vue'
import App from './App.vue'
import './style.css'

createApp(App).mount('#app')

// Cloudflare Web Analytics (cookieless). Live site only, so local dev/preview isn't counted.
// The beacon strips #hash and ?query before sending, so scenes and greetings never leave the page.
if (location.hostname === 'snowglobe.bater.app') {
  const s = document.createElement('script')
  s.defer = true
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js'
  s.dataset.cfBeacon = JSON.stringify({ token: '9044b4af50314e83a2ef7e72a6b95a05' })
  document.head.append(s)
}
