/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-git.mjs (real git, fresh repo, fixed
 * name and clock), three times with identical output. Answers are what the commands printed, lines joined with " · ";
 * the checker's `$ …` command echoes are left out.
 */
export const quizzes = [
  {
    code: `git init -q
echo 'app' > app.js
echo 'KEY=sk_live_42' > .env
git add .
git commit -q -m "start"

# PR: "Ignore .env so it is no longer tracked."
echo '.env' > .gitignore
git add .gitignore
git commit -q -m "ignore .env"

echo 'KEY=sk_live_43' > .env
git status -s
git ls-files`,
    answer: 'M .env · .env · .gitignore · app.js',
  },
  {
    code: `git init -q
seq 1 10 > n.txt
git add n.txt
git commit -q -m "start"
sed -i 's/^1$/one/; s/^10$/ten/' n.txt

# Stage the first hunk, skip the second.
printf 'y\\nn\\n' | git add -p > /dev/null
git diff --staged -U0 | grep '^[-+][^-+]'
git status -s`,
    answer: '-1 · +one · MM n.txt',
  },
  {
    code: `git init -q
echo 'v1' > app.js
git add app.js
git commit -q -m "start"

echo 'v2' > app.js
echo 'test' > app.test.js
git commit -q -am "app v2 with tests"
git status -s`,
    answer: '?? app.test.js',
  },
]
