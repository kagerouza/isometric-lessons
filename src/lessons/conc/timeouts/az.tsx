import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Timeouts and cancellation". Technical terms (timeout, fetch, signal, AbortSignal,
 * AbortController, finally, catch, spinner, handler, request, retry, idempotency key…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Ödə, amma cəmi 50 ms gözlə',
    caption:
      'Client /pay-i AbortSignal.timeout(50) ilə çağırır: 50 ms-də cavab gəlməsə, fetch əl çəkir. Spinner yanır. Serverə kartdan pul çıxmaq üçün 150 ms lazımdır.',
  },
  {
    title: 'Server ödənişə başlayır',
    caption:
      'Request gəlir və server ödənişə başlayır: 150 ms-lik timer kart şəbəkəsinə çağırışı əvəz edir. Serverdə heç nə client-in limitindən xəbərdar deyil.',
  },
  {
    title: 'Signal işə düşür',
    caption:
      '50 ms-də signal abort edir. fetch TimeoutError ilə reject olur və client gözləməyi dayandırır. Client yalnız bilmədiyini bilir: ödəniş uğursuz ola bilər, ya da artıq yoldadır.',
  },
  {
    title: 'finally təmizləyir',
    caption:
      'finally fetch cavab versə də, throw etsə də işləyir, ona görə spinner həmişə sönür. Təmizliyi ora qoy: timer-ləri sil, lock-ları burax, try-ın açdığını bağla.',
  },
  {
    title: 'Server close eşidir',
    caption:
      'fetch-in abort olunması connection-u bağlayır və server res-in close emit etdiyini görür. Bu handler işi yalnız /careful üçün dayandırır, ona görə ödəniş davam edir.',
  },
  {
    title: 'Pul yenə də çıxıldı',
    caption:
      '150 ms-də kartdan pul çıxılır və server bağlı connection-a cavab yazır. Alıcı xəta gördü, ona görə yəqin ki, Pay-i yenidən basacaq.',
  },
  {
    title: 'Timeout uğursuzluq deyil',
    caption:
      'Script serverin işi bitirməsini gözləyir, sonra onun nə etdiyini çap edir. Client tərəfindəki timeout işi yox, gözləməni bitirir. Onu naməlum say: statusu yoxla və ya idempotency key ilə retry et.',
  },
  {
    title: 'Diqqətli handler',
    caption:
      'İndi /careful, eyni 50 ms limit və eyni 150 ms iş ilə. Bu dəfə server close-a qulaq asır və heç kimin gözləmədiyi işi ləğv edə bilir.',
  },
  {
    title: 'Client yenə əl çəkir',
    caption:
      'Signal 50 ms-də işə düşür; catch TimeoutError yazır, finally spinner-i söndürür. Client-də heç nə dəyişmədi: bütün fərq serverdədir.',
  },
  {
    title: 'Server işi dayandırır',
    caption:
      'res cavab yazılmamış close emit edir, ona görə handler timer-i silir. Ödəniş heç başlamır. Bu, server tərəfində təmizlikdir: nəticəsini heç kimin oxumayacağı işi dayandır.',
  },
  {
    title: 'Vaxtında dayandı',
    caption:
      'Server dayandığını bildirir. Ləğv etmək yalnız side effect başlamazdan əvvəl kömək edir: pulu artıq çıxmış kart şəbəkəsinə onu unutmağı demək olmaz.',
  },
  {
    title: 'İki timeout, bir ödəniş',
    caption:
      'Hər iki client eyni TimeoutError-u gördü, amma bir ödəniş keçdi. Timeout client-in vaxtını qoruyur; nə baş verdiyinə server qərar verir.',
  },
]

