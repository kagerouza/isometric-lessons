/**
 * Quiz code and answers: language-neutral. Each was run on real Linux with scripts/check-shell-lesson.mjs --linux
 * (bash on GitHub Actions Ubuntu, a fresh empty folder, /bin/sh is dash), three times with identical output. Answers
 * are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `# PR adds a cron job. It works in my terminal:
mkdir tools
printf '#!/bin/sh\\necho backup ok\\n' > tools/backup
chmod +x tools/backup
export PATH="$PWD/tools:$PATH"
backup
# crontab: */5 * * * * backup
env -i PATH=/usr/bin:/bin SHELL=/bin/sh \\
  sh -c 'backup' || echo "exit $?"`,
    answer: 'backup ok · sh: 1: backup: not found · exit 127',
  },
  {
    code: `env -i bash --noprofile --norc -c \\
  'echo "HOME=[$HOME] USER=[$USER] TERM=[$TERM]"'`,
    answer: 'HOME=[] USER=[] TERM=[dumb]',
  },
  {
    code: `# cron runs the line with /bin/sh.
env -i PATH=/usr/bin:/bin sh -c \\
  'echo start; a=(x y); echo "\${a[1]}"' ||
  echo "exit $?"`,
    answer: 'sh: 1: Syntax error: "(" unexpected · exit 2',
  },
]
