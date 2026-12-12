import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Cross-site scripting". Technical terms (script, cookie, escape, HttpOnly, Content-Security-
 * Policy, nonce, origin, header, template, sanitiser…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İçində script olan şərh',
    caption:
      'Hər kəs şərh yaza bilər və server onu yazıldığı kimi saxlayır. Bir oxucu Nice post! yazıb; başqası isə oxucunun cookie-sini log edən script tag-i göndərib.',
  },
  {
    title: 'Səhifəyə yapışdırılır',
    caption:
      'Birinci səhifə şərhləri olduğu kimi HTML-ə birləşdirir. Brauzer developer-in tag-lərini şərhçinin tag-lərindən ayıra bilmir, ona görə ikinci şərh əsl script element-ə çevrilir.',
  },
  {
    title: 'Hər oxucuda işləyir',
    caption:
      'Script saytın səhifəsinin içində, saytın origin-i ilə işləyir. Session cookie-ni oxuya, API-ni oxucu kimi çağıra və onun gördüyünü dəyişə bilər. Burada cookie-ni log edir.',
  },
  {
    title: 'Escape olunub: eyni mətn, zərərsiz',
    caption:
      'Eyni səhifə şərhləri ikinci dəfə esc() ilə render edir. İkinci şərh &#60;script… kimi gəlir və brauzer tag parse etmək əvəzinə simvolları göstərir.',
  },
  {
    title: 'Beş simvol kifayətdir',
    caption:
      'esc() & < > " və \' simvollarını character reference-lərlə əvəz edir. Mətndə və dırnaqlı attribute-larda başqa heç nə markup başlada bilməz, ona görə escape olunmuş nüsxədən heç bir output sətri gəlmir.',
  },
  {
    title: 'İkinci müdafiə xətti',
    caption:
      'Strict səhifə yenə escape etməyi unudur: script onun HTML-indədir. Amma iki header göndərir: cookie indi HttpOnly-dir, Content-Security-Policy isə yalnız r4nd nonce-u daşıyan script-lərə icazə verir.',
  },
  {
    title: 'HttpOnly cookie-ni gizlədir',
    caption:
      'Səhifənin öz nonce script-i işləyir və document.cookie-ni oxuyur: none. HttpOnly cookie yenə hər request ilə server-ə gedir; sadəcə script-lər onu görə bilmir.',
  },
  {
    title: 'CSP script-i bloklayır',
    caption:
      'Inject olunmuş script-in nonce-u yoxdur, ona görə brauzer onu işlətmir və script-src-elem üçün securitypolicyviolation event-i atır. Deşik hələ də var; policy onu tutdu.',
  },
  {
    title: 'Əvvəl escape, sonra header-lər',
    caption:
      'Output-da escape deşiyi bağlayır. HttpOnly və nonce-lu CSP buraxılmış yeri daha az zərərli edir. İşləyən script yenə API-ni oxucu kimi çağıra bilər, ona görə heç biri escape-i əvəz etmir.',
  },
]

