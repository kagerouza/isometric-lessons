/**
 * Quiz code and answers: language-neutral. Each was run on real Linux with scripts/check-shell-lesson.mjs --linux
 * (bash on GitHub Actions Ubuntu, a fresh empty folder), three times with identical output. Answers are the printed
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `# PR: "Log everything from the backup."
backup() {
  echo "copied 3 files"
  echo "disk full" >&2
}
backup 2>&1 > backup.log
echo "--- backup.log:"
cat backup.log`,
    answer: 'disk full · --- backup.log: · copied 3 files',
  },
  {
    code: `printf 'b\\na\\nc\\n' > list.txt
sort list.txt > list.txt
wc -l < list.txt`,
    answer: '0',
  },
  {
    code: `echo a > log.txt
echo b > log.txt
echo c >> log.txt
cat log.txt`,
    answer: 'b · c',
  },
]
