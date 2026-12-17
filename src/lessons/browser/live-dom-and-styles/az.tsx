import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Elements: the live DOM and the cascade". Technical terms (DOM, Elements, Styles, Computed,
 * cascade, selector, specificity, rule, inline…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Server-in göndərdiyi',
    caption: 'HTML-də səbətdə bir <li> var. Bu fayl dəyişmir: View source və Network panelinin Response tab-ı hər ikisi məhz bu byte-ları göstərir.',
  },
  {
    title: 'Script səhifəni dəyişir',
    caption: 'app.js HTML parse olunduqdan sonra işləyir və ikinci <li>-ni əlavə edir. Server-dəki fayl dəyişmədi; tab-dakı document dəyişdi.',
  },
  {
    title: 'View source: yenə bir element',
    caption: 'page.source() document-in response body-sini oxuyur, View source-un göstərdiyinin eynisini. Bir <li> sayır: script-lər sonra nə etsə də, source dəyişmir.',
  },
  {
    title: 'Elements: canlı DOM',
    caption: 'Elements paneli DOM-u elə indiki halında göstərir: iki element. HTML ilə səhifə uyğun gəlməyəndə istifadəçinin nə gördüyü barədə həqiqət Elements-dədir.',
  },
  {
    title: 'Styles: uyğun gələn hər rule',
    caption: 'Note-u seç, Styles bölməsi ona aid hər declaration-ı ən spesifik rule-dan başlayaraq, faylı və sətri ilə siyahıya alır. Yalnız bir color qalib gələ bilər.',
  },
  {
    title: 'Qalib və üstündən xətt çəkilənlər',
    caption: '#cart + .note-da id var, ona görə .note və p-ni udur. DevTools uduzanların üstündən xətt çəkir; burada overridden kimi çap olunur. Səhifə teal rəngini işlədir.',
  },
  {
    title: 'Typo overridden deyil, invalid-dir',
    caption: 'colr property deyil, ona görə brauzer declaration-ı parse edərkən atır. DevTools onun üstündən xətt çəkmir, xəbərdarlıq ikonu qoyur: onu heç bir rule udmayıb.',
  },
  {
    title: 'Computed: son dəyər',
    caption: 'Computed tab-ı hər property-nin sonda aldığı bir dəyəri rgb()-yə çevrilmiş göstərir. “Niyə” yox, yalnız “nə” lazım olanda əvvəl Computed-u oxu.',
  },
  {
    title: 'Siçansız :hover',
    caption: ':hov düyməsi state-i məcbur edir ki, onun rule-ları görünsün. Hover rule-u uyğun gəlir və uduzur: .note:hover #cart + .note-dan az spesifikdir, ona görə hover heç vaxt onu tomato etmir.',
  },
]

