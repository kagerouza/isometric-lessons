# isometric.js: advanced JavaScript, visualised

A website that teaches advanced JavaScript. Every lesson pairs an **animated isometric grid scene**
(SVG, stepped one line of code at a time) with highlighted code, a fake console, and written
explanation. Audience: working developers who want the model underneath.

## Commands

```bash
npm run dev      # Vite dev server on http://localhost:5173
npm run build    # tsc -b && vite build  (must pass before you finish)
npm run lint     # eslint (must pass before you finish)
```

There is no Prettier config: if you format, pass `--no-semi --single-quote --print-width 120`. Never run it on
`src/i18n/ui.ts` or `src/learn/reviews.gen.ts`.

Node 22+ for the app (this machine has Node 26; the deploy runs Node 26, so the lock file matches its npm 11). The `design-taste-frontend` skill's own scripts need Node 22+ and Chrome;
`ui-ux-pro-max`'s search needs Python 3 (`python`, `python3` or `py -3`). If Python is missing,
read its CSVs in `.claude/skills/ui-ux-pro-max/data/` directly.

## Stack

Vite 8 + React 19 + TypeScript 6 (strict) · Tailwind CSS v4 (`@tailwindcss/vite`, tokens in CSS) ·
`motion` (Framer Motion, import from `motion/react`) · `react-router-dom` v7 · `shiki` (JS only,
JS regex engine, lazy-loaded in `src/lib/highlight.ts`).

## Layout

```
src/
  iso/                 reusable isometric engine: import everything from '../iso'
    projection.ts      toIso(x,y,z), pts(), depth(), viewBoxFor(), text matrices
    theme.ts           face shades per tone (stack | micro | macro | webapi | neutral)
    IsoGrid IsoPad IsoBlock IsoRing IsoArrow
    useStepper.ts      play/pause/step/speed + keyboard (← → space Home)
  lessons/
    registry.ts        every lesson's metadata; lessons without Component show as "planned"
    <slug>/
      steps.ts         pure data: code string + Step[] snapshots
      Scene.tsx        renders one Step as an isometric SVG
      index.tsx        default export: scene + controls + code + console + article
  components/          LessonPlayer (scene+controls+code+console), Prose (article parts), Quiz,
                       CodePanel, ConsolePanel, StepControls, Layout, LessonScene (lesson card picture), NextLesson (end-of-lesson
                       card), PhoneStepBar (step bar pinned to the bottom below lg),
                       SceneZoom (below lg, the scene's corner button opens it full screen; 2× pans)
  pages/               Courses (/, every course), Home (one course), HeroScene, LessonPage (/lessons/:slug)
  styles/tokens.css    colours, radii, motion durations
```

## Lesson cards

Each lesson card on a course page shows a small isometric scene drawn for that lesson (`scene` in its registry entry,
required) and a chip with the course's icon and name. A scene is 2–8 blocks `[x, y, z, w, d, h, tone?, 'ghost'?]` on a
4 × 4 floor, listed back to front; no tone = the lesson's own tone, 'ghost' = faint and dashed. Rules and limits are in
`components/sceneSpec.ts`; in development the console reports a scene that leaves the picture or repeats another.

## Step links

A lesson URL can carry `?step=N` (1-based): the player opens at that step and scrolls to it, and the address follows
the step as you move (`history.replaceState`), so a copied URL shares the step. The resume button stays hidden then.

## Lesson contract

A lesson is **data + a scene**. `steps.ts` holds one full snapshot per step (not diffs), so any step
can be jumped to. Every lesson page is `<LessonPlayer>` + an `<Article>` built from `components/Prose` with
three verified quizzes. Shared parts must not be forked per lesson; extend them instead. Use the `new-lesson` skill to add one.

## Isometric conventions

- 2:1 dimetric. Tile 64×32 px, one z unit = 32 px. +x to the lower right, +y to the lower left,
  +z up. Visible faces are the x+w (right, darkest) and y+d (front, mid) faces; top is lightest.
- Plan the floor in world units in a comment at the top of `Scene.tsx`. Keep the floor no wider than
  the content needs (empty floor reads as unfinished).
- **Depth:** SVG paints in order. Render back-to-front: lower `x + y` first, lower `z` first. Inside
  a list, sort with `depth()` if items can swap places.
- **Animation:** `IsoBlock` draws at the origin and moves the group in screen space, so position
  changes spring automatically. Wrap lists in `<AnimatePresence>` and give items **ids that stay the
  same across steps** (prefix keys with the zone). Set `enterFrom` / `exitTo` so blocks fly toward
  where they go next.
- Labels: front face by default; `labelOn="top"` for thin plates in rows. About 9 chars fit on
  w=2.2, 14 on w=3, 22 on w=5. Monospace, short.
- Colour roles: amber = running / the thing in focus. Other tones (green, sky, coral, slate) are
  assigned per lesson and explained in its legend; keep them consistent within a lesson. Change `tokens.css` and
  `iso/theme.ts` together. **No violet or lavender** anywhere.
