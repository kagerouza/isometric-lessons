import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Extensions inside your page". Technical terms (extension, content script, isolated world, DOM,
 * node, global, hydration, selector…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Öz siyahısını sayan app',
    caption: 'Səbətdə iki element var. Check out-da app.js document-dəki <li> elementlərini sayır və rəqəmi çap edir. O, həm də window.appState saxlayır.',
  },
  {
    title: 'Extension-sız: 2 element',
    caption: 'Birinci tab-da extension yoxdur, guest pəncərə və ya təmiz profil kimi. Say düzdür. Əvvəlcə burada təkrarlamaq bug-ın ümumiyyətlə sənin olub-olmadığını deyir.',
  },
  {
    title: 'Content script səhifəyə qoşulur',
    caption: 'Extension-ın content script-i DOM hazır olandan sonra sənin tab-ının içində işləyir. Sənin app-ının gördüyü eyni document-i görür, amma öz JavaScript dünyasında işləyir.',
  },
  {
    title: 'Ayrı global-lar',
    caption: 'Extension-dan window.appState undefined-dir: hər dünyanın öz window obyekti və global-ları var. Onun console.log-u yenə sənin Console-una düşür, extension-ın faylına link ilə.',
  },
  {
    title: 'Ortaq DOM: 3 element',
    caption: 'Extension sənin siyahına <li> əlavə etdi. Kodun DOM node-larını sayır, ona görə indi 3 deyir. Bug report “səhv say” deyir; kodun isə dəyişməyib.',
  },
  {
    title: 'Elements yad node-u göstərir',
    caption: 'Elements kupon <li>-ni hər hansı node kimi göstərir. Onu sənin heç bir JSX-in, template-in və ya faylın yaratmır: kodunda tapa bilmədiyin node extension-ın ilk əlamətidir.',
  },
  {
    title: 'Mətn altından dəyişdirilib',
    caption: 'Tərcüməçilər və qrammatika yoxlayıcıları mətn node-larını yerindəcə əvəz edir. Başlıq mətnini müqayisə edən test və ya yoxlama yalnız o istifadəçidə uğursuz olur, o node-lara sahib framework isə onları yeniləməyi dayandıra bilər.',
  },
  {
    title: 'Səhifə də onu görmür',
    caption: 'Tərsi də doğrudur: window.extFlag sənin kodun üçün mövcud deyil. Extension-lar sənin dəyişənlərini oxuya bilmir, sən də onları global-lar vasitəsilə aşkar edə bilmirsən; yalnız DOM dəyişiklikləri ortaqdır.',
  },
]

