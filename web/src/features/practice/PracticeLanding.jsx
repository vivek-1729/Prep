import { PRACTICE_SECTIONS } from '@content/practice/manifest.js';
import { THEORY_SECTIONS } from '../../lib/theory';
import { ModuleHeader } from '../../components/ModuleHeader';
import { Collapsible } from '../../components/Collapsible';

const theoryLabels = Object.fromEntries(
  Object.values(THEORY_SECTIONS).flat().map((m) => [m.id, m.label])
);

function PracticeModuleShell({ shell }) {
  return (
    <div className="practice-module-shell">
      <p className="practice-shell-overview">{shell.overview}</p>
      {shell.howItWorks?.length > 0 && (
        <div className="practice-shell-block">
          <div className="practice-shell-label">How it works</div>
          <ul>
            {shell.howItWorks.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </div>
      )}
      {shell.tips?.length > 0 && (
        <div className="practice-shell-block">
          <div className="practice-shell-label">Tips</div>
          <ul>
            {shell.tips.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </div>
      )}
      {shell.relatedTheory?.length > 0 && (
        <div className="practice-shell-block">
          <div className="practice-shell-label">Related theory</div>
          <p className="practice-shell-theory">
            {shell.relatedTheory.map((id) => theoryLabels[id] ?? id).join(' · ')}
          </p>
        </div>
      )}
      {shell.phase && <span className="practice-phase-tag">Phase {shell.phase}</span>}
    </div>
  );
}

export function PracticeLanding({ casePill, onSelect }) {
  return (
    <div>
      <ModuleHeader
        tag="Practice"
        title="Practice Modules"
        subtitle="Drills, structured exercises, and full case simulation — each module maps to theory frameworks."
      />
      {casePill && <div className="pill">{casePill}</div>}

      {PRACTICE_SECTIONS.map((section) => (
        <section key={section.id} className="practice-section">
          <div className="practice-section-header">
            <h2 className="practice-section-title">{section.title}</h2>
            <p className="practice-section-sub">{section.subtitle}</p>
          </div>
          <div className="practice-section-grid">
            {section.items.map((item) => (
              <article
                key={item.id}
                className={`practice-module-card ${item.shell?.phase ? 'practice-module-card--phase' : ''}`}
              >
                <button
                  type="button"
                  className="practice-module-card-main"
                  onClick={() => onSelect(item.id)}
                >
                  <span className="practice-module-icon">{item.icon}</span>
                  <div>
                    <h3 className="practice-card-title">{item.title}</h3>
                    <p className="practice-card-desc">{item.desc}</p>
                  </div>
                  <span className="practice-module-arrow">→</span>
                </button>
                {item.shell && (
                  <Collapsible
                    title="Module details"
                    defaultOpen
                    hint="How it works, tips, theory links"
                    variant="plain"
                    className="practice-shell-collapse"
                  >
                    <PracticeModuleShell shell={item.shell} />
                  </Collapsible>
                )}
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
