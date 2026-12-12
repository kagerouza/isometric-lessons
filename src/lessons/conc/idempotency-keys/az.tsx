import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Idempotency keys". Technical terms (idempotency key, retry, request, response, timeout,
 * insert, primary key, unique constraint, client, server, provider…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Ödəniş və sükut',
    caption:
      'pay() provider-dən kartdan pul çıxmağı xahiş edir. Ödəniş uğurludur, amma response geri yolda itir: timeout, qırılmış bağlantı. Client yalnız heç nə eşitmədiyini bilir.',
  },
  {
    title: 'Retry yenidən ödəniş alır',
    caption:
      'Client ağıllı olanı edir və retry edir. Server retry-ı yeni ödənişdən ayıra bilmir, ona görə provider kartdan ikinci dəfə pul çıxır.',
  },
  {
    title: 'İki ödəniş, bir sifariş',
    caption:
      'Hər hissə düzgün işlədi, müştəri isə iki dəfə ödədi. Sükuta yeganə təhlükəsiz cavab retry-dır, ona görə server retry-ları zərərsiz etməlidir.',
  },
  {
    title: 'Əvvəlcə key-i tut',
    caption:
      'payOnce() client-in bu ödəniş üçün bir dəfə yaratdığı key-i, k1-i alır. Ödəniş etməzdən əvvəl key-i insert edir. Primary key o deməkdir ki, onu yalnız bir request tuta bilər.',
  },
  {
    title: 'Ödə, sonra cavabı saxla',
    caption:
      'Tutmaq alındı, ona görə bu request ödəniş edir (#3) və response-u key-in yanında saxlayır. Sonra response yenə itir, əvvəlki kimi.',
  },
  {
    title: 'Retry ilk cavabı alır',
    caption:
      'Client eyni key ilə retry edir. Insert k1-i tutulmuş tapır (rowCount 0), ona görə request saxlanmış response-u oxuyub qaytarır. Yeni ödəniş yoxdur.',
  },
  {
    title: 'Eyni response, eyni ödəniş',
    caption:
      'Retry charge 3 çap etdi və say hələ də 3-dür. Client üçün key ilə retry ilk response-u almaqdan fərqlənmir.',
  },
  {
    title: 'Eyni anda iki request',
    caption:
      'İndi retry birinci request hələ ödəniş edərkən gəlir: client çox tez təslim oldu. İkisi də eyni key-i, k2-ni göndərir. Birinci INSERT onu tutur.',
  },
  {
    title: 'Davam edir: 409',
    caption:
      'İkinci INSERT k2-ni tutulmuş tapır, amma onun response-u hələ boşdur: birinci request ödənişi bitirməyib. O, özü ödəniş etmək əvəzinə 409 Conflict cavab verir: sonra yenə yoxla.',
  },
  {
    title: 'Birinci bitir',
    caption:
      'Birinci request ödəniş edir (#4) və response-unu saxlayır. k2 ilə sonrakı retry indi həmin 201-i alacaq. Bir ödəniş, bir pul çıxılması.',
  },
  {
    title: 'Dizayndan retry-a təhlükəsiz',
    caption:
      'Client hər niyyət üçün bir key yaradır və onu hər retry-da təkrar istifadə edir. Server key-i side effect-dən əvvəl atomic tutur, sonra isə saxlanmış cavabı təkrarlayır.',
  },
]

