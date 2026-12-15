/**
 * Quiz code and answers: language-neutral. Each was run on real Linux with scripts/check-shell-lesson.mjs --linux
 * (bash on GitHub Actions Ubuntu, a fresh empty folder), three times with identical output. Answers are the printed
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `# PR: "Delete the old build before deploy."
args() { printf '[%s]' "$@"; echo; }

# deploy.env is missing on this machine.
source ./deploy.env 2>/dev/null
args rm -rf "$APP_ROOT/$BUILD"`,
    answer: '[rm][-rf][/]',
  },
  {
    code: `args() { printf '[%s]' "$@"; echo; }
touch 'two words.txt'

for f in $(ls); do args "$f"; done
for f in *; do args "$f"; done`,
    answer: '[two] · [words.txt] · [two words.txt]',
  },
  {
    code: `count() { echo "$# word(s)" "$@"; }
# The folder is empty.
count *.csv
shopt -s nullglob
count *.csv`,
    answer: '1 word(s) *.csv · 0 word(s)',
  },
]
