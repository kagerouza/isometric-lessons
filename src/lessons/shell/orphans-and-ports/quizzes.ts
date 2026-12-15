/**
 * Quiz code and answers: language-neutral. Each was run on real Linux with scripts/check-shell-lesson.mjs --linux
 * (bash on GitHub Actions Ubuntu, a fresh empty folder), three times with identical output. Answers are the printed
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `# PR: "stop.sh kills the app before a deploy"
bash -c 'sleep 30 & echo $! > worker.pid; wait' &
echo $! > app.pid
sleep 0.2
# stop.sh:
kill "$(cat app.pid)"
sleep 0.2
alive() { kill -0 "$1" 2>/dev/null && echo yes ||
  echo no; }
echo "worker alive: $(alive "$(cat worker.pid)")"
kill "$(cat worker.pid)"`,
    answer: 'worker alive: yes',
  },
  {
    code: `printf '%s\\n' "require('net').createServer()" \\
  "  .on('error', (e) => console.log(e.code))" \\
  "  .listen(40124, '127.0.0.1'," \\
  "    () => console.log('listening'))" > s.js
node s.js & a=$!
sleep 0.5
node s.js
kill -9 $a; { wait $a; } 2>/dev/null
node s.js & b=$!
sleep 0.5
kill $b; { wait $b; } 2>/dev/null
echo stopped`,
    answer: 'listening · EADDRINUSE · listening · stopped',
  },
  {
    code: `set -m  # job control: each job gets its own group
bash -c 'sleep 30 & echo $! > c.pid; wait' &
g=$!
sleep 0.2
kill -- -$g
sleep 0.1
kill -0 "$(cat c.pid)" 2>/dev/null &&
  echo "child alive" || echo "child gone"`,
    answer: 'child gone',
  },
]