export const legend = ['indi işdədir', 'sakit duran script və ya node', 'sənin app-ın, düzgün', 'extension-ın əlavə etdiyi və ya dəyişdiyi', 'bu dünyadan görünmür']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          İstifadəçilərinin brauzerləri sənin brauzerin deyil. Password manager-lər, ad blocker-lər, tərcüməçilər,
          qrammatika yoxlayıcıları və kupon axtaranlar girdikləri səhifələrə <Term>content script</Term>-lər yeridir.
          Content script <Term>isolated world</Term>-də işləyir: öz <Code>window</Code>-u və global-ları var, ona görə
          sənin dəyişənlərini oxuya bilmir, sən də onunkuları. Amma <Term>DOM</Term> birdir. Onun əlavə etdiyi hər node,
          yenidən yazdığı hər mətn və təyin etdiyi hər atribut sənin document-ində, səninkilərin yanındadır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Ortaq">
            DOM: node-lar, mətn, atributlar, class-lar, yeritdiyi style-lar. Həmçinin DOM node-larında dispatch olunan
            event-lər.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Ortaq deyil">
            JavaScript global-ları və prototype-lar: <Code>window.appState</Code> onun üçün undefined-dir, onun dəyişənləri
            sənə görünmür.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Əlamətlər">
            bir artıq say, sənin tərcümələrində olmayan mətn, yeridilmiş düymənin sürüşdürdüyü layout, node-u yeniləməyi
            dayandıran framework.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Yoxlama">
            extension-sız guest pəncərədə və ya təzə profildə təkrarla. Orada yoxdur? Extension-dır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Öz bug-ını extension-ınkından ayırmaq">
        <p>
          İstifadəçidən extension siyahısını tez soruş, sonra onlarsız təkrarla: guest pəncərə, yeni brauzer profili və ya
          incognito pəncərə (icazə verilməyibsə orada extension-lar söndürülüb). Elements-də sənin heç bir kodunun render
          etmədiyi node-ları axtar: tanımadığın custom element-lər, vendor prefiksli id və ya class-lar,{' '}
          <Code>&lt;body&gt;</Code>-nin sonunda <Code>&lt;div&gt;</Code>, tərcüməçinin mətn ətrafına qoyduğu{' '}
          <Code>&lt;font&gt;</Code>-lar. Content script-in log etdiyi mesajlar Console-da yanında extension-ın fayl adı ilə
          görünür, script-ləri isə Sources-da Content scripts altında siyahılanır. Server-də render olunan React və
          Next.js app-larında ən gur əlamət <Term>hydration mismatch</Term> xətasıdır: extension React markup-u müqayisə
          etməzdən əvvəl <Code>&lt;html&gt;</Code> və ya <Code>&lt;body&gt;</Code>-yə atribut əlavə edib, ona görə
          server-in HTML-i ilə client-inki uyğun gəlmir. Hydration-ın necə müqayisə etdiyi{' '}
          <LessonLink course="react" slug="hydration">
            hydration
          </LessonLink>{' '}
          dərsindədir.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            '“Məndə işləyir” bug-ını debug etməzdən əvvəl onu extension-sız guest pəncərədə təkrarla.',
            'Say və mətni document üzərində querySelectorAll-dan yox, state-indən çıxar.',
            'Elements-dəki tanımadığın node-lara şübhəli kimi bax: onları sənin heç bir faylın yaratmır.',
            'Extension-ları global-lar vasitəsilə aşkar etməyə çalışma: sən onları görmürsən, onlar da səninkiləri.',
            'Hydration xəbərdarlığını (suppressHydrationWarning) yalnız extension-ın toxunduğu element-də və yalnız bunu təsdiqlədikdən sonra susdur.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Selector-u daraltmaq kömək etmir">
            Siyahına əlavə edən extension sənin container-inin içinə əlavə edir. Quiz 3 <Code>#cart li</Code>-ni sayır və
            yenə 3 alır. Data-nı say (<Code>items.length</Code>), DOM isə nə istəyir desin.
          </Trap>
          <Trap title="Yüklənəndə düz, click-də səhv">
            Content script-lər adətən DOM hazır olandan sonra, sənin inline və bloklayan script-lərindən sonra işləyir.
            Yüklənmədə edilən yoxlama yalnız sənin node-larını görür; bir saniyə sonrakı eyni yoxlama onlarınkını da görür
            (quiz 2).
          </Trap>
          <Trap title="Tərcüməçilər və React">
            Səhifə tərcüməçisi mətn node-larını özününkü ilə əvəz edir. React hələ də köhnə node-ları saxlayır, ona görə
            sonrakı yeniləmələr “Failed to execute 'removeChild' on 'Node'” kimi xətalarla uğursuz ola bilər. Belə xətalar
            bir dildə toplanırsa, əvvəlcə tərcüməyə şübhələn.
          </Trap>
          <Trap title="Console-un göstərdiyi">
            Nümunə real extension-ların söndürüldüyü headless Edge-də localhost:5300-də işləyir.{' '}
            <Code>open(…, {"{ extension: 'ext.js' }"})</Code> <Code>ext.js</Code>-i{' '}
            <Code>Page.addScriptToEvaluateOnNewDocument</Code> ilə ayrı adlı dünyada qeydə alır və DOMContentLoaded-də
            işlədir: Chrome-un content script-i işlətdiyi kimi isolated world. <Code>page.eval()</Code> Console-un default
            context-i kimi səhifənin öz dünyasında işləyir. <Code>browser ·</Code> ilə başlayan sətirlər səhifənin
            console-udur, extension-ınkı da daxil.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Səhifə global və data atributu təyin edir. Extension nəyi görür?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="window.user səhifənin dünyasında yaşayır, ona görə extension-ın typeof-u undefined-dir. data-user body element-indədir, hər iki dünyanın bölüşdüyü DOM-da, ona görə ana oxunur. Səhifələr və extension-lar qəsdən də belə danışır: DOM və ya postMessage vasitəsilə."
          />
          <Quiz
            filename="predict.js"
            question="app.js elementləri yüklənəndə və click-də sayır. Hər say nə deyir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="app.js səhifə parse olunarkən, DOMContentLoaded-dən əvvəl işləyir, ona görə birinci say yalnız HTML-dəki iki elementi görür. Content script bundan sonra işləyir və üçüncünü əlavə edir; click onu görür."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiq edərdinmi? İstifadəçinin səhv element sayını yalnız #cart li-ni saymaqla düzəldir."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. Extension kuponunu #cart-ın içinə əlavə edib, ona görə daraldılmış selector onu da sayır. Say başqa kodun dəyişə bildiyi DOM-dan yox, səbət data-sından gəlməlidir."
          />
        </div>
      </Section>
    </Article>
  )
}
