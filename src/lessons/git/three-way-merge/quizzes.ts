/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-git.mjs (real git, fresh repo, fixed
 * names and clock), three times with identical output. Answers are what the commands printed, lines joined with
 * " · "; the checker's `$ …` command echoes are left out.
 */
export const quizzes = [
  {
    code: `git init -q
printf 'greet() { echo hi; }\\n' > lib.sh
printf '. ./lib.sh\\n' > main.sh
git add .
git commit -q -m "base"
git switch -q -c ben
sed -i 's/greet/hello/' lib.sh
as Ben git commit -q -am "rename greet to hello"
git switch -q main
echo 'greet' >> main.sh
git commit -q -am "call greet"
# Merged with no conflicts. CI ran on each branch.
git merge -q ben
bash main.sh`,
    answer: 'main.sh: line 2: greet: command not found',
  },
  {
    code: `git init -q
echo 'v1' > a.txt
git add a.txt
git commit -q -m "v1"
git switch -q -c topic
echo 'v2' > a.txt
git commit -q -am "v2"
git switch -q main
git merge -q topic
git cat-file -p HEAD | grep -c parent`,
    answer: '1',
  },
  {
    code: `git init -q
printf 'port=80\\nhost=a\\n' > a.cfg
git add a.cfg
git commit -q -m "base"
git switch -q -c ben
sed -i 's/host=a/host=b/' a.cfg
as Ben git commit -q -am "host b"
git switch -q main
sed -i 's/host=a/host=b/' a.cfg
git commit -q -am "host b too"
git merge -q ben
cat a.cfg`,
    answer: 'port=80 · host=b',
  },
]
