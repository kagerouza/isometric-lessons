/**
 * Quiz code and answers: language-neutral. Each was run on real Linux with scripts/check-shell-lesson.mjs --linux
 * (bash on GitHub Actions Ubuntu as an ordinary user, a fresh empty folder), three times with identical output.
 * Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `# PR: "CI failed with permission denied.
# This fixes it."
mkdir app
printf '#!/bin/bash\\necho ok\\n' > app/run.sh
echo sk_live_42 > app/.env
chmod -R 777 app
stat -c '%A %n' app/run.sh app/.env`,
    answer: '-rwxrwxrwx app/run.sh · -rwxrwxrwx app/.env',
  },
  {
    code: `umask 027
touch report.txt
mkdir shared
stat -c '%A %n' report.txt shared`,
    answer: '-rw-r----- report.txt · drwxr-x--- shared',
  },
  {
    code: `mkdir box
echo hi > box/note.txt
# Read for the folder, but no x.
chmod 644 box
ls box
cat box/note.txt`,
    answer: 'note.txt · cat: box/note.txt: Permission denied',
  },
]
