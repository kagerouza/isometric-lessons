/** Quiz code and answers: language-neutral, each run with Node 26.15 (`node predict.js`). */
export const quizzes = [
  {
    code: `const { AsyncLocalStorage } = require('async_hooks');
const als = new AsyncLocalStorage();
const id = () => als.getStore()?.id;

als.run({ id: 'outer' }, () => {
  als.run({ id: 'inner' }, () => {
    setTimeout(() => console.log('timer', id()));
  });
  console.log('after inner', id());
});
console.log('outside', id());`,
    answer: 'after inner outer · outside undefined · timer inner',
  },
  {
    code: `const { AsyncLocalStorage } = require('async_hooks');
const EventEmitter = require('events');
const als = new AsyncLocalStorage();
const bus = new EventEmitter();

als.run({ id: 'A' }, () => {
  bus.on('job', () => {
    console.log('listener sees', als.getStore().id);
  });
});

als.run({ id: 'B' }, () => {
  bus.emit('job');
});`,
    answer: 'listener sees B',
  },
  {
    code: `const { AsyncLocalStorage } = require('async_hooks');
const als = new AsyncLocalStorage();

let ready;
als.run({ id: 'A' }, () => {
  ready = Promise.resolve();
});

ready.then(() => {
  console.log('then sees', als.getStore());
});
als.run({ id: 'B' }, async () => {
  await ready;
  console.log('await sees', als.getStore().id);
});`,
    answer: 'then sees undefined · await sees B',
  },
]
