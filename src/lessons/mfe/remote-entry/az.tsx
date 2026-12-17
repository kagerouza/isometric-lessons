import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "remoteEntry.js". Technical terms (remote, host, container, chunk, module, build, runtime,
 * entry, cache…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir remote, iki module',
    caption:
      'Header komandası iki module açır: ./Header və ./Footer. Hər açar digər app-ların import etdiyi public addır; hər dəyər onun arxasındakı fayldır və o, private qalır.',
  },
  {
    title: 'filename entry-ni adlandırır',
    caption:
      'filename plugin-ə bir əlavə fayl yazmağı deyir: remoteEntry.js. Digər app-lara lazım olan yeganə ünvan budur: qalan hər şey onun vasitəsilə tapılır.',
  },
  {
    title: 'Build nə yazır',
    caption:
      'Açılan hər module üçün bir chunk, entry və header-in öz səhifəsi olan main.js. Chunk adları sabitdir (__federation_expose_ + ad), ona görə onları çap etmək təhlükəsizdir.',
  },
  {
    title: 'Host bir URL bilir',
    caption:
      'Host-un config-i header-dən yalnız remoteEntry.js-in ünvanını saxlayır: nə fayl adları, nə module siyahısı. Onlar brauzerdə oxunur.',
  },
  {
    title: 'Əvvəl entry gəlir',
    caption:
      'Host-un main.js-i işləyəndə header-in server-i bu ardıcıllıqla iki request alır: remoteEntry.js, sonra onun göstərdiyi Header chunk-ı. Footer və main.js fetch olunmur.',
  },
  {
    title: 'Remote-un adını daşıyan global',
    caption:
      'remoteEntry.js window.header-i, yəni container-i təyin edən script-dir. Onun iki method-u var: host-un paylaşılan library-lərini vermək üçün əvvəlcə çağırdığı init və bir module yükləyən get.',
  },
  {
    title: 'get factory qaytarır',
    caption:
      "get('./Footer') header/Footer import-unun çevrildiyi çağırışdır. O, factory function-a resolve olur; onu çağırmaq module-un export-larını verir, burada mount.",
  },
  {
    title: 'Chunk-lar lazım olanda yüklənir',
    caption:
      'Footer chunk-ı server-dən yalnız indi çıxdı. Entry açılan hər module-u siyahıya alır, amma chunk get onu ilk dəfə istəyəndə fetch olunur, header-in main.js-i isə heç vaxt.',
  },
]