export const legend = ['indi işdədir', 'sakit duran fayl və ya node', 'qalib, səhifənin işlətdiyi', 'invalid, atılıb', 'overridden, üstündən xətt çəkilib']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Göndərdiyin HTML yalnız başlanğıcdır. Brauzer onu canlı obyektlərdən ibarət ağaca, <Term>DOM</Term>-a parse edir
          və bundan sonra script-lər, framework-lər və extension-lar bu ağacı dəyişir. <Term>View source</Term> gələn
          byte-ları göstərir; <Term>Elements</Term> paneli ağacı indiki halında. Style-lar üçün <Term>Styles</Term> bölməsi
          seçilmiş elementə uyğun gələn hər declaration-ı cascade sırası ilə siyahıya alır və hansının qalib gəldiyini
          işarələyir. <Term>Computed</Term> yalnız nəticəni göstərir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Source">
            response body. Gəldikdən sonra heç dəyişmir, ona görə script-in etdiyi heç nəyi izah edə bilməz.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Elements">
            canlı DOM. Sağ klik → Inspect bura gətirir və burada etdiyin dəyişikliklər səhifəni dəyişir (reload-a qədər).
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Styles">
            faylı və sətri ilə uyğun gələn hər rule. Uduzanların üstündən xətt çəkilir; invalid declaration-larda
            xəbərdarlıq ikonu olur. Rule-a Sources-da keçmək üçün fayl adına klik et.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Computed">
            hər property üçün bir son dəyər, həll olunmuş halda (rənglər rgb, uzunluqlar px). Hansı rule-un təyin etdiyini
            görmək üçün property-ni aç.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Styles bölməsini oxumaq">
        <p>
          Rule-lar ən spesifikdən başlayaraq sıralanır, ən yuxarıda <Code>element.style</Code> (inline style-lar və
          script-in <Code>el.style</Code> ilə təyin etdiyi hər şey). Üstündən xətt çəkilmiş declaration yuxarıdakı başqa
          birinə, ya da aşağıdakı <Code>!important</Code>-a uduzub; xəbərdarlıq ikonu olan declaration heç vaxt valid
          olmayıb (səhv yazılmış property, yanlış tipdə dəyər), ona görə onu udmaq lazım gəlməyib. <Code>:hov</Code>{' '}
          düyməsi <Code>:hover</Code>, <Code>:focus</Code> və başqa state-ləri məcbur edir ki, siçanı tərpətmədən onların
          rule-larını görəsən. Specificity-nin özü{' '}
          <LessonLink course="css" slug="specificity">
            CSS kursunda
          </LessonLink>{' '}
          izah olunur; bu dərs DevTools-un artıq hesabladığı cavabı oxumaq haqqındadır.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'İstifadəçinin gördüyünü View source-da yox, Elements-də debug et: script-lər və framework-lər yüklənmədən sonra DOM-u dəyişir.',
            'Style tətbiq olunmayanda əvvəl declaration-ı Styles-da tap: üstündən xətt uduzduğunu, xəbərdarlıq ikonu heç vaxt valid olmadığını bildirir.',
            'Yalnız son dəyər lazımdırsa Computed-u, səbəbi bilmək lazımdırsa Styles-ı oxu.',
            'Siçanın arxasınca qaçmaq əvəzinə :hover və ya :focus-u :hov düyməsi ilə məcbur et.',
            'Elements və Styles-dakı dəyişikliklər reload-da itir: düzəliş işləyən kimi onu source-a köçür.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="“Amma HTML düzdür”">
            Network panelinin Response tab-ı və View source HTML-i heç bir script işləməzdən əvvəlki halında göstərir.
            React və ya Vue app-ı çox vaxt demək olar boş <Code>&lt;div id="root"&gt;</Code> göndərir: klik edə biləcəyin hər
            şey brauzerdə qurulub və onu yalnız Elements göstərir.
          </Trap>
          <Trap title="Sona rule əlavə etmək onu qalib etmir">
            Sıra yalnız eyni dərəcədə spesifik selector-lar arasında bərabərliyi pozur. Quiz 3 faylın sonuna{' '}
            <Code>.note {'{'} color: red {'}'}</Code> əlavə edir və o yenə <Code>#cart + .note</Code>-a uduzur; Styles bölməsi
            bunu kimsə ship etməzdən əvvəl deyir.
          </Trap>
          <Trap title="Console-un göstərdiyi">
            Nümunə localhost:5300-də xidmət olunan kiçik saytdır və headless Edge-də açılır. <Code>run.js</Code> brauzerə
            DevTools pəncərəsinin verdiyi sualların eynisini, eyni Chrome DevTools Protocol üzərindən verir:{' '}
            <Code>page.styles()</Code> <Code>CSS.getMatchedStylesForNode</Code>-dur, <Code>page.force()</Code> isə{' '}
            <Code>:hov</Code> toggle-ının çağırdığıdır. Çap etdiyi sətirlər bölmənin sətirləridir; DevTools-un xətt çəkdiyi
            və ya xəbərdarlıq göstərdiyi yerlərdə “overridden” və “invalid” yazılıb.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Script note.style.color = 'red' təyin edir. Styles bölməsi note üçün nəyi siyahıya alır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="el.style inline style yazır, DevTools onu ən yuxarıda element.style kimi göstərir. O, stylesheet-in .note rule-unu udur və onun üstündən xətt çəkilir. HTML faylında hələ də style atributu yoxdur: yalnız canlı DOM-da var."
          />
          <Quiz
            filename="predict.js"
            question="Az spesifik rule !important işlədir. Hansı declaration qalib gəlir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="!important declaration-lar specificity-dən asılı olmayaraq adi olanları udur, ona görə .note qalib gəlir, daha spesifik #cart + .note-un isə üstündən xətt çəkilir, baxmayaraq ki DevTools onu yenə birinci göstərir."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiq edərdinmi? Note-u qırmızı etmək üçün faylın sonuna .note { color: red } əlavə edir."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. Sonda olmaq yalnız bərabərliyi pozur, #cart + .note isə daha spesifikdir, ona görə yeni rule-un üstündən xətt çəkilir və note teal qalır. Styles bölməsi bunu bir klikdə göstərir; başqa rule əlavə etmə, selector-u düzəlt."
          />
        </div>
      </Section>
    </Article>
  )
}
