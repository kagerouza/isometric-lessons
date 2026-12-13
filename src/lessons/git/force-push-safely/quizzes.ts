/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-git.mjs (real git, fresh repo, fixed
 * name and clock), three times with identical output. Answers are what the commands printed, lines joined with " · ";
 * the checker's `$ …` command echoes are left out.
 */
export const quizzes = [
  {
    code: `git init -q --bare ../origin
git init -q
git commit -qm "a" --allow-empty
git commit -qm "b" --allow-empty
git remote add origin ../origin
git push -q -u origin main
git clone -q ../origin ../ben
echo c > ../ben/c.txt
as Ben git -C ../ben add c.txt
as Ben git -C ../ben commit -qm "c"
as Ben git -C ../ben push -q
git commit -q --amend -m "b2" --allow-empty

# Team alias "pushf": a safe force-push.
git fetch -q && git push -q --force-with-lease
git log --format=%s origin/main`,
    answer: 'b2 · a',
  },
  {
    code: `git init -q --bare ../origin
git init -q
git commit -qm "a" --allow-empty
git commit -qm "b" --allow-empty
git remote add origin ../origin
git push -q -u origin main
git clone -q ../origin ../ben
echo c > ../ben/c.txt
as Ben git -C ../ben add c.txt
as Ben git -C ../ben commit -qm "c"
as Ben git -C ../ben push -q
git commit -q --amend -m "b2" --allow-empty
git push -q --force

# Ben pulls with rebase.
as Ben git -C ../ben pull -q --rebase
git -C ../ben log --format=%s`,
    answer: 'b2 · a',
  },
  {
    code: `git init -q --bare ../origin
git init -q
git commit -qm "a" --allow-empty
git commit -qm "b" --allow-empty
git remote add origin ../origin
git push -q -u origin main
git clone -q ../origin ../ben
echo c > ../ben/c.txt
as Ben git -C ../ben add c.txt
as Ben git -C ../ben commit -qm "c"
as Ben git -C ../ben push -q
git commit -q --amend -m "b2" --allow-empty
git push -q --force

# Ben pushes again, without a fetch.
as Ben git -C ../ben push -q`,
    answer:
      "To ../origin · ! [rejected]        main -> main (fetch first) · error: failed to push some refs to '../origin'",
  },
]
