import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Interceptors". Technical terms (interceptor, handler, Observable, stream, timeout, cache,
 * request, response, filter…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İki interceptor, bir handler',
    caption:
      'a route-unun iki interceptor-u var, outer və inner, bu ardıcıllıqla sadalanıb. Hər biri next.handle() çağırmazdan əvvəl, sonra isə nəticə qayıdanda tap()-da log edir.',
  },
  {
    title: 'Əvvəl outer işləyir',
    caption: 'Siyahıdakı ilk interceptor ən xarici qatdır. Onun next.handle()-dan əvvəlki kodu hər şeydən əvvəl işləyir.',
  },
  {
    title: 'sonra inner',
    caption:
      'outer-in next.handle()-i inner-ə aparır, onun əvvəlki kodu növbəti işləyir. İdarəni içəri ötürən next.handle() çağırışıdır; onu heç vaxt çağırmayan interceptor handler-ə çatmır.',
  },
  {
    title: 'Ortada handler',
    caption: 'Yalnız sonra handler işləyir. Interceptor-ların indiyə qədər etdiyi hər şey ondan əvvəl baş verdi.',
  },
  {
    title: 'inner after, çıxışda birinci',
    caption:
      'Nəticə girdiyi yolla geri çıxır, ona görə onu ilk ən daxili interceptor görür. Hər tap() ona baxa bilər; orada map() onu dəyişə bilərdi.',
  },
  {
    title: 'outer after, sonuncu',
    caption: 'outer nəticəni sonuncu görür. Soğanın qatları kimi: birinci girən, sonuncu çıxır.',
  },
  {
    title: '200',
    caption: 'Nest ən xarici interceptor-dan çıxanı göndərir: 200 hi.',
  },
  {
    title: 'Yavaş handler ətrafında timeout',
    caption:
      'Limit nəticə stream-inə rxjs timeout(20) əlavə edir. Handler-ə 50 ms lazımdır, ona görə 20 ms sonra stream error verir. catchError həmin error-u status-u 408 olan HttpException-a çevirir.',
  },
  {
    title: 'Handler davam edir',
    caption:
      'Client artıq 408-ini alıb, amma handler heç vaxt dayandırılmayıb: 30 ms sonra onsuz da bitir. Timeout interceptor-u yalnız gözləməyi dayandırır. İçindəki database yazıları və çağırışlar yenə baş verir.',
  },
  {
    title: 'catchError olmadan: 500',
    caption:
      'rxjs-in TimeoutError-u HttpException deyil, ona görə catchError olmasa Nest 500 Internal server error cavabı verərdi. Gözlədiyin error-ları nəzərdə tutduğun status-a map et (quiz 3).',
  },
]

