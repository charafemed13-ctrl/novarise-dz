/* NOVARISE-DZ — protected multilingual admin dashboard (JSX source) */
(function () {
  'use strict';
  const { useState, useEffect, useRef } = React;
  const { motion, AnimatePresence } = window.Motion;
  const NV = window.NV;
  const UI = window.NVUI;
  const { Icon, BrandMark, LangSwitch, applyDocumentLang, useStore } = UI;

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

    useEffect(() => { applyDocumentLang(lang); localStorage.setItem('novarise-lang', lang); }, [lang]);
    useEffect(() => { document.title = 'NOVARISE-DZ | ' + t.title; }, [t]);
    useEffect(() => {
      if (!toast) return;
      const id = setTimeout(() => setToast(''), 2600);
      return () => clearTimeout(id);
    }, [toast]);

    const update = next => { setData(next); NV.save(next); };
    const notify = msg => setToast(msg);

    const unlock = e => {
      if (e) e.preventDefault();
      if (Date.now() - lastAction.current < 250) return;
      lastAction.current = Date.now();
      if (NV.passHash(passInput) === (data.adminPassword || NV.DEFAULT_PASSWORD_HASH)) {
        sessionStorage.setItem('novarise_admin_unlocked', '1');
        setUnlocked(true);
        setPassError('');
      } else {
        setPassError(t.wrongPass);
      }
    };
    const lock = () => { sessionStorage.removeItem('novarise_admin_unlocked'); setUnlocked(false); setPassInput(''); };

    const keyFor = kind => kind === 'review' ? 'testimonials' : kind === 'graphic' ? 'projects' : kind + 's';
    const upsert = (kind, item) => {
      const key = keyFor(kind);
      const exists = (data[key] || []).some(x => x.id === item.id);
      const list = exists ? data[key].map(x => x.id === item.id ? item : x) : [item, ...(data[key] || [])];
      if (kind === 'project' || kind === 'graphic') {
        list.forEach((p, i) => { if (p.order == null) p.order = i; });
      }
      update({ ...data, [key]: list });
      setEditing(null);
      notify(t.saved);
    };
    const remove = (kind, id) => {
      if (!window.confirm(t.confirmDelete)) return;
      const key = keyFor(kind);
      update({ ...data, [key]: (data[key] || []).filter(x => x.id !== id) });
      notify(t.deleted);
    };
    const toggleService = id => {
      const services = (data.services || []).map(s => s.id === id ? { ...s, status: s.status === 'disabled' ? 'active' : 'disabled' } : s);
      update({ ...data, services });
    };

    const moveGraphic = (id, dir) => {
      const list = data.projects.map((p, i) => ({ ...p, order: p.order != null ? p.order : i }))
        .filter(p => p.category === 'graphic-design')
        .sort((a,b) => a.order - b.order);
      const idx = list.findIndex(x => x.id === id);
      const to = idx + dir;
      if (idx < 0 || to < 0 || to >= list.length) return;
      const curOrder = list[idx].order;
      list[idx] = { ...list[idx], order: list[to].order };
      list[to] = { ...list[to], order: curOrder };
      const orderMap = {};
      list.forEach(p => { orderMap[p.id] = p.order; });
      update({ ...data, projects: data.projects.map((p, i) => orderMap[p.id] !== undefined ? { ...p, order: orderMap[p.id] } : p) });
      notify(t.saved);
    };
    const setReviewStatus = (id, status) => {
      update({ ...data, testimonials: (data.testimonials || []).map(r => r.id === id ? { ...r, status } : r) });
      notify(t.saved);
    };
    const toggleFeature = id => {
      update({ ...data, testimonials: (data.testimonials || []).map(r => r.id === id ? { ...r, featured: !r.featured } : r) });
      notify(t.saved);
    };
    const removeLead = id => {
      if (!window.confirm(t.confirmDelete)) return;
      update({ ...data, leads: (data.leads || []).filter(x => x.id !== id) });
      notify(t.deleted);
    };

    const exportData = () => {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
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
          update({ ...NV.seed(), ...parsed });
          notify(t.saved);
        } catch (err) { notify(t.wrongPass); }
      };
      reader.readAsText(file);
    };
    const changePass = e => {
      if (e) e.preventDefault();
      if (Date.now() - lastAction.current < 250) return;
      lastAction.current = Date.now();
      if (NV.passHash(curPass) !== (data.adminPassword || NV.DEFAULT_PASSWORD_HASH)) { notify(t.passMismatch); return; }
      if (newPass.length < 6) { notify(t.wrongPass); return; }
      update({ ...data, adminPassword: NV.passHash(newPass) });
      setCurPass(''); setNewPass('');
      notify(t.passUpdated);
    };
    const resetDemo = () => {
      if (!window.confirm(t.resetConfirm)) return;
      update(NV.seed());
      notify(t.saved);
    };

    /* ---------- Multi-language text field ---------- */
    function TriField({ label, value, onChange, multiline = false, placeholder = '' }) {
      const [active, setActive] = useState('en');
      const val = value || NV.emptyTr();
      return (
        <div className="admin-field">
          <label>{label}</label>
          <div className="tri-tabs">
            {['en', 'fr', 'ar'].map(c => (
              <button key={c} type="button" className={active === c ? 'is-active' : ''} onClick={() => setActive(c)}>
                {NV.I18N[c].label}
              </button>
            ))}
          </div>
          {multiline
            ? <textarea rows="3" dir={active === 'ar' ? 'rtl' : 'ltr'} value={val[active] || ''}
                placeholder={placeholder} onChange={e => onChange({ ...val, [active]: e.target.value })} />
            : <input type="text" dir={active === 'ar' ? 'rtl' : 'ltr'} value={val[active] || ''}
                placeholder={placeholder} onChange={e => onChange({ ...val, [active]: e.target.value })} />}
        </div>
      );
    }

    /* ---------- Service editor ---------- */
    function ServiceEditor({ item }) {
      const [f, setF] = useState(() => item ? NV.clone(item) : {
        id: uid('svc'), icon: 'Code2', status: 'active', kind: 'creative', tags: [], title: NV.emptyTr(), description: NV.emptyTr()
      });
      const [tags, setTags] = useState((f.tags || []).join(', '));
      const save = e => {
        e.preventDefault();
        upsert('service', { ...f, status: f.status === 'disabled' ? 'disabled' : 'active', kind: f.kind === 'b2b' ? 'b2b' : 'creative', tags: tags.split(',').map(s => s.trim()).filter(Boolean) });
      };
      return (
        <motion.form className="admin-editor" onSubmit={save} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <div className="admin-editor-head"><h3>{item ? t.edit : t.add} · {t.services}</h3></div>
          <div className="admin-grid-3">
            <div className="admin-field">
              <label>{t.fields.icon}</label>
              <select value={f.icon} onChange={e => setF({ ...f, icon: e.target.value })}>
                {ICON_CHOICES.map(ic => <option key={ic} value={ic}>{ic}</option>)}
              </select>
            </div>
            <div className="admin-field">
              <label>{t.fields.status}</label>
              <select value={f.status === 'disabled' ? 'disabled' : 'active'} onChange={e => setF({ ...f, status: e.target.value })}>
                <option value="active">{t.fields.active} / {t.fields.enabled || t.fields.active}</option>
                <option value="disabled">{t.fields.disabled || 'Disabled'}</option>
              </select>
            </div>
            <div className="admin-field">
              <label>{t.fields.kind}</label>
              <select value={f.kind === 'b2b' ? 'b2b' : 'creative'} onChange={e => setF({ ...f, kind: e.target.value })}>
                <option value="creative">{t.fields.creative}</option>
                <option value="b2b">{t.fields.b2b}</option>
              </select>
            </div>
          </div>
          <TriField label={t.fields.title} value={f.title} onChange={v => setF({ ...f, title: v })} />
          <TriField label={t.fields.description} value={f.description} onChange={v => setF({ ...f, description: v })} multiline />
          <div className="admin-field">
            <label>{t.fields.tags}</label>
            <input value={tags} onChange={e => setTags(e.target.value)} placeholder="Brand Identity, Logo Suite, Print-Ready" />
          </div>
          <div className="admin-editor-actions">
            <button type="button" className="btn btn--glass btn--sm" onClick={() => setEditing(null)}>{t.cancel}</button>
            <button type="button" className="btn btn--glow btn--sm" onClick={save}>{t.save}</button>
          </div>
        </motion.form>
      );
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
            setF(prev => ({ ...prev, image: canvas.toDataURL('image/jpeg', 0.78) }));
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
    function ProjectEditor({ item, fixedCategory, allowedCategories }) {
      const initCat = fixedCategory || (item ? item.category : 'web-apps');
      const catOptions = allowedCategories || CATEGORIES;
      const [f, setF] = useState(() => item ? NV.clone(item) : {
        id: uid('prj'), category: initCat, subType: 'logo', image: '', tags: [], deliverables: [],
        result: NV.emptyTr(), liveUrl: '', caseUrl: '', title: NV.emptyTr(), description: NV.emptyTr(),
        order: (data.projects || []).length
      });
      const [tags, setTags] = useState((f.tags || []).join(', '));
      const [deliverables, setDeliverables] = useState((f.deliverables || []).join(', '));
      const fileRef = useRef(null);
      const [uploading, handleImage] = useImageUpload(setF);
      const isGraphic = f.category === 'graphic-design';
      const save = e => {
        if (e) e.preventDefault();
        const clean = { ...f, tags: tags.split(',').map(s => s.trim()).filter(Boolean), deliverables: deliverables.split(',').map(s => s.trim()).filter(Boolean) };
        if (clean.category === 'graphic-design') clean.subType = clean.subType || 'logo';
        else delete clean.subType;
        upsert('project', clean);
      };
      const preview = /^(https?:|data:)/.test(f.image || '') ? f.image : NV.asset(f.image || 'img/work-fintrail.svg');
      return (
        <motion.form className="admin-editor" onSubmit={save} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <div className="admin-editor-head"><h3>{item ? t.edit : t.add} ? {isGraphic ? siteT.work.filters['graphic-design'] : t.projects}</h3></div>
          <div className="admin-grid-3">
            <div className="admin-field">
              <label>{t.fields.category}</label>
              <select value={f.category} disabled={!!fixedCategory} onChange={e => setF({ ...f, category: e.target.value })}>
                {catOptions.map(c => <option key={c} value={c}>{siteT.work.filters[c]}</option>)}
              </select>
            </div>
            {isGraphic && (
              <div className="admin-field">
                <label>{t.fields.subType}</label>
                <select value={f.subType || 'logo'} onChange={e => setF({ ...f, subType: e.target.value })}>
                  {SUB_TYPES.map(st => <option key={st} value={st}>{t.subTypes[st]}</option>)}
                </select>
              </div>
            )}
            <div className="admin-field">
              <label>{t.fields.image}</label>
              <div className="input-with-btn">
                <input value={f.image || ''} onChange={e => setF({ ...f, image: e.target.value })} placeholder="https://... or upload" />
                <button type="button" className="btn btn--glass btn--xs" onClick={() => fileRef.current?.click()}>
                  <Icon name="Upload" size={14} /> {uploading ? '?' : t.fields.upload}
                </button>
                <input type="file" accept="image/*" ref={fileRef} hidden onChange={handleImage} />
              </div>
            </div>
          </div>
          {f.image && <div className="admin-image-preview"><img src={preview} alt="cover preview" /></div>}
          <TriField label={t.fields.title} value={f.title} onChange={v => setF({ ...f, title: v })} />
          <TriField label={t.fields.description} value={f.description} onChange={v => setF({ ...f, description: v })} multiline />
          <div className="admin-grid-2">
            <TriField label={t.fields.result} value={f.result} onChange={v => setF({ ...f, result: v })} placeholder="+150% Sales" />
            <div className="admin-field">
              <label>{isGraphic ? t.fields.deliverables : t.fields.tags}</label>
              {isGraphic
                ? <input value={deliverables} onChange={e => setDeliverables(e.target.value)} placeholder="Logo files, Brand guide, Mockups" />
                : <input value={tags} onChange={e => setTags(e.target.value)} placeholder="Next.js, Tailwind, Node" />}
            </div>
          </div>
          {isGraphic && (
            <div className="admin-field">
              <label>{t.fields.tags}</label>
              <input value={tags} onChange={e => setTags(e.target.value)} placeholder="Brand Identity, Vector, Print" />
            </div>
          )}
          <div className="admin-grid-2">
            <div className="admin-field"><label>{t.fields.liveUrl}</label><input value={f.liveUrl || ''} onChange={e => setF({ ...f, liveUrl: e.target.value })} placeholder="https://..." dir="ltr" /></div>
            <div className="admin-field"><label>{t.fields.caseUrl}</label><input value={f.caseUrl || ''} onChange={e => setF({ ...f, caseUrl: e.target.value })} placeholder="https://..." dir="ltr" /></div>
          </div>
          <div className="admin-editor-actions">
            <button type="button" className="btn btn--glass btn--sm" onClick={() => setEditing(null)}>{t.cancel}</button>
            <button type="button" className="btn btn--glow btn--sm" onClick={save}>{t.save}</button>
          </div>
        </motion.form>
      );
    }

    /* ---------- Testimonial / Review editor ---------- */
    function ReviewEditor({ item }) {
      const [f, setF] = useState(() => item ? NV.clone(item) : {
        id: uid('tst'), name: '', company: '', initials: '', color: '#7B5CFF', rating: 5,
        status: 'approved', featured: false, source: 'manual', createdAt: new Date().toISOString(),
        role: NV.emptyTr(), quote: NV.emptyTr()
      });
      const save = e => {
        if (e) e.preventDefault();
        const initials = f.initials || (f.name || 'NV').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
        upsert('review', { ...f, initials, status: f.status || 'approved' });
      };
      return (
        <motion.form className="admin-editor" onSubmit={save} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <div className="admin-editor-head"><h3>{item ? t.edit : t.add} ? {t.reviews}</h3></div>
          <div className="admin-grid-3">
            <div className="admin-field"><label>{t.fields.name}</label><input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} required /></div>
            <div className="admin-field"><label>{t.fields.company}</label><input value={f.company} onChange={e => setF({ ...f, company: e.target.value })} /></div>
            <div className="admin-field"><label>{t.fields.rating}</label>
              <select value={f.rating} onChange={e => setF({ ...f, rating: Number(e.target.value) })}>
                {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} / 5</option>)}
              </select>
            </div>
          </div>
          <div className="admin-grid-2">
            <div className="admin-field"><label>{t.fields.status}</label>
              <select value={f.status || 'approved'} onChange={e => setF({ ...f, status: e.target.value })}>
                <option value="pending">{t.pending}</option>
                <option value="approved">{t.approved}</option>
                <option value="rejected">{t.rejected}</option>
              </select>
            </div>
            <div className="admin-field"><label>{t.fields.featured}</label>
              <label className="check-row"><input type="checkbox" checked={!!f.featured} onChange={e => setF({ ...f, featured: e.target.checked })} /> {t.featured}</label>
            </div>
          </div>
          <div className="admin-grid-2">
            <div className="admin-field"><label>{t.fields.initials}</label><input value={f.initials || ''} maxLength="3" onChange={e => setF({ ...f, initials: e.target.value })} placeholder="AM" /></div>
            <div className="admin-field"><label>{t.fields.color}</label>
              <div className="color-field"><input type="color" value={f.color || '#7B5CFF'} onChange={e => setF({ ...f, color: e.target.value })} /><span>{f.color}</span></div>
            </div>
          </div>
          <TriField label={t.fields.role} value={f.role} onChange={v => setF({ ...f, role: v })} />
          <TriField label={t.fields.quote} value={f.quote} onChange={v => setF({ ...f, quote: v })} multiline />
          <div className="admin-editor-actions">
            <button type="button" className="btn btn--glass btn--sm" onClick={() => setEditing(null)}>{t.cancel}</button>
            <button type="button" className="btn btn--glow btn--sm" onClick={save}>{t.save}</button>
          </div>
        </motion.form>
      );
    }

    /* ---------- Contact Settings editor ---------- */
    function ContactSettingsPanel() {
      const [f, setF] = useState(() => NV.clone((data.settings && data.settings.contact) || {
        email: 'hello@novarise.studio', phone: '', whatsapp: '', location: NV.emptyTr(), responseTime: NV.emptyTr(),
        socials: { github: '', linkedin: '', x: '', behance: '' }
      }));
      useEffect(() => { setF(NV.clone((data.settings && data.settings.contact) || f)); }, [data.settings?.contact?.email]);
      const save = () => {
        update({ ...data, settings: { ...(data.settings || {}), contact: f } });
        notify(t.saved);
      };
      return (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="admin-panel">
          <div className="admin-panel-head"><h3>{t.contactSettings}</h3></div>
          <p className="admin-note">{t.contactDesc}</p>
          <div className="admin-card contact-settings-card">
            <div className="admin-grid-2">
              <div className="admin-field"><label>{t.cEmail}</label><input dir="ltr" type="email" value={f.email || ''} onChange={e => setF({ ...f, email: e.target.value })} placeholder="hello@novarise.studio" /></div>
              <div className="admin-field"><label>{t.cPhone}</label><input dir="ltr" value={f.phone || ''} onChange={e => setF({ ...f, phone: e.target.value })} placeholder="+212 6 00 00 00 00" /></div>
            </div>
            <div className="admin-field"><label>WhatsApp URL</label><input dir="ltr" value={f.whatsapp || ''} onChange={e => setF({ ...f, whatsapp: e.target.value })} placeholder="https://wa.me/212600000000" /></div>
            <TriField label={t.cLocation} value={f.location} onChange={v => setF({ ...f, location: v })} />
            <TriField label={t.cResponse} value={f.responseTime} onChange={v => setF({ ...f, responseTime: v })} />
            <h4 className="contact-sub-head">{t.cSocials}</h4>
            <div className="admin-grid-2">
              <div className="admin-field"><label>GitHub</label><input dir="ltr" value={f.socials?.github || ''} onChange={e => setF({ ...f, socials: { ...(f.socials || {}), github: e.target.value } })} placeholder="https://github.com/..." /></div>
              <div className="admin-field"><label>LinkedIn</label><input dir="ltr" value={f.socials?.linkedin || ''} onChange={e => setF({ ...f, socials: { ...(f.socials || {}), linkedin: e.target.value } })} placeholder="https://linkedin.com/..." /></div>
              <div className="admin-field"><label>X / Twitter</label><input dir="ltr" value={f.socials?.x || ''} onChange={e => setF({ ...f, socials: { ...(f.socials || {}), x: e.target.value } })} placeholder="https://x.com/..." /></div>
              <div className="admin-field"><label>Behance / Dribbble</label><input dir="ltr" value={f.socials?.behance || ''} onChange={e => setF({ ...f, socials: { ...(f.socials || {}), behance: e.target.value } })} placeholder="https://behance.net/..." /></div>
            </div>
            <div className="admin-editor-actions">
              <button type="button" className="btn btn--glow btn--sm" onClick={save}><Icon name="Save" size={15} /> {t.saveContact}</button>
            </div>
          </div>
        </motion.div>
      );
    }

    /* ---------- Pricing Notice editor ---------- */
    function PricingNotePanel() {
      const def = () => (NV.defaultPricingNote ? NV.defaultPricingNote() : { en: '', fr: '', ar: '' });
      const [f, setF] = useState(() => NV.clone((data.settings && data.settings.pricingNote) || def()));
      useEffect(() => { setF(NV.clone((data.settings && data.settings.pricingNote) || def())); }, [data.settings && data.settings.pricingNote && data.settings.pricingNote.en, data.settings && data.settings.pricingNote && data.settings.pricingNote.fr, data.settings && data.settings.pricingNote && data.settings.pricingNote.ar]);
      const save = () => {
        update({ ...data, settings: { ...(data.settings || {}), pricingNote: f } });
        notify(t.saved);
      };
      return (
        <div className="admin-card contact-settings-card">
          <div className="admin-card-head"><h3><Icon name="Info" size={18} /> {t.pricingSettings}</h3></div>
          <p className="admin-note" style={{ marginTop: 0 }}>{t.pricingDesc}</p>
          <TriField label={t.pricingSettings} value={f} onChange={setF} multiline />
          <div className="admin-editor-actions" style={{ justifyContent: 'flex-start', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn--glass btn--sm" onClick={() => setF(def())}>{t.pricingDefault}</button>
            <button type="button" className="btn btn--glow btn--sm" onClick={save}><Icon name="Save" size={14} /> {t.savePricing}</button>
          </div>
        </div>
      );
    }

    /* ---------- Audio Settings editor ---------- */
    function AudioSettingsPanel() {
      const def = () => (NV.defaultAudio ? NV.defaultAudio() : { url: 'assets/audio/track.mp3', enabled: true });
      const [f, setF] = useState(() => NV.clone((data.settings && data.settings.audio) || def()));
      const audioRefLocal = useRef(null);
      const [previewing, setPreviewing] = useState(false);
      useEffect(() => { setF(NV.clone((data.settings && data.settings.audio) || def())); }, [data.settings && data.settings.audio && data.settings.audio.url, data.settings && data.settings.audio && data.settings.audio.enabled]);
      const resolved = (() => {
        const u = (f.url || '').trim();
        if (!u) return NV.asset('audio/track.mp3');
        if (/^(https?:|data:|blob:)/i.test(u)) return u;
        return NV.asset(u.replace(/^\/+/, '').replace(/^assets\//, ''));
      })();
      const save = () => {
        update({ ...data, settings: { ...(data.settings || {}), audio: { ...f, url: (f.url || '').trim() || 'assets/audio/track.mp3', enabled: f.enabled !== false } } });
        notify(t.saved);
      };
      const resetDefault = () => setF(def());
      const togglePreview = async () => {
        const el = audioRefLocal.current;
        if (!el) return;
        if (previewing) { el.pause(); setPreviewing(false); return; }
        try { el.volume = 0.35; await el.play(); setPreviewing(true); } catch (e) { setPreviewing(false); }
      };
      return (
        <div className="admin-card contact-settings-card">
          <div className="admin-card-head"><h3><Icon name="Music" size={18} /> {t.audioSettings || 'Ambient Music'}</h3></div>
          <p className="admin-note">{t.audioDesc || ''}</p>
          <div className="admin-field">
            <label>{t.audioUrl || 'Track URL / Path'}</label>
            <input dir="ltr" value={f.url || ''} onChange={e => setF({ ...f, url: e.target.value })} placeholder="assets/audio/track.mp3 or https://..." />
          </div>
          <label className="check-row"><input type="checkbox" checked={f.enabled !== false} onChange={e => setF({ ...f, enabled: e.target.checked })} /> {t.fields.active}</label>
          <audio ref={audioRefLocal} src={resolved} preload="none" onEnded={() => setPreviewing(false)} onPause={() => { if (audioRefLocal.current && audioRefLocal.current.ended) setPreviewing(false); }} />
          <div className="admin-editor-actions" style={{ justifyContent: 'flex-start', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn--glass btn--sm" onClick={togglePreview}><Icon name={previewing ? 'Pause' : 'Play'} size={14} /> {previewing ? (t.pause || 'Pause') : (t.audioPreview || 'Preview')}</button>
            <button type="button" className="btn btn--glass btn--sm" onClick={resetDefault}>{t.audioDefault || 'Use default'}</button>
            <button type="button" className="btn btn--glow btn--sm" onClick={save}><Icon name="Save" size={14} /> {t.audioSave || 'Save Audio Settings'}</button>
          </div>
        </div>
      );
    }

    /* ---------- LOGIN GATE ---------- */
    if (!unlocked) {
      return (
        <div className="admin-shell">
          <div className="admin-login">
            <div className="admin-login-brand gap-2.5"><BrandMark /><span className="brand-text">NOVARISE DZ</span></div>
            <div className="admin-login-top"><LangSwitch lang={lang} onChange={setLang} compact /></div>
            <div className="admin-login-icon"><Icon name="LockKeyhole" size={26} /></div>
            <h1>{t.loginTitle}</h1>
            <p>{t.loginDesc}</p>
            <form onSubmit={unlock} className="admin-login-form">
              <label>{t.password}</label>
              <input type="password" value={passInput} onChange={e => setPassInput(e.target.value)} autoFocus placeholder="••••••••••" />
              {passError && <span className="field-error">{passError}</span>}
              <button type="button" className="btn btn--primary btn--full" onClick={unlock}>{t.unlock}</button>
            </form>
            <a href={NV.BASE + 'index.html'} className="admin-back"><Icon name="ArrowLeft" size={15} className="flip-rtl" /> {t.backSite}</a>
          </div>
        </div>
      );
    }

    /* ---------- DASHBOARD ---------- */
    const tabs = [
      ['overview', 'LayoutDashboard', t.dashboard], ['services', 'Blocks', t.services],
      ['projects', 'FolderKanban', t.projects], ['graphic', 'Palette', siteT.work.filters['graphic-design']],
      ['reviews', 'MessageSquareQuote', t.reviews], ['contact', 'Mail', t.contact],
      ['leads', 'Inbox', t.leads], ['settings', 'Settings', t.settings]
    ];
    const pendingReviews = (data.testimonials || []).filter(r => (r.status || 'approved') === 'pending').length;
    const counts = {
      services: data.services.filter(s => s.status !== 'disabled' && s.status !== 'draft').length,
      projects: data.projects.length,
      reviews: data.testimonials.filter(r => (r.status || 'approved') === 'approved').length,
      leads: (data.leads || []).length
    };

    return (
      <div className="admin-shell">
        <header className="admin-header">
          <div className="admin-header-left">
            <a href={NV.BASE + 'index.html'} className="brand gap-2.5"><BrandMark /><span className="brand-text">NOVARISE DZ</span></a>
            <span className="admin-badge"><Icon name="ShieldCheck" size={13} /> {t.title}</span>
          </div>
          <div className="admin-header-right">
            <LangSwitch lang={lang} onChange={setLang} compact />
            <a href={NV.BASE + 'index.html'} className="btn btn--glass btn--sm"><Icon name="ExternalLink" size={14} /> {t.backSite}</a>
            <button type="button" className="btn btn--glass btn--sm" onClick={lock}><Icon name="Lock" size={14} /> {t.logout}</button>
          </div>
        </header>

        <div className="container admin-body">
          <div className="admin-intro">
            <div><h1>{t.title}</h1><p>{t.subtitle}</p></div>
            <span className="live-sync"><span className="status-dot" /> {t.liveSync}</span>
          </div>

          <nav className="admin-tabs" aria-label="Admin sections">
            {tabs.map(([key, icon, label]) => (
              <button key={key} type="button" className={tab === key ? 'is-active' : ''} onClick={() => { setTab(key); setEditing(null); }}>
                <Icon name={icon} size={16} /> <span>{label}</span>
                {key === 'leads' && counts.leads > 0 && <em className="tab-count">{counts.leads}</em>}
                {key === 'reviews' && pendingReviews > 0 && <em className="tab-count tab-count--amber">{pendingReviews}</em>}
              </button>
            ))}
          </nav>

          <AnimatePresence>
            {toast && <motion.div className="admin-toast" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}><Icon name="CheckCircle2" size={16} /> {toast}</motion.div>}
          </AnimatePresence>

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="admin-panel">
              <div className="admin-stats">
                {[
                  ['services', 'Blocks', 'purple'], ['projects', 'FolderKanban', 'cyan'],
                  ['reviews', 'MessageSquareQuote', 'amber'], ['leads', 'Inbox', 'green']
                ].map(([k, ic, color]) => (
                  <div className={`admin-stat admin-stat--${color}`} key={k}>
                    <span className="admin-stat-icon"><Icon name={ic} size={20} /></span>
                    <strong>{counts[k]}</strong>
                    <small>{t.stats[k]}</small>
                  </div>
                ))}
              </div>
              {pendingReviews > 0 && (
                <div className="admin-card pending-banner">
                  <div className="admin-card-head">
                    <h3>{t.pending} · {t.reviews} ({pendingReviews})</h3>
                    <button type="button" className="btn btn--glow btn--xs" onClick={() => { setReviewFilter('pending'); setTab('reviews'); }}>{t.approve}</button>
                  </div>
                </div>
              )}
              <div className="admin-card">
                <div className="admin-card-head"><h3>{t.leads}</h3></div>
                {(data.leads || []).length === 0 ? <p className="admin-empty">{t.emptyLeads}</p> : (
                  <div className="admin-list">
                    {data.leads.slice(0, 5).map(l => (
                      <div className="admin-row" key={l.id}>
                        <div>
                          <strong>{l.name}</strong>
                          <small>{l.email} ? {l.budget || '?'}{(l.serviceLabel || l.service) ? ` ? ${l.serviceLabel || l.service}` : ''}{(l.countryLabel || l.country) ? ` ? ${l.countryLabel || l.country}` : ''}</small>
                          <p>{l.details}</p>
                        </div>
                        <button type="button" className="icon-danger" aria-label={t.delete} onClick={() => removeLead(l.id)}><Icon name="Trash2" size={16} /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <p className="admin-note"><Icon name="Info" size={15} /> {t.demoNotice}</p>
            </motion.div>
          )}

          {/* SERVICES */}
          {tab === 'services' && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="admin-panel">
              <div className="admin-panel-head">
                <h3>{t.services} <small>({(data.services || []).filter(s => s.kind !== 'b2b').length} {t.itemsCount})</small></h3>
                {!editing && <button type="button" className="btn btn--glow btn--sm" onClick={() => setEditing({ kind: 'service', item: null })}><Icon name="Plus" size={15} /> {t.add}</button>}
              </div>
              {editing?.kind === 'service' && <ServiceEditor item={editing.item} />}
              <div className="admin-list">
                {(data.services || []).filter(s => s.kind !== 'b2b').map((s, idx) => (
                  <div className={`admin-row ${s.status === 'disabled' ? 'is-disabled-row' : ''}`} key={s.id}>
                    <span className="admin-row-num">0{idx + 1}</span>
                    <span className="admin-row-icon"><Icon name={s.icon || 'Code2'} size={19} /></span>
                    <div className="admin-row-main">
                      <strong>{tr(s.title, lang)}</strong>
                      <small>{tr(s.description, lang)}</small>
                      <div className="mini-tags">{(s.tags || []).map((tg, i) => <span key={i}>{tg}</span>)}</div>
                    </div>
                    <span className={`status-badge ${s.status === 'disabled' ? 'is-draft' : ''}`}>{s.status === 'disabled' ? (t.fields.disabled || 'Disabled') : t.fields.active}</span>
                    <button type="button" className={`btn btn--glass btn--xs ${s.status === 'disabled' ? '' : 'is-active'}`} onClick={() => toggleService(s.id)}>
                      <Icon name={s.status === 'disabled' ? 'EyeOff' : 'Eye'} size={14} /> {s.status === 'disabled' ? (t.fields.disabled || 'Disabled') : (t.fields.enabled || t.fields.active)}
                    </button>
                    <button type="button" className="icon-btn" aria-label={t.edit} onClick={() => setEditing({ kind: 'service', item: s })}><Icon name="Pencil" size={16} /></button>
                    <button type="button" className="icon-danger" aria-label={t.delete} onClick={() => remove('service', s.id)}><Icon name="Trash2" size={16} /></button>
                  </div>
                ))}
              </div>

              <div className="admin-panel-head" style={{ marginTop: 26 }}>
                <h3>{t.b2bSection || 'B2B / Systems'}</h3>
              </div>
              <p className="admin-note" style={{ marginTop: 0 }}>{t.b2bDesc}</p>
              <div className="admin-list">
                {(data.services || []).filter(s => s.kind === 'b2b').map(s => (
                  <div className={`admin-row ${s.status === 'disabled' ? 'is-disabled-row' : ''}`} key={s.id}>
                    <span className="admin-row-icon"><Icon name={s.icon || 'BarChart3'} size={19} /></span>
                    <div className="admin-row-main">
                      <strong>{tr(s.title, lang)}</strong>
                      <small>{tr(s.description, lang)}</small>
                      <div className="mini-tags">{(s.tags || []).map((tg, i) => <span key={i}>{tg}</span>)}</div>
                    </div>
                    <span className={`status-badge ${s.status === 'disabled' ? 'is-draft' : ''}`}>{s.status === 'disabled' ? (t.fields.disabled || 'Disabled') : t.fields.active}</span>
                    <button type="button" className={`btn btn--glass btn--xs ${s.status === 'disabled' ? '' : 'is-active'}`} onClick={() => toggleService(s.id)}>
                      <Icon name={s.status === 'disabled' ? 'EyeOff' : 'Eye'} size={14} /> {s.status === 'disabled' ? (t.fields.disabled || 'Disabled') : (t.fields.enabled || t.fields.active)}
                    </button>
                    <button type="button" className="icon-btn" aria-label={t.edit} onClick={() => setEditing({ kind: 'service', item: s })}><Icon name="Pencil" size={16} /></button>
                    <button type="button" className="icon-danger" aria-label={t.delete} onClick={() => remove('service', s.id)}><Icon name="Trash2" size={16} /></button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* PROJECTS */}
          {tab === 'projects' && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="admin-panel">
              <div className="admin-panel-head">
                <h3>{t.projects} <small>({data.projects.filter(p => p.category !== 'graphic-design').length} {t.itemsCount})</small></h3>
                {!editing && <button type="button" className="btn btn--glow btn--sm" onClick={() => setEditing({ kind: 'project', item: null })}><Icon name="Plus" size={15} /> {t.add}</button>}
              </div>
              {editing?.kind === 'project' && !editing.graphic && <ProjectEditor item={editing.item} allowedCategories={CATEGORIES.filter(c => c !== 'graphic-design')} />}
              <div className="admin-list">
                {data.projects.filter(p => p.category !== 'graphic-design').map(p => {
                  const src = /^(https?:|data:)/.test(p.image || '') ? p.image : NV.asset(p.image || 'img/work-fintrail.svg');
                  return (
                    <div className="admin-row" key={p.id}>
                      <img className="admin-thumb" src={src} alt="" />
                      <div className="admin-row-main">
                        <strong>{tr(p.title, lang)}</strong>
                        <small>{siteT.work.filters[p.category] || p.category} · {tr(p.result, lang)}</small>
                        <div className="mini-tags">{(p.tags || []).map((tg, i) => <span key={i}>{tg}</span>)}</div>
                      </div>
                      <button type="button" className="icon-btn" aria-label={t.edit} onClick={() => setEditing({ kind: 'project', item: p })}><Icon name="Pencil" size={16} /></button>
                      <button type="button" className="icon-danger" aria-label={t.delete} onClick={() => remove('project', p.id)}><Icon name="Trash2" size={16} /></button>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* GRAPHIC DESIGN */}
          {tab === 'graphic' && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="admin-panel">
              <div className="admin-panel-head">
                <h3>{siteT.work.filters['graphic-design']} <small>({data.projects.filter(p => p.category === 'graphic-design').length} {t.itemsCount})</small></h3>
                {!editing && <button type="button" className="btn btn--glow btn--sm" onClick={() => setEditing({ kind: 'project', item: null, graphic: true })}><Icon name="Plus" size={15} /> {t.add}</button>}
              </div>
              {editing?.kind === 'project' && (editing.graphic || editing.item?.category === 'graphic-design') && <ProjectEditor item={editing.item} fixedCategory="graphic-design" />}
              <div className="admin-list">
                {data.projects.filter(p => p.category === 'graphic-design').slice().sort((a,b) => (a.order||0)-(b.order||0)).map((p, idx, arr) => {
                  const src = /^(https?:|data:)/.test(p.image || '') ? p.image : NV.asset(p.image || 'img/work-fintrail.svg');
                  return (
                    <div className="admin-row" key={p.id}>
                      <img className="admin-thumb" src={src} alt="" />
                      <div className="admin-row-main">
                        <strong>{tr(p.title, lang) || '(Untitled)'}</strong>
                        <small>{t.subTypes[p.subType || 'logo']} ? {tr(p.description, lang)}</small>
                        <div className="mini-tags">{(p.deliverables || []).map((tg, i) => <span key={i}>{tg}</span>)}</div>
                      </div>
                      <div className="reorder-btns">
                        <button type="button" className="icon-btn" aria-label={t.moveUp} disabled={idx === 0} onClick={() => moveGraphic(p.id, -1)}><Icon name="ChevronUp" size={16} /></button>
                        <button type="button" className="icon-btn" aria-label={t.moveDown} disabled={idx === arr.length - 1} onClick={() => moveGraphic(p.id, 1)}><Icon name="ChevronDown" size={16} /></button>
                      </div>
                      <button type="button" className="icon-btn" aria-label={t.edit} onClick={() => setEditing({ kind: 'project', item: p, graphic: true })}><Icon name="Pencil" size={16} /></button>
                      <button type="button" className="icon-danger" aria-label={t.delete} onClick={() => remove('project', p.id)}><Icon name="Trash2" size={16} /></button>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* REVIEWS MODERATION */}
          {tab === 'reviews' && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="admin-panel">
              <div className="admin-panel-head">
                <h3>{t.reviews} <small>({data.testimonials.length} {t.itemsCount})</small></h3>
                {!editing && <button type="button" className="btn btn--glow btn--sm" onClick={() => setEditing({ kind: 'review', item: null })}><Icon name="Plus" size={15} /> {t.add}</button>}
              </div>
              <div className="filters admin-filter-bar">
                {[['all', t.all || t.dashboard], ['pending', t.pending], ['approved', t.approved], ['rejected', t.rejected]].map(([k, lbl]) => (
                  <button key={k} type="button" className={`filter-btn ${reviewFilter === k ? 'is-active' : ''}`} onClick={() => setReviewFilter(k)}>
                    {lbl} {k === 'pending' ? `(${pendingReviews})` : k === 'all' ? `(${data.testimonials.length})` : `(${(data.testimonials || []).filter(r => (r.status || 'approved') === k).length})`}
                  </button>
                ))}
              </div>
              {editing?.kind === 'review' && <ReviewEditor item={editing.item} />}
              <div className="admin-list">
                {(data.testimonials || []).filter(r => reviewFilter === 'all' || (r.status || 'approved') === reviewFilter).map(r => (
                  <div className={`admin-row review-admin-row review-status--${r.status || 'approved'}`} key={r.id}>
                    <span className="avatar" style={{ background: `linear-gradient(135deg, ${r.color || '#7B5CFF'}, #38BDF8)` }}>{r.initials || (r.name || 'N').slice(0, 2)}</span>
                    <div className="admin-row-main">
                      <strong>{r.name}{r.company ? ' · ' + r.company : ''}</strong>
                      <div className="review-badges">
                        <span className={`status-badge status-badge--${r.status || 'approved'}`}>{t[r.status || 'approved']}</span>
                        {r.featured && <span className="status-badge status-badge--featured">{t.featured}</span>}
                        <small className="muted-badge">{r.source === 'visitor' ? t.visitor : t.manual}</small>
                      </div>
                      <small>{'?'.repeat(Number(r.rating) || 5)} ? {tr(r.role, lang)}</small>
                      <p className="admin-quote">{tr(r.quote, lang)}</p>
                      <div className="moderation-actions">
                        {(r.status || 'approved') !== 'approved' && (
                          <button type="button" className="btn btn--glass btn--xs btn--ok" onClick={() => setReviewStatus(r.id, 'approved')}><Icon name="Check" size={14} /> {t.approve}</button>
                        )}
                        {(r.status || 'approved') !== 'rejected' && (
                          <button type="button" className="btn btn--glass btn--xs btn--warn" onClick={() => setReviewStatus(r.id, 'rejected')}><Icon name="X" size={14} /> {t.reject}</button>
                        )}
                        <button type="button" className={`btn btn--glass btn--xs ${r.featured ? 'is-active' : ''}`} onClick={() => toggleFeature(r.id)}>
                          <Icon name="Star" size={14} /> {r.featured ? t.unfeature : t.feature}
                        </button>
                      </div>
                    </div>
                    <button type="button" className="icon-btn" aria-label={t.edit} onClick={() => setEditing({ kind: 'review', item: r })}><Icon name="Pencil" size={16} /></button>
                    <button type="button" className="icon-danger" aria-label={t.delete} onClick={() => remove('review', r.id)}><Icon name="Trash2" size={16} /></button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* CONTACT SETTINGS */}
          {tab === 'contact' && <ContactSettingsPanel />}

          {/* LEADS */}
          {tab === 'leads' && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="admin-panel">
              <div className="admin-panel-head"><h3>{t.leads} <small>({(data.leads || []).length})</small></h3></div>
              {(data.leads || []).length === 0 ? <p className="admin-empty">{t.emptyLeads}</p> : (
                <div className="admin-list">
                  {data.leads.map(l => (
                    <div className="admin-row" key={l.id}>
                      <div className="admin-row-main">
                        <strong>{l.name} · <span className="lead-email">{l.email}</span></strong>
                        <small>{t.leadFrom} · {l.budget} · {new Date(l.createdAt).toLocaleString()}</small>
                        <p className="admin-quote">{l.details}</p>
                      </div>
                      <button type="button" className="icon-danger" aria-label={t.delete} onClick={() => removeLead(l.id)}><Icon name="Trash2" size={16} /></button>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* SETTINGS */}
          {tab === 'settings' && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="admin-panel admin-settings">
              <AudioSettingsPanel />
              <PricingNotePanel />
              <div className="admin-card">
                <h3>{t.changePass}</h3>
                <form onSubmit={changePass} className="admin-grid-2">
                  <div className="admin-field"><label>{t.currentPass}</label><input type="password" value={curPass} onChange={e => setCurPass(e.target.value)} /></div>
                  <div className="admin-field"><label>{t.newPass}</label><input type="password" value={newPass} onChange={e => setNewPass(e.target.value)} /></div>
                  <div><button type="button" className="btn btn--glow btn--sm" onClick={changePass}>{t.savePass}</button></div>
                </form>
              </div>
              <div className="admin-card">
                <h3>{t.settingsTitle}</h3>
                <div className="admin-actions">
                  <button type="button" className="btn btn--glass btn--sm" onClick={exportData}><Icon name="Download" size={15} /> {t.exportData}</button>
                  <button type="button" className="btn btn--glass btn--sm" onClick={() => importRef.current?.click()}><Icon name="Upload" size={15} /> {t.importData}</button>
                  <input type="file" accept="application/json" ref={importRef} hidden onChange={importData} />
                  <button type="button" className="btn btn--glass btn--sm btn--danger" onClick={resetDemo}><Icon name="RotateCcw" size={15} /> {t.resetData}</button>
                </div>
              </div>
              <p className="admin-note"><Icon name="Info" size={15} /> {t.demoNotice}</p>
            </motion.div>
          )}
        </div>
      </div>
    );
  }

  ReactDOM.createRoot(document.getElementById('root')).render(<Admin />);
})();
