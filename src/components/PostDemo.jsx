import React from 'react';
import LikeToggleDemo from './LikeToggleDemo.jsx';
import CommentSectionDemo from './CommentSectionDemo.jsx';

export default function PostDemo({ post }) {
  return (
    <article className="post-article">
      <div className="post-head">
        <span className="post-author">{post.author}</span>
        <span className="post-time">{post.time}</span>
        {post.pending && <span className="post-pending">sending…</span>}
      </div>
      <p className="post-text">{post.text}</p>
      <LikeToggleDemo postId={post.id} />
      <div style={{ marginTop: 12 }}>
        <CommentSectionDemo postId={post.id} />
      </div>
    </article>
  );
}
