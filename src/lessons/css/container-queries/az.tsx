import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Container queries". Technical terms (container query, container, containment, inline-size,
 * shrink-to-fit, inline-block, float, viewport, media query, content box, padding, flex…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Shrink-to-fit box-da bir card',
    caption:
      'wrap inline-block-dur, ona görə məzmunu qədər enlidir. card-ın da width-ini heç nə təyin etmir, ona görə o, width-ini içindəki media-dan alır: 300 px.',
  },
  {
    title: 'Container yoxdur, match da yoxdur',
    caption:
      'card 300 px enlidir, row isə block-dur. @container qaydası ancestor container axtardı və tapmadı, ona görə ölçülər nə olursa olsun, heç nəyə match olmur.',
  },
  {
    title: 'container-type: inline-size',
    caption:
      'Bu, card-ı query container edir və həm də inline-size containment tətbiq edir: card-ın width-i indi elə hesablanmalıdır ki, sanki onun heç bir uşağı yoxdur.',
  },
  {
    title: 'card 0-a qədər yığılır',
    caption:
      'Kənardan card-a heç kim width vermir, uşaqları isə artıq sayılmır. Ona görə card 0 px enlidir. media hələ də 300 px-dir və sadəcə overflow olur. Height-ə toxunulmur: yalnız inline ox hasara alınıb.',
  },
  {
    title: 'Hasar niyə lazımdır',
    caption:
      'Query container-in məzmununu yenidən stilləyə bilər. Əgər o məzmun container-in ölçüsünü də dəyişə bilsəydi, cavab sonsuzadək o yan-bu yana çevrilərdi. Containment dövrü qırır: width yalnız kənardan gəlir.',
  },
  {
    title: 'Ona kənardan width ver',
    caption:
      'Açıq width, onu uzadan block valideyn, grid track: container-ə bunlardan biri lazımdır. Burada script width: 300px qoyur.',
  },
  {
    title: 'Query card-dan soruşur',
    caption:
      'İndi @container qaydası öz container-ini tapır: row-un container-type-ı olan ən yaxın ancestor-u. card 300 px-dir, 400 px minimumdan azdır, ona görə row block olaraq qalır.',
  },
  {
    title: 'Container-i genişləndir',
    caption: 'Script width: 500px qoyur. Viewport-da heç nə dəyişmədi: yalnız container dəyişdi.',
  },
  {
    title: 'Query match olur',
    caption:
      '500 px min-width: 400px şərtini ödəyir, ona görə qayda tətbiq olunur və row display: flex hesablanır. Eyni component istənilən səhifədə, istənilən viewport-da eyni container width-ində dəyişəcək.',
  },
  {
    title: 'Ən yaxın container, ya da adlı biri',
    caption:
      'Adsız @container ən yaxın ancestor container-dən soruşur. Birinə container-name (və ya container: page / inline-size) ilə ad ver və daha yaxınları ötürmək üçün @container page (…) yaz.',
  },
  {
    title: 'cqi: container-dən gələn vahidlər',
    caption:
      '1cqi query container-in inline ölçüsünün 1 %-idir, content box üzrə ölçülür. Bu 500 px-lik card-da 10cqi 50 px-dir; card-ın ölçüsünü dəyiş, bütün cqi uzunluqları da ardınca gedəcək.',
  },
]

