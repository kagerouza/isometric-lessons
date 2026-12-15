/**
 * Quiz code and answers: language-neutral. Each was run on real Linux with scripts/check-shell-lesson.mjs --linux
 * (bash on GitHub Actions Ubuntu, a fresh empty folder), three times with identical output. Answers are the printed
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `# PR: "Add start.sh (written on Windows)."
printf '#!/bin/sh\\r\\necho starting\\r\\n' > start.sh
chmod +x start.sh
./start.sh`,
    answer: 'script.sh: ./start.sh: /bin/sh^M: bad interpreter: No such file or directory',
  },
  {
    code: `printf 'name=web\\r\\n' > env.sh
source ./env.sh
[ "$name" = web ] && echo match || echo no match
echo "\${#name} characters"`,
    answer: 'no match · 4 characters',
  },
  {
    code: `printf 'hello\\n' > unix.txt
printf 'hello\\r\\n' > win.txt
wc -c < unix.txt
wc -c < win.txt
cmp -s unix.txt win.txt && echo same || echo different`,
    answer: '6 · 7 · different',
  },
]
