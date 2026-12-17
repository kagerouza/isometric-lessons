import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Routing across apps". Technical terms (host, remote, router, history, path prefix, deep link,
 * popstate, pushState, base…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'URL host-a məxsusdur',
    caption:
      'Hansı path-ın hansı app-a aid olduğunu host həll edir. /cart altındakı hər şey cart komandasınındır; başqa prefix-lər başqa komandalara gedərdi. Cart öz path-larından kənardakıları heç görmür.',
  },
  {
    title: 'Cart öz base-ini və qalanını alır',
    caption:
      "mount yaşadığı prefix-i və path-ın qalanını alır: /cart/42 üçün '42', /cart üçün ''. Bu qalığın nə demək olduğunu cart həll edir; host onu heç parse etmir.",
  },
  {
    title: 'Verilən base altında link-lər',
    caption:
      'Cart href-ləri base-dən qurur, ona görə eyni build bu gün /cart altında, sabah /shop/cart altında işləyir. Bunlar əsl link-lərdir: yeni tab-da açmaq işləyir.',
  },
  {
    title: 'Bütün səhifə üçün bir click handler',
    caption:
      'Host click-ləri document-də dinləyir, ona görə hər link-i, cart-ınkılar da daxil, görür. Onlar üçün brauzerin tam səhifə yüklənməsini dayandırır.',
  },
  {
    title: 'History-ni yalnız host yazır',
    caption:
      'Host yeni URL-i push edir və yenidən render edir. Bir click, bir history entry, bir yerdə yazılıb. Heç bir remote pushState çağırmır.',
  },
  {
    title: 'Geri və irəli də yenidən render edir',
    caption:
      'Geri düyməsi URL-i dəyişir və popstate atır; özü heç nə render etmir. Host dinləyir və düşdüyü URL üçün eyni render-i işlədir.',
  },
  {
    title: 'Deep link düzgün ekranı açır',
    caption:
      'Driver /cart/42-ni birbaşa açır. Server index.html qaytarır, host /cart prefix-ini görür, cart isə path-ın qalanından item 42-ni render edir.',
  },
  {
    title: 'Cart-ın içində click',
    caption:
      'all-a click host-un handler-indən keçir: /cart üçün yeni entry və cart öz siyahısını render edir. Səhifə reload olunmur.',
  },
  {
    title: 'Geri düyməsi',
    caption:
      'history.back() /cart/42-yə qaytarır və popstate atır. Host yenidən render edir, cart isə deep link-in açdığı eyni ekranı, item 42-ni göstərir.',
  },
  {
    title: 'Hamısı üçün bir document',
    caption:
      'Host-un server-i /cart səhifəsi üçün bir request gördü: deep link. Click və geri düyməsi həmin document-in içində qaldı.',
  },
]

