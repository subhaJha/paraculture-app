import React, { useEffect, useMemo, useState } from 'react';
import { COMPONENTS } from './data/componentsData.js';
import ComponentBlock from './components/ComponentBlock.jsx';
import CreatePostDemo from './components/CreatePostDemo.jsx';
import FeedDemo from './components/FeedDemo.jsx';
import PostDemo from './components/PostDemo.jsx';
import LikeToggleDemo from './components/LikeToggleDemo.jsx';
import CommentSectionDemo from './components/CommentSectionDemo.jsx';

export default function App() {
  const [dark, setDark] = useState(false);
  const [devMode, setDevMode] = useState(true);
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    document.body.classList.toggle('dark', dark);
  }, [dark]);

  useEffect(() => {
    const t = setTimeout(() => {
      setPosts([
        {
          id: 'p1',
          author: 'nova.codes',
          time: '2h',
          text: 'Shipped optimistic UI for likes today — zero perceived latency, one very satisfied PM.',
        },
        {
          id: 'p2',
          author: 'liu.dev',
          time: '5h',
          text: 'The event loop is not magic. It is a queue, a stack, and a lot of patience.',
        },
      ]);
      setLoading(false);
    }, 700);
    return () => clearTimeout(t);
  }, []);

  const compById = useMemo(
    () => Object.fromEntries(COMPONENTS.map((c) => [c.id, c])),
    []
  );

  const addPost = (text) => {
    setPosts((p) => [{ id: `p${Date.now()}`, author: 'you', time: 'now', text }, ...p]);
  };

  return (
    <div>
      <div className="titlebar">
        <div className="titlebar-left">
          <div className="traffic">
            <span className="dot red" />
            <span className="dot yellow" />
            <span className="dot green" />
          </div>
          <span className="app-name">
            ParaCulture <span className="ext">— dev mode</span>
          </span>
          <div className="tab-strip">
            <span className="tabchip active">Feed.jsx</span>
            <span className="tabchip">Post.jsx</span>
            <span className="tabchip">LikeToggle.jsx</span>
          </div>
        </div>
        <div className="titlebar-right">
          <button className="theme-toggle" onClick={() => setDark((d) => !d)}>
            {dark ? '☀ light' : '● dark'}
          </button>
          <div className="devmode-switch">
            <span className={'switch-label' + (devMode ? ' on' : '')}>DEVELOPER MODE</span>
            <button
              className={'switch' + (devMode ? ' on' : '')}
              onClick={() => setDevMode((v) => !v)}
            >
              <span className="knob" />
            </button>
          </div>
        </div>
      </div>

      <div className="layout">
        <div className="gutter">
          {Array.from({ length: 34 }).map((_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>

        <div className="main">
          <div className="page-head">
            <div className="breadcrumb">
              paraculture / <b>src/components</b> / feed-lifecycle
            </div>
            <h1>Feed lifecycle, inspected</h1>
            <p>
              A normal social feed — compose, fetch, render, like, comment. Flip Developer Mode
              off and it's just the app. Flip it on and every component exposes the code, concepts,
              production scenarios, and interview framing behind it. Click <b>Inspect</b> on any card.
            </p>
          </div>

          <ComponentBlock comp={compById.createpost} devMode={devMode}>
            <CreatePostDemo onPost={addPost} />
          </ComponentBlock>

          <ComponentBlock comp={compById.feed} devMode={devMode}>
            <FeedDemo posts={posts} loading={loading} />
          </ComponentBlock>

          {!loading && posts[0] && (
            <ComponentBlock comp={compById.post} devMode={devMode}>
              <PostDemo post={posts[0]} />
            </ComponentBlock>
          )}

          <ComponentBlock comp={compById.liketoggle} devMode={devMode}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 13.5 }}>
                Try it — ~25% of clicks simulate a failed request and roll back:
              </span>
              <LikeToggleDemo postId="demo" />
            </div>
          </ComponentBlock>

          <ComponentBlock comp={compById.commentsection} devMode={devMode}>
            <CommentSectionDemo postId="demo" />
          </ComponentBlock>
        </div>
      </div>
    </div>
  );
}
