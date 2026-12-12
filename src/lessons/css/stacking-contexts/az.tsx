import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Stacking contexts". Technical terms (stacking context, z-index, positioned, root,
 * opacity, transform, flex item, paint, layer, background…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Üç box, bir üst-üstə düşmə',
    caption:
      'menu absolute-dur və 40 px aşağı sürüşüb, ona görə header-dən çıxıb main-in üstünə sallanır. z-index olmadan positioned box-lar sənəd sırası ilə paint olunur: header, menu, main.',
  },
  {
    title: 'z-index: 1 platforma qurur',
    caption:
      'z-index-i auto olmayan positioned box stacking context yaradır. Onu platforma kimi təsəvvür et: header və içindəki hər şey artıq birlikdə qalxıb enir, root-da 1-ci yerdə.',
  },
  {
    title: '9999, platformanın içində',
    caption:
      'menu z-index: 9999 alır. Amma menu header-in platformasında yaşayır, ona görə 9999 onu yalnız həmin platformadakı box-larla müqayisə edir. O, hündürlüyü 1 olan platformadakı ən uca şeydir.',
  },
  {
    title: 'main z-index: 2 alır',
    caption:
      'main root-da 2-ci yerdə öz context-ini yaradır. Root yalnız birbaşa üzvlərini müqayisə edir: header (1) və main (2). main-in platforması header-inkindən və onun üstündəki hər şeydən yuxarı qalxır.',
  },
  {
    title: 'Üst-üstə düşən yerdə main qalib gəlir',
    caption:
      'elementFromPoint menu ilə main-in üst-üstə düşdüyü (50, 100) nöqtəsindəki ən üst box-u qaytarır. Bu, main-dir. 9999 heç vaxt 2 ilə qarşılaşmadı: onlar heç vaxt eyni context-də olmayıblar.',
  },
  {
    title: 'header-in z-index-ini götür',
    caption:
      'z-index: auto ilə header hələ də positioned-dir, amma artıq stacking context deyil. Platforması yox olur, menu isə root-a düşür və orada 9999-u main-in 2-si ilə müqayisə olunur.',
  },
  {
    title: 'İndi menu qalib gəlir',
    caption: 'Eyni nöqtə, eyni 9999. Yalnız context dəyişdi və cavab menu-ya çevrilir.',
  },
  {
    title: 'opacity də platforma qurur',
    caption:
      'opacity 1-dən az olanda heç bir z-index olmadan stacking context yaranır. header yenə platformaya çevrilir, z-index: auto box-larla birlikdə 0 səviyyəsində paint olunur, menu isə onun üstündə tələyə düşür.',
  },
  {
    title: 'Yenə main qalib gəlir',
    caption:
      '1 %-lik opacity dəyişikliyi və menu yenə main-in altındadır. transform, filter, isolation və bu property-lərə aid will-change da eyni şeyi edir.',
  },
  {
    title: 'Ortaq valideynə qalx',
    caption:
      'Üst-üstə düşməni təxmin etmək üçün hər iki box-dan onların paylaşdığı ilk context-ə qədər yuxarı qalx, sonra orada iki budağın yerini müqayisə et. Aşağıdakı rəqəmlərin heç bir rolu yoxdur.',
  },
]

