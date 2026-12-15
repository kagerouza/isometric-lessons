/**
 * Quiz code and answers: language-neutral. Each was run on real Linux with scripts/check-shell-lesson.mjs --linux
 * (bash on GitHub Actions Ubuntu, a fresh empty folder), three times with identical output. Answers are the printed
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `# PR: "Switch current to the new release."
mkdir -p releases/41 releases/42
echo v41 > releases/41/app
echo v42 > releases/42/app
ln -s releases/41 current
ln -sf releases/42 current
cat current/app`,
    answer: 'v41',
  },
  {
    code: `echo a > conf
ln conf backup
# sed -i writes a new file, then renames it.
sed -i 's/a/b/' conf
cat conf backup`,
    answer: 'b · a',
  },
  {
    code: `mkdir logs
echo hi > app.log
ln -s app.log logs/latest
cat logs/latest`,
    answer: 'cat: logs/latest: No such file or directory',
  },
]
