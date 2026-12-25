import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useI18n, Rich } from '../i18n/I18n';
import { PRODUCTS } from '../data/products';
import CapIcon from '../components/CapIcon';
import './Contact.css';
import './ContactForm.css';
import usePageMeta from '../usePageMeta';

// Visible text: never the internal business-division names.
const SEGMENT_LABEL = {
  dairy: 'dairy nutrition products',
  poultry: 'poultry nutrition products',
  'feed-fats': 'feed fats and oils',
};

// FormSubmit (formsubmit.co), as on the GIIAVA sites: it emails each enquiry
// to info@berg-schmidt.co.in. Nothing is sent to the visitor.
const ENDPOINT = 'https://formsubmit.co/ajax/info@berg-schmidt.co.in';
const TYPE_LABEL = {
  enquiry: 'Product enquiry', tds: 'Technical data sheet', pricing: 'Pricing / availability',
  technical: 'Technical support', partnership: 'Distribution / partnership', other: 'Other',
};
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[A-Za-z]{2,}$/;

// Checked here because FormSubmit does not validate fields.
// Indian-script digits (Devanagari, Gurmukhi, Gujarati) -> ASCII, so a number
// typed on a Hindi, Marathi, Punjabi or Gujarati keyboard still validates.
const toAsciiDigits = s => s.replace(/[\u0966-\u096F\u0A66-\u0A6F\u0AE6-\u0AEF]/g,
  c => String((c.charCodeAt(0) & 0xF) - 6));

function check(f) {
  const bad = [];
  if (f.name.trim().length < 2) bad.push('name');
  if (!EMAIL_RE.test(f.email.trim())) bad.push('email');
  const digits = toAsciiDigits(f.phone).replace(/[\s\-().]/g, '').replace(/^\+/, '');
  if (f.phone.trim() && !/^\d{10,15}$/.test(digits)) bad.push('phone');
  if (f.message.replace(/\s+/g, '').length < 10) bad.push('message');
  return bad;
}
const FIELD_ERRORS = {
  name: 'Enter your name.',
  email: 'Enter a valid email address.',
  phone: 'Enter a phone number with 10 to 15 digits, or leave it empty.',
  message: 'Tell us a little more about what you need.',
};
const MESSAGES = {
  activate: 'Our enquiry form is being switched on. Please email us directly for now:',
  retry: 'Something went wrong on our side. Please try again in a few minutes, or email us at',
  network: 'Could not reach our server. Please check your connection and try again, or email us at',
};

// Templates are translated whole; {context} and {topic} are filled in after.
function buildPrefillMessage(t, { segment, city, detail }) {
  const context = city
    ? ' ' + t('(referred via {city})').replace('{city}', `${city}${detail ? ` - ${detail}` : ''}`)
    : '';
  const fill = (tpl, topic = '') => t(tpl).replace('{context}', context).replace('{topic}', topic);
  if (segment === 'hq') {
    return fill('Hello,\n\nI would like to get in touch with the Berg+Schmidt India team{context}. Please let me know the best point of contact.\n\nThank you.');
  }
  if (segment === 'hef' || segment === 'company') {
    return fill('Hello,\n\nI would like to get in touch about Hightech Energy Feeds manufacturing{context}. Please let me know the best point of contact.\n\nThank you.');
  }
  const topic = SEGMENT_LABEL[segment];
  if (!topic) return '';
  return fill("Hello,\n\nI would like to know more about Berg+Schmidt's {topic}{context}. Please share product details, pricing, and availability.\n\nThank you.", t(topic));
}

