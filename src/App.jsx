import { BrowserRouter, Routes, Route, Outlet, useLocation } from 'react-router-dom';
import { useEffect, useRef, lazy, Suspense } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import NotFound from './components/NotFound';
import './index.css';
import './App.css';
import { I18nProvider, useHreflang } from './i18n/I18n';
import { ENABLED, DEFAULT_LANG } from './i18n/langs';

/*
 * Lazy pages. After a deploy, an open tab still holds the old chunk names,
 * which no longer exist; the import fails and the page would go blank. One
 * hard reload fetches the new build. The sessionStorage flag stops a loop, and
 * is cleared only once a page chunk has loaded.
 */
const load = (fn) => lazy(() => fn().then((m) => {
  try { sessionStorage.removeItem('bs-chunk-reload'); } catch { /* storage blocked */ }
  return m;
}, (err) => {
  try {
    if (typeof window !== 'undefined' && !sessionStorage.getItem('bs-chunk-reload')) {
      sessionStorage.setItem('bs-chunk-reload', '1');
      window.location.reload();
      return new Promise(() => {});
    }
  } catch { /* storage blocked: fall through */ }
  throw err;
}));

const PAGES = {
  Home:          load(() => import('./pages/Home')),
  Company:       load(() => import('./pages/Company')),
  Products:      load(() => import('./pages/Products')),
  ProductDetail: load(() => import('./pages/ProductDetail')),
  Species:       load(() => import('./pages/Species')),
  News:          load(() => import('./pages/News')),
  NewsPost:      load(() => import('./pages/NewsPost')),
  Contact:       load(() => import('./pages/Contact')),
  Webstore:      load(() => import('./pages/Webstore')),
  Legal:         load(() => import('./pages/Legal')),
};
const P = PAGES;

// Scroll to top on navigation, but not on the first paint: with prerendered
// HTML the reader may already be scrolling, or arrived on a #hash anchor.
function ScrollToTop() {
  const { pathname } = useLocation();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

// The router must know its base when the site is built for a sub-path
// (BASE_PATH), otherwise every Link would point back at the root.
const BASENAME = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

// Minimal loading state - just a blank screen, no spinner overhead
const PageLoader = () => <div style={{ minHeight: '60vh' }} />;

/* One shell per language. Navbar and Footer sit inside the provider so they
   are translated too; the provider suspends until the dictionary has loaded. */
function LangShell({ lang }) {
  return (
    <Suspense fallback={<PageLoader />}>
      <I18nProvider lang={lang}>
        <Hreflang />
        <Navbar />
        <div className="app-content">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </div>
        <Footer />
      </I18nProvider>
    </Suspense>
  );
}

function Hreflang() { useHreflang(); return null; }

const pageRoutes = (
  <>
    <Route index                  element={<P.Home />} />
    <Route path="company"         element={<P.Company />} />
    <Route path="products"        element={<P.Products />} />
    <Route path="products/:id"    element={<P.ProductDetail />} />
    <Route path="species"         element={<P.Species />} />
    <Route path="news"            element={<P.News />} />
    <Route path="news/poultry"    element={<P.News species="poultry" />} />
    <Route path="news/dairy"      element={<P.News species="dairy" />} />
    <Route path="news/:slug"      element={<P.NewsPost />} />
    <Route path="contact"         element={<P.Contact />} />
    <Route path="shop"            element={<P.Webstore />} />
    <Route path="imprint"         element={<P.Legal page="imprint" />} />
    <Route path="privacy"         element={<P.Legal page="privacy" />} />
    <Route path="*"               element={<NotFound />} />
  </>
);

export function Layout() {
  return (
    <div className="app-layout">
      <ScrollToTop />
      <Routes>
        {ENABLED.filter(l => l.code !== DEFAULT_LANG).map(l => (
          <Route key={l.code} path={`/${l.code}`} element={<LangShell lang={l.code} />}>
            {pageRoutes}
          </Route>
        ))}
        <Route path="/" element={<LangShell lang={DEFAULT_LANG} />}>
          {pageRoutes}
        </Route>
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={BASENAME}>
      <Layout />
    </BrowserRouter>
  );
}
