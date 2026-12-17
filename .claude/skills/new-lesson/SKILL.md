---
name: new-lesson
description: Add a new animated isometric lesson to this site (steps data, isometric scene, lesson page, registry entry). Use when the user asks to create, draft or add a lesson on a JavaScript topic.
---

# Add a lesson

Reference implementations: `src/lessons/event-loop/` (queues), `closures/` (heap records + reference
arrows), `prototypes/` (a chain with a moving probe), `generators/` (one block sliding between pads).
Read at least one fully before starting, plus `src/iso/*` and `src/components/LessonPlayer.tsx`.

**React lessons** go in `src/lessons/react/<slug>/` and register in `src/lessons/react/registry.ts`.
Follow `src/lessons/react/why-rerender/` and the Courses section of CLAUDE.md: verify with
`node scripts/run-react.mjs`, lines ≤ 54 chars, component trees on the floor anti-diagonal.

**Node.js lessons** go in `src/lessons/node/<slug>/` and register in `src/lessons/node/registry.ts`.
Follow the Node.js course section of CLAUDE.md: run every sample with real `node`, `outputTitle="node"`,
lines ≤ 54 chars, the course's colour roles.

**Next.js lessons** go in `src/lessons/next/<slug>/` and register in `src/lessons/next/registry.ts`.
Follow the Next.js course section of CLAUDE.md: build and serve every sample with real Next.js,
`outputTitle="next"`, multi-file listings with `// app/…` headers, the course's colour roles.

**CSS lessons** go in `src/lessons/css/<slug>/` and register in `src/lessons/css/registry.ts`.
Follow `src/lessons/css/stacking-contexts/` and the CSS course section of CLAUDE.md: run every sample in
headless Edge with `node scripts/check-css.mjs` (and `check-css-lesson.mjs` at the end), `outputTitle="browser"`,
`.html` filenames, the course's colour roles.

**Algorithms lessons** go in `src/lessons/dsa/<slug>/` and register in `src/lessons/dsa/registry.ts`.
Follow `src/lessons/dsa/hash-maps/` and the Algorithms course section of CLAUDE.md: plain JS samples run with real
`node` (and `check-dsa-lesson.mjs` at the end), counts in the output, `outputTitle="node"`, the course's colour roles.

**Web platform lessons** go in `src/lessons/web/<slug>/` and register in `src/lessons/web/registry.ts`.
Follow `src/lessons/web/shadow-dom/` and the Web platform course section of CLAUDE.md: run every sample with
`node scripts/check-web.mjs` (Node, headless Edge, or a Node server plus Edge) and `check-web-lesson.mjs` at the end.

**Debugging lessons** go in `src/lessons/debug/<slug>/` and register in `src/lessons/debug/registry.ts`.
Follow `src/lessons/debug/stack-traces/` and the Debugging course section of CLAUDE.md: the evidence a lesson reads
(traces, profiles, heap data, timings) comes from real tools run inside the sample, checked with `check-web.mjs`.

**PostgreSQL lessons** go in `src/lessons/pg/<slug>/` and register in `src/lessons/pg/registry.ts`.
Follow `src/lessons/pg/lost-updates/` and the PostgreSQL course section of CLAUDE.md: every sample runs on a
disposable PostgreSQL 18 server through `node scripts/check-pg.mjs`, and `check-pg-lesson.mjs` at the end.

**Concurrency lessons** go in `src/lessons/conc/<slug>/` and register in `src/lessons/conc/registry.ts`.
Follow `src/lessons/conc/check-then-act/` and the Concurrency course section of CLAUDE.md: races are made
deterministic, and every sample is checked with `check-pg.mjs` / `check-pg-lesson.mjs`.

**Security lessons** go in `src/lessons/sec/<slug>/` and register in `src/lessons/sec/registry.ts`.
Follow `src/lessons/sec/sql-injection/` and the Security course section of CLAUDE.md: attacks run only against
the sample's own code on localhost, checked with `check-pg.mjs` or `check-web.mjs`.

**Testing lessons** go in `src/lessons/testing/<slug>/` and register in `src/lessons/testing/registry.ts`.
Follow `src/lessons/testing/tests-that-cannot-fail/` and the Testing course section of CLAUDE.md: samples are
real node:test suites, checked with `check-pg.mjs`, which prints them through `scripts/test-reporter.mjs`.

**Git lessons** go in `src/lessons/git/<slug>/` and register in `src/lessons/git/registry.ts`.
Follow `src/lessons/git/objects-and-hashes/` and the Git course section of CLAUDE.md: samples are bash scripts run with
real git by `scripts/check-git.mjs` (fresh repo, fixed names and clock, so ids are stable).

**React Native lessons** go in `src/lessons/rn/<slug>/` and register in `src/lessons/rn/registry.ts`.
Follow `src/lessons/rn/flatlist-tuning/` and the React Native course section of CLAUDE.md: React Native's real JavaScript
under Jest, checked with `scripts/check-rn.mjs`; no phone, so show counts and order, never frame times.

**Electron lessons** go in `src/lessons/electron/<slug>/` and register in `src/lessons/electron/registry.ts`.
Follow `src/lessons/electron/what-crosses-ipc/` and the Electron course section of CLAUDE.md: real Electron apps (main,
preload and page in one listing) checked with `scripts/check-electron.mjs` with hidden windows.

**Shipping lessons** go in `src/lessons/ship/<slug>/` and register in `src/lessons/ship/registry.ts`.
Follow `src/lessons/ship/secrets-in-the-build/` and the Shipping course section of CLAUDE.md: Node samples checked with
`check-pg.mjs`, production pieces (load balancer, CDN, signals, clock) modelled inside the sample and said so.

