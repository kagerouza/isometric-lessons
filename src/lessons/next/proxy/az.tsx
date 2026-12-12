import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Proxy (formerly middleware)". Technical terms (proxy, middleware, matcher,
 * redirect, rewrite, header, runtime, edge, build, route, request, response…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'proxy.ts, app/-in yanında',
    caption:
      'Next 16-da fayl project root-da, app/-in yanında duran proxy.ts-dir (və ya .js) və proxy adlı funksiya (və ya default export) export edir. Build onu route-ların altında göstərir.',
  },
  {
    title: 'Node.js-də işləyir',
    caption:
      'proxy Node.js runtime-ında işləyir: build onu Node funksiyası kimi qeyd edir, NEXT_RUNTIME isə request vaxtı nodejs oxuyur. Bütün Node API-ləri əlçatandır.',
  },
  {
    title: 'GET /old: matcher içəri buraxır',
    caption:
      'proxy çağırılmazdan əvvəl path config.matcher ilə yoxlanılır. /old statik asset və ya .png deyil, ona görə proxy işləyəcək.',
  },
  {
    title: 'proxy istənilən route-dan əvvəl işləyir',
    caption: 'Hələ heç bir page render olunmayıb. proxy brauzerin istədiyi path-i görür və log edir.',
  },
  {
    title: 'redirect: 307 və Location',
    caption:
      'NextResponse.redirect dərhal 307 Temporary Redirect ilə cavab verir. Heç bir route render olunmur. Tam URL qursan da, Location header-i /new path-i kimi göndərilir.',
  },
  {
    title: 'Brauzer ardınca gedir: ikinci keçid',
    caption:
      'GET /new yeni request-dir, ona görə proxy yenidən işləyir. Heç nə uyğun gəlmir, NextResponse.next() route-a cavab verməyə icazə verir və burada qoyulan header onun response-una əlavə olunur.',
  },
  {
    title: 'GET /docs: rewrite',
    caption:
      'Rewrite cavab verən route-u brauzerə demədən dəyişir. app/docs var, amma heç vaxt işləmir: əvəzində /docs-v2 render olunur.',
  },
  {
    title: 'Eyni URL, başqa məzmun',
    caption:
      'Status 200-dür və ünvan sətri /docs-da qalır. Bunu yalnız daxili x-middleware-rewrite header-i açıb deyir. x-proxy header-i yoxdur: o return daha əvvəl gəldi.',
  },
  {
    title: 'Matcher şəkilləri buraxır',
    caption:
      'Negative lookahead .png ilə bitən istənilən path-i xaric edir. public/-dəki fayl proxy çağırılmadan verilir, ona görə heç nə log olunmur.',
  },
  {
    title: 'Və build-in öz faylları',
    caption:
      '/_next/static altındakı JS chunk-lar da xaric edilib. Bu olmasa, hər səhifədəki hər script proxy çağırışının pulunu ödəyərdi.',
  },
  {
    title: 'Köhnə ad hələ işləyir, edge-də',
    caption:
      'Faylı middleware.ts, export-u middleware adlandır: build xəbərdarlıq edir, amma işləyir. Köhnə convention köhnə default-unu saxlayır: log indi edge deyir.',
  },
  {
    title: 'Edge-də tam Node yoxdur',
    caption:
      'Log sətrinə process.versions.node əlavə et. proxy.ts build olur və 20.11.0 log edir; middleware.ts isə build-i sındırır, çünki edge kodu Node API-lərini işlədə bilmir.',
  },
  {
    title: 'proxy edge-ə keçə bilmir',
    caption:
      "proxy.ts-ə qayıt və config-ə runtime: 'edge' əlavə et. Build rədd edir: proxy yalnız Node.js-dir. Edge lazım olan kod hələlik deprecated middleware.ts-də qalır.",
  },
]

