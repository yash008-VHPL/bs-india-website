import { Link, useT } from '../i18n/I18n';
import CapIcon from '../components/CapIcon';
import './News.css';
import usePageMeta from '../usePageMeta';
export default function News() {
  const t = useT();
  usePageMeta(t('News'), t("News and updates from Berg+Schmidt India and the global Berg+Schmidt Animal Nutrition team."));
  return (
    <main className="news-page">
      <div className="pg-hero"><div className="pg-hero-inner">
        <h1 className="bs-mark">{t('News & Updates')}</h1>
        <p>{t('The latest from Berg+Schmidt India and the global Animal Nutrition team.')}</p>
      </div></div>
      <section className="news-body">
        <div className="news-inner">
          <div className="news-icon"><CapIcon name="news" size={40}/></div>
          <h2 className="bs-mark bs-mark--center">{t('Coming Soon')}</h2>
          <p>{t('We are just getting started in India. Our news section will be updated with product launches, technical articles, industry events, and field results.')}</p>
          <p>{t('In the meantime, visit the Berg+Schmidt Animal Nutrition global site for the latest news and webinars from our international team.')}</p>
          <div className="news-ctas">
            <a href="https://an.berg-schmidt.com/news/" target="_blank" rel="noreferrer" className="btn-primary">{t('Global News')}</a>
            <Link to="/contact" className="btn-outline">{t('Register for Updates')}</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
