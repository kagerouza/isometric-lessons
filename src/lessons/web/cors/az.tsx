import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "CORS". Technical terms (origin, same-origin policy, CORS, preflight, request, response,
 * header, fetch, simple request, credentials, Access-Control-Allow-Origin…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İki origin, bir server',
    caption:
      'Səhifə localhost-dan gəlir; API-ni isə 127.0.0.1 kimi çağırır. Eyni maşın, eyni port, amma fərqli host, yəni fərqli origin. Bu qədəri bəs edir.',
  },
  {
    title: 'Simple GET dərhal göndərilir',
    caption:
      'fetch(/closed) adi GET-dir, "simple" request. Brauzer onu dərhal göndərir və server-in kimin soruşduğunu bilməsi üçün Origin header-i əlavə edir.',
  },
  {
    title: 'Server icazəsiz cavab verir',
    caption:
      'Server handler-i işə salır və "secret" ilə cavab verir, amma Access-Control-Allow-Origin header-i olmadan. Request artıq baş verib: CORS onu indi dayandıra bilməz.',
  },
  {
    title: 'Brauzer onu təhvil vermir',
    caption:
      'Response brauzerə çatır, o icazəni yoxlayır, tapmır və fetch-i "Failed to fetch" ilə reject edir. Səhifə "secret"-i heç vaxt görmür.',
  },
  {
    title: '/open origin-ə icazə verir',
    caption:
      '/open-a eyni növ GET. Bu dəfə response Access-Control-Allow-Origin: http://localhost:PORT daşıyır, səhifənin öz origin-i geri qaytarılır.',
  },
  {
    title: 'İcazə var: səhifə oxuyur',
    caption: 'Origin uyğun gəlir, ona görə fetch resolve olunur və səhifə "hello" oxuyur. CORS server-in oxunmağa razılıq verməsidir.',
  },
  {
    title: 'JSON ilə PUT preflight tələb edir',
    caption:
      'Content-Type: application/json olan PUT simple deyil. Onu göndərməzdən əvvəl brauzer istədiyi method və header-i adlandıran OPTIONS request ilə əvvəlcə soruşur.',
  },
  {
    title: 'Preflight cavabı nəyə icazə verildiyini sadalayır',
    caption:
      'Server Allow-Origin, Allow-Methods: PUT və Allow-Headers: content-type ilə cavab verir. Brauzer yalnız bu header-ləri oxuyur; preflight-ın body-si nəzərə alınmır.',
  },
  {
    title: 'Sonra əsl PUT gedir',
    caption:
      'İcazə verildi, ona görə brauzer əsl PUT-u göndərir, onun response-u da eyni Allow-Origin yoxlamasından keçir. Bir fetch çağırışı üçün iki round trip.',
  },
  {
    title: 'PUT: hello',
    caption: 'Əsl response Allow-Origin ilə qayıdır və səhifə onu oxuyur.',
  },
  {
    title: 'Server hər şeyi gördü',
    caption:
      'Dörd request-in hamısı server-ə çatdı, səhifənin oxumağa icazəsi olmayanı da daxil olmaqla. CORS göndərməyi yox, oxumağı bloklayır: server yenə də kimin çağırdığını yoxlamalıdır.',
  },
]

