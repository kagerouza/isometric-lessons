/**
 * Quiz code and answers: language-neutral. Each was run on real Linux with scripts/check-shell-lesson.mjs --linux
 * (bash on GitHub Actions Ubuntu, a fresh empty folder), three times with identical output. Answers are the printed
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `# PR: "Set the API URL for the tests."
echo 'API_URL=http://127.0.0.1:8080' > ci.env

# CI step 1
bash -c 'source ./ci.env'
# CI step 2
bash -c 'echo "tests use [$API_URL]"'`,
    answer: 'tests use []',
  },
  {
    code: `X=1
( X=2 )
echo "after ( ): $X"
{ X=3; }
echo "after { }: $X"`,
    answer: 'after ( ): 1 · after { }: 3',
  },
  {
    code: `count=0
printf 'a\\nb\\nc\\n' | while read -r line; do
  count=$((count + 1))
done
echo "count=$count"`,
    answer: 'count=0',
  },
]
