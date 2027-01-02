/* NOVARISE-DZ — public multilingual dynamic portfolio (JSX source) */
(function () {
  'use strict';
  const { useState, useEffect, useMemo, useRef } = React;
  const { motion, AnimatePresence } = window.Motion;
  const NV = window.NV;
  const UI = window.NVUI;
  const { Icon, BrandMark, FixedBackdrop, Reveal, LangSwitch, applyDocumentLang, useStore, GradientHeading, CountUp } = UI;

  function Site() {
    const [data, setData] = useStore();
    const [lang, setLang] = useState(() => localStorage.getItem('novarise-lang') || 'en');
    const [menuOpen, setMenuOpen] = useState(false);
    const [filter, setFilter] = useState('all');
    const [reviewIdx, setReviewIdx] = useState(0);
    const [perView, setPerView] = useState(3);
    const [scrolled, setScrolled] = useState(false);
    const [progress, setProgress] = useState(0);
    const [form, setForm] = useState({ name: '', email: '', service: '', country: 'DZ', budget: '', details: '' });
    const [errors, setErrors] = useState({});
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);
    const [reviewForm, setReviewForm] = useState({ name: '', role: '', rating: 5, comment: '', website: '' });
    const lastReviewAt = useRef(0);
    const [reviewErrors, setReviewErrors] = useState({});
    const [reviewSending, setReviewSending] = useState(false);
    const [reviewSent, setReviewSent] = useState(false);
    const [reviewOpen, setReviewOpen] = useState(false);
    const [lightbox, setLightbox] = useState(null);
    const [audioPlaying, setAudioPlaying] = useState(false);
    const [audioMuted, setAudioMuted] = useState(false);
    const [audioVolume, setAudioVolume] = useState(0.35);
    const [audioReady, setAudioReady] = useState(false);
    const audioRef = useRef(null);
    const lastSubmit = useRef(0);
    const lastReviewSubmit = useRef(0);

    const t = NV.I18N[lang] || NV.I18N.en;
    const L = v => NV.tr(v, lang);

    useEffect(() => { applyDocumentLang(lang); localStorage.setItem('novarise-lang', lang); }, [lang]);
    useEffect(() => { const el = audioRef.current; if (!el) return; const onEnded = () => setAudioPlaying(false); const onPause = () => { if (el.ended) setAudioPlaying(false); }; el.addEventListener('ended', onEnded); el.addEventListener('pause', onPause); return () => { el.removeEventListener('ended', onEnded); el.removeEventListener('pause', onPause); }; }, []);
    useEffect(() => { document.title = 'NOVARISE-DZ — Rise Beyond Code | ' + t.hero.badge; }, [t]);

    useEffect(() => {
      const onScroll = () => {
        setScrolled(window.scrollY > 24);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? (window.scrollY / max) * 100 : 0);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
      return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
      const calc = () => setPerView(window.innerWidth < 640 ? 1 : window.innerWidth < 1024 ? 2 : 3);
      calc();
      window.addEventListener('resize', calc);
      return () => window.removeEventListener('resize', calc);
    }, []);

    const services = useMemo(() => data.services.filter(s => s.status !== 'disabled' && s.status !== 'draft' && s.kind !== 'b2b'), [data.services]);
    const b2bServices = useMemo(() => data.services.filter(s => s.kind === 'b2b' && s.status !== 'disabled' && s.status !== 'draft'), [data.services]);
    const projects = useMemo(() => {
      const list = (data.projects || []).slice().sort((a,b) => (a.order||0)-(b.order||0));
      return filter === 'all' ? list : list.filter(p => p.category === filter);
    }, [data.projects, filter]);
    const reviews = useMemo(() => (data.testimonials || []).filter(r => (r.status || 'approved') === 'approved').sort((a,b)=> Number(!!b.featured) - Number(!!a.featured)), [data.testimonials]);
    const contact = (data.settings && data.settings.contact) || { email: 'charafemed13@gmail.com', phone: '+213 6 65 63 82 90', whatsapp: 'https://wa.me/213665638290', location: {en:'Based in Algeria',fr:'Bas? en Alg?rie',ar:'????? ?? ???????'}, responseTime: {en:'We reply within 30 minutes max.',fr:'R?ponse en 30 minutes maximum (une demi-heure).',ar:'??? ???? 30 ????? ??? ????.'}, socials: {} };
    const audioCfg = (data.settings && data.settings.audio) || { url: 'assets/audio/track.mp3', enabled: true };
    const pricingNote = (data.settings && data.settings.pricingNote) || NV.defaultPricingNote();
    const audioSrc = useMemo(() => {
      const u = (audioCfg.url || '').trim();
      if (!u) return NV.asset('audio/track.mp3');
      if (/^(https?:|data:|blob:)/i.test(u)) return u;
      return NV.asset(u.replace(/^\/+/, '').replace(/^assets\//, ''));
    }, [audioCfg.url]);

    const toggleAudio = async () => {
      const el = audioRef.current;
      if (!el) return;
      if (audioPlaying) { el.pause(); setAudioPlaying(false); return; }
      try {
        el.volume = audioMuted ? 0 : audioVolume;
        await el.play();
        setAudioPlaying(true);
        setAudioReady(true);
      } catch (e) {
        setAudioPlaying(false);
      }
    };
    const toggleMute = () => {
      const el = audioRef.current;
      const next = !audioMuted;
      setAudioMuted(next);
      if (el) el.volume = next ? 0 : audioVolume;
    };
    const onVolume = (v) => {
      const val = Math.max(0, Math.min(1, Number(v)));
      setAudioVolume(val);
      if (val > 0 && audioMuted) setAudioMuted(false);
      const el = audioRef.current;
      if (el) { el.volume = (audioMuted && val === audioVolume) ? 0 : val; el.muted = false; }
    };
    useEffect(() => { const el = audioRef.current; if (el) { el.volume = audioMuted ? 0 : audioVolume; } }, [audioVolume, audioMuted, audioSrc]);
    const maxReview = Math.max(0, reviews.length - perView);
    const safeReviewIdx = Math.min(reviewIdx, maxReview);

    const nav = [
      ['#home', t.nav.home], ['#services', t.nav.services], ['#work', t.nav.work],
      ['#reviews', t.nav.reviews], ['#contact', t.nav.contact]
    ];

    const submit = e => {
      if (e) e.preventDefault();
      if (Date.now() - lastSubmit.current < 250) return;
      lastSubmit.current = Date.now();
      const err = {};
      if (form.name.trim().length < 2) err.name = t.contact.errors.name;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) err.email = t.contact.errors.email;
      if (!form.budget) err.budget = t.contact.errors.budget;
      if (form.details.trim().length < 10) err.details = t.contact.errors.details;
      setErrors(err);
      if (Object.keys(err).length) return;
      setSending(true);
      setTimeout(() => {
        const serviceOptions = NV.defaultServiceOptions();
        const countryOptions = NV.defaultCountries();
        const serviceLabel = (serviceOptions.find(o => o.value === form.service)?.label || {})[lang] || form.service;
        const countryLabel = (countryOptions.find(o => o.value === form.country)?.label || {})[lang] || form.country;
        const lead = { ...form, serviceLabel, countryLabel, id: 'lead-' + Date.now(), createdAt: new Date().toISOString() };
        setData({ ...data, leads: [lead, ...(data.leads || [])] });
        setSending(false);
        setSent(true);
        setForm({ name: '', email: '', service: '', country: 'DZ', budget: '', details: '' });
      }, 550);
    };

    useEffect(() => {
      if (!lightbox) return;
      const onKey = e => { if (e.key === 'Escape') setLightbox(null); };
      document.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
      return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
    }, [lightbox]);

        const serviceOptions = NV.defaultServiceOptions();
    const countryOptions = NV.defaultCountries();
    const waNumber = String((contact.whatsapp || contact.phone || '')).replace(/[^0-9]/g, '');
    const waMsg = encodeURIComponent(`Hi NOVARISE-DZ, my name is ${form.name || '?'}. Service: ${(serviceOptions.find(o=>o.value===form.service)?.label||{})[lang] || form.service || '?'}. Country: ${(countryOptions.find(o=>o.value===form.country)?.label||{})[lang] || form.country || '?'}. I would like to book a free 15-minute consultation.`);
    const waHref = waNumber ? `https://wa.me/${waNumber}?text=${waMsg}` : (contact.whatsapp || '#');
    const callHref = `tel:${String(contact.phone || '').replace(/[^+0-9]/g, '')}`;
    const bookCall = () => { window.location.href = waHref; };

    const submitReview = e => {
      if (e) e.preventDefault();
      if (reviewForm.website) return; // honeypot: silently ignore bots
      if (Date.now() - lastReviewSubmit.current < 250) return;
      if (Date.now() - lastReviewAt.current < 30000) {
        setReviewErrors({ comment: (t.reviews && t.reviews.errCooldown) || 'Please wait before submitting another review.' });
        return;
      }
      lastReviewSubmit.current = Date.now();
      const err = {};
      if (reviewForm.name.trim().length < 2) err.name = t.reviews.errName;
      if (reviewForm.comment.trim().length < 10) err.comment = t.reviews.errComment;
      if (!(Number(reviewForm.rating) >= 1 && Number(reviewForm.rating) <= 5)) err.rating = t.reviews.errRating;
      setReviewErrors(err);
      if (Object.keys(err).length) return;
      setReviewSending(true);
      setTimeout(() => {
        const name = reviewForm.name.trim();
        const item = {
          id: 'tst-' + Date.now(), name,
          company: '',
          initials: name.split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase() || 'NV',
          color: '#7B5CFF', rating: Number(reviewForm.rating),
          role: { en: reviewForm.role.trim(), fr: reviewForm.role.trim(), ar: reviewForm.role.trim() },
          quote: { en: reviewForm.comment.trim(), fr: reviewForm.comment.trim(), ar: reviewForm.comment.trim() },
          status: 'pending', featured: false, source: 'visitor', createdAt: new Date().toISOString()
        };
        setData({ ...data, testimonials: [item, ...(data.testimonials || [])] });
        setReviewSending(false);
        setReviewSent(true);
        lastReviewAt.current = Date.now();
        setReviewForm({ name: '', role: '', rating: 5, comment: '', website: '' });
      }, 450);
    };

    return (
      <div className="nv-site min-h-screen relative">
        <FixedBackdrop />
        <div className="scroll-progress" style={{ width: progress + '%' }} aria-hidden="true" />

        {/* ============ STICKY HEADER ============ */}
        <header className={`nv-header ${scrolled ? 'is-scrolled' : ''}`}>
          <div className="container flex items-center justify-between gap-4 h-full">
            <a href="#home" className="brand gap-2.5 shrink-0" aria-label="NOVARISE DZ home">
              <BrandMark />
              <span className="brand-text">NOVARISE DZ</span>
            </a>

            <nav className="desktop-nav" aria-label="Primary">
              {nav.map(([href, label]) => <a key={href} href={href} className="nav-link">{label}</a>)}
            </nav>

            <div className="header-actions">
              <LangSwitch lang={lang} onChange={setLang} compact />
              <span className="status-pill hidden xl:inline-flex"><span className="status-dot" />{t.nav.status}</span>
              <a href="#contact" className="btn btn--glow btn--sm hidden sm:inline-flex">{t.nav.cta} <Icon name="ArrowUpRight" size={15} className="flip-rtl" /></a>
              <button type="button" className={`nav-toggle ${menuOpen ? 'is-open' : ''}`}
                aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}
                onClick={() => setMenuOpen(!menuOpen)}>
                <span /><span /><span />
              </button>
            </div>
          </div>

          <AnimatePresence>
            {menuOpen && (
              <motion.div className="mobile-menu" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
                <nav className="container flex flex-col py-4">
                  {nav.map(([href, label]) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}
                  <a href="#contact" className="mobile-cta" onClick={() => setMenuOpen(false)}>{t.nav.cta} ↗</a>
                </nav>
                <p className="container pb-4 status-mobile"><span className="status-dot" /> {t.nav.status}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <main id="main">
          {/* ============ HERO OVER FIXED BACKDROP ============ */}
          <section id="home" className="hero-fixed">
            <div className="hero-vignette" aria-hidden="true" />
            <div className="container relative z-10">
              <motion.div className="hero-inner"
                initial={{ opacity: 0, y: 42 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}>
                <div className="hero-badge">
                  <span className="hero-badge-spark">✨</span>
                  <span>{t.hero.badge}</span>
                </div>

                <h1 className="hero-title">
                  <GradientHeading before={t.hero.before} accent={t.hero.accent} after={t.hero.after} />
                </h1>

                <p className="hero-subtitle">{t.hero.sub}</p>

                <div className="hero-ctas">
                  <a href="#contact" className="btn btn--primary">
                    <span>{t.hero.primary}</span>
                    <Icon name="ArrowRight" size={18} className="flip-rtl" />
                  </a>
                  <a href="#work" className="btn btn--glass">
                    <Icon name="LayoutGrid" size={18} />
                    <span>{t.hero.secondary}</span>
                  </a>
                </div>

                <div className="hero-trust">
                  <span className="trust-stars" aria-label="5 out of 5">★★★★★</span>
                  <strong>{t.hero.trustRating}</strong>
                  <span className="trust-sep">|</span>
                  <span>{t.hero.trustStartups}</span>
                </div>
              </motion.div>
            </div>

            <motion.a href="#services" className="hero-scroll" aria-label={t.hero.scroll}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
              <span>{t.hero.scroll}</span><span className="scroll-line" />
            </motion.a>
          </section>

          {/* ============ FLOATING METRICS ============ */}
          <section className="section-metrics">
            <div className="container">
              <Reveal className="metrics-grid">
                {[
                  { value: 50, suffix: '+', label: t.metrics.projects, icon: 'Rocket', color: 'purple' },
                  { value: 99.8, decimals: 1, suffix: '%', label: t.metrics.speed, icon: 'Zap', color: 'cyan' },
                  { value: 100, suffix: '%', label: t.metrics.tailored, icon: 'Sparkles', color: 'amber' },
                  { value: 4, suffix: 'x', label: t.metrics.conversion, icon: 'TrendingUp', color: 'green' }
                ].map((m, i) => (
                  <div className={`metric-card metric-card--${m.color}`} key={i}>
                    <span className="metric-icon"><Icon name={m.icon} size={20} /></span>
                    <div className="metric-value"><CountUp value={m.value} decimals={m.decimals || 0} suffix={m.suffix} /></div>
                    <div className="metric-label">{m.label}</div>
                  </div>
                ))}
              </Reveal>
            </div>
          </section>

          {/* ============ SERVICES (DYNAMIC) ============ */}
          <section id="services" className="section pb-24 sm:pb-28">
            <div className="container">
              <Reveal className="section-head">
                <span className="eyebrow"><span className="eyebrow-line" />{t.services.eyebrow}</span>
                <h2 className="section-title"><GradientHeading before={t.services.title} accent={t.services.accent} /></h2>
                <p className="section-desc">{t.services.desc}</p>
              </Reveal>
              <div className="services-grid services-grid--six gap-4">
                {services.map((s, i) => (
                  <Reveal key={s.id} delay={i * 0.07} className="h-full">
                    <article className="service-card h-full bg-[#0B0E1A]/85 backdrop-blur-md">
                      <span className="service-num">0{i + 1}</span>
                      <div className={`service-icon service-icon--${['purple', 'cyan', 'amber', 'green', 'purple', 'cyan'][i % 6]}`}>
                        <Icon name={s.icon || 'Code2'} size={26} />
                      </div>
                      <h3>{L(s.title)}</h3>
                      <p className="line-clamp-2">{L(s.description)}</p>
                      {(s.tags || []).length > 0 && (
                        <div className="tag-row">{s.tags.map((tag, j) => <span key={j}>{tag}</span>)}</div>
                      )}
                      <a href="#contact" className="learn-link">{t.services.learn} <Icon name="ArrowRight" size={16} className="flip-rtl" /></a>
                    </article>
                  </Reveal>
                ))}
              </div>

              {b2bServices.length > 0 && (
                <div className="b2b-block">
                  <Reveal className="section-head section-head--b2b">
                    <span className="eyebrow"><span className="eyebrow-line" />{t.services.b2bEyebrow}</span>
                    <h3 className="b2b-title"><GradientHeading before={t.services.b2bTitle} accent={t.services.b2bAccent} /></h3>
                    <p className="section-desc">{t.services.b2bDesc}</p>
                  </Reveal>
                  <div className="b2b-grid">
                    {b2bServices.map((s, i) => (
                      <Reveal key={s.id} delay={i * 0.08}>
                        <article className="service-card service-card--b2b">
                          <div className="b2b-card-top">
                            <div className="service-icon service-icon--amber">
                              <Icon name={s.icon || 'BarChart3'} size={26} />
                            </div>
                            <span className="b2b-badge">{t.services.b2bEyebrow}</span>
                          </div>
                          <h3>{L(s.title)}</h3>
                          <p>{L(s.description)}</p>
                          {(s.tags || []).length > 0 && (
                            <div className="tag-row">{s.tags.map((tag, j) => <span key={j}>{tag}</span>)}</div>
                          )}
                          <a href="#contact" className="learn-link">{t.services.learn} <Icon name="ArrowRight" size={16} className="flip-rtl" /></a>
                        </article>
                      </Reveal>
                    ))}
                    <div className="b2b-aside">
                      <div className="b2b-preview" aria-hidden="true">
                        <div className="b2b-preview-head">
                          <span className="b2b-preview-title">{t.services.b2bPreview}</span>
                          <span className="b2b-preview-live"><span className="status-dot" />LIVE</span>
                        </div>
                        <div className="b2b-kpis">
                          <div className="b2b-kpi-row"><span className="b2b-kpi-bar b2b-kpi-bar--purple" style={{ width: '82%' }} /><strong>+38%</strong></div>
                          <div className="b2b-kpi-row"><span className="b2b-kpi-bar b2b-kpi-bar--cyan" style={{ width: '94%' }} /><strong>99.4%</strong></div>
                          <div className="b2b-kpi-row"><span className="b2b-kpi-bar b2b-kpi-bar--amber" style={{ width: '68%' }} /><strong>4.2x</strong></div>
                        </div>
                      </div>
                      <div className="b2b-actions">
                        <a href="#contact" className="btn btn--glow btn--sm">{t.services.b2bDemo} <Icon name="ArrowUpRight" size={15} className="flip-rtl" /></a>
                        <a href="#contact" className="learn-link">{t.services.learn} <Icon name="ArrowRight" size={16} className="flip-rtl" /></a>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <Reveal className="pricing-note">
                <span className="pricing-note-icon"><Icon name="Info" size={18} /></span>
                <div>
                  <strong>{t.pricing.label}</strong>
                  <p>{L(pricingNote)}</p>
                </div>
              </Reveal>
            </div>
          </section>

          {/* ============ PORTFOLIO (DYNAMIC + FILTER) ============ */}
          <section id="work" className="section pb-24 sm:pb-28">
            <div className="container">
              <Reveal className="section-head section-head--split">
                <div>
                  <span className="eyebrow"><span className="eyebrow-line" />{t.work.eyebrow}</span>
                  <h2 className="section-title"><GradientHeading before={t.work.title} accent={t.work.accent} /></h2>
                  <p className="section-desc">{t.work.desc}</p>
                </div>
                <div className="filters" role="group" aria-label="Portfolio categories">
                  {Object.entries(t.work.filters).map(([key, label]) => (
                    <button key={key} type="button" className={`filter-btn ${filter === key ? 'is-active' : ''}`}
                      aria-pressed={filter === key} onClick={() => setFilter(key)}>{label}</button>
                  ))}
                </div>
              </Reveal>

              {filter === 'graphic-design' && (
                <Reveal className="graphic-banner">
                  <div className="graphic-banner-icon"><Icon name="Palette" size={28} /></div>
                  <div>
                    <h3>{t.work.filters['graphic-design']}</h3>
                    <p>{t.work.desc}</p>
                  </div>
                  <div className="graphic-banner-tags">
                    {Object.values(t.work.subTypes).map(lbl => <span key={lbl}>{lbl}</span>)}
                  </div>
                </Reveal>
              )}

              {projects.length === 0 ? (
                <p className="empty-state">{t.work.empty}</p>
              ) : (
                <motion.div layout className={`work-grid ${filter === 'graphic-design' ? 'work-grid--graphic' : ''}`}>
                  <AnimatePresence mode="popLayout">
                    {projects.map((p, i) => {
                      const imgSrc = /^(https?:|data:)/.test(p.image || '') ? p.image : NV.asset(p.image || 'img/work-fintrail.svg');
                      const isGraphic = p.category === 'graphic-design';
                      const sub = p.subType || 'logo';
                      const ratioClass = isGraphic ? `graphic-ratio--${sub}` : '';
                      return (
                        <motion.article layout key={p.id} className={`work-card ${isGraphic ? 'work-card--graphic' : ''}`}
                          initial={{ opacity: 0, y: 24, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                          transition={{ duration: 0.4, delay: Math.min(i * 0.05, 0.25) }}>
                          <div className={`work-cover ${isGraphic ? 'work-cover--graphic ' + ratioClass : ''}`}
                            onClick={() => isGraphic && setLightbox({ src: imgSrc, title: L(p.title), desc: L(p.description), subType: t.work.subTypes[sub] || sub, deliverables: p.deliverables || [] })}
                            style={isGraphic ? { cursor: 'zoom-in' } : undefined}>
                            <img src={imgSrc} alt={L(p.title)} loading="lazy" />
                            <span className="work-result"><Icon name="TrendingUp" size={13} /> {L(p.result)}</span>
                            {isGraphic && (
                              <>
                                <span className="graphic-sub-badge">{t.work.subTypes[sub] || sub}</span>
                                <button type="button" className="graphic-zoom" aria-label={t.work.zoom}
                                  onClick={e => { e.stopPropagation(); setLightbox({ src: imgSrc, title: L(p.title), desc: L(p.description), subType: t.work.subTypes[sub] || sub, deliverables: p.deliverables || [] }); }}>
                                  <Icon name="Maximize2" size={16} />
                                </button>
                              </>
                            )}
                          </div>
                          <div className="work-body">
                            <div className="work-meta">
                              <span className="work-category">{t.work.filters[p.category] || p.category}</span>
                              {(p.tags || []).map((tag, j) => <span className="work-tag" key={j}>{tag}</span>)}
                            </div>
                            <h3>{L(p.title)}</h3>
                            <p>{L(p.description)}</p>
                            {isGraphic && Array.isArray(p.deliverables) && p.deliverables.length > 0 && (
                              <div className="deliverable-row">
                                <small>{t.work.deliverables}:</small>
                                {p.deliverables.map((d, k) => <span key={k}>{d}</span>)}
                              </div>
                            )}
                            <div className="work-actions">
                              {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn--glass btn--xs">{t.work.live} <Icon name="ExternalLink" size={14} className="flip-rtl" /></a>}
                              {p.caseUrl && <a href={p.caseUrl} target="_blank" rel="noopener noreferrer" className="learn-link">{t.work.caseStudy} <Icon name="ArrowRight" size={15} className="flip-rtl" /></a>}
                            </div>
                          </div>
                        </motion.article>
                      );
                    })}
                  </AnimatePresence>
                </motion.div>
              )}
            </div>
          </section>

          {/* ============ REVIEWS (DYNAMIC) ============ */}
          <section id="reviews" className="section pb-24 sm:pb-28">
            <div className="container">
              <Reveal className="section-head section-head--split">
                <div>
                  <span className="eyebrow"><span className="eyebrow-line" />{t.reviews.eyebrow}</span>
                  <h2 className="section-title"><GradientHeading before={t.reviews.title} accent={t.reviews.accent} /></h2>
                </div>
                {reviews.length > perView && (
                  <div className="slider-controls">
                    <button type="button" className="slider-btn" aria-label={t.reviews.prev}
                      onClick={() => setReviewIdx(safeReviewIdx <= 0 ? maxReview : safeReviewIdx - 1)}>
                      <Icon name="ArrowLeft" size={18} className="flip-rtl" />
                    </button>
                    <button type="button" className="slider-btn" aria-label={t.reviews.next}
                      onClick={() => setReviewIdx(safeReviewIdx >= maxReview ? 0 : safeReviewIdx + 1)}>
                      <Icon name="ArrowRight" size={18} className="flip-rtl" />
                    </button>
                  </div>
                )}
              </Reveal>

              {reviews.length === 0 ? <p className="empty-state">{t.reviews.empty}</p> : (
                <div className="reviews-viewport">
                  <motion.div className="reviews-track"
                    animate={{ x: `calc(-${safeReviewIdx} * (100% / ${perView}))` }}
                    transition={{ type: 'spring', stiffness: 260, damping: 30 }}>
                    {reviews.map(r => (
                      <article className="review-card" key={r.id}>
                        <span className="quote-mark" aria-hidden="true">&ldquo;</span>
                        <div className="review-stars" aria-label={`${r.rating} / 5`}>
                          {'★'.repeat(Math.max(1, Math.min(5, Number(r.rating) || 5)))}
                        </div>
                        <blockquote>{L(r.quote)}</blockquote>
                        <div className="review-author">
                          <span className="avatar" style={{ background: `linear-gradient(135deg, ${r.color || '#7B5CFF'}, #38BDF8)` }}>{r.initials || r.name.slice(0, 2)}</span>
                          <div>
                            <strong>{r.name}</strong>
                            <small>{L(r.role)}{L(r.role) && r.company ? " · " : ""}{r.company}</small>
                          </div>
                        </div>
                      </article>
                    ))}
                  </motion.div>
                </div>
              )}
              {reviews.length > perView && (
                <div className="slider-dots">
                  {Array.from({ length: maxReview + 1 }, (_, i) => (
                    <button key={i} type="button" className={`slider-dot ${safeReviewIdx === i ? 'is-active' : ''}`}
                      aria-label={`${i + 1}`} onClick={() => setReviewIdx(i)} />
                  ))}
                </div>
              )}
              <div className="review-cta-bar">
                <button type="button" className="btn btn--glass" onClick={() => { setReviewOpen(!reviewOpen); setReviewSent(false); }}>
                  <Icon name="MessageSquarePlus" size={18} />
                  <span>{t.reviews.add}</span>
                </button>
              </div>
              <AnimatePresence>
                {reviewOpen && (
                  <motion.div className="review-form-wrap" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}>
                    <form className="review-form glass-panel" onSubmit={submitReview} noValidate>
                      <h3>{t.reviews.formTitle}</h3>
                      <p className="review-form-desc">{t.reviews.formDesc}</p>
                      <div className="form-row">
                        <div className={`field ${reviewErrors.name ? 'has-error' : ''}`}>
                          <label>{t.reviews.name}</label>
                          <input value={reviewForm.name} onChange={e => setReviewForm({ ...reviewForm, name: e.target.value })} placeholder={t.reviews.name} />
                          {reviewErrors.name && <span className="field-error">{reviewErrors.name}</span>}
                        </div>
                        <div className="field">
                          <label>{t.reviews.role}</label>
                          <input value={reviewForm.role} onChange={e => setReviewForm({ ...reviewForm, role: e.target.value })} placeholder={t.reviews.role} />
                        </div>
                      </div>
                      <div className="field">
                        <label>{t.reviews.rating}</label>
                        <div className="star-picker" role="radiogroup" aria-label={t.reviews.rating}>
                          {[1,2,3,4,5].map(n => (
                            <button key={n} type="button" className={`star-pick ${Number(reviewForm.rating) >= n ? 'is-active' : ''}`}
                              aria-checked={Number(reviewForm.rating) === n} role="radio"
                              onClick={() => setReviewForm({ ...reviewForm, rating: n })}>&#9733;</button>
                          ))}
                          <span className="star-pick-value">{reviewForm.rating}/5</span>
                        </div>
                        {reviewErrors.rating && <span className="field-error">{reviewErrors.rating}</span>}
                      </div>
                      <div className="hp-field" aria-hidden="true">
                        <label>Website</label>
                        <input tabIndex="-1" autoComplete="off" value={reviewForm.website} onChange={e => setReviewForm({ ...reviewForm, website: e.target.value })} />
                      </div>
                      <div className={`field ${reviewErrors.comment ? 'has-error' : ''}`}>
                        <label>{t.reviews.comment}</label>
                        <textarea rows="4" value={reviewForm.comment} onChange={e => setReviewForm({ ...reviewForm, comment: e.target.value })} placeholder={t.reviews.comment} />
                        {reviewErrors.comment && <span className="field-error">{reviewErrors.comment}</span>}
                      </div>
                      <div className="review-form-actions">
                        <button type="button" className="btn btn--glass btn--sm" onClick={() => setReviewOpen(false)}>{NV.ADMIN_I18N[lang].cancel}</button>
                        <button type="button" className="btn btn--primary btn--sm" disabled={reviewSending} onClick={submitReview}>
                          <span>{reviewSending ? t.reviews.sending : t.reviews.submit}</span>
                          <Icon name="Send" size={15} className="flip-rtl" />
                        </button>
                      </div>
                      {reviewSent && (
                        <div className="form-success" role="status">
                          <span className="success-icon"><Icon name="Check" size={16} /></span>
                          <div><p>{t.reviews.success}</p></div>
                        </div>
                      )}
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </section>

          {/* ============ CONTACT & ESTIMATOR ============ */}
          <section id="contact" className="section section--contact pb-24 sm:pb-28">
            <div className="container">
              <Reveal className="contact-card">
                <div className="contact-info">
                  <span className="eyebrow"><span className="eyebrow-line" />{t.contact.eyebrow}</span>
                  <h2 className="section-title"><GradientHeading before={t.contact.title} accent={t.contact.accent} /></h2>
                  <p className="section-desc">{t.contact.desc}</p>

                  <div className="contact-details">
                    <a href={`mailto:${contact.email || 'charafemed13@gmail.com'}`} className="contact-detail">
                      <span className="contact-detail-icon"><Icon name="Mail" size={18} /></span>
                      <div><small>{t.contact.emailUs}</small><strong dir="ltr">{contact.email || 'charafemed13@gmail.com'}</strong></div>
                    </a>
                    {contact.phone && (
                      <div className="contact-detail contact-detail--actions">
                        <span className="contact-detail-icon contact-detail-icon--cyan"><Icon name="Phone" size={18} /></span>
                        <div className="contact-detail-body">
                          <small>{t.contact.phoneLabel}</small>
                          <strong dir="ltr">{contact.phone}</strong>
                          <div className="contact-choice">
                            <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn btn--sm btn--primary contact-choice-btn"><Icon name="MessageCircle" size={15} />{t.contact.whatsappBtn || 'WhatsApp'}</a>
                            <a href={callHref} className="btn btn--sm btn--glass contact-choice-btn"><Icon name="Phone" size={15} />{t.contact.callBtn || 'Call'}</a>
                          </div>
                        </div>
                      </div>
                    )}
                    <div className="contact-detail">
                      <span className="contact-detail-icon contact-detail-icon--cyan"><Icon name="CalendarClock" size={18} /></span>
                      <div className="contact-detail-body">
                        <small>{t.contact.book}</small>
                        <strong>{t.contact.fifteenMin || '15 min'}</strong>
                      </div>
                    </div>
                    {L(contact.location) && (
                      <div className="contact-detail">
                        <span className="contact-detail-icon contact-detail-icon--purple"><Icon name="MapPin" size={18} /></span>
                        <div><small>{t.contact.locationLabel}</small><strong>{L(contact.location)}</strong></div>
                      </div>
                    )}
                    <div className="contact-detail">
                      <span className="contact-detail-icon contact-detail-icon--amber"><Icon name="Zap" size={18} /></span>
                      <div><small>{t.contact.replyLabel || t.contact.reply}</small><strong>{L(contact.responseTime) || t.contact.reply}</strong></div>
                    </div>
                  </div>
                </div>

                <form className="contact-form" onSubmit={submit} noValidate>
                  <div className="form-row">
                    <div className={`field ${errors.name ? 'has-error' : ''}`}>
                      <label htmlFor="nv-name">{t.contact.name}</label>
                      <input id="nv-name" value={form.name} placeholder={t.contact.namePh}
                        onChange={e => setForm({ ...form, name: e.target.value })} />
                      {errors.name && <span className="field-error">{errors.name}</span>}
                    </div>
                    <div className={`field ${errors.email ? 'has-error' : ''}`}>
                      <label htmlFor="nv-email">{t.contact.email}</label>
                      <input id="nv-email" type="email" value={form.email} placeholder={t.contact.emailPh}
                        onChange={e => setForm({ ...form, email: e.target.value })} />
                      {errors.email && <span className="field-error">{errors.email}</span>}
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="field">
                      <label htmlFor="nv-service">{t.contact.service || 'Service Needed'}</label>
                      <select id="nv-service" value={form.service} onChange={e => setForm({ ...form, service: e.target.value })}>
                        <option value="">{t.contact.servicePh || 'Select a service'}</option>
                        {serviceOptions.map(o => <option key={o.value} value={o.value}>{(o.label||{})[lang] || o.value}</option>)}
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="nv-country">{t.contact.country || 'Country'}</label>
                      <select id="nv-country" value={form.country} onChange={e => setForm({ ...form, country: e.target.value })}>
                        <option value="">{t.contact.countryPh || 'Select your country'}</option>
                        {countryOptions.map(o => <option key={o.value} value={o.value}>{(o.label||{})[lang] || o.value}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className={`field ${errors.budget ? 'has-error' : ''}`}>
                    <label htmlFor="nv-budget">{t.contact.budget}</label>
                    <select id="nv-budget" value={form.budget} onChange={e => setForm({ ...form, budget: e.target.value })}>
                      <option value="">{t.contact.budgetPh}</option>
                      {t.contact.budgets.map((b, i) => <option key={i} value={b}>{b}</option>)}
                    </select>
                    {errors.budget && <span className="field-error">{errors.budget}</span>}
                    <div className="pricing-note pricing-note--inline">
                      <span className="pricing-note-icon"><Icon name="Info" size={15} /></span>
                      <p>{L(pricingNote)}</p>
                    </div>
                  </div>
                  <div className={`field ${errors.details ? 'has-error' : ''}`}>
                    <label htmlFor="nv-details">{t.contact.details}</label>
                    <textarea id="nv-details" rows="4" value={form.details} placeholder={t.contact.detailsPh}
                      onChange={e => setForm({ ...form, details: e.target.value })} />
                    {errors.details && <span className="field-error">{errors.details}</span>}
                  </div>
                  <button type="submit" className="btn btn--primary btn--full" disabled={sending}
                    onClick={e => { setTimeout(() => { if (Date.now() - lastSubmit.current > 250) submit(e); }, 0); }}>
                    <span>{sending ? t.contact.sending : t.contact.submit}</span>
                    <Icon name="ArrowRight" size={18} className="flip-rtl" />
                  </button>
                  <div className="contact-cta-row">
                    <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn btn--primary btn--full">
                      <Icon name="MessageCircle" size={17} />
                      <span>{t.contact.whatsappBtn || 'WhatsApp'}</span>
                    </a>
                    <a href={callHref} className="btn btn--glass btn--full">
                      <Icon name="Phone" size={17} />
                      <span>{t.contact.callBtn || 'Call'}</span>
                    </a>
                  </div>
                  <AnimatePresence>
                    {sent && (
                      <motion.div className="form-success" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="status">
                        <span className="success-icon"><Icon name="Check" size={16} /></span>
                        <div><strong>{t.contact.successTitle}</strong><p>{t.contact.successBody}</p></div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </form>
              </Reveal>
            </div>
          </section>
        </main>

        {/* ============ FOOTER ============ */}
        <footer className="site-footer">
          <div className="container footer-top">
            <div className="footer-brand">
              <a href="#home" className="brand gap-2.5"><BrandMark /><span className="brand-text">NOVARISE DZ</span></a>
              <p>{t.footer.tagline}</p>
              <div className="footer-tech">
                <span>Next.js</span><span>React</span><span>TypeScript</span><span>Tailwind</span><span>Framer Motion</span>
              </div>
            </div>
            <div className="footer-col">
              <h4>{t.footer.navigate}</h4>
              {nav.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
            </div>
            <div className="footer-col">
              <h4>{t.footer.services}</h4>
              {data.services.filter(s => s.status !== 'disabled' && s.status !== 'draft').slice(0, 6).map(s => <a key={s.id} href="#services">{L(s.title)}</a>)}
            </div>
            <div className="footer-col">
              <h4>{t.footer.connect}</h4>
              <a href={`mailto:${contact.email || 'charafemed13@gmail.com'}`} dir="ltr">{contact.email || 'charafemed13@gmail.com'}</a>
              {contact.phone && <a href={contact.whatsapp || `tel:${String(contact.phone).replace(/\s+/g, '')}`} dir="ltr">{contact.phone}</a>}
              <div className="socials">
                {contact.socials?.github && <a href={contact.socials.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Icon name="Github" size={17} /></a>}
                {contact.socials?.linkedin && <a href={contact.socials.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Icon name="Linkedin" size={17} /></a>}
                {contact.socials?.x && <a href={contact.socials.x} target="_blank" rel="noopener noreferrer" aria-label="Twitter / X"><Icon name="Twitter" size={17} /></a>}
                <a href="https://behance.net" target="_blank" rel="noopener noreferrer" aria-label="Behance"><span className="behance-mark">Be</span></a>
              </div>
              {contact.socials?.behance && <a className="footer-behance-link" href={contact.socials.behance} target="_blank" rel="noopener noreferrer">Behance <Icon name="ExternalLink" size={12} /></a>}
            </div>
          </div>
          <div className="container footer-bottom">
            <p>{t.footer.made} {t.footer.copyright}</p>
            <a href={NV.BASE + 'admin/'} className="footer-admin"><Icon name="Lock" size={13} /> {t.nav.admin}</a>
          </div>
        </footer>
        {audioCfg.enabled !== false && (
          <div className={`audio-player ${audioPlaying ? 'is-playing' : ''}`} aria-label="Ambient music player">
            <audio ref={audioRef} src={audioSrc} preload="none" loop />
            <button type="button" className="audio-btn audio-btn--main" onClick={toggleAudio}
              aria-label={audioPlaying ? (t.nav.pause || 'Pause') : (t.nav.play || 'Play')}
              title={audioPlaying ? (t.nav.pause || 'Pause') : (t.nav.play || 'Play')}>
              <Icon name={audioPlaying ? 'Pause' : 'Play'} size={16} />
            </button>
            <div className="audio-meta">
              <span className="audio-label">{L(audioCfg.label) || 'Ambient'}</span>
              <div className="audio-wave" aria-hidden="true"><span /><span /><span /><span /></div>
            </div>
            <button type="button" className="audio-btn" onClick={toggleMute}
              aria-label={audioMuted || audioVolume === 0 ? (t.nav.unmute || 'Unmute') : (t.nav.mute || 'Mute')}
              title={audioMuted || audioVolume === 0 ? (t.nav.unmute || 'Unmute') : (t.nav.mute || 'Mute')}>
              <Icon name={(audioMuted || audioVolume === 0) ? 'VolumeX' : audioVolume < 0.5 ? 'Volume1' : 'Volume2'} size={15} />
            </button>
            <input className="audio-volume" type="range" min="0" max="1" step="0.01" value={audioMuted ? 0 : audioVolume}
              onChange={e => onVolume(e.target.value)} aria-label={t.nav.volume || 'Volume'} />
          </div>
        )}

        <AnimatePresence>
          {lightbox && (
            <motion.div className="lightbox-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setLightbox(null)} role="dialog" aria-modal="true" aria-label={lightbox.title}>
              <motion.div className="lightbox-panel" initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.96, opacity: 0 }}
                onClick={e => e.stopPropagation()}>
                <button type="button" className="lightbox-close" aria-label="Close" onClick={() => setLightbox(null)}><Icon name="X" size={20} /></button>
                <div className="lightbox-img-wrap"><img src={lightbox.src} alt={lightbox.title} /></div>
                <div className="lightbox-info">
                  <span className="graphic-sub-badge">{lightbox.subType}</span>
                  <h3>{lightbox.title}</h3>
                  {lightbox.desc && <p>{lightbox.desc}</p>}
                  {(lightbox.deliverables || []).length > 0 && (
                    <div className="deliverable-row">{lightbox.deliverables.map((d,i)=><span key={i}>{d}</span>)}</div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  ReactDOM.createRoot(document.getElementById('root')).render(<Site />);
})();
