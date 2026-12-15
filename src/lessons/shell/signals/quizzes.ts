/**
 * Quiz code and answers: language-neutral. Each was run on real Linux with scripts/check-shell-lesson.mjs --linux
 * (bash on GitHub Actions Ubuntu, a fresh empty folder), three times with identical output. Answers are the printed
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `# CI stops a job with kill -9 when it times out.
job() {
  trap 'echo "cleanup: delete temp.db"
        rm -f temp.db; exit' TERM
  touch temp.db
  while :; do sleep 0.1; done
}
job & pid=$!; sleep 0.3
kill -9 $pid
{ wait $pid; } 2>/dev/null
ls`,
    answer: 'temp.db',
  },
  {
    code: `sleep 5 & p=$!; sleep 0.2
kill -HUP $p
{ wait $p; } 2>/dev/null; echo "exit $?"
sleep 5 & p=$!; sleep 0.2
kill -9 $p
{ wait $p; } 2>/dev/null; echo "exit $?"`,
    answer: 'exit 129 · exit 137',
  },
  {
    code: `( trap 'echo cleanup' EXIT
  while :; do sleep 0.1; done ) &
pid=$!; sleep 0.3
kill $pid
{ wait $pid; } 2>/dev/null
echo "exit $?"`,
    answer: 'cleanup · exit 143',
  },
]