- Motion: springs for movement (stiffness 260, damping 26), 150–260 ms for UI, nothing loops
  unless it means "the loop is turning". Everything respects `prefers-reduced-motion`
  (`MotionConfig reducedMotion="user"` + `useReducedMotionConfig()` in iso parts, so the player's hidden crop probe can force reduced motion and measure blocks where they land).

## Design rules

- For any UI work, consult the project skills first: **ui-ux-pro-max** (palette, type, UX rules:
  contrast 4.5:1, 44 px targets, visible focus, no emoji icons) and **design-taste-frontend**
  (anti-generic copy and layout: plain specific copy, one accent, real hover/press states, no
  fade-in-on-scroll). Taste-skill's page-kind/gate workflow targets marketing pages; for lesson
  pages, apply its house rules and copy guidance and skip the gate unless asked.
- Fonts: Space Grotesk (display), IBM Plex Sans (body), JetBrains Mono (code/labels).
- Copy: say what happens, concretely. Captions under ~40 words, one idea per step.
- Verify every code sample's output by actually running it in Node before writing steps.

## Before finishing a change

1. `npm run build` and `npm run lint` pass.
2. Step through the changed lesson in a browser at 1440 px and 375 px: no console errors, no
   horizontal scroll, the final console matches real output.

## Languages (English + Azerbaijani)

- Routes: English at `/…`, Azerbaijani at `/az/…` (hash routing). `src/i18n`: `useLang()`, `useT()`
  for `{ en, az }` pairs, `LangLink` (keeps the language), `LangSwitch`. UI strings: `src/i18n/ui.ts`.
  Lesson titles/summaries: the `az` field in `registry.ts`.
- Each lesson folder has `quizzes.ts` (quiz code + answers, language-neutral), `az.tsx` (`steps`:
  title + caption per step in the same order, `legend`, `ArticleAz`) and passes
  `az={{ steps: az.steps, legend: az.legend }}` to `LessonPlayer`. Reference: `src/lessons/closures/`.
- **Never translate technical terms** (closure, event loop, call stack, promise, prototype, scope,
  microtask, frame, heap, binding…), code, console output or anything inside a scene. Attach
  Azerbaijani suffixes with a hyphen: `closure-lar`, `promise-in`, `record-u`.
- Voice: address the reader with informal "sən" imperatives (gör, öyrən), plain and concrete.

## Courses (JavaScript, React, TypeScript, Node.js, Next.js, CSS, Algorithms, Web platform, Debugging, PostgreSQL, Concurrency, Security, Testing, Git, Shipping, Electron, React Native, LLM apps, The shell, NestJS, Vue, Nuxt, Micro-frontends, Browser DevTools)

- `src/courses.ts`: `CourseId` ('js' | 'react' | 'typescript' | 'node' | 'next' | 'css' | 'dsa' | 'web' | 'debug' | 'pg' | 'conc' | 'sec' | 'testing' | 'git' | 'ship' | 'electron' | 'rn' | 'llm' | 'shell' | 'nest' | 'vue' | 'nuxt' | 'mfe' | 'browser'), `coursePath(course, path)`, `courseFromPath()`. JavaScript
  keeps its lesson URLs (`/lessons/x`) but its home is `/javascript` (`coursePath('js')`); `/` is the front page listing
  every course by group with progress (`pages/Courses.tsx`, hero copy shared from `pages/courseHero.ts`; old
  `/?section=…` links redirect to `/javascript`). The navbar marks no course there. React lives at `/react`, `/react/lessons/x` (and `/az/react/…`).
  The navbar (`components/CourseMenu.tsx`) has one menu per group of `COURSE_GROUPS` (`courses.ts`) from xl up (1280 px), the current course's
  group marked with an amber dot; below xl, one button showing the current course opens every group. Each course shows its lesson count
  and its icon (`components/CourseIcon.tsx`: a tool's logo in its own colour from Simple Icons, CC0, or a line icon for a topic
  course). **A new course needs an icon there** too, and a colour in `src/courseColors.ts` (no two courses share one;
  icons draw in it). A course page's hero sits on a band in that colour with its logo large and faint behind it, and the
  colour replaces amber as the page accent (`courseTheme()`: a text tint that reads at 4.5:1, button text, band shades).
  The logo always goes to the home page (`/`). **A new course must go into a group**: a type check
  in `courses.ts` fails until it does. On phones the panel spans the screen under the header.
  Pass `coursePath(...)` results to `LangLink`.
- React lessons: `src/lessons/react/<slug>/` (same five files as JS lessons, imports go up three levels),
  registered in `src/lessons/react/registry.ts`. Reference lesson: `src/lessons/react/why-rerender/`.
- **Verify React samples for real:** `node scripts/run-react.mjs sample.jsx` runs a sample with React 19 +
  jsdom (helpers: `click(sel)`, `type(sel, text)`, `tick(ms)`; top-level await). The lesson shows the
  component code; mount/click driver lines become a short comment such as `// then: one click`.
- React code samples: at most ~54 characters per line (the code panel is narrow) and ~32 lines. No StrictMode.
- **Component trees in scenes:** put siblings on the floor's anti-diagonal (x + k, y − k) so they sit level
  on screen, and each deeper level further forward (larger x + y); join them with `IsoLink`. Colours:
  amber = rendering now, sky = rendered this pass, green = skipped/reused, coral = update queued, slate = idle.

## TypeScript course

- Lessons: `src/lessons/typescript/<slug>/`, registered in `src/lessons/typescript/registry.ts`, served at
  `/typescript/lessons/<slug>`. Reference lesson: `src/lessons/typescript/narrowing/`.
- **Verify with the real compiler:** `node scripts/check-ts.mjs sample.ts [--run]` prints diagnostics and the
  type at every `//   ^?` query (line numbers match the code with the query lines removed). Strict by
  default; `// @flag: value` header lines change options; `// @filename: x.ts` splits files; `--run` strips
  types and runs the JS.
- The output panel is titled `tsc` (`outputTitle="tsc"` on LessonPlayer). Its lines are compiler facts
  copied from check-ts output: `line 6 · x: string`, `line 14 · error TS2339: …`. Runtime output, if any,
  is prefixed `run · `.
- Scenes show types as things on the floor: members of a union as blocks on the anti-diagonal, a variable's
  current type on a plate behind them, generic parameters as slots that get filled.

## Node.js course

- Lessons: `src/lessons/node/<slug>/` (same five files; imports go up three levels), registered in
  `src/lessons/node/registry.ts`, served at `/node/lessons/<slug>` (and `/az/node/…`).
  Reference lesson: `src/lessons/node/loop-phases/`.
- **Verify with real Node:** save the sample to the scratchpad and run `node sample.js` (Node 20+). Copy stdout
  verbatim; never write output from memory. Where the order is not deterministic (setTimeout vs setImmediate in
  the main module, thread finishing order, timings), run it several times, show the order the scene explains,
  and say in the caption or a Trap that it can vary. Replace real timings with stable values in the console
  (`~1000 ms`) and say so.
- `filename` is `<slug>.js` (CommonJS) or `<slug>.mjs` (ESM); `outputTitle="node"`. stderr lines are prefixed
  `stderr · `. Code samples: at most ~54 characters per line and ~30 lines. A sample may need a helper file,
  a child script or a server: keep the shown code self-contained (`node -e`, `process.argv`, `__filename`
  re-entry, `new Worker(code, { eval: true })`, a local `http` server talking to itself).
- Colours: amber (`stack`) = running on the main thread now, sky (`macro`) = waiting in a queue or phase,
  green (`micro`) = done / delivered / microtask-like, coral (`webapi`) = the OS, libuv or another thread,
  slate (`neutral`, swatch `bg-neutral`) = idle. Errors and "buffer full" use `<IsoRing tone="alert">` (still, coral;
  legend swatch `border-2 border-webapi bg-transparent`), not a new colour.
- Shared scene vocabulary: the libuv loop is a ring of phase pads (timers → pending → poll → check → close) with
  the current phase lit; the threadpool is four lanes; a stream is a row of chunk blocks moving across a buffer
  pad whose fill level is visible against its highWaterMark.

## Next.js course

- Lessons: `src/lessons/next/<slug>/` (same five files; imports go up three levels), registered in
  `src/lessons/next/registry.ts`, served at `/next/lessons/<slug>` (and `/az/next/…`). App Router only, Next.js 16.
  The React course already teaches Server Components and hydration in general: teach what Next adds on top.
- **Verify with real Next.js:** build the sample as a small app (`app/…` files, an empty `package.json`) inside a
  folder whose parent has `next`, `react`, `react-dom` and `typescript` installed, then run
  `node <parent>/node_modules/next/dist/bin/next build` and `… next start -p <port>` and request the routes with
  `curl`. Copy the route table, build logs, server `console.log` lines and response headers verbatim; never
  write them from memory. Stop every server you start (by its PID).
  Builds with `cacheComponents: true` in 16.5 print a long warning about the missing `partialPrefetching` option:
  leave it out of lesson output and say so in a comment in `steps.ts`.
- `filename` names the main file (`page.tsx`, `layout.tsx`, `actions.ts`…); `outputTitle="next"`. Output lines are
  prefixed by where they came from: `build · `, `server · `, `browser · `, `http · ` (status, headers, timing).
  A sample that spans files is one listing with a `// app/…/file.tsx` comment above each part. At most ~54
  characters per line and ~32 lines; leave out imports of types and boilerplate the lesson isn't about.
- Colours: amber (`stack`) = rendering or running now, sky (`macro`) = static / prerendered / cached,
  green (`micro`) = sent to the browser / hydrated / fresh, coral (`webapi`) = dynamic, per-request, or the
  network, slate (`neutral`, swatch `bg-neutral`) = idle or stale. Errors and misses use `<IsoRing tone="alert">`.
- Shared scene vocabulary: the route tree uses the React course's layout (siblings on the anti-diagonal, deeper
  levels further forward, `IsoLink`); the build sits on the back row and the request path on the front row;
  a cache is a shelf of plates, each labelled with its key, that dims when stale.

## CSS course

- Lessons: `src/lessons/css/<slug>/` (same five files; imports go up three levels), registered in
  `src/lessons/css/registry.ts`, served at `/css/lessons/<slug>` (and `/az/css/…`). Reference lesson:
  `src/lessons/css/stacking-contexts/`. Tracks: the cascade, layout, the rendering pipeline.
- A sample is one HTML file: a `<style>` block, a little markup, and a short `<script>` that logs what the
  lesson is about (`getComputedStyle`, `getBoundingClientRect`, `offsetWidth`, `elementFromPoint`). The page
  shows the whole file; `filename` ends in `.html` (quizzes use `filename="predict.html"`), which switches the
  code panel to HTML highlighting. `outputTitle="browser"`. Output lines are prefixed `log · `, `error · `
  or `trace · `. At most ~54 characters per line and ~30 lines.
- **Verify in a real browser:** `node scripts/check-css.mjs sample.html [--trace]` runs it in headless Edge
  (800 × 600, DPR 1, default 8 px body margin) and prints the console. `--trace` adds the rendering work recorded
  between `performance.mark('start')` and `performance.mark('end')` (`trace · RecalcStyle ×3 · Layout ×3`) and
  every forced layout with its line. A page can end early with `done()`. `node scripts/check-css-lesson.mjs
  src/lessons/css/<slug>` re-runs the lesson's `code` (flags from a `// check-css: --trace` line in steps.ts) and
  every quiz exactly as the page shows them. Copy output verbatim; never write it from memory. Trace counts other
  than forced layouts can vary between runs: run three times and only show counts that hold.
- Colours: amber (`stack`) = this step's declaration, the box or stage in focus; sky (`macro`) = a context,
  layer, track or pipeline stage; green (`micro`) = the winner, the result, work skipped; coral (`webapi`) =
  expensive or forced work (a forced layout, a repaint) or a declaration knocked out; slate (`neutral`, swatch
  `bg-neutral`) = idle, plain or overridden. Invalid values use `<IsoRing tone="alert">`.
- Shared scene vocabulary: a box on the page is a thin plate on the floor seen from above (`labelOn="top"`), its
  height above the floor is its place in paint order; declarations competing in the cascade are a row of plates
  that drop out one filter at a time; the pipeline is a row of stage pads (style → layout → paint → composite)
  with the stages a change wakes lit. Put things that rise on the back rows so they never hide labels in front.

## Algorithms course (data structures and algorithms)

- Lessons: `src/lessons/dsa/<slug>/` (same five files; imports go up three levels), registered in
  `src/lessons/dsa/registry.ts`, served at `/dsa/lessons/<slug>` (and `/az/dsa/…`). Reference lesson:
  `src/lessons/dsa/hash-maps/`. Tracks: linear structures and cost, trees and graphs, algorithms.
- Teach the structure through JavaScript: tie it to what the language and V8 really do (`shift` is O(n), `Map`
  iterates in insertion order, `sort` compares strings by default) where that is true and checkable.
- A sample is plain CommonJS JavaScript with no imports: a small implementation of the structure plus calls that
  `console.log` what the lesson is about, usually with a count (`2 check(s)`, `comparisons: 7`, `swaps: 3`) so
  the cost is a number, not a claim. `filename` is `<slug>.js`, `outputTitle="node"`. At most ~54 characters
  per line and ~36 lines; put each call the steps walk through on its own line.
