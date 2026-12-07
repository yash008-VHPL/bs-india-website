/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, use, Fragment } from 'react';
import {
  Link as RRLink,
  Navigate as RRNavigate,
  useNavigate as useRRNavigate,
  useLocation,
} from 'react-router-dom';
import { DEFAULT_LANG, ENABLED, splitLang, withLang } from './langs';
import './indic.css';

/*
 * Translation model: the English text IS the key.
 *
 *   t('Our Story')  ->  'हमारी कहानी' on /hi/,  'Our Story' on English pages
 *
 * Dictionaries (src/i18n/dict/<lang>.json) map English -> translation. Only the
 * active language's dictionary is downloaded, so English visitors fetch none.
 * Brand names, product names and the logo claim are never passed through t().
 * scripts/i18n-check.mjs lists every English string and fails a build whose
 * enabled language is missing any of them.
 */
import loaders from 'virtual:i18n-dicts';
const cache = {};
/* Starts (or reuses) the dictionary download. The promise is marked
   fulfilled when it settles, so React's use() reads it synchronously after
   that and never shows the loading state twice for the same language. */
export function loadDict(lang) {
  if (lang === DEFAULT_LANG) return null;
  if (!cache[lang]) {
    const load = loaders[lang];
    const p = load ? load().then(m => m.default) : Promise.resolve({});
    p.status = 'pending';
    p.then(v => { p.status = 'fulfilled'; p.value = v; }, e => { p.status = 'rejected'; p.reason = e; });
    cache[lang] = p;
  }
  return cache[lang];
}

const warned = new Set();
const Ctx = createContext({ lang: DEFAULT_LANG, t: s => s });

export function I18nProvider({ lang, children }) {
  const p = loadDict(lang);
  const dict = p ? use(p) : null;
  const t = (s) => {
    if (!dict || typeof s !== 'string') return s;
    if (dict[s]) return dict[s];
    // Untranslated text shows in English; flag it so reviewers can see gaps.
    if (/[A-Za-z]/.test(s) && !warned.has(s)) { warned.add(s); console.warn(`[i18n:${lang}] untranslated:`, s); }
    return s;
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return <Ctx.Provider value={{ lang, t }}>{children}</Ctx.Provider>;
}

export const useI18n = () => useContext(Ctx);
export const useT = () => useContext(Ctx).t;

/** Render "\n" in a translated string as line breaks. */
export function Lines({ text }) {
  const parts = String(text).split('\n');
  return parts.map((p, i) => (
    <Fragment key={i}>{p}{i < parts.length - 1 && <br />}</Fragment>
  ));
}

/**
 * A sentence with embedded markup, translated as ONE string so word order can
 * change per language. Placeholders {0}, {1}... in the translated text are
 * replaced by the matching React nodes:
 *   key 'We will reply to {0} within 1 business day.'
 *   <Rich text={t(key)} parts={[<strong>{email}</strong>]} />
 */
export function Rich({ text, parts = [] }) {
  const out = [];
  String(text).split(/(\{\d+\})/).forEach((seg, i) => {
    const m = seg.match(/^\{(\d+)\}$/);
    out.push(<Fragment key={i}>{m ? parts[+m[1]] : seg}</Fragment>);
  });
  return out;
}

/** Path of the current page with the language prefix removed ("/hi/company" -> "/company"). */
export function useBarePath() {
  const { pathname } = useLocation();
  return splitLang(pathname).rest;
}

/* Language-aware drop-ins for react-router's Link / Navigate / useNavigate.
   Every internal link in the site must use these, never react-router's own. */
export function Link({ to, ...rest }) {
  const { lang } = useI18n();
  return <RRLink to={withLang(lang, to)} {...rest} />;
}

export function Navigate({ to, ...rest }) {
  const { lang } = useI18n();
  return <RRNavigate to={withLang(lang, to)} {...rest} />;
}

export function useNavigate() {
  const { lang } = useI18n();
  const nav = useRRNavigate();
  return (to, opts) => nav(withLang(lang, to), opts);
}

// Store the visitor's choice for index.html: localStorage, plus a one-year
// cookie for browsers where storage is blocked.
function rememberLang(code) {
  try { localStorage.setItem('bsi-lang', code); } catch { /* storage off */ }
  try { document.cookie = `bsi-lang=${code}; path=/; max-age=31536000; SameSite=Lax; Secure`; } catch { /* ignore */ }
}

/** Switcher: same page, other language. Hidden when only English is enabled. */
export function LangSwitcher({ className = '' }) {
  const { lang } = useI18n();
  const { search, hash } = useLocation();
  const rest = useBarePath();
  if (ENABLED.length < 2) return null;
  return (
    <span className={`lang-switch ${className}`}>
      {ENABLED.map(l => (
        <RRLink
          key={l.code}
          to={withLang(l.code, rest) + search + hash}
          lang={l.code}
          hrefLang={l.code}
          aria-current={l.code === lang ? 'true' : undefined}
          className={l.code === lang ? 'active' : ''}
          // Remember the visitor's own choice; index.html honours it on the
          // next visit and it overrides the phone's system language.
          onClick={() => rememberLang(l.code)}
          onPointerEnter={() => loadDict(l.code)}
          onFocus={() => loadDict(l.code)}
          onTouchStart={() => loadDict(l.code)}
        >
          {l.label}
        </RRLink>
      ))}
    </span>
  );
}

/** <link rel="alternate" hreflang> for every enabled language, plus x-default. */
export function useHreflang() {
  const rest = useBarePath();
  useEffect(() => {
    if (ENABLED.length < 2) return;
    const base = window.location.origin + import.meta.env.BASE_URL.replace(/\/$/, '');
    document.querySelectorAll('link[data-i18n-alt]').forEach(n => n.remove());
    const add = (hl, href) => {
      const n = document.createElement('link');
      n.rel = 'alternate'; n.hreflang = hl; n.href = href; n.dataset.i18nAlt = '1';
      document.head.appendChild(n);
    };
    ENABLED.forEach(l => add(l.code, base + withLang(l.code, rest)));
    add('x-default', base + rest);
  }, [rest]);
}
