import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "How flex items get their size". Technical terms (flex item, flex container, flex-grow,
 * flex-shrink, flex-basis, free space, min-width, min-content, main axis, inline-block…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'flex: grow shrink basis',
    caption:
      'Hər item üç rəqəm alır: flex-grow, flex-shrink, flex-basis. a 1 1 200px, b 1 1 100px, c 2 1 100px-dir. Container 600 px enlidir.',
  },
  {
    title: 'flex-basis-dən başla',
    caption:
      'Hər item öz flex-basis-indən, flex olunmazdan əvvəlki fərziyyə ölçüsündən başlayır: 200 + 100 + 100 = 400 px, main axis boyu bir-birinin ardınca.',
  },
  {
    title: '200 px free space',
    caption:
      'Container 600 px-dir, basis-lər 400 tutur, ona görə 200 px artıq qalır. Müsbət free space o deməkdir ki, item-lər böyüyür; flex-shrink heç bir rol oynamır.',
  },
  {
    title: 'flex-grow ilə paylanır',
    caption:
      'Grow faktorları 1 : 1 : 2 cəmi 4 edir, ona görə bir pay 200 / 4 = 50 px-dir. a 50, b 50, c 100 alır. Basis-lər fərqlidir, ona görə son width-lər 1 : 1 : 2 nisbətində deyil.',
  },
  {
    title: 'İndi sıra çox darlaşır',
    caption:
      '300 px-də eyni 400 px basis 100 px kənara çıxır. Mənfi free space o deməkdir ki, item-lər kiçilir, flex-grow isə rol oynamır, ona görə c-nin 2-si artıq önəmli deyil.',
  },
  {
    title: 'Shrink ölçüyə görə çəkilənir',
    caption:
      'Hər item 100 px-dən öz payını flex-shrink × flex-basis nisbətində verir: 400-dən 200, 100, 100. a 50, b və c 25-ər itirir. Böyük item-lər daha çox kiçilir.',
  },
  {
    title: 'a-ya məzmun girir',
    caption:
      'a 180 px-lik inline-block alır. Flex item-in min-width-i default olaraq auto-dur, bu da onun min-content width-inə bərabər olur: a artıq 180-dən dar ola bilməz.',
  },
  {
    title: 'Hədd kiçilməni dayandırır',
    caption:
      'a 180-də dondurulur və kiçilmə qalanlar üçün yenidən hesablanır: 300 − 180 b və c-yə 120 saxlayır, onların 200 px-lik basis-i 80 kənara çıxır. Çəkilər bərabərdir, hər biri 40 itirir.',
  },
  {
    title: 'min-width: 0 həddi götürür',
    caption:
      'min-width: 0 ilə a yenə boş item kimi kiçilir: 150 75 75. Chip indi a-dan kənara çıxır. Uzun söz və ya pre block flex item-in kiçilməsinə imkan vermədikdə həll budur.',
  },
  {
    title: 'İşin sırası',
    caption:
      'Basis-ləri yerləşdir, free space-i ölç, çəkiyə görə böyüt və ya kiçilt, sonra min və ya max-ını pozanı dondur və qalanı yenidən payla. Konsol yalnız son cavabı göstərir.',
  },
]