- **Verify with real Node:** run the sample with `node` from the scratchpad, then
  `node scripts/check-dsa-lesson.mjs src/lessons/dsa/<slug>` re-runs the lesson's `code` and every quiz exactly as
  the page shows them. Copy output verbatim; never write it from memory. Quiz answers join printed lines with ` · `.
  Avoid timings and `Math.random` in output; if a sample needs randomness, use a tiny seeded generator.
- Colours: amber (`stack`) = the element, key or call in focus this step; sky (`macro`) = stored data, a
  structure's slots, buckets or nodes at rest; green (`micro`) = found, done, sorted, settled; coral (`webapi`) =
  cost: a shift, a collision, a resize, a swap, a dead end; slate (`neutral`, swatch `bg-neutral`) = empty, visited
  and dropped, or compared and rejected. An invalid state uses `<IsoRing tone="alert">`.
- Shared scene vocabulary: an array is a row of slot pads along +x with its index printed on the floor and its
  values as blocks on them; extra entries in one slot stack upward. Pointers and comparisons are `IsoArrow`s aimed
  at a block's right face, so they never cover a label on the front face. Trees and graphs use the React course's
  layout (siblings on the anti-diagonal, deeper levels further forward, `IsoLink` edges). Inputs or things waiting
  sit on the back row; counters (size, load factor, comparisons) are a thin plate on the front row. Keep every value
  block's id stable so it flies between zones instead of reappearing.

## Web platform course

- Lessons: `src/lessons/web/<slug>/` (same five files; imports go up three levels), registered in
  `src/lessons/web/registry.ts`, served at `/web/lessons/<slug>` (and `/az/web/…`). Reference lesson:
  `src/lessons/web/shadow-dom/`. Tracks: from URL to bytes (Node), HTTP in the browser and workers and components
  (headless Edge). The JS course already teaches workers + Atomics and the CSS course the rendering pipeline: link
  to them instead of repeating.
- **Verify for real:** `node scripts/check-web.mjs sample.(html|js|mjs)` runs three kinds of sample:
  an `.html` page served over http://localhost and opened in headless Edge (console as `log · `, errors as
  `error · `; extra same-origin files such as `sw.js` live in the page as
  `<script type="text/plain" data-file="sw.js">`); a plain Node script (stdout as is, `stderr · `); or a Node script
  that prints `open http://…` after listening on port 0, which also opens that page in Edge (`server · `,
  `browser · `, `error · ` lines in arrival order; the favicon request is blocked). A page that mentions `done()`
  runs until it calls it. `node scripts/check-web-lesson.mjs src/lessons/web/<slug>` re-runs the lesson's `code`
  and every quiz as the page shows them. Copy output verbatim; never write it from memory. Replace timings, ports,
  dates and random ids with stable values only where the sample itself prints them stably (e.g. print `port ok`).
- Node samples use only built-ins (`http`, `http2`, `net`, `tls`, `dns`, `dgram`, `crypto`), talk to themselves
  on localhost and exit on their own. Node cannot run HTTP/3; say so rather than fake it.
- `filename` ends in `.html`, `.js` or `.mjs` (quizzes use `predict.html` / `predict.js`); `outputTitle` is
  `browser` for page-only samples and `node` otherwise. At most ~52 characters per line (the code panel clips at
  54) and ~36 lines.
- Colours: amber (`stack`) = the request, message, element or rule in focus; sky (`macro`) = in flight, cached, or
  inside a boundary (a shadow tree, a worker, a connection); green (`micro`) = delivered, allowed, resolved, a cache
  hit; coral (`webapi`) = blocked, refused, a round trip that costs time, an error; slate (`neutral`, swatch
  `bg-neutral`) = the plain document, idle, or stale. A blocked request or a boundary something cannot cross gets
  `<IsoRing tone="alert">` where it stops.
- Shared scene vocabulary: the client sits on the left of the floor and the server on the right, with the network as
  a lane between them; packets and messages are small blocks that fly along the lane (stable ids), one round trip per
  step. Boundaries (origins, a shadow root, a worker) are separate pads with a visible gap. Trees use the React
  course's layout. Arrows land on a block's right face and start from the end of a plate nearer their target.

## Debugging course (debugging and profiling)

- Lessons: `src/lessons/debug/<slug>/` (same five files; imports go up three levels), registered in
  `src/lessons/debug/registry.ts`, served at `/debug/lessons/<slug>` (and `/az/debug/…`). Reference lesson:
  `src/lessons/debug/stack-traces/`. Tracks: reading failures, slow code, memory. The audience reviews code an AI
  wrote, so each lesson teaches how to read the evidence (a trace, a profile, a snapshot, a waterfall) and one of its
  three quizzes is a short review: "would you approve this?" with the evidence that decides it.
- **Verify for real** with `scripts/check-web.mjs` / `check-web-lesson.mjs` (same modes as the Web course: Node
  script, page in headless Edge, or Node server plus page). Evidence a lesson reads must come from the real tool
  run inside the sample: `node:inspector` Session (`Profiler.*`, `HeapProfiler.*`), `v8.getHeapStatistics()`,
  `v8.writeHeapSnapshot()` parsed in the sample, `process.memoryUsage()`, `PerformanceObserver` (`longtask`,
  `resource`), `performance.getEntriesByType()`. Print shapes and counts, not raw numbers that change between runs:
  bucket timings (`~100 ms`, `> 50 ms`), compare (`b is 3× slower`), or print a stable fact (`retained: yes`).
  Run anything timing-based three times and only show what holds. `global.gc` needs `--expose-gc`: use
  `v8.setFlagsFromString('--expose-gc')` + `vm.runInNewContext('gc')` inside the sample instead of a flag.
- Strip paths, columns and `node:internal` frames from printed traces so output does not depend on the machine
  (see `show()` in the reference lesson).
- `filename` is `<slug>.js`, `.mjs` or `.html` (quizzes `predict.js` / `predict.html`); `outputTitle` is `node`
  or `browser`. At most ~52 characters per line and ~38 lines.
- Colours: amber (`stack`) = running now / the thing in focus; sky (`macro`) = on the stack, in memory, at rest;
  green (`micro`) = your code's first frame, the fix, collected, fast; coral (`webapi`) = where it threw, the hot
  path, a leak, slow; slate (`neutral`, swatch `bg-neutral`) = built-in, waiting, gone or idle. The failure point
  gets `<IsoRing tone="alert">`.
- Shared scene vocabulary: a call stack is a tower of frame blocks (bottom frame first) on a back pad; a flame graph is
  the same towers side by side, block width = time; the heap is a graph of blocks joined by `IsoLink` with roots on
  the back row, and a retainer path lit from root to object; time runs along +x on the floor (a timeline of task
  plates, a waterfall of bars). Columns or lanes that sit side by side step (+x, −y/2) so they read level on screen.

## PostgreSQL course

- Lessons: `src/lessons/pg/<slug>/` (same five files; imports go up three levels), registered in
  `src/lessons/pg/registry.ts`, served at `/pg/lessons/<slug>` (and `/az/pg/…`). Reference lesson:
  `src/lessons/pg/lost-updates/`. Tracks: storage and indexes, transactions, schema and change. PostgreSQL 18.
  One of each lesson's three quizzes is a "would you approve this?" review.
- **Verify on a real server:** `node scripts/check-pg.mjs sample.sql|sample.js` creates a fresh database, runs the
  sample, prints its output and drops the database. Connection from PGHOST/PGPORT/PGUSER, default
  `localhost:5499` user `lessons`: a disposable server, never a real one. Start it with the PostgreSQL binaries:
  `initdb -D <scratch>/pg/data -U lessons --auth=trust`, then
  `pg_ctl -D <scratch>/pg/data -o "-p 5499 -c listen_addresses=localhost" -l <scratch>/pg/log.txt start`.
  `.sql` samples run through psql (stdout and errors in order, `ERROR:  …` without the psql prefix);
  `.js` samples run in Node with `pg` (dev dependency) and PGDATABASE set, so `new Client()` needs no config.
  `node scripts/check-pg-lesson.mjs src/lessons/pg/<slug>` re-runs the lesson's `code` and every quiz. Copy output
  verbatim; never write it from memory. Run three times; only show output that holds.
- Stable output: `EXPLAIN (ANALYZE, BUFFERS OFF, COSTS OFF, TIMING OFF, SUMMARY OFF)` unless the lesson is about
  buffers or costs; `ANALYZE` tables after loading them; `setseed()` before `random()`; never print timings, pids,
  xids or ctids that change between runs unless the sample prints them relative to each other. Show concurrency with
  two or more `Client`s in one script; prove a session is blocked by polling `pg_blocking_pids(pid)` until it is
  non-empty (see the reference lesson), never with sleeps. Don't poll `pg_stat_activity` from inside a transaction: it can
  return a snapshot taken once per transaction; poll from a connection that is not in one.
- `filename` is `<slug>.sql` (`outputTitle="psql"`) or `<slug>.js` (`outputTitle="node"`); quizzes use
  `predict.sql` / `predict.js`. At most ~52 characters per line and ~45 lines.
