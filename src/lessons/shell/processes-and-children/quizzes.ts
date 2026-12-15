/**
 * Quiz code and answers: language-neutral. Each was run on real Linux with scripts/check-shell-lesson.mjs --linux
 * (bash on GitHub Actions Ubuntu, a fresh empty folder), three times with identical output. Answers are the printed
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `# PR: "Build both apps in parallel."
build() {
  [ "$1" = web ] && return 1
  echo "$1 ok"
}
build web &
build api &
wait
echo "status: $?, shipping"`,
    answer: 'api ok · status: 0, shipping',
  },
  {
    code: `mkdir sub
( cd sub; echo "in: $(basename "$PWD")" )
echo "out: $(basename "$PWD")"`,
    answer: 'in: sub · out: w',
  },
  {
    code: `false | true | (exit 3)
echo "\${PIPESTATUS[@]}"`,
    answer: '1 0 3',
  },
]
