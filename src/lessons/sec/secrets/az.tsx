import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Secrets in code and logs". Technical terms (secret, key, token, log, bundle, commit, history,
 * environment, logger, redact, rotate, header, request…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Request-də token',
    caption:
      'Request authorization header-ində bearer token, sk_live_42 daşıyır. Server-ə o yalnız bu request üçün lazımdır, başqa heç yerdə.',
  },
  {
    title: 'Olduğu kimi log olunub',
    caption:
      'Bütün request-i log etmək token-i açıq yazır. Log-lar fayllara, axtarış alətlərinə və vendor-lara kopyalanır, onları database-dən qat-qat çox adam oxuya bilir.',
  },
  {
    title: 'Çıxışda redact et',
    caption:
      'redact() JSON.stringify replacer-idir: hər key və value-nu yazılmazdan əvvəl görür. Məlum secret field-ləri, burada authorization, [redacted] olur.',
  },
  {
    title: 'Və key-ə oxşayan hər şey',
    caption:
      'İkinci tor: key-ə oxşayan istənilən string də gizlədilir, hansı field-də olursa olsun, məsələn içində URL olan error mesajı. Field adları siyahısı həmişə birini buraxır.',
  },
  {
    title: 'Secret-lər environment-dən gəlir',
    caption:
      'Ödəniş key-i koddan yox, environment-dən oxunur. config() onu başlanğıcda yoxlayır: olmayan key server-i indi dayandırır, saatlar sonra ilk ödənişdə yox.',
  },
  {
    title: 'Source-dan silinib',
    caption:
      'Əvvəllər key koda yazılmışdı. Sonra kimsə onu process.env.PAY_KEY ilə əvəz edib, ona görə src/pay.js təmizdir. Çoxları axtarmağı burada dayandırır.',
  },
  {
    title: 'Hələ də ship olunur, hələ də saxlanır',
    caption:
      'Scanner ship olunan və saxlanan hər şeyi oxuyur. Build olunmuş bundle-da köhnə key hələ var, onu silən history diff-də də. Hər ikisi repo və sayt qədər ictimaidir.',
  },
  {
    title: 'Rotate et, sonra təmizlə',
    caption:
      'Bundle-a və ya push olunmuş commit-ə çatan key ictimaidir. Onu provider-də ləğv et və environment-ə yenisini qoy. Rotate etmədən history-ni yenidən yazmaq heç nəyi qorumur.',
  },
]

export const legend = [
  'saxlanan secret / onu işləyən kod',
  'zərərsiz data / təhlükəsiz',
  'açıq yazılmış secret / sızıb',
  'redact olunub, yoxdur, ləğv olunub / toxunulmayıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Secret indiyə qədər yazıldığı ən az gizli yer qədər gizlidir. Kod, build olunmuş bundle, commit, log sətri,
          error mesajı, screenshot: hər biri sənin idarə etmədiyin adamlara və sistemlərə, çox vaxt həmişəlik
          kopyalanır. Deməli iş string-i yaxşı gizlətmək deyil; onu server-dən çıxan hər kanaldan uzaq saxlamaq və
          birinə girən kimi <Term>sızmış</Term> saymaqdır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Secret-lər harada yaşayır">
            environment-də və ya secret manager-də, başlanğıcda bir dəfə oxunur, orada yoxlanır və ona ehtiyacı olan tək
            client-ə ötürülür. Heç vaxt source-da, heç vaxt brauzer üçün build olunan heç nədə.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Çıxışda">
            field adına və formaya görə redact et (<Code>sk_live_…</Code>, <Code>Bearer …</Code>, URL-lərdəki
            parollar), özü də logger-in içində, ki hər çağırış yeri əhatə olunsun.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Sızmadan sonra">
            rotate et: köhnə key-i provider-də ləğv et, yenisini al. Sətri silmək, hətta history-ni yenidən yazmaq artıq
            çıxarılmış kopyaları geri qaytarmır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Secret-ləri environment-dən və ya secret manager-dən oxu; biri yoxdursa, başlanğıcda dayan, heç vaxt default key-ə keçmə.',
            'Front-end koduna secret getmir: bundler-in kodun içinə qoyduğu hər dəyişən (VITE_*, NEXT_PUBLIC_*) ictimaidir.',
            'Logger-də field adına və pattern-ə görə redact et, request body və header-lərini default olaraq log-lardan kənarda saxla.',
            'CI-da commit-ləri, history-ni və build nəticəsini key pattern-ləri üçün scan et (gitleaks, trufflehog, GitHub secret scanning), yalnız işçi qovluğu yox.',
            'Sızmış key əvvəl rotate olunur, sonra təmizlənir. Qısa ömürlü, dar səlahiyyətli key-lərə üstünlük ver ki, sızma az dəyərli olsun.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Repo-da .env">
            Bir dəfə commit olunmuş <Code>.env</Code> bu gün <Code>.gitignore</Code>-da olsa belə, history-də
            həmişəlik qalır. Adları olan, dəyərləri olmayan <Code>.env.example</Code> commit et.
          </Trap>
          <Trap title="Error-lar secret daşıyır">
            Connection string-lər, imzalı URL-lər və request config-ləri exception mesajlarına və stack trace-lərə,
            oradan da error tracker-lərə düşür. Onları error-un yarandığı yerdə gizlət.
          </Trap>
          <Trap title="Test və live key-lər">
            Development-də “müvəqqəti” live key işlədən kod bir gün onu ship edəcək. Lokalda provider-in test key-lərini
            işlət, live key isə yalnız production-da olsun.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node 26.15-də işləyir. Onun repo-su temp qovluqda üç fayldır: source, build olunmuş bundle və git
            history-ni əvəz edən diff. sk_live_42 uydurmadır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu CI yoxlamasını approve edərdinmi? Üç faylda live key var."
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr: 3-dən 2-sini tapır. g flag-li regex test() çağırışları arasında lastIndex-i yadda saxlayır. a.js-də uyğunluqdan sonra b.js-ə key-dən sonrakı 15-ci indeksdən başlayır, heç nə tapmır və sıfırlanır. test() üçün g flag-ini çıxar və ya match() işlət."
          />
          <Quiz
            filename="predict.js"
            question="toJSON token-i gizlədir. İki log sətri nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="JSON.stringify toJSON-u çağırır, amma console.log util.inspect işlədir, o da toJSON-a baxmır və hər own property-ni çap edir. Redaction logger-də olmalıdır və ya token-i object-dən kənarda saxla (private #field inspect-də görünmür)."
          />
          <Quiz
            filename="predict.js"
            question="Connection xətası database URL-i ilə log olunur. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Birinci sətir parolu log-a qoyur. url.password-u set etmək onu çap etməzdən əvvəl gizlədir; daha yaxşısı yalnız host-u və database adını log et."
          />
        </div>
      </Section>
    </Article>
  )
}
