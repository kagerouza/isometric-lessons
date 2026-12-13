/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-git.mjs (real git, fresh repo, fixed
 * name and clock), three times with identical output. Answers are what the commands printed, lines joined with " · ";
 * the checker's `$ …` command echoes are left out.
 */
export const quizzes = [
  {
    code: `git init -q
printf 'a = 1\\nb = 2\\n' > a.cfg
printf 'c = 3\\nd = 4\\n' > b.cfg
printf 'cap = 100\\n' > fee.cfg
git add .
git commit -qm "base"

# PR: "Reindent configs. No behaviour change."
printf '  a = 1\\n  b = 2\\n' > a.cfg
printf '  c = 3\\n  d = 4\\n' > b.cfg
printf '  cap = 1000\\n' > fee.cfg
git diff -w --stat`,
    answer: 'fee.cfg | 2 +- · 1 file changed, 1 insertion(+), 1 deletion(-)',
  },
  {
    code: `git init -q
printf 'cap = 100\\n' > fee.cfg
git add fee.cfg
git commit -qm "cap"
printf '  cap = 100\\n' > fee.cfg
as Ben git commit -qam "reindent"

# Who wrote the cap line?
git blame --porcelain fee.cfg | grep '^author '
git blame -w --porcelain fee.cfg | grep '^author '`,
    answer: 'author Ben · author Ana',
  },
  {
    code: `git init -q
printf 'rate = 2\\ncap = 100\\n' > fee.cfg
git add fee.cfg
git commit -qm "add cap"
printf 'rate = 3\\ncap = 100\\n' > fee.cfg
git commit -qam "raise rate"
printf 'rate = 3\\ncap = 500\\n' > fee.cfg
git commit -qam "raise cap"

# Only the commits that touched line 2.
git log -L2,2:fee.cfg --format=%s -s`,
    answer: 'raise cap · add cap',
  },
]
