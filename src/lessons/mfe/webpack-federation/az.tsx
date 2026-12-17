import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Module Federation in webpack". Technical terms (plugin, container, remote, host, chunk, entry,
 * async boundary, factory, bootstrap, shared, eager, build…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İki tərəfdə bir plugin',
    caption:
      'Host və remote @module-federation/enhanced-dən eyni plugin-i işlədir. App-in nəyi paylaşması və ya yükləməsi yalnız ona verdiyi seçimlərdən asılıdır.',
  },
  {
    title: 'name container-in global-ıdır',
    caption:
      "name: 'header' remoteEntry.js-in window-da təyin edəcəyi addır. Host-lar məhz bu adı işlətməlidir; onu dəyişmək breaking change-dir.",
  },
  {
    title: 'filename və exposes',
    caption:
      'filename entry faylını adlandırır; exposes public adları fayllara bağlayır. Hər açar ./ ilə başlayır və host-ların slash-dan sonra yazdığı odur: header/Header.',
  },
  {
    title: 'remotes: açar, ad, URL',
    caption:
      'Açar, header, host-un kodundakı import prefix-idir. Dəyər isə container-in adı, @ və onun remoteEntry.js-inin URL-idir.',
  },
  {
    title: 'Entry bir dynamic import-dur',
    caption:
      "import('./bootstrap') app-i öz chunk-ına qoyur. Webpack chunk-ı işə salmazdan əvvəl federation həmin chunk-a digər app-lardan lazım olanı yükləyir: burada remoteEntry.js və Header module-u.",
  },
  {
    title: 'O vaxta remote artıq buradadır',
    caption:
      'bootstrap.js header/Header-i lokal module kimi import edir və mount-u dərhal çağırır. Edə bilir, çünki onun chunk-ı yalnız Header module-u gələndən sonra işləyir.',
  },
  {
    title: 'Beş request, header göründü',
    caption:
      ':3000-dən host /, main.js və bootstrap chunk-ı, sonra :3001-dən remoteEntry.js və Header chunk-ı. Səhifə header-i göstərir.',
  },
  {
    title: 'Bootstrap-ı atla',
    caption:
      'Cazibədar təmizlik: bootstrap.js-in iki sətrini index.js-ə köçür və ara addımı sil. Yenə də heç bir xəbərdarlıqsız build olunur. Yalnız host yenidən build olunur.',
  },
  {
    title: 'Module hələ yoxdur',
    caption:
      "İndi header/Header main.js-in özünə, başlayarkən sinxron lazımdır. Onu heç kim fetch etməyib, ona görə webpack həmin module üçün factory tapmır və onu çağırmaq uğursuz olur: undefined-in 'call'-unu oxumaq.",
  },
  {
    title: 'Remote-dan heç soruşulmadı',
    caption:
      'Cəmi iki request: səhifə və main.js. remoteEntry.js heç fetch olunmadı, çünki xəta əvvəl gəldi. Federation-a yükləmək üçün imkanı məhz async boundary verir.',
  },
]