- Colours: amber (`stack`) = the statement in flight, the row or node being read or written; sky (`macro`) = session
  state, a snapshot, a value read into code, a lock held, pages and index nodes at rest; green (`micro`) = committed,
  visible, matched, the fix; coral (`webapi`) = waiting on a lock, a conflict, an error, a lost or dead write, work
  wasted (a full scan, rows thrown away); slate (`neutral`, swatch `bg-neutral`) = idle, invisible, dead tuples,
  filtered out. A blocked session or a failure gets `<IsoRing tone="alert">`.
- Shared scene vocabulary: sessions are pads on the left and right with the table or index between them, stepping
  (+3.8, −2.6) so they read level; what a session read sits on its pad as a block, its transaction state as a plate in
  front; the statement arriving this step is an amber plate at the front of the table pad. A table is a row of page
  pads along +x with tuples as blocks on them; a B-tree uses the React course's tree layout (root at the back,
  leaves in front). Thin plates hold about 13 characters at w=2.8.

## Concurrency course (concurrency and failure)

- Lessons: `src/lessons/conc/<slug>/` (same five files; imports go up three levels), registered in
  `src/lessons/conc/registry.ts`, served at `/concurrency/lessons/<slug>` (and `/az/concurrency/…`); CourseId `conc`.
  Reference lesson: `src/lessons/conc/check-then-act/`. Tracks: races, failure. One of each lesson's three quizzes is
  a "would you approve this?" review. Link to the PostgreSQL course (`<LessonLink course="pg" …>`) instead of
  repeating its transaction lessons.
- Samples are Node scripts, with PostgreSQL where a database is part of the story, checked with the PostgreSQL course's
  tools: `node scripts/check-pg.mjs sample.js` (fresh database per run; plain Node samples run the same way) and
  `node scripts/check-pg-lesson.mjs src/lessons/conc/<slug>`. Run three times; only show output that holds.
- Make races deterministic, never lucky: start the competing calls with `Promise.all`, use one pg `Client` (it runs
  queries in the order sent) or several and prove blocking with `pg_blocking_pids()`. Model the outside world in the
  sample: a fake payment provider, an in-memory queue, a flaky function that fails the first n calls, a replica that
  is a second table copied on demand. Time: use a fake clock or print the computed schedule (seeded random for
  jitter) instead of real sleeps; real waits stay under ~50 ms and are only shown bucketed. Say in the article what
  the sample simulates.
- `filename` is `<slug>.js` (quizzes `predict.js`), `outputTitle="node"`. At most ~52 characters per line and ~45
  lines.
- Colours: amber (`stack`) = the request or statement in flight, a decision taken; sky (`macro`) = waiting, held
  state, a lock or key, a queue; green (`micro`) = stored, acknowledged, done once; coral (`webapi`) = a duplicate, a
  lost write, a failure, a timeout, a retry storm; slate (`neutral`, swatch `bg-neutral`) = idle or dropped. A
  duplicate or a failure point gets `<IsoRing tone="alert">`.
- Shared scene vocabulary: the PostgreSQL course's layout (actors on pads to the left and right of the shared thing,
  stepping (+3.8, −2.6) so they read level; what an actor learned is a block on its pad, its state a plate in front;
  the message arriving this step is an amber plate at the front of the middle pad). Time runs along +x for timelines
  (retries, backoff, a breaker's states).

## Security course (security for application developers)

- Lessons: `src/lessons/sec/<slug>/` (same five files; imports go up three levels), registered in
  `src/lessons/sec/registry.ts`, served at `/security/lessons/<slug>` (and `/az/security/…`); CourseId `sec`.
  Reference lesson: `src/lessons/sec/sql-injection/`. Tracks: injection, identity and access, secrets and design.
  One of each lesson's three quizzes is a "would you approve this?" review of plausible code with a hole in it.
- Defensive teaching only: every attack runs against code in the sample itself (a function, a local `http` server
  on 127.0.0.1, a page served by the checker) and shows what it got and the fix. No real sites, no scanning, no
  payloads beyond the minimum that proves the hole. Secrets in samples are obviously fake (`sk_live_42`).
- **Verify for real:** Node and PostgreSQL samples with `node scripts/check-pg.mjs sample.js` /
  `node scripts/check-pg-lesson.mjs src/lessons/sec/<slug>`; browser samples (XSS, cookies, CSRF) with
  `node scripts/check-web.mjs` / `check-web-lesson.mjs` (same modes as the Web course). Copy output verbatim; run
  three times; only show output that holds. Use Node's `crypto` for hashing, signing and random values; no new
  dependencies. Print shapes, not values that change per run (`hash: 64 hex chars`, `same: false`, `~50 ms`).
- `filename` is `<slug>.js` or `.html` (quizzes `predict.js` / `predict.html`); `outputTitle` is `node` or
  `browser`. At most ~52 characters per line and ~45 lines.
- Colours: amber (`stack`) = the input or request as it arrived; sky (`macro`) = code the developer wrote, a
  boundary, a check, something stored at rest that matters (a key, a session); green (`micro`) = data kept as data,
  allowed, the fix, returned as intended; coral (`webapi`) = input that became code, leaked, forged, refused too
  late; slate (`neutral`, swatch `bg-neutral`) = ignored, commented out, at rest. What leaked or got through gets
  `<IsoRing tone="alert">`.
- Shared scene vocabulary: the attacker's request on the left, the thing that interprets it in the middle (a query, a
  page, a path, a token check) shown as its parsed pieces coloured by origin, and what it protects on the right
  (rows, files, cookies, accounts), stepping (+3.8, −2.6) so they read level. Thin plates hold about 13 characters at
  w=2.8 and 15 at w=3.2.

## Testing course

- Lessons: `src/lessons/testing/<slug>/` (same five files; imports go up three levels), registered in
  `src/lessons/testing/registry.ts`, served at `/testing/lessons/<slug>` (and `/az/testing/…`); CourseId `testing`.
  Reference lesson: `src/lessons/testing/tests-that-cannot-fail/`. Tracks: what a test proves, doubles and boundaries,
  suites you can trust. One of each lesson's three quizzes is a "would you approve this test?" review.
- A sample is a real suite for Node's built-in runner (Node 26 here) (`node:test`, `node:assert`), with the code under test in
  the same file, usually with a bug the lesson is about. Show weak tests and fixed tests against the same code (two
  `describe` blocks work well): the fixed tests going red is the point. No test libraries: model what a library does
  (a tiny snapshot store, a seeded input generator with shrinking, a coverage counter) and name the real tool in the
  article (fast-check, Jest/Vitest snapshots, c8 / `--experimental-test-coverage`). Node 26 has `t.plan`,
  `t.assert.snapshot` and `mock.timers`; a lesson that uses them should say which Node version they need.
