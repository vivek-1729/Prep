import { useState } from 'react';
import { THEORY_SECTIONS } from '../../lib/theory';
import { TheoryModule } from './TheoryModule';

export function TheoryTab() {
  const [theoryModule, setTheoryModule] = useState('profitability');

  return (
    <div className="tab-panel content">
      <aside className="sidebar">
        {Object.entries(THEORY_SECTIONS).map(([section, items]) => (
          <div className="sidebar-section" key={section}>
            <div className="sidebar-label">{section}</div>
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`sidebar-item ${theoryModule === item.id ? 'active' : ''}`}
                onClick={() => setTheoryModule(item.id)}
              >
                <span className="sidebar-dot" />
                {item.label}
              </button>
            ))}
          </div>
        ))}
      </aside>
      <main className="main">
        <TheoryModule id={theoryModule} />
      </main>
    </div>
  );
}
