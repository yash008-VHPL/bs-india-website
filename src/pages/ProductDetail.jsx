import { useParams } from 'react-router-dom';
import { Link, useT } from '../i18n/I18n';
import { PRODUCTS, SPECIES } from '../data/products';
import './ProductDetail.css';
import usePageMeta from '../usePageMeta';
import NotFound from '../components/NotFound';
import { breadcrumbs } from '../seo';
import NEWS from '../generated/news-index.json';
export default function ProductDetail() {
  const t=useT();
  const {id}=useParams();
  const p=PRODUCTS.find(x=>x.id===id);
  // Unknown ids render the real 404 page (the server answers 404 for them
  // too), instead of silently redirecting. Products still awaiting their
  // technical copy are kept out of search until it exists.
  const pending = !!p && p.benefits.length === 0 && p.applications.length === 0;
  usePageMeta(p?p.name:null, p?`${p.name} - ${t(p.subtitle)}. ${t(p.tagline)}`:null,
    p ? { path:`/products/${p.id}`, noindex: pending,
          jsonLd:[breadcrumbs([['Home','/'],['Products','/products'],[p.name,`/products/${p.id}`]])] } : {});
  if(!p) return <NotFound/>;
  const related=NEWS.posts.filter(x=>x.products.includes(p.id)).slice(0,3);
  const others=PRODUCTS.filter(x=>x.id!==id);
  return (
    <main className="pd-page">
      <div className="pd-bread"><div className="pd-bread-inner">
        <Link to="/">{t('Home')}</Link><span>›</span><Link to="/products">{t('Products')}</Link><span>›</span><span>{p.name}</span>
      </div></div>
      <div className="pd-inner">
        <div className="pd-main">
          <div className="pd-meta">
            {p.species.map(s=><span key={s} className="stag">{SPECIES.find(x=>x.id===s)?.label && t(SPECIES.find(x=>x.id===s).label)}</span>)}
            <span className="pd-type-badge">{t(p.type)}</span>
          </div>
          {/* Where a product has its own stylized logo, that logo IS the
              heading - it is the product's registered identity and it is what
              customers recognise. It sits inside the H1 with the product name
              as its alt text, so the name is still real, indexable text for
              search. Products with no logo fall back to the name set in type,
              with the red mark. */}
          <h1>
            {p.logo
              ? <img src={p.logo} alt={p.name} className="pd-product-logo" />
              : <><span className="sol-plus" aria-hidden="true" />{p.name}</>}
          </h1>
          <p className="pd-sub">{t(p.subtitle)}</p>
          <p className="pd-tgl">{t(p.tagline)}</p>
          <div className="pd-body">
            <h2>{t('Overview')}</h2><p>{t(p.description)}</p>
            {p.benefits.length > 0 && <>
              <h2>{t('Key Benefits')}</h2>
              <ul className="ben-list">{p.benefits.map((b,i)=><li key={i}><span className="ben-dot"/>{t(b)}</li>)}</ul>
            </>}
            <div className="pd-grid">
              {/* A heading with nothing under it reads as a broken page, so
                  each section only appears when it has content. */}
              {p.applications.length > 0 && <div>
                <h2>{t('Applications & Dosage')}</h2>
                <ul className="app-list">{p.applications.map((a,i)=><li key={i}>{t(a)}</li>)}</ul>
                {p.dosageNote && <p className="pd-dose-note">{t(p.dosageNote)}</p>}
              </div>}
              {p.packaging && <div><h2>{t('Packaging')}</h2><p className="pd-pack">{t(p.packaging)}</p></div>}
            </div>
            <div className="pd-cta">
              <Link to="/contact" className="btn-primary">{t('Request Technical Data Sheet')}</Link>
              <Link to="/contact" className="btn-outline">{t('Enquire About This Product')}</Link>
            </div>
          </div>
        </div>
        <aside className="pd-sidebar">
          <div className="pd-sb-card">
            <h3>{t('Other Products')}</h3>
            {others.map(x=>(
              <Link to={`/products/${x.id}`} key={x.id} className="pd-sp-link">
                <span className="sol-bullet" aria-hidden="true" />
                <div><span className="pd-sp-name">{x.name}</span><span className="pd-sp-sub">{t(x.subtitle)}</span></div>
              </Link>
            ))}
          </div>
          {related.length>0 && <div className="pd-sb-card">
            <h3>From Our Technical Team</h3>
            {related.map(x=>(
              <Link to={`/news/${x.slug}`} key={x.slug} className="pd-sp-link">
                <span className="sol-bullet" aria-hidden="true" />
                <div><span className="pd-sp-name">{x.title}</span><span className="pd-sp-sub">{x.date}</span></div>
              </Link>
            ))}
          </div>}
          <div className="pd-sb-card pd-sb-dark">
            <h3>{t('Need Help?')}</h3>
            <p>{t('Our technical team can help you choose the right product for your operation.')}</p>
            <Link to="/contact" className="btn-primary" style={{marginTop:'12px',display:'inline-block'}}>{t('Contact Us')}</Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
