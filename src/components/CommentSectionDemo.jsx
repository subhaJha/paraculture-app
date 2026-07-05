import React, { useEffect, useState } from 'react';

const ALL_COMMENTS = [
  'This aged well.',
  'The typography here is gorgeous',
  'Wait, source?',
  "Same energy as last week's post",
  'underrated take',
];

export default function CommentSectionDemo({ postId }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    if (!query) {
      setResults([]);
      setStatus('idle');
      return;
    }
    setStatus('debouncing…');
    const timer = setTimeout(() => {
      setStatus('searching…');
      // simulated request latency
      const inner = setTimeout(() => {
        setResults(ALL_COMMENTS.filter((c) => c.toLowerCase().includes(query.toLowerCase())));
        setStatus('done');
      }, 200);
      return () => clearTimeout(inner);
    }, 300);

    return () => clearTimeout(timer); // cancel stale timer
  }, [query]);

  return (
    <div className="comments-search">
      <input
        placeholder="Search comments…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="search-status">
        {query ? `debounce: ${status}` : 'idle — waiting for input'}
      </div>
      {results.map((c, i) => (
        <div key={i} className="comment-row">{c}</div>
      ))}
    </div>
  );
}
