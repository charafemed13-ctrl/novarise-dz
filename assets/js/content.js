/* =========================================================
   NOVARISE — i18n dictionary, seed content & local CMS store
   Plain JS exposed as window.NV
   ========================================================= */
(function () {
  'use strict';

  const STORAGE_KEY = 'novarise_cms_v2';
  // Stored as a salted digest only — the admin password is never exposed in the page or source.
  function passHash(str) {
    const s = 'NOVARISE-DZ|' + (str || '');
    let h1 = 0x811c9dc5, h2 = 0x01000193;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
      h2 = Math.imul(h2 + c + i, 0x85ebca6b) >>> 0;
    }
    return 'h:' + h1.toString(36) + '-' + h2.toString(36);
  }
  const DEFAULT_PASSWORD_HASH = 'h:18s8jiq-1khw6gs';
  const DEFAULT_PASSWORD = DEFAULT_PASSWORD_HASH;
  const BASE = window.NOVARISE_BASE || '';

  const asset = path => BASE + 'assets/' + path;

  const I18N = {
    en: {
      code: 'en', label: 'EN', name: 'English',
      nav: { home: 'Home', services: 'Services', work: 'Portfolio', reviews: 'Reviews', contact: 'Contact', cta: "Let's Talk", admin: 'Admin', status: 'Available for New Projects', play: 'Play music', pause: 'Pause music', mute: 'Mute', unmute: 'Unmute', volume: 'Volume' },
      hero: {
        badge: 'BRANDING · DESIGN · MOTION · WEB · B2B',
        before: 'Design, Motion, and Web — Built to Make Your Brand ',
        accent: 'Rise.',
        after: '',
        sub: 'Brand identity, design, motion, web & e-commerce — built to turn attention into clients.',
        primary: 'Launch Your Project',
        secondary: 'Explore Our Work',
        trustRating: '5.0 Rating',
        trustStartups: 'Trusted by startups & brands',
        trustAvailable: 'Available for new projects',
        scroll: 'Scroll to explore'
      },
      pricing: { label: 'Transparent & Flexible Pricing' },
      metrics: {
        projects: 'Portfolio Pieces',
        speed: 'Speed & Performance',
        tailored: 'Custom Tailored',
        conversion: 'Client Conversion Boost'
      },
      services: {
        eyebrow: 'WHAT WE DO',
        title: 'Services Built to',
        accent: 'Make You Rise.',
        desc: 'Strategy, design, and engineering under one roof — crafted for brands that refuse to blend in.',
        learn: 'Learn more',
        b2bEyebrow: 'B2B / SYSTEMS',
        b2bTitle: 'Operational Intelligence for',
        b2bAccent: 'Growing Teams.',
        b2bDesc: 'A dedicated business-systems track, separate from our creative studio services.',
        b2bDemo: 'Request Demo',
        b2bPreview: 'Live KPI snapshot'
      },
      work: {
        eyebrow: 'SELECTED PORTFOLIO',
        title: 'Proof in the',
        accent: 'Pixels.',
        desc: 'Real products, measurable outcomes. Explore a selection of portfolio pieces engineered to perform.',
        filters: { all: 'All', 'web-apps': 'Web Apps', ecommerce: 'E-Commerce', 'ui-ux': 'UI/UX', saas: 'SaaS', 'graphic-design': 'Graphic Design' },
        live: 'View Live',
        caseStudy: 'Case Study',
        empty: 'No portfolio items in this category yet.',
        subTypes: { logo: 'Logo', mockup: 'Mockup', poster: 'Poster', print: 'Print' },
        deliverables: 'Deliverables',
        zoom: 'View full image'
      },      reviews: {
        eyebrow: 'CLIENT VOICES',
        title: 'Built With Trust.',
        accent: 'Backed by Results.',
        prev: 'Previous review',
        next: 'Next review',
        empty: 'No client reviews yet.',
        add: 'Add Your Review',
        formTitle: 'Share your experience',
        formDesc: 'Your review helps others trust NOVARISE-DZ. It will appear after moderation.',
        name: 'Your Name',
        role: 'Role / Company',
        rating: 'Your Rating',
        comment: 'Your Review',
        submit: 'Submit Review',
        sending: 'Submitting…',
        success: 'Thank you! Your review was submitted and is pending approval.',
        errName: 'Please enter your name.',
        errCooldown: 'Please wait a moment before submitting another review.',
        errComment: 'Please write a short review (10+ characters).',
        errRating: 'Please select a rating.'
      },
      contact: {
        eyebrow: 'START A CONVERSATION',
        title: 'Have a Project in Mind?',
        accent: "Let's Build Something Extraordinary.",
        desc: 'Tell us what you are envisioning ? we reply within 30 minutes max with a clear plan and transparent estimate.',
        name: 'Your Name',
        namePh: 'Alex Morgan',
        email: 'Email Address',
        emailPh: 'alex@company.com',
        service: 'Service Needed',
        servicePh: 'Select a service',
        country: 'Country',
        countryPh: 'Select your country',
        budget: 'Budget Range',
        budgetPh: 'Select an estimated budget',
        budgets: ['Under $2,000', '$2,000 – $5,000', '$5,000 – $15,000', '$15,000+', 'Flexible / To discuss'],
        details: 'Project Details',
        detailsPh: 'What are you building? Share your goals, timeline, and references...',
        submit: 'Send Project Brief',
        sending: 'Sending Brief…',
        book: 'Free 15-minute discovery call',
        reply: 'We reply within 30 minutes max.',
        emailUs: 'Email us directly',
        phoneLabel: 'Call / WhatsApp',
        locationLabel: 'Location',
        replyLabel: 'Response Time',
                fifteenMin: '15 min',
        callBtn: 'Call',
        whatsappBtn: 'WhatsApp',
        callOrWhatsapp: 'How would you like to reach us?',
        successTitle: 'Brief received ? we are on it.',
        successBody: 'Thanks for reaching out. A NOVARISE-DZ strategist will reply within 30 minutes max.',
        errors: { name: 'Please enter your name.', email: 'Please enter a valid email address.', budget: 'Please select a budget range.', details: 'Please share a few details (10+ characters).' }
      },
      footer: {
        tagline: 'Rise Beyond Code. Next-gen web experiences engineered to turn ambitious ideas into measurable growth.',
        navigate: 'Navigate',
        services: 'Services',
        connect: 'Connect',
        made: 'Made for the Future of Web.',
        status: 'All systems operational · Available for New Projects',
        copyright: '© 2026 NOVARISE-DZ.'
      }
    },
    fr: {
      code: 'fr', label: 'FR', name: 'Français',
      nav: { home: 'Accueil', services: 'Services', work: 'Portfolio', reviews: 'Avis', contact: 'Contact', cta: 'Parlons-en', admin: 'Admin', status: 'Disponible pour nouveaux projets', play: 'Lire la musique', pause: 'Mettre en pause', mute: 'Couper le son', unmute: 'Réactiver le son', volume: 'Volume' },
      hero: {
        badge: 'IDENTITÉ · DESIGN · MOTION · WEB · B2B',
        before: 'Design, Motion et Web — Pensés pour Faire Rayonner ',
        accent: 'Votre Marque.',
        after: '',
        sub: 'Identité visuelle, design, motion, web & e-commerce — conçus pour convertir.',
        primary: 'Lancer Votre Projet',
        secondary: 'Découvrir Nos Travaux',
        trustRating: 'Note 5,0',
        trustStartups: 'La confiance de startups & marques',
        trustAvailable: 'Disponible pour nouveaux projets',
        scroll: 'Défiler pour explorer'
      },
      pricing: { label: 'Tarification Transparente et Flexible' },
      metrics: {
        projects: 'Éléments du Portfolio',
        speed: 'Vitesse & Performance',
        tailored: 'Sur Mesure à 100%',
        conversion: 'Boost de Conversion Client'
      },
      services: {
        eyebrow: 'CE QUE NOUS FAISONS',
        title: 'Des Services Conçus Pour',
        accent: 'Vous Faire Décoller.',
        desc: 'Stratégie, design et ingénierie réunis sous un même toit — pour les marques qui refusent de se fondre dans la masse.',
        learn: 'En savoir plus',
        b2bEyebrow: 'B2B / SYSTÈMES',
        b2bTitle: 'Intelligence opérationnelle pour',
        b2bAccent: 'les équipes en croissance.',
        b2bDesc: 'Un pôle systèmes métier dédié, séparé de nos services créatifs.',
        b2bDemo: 'Demander une démo',
        b2bPreview: 'Aperçu des KPI en direct'
      },
      work: {
        eyebrow: 'PORTFOLIO SÉLECTIONNÉ',
        title: 'La Preuve en',
        accent: 'Pixels.',
        desc: 'Des produits réels, des résultats mesurables. Découvrez une sélection de réalisations conçues pour performer.',
        filters: { all: 'Tous', 'web-apps': 'Apps Web', ecommerce: 'E-Commerce', 'ui-ux': 'UI/UX', saas: 'SaaS', 'graphic-design': 'Graphisme' },
        live: 'Voir le Site',
        caseStudy: 'Étude de Cas',
        empty: 'Aucun élément dans cette catégorie pour le moment.',
        subTypes: { logo: 'Logo', mockup: 'Maquette', poster: 'Affiche', print: 'Print' },
        deliverables: 'Livrables',
        zoom: 'Voir l’image'
      },      reviews: {
        eyebrow: 'PAROLES DE CLIENTS',
        title: 'Bâti sur la Confiance.',
        accent: 'Validé par les Résultats.',
        prev: 'Avis précédent',
        next: 'Avis suivant',
        empty: 'Aucun avis client pour le moment.',
        add: 'Laisser un avis',
        formTitle: 'Partagez votre expérience',
        formDesc: 'Votre avis aide les autres à faire confiance à NOVARISE-DZ. Il sera publié après modération.',
        name: 'Votre Nom',
        role: 'Rôle / Entreprise',
        rating: 'Votre Note',
        comment: 'Votre Avis',
        submit: 'Envoyer l’avis',
        sending: 'Envoi…',
        success: 'Merci ! Votre avis a été envoyé et sera visible après validation.',
        errName: 'Veuillez saisir votre nom.',
        errCooldown: "Veuillez patienter un instant avant d'envoyer un autre avis.",
        errComment: 'Veuillez écrire un avis (10 caractères minimum).',
        errRating: 'Veuillez sélectionner une note.'
      },
      contact: {
        eyebrow: 'DÉMARRER UNE CONVERSATION',
        title: 'Un Projet en Tête ?',
        accent: 'Construisons Quelque Chose d’Extraordinaire.',
        desc: 'Parlez-nous de votre projet ? nous r?pondons en 30 minutes maximum (une demi-heure) avec un plan clair et un devis transparent.',
        name: 'Votre Nom',
        namePh: 'Alex Morgan',
        email: 'Adresse E-mail',
        emailPh: 'alex@entreprise.com',
        service: 'Service souhait?',
        servicePh: 'Choisir un service',
        country: 'Pays',
        countryPh: 'Choisir votre pays',
        budget: 'Budget Estim?',
        budgetPh: 'Sélectionnez une fourchette',
        budgets: ['Moins de 2 000 $', '2 000 $ – 5 000 $', '5 000 $ – 15 000 $', 'Plus de 15 000 $', 'Flexible / À discuter'],
        details: 'Détails du Projet',
        detailsPh: 'Que souhaitez-vous créer ? Objectifs, délais, références...',
        submit: 'Envoyer le Brief',
        sending: 'Envoi en cours…',
        book: 'Appel d?couverte gratuit de 15 minutes',
        reply: 'R?ponse en 30 minutes maximum (une demi-heure).',
        emailUs: 'Nous écrire directement',
        phoneLabel: 'Appel / WhatsApp',
        locationLabel: 'Localisation',
        replyLabel: 'Délai de Réponse',
                fifteenMin: '15 min',
        callBtn: 'Appeler',
        whatsappBtn: 'WhatsApp',
        callOrWhatsapp: 'Comment souhaitez-vous nous contacter ?',
        successTitle: 'Brief re?u ? nous nous en occupons.',
        successBody: 'Merci ! Un strat?ge NOVARISE-DZ vous r?pondra en 30 minutes maximum.',
        errors: { name: 'Veuillez saisir votre nom.', email: 'Veuillez saisir une adresse e-mail valide.', budget: 'Veuillez choisir un budget.', details: 'Décrivez votre projet (10 caractères minimum).' }
      },
      footer: {
        tagline: 'Rise Beyond Code. Des expériences web de nouvelle génération qui transforment vos ambitions en croissance mesurable.',
        navigate: 'Navigation',
        services: 'Services',
        connect: 'Contact',
        made: 'Conçu pour l’Avenir du Web.',
        status: 'Tous les systèmes opérationnels · Disponible pour nouveaux projets',
        copyright: '© 2026 NOVARISE-DZ.'
      }
    },
    ar: {
      code: 'ar', label: 'AR', name: 'العربية',
      nav: { home: 'الرئيسية', services: 'الخدمات', work: 'معرض الأعمال', reviews: 'آراء العملاء', contact: 'تواصل معنا', cta: 'لنتحدث', admin: 'الإدارة', status: 'متاحون لمشاريع جديدة', play: 'تشغيل الموسيقى', pause: 'إيقاف الموسيقى', mute: 'كتم الصوت', unmute: 'إلغاء الكتم', volume: 'مستوى الصوت' },
      hero: {
        badge: 'هوية بصرية · تصميم · موشن · ويب · B2B',
        before: 'تصميم وموشن وويب — نصنع حضوراً ',
        accent: 'يرفع علامتك.',
        after: '',
        sub: 'هوية بصرية، تصميم، موشن، مواقع ومتاجر — مصممة لتحويل الزوار إلى عملاء.',
        primary: 'ابدأ مشروعك الآن',
        secondary: 'تصفح أعمالنا',
        trustRating: 'تقييم 5.0',
        trustStartups: 'ثقة الشركات الناشئة والعلامات',
        trustAvailable: 'متاحون لمشاريع جديدة',
        scroll: 'مرّر للاستكشاف'
      },
      pricing: { label: 'أسعار شفافة ومرنة' },
      metrics: {
        projects: 'عنصراً في معرض الأعمال',
        speed: 'السرعة والأداء',
        tailored: 'تصميم مخصص بالكامل',
        conversion: 'مضاعفة معدل التحويل'
      },
      services: {
        eyebrow: 'ماذا نقدم',
        title: 'خدمات تجعل علامتك',
        accent: 'ترتقي إلى الأعلى.',
        desc: 'الاستراتيجية والتصميم والهندسة تحت سقف واحد — لعلامات ترفض أن تكون مجرد نسخة من الآخرين.',
        learn: 'اعرف المزيد',
        b2bEyebrow: 'أعمال B2B / أنظمة',
        b2bTitle: 'ذكاء تشغيلي لـ',
        b2bAccent: 'الفرق المتنامية.',
        b2bDesc: 'مسار مخصص للأنظمة التجارية، منفصل عن خدماتنا الإبداعية.',
        b2bDemo: 'طلب عرض توضيحي',
        b2bPreview: 'لمحة عن المؤشرات المباشرة'
      },
      work: {
        eyebrow: 'معرض أعمال مختار',
        title: 'الإثبات في',
        accent: 'التفاصيل.',
        desc: 'منتجات حقيقية ونتائج قابلة للقياس. استكشف مجموعة من الأعمال المصممة لتحقق الأداء.',
        filters: { all: 'الكل', 'web-apps': 'تطبيقات الويب', ecommerce: 'التجارة الإلكترونية', 'ui-ux': 'واجهة وتجربة', saas: 'منصات SaaS', 'graphic-design': 'الإنفوغراف' },
        live: 'عرض الموقع',
        caseStudy: 'دراسة الحالة',
        empty: 'لا توجد عناصر في هذه الفئة حالياً.',
        subTypes: { logo: 'شعار', mockup: 'موكاب', poster: 'ملصق', print: 'مطبوعات' },
        deliverables: 'التسليمات',
        zoom: 'عرض الصورة'
      },      reviews: {
        eyebrow: 'آراء عملائنا',
        title: 'ثقة تُبنى',
        accent: 'بنتائج حقيقية.',
        prev: 'الرأي السابق',
        next: 'الرأي التالي',
        empty: 'لا توجد آراء عملاء حالياً.',
        add: 'أضف رأيك',
        formTitle: 'شارك تجربتك',
        formDesc: 'رأيك يساعد الآخرين على الثقة بـ NOVARISE-DZ. سيظهر بعد المراجعة.',
        name: 'اسمك',
        role: 'المنصب / الشركة',
        rating: 'تقييمك',
        comment: 'تعليقك',
        submit: 'إرسال الرأي',
        sending: 'جارٍ الإرسال…',
        success: 'شكراً لك! تم إرسال رأيك وهو بانتظار الموافقة.',
        errName: 'يرجى إدخال اسمك.',
        errCooldown: 'يرجى الانتظار لحظة قبل إرسال تقييم آخر.',
        errComment: 'يرجى كتابة رأي قصير (10 أحرف على الأقل).',
        errRating: 'يرجى اختيار التقييم.'
      },
      contact: {
        eyebrow: '???? ??????',
        title: '?? ???? ????? ?? ?????',
        accent: '????? ????? ?????????? ????.',
        desc: '?????? ??? ?????? ??????? ? ??? ???? 30 ????? ??? ???? ???? ????? ?????? ????.',
        name: '????',
        namePh: '???? ????',
        email: '?????? ??????????',
        emailPh: 'alex@company.com',
        service: '?????? ????????',
        servicePh: '???? ????',
        country: '??????',
        countryPh: '???? ?????',
        budget: '???? ?????????',
        budgetPh: '???? ???????????',
        budgets: ['??? ?? 2,000$', '2,000$ ? 5,000$', '5,000$ ? 15,000$', '???? ?? 15,000$', '??? / ???????? ????'],
        details: '?????? ???????',
        detailsPh: '?? ???? ???? ?????? ?????? ?????? ??????? ????????...',
        submit: '????? ???? ???????',
        sending: '???? ????????',
        book: '?????? ????????? ?????? ???? 15 ?????',
        reply: '??? ???? 30 ????? ??? ????.',
        emailUs: '?????? ??????',
        phoneLabel: '????? / ??????',
        locationLabel: '??????',
        replyLabel: '??? ?????????',
        fifteenMin: '15 ?????',
        callBtn: '?????',
        whatsappBtn: '??????',
        callOrWhatsapp: '??? ????? ??????? ?????',
        successTitle: '?? ?????? ?????? ? ??? ????? ?????.',
        successBody: '????? ??????? ????. ???? ???? ????????? ?? NOVARISE-DZ ???? 30 ????? ??? ????.',
        errors: { name: '???? ????? ????.', email: '???? ????? ???? ???????? ????.', budget: '???? ?????? ???? ?????????.', details: '???? ?????? ??? ???????? (10 ???? ??? ?????).' }
      },

      footer: {
        tagline: 'Rise Beyond Code. تجارب ويب من الجيل القادم تحوّل الطموح إلى نمو ملموس.',
        navigate: 'التنقل',
        services: 'الخدمات',
        connect: 'تواصل',
        made: 'صُنع لمستقبل الويب.',
        status: 'جميع الأنظمة تعمل بكفاءة · متاحون لمشاريع جديدة',
        copyright: '© 2026 NOVARISE-DZ.'
      }
    }
  };

  const ADMIN_I18N = {
    en: {
      dashboard: 'Overview', all: 'All', services: 'Services', projects: 'Portfolio', reviews: 'Reviews Moderation', leads: 'Leads', settings: 'Settings', contact: 'Contact Settings',
      title: 'Admin Dashboard', subtitle: 'Manage every part of your NOVARISE-DZ portfolio in real time.',
      loginTitle: 'Protected Access', loginDesc: 'Enter your admin password to manage content.', password: 'Password', unlock: 'Unlock Dashboard', wrongPass: 'Incorrect password. Please try again.',
      backSite: 'View Website', logout: 'Lock Panel', stats: { services: 'Active Services', projects: 'Portfolio Items', reviews: 'Approved Reviews', leads: 'New Inquiries', pending: 'Pending Reviews' },
      add: 'Add New', edit: 'Edit', delete: 'Delete', save: 'Save Changes', cancel: 'Cancel', confirmDelete: 'Delete this item permanently?',
      fields: { status: 'Status', active: 'Active', draft: 'Draft', disabled: 'Disabled', enabled: 'Enabled', kind: 'Section', creative: 'Creative (01–06)', b2b: 'B2B / Systems', icon: 'Icon', tags: 'Tags (comma separated)', title: 'Title', description: 'Description', category: 'Category', image: 'Cover Image URL', upload: 'Upload Image', result: 'Client Result Badge', liveUrl: 'Live Portfolio URL', caseUrl: 'Case Study URL', name: 'Client Name', company: 'Company', role: 'Role', rating: 'Star Rating', quote: 'Review / Comment', initials: 'Avatar Initials', color: 'Avatar Color', subType: 'Graphic Sub-type', deliverables: 'Deliverable Tags (comma separated)', featured: 'Featured', order: 'Order' },
      tabs: { content: 'Content', en: 'English', fr: 'Français', ar: 'العربية' },
      emptyLeads: 'No inquiries yet. Submitted contact forms appear here.',
      settingsTitle: 'Settings & Data', changePass: 'Change Admin Password', currentPass: 'Current Password', newPass: 'New Password', savePass: 'Update Password', passUpdated: 'Password updated.', passMismatch: 'Current password is incorrect.',
      exportData: 'Export JSON Backup', importData: 'Import JSON', resetData: 'Reset Demo Data', resetConfirm: 'Reset all content to demo defaults?',
      saved: 'Saved successfully.', deleted: 'Deleted.', demoNotice: 'Client-side demo authentication — connect to a server for production.',
      b2bSection: 'B2B / Systems',
      b2bDesc: 'This section is separate from the main 01–06 creative grid. Disable it to hide it completely from the public site.',
      noImage: 'No image', leadFrom: 'From', budget: 'Budget', message: 'Message', received: 'Received', noItems: 'Nothing here yet. Add your first item.',
      itemsCount: 'items', liveSync: 'Changes sync instantly across all 3 languages',
      approve: 'Approve', reject: 'Reject', pending: 'Pending', approved: 'Approved', rejected: 'Rejected', feature: 'Feature', unfeature: 'Unfeature', featured: 'Featured',
      reviewStatus: 'Review status', source: 'Source', manual: 'Manual', visitor: 'Visitor submission',
      contactSettings: 'Contact Settings', contactDesc: 'Edit the contact details and social links shown on the public website.',
      cEmail: 'Primary Email', cPhone: 'Phone / WhatsApp', cLocation: 'Location / Availability Note', cResponse: 'Response-time Badge', cSocials: 'Social Links', saveContact: 'Save Contact Settings',
      pricingSettings: 'Pricing Notice', pricingDesc: 'Edit the pricing transparency note shown in the Services and Contact sections (EN / FR / AR).', savePricing: 'Save Pricing Notice', pricingDefault: 'Restore default note',
      audioSettings: 'Ambient Music', audioDesc: 'Set a background track for the website (local path like assets/audio/track.mp3 or an https URL). Playback starts only when a visitor clicks Play.', audioUrl: 'Track URL / Path', audioDefault: 'Use default track', audioSave: 'Save Audio Settings', audioPreview: 'Preview',
      subTypes: { logo: 'Logo', mockup: 'Mockup', poster: 'Poster', print: 'Print' }, moveUp: 'Move up', moveDown: 'Move down'
    },
    fr: {
      dashboard: 'Vue d’ensemble', all: 'Tous', services: 'Services', projects: 'Portfolio', reviews: 'Modération des Avis', leads: 'Demandes', settings: 'Paramètres', contact: 'Coordonnées',
      title: 'Tableau de Bord Admin', subtitle: 'Gérez tout votre portfolio NOVARISE-DZ en temps réel.',
      loginTitle: 'Accès Protégé', loginDesc: 'Saisissez votre mot de passe administrateur.', password: 'Mot de passe', unlock: 'Déverrouiller', wrongPass: 'Mot de passe incorrect. Réessayez.',
      backSite: 'Voir le Site', logout: 'Verrouiller', stats: { services: 'Services Actifs', projects: 'Éléments du portfolio', reviews: 'Avis Approuvés', leads: 'Nouvelles Demandes', pending: 'Avis en Attente' },
      add: 'Ajouter', edit: 'Modifier', delete: 'Supprimer', save: 'Enregistrer', cancel: 'Annuler', confirmDelete: 'Supprimer définitivement cet élément ?',
      fields: { status: 'Statut', active: 'Actif', draft: 'Brouillon', disabled: 'Désactivé', enabled: 'Activé', kind: 'Section', creative: 'Créatif (01–06)', b2b: 'B2B / Systèmes', icon: 'Icône', tags: 'Tags (séparés par des virgules)', title: 'Titre', description: 'Description', category: 'Catégorie', image: 'URL de l’image', upload: 'Importer une image', result: 'Badge de Résultat', liveUrl: 'URL du Portfolio', caseUrl: 'URL de l’Étude de Cas', name: 'Nom du Client', company: 'Entreprise', role: 'Fonction', rating: 'Note', quote: 'Avis / Commentaire', initials: 'Initiales', color: 'Couleur de l’Avatar', subType: 'Sous-type Graphique', deliverables: 'Livrables (séparés par des virgules)', featured: 'Mis en avant', order: 'Ordre' },
      tabs: { content: 'Contenu', en: 'English', fr: 'Français', ar: 'العربية' },
      emptyLeads: 'Aucune demande pour le moment.',
      settingsTitle: 'Paramètres & Données', changePass: 'Changer le Mot de Passe', currentPass: 'Mot de Passe Actuel', newPass: 'Nouveau Mot de Passe', savePass: 'Mettre à Jour', passUpdated: 'Mot de passe mis à jour.', passMismatch: 'Le mot de passe actuel est incorrect.',
      exportData: 'Exporter JSON', importData: 'Importer JSON', resetData: 'Réinitialiser les Données', resetConfirm: 'Réinitialiser tout le contenu ?',
      saved: 'Enregistré.', deleted: 'Supprimé.', demoNotice: 'Authentification locale de démonstration — connectez un serveur en production.',
      b2bSection: 'B2B / Systèmes',
      b2bDesc: 'Cette section est séparée de la grille créative principale 01–06. Désactivez-la pour la masquer complètement du site public.',
      noImage: 'Sans image', leadFrom: 'De', budget: 'Budget', message: 'Message', received: 'Reçu', noItems: 'Aucun élément. Ajoutez le premier.',
      itemsCount: 'éléments', liveSync: 'Les modifications se synchronisent instantanément dans les 3 langues',
      approve: 'Approuver', reject: 'Rejeter', pending: 'En attente', approved: 'Approuvé', rejected: 'Rejeté', feature: 'Mettre en avant', unfeature: 'Retirer', featured: 'Mis en avant',
      reviewStatus: 'Statut de l’avis', source: 'Source', manual: 'Manuel', visitor: 'Avis visiteur',
      contactSettings: 'Coordonnées du Site', contactDesc: 'Modifiez les coordonnées et liens sociaux affichés sur le site public.',
      cEmail: 'E-mail Principal', cPhone: 'Téléphone / WhatsApp', cLocation: 'Localisation / Disponibilité', cResponse: 'Badge de Temps de Réponse', cSocials: 'Liens Sociaux', saveContact: 'Enregistrer les Coordonnées',
      pricingSettings: 'Note sur les Tarifs', pricingDesc: 'Modifiez la note de transparence tarifaire affichée dans les sections Services et Contact (FR / EN / AR).', savePricing: 'Enregistrer la Note', pricingDefault: 'Restaurer la note par défaut',
      audioSettings: 'Musique d’ambiance', audioDesc: 'Définissez une piste de fond (chemin local comme assets/audio/track.mp3 ou URL https). La lecture ne démarre que lorsque le visiteur clique sur Lecture.', audioUrl: 'URL / Chemin de la piste', audioDefault: 'Utiliser la piste par défaut', audioSave: 'Enregistrer l’audio', audioPreview: 'Aperçu',
      subTypes: { logo: 'Logo', mockup: 'Maquette', poster: 'Affiche', print: 'Print' }, moveUp: 'Monter', moveDown: 'Descendre'
    },
    ar: {
      dashboard: 'نظرة عامة', all: 'الكل', services: 'الخدمات', projects: 'معرض الأعمال', reviews: 'إدارة الآراء', leads: 'الاستفسارات', settings: 'الإعدادات', contact: 'بيانات التواصل',
      title: 'لوحة تحكم الإدارة', subtitle: 'أدر محتوى موقع NOVARISE-DZ بالكامل في الوقت الفعلي.',
      loginTitle: 'دخول محمي', loginDesc: 'أدخل كلمة مرور الإدارة لإدارة المحتوى.', password: 'كلمة المرور', unlock: 'فتح اللوحة', wrongPass: 'كلمة المرور غير صحيحة. حاول مجدداً.',
      backSite: 'عرض الموقع', logout: 'قفل اللوحة', stats: { services: 'الخدمات النشطة', projects: 'عناصر معرض الأعمال', reviews: 'الآراء المعتمدة', leads: 'الاستفسارات الجديدة', pending: 'آراء بانتظار المراجعة' },
      add: 'إضافة جديد', edit: 'تعديل', delete: 'حذف', save: 'حفظ التغييرات', cancel: 'إلغاء', confirmDelete: 'هل تريد حذف هذا العنصر نهائياً؟',
      fields: { status: 'الحالة', active: 'نشط', draft: 'مسودة', disabled: 'معطّل', enabled: 'مفعّل', kind: 'القسم', creative: 'إبداعي (01–06)', b2b: 'أعمال B2B / أنظمة', icon: 'الأيقونة', tags: 'الوسوم (مفصولة بفاصلة)', title: 'العنوان', description: 'الوصف', category: 'الفئة', image: 'رابط الصورة', upload: 'رفع صورة', result: 'شارة النتيجة', liveUrl: 'رابط المعرض المباشر', caseUrl: 'رابط دراسة الحالة', name: 'اسم العميل', company: 'الشركة', role: 'المنصب', rating: 'التقييم بالنجوم', quote: 'الرأي / التعليق', initials: 'أحرف الاسم', color: 'لون الصورة الرمزية', subType: 'نوع التصميم', deliverables: 'وسوم التسليمات (مفصولة بفاصلة)', featured: 'مميز', order: 'الترتيب' },
      tabs: { content: 'المحتوى', en: 'English', fr: 'Français', ar: 'العربية' },
      emptyLeads: 'لا توجد استفسارات بعد. تظهر هنا نماذج التواصل المرسلة.',
      settingsTitle: 'الإعدادات والبيانات', changePass: 'تغيير كلمة المرور', currentPass: 'كلمة المرور الحالية', newPass: 'كلمة المرور الجديدة', savePass: 'تحديث كلمة المرور', passUpdated: 'تم تحديث كلمة المرور.', passMismatch: 'كلمة المرور الحالية غير صحيحة.',
      exportData: 'تصدير نسخة JSON', importData: 'استيراد JSON', resetData: 'استعادة البيانات التجريبية', resetConfirm: 'هل تريد استعادة كل المحتوى للوضع الافتراضي؟',
      saved: 'تم الحفظ بنجاح.', deleted: 'تم الحذف.', demoNotice: 'مصادقة محلية للعرض التجريبي — اربطها بخادم في الإنتاج.',
      b2bSection: 'أعمال B2B / أنظمة',
      b2bDesc: 'هذا القسم منفصل عن شبكة الخدمات الإبداعية الرئيسية 01–06. عطّله لإخفائه بالكامل من الموقع العام.',
      noImage: 'لا توجد صورة', leadFrom: 'من', budget: 'الميزانية', message: 'الرسالة', received: 'تاريخ الاستلام', noItems: 'لا يوجد شيء بعد. أضف أول عنصر.',
      itemsCount: 'عناصر', liveSync: 'تظهر التعديلات فوراً في اللغات الثلاث',
      approve: 'اعتماد', reject: 'رفض', pending: 'قيد المراجعة', approved: 'معتمد', rejected: 'مرفوض', feature: 'تمييز', unfeature: 'إلغاء التمييز', featured: 'مميز',
      reviewStatus: 'حالة الرأي', source: 'المصدر', manual: 'يدوي', visitor: 'رأي زائر',
      contactSettings: 'إعدادات التواصل', contactDesc: 'عدّل بيانات التواصل وروابط التواصل الاجتماعي الظاهرة في الموقع.',
      cEmail: 'البريد الإلكتروني الأساسي', cPhone: 'الهاتف / واتساب', cLocation: 'الموقع / ملاحظة التوفر', cResponse: 'شارة وقت الاستجابة', cSocials: 'روابط التواصل الاجتماعي', saveContact: 'حفظ إعدادات التواصل',
      pricingSettings: 'ملاحظة الأسعار', pricingDesc: 'عدّل ملاحظة الشفافية في الأسعار المعروضة في قسمي الخدمات والتواصل (عربي / إنجليزي / فرنسي).', savePricing: 'حفظ ملاحظة الأسعار', pricingDefault: 'استعادة النص الافتراضي',
      audioSettings: 'الموسيقى الخلفية', audioDesc: 'حدد مقطعاً صوتياً لخلفية الموقع (مسار محلي مثل assets/audio/track.mp3 أو رابط https). لن يبدأ التشغيل إلا عندما يضغط الزائر تشغيل.', audioUrl: 'رابط / مسار المقطع', audioDefault: 'استخدام المقطع الافتراضي', audioSave: 'حفظ إعدادات الصوت', audioPreview: 'معاينة',
      subTypes: { logo: 'شعار', mockup: 'موكاب', poster: 'ملصق', print: 'مطبوعات' }, moveUp: 'تحريك للأعلى', moveDown: 'تحريك للأسفل'
    }
  };

  const defaultPricingNote = () => ({
    en: 'Pricing varies based on the scope of work and remains largely reasonable and negotiable.',
    fr: 'Les tarifs varient selon la portée du projet et restent globalement raisonnables et négociables.',
    ar: 'تختلف الأسعار حسب طبيعة العمل وحجم المشروع، وهي في الغالب منطقية وقابلة للتفاوض.'
  });

  const defaultAudio = () => ({
    url: 'assets/audio/track.mp3',
    enabled: true,
    label: { en: 'Ambient', fr: 'Ambiance', ar: 'أجواء' }
  });

  const defaultContact = () => ({
    email: 'charafemed13@gmail.com',
    phone: '+213 6 65 63 82 90',
    whatsapp: 'https://wa.me/213665638290',
    location: { en: 'Based in Algeria', fr: 'Bas? en Alg?rie', ar: '????? ?? ???????' },
    responseTime: { en: 'We reply within 30 minutes max.', fr: 'R?ponse en 30 minutes maximum (une demi-heure).', ar: '??? ???? 30 ????? ??? ????.' },
    socials: { instagram: '#', linkedin: '#', github: '#', facebook: '#', tiktok: '#' }
  });

  const seed = () => ({
    version: 3,
    adminPassword: DEFAULT_PASSWORD,
    settings: { contact: defaultContact(), audio: defaultAudio(), pricingNote: defaultPricingNote() },
    services: [
      {
        id: 'svc-1', icon: 'PenTool', status: 'active', kind: 'creative', tags: ['Brand Identity', 'Logo Suite', 'Print-Ready'],
        title: { en: 'Logo & Label Creation', fr: 'Création de Logo & Étiquette', ar: 'تصميم الشعار والملصقات' },
        description: {
          en: 'Signature marks, cohesive visual identities, and print-ready product labels crafted to stand out on every product.',
          fr: 'Signatures visuelles, identités cohérentes et étiquettes produit prêtes à imprimer, conçues pour se démarquer sur chaque produit.',
          ar: 'شعارات مميزة وهويات بصرية متماسكة وملصقات منتجات جاهزة للطباعة مصممة لتبرز على كل منتج.'
        }
      },
      {
        id: 'svc-2', icon: 'Image', status: 'active', kind: 'creative', tags: ['Campaign', 'Social', 'Print'],
        title: { en: 'Poster Design', fr: "Conception d'Affiche", ar: 'تصميم الملصقات الإعلانية' },
        description: {
          en: 'Bold campaign posters and visuals engineered to stop the scroll and command attention.',
          fr: "Affiches de campagne audacieuses et visuels conçus pour arrêter le scroll et capter l'attention.",
          ar: 'ملصقات حملات جريئة ومرئيات مصممة لإيقاف التمرير وجذب الانتباه فوراً.'
        }
      },
      {
        id: 'svc-3', icon: 'Film', status: 'active', kind: 'creative', tags: ['Reels', 'Color Grading', 'Launch Edits'],
        title: { en: 'Photo and Video Editing', fr: 'Montage Photo et Vidéo', ar: 'تحرير الصور والفيديو' },
        description: {
          en: 'Crisp photo grading and high-energy edits built for reels, launches, and creators who want impact.',
          fr: "Retouche photo précise et montages dynamiques pensés pour les reels, les lancements et les créateurs qui veulent de l'impact.",
          ar: 'معالجة صور دقيقة ومونتاج عالي الطاقة مصمم للريلز والإطلاقات وصناع المحتوى الباحثين عن التأثير.'
        }
      },
      {
        id: 'svc-4', icon: 'Sparkles', status: 'active', kind: 'creative', tags: ['Kinetic Type', 'Logo Reveals', 'Transitions'],
        title: { en: 'Motion Graphics & Animation', fr: 'Motion Design & Animation', ar: 'الموشن جرافيك والرسوم المتحركة' },
        description: {
          en: 'Kinetic type, fluid transitions, and logo reveals that turn static messages into momentum.',
          fr: 'Typographie cinétique, transitions fluides et reveals de logo qui transforment un message statique en mouvement.',
          ar: 'تايبوغرافيا حركية وانتقالات سلسة وكشف شعارات يحوّل الرسائل الثابتة إلى حركة مؤثرة.'
        }
      },
      {
        id: 'svc-5', icon: 'Code2', status: 'active', kind: 'creative', tags: ['Landing Pages', 'Responsive', 'Fast'],
        title: { en: 'Website Creation', fr: 'Création de Site Web', ar: 'إنشاء المواقع' },
        description: {
          en: 'Sharp, responsive websites — from landing pages to flagship brand hubs — built for speed and clarity.',
          fr: 'Sites web nets et responsives — des landing pages aux hubs de marque — conçus pour la vitesse et la clarté.',
          ar: 'مواقع ويب حادة ومتجاوبة — من صفحات الهبوط إلى منصات العلامة الرئيسية — مبنية للسرعة والوضوح.'
        }
      },
      {
        id: 'svc-6', icon: 'ShoppingBag', status: 'active', kind: 'creative', tags: ['Storefront', 'Checkout', 'Conversion'],
        title: { en: 'Online Store', fr: 'Boutique en Ligne', ar: 'المتجر الإلكتروني' },
        description: {
          en: 'Conversion-focused storefronts with clean product showcases, effortless checkout, and trust from the first click.',
          fr: 'Boutiques orientées conversion avec vitrines produits soignées, paiement fluide et confiance dès le premier clic.',
          ar: 'متاجر مركزة على التحويل بعرض منتجات نظيف ودفع سهل وثقة من أول نقرة.'
        }
      },
      {
        id: 'svc-7', icon: 'BarChart3', status: 'active', kind: 'b2b', tags: ['KPI Dashboards', 'Automation', 'Reporting'],
        title: { en: 'Nova Ops Intelligence', fr: 'Nova Ops Intelligence', ar: 'Nova Ops Intelligence' },
        description: {
          en: 'Automated reporting workspace turning scattered spreadsheets into real-time KPIs.',
          fr: 'Espace de reporting automatisé qui transforme des tableurs dispersés en KPI en temps réel.',
          ar: 'مساحة تقارير مؤتمتة تحوّل جداول البيانات المتفرقة إلى مؤشرات أداء لحظية.'
        }
      }
    ],
    projects: [
      {
        id: 'prj-1', category: 'web-apps', image: 'img/work-fintrail.svg', order: 0,
        tags: ['Next.js', 'TypeScript', 'Node.js'],
        result: { en: '+150% Sales', fr: '+150% de Ventes', ar: '+150% في المبيعات' },
        liveUrl: 'https://example.com/fintrail', caseUrl: 'https://example.com/fintrail-case',
        title: { en: 'Fintrail Analytics Suite', fr: 'Suite Analytics Fintrail', ar: 'منصة فينترايل للتحليلات' },
        description: {
          en: 'A real-time financial dashboard rebuilt for clarity and speed, turning sign-ups into activated accounts.',
          fr: 'Un tableau de bord financier en temps réel repensé pour la clarté et la vitesse.',
          ar: 'لوحة تحليلات مالية فورية أُعيد تصميمها للوضوح والسرعة لرفع تفعيل الحسابات.'
        }
      },
      {
        id: 'prj-2', category: 'ecommerce', image: 'img/work-atelier.svg', order: 1,
        tags: ['Next.js', 'Stripe', 'Tailwind'],
        result: { en: '0.4s Page Load', fr: 'Chargement 0,4s', ar: 'تحميل خلال 0.4 ث' },
        liveUrl: 'https://example.com/atelier', caseUrl: 'https://example.com/atelier-case',
        title: { en: 'Atelier Nord Storefront', fr: 'Boutique Atelier Nord', ar: 'متجر أتيليه نورد' },
        description: {
          en: 'Editorial headless commerce with instant checkout, sub-second loads, and a 2.3x mobile conversion lift.',
          fr: 'Commerce headless éditorial avec paiement instantané et conversion mobile multipliée par 2,3.',
          ar: 'تجارة إلكترونية تحريرية بدفع فوري وتحميل فائق السرعة وضاعفة تحويل الهاتف 2.3 مرة.'
        }
      },
      {
        id: 'prj-3', category: 'ui-ux', image: 'img/work-orbit.svg', order: 2,
        tags: ['Figma', 'Design System', 'Prototype'],
        result: { en: '4.9★ User Rating', fr: 'Note Utilisateurs 4,9★', ar: 'تقييم المستخدمين 4.9★' },
        liveUrl: 'https://example.com/orbit', caseUrl: 'https://example.com/orbit-case',
        title: { en: 'Orbit Health App', fr: 'Application Orbit Health', ar: 'تطبيق أوربيت للصحة' },
        description: {
          en: 'End-to-end product design and interactive prototype for a telehealth platform serving 120k+ patients.',
          fr: 'Design produit complet et prototype interactif pour une plateforme de télésanté.',
          ar: 'تصميم منتج متكامل ونموذج تفاعلي لمنصة رعاية صحية عن بُعد تخدم أكثر من 120 ألف مريض.'
        }
      },
      {
        id: 'prj-4', category: 'saas', image: 'img/work-cloudforge.svg', order: 3,
        tags: ['React', 'Docker', 'PostgreSQL'],
        result: { en: '99.99% Uptime', fr: '99,99% Disponibilité', ar: 'جاهزية 99.99%' },
        liveUrl: 'https://example.com/cloudforge', caseUrl: 'https://example.com/cloudforge-case',
        title: { en: 'CloudForge Control Plane', fr: 'CloudForge Control Plane', ar: 'منصة كلاودفورج' },
        description: {
          en: 'Multi-tenant SaaS control plane with role-based access, live telemetry, and one-click deployments.',
          fr: 'Console SaaS multi-tenant avec gestion des rôles, télémétrie en direct et déploiement en un clic.',
          ar: 'لوحة تحكم SaaS متعددة المستأجرين بصلاحيات دقيقة وبيانات مباشرة ونشر بنقرة واحدة.'
        }
      },
      {
        id: 'prj-5', category: 'saas', image: 'img/work-nova.svg', order: 4,
        tags: ['Next.js', 'Python', 'AWS'],
        result: { en: '10x Faster Reporting', fr: 'Rapports 10x plus Rapides', ar: 'تقارير أسرع 10 مرات' },
        liveUrl: 'https://example.com/nova', caseUrl: 'https://example.com/nova-case',
        title: { en: 'Nova Ops Intelligence', fr: 'Nova Ops Intelligence', ar: 'نوفا للذكاء التشغيلي' },
        description: {
          en: 'Automated reporting workspace that transformed scattered spreadsheets into live executive insights.',
          fr: 'Espace de reporting automatisé transformant des tableurs dispersés en indicateurs temps réel.',
          ar: 'مساحة تقارير مؤتمتة حوّلت الجداول المتفرقة إلى رؤى تنفيذية فورية.'
        }
      },
      {
        id: 'prj-6', category: 'web-apps', image: 'img/work-pulse.svg', order: 5,
        tags: ['React', 'Tailwind', 'Vercel'],
        result: { en: 'Lighthouse 100', fr: 'Lighthouse 100', ar: 'لايتهاوس 100' },
        liveUrl: 'https://example.com/pulse', caseUrl: 'https://example.com/pulse-case',
        title: { en: 'Pulse Booking Engine', fr: 'Moteur de Réservation Pulse', ar: 'محرك حجوزات بالس' },
        description: {
          en: 'Instant scheduling engine with timezone intelligence, automated reminders, and zero-friction checkout.',
          fr: 'Moteur de réservation instantané avec gestion des fuseaux et rappels automatisés.',
          ar: 'محرك حجوزات فوري يدعم المناطق الزمنية والتذكيرات التلقائية وتجربة دفع بلا تعقيد.'
        }
      },
      {
        id: 'prj-7', category: 'graphic-design', subType: 'logo', image: 'img/work-nova.svg', order: 6,
        tags: ['Brand Identity', 'Vector', 'Guidelines'],
        deliverables: ['Logo suite', 'Color system', 'Brand guide'],
        result: { en: 'Full Brand Identity', fr: 'Identité Complète', ar: 'هوية بصرية كاملة' },
        liveUrl: '', caseUrl: '',
        title: { en: 'NovaRise Brand Mark', fr: 'Marque NovaRise', ar: 'شعار وهوية NovaRise' },
        description: {
          en: 'A bold neon identity system with logo variants, color rules, and social-ready assets for a tech studio.',
          fr: 'Un système d’identité néon audacieux avec variantes de logo, règles couleur et assets sociaux.',
          ar: 'نظام هوية نيون جريء يتضمن نسخ الشعار وقواعد الألوان وأصول جاهزة للسوشيال.'
        }
      },
      {
        id: 'prj-8', category: 'graphic-design', subType: 'poster', image: 'img/work-orbit.svg', order: 7,
        tags: ['Poster', 'Campaign', 'Social'],
        deliverables: ['Poster A2', 'Social cutdowns', 'Print-ready PDF'],
        result: { en: 'Campaign Launch Kit', fr: 'Kit de Lancement', ar: 'حزمة إطلاق حملة' },
        liveUrl: '', caseUrl: '',
        title: { en: 'Orbit Launch Poster', fr: 'Affiche Lancement Orbit', ar: 'ملصق إطلاق Orbit' },
        description: {
          en: 'High-impact launch poster and social adaptations built around a dark neon visual language.',
          fr: 'Affiche de lancement à fort impact et déclinaisons sociales dans un univers néon sombre.',
          ar: 'ملصق إطلاق عالي التأثير مع نسخ للسوشيال بلغة بصرية نيون داكنة.'
        }
      },
      {
        id: 'prj-9', category: 'graphic-design', subType: 'mockup', image: 'img/work-atelier.svg', order: 8,
        tags: ['Packaging', '3D Mockup', 'Print'],
        deliverables: ['Box packaging', 'Sleeve design', '3D mockups'],
        result: { en: 'Retail Ready Pack', fr: 'Pack Prêt Commerce', ar: 'تغليف جاهز للتجزئة' },
        liveUrl: '', caseUrl: '',
        title: { en: 'Atelier Packaging Set', fr: 'Packaging Atelier', ar: 'تغليف Atelier' },
        description: {
          en: 'Premium packaging and print mockups with angled presentation and production-ready specifications.',
          fr: 'Packaging premium et mockups print avec présentation inclinée et specs prêtes pour impression.',
          ar: 'تغليف فاخر ونماذج مطبوعات بزوايا عرض احترافية ومواصفات جاهزة للطباعة.'
        }
      }
    ],
    testimonials: [
      {
        id: 'tst-1', name: 'Amelia Mercer', company: 'Fintrail', initials: 'AM', color: '#7B5CFF', rating: 5, status: 'approved', featured: true, source: 'manual', createdAt: '2026-01-10T10:00:00Z',
        role: { en: 'Founder & CEO', fr: 'Fondatrice & CEO', ar: 'المؤسسة والمديرة التنفيذية' },
        quote: {
          en: 'NOVARISE-DZ transformed our business. Our new platform loads in under 0.4s and sales jumped 150% in two months. Their craft and communication are exceptional.',
          fr: 'NOVARISE-DZ a transformé notre entreprise. La nouvelle plateforme charge en moins de 0,4 s et les ventes ont bondi de 150 % en deux mois.',
          ar: 'غيّرت NOVARISE-DZ أعمالنا بالكامل. منصتنا الجديدة تُحمّل في أقل من 0.4 ثانية وارتفعت المبيعات 150% خلال شهرين.'
        }
      },
      {
        id: 'tst-2', name: 'Julien Laurent', company: 'Atelier Nord', initials: 'JL', color: '#38BDF8', rating: 5, status: 'approved', featured: false, source: 'manual', createdAt: '2026-01-12T10:00:00Z',
        role: { en: 'Managing Director', fr: 'Directeur Général', ar: 'المدير العام' },
        quote: {
          en: 'They engineered a storefront that is both stunning and blisteringly fast. Checkout friction disappeared and mobile revenue more than doubled.',
          fr: 'Ils ont conçu une boutique à la fois sublime et ultra-rapide. Les frictions de paiement ont disparu et le chiffre d’affaires mobile a plus que doublé.',
          ar: 'صمموا متجراً أنيقاً وسريعاً بشكل مذهل. اختفت عوائق الدفع وتضاعفت إيرادات الهاتف أكثر من مرتين.'
        }
      },
      {
        id: 'tst-3', name: 'Sara Kheir', company: 'Orbit Health', initials: 'SK', color: '#F59E0B', rating: 5, status: 'approved', featured: false, source: 'manual', createdAt: '2026-01-14T10:00:00Z',
        role: { en: 'Head of Product', fr: 'Responsable Produit', ar: 'مديرة المنتج' },
        quote: {
          en: 'From discovery to launch, NOVARISE-DZ felt like an extension of our team. Their design system gave our product a whole new identity.',
          fr: 'De la découverte au lancement, NOVARISE-DZ a été le prolongement de notre équipe. Leur système de design a donné une nouvelle identité à notre produit.',
          ar: 'من الاكتشاف حتى الإطلاق، كان فريق NOVARISE-DZ جزءاً من فريقنا. منظومة التصميم منحت منتجنا هوية جديدة كلياً.'
        }
      },
      {
        id: 'tst-4', name: 'Daniel Novak', company: 'CloudForge', initials: 'DN', color: '#34D399', rating: 5, status: 'approved', featured: false, source: 'manual', createdAt: '2026-01-16T10:00:00Z',
        role: { en: 'CTO', fr: 'Directeur Technique', ar: 'المدير التقني' },
        quote: {
          en: 'Rare to find a studio that cares equally about architecture and aesthetics. Lighthouse 100 across the board and a flawless handover.',
          fr: 'Rare de trouver un studio qui soigne autant l’architecture que l’esthétique. Lighthouse 100 partout et une transmission irréprochable.',
          ar: 'نادراً ما تجد فريقاً يهتم بالبنية التقنية والجماليات بالقدر نفسه. لايتهاوس 100 في كل الصفحات وتسليم احترافي بلا عيوب.'
        }
      }
    ],
    leads: []
  });

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function tr(value, lang, fallbackLang) {
    if (value == null) return '';
    if (typeof value === 'string') return value;
    return value[lang] || value[fallbackLang || 'en'] || value.ar || value.fr || '';
  }
  const emptyTr = () => ({ en: '', fr: '', ar: '' });

  function normalizeContact(input) {
    const d = defaultContact();
    const c = (input && typeof input === 'object') ? input : {};
    const loc = c.location && typeof c.location === 'object' ? c.location : { en: c.location || d.location.en, fr: d.location.fr, ar: d.location.ar };
    const rt = c.responseTime && typeof c.responseTime === 'object' ? c.responseTime : { en: c.responseTime || d.responseTime.en, fr: d.responseTime.fr, ar: d.responseTime.ar };
    return {
      ...d,
      ...c,
      location: { ...d.location, ...loc },
      responseTime: { ...d.responseTime, ...rt },
      socials: { ...d.socials, ...(c.socials || {}) }
    };
  }

  function normalizeService(svc, i) {
    const d = { id: 'svc-' + (i + 1), icon: 'Code2', status: 'active', kind: 'creative', tags: [], title: emptyTr(), description: emptyTr() };
    const out = { ...d, ...(svc || {}) };
    out.status = out.status === 'active' ? 'active' : 'disabled';
    out.kind = out.kind === 'b2b' ? 'b2b' : 'creative';
    out.tags = Array.isArray(out.tags) ? out.tags : [];
    out.title = typeof out.title === 'string' ? { en: out.title, fr: out.title, ar: out.title } : { ...emptyTr(), ...(out.title || {}) };
    out.description = typeof out.description === 'string' ? { en: out.description, fr: out.description, ar: out.description } : { ...emptyTr(), ...(out.description || {}) };
    return out;
  }

  function normalizeProject(p, i) {
    const d = { id: 'prj-' + (i + 1), category: 'web-apps', image: '', tags: [], deliverables: [], result: emptyTr(), liveUrl: '', caseUrl: '', title: emptyTr(), description: emptyTr(), subType: 'logo', order: i };
    const out = { ...d, ...(p || {}) };
    out.order = Number(out.order) || i;
    out.tags = Array.isArray(out.tags) ? out.tags : [];
    out.deliverables = Array.isArray(out.deliverables) ? out.deliverables : [];
    out.title = typeof out.title === 'string' ? { en: out.title, fr: out.title, ar: out.title } : { ...emptyTr(), ...(out.title || {}) };
    out.description = typeof out.description === 'string' ? { en: out.description, fr: out.description, ar: out.description } : { ...emptyTr(), ...(out.description || {}) };
    out.result = typeof out.result === 'string' ? { en: out.result, fr: out.result, ar: out.result } : { ...emptyTr(), ...(out.result || {}) };
    if (out.category !== 'graphic-design') delete out.subType;
    else out.subType = SUB_VALID(out.subType);
    return out;
  }

  function SUB_VALID(st) {
    return ['logo', 'mockup', 'poster', 'print'].includes(st) ? st : 'logo';
  }

  function normalizeReview(r, i) {
    const d = { id: 'tst-' + (i + 1), name: '', company: '', initials: '', color: '#7B5CFF', rating: 5, status: 'approved', featured: false, source: 'manual', createdAt: new Date().toISOString(), role: emptyTr(), quote: emptyTr() };
    const out = { ...d, ...(r || {}) };
    out.rating = Math.max(1, Math.min(5, Number(out.rating) || 5));
    out.status = ['pending', 'approved', 'rejected'].includes(out.status) ? out.status : 'approved';
    out.source = out.source === 'visitor' ? 'visitor' : 'manual';
    out.featured = !!out.featured;
    out.role = typeof out.role === 'string' ? { en: out.role, fr: out.role, ar: out.role } : { ...emptyTr(), ...(out.role || {}) };
    out.quote = typeof out.quote === 'string' ? { en: out.quote, fr: out.quote, ar: out.quote } : { ...emptyTr(), ...(out.quote || {}) };
    out.initials = out.initials || (out.name || 'N').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
    return out;
  }

  function normalizePricingNote(input) {
    const d = defaultPricingNote();
    if (typeof input === 'string' && input.trim()) return { ...d, en: input, fr: input, ar: input };
    return { ...d, ...((input && typeof input === 'object') ? input : {}) };
  }

  function normalizeAudio(input) {
    const d = defaultAudio();
    const a = (input && typeof input === 'object') ? input : {};
    return { ...d, ...a, url: ((a.url || d.url || '') + '').trim() || d.url, enabled: a.enabled !== false };
  }

  const REBRAND_SKIP_KEYS = new Set(['image', 'url', 'liveUrl', 'caseUrl', 'email', 'adminPassword', 'password', 'color', 'id', 'icon', 'status', 'kind', 'category', 'subType', 'source', 'budget', 'createdAt']);
  function rebrandValue(value, key) {
    if (REBRAND_SKIP_KEYS.has(key)) return value;
    if (typeof value === 'string') {
      if (/@|^https?:|^mailto:|^data:|^assets\//i.test(value.trim())) return value;
      return value.replace(/\bNovarise\b/g, 'NOVARISE-DZ');
    }
    if (Array.isArray(value)) return value.map(v => rebrandValue(v, key));
    if (value && typeof value === 'object') {
      const out = {};
      for (const k of Object.keys(value)) out[k] = rebrandValue(value[k], k);
      return out;
    }
    return value;
  }

  function normalizeData(data) {
    const base = seed();
    const d = data || {};
    const rawPass = d.adminPassword;
    // Upgrade cached default-password hashes so the current default password applies.
    const adminPassword = rawPass === 'h:gmetd0-4enxve'
      ? DEFAULT_PASSWORD_HASH
      : (typeof rawPass === 'string' && rawPass.indexOf('h:') === 0)
        ? rawPass
        : (typeof rawPass === 'string' && rawPass.length > 0 ? passHash(rawPass) : DEFAULT_PASSWORD_HASH);
    const next = {
      ...base,
      ...d,
      adminPassword,
      settings: { ...base.settings, ...(d.settings || {}), contact: normalizeContact((d.settings && d.settings.contact) || d.contact), audio: normalizeAudio((d.settings && d.settings.audio) || d.audio), pricingNote: normalizePricingNote((d.settings && d.settings.pricingNote) || d.pricingNote) },
      services: (Array.isArray(d.services) ? d.services : base.services).map(normalizeService),
      projects: (Array.isArray(d.projects) ? d.projects : base.projects).map(normalizeProject),
      testimonials: (Array.isArray(d.testimonials) ? d.testimonials : base.testimonials).map(normalizeReview),
      leads: Array.isArray(d.leads) ? d.leads : []
    };
    return rebrandValue(next, '');
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return normalizeData(seed());
      const parsed = JSON.parse(raw);
      const normalized = normalizeData(parsed);
      // Persist one-time migrations (e.g. legacy plaintext password) without firing a sync event.
      if (JSON.stringify(parsed) !== JSON.stringify(normalized)) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      }
      return normalized;
    } catch (e) {
      return normalizeData(seed());
    }
  }
  function save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      window.dispatchEvent(new CustomEvent('novarise:data'));
      return true;
    } catch (e) {
      return false;
    }
  }

  function defaultServiceOptions() {
    return [
      { value: '01-logo-label', label: { en: '01 ? Logo & Label Creation', fr: "01 ? Cr?ation de Logo & ?tiquette", ar: '01 ? ????? ?????? ?????????' } },
      { value: '02-poster', label: { en: '02 ? Poster Design', fr: "02 ? Conception d'Affiche", ar: '02 ? ????? ???????????' } },
      { value: '03-photo-video', label: { en: '03 ? Photo and Video Editing', fr: '03 ? Montage Photo et Vid?o', ar: '03 ? ????? ????? ????????' } },
      { value: '04-motion', label: { en: '04 ? Motion Graphics & Animation', fr: '04 ? Motion Design & Animation', ar: '04 ? ?????? ?????? ?????????' } },
      { value: '05-website', label: { en: '05 ? Website Creation', fr: '05 ? Cr?ation de Site Web', ar: '05 ? ????? ???????' } },
      { value: '06-store', label: { en: '06 ? Online Store', fr: '06 ? Boutique en Ligne', ar: '06 ? ?????? ??????????' } },
      { value: 'b2b-nova-ops', label: { en: 'B2B ? Nova Ops Intelligence', fr: 'B2B ? Nova Ops Intelligence', ar: 'B2B ? Nova Ops Intelligence' } }
    ];
  }
  function defaultCountries() {
    return [
      { value: 'DZ', label: { en: 'Algeria', fr: 'Alg?rie', ar: '???????' } },
      { value: 'MA', label: { en: 'Morocco', fr: 'Maroc', ar: '??????' } },
      { value: 'TN', label: { en: 'Tunisia', fr: 'Tunisie', ar: '????' } },
      { value: 'EG', label: { en: 'Egypt', fr: '?gypte', ar: '???' } },
      { value: 'SA', label: { en: 'Saudi Arabia', fr: 'Arabie saoudite', ar: '????????' } },
      { value: 'AE', label: { en: 'United Arab Emirates', fr: '?mirats arabes unis', ar: '????????? ???????' } },
      { value: 'QA', label: { en: 'Qatar', fr: 'Qatar', ar: '???' } },
      { value: 'KW', label: { en: 'Kuwait', fr: 'Kowe?t', ar: '??????' } },
      { value: 'BH', label: { en: 'Bahrain', fr: 'Bahre?n', ar: '???????' } },
      { value: 'OM', label: { en: 'Oman', fr: 'Oman', ar: '?????' } },
      { value: 'JO', label: { en: 'Jordan', fr: 'Jordanie', ar: '??????' } },
      { value: 'LB', label: { en: 'Lebanon', fr: 'Liban', ar: '?????' } },
      { value: 'IQ', label: { en: 'Iraq', fr: 'Irak', ar: '??????' } },
      { value: 'LY', label: { en: 'Libya', fr: 'Libye', ar: '?????' } },
      { value: 'PS', label: { en: 'Palestine', fr: 'Palestine', ar: '??????' } },
      { value: 'FR', label: { en: 'France', fr: 'France', ar: '?????' } },
      { value: 'BE', label: { en: 'Belgium', fr: 'Belgique', ar: '??????' } },
      { value: 'DE', label: { en: 'Germany', fr: 'Allemagne', ar: '???????' } },
      { value: 'ES', label: { en: 'Spain', fr: 'Espagne', ar: '???????' } },
      { value: 'IT', label: { en: 'Italy', fr: 'Italie', ar: '???????' } },
      { value: 'GB', label: { en: 'United Kingdom', fr: 'Royaume-Uni', ar: '????????' } },
      { value: 'NL', label: { en: 'Netherlands', fr: 'Pays-Bas', ar: '??????' } },
      { value: 'CH', label: { en: 'Switzerland', fr: 'Suisse', ar: '??????' } },
      { value: 'CA', label: { en: 'Canada', fr: 'Canada', ar: '????' } },
      { value: 'US', label: { en: 'United States', fr: '?tats-Unis', ar: '?????????' } },
      { value: 'TR', label: { en: 'Turkey', fr: 'Turquie', ar: '?????' } },
      { value: 'SE', label: { en: 'Sweden', fr: 'Su?de', ar: '??????' } },
      { value: 'PT', label: { en: 'Portugal', fr: 'Portugal', ar: '????????' } },
      { value: 'IE', label: { en: 'Ireland', fr: 'Irlande', ar: '???????' } },
      { value: 'OTHER', label: { en: 'Other (Worldwide)', fr: 'Autre (International)', ar: '???? (??? ??????)' } }
    ];
  }

  window.NV = {
    I18N, ADMIN_I18N, seed, load, save, tr, clone, emptyTr, normalizeData, normalizeService,
    asset, BASE, DEFAULT_PASSWORD, DEFAULT_PASSWORD_HASH, passHash, STORAGE_KEY, defaultAudio, defaultContact, defaultPricingNote, defaultServiceOptions, defaultCountries
  };
})();
