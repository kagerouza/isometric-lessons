import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "What a micro-frontend is". Technical terms (micro-frontend, host, remote, build, deploy, chunk,
 * module, runtime, Module Federation…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İki app, iki komanda',
    caption:
      'header/ və host/ öz webpack config-i, build-i və server-i olan ayrı app-lardır. Header komandası host komandası olmadan release edə bilər, əksinə də.',
  },
  {
    title: 'Header komandası module-u açır',
    caption:
      'exposes başqa app-ların onun hansı fayllarını yükləyə biləcəyini deyir: burada yalnız Header.js, ./Header adı ilə. filename onları siyahıya alan faylı adlandırır: remoteEntry.js.',
  },
  {
    title: 'Müqavilə bir function-dır',
    caption:
      'Header.js mount(el) export edir: ona element ver, header-i çəksin. Host-a başqa heç nə lazım deyil, ona görə header komandası hətta framework-ü dəyişə bilər.',
  },
  {
    title: 'Host remote-u URL ilə adlandırır',
    caption:
      'remotes header adını onun remoteEntry.js ünvanına bağlayır. Header komandasının kodundan host-a heç nə kopyalanmır: yalnız bu ünvan.',
  },
  {
    title: 'Entry yalnız bootstrap-ı başladır',
    caption:
      'Host-un index.js-i yalnız bootstrap.js-i import edir, app isə oradadır. Bu async addım federation-a remote-u ondan asılı kod işləməzdən əvvəl fetch etməyə imkan verir; webpack dərsi onsuz nəyin sındığını göstərir.',
  },
  {
    title: 'Başqa build-dən import',
    caption:
      'header/Header package import-u kimi görünür, amma webpack onu həll etmir və runtime-da yükləyir. Host build-ində ümumiyyətlə Header faylı yoxdur.',
  },
  {
    title: 'Brauzer iki server-dən fetch edir',
    caption:
      'Səhifə host-un main.js-ini :3000-dən, sonra remoteEntry.js və Header chunk-ını :3001-dən yükləyir. Header komandasının öz index.js-i heç yüklənmir: səhifə yalnız ./Header istədi.',
  },
  {
    title: 'Hər iki komandanın kodu bir səhifədə işləyir',
    caption:
      'Import həll olunan kimi bootstrap.js işləyir və mount-u çağırır, o da h1-i çəkir. İki build, iki server, bir tab-da bir səhifə, bir document-i paylaşır.',
  },
  {
    title: 'Build-də yox, brauzerdə birləşib',
    caption:
      'Səhifə header komandasının h1-ini göstərir, faylları isə iki origin-dən gəlib. Micro-frontend budur: öz başına release olunan build-lərdən runtime-da birləşən bir səhifə.',
  },
]

