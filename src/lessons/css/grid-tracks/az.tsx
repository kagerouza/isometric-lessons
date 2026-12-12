import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Grid tracks and placement". Technical terms (grid, track, fr, minmax, auto-placement,
 * span, gap, cursor, free space, dense…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Üç sütun track-i',
    caption:
      'Grid 700 px enindədir və üç sütunu var: biri 100 px-də sabit, sonra 1fr və 2fr. Track xanaların bir sütunu (və ya sətri) deməkdir. Hələ heç nə ölçülməyib.',
  },
  {
    title: 'Sabit track-lər birinci gedir',
    caption:
      'Brauzer əvvəlcə başqalarına baxmadan ölçə bildiyi track-ləri ölçür: 100px sadəcə 100 px-dir. 700-dən qalan hər şey free space-dir, burada 600 px.',
  },
  {
    title: 'fr qalanı bölür',
    caption:
      'fr track-lər yalnız free space-i, çəkiyə görə bölür. 1fr + 2fr 600 px-in üç payıdır, deməli bir fr 200 px-dir: 1fr track 200, 2fr track 400 alır.',
  },
  {
    title: 'Xanaları ölç',
    caption:
      'a, b və c 1-ci sətrin üç sütununda dayanır, ona görə onların eni track-lərin enidir. getBoundingClientRect 100, 200 və 400 qaytarır.',
  },
  {
    title: 'minmax() hədləri qoyur',
    caption:
      'Orta track minmax(250px, 1fr) olur: 1fr kimi elastikdir, amma heç vaxt 250 px-dən dar olmur. Onun aldığı fr payı, 200 px, bu minimumdan aşağıdır.',
  },
  {
    title: 'Minimumdan aşağı düşən track donur',
    caption:
      'Payı minimumundan az olan elastik track minimumda sabitlənir və bölgüdən çıxarılır. İndi 2fr track qalanı bölür: 700 − 100 − 250 = 350.',
  },
  {
    title: 'Yenidən ölçüldü',
    caption:
      'İndi enlər 100, 250 və 350-dir. 2fr track artıq ortadakının iki qatı deyil: fr nisbətləri yalnız hər fr track öz minimumundan yuxarı olanda qorunur.',
  },
  {
    title: 'Auto-placement sırayla doldurur',
    caption:
      'Heç bir item harada duracağını demir, ona görə auto-placement xanaları mənbə sırası ilə, sətir-sətir gəzir. a, b və c 1-ci sətri tutdu. Növbə d-dədir: 2-ci sətir, 1-ci sütun.',
  },
  {
    title: 'e növbəti xananı tutur',
    caption: 'Placement cursor-u bir xana sağa keçir: e 2-ci sətrin 2-ci sütununa gedir. Bu sətirdə hələ bir xana boşdur.',
  },
  {
    title: 'w-yə iki xana lazımdır',
    caption:
      'w-də grid-column: span 2 var. 2-ci sətirdə bircə sütun qalıb, ona görə sığmır. Cursor 3-cü sətrə keçir və w 1-ci və 2-ci sütunları tutur. Ötürülən xana boş qalır.',
  },
  {
    title: 'f heç vaxt geri qayıtmır',
    caption:
      'Cursor yalnız irəli gedir, ona görə f boşluğa sığsa da, w-dən sonra 3-cü sətrin 3-cü sütununa düşür. Mövqelər bunu təsdiqləyir: w (0, 100)-də, f (350, 100)-də.',
  },
  {
    title: 'Ölçmə və yerləşdirmə ayrıdır',
    caption:
      'Placement item-in hansı xanaları tutduğunu, track sizing isə o xanaların nə qədər böyük olduğunu həll edir. grid-auto-flow: dense cursor-a geri qayıdıb belə boşluqları doldurmağa icazə verir.',
  },
]