export const legend = [
  'şərh, göndərildiyi kimi',
  'developer-in yazdığı markup, policy',
  'mətn kimi göstərilib / vaxtında bloklanıb',
  'script-ə çevrilən şərh / oxunub',
  'heç vaxt işləmir / toxunulmayıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Səhifə brauzerin yuxarıdan aşağı parse etdiyi HTML-dir. Server saxlanmış mətni bu HTML-ə yapışdıranda parser
          saytın tag-lərini mətnin içindəki tag-lərdən ayıra bilmir. İçində <Code>{'<script>'}</Code> olan şərh
          script-ə çevrilir və hər oxucunun brauzerində saytın origin-i ilə işləyir: eyni cookie-lər, eyni API, eyni
          səhifə. Bu <Term>cross-site scripting</Term>-dir (XSS), saxlanılan növü isə səhifəni açan hər kəsə çatır.
          Düzəliş SQL parameter-ləri ilə eyni fikirdir: mətni mətn kimi saxla, onu HTML-ə qoyduğun yerdə escape et.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Output-da escape">
            mətn HTML-ə girəndə <Code>{'& < > " \''}</Code> simvollarını character reference-lərlə əvəz et.
            İstifadəçinin yazdığını saxla; render edəndə, render etdiyin yerə uyğun escape et.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="HttpOnly">
            cookie-ni <Code>document.cookie</Code>-dən gizlədən flag. Brauzer onu yenə göndərir, ona görə işləyən script
            yenə oxucu kimi hərəkət edə bilər; sadəcə session-u başqa yerə köçürə bilmir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Content-Security-Policy">
            hansı script-lərin işləyə biləcəyini sadalayan response header-i. <Code>{"script-src 'nonce-…'"}</Code> ilə
            yalnız hər response üçün təsadüfi nonce daşıyan script tag-ləri işləyir; inject olunmuşlar və inline event
            handler-lər rədd edilir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'İstifadəçi mətnini default olaraq escape edən template engine və ya framework ilə render et; bunu söndürməyin hər yolunu review məsələsi say.',
            'Kontekstə görə escape et: HTML mətni və dırnaqlı attribute-lar beş simvolu istəyir; URL, JavaScript və CSS öz qaydalarını, daha yaxşısı isə heç bir istifadəçi input-u istəmir.',
            'Session cookie-lər HttpOnly, Secure və SameSite dəyəri alır.',
            'Hər response üçün təzə nonce ilə (və ya sərt hash-larla) CSP göndər, script-lər üçün unsafe-inline olmasın. Nəyi sındıracağını görmək üçün Content-Security-Policy-Report-Only ilə başla.',
            'İstifadəçilər rich text yaza bilirsə, onu regex ilə yox, saxlanılan allowlist sanitiser ilə (DOMPurify, sanitize-html) təmizlə.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Input-da escape">
            Saxlamazdan əvvəl escape etmək datanı başqa hər istifadə üçün (axtarış, export, JSON API) korlayır və onu
            xam render edən yerləri yenə buraxır. Xam saxla, output-da escape et.
          </Trap>
          <Trap title="Heç dəyişməyən nonce">
            Nümunədəki <Code>r4nd</Code> output sabit qalsın deyə sabitdir. Əsl nonce hər response üçün təsadüfidir (
            <Code>crypto.randomBytes(16).toString('base64')</Code>); sabit nonce hər hücumçunun oxuya bildiyi paroldur. Header-in tam izahı Web kursundakı{' '}
            <LessonLink course="web" slug="csp">CSP</LessonLink> dərsindədir.
          </Trap>
          <Trap title="Stored, reflected, DOM">
            Stored XSS database-dən qayıdır; reflected XSS request-in özündən gəlir (səhifəyə əks olunan axtarış
            sözü); DOM XSS isə ümumiyyətlə server-ə çatmır. Növbəti dərs,{' '}
            <LessonLink course="sec" slug="dom-xss">DOM XSS və sink-lər</LessonLink>, onu əhatə edir.
          </Trap>
          <Trap title="Console nə göstərir">
            127.0.0.1-də Node server, headless Edge-də açılıb. Strict səhifə birincinin iframe-ində yüklənir, ona görə
            onun HttpOnly cookie-si birincini birinci səhifənin script-i işlədikdən sonra əvəz edir. Onun nonce script-i
            CSP pozuntularını özü bildirir, çünki checker brauzerin öz xəbərdarlıqlarını yox, səhifənin console-unu çap
            edir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bunu approve edərdinmi? Ad səhifəyə girməzdən əvvəl escape olunur."
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation={
              'Xeyr. esc() yalnız < və > ilə məşğul olur. alt attribute-da adın " simvolu dəyəri bağlayır və onerror="…" yeni attribute olur. /a.png şəkil deyil, ona görə onerror işləyir. " və \' simvollarını da (və &-i) escape et, attribute dəyərlərini dırnaqda saxla.'
            }
          />
          <Quiz
            filename="predict.js"
            question="Şərh script tag əvəzinə event handler işlədir. Səhifə nə log edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Nonce policy inline event handler-ləri də rədd edir və bunu script-src-attr kimi bildirir. Yalnız nonce daşıyan script element işləyə bilər. Şərh hələ də escape olunmamış HTML-dir: onu template yox, policy tutdu."
          />
          <Quiz
            filename="predict.js"
            question="Session cookie HttpOnly-dir. Inject olunmuş script nəyə nail olur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="sid-i oxuya bilmir, amma fetch('/api/me') same-origin request-dir, ona görə brauzer cookie-ni əlavə edir və API oxucu kimi cavab verir. HttpOnly cookie-nin köçürülməsini dayandırır; səhifə açıq olanda script-in hərəkət etməsini dayandırmır."
          />
        </div>
      </Section>
    </Article>
  )
}
