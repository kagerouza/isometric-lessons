import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "The containing block". Technical terms (containing block, positioned, absolute, fixed,
 * sticky, padding box, border, viewport, transform, scroll container, overflow…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Padding və border-i olan card',
    caption:
      'Card səhifənin küncündən 40 px aralıda durur, 10 px border-i və 20 px padding-i var. İçində bir absolute və bir fixed box var, ikisi də top: 0; left: 0 istəyir.',
  },
  {
    title: 'relative containing block yaradır',
    caption:
      'position: relative card-ı yerindən tərpətmir, amma onu positioned box edir. Positioned box absolute nəsilləri üçün containing block olur: top və left-in ölçüldüyü box.',
  },
  {
    title: 'absolute padding box-dan ölçülür',
    caption:
      'abs ən yaxın positioned ancestor-a, card-a qədər qalxır və küncünü card-ın padding box-una qoyur: 10 px border-in içində, amma 20 px padding-i nəzərə almadan.',
  },
  {
    title: 'fixed viewport-dan ölçülür',
    caption:
      'fix bütün ancestor-ları ötürüb viewport-dan ölçülür. top: 0; left: 0 pəncərənin küncüdür və səhifə scroll olunanda da orada qalardı.',
  },
  {
    title: 'Ölçüldü',
    caption: 'abs (50, 50)-dədir: 40 px margin üstəgəl 10 px border. fix isə card-ın uşağı olsa da, (0, 0)-da, viewport-un küncündədir.',
  },
  {
    title: 'transform fixed-i tutur',
    caption:
      'Hər hansı ancestor-dakı transform, hətta scale(1), həmin ancestor-u fixed nəsillər üçün də containing block edir. filter, perspective, contain: paint və will-change: transform da eyni şeyi edir. fix card-ın içinə düşür.',
  },
  {
    title: 'Yenidən ölçüldü',
    caption: 'İndi hər iki box (50, 50) qaytarır. Transform olunmuş card-ın içində “fixed” artıq pəncərəyə bağlı demək deyil: absolute kimi card-la birlikdə scroll olunur.',
  },
  {
    title: 'sticky-yə scroll container lazımdır',
    caption:
      'sticky scroll olunan ən yaxın ancestor-dan ölçülür. .box 100 px hündürlükdədir və overflow: auto-su var, deməli bar-ın scroll container-idir. Bar 150 px-lik valideyn olan .sec-in yuxarısında durur.',
  },
  {
    title: '60 px scroll: bar yapışır',
    caption:
      '.sec 60 px yuxarı gedir, amma top: 0 bar-ı görünüşdən çıxmağa qoymur, onu scroll container-in yuxarı kənarında saxlayır.',
  },
  {
    title: '0-da sancılıb',
    caption: '.box-un yuxarısından ölçülən bar 0-dadır: viewport-a yox, scroll olunan box-un kənarına yapışıb.',
  },
  {
    title: '140 px scroll: valideyn bitir',
    caption:
      '.sec-in cəmi 10 px-i görünür. Sticky box heç vaxt valideynini tərk etmir, ona görə .sec-in alt kənarı 20 px-lik bar-ı özü ilə yuxarı və kənara itələyir.',
  },
  {
    title: '−10-a itələndi',
    caption: 'Bar .sec-in altında, box-un 10 px içində bitir, ona görə yuxarısı −10-dadır. top: 0 bir arzudur; valideynin kənarı isə divardır.',
  },
  {
    title: 'Nədən ölçüldüyünü soruş',
    caption:
      'absolute: ən yaxın positioned ancestor-un padding box-u. fixed: viewport, əgər ancestor-da transform, filter və ya contain yoxdursa. sticky: valideyni ilə məhdudlaşan scroll container-i.',
  },
]

