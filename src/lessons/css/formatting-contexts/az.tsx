import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Formatting contexts". Technical terms (formatting context, BFC, block, inline, line
 * box, float, flow-root, overflow, margin, inline-block, flex item…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Block box-lar düzülür',
    caption:
      'box və next block-level-dir, ona görə block flow-da iştirak edir: biri o birinin altında, hər biri container-i qədər enli. Bütün səhifə üçün bu block formatting context-i (BFC) root element qurur.',
  },
  {
    title: 'Inline box-lar sıraya düzülür',
    caption:
      'Chip-lər inline-level-dir. box-un içində cümlədəki sözlər kimi bir line box-da yan-yana dayanırlar. box-da yalnız inline məzmun var, ona görə onu inline formatting context-də yerləşdirir.',
  },
  {
    title: 'Float axından çıxır',
    caption:
      'float: left 100 × 100 box-u normal flow-dan çıxarır və sol kənara itələyir. O, artıq block flow-da yer tutmur, amma ətrafındakı məzmun yenə ona yer açmalıdır.',
  },
  {
    title: 'Sətirlər float-un ətrafından keçir',
    caption:
      'Float olan yerdə line box-lar qısalır, ona görə chip-lər 0 və 60 yox, 100 və 160-dan başlayır. Inline flow float-lara həmişə yer açır.',
  },
  {
    title: 'Valideyn float-u görmür',
    caption:
      'box cəmi 20 px hündürdür: height-i axındakı məzmundan, bir sətir chip-dən gəlir. 100 px-lik float axında deyil, ona görə aşağıdan 80 px kənara sallanır.',
  },
  {
    title: 'Block-lar da float-u görmür',
    caption:
      'next y 20-dən, düz box-un altından başlayır və box-u bütün 800 px boyu, float-un altından uzanır. Eyni BFC-dəki block box-lar float-lar üçün yerini dəyişmir; yalnız onların line box-ları dəyişərdi.',
  },
  {
    title: 'next-ə flow-root',
    caption:
      'display: flow-root next-ə yeni BFC yaratdırır. BFC root-un border box-u ətrafdakı context-in float-ları ilə üst-üstə düşə bilməz.',
  },
  {
    title: 'Float-un yanına keçir',
    caption:
      'Ona görə next float-un yanında dayanmaq üçün daralır: x 100, width 700. Sidebar float-u ilə əsas sütun üst-üstə düşmədən yan-yana belə yaşayır.',
  },
  {
    title: 'box-a flow-root',
    caption:
      'İndi box display: flow-root alır. Float-lar içində olduqları BFC-yə aiddir, BFC root isə bütün float-larını saxlamaq üçün böyüyür.',
  },
  {
    title: 'Float saxlanılır',
    caption:
      'box indi 100 px, float-un tam hündürlüyü qədərdir. Clearfix yox, əlavə element yox: valideynin float-larını əhatə etməsinin təmiz yolu yeni BFC-dir.',
  },
  {
    title: 'next yenə tam enlidir',
    caption:
      'Float artıq box-un içində bitir, ona görə next-in yanında heç nə qalmır. O, y 100-dən başlayır və yenə bütün 800 px-i tutur.',
  },
  {
    title: 'BFC nə edir',
    caption:
      'Yeni BFC möhürlənmiş layout otağıdır. Float-larını saxlayır, kənardakı float-larla üst-üstə düşmür və uşaqlarının margin-ləri onun kənarından heç vaxt collapse olmur.',
  },
  {
    title: 'Onu nə yaradır',
    caption:
      'display: flow-root, visible olmayan overflow, inline-block, float və absolute box-lar, flex və grid item-lər, table cell-lər və contain: layout və ya paint. Yan təsiri olmayan yeganəsi flow-root-dur.',
  },
]

