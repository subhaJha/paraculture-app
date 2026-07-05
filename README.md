# ParaCulture — Developer Mode

A small React + Vite app that demos "Developer Mode" panels for a social feed.
Toggle Developer Mode on and each component (CreatePost, Feed, Post, LikeToggle,
CommentSection) exposes its source code, related concepts, real-world production
scenarios, and an interview-style Q&A — right next to the live, working UI.

## Getting started

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

To build for production:

```bash
npm run build
npm run preview
```

## Project structure

```
src/
  main.jsx                     # React entry point
  App.jsx                      # top-level layout, state, dev mode + theme toggles
  styles.css                   # editor-themed styling (light/dark)
  data/
    componentsData.js          # all educational content per component
  components/
    Code.jsx                   # tiny syntax highlighter for code snippets
    DevPanel.jsx                # tabs: Code / Concepts / Real-World / Interview
    ComponentBlock.jsx          # card shell: live demo + Inspect toggle + panel
    CreatePostDemo.jsx          # working post composer
    FeedDemo.jsx                # renders the list of posts
    PostDemo.jsx                # single post (author, text, like, comments)
    LikeToggleDemo.jsx          # optimistic like button w/ simulated rollback
    CommentSectionDemo.jsx      # debounced comment search
```

## Extending it

To add a new component's Developer Mode panel:

1. Add an entry to the `COMPONENTS` array in `src/data/componentsData.js` with
   `id`, `tag`, `name`, `file`, `code`, `concepts`, `scenarios`, `qa`, and `pitfall`.
2. Build (or reuse) a small live demo component for it.
3. Drop a `<ComponentBlock comp={compById.yourId} devMode={devMode}>` into `App.jsx`
   wrapping your live demo.

The `tag` controls the colored label on the card header. Existing tags
(`COMPOSE`, `FETCH`, `RENDER`, `OPTIMISTIC`, `SYNC`) are styled in `styles.css`
under `.tag-*` — add a new one there if you introduce a new tag.
