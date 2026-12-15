/**
 * Quiz code and answers: language-neutral. Each was run on real Linux with scripts/check-shell-lesson.mjs --linux
 * (bash on GitHub Actions Ubuntu, a fresh empty folder), three times with identical output. Answers are the printed
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `# PR: "Disk full: cron deletes app.log nightly."
# The app is still running and writing to it:
sleep 30 3>>app.log &
pid=$!
until [ -e /proc/$pid/fd/3 ]; do sleep 0.05; done
head -c 500000 /dev/zero >> app.log
rm app.log
stat -L -c '%s bytes still used' /proc/$pid/fd/3
kill $pid`,
    answer: '500000 bytes still used',
  },
  {
    code: `touch 1 2 3 4
( ulimit -n 6; paste 1 2 3 && echo 3 ok )
( ulimit -n 6; paste 1 2 3 4 && echo 4 ok )`,
    answer: '3 ok · paste: Too many open files',
  },
  {
    code: `truncate -s 1G big.img
stat -c '%s bytes' big.img
du -k big.img | cut -f1`,
    answer: '1073741824 bytes · 0',
  },
]