export const legend = ['ölçülür və ya yerləşdirilir', 'sütun track-i', 'ölçüldü', 'yerləşdirilmiş item', 'ötürülən xana']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Grid iki ayrı iş görür. <Term>Track sizing</Term> hər sütunun eni və hər sətrin hündürlüyünü həll edir:
          əvvəlcə sabit ölçülər, sonra <Code>fr</Code> track-lər <Code>minmax()</Code>-in qoyduğu hədlər daxilində
          qalanı bölür. <Term>Placement</Term> isə hər item-in hansı xanaları tutduğunu həll edir: açıq xətlər
          olmadıqda auto-placement cursor-u xanaları mənbə sırası ilə gəzir və heç vaxt geri qayıtmır. Grid-i oxuyanda
          bu iki işi bir-bir gör.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Track">
            xanaların bir sütunu və ya sətri. Ölçüsü <Code>grid-template-columns</Code> / <Code>-rows</Code>-dan, grid-in
            özü yaratdığı sətirlər üçün isə <Code>grid-auto-rows</Code>-dan gəlir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Free space">
            container ölçüsü çıxılsın sabit track-lər, məzmuna görə ölçülən track-lər və gap-lər. Yalnız bu hissə{' '}
            <Code>fr</Code> track-lərə, çəkilərinə mütənasib paylanır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Boşluq (hole)">
            növbəti item sığmadığı üçün cursor-un keçib getdiyi xana. Default sparse yerləşdirmədə boş qalır;{' '}
            <Code>grid-auto-flow: dense</Code> sonrakı item-lərə onu doldurmağa imkan verir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Sabit və məzmuna görə ölçülən track-lər əvvəl ölçülür; fr track-lər gap-lərdən sonra qalanı bölür.',
            'Bir fr = free space ÷ ümumi fr çəkisi. Payı minimumundan az olan elastik track minimumda donur və qalan yenidən bölünür.',
            'minmax(min, max) track-i məhdudlaşdırır. Adi 1fr əslində minmax(auto, 1fr)-dir: məzmununun minimum enindən aşağı kiçilmir.',
            'Auto-placement mənbə sırası ilə sətir-sətir gedir (grid-auto-flow: row). Sığmayan item cursor-u irəli aparır; sparse yerləşdirmədə cursor heç vaxt geri qayıtmır.',
            'Açıq xətləri olan item-lər əvvəl yerləşdirilir; auto-placed item-lər onların ətrafından axır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="1fr “bir bərabər pay” demək deyil">
            <Code>1fr</Code> sütunundakı uzun söz və ya enli şəkil onu genişləndirir, çünki track-in minimumu{' '}
            <Code>auto</Code>-dur. Sütunlar bərabər qalmalıdırsa, <Code>minmax(0, 1fr)</Code> yaz.
          </Trap>
          <Trap title="Gap-lər fr-dən əvvəl çıxılır">
            <Code>gap</Code> free space deyil. 500 px-lik grid-də üç sütun və iki 10 px gap track-lərə 500 yox, 480 px
            saxlayır.
          </Trap>
          <Trap title="dense görünən sıranı dəyişir">
            <Code>grid-auto-flow: dense</Code> boşluqları sonrakı item-lərlə doldurur, ona görə vizual sıra artıq mənbə
            sırasına uyğun gəlmir. Klaviatura focus-u və screen reader-lər yenə mənbəni izləyir.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            <Code>getBoundingClientRect</Code> border box-u qaytarır, ona görə padding və border olmadıqda xananın eni
            track-in enidir. Mövqelər grid-in küncündən götürülür, ona görə 8 px body margin nəzərə alınmır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="10 px gap-li və 200px 1fr 1fr sütunlu 500 px grid. Hər xananın eni nə qədərdir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Əvvəlcə sabit track və iki gap çıxılır: 500 − 200 − 20 = 280 px free space, 140-lıq iki pay."
          />
          <Quiz
            filename="predict.html"
            question="Birinci xanada 300 px enli uşaq var. minmax(0, 1fr)-dən əvvəl və sonra track-lərin eni nədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="1fr minmax(auto, 1fr) deməkdir, auto isə məzmunun minimumudur: 300 px. O track 300-də donur, digəri qalan 100-ü alır. Minimum 0 olanda heç nə donmur, ona görə iki pay bərabərdir və uşaq kənara daşır."
          />
          <Quiz
            filename="predict.html"
            question="Dərsdəki grid, grid-auto-flow: dense ilə. İndi w və f hara gedir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="w yenə 2-ci sətirdəki bircə boş xanaya sığmır, ona görə 3-cü sətrə gedir. Amma dense yerləşdirmə hər item üçün axtarışı ilk xanadan başlayır, ona görə f 2-ci sətrin 3-cü sütunundakı boşluğu doldurur."
          />
        </div>
      </Section>
    </Article>
  )
}
