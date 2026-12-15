/**
 * Quiz code and answers: language-neutral. Each was run on real Linux with scripts/check-shell-lesson.mjs --linux
 * (bash on GitHub Actions Ubuntu, a fresh empty folder), three times with identical output. Answers are the printed
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `# PR: "Use our pinned tools in CI."
mkdir tools
PATH="$PWD/tools"
ls
echo "exit $?"`,
    answer: 'script.sh: line 4: ls: command not found · exit 127',
  },
  {
    code: `ls() { echo "my ls"; }
ls
command ls -d .
type -t ls`,
    answer: 'my ls · . · function',
  },
  {
    code: `type -t cd
type -t echo
type -t grep`,
    answer: 'builtin · builtin · file',
  },
]
