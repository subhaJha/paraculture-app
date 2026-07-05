export const CATS = { js: 'JavaScript', react: 'React', web: 'Browser/Web' };

export const COMPONENTS = [
  {
    id: 'createpost',
    tag: 'COMPOSE',
    name: 'CreatePost',
    file: 'CreatePost.jsx',
    code:
`function CreatePost({ onSubmit }) {
  const [text, setText] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  const handleSubmit = async () => {
    if (!text.trim() || isPosting) return;
    setIsPosting(true);

    // optimistic insert — user sees it instantly
    const temp = { id: \`temp-\${Date.now()}\`, text, pending: true };
    onSubmit(temp);

    try {
      const saved = await api.createPost(text);
      onSubmit(saved, temp.id); // reconcile with real id
    } catch (err) {
      onSubmit(null, temp.id); // rollback on failure
    } finally {
      setIsPosting(false);
      setText('');
    }
  };

  return (
    <textarea value={text} onChange={e => setText(e.target.value)} />
    <button onClick={handleSubmit} disabled={isPosting}>
      {isPosting ? 'Posting…' : 'Post'}
    </button>
  );
}`,
    concepts: [
      ['Controlled Components', 'react'], ['useState', 'react'], ['Async/Await', 'js'],
      ['Optimistic UI', 'react'], ['Event Handling', 'js'], ['Idempotency', 'web'],
    ],
    scenarios: [
      "Draft autosave to localStorage on a 2s debounce, so a refreshed tab never loses a half-written post.",
      "Disabled the submit button while isPosting was true after finding duplicate posts caused by double-clicks on a slow connection — a bug I've now seen in three separate codebases.",
      "Snapshotted the text value into a local const before the await, since the user could keep typing while the request was in flight and the closure would otherwise read stale state.",
    ],
    qa: {
      q: 'How do you stop a form from submitting twice?',
      a: "I track an isPosting flag in state, disable the button while it's true, and reset it in a finally block so it clears even on error. For anything more failure-prone I'll also make the server call idempotent with a client-generated request id, so a retried request can't create a duplicate row even if the UI guard somehow fails.",
    },
    pitfall: 'Forgetting <b>finally</b> means a failed request leaves isPosting stuck at true forever — the button never re-enables.',
  },
  {
    id: 'feed',
    tag: 'FETCH',
    name: 'Feed',
    file: 'Feed.jsx',
    code:
`function Feed() {
  const [posts, setPosts] = useState([]);
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');

    fetchPosts({ signal: controller.signal })
      .then(setPosts)
      .then(() => setStatus('success'))
      .catch(err => {
        if (err.name !== 'AbortError') setStatus('error');
      });

    // cleanup: cancel the request if Feed unmounts mid-flight
    return () => controller.abort();
  }, []);

  return (
    <div>
      {posts.map(post => <Post key={post.id} post={post} />)}
    </div>
  );
}`,
    concepts: [
      ['useEffect', 'react'], ['Cleanup Functions', 'react'], ['AbortController', 'web'],
      ['Reconciliation & Keys', 'react'], ['Virtual DOM / Fiber', 'react'],
    ],
    scenarios: [
      "Wired AbortController into the effect's cleanup so a fast navigation away from the feed cancels the in-flight fetch — removed a whole class of \"can't set state on an unmounted component\" warnings.",
      "Traced a production bug where the entire feed re-rendered from scratch on every scroll: the list was keyed by array index, so reconciliation treated every item as new after a post was inserted at the top.",
      'Swapped page-number pagination for cursor-based pagination with IntersectionObserver, since posts inserted between requests were shifting page boundaries and causing duplicate or skipped items.',
    ],
    qa: {
      q: 'Why does useEffect need a cleanup function here?',
      a: "Without it, a component that unmounts before the fetch resolves will still try to call setState when the promise settles — React warns about this and it's a real memory-leak smell. Returning controller.abort() cancels the actual network request and also lets the catch block distinguish a real error from an intentional cancellation via err.name.",
    },
    pitfall: 'Using the array index as the <b>key</b> prop works until items are reordered or inserted — then React matches the wrong DOM node to the wrong data.',
  },
  {
    id: 'post',
    tag: 'RENDER',
    name: 'Post',
    file: 'Post.jsx',
    code:
`const Post = React.memo(function Post({ post }) {
  const formatted = useMemo(
    () => formatRelativeTime(post.createdAt),
    [post.createdAt] // only recompute when the timestamp changes
  );

  return (
    <article>
      <strong>{post.author}</strong>
      <time>{formatted}</time>
      <p>{post.text}</p>
      <LikeToggle postId={post.id} initialLikes={post.likes} />
    </article>
  );
});`,
    concepts: [
      ['React.memo', 'react'], ['useMemo', 'react'], ['Shallow Prop Comparison', 'react'],
      ['Reference Equality', 'js'], ['Virtual DOM Diffing', 'react'],
    ],
    scenarios: [
      'Wrapped Post in React.memo after profiling showed all 200 visible posts re-rendering on every keystroke in an unrelated search box — the Feed was recreating a context value object on each render.',
      'Learned that React.memo alone did not help once a parent passed onLike={() => ...} inline — a new function reference every render defeats the shallow comparison, so the handler had to move into useCallback.',
      'Used useMemo to avoid re-running Intl.RelativeTimeFormat on every parent re-render — cheap in isolation, but it added up across a feed of hundreds of posts.',
    ],
    qa: {
      q: 'When does React.memo fail to prevent a re-render?',
      a: "Whenever any prop is a new reference each render — an inline object, array, or arrow function — because memo does a shallow comparison. I've fixed this by moving handlers into useCallback and stabilizing object props with useMemo, but I'm careful not to do that everywhere by default, since useCallback and useMemo have their own overhead and only pay off when the child is actually expensive to re-render.",
    },
    pitfall: 'Reaching for <b>React.memo</b> before profiling is a common trap — it adds a comparison cost on every render and can make things slightly worse if the component was already cheap.',
  },
  {
    id: 'liketoggle',
    tag: 'OPTIMISTIC',
    name: 'LikeToggle',
    file: 'LikeToggle.jsx',
    code:
`function LikeToggle({ postId, initialLikes }) {
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(initialLikes);

  const handleClick = async () => {
    const next = !liked;
    setLiked(next);
    setLikes(n => n + (next ? 1 : -1)); // optimistic

    try {
      await api.toggleLike(postId, next);
    } catch (err) {
      setLiked(!next);
      setLikes(n => n + (next ? -1 : 1)); // rollback
    }
  };

  return (
    <button onClick={handleClick} aria-pressed={liked}>
      ❤ {likes}
    </button>
  );
}`,
    concepts: [
      ['Optimistic UI', 'react'], ['Functional setState', 'react'], ['Closures', 'js'],
      ['aria-pressed', 'web'], ['Idempotent Requests', 'web'],
    ],
    scenarios: [
      'Shipped an optimistic like button that flips instantly and rolls back with a toast on failure — cut perceived latency from ~400ms round-trip to effectively zero.',
      'Used the functional form setLikes(n => n + 1) instead of setLikes(likes + 1), since a fast double-tap could otherwise read a stale `likes` value from the closure and under-count.',
      'Added aria-pressed after an accessibility audit flagged the like button as announcing no state change to screen readers — a plain onClick div had no semantic toggle meaning at all.',
    ],
    qa: {
      q: 'Walk me through optimistic UI and what can go wrong with it.',
      a: "You update local state immediately, assuming the request will succeed, then reconcile or roll back based on the real response. The risk is a flash of wrong state — or worse, a like that 'sticks' visually while the server actually rejected it. I make the rollback exact — same delta, same setState pattern — and make the server endpoint idempotent so a retried toggle can't double-count if the UI fires twice.",
    },
    pitfall: 'Rolling back with <b>setLikes(likes - 1)</b> instead of the functional form re-introduces the exact stale-closure bug optimistic UI is supposed to hide.',
  },
  {
    id: 'commentsection',
    tag: 'SYNC',
    name: 'CommentSection',
    file: 'CommentSection.jsx',
    code:
`function CommentSection({ postId }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);

  useEffect(() => {
    if (!query) { setResults([]); return; }

    const timer = setTimeout(async () => {
      const data = await api.searchComments(postId, query);
      setResults(data);
    }, 300); // debounce

    return () => clearTimeout(timer); // cancel stale timer
  }, [query, postId]);

  return (
    <input value={query} onChange={e => setQuery(e.target.value)} />
  );
}`,
    concepts: [
      ['Debouncing', 'js'], ['Event Loop', 'js'], ['Closures', 'js'],
      ['useEffect Dependencies', 'react'], ['Cleanup Functions', 'react'],
    ],
    scenarios: [
      'Debounced comment search to 300ms and watched API call volume drop roughly 85% in analytics — most keystrokes never reached the network.',
      'Fixed a stale-closure bug where the effect kept searching an old post\u2019s comments because postId was missing from the dependency array — React\u2019s exhaustive-deps lint rule caught it in review.',
      "Explained to a junior engineer why a slow, late-arriving response could overwrite fresher results if the previous timer wasn't cleared — the fix was returning clearTimeout from the effect, not adding more state.",
    ],
    qa: {
      q: 'How does the event loop actually relate to debouncing?',
      a: "setTimeout doesn't run inline — it hands a callback to the browser, which queues it as a macrotask once the delay elapses and the call stack is clear. Debouncing exploits that: every keystroke schedules a new timer and clears the previous one, so only the last call in a burst ever survives to actually run. The cleanup function in useEffect is what does that clearing when the dependency changes before the timer fires.",
    },
    pitfall: 'Skipping the <b>cleanup return</b> means every keystroke\u2019s timer eventually fires — you\u2019ve written a rate limiter that doesn\u2019t limit anything.',
  },
];
