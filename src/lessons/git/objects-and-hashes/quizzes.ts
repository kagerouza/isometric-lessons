/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-git.mjs (real git, fresh repo, fixed
 * name and clock), three times with identical output. Answers are what the commands printed, lines joined with " · ";
 * the checker's `$ …` command echoes are left out.
 */
export const quizzes = [
  {
    code: `git init -q
# PR note: "Copies the logo into each app.
# Costs 3x the space in the repo."
echo 'PNG...logo bytes' > logo.png
mkdir web app docs
cp logo.png web/
cp logo.png app/
cp logo.png docs/
git add .
find .git/objects -type f | wc -l`,
    answer: "1",
  },
  {
    code: `git init -q
# Both files read "hello" in an editor.
printf 'hello\\n' > unix.txt
printf 'hello\\r\\n' > windows.txt
git hash-object unix.txt windows.txt | uniq | wc -l`,
    answer: "2",
  },
  {
    code: `git init -q
echo 'v1' > notes.txt
git add notes.txt
echo 'v2' > notes.txt
git add notes.txt
echo 'v3' > notes.txt
git add notes.txt
# Nothing was ever committed.
find .git/objects -type f | wc -l`,
    answer: "3",
  },
]
