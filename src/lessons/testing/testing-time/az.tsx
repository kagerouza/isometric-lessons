import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Testing time". Technical terms (clock, session, fake timer, boundary, timezone, DST, test…)
 * stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Səhv vahiddə bir gün',
    caption:
      'DAY 86,400-dür: saniyə ilə bir gün. Date.now() millisaniyə sayır, ona görə session 24 saat yox, 86.4 saniyə sonra bitir.',
  },
  {
    title: 'Real clock ilə test',
    caption:
      'Birinci test Date.now()-da session yaradır və dərhal onun bitib-bitmədiyini soruşur. İki çağırış arasında təxminən 0 ms keçir.',
  },
  {
    title: 'Etibarlıdır, çünki vaxt keçməyib',
    caption:
      '0 ms-lik session hər iki vahiddə etibarlıdır, ona görə test keçir. Bug 86 saniyədən sonra görünür və bu test o ana heç çatmır.',
  },
  {
    title: 'Clock-u ötür',
    caption:
      'expired() now-u default-u Date.now() olan parametr kimi qəbul edir. Production onu bir argument-lə çağırır; test-lər gözləmədən istədikləri vaxtı verir.',
  },
  {
    title: 'Bir saatdan sonra bitib',
    caption:
      'Bir saat 3,600,000 ms-dir, 86,400-dən çox böyük. expired() true qaytarır və test fail olur: bug bir saniyə də gözləmədən tapıldı.',
  },
  {
    title: 'Boundary-nin bir az içində',
    caption:
      '23 saatda session hələ etibarlı olmalıdır. Deyil. Limit-in bir az içini test etmək çox aşağı qoyulmuş limit-i tutur.',
  },
  {
    title: 'Bir az kənarında',
    caption:
      '25 saatda expired() true-dur, olmalı olduğu kimi. Bu pass qazanılıb, amma tək olsaydı bug-ı gizlədərdi: hər boundary-nin hər iki tərəfini test et.',
  },
  {
    title: 'Vaxt input-dur',
    caption:
      'Cari vaxta istənilən argument kimi bax: onu inject et və hər limit-dən bir az əvvəl və sonra test et. Fake timer-lər setTimeout və Date üçün eynisini edir.',
  },
]

export const legend = [
  'real clock, indi işləyir',
  'inject olunmuş vaxt',
  'həqiqəti deyən yoxlama',
  'bug / kodun qazanmadığı pass',
  'heç yoxlanmayıb / hələ işləməyib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>Date.now()</Code> oxuyan kodun gizli input-u var: cari vaxt. Real clock işlədən test yalnız işlədiyi anı
          yoxlaya bilər, o da demək olar ki, həmişə “indi”dir. Önəmli hallar (limit-dən bir az əvvəl, bir az sonra, ay
          sonu, DST dəyişikliyi) heç vaxt qarşıya çıxmır. <Term>Vaxtı input</Term> et: onu ötür və ya clock-u əvəz et,
          test-in yoxladığı anları özün seç.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Real clock">
            yalnız “indi”ni test edir. Real vaxtı gözləmək test-ləri yavaş, boundary yaxınlığındakı test-ləri isə flaky
            edir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Inject olunmuş clock">
            default-u <Code>Date.now()</Code> olan <Code>now</Code> parametri və ya ötürülən <Code>clock</Code> obyekti.
            Production kodu dəyişmir; test-lər istənilən vaxtı verir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Fake timer-lər">
            dəyişə bilmədiyin kod üçün <Code>Date</Code>, <Code>setTimeout</Code> və digərlərini əvəz edir. Sonra{' '}
            <Code>tick(ms)</Code> vaxtı dərhal irəli çəkir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Boundary-lər">
            hər limit üçün bir az içini və bir az kənarını test et. Çox aşağı və ya çox yuxarı limit onlardan birində
            fail olur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Heç vaxt real clock üzərində assert etmə. Vaxtı ötür və ya clock-u fake et.',
            'Hər limit-in hər iki tərəfini test et: 24 saatlıq expiry üçün 23 və 25 saat, hansı tərəfə aid olduğuna qərar verəndən sonra isə düz 24 saat.',
            'Vahidi constant-ın adında yaz: DAY_MS, TTL_SECONDS. Saniyə ilə millisaniyənin qarışması ən çox rast gəlinən vaxt bug-ıdır.',
            'UTC-də literal kimi yazılmış sabit tarixlər işlət və çətinlərini seç: ayın 31-i, 29 fevral, DST dəyişikliyi.',
            'Test-də heç vaxt sleep etmə. Fake timer bir günü bir mikrosaniyədə keçir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Node-un öz fake saatı">
            <Code>
              mock.timers.enable({'{'} apis: ['Date'], now: 0 {'}'})
            </Code>{' '}
            və sonra <Code>mock.timers.tick(ms)</Code> <Code>node:test</Code>-də saatı saxtalaşdırır (Node 26-da warning-siz). Bu
            nümunə isə vaxtı inject edir ki, saat görünən input olsun və istənilən runner-də işləsin. Jest və Vitest-də{' '}
            <Code>useFakeTimers()</Code> və <Code>setSystemTime()</Code> var; Sinon-da fake timer-lər var.
          </Trap>
          <Trap title="Timezone də input-dur">
            <Code>getMonth()</Code> və <Code>toLocaleDateString()</Code> maşının zonasından asılıdır, ona görə test
            laptop-unda keçib CI-da fail ola bilər. UTC method-larını işlət və ya test run-ı üçün <Code>TZ</Code> təyin
            et.
          </Trap>
          <Trap title="Tez işlədiyi üçün keçən test-lər">
            Nəsə yaradıb bir an sonra onu yoxlayan test, expiry test-in sürdüyündən uzun olduqca, expiry nə olursa olsun
            keçir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node 26-da <Code>node:test</Code> və vaxtsız ✔ / ✖ sətirləri çap edən kiçik reporter ilə işləyir.
            Real clock test-i <Code>Date.now()</Code> oxuyur, amma nəticəsi nə vaxt işlədiyindən asılı deyil.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu test-ləri bug-lı expired() üçün approve edərdinmi? Runner nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Hər ikisi sınıq kodda keçir: 25 saat hər iki limit-dən o yandadır, yeni session isə hər ikisinin içində. Bug-ın yaşadığı 86 saniyə ilə 24 saat arasındakı vaxtı heç nə yoxlamır. Limit-in bir az içində, 23 saatda test əlavə et."
          />
          <Quiz
            filename="predict.js"
            question="addMonth() bir təqvim ayı əlavə edir. Hansı test-lər keçir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="setUTCMonth günü saxlayır: 31 fevral 3 marta daşır. Bunu yalnız çətin tarix seçən test tapır; ayın 15-i heç vaxt tapmaz. Hədəf ayın son gününə qədər məhdudlaşdır."
          />
          <Quiz
            filename="predict.js"
            question="Qiymətlər 60 saniyədən sonra köhnəlir. Hansı test-lər keçir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Kod > işlədir, test isə düz 60 s-də köhnəlmə gözləyir. 59 və 61-dəki test-lər hər halda keçir; > və >= arasında yalnız boundary-nin özündəki test qərar verir. Nəyi nəzərdə tutduğuna qərar ver, sonra o test-i yaz."
          />
        </div>
      </Section>
    </Article>
  )
}
