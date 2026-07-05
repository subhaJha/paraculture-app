import React from 'react';
import PostDemo from './PostDemo.jsx';

export default function FeedDemo({ posts, loading }) {
  return (
    <div>
      {loading && <div className="feed-loading">status: loading… (AbortController armed)</div>}
      {!loading && posts.map((p) => <PostDemo key={p.id} post={p} />)}
    </div>
  );
}
