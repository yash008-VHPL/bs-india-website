import { BrowserRouter, Routes, Route, Outlet, useLocation } from 'react-router-dom';
import { useEffect, lazy, Suspense } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import './index.css';
import './App.css';
import usePageMeta from './usePageMeta';
import { I18nProvider, Link, useT, useHreflang } from './i18n/I18n';
import { ENABLED, DEFAULT_LANG } from './i18n/langs';

// Lazy load all pages - only downloaded when the user navigates to them
const Home          = lazy(() => import('./pages/Home'));
const Company       = lazy(() => import('./pages/Company'));
const Products      = lazy(() => import('./pages/Products'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Species       = lazy(() => import('./pages/Species'));
const News          = lazy(() => import('./pages/News'));
const Contact       = lazy(() => import('./pages/Contact'));
const Webstore      = lazy(() => import('./pages/Webstore'));
const Legal         = lazy(() => import('./pages/Legal'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function NotFound() {
  const t = useT();
  usePageMeta(t('Page Not Found'), t('That address does not exist on berg-schmidt.co.in.'));
  return (
    <main className="notfound-page">
      <div className="pg-hero">
        <div className="pg-hero-inner">
          <h1 className="bs-mark">{t('Page Not Found')}</h1>
          <p>{t('That address does not exist on this site.')}</p>
        </div>
      </div>
      <div className="notfound-inner">
        <p>{t('The page may have moved, or the link may be out of date. Our products, species pages and contact details are all a click away.')}</p>
        <div className="notfound-cta">
          <Link to="/" className="btn-primary">{t('Home')}</Link>
          <Link to="/products" className="btn-outline">{t('Our Products')}</Link>
          <Link to="/contact" className="btn-outline">{t('Contact Us')}</Link>
        </div>
      </div>
    </main>
  );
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
    <Route index                element={<Home />} />
    <Route path="company"       element={<Company />} />
    <Route path="products"      element={<Products />} />
    <Route path="products/:id"  element={<ProductDetail />} />
    <Route path="species"       element={<Species />} />
    <Route path="news"          element={<News />} />
    <Route path="contact"       element={<Contact />} />
    <Route path="shop"          element={<Webstore />} />
    <Route path="imprint"       element={<Legal page="imprint" />} />
    <Route path="privacy"       element={<Legal page="privacy" />} />
    <Route path="*"             element={<NotFound />} />
  </>
);

function Layout() {
  return (
    <div className="app-layout">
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
      <ScrollToTop />
      <Layout />
    </BrowserRouter>
  );
}
