/* NOVARISE-DZ — public multilingual dynamic portfolio (JSX source) */
(function () {
  'use strict';

  const {
    useState,
    useEffect,
    useMemo,
    useRef
  } = React;
  const {
    motion,
    AnimatePresence
  } = window.Motion;
  const NV = window.NV;
  const UI = window.NVUI;
  const {
    Icon,
    BrandMark,
    FixedBackdrop,
    Reveal,
    LangSwitch,
    applyDocumentLang,
    useStore,
    GradientHeading,
    CountUp
  } = UI;
  function Site() {
    const [data, setData] = useStore();
    const [lang, setLang] = useState(() => localStorage.getItem('novarise-lang') || 'en');
    const [menuOpen, setMenuOpen] = useState(false);
    const [filter, setFilter] = useState('all');
    const [reviewIdx, setReviewIdx] = useState(0);
    const [perView, setPerView] = useState(3);
    const [scrolled, setScrolled] = useState(false);
    const [progress, setProgress] = useState(0);
    const [form, setForm] = useState({
      name: '',
      email: '',
      service: '',
      country: 'DZ',
      budget: '',
      details: ''
    });
    const [errors, setErrors] = useState({});
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);
    const [reviewForm, setReviewForm] = useState({
      name: '',
      role: '',
      rating: 5,
      comment: '',
      website: ''
    });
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
    useEffect(() => {
      applyDocumentLang(lang);
      localStorage.setItem('novarise-lang', lang);
    }, [lang]);
    useEffect(() => {
      const el = audioRef.current;
      if (!el) return;
      const onEnded = () => setAudioPlaying(false);
      const onPause = () => {
        if (el.ended) setAudioPlaying(false);
      };
      el.addEventListener('ended', onEnded);
      el.addEventListener('pause', onPause);
      return () => {
        el.removeEventListener('ended', onEnded);
        el.removeEventListener('pause', onPause);
      };
    }, []);
    useEffect(() => {
      document.title = 'NOVARISE-DZ — Rise Beyond Code | ' + t.hero.badge;
    }, [t]);
    useEffect(() => {
      const onScroll = () => {
        setScrolled(window.scrollY > 24);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? window.scrollY / max * 100 : 0);
      };
      window.addEventListener('scroll', onScroll, {
        passive: true
      });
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
      const list = (data.projects || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
      return filter === 'all' ? list : list.filter(p => p.category === filter);
    }, [data.projects, filter]);
    const reviews = useMemo(() => (data.testimonials || []).filter(r => (r.status || 'approved') === 'approved').sort((a, b) => Number(!!b.featured) - Number(!!a.featured)), [data.testimonials]);
    const contact = data.settings && data.settings.contact || {
      email: 'charafemed13@gmail.com',
      phone: '+213 6 65 63 82 90',
      whatsapp: 'https://wa.me/213665638290',
      location: {
        en: 'Based in Algeria',
        fr: 'Bas? en Alg?rie',
        ar: '????? ?? ???????'
      },
      responseTime: {
        en: 'We reply within 30 minutes max.',
        fr: 'R?ponse en 30 minutes maximum (une demi-heure).',
        ar: '??? ???? 30 ????? ??? ????.'
      },
      socials: {}
    };
    const audioCfg = data.settings && data.settings.audio || {
      url: 'assets/audio/track.mp3',
      enabled: true
    };
    const pricingNote = data.settings && data.settings.pricingNote || NV.defaultPricingNote();
    const audioSrc = useMemo(() => {
      const u = (audioCfg.url || '').trim();
      if (!u) return NV.asset('audio/track.mp3');
      if (/^(https?:|data:|blob:)/i.test(u)) return u;
      return NV.asset(u.replace(/^\/+/, '').replace(/^assets\//, ''));
    }, [audioCfg.url]);
    const toggleAudio = async () => {
      const el = audioRef.current;
      if (!el) return;
      if (audioPlaying) {
        el.pause();
        setAudioPlaying(false);
        return;
      }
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
    const onVolume = v => {
      const val = Math.max(0, Math.min(1, Number(v)));
      setAudioVolume(val);
      if (val > 0 && audioMuted) setAudioMuted(false);
      const el = audioRef.current;
      if (el) {
        el.volume = audioMuted && val === audioVolume ? 0 : val;
        el.muted = false;
      }
    };
    useEffect(() => {
      const el = audioRef.current;
      if (el) {
        el.volume = audioMuted ? 0 : audioVolume;
      }
    }, [audioVolume, audioMuted, audioSrc]);
    const maxReview = Math.max(0, reviews.length - perView);
    const safeReviewIdx = Math.min(reviewIdx, maxReview);
    const nav = [['#home', t.nav.home], ['#services', t.nav.services], ['#work', t.nav.work], ['#reviews', t.nav.reviews], ['#contact', t.nav.contact]];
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
        const lead = {
          ...form,
          serviceLabel,
          countryLabel,
          id: 'lead-' + Date.now(),
          createdAt: new Date().toISOString()
        };
        setData({
          ...data,
          leads: [lead, ...(data.leads || [])]
        });
        setSending(false);
        setSent(true);
        setForm({
          name: '',
          email: '',
          service: '',
          country: 'DZ',
          budget: '',
          details: ''
        });
      }, 550);
    };
    useEffect(() => {
      if (!lightbox) return;
      const onKey = e => {
        if (e.key === 'Escape') setLightbox(null);
      };
      document.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
      return () => {
        document.removeEventListener('keydown', onKey);
        document.body.style.overflow = '';
      };
    }, [lightbox]);
    const serviceOptions = NV.defaultServiceOptions();
    const countryOptions = NV.defaultCountries();
    const waNumber = String(contact.whatsapp || contact.phone || '').replace(/[^0-9]/g, '');
    const waMsg = encodeURIComponent(`Hi NOVARISE-DZ, my name is ${form.name || '?'}. Service: ${(serviceOptions.find(o => o.value === form.service)?.label || {})[lang] || form.service || '?'}. Country: ${(countryOptions.find(o => o.value === form.country)?.label || {})[lang] || form.country || '?'}. I would like to book a free 15-minute consultation.`);
    const waHref = waNumber ? `https://wa.me/${waNumber}?text=${waMsg}` : contact.whatsapp || '#';
    const callHref = `tel:${String(contact.phone || '').replace(/[^+0-9]/g, '')}`;
    const bookCall = () => {
      window.location.href = waHref;
    };
    const submitReview = e => {
      if (e) e.preventDefault();
      if (reviewForm.website) return; // honeypot: silently ignore bots
      if (Date.now() - lastReviewSubmit.current < 250) return;
      if (Date.now() - lastReviewAt.current < 30000) {
        setReviewErrors({
          comment: t.reviews && t.reviews.errCooldown || 'Please wait before submitting another review.'
        });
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
          id: 'tst-' + Date.now(),
          name,
          company: '',
          initials: name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'NV',
          color: '#7B5CFF',
          rating: Number(reviewForm.rating),
          role: {
            en: reviewForm.role.trim(),
            fr: reviewForm.role.trim(),
            ar: reviewForm.role.trim()
          },
          quote: {
            en: reviewForm.comment.trim(),
            fr: reviewForm.comment.trim(),
            ar: reviewForm.comment.trim()
          },
          status: 'pending',
          featured: false,
          source: 'visitor',
          createdAt: new Date().toISOString()
        };
        setData({
          ...data,
          testimonials: [item, ...(data.testimonials || [])]
        });
        setReviewSending(false);
        setReviewSent(true);
        lastReviewAt.current = Date.now();
        setReviewForm({
          name: '',
          role: '',
          rating: 5,
          comment: '',
          website: ''
        });
      }, 450);
    };
    return /*#__PURE__*/React.createElement("div", {
      className: "nv-site min-h-screen relative"
    }, /*#__PURE__*/React.createElement(FixedBackdrop, null), /*#__PURE__*/React.createElement("div", {
      className: "scroll-progress",
      style: {
        width: progress + '%'
      },
      "aria-hidden": "true"
    }), /*#__PURE__*/React.createElement("header", {
      className: `nv-header ${scrolled ? 'is-scrolled' : ''}`
    }, /*#__PURE__*/React.createElement("div", {
      className: "container flex items-center justify-between gap-4 h-full"
    }, /*#__PURE__*/React.createElement("a", {
      href: "#home",
      className: "brand gap-2.5 shrink-0",
      "aria-label": "NOVARISE DZ home"
    }, /*#__PURE__*/React.createElement(BrandMark, null), /*#__PURE__*/React.createElement("span", {
      className: "brand-text"
    }, "NOVARISE DZ")), /*#__PURE__*/React.createElement("nav", {
      className: "desktop-nav",
      "aria-label": "Primary"
    }, nav.map(([href, label]) => /*#__PURE__*/React.createElement("a", {
      key: href,
      href: href,
      className: "nav-link"
    }, label))), /*#__PURE__*/React.createElement("div", {
      className: "header-actions"
    }, /*#__PURE__*/React.createElement(LangSwitch, {
      lang: lang,
      onChange: setLang,
      compact: true
    }), /*#__PURE__*/React.createElement("span", {
      className: "status-pill hidden xl:inline-flex"
    }, /*#__PURE__*/React.createElement("span", {
      className: "status-dot"
    }), t.nav.status), /*#__PURE__*/React.createElement("a", {
      href: "#contact",
      className: "btn btn--glow btn--sm hidden sm:inline-flex"
    }, t.nav.cta, " ", /*#__PURE__*/React.createElement(Icon, {
      name: "ArrowUpRight",
      size: 15,
      className: "flip-rtl"
    })), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: `nav-toggle ${menuOpen ? 'is-open' : ''}`,
      "aria-label": menuOpen ? 'Close menu' : 'Open menu',
      "aria-expanded": menuOpen,
      onClick: () => setMenuOpen(!menuOpen)
    }, /*#__PURE__*/React.createElement("span", null), /*#__PURE__*/React.createElement("span", null), /*#__PURE__*/React.createElement("span", null)))), /*#__PURE__*/React.createElement(AnimatePresence, null, menuOpen && /*#__PURE__*/React.createElement(motion.div, {
      className: "mobile-menu",
      initial: {
        opacity: 0,
        y: -12
      },
      animate: {
        opacity: 1,
        y: 0
      },
      exit: {
        opacity: 0,
        y: -12
      }
    }, /*#__PURE__*/React.createElement("nav", {
      className: "container flex flex-col py-4"
    }, nav.map(([href, label]) => /*#__PURE__*/React.createElement("a", {
      key: href,
      href: href,
      onClick: () => setMenuOpen(false)
    }, label)), /*#__PURE__*/React.createElement("a", {
      href: "#contact",
      className: "mobile-cta",
      onClick: () => setMenuOpen(false)
    }, t.nav.cta, " \u2197")), /*#__PURE__*/React.createElement("p", {
      className: "container pb-4 status-mobile"
    }, /*#__PURE__*/React.createElement("span", {
      className: "status-dot"
    }), " ", t.nav.status)))), /*#__PURE__*/React.createElement("main", {
      id: "main"
    }, /*#__PURE__*/React.createElement("section", {
      id: "home",
      className: "hero-fixed"
    }, /*#__PURE__*/React.createElement("div", {
      className: "hero-vignette",
      "aria-hidden": "true"
    }), /*#__PURE__*/React.createElement("div", {
      className: "container relative z-10"
    }, /*#__PURE__*/React.createElement(motion.div, {
      className: "hero-inner",
      initial: {
        opacity: 0,
        y: 42
      },
      animate: {
        opacity: 1,
        y: 0
      },
      transition: {
        duration: 0.85,
        ease: [0.22, 1, 0.36, 1]
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "hero-badge"
    }, /*#__PURE__*/React.createElement("span", {
      className: "hero-badge-spark"
    }, "\u2728"), /*#__PURE__*/React.createElement("span", null, t.hero.badge)), /*#__PURE__*/React.createElement("h1", {
      className: "hero-title"
    }, /*#__PURE__*/React.createElement(GradientHeading, {
      before: t.hero.before,
      accent: t.hero.accent,
      after: t.hero.after
    })), /*#__PURE__*/React.createElement("p", {
      className: "hero-subtitle"
    }, t.hero.sub), /*#__PURE__*/React.createElement("div", {
      className: "hero-ctas"
    }, /*#__PURE__*/React.createElement("a", {
      href: "#contact",
      className: "btn btn--primary"
    }, /*#__PURE__*/React.createElement("span", null, t.hero.primary), /*#__PURE__*/React.createElement(Icon, {
      name: "ArrowRight",
      size: 18,
      className: "flip-rtl"
    })), /*#__PURE__*/React.createElement("a", {
      href: "#work",
      className: "btn btn--glass"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "LayoutGrid",
      size: 18
    }), /*#__PURE__*/React.createElement("span", null, t.hero.secondary))), /*#__PURE__*/React.createElement("div", {
      className: "hero-trust"
    }, /*#__PURE__*/React.createElement("span", {
      className: "trust-stars",
      "aria-label": "5 out of 5"
    }, "\u2605\u2605\u2605\u2605\u2605"), /*#__PURE__*/React.createElement("strong", null, t.hero.trustRating), /*#__PURE__*/React.createElement("span", {
      className: "trust-sep"
    }, "|"), /*#__PURE__*/React.createElement("span", null, t.hero.trustStartups)))), /*#__PURE__*/React.createElement(motion.a, {
      href: "#services",
      className: "hero-scroll",
      "aria-label": t.hero.scroll,
      initial: {
        opacity: 0
      },
      animate: {
        opacity: 1
      },
      transition: {
        delay: 1
      }
    }, /*#__PURE__*/React.createElement("span", null, t.hero.scroll), /*#__PURE__*/React.createElement("span", {
      className: "scroll-line"
    }))), /*#__PURE__*/React.createElement("section", {
      className: "section-metrics"
    }, /*#__PURE__*/React.createElement("div", {
      className: "container"
    }, /*#__PURE__*/React.createElement(Reveal, {
      className: "metrics-grid"
    }, [{
      value: 50,
      suffix: '+',
      label: t.metrics.projects,
      icon: 'Rocket',
      color: 'purple'
    }, {
      value: 99.8,
      decimals: 1,
      suffix: '%',
      label: t.metrics.speed,
      icon: 'Zap',
      color: 'cyan'
    }, {
      value: 100,
      suffix: '%',
      label: t.metrics.tailored,
      icon: 'Sparkles',
      color: 'amber'
    }, {
      value: 4,
      suffix: 'x',
      label: t.metrics.conversion,
      icon: 'TrendingUp',
      color: 'green'
    }].map((m, i) => /*#__PURE__*/React.createElement("div", {
      className: `metric-card metric-card--${m.color}`,
      key: i
    }, /*#__PURE__*/React.createElement("span", {
      className: "metric-icon"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: m.icon,
      size: 20
    })), /*#__PURE__*/React.createElement("div", {
      className: "metric-value"
    }, /*#__PURE__*/React.createElement(CountUp, {
      value: m.value,
      decimals: m.decimals || 0,
      suffix: m.suffix
    })), /*#__PURE__*/React.createElement("div", {
      className: "metric-label"
    }, m.label)))))), /*#__PURE__*/React.createElement("section", {
      id: "services",
      className: "section pb-24 sm:pb-28"
    }, /*#__PURE__*/React.createElement("div", {
      className: "container"
    }, /*#__PURE__*/React.createElement(Reveal, {
      className: "section-head"
    }, /*#__PURE__*/React.createElement("span", {
      className: "eyebrow"
    }, /*#__PURE__*/React.createElement("span", {
      className: "eyebrow-line"
    }), t.services.eyebrow), /*#__PURE__*/React.createElement("h2", {
      className: "section-title"
    }, /*#__PURE__*/React.createElement(GradientHeading, {
      before: t.services.title,
      accent: t.services.accent
    })), /*#__PURE__*/React.createElement("p", {
      className: "section-desc"
    }, t.services.desc)), /*#__PURE__*/React.createElement("div", {
      className: "services-grid services-grid--six gap-4"
    }, services.map((s, i) => /*#__PURE__*/React.createElement(Reveal, {
      key: s.id,
      delay: i * 0.07,
      className: "h-full"
    }, /*#__PURE__*/React.createElement("article", {
      className: "service-card h-full bg-[#0B0E1A]/85 backdrop-blur-md"
    }, /*#__PURE__*/React.createElement("span", {
      className: "service-num"
    }, "0", i + 1), /*#__PURE__*/React.createElement("div", {
      className: `service-icon service-icon--${['purple', 'cyan', 'amber', 'green', 'purple', 'cyan'][i % 6]}`
    }, /*#__PURE__*/React.createElement(Icon, {
      name: s.icon || 'Code2',
      size: 26
    })), /*#__PURE__*/React.createElement("h3", null, L(s.title)), /*#__PURE__*/React.createElement("p", {
      className: "line-clamp-2"
    }, L(s.description)), (s.tags || []).length > 0 && /*#__PURE__*/React.createElement("div", {
      className: "tag-row"
    }, s.tags.map((tag, j) => /*#__PURE__*/React.createElement("span", {
      key: j
    }, tag))), /*#__PURE__*/React.createElement("a", {
      href: "#contact",
      className: "learn-link"
    }, t.services.learn, " ", /*#__PURE__*/React.createElement(Icon, {
      name: "ArrowRight",
      size: 16,
      className: "flip-rtl"
    })))))), b2bServices.length > 0 && /*#__PURE__*/React.createElement("div", {
      className: "b2b-block"
    }, /*#__PURE__*/React.createElement(Reveal, {
      className: "section-head section-head--b2b"
    }, /*#__PURE__*/React.createElement("span", {
      className: "eyebrow"
    }, /*#__PURE__*/React.createElement("span", {
      className: "eyebrow-line"
    }), t.services.b2bEyebrow), /*#__PURE__*/React.createElement("h3", {
      className: "b2b-title"
    }, /*#__PURE__*/React.createElement(GradientHeading, {
      before: t.services.b2bTitle,
      accent: t.services.b2bAccent
    })), /*#__PURE__*/React.createElement("p", {
      className: "section-desc"
    }, t.services.b2bDesc)), /*#__PURE__*/React.createElement("div", {
      className: "b2b-grid"
    }, b2bServices.map((s, i) => /*#__PURE__*/React.createElement(Reveal, {
      key: s.id,
      delay: i * 0.08
    }, /*#__PURE__*/React.createElement("article", {
      className: "service-card service-card--b2b"
    }, /*#__PURE__*/React.createElement("div", {
      className: "b2b-card-top"
    }, /*#__PURE__*/React.createElement("div", {
      className: "service-icon service-icon--amber"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: s.icon || 'BarChart3',
      size: 26
    })), /*#__PURE__*/React.createElement("span", {
      className: "b2b-badge"
    }, t.services.b2bEyebrow)), /*#__PURE__*/React.createElement("h3", null, L(s.title)), /*#__PURE__*/React.createElement("p", null, L(s.description)), (s.tags || []).length > 0 && /*#__PURE__*/React.createElement("div", {
      className: "tag-row"
    }, s.tags.map((tag, j) => /*#__PURE__*/React.createElement("span", {
      key: j
    }, tag))), /*#__PURE__*/React.createElement("a", {
      href: "#contact",
      className: "learn-link"
    }, t.services.learn, " ", /*#__PURE__*/React.createElement(Icon, {
      name: "ArrowRight",
      size: 16,
      className: "flip-rtl"
    }))))), /*#__PURE__*/React.createElement("div", {
      className: "b2b-aside"
    }, /*#__PURE__*/React.createElement("div", {
      className: "b2b-preview",
      "aria-hidden": "true"
    }, /*#__PURE__*/React.createElement("div", {
      className: "b2b-preview-head"
    }, /*#__PURE__*/React.createElement("span", {
      className: "b2b-preview-title"
    }, t.services.b2bPreview), /*#__PURE__*/React.createElement("span", {
      className: "b2b-preview-live"
    }, /*#__PURE__*/React.createElement("span", {
      className: "status-dot"
    }), "LIVE")), /*#__PURE__*/React.createElement("div", {
      className: "b2b-kpis"
    }, /*#__PURE__*/React.createElement("div", {
      className: "b2b-kpi-row"
    }, /*#__PURE__*/React.createElement("span", {
      className: "b2b-kpi-bar b2b-kpi-bar--purple",
      style: {
        width: '82%'
      }
    }), /*#__PURE__*/React.createElement("strong", null, "+38%")), /*#__PURE__*/React.createElement("div", {
      className: "b2b-kpi-row"
    }, /*#__PURE__*/React.createElement("span", {
      className: "b2b-kpi-bar b2b-kpi-bar--cyan",
      style: {
        width: '94%'
      }
    }), /*#__PURE__*/React.createElement("strong", null, "99.4%")), /*#__PURE__*/React.createElement("div", {
      className: "b2b-kpi-row"
    }, /*#__PURE__*/React.createElement("span", {
      className: "b2b-kpi-bar b2b-kpi-bar--amber",
      style: {
        width: '68%'
      }
    }), /*#__PURE__*/React.createElement("strong", null, "4.2x")))), /*#__PURE__*/React.createElement("div", {
      className: "b2b-actions"
    }, /*#__PURE__*/React.createElement("a", {
      href: "#contact",
      className: "btn btn--glow btn--sm"
    }, t.services.b2bDemo, " ", /*#__PURE__*/React.createElement(Icon, {
      name: "ArrowUpRight",
      size: 15,
      className: "flip-rtl"
    })), /*#__PURE__*/React.createElement("a", {
      href: "#contact",
      className: "learn-link"
    }, t.services.learn, " ", /*#__PURE__*/React.createElement(Icon, {
      name: "ArrowRight",
      size: 16,
      className: "flip-rtl"
    })))))), /*#__PURE__*/React.createElement(Reveal, {
      className: "pricing-note"
    }, /*#__PURE__*/React.createElement("span", {
      className: "pricing-note-icon"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Info",
      size: 18
    })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("strong", null, t.pricing.label), /*#__PURE__*/React.createElement("p", null, L(pricingNote)))))), /*#__PURE__*/React.createElement("section", {
      id: "work",
      className: "section pb-24 sm:pb-28"
    }, /*#__PURE__*/React.createElement("div", {
      className: "container"
    }, /*#__PURE__*/React.createElement(Reveal, {
      className: "section-head section-head--split"
    }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
      className: "eyebrow"
    }, /*#__PURE__*/React.createElement("span", {
      className: "eyebrow-line"
    }), t.work.eyebrow), /*#__PURE__*/React.createElement("h2", {
      className: "section-title"
    }, /*#__PURE__*/React.createElement(GradientHeading, {
      before: t.work.title,
      accent: t.work.accent
    })), /*#__PURE__*/React.createElement("p", {
      className: "section-desc"
    }, t.work.desc)), /*#__PURE__*/React.createElement("div", {
      className: "filters",
      role: "group",
      "aria-label": "Portfolio categories"
    }, Object.entries(t.work.filters).map(([key, label]) => /*#__PURE__*/React.createElement("button", {
      key: key,
      type: "button",
      className: `filter-btn ${filter === key ? 'is-active' : ''}`,
      "aria-pressed": filter === key,
      onClick: () => setFilter(key)
    }, label)))), filter === 'graphic-design' && /*#__PURE__*/React.createElement(Reveal, {
      className: "graphic-banner"
    }, /*#__PURE__*/React.createElement("div", {
      className: "graphic-banner-icon"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Palette",
      size: 28
    })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, t.work.filters['graphic-design']), /*#__PURE__*/React.createElement("p", null, t.work.desc)), /*#__PURE__*/React.createElement("div", {
      className: "graphic-banner-tags"
    }, Object.values(t.work.subTypes).map(lbl => /*#__PURE__*/React.createElement("span", {
      key: lbl
    }, lbl)))), projects.length === 0 ? /*#__PURE__*/React.createElement("p", {
      className: "empty-state"
    }, t.work.empty) : /*#__PURE__*/React.createElement(motion.div, {
      layout: true,
      className: `work-grid ${filter === 'graphic-design' ? 'work-grid--graphic' : ''}`
    }, /*#__PURE__*/React.createElement(AnimatePresence, {
      mode: "popLayout"
    }, projects.map((p, i) => {
      const imgSrc = /^(https?:|data:)/.test(p.image || '') ? p.image : NV.asset(p.image || 'img/work-fintrail.svg');
      const isGraphic = p.category === 'graphic-design';
      const sub = p.subType || 'logo';
      const ratioClass = isGraphic ? `graphic-ratio--${sub}` : '';
      return /*#__PURE__*/React.createElement(motion.article, {
        layout: true,
        key: p.id,
        className: `work-card ${isGraphic ? 'work-card--graphic' : ''}`,
        initial: {
          opacity: 0,
          y: 24,
          scale: 0.98
        },
        animate: {
          opacity: 1,
          y: 0,
          scale: 1
        },
        exit: {
          opacity: 0,
          scale: 0.96
        },
        transition: {
          duration: 0.4,
          delay: Math.min(i * 0.05, 0.25)
        }
      }, /*#__PURE__*/React.createElement("div", {
        className: `work-cover ${isGraphic ? 'work-cover--graphic ' + ratioClass : ''}`,
        onClick: () => isGraphic && setLightbox({
          src: imgSrc,
          title: L(p.title),
          desc: L(p.description),
          subType: t.work.subTypes[sub] || sub,
          deliverables: p.deliverables || []
        }),
        style: isGraphic ? {
          cursor: 'zoom-in'
        } : undefined
      }, /*#__PURE__*/React.createElement("img", {
        src: imgSrc,
        alt: L(p.title),
        loading: "lazy"
      }), /*#__PURE__*/React.createElement("span", {
        className: "work-result"
      }, /*#__PURE__*/React.createElement(Icon, {
        name: "TrendingUp",
        size: 13
      }), " ", L(p.result)), isGraphic && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
        className: "graphic-sub-badge"
      }, t.work.subTypes[sub] || sub), /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "graphic-zoom",
        "aria-label": t.work.zoom,
        onClick: e => {
          e.stopPropagation();
          setLightbox({
            src: imgSrc,
            title: L(p.title),
            desc: L(p.description),
            subType: t.work.subTypes[sub] || sub,
            deliverables: p.deliverables || []
          });
        }
      }, /*#__PURE__*/React.createElement(Icon, {
        name: "Maximize2",
        size: 16
      })))), /*#__PURE__*/React.createElement("div", {
        className: "work-body"
      }, /*#__PURE__*/React.createElement("div", {
        className: "work-meta"
      }, /*#__PURE__*/React.createElement("span", {
        className: "work-category"
      }, t.work.filters[p.category] || p.category), (p.tags || []).map((tag, j) => /*#__PURE__*/React.createElement("span", {
        className: "work-tag",
        key: j
      }, tag))), /*#__PURE__*/React.createElement("h3", null, L(p.title)), /*#__PURE__*/React.createElement("p", null, L(p.description)), isGraphic && Array.isArray(p.deliverables) && p.deliverables.length > 0 && /*#__PURE__*/React.createElement("div", {
        className: "deliverable-row"
      }, /*#__PURE__*/React.createElement("small", null, t.work.deliverables, ":"), p.deliverables.map((d, k) => /*#__PURE__*/React.createElement("span", {
        key: k
      }, d))), /*#__PURE__*/React.createElement("div", {
        className: "work-actions"
      }, p.liveUrl && /*#__PURE__*/React.createElement("a", {
        href: p.liveUrl,
        target: "_blank",
        rel: "noopener noreferrer",
        className: "btn btn--glass btn--xs"
      }, t.work.live, " ", /*#__PURE__*/React.createElement(Icon, {
        name: "ExternalLink",
        size: 14,
        className: "flip-rtl"
      })), p.caseUrl && /*#__PURE__*/React.createElement("a", {
        href: p.caseUrl,
        target: "_blank",
        rel: "noopener noreferrer",
        className: "learn-link"
      }, t.work.caseStudy, " ", /*#__PURE__*/React.createElement(Icon, {
        name: "ArrowRight",
        size: 15,
        className: "flip-rtl"
      })))));
    }))))), /*#__PURE__*/React.createElement("section", {
      id: "reviews",
      className: "section pb-24 sm:pb-28"
    }, /*#__PURE__*/React.createElement("div", {
      className: "container"
    }, /*#__PURE__*/React.createElement(Reveal, {
      className: "section-head section-head--split"
    }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
      className: "eyebrow"
    }, /*#__PURE__*/React.createElement("span", {
      className: "eyebrow-line"
    }), t.reviews.eyebrow), /*#__PURE__*/React.createElement("h2", {
      className: "section-title"
    }, /*#__PURE__*/React.createElement(GradientHeading, {
      before: t.reviews.title,
      accent: t.reviews.accent
    }))), reviews.length > perView && /*#__PURE__*/React.createElement("div", {
      className: "slider-controls"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "slider-btn",
      "aria-label": t.reviews.prev,
      onClick: () => setReviewIdx(safeReviewIdx <= 0 ? maxReview : safeReviewIdx - 1)
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "ArrowLeft",
      size: 18,
      className: "flip-rtl"
    })), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "slider-btn",
      "aria-label": t.reviews.next,
      onClick: () => setReviewIdx(safeReviewIdx >= maxReview ? 0 : safeReviewIdx + 1)
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "ArrowRight",
      size: 18,
      className: "flip-rtl"
    })))), reviews.length === 0 ? /*#__PURE__*/React.createElement("p", {
      className: "empty-state"
    }, t.reviews.empty) : /*#__PURE__*/React.createElement("div", {
      className: "reviews-viewport"
    }, /*#__PURE__*/React.createElement(motion.div, {
      className: "reviews-track",
      animate: {
        x: `calc(-${safeReviewIdx} * (100% / ${perView}))`
      },
      transition: {
        type: 'spring',
        stiffness: 260,
        damping: 30
      }
    }, reviews.map(r => /*#__PURE__*/React.createElement("article", {
      className: "review-card",
      key: r.id
    }, /*#__PURE__*/React.createElement("span", {
      className: "quote-mark",
      "aria-hidden": "true"
    }, "\u201C"), /*#__PURE__*/React.createElement("div", {
      className: "review-stars",
      "aria-label": `${r.rating} / 5`
    }, '★'.repeat(Math.max(1, Math.min(5, Number(r.rating) || 5)))), /*#__PURE__*/React.createElement("blockquote", null, L(r.quote)), /*#__PURE__*/React.createElement("div", {
      className: "review-author"
    }, /*#__PURE__*/React.createElement("span", {
      className: "avatar",
      style: {
        background: `linear-gradient(135deg, ${r.color || '#7B5CFF'}, #38BDF8)`
      }
    }, r.initials || r.name.slice(0, 2)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("strong", null, r.name), /*#__PURE__*/React.createElement("small", null, L(r.role), L(r.role) && r.company ? " · " : "", r.company))))))), reviews.length > perView && /*#__PURE__*/React.createElement("div", {
      className: "slider-dots"
    }, Array.from({
      length: maxReview + 1
    }, (_, i) => /*#__PURE__*/React.createElement("button", {
      key: i,
      type: "button",
      className: `slider-dot ${safeReviewIdx === i ? 'is-active' : ''}`,
      "aria-label": `${i + 1}`,
      onClick: () => setReviewIdx(i)
    }))), /*#__PURE__*/React.createElement("div", {
      className: "review-cta-bar"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "btn btn--glass",
      onClick: () => {
        setReviewOpen(!reviewOpen);
        setReviewSent(false);
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "MessageSquarePlus",
      size: 18
    }), /*#__PURE__*/React.createElement("span", null, t.reviews.add))), /*#__PURE__*/React.createElement(AnimatePresence, null, reviewOpen && /*#__PURE__*/React.createElement(motion.div, {
      className: "review-form-wrap",
      initial: {
        opacity: 0,
        y: 16
      },
      animate: {
        opacity: 1,
        y: 0
      },
      exit: {
        opacity: 0,
        y: 12
      }
    }, /*#__PURE__*/React.createElement("form", {
      className: "review-form glass-panel",
      onSubmit: submitReview,
      noValidate: true
    }, /*#__PURE__*/React.createElement("h3", null, t.reviews.formTitle), /*#__PURE__*/React.createElement("p", {
      className: "review-form-desc"
    }, t.reviews.formDesc), /*#__PURE__*/React.createElement("div", {
      className: "form-row"
    }, /*#__PURE__*/React.createElement("div", {
      className: `field ${reviewErrors.name ? 'has-error' : ''}`
    }, /*#__PURE__*/React.createElement("label", null, t.reviews.name), /*#__PURE__*/React.createElement("input", {
      value: reviewForm.name,
      onChange: e => setReviewForm({
        ...reviewForm,
        name: e.target.value
      }),
      placeholder: t.reviews.name
    }), reviewErrors.name && /*#__PURE__*/React.createElement("span", {
      className: "field-error"
    }, reviewErrors.name)), /*#__PURE__*/React.createElement("div", {
      className: "field"
    }, /*#__PURE__*/React.createElement("label", null, t.reviews.role), /*#__PURE__*/React.createElement("input", {
      value: reviewForm.role,
      onChange: e => setReviewForm({
        ...reviewForm,
        role: e.target.value
      }),
      placeholder: t.reviews.role
    }))), /*#__PURE__*/React.createElement("div", {
      className: "field"
    }, /*#__PURE__*/React.createElement("label", null, t.reviews.rating), /*#__PURE__*/React.createElement("div", {
      className: "star-picker",
      role: "radiogroup",
      "aria-label": t.reviews.rating
    }, [1, 2, 3, 4, 5].map(n => /*#__PURE__*/React.createElement("button", {
      key: n,
      type: "button",
      className: `star-pick ${Number(reviewForm.rating) >= n ? 'is-active' : ''}`,
      "aria-checked": Number(reviewForm.rating) === n,
      role: "radio",
      onClick: () => setReviewForm({
        ...reviewForm,
        rating: n
      })
    }, "\u2605")), /*#__PURE__*/React.createElement("span", {
      className: "star-pick-value"
    }, reviewForm.rating, "/5")), reviewErrors.rating && /*#__PURE__*/React.createElement("span", {
      className: "field-error"
    }, reviewErrors.rating)), /*#__PURE__*/React.createElement("div", {
      className: "hp-field",
      "aria-hidden": "true"
    }, /*#__PURE__*/React.createElement("label", null, "Website"), /*#__PURE__*/React.createElement("input", {
      tabIndex: "-1",
      autoComplete: "off",
      value: reviewForm.website,
      onChange: e => setReviewForm({
        ...reviewForm,
        website: e.target.value
      })
    })), /*#__PURE__*/React.createElement("div", {
      className: `field ${reviewErrors.comment ? 'has-error' : ''}`
    }, /*#__PURE__*/React.createElement("label", null, t.reviews.comment), /*#__PURE__*/React.createElement("textarea", {
      rows: "4",
      value: reviewForm.comment,
      onChange: e => setReviewForm({
        ...reviewForm,
        comment: e.target.value
      }),
      placeholder: t.reviews.comment
    }), reviewErrors.comment && /*#__PURE__*/React.createElement("span", {
      className: "field-error"
    }, reviewErrors.comment)), /*#__PURE__*/React.createElement("div", {
      className: "review-form-actions"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "btn btn--glass btn--sm",
      onClick: () => setReviewOpen(false)
    }, NV.ADMIN_I18N[lang].cancel), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "btn btn--primary btn--sm",
      disabled: reviewSending,
      onClick: submitReview
    }, /*#__PURE__*/React.createElement("span", null, reviewSending ? t.reviews.sending : t.reviews.submit), /*#__PURE__*/React.createElement(Icon, {
      name: "Send",
      size: 15,
      className: "flip-rtl"
    }))), reviewSent && /*#__PURE__*/React.createElement("div", {
      className: "form-success",
      role: "status"
    }, /*#__PURE__*/React.createElement("span", {
      className: "success-icon"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Check",
      size: 16
    })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", null, t.reviews.success)))))))), /*#__PURE__*/React.createElement("section", {
      id: "contact",
      className: "section section--contact pb-24 sm:pb-28"
    }, /*#__PURE__*/React.createElement("div", {
      className: "container"
    }, /*#__PURE__*/React.createElement(Reveal, {
      className: "contact-card"
    }, /*#__PURE__*/React.createElement("div", {
      className: "contact-info"
    }, /*#__PURE__*/React.createElement("span", {
      className: "eyebrow"
    }, /*#__PURE__*/React.createElement("span", {
      className: "eyebrow-line"
    }), t.contact.eyebrow), /*#__PURE__*/React.createElement("h2", {
      className: "section-title"
    }, /*#__PURE__*/React.createElement(GradientHeading, {
      before: t.contact.title,
      accent: t.contact.accent
    })), /*#__PURE__*/React.createElement("p", {
      className: "section-desc"
    }, t.contact.desc), /*#__PURE__*/React.createElement("div", {
      className: "contact-details"
    }, /*#__PURE__*/React.createElement("a", {
      href: `mailto:${contact.email || 'charafemed13@gmail.com'}`,
      className: "contact-detail"
    }, /*#__PURE__*/React.createElement("span", {
      className: "contact-detail-icon"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Mail",
      size: 18
    })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("small", null, t.contact.emailUs), /*#__PURE__*/React.createElement("strong", {
      dir: "ltr"
    }, contact.email || 'charafemed13@gmail.com'))), contact.phone && /*#__PURE__*/React.createElement("div", {
      className: "contact-detail contact-detail--actions"
    }, /*#__PURE__*/React.createElement("span", {
      className: "contact-detail-icon contact-detail-icon--cyan"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Phone",
      size: 18
    })), /*#__PURE__*/React.createElement("div", {
      className: "contact-detail-body"
    }, /*#__PURE__*/React.createElement("small", null, t.contact.phoneLabel), /*#__PURE__*/React.createElement("strong", {
      dir: "ltr"
    }, contact.phone), /*#__PURE__*/React.createElement("div", {
      className: "contact-choice"
    }, /*#__PURE__*/React.createElement("a", {
      href: waHref,
      target: "_blank",
      rel: "noopener noreferrer",
      className: "btn btn--sm btn--primary contact-choice-btn"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "MessageCircle",
      size: 15
    }), t.contact.whatsappBtn || 'WhatsApp'), /*#__PURE__*/React.createElement("a", {
      href: callHref,
      className: "btn btn--sm btn--glass contact-choice-btn"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Phone",
      size: 15
    }), t.contact.callBtn || 'Call')))), /*#__PURE__*/React.createElement("div", {
      className: "contact-detail"
    }, /*#__PURE__*/React.createElement("span", {
      className: "contact-detail-icon contact-detail-icon--cyan"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "CalendarClock",
      size: 18
    })), /*#__PURE__*/React.createElement("div", {
      className: "contact-detail-body"
    }, /*#__PURE__*/React.createElement("small", null, t.contact.book), /*#__PURE__*/React.createElement("strong", null, t.contact.fifteenMin || '15 min'))), L(contact.location) && /*#__PURE__*/React.createElement("div", {
      className: "contact-detail"
    }, /*#__PURE__*/React.createElement("span", {
      className: "contact-detail-icon contact-detail-icon--purple"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "MapPin",
      size: 18
    })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("small", null, t.contact.locationLabel), /*#__PURE__*/React.createElement("strong", null, L(contact.location)))), /*#__PURE__*/React.createElement("div", {
      className: "contact-detail"
    }, /*#__PURE__*/React.createElement("span", {
      className: "contact-detail-icon contact-detail-icon--amber"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Zap",
      size: 18
    })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("small", null, t.contact.replyLabel || t.contact.reply), /*#__PURE__*/React.createElement("strong", null, L(contact.responseTime) || t.contact.reply))))), /*#__PURE__*/React.createElement("form", {
      className: "contact-form",
      onSubmit: submit,
      noValidate: true
    }, /*#__PURE__*/React.createElement("div", {
      className: "form-row"
    }, /*#__PURE__*/React.createElement("div", {
      className: `field ${errors.name ? 'has-error' : ''}`
    }, /*#__PURE__*/React.createElement("label", {
      htmlFor: "nv-name"
    }, t.contact.name), /*#__PURE__*/React.createElement("input", {
      id: "nv-name",
      value: form.name,
      placeholder: t.contact.namePh,
      onChange: e => setForm({
        ...form,
        name: e.target.value
      })
    }), errors.name && /*#__PURE__*/React.createElement("span", {
      className: "field-error"
    }, errors.name)), /*#__PURE__*/React.createElement("div", {
      className: `field ${errors.email ? 'has-error' : ''}`
    }, /*#__PURE__*/React.createElement("label", {
      htmlFor: "nv-email"
    }, t.contact.email), /*#__PURE__*/React.createElement("input", {
      id: "nv-email",
      type: "email",
      value: form.email,
      placeholder: t.contact.emailPh,
      onChange: e => setForm({
        ...form,
        email: e.target.value
      })
    }), errors.email && /*#__PURE__*/React.createElement("span", {
      className: "field-error"
    }, errors.email))), /*#__PURE__*/React.createElement("div", {
      className: "form-row"
    }, /*#__PURE__*/React.createElement("div", {
      className: "field"
    }, /*#__PURE__*/React.createElement("label", {
      htmlFor: "nv-service"
    }, t.contact.service || 'Service Needed'), /*#__PURE__*/React.createElement("select", {
      id: "nv-service",
      value: form.service,
      onChange: e => setForm({
        ...form,
        service: e.target.value
      })
    }, /*#__PURE__*/React.createElement("option", {
      value: ""
    }, t.contact.servicePh || 'Select a service'), serviceOptions.map(o => /*#__PURE__*/React.createElement("option", {
      key: o.value,
      value: o.value
    }, (o.label || {})[lang] || o.value)))), /*#__PURE__*/React.createElement("div", {
      className: "field"
    }, /*#__PURE__*/React.createElement("label", {
      htmlFor: "nv-country"
    }, t.contact.country || 'Country'), /*#__PURE__*/React.createElement("select", {
      id: "nv-country",
      value: form.country,
      onChange: e => setForm({
        ...form,
        country: e.target.value
      })
    }, /*#__PURE__*/React.createElement("option", {
      value: ""
    }, t.contact.countryPh || 'Select your country'), countryOptions.map(o => /*#__PURE__*/React.createElement("option", {
      key: o.value,
      value: o.value
    }, (o.label || {})[lang] || o.value))))), /*#__PURE__*/React.createElement("div", {
      className: `field ${errors.budget ? 'has-error' : ''}`
    }, /*#__PURE__*/React.createElement("label", {
      htmlFor: "nv-budget"
    }, t.contact.budget), /*#__PURE__*/React.createElement("select", {
      id: "nv-budget",
      value: form.budget,
      onChange: e => setForm({
        ...form,
        budget: e.target.value
      })
    }, /*#__PURE__*/React.createElement("option", {
      value: ""
    }, t.contact.budgetPh), t.contact.budgets.map((b, i) => /*#__PURE__*/React.createElement("option", {
      key: i,
      value: b
    }, b))), errors.budget && /*#__PURE__*/React.createElement("span", {
      className: "field-error"
    }, errors.budget), /*#__PURE__*/React.createElement("div", {
      className: "pricing-note pricing-note--inline"
    }, /*#__PURE__*/React.createElement("span", {
      className: "pricing-note-icon"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Info",
      size: 15
    })), /*#__PURE__*/React.createElement("p", null, L(pricingNote)))), /*#__PURE__*/React.createElement("div", {
      className: `field ${errors.details ? 'has-error' : ''}`
    }, /*#__PURE__*/React.createElement("label", {
      htmlFor: "nv-details"
    }, t.contact.details), /*#__PURE__*/React.createElement("textarea", {
      id: "nv-details",
      rows: "4",
      value: form.details,
      placeholder: t.contact.detailsPh,
      onChange: e => setForm({
        ...form,
        details: e.target.value
      })
    }), errors.details && /*#__PURE__*/React.createElement("span", {
      className: "field-error"
    }, errors.details)), /*#__PURE__*/React.createElement("button", {
      type: "submit",
      className: "btn btn--primary btn--full",
      disabled: sending,
      onClick: e => {
        setTimeout(() => {
          if (Date.now() - lastSubmit.current > 250) submit(e);
        }, 0);
      }
    }, /*#__PURE__*/React.createElement("span", null, sending ? t.contact.sending : t.contact.submit), /*#__PURE__*/React.createElement(Icon, {
      name: "ArrowRight",
      size: 18,
      className: "flip-rtl"
    })), /*#__PURE__*/React.createElement("div", {
      className: "contact-cta-row"
    }, /*#__PURE__*/React.createElement("a", {
      href: waHref,
      target: "_blank",
      rel: "noopener noreferrer",
      className: "btn btn--primary btn--full"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "MessageCircle",
      size: 17
    }), /*#__PURE__*/React.createElement("span", null, t.contact.whatsappBtn || 'WhatsApp')), /*#__PURE__*/React.createElement("a", {
      href: callHref,
      className: "btn btn--glass btn--full"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Phone",
      size: 17
    }), /*#__PURE__*/React.createElement("span", null, t.contact.callBtn || 'Call'))), /*#__PURE__*/React.createElement(AnimatePresence, null, sent && /*#__PURE__*/React.createElement(motion.div, {
      className: "form-success",
      initial: {
        opacity: 0,
        y: 10
      },
      animate: {
        opacity: 1,
        y: 0
      },
      exit: {
        opacity: 0
      },
      role: "status"
    }, /*#__PURE__*/React.createElement("span", {
      className: "success-icon"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Check",
      size: 16
    })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("strong", null, t.contact.successTitle), /*#__PURE__*/React.createElement("p", null, t.contact.successBody))))))))), /*#__PURE__*/React.createElement("footer", {
      className: "site-footer"
    }, /*#__PURE__*/React.createElement("div", {
      className: "container footer-top"
    }, /*#__PURE__*/React.createElement("div", {
      className: "footer-brand"
    }, /*#__PURE__*/React.createElement("a", {
      href: "#home",
      className: "brand gap-2.5"
    }, /*#__PURE__*/React.createElement(BrandMark, null), /*#__PURE__*/React.createElement("span", {
      className: "brand-text"
    }, "NOVARISE DZ")), /*#__PURE__*/React.createElement("p", null, t.footer.tagline), /*#__PURE__*/React.createElement("div", {
      className: "footer-tech"
    }, /*#__PURE__*/React.createElement("span", null, "Next.js"), /*#__PURE__*/React.createElement("span", null, "React"), /*#__PURE__*/React.createElement("span", null, "TypeScript"), /*#__PURE__*/React.createElement("span", null, "Tailwind"), /*#__PURE__*/React.createElement("span", null, "Framer Motion"))), /*#__PURE__*/React.createElement("div", {
      className: "footer-col"
    }, /*#__PURE__*/React.createElement("h4", null, t.footer.navigate), nav.map(([href, label]) => /*#__PURE__*/React.createElement("a", {
      key: href,
      href: href
    }, label))), /*#__PURE__*/React.createElement("div", {
      className: "footer-col"
    }, /*#__PURE__*/React.createElement("h4", null, t.footer.services), data.services.filter(s => s.status !== 'disabled' && s.status !== 'draft').slice(0, 6).map(s => /*#__PURE__*/React.createElement("a", {
      key: s.id,
      href: "#services"
    }, L(s.title)))), /*#__PURE__*/React.createElement("div", {
      className: "footer-col"
    }, /*#__PURE__*/React.createElement("h4", null, t.footer.connect), /*#__PURE__*/React.createElement("a", {
      href: `mailto:${contact.email || 'charafemed13@gmail.com'}`,
      dir: "ltr"
    }, contact.email || 'charafemed13@gmail.com'), contact.phone && /*#__PURE__*/React.createElement("a", {
      href: contact.whatsapp || `tel:${String(contact.phone).replace(/\s+/g, '')}`,
      dir: "ltr"
    }, contact.phone), /*#__PURE__*/React.createElement("div", {
      className: "socials"
    }, contact.socials?.github && /*#__PURE__*/React.createElement("a", {
      href: contact.socials.github,
      target: "_blank",
      rel: "noopener noreferrer",
      "aria-label": "GitHub"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Github",
      size: 17
    })), contact.socials?.linkedin && /*#__PURE__*/React.createElement("a", {
      href: contact.socials.linkedin,
      target: "_blank",
      rel: "noopener noreferrer",
      "aria-label": "LinkedIn"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Linkedin",
      size: 17
    })), contact.socials?.x && /*#__PURE__*/React.createElement("a", {
      href: contact.socials.x,
      target: "_blank",
      rel: "noopener noreferrer",
      "aria-label": "Twitter / X"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Twitter",
      size: 17
    })), /*#__PURE__*/React.createElement("a", {
      href: "https://behance.net",
      target: "_blank",
      rel: "noopener noreferrer",
      "aria-label": "Behance"
    }, /*#__PURE__*/React.createElement("span", {
      className: "behance-mark"
    }, "Be"))), contact.socials?.behance && /*#__PURE__*/React.createElement("a", {
      className: "footer-behance-link",
      href: contact.socials.behance,
      target: "_blank",
      rel: "noopener noreferrer"
    }, "Behance ", /*#__PURE__*/React.createElement(Icon, {
      name: "ExternalLink",
      size: 12
    })))), /*#__PURE__*/React.createElement("div", {
      className: "container footer-bottom"
    }, /*#__PURE__*/React.createElement("p", null, t.footer.made, " ", t.footer.copyright), /*#__PURE__*/React.createElement("a", {
      href: NV.BASE + 'admin/',
      className: "footer-admin"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Lock",
      size: 13
    }), " ", t.nav.admin))), audioCfg.enabled !== false && /*#__PURE__*/React.createElement("div", {
      className: `audio-player ${audioPlaying ? 'is-playing' : ''}`,
      "aria-label": "Ambient music player"
    }, /*#__PURE__*/React.createElement("audio", {
      ref: audioRef,
      src: audioSrc,
      preload: "none",
      loop: true
    }), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "audio-btn audio-btn--main",
      onClick: toggleAudio,
      "aria-label": audioPlaying ? t.nav.pause || 'Pause' : t.nav.play || 'Play',
      title: audioPlaying ? t.nav.pause || 'Pause' : t.nav.play || 'Play'
    }, /*#__PURE__*/React.createElement(Icon, {
      name: audioPlaying ? 'Pause' : 'Play',
      size: 16
    })), /*#__PURE__*/React.createElement("div", {
      className: "audio-meta"
    }, /*#__PURE__*/React.createElement("span", {
      className: "audio-label"
    }, L(audioCfg.label) || 'Ambient'), /*#__PURE__*/React.createElement("div", {
      className: "audio-wave",
      "aria-hidden": "true"
    }, /*#__PURE__*/React.createElement("span", null), /*#__PURE__*/React.createElement("span", null), /*#__PURE__*/React.createElement("span", null), /*#__PURE__*/React.createElement("span", null))), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "audio-btn",
      onClick: toggleMute,
      "aria-label": audioMuted || audioVolume === 0 ? t.nav.unmute || 'Unmute' : t.nav.mute || 'Mute',
      title: audioMuted || audioVolume === 0 ? t.nav.unmute || 'Unmute' : t.nav.mute || 'Mute'
    }, /*#__PURE__*/React.createElement(Icon, {
      name: audioMuted || audioVolume === 0 ? 'VolumeX' : audioVolume < 0.5 ? 'Volume1' : 'Volume2',
      size: 15
    })), /*#__PURE__*/React.createElement("input", {
      className: "audio-volume",
      type: "range",
      min: "0",
      max: "1",
      step: "0.01",
      value: audioMuted ? 0 : audioVolume,
      onChange: e => onVolume(e.target.value),
      "aria-label": t.nav.volume || 'Volume'
    })), /*#__PURE__*/React.createElement(AnimatePresence, null, lightbox && /*#__PURE__*/React.createElement(motion.div, {
      className: "lightbox-backdrop",
      initial: {
        opacity: 0
      },
      animate: {
        opacity: 1
      },
      exit: {
        opacity: 0
      },
      onClick: () => setLightbox(null),
      role: "dialog",
      "aria-modal": "true",
      "aria-label": lightbox.title
    }, /*#__PURE__*/React.createElement(motion.div, {
      className: "lightbox-panel",
      initial: {
        scale: 0.94,
        opacity: 0
      },
      animate: {
        scale: 1,
        opacity: 1
      },
      exit: {
        scale: 0.96,
        opacity: 0
      },
      onClick: e => e.stopPropagation()
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "lightbox-close",
      "aria-label": "Close",
      onClick: () => setLightbox(null)
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "X",
      size: 20
    })), /*#__PURE__*/React.createElement("div", {
      className: "lightbox-img-wrap"
    }, /*#__PURE__*/React.createElement("img", {
      src: lightbox.src,
      alt: lightbox.title
    })), /*#__PURE__*/React.createElement("div", {
      className: "lightbox-info"
    }, /*#__PURE__*/React.createElement("span", {
      className: "graphic-sub-badge"
    }, lightbox.subType), /*#__PURE__*/React.createElement("h3", null, lightbox.title), lightbox.desc && /*#__PURE__*/React.createElement("p", null, lightbox.desc), (lightbox.deliverables || []).length > 0 && /*#__PURE__*/React.createElement("div", {
      className: "deliverable-row"
    }, lightbox.deliverables.map((d, i) => /*#__PURE__*/React.createElement("span", {
      key: i
    }, d))))))));
  }
  ReactDOM.createRoot(document.getElementById('root')).render(/*#__PURE__*/React.createElement(Site, null));
})();