export const legend = ['indi işləyir', 'build nəticəsi', 'cavab verilib / brauzerdə', 'request / edge', 'boş', 'build error']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>proxy</Term> hər route-un qarşısında duran bir funksiyadır. Next əvvəlcə path-i{' '}
          <Code>config.matcher</Code> ilə yoxlayır; uyğun gəlirsə, <Code>proxy(req)</Code> heç nə render olunmazdan
          əvvəl işləyir və request-in taleyini həll edir: dərhal cavab ver (<Code>redirect</Code> və ya istənilən{' '}
          <Code>Response</Code>), brauzer bilmədən başqa route-a göndər (<Code>rewrite</Code>) və ya yol ver (
          <Code>NextResponse.next()</Code>, ya da heç nə qaytarma), yolda header-lər əlavə edərək.
        </p>
        <KeyList>
          <KeyItem swatch="bg-neutral" name="matcher">
            funksiyadan əvvəl yoxlanılan filter. Onun xaric etdiyi path-lər proxy-ni ümumiyyətlə çağırmır, ona görə
            statik fayllara heç nəyə başa gəlmir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="proxy()">
            uyğun gələn hər request üçün bir dəfə işləyir, redirect-dən sonrakı növbəti request daxil.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Runtime">
            Node.js. Next 16 <Code>middleware.ts</Code>-i <Code>proxy.ts</Code> adlandırdı və yeni ad üçün yeganə
            runtime-ı Node etdi; köhnə ad hələ də default olaraq edge-dir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər project-də bir proxy.ts, app/-in yanında. O proxy adlı funksiya və ya default funksiya export edir.',
            'Əvvəl matcher işləyir. Onun xaric etdiyi path proxy çağırılmadan verilir.',
            'redirect 307 və Location header-i ilə cavab verir; sonra brauzer yeni request göndərir və o da proxy-dən keçir.',
            'rewrite URL-i saxlayır və başqa route-u render edir. Response 200-dür və x-middleware-rewrite daşıyır.',
            'NextResponse.next() route-a davam edir; onun üzərində qoyulan header-lər son response-a əlavə olunur.',
            'proxy Node.js-də işləyir və edge-ə keçirilə bilməz. middleware.ts deprecation warning ilə hələ işləyir və edge-də işləyir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Faylın adını dəyişmək kifayət deyil">
            <Code>proxy.ts</Code>-in içində <Code>export function middleware</Code> saxlasan, build{' '}
            <Code>Proxy is missing expected function export name</Code> ilə sınır. Export-un adını da dəyiş və ya{' '}
            <Code>npx @next/codemod@canary middleware-to-proxy .</Code> işlət.
          </Trap>
          <Trap title="Ad dəyişikliyi runtime-ı dəyişir">
            <Code>middleware.ts</Code> default olaraq edge idi və hələ də elədir. Adı dəyişəndən sonra kodun Node.js-də
            işləyir: Node API-ləri işləməyə başlayır, edge-ə xas fərziyyələr (<Code>fs</Code> yoxdur, edge region-lara
            deploy) artıq doğru deyil.
          </Trap>
          <Trap title="Matcher pattern-ləri prefix yox, path pattern-ləridir">
            <Code>/docs/:path*</Code> <Code>/docs</Code> və <Code>/docs/a</Code>-ya uyğun gəlir, <Code>/docs-v2</Code>
            -yə yox. <Code>_next/static</Code>-i xaric etməyi unutsan, hər JS chunk proxy çağırışı üçün ödəyir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="terminal"
            question="Rewrite hədəfini birbaşa istə. Nə olur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="/docs-v2 matcher-ə uyğun gəlir və nə /old, nə də /docs-dur, ona görə proxy onu log edir və x-proxy əlavə edən NextResponse.next()-ə düşür. Rewrite yalnız /docs üçündür."
          />
          <Quiz
            filename="proxy.ts"
            question="Daha dar matcher. Hansı request-lər proxy-ni çağırır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation=":path* /docs/-dan sonra sıfır və ya daha çox segment-ə uyğun gəlir, ona görə /docs və /docs/a proxy-ni işlədir. /docs-v2 başqa birinci segment-dir. Heç nə qaytarmayan proxy request-i buraxır."
          />
          <Quiz
            filename="middleware.ts"
            question="Köhnə fayl adı və export. Build nə deyir, nə log olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Next 16.5 middleware.ts-i hələ işlədir, amma build vaxtı xəbərdarlıq edir. Köhnə convention köhnə default runtime-ını saxlayır, ona görə NEXT_RUNTIME nodejs yox, edge-dir."
          />
        </div>
      </Section>
    </Article>
  )
}
