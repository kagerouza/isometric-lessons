import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Margin collapsing". Technical terms (margin, padding, border, block flow, BFC,
 * block formatting context, flow-root, flex, grid, overflow, background…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Block-lar düzülür, aralarında margin',
    caption:
      'Normal block flow-da a, b və box yuxarıdan aşağı düzülür. Üç şaquli margin elan olunub: a-nın aşağı, b-nin yuxarı və box-un içində kid-in yuxarı margin-i. Səhifə döşəmənin arxasından önünə doğru gedir.',
  },
  {
    title: 'İki margin qarşılaşır',
    caption:
      'a altında 30 px, b isə üstündə 20 px istəyir. İki margin-in arasında heç nə yoxdur: nə border, nə padding, nə məzmun. Belə toxunan margin-lərə adjoining deyilir.',
  },
  {
    title: 'Böyük olan qalib gəlir',
    caption:
      'Toxunan şaquli margin-lər ən böyüyü qədər olan bir margin-ə collapse olur. Aralıq 50 yox, 30-dur: b-nin 20-si a-nın 30-unun içinə sığır və heç nə əlavə etmir.',
  },
  {
    title: 'İlk uşağın margin-i',
    caption:
      'kid box-un ilk uşağıdır və margin-top: 24px-i var. box-un kid-dən yuxarıda nə border-i, nə padding-i, nə də məzmunu var, ona görə kid-in yuxarı margin-i box-un öz yuxarı margin-inə (0) toxunur.',
  },
  {
    title: 'Valideyndən qaçır',
    caption:
      'Toxunan margin-lər collapse olur, valideyn və uşaq olsa belə. Tək 24 px-lik margin box-dan kənarda qalır və box-un özünü 134-ə itələyir. box və kid eyni yuxarı kənarı paylaşır, tan background 134-dən başlayır.',
  },
  {
    title: 'Bir pixel padding onları ayırır',
    caption:
      'padding-top: 1px box-un yuxarı kənarı ilə kid-in margin-i arasına nəsə qoyur. Artıq toxunmurlar, ona görə collapse olmurlar: box 110-a qayıdır, kid-in margin-i onun içində qalır. border da eyni işi görür.',
  },
  {
    title: 'flow-root yeni BFC yaradır',
    caption:
      'Padding-i sil, əvəzinə display: flow-root qoy. box indi yeni block formatting context yaradır, margin-lər isə BFC-nin kənarından heç vaxt collapse olmur: uşaqlarının margin-ləri içəridə qalır.',
  },
  {
    title: 'Əlavə pixel-siz saxlanılır',
    caption:
      'box yenə 110-dan, kid isə düz 134-dən başlayır: 24 px-in hamısı box-un içindədir, heç bir padding əlavə olunmayıb. visible olmayan overflow, flex, grid və inline-block da BFC yaradır.',
  },
  {
    title: 'Mənfi margin',
    caption:
      'b-nin margin-top-u -10px olur. Mənfi margin itələmir, çəkir. O, yenə a-nın 30-una toxunur, ona görə ikisi yenə collapse olur, sadəcə başqa qayda ilə.',
  },
  {
    title: 'Ən böyük müsbət üstəgəl ən mənfi',
    caption:
      'Collapse ən böyük müsbət margin-i götürür və ən mənfisini üstünə gəlir: 30 + (-10) = 20. b 10 px yuxarı qalxır, box və kid də onun ardınca gedir.',
  },
  {
    title: 'Bütöv qayda',
    caption:
      'Şaquli margin-lər block flow-da toxunanda collapse olur: qardaşlar, valideyn ilə ilk və ya son uşaq, ya da boş box-un öz yuxarı və aşağı margin-i. Aradakı padding, border, məzmun və ya yeni BFC bunu dayandırır.',
  },
]

