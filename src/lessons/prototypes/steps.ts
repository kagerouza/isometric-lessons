import type { BaseStep } from '../../components/LessonPlayer'

export const code = `class Animal {
  constructor(name) { this.name = name; }
  speak() { return \`\${this.name} makes a sound\`; }
}

class Dog extends Animal {
  bark() { return 'woof'; }
}

const rex = new Dog('Rex');

console.log(rex.name);
console.log(rex.bark());
console.log(rex.speak());
console.log(rex.toString());
console.log(rex.fly);`

/** The objects on the chain, in lookup order. Index into this with `probe.at`. */
export const chain = ['rex', 'Dog.prototype', 'Animal.prototype', 'Object.prototype', 'null'] as const

export interface Step extends BaseStep {
  rex: boolean
  /** A property lookup in progress: which object it is checking, and whether it hit. */
  probe?: { key: string; at: number; hit?: string }
}

export const steps: Step[] = [
  {
    title: 'class builds a chain',
    caption:
      'Each class makes a prototype object that holds its methods. extends links Dog.prototype to Animal.prototype, and every ordinary chain ends at Object.prototype, then null.',
    line: 6,
    rex: false,
    out: [],
  },
  {
    title: "new Dog('Rex')",
    caption:
      'new creates an empty object whose [[Prototype]] is Dog.prototype, then runs the constructors. this.name = name puts name on rex itself: an own property.',
    line: 10,
    rex: true,
    out: [],
  },
  {
    title: 'rex.name',
    caption: 'Every lookup starts on the object itself. name is an own property, so the first stop is a hit.',
    line: 12,
    rex: true,
    probe: { key: 'name', at: 0, hit: 'name' },
    out: ['Rex'],
  },
  {
    title: 'rex.bark: a miss on rex',
    caption: 'rex has no bark. Instead of giving up, the engine follows the [[Prototype]] link to the next object.',
    line: 13,
    rex: true,
    probe: { key: 'bark', at: 0 },
    out: ['Rex'],
  },
  {
    title: 'rex.bark: found on Dog.prototype',
    caption: 'The second stop has it. The method is shared by every Dog, not copied into each one.',
    line: 13,
    rex: true,
    probe: { key: 'bark', at: 1, hit: 'bark' },
    out: ['Rex', 'woof'],
  },
  {
    title: 'rex.speak: two misses',
    caption: 'Not on rex, not on Dog.prototype. The lookup keeps walking.',
    line: 14,
    rex: true,
    probe: { key: 'speak', at: 1 },
    out: ['Rex', 'woof'],
  },
  {
    title: 'rex.speak: found on Animal.prototype',
    caption:
      'Found two levels up, but called with this = rex, the object the lookup started from. That is how one method serves every instance.',
    line: 14,
    rex: true,
    probe: { key: 'speak', at: 2, hit: 'speak' },
    out: ['Rex', 'woof', 'Rex makes a sound'],
  },
  {
    title: 'rex.toString',
    caption: "Three misses, then Object.prototype has it. That's where every plain object gets its built-in methods.",
    line: 15,
    rex: true,
    probe: { key: 'toString', at: 3, hit: 'toString' },
    out: ['Rex', 'woof', 'Rex makes a sound', '[object Object]'],
  },
  {
    title: 'rex.fly: the chain runs out',
    caption:
      'The walk reached null without a match, so the result is undefined. No error yet; calling rex.fly() is what would throw.',
    line: 16,
    rex: true,
    probe: { key: 'fly', at: 4 },
    out: ['Rex', 'woof', 'Rex makes a sound', '[object Object]', 'undefined'],
  },
  {
    title: 'Done',
    caption:
      'Reads walk the chain until the first match or null. Methods live once on prototypes; instances hold only their own data.',
    rex: true,
    out: ['Rex', 'woof', 'Rex makes a sound', '[object Object]', 'undefined'],
  },
]
