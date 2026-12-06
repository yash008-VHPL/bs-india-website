import { Link } from 'react-router-dom';
import IndiaMap from '../components/IndiaMap';
import CapIcon from '../components/CapIcon';
import './Company.css';
import usePageMeta from '../usePageMeta';
import { breadcrumbs } from '../seo';

const CAPS = [
  {icon:'regulatory',title:'Regulatory & Industry Leadership',text:"Decades of engagement with India's animal husbandry regulatory landscape, with sustained relationships across government ministries and national industry bodies - including leadership roles in national feed industry associations."},
  {icon:'chemistry',title:'Chemical & Manufacturing Expertise',text:"Formally trained in chemical technology from premier Indian institutions, with deep knowledge of oleochemistry, emulsifier science, and feed ingredient manufacturing - ensuring product integrity at every stage."},
  {icon:'science',title:'Published Nutritional Science',text:"Our nutrition team includes published researchers in poultry gut health and monogastric biology. Every recommendation is grounded in field-validated science, not sales targets."},
  {icon:'globe',title:'International Market Experience',text:"Exposure to livestock markets across Europe, Southeast Asia, and the Middle East informs how we contextualise global best practice - translating proven solutions into Indian conditions with precision."},
  {icon:'research',title:'Research & Scientific Rigour',text:"A scientifically trained core with backgrounds in catalysis and materials science brings structured analytical thinking to product evaluation and continuous improvement across our portfolio."},
  {icon:'growth',title:'Market Development Depth',text:"Seasoned commercial professionals with on-the-ground experience across India's diverse poultry and dairy geographies - from large integrated operations to smallholder dairy clusters."},
];

/*
 * Our Panel - one consolidated profile of the in-house nutritionists.
 * Senior management rule (2026-11): the experts stay anonymous in public.
 * No names, photos, employers, institutions, years of study, associations,
 * or per-person details. Source: the three experts' questionnaires (2026-11).
 */
const PANEL = {
  stats: [
    { n: '3', l: 'Veterinarians' },
    { n: '75+', l: 'Years of combined experience' },
    { n: '2', l: 'Species: poultry and dairy' },
  ],
  quals: ['B.V.Sc. & A.H. (all three)', "Master's degrees in veterinary science", 'Postgraduate management qualifications'],
  groups: [
    { t: 'Poultry', items: ['Enzymes', 'Pre- and probiotics', 'Vitamin premixes', 'Phospholipids'] },
    { t: 'Dairy', items: ['Mastitis control', 'Hormones and trace minerals in fertility', 'Ruminant digestion'] },
    { t: 'Poultry and dairy', items: ['Lipid metabolism and functionality', 'Organic trace minerals', 'Acidifiers'] },
  ],
  work: ['Broiler feed additive trials', 'Product development and management', 'Regulatory and quality systems', 'Technical articles in Indian and international magazines', 'Technical conference talks'],
  regions: 'All India, with a focus on North India and Maharashtra',
};

