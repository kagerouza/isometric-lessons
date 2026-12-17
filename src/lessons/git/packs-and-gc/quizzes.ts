/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-git.mjs (real git, fresh repo, fixed
 * name and clock), three times with identical output (Git 2.56). Answers are what the commands printed, lines
 * joined with " · "; the checker's `$ …` command echoes are left out.
 */
export const quizzes = [
  {
    code: `git init -q
echo 'app' > app.js
seq 1 50000 > debug.log
git add .
git commit -q -m "start"
git gc -q
git count-objects -vH | grep size-pack

# PR: "Delete debug.log to shrink the repo."
git rm -q debug.log
git commit -q -m "remove debug.log"
git gc -q
git count-objects -vH | grep size-pack`,
    answer: 'size-pack: 106.41 KiB · size-pack: 106.65 KiB',
  },
  {
    code: `git init -q
echo 'draft 1' > notes.txt
git add notes.txt
echo 'draft 2' > notes.txt
git add notes.txt
echo 'final' > notes.txt
git add notes.txt
git commit -q -m "notes"
git gc -q
git count-objects -v | grep -E '^(count|in-pack)'`,
    answer: 'count: 0 · in-pack: 5',
  },
  {
    code: `git init -q
echo 'v1' > app.js
git add app.js
git commit -q -m "v1"
git gc -q
echo 'v2' > app.js
git commit -q -am "v2"
git count-objects -v | grep -E '^(count|in-pack)'`,
    answer: 'count: 3 · in-pack: 3',
  },
]