export const legend = ['bu addımın declaration-u', 'formatting context', 'nəticə', 'kənara çıxan float', 'adi box']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Hər box-u hansısa <Term>formatting context</Term> yerləşdirir: uşaqlarını yerləşdirmək üçün qaydalar
          toplusu. <Term>Block formatting context</Term>-də (BFC) block box-lar şaquli düzülür və şaquli margin-ləri
          collapse ola bilər. <Term>Inline formatting context</Term>-də inline box-lar sətrə sığmayanda keçən line
          box-larda yan-yana axır. Float-lar da BFC-də yaşayır: yanlarındakı line box-ları qısaldırlar, amma block
          box-lara toxunmurlar. <em>Yeni</em> BFC yaradan box özünü möhürləyir: içində olanlar, float-lar və margin-lər
          də daxil, içəridə qalır, kənardakı float-lar isə onun üstünə düşə bilmir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Yeni BFC yaradır">
            root element; <Code>display: flow-root</Code>; <Code>visible</Code> və <Code>clip</Code> olmayan{' '}
            <Code>overflow</Code>; <Code>inline-block</Code>; float-lar və absolute positioned box-lar; flex və grid
            item-lər; table cell-lər; <Code>contain: layout</Code> və ya <Code>paint</Code>; multi-column
            container-lər.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Kənara çıxan float">
            float-u ilə eyni BFC-də olan valideyn ölçüsünü yalnız axındakı məzmundan alır, ona görə float onun
            altından sallanıb növbəti box-a keçə bilər.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Yeni BFC nə edir">
            float-larını saxlamaq üçün böyüyür; border box-unu kənardakı float-lardan uzaq saxlayır; uşaqlarının
            margin-lərinin onun kənarından collapse olmasına imkan vermir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Bütün uşaqları inline-level olan container onları inline formatting context-də yerləşdirir; block və inline uşaqlar qarışıqdırsa, inline hissələr anonim block box-lara bükülür.',
            'width və height span kimi non-replaced inline box-lara tətbiq olunmur. inline-block box-u ölçü qəbul edən atomic inline edir.',
            'Float-lar eyni BFC-dəki line box-ları qısaldır. O BFC-dəki block box-lar isə sanki float yoxmuş kimi yerləşir.',
            'BFC root-un height-i (height: auto ilə) içindəki float-ları da əhatə edir.',
            'Margin-lər yalnız eyni BFC-dəki box-lar arasında collapse olur, ona görə BFC root-un uşaqları onunla collapse ola bilmir, amma BFC root özü qardaşları ilə yenə collapse olur.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Float həlli kimi overflow: hidden">
            <Code>overflow: hidden</Code> BFC yaratdığı üçün float-ları saxlayır, amma kənara çıxan hər şeyi, məsələn
            focus ring-i və ya dropdown-u da kəsir. <Code>display: flow-root</Code> yalnız BFC hissəsini edir.
          </Trap>
          <Trap title="Köhnə clearfix">
            <Code>::after {'{'} content: ''; display: block; clear: both {'}'}</Code> float-lardan sonra clear olunmuş
            box əlavə edərək işləyir. Float-ları saxlayır, amma margin collapse-u dayandırmır. flow-root onu əvəz edir.
          </Trap>
          <Trap title="Float-un yanındakı BFC daralır">
            Float-un yanındakı <Code>flow-root</Code> və ya <Code>overflow: auto</Code> box qalan yerə sığmaq üçün
            kiçilir. Onun həmin yerə sığmayan sabit width-i varsa, əvəzində float-un altına düşür.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            Nümunə <Code>body {'{'} margin: 0 {'}'}</Code> qoyur və <Code>.box</Code>-a <Code>font-size: 0</Code>{' '}
            verir, ona görə line box istənilən maşında düz chip-lərin 20 px-i qədərdir. <Code>offsetLeft</Code> body-dən
            ölçülür.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="box-da yalnız float var. overflow: hidden-dan əvvəl və sonra height-i nə qədərdir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Axında məzmun olmadığı üçün box 0 px hündürdür və float ondan sallanır. overflow: hidden box-u yeni BFC edir, BFC root isə float-larını saxlamaq üçün böyüyür: 80."
          />
          <Quiz
            filename="predict.html"
            question="Hər iki qardaş display: flow-root-dur. 30 və 20 margin-ləri yenə collapse olurmu?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="flow-root box-un öz kənarını uşaqlarının margin-lərindən möhürləyir. a və b özləri isə body-nin BFC-sində hələ də qardaşdır, ona görə margin-ləri böyüyünə collapse olur."
          />
          <Quiz
            filename="predict.html"
            question="Boş span-in width: 100px-i var. display: inline-block-dan əvvəl və sonra eni nə qədərdir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="span non-replaced inline box-dur: width ona tətbiq olunmur, məzmunu olmadığı üçün eni 0-dır. inline-block kimi öz ölçüsü olan bir atomic box kimi yerləşir: 100."
          />
        </div>
      </Section>
    </Article>
  )
}
