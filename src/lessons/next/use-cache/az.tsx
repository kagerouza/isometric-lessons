import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "'use cache' and cacheLife". Technical terms (cache, key, hit, miss, closure, route
 * handler, profile, revalidate, expire, stale, prerender, build…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Cache Components-i aç',
    caption:
      "'use cache' Cache Components feature-idir və cacheComponents: true ilə açılır. Route req.url-i oxuyur, ona görə build onu ƒ işarələyir: hər request-də işləyir, cache isə onun içində yaşayır.",
  },
  {
    title: "'use cache' lookup yaradır",
    caption:
      'Directive getPrice-ı cache lookup-a çevirir. Hər çağırış funksiyanın kimliyindən və serialize olunmuş arqumentlərindən key qurur, rəfi yoxlayır və body-ni yalnız miss olanda işlədir.',
  },
  {
    title: "'a' ilə ilk çağırış: miss",
    caption:
      "GET ?id=a getPrice('a')-nı çağırır. Bu key-li boşqab yoxdur, ona görə body işləyir, log yazır və response getməzdən əvvəl qaytardığı dəyər yeni boşqaba qoyulur.",
  },
  {
    title: 'Eyni arqument: hit',
    caption:
      'id=a ilə növbəti request eyni key-i qurur və boşqabı tapır. Body işləmir, heç nə log olunmur və response yenə run 1 deyir.',
  },
  {
    title: 'Yeni arqument, yeni boşqab',
    caption: "id=b başqa key-dir. Miss olur, body işləyir (runs indi 2-dir) və rəfə ikinci boşqab qoyulur. 'a' boşqabına toxunulmur.",
  },
  {
    title: 'Closure-dakı dəyər key-ə qoşulur',
    caption:
      "priceIn('EUR') cur-u closure-dan oxuyan cache-lənmiş funksiya qaytarır. Next tutulan dəyişənləri əlavə arqument kimi bağlayır, ona görə bu key funksiya, 'a' və 'EUR'-dur.",
  },
  {
    title: 'Fərqli closure, fərqli entry',
    caption: "id eynidir, amma cur 'USD'-dir. Tutulan dəyər key-in hissəsidir, ona görə bu da miss olur və öz boşqabını alır.",
  },
  {
    title: 'Yenə EUR: hit',
    caption:
      'priceIn(cur) hər request-də yeni funksiya obyekti yaradır, amma bu hit-dir. Key-in funksiya hissəsi obyekt deyil, onun mənbə koddakı yeridir.',
  },
  {
    title: 'Key serialize olunmalıdır',
    caption:
      'Arqumentlər key-ə serialize olunur: bərabər adi obyektlər bir boşqabı paylaşır, property sırası isə sayılır. Class instance və ya funksiya serialize olunmur: key-ə düşmür və body onu oxusa, throw edir.',
  },
  {
    title: 'cacheLife saatı qurur',
    caption:
      "cacheLife('blink') next.config.ts-dəki xüsusi profile-ı seçir: revalidate 2 s, expire 60 s, stale 30 s. priceIn cacheLife çağırmır, ona görə default profile-ı alır: 15 dəqiqə.",
  },
  {
    title: 'Üç saniyə keçir',
    caption:
      'Script 3 s yatır. Hər iki getPrice boşqabı indi revalidate-dən (2 s) köhnədir: artıq təzə deyil. priceIn boşqabları 15 dəqiqələrinin içindədir. Request soruşmayana qədər heç nə işləmir.',
  },
  {
    title: 'revalidate keçib: body yenə işləyir',
    caption:
      'GET ?id=a. next start-da default in-memory cache revalidate-i keçmiş entry-ni atır, ona görə bu miss-dir: body işləyir və request onu gözləyir. run 3-dür.',
  },
  {
    title: 'Daha iki saniyə təzə',
    caption: "Növbəti id=a request-i yeni boşqaba hit edir. 'b' boşqabı stale qalır: entry-lər yalnız kimsə onları soruşanda yenilənir.",
  },
  {
    title: 'Üç rəqəm nə deməkdir',
    caption:
      'revalidate: server entry-ni nə qədər təzə sayır. expire: sərt hədd; 5 dəqiqədən az olsa, prerender olunan səhifələrdən kənarda qalır. stale: brauzerin router-i onu nə qədər işlədə bilər, x-nextjs-stale-time ilə göndərilir.',
  },
]

