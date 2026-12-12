import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Errors that lose their stack". Technical terms (Error, stack, throw, catch, cause, promise,
 * handler, rejection, microtask, callback…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'String throw etmək',
    caption:
      'readConfig "config missing" string-ini throw edir. throw istənilən dəyəri qəbul edir, amma yalnız Error obyektləri yarananda stack yazır. String sadəcə mətndir.',
  },
  {
    title: 'catch yalnız mətn alır',
    caption:
      'Handler string-i alır və başqa heç nə: nə tip, nə stack, nə sətir. Böyük tətbiqdə "config missing" istənilən yerdən gələ bilər.',
  },
  {
    title: 'JSON.parse real error throw edir',
    caption:
      'load-un içində JSON.parse SyntaxError throw edir. Bu Error obyektidir, ona görə 14-cü sətrə işarə edən stack-i və nəyin səhv olduğunu dəqiq deyən mesajı var.',
  },
  {
    title: 'catch yeni error throw edir',
    caption:
      'catch bloku tutduğu error-u nəzərə almır və yenisini throw edir. Yeni stack 16-cı sətrə, catch-in özünə işarə edir. SyntaxError atılır, səbəbi də onunla birlikdə.',
  },
  {
    title: 'Handler nəyi bilir, niyəni yox',
    caption:
      'Handler "load failed" və cause undefined görür. Yükləmənin alınmadığını bilir, input-un 1-ci mövqedə pis olduğunu yox. AI-ın yazdığı catch blokları bug-ları məhz belə itirir.',
  },
  {
    title: 'cause orijinalı saxlayır',
    caption:
      'Eyni rethrow, amma { cause: err } SyntaxError-u yeni error-un içinə qoyur. Yeni error nəyin alınmadığını deyir; altındakı isə niyə.',
  },
  {
    title: 'Handler zənciri alır',
    caption:
      'e.message nəyin alınmadığını, e.cause.message isə niyəsini deyir. e.cause.stack hələ də 26-cı sətrə işarə edir. console.log(e) cause zəncirini də çap edir.',
  },
  {
    title: 'Boş catch onu udur',
    caption:
      'Birinci save() reject olur və .catch(() => {}) onu heç nə etmədən handle edir. Nə log, nə trace: çağıran save alınmış kimi davam edir.',
  },
  {
    title: 'İkinciyə heç kim qulaq asmır',
    caption:
      'İkinci save() handler olmadan reject olur. Node hələ bunu bildirmir: kod bu tick-də sonradan .catch əlavə edə bilər.',
  },
  {
    title: 'Sinxron kod əvvəl bitir',
    caption:
      'Son sətir 4-ü çap edir, rejection isə hələ gözləyir. Node handle olunmamış rejection-ları yalnız sinxron kod və microtask-lar bitəndən sonra yoxlayır.',
  },
  {
    title: 'unhandledRejection onu bildirir',
    caption:
      'Node ikinci üçün unhandledRejection işə salır. Listener olmasaydı, Node prosesi çökdürərdi, bu da daha təhlükəsiz default-dur. Birinci rejection heç yerdə görünmür.',
  },
  {
    title: 'Sübutu saxla',
    caption:
      'Error obyektləri throw et, wrap edəndə həmişə { cause } ötür və promise-i sadəcə susdurmaq üçün catch etmə. Boş catch atılmış bug report-dur.',
  },
]

