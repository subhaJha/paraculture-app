import React, { useState } from 'react';

export default function CreatePostDemo({ onPost }) {
  const [text, setText] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  const submit = () => {
    if (!text.trim() || isPosting) return;
    setIsPosting(true);
    // simulated network latency
    setTimeout(() => {
      onPost(text.trim());
      setText('');
      setIsPosting(false);
    }, 500);
  };

  return (
    <div className="composer">
      <textarea
        placeholder="What's happening in your culture?"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div className="composer-row">
        <span className="hint">
          {isPosting ? 'sending…' : text ? `${text.length} chars` : 'optimistic insert on submit'}
        </span>
        <button className="btn-primary" onClick={submit} disabled={isPosting || !text.trim()}>
          {isPosting ? 'Posting…' : 'Post'}
        </button>
      </div>
    </div>
  );
}