export default function Contact() {
  const { t, lang } = useI18n();
  usePageMeta(t('Contact'), t("Talk to the Berg+Schmidt India team in Pune about poultry and dairy nutrition for your operation."), { path: '/contact' });
  const [params] = useSearchParams();
  // Older links used the internal name of this segment.
  const segment = params.get('segment') === 'commodity' ? 'feed-fats' : params.get('segment');
  const city = params.get('city') || '';
  const detail = params.get('detail') || '';

  const [form,setForm]=useState({name:'',company:'',email:'',phone:'',product:'',message:'',type:'enquiry',bsi_hp:''});
  const [state,setState]=useState({status:'idle',error:'',fields:[]});
  const resultRef=useRef(null);
  // The form is in the static HTML before the script is ready. Until then it
  // must not accept input or submit: the browser would put the enquiry in the
  // address bar instead of sending it.
  const [ready,setReady]=useState(false);
  useEffect(()=>setReady(true),[]); // eslint-disable-line react-hooks/set-state-in-effect
  // Focus without letting the browser park the element under the sticky header.
  const focusCentre=el=>{ if(!el) return; el.focus({preventScroll:true}); el.scrollIntoView({block:'center',behavior:'smooth'}); };
  useEffect(()=>{ if(state.status==='sent') focusCentre(resultRef.current); },[state.status]);
  useEffect(()=>{ if(state.fields.length) focusCentre(document.getElementById(`ct-${state.fields[0]}`)); },[state.fields]);

  // Pre-fill from query params (segment-level enquiry). Runs once per param change.
  useEffect(() => {
    if (!segment) return;
    setForm((f) => ({
      ...f,
      message: f.message || buildPrefillMessage(t, { segment, city, detail }),
      type: 'enquiry',
    }));
    // After paint, jump to the form so the user lands on the prefilled fields.
    const el = document.getElementById('contact-form');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [segment, city, detail]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleChange=e=>{
    const n=e.target.name;
    setForm(f=>({...f,[n]:e.target.value}));
    // Clear a field's error as soon as the visitor edits it.
    setState(st=>st.fields.includes(n)?{...st,fields:st.fields.filter(x=>x!==n)}:st);
  };
  const handleSubmit=async e=>{
    e.preventDefault();
    if(state.status==='sending') return;
    // Honeypot filled: a bot. Show success, send nothing.
    if(form.bsi_hp) return setState({status:'sent',error:'',fields:[]});
    const fields=check(form);
    if(fields.length) return setState({status:'error',error:'',fields});
    setState({status:'sending',error:'',fields:[]});
    const type=TYPE_LABEL[form.type]||'Enquiry';
    try{
      const r=await fetch(ENDPOINT,{method:'POST',headers:{'content-type':'application/json',accept:'application/json'},
        body:JSON.stringify({
          _subject:`Website enquiry - ${type}${form.company.trim()?` - ${form.company.trim()}`:''}`,
          _template:'table', _captcha:'false', _replyto:form.email.trim(),
          'Name':form.name.trim(), 'Company / Farm':form.company.trim()||'-', 'Email':form.email.trim(),
          'Phone / WhatsApp':toAsciiDigits(form.phone.trim())||'-', 'Product':form.product||'-', 'Enquiry type':type,
          'Message':form.message.trim(), 'Language':lang,
          'Page':`www.berg-schmidt.co.in${lang==='en'?'':'/'+lang}/contact`,
        })});
      const j=await r.json().catch(()=>({}));
      if(r.ok&&(j.success===true||j.success==='true')) return setState({status:'sent',error:'',fields:[]});
      // Before info@ is activated FormSubmit answers 200 with success "false".
      if(/activat/i.test(j.message||'')) return setState({status:'error',error:MESSAGES.activate,fields:[]});
      setState({status:'error',error:MESSAGES.retry,fields:[]});
    }catch{
      setState({status:'error',error:MESSAGES.network,fields:[]});
    }
  };
  const bad=f=>state.fields.includes(f);
  const fp=f=>({id:`ct-${f}`,'aria-invalid':bad(f),'aria-describedby':bad(f)?`ct-${f}-err`:undefined,className:bad(f)?'is-bad':''});
  const ferr=f=>bad(f)&&<span id={`ct-${f}-err`} className="cat-field-err">{t(FIELD_ERRORS[f])}</span>; return (
    <main className="contact-page">
      <div className="pg-hero"><div className="pg-hero-inner">
        <h1 className="bs-mark">{t('Contact Us')}</h1>
        <p>{t('Our team is here to support you - from product selection to technical guidance.')}</p>
      </div></div>
      <div className="ct-inner">
        <div className="ct-info">
          <div className="ct-card">
            <h3>{t('Get in Touch')}</h3>
            <div className="ct-detail"><span><CapIcon name="mail" size={20}/></span><div><strong>{t('Email')}</strong><a href="mailto:info@berg-schmidt.co.in">info@berg-schmidt.co.in</a></div></div>
            <div className="ct-detail"><span><CapIcon name="web" size={20}/></span><div><strong>{t('Website')}</strong><a href="https://www.berg-schmidt.co.in">www.berg-schmidt.co.in</a></div></div>
          </div>
          <div className="ct-card ct-card--green">
            <h3>{t('Technical Support')}</h3>
            <p>{t('Our nutrition specialists can assist with product selection, inclusion rates, formulation support, and field-level technical queries.')}</p>
            <p style={{marginTop:'8px',fontSize:'var(--fs-body)',color:'rgba(255,255,255,.6)'}}>{t('We respond to all enquiries within 1 business day.')}</p>
          </div>
          <div className="ct-card" style={{background:'var(--mint-light)'}}>
            <h3 style={{color:'var(--green-dark)'}}>{t('About Berg+Schmidt India')}</h3>
            <p style={{fontSize:'var(--fs-body)',color:'var(--text-mid)',lineHeight:'1.7'}}>{t('Berg+Schmidt India Pvt. Ltd. has been serving India\'s poultry and dairy industries since 2002, bringing world-class animal nutrition science to Indian producers.')}</p>
          </div>
        </div>
        <div className="ct-form-wrap">
          {state.status==='sent'?(
            <div className="ct-success">
              <div className="ct-success-icon"><CapIcon name="check" size={26}/></div>
              <h2 ref={resultRef} tabIndex={-1}>{t('Thank you for reaching out')}</h2>
              <p><Rich text={t('Your message has reached our team. We will reply to {0} within 1 business day.')} parts={[<strong key="e">{form.email}</strong>]} /></p>
            </div>
          ):(
            <form id="contact-form" inert={!ready} className="ct-form" onSubmit={handleSubmit} noValidate>
              <h2>{t('Send us a message')}</h2>
              <div className="form-row">
                <div className="fg"><label htmlFor="ct-name">{t('Full Name *')}</label><input name="name" type="text" autoComplete="name" required minLength={2} maxLength={100} value={form.name} onChange={handleChange} placeholder={t('Your name')} {...fp('name')}/>{ferr('name')}</div>
                <div className="fg"><label htmlFor="ct-company">{t('Company / Farm')}</label><input id="ct-company" name="company" type="text" autoComplete="organization" maxLength={120} value={form.company} onChange={handleChange} placeholder={t('Organisation name')}/></div>
              </div>
              <div className="form-row">
                <div className="fg"><label htmlFor="ct-email">{t('Email Address *')}</label><input name="email" type="email" autoComplete="email" required maxLength={254} value={form.email} onChange={handleChange} placeholder="you@company.com" {...fp('email')}/>{ferr('email')}</div>
                <div className="fg"><label htmlFor="ct-phone">{t('Phone / WhatsApp')}</label><input name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={30} value={form.phone} onChange={handleChange} placeholder="+91 XXXXX XXXXX" {...fp('phone')}/>{ferr('phone')}</div>
              </div>
              <div className="form-row">
                <div className="fg"><label htmlFor="ct-product">{t('Product of Interest')}</label>
                  <select id="ct-product" name="product" value={form.product} onChange={handleChange}>
                    <option value=""> {t('- Select a product -')} </option>
                    <optgroup label={t('Poultry')}>
                      {PRODUCTS.filter(p=>p.species.includes('poultry')).map(p=><option key={p.id} value={p.name}>{p.name}</option>)}
                    </optgroup>
                    <optgroup label={t('Dairy')}>
                      {PRODUCTS.filter(p=>p.species.includes('dairy')).map(p=><option key={p.id} value={p.name}>{p.name}</option>)}
                    </optgroup>
                    <option value="General">{t('General / Not sure yet')}</option>
                  </select>
                </div>
                <div className="fg"><label htmlFor="ct-type">{t('Enquiry Type')}</label>
                  <select id="ct-type" name="type" value={form.type} onChange={handleChange}>
                    <option value="enquiry">{t('Product Enquiry')}</option>
                    <option value="tds">{t('Request Technical Data Sheet')}</option>
                    <option value="pricing">{t('Pricing / Availability')}</option>
                    <option value="technical">{t('Technical Support')}</option>
                    <option value="partnership">{t('Distribution / Partnership')}</option>
                    <option value="other">{t('Other')}</option>
                  </select>
                </div>
              </div>
              <div className="fg"><label htmlFor="ct-message">{t('Message *')}</label>
                <textarea name="message" rows={5} required maxLength={3000} value={form.message} onChange={handleChange} placeholder={t('Tell us about your operation, species, flock/herd size, and what you are looking to achieve...')} {...fp('message')}/>{ferr('message')}
              </div>
              {/* Honeypot: hidden from people, filled by bots. */}
              <div className="cat-hp" aria-hidden="true">
                <label htmlFor="ct-hp">{t('Leave empty')}</label>
                <input id="ct-hp" name="bsi_hp" type="text" tabIndex={-1} autoComplete="off" value={form.bsi_hp} onChange={handleChange}/>
              </div>
              <div aria-live="polite">
                {state.status==='error'&&state.error&&<p className="cat-error" role="alert">{t(state.error)} <a href="mailto:info@berg-schmidt.co.in">info@berg-schmidt.co.in</a></p>}
              </div>
              <button type="submit" className="btn-submit" disabled={state.status==='sending'}>{state.status==='sending'?t('Sending…'):t('Send Message')}</button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
