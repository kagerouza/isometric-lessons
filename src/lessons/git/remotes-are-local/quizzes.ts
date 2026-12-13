/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-git.mjs (real git, fresh repo, fixed
 * name and clock), three times with identical output. Answers are what the commands printed, lines joined with " · ";
 * the checker's `$ …` command echoes are left out.
 */
export const quizzes = [
  {
    code: `git init -q --bare ../origin
git init -q
git commit -q --allow-empty -m "a"
git remote add origin ../origin
git push -q -u origin main
git clone -q ../origin ../ben
as Ben git -C ../ben commit -qm "fix" --allow-empty
as Ben git -C ../ben push -q

# deploy.sh: "only deploy if main is current"
git status -sb | grep -q behind || echo "deploying"`,
    answer: 'deploying',
  },
  {
    code: `git init -q --bare ../origin
git init -q
git commit -q --allow-empty -m "a"
git remote add origin ../origin
git push -q -u origin main
git clone -q ../origin ../ben
as Ben git -C ../ben commit -q --allow-empty -m "b"
as Ben git -C ../ben push -q

git fetch -q
git log --format=%s -1 main
git log --format=%s -1 origin/main`,
    answer: 'a · b',
  },
  {
    code: `git init -q --bare ../origin
git init -q
git commit -q --allow-empty -m "a"
git remote add origin ../origin
git push -q -u origin main
git push -q origin main:feature
git clone -q ../origin ../ben

# Ben deletes the feature branch on origin.
as Ben git -C ../ben push -q origin --delete feature

git fetch -q
git branch -r
git fetch -q --prune
git branch -r`,
    answer: 'origin/feature · origin/main · origin/main',
  },
]
