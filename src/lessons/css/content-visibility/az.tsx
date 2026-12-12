import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "contain and content-visibility". Technical terms (contain, containment, layout, paint, style,
 * size, viewport, subtree, placeholder, frame, rendering update, scrollbar, containing block, hit-test…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Section-lardan ibarət uzun səhifə',
    caption:
      'main on iki section alır. Hər birində 300 px-lik paragraf var, sonuncudan başqa: onun paragrafı 900 px hündürdür. Viewport cəmi 600 px-dir, ona görə səhifənin çox hissəsi ekrandan kənardadır.',
  },
  {
    title: 'contain hasar çəkir',
    caption:
      'contain brauzerə söz verir ki, subtree öz içində qalacaq. layout: içəridəki heç nə kənardakını tərpətmir. style: counter-lər içəridə qalır. paint: box-dan kənara heç nə çəkilmir. size: ölçüsü uşaqlarına baxmır.',
  },
  {
    title: 'content-visibility: auto',
    caption:
      'İndi hər section-da layout, style və paint containment var. Section viewport-dan uzaq olanda brauzer həm də size containment əlavə edir və onun məzmununun layout və paint-ini ötürür.',
  },
  {
    title: 'Placeholder ölçüsü',
    caption:
      'Ötürülən section-da size containment var, ona görə uşaqları ona height verə bilmir. contain-intrinsic-size birini verir: 300 px, əsl section qədər, ki scrollbar düzgün qalsın.',
  },
  {
    title: 'Script yox, rendering qərar verir',
    caption:
      'Hansı section-ların viewport-a yaxın olduğu rendering update zamanı hesablanır. Ona görə script nəyisə ölçməzdən əvvəl bir frame gözləyir.',
  },
  {
    title: 'Yeddi section ötürüldü',
    caption:
      '0-dan 4-ə qədər section-lar ekrandadır və ya ona yaxındır, ona görə layout və paint olundular. Qalan yeddisi ötürüldü: checkVisibility onların məzmununu render olunmamış kimi göstərir.',
  },
  {
    title: 'Sonuncu section 300 deyir',
    caption:
      'Onun paragrafı 900 px hündürdür, amma heç kim onu layout etməyib. Size containment ilə offsetHeight placeholder-i qaytarır: 300 px.',
  },
  {
    title: 'main placeholder-ləri toplayır',
    caption:
      'main 12 × 300 = 3600 px-dir. Səhifənin layout-u hər ötürülən section-un placeholder-ini işlətdi və onun subtree-sinə heç girmədi. Hər section-da minlərlə node olan səhifədə vaxt məhz burada gedir.',
  },
  {
    title: 'Sonuncunu məcburən göstər',
    caption:
      'content-visibility: visible ötürməni və dörd hasarın hamısını götürür. Ölçünü oxumaq indi həmin subtree-nin əsl layout-unu məcbur edir.',
  },
  {
    title: 'İndi 900-dür',
    caption: 'Altı section hələ də ötürülür. Sonuncu layout olundu və öz uşaqları onun height-ini təyin etdi: 900 px.',
  },
  {
    title: 'Səhifə böyüyür',
    caption:
      'main indi 3600 − 300 + 900 = 4200 px-dir. Placeholder-in əsl ölçüyə yaxın olmasının səbəbi bu sıçrayışdır: pis təxmin section render olunanda scrollbar-ı tərpədir.',
  },
  {
    title: 'auto yadda saxlayır',
    caption:
      '“auto 300px”-dəki auto section-un son render olunmuş ölçüsünü saxlayır. Section bir dəfə render olunub yenidən ekrandan çıxanda 300 px ilə yox, həmin ölçü ilə ötürülür, ona görə səhifə geri sıçramır.',
  },
]

