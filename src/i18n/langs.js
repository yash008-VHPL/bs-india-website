/*
 * Site languages.
 *
 * English lives at the root ("/company"); every other language lives under its
 * own prefix ("/hi/company"). A language is only routed, listed in the switcher
 * and linked with hreflang when it is ENABLED for the build, so an unfinished
 * translation never reaches visitors. Production enables English only until a
 * language has been fully translated and reviewed:
 *
 *   VITE_LANGS=en,hi,mr  npm run build
 */
export const LANGS = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'mr', label: 'मराठी' },
  { code: 'pa', label: 'ਪੰਜਾਬੀ' },
  { code: 'gu', label: 'ગુજરાતી' },
];

const requested = (import.meta.env.VITE_LANGS || 'en').split(',').map(s => s.trim());
export const ENABLED = LANGS.filter(l => l.code === 'en' || requested.includes(l.code));
export const DEFAULT_LANG = 'en';

/** "/hi/company" -> { lang:'hi', rest:'/company' }; "/company" -> { lang:'en', rest:'/company' } */
export function splitLang(pathname) {
  const m = pathname.match(/^\/([a-z]{2})(?=\/|$)(.*)$/);
  if (m && m[1] !== DEFAULT_LANG && ENABLED.some(l => l.code === m[1])) {
    return { lang: m[1], rest: m[2] || '/' };
  }
  return { lang: DEFAULT_LANG, rest: pathname || '/' };
}

/** Prefix an internal, root-relative path with the language. */
export function withLang(lang, path) {
  if (lang === DEFAULT_LANG || typeof path !== 'string' || !path.startsWith('/')) return path;
  return path === '/' ? `/${lang}` : `/${lang}${path}`;
}
