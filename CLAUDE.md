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

Node 20+ for the app. The `design-taste-frontend` skill's own scripts need Node 22+ and Chrome;
`ui-ux-pro-max`'s search needs Python 3 (`python`, `python3` or `py -3`). If Python is missing,
read its CSVs in `.claude/skills/ui-ux-pro-max/data/` directly.

## Stack

Vite 6 + React 19 + TypeScript (strict) · Tailwind CSS v4 (`@tailwindcss/vite`, tokens in CSS) ·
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
                       CodePanel, ConsolePanel, StepControls, Layout, LessonThumb
  pages/               Home, HeroScene, LessonPage (/lessons/:slug)
  styles/tokens.css    colours, radii, motion durations
```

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
  (`MotionConfig reducedMotion="user"` + `useReducedMotion()` in iso parts).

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

## Courses (JavaScript + React)

- `src/courses.ts`: `CourseId` ('js' | 'react'), `coursePath(course, path)`, `courseFromPath()`. JavaScript
  keeps the original URLs (`/`, `/lessons/x`); React lives at `/react`, `/react/lessons/x` (and `/az/react/…`).
  The navbar switches courses. Pass `coursePath(...)` results to `LangLink`.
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
