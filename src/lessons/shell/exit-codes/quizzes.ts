/**
 * Quiz code and answers: language-neutral. Each was run on real Linux with scripts/check-shell-lesson.mjs --linux
 * (bash on GitHub Actions Ubuntu, a fresh empty folder), three times with identical output. Answers are the printed
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `# PR: "Save the test log, then deploy."
run_tests() { echo "1 failing"; return 1; }
deploy() { echo "deployed"; }

run_tests | tee test.log && deploy`,
    answer: '1 failing · deployed',
  },
  {
    code: `f() { local out=$(false); echo "f: $?"; }
f
g() { local out; out=$(false); echo "g: $?"; }
g`,
    answer: 'f: 0 · g: 1',
  },
  {
    code: `bash -c 'exit 3'; echo "$?"
bash -c 'exit 256'; echo "$?"`,
    answer: '3 · 0',
  },
]