export const legend = ['fokusda', 'render olunub · hasar var', 'ötürülüb · nəticə', 'məcburi layout', 'qərarsız · yoxdur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Adətən istənilən yerdəki dəyişiklik istənilən şeyi tərpədə bilər: hündürləşən paragraf ondan sonrakı hər
          şeyi aşağı itələyir, ona görə brauzer bütün sənədi layout və paint edir. <Code>contain</Code> subtree-nin öz
          içində qalacağına dair sözdür və hər söz brauzerə işin bir hissəsini ötürməyə imkan verir.{' '}
          <Code>content-visibility: auto</Code> bu sözlərdən istifadə edib bir addım da irəli gedir: subtree
          viewport-dan uzaq olduqca brauzer onu ümumiyyətlə layout və paint etmir, box isə{' '}
          <Code>contain-intrinsic-size</Code>-ın verdiyi <Term>placeholder ölçüsü</Term> ilə yer tutur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Dörd hasar">
            <Code>layout</Code>: içəridə baş verən heç nə kənardakını tərpədə bilməz, box isə absolute və fixed
            uşaqlar üçün containing block olur. <Code>paint</Code>: box-dan kənarda heç nə çəkilmir və hit-test
            olunmur. <Code>size</Code>: box boşmuş kimi ölçülür. <Code>style</Code>: counter-lər və quote-lar
            kənara sızmır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Ötürülüb">
            ekrandan kənardakı <Code>auto</Code> section-da dörd hasarın hamısı var; məzmunu layout, paint və
            hit-test olunmur, <Code>checkVisibility({'{'} contentVisibilityAuto: true {'}'})</Code> isə onlar üçün
            false qaytarır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Məcburi">
            ötürülən subtree-nin içindən ölçü soruşmaq və ya onu <Code>visible</Code>-a keçirmək brauzeri həmin
            subtree-ni elə o an layout etməyə məcbur edir: iş geri qayıdır, sadəcə daha pis anda.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'content-visibility: auto həmişə layout, style və paint containment tətbiq edir, box ötürüləndə isə size containment da əlavə edir.',
            'Hansı box-ların ötürüləcəyi rendering update zamanı, onların viewport-a məsafəsinə görə həll olunur. Ondan əvvəl işləyən script placeholder ölçülərini görür.',
            'contain-intrinsic-size: auto 300px box bir dəfə render olunana qədər 300 px, sonra isə son render olunmuş ölçüsünü işlədir.',
            'content-visibility: hidden box harada olursa olsun məzmunu həmişə ötürür. Box özü placeholder ölçüsü ilə layout-da qalır, məzmunu isə state-ini saxlayır.',
            'contain: strict size layout paint style deməkdir; contain: content isə layout paint style.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Paint containment kəsir">
            <Code>auto</Code> section-dan kənara çıxan dropdown-lar, tooltip-lər və focus ring-lər onun kənarında
            kəsilir, hətta o ekranda olanda belə. Kənara çıxan UI-ı contained subtree-dən kənarda saxla.
          </Trap>
          <Trap title="Pis placeholder scrollbar-ı tərpədir">
            Section placeholder-indən fərqli ölçüdə render olunanda aşağıdakı hər şey sürüşür və scrollbar sıçrayır.
            Əsl ölçüyə yaxın placeholder seç və <Code>auto</Code> açar sözünü saxla.
          </Trap>
          <Trap title="Ölçmək onu puç edir">
            Hər section-un içində <Code>offsetHeight</Code> və ya <Code>getBoundingClientRect()</Code> oxuyan kod
            həmin layout-ları onsuz da məcbur edir. Find-in-page, anchor link-lər və focus da ötürülən section-u
            render edir, bu da istədiyin şeydir.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            Script bir frame gözləyir, sonra ölçüləri oxuyur; içindəki yeganə vaxt asılılığı budur və üç işə
            salınmada eyni nəticəni verdi. Nümunə 800 × 600 viewport-da, default 8 px body margin ilə işləyir.
            “auto yadda saxlayır” addımı log olunmur, təsvir olunur: headless işə salınma scroll etmir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="box-da contain: size və 120 px-lik uşaq var. contain-intrinsic-size-dan əvvəl və sonra onun height-i nədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Size containment box-u sanki uşaqları yoxmuş kimi ölçür, ona görə paragraf 120 px olsa da, height 0-dır. contain-intrinsic-size boş box-a əvəzinə işlətmək üçün ölçü verir: 50 px hündürlük."
          />
          <Quiz
            filename="predict.html"
            question="tip 120 px aşağıda absolute yerləşib. card contain: paint almazdan əvvəl və sonra o haradadır və onu klikləmək olurmu?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Əvvəlcə tip initial containing block-dan ölçülür: top 120 və (50, 140) ona düşür. Paint containment card-ı onun containing block-u edir, ona görə o, 8 + 120 = 128-ə keçir və card-ın alt kənarında (108) kəsilir: nöqtə artıq ona düşmür."
          />
          <Quiz
            filename="predict.html"
            question="Ekrandakı box content-visibility: auto alır. Əvvəl və sonra (20, 100) altında nə var?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Box 50 px hündürdür, paragrafı isə 158 px-ə qədər daşır, ona görə (20, 100) əvvəlcə paragrafa düşür. auto ekranda olanda da paint containment tətbiq edir, daşan hissə kəsilir və artıq hit-test olunmur."
          />
        </div>
      </Section>
    </Article>
  )
}
