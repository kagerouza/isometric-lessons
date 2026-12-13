/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-git.mjs (real git, fresh repo, fixed
 * name and clock), three times with identical output. Answers are what the commands printed, lines joined with " · ";
 * the checker's `$ …` command echoes are left out.
 */
export const quizzes = [
  {
    code: `git init -q
echo 'KEY=sk_live_42' > app.env
git add app.env
git commit -qm "config"

# PR: "Stop leaking the key: ignore app.env."
echo 'app.env' > .gitignore
git add .gitignore
git commit -qm "ignore app.env"

# Later someone edits the key locally.
echo 'KEY=sk_live_43' > app.env
git status --short`,
    answer: 'M app.env',
  },
  {
    code: `git init -q
echo 'KEY=sk_live_42' > app.env
git add app.env
git commit -qm "config"

# Untrack the file, keep it on disk.
git rm -q --cached app.env
git commit -qm "untrack app.env"
git ls-files | wc -l
git show HEAD~1:app.env`,
    answer: '0 · KEY=sk_live_42',
  },
  {
    code: `git init -q --bare ../origin
git init -q
git remote add origin ../origin
git commit -qm "base" --allow-empty
echo 'KEY=sk_live_42' > app.env
git add app.env
git commit -qm "config"

# Caught before pushing: undo, then push.
git reset -q --hard HEAD~1
git push -q -u origin main
git -C ../origin log --all --format=%s
git show HEAD@{1}:app.env`,
    answer: 'base · KEY=sk_live_42',
  },
]
