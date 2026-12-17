import { lazy } from 'react'
import type { LessonMeta, Track } from '../registry'

/*
 * Shell course (the shell and your machine). Lesson folders live in src/lessons/shell/<slug>/. A lesson is built once
 * its line in `built` is uncommented. Samples are bash scripts; the output a lesson shows comes from real Ubuntu
 * (scripts/check-shell-lesson.mjs --linux, a GitHub Actions run), because Git Bash on Windows differs for chmod,
 * symlinks, signals and line endings.
 */

export const shellTracks: Track[] = [
  {
    id: 'shell-line',
    course: 'shell',
    title: 'What the shell does to your line',
    blurb: 'Quoting and expansion, variables and the environment, which program PATH finds, streams and exit codes.',
    az: {
      title: 'Shell sətrinə nə edir',
      blurb: 'Quoting və expansion, dəyişənlər və environment, PATH-in hansı proqramı tapdığı, stream-lər və exit code-lar.',
    },
  },
  {
    id: 'shell-proc',
    course: 'shell',
    title: 'Processes',
    blurb: 'Parents and children, signals and cleanup, a port held by an orphan, many files at once, and the bare environment of cron and CI.',
    az: {
      title: 'Process-lər',
      blurb: 'Parent və child-lar, signal-lar və təmizlik, orphan-ın tutduğu port, bir anda çoxlu fayl və cron ilə CI-ın çılpaq environment-i.',
    },
  },
  {
    id: 'shell-files',
    course: 'shell',
    title: 'Files and the machine',
    blurb: 'Permissions, links, line endings, a disk that stays full, and reading a pasted command before you run it.',
    az: {
      title: 'Fayllar və maşın',
      blurb: 'İcazələr, link-lər, sətir sonları, dolu qalan disk və yapışdırılmış əmri işə salmazdan əvvəl oxumaq.',
    },
  },
]