export const legend = ['bu addımın declaration-u', 'yeni BFC', 'sayılan margin', 'udulan margin', 'box və ya margin']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Block flow-da şaquli margin box-un sahib olduğu boşluq deyil. O, bir tələbdir: “burada ən azı bu qədər yer
          saxla.” İki belə tələb arada heç nə olmadan toxunanda brauzer ikisini də bir boşluqla, böyüyü qədər olan
          boşluqla ödəyir. Bu, <Term>margin collapse</Term>-dur. Qardaşlar arasında, valideyn ilə ilk və ya son uşağı
          arasında və boş box-un yuxarı və aşağı margin-ləri arasında baş verir. Təəccüblü olan valideyn halıdır:
          uşağın margin-i valideyndən kənara çıxa və əvəzində valideyni yerindən oynada bilər.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Collapse olmuş margin">
            ən böyük müsbət margin üstəgəl ən mənfi margin. 30 və 20 → 30; 30 və -10 → 20; -10 və -30 → -30.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Udulan margin">
            böyük margin-in içinə sığan və heç nə əlavə etməyən kiçik margin. Onu silsən, səhifədə heç nə dəyişməz.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Nə dayandırır">
            iki margin arasındakı istənilən şey: padding, border, bir sətir məzmun, clearance və ya yeni block
            formatting context-in kənarı (<Code>display: flow-root</Code>, <Code>visible</Code> olmayan{' '}
            <Code>overflow</Code>, <Code>inline-block</Code>, flex və grid item-lər).
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Yalnız şaquli (block istiqamətli) margin-lər collapse olur. Üfüqi margin-lər həmişə toplanır.',
            'Margin-lər yalnız eyni block formatting context-dəki box-lar arasında collapse olur. Flex və grid item-lər bir-biri ilə heç vaxt collapse olmur.',
            'Valideynin yuxarı border-i, yuxarı padding-i yoxdursa və uşaqdan əvvəl heç nə yoxdursa, valideynin yuxarı margin-i ilk uşağınınkı ilə collapse olur.',
            'Valideynin height-i auto-dursa və aşağı border-i və ya padding-i yoxdursa, aşağı margin-i son uşağınınkı ilə collapse olur.',
            'Height-i, padding-i və border-i olmayan boş box öz yuxarı və aşağı margin-lərini içindən collapse etdirir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Kartı yerindən oynadan başlıq">
            Kartın əvvəlindəki yuxarı margin-li <Code>h2</Code> bütün kartı aşağı itələyir, kartın background-u isə
            boşluqdan sonra başlayır. Karta <Code>display: flow-root</Code> və ya padding ver, ya da başlığın yuxarı
            margin-ini sil.
          </Trap>
          <Trap title="BFC box qardaşları ilə yenə collapse olur">
            <Code>flow-root</Code> margin-lərin yalnız öz kənarından, yəni box ilə uşaqları arasından keçməsini
            dayandırır. İki qardaş <Code>flow-root</Code> box-un margin-ləri bir-biri ilə yenə collapse olur, çünki
            ikisi də valideynin context-ində dayanır.
          </Trap>
          <Trap title="Flex-ə keçmək aralıqları dəyişir">
            Block-lardan ibarət sütunu <Code>display: flex; flex-direction: column</Code>-a çevirmək collapse-u
            dayandırır, aralıqlar böyük margin-dən cəmə qədər böyüyür. Flex və grid layout-larda <Code>gap</Code>-a
            üstünlük ver.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            Nümunə <Code>body {'{'} margin: 0 {'}'}</Code> qoyur, ona görə <Code>getBoundingClientRect().top</Code>{' '}
            səhifənin yuxarısından ölçülür. a 0-dan 40 px-ə qədərdir, ona görə a→b aralığı b-nin top-u çıxılsın 40-dır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="Yuxarıda 20, aşağıda 30 margin-i olan boş div a ilə b arasındadır. Aralıq nə qədərdir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Boş div-in height-i, padding-i və border-i yoxdur, ona görə öz yuxarı və aşağı margin-ləri toxunur və onun içindən collapse olur, sonra da hər iki tərəfdəki a və b ilə. Hamısı bir margin-ə çevrilir: ən böyüyü, 30."
          />
          <Quiz
            filename="predict.html"
            question="a-nın margin-bottom-u 30, b-nin margin-top-u -50-dir. b haradan başlayır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Ən böyük müsbət üstəgəl ən mənfi: 30 + (-50) = -20. b a-nın aşağı kənarından (40) 20 px yuxarıda, 20-dən başlayır və a-nın üstünə düşür."
          />
          <Quiz
            filename="predict.html"
            question="Eyni iki margin, 30 və 20. Valideyn flex sütununa çevrilməzdən əvvəl və sonra aralıq nə qədərdir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Block flow-da margin-lər 30-a collapse olur. Flex item-ləri block formatting context yox, flex container yerləşdirir və onların margin-ləri heç vaxt collapse olmur: 30 + 20 = 50."
          />
        </div>
      </Section>
    </Article>
  )
}
