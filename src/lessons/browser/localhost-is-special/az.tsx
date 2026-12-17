import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "localhost is special". Technical terms (secure context, origin, cookie, Secure, HTTPS,
 * service worker, staging, loopback…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir server, bir Secure cookie',
    caption: 'Server /login-ə Set-Cookie: sid=1; Secure ilə cavab verir. Secure “yalnız HTTPS üzərindən” deməkdir, bu server isə yalnız adi http danışır.',
  },
  {
    title: 'localhost secure context-dir',
    caption: 'Adi http üzərindən isSecureContext true-dur. Brauzerlər localhost və 127.0.0.1-ə etibar edir, çünki öz kompüterinə gedən trafiki yolda oxumaq və ya dəyişmək olmur.',
  },
  {
    title: 'Yalnız secure-da olan API-lər var',
    caption: 'crypto.subtle və navigator.serviceWorker yalnız secure context-lərdə mövcuddur. localhost-da hər ikisi var, ona görə hashing, service worker və clipboard kodun işləyir.',
  },
  {
    title: 'Secure cookie saxlanılır',
    caption: '/login-dən sonra Application panelinin Cookies görünüşü Secure işarəli sid=1-i göstərir. http üzərindən, amma localhost-da, brauzer onu qəbul edir.',
  },
  {
    title: 'Eyni server, başqa ad',
    caption: 'shop.test də 127.0.0.1-ə resolve olur: eyni kompüter, eyni fayllar, eyni byte-lar. Amma origin http://shop.test-dir və brauzer IP-yə yox, ada görə qərar verir. Secure context deyil.',
  },
  {
    title: 'API-lər yox olub',
    caption: 'crypto.subtle undefined-dir, serviceWorker isə navigator-da yoxdur. Onları yoxlamadan çağıran kod shop.test-də, LAN IP-də və http üzərindəki istənilən staging server-də xəta atır.',
  },
  {
    title: 'Secure cookie rədd edilir',
    caption: 'Eyni Set-Cookie gəlir, cookie qabı isə boş qalır. Network panelində response-un Cookies tab-ı onu xəbərdarlıqla göstərir: təhlükəsiz olmayan bağlantı üzərindən Secure.',
  },
  {
    title: '“Mənim kompüterimdə işləyir”',
    caption: 'İki tab arasında kodda heç nə dəyişmədi. Login, service worker və ya crypto lokal işləyib 192.168.x.x-dəki telefonda sınanda əvvəl origin-i yoxla.',
  },
]

