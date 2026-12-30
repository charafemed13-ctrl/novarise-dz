/* =========================================================
   NOVARISE — interactions & micro-animations
   ========================================================= */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- Header & Scroll Progress ---------- */
  const header = $('#site-header');
  const progress = $('#scroll-progress');
  const navLinks = $$('.nav-link');
  const sections = navLinks.map(link => $(link.getAttribute('href'))).filter(Boolean);

  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 20);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';

    let current = '#home';
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= 160) current = '#' + sec.id;
    }
    navLinks.forEach(link => link.classList.toggle('is-active', link.getAttribute('href') === current));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile Menu ---------- */
  const navToggle = $('#nav-toggle');
  const mobileMenu = $('#mobile-menu');
  const setMenu = open => {
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileMenu.hidden = !open;
  };
  navToggle.addEventListener('click', () => setMenu(navToggle.getAttribute('aria-expanded') !== 'true'));
  $$('a', mobileMenu).forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Theme Toggle ---------- */
  const themeToggle = $('#theme-toggle');
  const saved = localStorage.getItem('novarise-theme');
  if (saved === 'light') document.documentElement.classList.add('light');
  themeToggle.addEventListener('click', () => {
    const isLight = document.documentElement.classList.toggle('light');
    localStorage.setItem('novarise-theme', isLight ? 'light' : 'dark');
  });

  /* ---------- Scroll Reveal ---------- */
  const revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const delay = Number(entry.target.dataset.revealDelay || 0);
        setTimeout(() => entry.target.classList.add('is-visible'), delay);
        observer.unobserve(entry.target);
      });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------- Count-up Metrics ---------- */
  const counters = $$('[data-count]');
  function animateCount(el) {
    const target = parseFloat(el.dataset.count);
    const decimals = Number(el.dataset.decimals || 0);
    const suffix = el.dataset.suffix || '';
    if (reduceMotion) { el.textContent = target.toFixed(decimals) + suffix; return; }
    const duration = 1400;
    const start = performance.now();
    const tick = now => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  const metricsBar = $('.metrics-bar');
  if (metricsBar && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries, observer) => {
      if (entries[0].isIntersecting) {
        counters.forEach(animateCount);
        observer.disconnect();
      }
    }, { threshold: .4 });
    io.observe(metricsBar);
  }

  /* ---------- Hero 3D Tilt ---------- */
  const tiltCard = $('#tilt-card');
  if (tiltCard && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    const heroVisual = $('.hero-visual');
    heroVisual.addEventListener('mousemove', e => {
      const r = heroVisual.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      tiltCard.style.transform = `rotateY(${-7 + x * 10}deg) rotateX(${3 - y * 8}deg) rotateZ(-1.2deg) translateZ(8px)`;
    });
    heroVisual.addEventListener('mouseleave', () => {
      tiltCard.style.transform = '';
    });
  }

  /* ---------- Portfolio Filters ---------- */
  const filterBtns = $$('.filter-btn');
  const workCards = $$('.work-card');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      workCards.forEach(card => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !show);
        if (show) card.classList.add('is-visible');
      });
    });
  });

  /* ---------- Testimonials Slider ---------- */
  const track = $('#testimonial-track');
  const cards = track ? $$('.testimonial-card', track) : [];
  const dotsWrap = $('#slider-dots');
  let index = 0;

  function perView() {
    if (window.innerWidth <= 640) return 1;
    if (window.innerWidth <= 960) return 2;
    return 3;
  }
  let dots = [];
  function buildDots() {
    if (!dotsWrap) return;
    const count = Math.max(1, cards.length - perView() + 1);
    dotsWrap.innerHTML = '';
    dots = Array.from({ length: count }, (_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'slider-dot';
      b.setAttribute('aria-label', `Go to testimonial group ${i + 1}`);
      b.addEventListener('click', () => { index = i; updateSlider(); });
      dotsWrap.appendChild(b);
      return b;
    });
  }
  function updateSlider() {
    if (!track || !cards.length) return;
    const maxIndex = Math.max(0, cards.length - perView());
    index = Math.max(0, Math.min(index, maxIndex));
    const cardWidth = cards[0].getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).gap) || 20;
    track.style.transform = `translateX(-${index * (cardWidth + gap)}px)`;
    dots.forEach((d, i) => d.classList.toggle('is-active', i === index));
  }
  $('#testimonial-prev')?.addEventListener('click', () => {
    index = index <= 0 ? Math.max(0, cards.length - perView()) : index - 1;
    updateSlider();
  });
  $('#testimonial-next')?.addEventListener('click', () => {
    index = index >= cards.length - perView() ? 0 : index + 1;
    updateSlider();
  });
  buildDots();
  updateSlider();
  window.addEventListener('resize', () => { buildDots(); updateSlider(); });

  /* ---------- Contact Form ---------- */
  const form = $('#contact-form');
  const success = $('#form-success');
  const submitBtn = $('#submit-btn');
  const validators = {
    name: v => v.trim().length >= 2 || 'Please enter your name.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || 'Please enter a valid email address.',
    budget: v => v !== '' || 'Please select a budget range.',
    details: v => v.trim().length >= 10 || 'Tell us a little more about your project (10+ characters).'
  };

  function validateField(input) {
    const fn = validators[input.name];
    if (!fn) return true;
    const result = fn(input.value);
    const field = input.closest('.field');
    const err = $('.field-error', field);
    const ok = result === true;
    field.classList.toggle('has-error', !ok);
    err.textContent = ok ? '' : result;
    input.setAttribute('aria-invalid', String(!ok));
    return ok;
  }

  $$('input, select, textarea', form).forEach(input => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      if (input.closest('.field').classList.contains('has-error')) validateField(input);
    });
  });

  $('#book-call')?.addEventListener('click', e => {
    e.preventDefault();
    $('#name').focus();
  });

  function handleSubmit(e) {
    e.preventDefault();
    let valid = true;
    $$('input, select, textarea', form).forEach(input => { if (!validateField(input)) valid = false; });
    if (!valid) return;

    // Static front-end demo: show confirmation without sending data anywhere.
    const label = $('span', submitBtn);
    submitBtn.disabled = true;
    label.textContent = 'Sending Brief…';
    setTimeout(() => {
      label.textContent = 'Start Project';
      submitBtn.disabled = false;
      success.hidden = false;
      form.reset();
      success.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
    }, 650);
  }
  form.addEventListener('submit', handleSubmit);
  submitBtn.addEventListener('click', handleSubmit);
})();
