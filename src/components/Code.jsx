import React from 'react';

// Lightweight, dependency-free syntax highlighter for the small JS/JSX
// snippets used in the dev panels. Not a full parser — just enough
// tokenizing to color keywords, strings, comments, JSX tags, and numbers.
const KEYWORDS = new Set([
  'function', 'const', 'let', 'var', 'return', 'if', 'else', 'async', 'await',
  'try', 'catch', 'finally', 'new', 'true', 'false', 'null', 'this',
]);

function tokenize(line) {
  const tokens = [];
  let i = 0;
  while (i < line.length) {
    const rest = line.slice(i);

    // comments
    let m = rest.match(/^\/\/.*/);
    if (m) { tokens.push({ t: 'cm', v: m[0] }); i += m[0].length; continue; }

    // strings (single, double, template)
    m = rest.match(/^(`[^`]*`|'[^']*'|"[^"]*")/);
    if (m) { tokens.push({ t: 'str', v: m[0] }); i += m[0].length; continue; }

    // JSX-ish tags: <Name or </Name or >
    m = rest.match(/^(<\/?[A-Za-z][A-Za-z0-9]*|\/?>)/);
    if (m) { tokens.push({ t: 'tg', v: m[0] }); i += m[0].length; continue; }

    // numbers
    m = rest.match(/^\b\d+\b/);
    if (m) { tokens.push({ t: 'num', v: m[0] }); i += m[0].length; continue; }

    // words (keywords or identifiers)
    m = rest.match(/^[A-Za-z_$][A-Za-z0-9_$]*/);
    if (m) {
      tokens.push({ t: KEYWORDS.has(m[0]) ? 'k' : 'id', v: m[0] });
      i += m[0].length;
      continue;
    }

    // whitespace / punctuation / everything else, one char at a time
    tokens.push({ t: 'punc', v: rest[0] });
    i += 1;
  }
  return tokens;
}

export default function Code({ children }) {
  const lines = children.split('\n');
  return (
    <pre className="code">
      <code>
        {lines.map((line, li) => (
          <React.Fragment key={li}>
            {tokenize(line).map((tok, ti) => (
              <span key={ti} className={tok.t !== 'punc' && tok.t !== 'id' ? tok.t : undefined}>
                {tok.v}
              </span>
            ))}
            {li < lines.length - 1 ? '\n' : null}
          </React.Fragment>
        ))}
      </code>
    </pre>
  );
}
