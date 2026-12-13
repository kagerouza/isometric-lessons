/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-git.mjs (real git, fresh repo, fixed
 * name and clock), three times with identical output. Answers are what the commands printed, lines joined with " · ";
 * the checker's `$ …` command echoes are left out.
 */
export const quizzes = [
  {
    code: `git init -q
echo 'app' > app.js
echo 'docs' > README.md
echo 'v1' > config.json
git add .
git commit -q -m "start"
# PR note: "Squash these. Each commit stores a
# full copy of all three files: 12 copies."
echo 'v2' > config.json
git commit -q -am "v2"
echo 'v3' > config.json
git commit -q -am "v3"
echo 'v4' > config.json
git commit -q -am "v4"
git count-objects -v | head -1`,
    answer: 'count: 14',
  },
  {
    code: `git init -q
echo 'hello' > a.txt
git add a.txt
git commit -q -m "first"
git commit -q --allow-empty -m "trigger CI"
git log --format='%h tree %t  %s'`,
    answer: '235c428 tree 2e81171  trigger CI · c3cbef2 tree 2e81171  first',
  },
  {
    code: `git init -q
printf 'one\\ntwo\\nthree\\n' > old.txt
git add old.txt
git commit -q -m "add"
git mv old.txt new.txt
printf 'uno\\ndos\\ntres\\n' > new.txt
git commit -q -am "rename and translate"
git show --format= --stat HEAD`,
    answer: 'new.txt | 3 +++ · old.txt | 3 --- · 2 files changed, 3 insertions(+), 3 deletions(-)',
  },
]