export const legend = ['bu addımın declaration-u', 'flex container', 'free space, nəticə', 'overflow, həddən aşağı', 'adi item']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Flex container item-lərini mərhələlərlə ölçür. Əvvəlcə hər item öz <Term>flex-basis</Term>-ində yerləşir.
          Sonra container cəmi öz ölçüsü ilə müqayisə edir. Yer qalırsa, həmin <Term>free space</Term>{' '}
          <Code>flex-grow</Code> nisbətində paylanır. Item-lər kənara çıxırsa, artıq hissə <Code>flex-shrink</Code> ×{' '}
          <Code>flex-basis</Code> nisbətində geri alınır, ona görə böyük item-lər daha çox verir. Sonda{' '}
          <Code>min-width</Code> və ya <Code>max-width</Code>-ini keçən item orada dondurulur və qalan yenidən
          paylanır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Böyümə">
            hər item free space × öz grow-u ÷ grow-ların cəmi qədər alır və bu, basis-inin üstünə gəlir. Basis-lər
            fərqlidirsə, son width-lər grow nisbətində olmur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Kiçilmə">
            hər item overflow × (öz shrink-i × öz basis-i) ÷ bu hasillərin cəmi qədər itirir. flex-grow rol oynamır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="min-width: auto həddi">
            flex item-in <Code>min-width</Code>-i default olaraq <Code>auto</Code>-dur, bu da onun min-content
            width-inə (ən uzun söz, şəkil, sabit enli uşaq) bərabər olur. <Code>min-width: 0</Code> və ya{' '}
            <Code>visible</Code> olmayan <Code>overflow</Code> qoymasan, item bundan aşağı kiçilmir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'flex: 1 = 1 1 0%: basis sıfırdır, ona görə bütün yer grow ilə paylanır və bərabər grow bərabər width verir.',
            'flex: auto = 1 1 auto: basis item-in width-i (və ya məzmunu) olur və yalnız artıq qalan paylanır.',
            'flex: none = 0 0 auto: item basis-ini saxlayır və heç vaxt flex olmur.',
            'flex-basis: auto width verilibsə onu, yoxsa məzmun ölçüsünü götürür. İkisi də verilibsə, flex-basis width-i üstələyir.',
            'Müsbət free space yalnız flex-grow-dan, mənfi free space yalnız flex-shrink-dən istifadə edir. Bir keçiddə heç vaxt qarışmırlar.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Kiçilmək istəməyən item">
            Flex item-in içindəki uzun URL, <Code>pre</Code> block və ya enli table onun min-content width-ini
            təyin edir və item bütün sıranı ekrandan enli edir. Item-ə <Code>min-width: 0</Code> əlavə et (və
            məzmunun sətrə keçməsinə və ya scroll olmasına icazə ver).
          </Trap>
          <Trap title="İç-içə flex item-lərə də lazımdır">
            Hədd hər səviyyədə işləyir. Flex item özü də flex container-dirsə, <Code>text-overflow</Code> ilə mətnin
            kəsilməsi işləməzdən əvvəl onun item-lərinə də <Code>min-width: 0</Code> lazım ola bilər.
          </Trap>
          <Trap title="Shrink 3 üç dəfə kiçik demək deyil">
            Shrink basis-ə görə çəkilənir. Shrink-i 3, basis-i 100 olan item shrink-i 1, basis-i 300 olan qədər
            itirir.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            <Code>offsetWidth</Code> tam pixel-ə yuvarlaqlaşdırır; bu nümunədəki bütün width-lər dəqiq çıxır.
            Item-lər boşdur, chip isə sabit enli inline-block-dur, ona görə heç bir rəqəm font-lardan asılı deyil.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="400 px-lik sırada width-lər 100 və 200-dür. flex: 1 və flex: auto nə verir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="flex: 1-in basis-i 0-dır, ona görə bütün 400 px free space-dir və 1 : 1 bölünür. flex: auto width-lərdən, 100 + 200-dən başlayır və yalnız qalan 100 px-i bölür: hərəyə 50."
          />
          <Quiz
            filename="predict.html"
            question="a 0 1 300px, b 0 3 100px, sıra 300 px-dir. Hər biri nə qədər enlidir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Overflow 100-dür. Çəkilər shrink × basis-dir: 1 × 300 = 300 və 3 × 100 = 300, bərabər. Hər biri 50 itirir: 250 və 50."
          />
          <Quiz
            filename="predict.html"
            question="200 px-lik sırada iki flex: 1 item; a-da 300 px-lik inline-block var. a-ya min-width: 0-dan əvvəl və sonra width-lər?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="a-nın min-width: auto-su onun 300 px-lik min-content-idir, ona görə a 300-də dondurulur, b isə 200 − 300 alır və 0-a qədər sıxılır. min-width: 0 ilə hədd yox olur və 200 px bərabər bölünür."
          />
        </div>
      </Section>
    </Article>
  )
}
