/* NOVARISE — shared React UI primitives (JSX source) */
(function () {
  'use strict';

  const {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState
  } = React;
  const {
    motion,
    useInView,
    useScroll,
    useTransform
  } = window.Motion;
  const NV = window.NV;
  const camel = k => k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  function Icon({
    name,
    size = 20,
    className = '',
    strokeWidth = 1.8
  }) {
    const icons = window.lucide?.icons || {};
    const node = icons[name] || icons.Sparkles;
    if (!node) return null;
    if (!Array.isArray(node)) return null;
    const render = (entry, i) => {
      if (!Array.isArray(entry)) return entry;
      const [tag, attrs, children] = entry;
      const clean = {};
      Object.keys(attrs || {}).forEach(k => {
        clean[camel(k)] = attrs[k];
      });
      const kids = Array.isArray(children) ? children.map(render) : children == null ? null : [children];
      return React.createElement(tag, {
        key: i,
        ...clean
      }, kids);
    };
    const [,, children] = node;
    return /*#__PURE__*/React.createElement("svg", {
      xmlns: "http://www.w3.org/2000/svg",
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: strokeWidth,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      className: className,
      "aria-hidden": "true"
    }, Array.isArray(children) ? children.map(render) : null);
  }
  function BrandMark({
    size = 38
  }) {
    return /*#__PURE__*/React.createElement("svg", {
      width: size,
      height: size,
      viewBox: "0 0 40 40",
      fill: "none",
      "aria-hidden": "true"
    }, /*#__PURE__*/React.createElement("defs", null, /*#__PURE__*/React.createElement("linearGradient", {
      id: "nv-orbit",
      x1: "3",
      y1: "3",
      x2: "37",
      y2: "37",
      gradientUnits: "userSpaceOnUse"
    }, /*#__PURE__*/React.createElement("stop", {
      stopColor: "#7B5CFF"
    }), /*#__PURE__*/React.createElement("stop", {
      offset: "1",
      stopColor: "#38BDF8"
    }))), /*#__PURE__*/React.createElement("circle", {
      cx: "20",
      cy: "20",
      r: "15",
      stroke: "url(#nv-orbit)",
      strokeWidth: "1.4",
      opacity: ".85"
    }), /*#__PURE__*/React.createElement("ellipse", {
      cx: "20",
      cy: "20",
      rx: "17",
      ry: "7",
      transform: "rotate(-28 20 20)",
      stroke: "url(#nv-orbit)",
      strokeWidth: "1.2",
      opacity: ".65"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M20 9.5 23.1 17.2 30.8 20 23.1 22.8 20 30.5 16.9 22.8 9.2 20 16.9 17.2Z",
      fill: "url(#nv-orbit)"
    }), /*#__PURE__*/React.createElement("circle", {
      cx: "32.5",
      cy: "12",
      r: "2.1",
      fill: "#F59E0B"
    }));
  }
  function FixedBackdrop() {
    const {
      scrollYProgress
    } = useScroll();
    const deepen = useTransform(scrollYProgress, [0, 0.4, 1], [0, 0.08, 0.20]);
    return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      className: "fixed-bg",
      "aria-hidden": "true",
      style: {
        backgroundImage: `url("${NV.asset('img/novarise-bg.jpeg')}")`
      }
    }), /*#__PURE__*/React.createElement("div", {
      className: "fixed-bg-veil",
      "aria-hidden": "true"
    }), /*#__PURE__*/React.createElement(motion.div, {
      className: "fixed-bg-deepen",
      "aria-hidden": "true",
      style: {
        opacity: deepen
      }
    }), /*#__PURE__*/React.createElement("div", {
      className: "fixed-bg-ambient",
      "aria-hidden": "true"
    }));
  }
  function Reveal({
    children,
    delay = 0,
    className = '',
    as = 'div'
  }) {
    const Tag = motion[as] || motion.div;
    return /*#__PURE__*/React.createElement(Tag, {
      className: className,
      initial: {
        opacity: 0,
        y: 38,
        filter: 'blur(4px)'
      },
      whileInView: {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)'
      },
      viewport: {
        once: true,
        amount: 0.12
      },
      transition: {
        duration: 0.65,
        delay,
        ease: [0.22, 1, 0.36, 1]
      }
    }, children);
  }
  function LangSwitch({
    lang,
    onChange,
    compact = false
  }) {
    return /*#__PURE__*/React.createElement("div", {
      className: `lang-switch ${compact ? 'lang-switch--compact' : ''}`,
      role: "group",
      "aria-label": "Language / Langue / \u0627\u0644\u0644\u063A\u0629"
    }, ['en', 'fr', 'ar'].map(code => /*#__PURE__*/React.createElement("button", {
      key: code,
      type: "button",
      className: `lang-btn ${lang === code ? 'is-active' : ''}`,
      "aria-pressed": lang === code,
      onClick: () => onChange(code),
      title: NV.I18N[code].name
    }, NV.I18N[code].label)));
  }
  function applyDocumentLang(lang) {
    const dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.classList.toggle('is-rtl', dir === 'rtl');
    document.documentElement.classList.toggle('is-arabic', lang === 'ar');
  }
  function useStore() {
    const [data, setData] = useState(() => NV.load());
    const set = useCallback(next => {
      setData(next);
      NV.save(next);
    }, []);
    useEffect(() => {
      const sync = () => setData(NV.load());
      window.addEventListener('storage', sync);
      window.addEventListener('novarise:data', sync);
      return () => {
        window.removeEventListener('storage', sync);
        window.removeEventListener('novarise:data', sync);
      };
    }, []);
    return [data, set];
  }
  function GradientHeading({
    before,
    accent,
    after = '',
    className = ''
  }) {
    return /*#__PURE__*/React.createElement("span", {
      className: className
    }, before, ' ', /*#__PURE__*/React.createElement("span", {
      className: "gradient-text"
    }, accent), after ? ' ' + after : '');
  }
  function CountUp({
    value,
    decimals = 0,
    suffix = ''
  }) {
    const ref = useRef(null);
    const inView = useInView(ref, {
      once: true,
      amount: 0.5
    });
    const [display, setDisplay] = useState('0' + suffix);
    useEffect(() => {
      if (!inView) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setDisplay(value.toFixed(decimals) + suffix);
        return;
      }
      let raf, start;
      const tick = now => {
        if (!start) start = now;
        const p = Math.min((now - start) / 1300, 1);
        const e = 1 - Math.pow(1 - p, 3);
        setDisplay((value * e).toFixed(decimals) + suffix);
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    }, [inView, value, decimals, suffix]);
    return /*#__PURE__*/React.createElement("span", {
      ref: ref
    }, display);
  }
  window.NVUI = {
    Icon,
    BrandMark,
    FixedBackdrop,
    Reveal,
    LangSwitch,
    applyDocumentLang,
    useStore,
    GradientHeading,
    CountUp
  };
})();
