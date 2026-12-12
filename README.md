# isometric.js

Advanced JavaScript, React, TypeScript, Node.js and Next.js, taught with animated isometric scenes you step through one line at a time.
Five courses (switch in the navbar), each in English and Azerbaijani (`/#/az`).

```bash
npm install
npm run dev     # http://localhost:5173
npm run build
```

JavaScript lessons live in `src/lessons/<slug>/` (`/#/lessons/<slug>`), React lessons in
`src/lessons/react/<slug>/` (`/#/react/lessons/<slug>`); both are listed via `src/lessons/registry.ts`.
TypeScript lessons live in `src/lessons/typescript/<slug>/` (`/#/typescript/lessons/<slug>`).
Node.js lessons live in `src/lessons/node/<slug>/` (`/#/node/lessons/<slug>`); their samples are run with real `node`.
Next.js lessons live in `src/lessons/next/<slug>/` (`/#/next/lessons/<slug>`); their samples are built and served with real Next.js 16.
React samples are checked with `node scripts/run-react.mjs sample.jsx` (React 19 + jsdom), TypeScript
samples with `node scripts/check-ts.mjs sample.ts` (the real compiler: types at `^?` queries and errors).

## Claude Code setup

- `CLAUDE.md`: architecture, isometric conventions, design rules.
- `.claude/skills/new-lesson`: the checklist for adding a lesson.
- `.claude/skills/ui-ux-pro-max`: UI/UX design intelligence, from
  [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) (MIT). Needs Python 3.
- `.claude/skills/design-taste-frontend`: the taste skill, from
  [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) (MIT). Its scripts need Node 22+.

## Publish for free (GitHub Pages)

The site is fully static (hash routing, relative asset paths, self-hosted fonts), so it runs on any
static host. `.github/workflows/deploy.yml` builds and publishes it on every push to `main`.

1. Create an empty public repository on GitHub (e.g. `isometric-js`).
2. Push this folder to it:
   ```bash
   git remote add origin https://github.com/<you>/isometric-js.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Wait for the "Deploy to GitHub Pages" action to finish. The site is at
   `https://<you>.github.io/isometric-js/`.