export default function Company() {
  usePageMeta('About Us', "Berg+Schmidt India Pvt. Ltd., Pune - a subsidiary of Berg+Schmidt Animal Nutrition, part of the Stern-Wywiol Gruppe. Operating in India since 2002.", { path: '/company', jsonLd: [breadcrumbs([['Home','/'],['About Us','/company']])] });
  return (
    <main className="company-page">
      <div className="pg-hero">
        <div className="pg-hero-inner">
          <h1 className="bs-mark">About Berg+Schmidt India</h1>
          <p>World-class animal nutrition science. Applied for India.</p>
        </div>
      </div>

      <section className="co-sec">
        <div className="co-sec-inner two-col">
          <div className="co-text">
            <h2 className="bs-mark">Present in India Since 2002</h2>
            <p>Established in 2002 with its Head Office in Pune, Berg+Schmidt India Pvt. Ltd. (BSI) is dedicated to delivering high-quality processed oil and fat solutions to the Indian market. The mandate from day one has been to bring the nutritional science of a group with over 75 years of global expertise to India's poultry and dairy sectors - and to make it work for Indian producers.</p>
            <p>Over more than two decades of domestic operations, we have built a team with genuine roots in Indian animal agriculture - people who understand the breeds, the raw materials, the climate challenges, and the economics of Indian livestock production. That accumulated knowledge is what allows us to translate global science into field-level results.</p>
            <p>Today, Berg+Schmidt India serves producers, nutritionists, and feed manufacturers across the country - with a focused presence in poultry and dairy.</p>
            <div className="co-parent">
              <p className="co-parent-label">Part of the group</p>
              <p>
                Berg+Schmidt India Pvt. Ltd. is a subsidiary of{' '}
                <a href="https://an.berg-schmidt.com" target="_blank" rel="noreferrer">Berg+Schmidt Animal Nutrition</a>,
                the animal nutrition business of the Stern-Wywiol Gruppe (SWG) - a
                privately held group of specialist ingredient companies headquartered
                in Hamburg, Germany.
              </p>
            </div>
          </div>
          <div className="co-stats">
            {[
              {num:'2002',label:'Operations commenced'},
              {num:'20+',label:'Years of domestic operations'},
              {num:'75+',label:'Years of global group expertise'},
              {num:'58',label:'Locations across India'},
            ].map(s=><div className="stat-card" key={s.label}><div className="stat-num">{s.num}</div><div className="stat-label">{s.label}</div></div>)}
          </div>
        </div>
      </section>

      <section className="co-sec co-sec--mint">
        <div className="co-sec-inner">
          <div className="map-intro">
            <h2 className="bs-mark">58 Locations Across India</h2>
            <p>Our extensive field presence spans the key livestock regions of India - from large-scale integrated poultry operations in Andhra Pradesh and Telangana to the dairy heartlands of Gujarat, Punjab, and Maharashtra. We also serve smallholder dairy clusters in Uttar Pradesh and Bihar, alongside the thriving commercial poultry sectors of Tamil Nadu and Karnataka and the rest of India.</p>
            <p>This breadth of presence means our technical team understands local raw material profiles, local breed characteristics, and local production challenges - and can provide support that is genuinely relevant to each region's conditions.</p>
            <div className="pres-stats">
              <div className="pstat"><span className="pstat-num">15+</span><span className="pstat-lbl">States covered</span></div>
              <div className="pstat"><span className="pstat-num">58</span><span className="pstat-lbl">Active locations</span></div>
              <div className="pstat"><span className="pstat-num">2</span><span className="pstat-lbl">Species focus areas</span></div>
            </div>
          </div>
          <div className="india-map-center"><IndiaMap/></div>
        </div>
      </section>

      <section className="co-sec">
        <div className="co-sec-inner">
          <h2 className="bs-mark">Think Global, Act Local.</h2>
          <div className="gl-grid">
            <div className="gl-card gl-card--g">
              <div className="gl-head"><span className="gl-ico"><CapIcon name="globe" size={28}/></span><h3>Global Expertise</h3></div>
              <p>Berg+Schmidt's group has over 75 years of experience in animal nutrition - developing and refining lipid nutrition science, phospholipid technology, and rumen-protected supplement systems used by producers across Europe, Asia, the Americas, and the Middle East.</p>
              <ul className="gl-list">
                <li>75+ years of global R&D in animal lipid nutrition</li>
                <li>Products validated in diverse global production systems</li>
                <li>Access to international nutritional research and field data</li>
                <li>Continuous product development pipeline from the global group</li>
              </ul>
            </div>
            <div className="gl-card gl-card--l">
              <div className="gl-head"><span className="gl-ico"><CapIcon name="india" size={28}/></span><h3>Local Knowledge</h3></div>
              <p>Over two decades of domestic operations have given us a depth of India-specific knowledge that cannot be imported. We understand the unique challenges of Indian dairy and poultry production - and we apply that understanding every day.</p>
              <ul className="gl-list">
                <li>Indian breed genetics - crossbred and indigenous dairy; commercial broiler and layer</li>
                <li>Tropical heat and humidity effects on fat digestibility and performance</li>
                <li>Indian raw material variability and its nutritional implications</li>
                <li>Field-calibrated inclusion rates and formulation strategies</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="co-sec co-sec--dark">
        <div className="co-sec-inner">
          <h2 className="bs-mark-green" style={{color:"#fff"}}>Our Team</h2>
          <p className="co-team-intro">A leadership team combining international exposure with deep, practical knowledge of Indian livestock production.</p>
          <div className="pillars-grid">
            {CAPS.map(c=><div className="pillar-card" key={c.title}>
              <div className="pillar-ico"><CapIcon name={c.icon} size={30}/></div>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
            </div>)}
          </div>
        </div>
      </section>

      <section className="co-sec co-panel" aria-labelledby="our-panel">
        <div className="co-sec-inner">
          <h2 id="our-panel" className="bs-mark">Our Panel</h2>
          <p className="co-panel-intro">Veterinary and animal nutrition specialists on the Berg+Schmidt India team.</p>
          <div className="panel-stats">
            {PANEL.stats.map(x=><div className="panel-stat" key={x.l}><span>{x.n}</span><p>{x.l}</p></div>)}
          </div>
          <div className="panel-box">
            <div className="panel-col">
              <p className="panel-label">Qualifications</p>
              <ul className="panel-quals">{PANEL.quals.map(q=><li key={q}>{q}</li>)}</ul>
              <p className="panel-label">Field and technical work</p>
              <ul className="panel-quals">{PANEL.work.map(q=><li key={q}>{q}</li>)}</ul>
            </div>
            <div className="panel-col">
              <p className="panel-label">Expertise</p>
              {PANEL.groups.map(g=>(
                <div className="panel-group" key={g.t}>
                  <span className="stag">{g.t}</span>
                  <ul className="panel-focus">{g.items.map(f=><li key={f}>{f}</li>)}</ul>
                </div>
              ))}
              <p className="panel-label">Field coverage</p>
              <p>{PANEL.regions}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="co-cta">
        <div className="co-cta-inner">
          <h2 className="bs-mark bs-mark--center">Talk to Our Team</h2>
          <p>Whether you are a producer, nutritionist, or feed manufacturer - we are ready to help.</p>
          <Link to="/contact" className="btn-primary">Get In Touch</Link>
        </div>
      </section>
    </main>
  );
}