export const legend = ['request / diqqətdə', 'server-in aldığı', 'oxumağa icazə var', 'brauzer blokladı']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Origin</Term> scheme + host + port-dur. <Term>Same-origin policy</Term> səhifəyə request-ləri demək olar ki,
          istənilən yerə göndərməyə, amma response-ları yalnız öz origin-indən oxumağa icazə verir. <Term>CORS</Term> başqa
          origin-in razılıq verməsinin yoludur: onun response-u <Code>Access-Control-Allow-Origin</Code>-də hansı
          origin-lərin onu oxuya biləcəyini deyir. Yoxlama brauzerdə, response gəldikdən sonra baş verir. CORS-dan əvvəl
          edilə bilməyən request-lər üçün brauzer əvvəlcə <Term>preflight</Term> göndərir və icazə gözləyir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Simple request">
            yalnız safelisted header-lər və form və ya text/plain body ilə GET, HEAD və ya POST. Dərhal göndərilir; yalnız
            oxumaq yoxlanılır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Preflight">
            istənilən başqa method, JSON content type və ya custom header. <Code>OPTIONS</Code> request əvvəlcə soruşur, əsl
            request isə yalnız cavab icazə versə göndərilir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Bloklandı">
            brauzer fetch-i TypeError ilə ("Failed to fetch") reject edir. Əsl səbəb yalnız DevTools konsolundadır, sənin
            kodun üçün heç vaxt əlçatan deyil.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Fərqli scheme, host və ya port fərqli origin deməkdir: localhost və 127.0.0.1 bir server-də belə fərqlidir.',
            'Access-Control-Allow-Origin ya * olmalıdır, ya da dəqiq request edən origin; brauzer onu göndərdiyi Origin header-i ilə müqayisə edir.',
            'Preflight method-a (Access-Control-Allow-Methods) və hər safelisted olmayan header-ə (Access-Control-Allow-Headers) icazə verməlidir.',
            'credentials: "include" ilə * qəbul olunmur: server origin-i adlandırmalı və Access-Control-Allow-Credentials: true əlavə etməlidir.',
            'CORS simple request-in server-ə çatmasını heç vaxt dayandırmır. State dəyişən endpoint-ləri auth, SameSite cookie-lər və ya CSRF token-ləri ilə qoru.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="CORS xətası şəbəkə xətası deyil">
            Server cavab verib, bəlkə də detalları sənə kömək edəcək 500 və ya 401 ilə. Brauzer hamısını eyni "Failed to
            fetch" arxasında gizlədir. Network panelinə və ya server log-una bax.
          </Trap>
          <Trap title="mode: 'no-cors' bunu keçmir">
            O, response-u opaque edir: request göndərilir, amma status, header-lər və body gizli qalır. Göndər-unut üçün
            faydalıdır, oxumaq üçün yararsızdır.
          </Trap>
          <Trap title="Origin-i kor-koranə geri qaytarmaq">
            Bu nümunə qısalıq üçün istənilən Origin-i geri qaytarır. Real server onu siyahı ilə yoxlamalıdır, xüsusən
            credentials ilə, yoxsa internetdəki hər sayt istifadəçilərinin data-sını oxuya bilər.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            localhost-dakı səhifə eyni Node server-i 127.0.0.1 kimi çağırır, ona görə server-in öz log-u same-origin{' '}
            <Code>/log</Code> vasitəsilə qayıdır. Headless Edge-də işləyir; nəticə hər dəfə eynidir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Server origin-ə və method-a icazə verir, amma header-ə yox. PUT-a nə olur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="content-type: application/json həmin header-i soruşan preflight yaradır. Cavab PUT-u sadalayır, amma content-type-ı yox, ona görə brauzer orada dayanır: əsl PUT heç vaxt göndərilmir və server yalnız OPTIONS görür."
          />
          <Quiz
            filename="predict.js"
            question="API Access-Control-Allow-Origin: * ilə cavab verir. İki fetch nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Credentials-siz request üçün * bəs edir. credentials: 'include' ilə brauzer dəqiq origin və Access-Control-Allow-Credentials: true tələb edir, ona görə server cavab versə də, ikinci oxuma bloklanır."
          />
          <Quiz
            filename="predict.js"
            question="text/plain body ilə cross-origin POST və heç bir CORS header-i yoxdur. Server onu görürmü?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="text/plain ilə POST simple request-dir, ona görə preflight yoxdur: dərhal göndərilir və server onu icra edir. Yalnız oxumaq uğursuz olur. CORS-un CSRF qoruması olmamasının səbəbi budur."
          />
        </div>
      </Section>
    </Article>
  )
}
