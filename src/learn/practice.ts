import { concepts } from './concepts'
import { paths } from './paths'

/** Cross-course pages, in the Practice menu. */
export const PRACTICE = [
  {
    to: '/paths',
    label: { en: 'Paths by role', az: 'Rola görə yollar' },
    meta: { en: `${paths.length} paths`, az: `${paths.length} yol` },
    blurb: {
      en: 'Frontend, backend, mobile and desktop, or reviewing AI-written code: lessons from several courses in order.',
      az: 'Frontend, backend, mobil və desktop, ya da AI-ın yazdığı kodu review etmək: bir neçə kursdan dərslər ardıcıllıqla.',
    },
  },
  {
    to: '/gym',
    label: { en: 'Review gym', az: 'Review gym' },
    meta: { en: '5 a day', az: 'gündə 5' },
    blurb: {
      en: 'Five questions a day from every lesson, reviews and predictions, coming back until they stick.',
      az: 'Hər dərsdən gündə beş sual, review-lar və təxminlər, yadda qalana qədər geri qayıdır.',
    },
  },
  {
    to: '/concepts',
    label: { en: 'One idea, many runtimes', az: 'Bir ideya, çox runtime' },
    meta: { en: `${concepts.length} ideas`, az: `${concepts.length} ideya` },
    blurb: {
      en: 'One thread, stale copies, identity, races, boundaries: the same idea in the browser, Node, React Native and more.',
      az: 'Bir thread, köhnəlmiş surətlər, identity, race-lər, sərhədlər: eyni ideya brauzerdə, Node-da, React Native-də və s.',
    },
  },
] as const
