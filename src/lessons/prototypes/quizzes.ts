/** Quiz code and answers: language-neutral, shared by the en and az articles. */
export const quizzes = [
  {
    code: `const proto = { greet() { return 'hi ' + this.n; } };
const o = Object.create(proto);
o.n = 'o';
proto.greet = () => 'changed';
console.log(o.greet(), o.hasOwnProperty('greet'));`,
    answer: 'changed false',
  },
  {
    code: `const base = { count: 0, inc() { this.count++; } };
const child = Object.create(base);
child.inc();
console.log(child.count, base.count, Object.hasOwn(child, 'count'));`,
    answer: '1 0 true',
  },
  {
    code: `class Animal {}
class Dog extends Animal {}
const rex = new Dog();
console.log(typeof Dog, Object.getPrototypeOf(Dog) === Animal, rex instanceof Animal);`,
    answer: 'function true true',
  },
]
