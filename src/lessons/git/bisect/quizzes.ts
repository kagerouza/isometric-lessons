/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-git.mjs (real git, fresh repo, fixed
 * names and clock), three times with identical output. Answers are what the commands printed, lines joined with
 * " · "; the checker's `$ …` command echoes are left out.
 */
export const quizzes = [
  {
    code: `git init -q
for i in 1 2 3 4 5 6 7 8; do
  echo "step $i" >> app.txt
  [ $i = 6 ] && echo 'total=-1' >> app.txt
  git add app.txt
  git commit -q -m "c$i"
done
# The suggested test needs a feature from c7.
echo 'grep -q "step 7" app.txt &&
  ! grep -q "total=-1" app.txt' > test.sh
s='s/([0-9a-f]{7})[0-9a-f]{33}/\\1/'
git bisect start HEAD HEAD~7 > /dev/null
git bisect run sh test.sh | grep first | sed -E "$s"`,
    answer: "e65d93f is the first 'bad' commit · bisect found first 'bad' commit",
  },
  {
    code: `git init -q
for i in $(seq 1 64); do
  echo "step $i" >> app.txt
  [ $i = 41 ] && echo 'total=-1' >> app.txt
  git add app.txt
  git commit -q -m "c$i"
done
echo '! grep -q "total=-1" app.txt' > test.sh
git bisect start HEAD HEAD~63 > /dev/null
# How many times does the test run?
git bisect run sh test.sh | grep -c running`,
    answer: '6',
  },
  {
    code: `git init -q
for i in 1 2 3 4 5 6 7 8; do
  echo "step $i" >> app.txt
  [ $i = 6 ] && echo 'total=-1' >> app.txt
  git add app.txt
  git commit -q -m "c$i"
done
# c5 doesn't build: exit 125 means "can't test".
echo '[ $(wc -l < app.txt) = 5 ] && exit 125
! grep -q "total=-1" app.txt' > t.sh
s='s/([0-9a-f]{7})[0-9a-f]{33}/\\1/'
git bisect start HEAD HEAD~7 > /dev/null
git bisect run sh t.sh | grep -A3 only | sed -E "$s"`,
    answer:
      "error: bisect run cannot continue any more · There are only 'skip'ped commits left to test. · The first 'bad' commit could be any of: · 7a36943 · 80ff642",
  },
]
