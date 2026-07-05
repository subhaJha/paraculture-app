import React, { useState } from 'react';

export default function LikeToggleDemo({ postId }) {
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(12);
  const [failing, setFailing] = useState(false);

  const handleClick = () => {
    const next = !liked;
    setLiked(next);
    setLikes((n) => n + (next ? 1 : -1)); // optimistic

    setTimeout(() => {
      // simulate ~25% failure rate to demonstrate rollback
      if (Math.random() < 0.25) {
        setLiked(!next);
        setLikes((n) => n + (next ? -1 : 1));
        setFailing(true);
        setTimeout(() => setFailing(false), 320);
      }
    }, 450);
  };

  return (
    <button
      className={'like-btn' + (liked ? ' liked' : '') + (failing ? ' failing' : '')}
      onClick={handleClick}
      aria-pressed={liked}
    >
      ❤ {likes} {failing && <span style={{ fontSize: 10 }}>· rolled back</span>}
    </button>
  );
}
