import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "SSRF and open redirects". Technical terms (SSRF, open redirect, URL, host, allow-list,
 * blocklist, DNS, redirect, fetch, endpoint, admin API, loopback, private address…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: '127.0.0.1-də iki server',
    caption:
      'Ona çata bilən hər kəsə key ilə cavab verən daxili admin API və app.example-dakı app. Yalnız app internetə baxmalıdır; admin API öz şəbəkəsinə güvənir.',
  },
  {
    title: 'Preview hər şeyi fetch edir',
    caption:
      'Preview endpoint-i istifadəçinin yazdığı URL-i şəbəkənin içindən fetch edir. Onu 127.0.0.1-ə yönəlt, server öz admin API-sini oxuyub key-i geri verir. Bu, SSRF-dir.',
  },
  {
    title: 'Mətn üzərində blocklist',
    caption: 'previewBlock mətnində localhost və ya 127.0.0.1 olan URL-ləri rədd edir. Göz önündəki cəhd rədd olunur.',
  },
  {
    title: '127.0.0.1-in başqa yazılışı',
    caption:
      'http://127.1/ regex-ə uyğun gəlmir. Amma URL parser çatışmayan sıfırları doldurur və fetch yenə 127.0.0.1-ə qoşulur. Mətni yoxlayan check ilə qoşulan kod URL-i fərqli oxuyur.',
  },
  {
    title: 'Fix, 1-ci hissə: allow-list',
    caption:
      'previewSafe əvvəlcə URL-i parse edir və yalnız qısa siyahıdakı host-ları qəbul edir. Daxili ünvanı yazmağın saysız yolu var, fetch etmək istədiyin host-lar isə azdır: onları siyahıya yaz.',
  },
  {
    title: 'İcazəli host yenə işləyir',
    caption:
      'app.example siyahıdadır, ünvanı public-dir və cavab adi 200-dür. Feature-in nəzərdə tutduğu URL-lər üçün check heç nəyə başa gəlmir.',
  },
  {
    title: 'Fix, 2-ci hissə: ünvanı yoxla',
    caption:
      'Siyahıdakı ad da içəriyə yönələ bilər: köhnəlmiş DNS record-u və ya hücumçunun idarə etdiyi DNS. Ona görə adı resolve et, private və loopback ünvanları rədd et və yoxladığın ünvana qoşul.',
  },
  {
    title: 'Fix, 3-cü hissə: redirect yox',
    caption:
      "App-in öz /login?next=-i istənilən yerə redirect edir. fetch o 302-nin arxasınca bütün check-lərin yanından keçib düz admin API-yə gedərdi. redirect: 'manual' 302-də dayanır və previewSafe onu rədd edir.",
  },
  {
    title: 'Open redirect-in özü',
    caption:
      'O /login handler-i özü ayrıca bug-dır. Phishing məktubu app.example/login?next=//evil.example-ə link verir; qurban real saytda daxil olur və parolu yenidən soruşan oxşar sayta düşür.',
  },
  {
    title: 'Fix: bu saytda qal',
    caption:
      'safeNext next-i brauzer kimi öz origin-imizə görə resolve edir və host hələ bizimkidirsə, yalnız path-i saxlayır. Brauzer üçün //evil.example tam URL-dir, ona görə / olur.',
  },
]

