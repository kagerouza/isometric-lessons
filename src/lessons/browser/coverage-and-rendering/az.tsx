import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Coverage and rendering tools". Technical terms (Coverage, Rendering, Sources, rule, media
 * query, dark mode, reduced motion, chunk…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Coverage-i başlat, sonra yüklə',
    caption: 'Coverage tab-ında reload düyməsi yazmağa başlayır və səhifəni yenidən yükləyir. Bundan sonra səhifənin işlətdiyi və ya uyğunlaşdırdığı hər şey used kimi işarələnir.',
  },
  {
    title: 'Göndərilənin çoxu heç işləməyib',
    caption: 'Load-dan sonra app.js-in 90%-i və 5 CSS rule-undan 4-ü istifadə olunmayıb. Yalnız click-i bağlayan sətir və button rule-u nəsə edib.',
  },
  {
    title: 'Sources-da qırmızı zolaqlar',
    caption: 'Sətrə iki dəfə klik et, Sources faylı açır: heç işləməyən hər sətrin yanında qırmızı, işləyənlərin yanında yaşıl zolaq. Burada hər iki funksiya qırmızıdır.',
  },
  {
    title: 'Click boyunca yazmağa davam et',
    caption: 'Coverage yazdıqca toplanır. Eyni yazıda səhifəni yüklə və Buy-a klik et: checkout işləyir, .toast uyğun gəlir və istifadə olunmayan pay azalır.',
  },
  {
    title: 'Hələ işləməmiş istifadəsiz deyil',
    caption: 'checkout load-dan sonra qırmızı, bir click-dən sonra yaşıl idi: sadəcə hələ işləməmişdi. adminReport hər alıcı üçün qırmızı qalır. Onu ayrıca fayla bölməyə dəyər.',
  },
  {
    title: 'Rendering: OS-un dark olduğunu təqlid et',
    caption: 'Rendering tab-ı (üç nöqtəli menyu → More tools) prefers-color-scheme və prefers-reduced-motion-u OS ayarlarına toxunmadan yalnız bu tab üçün təqlid edir.',
  },
  {
    title: 'Səhifə də eynisini görür',
    caption: 'matchMedia indi dark deyir və dark @media rule-u tətbiq olunur: body-nin computed background-u rgb(17, 17, 17)-dir. CSS-in də, JS-in də təqlid olunmuş cavabı alır.',
  },
  {
    title: 'Reduced motion animasiyanı söndürür',
    caption: 'reduce təqlid olunanda ikinci @media rule-u qalib gəlir və animation-name none olur. Hər animasiyanı ship etməzdən əvvəl bunu yoxla: bəzi istifadəçilərin gördüyü yolu görməyin tək yolu budur.',
  },
]

