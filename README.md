# isometric.js

Advanced JavaScript, taught with animated isometric scenes you step through one line at a time.

```bash
npm install
npm run dev     # http://localhost:5173
npm run build
```

Lessons live in `src/lessons/<slug>/` (steps data + isometric scene + page) and are listed in
`src/lessons/registry.ts`. The first lesson is **The event loop** (`/lessons/event-loop`).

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
