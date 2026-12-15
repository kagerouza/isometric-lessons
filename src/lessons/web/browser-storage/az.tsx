import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Storage in the browser". Technical terms (localStorage, sessionStorage, IndexedDB, cookie,
 * origin, transaction, structured clone, storage event, quota, HttpOnly…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir origin, iki window',
    caption:
      'Server səhifə ilə birlikdə HttpOnly sid cookie-si qoyur. Səhifədə eyni origin-dən iframe var, o, ikinci tab-ı əvəz edir. Hər iki window-a storage listener qoyulur.',
  },
  {
    title: 'localStorage yalnız string saxlayır',
    caption:
      'setItem String(value) saxlayır. Obyekt "[object Object]" olur: id itir və heç bir error bunu demir. JSON.stringify(value) saxla, geri oxuyanda JSON.parse et.',
  },
  {
    title: 'IndexedDB sonra cavab verir',
    caption:
      'indexedDB.open() database yox, request qaytarır. Nəticə sonrakı task-da gəlir, ona görə script-in son sətri olan “idb: asked” birinci çap olunur. localStorage isə yazı bitənə qədər bloklayırdı.',
  },
  {
    title: 'O biri window yazını eşidir',
    caption:
      'Storage event bu localStorage-i paylaşan hər başqa same-origin window-da işləyir: burada iframe-də, adətən digər tab-larında. Yazan window onu heç vaxt almır, ona görə onun listener-i susur.',
  },
  {
    title: 'Transaction əsl Date saxlayır',
    caption:
      'Readwrite transaction-da put() obyektin structured clone-unu saxlayır, ona görə Date string kimi yox, Date kimi qayıdır. Map, Blob və typed array-lər də salamat qalır. Funksiyalar və DOM node-ları qalmır.',
  },
  {
    title: 'document.cookie HttpOnly-ni görmür',
    caption:
      'document.cookie-yə dəyər vermək bir cookie əlavə edir; oxumaq "k=v; k=v" string-i qaytarır. Orada theme var, sid yoxdur: HttpOnly cookie script-lərə görünmür və onu XSS-dən qoruyan da budur.',
  },
  {
    title: 'Hər request hər cookie-ni aparır',
    caption:
      'fetch("/api") Cookie header-ində hər iki cookie-ni göndərir, JavaScript-in oxuya bilmədiyi də daxil. Server onları hər request-də görür, lazım olsa da, olmasa da. localStorage və IndexedDB brauzerdən heç vaxt çıxmır.',
  },
  {
    title: 'Store-u etdiyi işə görə seç',
    caption:
      'localStorage: sinxron string-lər, təxminən 5 MB, bütün tab-lar üçün ortaq. sessionStorage: eyni API, hər tab-a bir. IndexedDB: asinxron, structured obyektlər, transaction-lar. Cookie-lər: kiçik, hər request ilə server-ə gedir.',
  },
]

