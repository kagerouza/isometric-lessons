/** Quiz code and answers: language-neutral, each run with Node 26.15 (`node predict.js`). */
export const quizzes = [
  {
    code: `const http = require('http');

const server = http.createServer((req, res) => {
  setTimeout(() => res.end('ok'), 200);
});

server.listen(0, () => {
  const { port } = server.address();
  http.get({ port }, (res) => {
    res.resume();
    console.log('client got', res.statusCode);
  });
  setTimeout(() => {
    server.close(() => console.log('closed'));
    setTimeout(() => {
      console.log('forced exit');
      process.exit(1);
    }, 2000).unref();
  }, 50);
});`,
    answer: "client got 200 · then, about 2 s later, forced exit (exit code 1). 'closed' never prints.",
  },
  {
    code: `const http = require('http');
const server = http.createServer();

function shutdown() {
  server.close((err) => {
    console.log(err ? err.code : 'closed');
  });
}

server.listen(0, () => {
  shutdown();
  shutdown();
});`,
    answer: 'closed · ERR_SERVER_NOT_RUNNING',
  },
  {
    code: `setTimeout(() => {
  console.log('forced exit');
  process.exit(1);
}, 1000).unref();

setTimeout(() => console.log('cleanup done'), 100);
process.on('exit', (c) => console.log('exit', c));`,
    answer: 'cleanup done · exit 0 (after about 0.1 s)',
  },
]