**LLM apps lessons** go in `src/lessons/llm/<slug>/` and are enabled in the `built` map of `src/lessons/llm/registry.ts`.
Follow `src/lessons/llm/tokens/` and the LLM apps course section of CLAUDE.md: plain Node samples with a small seeded fake
model inside (everything around it real code), checked with `check-dsa-lesson.mjs`.

**Shell lessons** go in `src/lessons/shell/<slug>/` and are enabled in the `built` map of `src/lessons/shell/registry.ts`.
Follow `src/lessons/shell/quoting-and-expansion/` and the Shell course section of CLAUDE.md: bash samples whose shown output
comes from real Linux (`check-shell-lesson.mjs --linux`, a GitHub Actions run).

**NestJS lessons** go in `src/lessons/nest/<slug>/` and are enabled in the `built` map of `src/lessons/nest/registry.ts`.
Follow `src/lessons/nest/modules-and-providers/` and the NestJS course section of CLAUDE.md: TypeScript samples run with real
NestJS 12 by `check-nest-lesson.mjs`.

**Vue lessons** go in `src/lessons/vue/<slug>/` and are enabled in the `built` map of `src/lessons/vue/registry.ts`.
Follow `src/lessons/vue/reactive-proxies/` and the Vue course section of CLAUDE.md: samples run with real Vue 3.5 in jsdom by
`check-vue-lesson.mjs` (single-file components compiled with Vue's compiler).

**Nuxt lessons** go in `src/lessons/nuxt/<slug>/` and are enabled in the `built` map of `src/lessons/nuxt/registry.ts`.
Follow `src/lessons/nuxt/file-based-routing/` and the Nuxt course section of CLAUDE.md: samples are built and served with real
Nuxt 4.7 by `check-nuxt-lesson.mjs`.

## 1. Pick the model, then the code
- One concept per lesson. Write down the 3–5 "zones" the learner must see.
- Write a code sample of 10–20 lines whose output is surprising unless you hold the model.
- **Run it in Node** (`node -e "..."` or a scratch file) and record the real output. Never write
  steps or quiz answers from memory.

## 2. `src/lessons/<slug>/steps.ts`
- `export const code` (the sample; escape backticks and `${` inside the template string).
- `export interface Step extends BaseStep` (from `components/LessonPlayer`) adding this lesson's
  zone state. `BaseStep` = `title`, `caption`, optional `line` (1-based), `out: string[]`.
- Each step is a **full snapshot**. Reuse item objects (or the same `id`) across steps so blocks
  animate instead of re-mounting; give a block a new id when it should drop in fresh.
- 8–17 steps. Captions ≤ 40 words, one idea each, plain verbs.

## 3. `src/lessons/<slug>/Scene.tsx`
- Start with a comment giving the floor plan in world units. Keep the floor tight (COLS ≈ 9–11).
- Build from `../../iso`: `IsoGrid`, `IsoPad` per zone, `IsoBlock` per item in
  `<AnimatePresence>`, `IsoRing` / `IsoArrow` where useful.
- Paint back to front (lower x+y first). Keys are `${zone}-${id}`.
- `IsoBlock` labels go on the front face; for thin plates packed in rows use `labelOn="top"`.
  Label budget: ~9 chars at w=2.2, ~14 at w=3, ~22 at w=5.
- For a pad that appears mid-lesson, wrap it in `<motion.g initial={{opacity:0}} animate={{opacity:1}}>`.
- Give the `<svg>` a useful `aria-label` describing the step's state.

## 4. `src/lessons/<slug>/index.tsx`
Default export:
```tsx
<>
  <LessonPlayer code={code} filename="<slug>.js" steps={steps} legend={[...]} renderScene={(s, i) => <Scene step={s} stepIndex={i} />} />
  <Article>
    <Section title="The mental model">… <KeyList><KeyItem swatch="bg-…" name="…">…</KeyItem></KeyList></Section>
    <Section title="The rules"><Rules items={[…]} /></Section>
    <Section title="Traps worth knowing"><Traps><Trap title="…">…</Trap></Traps></Section>
    <Section title="Check yourself"><div className="space-y-8"><Quiz …/> ×3</div></Section>
  </Article>
</>
```
Prose parts come from `components/Prose`. **Three quizzes**, each verified in Node.

## 5. Azerbaijani
Move quiz code + answers into `quizzes.ts`; write `az.tsx` (`steps` in the same order and length as
`steps.ts`, `legend`, `ArticleAz`); pass `az={{ steps: az.steps, legend: az.legend }}` and render
`lang === 'az' ? <az.ArticleAz /> : <Article>…`. Follow `src/lessons/closures/` and the Languages section of
CLAUDE.md (technical terms stay English).

## 6. Register it
In `src/lessons/registry.ts`, add `Component: lazy(() => import('./<slug>'))` and the `az` title/summary/topic to the entry.

Every entry also needs `scene`: the lesson card's picture, a few blocks `[x, y, z, w, d, h, tone?, 'ghost'?]` on a 4 × 4 floor that show the idea at a glance (a tower for a stack, a block and its ghost for a copy, a shelf of plates for a cache). Its format and rules are in `src/components/sceneSpec.ts`; it must differ from every other lesson's scene. Look at it on the course page: in development the console reports a scene that leaves the picture or repeats another.

## 7. Check
`npx tsc -b`, `npm run lint`, then step through every step in the browser at 1440 and 375 px:
no console errors, no horizontal scroll, labels fit and aren't hidden, final console = Node output.