export const legend = [
  'bu addımda diqqətdə',
  'brauzerdə saxlanılıb',
  'çatdı, salamat geri oxundu',
  'yazılarkən data itdi',
  'boşda, JS-dən gizli',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Brauzer hər <Term>origin</Term> (scheme + host + port) üçün bir neçə store saxlayır. Onlar hansını
          seçəcəyini həll edən üç şeydə fərqlənir: API sinxrondur, dəyər nə ola bilər və onu başqa kim görür, digər
          tab-lar, yoxsa server?
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="localStorage və sessionStorage">
            sinxron key → string map-ləri. Hər dəyər <Code>String()</Code>-dən keçir. Origin başına təxminən 5 MB.
            localStorage origin-in bütün tab-ları üçün ortaqdır və restart-dan sağ çıxır; sessionStorage bir tab-a və
            onun same-origin frame-lərinə aiddir, tab bağlananda bitir. localStorage-ə yazı yalnız digər window-larda{' '}
            <Code>storage</Code> event-i yaradır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="IndexedDB">
            object store-lardan ibarət asinxron database. Dəyərlər structured clone-dur (Date, Map, Blob, typed
            array-lər), hər oxu və yazı transaction-da olur, quota isə bir neçə megabayt yox, diskin bir payıdır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Cookie-lər">
            kiçikdir (hər biri təxminən 4 KB) və server-in gördüyü yeganə store-dur: brauzer onları uyğun request-lərə
            qoşur. <Code>document.cookie</Code> jar üzərində string API-dir və HttpOnly cookie-lər orada yoxdur. Onların
            atributları{' '}
            <LessonLink course="web" slug="cookies">
              Cookies and sessions
            </LessonLink>{' '}
            dərsindədir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'localStorage-ə yazanda JSON.stringify, oxuyanda JSON.parse (try içində); olmayan key undefined yox, null qaytarır.',
            'localStorage hər çağırışda main thread-i bloklayır. Onu kiçik ayarlar üçün saxla; böyük və ya tez-tez yazılan şeyləri IndexedDB-yə qoy.',
            'IndexedDB transaction-ı gözləyən request qalmayan kimi commit olur. Onun ortasında başqa heç nəyi (fetch, setTimeout) await etmə.',
            'Session token-ları HttpOnly cookie-lərdə saxlanmalıdır: səhifədəki istənilən script, inject olunanlar da daxil, localStorage-i oxuya bilər.',
            'Burada hər şey origin-ə bağlıdır: http://localhost:3000 və http://localhost:5173-ün storage-i ayrıdır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Storage event yazanı buraxır">
            O, digər tab-lar sinxron olsun deyə var (hər yerdən logout, cart badge-ni yeniləmək). Eyni tab-da ona
            güvənən kod heç vaxt işləmir. Nümunə ikinci tab kimi same-origin iframe istifadə edir: headless Edge əsl
            ikinci tab üçün lazım olan popup-ı bloklayır, event isə frame-lərə də eyni cür çatır.
          </Trap>
          <Trap title="sessionStorage kopyalanır, paylaşılmır">
            Səninkindən window.open ilə açılan tab sənin sessionStorage-inin kopyası ilə başlayır, sonra ikisi ayrılır. Same-origin
            iframe isə öz tab-ının sessionStorage-ini birbaşa paylaşır.
          </Trap>
          <Trap title="Private mode və silinmə">
            Private window-dakı storage o bağlananda silinir, disk dolanda isə brauzer{' '}
            <Code>navigator.storage.persist()</Code> edilməmiş origin-lərin IndexedDB data-sını silə bilər. Ona server-in
            bildiyinin cache-i kimi bax.
          </Trap>
          <Trap title="Nümunə nəyi göstərir">
            Node server səhifəni və HttpOnly cookie-ni göndərir, sonra növbəti request-in Cookie header-ini çap edir;
            səhifə headless Edge-də, http://localhost üzərindən işləyir. Output beş run-da eyni qaldı.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="localStorage-dəki sayğac artırılır, user üçün isə null saxlanılır. Nə log olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="count '1' string-i kimi saxlanılıb, ona görə += 1 birləşdirir: '11'. setItem('user', null) 'null' string-ini saxlayır, o isə null deyil. Yalnız heç vaxt yazılmamış key null qaytarır."
          />
          <Quiz
            filename="predict.html"
            question="Readwrite transaction-ın ortasında kod 10 ms-lik timeout-u await edir. Nə log olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Transaction yalnız öz request-ləri gözləyəndə və ya onların callback-ləri işləyəndə aktiv qalır. Timeout zamanı gözləyən heç nə yox idi, ona görə commit oldu. İkinci put TransactionInactiveError atır; əvəzində yeni transaction aç."
          />
          <Quiz
            filename="predict.html"
            question="localStorage eyni key altında əvvəl 4 MiB, sonra 5 MiB string alır. Nə log olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Edge origin başına, key-lər daxil, təxminən 5 milyon simvola icazə verir. 4 MiB x sığır; 5 MiB üstəgəl key sığmır, ona görə setItem QuotaExceededError atır və köhnə 4 MiB-lik dəyər qalır."
          />
        </div>
      </Section>
    </Article>
  )
}
