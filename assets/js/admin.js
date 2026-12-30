/* NOVARISE-DZ — protected multilingual admin dashboard (JSX source) */
(function () {
  'use strict';

  const {
    useState,
    useEffect,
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
    LangSwitch,
    applyDocumentLang,
    useStore
  } = UI;
  const ICON_CHOICES = ['Code2', 'PenTool', 'ShoppingBag', 'Gauge', 'Globe', 'Layers', 'Cpu', 'Palette', 'Rocket', 'Zap', 'ShieldCheck', 'BarChart3', 'ShoppingCart', 'Smartphone', 'Database', 'Workflow', 'Sparkles', 'Terminal'];
  const CATEGORIES = ['web-apps', 'ecommerce', 'ui-ux', 'saas', 'graphic-design'];
  const SUB_TYPES = ['logo', 'mockup', 'poster', 'print'];
  const uid = prefix => prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const tr = (v, lang) => NV.tr(v, lang);
  function Admin() {
    const [data, setData] = useStore();
    const [lang, setLang] = useState(() => localStorage.getItem('novarise-lang') || 'en');
    const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem('novarise_admin_unlocked') === '1');
    const [passInput, setPassInput] = useState('');
    const [passError, setPassError] = useState('');
    const [tab, setTab] = useState('overview');
    const [reviewFilter, setReviewFilter] = useState('all');
    const [editing, setEditing] = useState(null); // { kind, item }
    const [toast, setToast] = useState('');
    const [curPass, setCurPass] = useState('');
    const [newPass, setNewPass] = useState('');
    const importRef = useRef(null);
    const lastAction = useRef(0);
    const t = NV.ADMIN_I18N[lang] || NV.ADMIN_I18N.en;
    const siteT = NV.I18N[lang] || NV.I18N.en;
    useEffect(() => {
      applyDocumentLang(lang);
      localStorage.setItem('novarise-lang', lang);
    }, [lang]);
    useEffect(() => {
      document.title = 'NOVARISE-DZ | ' + t.title;
    }, [t]);
    useEffect(() => {
      if (!toast) return;
      const id = setTimeout(() => setToast(''), 2600);
      return () => clearTimeout(id);
    }, [toast]);
    const update = next => {
      setData(next);
      NV.save(next);
    };
    const notify = msg => setToast(msg);
    const unlock = e => {
      if (e) e.preventDefault();
      if (Date.now() - lastAction.current < 250) return;
      lastAction.current = Date.now();
      if (passInput === (data.adminPassword || NV.DEFAULT_PASSWORD)) {
        sessionStorage.setItem('novarise_admin_unlocked', '1');
        setUnlocked(true);
        setPassError('');
      } else {
        setPassError(t.wrongPass);
      }
    };
    const lock = () => {
      sessionStorage.removeItem('novarise_admin_unlocked');
      setUnlocked(false);
      setPassInput('');
    };
    const keyFor = kind => kind === 'review' ? 'testimonials' : kind === 'graphic' ? 'projects' : kind + 's';
    const upsert = (kind, item) => {
      const key = keyFor(kind);
      const exists = (data[key] || []).some(x => x.id === item.id);
      const list = exists ? data[key].map(x => x.id === item.id ? item : x) : [item, ...(data[key] || [])];
      if (kind === 'project' || kind === 'graphic') {
        list.forEach((p, i) => {
          if (p.order == null) p.order = i;
        });
      }
      update({
        ...data,
        [key]: list
      });
      setEditing(null);
      notify(t.saved);
    };
    const remove = (kind, id) => {
      if (!window.confirm(t.confirmDelete)) return;
      const key = keyFor(kind);
      update({
        ...data,
        [key]: (data[key] || []).filter(x => x.id !== id)
      });
      notify(t.deleted);
    };
    const toggleService = id => {
      const services = (data.services || []).map(s => s.id === id ? {
        ...s,
        status: s.status === 'disabled' ? 'active' : 'disabled'
      } : s);
      update({
        ...data,
        services
      });
    };
    const moveGraphic = (id, dir) => {
      const list = data.projects.map((p, i) => ({
        ...p,
        order: p.order != null ? p.order : i
      })).filter(p => p.category === 'graphic-design').sort((a, b) => a.order - b.order);
      const idx = list.findIndex(x => x.id === id);
      const to = idx + dir;
      if (idx < 0 || to < 0 || to >= list.length) return;
      const curOrder = list[idx].order;
      list[idx] = {
        ...list[idx],
        order: list[to].order
      };
      list[to] = {
        ...list[to],
        order: curOrder
      };
      const orderMap = {};
      list.forEach(p => {
        orderMap[p.id] = p.order;
      });
      update({
        ...data,
        projects: data.projects.map((p, i) => orderMap[p.id] !== undefined ? {
          ...p,
          order: orderMap[p.id]
        } : p)
      });
      notify(t.saved);
    };
    const setReviewStatus = (id, status) => {
      update({
        ...data,
        testimonials: (data.testimonials || []).map(r => r.id === id ? {
          ...r,
          status
        } : r)
      });
      notify(t.saved);
    };
    const toggleFeature = id => {
      update({
        ...data,
        testimonials: (data.testimonials || []).map(r => r.id === id ? {
          ...r,
          featured: !r.featured
        } : r)
      });
      notify(t.saved);
    };
    const removeLead = id => {
      if (!window.confirm(t.confirmDelete)) return;
      update({
        ...data,
        leads: (data.leads || []).filter(x => x.id !== id)
      });
      notify(t.deleted);
    };
    const exportData = () => {
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json'
      });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'novarise-backup.json';
      a.click();
      URL.revokeObjectURL(a.href);
    };
    const importData = e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed || !Array.isArray(parsed.services) || !Array.isArray(parsed.projects)) throw new Error('invalid');
          update({
            ...NV.seed(),
            ...parsed
          });
          notify(t.saved);
        } catch (err) {
          notify(t.wrongPass);
        }
      };
      reader.readAsText(file);
    };
    const changePass = e => {
      if (e) e.preventDefault();
      if (Date.now() - lastAction.current < 250) return;
      lastAction.current = Date.now();
      if (curPass !== (data.adminPassword || NV.DEFAULT_PASSWORD)) {
        notify(t.passMismatch);
        return;
      }
      if (newPass.length < 6) {
        notify(t.wrongPass);
        return;
      }
      update({
        ...data,
        adminPassword: newPass
      });
      setCurPass('');
      setNewPass('');
      notify(t.passUpdated);
    };
    const resetDemo = () => {
      if (!window.confirm(t.resetConfirm)) return;
      update(NV.seed());
      notify(t.saved);
    };

    /* ---------- Multi-language text field ---------- */
    function TriField({
      label,
      value,
      onChange,
      multiline = false,
      placeholder = ''
    }) {
      const [active, setActive] = useState('en');
      const val = value || NV.emptyTr();
      return /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, label), /*#__PURE__*/React.createElement("div", {
        className: "tri-tabs"
      }, ['en', 'fr', 'ar'].map(c => /*#__PURE__*/React.createElement("button", {
        key: c,
        type: "button",
        className: active === c ? 'is-active' : '',
        onClick: () => setActive(c)
      }, NV.I18N[c].label))), multiline ? /*#__PURE__*/React.createElement("textarea", {
        rows: "3",
        dir: active === 'ar' ? 'rtl' : 'ltr',
        value: val[active] || '',
        placeholder: placeholder,
        onChange: e => onChange({
          ...val,
          [active]: e.target.value
        })
      }) : /*#__PURE__*/React.createElement("input", {
        type: "text",
        dir: active === 'ar' ? 'rtl' : 'ltr',
        value: val[active] || '',
        placeholder: placeholder,
        onChange: e => onChange({
          ...val,
          [active]: e.target.value
        })
      }));
    }

    /* ---------- Service editor ---------- */
    function ServiceEditor({
      item
    }) {
      const [f, setF] = useState(() => item ? NV.clone(item) : {
        id: uid('svc'),
        icon: 'Code2',
        status: 'active',
        kind: 'creative',
        tags: [],
        title: NV.emptyTr(),
        description: NV.emptyTr()
      });
      const [tags, setTags] = useState((f.tags || []).join(', '));
      const save = e => {
        e.preventDefault();
        upsert('service', {
          ...f,
          status: f.status === 'disabled' ? 'disabled' : 'active',
          kind: f.kind === 'b2b' ? 'b2b' : 'creative',
          tags: tags.split(',').map(s => s.trim()).filter(Boolean)
        });
      };
      return /*#__PURE__*/React.createElement(motion.form, {
        className: "admin-editor",
        onSubmit: save,
        initial: {
          opacity: 0,
          y: 12
        },
        animate: {
          opacity: 1,
          y: 0
        }
      }, /*#__PURE__*/React.createElement("div", {
        className: "admin-editor-head"
      }, /*#__PURE__*/React.createElement("h3", null, item ? t.edit : t.add, " \xB7 ", t.services)), /*#__PURE__*/React.createElement("div", {
        className: "admin-grid-3"
      }, /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, t.fields.icon), /*#__PURE__*/React.createElement("select", {
        value: f.icon,
        onChange: e => setF({
          ...f,
          icon: e.target.value
        })
      }, ICON_CHOICES.map(ic => /*#__PURE__*/React.createElement("option", {
        key: ic,
        value: ic
      }, ic)))), /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, t.fields.status), /*#__PURE__*/React.createElement("select", {
        value: f.status === 'disabled' ? 'disabled' : 'active',
        onChange: e => setF({
          ...f,
          status: e.target.value
        })
      }, /*#__PURE__*/React.createElement("option", {
        value: "active"
      }, t.fields.active, " / ", t.fields.enabled || t.fields.active), /*#__PURE__*/React.createElement("option", {
        value: "disabled"
      }, t.fields.disabled || 'Disabled'))), /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, t.fields.kind), /*#__PURE__*/React.createElement("select", {
        value: f.kind === 'b2b' ? 'b2b' : 'creative',
        onChange: e => setF({
          ...f,
          kind: e.target.value
        })
      }, /*#__PURE__*/React.createElement("option", {
        value: "creative"
      }, t.fields.creative), /*#__PURE__*/React.createElement("option", {
        value: "b2b"
      }, t.fields.b2b)))), /*#__PURE__*/React.createElement(TriField, {
        label: t.fields.title,
        value: f.title,
        onChange: v => setF({
          ...f,
          title: v
        })
      }), /*#__PURE__*/React.createElement(TriField, {
        label: t.fields.description,
        value: f.description,
        onChange: v => setF({
          ...f,
          description: v
        }),
        multiline: true
      }), /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, t.fields.tags), /*#__PURE__*/React.createElement("input", {
        value: tags,
        onChange: e => setTags(e.target.value),
        placeholder: "Brand Identity, Logo Suite, Print-Ready"
      })), /*#__PURE__*/React.createElement("div", {
        className: "admin-editor-actions"
      }, /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "btn btn--glass btn--sm",
        onClick: () => setEditing(null)
      }, t.cancel), /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "btn btn--glow btn--sm",
        onClick: save
      }, t.save)));
    }

    /* ---------- Image upload helper ---------- */
    function useImageUpload(setF) {
      const [uploading, setUploading] = useState(false);
      const handleImage = e => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            const scale = Math.min(1, 1000 / Math.max(img.width, img.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
            setF(prev => ({
              ...prev,
              image: canvas.toDataURL('image/jpeg', 0.78)
            }));
            setUploading(false);
          };
          img.onerror = () => setUploading(false);
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      };
      return [uploading, handleImage];
    }

    /* ---------- Project / Graphic Design editor ---------- */
    function ProjectEditor({
      item,
      fixedCategory,
      allowedCategories
    }) {
      const initCat = fixedCategory || (item ? item.category : 'web-apps');
      const catOptions = allowedCategories || CATEGORIES;
      const [f, setF] = useState(() => item ? NV.clone(item) : {
        id: uid('prj'),
        category: initCat,
        subType: 'logo',
        image: '',
        tags: [],
        deliverables: [],
        result: NV.emptyTr(),
        liveUrl: '',
        caseUrl: '',
        title: NV.emptyTr(),
        description: NV.emptyTr(),
        order: (data.projects || []).length
      });
      const [tags, setTags] = useState((f.tags || []).join(', '));
      const [deliverables, setDeliverables] = useState((f.deliverables || []).join(', '));
      const fileRef = useRef(null);
      const [uploading, handleImage] = useImageUpload(setF);
      const isGraphic = f.category === 'graphic-design';
      const save = e => {
        if (e) e.preventDefault();
        const clean = {
          ...f,
          tags: tags.split(',').map(s => s.trim()).filter(Boolean),
          deliverables: deliverables.split(',').map(s => s.trim()).filter(Boolean)
        };
        if (clean.category === 'graphic-design') clean.subType = clean.subType || 'logo';else delete clean.subType;
        upsert('project', clean);
      };
      const preview = /^(https?:|data:)/.test(f.image || '') ? f.image : NV.asset(f.image || 'img/work-fintrail.svg');
      return /*#__PURE__*/React.createElement(motion.form, {
        className: "admin-editor",
        onSubmit: save,
        initial: {
          opacity: 0,
          y: 12
        },
        animate: {
          opacity: 1,
          y: 0
        }
      }, /*#__PURE__*/React.createElement("div", {
        className: "admin-editor-head"
      }, /*#__PURE__*/React.createElement("h3", null, item ? t.edit : t.add, " ? ", isGraphic ? siteT.work.filters['graphic-design'] : t.projects)), /*#__PURE__*/React.createElement("div", {
        className: "admin-grid-3"
      }, /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, t.fields.category), /*#__PURE__*/React.createElement("select", {
        value: f.category,
        disabled: !!fixedCategory,
        onChange: e => setF({
          ...f,
          category: e.target.value
        })
      }, catOptions.map(c => /*#__PURE__*/React.createElement("option", {
        key: c,
        value: c
      }, siteT.work.filters[c])))), isGraphic && /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, t.fields.subType), /*#__PURE__*/React.createElement("select", {
        value: f.subType || 'logo',
        onChange: e => setF({
          ...f,
          subType: e.target.value
        })
      }, SUB_TYPES.map(st => /*#__PURE__*/React.createElement("option", {
        key: st,
        value: st
      }, t.subTypes[st])))), /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, t.fields.image), /*#__PURE__*/React.createElement("div", {
        className: "input-with-btn"
      }, /*#__PURE__*/React.createElement("input", {
        value: f.image || '',
        onChange: e => setF({
          ...f,
          image: e.target.value
        }),
        placeholder: "https://... or upload"
      }), /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "btn btn--glass btn--xs",
        onClick: () => fileRef.current?.click()
      }, /*#__PURE__*/React.createElement(Icon, {
        name: "Upload",
        size: 14
      }), " ", uploading ? '?' : t.fields.upload), /*#__PURE__*/React.createElement("input", {
        type: "file",
        accept: "image/*",
        ref: fileRef,
        hidden: true,
        onChange: handleImage
      })))), f.image && /*#__PURE__*/React.createElement("div", {
        className: "admin-image-preview"
      }, /*#__PURE__*/React.createElement("img", {
        src: preview,
        alt: "cover preview"
      })), /*#__PURE__*/React.createElement(TriField, {
        label: t.fields.title,
        value: f.title,
        onChange: v => setF({
          ...f,
          title: v
        })
      }), /*#__PURE__*/React.createElement(TriField, {
        label: t.fields.description,
        value: f.description,
        onChange: v => setF({
          ...f,
          description: v
        }),
        multiline: true
      }), /*#__PURE__*/React.createElement("div", {
        className: "admin-grid-2"
      }, /*#__PURE__*/React.createElement(TriField, {
        label: t.fields.result,
        value: f.result,
        onChange: v => setF({
          ...f,
          result: v
        }),
        placeholder: "+150% Sales"
      }), /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, isGraphic ? t.fields.deliverables : t.fields.tags), isGraphic ? /*#__PURE__*/React.createElement("input", {
        value: deliverables,
        onChange: e => setDeliverables(e.target.value),
        placeholder: "Logo files, Brand guide, Mockups"
      }) : /*#__PURE__*/React.createElement("input", {
        value: tags,
        onChange: e => setTags(e.target.value),
        placeholder: "Next.js, Tailwind, Node"
      }))), isGraphic && /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, t.fields.tags), /*#__PURE__*/React.createElement("input", {
        value: tags,
        onChange: e => setTags(e.target.value),
        placeholder: "Brand Identity, Vector, Print"
      })), /*#__PURE__*/React.createElement("div", {
        className: "admin-grid-2"
      }, /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, t.fields.liveUrl), /*#__PURE__*/React.createElement("input", {
        value: f.liveUrl || '',
        onChange: e => setF({
          ...f,
          liveUrl: e.target.value
        }),
        placeholder: "https://...",
        dir: "ltr"
      })), /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, t.fields.caseUrl), /*#__PURE__*/React.createElement("input", {
        value: f.caseUrl || '',
        onChange: e => setF({
          ...f,
          caseUrl: e.target.value
        }),
        placeholder: "https://...",
        dir: "ltr"
      }))), /*#__PURE__*/React.createElement("div", {
        className: "admin-editor-actions"
      }, /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "btn btn--glass btn--sm",
        onClick: () => setEditing(null)
      }, t.cancel), /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "btn btn--glow btn--sm",
        onClick: save
      }, t.save)));
    }

    /* ---------- Testimonial / Review editor ---------- */
    function ReviewEditor({
      item
    }) {
      const [f, setF] = useState(() => item ? NV.clone(item) : {
        id: uid('tst'),
        name: '',
        company: '',
        initials: '',
        color: '#7B5CFF',
        rating: 5,
        status: 'approved',
        featured: false,
        source: 'manual',
        createdAt: new Date().toISOString(),
        role: NV.emptyTr(),
        quote: NV.emptyTr()
      });
      const save = e => {
        if (e) e.preventDefault();
        const initials = f.initials || (f.name || 'NV').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
        upsert('review', {
          ...f,
          initials,
          status: f.status || 'approved'
        });
      };
      return /*#__PURE__*/React.createElement(motion.form, {
        className: "admin-editor",
        onSubmit: save,
        initial: {
          opacity: 0,
          y: 12
        },
        animate: {
          opacity: 1,
          y: 0
        }
      }, /*#__PURE__*/React.createElement("div", {
        className: "admin-editor-head"
      }, /*#__PURE__*/React.createElement("h3", null, item ? t.edit : t.add, " ? ", t.reviews)), /*#__PURE__*/React.createElement("div", {
        className: "admin-grid-3"
      }, /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, t.fields.name), /*#__PURE__*/React.createElement("input", {
        value: f.name,
        onChange: e => setF({
          ...f,
          name: e.target.value
        }),
        required: true
      })), /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, t.fields.company), /*#__PURE__*/React.createElement("input", {
        value: f.company,
        onChange: e => setF({
          ...f,
          company: e.target.value
        })
      })), /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, t.fields.rating), /*#__PURE__*/React.createElement("select", {
        value: f.rating,
        onChange: e => setF({
          ...f,
          rating: Number(e.target.value)
        })
      }, [5, 4, 3, 2, 1].map(n => /*#__PURE__*/React.createElement("option", {
        key: n,
        value: n
      }, n, " / 5"))))), /*#__PURE__*/React.createElement("div", {
        className: "admin-grid-2"
      }, /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, t.fields.status), /*#__PURE__*/React.createElement("select", {
        value: f.status || 'approved',
        onChange: e => setF({
          ...f,
          status: e.target.value
        })
      }, /*#__PURE__*/React.createElement("option", {
        value: "pending"
      }, t.pending), /*#__PURE__*/React.createElement("option", {
        value: "approved"
      }, t.approved), /*#__PURE__*/React.createElement("option", {
        value: "rejected"
      }, t.rejected))), /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, t.fields.featured), /*#__PURE__*/React.createElement("label", {
        className: "check-row"
      }, /*#__PURE__*/React.createElement("input", {
        type: "checkbox",
        checked: !!f.featured,
        onChange: e => setF({
          ...f,
          featured: e.target.checked
        })
      }), " ", t.featured))), /*#__PURE__*/React.createElement("div", {
        className: "admin-grid-2"
      }, /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, t.fields.initials), /*#__PURE__*/React.createElement("input", {
        value: f.initials || '',
        maxLength: "3",
        onChange: e => setF({
          ...f,
          initials: e.target.value
        }),
        placeholder: "AM"
      })), /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, t.fields.color), /*#__PURE__*/React.createElement("div", {
        className: "color-field"
      }, /*#__PURE__*/React.createElement("input", {
        type: "color",
        value: f.color || '#7B5CFF',
        onChange: e => setF({
          ...f,
          color: e.target.value
        })
      }), /*#__PURE__*/React.createElement("span", null, f.color)))), /*#__PURE__*/React.createElement(TriField, {
        label: t.fields.role,
        value: f.role,
        onChange: v => setF({
          ...f,
          role: v
        })
      }), /*#__PURE__*/React.createElement(TriField, {
        label: t.fields.quote,
        value: f.quote,
        onChange: v => setF({
          ...f,
          quote: v
        }),
        multiline: true
      }), /*#__PURE__*/React.createElement("div", {
        className: "admin-editor-actions"
      }, /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "btn btn--glass btn--sm",
        onClick: () => setEditing(null)
      }, t.cancel), /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "btn btn--glow btn--sm",
        onClick: save
      }, t.save)));
    }

    /* ---------- Contact Settings editor ---------- */
    function ContactSettingsPanel() {
      const [f, setF] = useState(() => NV.clone(data.settings && data.settings.contact || {
        email: 'hello@novarise.studio',
        phone: '',
        whatsapp: '',
        location: NV.emptyTr(),
        responseTime: NV.emptyTr(),
        socials: {
          github: '',
          linkedin: '',
          x: '',
          behance: ''
        }
      }));
      useEffect(() => {
        setF(NV.clone(data.settings && data.settings.contact || f));
      }, [data.settings?.contact?.email]);
      const save = () => {
        update({
          ...data,
          settings: {
            ...(data.settings || {}),
            contact: f
          }
        });
        notify(t.saved);
      };
      return /*#__PURE__*/React.createElement(motion.div, {
        initial: {
          opacity: 0,
          y: 12
        },
        animate: {
          opacity: 1,
          y: 0
        },
        className: "admin-panel"
      }, /*#__PURE__*/React.createElement("div", {
        className: "admin-panel-head"
      }, /*#__PURE__*/React.createElement("h3", null, t.contactSettings)), /*#__PURE__*/React.createElement("p", {
        className: "admin-note"
      }, t.contactDesc), /*#__PURE__*/React.createElement("div", {
        className: "admin-card contact-settings-card"
      }, /*#__PURE__*/React.createElement("div", {
        className: "admin-grid-2"
      }, /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, t.cEmail), /*#__PURE__*/React.createElement("input", {
        dir: "ltr",
        type: "email",
        value: f.email || '',
        onChange: e => setF({
          ...f,
          email: e.target.value
        }),
        placeholder: "hello@novarise.studio"
      })), /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, t.cPhone), /*#__PURE__*/React.createElement("input", {
        dir: "ltr",
        value: f.phone || '',
        onChange: e => setF({
          ...f,
          phone: e.target.value
        }),
        placeholder: "+212 6 00 00 00 00"
      }))), /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, "WhatsApp URL"), /*#__PURE__*/React.createElement("input", {
        dir: "ltr",
        value: f.whatsapp || '',
        onChange: e => setF({
          ...f,
          whatsapp: e.target.value
        }),
        placeholder: "https://wa.me/212600000000"
      })), /*#__PURE__*/React.createElement(TriField, {
        label: t.cLocation,
        value: f.location,
        onChange: v => setF({
          ...f,
          location: v
        })
      }), /*#__PURE__*/React.createElement(TriField, {
        label: t.cResponse,
        value: f.responseTime,
        onChange: v => setF({
          ...f,
          responseTime: v
        })
      }), /*#__PURE__*/React.createElement("h4", {
        className: "contact-sub-head"
      }, t.cSocials), /*#__PURE__*/React.createElement("div", {
        className: "admin-grid-2"
      }, /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, "GitHub"), /*#__PURE__*/React.createElement("input", {
        dir: "ltr",
        value: f.socials?.github || '',
        onChange: e => setF({
          ...f,
          socials: {
            ...(f.socials || {}),
            github: e.target.value
          }
        }),
        placeholder: "https://github.com/..."
      })), /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, "LinkedIn"), /*#__PURE__*/React.createElement("input", {
        dir: "ltr",
        value: f.socials?.linkedin || '',
        onChange: e => setF({
          ...f,
          socials: {
            ...(f.socials || {}),
            linkedin: e.target.value
          }
        }),
        placeholder: "https://linkedin.com/..."
      })), /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, "X / Twitter"), /*#__PURE__*/React.createElement("input", {
        dir: "ltr",
        value: f.socials?.x || '',
        onChange: e => setF({
          ...f,
          socials: {
            ...(f.socials || {}),
            x: e.target.value
          }
        }),
        placeholder: "https://x.com/..."
      })), /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, "Behance / Dribbble"), /*#__PURE__*/React.createElement("input", {
        dir: "ltr",
        value: f.socials?.behance || '',
        onChange: e => setF({
          ...f,
          socials: {
            ...(f.socials || {}),
            behance: e.target.value
          }
        }),
        placeholder: "https://behance.net/..."
      }))), /*#__PURE__*/React.createElement("div", {
        className: "admin-editor-actions"
      }, /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "btn btn--glow btn--sm",
        onClick: save
      }, /*#__PURE__*/React.createElement(Icon, {
        name: "Save",
        size: 15
      }), " ", t.saveContact))));
    }

    /* ---------- Pricing Notice editor ---------- */
    function PricingNotePanel() {
      const def = () => NV.defaultPricingNote ? NV.defaultPricingNote() : {
        en: '',
        fr: '',
        ar: ''
      };
      const [f, setF] = useState(() => NV.clone(data.settings && data.settings.pricingNote || def()));
      useEffect(() => {
        setF(NV.clone(data.settings && data.settings.pricingNote || def()));
      }, [data.settings && data.settings.pricingNote && data.settings.pricingNote.en, data.settings && data.settings.pricingNote && data.settings.pricingNote.fr, data.settings && data.settings.pricingNote && data.settings.pricingNote.ar]);
      const save = () => {
        update({
          ...data,
          settings: {
            ...(data.settings || {}),
            pricingNote: f
          }
        });
        notify(t.saved);
      };
      return /*#__PURE__*/React.createElement("div", {
        className: "admin-card contact-settings-card"
      }, /*#__PURE__*/React.createElement("div", {
        className: "admin-card-head"
      }, /*#__PURE__*/React.createElement("h3", null, /*#__PURE__*/React.createElement(Icon, {
        name: "Info",
        size: 18
      }), " ", t.pricingSettings)), /*#__PURE__*/React.createElement("p", {
        className: "admin-note",
        style: {
          marginTop: 0
        }
      }, t.pricingDesc), /*#__PURE__*/React.createElement(TriField, {
        label: t.pricingSettings,
        value: f,
        onChange: setF,
        multiline: true
      }), /*#__PURE__*/React.createElement("div", {
        className: "admin-editor-actions",
        style: {
          justifyContent: 'flex-start',
          flexWrap: 'wrap'
        }
      }, /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "btn btn--glass btn--sm",
        onClick: () => setF(def())
      }, t.pricingDefault), /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "btn btn--glow btn--sm",
        onClick: save
      }, /*#__PURE__*/React.createElement(Icon, {
        name: "Save",
        size: 14
      }), " ", t.savePricing)));
    }

    /* ---------- Audio Settings editor ---------- */
    function AudioSettingsPanel() {
      const def = () => NV.defaultAudio ? NV.defaultAudio() : {
        url: 'assets/audio/track.mp3',
        enabled: true
      };
      const [f, setF] = useState(() => NV.clone(data.settings && data.settings.audio || def()));
      const audioRefLocal = useRef(null);
      const [previewing, setPreviewing] = useState(false);
      useEffect(() => {
        setF(NV.clone(data.settings && data.settings.audio || def()));
      }, [data.settings && data.settings.audio && data.settings.audio.url, data.settings && data.settings.audio && data.settings.audio.enabled]);
      const resolved = (() => {
        const u = (f.url || '').trim();
        if (!u) return NV.asset('audio/track.mp3');
        if (/^(https?:|data:|blob:)/i.test(u)) return u;
        return NV.asset(u.replace(/^\/+/, '').replace(/^assets\//, ''));
      })();
      const save = () => {
        update({
          ...data,
          settings: {
            ...(data.settings || {}),
            audio: {
              ...f,
              url: (f.url || '').trim() || 'assets/audio/track.mp3',
              enabled: f.enabled !== false
            }
          }
        });
        notify(t.saved);
      };
      const resetDefault = () => setF(def());
      const togglePreview = async () => {
        const el = audioRefLocal.current;
        if (!el) return;
        if (previewing) {
          el.pause();
          setPreviewing(false);
          return;
        }
        try {
          el.volume = 0.35;
          await el.play();
          setPreviewing(true);
        } catch (e) {
          setPreviewing(false);
        }
      };
      return /*#__PURE__*/React.createElement("div", {
        className: "admin-card contact-settings-card"
      }, /*#__PURE__*/React.createElement("div", {
        className: "admin-card-head"
      }, /*#__PURE__*/React.createElement("h3", null, /*#__PURE__*/React.createElement(Icon, {
        name: "Music",
        size: 18
      }), " ", t.audioSettings || 'Ambient Music')), /*#__PURE__*/React.createElement("p", {
        className: "admin-note"
      }, t.audioDesc || ''), /*#__PURE__*/React.createElement("div", {
        className: "admin-field"
      }, /*#__PURE__*/React.createElement("label", null, t.audioUrl || 'Track URL / Path'), /*#__PURE__*/React.createElement("input", {
        dir: "ltr",
        value: f.url || '',
        onChange: e => setF({
          ...f,
          url: e.target.value
        }),
        placeholder: "assets/audio/track.mp3 or https://..."
      })), /*#__PURE__*/React.createElement("label", {
        className: "check-row"
      }, /*#__PURE__*/React.createElement("input", {
        type: "checkbox",
        checked: f.enabled !== false,
        onChange: e => setF({
          ...f,
          enabled: e.target.checked
        })
      }), " ", t.fields.active), /*#__PURE__*/React.createElement("audio", {
        ref: audioRefLocal,
        src: resolved,
        preload: "none",
        onEnded: () => setPreviewing(false),
        onPause: () => {
          if (audioRefLocal.current && audioRefLocal.current.ended) setPreviewing(false);
        }
      }), /*#__PURE__*/React.createElement("div", {
        className: "admin-editor-actions",
        style: {
          justifyContent: 'flex-start',
          flexWrap: 'wrap'
        }
      }, /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "btn btn--glass btn--sm",
        onClick: togglePreview
      }, /*#__PURE__*/React.createElement(Icon, {
        name: previewing ? 'Pause' : 'Play',
        size: 14
      }), " ", previewing ? t.pause || 'Pause' : t.audioPreview || 'Preview'), /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "btn btn--glass btn--sm",
        onClick: resetDefault
      }, t.audioDefault || 'Use default'), /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "btn btn--glow btn--sm",
        onClick: save
      }, /*#__PURE__*/React.createElement(Icon, {
        name: "Save",
        size: 14
      }), " ", t.audioSave || 'Save Audio Settings')));
    }

    /* ---------- LOGIN GATE ---------- */
    if (!unlocked) {
      return /*#__PURE__*/React.createElement("div", {
        className: "admin-shell"
      }, /*#__PURE__*/React.createElement("div", {
        className: "admin-login"
      }, /*#__PURE__*/React.createElement("div", {
        className: "admin-login-brand"
      }, /*#__PURE__*/React.createElement(BrandMark, {
        size: 46
      }), /*#__PURE__*/React.createElement("span", {
        className: "brand-text"
      }, "NOVARISE-DZ", /*#__PURE__*/React.createElement("span", {
        className: "brand-dot"
      }, "."))), /*#__PURE__*/React.createElement("div", {
        className: "admin-login-top"
      }, /*#__PURE__*/React.createElement(LangSwitch, {
        lang: lang,
        onChange: setLang,
        compact: true
      })), /*#__PURE__*/React.createElement("div", {
        className: "admin-login-icon"
      }, /*#__PURE__*/React.createElement(Icon, {
        name: "LockKeyhole",
        size: 26
      })), /*#__PURE__*/React.createElement("h1", null, t.loginTitle), /*#__PURE__*/React.createElement("p", null, t.loginDesc), /*#__PURE__*/React.createElement("form", {
        onSubmit: unlock,
        className: "admin-login-form"
      }, /*#__PURE__*/React.createElement("label", null, t.password), /*#__PURE__*/React.createElement("input", {
        type: "password",
        value: passInput,
        onChange: e => setPassInput(e.target.value),
        autoFocus: true,
        placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022"
      }), passError && /*#__PURE__*/React.createElement("span", {
        className: "field-error"
      }, passError), /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "btn btn--primary btn--full",
        onClick: unlock
      }, t.unlock)), /*#__PURE__*/React.createElement("p", {
        className: "admin-demo-hint"
      }, "Demo password: ", /*#__PURE__*/React.createElement("code", null, data.adminPassword || NV.DEFAULT_PASSWORD)), /*#__PURE__*/React.createElement("a", {
        href: NV.BASE + 'index.html',
        className: "admin-back"
      }, /*#__PURE__*/React.createElement(Icon, {
        name: "ArrowLeft",
        size: 15,
        className: "flip-rtl"
      }), " ", t.backSite)));
    }

    /* ---------- DASHBOARD ---------- */
    const tabs = [['overview', 'LayoutDashboard', t.dashboard], ['services', 'Blocks', t.services], ['projects', 'FolderKanban', t.projects], ['graphic', 'Palette', siteT.work.filters['graphic-design']], ['reviews', 'MessageSquareQuote', t.reviews], ['contact', 'Mail', t.contact], ['leads', 'Inbox', t.leads], ['settings', 'Settings', t.settings]];
    const pendingReviews = (data.testimonials || []).filter(r => (r.status || 'approved') === 'pending').length;
    const counts = {
      services: data.services.filter(s => s.status !== 'disabled' && s.status !== 'draft').length,
      projects: data.projects.length,
      reviews: data.testimonials.filter(r => (r.status || 'approved') === 'approved').length,
      leads: (data.leads || []).length
    };
    return /*#__PURE__*/React.createElement("div", {
      className: "admin-shell"
    }, /*#__PURE__*/React.createElement("header", {
      className: "admin-header"
    }, /*#__PURE__*/React.createElement("div", {
      className: "admin-header-left"
    }, /*#__PURE__*/React.createElement("a", {
      href: NV.BASE + 'index.html',
      className: "brand"
    }, /*#__PURE__*/React.createElement(BrandMark, {
      size: 34
    }), /*#__PURE__*/React.createElement("span", {
      className: "brand-text"
    }, "NOVARISE-DZ", /*#__PURE__*/React.createElement("span", {
      className: "brand-dot"
    }, "."))), /*#__PURE__*/React.createElement("span", {
      className: "admin-badge"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "ShieldCheck",
      size: 13
    }), " ", t.title)), /*#__PURE__*/React.createElement("div", {
      className: "admin-header-right"
    }, /*#__PURE__*/React.createElement(LangSwitch, {
      lang: lang,
      onChange: setLang,
      compact: true
    }), /*#__PURE__*/React.createElement("a", {
      href: NV.BASE + 'index.html',
      className: "btn btn--glass btn--sm"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "ExternalLink",
      size: 14
    }), " ", t.backSite), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "btn btn--glass btn--sm",
      onClick: lock
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Lock",
      size: 14
    }), " ", t.logout))), /*#__PURE__*/React.createElement("div", {
      className: "container admin-body"
    }, /*#__PURE__*/React.createElement("div", {
      className: "admin-intro"
    }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", null, t.title), /*#__PURE__*/React.createElement("p", null, t.subtitle)), /*#__PURE__*/React.createElement("span", {
      className: "live-sync"
    }, /*#__PURE__*/React.createElement("span", {
      className: "status-dot"
    }), " ", t.liveSync)), /*#__PURE__*/React.createElement("nav", {
      className: "admin-tabs",
      "aria-label": "Admin sections"
    }, tabs.map(([key, icon, label]) => /*#__PURE__*/React.createElement("button", {
      key: key,
      type: "button",
      className: tab === key ? 'is-active' : '',
      onClick: () => {
        setTab(key);
        setEditing(null);
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: icon,
      size: 16
    }), " ", /*#__PURE__*/React.createElement("span", null, label), key === 'leads' && counts.leads > 0 && /*#__PURE__*/React.createElement("em", {
      className: "tab-count"
    }, counts.leads), key === 'reviews' && pendingReviews > 0 && /*#__PURE__*/React.createElement("em", {
      className: "tab-count tab-count--amber"
    }, pendingReviews)))), /*#__PURE__*/React.createElement(AnimatePresence, null, toast && /*#__PURE__*/React.createElement(motion.div, {
      className: "admin-toast",
      initial: {
        opacity: 0,
        y: -10
      },
      animate: {
        opacity: 1,
        y: 0
      },
      exit: {
        opacity: 0
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "CheckCircle2",
      size: 16
    }), " ", toast)), tab === 'overview' && /*#__PURE__*/React.createElement(motion.div, {
      initial: {
        opacity: 0,
        y: 12
      },
      animate: {
        opacity: 1,
        y: 0
      },
      className: "admin-panel"
    }, /*#__PURE__*/React.createElement("div", {
      className: "admin-stats"
    }, [['services', 'Blocks', 'purple'], ['projects', 'FolderKanban', 'cyan'], ['reviews', 'MessageSquareQuote', 'amber'], ['leads', 'Inbox', 'green']].map(([k, ic, color]) => /*#__PURE__*/React.createElement("div", {
      className: `admin-stat admin-stat--${color}`,
      key: k
    }, /*#__PURE__*/React.createElement("span", {
      className: "admin-stat-icon"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: ic,
      size: 20
    })), /*#__PURE__*/React.createElement("strong", null, counts[k]), /*#__PURE__*/React.createElement("small", null, t.stats[k])))), pendingReviews > 0 && /*#__PURE__*/React.createElement("div", {
      className: "admin-card pending-banner"
    }, /*#__PURE__*/React.createElement("div", {
      className: "admin-card-head"
    }, /*#__PURE__*/React.createElement("h3", null, t.pending, " \xB7 ", t.reviews, " (", pendingReviews, ")"), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "btn btn--glow btn--xs",
      onClick: () => {
        setReviewFilter('pending');
        setTab('reviews');
      }
    }, t.approve))), /*#__PURE__*/React.createElement("div", {
      className: "admin-card"
    }, /*#__PURE__*/React.createElement("div", {
      className: "admin-card-head"
    }, /*#__PURE__*/React.createElement("h3", null, t.leads)), (data.leads || []).length === 0 ? /*#__PURE__*/React.createElement("p", {
      className: "admin-empty"
    }, t.emptyLeads) : /*#__PURE__*/React.createElement("div", {
      className: "admin-list"
    }, data.leads.slice(0, 5).map(l => /*#__PURE__*/React.createElement("div", {
      className: "admin-row",
      key: l.id
    }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("strong", null, l.name), /*#__PURE__*/React.createElement("small", null, l.email, " \xB7 ", l.budget), /*#__PURE__*/React.createElement("p", null, l.details)), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "icon-danger",
      "aria-label": t.delete,
      onClick: () => removeLead(l.id)
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Trash2",
      size: 16
    })))))), /*#__PURE__*/React.createElement("p", {
      className: "admin-note"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Info",
      size: 15
    }), " ", t.demoNotice)), tab === 'services' && /*#__PURE__*/React.createElement(motion.div, {
      initial: {
        opacity: 0,
        y: 12
      },
      animate: {
        opacity: 1,
        y: 0
      },
      className: "admin-panel"
    }, /*#__PURE__*/React.createElement("div", {
      className: "admin-panel-head"
    }, /*#__PURE__*/React.createElement("h3", null, t.services, " ", /*#__PURE__*/React.createElement("small", null, "(", (data.services || []).filter(s => s.kind !== 'b2b').length, " ", t.itemsCount, ")")), !editing && /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "btn btn--glow btn--sm",
      onClick: () => setEditing({
        kind: 'service',
        item: null
      })
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Plus",
      size: 15
    }), " ", t.add)), editing?.kind === 'service' && /*#__PURE__*/React.createElement(ServiceEditor, {
      item: editing.item
    }), /*#__PURE__*/React.createElement("div", {
      className: "admin-list"
    }, (data.services || []).filter(s => s.kind !== 'b2b').map((s, idx) => /*#__PURE__*/React.createElement("div", {
      className: `admin-row ${s.status === 'disabled' ? 'is-disabled-row' : ''}`,
      key: s.id
    }, /*#__PURE__*/React.createElement("span", {
      className: "admin-row-num"
    }, "0", idx + 1), /*#__PURE__*/React.createElement("span", {
      className: "admin-row-icon"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: s.icon || 'Code2',
      size: 19
    })), /*#__PURE__*/React.createElement("div", {
      className: "admin-row-main"
    }, /*#__PURE__*/React.createElement("strong", null, tr(s.title, lang)), /*#__PURE__*/React.createElement("small", null, tr(s.description, lang)), /*#__PURE__*/React.createElement("div", {
      className: "mini-tags"
    }, (s.tags || []).map((tg, i) => /*#__PURE__*/React.createElement("span", {
      key: i
    }, tg)))), /*#__PURE__*/React.createElement("span", {
      className: `status-badge ${s.status === 'disabled' ? 'is-draft' : ''}`
    }, s.status === 'disabled' ? t.fields.disabled || 'Disabled' : t.fields.active), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: `btn btn--glass btn--xs ${s.status === 'disabled' ? '' : 'is-active'}`,
      onClick: () => toggleService(s.id)
    }, /*#__PURE__*/React.createElement(Icon, {
      name: s.status === 'disabled' ? 'EyeOff' : 'Eye',
      size: 14
    }), " ", s.status === 'disabled' ? t.fields.disabled || 'Disabled' : t.fields.enabled || t.fields.active), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "icon-btn",
      "aria-label": t.edit,
      onClick: () => setEditing({
        kind: 'service',
        item: s
      })
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Pencil",
      size: 16
    })), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "icon-danger",
      "aria-label": t.delete,
      onClick: () => remove('service', s.id)
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Trash2",
      size: 16
    }))))), /*#__PURE__*/React.createElement("div", {
      className: "admin-panel-head",
      style: {
        marginTop: 26
      }
    }, /*#__PURE__*/React.createElement("h3", null, t.b2bSection || 'B2B / Systems')), /*#__PURE__*/React.createElement("p", {
      className: "admin-note",
      style: {
        marginTop: 0
      }
    }, t.b2bDesc), /*#__PURE__*/React.createElement("div", {
      className: "admin-list"
    }, (data.services || []).filter(s => s.kind === 'b2b').map(s => /*#__PURE__*/React.createElement("div", {
      className: `admin-row ${s.status === 'disabled' ? 'is-disabled-row' : ''}`,
      key: s.id
    }, /*#__PURE__*/React.createElement("span", {
      className: "admin-row-icon"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: s.icon || 'BarChart3',
      size: 19
    })), /*#__PURE__*/React.createElement("div", {
      className: "admin-row-main"
    }, /*#__PURE__*/React.createElement("strong", null, tr(s.title, lang)), /*#__PURE__*/React.createElement("small", null, tr(s.description, lang)), /*#__PURE__*/React.createElement("div", {
      className: "mini-tags"
    }, (s.tags || []).map((tg, i) => /*#__PURE__*/React.createElement("span", {
      key: i
    }, tg)))), /*#__PURE__*/React.createElement("span", {
      className: `status-badge ${s.status === 'disabled' ? 'is-draft' : ''}`
    }, s.status === 'disabled' ? t.fields.disabled || 'Disabled' : t.fields.active), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: `btn btn--glass btn--xs ${s.status === 'disabled' ? '' : 'is-active'}`,
      onClick: () => toggleService(s.id)
    }, /*#__PURE__*/React.createElement(Icon, {
      name: s.status === 'disabled' ? 'EyeOff' : 'Eye',
      size: 14
    }), " ", s.status === 'disabled' ? t.fields.disabled || 'Disabled' : t.fields.enabled || t.fields.active), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "icon-btn",
      "aria-label": t.edit,
      onClick: () => setEditing({
        kind: 'service',
        item: s
      })
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Pencil",
      size: 16
    })), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "icon-danger",
      "aria-label": t.delete,
      onClick: () => remove('service', s.id)
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Trash2",
      size: 16
    })))))), tab === 'projects' && /*#__PURE__*/React.createElement(motion.div, {
      initial: {
        opacity: 0,
        y: 12
      },
      animate: {
        opacity: 1,
        y: 0
      },
      className: "admin-panel"
    }, /*#__PURE__*/React.createElement("div", {
      className: "admin-panel-head"
    }, /*#__PURE__*/React.createElement("h3", null, t.projects, " ", /*#__PURE__*/React.createElement("small", null, "(", data.projects.filter(p => p.category !== 'graphic-design').length, " ", t.itemsCount, ")")), !editing && /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "btn btn--glow btn--sm",
      onClick: () => setEditing({
        kind: 'project',
        item: null
      })
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Plus",
      size: 15
    }), " ", t.add)), editing?.kind === 'project' && !editing.graphic && /*#__PURE__*/React.createElement(ProjectEditor, {
      item: editing.item,
      allowedCategories: CATEGORIES.filter(c => c !== 'graphic-design')
    }), /*#__PURE__*/React.createElement("div", {
      className: "admin-list"
    }, data.projects.filter(p => p.category !== 'graphic-design').map(p => {
      const src = /^(https?:|data:)/.test(p.image || '') ? p.image : NV.asset(p.image || 'img/work-fintrail.svg');
      return /*#__PURE__*/React.createElement("div", {
        className: "admin-row",
        key: p.id
      }, /*#__PURE__*/React.createElement("img", {
        className: "admin-thumb",
        src: src,
        alt: ""
      }), /*#__PURE__*/React.createElement("div", {
        className: "admin-row-main"
      }, /*#__PURE__*/React.createElement("strong", null, tr(p.title, lang)), /*#__PURE__*/React.createElement("small", null, siteT.work.filters[p.category] || p.category, " \xB7 ", tr(p.result, lang)), /*#__PURE__*/React.createElement("div", {
        className: "mini-tags"
      }, (p.tags || []).map((tg, i) => /*#__PURE__*/React.createElement("span", {
        key: i
      }, tg)))), /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "icon-btn",
        "aria-label": t.edit,
        onClick: () => setEditing({
          kind: 'project',
          item: p
        })
      }, /*#__PURE__*/React.createElement(Icon, {
        name: "Pencil",
        size: 16
      })), /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "icon-danger",
        "aria-label": t.delete,
        onClick: () => remove('project', p.id)
      }, /*#__PURE__*/React.createElement(Icon, {
        name: "Trash2",
        size: 16
      })));
    }))), tab === 'graphic' && /*#__PURE__*/React.createElement(motion.div, {
      initial: {
        opacity: 0,
        y: 12
      },
      animate: {
        opacity: 1,
        y: 0
      },
      className: "admin-panel"
    }, /*#__PURE__*/React.createElement("div", {
      className: "admin-panel-head"
    }, /*#__PURE__*/React.createElement("h3", null, siteT.work.filters['graphic-design'], " ", /*#__PURE__*/React.createElement("small", null, "(", data.projects.filter(p => p.category === 'graphic-design').length, " ", t.itemsCount, ")")), !editing && /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "btn btn--glow btn--sm",
      onClick: () => setEditing({
        kind: 'project',
        item: null,
        graphic: true
      })
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Plus",
      size: 15
    }), " ", t.add)), editing?.kind === 'project' && (editing.graphic || editing.item?.category === 'graphic-design') && /*#__PURE__*/React.createElement(ProjectEditor, {
      item: editing.item,
      fixedCategory: "graphic-design"
    }), /*#__PURE__*/React.createElement("div", {
      className: "admin-list"
    }, data.projects.filter(p => p.category === 'graphic-design').slice().sort((a, b) => (a.order || 0) - (b.order || 0)).map((p, idx, arr) => {
      const src = /^(https?:|data:)/.test(p.image || '') ? p.image : NV.asset(p.image || 'img/work-fintrail.svg');
      return /*#__PURE__*/React.createElement("div", {
        className: "admin-row",
        key: p.id
      }, /*#__PURE__*/React.createElement("img", {
        className: "admin-thumb",
        src: src,
        alt: ""
      }), /*#__PURE__*/React.createElement("div", {
        className: "admin-row-main"
      }, /*#__PURE__*/React.createElement("strong", null, tr(p.title, lang) || '(Untitled)'), /*#__PURE__*/React.createElement("small", null, t.subTypes[p.subType || 'logo'], " ? ", tr(p.description, lang)), /*#__PURE__*/React.createElement("div", {
        className: "mini-tags"
      }, (p.deliverables || []).map((tg, i) => /*#__PURE__*/React.createElement("span", {
        key: i
      }, tg)))), /*#__PURE__*/React.createElement("div", {
        className: "reorder-btns"
      }, /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "icon-btn",
        "aria-label": t.moveUp,
        disabled: idx === 0,
        onClick: () => moveGraphic(p.id, -1)
      }, /*#__PURE__*/React.createElement(Icon, {
        name: "ChevronUp",
        size: 16
      })), /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "icon-btn",
        "aria-label": t.moveDown,
        disabled: idx === arr.length - 1,
        onClick: () => moveGraphic(p.id, 1)
      }, /*#__PURE__*/React.createElement(Icon, {
        name: "ChevronDown",
        size: 16
      }))), /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "icon-btn",
        "aria-label": t.edit,
        onClick: () => setEditing({
          kind: 'project',
          item: p,
          graphic: true
        })
      }, /*#__PURE__*/React.createElement(Icon, {
        name: "Pencil",
        size: 16
      })), /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "icon-danger",
        "aria-label": t.delete,
        onClick: () => remove('project', p.id)
      }, /*#__PURE__*/React.createElement(Icon, {
        name: "Trash2",
        size: 16
      })));
    }))), tab === 'reviews' && /*#__PURE__*/React.createElement(motion.div, {
      initial: {
        opacity: 0,
        y: 12
      },
      animate: {
        opacity: 1,
        y: 0
      },
      className: "admin-panel"
    }, /*#__PURE__*/React.createElement("div", {
      className: "admin-panel-head"
    }, /*#__PURE__*/React.createElement("h3", null, t.reviews, " ", /*#__PURE__*/React.createElement("small", null, "(", data.testimonials.length, " ", t.itemsCount, ")")), !editing && /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "btn btn--glow btn--sm",
      onClick: () => setEditing({
        kind: 'review',
        item: null
      })
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Plus",
      size: 15
    }), " ", t.add)), /*#__PURE__*/React.createElement("div", {
      className: "filters admin-filter-bar"
    }, [['all', t.all || t.dashboard], ['pending', t.pending], ['approved', t.approved], ['rejected', t.rejected]].map(([k, lbl]) => /*#__PURE__*/React.createElement("button", {
      key: k,
      type: "button",
      className: `filter-btn ${reviewFilter === k ? 'is-active' : ''}`,
      onClick: () => setReviewFilter(k)
    }, lbl, " ", k === 'pending' ? `(${pendingReviews})` : k === 'all' ? `(${data.testimonials.length})` : `(${(data.testimonials || []).filter(r => (r.status || 'approved') === k).length})`))), editing?.kind === 'review' && /*#__PURE__*/React.createElement(ReviewEditor, {
      item: editing.item
    }), /*#__PURE__*/React.createElement("div", {
      className: "admin-list"
    }, (data.testimonials || []).filter(r => reviewFilter === 'all' || (r.status || 'approved') === reviewFilter).map(r => /*#__PURE__*/React.createElement("div", {
      className: `admin-row review-admin-row review-status--${r.status || 'approved'}`,
      key: r.id
    }, /*#__PURE__*/React.createElement("span", {
      className: "avatar",
      style: {
        background: `linear-gradient(135deg, ${r.color || '#7B5CFF'}, #38BDF8)`
      }
    }, r.initials || (r.name || 'N').slice(0, 2)), /*#__PURE__*/React.createElement("div", {
      className: "admin-row-main"
    }, /*#__PURE__*/React.createElement("strong", null, r.name, r.company ? ' · ' + r.company : ''), /*#__PURE__*/React.createElement("div", {
      className: "review-badges"
    }, /*#__PURE__*/React.createElement("span", {
      className: `status-badge status-badge--${r.status || 'approved'}`
    }, t[r.status || 'approved']), r.featured && /*#__PURE__*/React.createElement("span", {
      className: "status-badge status-badge--featured"
    }, t.featured), /*#__PURE__*/React.createElement("small", {
      className: "muted-badge"
    }, r.source === 'visitor' ? t.visitor : t.manual)), /*#__PURE__*/React.createElement("small", null, '?'.repeat(Number(r.rating) || 5), " ? ", tr(r.role, lang)), /*#__PURE__*/React.createElement("p", {
      className: "admin-quote"
    }, tr(r.quote, lang)), /*#__PURE__*/React.createElement("div", {
      className: "moderation-actions"
    }, (r.status || 'approved') !== 'approved' && /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "btn btn--glass btn--xs btn--ok",
      onClick: () => setReviewStatus(r.id, 'approved')
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Check",
      size: 14
    }), " ", t.approve), (r.status || 'approved') !== 'rejected' && /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "btn btn--glass btn--xs btn--warn",
      onClick: () => setReviewStatus(r.id, 'rejected')
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "X",
      size: 14
    }), " ", t.reject), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: `btn btn--glass btn--xs ${r.featured ? 'is-active' : ''}`,
      onClick: () => toggleFeature(r.id)
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Star",
      size: 14
    }), " ", r.featured ? t.unfeature : t.feature))), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "icon-btn",
      "aria-label": t.edit,
      onClick: () => setEditing({
        kind: 'review',
        item: r
      })
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Pencil",
      size: 16
    })), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "icon-danger",
      "aria-label": t.delete,
      onClick: () => remove('review', r.id)
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Trash2",
      size: 16
    })))))), tab === 'contact' && /*#__PURE__*/React.createElement(ContactSettingsPanel, null), tab === 'leads' && /*#__PURE__*/React.createElement(motion.div, {
      initial: {
        opacity: 0,
        y: 12
      },
      animate: {
        opacity: 1,
        y: 0
      },
      className: "admin-panel"
    }, /*#__PURE__*/React.createElement("div", {
      className: "admin-panel-head"
    }, /*#__PURE__*/React.createElement("h3", null, t.leads, " ", /*#__PURE__*/React.createElement("small", null, "(", (data.leads || []).length, ")"))), (data.leads || []).length === 0 ? /*#__PURE__*/React.createElement("p", {
      className: "admin-empty"
    }, t.emptyLeads) : /*#__PURE__*/React.createElement("div", {
      className: "admin-list"
    }, data.leads.map(l => /*#__PURE__*/React.createElement("div", {
      className: "admin-row",
      key: l.id
    }, /*#__PURE__*/React.createElement("div", {
      className: "admin-row-main"
    }, /*#__PURE__*/React.createElement("strong", null, l.name, " \xB7 ", /*#__PURE__*/React.createElement("span", {
      className: "lead-email"
    }, l.email)), /*#__PURE__*/React.createElement("small", null, t.leadFrom, " \xB7 ", l.budget, " \xB7 ", new Date(l.createdAt).toLocaleString()), /*#__PURE__*/React.createElement("p", {
      className: "admin-quote"
    }, l.details)), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "icon-danger",
      "aria-label": t.delete,
      onClick: () => removeLead(l.id)
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Trash2",
      size: 16
    })))))), tab === 'settings' && /*#__PURE__*/React.createElement(motion.div, {
      initial: {
        opacity: 0,
        y: 12
      },
      animate: {
        opacity: 1,
        y: 0
      },
      className: "admin-panel admin-settings"
    }, /*#__PURE__*/React.createElement(AudioSettingsPanel, null), /*#__PURE__*/React.createElement(PricingNotePanel, null), /*#__PURE__*/React.createElement("div", {
      className: "admin-card"
    }, /*#__PURE__*/React.createElement("h3", null, t.changePass), /*#__PURE__*/React.createElement("form", {
      onSubmit: changePass,
      className: "admin-grid-2"
    }, /*#__PURE__*/React.createElement("div", {
      className: "admin-field"
    }, /*#__PURE__*/React.createElement("label", null, t.currentPass), /*#__PURE__*/React.createElement("input", {
      type: "password",
      value: curPass,
      onChange: e => setCurPass(e.target.value)
    })), /*#__PURE__*/React.createElement("div", {
      className: "admin-field"
    }, /*#__PURE__*/React.createElement("label", null, t.newPass), /*#__PURE__*/React.createElement("input", {
      type: "password",
      value: newPass,
      onChange: e => setNewPass(e.target.value)
    })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "btn btn--glow btn--sm",
      onClick: changePass
    }, t.savePass)))), /*#__PURE__*/React.createElement("div", {
      className: "admin-card"
    }, /*#__PURE__*/React.createElement("h3", null, t.settingsTitle), /*#__PURE__*/React.createElement("div", {
      className: "admin-actions"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "btn btn--glass btn--sm",
      onClick: exportData
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Download",
      size: 15
    }), " ", t.exportData), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "btn btn--glass btn--sm",
      onClick: () => importRef.current?.click()
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Upload",
      size: 15
    }), " ", t.importData), /*#__PURE__*/React.createElement("input", {
      type: "file",
      accept: "application/json",
      ref: importRef,
      hidden: true,
      onChange: importData
    }), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "btn btn--glass btn--sm btn--danger",
      onClick: resetDemo
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "RotateCcw",
      size: 15
    }), " ", t.resetData))), /*#__PURE__*/React.createElement("p", {
      className: "admin-note"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "Info",
      size: 15
    }), " ", t.demoNotice))));
  }
  ReactDOM.createRoot(document.getElementById('root')).render(/*#__PURE__*/React.createElement(Admin, null));
})();
