import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { loadDict } from './i18n/I18n'
import { splitLang } from './i18n/langs'

// On a language URL, fetch that dictionary before the first render, so the
// page appears once, translated, instead of blank and then filled in.
const path = location.pathname.slice(import.meta.env.BASE_URL.length - 1) || '/'
const render = () => createRoot(document.getElementById('root')).render(<StrictMode><App/></StrictMode>)
const first = loadDict(splitLang(path).lang)
if (first) first.then(render, render); else render()
