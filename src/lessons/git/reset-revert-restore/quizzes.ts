/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-git.mjs (real git, fresh repo, fixed
 * names and clock), three times with identical output. Answers are what the commands printed, lines joined with
 * " · "; the checker's `$ …` command echoes are left out.
 */
export const quizzes = [
  {
    code: `git init -q --bare ../origin
git init -q
git remote add origin ../origin
echo v1 > a.txt
git add a.txt
git commit -q -m "v1"
git push -q origin main
# Two hours of work, not committed yet.
echo 'v1 + new parser' > a.txt
echo 'todo: tests' > notes.txt
# Suggested fix for "out of sync with origin":
git fetch -q
git reset -q --hard origin/main
cat a.txt
ls`,
    answer: 'v1 · a.txt · notes.txt',
  },
  {
    code: `git init -q
echo v1 > a.txt
git add a.txt
git commit -q -m "v1"
echo v2 > a.txt
git commit -q -am "v2"
echo v3 > a.txt
git commit -q -am "v3"
# No --soft, no --hard.
git reset -q HEAD~1
git log --oneline | wc -l
cat a.txt`,
    answer: '2 · v3',
  },
  {
    code: `git init -q
echo v1 > a.txt
git add a.txt
git commit -q -m "v1"
echo 'v1 + an hour of edits' > a.txt
# "Just discard the line-ending noise."
git checkout -- a.txt
cat a.txt
git stash list | wc -l`,
    answer: 'v1 · 0',
  },
]
