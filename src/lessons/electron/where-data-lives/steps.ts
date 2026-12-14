import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Electron 39 (`node scripts/check-electron-lesson.mjs src/lessons/electron/where-data-lives`), output
 * copied verbatim, identical over three runs. The sample is not packaged (app.isPackaged is false), so it models an
 * installed app: the read-only install folder is a settings file marked read-only with chmod (on Windows that sets
 * the read-only attribute, so the write fails with EPERM), and an update is deleting and recreating that folder.
 * <app> is the app's own folder and <userData> the throwaway userData folder the checker sets.
 */
export const code = `const { app } = require('electron')
const fs = require('fs')
const path = require('path')

app.whenReady().then(() => {
  console.log('packaged:', app.isPackaged)
  console.log('code:', __dirname)
  const data = app.getPath('userData')
  console.log('data:', data)

  // Settings saved next to the code: fine in dev.
  const install = path.join(__dirname, 'install')
  fs.mkdirSync(install)
  const beside = path.join(install, 'settings.json')
  fs.writeFileSync(beside, '{"theme":"dark"}')
  console.log('dev write: ok')

  // Installed, the app folder is read-only.
  fs.chmodSync(beside, 0o444)
  try {
    fs.writeFileSync(beside, '{"theme":"light"}')
  } catch (e) {
    console.log('installed write:', e.code)
  }

  // userData belongs to the user: always writable.
  fs.mkdirSync(data, { recursive: true })
  const kept = path.join(data, 'settings.json')
  fs.writeFileSync(kept, '{"theme":"light"}')
  console.log('userData write: ok')

  // An update replaces the whole app folder.
  fs.chmodSync(beside, 0o644)
  fs.rmSync(install, { recursive: true })
  fs.mkdirSync(install)
  console.log('beside code:', fs.existsSync(beside))
  const saved = fs.readFileSync(kept, 'utf8')
  console.log('in userData:', saved)
  app.quit()
})`

/** One plate in the scene: a file in the app folder, a write in flight, or a file in userData. */
export interface Plate {
  id: string
  label: string
  /** run: the write in flight · held: code at rest · ok: written, kept · lost: refused or gone · off: idle */
  state: 'run' | 'held' | 'ok' | 'lost' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  "main · packaged: false",
  "main · code: <app>",
  "main · data: <userData>",
  "main · dev write: ok",
  "main · installed write: EPERM",
  "main · userData write: ok",
  "main · beside code: false",
  "main · in userData: {\"theme\":\"light\"}",
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })
const files = [p('a-main', 'main.js', 'held'), p('a-html', 'index.html', 'held')]
const kept = (label = 'settings.json') => p('u-set', label, 'ok')

export const steps: Step[] = [
  {
    title: 'Not packaged',
    caption:
      'Run from a folder, the app is not packaged. Everything below works here, which is exactly why bugs about paths only show up on users’ machines.',
    line: 6,
    left: files,
    mid: [],
    right: [],
    out: upTo(1),
  },
  {
    title: 'Two folders',
    caption:
      '__dirname is where the code lives. userData is a folder Electron gives each app in the user’s profile. They look alike in dev; installed, they are very different places.',
    line: 9,
    left: files,
    mid: [],
    right: [p('u-empty', '(empty)', 'off')],
    out: upTo(3),
  },
  {
    title: 'Saved next to the code',
    caption:
      'Writing settings.json beside the code works in dev, because your own folder is writable. An AI-written settings module often does exactly this.',
    line: 16,
    left: [...files, p('a-set', 'settings.json', 'ok')],
    mid: [p('w-dark', 'write dark', 'run')],
    right: [p('u-empty', '(empty)', 'off')],
    out: upTo(4),
  },
  {
    title: 'Installed, it fails',
    caption:
      'Installed apps live in Program Files or a read-only app.asar archive. The same write fails, here with EPERM. Users who are not admins can never save.',
    line: 23,
    left: [...files, p('a-set', 'settings.json', 'lost')],
    mid: [p('w-light', 'EPERM', 'lost')],
    right: [p('u-empty', '(empty)', 'off')],
    out: upTo(5),
  },
  {
    title: 'userData is writable',
    caption:
      'userData is in the user’s own profile (AppData on Windows, Application Support on macOS, ~/.config on Linux). Create it if needed and save there.',
    line: 30,
    left: [...files, p('a-set', 'settings.json', 'lost')],
    mid: [p('w-light', 'write light', 'run')],
    right: [kept()],
    out: upTo(6),
  },
  {
    title: 'An update replaces the code',
    caption:
      'Updaters swap the whole app folder for the new version. Anything that was saved beside the code is gone after the update.',
    line: 36,
    left: [p('a-main', 'main.js v2', 'held'), p('a-html', 'index.html', 'held')],
    mid: [p('w-upd', 'update', 'run')],
    right: [kept()],
    out: upTo(7),
  },
  {
    title: 'userData survives',
    caption:
      'The settings in userData are untouched: an update only replaces the code. The user’s choice of light theme is still there.',
    line: 38,
    left: [p('a-main', 'main.js v2', 'held'), p('a-html', 'index.html', 'held')],
    mid: [],
    right: [kept('theme: light')],
    out: upTo(8),
  },
  {
    title: 'Code here, data there',
    caption:
      'Treat the app folder as read-only. Settings and databases go in userData, files the user made in documents, throwaway files in temp.',
    line: 39,
    left: [p('a-main', 'main.js v2', 'off'), p('a-html', 'index.html', 'off')],
    mid: [],
    right: [kept('theme: light'), p('u-logs', 'logs/', 'ok'), p('u-db', 'orders.db', 'ok')],
    out: upTo(8),
  },
]