export const legend = ['indi işdədir', 'sakit duran göndərilmiş kod', 'istifadə olunan, səhifənin tətbiq etdiyi', 'göndərilib və istifadə olunmayıb', 'burada lazım deyil, söndürülüb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Üç nöqtəli menyunun (More tools) arxasındakı iki alət əsas panellərin cavab verə bilmədiyi suallara cavab verir.{' '}
          <Term>Coverage</Term> sən səhifəni işlədərkən hər script-in hansı byte-larının işlədiyini və hansı CSS rule-larının
          uyğun gəldiyini yazır, beləliklə boş yerə nə göndərdiyini görürsən. <Term>Rendering</Term> səhifəyə istifadəçinin
          ayarları (dark mode, reduced motion, print və s.) barədə deyilənləri dəyişir ki, öz kompüterinin heç vaxt getmədiyi
          yolları yoxlayasan.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Unused byte-lar">
            Coverage cədvəlində hər fayl üçün qırmızı pay. Yalnız yazı zamanı işləyəni sayır, ona görə səhifəni nə qədər
            çox işlətsən, bir o qədər kiçilir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Used">
            yaşıl pay. Coverage-in data-sı olandan sonra Sources-da hər sətir gutter-də yaşıl və ya qırmızı zolaq alır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Rendering emulation">
            prefers-color-scheme, prefers-reduced-motion, prefers-contrast, forced-colors, print media və görmə
            çatışmazlıqları. Yalnız bu tab-a təsir edir və yalnız DevTools açıq olanda.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Paint alətləri">
            eyni tab-dakı Paint flashing və Layout shift regions səhifəni işlədərkən nəyin yenidən paint olunduğunu və ya
            tərpəndiyini işıqlandırır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Coverage cədvəlini oxumaq">
        <p>
          Hər sətir bir fayldır: tipi, ümumi byte-ları və istifadə olunmayan byte-ları ilə. Unused byte-lara görə sırala və
          əvvəl ən böyüklərə bax. Sonra alətin verə bilmədiyi sualı ver: bu kod <em>hələ işləməyib</em> (click handler,
          xəta yolu, istifadəçinin hələ açmadığı route) yoxsa <em>bu istifadəçiyə ümumiyyətlə lazım deyil</em> (admin
          ekranı, flag arxasındakı feature üçün library)? Birincisi normaldır; ikincisi dinamik <Code>import()</Code> üçün
          namizəddir ki, yalnız istənəndə göndərilsin. Coverage hər yazıda sıfırlanır, ona görə real sessiya yaz: load, sonra
          istifadəçinin ilk etdiyi iki-üç şey. Bölünmüş chunk-ın sonra necə yükləndiyi Web kursunun{' '}
          <LessonLink course="web" slug="script-loading">
            script loading
          </LessonLink>{' '}
          dərsindədir.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Coverage-i boş load üzərində yox, real sessiya (load və ilk bir neçə hərəkət) üzərində yaz.',
            'Bu səhifənin heç bir istifadəçisinə lazım olmayan kodu böl; sadəcə hələ işləməmiş kodu yerində saxla.',
            'Coverage unused dedi deyə CSS rule-unu heç vaxt silmə: state-lər, breakpoint-lər və sonrakı click-lər load-un heç uyğunlaşdırmadığı rule-ları işlədir.',
            'Theme və ya animasiya ship etməzdən əvvəl Rendering-də dark mode və reduced motion-u yoxla.',
            'Emulation yalnız DevTools açıq olanda, bu tab üçün qalır; DevTools-u bağla, real ayarlar qayıdır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="“Unused” CSS çox vaxt sadəcə hələ uyğun gəlməyib">
            Quiz 3 <Code>.toast</Code>-u silir, çünki yalnız load-lu yazı onu unused göstərir; bir click sonra toast-a o
            lazımdır. Hover, xəta state-ləri, başqa breakpoint-lər və dark mode üçün rule-ların hamısı o state baş verənə
            qədər unused görünür.
          </Trap>
          <Trap title="Bölünmüş chunk ümumiyyətlə cədvəldə yoxdur">
            <Code>import()</Code> arxasındakı kod yüklənənə qədər görünmür (quiz 1 yalnız app.js-i göstərir). Məqsəd də
            budur: heç yüklənməyən fayl unused ola bilməz.
          </Trap>
          <Trap title="Təqlid olunan media change event-i atır">
            Rendering-də dark mode-u dəyişmək hər <Code>matchMedia</Code> listener-ində <Code>change</Code> atır, quiz 2
            göstərdiyi kimi. Bu, OS-a toxunmadan theme switcher-i yoxlamaq üçün əlverişlidir.
          </Trap>
          <Trap title="Console-un göstərdiyi">
            Nümunə localhost:5300-də xidmət olunan kiçik saytdır və headless Edge-də açılır. <Code>page.coverage()</Code>{' '}
            Coverage tab-ının çağırdığını çağırır: script-lər üçün <Code>Profiler.startPreciseCoverage</Code> və{' '}
            <Code>takePreciseCoverage</Code>, style-lar üçün <Code>CSS.startRuleUsageTracking</Code> və{' '}
            <Code>stopRuleUsageTracking</Code>. Unused byte-ları faizlə, unused yuxarı səviyyəli rule-ları sayla çap edir
            (<Code>@media</Code> bloku bir sayılır). <Code>page.emulate()</Code> <Code>Emulation.setEmulatedMedia</Code>-dır,
            Rendering-in dropdown-larının çağırdığının eynisi.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="adminReport click-də import() ilə yüklənən admin.js-ə köçürülüb. Load-dan sonra Coverage nəyi göstərir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="admin.js kimsə Report-a klik edənə qədər request olunmur, ona görə ümumiyyətlə cədvəldə yoxdur. app.js hələ də əsasən unused-dur (handler-ləri işləməyib), amma bu, heç kimə lazım olmayan kod yox, click gözləyən koddur."
          />
          <Quiz
            filename="predict.js"
            question="Səhifə theme-ini log edir və dəyişikliklərə qulaq asır. Rendering dark-a keçəndə console nə göstərir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Headless Edge light ilə başlayır, ona görə ilk log light deyir. Dark-ı təqlid etmək matchMedia-nın cavabını dəyişir və onun change event-ini atır, elə istifadəçi OS ayarını dəyişibmiş kimi."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiq edərdinmi? Coverage load-dan sonra .toast-u unused göstərdi, ona görə silinir."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. Yazı yalnız load-u, kimsə Buy-a klik etməzdən əvvəlki vaxtı əhatə edib. Click-dən sonra mesaj toast class-ını alır və animasiyası pop olur: rule istifadə olunur. Bir yazıda unused yalnız o yazıda unused deməkdir."
          />
        </div>
      </Section>
    </Article>
  )
}
