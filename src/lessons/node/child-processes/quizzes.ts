/** Quiz code and answers: language-neutral, each run with Node 26.15 several times (same output every run). */
export const quizzes = [
  {
    code: `const { exec } = require('child_process');
const node = \`"\${process.execPath}"\`;

exec(\`\${node} -e "process.exit(7)"\`, (err, out) => {
  console.log('err.code:', err.code);
  console.log('stdout:', JSON.stringify(out));
});`,
    answer: "err.code: 7 · stdout: \"\"",
  },
  {
    code: `const { spawn } = require('child_process');
const child = spawn(process.execPath, ['-e', \`
  process.stdin.on('data', (d) => {
    process.stdout.write(String(d).toUpperCase());
  });
\`]);
child.stdout.on('data', (d) => {
  console.log('got', String(d));
});
child.stdin.end('hello');
console.log('sent');`,
    answer: "sent · got HELLO",
  },
  {
    code: `const { fork } = require('child_process');

if (process.argv[2] === 'child') {
  process.on('message', (n) => {
    process.send(n * 2);
    process.disconnect();
  });
} else {
  const child = fork(__filename, ['child']);
  child.on('message', (m) => console.log('got', m));
  child.on('exit', (c) => console.log('exit', c));
  child.send(21);
  console.log('sent 21');
}`,
    answer: "sent 21 · got 42 · exit 0",
  },
]
