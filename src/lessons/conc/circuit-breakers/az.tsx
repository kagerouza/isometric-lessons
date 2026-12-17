import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Circuit breakers". Technical terms (circuit breaker, closed, open, half-open, cooldown,
 * timeout, retry, fallback, cache…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Çökmüş asılılıq',
    caption:
      'charge() t = 60-a qədər xəta verən ödəniş API-ni təmsil edir. now saniyələrlə saxta saatdır, ona görə nümunə 90 saniyəlik çağırışları dərhal keçə bilir.',
  },
  {
    title: 'Breaker olmadan hər çağırış gözləyir',
    caption:
      'Hər 10 saniyədən bir çağırış, t = 0-dan 90-a qədər. Altısı xəta verir, dördü uğurlu olur, onunun hamısı API-yə çatır. Production-da hər xəta istifadəçinin gözlədiyi tam timeout-dur.',
  },
  {
    title: 'Breaker closed başlayır',
    caption:
      'breaker(charge) eyni funksiyanı əhatə edir. Closed o deməkdir ki, çağırışlar birbaşa keçir, o isə ardıcıl xətaları sayır. limit 3, cooldown 30 saniyədir.',
  },
  {
    title: 'Üç xəta onu açır',
    caption:
      't = 0, 10 və 20-də çağırış keçir və xəta verir. Üçüncü xəta limitə çatır: breaker open olur və vaxtı, t = 20-ni qeyd edir.',
  },
  {
    title: 'Open tez xəta verir',
    caption:
      't = 30 və 40-da cooldown keçməyib, ona görə breaker API-ni çağırmadan dərhal qayıdır. Çağıran cavabını timeout-dan sonra yox, indi alır.',
  },
  {
    title: 'Half-open bir çağırışa sınamağa icazə verir',
    caption:
      't = 50-də 30 saniyə keçib. Breaker half-open olur və bu bir çağırışı test kimi buraxır. API hələ də çökmüş vəziyyətdədir, ona görə bir xəta onu dərhal yenidən open edir.',
  },
  {
    title: 'Bərpadan sonra hələ də open',
    caption:
      'API t = 60-da qayıdır, amma breaker t = 50-də yenidən açılıb, ona görə t = 60 və 70 yenə rədd olunur. Qiyməti budur: breaker bərpanı yalnız sınaqla öyrənir.',
  },
  {
    title: 'Uğurlu test onu bağlayır',
    caption:
      't = 80-də növbəti test çağırışı keçir və uğurlu olur. Breaker closed olur, xəta sayını sıfırlayır və adi trafik yenidən axır.',
  },
  {
    title: '10 yerinə 6 çağırış',
    caption:
      't = 90-da çağırış birbaşa keçir. Breaker vasitəsilə API-yə cəmi 6 çağırış çatdı, rədd olunan 4-ü isə heç nəyə başa gəlmədi: nə timeout, nə də çökmüş servisə yük.',
  },
  {
    title: 'Nəyi dəyişirsən',
    caption:
      'Breaker yavaş xətaları tez xətalara çevirir və çətinlik çəkən servisə bərpa olmaq üçün yer verir. Əvəzində işləyə biləcək bəzi çağırışlar xəta verir: onlara fallback, cache-dəki cavab və ya aydın xəta ver.',
  },
]

