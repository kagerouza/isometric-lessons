import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Cascade layers". Technical terms (cascade layer, @layer, layer, unlayered, !important,
 * specificity, selector, declaration, insertRule…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Üç layer, əvvəlcədən adlandırılıb',
    caption:
      '@layer reset, base, theme; sıranı bir dəfəlik təyin edir: hər ad özündən əvvəlkilərdən güclüdür. Layer-dən kənardakı hər şey sonuncudan sonra gələn daha bir layer sayılır.',
  },
  {
    title: 'base layer-ində id',
    caption: '#go.btn (1, 1, 0) xal alır, bu faylın ən güclü selector-udur. O, base layer-ində yaşayır.',
  },
  {
    title: 'theme layer-ində sadə a',
    caption: 'a (0, 0, 1) xal alır. Eyni layer-də #go.btn-ə asanlıqla uduzardı. O, theme layer-ində yaşayır.',
  },
  {
    title: 'Layer sırası specificity-ni üstələyir',
    caption:
      'Layer-lər specificity-dən əvvəl müqayisə olunur. theme base-dən sonra gəlir, ona görə theme-dəki a qalib gəlir və id onunla heç müqayisə olunmur. Yaşıl.',
  },
  {
    title: 'Bütün layer-lərdən kənar rule',
    caption: 'insertRule a { color: red; }-i sheet-in sonuna, heç bir @layer-dən kənarda əlavə edir. O, unlayered sırasına qoşulur.',
  },
  {
    title: 'Unlayered hər layer-i üstələyir',
    caption:
      'Adi declaration-lar üçün unlayered stillər sonuncu layer-in önündə durur. Heç bir layer-də olmayan sadə a hər iki layer-li rule-u üstələyir. Qırmızı.',
  },
  {
    title: '!important sıraları çevirir',
    caption:
      'theme-ə important declaration qoşulur. Important declaration-ların öz yarışı var və orada sıra tərsinə çevrilir: unlayered ən zəif, ilk layer ən güclüdür.',
  },
  {
    title: 'Narıncı',
    caption:
      'Importance layer-lərdən əvvəl soruşulur, ona görə istənilən important declaration unlayered qırmızı da daxil olmaqla bütün adi declaration-ları üstələyir. orange yeganə important-dır.',
  },
  {
    title: 'reset-də !important',
    caption: 'reset adi stillər üçün ən zəif layer-dir. Important olanlar üçün isə indi ən öndə dayanır.',
  },
  {
    title: 'Boz: ilk layer qalib gəlir',
    caption:
      'Important declaration-lar arasında əvvəlki layer qalib gəlir. reset və ya base layer-i [hidden] { display: none !important } kimi bir neçə rule-u özündən sonrakı hər şeydən qoruya bilər.',
  },
  {
    title: 'İki sıra, güzgü əksi',
    caption:
      'Adi: unlayered theme-i, theme base-i, base reset-i üstələyir. Important: reset base-i, base theme-i, theme unlayered-i üstələyir. Specificity yalnız qalib layer-in içində önəmlidir.',
  },
]

export const legend = ['layer, bu yarış üçün sıralanıb', 'bu addımın declaration-u', 'tətbiq olunur', 'kənara düşüb', 'hələ yarışır']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Cascade layer</Term> heç bir selector oxunmamışdan əvvəl bir qrup rule-a verdiyin yerdir. Cascade
          layer-ləri origin və importance-dən dərhal sonra, specificity-dən isə əvvəl soruşur. Ona görə daha güclü
          layer-dəki declaration, selector-larından asılı olmayaraq, daha zəif layer-dəki istənilən declaration-u
          üstələyir. Layer-ləri sıralar kimi təsəvvür et, ən zəifi arxada: property üçün declaration-u olan ən ön
          sıra qalib gəlir, specificity isə yalnız həmin sıranın içindəki declaration-ları sıralayır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Layer sırası">
            hər adın ilk dəfə göründüyü yerlə təyin olunur, adətən bir <Code>@layer a, b, c;</Code> ifadəsində.
            Sonrakı adlar daha güclüdür. Heç bir layer-də olmayan rule-lar hamısından sonra gələn bir gizli layer
            yaradır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="!important">
            important declaration-lar öz yarışlarında yarışır və orada sıra tərsinə çevrilir: ilk layer ən güclü,
            unlayered stillər ən zəifdir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Kənara düşüb">
            daha zəif layer-dəki declaration və ya hər hansı important declaration olduqda adi declaration. Onun
            specificity-si heç gündəmə gəlmir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Adi declaration-lar: unlayered sonuncu layer-i, o da özündən əvvəlkini üstələyir, ta birinciyə qədər.',
            'Important declaration-lar: ilk layer sonrakıları üstələyir, bütün layer-lər isə unlayered-i.',
            'İstənilən important declaration layer-lər müqayisə olunmamışdan əvvəl istənilən adi declaration-u üstələyir.',
            'Layer-in yeri adı ilk dəfə görünəndə təyin olunur; eyni adlı sonrakı @layer block-ları onu yerindən tərpətmədən ona rule əlavə edir.',
            'İç-içə layer-lər (@layer a { @layer b {} }) valideynlərinin içində sıralanır və kənardan a.b adlanır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Layer-siz qalan third-party CSS">
            Öz kodunu layer-lərə qoyub kitabxananı layer-siz saxlasan, kitabxana sənin hər rule-unu üstələyir. Onu
            layer-ə import et: <Code>@import url(lib.css) layer(vendor);</Code>.
          </Trap>
          <Trap title="İlk xatırlanma sıranı təyin edir">
            Əvvəlcədən <Code>@layer</Code> ifadəsi olmasa, sıra hansı block birinci parse olunursa, ona görə qurulur.
            Daha tez yüklənən fayl layer-i istədiyindən səssizcə zəif edə bilər.
          </Trap>
          <Trap title="utilities layer-ində !important">
            Gec gələn utilities layer-i adi declaration-larda qalib gəlir, amma onun rule-larını{' '}
            <Code>!important</Code> etmək onları ən zəif important-lara çevirir. Daha əvvəlki layer-dəki və ya
            reset-dəki important rule indi onları üstələyir.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            Script rule-ları <Code>insertRule</Code> ilə əlavə edir, ona görə hər log daha bir declaration
            qoşulandan sonrakı qalibi göstərir. Rənglər <Code>rgb()</Code> kimi qayıdır: orange{' '}
            <Code>rgb(255, 165, 0)</Code>, gray <Code>rgb(128, 128, 128)</Code>-dir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="utilities-dəki tək class components-dəki id və iki class-a qarşı. Hansı rəng?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="utilities components-dən sonra elan olunub, ona görə daha güclü layer-dir. .p #card .title.big-dən xeyli az xal alır, amma əvvəlcə layer-lər müqayisə olunur: qırmızı."
          />
          <Quiz
            filename="predict.html"
            question="Hər iki declaration important-dır. Biri layer-dədir, digəri id ilə layer-siz. Hansı rəng?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Important declaration-lar üçün sıra tərsinə çevrilir və hər layer unlayered stilləri üstələyir. Layer-dəki p id-ə xal verilməmiş qalib gəlir: qırmızı."
          />
          <Quiz
            filename="predict.html"
            question="theme iki dəfə, base isə aralarında bir dəfə görünür. Hansı rəng?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="theme birinci adlanır, ona görə ilk və ən zəif layer-dir, base isə ikinci gəlir. İkinci theme block-u mövcud layer-ə qoşulur, onu sona köçürmür: mavi."
          />
        </div>
      </Section>
    </Article>
  )
}
