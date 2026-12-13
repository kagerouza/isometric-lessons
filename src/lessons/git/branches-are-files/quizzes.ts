/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-git.mjs (real git, fresh repo, fixed
 * name and clock), three times with identical output. Answers are what the commands printed, lines joined with " · ";
 * the checker's `$ …` command echoes are left out.
 */
export const quizzes = [
  {
    code: `git init -q
echo 'v1' > app.txt
git add app.txt
git commit -q -m "v1"
git tag v1
echo 'v2' > app.txt
git commit -q -am "v2"

# From the PR: "patch the v1 release".
git switch -q --detach v1
echo 'v1.1' > app.txt
git commit -q -am "hotfix"
git switch -q main
git branch release v1
git log --oneline release`,
    answer: '9acfbb6 v1',
  },
  {
    code: `git init -q
echo 'a' > a.txt
git add a.txt
git commit -q -m "a"
git switch -q -c fix
echo 'b' > b.txt
git add b.txt
git commit -q -m "b"
id=$(git rev-parse fix)
git switch -q main
git branch -D fix
git cat-file -t $id`,
    answer: 'Deleted branch fix (was 965a4db). · commit',
  },
  {
    code: `git init -q
echo 'a' > a.txt
git add a.txt
git commit -q -m "a"
git branch feature/login
ls .git/refs/heads
git branch feature`,
    answer:
      "feature · main · fatal: cannot lock ref 'refs/heads/feature': 'refs/heads/feature/login' exists; cannot create 'refs/heads/feature'",
  },
]