export const legend = ['indi işdədir', 'sakit duran fayl və ya header', 'mövcuddur, saxlanılıb', 'yoxdur, rədd edilib', 'hələ baxılmayıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Bir çox brauzer feature-inə <Term>secure context</Term> lazımdır: HTTPS üzərindən verilən səhifə ki, şəbəkədə
          kimsə onu oxuya və ya dəyişə bilməsin. Brauzerlər bir istisna edir: <Code>http://localhost</Code>,{' '}
          <Code>http://127.0.0.1</Code> və digər loopback ünvanları secure sayılır, çünki trafik kompüterindən heç çıxmır.
          Feature-in development-də işləyib eyni kod http üzərindən başqa istənilən adla açılan kimi sınmasının səbəbi bu
          istisnadır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Secure context">
            console-da <Code>isSecureContext</Code>. https:// və http üzərindən loopback üçün true; LAN IP, <Code>.test</Code>{' '}
            və ya <Code>.local</Code> adı, ya da http üzərindən staging üçün false.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Yalnız secure API-lər">
            crypto.subtle, service worker-lər, async clipboard, getUserMedia (kamera və mikrofon), Web Bluetooth və USB və
            s. Secure olmayan context-də onlar sadəcə yoxdur, xəta atmırlar.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Secure cookie-lər">
            http üzərindən təyin olunan <Code>Secure</Code> cookie rədd edilir, localhost istisnadır. Digər qaydaları Web
            kursunun{' '}
            <LessonLink course="web" slug="cookies">
              cookies
            </LessonLink>{' '}
            dərsindədir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="İcazələr">
            kamera, mikrofon, bildiriş və geolocation sorğuları origin-ə bağlıdır: localhost-a icazə vermək LAN IP-nə heç nə
            icazə vermir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="DevTools-da oxumaq">
        <p>
          Əvvəl console-da <Code>isSecureContext</Code> yaz; sualı bir sətirdə həll edir. Application panelinin frame
          görünüşü (Frames → top) origin-i və onun secure context olub-olmadığını səbəbi ilə göstərir. Cookie-lər üçün
          Network panelində response-un Cookies tab-ı server-in təyin etməyə çalışdığı hər cookie-ni göstərir; sarı
          xəbərdarlıqlı olan bloklanıb və üstünə gələndə səbəbi görünür (burada: təhlükəsiz olmayan bağlantı üzərindən
          Secure). Application panelinin Cookies görünüşü yalnız saxlanılan cookie-ləri göstərir, ona görə rədd edilən orada
          sadəcə yoxdur. Issues paneli eyni xəbərdarlıqları bütün səhifə üzrə toplayır.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Nəsə localhost-da işləyib başqa yerdə sınanda koda toxunmazdan əvvəl isSecureContext-i və Network-ün Cookies tab-ını yoxla.',
            'Telefonda HTTPS üzərindən test et: http://192.168.x.x yox, tunnel və ya mkcert ilə lokal sertifikat.',
            'Staging-i production kimi HTTPS-də işlət; http staging server-i başqa brauzeri test edir.',
            'Yalnız secure API-ləri feature-detect et ("serviceWorker" in navigator) və TypeError əvəzinə aydın mesajla uğursuz ol.',
            'Chrome-un “Insecure origins treated as secure” flag-i öz kompüterində tez yoxlama üçün yaxşıdır, düzəliş kimi heç vaxt.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Qərarı IP yox, ad verir">
            shop.test və dev.test burada localhost ilə eyni ünvana, 127.0.0.1-ə resolve olur və yenə secure deyil (quiz 1).
            Brauzer paketlərin hara getdiyinə yox, URL-in host adına baxır.
          </Trap>
          <Trap title="Olmayan API-lər səbəbdən uzaqda sınır">
            http-də <Code>navigator.clipboard</Code> undefined-dir, ona görə copy düyməsi “Cannot read properties of
            undefined (reading 'writeText')” atır (quiz 2). Mesajda heç nə “insecure context” demir.
          </Trap>
          <Trap title="localhost cookie-ləri port-lar arasında paylaşılır">
            Cookie-lər port-a baxmır: <Code>localhost:3000</Code> və <Code>localhost:5173</Code> bir-birinin cookie-lərini
            görür, ona görə iki lokal app bir-birini logout edə bilər. Production subdomain-ləri belə davranmır.
          </Trap>
          <Trap title="Console-un göstərdiyi">
            Nümunə 5300 port-unda xidmət olunan kiçik saytdır və headless Edge-də açılır; Edge hər <Code>*.test</Code> adını
            127.0.0.1-ə yönəldir, ona görə shop.test eyni adi http üzərindən eyni server-dir. <Code>// @header:</Code>{' '}
            sətri server-ə Set-Cookie header-ini göndərtdirir. <Code>page.cookies()</Code> səhifənin origin-i üçün{' '}
            <Code>Network.getCookies</Code>-dir, Application panelinin Cookies görünüşünün göstərdiyi.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Eyni səhifə http://127.0.0.1 və http://dev.test (127.0.0.1-ə resolve olur) kimi açılır. Hansı secure context-dir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="127.0.0.1 loopback ünvanıdır, localhost kimi etibarlıdır. dev.test eyni kompüterə işarə edir, amma brauzer lokal resolve olduğu üçün ada etibar etmir."
          />
          <Quiz
            filename="predict.js"
            question="Mağaza http://shop.test üzərindən açılıb və istifadəçi Copy code-a klik edir. Nə baş verir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="navigator.clipboard yalnız secure context-lərdə var, ona görə burada undefined-dir və handler xəta atır. Async handler-in promise-i reject olur və onu heç kim tutmur, buna görə Uncaught (in promise)."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiq edərdinmi? Offline dəstək üçün service worker qeydiyyatdan keçirir və localhost-da işlədiyini deyir. QA http://staging.test-də yoxlayır."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. navigator.serviceWorker secure context-lərdən kənarda yoxdur, ona görə register xəta atır və ondan sonrakı heç nə işləmir. Onu 'serviceWorker' in navigator ilə qoru və staging-i HTTPS-ə keçir ki, QA istifadəçilərin aldığını test etsin."
          />
        </div>
      </Section>
    </Article>
  )
}