export const legend = ['indi işləyən qat', 'gözləyir, sakit', 'bitdi, qaytarıldı', 'heç kimin gözləmədiyi iş', 'istifadə olunmur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Interceptor</Term> handler-i bükür. Onun <Code>intercept()</Code>-i handler-dən əvvəl işləyir,{' '}
          <Code>next.handle()</Code> isə handler-in nəticəsinin <Term>Observable</Term>-ını qaytarır. Ona pipe etdiyin
          rxjs operator-ları sonra işləyir: baxmaq üçün <Code>tap</Code>, yenidən formalaşdırmaq üçün <Code>map</Code>,
          yavaş olanda və ya fail olanda baş verəni dəyişmək üçün <Code>timeout</Code> və <Code>catchError</Code>. Bir neçə
          interceptor soğan kimi iç-içə olur: siyahıdakı birinci ən xaricidir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Əvvəl">
            <Code>next.handle()</Code>-dan əvvəlki kod içəri gedərkən işləyir, əvvəl outer. Onu heç çağırmamaq handler-i
            buraxır (cache tez qayıtmağı belə edir).
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Sonra">
            stream-dəki operator-lar çıxışda işləyir, əvvəl inner. Onlar HTTP response-u yox, nəticəni görür.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Error-lar">
            throw olunan error <Code>tap</Code> və <Code>map</Code>-ı buraxır. Onu yalnız <Code>catchError</Code> görür,
            500-dən başqa status-a isə yalnız <Code>HttpException</Code> çevrilir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Timeout gözləməyi dayandırır">
            <Code>timeout()</Code> client-ə tez cavab verir; handler-in promise-i sonuna qədər işləməyə davam edir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Ardıcıllıq vacibdir: @UseInterceptors(A, B) içəri gedərkən A-nı B-dən əvvəl, çıxışda B-ni A-dan əvvəl işlədir. Qlobal olanlar controller-dəkiləri, onlar da metoddakıları bükür.',
            'Interceptor-ları hər çağırışın ətrafındakı işlər üçün işlət: vaxt ölçmə, logging, yenidən formalaşdırma, caching, timeout-lar. Giriş yoxlamaları guard-lara, input yoxlamaları pipe-lara aiddir.',
            'rxjs error-larını özün HttpException-a çevir (catchError → RequestTimeoutException), yoxsa client-lər timeout üçün 500 alır.',
            'Timeout işi ləğv etmir. İşin özü dayanmalıdırsa, database-ə və ya HTTP client-ə AbortSignal və ya deadline ötür.',
            'Cache key response-un asılı olduğu hər şeyi daxil etməlidir: user, query, dil. Təkcə URL nadir hallarda kifayət edir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Səhv user-ə xidmət edən cache">
            Yalnız URL-ə görə cache etmək ilk user-in <Code>/me</Code>-sini sonra hamıya qaytarır (quiz 1). Nest-in{' '}
            <Code>CacheInterceptor</Code>-unun da default-u eynidir: onu cavabı kimin soruşduğundan asılı olan
            route-lardan uzaq saxla, ya da key-ini override et.
          </Trap>
          <Trap title="Formalaşdırılmış uğur, xam error-lar">
            Nəticələri <Code>{'{ data }'}</Code>-ya bükən <Code>map</Code> error-lara heç toxunmur: onlar exception
            filter-dən öz formaları ilə gəlir (quiz 2). Client-lərə onda iki parser lazımdır; filter-i uyğunlaşdır.
          </Trap>
          <Trap title="408-dən sonra yazılar">
            Nümunədəki yavaş handler client-i 408 alandan sonra bitir. O, sifariş saxlayırdısa, client yenidən cəhd edə
            bilər və sifariş iki dəfə saxlanar. Timeout-lar və idempotency haqqında Concurrency kursuna bax.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real NestJS 12 və rxjs ilə, 127.0.0.1-də real HTTP request-lərlə işləyir (port heç vaxt çap olunmur).
            Yeganə real gözləmələr 20 ms-lik timeout və 50 ms-lik handler-dir; heç nə vaxt çap etmir. Listing Nest
            import-larını və <Code>opts</Code>-u buraxır; checker onları əlavə edir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.ts"
            question="Bu cache-i approve edərdinmi? Əvvəl Ana /me istəyir, sonra Ben. Hər biri nə görür?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Key yalnız URL-dir, ona görə Ben-in request-i Ana-nın cache olunmuş profilinə düşür və handler onun üçün heç işləmir. Bu data sızmasıdır. User-ə görə də key qur, ya da user-ə aid route-ları cache etmə."
          />
          <Quiz
            filename="predict.ts"
            question="Wrap hər response-u yenidən formalaşdırır. Hər body-də hansı key-lər var?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Uğurlu cavab map-dən keçir və { data } olur. NotFoundException map-i buraxır və Nest-in exception filter-i tərəfindən { message, statusCode } kimi yazılır. Interceptor-lar yalnız handler-in qaytardığını formalaşdırır."
          />
          <Quiz
            filename="predict.ts"
            question="Timeout işə düşür, catchError yoxdur. Client hansı status-u alır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="rxjs TimeoutError throw edir, o da HttpException deyil, ona görə Nest-in filter-i onu naməlum sayır: 500. 408 göndərmək üçün onu RequestTimeoutException-a map et."
          />
        </div>
      </Section>
    </Article>
  )
}