export const legend = ['indi işdədir', 'sakit duran fayl və ya ayar', 'yükləndi, işlədi, göründü', 'app-lar arasında keçir, xəta verdi', 'build olunub, heç yüklənmir']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Webpack-də federation hər app-də konfiqurasiya olunan bir plugin-dir: <Code>ModuleFederationPlugin</Code>.
          Remote ona <Code>name</Code>, <Code>filename</Code> və <Code>exposes</Code> verir; host <Code>remotes</Code>{' '}
          verir; hər ikisi <Code>shared</Code> verə bilər. Tələ vaxtdadır: remote module-lar və paylaşılan library-lər
          şəbəkədən gəlir, ona görə onları işlədən kod onlar gələnə qədər işləməməlidir. <Term>Async boundary</Term>, yəni{' '}
          <Code>import('./bootstrap')</Code> entry-si, webpack-in gözlədiyi yerdir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="name / filename / exposes">
            remote-un tərəfi: entry-sinin təyin etdiyi global, entry faylının adı və private fayllara bağlanan public adlar
            (hər biri <Code>./</Code> ilə başlayır).
          </KeyItem>
          <KeyItem swatch="bg-stack" name="remotes">
            host-un tərəfi: <Code>name@url</Code>-ə bağlanan import prefix-i. Prefix host üçün lokaldır;{' '}
            <Code>@</Code>-dan əvvəlki ad isə remote-un <Code>name</Code>-i ilə üst-üstə düşməlidir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="import('./bootstrap')">
            app-i ayrı chunk edir. Chunk-ın yüklənməsi federation-un remote module-ları fetch etdiyi və paylaşılan
            versiyaları həll etdiyi nöqtədir, həmin chunk-ın kodundan heç biri işləməzdən əvvəl.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Onsuz">
            <Code>main.js</Code> başlayarkən onlara sinxron ehtiyac duyur, onlar isə hələ yoxdur. Remote import-u
            çatışmayan factory kimi, paylaşılan library isə <Code>#RUNTIME-006</Code> ilə uğursuz olur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Boundary niyə işləyir">
        <p>
          Webpack chunk-ı handler-lər siyahısı ilə yükləyir: chunk-ın asılı olduğu hər növ şey üçün biri. Federation ikisini
          əlavə edir: biri remote module-ları container-ləri vasitəsilə fetch edir, digəri paylaşılan library-ləri seçib
          yükləyir. Hər ikisi bootstrap chunk-ı istənəndə, chunk-ın öz yüklənməsi ilə yanaşı işləyir, ona görə{' '}
          <Code>bootstrap.js</Code> işləyəndə <Code>header/Header</Code> export-ları hazır olan adi module-dur. Entry
          faylının özü remote və shared import-larından təmiz qalmalıdır; o, bir sətir ola bilər. Eyni fikir app yox,
          komponent səviyyəsində lazy import-dur; React-in{' '}
          <LessonLink course="react" slug="suspense-use">
            Suspense dərsinə
          </LessonLink>{' '}
          bax.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            "Entry faylını import('./bootstrap') olaraq saxla, app-i isə, hər remote və shared import daxil olmaqla, onun arxasına qoy.",
            'Hər exposes açarını ./ ilə başlat, host-lar ondan sonrakı hissəni yazsın: header/Header.',
            'name, filename və exposes açarlarını remote-un public API-si kimi qəbul et.',
            'Paylaşılan library-də eager: true-nu yalnız host-un həqiqətən async boundary-si ola bilməyəndə işlət: o, library-ni main.js-ə köçürür.',
            'Digər tərəf nə desə də, hər iki build uğurlu olur: hər hansını release etməzdən əvvəl host və remote-u birlikdə test et.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyər tələlər">
        <Traps>
          <Trap title="Bir səhv üçün iki fərqli xəta">
            Bootstrap olmadan remote import-u <Code>reading 'call'</Code> ilə, paylaşılan library isə{' '}
            <Code>loadShareSync failed!</Code> ilə uğursuz olur (quiz 1). Hər ikisi eyni şeydir: nəsə async boundary-dən
            əvvəl lazım oldu.
          </Trap>
          <Trap title="eager: true qiyməti hər səhifəyə köçürür">
            Eager paylaşılan library <Code>main.js</Code>-ə bundle olunur və oradan təklif edilir, ona görə host boundary
            olmadan başlayır (quiz 2), amma library indi remote onu verə biləcəyi halda belə host-un ilk yüklənməsindədir.
          </Trap>
          <Trap title="Host-un remote açarı yalnız lokal alias-dır">
            <Code>remotes: {'{'} nav: 'header@…' {'}'}</Code> host sonra <Code>nav/Header</Code>-i import edərsə işləyir.
            Üst-üstə düşməli olan <Code>@</Code>-dan əvvəlki hissədir, yəni remote-un öz adı.
          </Trap>
          <Trap title="Console nəyi göstərir">
            Nümunə real webpack 5 və <Code>@module-federation/enhanced</Code> ilə build olunur, :3000 (host) və :3001
            (header) üzərində verilir və headless Edge-də açılır. <Code>write()</Code> host-un index.js-ini əvəz edir,{' '}
            <Code>build('host')</Code> yalnız host-u yenidən build edir; <Code>requests()</Code> son çağırışdan bəri
            server-lərdən nə istənildiyini siyahıya alır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Host react-ı paylaşır və onu bootstrap olmadan birbaşa index.js-dən import edir. Səhifə nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="react paylaşılır, ona görə share scope-dan gəlməlidir, o isə async boundary-də həll olunur. Boundary yoxdur, ona görə sinxron axtarış uğursuz olur (RUNTIME-006) və log sətri heç işləmir."
          />
          <Quiz
            filename="predict.js"
            question="Eyni host, amma react eager: true ilə paylaşılır. Nə çap olunur və host hansı faylları build etdi?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="İşləyir: eager paylaşılan library main.js-ə build olunur və dərhal əlçatandır. Artıq ayrı React chunk-ı yoxdur; hər ziyarət onu main.js ilə yükləyir."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiqləyərdinmi? Header komandası exposes açarını './Header' yox, Header yazır."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. Hər iki build keçir, amma container indi module-u başqa adla siyahıya alır, host-un header/Header import-u isə ./Header istəyir, o da yoxdur. ./ prefix-ini saxla."
          />
        </div>
      </Section>
    </Article>
  )
}
