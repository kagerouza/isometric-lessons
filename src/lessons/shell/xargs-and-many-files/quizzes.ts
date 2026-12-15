/**
 * Quiz code and answers: language-neutral. Each was run on real Linux with scripts/check-shell-lesson.mjs --linux
 * (bash and GNU xargs on GitHub Actions Ubuntu, a fresh empty folder), three times with identical output. Answers are
 * the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `touch 'draft v2.tmp' draft notes.txt
# PR: "remove leftover temp files"
find . -name '*.tmp' | xargs rm -f
ls`,
    answer: 'draft v2.tmp · notes.txt',
  },
  {
    code: `printf '%s\\n' a b c d e | xargs -n2 echo`,
    answer: 'a b · c d · e',
  },
  {
    code: `# Nothing matched, so the input is empty.
printf '' | xargs echo run
printf '' | xargs -r echo run
echo end`,
    answer: 'run · end',
  },
]
