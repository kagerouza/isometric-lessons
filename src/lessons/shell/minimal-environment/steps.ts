import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on real Linux (`node scripts/check-shell-lesson.mjs src/lessons/shell/minimal-environment --linux`: bash on GitHub
 * Actions Ubuntu, a fresh empty folder, /bin/sh is dash). Output copied verbatim; identical over three runs. Git Bash
 * differs: its sh is bash, so [[ and source work there. `cron` models how cron starts a job: env -i, then the few
 * variables cron sets (PATH=/usr/bin:/bin, HOME, SHELL=/bin/sh, LOGNAME), then sh -c with the crontab line.
 */
export const code = `# Your terminal: a tool on PATH and a variable.
mkdir bin
printf '#!/bin/sh\\necho "deploy: [$API_URL]"\\n' \\
  > bin/deploy
chmod +x bin/deploy
export PATH="$PWD/bin:$PATH"
export API_URL=https://api.example.test
deploy

# cron runs your line with almost nothing set.
cron() {
  env -i PATH=/usr/bin:/bin HOME="$HOME" \\
    SHELL=/bin/sh LOGNAME=ana sh -c "$1"
}
cron 'echo "PATH=$PATH"'
cron 'deploy'
cron 'echo "API_URL=[$API_URL]"'

# And with sh (dash on Ubuntu), not bash.
cron '[[ -n $HOME ]] && echo home set'
cron 'source ~/.profile'

# A full path runs, but the variable is gone.
cron "$PWD/bin/deploy"

# Fix: full paths and an env file you load.
echo 'API_URL=https://api.example.test' > app.env
cron "set -a; . $PWD/app.env; $PWD/bin/deploy"`

/**
 * A plate in the scene. focus: in focus this step · held: a variable or setting at rest · ok: found, ran as meant ·
 * cost: missing, not found, an error · idle: cleared, not loaded. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The line being run, and who runs it. */
  left: Plate[]
  /** The environment the line runs in. */
  mid: Plate[]
  /** What happened. */
  right: Plate[]
  labels?: [string, string, string]
}

const OUT = [
  'deploy: [https://api.example.test]',
  'PATH=/usr/bin:/bin',
  'sh: 1: deploy: not found',
  'API_URL=[]',
  'sh: 1: [[: not found',
  'sh: 1: source: not found',
  'deploy: []',
  'deploy: [https://api.example.test]',
]
const upTo = (n: number) => OUT.slice(0, n)

const pl = (side: string, id: string, label: string, state: Plate['state'], alert = false): Plate => ({
  id: `${side}-${id}`,
  label,
  state,
  alert,
})
const line = (label: string) => pl('l', 'line', label, 'focus')
const shell = (label: string) => pl('l', 'sh', label, 'held')
const termEnv = [pl('m', 'path', 'PATH=~/bin:…', 'held'), pl('m', 'api', 'API_URL=https…', 'held'), pl('m', 'sh', 'bash + profile', 'held')]
const cronEnv = (path: Plate['state'] = 'held', api: Plate['state'] = 'idle', sh: Plate['state'] = 'held'): Plate[] => [
  pl('m', 'path', 'PATH=/usr/bin:…', path),
  pl('m', 'api', 'API_URL unset', api),
  pl('m', 'sh', 'sh = dash', sh),
]
const T: [string, string, string] = ['terminal', 'environment', 'result']
const C: [string, string, string] = ['cron', 'environment', 'result']

export const steps: Step[] = [
  {
    title: 'It works in your terminal',
    caption:
      'Your terminal has a PATH that includes ./bin and an exported API_URL, set up by you or your profile. deploy is found and sees the URL.',
    line: 8,
    left: [line('deploy'), shell('bash')],
    mid: termEnv,
    right: [pl('r', 'res', 'deploy: [http…]', 'ok')],
    labels: T,
    out: upTo(1),
  },
  {
    title: 'How cron starts a job',
    caption:
      'cron doesn’t log in or read your profile. It starts the line with a nearly empty environment: env -i clears everything, then cron adds PATH, HOME, SHELL and LOGNAME.',
    line: 13,
    left: [line('env -i … sh -c'), shell('cron')],
    mid: cronEnv(),
    right: [],
    labels: C,
    out: upTo(1),
  },
  {
    title: 'A two-folder PATH',
    caption:
      'cron’s PATH is just /usr/bin:/bin. No /usr/local/bin, no ~/bin, no nvm or pyenv folders. Anything installed elsewhere can’t be found by name.',
    line: 15,
    left: [line('echo "$PATH"'), shell('sh')],
    mid: cronEnv('focus'),
    right: [pl('r', 'res', 'PATH=/usr/bin:…', 'held')],
    labels: C,
    out: upTo(2),
  },
  {
    title: 'deploy: not found',
    caption:
      'The same command that worked a moment ago fails: sh searches /usr/bin and /bin, finds no deploy, and exits 127. In cron this goes to mail or nowhere.',
    line: 16,
    left: [line('deploy'), shell('sh')],
    mid: cronEnv('cost'),
    right: [pl('r', 'res', 'not found', 'cost', true)],
    labels: C,
    out: upTo(3),
  },
  {
    title: 'Your variables are gone',
    caption:
      'API_URL came from your shell, so it isn’t there. Exported variables only pass from parent to child, and cron was never a child of your terminal.',
    line: 17,
    left: [line('echo $API_URL'), shell('sh')],
    mid: cronEnv('held', 'cost'),
    right: [pl('r', 'res', 'API_URL=[]', 'cost')],
    labels: C,
    out: upTo(4),
  },
  {
    title: 'sh is not bash',
    caption:
      'cron runs lines with /bin/sh, which on Ubuntu and Debian is dash, a smaller shell. bash-only syntax like [[ … ]] is just an unknown command there.',
    line: 20,
    left: [line('[[ -n $HOME ]]'), shell('sh')],
    mid: cronEnv('held', 'idle', 'cost'),
    right: [pl('r', 'res', '[[: not found', 'cost', true)],
    labels: C,
    out: upTo(5),
  },
  {
    title: 'No source, no profile',
    caption:
      'dash has no source either; the POSIX spelling is a dot: . file. And no profile was read, so anything your ~/.profile sets up is missing too.',
    line: 21,
    left: [line('source …'), shell('sh')],
    mid: cronEnv('held', 'idle', 'cost'),
    right: [pl('r', 'res', 'no source', 'cost')],
    labels: C,
    out: upTo(6),
  },
  {
    title: 'A full path runs, half right',
    caption:
      'Calling deploy by its full path finds it, so it runs. But it still has no API_URL and deploys to an empty URL. A job that runs and does the wrong thing is worse than one that fails.',
    line: 24,
    left: [line('~/bin/deploy'), shell('sh')],
    mid: cronEnv('ok', 'cost'),
    right: [pl('r', 'res', 'deploy: []', 'cost', true)],
    labels: C,
    out: upTo(7),
  },
  {
    title: 'Say everything the job needs',
    caption:
      'The fix: full paths, and an env file the job loads itself (set -a exports what . reads). Now the cron line depends on nothing from your terminal.',
    line: 28,
    left: [line('. app.env; …'), shell('sh')],
    mid: [pl('m', 'path', 'full paths', 'ok'), pl('m', 'api', 'API_URL=https…', 'ok'), pl('m', 'sh', 'POSIX sh only', 'ok')],
    right: [pl('r', 'res', 'deploy: [http…]', 'ok')],
    labels: C,
    out: OUT,
  },
]
