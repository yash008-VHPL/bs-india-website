import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App.jsx'
import { loadDict } from './i18n/I18n'
import { splitLang } from './i18n/langs'

// Prerendered English pages arrive with markup in #root and are hydrated.
// Client-rendered instead: a build without the prerender step, a language
// page (its shell is empty and its dictionary loads first), and the contact
// page opened with a pre-filled enquiry, which differs from the static HTML.
const el = document.getElementById('root')
const path = location.pathname.slice(import.meta.env.BASE_URL.length - 1) || '/'
const { lang, rest } = splitLang(path)
const prefilled = rest.startsWith('/contact') && location.search !== ''
const tree = <StrictMode><App/></StrictMode>
const render = () => {
  if (el.hasChildNodes() && lang === 'en' && !prefilled) hydrateRoot(el, tree)
  else createRoot(el).render(tree)
}
// On a language URL, fetch that dictionary before the first render, so the
// page appears once, translated, instead of blank and then filled in.
const first = loadDict(lang)
if (first) first.then(render, render); else render()
try { sessionStorage.removeItem('bs-chunk-reload') } catch { /* ignore */ }