export const legend = ['bu addımın dəyişikliyi', 'query container', 'query match olur', 'card ölçülərkən nəzərə alınmır', 'adi box']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Media query viewport haqqında soruşur, onu isə səhifədəki heç nə ölçüləndirə bilməz.{' '}
          <Term>Container query</Term> element haqqında soruşur, element-lər isə adətən içlərindəki şeyə görə
          ölçülür. Query məzmunu yenidən stilləyə bilsəydi, məzmun da container-in ölçüsünü dəyişə bilsəydi, cavab öz
          quyruğunu qovardı. Ona görə <Code>container-type: inline-size</Code> iki iş görür: element-i query container
          edir və <Term>inline-size containment</Term> tətbiq edir, bu da layout-a element-in width-ini sanki onun heç
          bir uşağı yoxmuş kimi hesablamağı deyir. Width kənardan gəlməlidir: onu uzadan block valideyndən, grid və ya
          flex track-dən, ya da açıq <Code>width</Code>-dən.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Query container">
            <Code>container-type: inline-size</Code> (və ya <Code>size</Code>) olan istənilən element.{' '}
            <Code>@container</Code> qaydası stillədiyi element-in ən yaxın ancestor container-i ilə yoxlanır, heç vaxt
            element-in özü ilə yox.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Ölçülərkən nəzərə alınmır">
            container-in uşaqları yenə layout olunur və overflow ola bilər, amma artıq onun width-inə töhfə vermir.
            Shrink-to-fit container (inline-block, float, absolute, <Code>width: fit-content</Code> box) buna görə 0-a
            qədər yığılır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Query match olur">
            container-in width-i şərti ödəyən kimi qaydanın declaration-ları hər hansı başqa qayda kimi cascade-ə
            qoşulur. Container-in ölçüsünü dəyiş, viewport nə edirsə etsin, cavab dəyişir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'container-type: inline-size yalnız inline oxu saxlayır: height hələ də məzmundan gəlir. container-type: size hər ikisini saxlayır, ona görə container-ə kənardan height də lazımdır.',
            'Adsız @container ən yaxın ancestor container-i seçir. @container name (…) container-name-i həmin adı daşıyan ən yaxın ancestor-u seçir.',
            'container: page / inline-size container-name: page və container-type: inline-size üçün shorthand-dır.',
            'cqi, cqb, cqw, cqh, cqmin və cqmax query container-in content box-unun 1 %-idir. Container yoxdursa, kiçik viewport vahidlərinə qayıdırlar.',
            'Container özünə query göndərə bilməz: container-i wrapper-ə qoy və uşaqları stillə.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Yox olan sidebar">
            <Code>container-type</Code>-ı float və ya inline-block element-ə, yaxud <Code>flex: none</Code> olan flex
            item-ə qoy, o, 0 enə qədər yığılacaq. Ona width ver və ya container-i width-i kənardan təyin olunan
            valideynə köçür.
          </Trap>
          <Trap title="Query padding-i heç vaxt görmür">
            Ölçü şərtləri və cq vahidləri container-in content box-unu ölçür. Hər tərəfdə 20 px padding olan 440 px-lik
            border-box card 400 px kimi cavab verir.
          </Trap>
          <Trap title="Containment-in yan təsirləri var">
            Container-in məzmunu artıq onun intrinsic width-inə təsir etmir, ona görə fit-content valideynin, grid{' '}
            <Code>auto</Code> track-in və ya <Code>min-content</Code> hesablamasının içində o, uzun sözlərlə və ya enli
            şəkillərlə böyüməyi dayandırır. <Code>container-type</Code>-ı yalnız query-yə lazım olan yerə əlavə et.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            <Code>getBoundingClientRect().width</Code> used width-dir, ona görə 0 həqiqidir.{' '}
            <Code>getComputedStyle(row).display</Code> <Code>@container</Code> qaydasının tətbiq olunub-olunmadığını
            göstərir. Nümunə 800 × 600 viewport-da, default 8 px body margin ilə işləyir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="Float olunmuş sidebar container olur. O, nə qədər enli və nə qədər hündürdür?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Float shrink-to-fit-dir, inline-size containment isə deyir ki, uşaqları onun width-inə sayılmır, ona görə eni 0-dır. Yalnız inline ox saxlanılır: height hələ də 40 px-lik logo-dan gəlir."
          />
          <Quiz
            filename="predict.html"
            question="İki container, 600 px və 200 px enində. .a və .b nəyə hesablanır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Adsız query ən yaxın container-dən, cəmi 200 px olan inner-dən soruşur: .a block olaraq qalır. page adlı query inner-i ötürür və 600 px olan outer-dən soruşur: .b flex olur."
          />
          <Quiz
            filename="predict.html"
            question="bar 10cqi enindədir. Card böyüməzdən əvvəl və sonra hansı width-i log edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="cqi container-in content box-unu ölçür: 440 px-dən 40 px padding çıxanda 400 qalır, onun 10 %-i 40-dır. 640 px-də content box 600-dür, deməli 60."
          />
        </div>
      </Section>
    </Article>
  )
}
