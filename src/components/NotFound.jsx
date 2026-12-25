import { Link, useT } from '../i18n/I18n';
import usePageMeta from '../usePageMeta';

export default function NotFound() {
  const t = useT();
  usePageMeta(t('Page Not Found'), t('That address does not exist on berg-schmidt.co.in.'), { noindex: true });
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
