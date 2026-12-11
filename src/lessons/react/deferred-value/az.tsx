import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "useDeferredValue". Technical terms (deferred value, render, urgent render,
 * background render, commit, memo, props, state, component, mount…) stay in English, as do code and labels.
 */

export const steps: StepCopy = [
  {
    title: 'Mount: hələ gecikmə yoxdur',
    caption: 'İlk render-də göstəriləcək köhnə dəyər yoxdur, ona görə useDeferredValue sadəcə text-i qaytarır. İkisi də "".',
  },
  {
    title: 'Yavaş list render olur',
    caption: 'List üç row render edir. Hər Row qəsdən 20 ms yandırır: yazı yolundan kənara çıxarmaq istədiyimiz ağır hissə budur.',
  },
  {
    title: 'Commit',
    caption: 'Boş input və üç row ekrana çatır. Səhifə boş dayanıb, növbəti düyməni gözləyir.',
  },
  {
    title: '"a" yaz',
    caption: 'Input event-i setText("a") çağırır. Klaviatura düyməsi urgent update-dir: React onu dərhal, ən yüksək prioritetlə render edəcək.',
  },
  {
    title: 'Urgent render: query geridə qalır',
    caption:
      'App text = "a" ilə işləyir. Urgent render zamanı useDeferredValue köhnə dəyəri qaytarır, ona görə query hələ də "". Gecikmə budur.',
  },
  {
    title: 'memo list-i keçir',
    caption:
      'List query = "" alır, keçən dəfəki kimi. memo props-ları müqayisə edir, bərabər tapır və List-i, üç yavaş row-u da keçir. List-in memo ilə bükülməsi buna görə vacibdir.',
  },
  {
    title: 'Commit: input dərhal yenilənir',
    caption: 'Urgent render demək olar vaxt aparmadı. Ekran input-da dərhal "a" göstərir, yanında isə köhnə list.',
  },
  {
    title: 'Background render başlayır',
    caption: 'Commit-dən dərhal sonra React ikinci, aşağı prioritetli render başladır. İndi useDeferredValue yeni dəyəri qaytarır: query = "a".',
  },
  {
    title: 'Row-lar fasilələrlə render olur',
    caption:
      'List, Row 1 və Row 2 "a" üçün render olur. Component-lər arasında React daha təcili iş gözləyib-gözləmədiyini yoxlayır. Hələlik heç nə yoxdur.',
  },
  {
    title: '"ab" kəsir',
    caption:
      '30 ms-də növbəti düymə gəlir. React background render-i Row 3-dən əvvəl atır: yarımçıq "a" list-i tullanır və heç vaxt ekrana çatmır.',
  },
  {
    title: '"ab" üçün urgent render',
    caption:
      'text = "ab", query isə yenə "", "a" yox: deferred value yalnız background render commit olanda irəli gedir, "a" render-i isə heç vaxt commit olmadı.',
  },
  {
    title: 'Commit: input "ab" göstərir',
    caption: 'memo list-i yenə keçir, ona görə commit anidir. Yazı heç vaxt yavaş row-u gözləmədi.',
  },
  {
    title: 'Yenə background render',
    caption:
      'query = "ab" ilə təzə aşağı prioritetli render başlayır. O, "a"-nı birbaşa ötür: istifadəçinin artıq dəyişdiyi mətn üçün list çəkməyin mənası yoxdur.',
  },
  {
    title: 'Üç row-un hamısı render olur',
    caption: 'Bu dəfə heç nə kəsmir. List və üç yavaş row "ab" üçün başa çatır.',
  },
  {
    title: 'Commit: list çatır',
    caption: 'Row-lar indi "ab #1", "ab #2", "ab #3" göstərir. Deferred value text-ə çatdı və gecikmə bitdi.',
  },
]