export const legend = ['bu addımın declaration-u', 'stacking context', '(50, 100)-də üstdədir', 'adi box']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Stacking context</Term> platformadır. İçindəki hər şey bir layer kimi birlikdə paint olunur, platforma
          isə bütövlükdə valideyn context-dəki qardaşları arasında bircə yer alır. <Code>z-index</Code> box-ları yalnız
          dayandıqları platformada sıralayır. <Code>z-index: 9999</Code>-un <Code>z-index: 2</Code>-yə uduza bilməsinin
          səbəbi budur: 9999 1-ci yerdəki platformada dayanırsa, öz platformasında nə qədər yüksəlsə də, 2-ci yerdəki
          qonşu platformadan yuxarı çıxa bilməz.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Context yaradır">
            root element; <Code>z-index</Code>-i <Code>auto</Code> olmayan positioned box; <Code>z-index</Code>-li flex
            və ya grid item; 1-dən az <Code>opacity</Code>; istənilən <Code>transform</Code>, <Code>filter</Code>,{' '}
            <Code>perspective</Code>, <Code>clip-path</Code> və ya <Code>mask</Code>; <Code>isolation: isolate</Code>;{' '}
            <Code>position: fixed</Code> və ya <Code>sticky</Code>; bunlardan birini adlandıran{' '}
            <Code>will-change</Code>; <Code>contain: paint</Code>.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Adi box">
            öz platforması yoxdur. <Code>z-index: auto</Code> olan positioned box-lar ən yaxın context-də, 0
            səviyyəsində, sənəd sırası ilə paint olunur. Onların uşaqları da həmin context-də yarışır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Kim qalib gəlir">
            hər iki box-dan paylaşdıqları ilk context-ə qədər yuxarı qalx, sonra orada iki budağın yerini müqayisə
            et. Daha aşağıdakı rəqəmlər iştirak etmir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər stacking context bu sıra ilə paint olunur: öz background-u, mənfi z-index-li uşaqlar, axındakı block-lar, float-lar, inline məzmun, sənəd sırası ilə z-index: auto və 0 box-lar, sonra kiçikdən böyüyə müsbət z-index.',
            'z-index yalnız positioned box-lara, flex və grid item-lərə tətbiq olunur. Static block-da heç nə etmir.',
            'Context bölünməzdir: kənardakı heç nə onun uşaqlarının arasında paint oluna bilməz.',
            'Bərabər yerlər sənəd sırası ilə paint olunur, ona görə sonrakı box qalib gəlir.',
            'DevTools-un Layers panelində və ya hər ancestor-a "bu context yaradır?" sualını verərək debug et.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Animasiya context yaradır">
            <Code>transform</Code> və <Code>opacity</Code> animasiyaları işlədikcə (<Code>will-change</Code> ilə
            isə başlamazdan əvvəl) context yaradır. Animasiya olunan kartın içindəki dropdown birdən qonşularının
            altına düşə bilər.
          </Trap>
          <Trap title="Mənfi z-index valideynin background-undan qaçır">
            <Code>z-index: -1</Code> olan uşaq valideyn context yaratmırsa, valideynin background-unun arxasında
            paint olunur. Uşağı içəridə saxlamaq üçün valideynə <Code>isolation: isolate</Code> və ya{' '}
            <Code>z-index: 0</Code> ver.
          </Trap>
          <Trap title="isolation: isolate dürüst həlldir">
            Component-in z-index-lərinin içində qalması lazımdırsa, <Code>isolation: isolate</Code> context yaradır
            və başqa heç nə etmir: yeni containing block yox, görünən dəyişiklik yox.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            <Code>elementFromPoint</Code> paint sırası ilə hit-test edir, ona görə həmin nöqtədə ən üstdə paint
            olunan box-u adlandırır. Nümunə 800 × 600 viewport-da, default 8 px body margin ilə işləyir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="badge-in z-index-i 100, bar-ın 1-dir. Üst-üstə düşdükləri yerdə hansı üstdədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="transform: scale(1) ekranda heç nəyi dəyişmir, amma card-ı stacking context edir və o, auto box-larla birlikdə 0 səviyyəsində paint olunur. badge-in 100-ü onu yalnız card-ın içində sıralayır, root-da isə bar-ın 1-i card-ın 0-ını üstələyir."
          />
          <Quiz
            filename="predict.html"
            question="Valideyn z-index: 0 almazdan əvvəl və sonra (60, 60)-da nə üstdədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="box context yaratmayanda -1 uşaq root context-ə qoşulur və box-un background-unun arxasında paint olunur. z-index: 0 box-u context edir, context isə həmişə əvvəlcə öz background-unu, mənfi uşaqlarının altında paint edir."
          />
          <Quiz
            filename="predict.html"
            question="a-nın z-index-i 10-dur və b ilə üst-üstə düşür. Hər ikisi flex container-ə keçməzdən əvvəl və sonra kim qalib gəlir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Static block-da z-index nəzərə alınmır, ona görə sonrakı box b a-nın üstündə paint olunur. Flex item-lər positioned olmadan da z-index-ə əməl edir, ona görə flex sütununda a-nın 10-u onu b-dən yuxarı qaldırır."
          />
        </div>
      </Section>
    </Article>
  )
}
