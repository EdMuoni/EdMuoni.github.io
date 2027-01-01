// Fonts come from npm, not from Google Fonts.
import '@fontsource/source-serif-4/600.css'
import '@fontsource/source-serif-4/700.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'

import './styles/tokens.css'
import './styles/base.css'
import './styles/motion.css'

import { createApp } from './app'

const container = document.getElementById('app')!

// Built pages already have their HTML in #app, so Vue hydrates them. In dev mode #app is empty.
const { app, router } = createApp(container.hasAttribute('data-prerendered'))

// Wait until the initial route is resolved before attaching Vue and enabling interactive styles.
router.isReady().then(() => {
  app.mount(container)
  // 'js' again too: on a slow start the 4-second fallback in index.html has already removed it.
  document.documentElement.classList.add('js', 'app-ready')
})