export const legend = [
  'yoldakı request / işləyən iş',
  'gözləmə, saat',
  'təmizlənib',
  'timeout / client-in uğursuz saydığı ödəniş',
  'boş / dayandırılmış iş',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Timeout</Term> client-in tək verdiyi qərardır: “indi gözləməyi dayandırıram”. O, qarşı tərəf haqqında
          heç nə demir. Request heç çatmamış ola bilər, hələ işləyə bilər, ya da bir an əvvəl bitib və cavabı yolda
          itib. JavaScript-də bu qərar <Code>AbortSignal</Code>-dır: limit üçün <Code>AbortSignal.timeout(ms)</Code>,
          Cancel düyməsi üçün <Code>AbortController</Code>, ikisi üçün <Code>AbortSignal.any()</Code>.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Client əl çəkir">
            fetch <Code>TimeoutError</Code> (timeout signal-ı) və ya <Code>AbortError</Code> (əl ilə abort) ilə reject
            olur. Serverdəki nəticə uğursuz yox, naməlumdur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Təmizlik finally-yə gedir">
            spinner-lər, timer-lər, lock-lar və açıq handle-lar try necə bitməsindən asılı olmayaraq buraxılır.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Server də dayana bilər">
            yalnız qulaq asırsa: bağlanan connection-a (<Code>res.on('close')</Code>, olan framework-lərdə{' '}
            <Code>req.signal</Code>) və onu öz baza və şəbəkə çağırışlarına ötürürsə.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər şəbəkə çağırışına timeout qoy: fetch-in qısa default-u yoxdur (Node header-lər üçün 300 s-ə qədər gözləyir).',
            'Timeout-dan sonra nəticəni naməlum say: onu yoxla və ya idempotency key ilə retry et.',
            'Hər şeyi finally-də burax, uğur yolunda və catch-də ayrı-ayrı yox.',
            'Signal-ı aşağı ötür: fetch-ə, signal qəbul edən baza query-lərinə, öz async funksiyalarına.',
            'Client timeout-unu istifadəçinin səbrindən qısa, serverin normal vaxtından uzun et.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Promise.race ləğv etmək deyil">
            Promise-i timer ilə yarışdırmaq vaxtında reject edir, amma uduzan iş işləməyə davam edir, connection-unu
            tutur və side effect-lərini bitirir. Ləğv etmək üçün işin həqiqətən yoxladığı signal lazımdır.
          </Trap>
          <Trap title="Timeout-dan sonra kor retry">
            Birinci request uğurlu ola bilərdi. Ödənişi timeout-dan sonra{' '}
            <LessonLink course="conc" slug="idempotency-keys">idempotency key</LessonLink> olmadan retry etmək bir
            kliki iki ödənişə çevirir. Bax həm də:{' '}
            <LessonLink course="conc" slug="retries-backoff">backoff ilə retry-lar</LessonLink>.
          </Trap>
          <Trap title="Gec dayanmaq">
            Ləğv etmək yalnız side effect-dən əvvəl kömək edir. Ödəniş kart şəbəkəsinə çatandan sonra bağlanan
            connection heç nəyi dəyişmir; bir şey commit edən hər addımdan əvvəl signal-ı yoxla.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə bir script-dir: ödənişi 150 ms-lik timer olan lokal http server və 50 ms limitli client, üstəgəl birinci fetch-in başlanğıc xərci limiti yeməsin deyə bir warm-up request. Bu real
            gözləmələr bir-birindən kifayət qədər uzaqdır ki, sıra heç vaxt dəyişmir; console yalnız hadisələrin
            sırasını çap edir, səhnədəki saat isə kodun qoyduğu vaxtları göstərir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Server heç vaxt cavab vermir. Bir fetch əl ilə, biri timeout signal-ı ilə abort olunur. Nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Səbəbsiz ctl.abort() AbortError ilə reject edir; AbortSignal.timeout TimeoutError ilə. İstifadəçinin Cancel-ini yavaş serverdən ayırmaq üçün err.name-ə bax."
          />
          <Quiz
            filename="predict.js"
            question="Bazaya yazan çağırış üçün bu withTimeout helper-ini təsdiqləyərdinmi?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. Çağıran 10 ms-də timeout görür, amma work() yenə də 30 ms-də bitir: finished 1-dir. Promise.race işi yox, gözləməni dayandırır, ona görə yazı çağıran uğursuzluq bildirəndən sonra baş verir. İşin yoxladığı AbortSignal ötür."
          />
          <Quiz
            filename="predict.js"
            question="Cancel düyməsi və 5 s limit bir signal paylaşır. İstifadəçi Cancel basır. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="AbortSignal.any istənilən input abort edən kimi, həmin input-un reason-u ilə abort edir. Arqumentsiz abort() AbortError verir və listener sinxron, növbəti sətirdən əvvəl işləyir."
          />
        </div>
      </Section>
    </Article>
  )
}
