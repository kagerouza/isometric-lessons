/**
 * Quiz code and answers: language-neutral. Each was run on real Linux with scripts/check-shell-lesson.mjs --linux
 * (bash on GitHub Actions Ubuntu, a fresh empty folder), three times with identical output. Answers are the printed
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `# PR: "let people pick the branch to deploy"
deploy() { echo "deploying $1"; }
branch='main; touch owned.txt'
eval "deploy $branch"
ls`,
    answer: 'deploying main · owned.txt',
  },
  {
    code: `printf '%s\\n' 'echo installing' \\
  'rm -rf "$APP_DIR/"' > install.sh
bash -n install.sh && echo "syntax ok"`,
    answer: 'syntax ok',
  },
  {
    code: `set -x
f='a b'
ls $f 2>/dev/null
set +x`,
    answer: "+ f='a b' · + ls a b · + set +x",
  },
]
