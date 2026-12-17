/** Quiz code and answers: language-neutral, each run with Node 26.15 several times (same output every run). */
export const quizzes = [
  {
    code: `const http = require('http');
const agent = new http.Agent({ keepAlive: true });
const server = http.createServer((req, res) => {
  res.end('ok');
});
server.on('connection', () => {
  console.log('connection');
});

server.listen(0, () => {
  const { port } = server.address();
  http.get({ port, agent }, (res) => {
    res.resume();
    res.on('end', () => {
      // second request, straight from 'end'
      http.get({ port, agent }, (res2) => {
        res2.resume();
        res2.on('end', () => server.close());
      });
    });
  });
});`,
    answer: "connection · connection",
  },
  {
    code: `const http = require('http');
const server = http.createServer((req, res) => {
  let body = '';
  req.on('data', (chunk) => { body += chunk; });
  console.log('in handler:', JSON.stringify(body));
  req.on('end', () => {
    console.log('at end:', JSON.stringify(body));
    res.end();
    server.close();
  });
});

server.listen(0, () => {
  const { port } = server.address();
  const opts = { port, method: 'POST' };
  http.request(opts).end('hello');
});`,
    answer: "in handler: \"\" · at end: \"hello\"",
  },
  {
    code: `const http = require('http');
const server = http.createServer((req, res) => {
  res.writeHead(200);
  res.write('a');
  setTimeout(() => res.end('b'), 50);
});

server.listen(0, () => {
  const { port } = server.address();
  http.get({ port }, (res) => {
    console.log('response', res.statusCode);
    res.on('data', (chunk) => {
      console.log('data', String(chunk));
    });
    res.on('end', () => {
      console.log('end');
      server.close();
    });
  });
});`,
    answer: "response 200 · data a · data b · end",
  },
]
