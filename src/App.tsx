import { useEffect, useRef, useState } from 'react';
import { Check, Feather, Languages, Moon, Sun } from 'lucide-react';
import { detectLocale, strings, type Locale } from './i18n';
import { SignatureApp } from './components/SignatureApp';
import { InfoSections } from './components/InfoSections';

function initialDark(): boolean {
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) return true;
  try {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
  } catch {
    /* ignore */
  }
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function applyTheme(dark: boolean) {
  document.documentElement.classList.toggle('dark', dark);
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) meta.remove();
  const meta = document.createElement('meta');
  meta.name = 'theme-color';
  meta.content = dark ? '#0c1312' : '#f7f4ee';
  document.head.append(meta);
}

function updateMeta(t: (typeof strings)[Locale]) {
  document.title = t.title;
  document.documentElement.lang = t.htmlLang;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', t.description);
}

function LanguageMenu({ locale, t, onChange }: { locale: Locale; t: (typeof strings)[Locale]; onChange: (l: Locale) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="language-menu" ref={ref}>
      <button
        type="button"
        className="icon-btn"
        aria-label={t.language}
        title={t.language}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Languages size={18} aria-hidden="true" />
      </button>
      {open && (
        <div className="menu-popover" role="menu" aria-label={t.language}>
          {(['id', 'en'] as Locale[]).map((code) => (
            <button
              key={code}
              type="button"
              role="menuitemradio"
              aria-checked={locale === code}
              className="menu-item"
              onClick={() => {
                setOpen(false);
                onChange(code);
              }}
            >
              <span>{strings[code].languageName}</span>
              {locale === code && <Check size={16} aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [locale, setLocale] = useState<Locale>(() => detectLocale());
  const [dark, setDark] = useState<boolean>(() => initialDark());
  const [editing, setEditing] = useState(false);
  const t = strings[locale];

  useEffect(() => {
    applyTheme(dark);
  }, [dark]);

  useEffect(() => {
    updateMeta(t);
  }, [t]);

  const changeLocale = (next: Locale) => {
    setLocale(next);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('lang', next);
      window.history.replaceState(null, '', url);
    } catch {
      /* ignore */
    }
  };

  const toggleTheme = () => {
    setDark((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('theme', next ? 'dark' : 'light');
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  return (
    <>
      <a className="skip-link" href="#main">
        {t.skipToContent}
      </a>
      <header className="site-header">
        <a href={import.meta.env.BASE_URL} className="brand" aria-label={t.brand}>
          <span className="brand-mark" aria-hidden="true">
            <Feather size={17} strokeWidth={2.25} />
          </span>
          <span className="brand-name">{t.brand}</span>
        </a>
        {!editing && (
          <nav className="header-nav" aria-label={t.brand}>
            <a href="#how">{t.howTitle}</a>
            <a href="#faq">{t.faqTitle}</a>
          </nav>
        )}
        <div className="header-actions">
          <LanguageMenu locale={locale} t={t} onChange={changeLocale} />
          <button
            type="button"
            className="icon-btn"
            aria-label={t.toggleTheme}
            title={t.toggleTheme}
            onClick={toggleTheme}
          >
            {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          </button>
        </div>
      </header>
      <main id="main" className="site-main" tabIndex={-1}>
        {!editing && (
          <section className="hero">
            <p className="hero-eyebrow">{t.heroEyebrow}</p>
            <h1 className="hero-title">
              {t.heroTitle}
              <span className="hero-accent">{t.heroAccent}</span>
            </h1>
            <p className="hero-subtitle">{t.heroSubtitle}</p>
          </section>
        )}
        <SignatureApp t={t} locale={locale} editing={editing} onEditingChange={setEditing} />
        {!editing && <InfoSections t={t} />}
      </main>
      {!editing && (
        <footer className="site-footer">
          <div className="footer-inner">
            <div className="footer-brand">
              <span className="footer-mark" aria-hidden="true">
                <Feather size={17} strokeWidth={2.25} />
              </span>
              <div className="footer-copy">
                <p className="footer-name">{t.brand}</p>
                <p className="footer-note">{t.footerNote}</p>
              </div>
            </div>
            <nav className="footer-nav" aria-label={t.brand}>
              <a href="#how">{t.howTitle}</a>
              <a href="#faq">{t.faqTitle}</a>
              <a href="#main">{t.backToTop}</a>
            </nav>
          </div>
        </footer>
      )}
    </>
  );
}