export const legend = [
  'yoldakı request / qərarı verən key',
  'gözləyir, key tutulub amma pending',
  'bir dəfə ödənilib / response saxlanılıb',
  'itmiş response / dublikat ödəniş',
  'boşdadır',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Request timeout olanda client işin baş verib-vermədiyini bilə bilmir. İşin baş verməsinə əmin olmağın yeganə
          yolu retry-dır, ona görə server retry-ı zərərsiz etməlidir. <Term>Idempotency key</Term> bir niyyətin adıdır
          (“42 nömrəli sifarişi ödə”): onu client seçir və hər cəhdlə göndərir. Server key-i side effect-dən əvvəl,
          response-u isə ondan sonra qeyd edir və sonrakı hər cəhdə həmin response ilə cavab verir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Tut">
            ödəniş etməzdən əvvəl key-i unique constraint ilə insert et. Insert-i dəqiq bir cəhd qazanır; bu, bir
            addımda yoxlama və əməldir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Təkrarla">
            key-i saxlanmış response ilə tapan cəhd onu dəyişmədən qaytarır: eyni status, eyni charge id. Client üçün
            retry gec gələn ilk response kimi görünür.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Davam edir">
            key-i response-suz tapan cəhd ödəniş etməməlidir. 409 cavab ver və client-ə sonra retry etməyə imkan ver,
            ya da birinci cəhdin bitməsini gözlə.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Client key-i hər niyyət üçün bir dəfə yaradır və həmin niyyətin hər retry-ında təkrar istifadə edir.',
            'Key-i side effect-dən əvvəl atomic tut (primary key və ya unique index), heç vaxt əvvəlcə SELECT ilə yox.',
            'Təkrarlamaq istədiyin xətalar daxil, tam response-u saxla və onu dəyişmədən qaytar.',
            'Response-suz tutulmuş key davam edir deməkdir: 409 qaytar, işi heç vaxt ikinci dəfə görmə.',
            'Key-in nə üçün istifadə olunduğunu yadda saxla və fərqli request ilə gələn eyni key-i rədd et (422).',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Ödəniş ilə saxlama arasında çöküş">
            Server ödənişdən sonra, amma response-u saxlamazdan əvvəl ölsə, key həmişəlik pending qalır. Pending key-lərə
            müddət ver və yenidən ödəniş etməzdən əvvəl provider-dən (onun öz idempotency key-i ilə) nə baş verdiyini
            soruş.
          </Trap>
          <Trap title="Key-i ötür">
            Ödəniş provider-ləri öz idempotency key-lərini qəbul edir. Öz key-ini onlara da göndər ki, sənin server-dən
            onlarınkına gedən retry da təhlükəsiz olsun.
          </Trap>
          <Trap title="Key-lər əbədi yaşamır">
            Onları client-lərin retry edə biləcəyi müddətcə saxla (adətən 24 saat), sonra sil. Təmizlikdən sonra
            təkrar istifadə olunan key yeni ödənişdir.
          </Trap>
          <Trap title="Console nə göstərir">
            Kart provider-i simulyasiyadır: <Code>charge()</Code> 30 ms gözləyir və sayır. İtən response-lar nəticəni
            nəzərə almamaqla simulyasiya olunur. Cədvəl real PostgreSQL 18-dir; jsonb key-ləri sıralanmış saxlayır, ona
            görə təkrarlanan response <Code>charge</Code>-ı <Code>status</Code>-dan əvvəl çap edir. Tutmaq{' '}
            <LessonLink course="conc" slug="check-then-act">check-then-act</LessonLink> dərsindəki fikirdən istifadə
            edir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu payOnce()-u təsdiqləyərdinmi? k key-i ilə iki cəhd eyni anda gəlir."
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Hər iki SELECT istənilən cəhd cavabını saxlamazdan əvvəl işləyir, ona görə ikisi də heç nə tapmır və ikisi də ödəniş edir. Sonrakı insert-dəki ON CONFLICT yalnız ikinci saxlamanı dayandırır, ikinci ödənişi yox. Əvvəlcə key-i tut, sonra ödə."
          />
          <Quiz
            filename="predict.js"
            question="Client a hər cəhd üçün yeni key yaradır, client b birini təkrar istifadə edir. Neçə ödəniş olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Client a-nın iki cəhdi fərqli key-lər daşıyır, ona görə server iki ödəniş görür. Client b-nin retry-ı eyni key-i daşıyır və yaddaşdan cavablanır. Key HTTP request-ə yox, niyyətə aid olmalıdır."
          />
          <Quiz
            filename="predict.js"
            question="Eyni key üç dəfə gəlir, sonuncu fərqli məbləğlə. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="İkinci çağırış real retry-dır və saxlanmış 201-i alır. Üçüncüsü key-i fərqli request üçün təkrar istifadə edir, bu client bug-ıdır; köhnə cavabı təkrarlamaq onu gizlədərdi, ona görə server 422 ilə rədd edir."
          />
        </div>
      </Section>
    </Article>
  )
}