export const legend = [
  'breaker-in indiki vəziyyəti',
  'çağırışlar seriyası, onun hit sayı',
  'çağırış uğurlu oldu / API işləyir',
  'çağırış xəta verdi / breaker open / API çökmüş',
  'tez rədd olundu, heç göndərilmədi',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Asılılıq çökəndə ona edilən çağırışlar tez xəta vermir: timeout-a qədər asılı qalır. Ona ehtiyacı olan hər
          request indi o qədər müddət connection, worker və istifadəçi tutur, sənin servisin də onunla birlikdə
          yavaşlayır. <Term>Circuit breaker</Term> çağırışın qarşısında durur və son xətaları yadda saxlayır. Ardıcıl
          kifayət qədər xətadan sonra bir müddət çağırmağı dayandırır və dərhal xəta verir, sonra asılılığın qayıdıb
          qayıtmadığını görmək üçün bir test çağırışını buraxır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Closed">
            çağırışlar keçir. Ardıcıl xətalar sayılır, uğur isə sayı sıfırlayır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Open">
            cooldown keçənə qədər çağırışlar asılılığa toxunmadan dərhal xəta verir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Half-open">
            bir test çağırışına icazə verilir. Uğur breaker-i bağlayır; xəta onu daha bir cooldown üçün yenidən açır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Ardıcıl xətaları (və ya pəncərə üzrə xəta faizini) say və uğurda sıfırla; xətaları heç vaxt əbədi sayma.',
            'Həmişə geri yol olsun: half-open vəziyyəti olmayan open breaker prosesi restart edənə qədər open qalır.',
            'Half-open-da dəqiq bir çağırış burax. Sınağı ilk await-dən əvvəl tutulmuş kimi işarələ.',
            'Tez xətaya faydalı cavab ver: cache-dəki dəyər, sadələşdirilmiş cavab və ya aydın "sonra yenidən cəhd et".',
            'Timeout-larla birləşdir: breaker xətaları sayır, əbədi asılı qalan çağırış isə heç vaxt xəta sayılmır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Request başına yox, asılılıq başına bir breaker">
            Request handler-in içində yaradılan breaker hər dəfə closed başlayır və heç vaxt açılmır. Onu qoruduğu
            client-in yanında bir dəfə yarat.
          </Trap>
          <Trap title="Open breaker-in arxasında retry-lar">
            Tez xətanı sıx loop-da retry etmək onu yenidən yükə çevirir. Çağırana imtina etməyə icazə ver və ya
            cooldown-dan sonra retry et.
          </Trap>
          <Trap title="Hansı xətalar sayılır">
            404 və ya validation xətası asılılığın sağlam olduğunu göstərir. Timeout-ları, connection xətalarını və 5xx
            cavabları say, yoxsa pis input dalğası breaker-i hamı üçün açacaq.
          </Trap>
          <Trap title="Console nə göstərir">
            Hər şey simulyasiyadır: <Code>now</Code> loop-un 10 saniyə irəli apardığı saxta saatdır,{' '}
            <Code>charge()</Code> isə t = 60-a qədər xəta verən saxta API-dir. Node 26.15 ilə işləyir və hər dəfə eyni
            çıxışı verir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu breaker-i təsdiqləyərdinmi? API sağlamdır: dörd çağırışdan biri xəta verir. 14 çağırış nə qaytarır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. O, bütün xətaları sayır və uğurda heç vaxt sıfırlamır, ona görə üç səpələnmiş xəta onu açır, cooldown və half-open vəziyyəti olmadığı üçün isə heç vaxt bağlanmır. Sağlam asılılıq birdəfəlik kəsilir."
          />
          <Quiz
            filename="predict.js"
            question="API heç vaxt bərpa olunmur. limit 2 və 30 s cooldown ilə 11 çağırışdan neçəsi ona çatır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="t = 0 və 10-dakı iki xəta breaker-i açır. Ondan sonra API-yə yalnız half-open testləri çatır, t = 40, 70 və 100-də, hər biri xəta verib onu yenidən açır. 2 + 3 = 5; digər 6 çağırış tez rədd olunur."
          />
          <Quiz
            filename="predict.js"
            question="Cooldown bitib və beş çağırış eyni anda gəlir. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Birinci çağırış vəziyyəti half-open edir, sonra API-ni await edir. Digər dördü open yox, half-open görür, ona görə yoxlamanı keçir və onlar da API-ni çağırır: bir yerinə beş test çağırışı. Bu check-then-act yarışıdır; sınağı tutulmuş kimi işarələ və o bitənə qədər qalanlarını rədd et."
          />
        </div>
      </Section>
    </Article>
  )
}