export const legend = ['body işləyir / indi yazılıb', 'cache-də, təzə', 'hit: rəfdən verilir', 'ƒ hər request', 'stale / boş', 'miss']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>'use cache'</Code> async funksiyanı rəfdə lookup-a çevirir. Hər çağırış funksiyanın kimliyindən (mənbə
          koddakı yerindən), serialize olunmuş arqumentlərindən və closure-a düşən dəyişənlərdən <Term>key</Term> qurur.
          Həmin key-li boşqab body-ni işlətmədən cavab verir. Boşqab yoxdursa və ya çox köhnədirsə, body işləyir və
          nəticəsi rəfə qoyulur. Nəyin çox köhnə olduğunu <Code>cacheLife</Code> həll edir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Miss">
            body işləyir, log yazır və serialize olunmuş nəticəsi key altında saxlanır. Çağıran onu gözləyir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Hit">
            saxlanan dəyər qayıdır; body, onun log-ları və yan təsirləri (məsələn <Code>runs++</Code>) baş vermir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Stale">
            profile-ın <Code>revalidate</Code>-indən köhnədir. Rəf onu yalnız kimsə həmin key-i yenidən soruşanda yeniləyir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            <>
              <Code>'use cache'</Code> üçün <Code>next.config.ts</Code>-də <Code>cacheComponents: true</Code> lazımdır və
              funksiya async olmalıdır.
            </>,
            'Key funksiyanın kimliyi, serialize olunmuş arqumentləri və closure-dakı dəyişənləridir. Bərabər adi obyektlər bir key paylaşır; property sırası key-in hissəsidir.',
            'Funksiyalar və class instance-lar serialize olunmur. Onlar qeyri-şəffaf reference kimi gəlir, key-ə düşmür və body onları oxusa və ya çağırsa, throw edir: onları ötür, yaxud adi data ver.',
            <>
              <Code>cacheLife('ad')</Code> preset (<Code>seconds</Code>, <Code>minutes</Code>, <Code>hours</Code>…) və ya{' '}
              <Code>next.config.ts</Code>-dəki xüsusi profile seçir. Çağırış yoxdursa, <Code>default</Code> profile
              işləyir: stale 5 dəq, revalidate 15 dəq, expire heç vaxt.
            </>,
            <>
              <Code>revalidate</Code> server-in entry-ni təzə saydığı müddətdir, <Code>expire</Code> ondan sonra heç bir
              stale dəyər verilməyən sərt hədd, <Code>stale</Code> isə brauzer router-inin onu təkrar işlətdiyi müddət (
              <Code>x-nextjs-stale-time</Code> ilə göndərilir, ən azı 30 s).
            </>,
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="next start köhnə entry-ləri atır, next dev atmır">
            Default in-memory handler ilə <Code>next start</Code> <Code>revalidate</Code>-i keçmiş funksiya entry-sini yox
            sayır: növbəti çağırış body-ni işlədir və gözləyir (12-ci addım). <Code>next dev</Code> belə entry-ləri
            yeniləyərkən verməyə davam edir, ona görə dev-də ölçülən vaxt davranışı səni aldadar. Prerender olunmuş səhifə
            isə başqadır: onun route cache-i köhnə HTML ilə <Code>x-nextjs-cache: STALE</Code> cavab verir və arxa planda
            yenidən qurur.
          </Trap>
          <Trap title="Qısa expire prerender-dən çıxır">
            5 dəqiqədən az <Code>expire</Code> (<Code>seconds</Code> preset-ində 1 dəqiqədir) cache-lənmiş dəyəri prerender
            olunan səhifələrdən kənarda saxlayır. Ətrafında <Code>{'<Suspense>'}</Code> olmayan səhifədə build "encountered
            uncached or runtime data during prerendering" ilə dayanır (3-cü quiz).
          </Trap>
          <Trap title="Qeyri-şəffaf arqumentlər bir boşqabı paylaşır">
            Cache-lənmiş funksiyanı <Code>new Money(1)</Code>, sonra <Code>new Money(2)</Code> ilə və ya iki fərqli callback
            ilə çağırsan, body bir dəfə işləyir: heç biri key-də deyil. İçəridə <Code>m.cents</Code>-i oxumaq throw edir,
            error-lar isə cache olunmur, ona görə hər çağırış yenə işləyib yıxılır.
          </Trap>
          <Trap title="Cache bu server process-ində yaşayır">
            In-memory entry-lər restart-da itir və instance-lar arasında paylaşılmır; serverless-də request-lər arasında
            nadir hallarda qalır. <Code>next build</Code> zamanı doldurulan dəyərlər isə build nəticəsinə yazılır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Dörd çağırış, üç fərqli görünən obyekt. Body neçə dəfə işləyir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Key-lər obyektin kimliyindən yox, serialize olunmuş dəyərdən qurulur, ona görə iki { id: 1 } literal-ı bir entry paylaşır. Property sırası serialization-ın hissəsidir, ona görə { id, tab } və { tab, id } iki key-dir. GET request-dən heç nə oxumur, ona görə build onu prerender edir və log-lar next build-də görünür."
            filename="route.ts"
          />
          <Quiz
            question="Arqument class instance-dır: GET /total?n=5 nə qaytarır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Class instance key-ə serialize oluna bilmir, ona görə yalnız ötürülə bilən temporary reference kimi gəlir. Body işləyir (və log yazır), sonra m.cents throw edir. Əvəzinə adi data ötür: total(n)."
            filename="route.ts"
          />
          <Quiz
            question="Səhifə cacheLife('seconds') ilə cache-lənmiş funksiyanı çağırır. next build nə edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="seconds preset-i 1 dəqiqədən sonra expire olur, bu 5 dəqiqəlik həddən azdır, ona görə dəyər prerender-dən kənarda qalır və hər request-də alınmalıdır. <Suspense>-dən kənarda bu bütün səhifəni bloklayardı, ona görə build imtina edir. Daha uzun profile səhifəni ○ statik saxlayır."
            filename="page.tsx"
          />
        </div>
      </Section>
    </Article>
  )
}