export const legend = ['indi işdədir', 'sakit duran fayl və ya ayar', 'yükləndi, işlədi, göründü', 'app-lar arasında keçir', 'burada istifadə olunmur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Səhifəni neçə komanda qursa da, onun bir ünvan sətri və bir <Term>history</Term> stack-i var. Hər app öz
          router-ini gətirsə, hamısı o bir stack-i oxuyub yazır və heç biri digərlərinin nə etdiyini bilmir. İşləyən
          bölgü: <Term>URL host-a məxsusdur</Term>. O hər komandaya <Term>path prefix</Term> verir, history yazır və{' '}
          <Code>popstate</Code>-də yenidən render edir. Hər remote yaşadığı prefix-i və path-ın qalanını alır, onları
          oxuyur və adi link-lər qurur. Remote-lar heç vaxt <Code>pushState</Code> çağırmır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Hər komandaya prefix">
            <Code>/cart/*</Code> cart komandasınındır. Host yalnız ilk seqmenti tutuşdurur; <Code>/cart/42</Code>-nin nə
            demək olduğu cart-ın işidir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Ötürülən base">
            remote link-ləri hard-code olunmuş <Code>/</Code>-dan yox, ona verilən base-dən qurur. Onu başqa prefix-ə
            köçürmək yalnız host dəyişikliyidir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Bir yazan">
            səhifə üçün bir click handler və bir <Code>pushState</Code>: bir click, bir history entry.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Deep link-lər">
            server hər app path-ına host-un <Code>index.html</Code>-i ilə cavab verməlidir ki, reload və ya paylaşılan
            link eyni ekrana düşsün.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Real router-lərlə">
        <p>
          Eyni bölgü React Router və ya Vue Router ilə də keçərlidir. Host-un router-i <Code>/cart/*</Code> elan edir və
          cart-ı orada render edir. Öz route cədvəlini istəyən remote history-yə özü toxunmayan router alır: host-un
          location-ı ilə qidalanan memory router və ya <Code>basename</Code>-i prefix-ə qoyulmuş, aşağı ötürülən host-un
          öz router-i. Host-un burada əllə etdiyi click tutma router-in <Code>Link</Code>-inin etdiyidir. Click-lər bubble
          etdiyi üçün document-dəki bir listener hər link-i görür,{' '}
          <LessonLink course="web" slug="dom-events">
            DOM events dərsi
          </LessonLink>{' '}
          bunu göstərir.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'History-ni bir app yazır: host. Remote-lar link render edir və naviqasiyanı host-a buraxır.',
            'Hər komandaya path prefix ver və onu remote-a base kimi ötür.',
            'popstate-də yenidən render et; geri düyməsi URL-dən başqa heç nəyi dəyişmir.',
            'Hər app path-ı üçün host-un index.html-ini ver, yoxsa deep link-lər və reload-lar 404 verir.',
            'URL-ləri komandalar arasında müqavilə say: remote öz istənilən path-ını soyuq başlanğıcdan render etməlidir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyər tələlər">
        <Traps>
          <Trap title="App-ın müstəqil günlərindən qalan router">
            Öz app-ı kimi başlamış remote çox vaxt router-ini saxlayır. Səhifədə o host-un xəbəri olmayan entry-lər push
            edir, ona görə bir click iki entry qoya bilər və geri düyməsi heç nə etmirmiş kimi görünür (quiz 2).
          </Trap>
          <Trap title="Hard-code olunmuş path-lar">
            <Code>href="/42"</Code> cart <Code>/</Code>-da tək işləyəndə işləyir. Host-da URL cart-ın prefix-indən
            çıxır; kimsə reload edənə və ya link-i paylaşana qədər hər şey qaydasında görünür (quiz 1).
          </Trap>
          <Trap title="Console nəyi göstərir">
            App-lar real webpack 5 və <Code>@module-federation/enhanced</Code> ilə build olunub, naməlum path-lar üçün{' '}
            <Code>index.html</Code> qaytaran kiçik statik server-lərlə verilir və headless Edge-də açılır.{' '}
            <Code>where()</Code> səhifənin path-ını və <Code>h2</Code>-sini çap edir; son sətir host-un server-inin aldığı{' '}
            <Code>/cart</Code> səhifə request-lərini sayır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Cart link-lərini /42 və / kimi hard-code edir. item 42-yə click et, sonra reload. Nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Click /42-ni push edir, o /cart altında deyil, ona görə render() tez qayıdır və köhnə cart siyahısı ekranda qalır. Reload-dan sonra host /42-ni görür, heç nəyi route etmir və səhifədə ümumiyyətlə h2 yoxdur."
          />
          <Quiz
            filename="predict.js"
            question="Cart öz router-ini saxlayıb, o da click-də pushState çağırır. Bir geri basma hara aparır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Görünən heç yerə. Cart-ın handler-i də, host-un handler-i də /cart/42-ni push etdi, ona görə history-də o iki dəfədir. Bir geri basma yalnız təkrar entry-yə keçir, ekran isə eyni qalır."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiqləyərdinmi? popstate listener-ini silir. Geri-dən sonra səhifə nə göstərir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. İstifadəçinin geri düyməsi də history.back() çağırır. URL /cart/42-yə qayıdır, amma heç nə render olunmur, ona görə səhifə hələ də siyahını göstərir: ünvan sətri və ekran bir-birinə zidd olur."
          />
        </div>
      </Section>
    </Article>
  )
}
