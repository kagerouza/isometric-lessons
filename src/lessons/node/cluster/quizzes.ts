/** Quiz code and answers: language-neutral, verified with Node 26.15 (each run several times, same output). */
export const quizzes = [
  {
    code: `const cluster = require('node:cluster');

console.log(cluster.isPrimary ? 'primary' : 'worker');

if (cluster.isPrimary) {
  cluster.fork();
  cluster.fork();
} else {
  cluster.worker.disconnect();
}`,
    answer: 'primary · worker · worker',
  },
  {
    code: `const cluster = require('node:cluster');
const http = require('node:http');
cluster.schedulingPolicy = cluster.SCHED_RR;

let hits = 0;

if (cluster.isPrimary) {
  cluster.fork();
  cluster.fork();
  let up = 0;
  cluster.on('listening', async () => {
    if (++up < 2) return;
    for (let i = 0; i < 4; i++) {
      const res = await new Promise((ok) => http.get(
        { port: 8124, agent: false }, ok));
      for await (const d of res) console.log(\`\${d}\`);
    }
    cluster.disconnect();
  });
} else {
  http.createServer((req, res) => {
    res.end(\`hits = \${++hits}\`);
  }).listen(8124);
}`,
    answer: 'hits = 1 · hits = 1 · hits = 2 · hits = 2',
  },
  {
    code: `const cluster = require('node:cluster');

if (cluster.isPrimary) {
  cluster.fork();
  cluster.on('exit', (w, code) => {
    console.log(\`worker \${w.id} exited (\${code})\`);
    if (w.id < 3) cluster.fork();
  });
} else {
  process.exit(1); // bad config at startup
}`,
    answer: 'worker 1 exited (1) · worker 2 exited (1) · worker 3 exited (1)',
  },
]
