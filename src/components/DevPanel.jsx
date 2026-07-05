import React, { useState } from 'react';
import Code from './Code.jsx';
import { CATS } from '../data/componentsData.js';

const TABS = [
  { id: 'code', label: '</> Code' },
  { id: 'concepts', label: '# Concepts' },
  { id: 'scenarios', label: '★ Real-World' },
  { id: 'interview', label: '? Interview' },
];

export default function DevPanel({ comp }) {
  const [tab, setTab] = useState('code');

  return (
    <div className="dev-panel">
      <div className="dp-tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={'dp-tab' + (tab === t.id ? ' active' : '')}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="dp-body">
        {tab === 'code' && <Code>{comp.code}</Code>}

        {tab === 'concepts' && (
          <div className="concept-grid">
            {comp.concepts.map(([label, cat]) => (
              <span key={label} className={'concept-chip cat-' + cat}>
                {label} <span style={{ opacity: 0.55 }}>· {CATS[cat]}</span>
              </span>
            ))}
          </div>
        )}

        {tab === 'scenarios' && (
          <ul className="scenario-list">
            {comp.scenarios.map((s, i) => (
              <li key={i} className="scenario-item">{s}</li>
            ))}
          </ul>
        )}

        {tab === 'interview' && (
          <>
            <div className="qa-block">
              <div className="qa-q"><span className="lbl">Q:</span>{comp.qa.q}</div>
              <div className="qa-a"><span className="lbl">A:</span>{comp.qa.a}</div>
            </div>
            <div
              className="pitfall"
              dangerouslySetInnerHTML={{ __html: `<b>Common pitfall —</b> ${comp.pitfall}` }}
            />
          </>
        )}
      </div>
    </div>
  );
}
