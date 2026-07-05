import React, { useState } from 'react';
import DevPanel from './DevPanel.jsx';

export default function ComponentBlock({ comp, devMode, children }) {
  const [open, setOpen] = useState(false);
  const effectiveOpen = devMode && open;

  return (
    <div className="comp-block">
      <div className={'comp-card' + (effectiveOpen ? ' panel-open' : '')}>
        <div className="comp-card-head">
          <div className="comp-title">
            <span className={'comp-tag tag-' + comp.tag}>{comp.tag}</span>
            <span className="name">{comp.name}</span>
            <span className="file">{comp.file}</span>
          </div>
          {devMode && (
            <button
              className={'dev-btn' + (effectiveOpen ? ' active' : '')}
              onClick={() => setOpen((o) => !o)}
            >
              {'</>'} {effectiveOpen ? 'Hide internals' : 'Inspect'}
            </button>
          )}
        </div>

        <div className="comp-live">{children}</div>

        <div className={'dev-panel-wrap' + (effectiveOpen ? ' open' : '')}>
          {devMode && (
            <>
              <div className="connector">
                <span>rendered above</span>
                <span className="line" />
                <span>source below</span>
              </div>
              <DevPanel comp={comp} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