export const legend = [
  'indi throw və ya handle olunur',
  'Error, hələ toxunulmamış',
  'handler-ə tam çatır',
  'faydalı hissəsi itmiş halda çatır',
  'atılıb və ya heç bildirilməyib',
  'handler təxmin etməli qalır',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Error</Term> obyekti sübutdur: tip, mesaj və yarandığı anda yazılmış <Term>stack</Term>. Error-un
          keçdiyi hər yer (<Code>throw</Code>, <Code>catch</Code>, promise) bu sübutu saxlaya və ya ata bilər. Bug
          report yalnız “load failed” deyirsə, yolda hansısa kod səbəbin vacib olmadığına qərar verib.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Error olmayan şeyi throw etmək">
            string-lərin və adi obyektlərin stack-i yoxdur. Handler onların haradan gəldiyini bilə bilmir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="cause-suz wrap etmək">
            yeni error köhnəsini əvəz edir. Onun stack-i catch blokuna işarə edir, orijinal mesaj və stack isə garbage
            olur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="cause ilə wrap etmək">
            <Code>{'new Error(msg, { cause: err })'}</Code> orijinalı içində saxlayır. Node və brauzerlər zənciri çap
            edir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Udulmuş promise-lər">
            <Code>{'.catch(() => {})'}</Code>, async callback-li <Code>forEach</Code> və ya heç kimin await etmədiyi
            promise: rejection heç yerə getmir, ya da sonra səbəbdən uzaqda unhandled rejection kimi çıxır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Error obyektləri (və ya subclass-ları) throw et, heç vaxt string və ya adi obyekt yox.',
            'Catch edib yenidən throw edəndə tutduğun error-u { cause } kimi ötür. Öz mesajın nəyin alınmadığı haqda olsun.',
            'catch bloku üç işdən birini görməlidir: error-u handle et, yenidən throw et və ya stack-i ilə log et.',
            'Hər promise await olunur, qaytarılır və ya real iş görən .catch alır.',
            'Proses səviyyəsində unhandledRejection / uncaughtException log-u saxla, amma hər qeydə düzəldilməli bug kimi bax.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Yalnız err.message-i log etmək">
            <Code>console.error(err.message)</Code> çox vaxt ən az faydalı olan bir sətri çap edir. Error-un özünü log
            et ki, stack və cause zənciri də onunla gəlsin.
          </Trap>
          <Trap title="forEach gözləmir">
            <Code>forEach</Code> callback-inin qaytardığı promise-lərə məhəl qoymur, ona görə ətrafdakı{' '}
            <Code>try/catch</Code> onların rejection-larını heç vaxt görmür. <Code>await</Code> ilə{' '}
            <Code>for…of</Code> və ya <Code>Promise.all</Code> istifadə et.
          </Trap>
          <Trap title="Çökmək susmaqdan yaxşıdır">
            Node 15-dən bəri unhandled rejection prosesi çökdürür. Yalnız log edən listener prosesi naməlum vəziyyətdə
            işlətməyə davam etdirir. Log et, sonra çıx və supervisor onu yenidən başlatsın.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə yalnız ilk frame-i və ya mesajı çap edir ki, çıxış sənin path-dən asılı olmasın. Node 20 ilə
            işlət.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Hər forEach callback-i throw edir. catch onları görürmü? Nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="forEach hər async callback-i çağırır və qaytardığı promise-ə məhəl qoymur, ona görə try bloku error-suz bitir. Hər iki rejection unhandled olur və sonra bildirilir. await ilə for…of olsaydı, catch 'bad 1'-i alardı."
          />
          <Quiz
            filename="predict.js"
            question="parsePrice-ı təsdiqləyərdinmi? Price string olanda handler nə öyrənir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="JSON düzgündür; əsl error TypeError-dur: toFixed is not a function, çünki price string-dir. Rethrow onu atır və günahı input-a yazır. Təsdiqləmə: { cause: err } ötür və təxminini yox, nəyin alınmadığını de."
          />
          <Quiz
            filename="predict.js"
            question="Kod code və message olan obyekt throw edir. Üç sətir nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Adi obyekt Error deyil: stack-i yoxdur və faydalı toString-i olmadığı üçün string-ə çevriləndə [object Object] verir. Error throw et və caller-lərə lazımdırsa onun üzərində code təyin et."
          />
        </div>
      </Section>
    </Article>
  )
}
