import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Exception filters". Technical terms (exception filter, HttpException, status, message, guard,
 * pipe, interceptor, handler, driver, stack, response…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'HttpException öz status-unu daşıyır',
    caption:
      'Öz filter-in olmayanda response-u Nest-in built-in filter-i yazır. NotFoundException HttpException-dır, ona görə status-u və message-i olduğu kimi gedir: 404, No such order.',
  },
  {
    title: 'Qalan hər şey detalsız 500-dür',
    caption:
      'DbError adi Error-dur. Built-in filter onun message-inin təhlükəsiz olub-olmadığını bilmir, ona görə hər dəfə eyni 500 Internal server error göndərir. Password mesajı server-də qalır.',
  },
  {
    title: 'Hər şeyi tutan filter',
    caption:
      'Argument-siz @Catch() hər exception-a uyğun gəlir. Careless hamısı üçün 500 status-u və error-un message-ini göndərir, hər route üçün built-in filter-i əvəz edir.',
  },
  {
    title: '404 500-ə çevrildi',
    caption:
      'Tapılmayan sifariş indi 500 cavab verir. Client-lər və monitoring yalnız səhv id olan yerdə server xətası görür və alert-lər boş yerə işə düşür.',
  },
  {
    title: 'Database error-u sızır',
    caption:
      'Crash indi driver-in message-ini client-ə göndərir: hansı database user-inin login ola bilmədiyini. Library-lərin message-ləri sənin daxili quruluşunu təsvir edir; onları heç vaxt çölə göndərmə.',
  },
  {
    title: 'Yalnız başa düşdüyünü tut',
    caption:
      '@Catch(HttpException) Shape-i status və client-lər üçün yazılmış message daşıyan error-larla məhdudlaşdırır. Status-u saxlayır və yalnız body-nin formasını dəyişir.',
  },
  {
    title: 'Qalanı aşağı düşür',
    caption:
      'DbError Shape-ə uyğun gəlmir, ona görə Nest onu built-in filter-ə ötürür: yenə generic 500. Sənin filter-in gözlənilən error-ları formalaşdırır; naməlumlar səssiz qalır.',
  },
  {
    title: 'Filter harada qeydiyyatdan keçir',
    caption:
      'useGlobalFilters hər route-a tətbiq olunur. Controller-də və ya metodda @UseFilters orada tətbiq olunur və qlobal olanlardan əvvəl yoxlanır (quiz 3). Bir siyahının içində sonuncu filter birinci yoxlanır (quiz 2).',
  },
  {
    title: 'Üç run, bir qayda',
    caption:
      'Filter yoxdur: təhlükəsiz, amma Nest-in formasında. Catch-all: hər status səhv və daxili məlumat sızıb. Yalnız HttpException: nəzərdə tutduğun error-lar üçün sənin forman, qalanı üçün generic 500.',
  },
]