type Plan = Omit<LessonMeta, 'Component'>
const plan: Plan[] = [
  // What the shell does to your line
  {
    slug: 'quoting-and-expansion',
    title: 'Quoting and expansion',
    summary: 'Bash splits unquoted variables into words and expands globs before the command runs. An empty variable can turn rm -rf $DIR/ into rm -rf /.',
    track: 'shell-line',
    topic: 'Expansion',
    minutes: 10,
    tone: 'stack',
    scene: [[0.5, 0.9, 0, 0.12, 0.6, 0.6, 'macro'], [0.62, 0.9, 0, 2.2, 0.6, 0.35], [2.82, 0.9, 0, 0.12, 0.6, 0.6, 'macro'], [0.6, 2.1, 0, 0.6, 0.6, 0.35, 'webapi'], [1.4, 2.1, 0, 0.6, 0.6, 0.35, 'webapi'], [2.2, 2.1, 0, 0.6, 0.6, 0.35, 'webapi']],
    az: {
      title: 'Quoting və expansion',
      summary: 'Bash dırnaqsız dəyişənləri sözlərə bölür və glob-ları əmr işləməzdən əvvəl açır. Boş dəyişən rm -rf $DIR/-i rm -rf /-ə çevirə bilər.',
      topic: 'Expansion',
    },
  },
  {
    slug: 'variables-and-environment',
    title: 'Variables and the environment',
    summary: 'Only exported variables reach a child process, and it gets a copy. A cd or export inside a script never comes back to your shell.',
    track: 'shell-line',
    topic: 'Environment',
    minutes: 9,
    tone: 'macro',
    scene: [[0.4, 0.8, 0, 1.2, 1.2, 1], [0.75, 1.15, 1, 0.5, 0.5, 0.35, 'stack'], [1.6, 1.3, 0, 1.35, 0.2, 0.1, 'neutral'], [2.75, 1.5, 0, 0.2, 0.5, 0.1, 'neutral'], [2.4, 2, 0, 1, 1, 0.6], [2.65, 2.25, 0.6, 0.5, 0.5, 0.35, 'stack']],
    az: {
      title: 'Dəyişənlər və environment',
      summary: 'Child process-ə yalnız export olunmuş dəyişənlər çatır, o da surətini alır. Script-in içindəki cd və ya export heç vaxt sənin shell-inə qayıtmır.',
      topic: 'Environment',
    },
  },
  {
    slug: 'path-lookup',
    title: 'PATH and which command runs',
    summary: 'Aliases, functions and builtins come before PATH, and PATH is searched left to right. A stray node earlier in PATH wins.',
    track: 'shell-line',
    topic: 'PATH',
    minutes: 9,
    tone: 'micro',
    scene: [[0.3, 1.2, 0, 3, 0.2, 0.1], [0.4, 1.6, 0, 0.8, 0.8, 0.15, 'neutral'], [1.4, 1.6, 0, 0.8, 0.8, 0.15, 'neutral'], [2.4, 1.6, 0, 0.8, 0.8, 0.15, 'neutral'], [1.55, 1.75, 0.15, 0.5, 0.5, 0.6, 'webapi'], [2.55, 1.75, 0.15, 0.5, 0.5, 0.6, null, 'ghost']],
    az: {
      title: 'PATH və hansı əmr işləyir',
      summary: 'Alias-lar, funksiyalar və builtin-lər PATH-dən əvvəl gəlir, PATH isə soldan sağa axtarılır. PATH-də daha əvvəl duran təsadüfi node qalib gəlir.',
      topic: 'PATH',
    },
  },
  {
    slug: 'streams-and-redirection',
    title: 'Streams and redirection',
    summary: 'stdout and stderr are two separate pipes. Redirections are applied left to right, so 2>&1 > file and > file 2>&1 do different things.',
    track: 'shell-line',
    topic: 'Streams',
    minutes: 10,
    tone: 'webapi',
    scene: [[0.5, 1.4, 0, 1, 1, 1, 'neutral'], [1.5, 1.5, 0.6, 1.3, 0.2, 0.15, 'macro'], [1.5, 2.1, 0.15, 1.3, 0.2, 0.15], [2.8, 1.2, 0, 0.9, 0.6, 0.9, 'neutral'], [2.8, 1.9, 0, 0.9, 0.6, 0.5, 'neutral']],
    az: {
      title: 'Stream-lər və yönləndirmə',
      summary: 'stdout və stderr iki ayrı boru-dur. Yönləndirmələr soldan sağa tətbiq olunur, ona görə 2>&1 > file və > file 2>&1 fərqli işlər görür.',
      topic: 'Stream-lər',
    },
  },
  {
    slug: 'exit-codes',
    title: 'Exit codes',
    summary: 'Every command returns a number, and && and || branch on it. set -e skips more cases than you think, and a pipe reports only its last command.',
    track: 'shell-line',
    topic: 'Exit codes',
    minutes: 10,
    tone: 'neutral',
    scene: [[0.5, 1, 0, 1, 1.5, 0.8], [1.5, 1.1, 0, 1.2, 0.2, 0.1], [1.5, 2.2, 0, 1.2, 0.2, 0.1], [2.7, 0.8, 0, 0.8, 0.8, 0.6, 'micro'], [2.7, 2, 0, 0.8, 0.8, 0.6, null, 'ghost']],
    az: {
      title: 'Exit code-lar',
      summary: 'Hər əmr bir rəqəm qaytarır, && və || ona görə budaqlanır. set -e düşündüyündən çox halı buraxır, pipe isə yalnız sonuncu əmrinin nəticəsini bildirir.',
      topic: 'Exit code-lar',
    },
  },
  // Processes
  {
    slug: 'processes-and-children',
    title: 'Processes and children',
    summary: 'Each command in a pipeline is its own process, running at the same time. Subshells, & and wait decide who waits for whom.',
    track: 'shell-proc',
    topic: 'Processes',
    minutes: 10,
    tone: 'stack',
    scene: [[1.5, 0.6, 0, 1, 1, 0.9], [1.9, 1.6, 0, 0.2, 0.5, 0.1, 'neutral'], [0.8, 2.1, 0, 2.4, 0.2, 0.1, 'neutral'], [0.6, 2.3, 0, 0.8, 0.8, 0.5, 'macro'], [1.6, 2.3, 0, 0.8, 0.8, 0.6, 'macro'], [2.6, 2.3, 0, 0.8, 0.8, 0.6, 'macro']],
    az: {
      title: 'Process-lər və child-lar',
      summary: 'Pipeline-dakı hər əmr ayrıca process-dir və eyni vaxtda işləyir. Subshell-lər, & və wait kimin kimi gözlədiyini həll edir.',
      topic: 'Process-lər',
    },
  },
  {
    slug: 'signals',
    title: 'Signals and cleanup',
    summary: 'kill sends SIGTERM, which a trap can catch to clean up. kill -9 can’t be caught, so cleanup never runs. The exit code becomes 128 + the signal.',
    track: 'shell-proc',
    topic: 'Signals',
    minutes: 10,
    tone: 'webapi',
    scene: [[0.8, 1.75, 0.3, 0.6, 0.5, 0.4], [1.9, 1.3, 0, 0.15, 1.4, 0.8, 'micro'], [2.2, 1.4, 0, 1.2, 1.2, 1, 'neutral']],
    az: {
      title: 'Signal-lar və təmizlik',
      summary: 'kill SIGTERM göndərir, trap onu tutub təmizlik edə bilər. kill -9 tutula bilməz, ona görə təmizlik heç vaxt işləmir. Exit code 128 + signal olur.',
      topic: 'Signal-lar',
    },
  },
  {
    slug: 'orphans-and-ports',
    title: 'Orphans and ports',
    summary: 'Killing a parent doesn’t kill its children. The orphan keeps the port, and the next start fails with address already in use.',
    track: 'shell-proc',
    topic: 'Ports',
    minutes: 10,
    tone: 'macro',
    scene: [[0.6, 0.8, 0, 0.9, 0.9, 0.9, null, 'ghost'], [1, 1.7, 0.1, 0.2, 0.4, 0.1, null, 'ghost'], [1.8, 1.8, 0, 0.8, 0.8, 0.7], [2.6, 2.05, 0.2, 0.4, 0.3, 0.12, 'neutral'], [3, 1.8, 0, 0.8, 0.8, 0.5, 'stack']],
    az: {
      title: 'Orphan-lar və port-lar',
      summary: 'Parent-i öldürmək child-larını öldürmür. Orphan port-u saxlayır, növbəti başlatma isə address already in use ilə fail olur.',
      topic: 'Port-lar',
    },
  },
  {
    slug: 'xargs-and-many-files',
    title: 'xargs and many files',
    summary: 'xargs splits its input on spaces, so a file name with a space becomes two. -print0 and -0 fix it, and -P runs jobs in parallel.',
    track: 'shell-proc',
    topic: 'xargs',
    minutes: 9,
    tone: 'micro',
    scene: [[0.5, 1, 0, 1, 0.5, 0.2], [0.5, 1.7, 0, 1, 0.5, 0.2], [0.5, 2.4, 0, 0.45, 0.5, 0.2, 'webapi'], [1.05, 2.4, 0, 0.45, 0.5, 0.2, 'webapi'], [2.3, 1.4, 0, 1.2, 1.2, 0.8, 'neutral']],
    az: {
      title: 'xargs və çoxlu fayl',
      summary: 'xargs input-u boşluqlara görə bölür, ona görə boşluqlu fayl adı iki olur. -print0 və -0 bunu düzəldir, -P isə işləri paralel işlədir.',
      topic: 'xargs',
    },
  },
  {
    slug: 'minimal-environment',
    title: 'A minimal environment',
    summary: 'cron, CI and systemd start your script with almost no environment: a short PATH, no profile, a different HOME. What worked in your terminal fails there.',
    track: 'shell-proc',
    topic: 'Environment',
    minutes: 9,
    tone: 'neutral',
    scene: [[0.8, 0.8, 0, 2.4, 2.4, 0.12], [0.9, 0.9, 0.12, 0.5, 0.5, 0.5, null, 'ghost'], [2.6, 0.9, 0.12, 0.5, 0.5, 0.5, null, 'ghost'], [0.9, 2.6, 0.12, 0.5, 0.5, 0.5, null, 'ghost'], [1.6, 1.6, 0.12, 0.8, 0.8, 0.8, 'stack'], [2.5, 2.5, 0.12, 0.6, 0.6, 0.15, 'macro']],
    az: {
      title: 'Minimal environment',
      summary: 'cron, CI və systemd script-ini demək olar ki, environment-siz başladır: qısa PATH, profile yox, başqa HOME. Terminalında işləyən şey orada fail olur.',
      topic: 'Environment',
    },
  },
  // Files and the machine
  {
    slug: 'permissions',
    title: 'Permissions',
    summary: 'Read, write and execute for owner, group and others, set at creation by the umask. A script without +x gets permission denied, and 777 opens it to everyone.',
    track: 'shell-files',
    topic: 'Permissions',
    minutes: 10,
    tone: 'webapi',
    scene: [[0.7, 1.5, 0, 0.8, 0.8, 1.2], [1.6, 1.5, 0, 0.8, 0.8, 0.8, 'macro'], [2.5, 1.5, 0, 0.8, 0.8, 0.4, 'neutral'], [2.5, 1.5, 0.4, 0.8, 0.8, 0.4, 'neutral', 'ghost']],
    az: {
      title: 'İcazələr',
      summary: 'Owner, group və others üçün oxuma, yazma və icra, yaradılanda umask ilə təyin olunur. +x olmayan script permission denied alır, 777 isə onu hamıya açır.',
      topic: 'İcazələr',
    },
  },
  {
    slug: 'links',
    title: 'Symlinks and hard links',
    summary: 'A symlink stores a path, a hard link is a second name for the same file. Deploys switch a current symlink in one atomic step.',
    track: 'shell-files',
    topic: 'Links',
    minutes: 10,
    tone: 'macro',
    scene: [[2.5, 0.6, 0, 0.9, 0.9, 0.8, 'stack', 'ghost'], [0.8, 2.2, 0, 0.8, 0.8, 0.6], [1.6, 2.5, 0.25, 0.9, 0.2, 0.12, 'neutral'], [2.5, 2.2, 0, 0.9, 0.9, 0.8, 'stack']],
    az: {
      title: 'Symlink-lər və hard link-lər',
      summary: 'Symlink path saxlayır, hard link isə eyni fayla ikinci addır. Deploy-lar current symlink-ini bir atomic addımda dəyişir.',
      topic: 'Link-lər',
    },
  },
  {
    slug: 'line-endings',
    title: 'Line endings and encodings',
    summary: 'A script saved with Windows line endings fails on Linux with $\'\\r\': command not found. A BOM before #! breaks it too.',
    track: 'shell-files',
    topic: 'Encodings',
    minutes: 9,
    tone: 'stack',
    scene: [[0.6, 1, 0, 2.4, 0.45, 0.2], [3.05, 1.08, 0, 0.3, 0.3, 0.3, 'webapi'], [0.6, 1.6, 0, 2.4, 0.45, 0.2], [3.05, 1.68, 0, 0.3, 0.3, 0.3, 'webapi'], [0.6, 2.2, 0, 2.4, 0.45, 0.2], [3.05, 2.28, 0, 0.3, 0.3, 0.3, 'webapi']],
    az: {
      title: 'Sətir sonları və encoding-lər',
      summary: 'Windows sətir sonları ilə saxlanmış script Linux-da $\'\\r\': command not found ilə fail olur. #!-dən əvvəlki BOM da onu sındırır.',
      topic: 'Encoding-lər',
    },
  },
  {
    slug: 'disk-and-file-handles',
    title: 'Disk space and file handles',
    summary: 'Deleting a log a process still has open frees nothing until it closes it. du and df disagree, and the open-files limit is the next wall.',
    track: 'shell-files',
    topic: 'Resources',
    minutes: 10,
    tone: 'micro',
    scene: [[0.5, 1.4, 0, 1, 1, 1], [2.3, 1.2, 0, 1.4, 1.4, 0.12, 'neutral'], [1.5, 1.8, 0.3, 1, 0.2, 0.12], [2.5, 1.4, 0.12, 1, 1, 0.9, 'webapi', 'ghost']],
    az: {
      title: 'Disk yeri və file handle-lar',
      summary: 'Process-in hələ açıq saxladığı log-u silmək, o bağlayana qədər heç nə azad etmir. du və df razılaşmır, açıq fayl limiti isə növbəti divardır.',
      topic: 'Resurslar',
    },
  },
  {
    slug: 'reviewing-pasted-commands',
    title: 'Reviewing a pasted command',
    summary: 'curl | sh, a sudo you don’t need, eval on input and a line appended to ~/.bashrc: what each one does, and the evidence that decides it.',
    track: 'shell-files',
    topic: 'Review',
    minutes: 10,
    tone: 'neutral',
    scene: [[0.4, 1.4, 0, 0.9, 0.9, 0.7, 'webapi'], [1.3, 1.75, 0.25, 1.4, 0.2, 0.15], [2.7, 1.4, 0, 0.9, 0.9, 1], [2.9, 1.6, 1, 0.5, 0.5, 0.3, 'stack']],
    az: {
      title: 'Yapışdırılmış əmrin review-u',
      summary: 'curl | sh, lazım olmayan sudo, input üzərində eval və ~/.bashrc-yə əlavə olunan sətir: hər biri nə edir və qərarı verən sübut.',
      topic: 'Review',
    },
  },
]

const built: Partial<Record<string, LessonMeta['Component']>> = {
  'quoting-and-expansion': lazy(() => import('./quoting-and-expansion')),
  'variables-and-environment': lazy(() => import('./variables-and-environment')),
  'path-lookup': lazy(() => import('./path-lookup')),
  'streams-and-redirection': lazy(() => import('./streams-and-redirection')),
  'exit-codes': lazy(() => import('./exit-codes')),
  'processes-and-children': lazy(() => import('./processes-and-children')),
  signals: lazy(() => import('./signals')),
  'orphans-and-ports': lazy(() => import('./orphans-and-ports')),
  'xargs-and-many-files': lazy(() => import('./xargs-and-many-files')),
  'minimal-environment': lazy(() => import('./minimal-environment')),
  permissions: lazy(() => import('./permissions')),
  links: lazy(() => import('./links')),
  'line-endings': lazy(() => import('./line-endings')),
  'disk-and-file-handles': lazy(() => import('./disk-and-file-handles')),
  'reviewing-pasted-commands': lazy(() => import('./reviewing-pasted-commands')),
}

export const shellLessons: LessonMeta[] = plan.map((l) => ({ ...l, Component: built[l.slug] }))