export const legend = [
  'URL, gəldiyi kimi',
  'sənin yazdığın kod / saxlanan key',
  'tab gətirən check / nəzərdə tutulduğu kimi',
  'aldadılıb, çatılıb, sızıb',
  'check yoxdur / toxunulmayıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          İstifadəçi üçün URL fetch edən hər feature (link preview-lar, webhook-lar, “URL-dən import”, PDF renderer-lər,
          şəkil proxy-ləri) server-ini istifadəçinin idarə etdiyi client-ə çevirir. Server-in şəbəkənin içindədir: localhost-dakı
          admin API-lərə, database-lərə, başqa servislərə və <Code>169.254.169.254</Code>-dəki cloud metadata endpoint-inə
          çata bilir, istifadəçi isə bunların heç birinə çata bilmir. <Term>Server-side request forgery</Term> (SSRF)
          istifadəçinin bu mövqeyi borc götürməsidir. <Term>Open redirect</Term> isə onun qohumudur: saytın öz etibarlı adını
          verib kimisə heç istəmədiyin yerə göndərir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="URL">
            istifadəçinin idarə etdiyi string-dir və çox string eyni yeri bildirir: <Code>127.1</Code>,{' '}
            <Code>2130706433</Code>, <Code>[::1]</Code>, <Code>LOCALHOST</Code>, <Code>10.0.0.5</Code>-ə resolve olan DNS
            adı və ya redirect ilə cavab verən public sayt.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Fix">
            mətnə yox, parse olunmuş URL-ə görə qərar ver: host-ların (və scheme ilə port-un) allow-list-i, sonra adı
            resolve et və private ünvanları rədd et, yoxladığın ünvana qoşul və redirect-lərin arxasınca getmə.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Nəyi qoruyur">
            kimin çağırdığını soruşmaq əvəzinə öz şəbəkəsinə güvənən servisləri: daxili API, cloud credential-ları paylayan
            metadata servisi, database-in HTTP port-u.
          </KeyItem>
        </KeyList>
        <p>
          Nümunədə hər şey <Code>127.0.0.1</Code>-də işləyir: admin API və app iki lokal <Code>http</Code> server-dir. Bu
          maşında real DNS adı public edə bilmir, ona görə düzəldilmiş versiya adları kiçik saxta DNS cədvəlində axtarır
          (<Code>203.0.113.7</Code> public ünvanın yerinə duran sənədləşmə ünvanıdır) və həmin adın arxasındakı lokal
          port-a qoşulur. Onun ətrafındakı check-lər real koddur.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'İstifadəçinin verdiyi URL-i şəbəkənin içindən host-ların allow-list-i olmadan heç vaxt fetch etmə. Blocklist növbəti yazılışa uduzur.',
            'new URL() ilə bir dəfə parse et və hər qərarı parse olunmuş nəticəyə, qoşulduğun eyni nəticəyə görə ver.',
            'Host-u resolve et, loopback, private, link-local və unique-local ünvanları (IPv4 və IPv6) rədd et, sonra məhz o ünvana qoşul ki, ikinci DNS cavabı fərqli ola bilməsin.',
            "Redirect-ləri söndür (redirect: 'manual') və 3xx-i rədd kimi qəbul et, ya da hər addımı eyni check-lərdən keçir.",
            'Daxili servislər yenə də authentication tələb etməlidir. SSRF ən çox öz şəbəkəsinə güvənən şeylərə ziyan vurur.',
            'Login-dən sonrakı ?next= üçün onu öz origin-inə görə resolve et və host hələ səninkidirsə, yalnız path-i saxla. Əks halda / ünvanına get.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Ünvanı yoxlayıb, sonra fetch-in onu yenidən axtarmasına icazə vermək">
            <Code>dns.lookup(host)</Code> public deyir, sonra <Code>fetch(url)</Code> adı yenidən resolve edir və{' '}
            <Code>127.0.0.1</Code> alır: DNS rebinding. Yoxladığın ünvana qoşul (onu orijinal <Code>Host</Code> header-i
            ilə host kimi ötür və ya HTTP client-ə xüsusi <Code>lookup</Code> ver). Node-un <Code>net.BlockList</Code>-i
            check üçün private aralıqları saxlaya bilər.
          </Trap>
          <Trap title="startsWith('/') nisbi path demək deyil">
            Brauzerlər <Code>//evil.example</Code>-i “eyni scheme, başqa host” kimi oxuyur, <Code>/\evil.example</Code>-ə
            də eyni cür baxır. İkinci quiz ikisinin də keçdiyini göstərir. <Code>new URL(next, origin)</Code> ilə resolve et
            və host-u müqayisə et, <Code>safeNext</Code> kimi.
          </Trap>
          <Trap title="Sızan təkcə cavab deyil">
            Body-ni heç göstərməsən də, vaxt, status kodları və error mesajları hücumçuya hansı daxili port-ların açıq
            olduğunu deyir. Hər rədd və uğursuzluq üçün eyni ümumi error qaytar.
          </Trap>
          <Trap title="İcazəli host-da open redirect">
            8-ci addım iki bug-ın birlikdə halıdır: open redirect-i olan allow-list host-u fetch-i istənilən yerə göndərir.
            Ona görə etibar etdiyin host-lar üçün də redirect-lər söndürülü qalır. Redirect-ə istifadəçi input-unun kodunu
            yönəltdiyi başqa yerlər kimi bax, məsələn{' '}
            <LessonLink course="sec" slug="path-traversal">path-lər və command-lar</LessonLink>.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Bu webhook URL check-ini approve edərdinmi? URL-i parse edir və daxili host-ları rədd edir."
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Parse etmək 127.1-i tutur (parser onu 127.0.0.1-ə çevirir). Amma [::1] IPv6 üzərindən loopback-dir, 169.254.169.254 isə credential paylayan cloud metadata servisidir. Heç biri siyahıda yoxdur, içəriyə yönələn DNS adı da keçərdi. Allow-list işlət və resolve olunmuş ünvanı yoxla."
          />
          <Quiz
            question="Yalnız / ilə başlayan path-ləri saxlayan ?next= check-i: brauzer harada düşür?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="https://evil.example slash ilə başlamır, ona görə / olur. Amma //evil.example scheme-relative URL-dir, URL parser isə http və https üçün /\evil.example-dəki backslash-ı slash-a çevirir. İkisi də / ilə başlayır və ikisi də saytdan çıxır."
          />
          <Quiz
            question="fetch və redirect: bu nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="fetch default olaraq redirect-lərin arxasınca gedir (redirect: 'follow', 20 addıma qədər). Son cavab admin API-nin 200-üdür, r.redirected true-dur, body isə key-dir. Birinci URL-də edilən check ikincini heç görmədi."
          />
        </div>
      </Section>
    </Article>
  )
}