- **Verify for real:** `node scripts/check-pg.mjs sample.js` runs any sample that uses node:test with
  `scripts/test-reporter.mjs` (`✔ name`, `✖ name → expected 45, got 50`, nested tests indented, runner warnings and errors as
  `ℹ Warning: …` / `ℹ Error: …` (Node 26 reports a test's late async activity as an Error and fails the file), then `pass 3 · fail 3`); failing tests don't fail the check. PostgreSQL is there for lessons that
  need a real database (fresh database per run). `node scripts/check-pg-lesson.mjs src/lessons/testing/<slug>`
  re-runs the lesson's `code` and quizzes. Copy output verbatim; run three times; only show output that holds.
  Use a fake clock or seeded random, never real time, unless the lesson is about the real clock (then bucket it).
- `filename` is `<slug>.js` (quizzes `predict.js`), `outputTitle="node --test"`. At most ~52 characters per line and
  ~45 lines.
- Colours: amber (`stack`) = running now; sky (`macro`) = queued, waiting, a double standing in for something;
  green (`micro`) = a check that ran and told the truth (a ✖ that caught the bug is green); coral (`webapi`) = a bug,
  or a pass the code didn't earn; slate (`neutral`, swatch `bg-neutral`) = never ran, not run yet. A false pass or
  the line that hides the bug gets `<IsoRing tone="alert">`.
- Shared scene vocabulary: the code under test on the left (its bugs as coral plates), the test being stepped through
  in the middle (its pieces as plates coloured by what happened to them), the runner's report on the right (one plate
  per test: `✔ name` / `✖ name`), stepping (+3.8, −2.6) so they read level. Draw alert rings before the plates so
  they never cover a label. Thin plates hold about 15 characters at w=3.2.

## Git course (git from the inside)

- Lessons: `src/lessons/git/<slug>/` (same five files; imports go up three levels), registered in
  `src/lessons/git/registry.ts`, served at `/git/lessons/<slug>` (and `/az/git/…`); CourseId `git`.
  Reference lesson: `src/lessons/git/objects-and-hashes/`. Tracks: what's in .git, changing history, working with
  others. One of each lesson's three quizzes is a "would you approve this?" review of a command, a pull request note or
  a branch's history.
- A sample is a bash script run with real git. **Verify for real:** `node scripts/check-git.mjs sample.sh` runs it with
  Git Bash in a fresh temporary folder with its own config (user Ana, branch main, no colour, no pager, no hints), no
  system config, and a fake clock (every `git` call moves the date on one minute), so commit ids are the same on every
  run. `as Ben git commit …` runs one command as someone else. Column-0 `git` lines, and column-0 `cat`, `ls`,
  `find`, `echo`, `printf`… lines that print, are echoed as `$ …` like a terminal; file writes (`echo hi > a.txt`)
  and indented lines are not. No heredocs. A remote is a bare repo in a sibling folder (`git init -q --bare ../origin`);
  a teammate is a second clone (`git clone -q ../origin ../ben`, `git -C ../ben …`). The temporary path prints as `~`. A clone records the absolute
  path as its remote URL, so a merge message from `pull` in the clone (and the merge commit's id) changes every run:
  pull with the relative URL (`git -C ../ben pull -q ../origin main`) or set `remote.origin.url` to `../origin` first.
  `node scripts/check-git-lesson.mjs src/lessons/git/<slug>` re-runs the lesson's `code` and quizzes. Copy output
  verbatim; run three times; only show output that holds. Quiz answers are the printed lines without the `$ …`
  echoes, joined with ` · `.
- Prefer short ids (`--oneline`, `--format=%h`, `cut`) so lines fit the console; ids come from the run, never from
  memory. Normalise anything machine-specific (`sha1sum` prints ` *-` on Windows: cut it).
- `filename` is `<slug>.sh` (quizzes `predict.sh`), which switches the code panel to shell highlighting;
  `outputTitle="terminal"`. At most ~52 characters per line and ~45 lines.
- Colours: amber (`stack`) = the command running now, the object or ref in focus; sky (`macro`) = objects stored in
  .git at rest (blobs, trees, commits); green (`micro`) = a file whose content is stored, a branch or ref, reachable,
  safe, the fix; coral (`webapi`) = changed and not stored, a conflict, work at risk or lost, overwritten, leaked;
  slate (`neutral`, swatch `bg-neutral`) = not stored yet, untracked, unreachable. Work at risk or lost gets
  `<IsoRing tone="alert">` (drawn before the plates).
- Shared scene vocabulary: three pads stepping (+3.8, −2.6) so they read level: the working folder on the left (files as
  plates, `name: content`), the index or the command at work in the middle, the object store on the right. History is
  a row of commit blocks along +x (oldest at the left), parents joined with `IsoLink`, branches and HEAD as thin plates
  in front of the commit they point to. Keep each object's id stable (its short hash) so it doesn't reappear when it
  moves. Thin plates hold about 13 characters at w=2.8 and 15 at w=3.2.

## Shipping course (shipping to production)

- Lessons: `src/lessons/ship/<slug>/` (same five files; imports go up three levels), registered in
  `src/lessons/ship/registry.ts`, served at `/shipping/lessons/<slug>` (and `/az/shipping/…`); CourseId `ship`.
  Reference lesson: `src/lessons/ship/secrets-in-the-build/`. Tracks: build and run, changing a live system, knowing
  what's happening. One of each lesson's three quizzes is a "would you approve this?" review of a deploy change.
  Link instead of repeating: Node `graceful-shutdown` and `async-local-storage`, PostgreSQL `safe-migrations`,
  Debugging `structured-logs`, Web `caching`, Security `secrets`, Concurrency `timeouts` / `retries-backoff`.
- Samples are Node scripts checked with `node scripts/check-pg.mjs sample.js|.mjs` (fresh database per run when
  PostgreSQL is part of it; `esbuild`, `vite` and `pg` resolve) and `node scripts/check-pg-lesson.mjs
  src/lessons/ship/<slug>`; browser samples with `check-web.mjs` / `check-web-lesson.mjs`. Run three times; only show
  output that holds.
- Model the production pieces inside the sample and say so in the article: a load balancer is a small round-robin
  proxy, two versions are two local `http` servers (or two functions), a CDN is a caching proxy, flags come from an
  in-memory store. **Signals:** Node on Windows never runs a `SIGTERM` handler (the process just dies), so samples
  deliver the orchestrator's signal with `process.emit('SIGTERM')`, which runs the real handler; say on Linux it
  arrives from the orchestrator. Time and latency: a fake clock and seeded latencies, never real timings; count
  requests (served, dropped, failed) instead of measuring them.
- `filename` is `<slug>.js`, `.mjs` or `.html` (quizzes `predict.js` / `predict.mjs` / `predict.html`);
  `outputTitle` is `node` or `browser`. At most ~52 characters per line and ~45 lines.
- Colours: amber (`stack`) = the deploy step, build step or request in flight; sky (`macro`) = a running version,
  config or data at rest, a value that stays on the server; green (`micro`) = healthy, served, compatible, safe to
  ship, the fix; coral (`webapi`) = a dropped or failed request, a leak, an incompatible change, an alert firing;
  slate (`neutral`, swatch `bg-neutral`) = stopped, drained, idle, a rule doing nothing. What failed or leaked
  gets `<IsoRing tone="alert">` (drawn before the plates).
- Shared scene vocabulary: three pads stepping (+3.8, −2.6) so they read level: where a request or change starts on
  the left (a client, the build machine, the old version), what handles it in the middle (the build, the load
  balancer, the migration), and where it lands on the right (the bundle, the servers, the database). A deploy over
  time runs along +x (old version → new version). Thin plates hold about 13 characters at w=2.8 and 15 at w=3.2.

## Electron course (desktop apps from the inside)

- Lessons: `src/lessons/electron/<slug>/` (same five files; imports go up three levels), registered in
  `src/lessons/electron/registry.ts`, served at `/electron/lessons/<slug>` (and `/az/electron/…`); CourseId `electron`.
  Reference lesson: `src/lessons/electron/what-crosses-ipc/`. Tracks: two processes and the bridge, security, shipping the
  app. One of each lesson's three quizzes is a "would you approve this?" review. Link instead of repeating: Security
  `xss` / `dom-xss`, Web `csp` and `web-workers`, Node `worker-threads`.
- Electron 45 is a dev dependency. A sample is one listing: the
  part before any marker is `main.js`; a column-0 `// @file: preload.js` (or `index.html`, `work.js`…) line starts
  another file in the same folder. **Verify for real:** `node scripts/check-electron.mjs sample.js` runs it as an app with
  every `BrowserWindow` hidden, userData in a throwaway folder and no error dialogs; it prints main's console as
  `main · `, each page's as `page · `, a utilityProcess's stdout as `utility · `, in arrival order, drops stack frames
  and Electron's security warnings, keeps only the first line of a handler's thrown error, and shows paths as `<app>` /
  `<userData>`. The sample must `app.quit()` itself (usually on an `ipcMain.on('done')` the page sends); the checker kills
  it by PID after 30 s. `node scripts/check-electron-lesson.mjs src/lessons/electron/<slug>` re-runs the lesson's
  `code` and quizzes. Run three times; only show output that holds. Quiz answers are the printed lines without the
  `page · ` / `main · ` / `utility · ` prefixes, joined with ` · `; the console keeps the prefixes.
- Attacks (XSS reaching Node, a hostile frame, a malicious link) run against the sample's own pages, `data:` URLs or a
  local `http` server on 127.0.0.1, and prove the hole with something harmless (`typeof require`, reading the sample's
  own file, `process.versions.electron`); never launch programs or touch real sites. Navigation is shown by blocking it
  and printing what was blocked. Packaging and auto-update are modelled in the sample (a fake feed, a fake asar path)
  and the article says so.
- `filename` is `<slug>.js` (quizzes `predict.js`); `outputTitle="electron"`. At most ~52 characters per line and
  ~50 lines (three files share one listing).
- Colours: amber (`stack`) = the message or call crossing now, the step in focus; sky (`macro`) = held in a process,
  main's state, a privilege at rest; green (`micro`) = arrived intact, allowed, isolated, the fix; coral (`webapi`) =
  lost, refused, blocked, leaked, a hole an attacker can use; slate (`neutral`, swatch `bg-neutral`) = idle, closed,
  unused. What leaked or failed gets `<IsoRing tone="alert">` (drawn before the plates).
- Shared scene vocabulary: three pads stepping (+3.8, −2.6) so they read level: main on the left, the bridge in the
  middle (IPC, the preload, the clone, a protocol handler), the page or renderer on the right. Thin plates hold about 13
  characters at w=2.8 and 15 at w=3.2.

## React Native course

- Lessons: `src/lessons/rn/<slug>/` (same five files; imports go up three levels), registered in `src/lessons/rn/registry.ts`,
  served at `/react-native/lessons/<slug>` (and `/az/react-native/…`); CourseId `rn`. Reference lesson:
  `src/lessons/rn/flatlist-tuning/`. Tracks: how React Native runs; lists, gestures and animation; data, navigation and
  shipping. One of each lesson's three quizzes is a "would you approve this?" review. The React course teaches React's own
  rules: link to it (`why-rerender` …) instead of repeating them.
- React Native 0.89, its Jest setup `@react-native/jest-preset`, `@testing-library/react-native` 14 (with `test-renderer`
  1.3, matching React 19.3) and Jest 30 are dev dependencies. RNTL 14's `render`, `fireEvent`, `act` and `unmount` are async:
  samples `await` them. **Verify for real:**
  `node scripts/check-rn.mjs sample.jsx` runs React Native's real JavaScript (components, FlatList, VirtualizedList,
  Animated, PanResponder, AppState, Keyboard, Platform, the renderer) under Jest with React Native's official test setup;
  the native side (views on screen, native modules, the UI thread) is its mocks. There is no phone, no frame timing and no
  UI thread: say so in every lesson, and show order and counts (renders, events, calls), never frame times. Column-0
  `import` lines stay at the top; the rest runs inside one async test, so the sample can `await` and use `jest.useFakeTimers()`.
  `// @platform: android` runs it as Android (default iOS). Output: `console.log` lines as they are, `warn · ` / `error · `
  for console.warn/error (first line), and a failure as `error · <message>`. Third-party libraries (React Navigation,
  Reanimated, Gesture Handler, AsyncStorage, Keychain, OTA services) are not installed: model them in the sample in a few
  lines and say so. The real Hermes compiler is the `hermes-compiler` package (`node_modules/hermes-compiler/hermesc/win64-bin/hermesc.exe`,
  compile only, no Hermes VM). `node scripts/check-rn-lesson.mjs src/lessons/rn/<slug>` re-runs the lesson's `code` and quizzes. Run three
  times; only show output that holds.
- `filename` is `<slug>.jsx` (quizzes `predict.jsx`); `outputTitle="react-native"`. At most ~52 characters per line and ~55
  lines (the driver lines at the bottom are part of the listing).
- Colours: amber (`stack`) = rendering or running now, an event in flight; sky (`macro`) = state, props or data at rest, a
  native view; green (`micro`) = skipped, reused, done off the JS thread, the fix; coral (`webapi`) = work for nothing,
  a blocked JS thread, dropped or late, leaked; slate (`neutral`, swatch `bg-neutral`) = idle, unmounted, not rendered.
  What went wrong gets `<IsoRing tone="alert">` (drawn before the plates).
- Shared scene vocabulary: three pads stepping (+3.8, −2.6) so they read level: the component or JS side on the left, the
  piece in the middle (FlatList, the bridge or JSI, the animation driver, a navigator), what reaches the screen or the
  native side on the right. Thin plates hold about 13 characters at w=2.8 and 15 at w=3.2.

## Practice pages (paths, review gym, concepts) and search

- Cross-course pages in the navbar's Practice menu and the strip under the home page's hero, at `/paths`, `/paths/<id>`, `/gym`, `/concepts`, `/concepts/<id>` (and
  `/az/…`); they belong to no course. Pages: `src/pages/LearnPages.tsx`, `src/pages/GymPage.tsx`. Data: `src/learn/`.
- **Paths** (`src/learn/paths.ts`) and **concepts** (`src/learn/concepts.ts`) name lessons as `course/slug`; a name that
  isn't a built lesson logs an error in development. Text is `{ en, az }`, technical terms in English as everywhere.
- **Review gym**: `src/learn/reviews.gen.ts` is generated by `node scripts/gen-gym.mjs` from every lesson quiz, each tagged
  `kind: 'review'` (its English question mentions "approve") or `'predict'`; its az copy is the same `quizzes[N]` in az.tsx.
  The gym has a switch, Everything / Reviews only, kept in localStorage (`iso.gym.mode`). **Re-run it after
  adding lessons** and commit the result; `npm run lint` fails while it is out of date (`gen-gym.mjs --check`). Don't run
  Prettier on it.
- Progress (`src/learn/progress.ts`) lives in localStorage only: a lesson counts as done when its last step is reached
  after at least 60% of its steps were seen (LessonPlayer marks it; jumping to the end doesn't count). Reset
  links on the Paths and Gym pages clear one part each. Gym cards come back in 2 days when missed, a week when got, then doubling up to 60 days.
- **Search** (`components/Search.tsx`): the navbar's magnifier (or `/`, Ctrl/⌘+K) opens a field in its place, results
  drop down under it, Enter opens the highlighted one; Esc, × or a click outside closes it. From 2xl the field sits
  inline and the menus move left; below that it slides out over them. It searches every built lesson's title, summary
  and topic in both languages plus its course name, the learning paths and the concepts; a list above the results (`ScopeSelect`,
  a select-only combobox, since a native select can't show icons) narrows it to one course or to paths and ideas (every word must match, title hits first); new lessons are found
  automatically. The header row spans the full width: logo far left, the language switch far right.

## LLM apps course (building with language models)

- Lessons: `src/lessons/llm/<slug>/` (same five files; imports go up three levels), listed in `src/lessons/llm/registry.ts`
  (a lesson is built once its line in `built` is uncommented), served at `/llm/lessons/<slug>` (and `/az/llm/…`); CourseId
  `llm`, navbar group "AI". Reference lesson: `src/lessons/llm/tokens/`. Tracks: what the model does with your text,
  building on the API, shipping it safely. One of each lesson's three quizzes is a "would you approve this?" review of
  AI-written code that calls a model. Link instead of repeating: Security `secrets` / `xss`, Concurrency `retries-backoff`
  / `timeouts`, Testing lessons for evals, Algorithms `hash-maps` where useful.
- **Samples are simulated, on purpose:** there is no API key on this machine, and real output changes between runs. Each
  sample is plain CommonJS Node with no imports and a small **fake model** inside it, marked `// fake model:` (rules or
  a seeded table, a few lines), so the output is the same on every run. Everything around the model is real code: a real
  BPE merge loop on a tiny vocabulary, real cosine similarity, real `JSON.parse` and validation, a tool loop shaped like the
  Anthropic Messages API (`content` blocks `text` / `tool_use { id, name, input }`, `tool_result { tool_use_id, content }`,
  `stop_reason` `end_turn` / `tool_use` / `max_tokens`, `usage { input_tokens, output_tokens }`). Every article says the
  model is simulated, and shows the real SDK call (`@anthropic-ai/sdk`, `client.messages.create({ model: 'claude-opus-5-5',
  max_tokens, messages })`) in a Trap or section. Token counts from the toy tokenizer are illustrative: say so; real
  counts come from the API's token counting endpoint. Randomness only from a seeded generator (mulberry32).
- **Verify for real:** run the sample with `node` from the scratchpad, then `node scripts/check-dsa-lesson.mjs
  src/lessons/llm/<slug>` re-runs the lesson's `code` and every quiz exactly as the page shows them. Copy output verbatim;
  never write it from memory. Quiz answers join printed lines with ` · `. Async samples wrap the body in
  `;(async () => { … })()`.
- `filename` is `<slug>.js` (quizzes `predict.js`), `outputTitle="node"`. At most ~52 characters per line and ~45 lines.
- Colours: amber (`stack`) = the token, request or call in flight, the step in focus; sky (`macro`) = what is held or sent
  at rest (the prompt, history, documents, chunks, the context window); green (`micro`) = validated, grounded, retrieved and
  relevant, a cache hit, allowed, the fix; coral (`webapi`) = cost, a made-up answer, an injected instruction, dropped,
  invalid, a failure; slate (`neutral`, swatch `bg-neutral`) = idle, outside the window, not retrieved, ignored. What went
  wrong gets `<IsoRing tone="alert">` (drawn before the plates).
- Shared scene vocabulary: three pads stepping (+3.8, −2.6) so they read level: your code on the left (the prompt, the
  messages it builds), the model call in the middle (the context window as a row or stack of token plates, the sampler,
  the loop), what comes back or what it touches on the right (the answer, tools, documents, the bill). Thin plates hold
  about 13 characters at w=2.8 and 15 at w=3.2.

## Shell course (the shell and your machine)

- Lessons: `src/lessons/shell/<slug>/` (same five files; imports go up three levels), listed in `src/lessons/shell/registry.ts`
  (a lesson is built once its line in `built` is uncommented), served at `/shell/lessons/<slug>` (and `/az/shell/…`); CourseId
  `shell`, navbar group "Building for real". Reference lesson: `src/lessons/shell/quoting-and-expansion/`. Tracks: what the
  shell does to your line, processes, files and the machine. One of each lesson's three quizzes is a "would you approve
  this?" review of a script, a CI step or a pasted command. Link instead of repeating: Git `secrets-in-history`, Node
  `graceful-shutdown` / `child-processes`, Shipping `containers` / `config-fails-late`, Security `path-traversal` / `dependencies` / `secrets`.
- A sample is a bash script that teaches **Linux** behaviour. **Verify on real Linux:** `node scripts/check-shell.mjs a.sh [b.sh …]
  --linux` sends the scripts to `.github/workflows/check-shell.yml` (GitHub Actions ubuntu-latest, via `gh`, ~20–60 s per call
  however many scripts) and prints their output; without `--linux` they run in Git Bash here, which is fine for drafting but
  differs for chmod (no-op), `ln -s` (copies), signals and CRLF. `node scripts/check-shell-lesson.mjs src/lessons/shell/<slug>
  [more…] --linux` re-runs lessons' `code` and quizzes in one workflow run. Each script runs with `bash --noprofile --norc`
  in a fresh empty folder (HOME is a sibling folder, USER ana, LANG C.UTF-8, TZ UTC, PATH /usr/local/bin:/usr/bin:/bin),
  stdout and stderr merged in order, 30 s limit. The folder prints as `~`, its parent as `<tmp>`, the script as `script.sh`
  with the sample's own line numbers (`script.sh: line 24: DIR: is empty`). A non-zero exit of the whole script prints as
  `(exit N)`. Copy output verbatim; run three times; only show output that holds. Never print pids, times, sizes on disk or
  anything else that changes per run: print relative facts (`same pid: yes`, `child alive: no`, `exit 143`).
- Samples must be harmless: stand-ins print instead of acting (`args` prints each word it receives in brackets), nothing
  outside the run folder is touched, servers listen on 127.0.0.1, no network fetches (`curl | sh` is shown with a local
  file standing in for the download), no sudo. Background jobs are always killed or waited for before the script ends.
- `filename` is `<slug>.sh` (quizzes `predict.sh`), which switches the code panel to shell highlighting;
  `outputTitle="terminal"`. At most ~52 characters per line and ~40 lines.
- Colours: amber (`stack`) = the line, command or process in focus; sky (`macro`) = a variable, file, process or setting at
  rest; green (`micro`) = arrived as meant, allowed, cleaned up, the fix; coral (`webapi`) = split, leaked, killed, denied,
  dangerous, an error; slate (`neutral`, swatch `bg-neutral`) = literal, ignored, gone, idle. What went wrong gets
  `<IsoRing tone="alert">` (drawn before the plates).
- Shared scene vocabulary: three pads stepping (+3.8, −2.6) so they read level: what you typed or the parent on the left,
  bash or the kernel's view in the middle (the rule that fires, the process table, inodes), what the command or child
  receives on the right (argv, env, fds, a file's bytes). Plates w=3.2 hold about 15 characters.

## NestJS course

- Lessons: `src/lessons/nest/<slug>/` (same five files; imports go up three levels), listed in `src/lessons/nest/registry.ts`
  (a lesson is built once its line in `built` is uncommented), served at `/nest/lessons/<slug>` (and `/az/nest/…`); CourseId
  `nest`, navbar group "Language and frameworks". Reference lesson: `src/lessons/nest/modules-and-providers/`. Tracks: how Nest
  wires your app, the request pipeline, running it for real. One of each lesson's three quizzes is a "would you approve
  this?" review of plausible Nest code. Teach what Nest adds; link instead of repeating: Node `async-local-storage` /
  `graceful-shutdown`, PostgreSQL `lost-updates` and transactions, Testing doubles lessons, Security `broken-authorization`,
  TypeScript lessons for types.
- NestJS 12 (ESM only; `@nestjs/core`, `common`, `platform-express`, `testing`, `reflect-metadata`, `rxjs`, `class-validator`,
  `class-transformer` are dev dependencies). A sample is one TypeScript file. **Verify for real:** `node scripts/check-nest.mjs
  sample.ts` type-checks it (strict, `experimentalDecorators`, `emitDecoratorMetadata`; errors print first as `tsc · line N: …`),
  compiles it with decorator metadata as Nest's CLI does, and runs it as an ES module (top-level await). stdout as is, stderr as
  `stderr · …`, Nest's logger lines without colour, pid, timestamp or `+Nms`. A sample that imports `pg` gets a fresh database on
  the throwaway server (as the PostgreSQL course). A sample without an `@nestjs/common` import (quizzes) gets the common imports
  and `const opts = { logger: false, abortOnError: false } as const` added in front of its first line, so quizzes leave them out.
  `node scripts/check-nest-lesson.mjs src/lessons/nest/<slug>` re-runs the lesson's `code` and quizzes. Copy output verbatim;
  run three times; only show output that holds. Never write output from memory.
- Samples create the app with `{ logger: false, abortOnError: false }` (a startup failure then throws, so print
  `(e as Error).message.split('\n')[0]`, never the whole dump with its random ids) and always `await app.close()`. HTTP samples
  call `app.listen(0, '127.0.0.1')` and `fetch(await app.getUrl() + '/path')`, printing status and body; print order and
  counts, never timings, ports or ids.
- `filename` is `<slug>.ts` (quizzes `predict.ts`), `outputTitle="node"`. At most ~52 characters per line and ~48 lines.
- Colours: amber (`stack`) = being built, the request or layer running now; sky (`macro`) = listed, registered, metadata or
  state at rest; green (`micro`) = built, resolved, allowed, passed, the fix; coral (`webapi`) = missing, rejected, thrown,
  leaked, rebuilt for nothing; slate (`neutral`, swatch `bg-neutral`) = not used, skipped. What failed gets
  `<IsoRing tone="alert">` (drawn before the plates).
- Shared scene vocabulary: three pads stepping (+3.8, −2.6) so they read level: the module or the incoming request on the left,
  Nest's machinery in the middle (the injector, the pipeline's layers in order), what results on the right (instances, the
  handler's result, the response). Plates w=3.2 hold about 15 characters.

## Vue course

- Lessons: `src/lessons/vue/<slug>/` (same five files; imports go up three levels), listed in `src/lessons/vue/registry.ts` (a
  lesson is built once its line in `built` is uncommented), served at `/vue/lessons/<slug>` (and `/az/vue/…`); CourseId `vue`,
  navbar group "Language and frameworks". Reference lesson: `src/lessons/vue/reactive-proxies/`. Tracks: reactivity from the
  inside, components and rendering, building real apps. One of each lesson's three quizzes is a "would you approve this?"
  review. The React course teaches React's model: contrast with it in a sentence where it helps (`why-rerender`,
  `stale-closures`), don't repeat it.
- Vue 3.5 and Pinia are dev dependencies; jsdom provides the document. **Verify for real:** `node scripts/check-vue.mjs
  sample.js` runs Vue's development build (warnings show). A sample is one listing: the part before any marker is `main.js`
  (an ES module, top-level await); a column-0 `// @file: Name.vue` line starts a single-file component compiled with Vue's own
  `vue/compiler-sfc` (`<script setup>`, `lang="ts"` works, `<style>` ignored); `// @file: main.js` puts main after the
  components. Helpers: `click(sel)`, `type(sel, text)`, `tick()` (each waits a tick) and `html(sel = '#app')`; mount on `#app`.
  console.warn / error print their first line as `warn · …` / `error · …` (`warn · [Vue warn]: … <input id="f1">`: extra arguments follow, an element as its opening tag, a value as JSON; no component trace; Vue's Suspense notice is dropped). Quizzes
  may leave out the `import … from 'vue'` line (the checker adds the common imports on the same first line).
  `node scripts/check-vue-lesson.mjs src/lessons/vue/<slug>` re-runs the lesson's `code` and quizzes. Copy output verbatim; run
  three times; only show output that holds. Show reactivity with `watchEffect(fn, { flush: 'sync' })` when every trigger must
  print in order, and say components batch. **Check each step's `line` against the code** (print `code.split('\n')[line - 1]`).
- `filename` is `<slug>.js` (or `<Name>.vue` when the listing is one component; quizzes `predict.js`), `outputTitle="node"`. At
  most ~52 characters per line and ~45 lines.
- Colours: amber (`stack`) = running now (an effect, a render, the statement); sky (`macro`) = state, props, dependencies at rest;
  green (`micro`) = updated as it should, reused, cached, the fix; coral (`webapi`) = stale, lost, a change nobody saw, rendered
  for nothing, a warning; slate (`neutral`, swatch `bg-neutral`) = untracked, skipped, unmounted. What went wrong gets
  `<IsoRing tone="alert">` (drawn before the plates).
- Shared scene vocabulary: three pads stepping (+3.8, −2.6) so they read level: your code or the component on the left, Vue's
  machinery in the middle (the dependency map, the scheduler queue, the compiled render), what results on the right (effects
  and their run counts, the DOM, the emitted events). Plates w=3.2 hold about 15 characters.

## Nuxt course

- Lessons: `src/lessons/nuxt/<slug>/` (same five files; imports go up three levels), listed in `src/lessons/nuxt/registry.ts`
  (a lesson is built once its line in `built` is uncommented), served at `/nuxt/lessons/<slug>` (and `/az/nuxt/…`); CourseId
  `nuxt`, navbar group "Language and frameworks". Reference lesson: `src/lessons/nuxt/file-based-routing/`. Tracks: how Nuxt
  builds your app, data, shipping it. One of each lesson's three quizzes is a "would you approve this?" review. Teach what Nuxt
  adds; link instead of repeating: Vue `ssr-and-hydration` / `composables` / `pinia-stores`, Next.js lessons where the idea is
  the same, Web `caching`, Security `secrets`, Shipping lessons.
- Nuxt 4.7 is a dev dependency (it needs Node ≥ 22; this machine has Node 26). A sample is one listing split into files by
  column-0 `// @file: path` lines (Nuxt 4 layout: `app/pages/…`, `app/components/…`, `server/api/…`, `nuxt.config.ts`); the file
  `run.js` (or anything before the first marker) is the driver. **Verify for real:** `node scripts/check-nuxt.mjs sample.js` writes
  the files to a fresh folder, adds `compatibilityDate` / devtools off / telemetry off to nuxt.config.ts, runs a production
  `nuxt build` (~6 s), starts `.output/server/index.mjs` on 127.0.0.1 and runs the driver with helpers `http(path, init)`
  (fetch, no redirect following), `page(path)` (HTML) and `open(path)` (headless Edge, waits for hydration; returns `html(sel)`,
  `text(sel)`, `click(sel)`, `eval(js)`, `url()`). Column-0 `// @env: KEY=value` lines set the server's environment. Output in
  arrival order: driver lines as they are, `server · …`, `browser · …` (`browser · warn · …`, `browser · error · …`), build
  warnings `build · …`, prerendered pages `build · prerender /path`. Production build: Vue's dev-only warnings (hydration mismatch
  details) don't print; say so where it matters. `node scripts/check-nuxt-lesson.mjs src/lessons/nuxt/<slug>` re-runs the
  lesson's `code` and quizzes. Copy output verbatim; run three times; only show output that holds. Steps find their line
  with `at('text on that line')` (see the reference `steps.ts`), never a hand-counted number.
- `filename` is `<slug>.js` (quizzes `predict.js`), `outputTitle="nuxt"`. At most ~52 characters per line and ~45 lines. Driver
  lines print short facts (a status, the page's own element via a regex, `includes()` checks), never whole HTML documents.
- Colours: amber (`stack`) = in play now (the request, the file, the render); sky (`macro`) = files, routes, config, data at rest;
  green (`micro`) = matched, rendered, fetched once, cached correctly, the fix; coral (`webapi`) = ran twice, leaked, stale, wrong
  user, a failed request; slate (`neutral`, swatch `bg-neutral`) = no match, skipped, unused. What went wrong gets
  `<IsoRing tone="alert">` (drawn before the plates).
- Shared scene vocabulary: three pads stepping (+3.8, −2.6) so they read level: your files or the request on the left, Nuxt's
  machinery in the middle (the route table, the payload, Nitro, route rules, middleware in order), what resulted on the right
  (server HTML, the browser, the response). Plates w=3.2 hold about 15 characters.

## Micro-frontends course

- Lessons: `src/lessons/mfe/<slug>/` (same five files; imports go up three levels), listed in `src/lessons/mfe/registry.ts`
  (a lesson is built once its line in `built` is uncommented), served at `/micro-frontends/lessons/<slug>` (and
  `/az/micro-frontends/…`); CourseId `mfe`, navbar group "Building for real". Reference lesson:
  `src/lessons/mfe/what-is-a-microfrontend/`. Tracks: how the pieces join, webpack and Vite, living with it. One of each
  lesson's three quizzes is a "would you approve this?" review. Link instead of repeating: React `forms-error-boundaries`
  and lazy loading, Web `caching` / `shadow-dom` / `dom-events`, Shipping lessons, Security `dependencies`.
- webpack 5 with `@module-federation/enhanced` 2.9 (`import { ModuleFederationPlugin } from '@module-federation/enhanced/webpack'`),
  Vite 8 with `@module-federation/vite` 1.26 (`import { federation } from '@module-federation/vite'`) and `esbuild-loader` are dev
  dependencies; React 19 is there too. A sample is one listing split by column-0 `// @file: <app>/<path>` lines; each top-level
  folder with a `webpack.config.js` or `vite.config.js` is an app; `run.js` (or anything before the first marker) is the driver.
  **Verify for real:** `node scripts/check-mfe.mjs sample.js` builds every app for production, serves each `dist` on a fixed
  port (`host` or `shell` on http://localhost:3000, the others 3001, 3002… in order of appearance; `// @port: name 3005`), with
  CORS on and `Cache-Control: no-store` unless the driver changes it, and runs the driver. Defaults merged under the sample's
  config, so configs show only what the lesson is about: webpack mode production, entry `./src/index.js`, publicPath auto,
  JSX through esbuild-loader (automatic runtime), no minifying; Vite builds to dist, target esnext, no minifying, entry
  `/src/main.jsx`; a default `index.html` with `<div id="root">`; federation type generation off. Driver helpers: `open(path, app =
  'host')` (headless Edge; returns `text(sel)`, `html`, `click`, `eval`, `url`, `reload`, `go(path)`), `requests()` (each
  request since the last call as `remote GET /remoteEntry.js 200`), `files(app)` (built file names), `write(file, text)` +
  `build(app)` (a redeploy), `stop(app)` / `start(app)` (a remote going down), `cache(app, /re/, 'max-age=…')`, `wait(ms)`.
  Output: driver lines as they are, `browser · …` (`warn · `, `error · `), `build · <app> · warn|error · …`. Runs one at a time
  (fixed ports, a lock), ~4 s per sample. `node scripts/check-mfe-lesson.mjs src/lessons/mfe/<slug>` re-runs the lesson's `code`
  and quizzes. Copy output verbatim; run three times; only show output that holds. Built file names with content hashes
  change when code changes: print facts about them (`has Header: false`, a count, `hashed: yes`), never the names. Steps find
  their line with `at('text on that line')`.
- `filename` is `<slug>.js` (quizzes `predict.js`), `outputTitle="browser"`. At most ~52 characters per line and ~50 lines.
  Keep configs short (the defaults above do the rest) and use plain JS remotes (`mount(el)`) unless the lesson is about React.
- Colours: amber (`stack`) = in play now; sky (`macro`) = a file, config or setting at rest; green (`micro`) = loaded, ran,
  shared once, the fix; coral (`webapi`) = crossing between apps, duplicated, failed, stale; slate (`neutral`, swatch
  `bg-neutral`) = built but unused, skipped. What failed gets `<IsoRing tone="alert">` (drawn before the plates).
- Shared scene vocabulary: three pads stepping (+3.8, −2.6) so they read level: the host app on the left, the page in the
  browser in the middle (what it fetched, in order, and what it shows), the remote(s) on the right. Plates w=3.2 hold about
  15 characters.

## Browser DevTools course (working with the browser)

- Lessons: `src/lessons/browser/<slug>/` (same five files; imports go up three levels), listed in
  `src/lessons/browser/registry.ts` (a lesson is built once its line in `built` is uncommented), served at
  `/browser/lessons/<slug>` (and `/az/browser/…`); CourseId `browser`, navbar group "Building for real". Reference lesson:
  `src/lessons/browser/live-dom-and-styles/`. Tracks: DevTools panel by panel, framework devtools (React DevTools, Redux
  DevTools for Redux Toolkit and Zustand), the browser day to day. One of each lesson's three quizzes is a "would you approve
  this?" review. Teach how to read what the tool shows and when to reach for it; link instead of repeating: CSS `specificity`,
  Debugging lessons (profiles, heap snapshots, long tasks), Web `caching` / `cors` / `csp` / `service-workers`, React
  `why-rerender`, Security `xss`, Micro-frontends `css-leaks`.
- A sample is one listing split by column-0 `// @file: <path>` lines: a small site (`index.html`, `style.css`, `app.js`,
  `api/user.json`…) plus `run.js` (or anything before the first marker), the driver. **Verify for real:**
  `node scripts/check-browser.mjs sample.js` serves the site on port 5300 for localhost and every `*.test` host (files under
  `api.test/` only for that host), opens headless Edge and runs the driver, which reads the page over the Chrome DevTools
  Protocol, the same protocol the DevTools window uses. Helpers are named after the panel they stand in for (Elements:
  `styles`, `computed`, `force`; Console: `console`, `inspect`, `logs`; Sources: `pause`, `log`, `breakOn`, `paused`,
  `step`, `resume`, `ignore`; Network: `requests`, `request`, `throttle`, `block`, `override`, `asFetch`; Application:
  `cookies`, `storage`, `clearSiteData`; `perf`, `coverage`, `emulate`, `ax`, `contrast`; `react.*` and `redux.*`
  stand-ins for the two extensions); the full list, rules (`// @header:`, `// @status:`, `// @delay:`), caching (ETag,
  304, `no-cache` by default) and output format are in the script's header comment. `.jsx` files and files that import a
  package are bundled (React, Redux Toolkit, Zustand in development builds); other files are served byte for byte so
  breakpoint lines match the listing. `node scripts/check-browser-lesson.mjs src/lessons/browser/<slug>` re-runs the lesson's
  `code` and quizzes. Copy output verbatim; run three times; only show output that holds. Timings are bucketed by the
  checker; print counts and facts, never raw times.
- Say in each lesson which protocol call a helper makes and that the React/Redux readers are stand-ins installed on the
  same globals the extensions use (`__REACT_DEVTOOLS_GLOBAL_HOOK__`, `__REDUX_DEVTOOLS_EXTENSION__`), not the extensions.
  Content scripts are modelled with `open(path, { extension: 'ext.js' })` (an isolated world, as Chrome runs them). Only
  Chromium runs here: lessons about Safari and Firefox teach what to check and why, and never claim their output.
- `filename` is `<slug>.js` (quizzes `predict.js`), `outputTitle="browser"`. At most ~52 characters per line and ~50
  lines. Steps find their line with `at('text on that line')`.
- Colours: amber (`stack`) = in play now (the node, request, line or action in focus); sky (`macro`) = a file, node, value
  or setting at rest; green (`micro`) = the winner, served, allowed, what the page uses, the fix; coral (`webapi`) = blocked,
  failed, invalid, slow, wasted; slate (`neutral`, swatch `bg-neutral`) = overridden, unused, ignored, idle. What went wrong
  gets `<IsoRing tone="alert">` (drawn before the plates).
- Shared scene vocabulary: three pads stepping (+3.8, −2.6) so they read level: what the server sent or your code on the
  left, the DevTools panel in the middle (one plate per row it shows), the page as it is now on the right (live nodes,
  state, what the user sees). Plates w=3.2 hold about 15 characters.
