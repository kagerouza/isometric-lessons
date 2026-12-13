/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-git.mjs (real git, fresh repo, fixed
 * name and clock), three times with identical output. Answers are what the commands printed, lines joined with " · ";
 * the checker's `$ …` command echoes are left out.
 */
export const quizzes = [
  {
    code: `git init -q
echo 'feature v1' > app.js
git add app.js
git commit -q -m "add feature"

# An amend by mistake overwrites the change.
echo 'oops' > app.js
git commit -q -a --amend --no-edit

# Assistant: "The original commit is gone for
# good. I'll rewrite the feature from scratch."
git cat-file -p HEAD@{1}:app.js`,
    answer: 'feature v1',
  },
  {
    code: `git init -q
echo 'v1' > app.js
git add app.js
git commit -q -m "v1"

echo 'staged' > app.js
git add app.js
echo 'staged, then edited' > app.js
git reset -q --hard

lost=$(git fsck --no-reflogs | grep blob)
git cat-file -p \${lost##* }`,
    answer: 'staged',
  },
  {
    code: `git init -q
echo 'v1' > app.js
git add app.js
git commit -q -m "v1"
git switch -q -c fix
echo 'v2' > app.js
git commit -q -am "fix the bug"
git switch -q main
git branch -q -D fix

git log -1 --format=%s HEAD@{1}`,
    answer: 'fix the bug',
  },
]