export const legend = ['indi render olur', 'bu dəfə render olub', 'memo keçib', 'növbədə / geridə qalır']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>useDeferredValue(value)</Code> sənə geridə qala bilən surət verir. Orijinalın hər update-i indi bir yox,{' '}
          <Term>iki render</Term> yaradır:
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Urgent render">
            yeni dəyərlə dərhal işləyir, amma deferred surət hələ köhnəni saxlayır. Yalnız deferred surətdən asılı olan
            hər şeyi keçmək olar, ona görə bu render sürətlidir və input dərhal yenilənir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Background render">
            həmin commit-dən sonra, deferred surət yeni dəyərə keçmiş halda başlayır. O, dayandırıla biləndir: başqa
            update gəlsə, React bitməmiş işi atır və ən son dəyərlə yenidən başlayır.
          </KeyItem>
        </KeyList>
        <p>
          Deferred value yalnız background render <Term>commit</Term> olanda irəli gedir. Ona görə nümunədə query ""-dən
          birbaşa "ab"-yə keçir: "a" list-i heç vaxt bitmədi, deməli heç vaxt mövcud olmadı.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Urgent render zamanı useDeferredValue əvvəlki dəyəri qaytarır. Ondan sonrakı background render-də yenisini qaytarır.',
            'Yavaş hissə urgent render-də keçilməlidir: onu memo ilə bük və ona yalnız deferred value ötür.',
            'Background render-lər component-lər arasında yol verir. Urgent update onları kəsir və yarımçıq iş atılır.',
            'Mount zamanı geridə qalmağa bir şey yoxdur, ona görə deferred value dəyərin özünə bərabərdir, ikinci arqument kimi initialValue verməsən.',
            'Sabit gecikmə yoxdur. Debounce-dan fərqli olaraq, sürətli cihaz demək olar dərhal çatır, yavaş cihaz isə sadəcə daha çox geridə qalır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="memo-nu unutmaq">
            memo olmadan yavaş list urgent render-də yenə render olur, köhnə query ilə, və yazı əvvəlki kimi yavaş qalır.
            Əlavə render üçün ödəyirsən, heç nə qazanmırsan.
          </Trap>
          <Trap title="Yeni obyekt ötürmək">
            <Code>{'useDeferredValue({ sort: \'asc\' })'}</Code> hər render-də yeni obyekt alır, ona görə React hər dəfə
            dəyişiklik görür və hər update-dən sonra background render planlaşdırır. Primitive-lər ötür, ya da render-dən
            kənarda yaradılmış obyektlər.
          </Trap>
          <Trap title="Köhnə nəticələri işarəsiz göstərmək">
            Surət geridə qalanda list köhnə mətnin nəticələrini göstərir. <Code>query !== text</Code> müqayisə et və list-i
            solğunlaşdır ki, istifadəçi təzə nəticələrin gəldiyini bilsin.
          </Trap>
          <Trap title="Tək ağır component-i bölmək olmur">
            React component-lər arasında yol verir, bir component-in içində yox. 200 ms çəkən tək component yenə 200 ms
            bloklayır. İşi kiçik component-lərə böl, buradakı row-lar kimi.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="memo yoxdur: “a” yazanda List nə log edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Mount List &quot;&quot; log edir. Yazı urgent render yaradır, orada query hələ &quot;&quot;-dir; memo olmadığı üçün List onsuz da yenidən render olur. Sonra background render &quot;a&quot; ilə işləyir."
          />
          <Quiz
            question="initialValue: mount zamanı nə log olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="İkinci arqument olanda ilk render həmin initialValue-dan istifadə edir və React dərhal sonra real dəyərlə background render planlaşdırır. Onsuz mount yalnız Results &quot;cats&quot; log edərdi."
          />
          <Quiz
            question="Hər render-də yeni obyekt: bir klikə neçə render düşür?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Obyekt literal-ı hər render-də yeni dəyərdir, ona görə deferred surət heç vaxt dəyərə bərabər olmur. Hər klik urgent render, sonra isə çatmaq üçün background render yaradır. Primitive ilə klikə bir render düşərdi."
          />
        </div>
      </Section>
    </Article>
  )
}