export const legend = [
  'diqqətdəki error və ya filter',
  'qeydiyyatdadır, gözləyir',
  'düzgün status, heç nə sızmayıb',
  'səhv status, sızıb, uyğunluq yoxdur',
  'istifadə olunmur',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Guard, pipe, interceptor və ya handler-də throw olunan hər şey response-u yazan <Term>exception filter</Term>-ə
          çatır. Nest-in həmişə biri var: onun built-in filter-i <Code>HttpException</Code>-ı status-una və message-inə,
          qalan hər şeyi isə çılpaq 500-ə çevirir. <Code>@Catch()</Code>-dakı class-lara görə seçilən öz filter-lərin
          uyğun gəldikləri error-lar üçün bunu əvəz edir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="HttpException">
            status və client-lər üçün yazılmış message daşıyır: 404 No such order. Göndərmək təhlükəsizdir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Başqa istənilən error">
            bug, driver error-u, timeout. Built-in filter onu 500 Internal server error arxasında gizlədir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Boş @Catch()">
            hər exception-a uyğun gəlir. Built-in məntiqi yenidən qurmasa, status-lar səhv olur və daxili message-lər
            çölə gedir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Hansı filter qalib gəlir">
            metod, sonra controller, sonra qlobal; bir siyahının içində sonuncu yazılan birinci yoxlanır. İlk uyğun gələn
            onu emal edir; uyğunluq yoxdursa, built-in filter-ə düşür.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Client-in bilməli olduğu error-lar üçün onlar üçün yazılmış message ilə HttpException-lar (NotFoundException, ConflictException…) throw et.',
            'Library error-larını sərhəddə tərcümə et: driver-in unique-violation-ını service-də tut və filter-də formalaşdırmaq əvəzinə ConflictException throw et.',
            'Catch-all filter HttpException status-larını saxlamalı və qalan hər şey üçün sabit message göndərməlidir; naməlumlar üçün BaseExceptionFilter-i extend et və ya super.catch() çağır.',
            'Tam error-u stack-i ilə server-də, client-ə də göndərdiyin request id ilə log et. Naməlum error-un stack-ini və ya message-ini heç vaxt göndərmə.',
            'Error formasını bir qlobal filter-də dəyiş və onu interceptor-ların uğurlu response-lara etdiyinə uyğunlaşdır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Sızdıran mehriban filter">
            <Code>e.message</Code>-i “client göstərə bilsin deyə” göndərmək sənin öz exception-ların üçün işləyir, başqa
            hamınınkı üçün isə sızdırır: SQL, fayl yolları, database user-i, stack trace. Hücumçuların belə message-lərlə
            nə etdiyini Security kursu göstərir.
          </Trap>
          <Trap title="Vahid olmayan vahid forma">
            <Code>@Catch(HttpException)</Code> qlobal error formatının yalnız yarısıdır: adi error-lar yenə Nest-in öz
            body-sini alır (quiz 1). Client-lər iki forma görür və ikincisini yalnız production sınanda parse edir.
          </Trap>
          <Trap title="Filter-ə heç çatmayan error-lar">
            Filter-lər request emal olunarkən throw olunanı görür. <Code>setTimeout</Code>-da, await olunmamış promise-də
            və ya event listener-də olan error onun xaricində baş verir və process-i çökdürə bilər. Node kursunda graceful
            shutdown-a bax.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real NestJS 12 və 127.0.0.1-də real HTTP request-lərlə işləyir (port heç vaxt çap olunmur); hər{' '}
            <Code>run()</Code> fərqli qlobal filter-lərlə təzə tətbiq başladır. DbError database driver-inin error-unun
            yerini tutur. <Code>logger: false</Code> ilə Nest stderr-ə heç nə çap etmir, hətta 500-lər üçün də; logger
            açıq olanda built-in filter hər naməlum error-u stack-i ilə log edir. Listing Nest import-larını və{' '}
            <Code>opts</Code>-u buraxır; checker onları əlavə edir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.ts"
            question="Bu PR-ı approve edərdinmi? Hər error üçün bir forma vəd edir. İki route nə qaytarır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Filter yalnız HttpException-ı tutur. JSON.parse SyntaxError throw edir, o da Nest-in built-in filter-inə və onun öz body-sinə düşür. @Catch() işlət və HTTP olmayan error-lar üçün sabit body göndər."
          />
          <Quiz
            filename="predict.ts"
            question="Missing birinci yazılıb və NotFoundException-a dəqiq uyğun gəlir. Hansı filter cavab verir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Nest filter siyahısını sonuncudan birinciyə doğru yoxlayır və ilk uyğun gələn error-u emal edir. All hər şeyə uyğun gəlir, ona görə Missing heç vaxt işləmir. Onların yerini dəyiş, cavab 404 Missing olar."
          />
          <Quiz
            filename="predict.ts"
            question="Qlobal catch-all və HttpException üçün controller filter-i. Hər route nə qaytarır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Controller filter-ləri qlobal olanlardan əvvəl yoxlanır. Local NotFoundException-a uyğun gəlir; adi Error ona uyğun gəlmir, ona görə Nest qlobal filter-ə keçir."
          />
        </div>
      </Section>
    </Article>
  )
}