export const legend = ['indi işdədir', 'sakit duran fayl və ya ayar', 'build olundu, yükləndi, işlədi', 'app-lar arasında keçir', 'build olunub, yüklənməyib']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Remote-un build-i digər app-lar üçün bir fayl yazır: <Code>remoteEntry.js</Code>. Onu script kimi yükləmək
          remote-un <Code>name</Code>-i ilə adlanan global təyin edir: <Term>container</Term>. Container{' '}
          <Code>exposes</Code>-da siyahıya alınan hər module-u və hər birinin hansı chunk-da olduğunu bilir, amma onları
          yükləmir: istənməsini gözləyir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="exposes">
            public addan private fayla. Kənardan yalnız bu adlar yüklənə bilər; hər biri öz chunk-ını alır,{' '}
            <Code>__federation_expose_</Code> və ad.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="init(shareScope)">
            host onu hər şeydən əvvəl bir dəfə çağırır və paylaşdığı library-ləri (React və s.) verir ki, remote öz
            nüsxələri əvəzinə onları işlətsin.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="get(name)">
            lazım olsa həmin module-un chunk-ını fetch edir və factory-yə resolve olur; factory-ni çağırmaq export-ları
            verir. Host-dakı <Code>import … from 'header/Footer'</Code> bu çağırışa compile olunur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Ardıcıllıq">
            host-un <Code>main.js</Code>-i, sonra <Code>remoteEntry.js</Code>, sonra səhifənin həqiqətən işlətdiyi hər
            chunk. Chunk-lar entry-ni gözləyir, ona görə entry hər remote module-dan bir round trip qabaqdadır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Niyə bir entry faylı">
        <p>
          Host remote-un chunk adlarını bilmədən build olunur, o adlar isə remote-un hər build-i ilə dəyişir. Entry faylı
          bunu mümkün edən ara addımdır: adı sabit qalır, remote ilə birlikdə yenidən build olunur və sabit public adları
          chunk-ların bu günkü adlarına bağlayır. Ona görə entry faylı həmişə təzə verilməlidir, chunk-lar isə uzun
          cache-lənə bilər; ona görə də entry-nin və ya container-in adını dəyişmək ona yönələn hər host-u sındırır. Bu
          nümunədə entry federation runtime-ın özünü də daşıyır, ona görə kiçik deyil: minify olunmamış təxminən 210 KB,
          minify olunmuş təxminən 92 KB (eyni checker ilə ölçülüb).
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'remoteEntry.js-in URL-ini, container adını və açılan hər adı public API kimi qəbul et: hər hansını dəyişmək breaking release-dir.',
            'Yalnız digər komandaların yükləməli olduğunu aç; qalan hər şey remote-a private qalır.',
            'remoteEntry.js-i qısa cache ilə, chunk-ları isə hash-li adlarla və uzun cache ilə ver.',
            'Chunk ilk istifadədə fetch olunur, ona görə səhifənin heç import etmədiyi module heç nəyə başa gəlmir.',
            'Entry hər remote module-dan bir request qabaqdadır: səhifəyə remote dərhal lazımdırsa onu preload et.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyər tələlər">
        <Traps>
          <Trap title="Container adı ünvanın hissəsidir">
            <Code>header@http://…/remoteEntry.js</Code> “bu script-i yüklə, sonra <Code>header</Code> global-ını oxu”
            deməkdir. Remote adını dəyişsə, script problemsiz yüklənir, global isə yoxdur, quiz 3-də göründüyü kimi.
          </Trap>
          <Trap title="404 runtime error kodu kimi görünür">
            Olmayan entry faylı <Code>#RUNTIME-008</Code>, olmayan container isə <Code>#RUNTIME-001</Code> kimi bildirilir.
            Əvvəlcə network tab-da <Code>remoteEntry</Code>-i axtar: status kodu ikisini bir-birindən ayırır.
          </Trap>
          <Trap title="Cache-dəki entry chunk-larından çox yaşayır">
            Brauzer köhnə <Code>remoteEntry.js</Code>-i saxlasa, yeni deploy-un silə biləcəyi chunk-ları istəyir.{' '}
            <LessonLink course="mfe" slug="deploys-and-caching">
              Deploy-lar və caching dərsi
            </LessonLink>{' '}
            bunu göstərir,{' '}
            <LessonLink course="web" slug="caching">
              HTTP caching dərsi
            </LessonLink>{' '}
            isə header-ləri izah edir.
          </Trap>
          <Trap title="Console nəyi göstərir">
            Nümunə real webpack 5 və <Code>@module-federation/enhanced</Code> ilə build olunur, :3000 (host) və :3001
            (header) üzərində verilir və headless Edge-də açılır. <Code>files()</Code> build olunmuş faylları,{' '}
            <Code>requests()</Code> son çağırışdan bəri hər server-dən nə istənildiyini siyahıya alır,{' '}
            <Code>page.eval()</Code> isə səhifədə ifadə icra edir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Host indi həm Header-i, həm Footer-i import edir. Header-in server-i neçə fayl göndərir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Üç: remoteEntry.js və import olunan hər module üçün bir chunk. Header-in öz main.js-i yenə yüklənmir."
          />
          <Quiz
            filename="predict.js"
            question="Header komandası filename: 'header-entry.js' yazır. Host dəyişməyib. Səhifə nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Host hələ də artıq olmayan remoteEntry.js-i istəyir. Script yüklənmir və runtime RUNTIME-008 bildirir. Hər iki build uğurlu idi."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiqləyərdinmi? Header komandası container-in adını header-dən siteHeader-ə dəyişir."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. Entry yüklənir (200), amma indi window.siteHeader təyin edir, host isə window.header oxuyur, ona görə export yoxdur. Container-in adını dəyişmək hər host-un eyni release-də dəyişməsini tələb edir."
          />
        </div>
      </Section>
    </Article>
  )
}