export const legend = ['bu addımın box-u', 'containing block / scroll container', 'ölçüldü', 'adi box']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>top</Code>, <Code>left</Code> və faizli ölçülər həmişə hansısa box-dan ölçülür: <Term>containing block</Term>
          -dan. Hər <Code>position</Code> dəyəri onu başqa yerdə axtarır. Box-un hara düşəcəyini soruşmazdan əvvəl onun
          hansı box-dan ölçüldüyünü soruş və onu tapmaq üçün ağac boyu yuxarı qalx.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="absolute">
            <Code>position</Code>-u <Code>static</Code> olmayan (və ya transform, filter, containment-i olan) ən yaxın
            ancestor-un padding box-u. Belə ancestor yoxdursa, initial containing block: səhifənin yuxarısında
            viewport ölçülü düzbucaqlı.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="fixed">
            viewport, ona görə səhifə scroll olunanda yerində qalır. <Code>transform</Code>, <Code>filter</Code>,{' '}
            <Code>perspective</Code>, <Code>contain: paint</Code> və ya uyğun <Code>will-change</Code>-i olan ancestor
            onu tutur və o, həmin ancestor-un içində absolute kimi davranır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="sticky">
            ən yaxın scroll container-inin kənarını keçənə qədər adi axındadır, sonra həmin məsafədə saxlanılır, amma
            heç vaxt valideyninin box-undan kənara çıxmır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'relative, absolute, fixed və sticky box-u positioned edir, positioned box isə absolute nəsilləri üçün containing block-dur.',
            'absolute padding box-dan ölçülür: border-in içindən, padding-i nəzərə almadan. Faizli width həmin padding box-un payıdır.',
            'fixed viewport-dan ölçülür, əgər ancestor-da transform, filter, perspective, backdrop-filter, contain: paint/layout və ya bunlardan birini adlandıran will-change yoxdursa.',
            'sticky offset-ləri scroll container-in kənarlarından ölçülür və valideynin content box-u ilə məhdudlaşır.',
            'visible-dan başqa istənilən overflow, hətta overflow: hidden, element-i scroll container edir və sticky artıq ondan ölçülür.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Animasiya olunan card-ın içində modal">
            <Code>transform</Code>-u (və ya işləyən transform animasiyası) olan card-ın içində render olunan{' '}
            <Code>position: fixed</Code> modal card-da tələyə düşür. Overlay-ləri root-a yaxın render et, məsələn
            portal vasitəsilə.
          </Trap>
          <Trap title="overflow: hidden sticky-ni sındırır">
            Hər hansı ancestor-dakı <Code>overflow: hidden</Code> onu scroll container edir. O heç vaxt scroll olunmur,
            ona görə səhifə scroll olunanda sticky box yapışmır.
          </Trap>
          <Trap title="Qısa valideyndə sticky box">
            Valideyn sticky box qədər hündürdürsə, yapışmağa yer yoxdur: valideynin kənarı onu dərhal itələyir.
            Valideyn box-un izləməli olduğu bölmə olsun.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            <Code>getBoundingClientRect</Code> viewport koordinatlarını qaytarır. body-nin margin-i 0-dır, ona görə
            card-ın border box-u (40, 40)-dan başlayır. Bar öz scroll container-inin yuxarısından ölçülür.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="abs margin-i olan adi div-in içində bottom: 0 alır. Hara düşür?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Heç bir ancestor positioned deyil, ona görə abs initial containing block-dan ölçülür: 800 × 600 viewport düzbucaqlısı. bottom: 0 onun 50 px-lik box-unu y 550-yə qoyur; wrapper və onun margin-i rol oynamır."
          />
          <Quiz
            filename="predict.html"
            question="Card 200 px enində, 20 px padding və 10 px border ilədir. width: 50% olan absolute uşağın eni nə qədərdir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Containing block card-ın padding box-udur: 200 + 20 + 20 = 240 px. Onun yarısı 120-dir. Border onun xaricindədir."
          />
          <Quiz
            filename="predict.html"
            question="Səhifə 300 px scroll olunur. Valideyn overflow: hidden almazdan əvvəl və sonra sticky bar haradadır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Əvvəlcə scroll container səhifədir, ona görə bar yuxarıda, 0-da yapışır. overflow: hidden .wrap-ı scroll container edir; .wrap özü heç vaxt scroll olunmur, ona görə bar sadəcə səhifə ilə birlikdə hərəkət edir, 100 − 300 = −200."
          />
        </div>
      </Section>
    </Article>
  )
}