export const legend = ['indi işdədir', 'sakit duran fayl və ya ayar', 'yükləndi, işlədi, göründü', 'app-lar arasında keçir', 'build olunub, heç yüklənmir']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Micro-frontend</Term> səhifənin başqa komandanın öz qrafiki ilə build və deploy etdiyi hissəsidir. Açdığın
          səhifə yenə bir tab-da bir document-dir, amma kodu bir neçə server-dəki bir neçə build-dən gəlir və brauzerdə,
          runtime-da birləşir. <Term>Module Federation</Term> ilə səhifənin sahibi olan komanda <Term>host</Term>-u, digər
          hər komanda isə başqalarına yükləməyə icazə verdiyi module-ları siyahıya alan əlavə fayl,{' '}
          <Code>remoteEntry.js</Code> dərc edən <Term>remote</Term>-u build edir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Host">
            səhifənin və URL-in sahibidir. Config-i hər remote-u və onun entry faylının harada olduğunu adlandırır; kodu
            remote module-larını package kimi import edir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Remote">
            bir əlavə output-u olan adi app: <Code>remoteEntry.js</Code> və açılan hər module üçün bir chunk. Kənardan
            yalnız <Code>exposes</Code>-da siyahıya aldığı yüklənə bilər.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Runtime-da birləşir">
            host-un build-ində remote kodu yoxdur, yalnız ünvan var. Brauzer remote-un fayllarını səhifə işləyəndə fetch
            edir, ona görə remote host yenidən build olunmadan redeploy ola bilər.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Müqavilə">
            komandalar arasında keçən interface-dir: burada <Code>mount(el)</Code>. Onu public API kimi kiçik və sabit
            saxla.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Komandalar bunu niyə edir və bunun qiyməti">
        <p>
          Qazanc müstəqillikdir: komanda böyük səhifədəki hissəsini heç kimi gözləmədən test, release və rollback edə
          bilər; bu, bir məhsul üzərində çox komanda işləyəndə vacibdir. Qiyməti isə bir build-in əvvəllər zəmanət
          verdiyi hər şeydir: çatışmayan module indi build zamanı yox, brauzerdə xəta verir, library-nin iki nüsxəsi
          yüklənə bilər, style-lar toqquşa bilər, deploy isə artıq açıq olan səhifəni sındıra bilər. Kursun qalanı bunları
          bir-bir götürür, son dərs isə bölmənin ümumiyyətlə dəyib-dəymədiyini soruşur.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Komponent ölçüsünə görə yox, komanda sahibliyinə görə böl: remote bir komandanın release etdiyi vahiddir.',
            'Remote-ları həmişə remoteEntry.js-ə yönəlt, heç vaxt remote-un öz səhifə bundle-ına yox.',
            'Kiçik, sabit interface aç (mount, komponent) və onu dəyişməyi breaking release kimi qəbul et.',
            "Host-un entry-sini import('./bootstrap') olaraq saxla ki, remote-lar app başlamazdan əvvəl yüklənə bilsin.",
            'Remote-un runtime-da olmaya biləcəyini fərz et: tək build-in tutacağı xətalar indi istifadəçilərə çatır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyər tələlər">
        <Traps>
          <Trap title="Yenə də build olunur">
            Header komandası Footer açmasa belə <Code>import … from 'header/Footer'</Code> problemsiz build olunur:
            webpack remote-u naməlum sayır. Səhv brauzerdə üzə çıxır, quiz 2-də göründüyü kimi.
          </Trap>
          <Trap title="Iframe eyni şey deyil">
            Iframe də başqa komandanın səhifəsini tam təcridlə yerləşdirir, amma o ayrı document-dir: ortaq layout,
            style və ya state yoxdur, öz yüklənməsi var. Federation kodu bir document-ə qoyur.{' '}
            <LessonLink course="web" slug="shadow-dom">
              Shadow DOM dərsi
            </LessonLink>{' '}
            style-lar üçün orta yolu göstərir.
          </Trap>
          <Trap title="Console nəyi göstərir">
            Nümunə real webpack 5 və <Code>@module-federation/enhanced</Code> ilə build olunub, hər app kiçik statik
            server-lə verilir (host :3000-də, header :3001-də) və headless Edge-də açılır. <Code>browser · </Code> ilə
            işarələnmiş sətirlər səhifədən gəlir; qalanını <Code>run.js</Code> çap edir: build olunmuş faylları siyahıya
            alan, səhifəni açan və hər request-in hansı server-ə çatdığını oxuyan driver.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Header komandasının öz index.js-i sətir log edir. Host səhifəsi yüklənəndə o çap olunurmu?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Host remoteEntry.js-i və ./Header üçün chunk-ı yükləyir, başqa heç nə. index.js header komandasının öz səhifəsidir; yalnız kimsə localhost:3001-i açanda işləyir."
          />
          <Quiz
            filename="predict.js"
            question="Host header komandasının heç açmadığı header/Footer-i import edir. Build uğursuz olurmu?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Hər iki build uğurlu olur: host remote-un nəyi açdığını bilə bilməz. Xəta runtime-da, brauzerdə, container-dən siyahısında olmayan module istənəndə gəlir."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiqləyərdinmi? Host indi header-in main.js-inə yönəlib. Nə baş verir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. main.js header-in öz səhifəsidir: işləyir (və log edir), amma federation container-i deyil, ona görə runtime export tapmır və header heç mount olunmur. Remote-lar remoteEntry.js-ə yönəlməlidir."
          />
        </div>
      </Section>
    </Article>
  )
}
