/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-git.mjs (real git, fresh repo, fixed
 * names and clock), three times with identical output. Answers are what the commands printed, lines joined with
 * " · "; the checker's `$ …` command echoes are left out.
 */
export const quizzes = [
  {
    code: `git init -q
printf 'a\\nb\\nc\\n' > f.txt
git add f.txt
git commit -q -m "base"
git branch release
sed -i 's/^b$/b-fix/' f.txt
git commit -q -am "fix b"
git switch -q release
git cherry-pick main > /dev/null
# PR: "The fix broke release. Reverting it here;
# merging release into main removes it there too."
git revert --no-edit HEAD > /dev/null
git switch -q main
git merge -q release
cat f.txt`,
    answer: 'a · b-fix · c',
  },
  {
    code: `git init -q
printf 'a\\nb\\nc\\n' > f.txt
git add f.txt
git commit -q -m "base"
git branch release
sed -i 's/^b$/b-fix/' f.txt
git commit -q -am "fix b"
git switch -q release
git cherry-pick main > /dev/null
echo 'notes' > notes.txt
git add notes.txt
git commit -q -m "release notes"
# Which release commits are missing from main?
git cherry main release | cut -c1-1`,
    answer: '- · +',
  },
  {
    code: `git init -q
printf 'a\\nb\\nc\\n' > f.txt
git add f.txt
git commit -q -m "base"
git branch release
sed -i 's/^b$/b-fix/' f.txt
git commit -q -am "fix b"
# release has two extra lines at the top.
git switch -q release
printf 'x\\ny\\n' | cat - f.txt > t && mv t f.txt
git commit -q -am "header"
git cherry-pick main > /dev/null
git show main | git patch-id | cut -c1-7 > ids
git show release | git patch-id | cut -c1-7 >> ids
uniq ids | wc -l`,
    answer: '2',
  },
]
