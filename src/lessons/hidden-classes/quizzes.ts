/** Quiz code and answers: language-neutral, shared by the en and az articles. */
export const quizzes = [
  {
    code: `const a = { x: 1, y: 2 };
const b = { x: 1, y: 2 };
delete b.x;
b.x = 1;
console.log(sameShape(a, b), Object.keys(b));`,
    answer: "false [ 'y', 'x' ]",
  },
  {
    code: `class P {
  constructor(x, tagged) {
    if (tagged) this.tag = 't';
    this.x = x;
  }
}
console.log(
  sameShape(new P(1, false), new P(2, false)),
  sameShape(new P(1, true), new P(2, false)),
);`,
    answer: 'true false',
  },
  {
    code: `class A { x = 1; y = 2; }
class B { x = 1; y = 2; }
console.log(sameShape(new A(), new A()), sameShape(new A(), new B()));`,
    answer: 'true false',
  },
]
