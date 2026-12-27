import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { Strings } from '../i18n';

export function InfoSections({ t }: { t: Strings }) {
  const [open, setOpen] = useState<Set<number>>(() => new Set());

  const toggle = (index: number) => {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  return (
    <div className="info-sections">
      <section aria-labelledby="how" className="info-section info-section--how">
        <h2 id="how">{t.howTitle}</h2>
        <ol className="how-grid">
          {t.howSteps.map((step, index) => (
            <li key={step.title} className="how-step">
              <span className="how-num">{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="faq" className="info-section info-section--faq">
        <h2 id="faq">{t.faqTitle}</h2>
        <div className="faq-list">
          {t.faq.map((item, index) => {
            const isOpen = open.has(index);
            const panelId = `faq-panel-${index}`;
            return (
              <div key={item.q} className="faq-item">
                <button
                  type="button"
                  className="faq-trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(index)}
                >
                  <span>{item.q}</span>
                  <ChevronDown size={18} className={isOpen ? 'faq-chevron is-open' : 'faq-chevron'} aria-hidden="true" />
                </button>
                <div id={panelId} className="faq-panel" data-open={isOpen ? 'true' : 'false'}>
                  <div className="faq-panel-inner">
                    <p>{item.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
