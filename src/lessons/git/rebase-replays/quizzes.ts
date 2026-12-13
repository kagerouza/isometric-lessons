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
echo a > f.txt
git add f.txt
git commit -q -m "A"
git switch -q -c topic
echo x > x.txt
git add x.txt
git commit -q -m "X"
git push -q origin main topic
# Ben pushes a fix to topic.
git clone -q -b topic ../origin ../ben
echo w > ../ben/w.txt
as Ben git -C ../ben add w.txt
as Ben git -C ../ben commit -q -m "W"
as Ben git -C ../ben push -q origin topic
# Suggested: "rebase on main and force-push".
git switch -q main
echo b >> f.txt
git commit -q -am "B"
git switch -q topic
git rebase -q main
git push -q -f origin topic
git fetch -q
git log --format=%s origin/topic`,
    answer: 'X · B · A',
  },
  {
    code: `git init -q
echo a > f.txt
git add f.txt
git commit -q -m "A"
git switch -q -c topic
for n in 1 2 3; do
  echo $n > t$n.txt
  git add t$n.txt
  git commit -q -m "t$n"
done
git log --format=%h main..topic > before.txt
# main has no new commits.
git rebase -q main
git log --format=%h main..topic > after.txt
comm -12 before.txt after.txt | wc -l`,
    answer: '3',
  },
  {
    code: `git init -q
echo a > f.txt
git add f.txt
git commit -q -m "A"
git switch -q -c topic
echo fix > fix.txt
git add fix.txt
git commit -q -m "fix"
echo feat > feat.txt
git add feat.txt
git commit -q -m "feature"
# The fix was also cherry-picked to main.
git switch -q main
git cherry-pick topic~1 > /dev/null
git switch -q topic
git rebase -q main
git log --format=%s main..topic`,
    answer: 'feature',
  },
]
