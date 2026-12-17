/** Quiz code and answers: language-neutral, shared by the en and az articles. Each run with Node 26.15. */
export const quizzes = [
  {
    code: `const s = 'naïve 😀';
console.log(s.length, Buffer.byteLength(s));`,
    answer: '8 11',
  },
  {
    code: `const td = new TextDecoder();
const bytes = Buffer.from('ü!');

let out = td.decode(bytes.subarray(0, 1), {
  stream: true,
});
out += '|';
out += td.decode(bytes.subarray(1));
console.log(out);`,
    answer: '|ü!',
  },
  {
    code: `const buf = Buffer.from('cat');
const head = buf.subarray(0, 1);
head[0] = 0x62; // 'b'
console.log(buf.toString());`,
    answer: 'bat',
  },
]
