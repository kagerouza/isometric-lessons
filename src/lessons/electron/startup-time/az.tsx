import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Startup time". Technical terms (main, require, module, ready, ready-to-show, did-finish-load,
 * window, renderer, bundle, cache, lazy, eager…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Yuxarıda require olunub',
    caption:
      'main.js ilk sətirlərində pdf.js-i require edir. require bütün modulu və onun öz require-larını elə indi, hər şeydən əvvəl işlədir.',
  },
  {
    title: 'ready-dən əvvəl',
    caption:
      'main.js-in top level-indəki hər şey Electron ready deyə bilməzdən əvvəl işləyir. Buradakı hər ağır modul istifadəçinin boş ekrana baxdığı vaxtdır.',
  },
  {
    title: 'ready',
    caption:
      'Tətbiq yalnız indi pəncərə yarada bilər. Böyük eager require dəstəsi Electron tətbiqinin görünməsinin saniyələr çəkməsinin ən çox rast gəlinən səbəbidir.',
  },
  {
    title: 'Gizli yarat',
    caption:
      'Pəncərə show: false ilə başlayır. Dərhal göstərilsəydi, səhifə paint olunana qədər boş ağ düzbucaqlı olardı, istifadəçilərin gördüyü parıltı.',
  },
  {
    title: 'Səhifə yüklənir',
    caption:
      'Səhifənin script-i pəncərə hələ gizli ikən işləyir. Yükləmə və paint renderer-də, ekrandan kənarda baş verir.',
  },
  {
    title: 'did-finish-load',
    caption:
      'Sənəd və onun resursları yüklənib. Bu hələ göstərmək anı deyil: ilk frame hələ paint olunmamış ola bilər.',
  },
  {
    title: 'ready-to-show',
    caption:
      'Renderer ilk frame-i paint edib. Pəncərəni indi göstər, o, məzmunla, ağ parıltı olmadan görünür.',
  },
  {
    title: 'İlk istifadədə yüklənir',
    caption:
      'csv.js açılış üçün heç vaxt lazım deyildi. O, istifadəçi ilk dəfə export edəndə, pəncərə artıq açıq olanda yüklənir, qısa gözləmənin qəbul edilən vaxtı.',
  },
  {
    title: 'Sonra cache-dən',
    caption:
      'İkinci export heç nə yükləmir: require modulu cache-də saxlayır. Lazy yükləmə ilk istifadədə bir dəfə, bir gözləmə bahasına başa gəlir.',
  },
]

export const legend = ['indi baş verir', 'yüklənib, yerində', 'göstərilib / cache-də', 'açılışa mane olan iş', 'gizli / boş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Açılış növbədir. <Code>main.js</Code>-in top level-indəki hər şey və onun require etdiyi hər şey Electron{' '}
          <Code>ready</Code> deyə bilməzdən əvvəl işləyir; pəncərə yalnız bundan sonra mövcud ola bilər, pəncərə isə
          səhifəsi paint olunana qədər heç nə göstərmir. Tez açılmaq üçün <Term>ilk frame-dən əvvəl az iş gör</Term>:
          yalnız ilk pəncərəyə lazım olanı require et və pəncərəni göstərəcəyi bir şey olanda göstər.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Eager require-lar">
            require modulu və onun bütün dependency ağacını dərhal işlədir. Yuxarıda require olunan böyük kitabxanalar
            (PDF, chart-lar, database driver-ləri, SDK-lar) birbaşa açılışa əlavə olunur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Lazy require-lar">
            ona ehtiyacı olan funksiyanın içində require et. İlk çağırış bir dəfə ödəyir; sonrakı çağırışlar cache-dəki
            modulu alır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="ready-to-show">
            pəncərəni <Code>show: false</Code> ilə yarat və boş pəncərə göstərmək əvəzinə ilk paint-dən sonra{' '}
            <Code>ready-to-show</Code>-da <Code>win.show()</Code>-u çağır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'main.js-in top level-ini kiçik saxla: əvvəl pəncərəni yarat, qalan hər şeyi ondan sonra qur.',
            'Ağır modulları yuxarıda yox, işlədildikləri yerdə require et və açılış yolunda heç nəyin onları dolayı yolla import etmədiyini yoxla.',
            'Pəncərələri gizli yarat və ready-to-show-da göstər, ya da onlara səhifəyə uyğun backgroundColor ver.',
            'Main və preload kodunu bundle et (esbuild, Vite, webpack): bir fayl node_modules-dan yüzlərlə kiçik fayldan çox daha tez yüklənir.',
            'Soyuq disk ilə yavaş maşında ölç və ready-dən əvvəl nəyin yükləndiyini say; noutbukun bunun çoxunu gizlədir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Yalnız adda lazy">
            Açılış yolundakı başqa modul hələ də onu öz yuxarısında require edirsə, require-ı funksiyanın içinə köçürmək
            heç nə etmir (quiz 1). Zənciri izlə və ya ağır modul yüklənəndə log yaz.
          </Trap>
          <Trap title="Renderer də başlayır">
            Böyük bundle import edən səhifə ilk paint-ini eyni cür gecikdirir. Bundle-ı böl və nadir açılan ekranları
            tələb olunanda yüklə.
          </Trap>
          <Trap title="Lazy yükləmədən o tərəfə">
            Böyük tətbiqlər daha irəli gedir: main bundle-ın V8 snapshot-ları, utilityProcess-də əvvəlcədən yükləmə və ya
            işi main process-dən tamamilə kənarda saxlamaq.{' '}
            <LessonLink course="electron" slug="freezing-main">
              Main process-i dondurmaq
            </LessonLink>{' '}
            dərsinə bax.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real Electron 39 tətbiqidir. Checker pəncərələri gizli saxlayır, ona görə nümunə{' '}
            <Code>win.show()</Code>-u çağıracağı yeri log edir. <Code>pdf.js</Code> və <Code>csv.js</Code> ağır
            modulların yerinə durur; console nə qədər vaxt aldığını yox, hadisələrin sırasını göstərir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? Orada deyilir ki, sync engine artıq lazy-dir, çünki main yuxarıda yalnız init()-i import edir. Sətirlər hansı sırada çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. init-i import etmək yenə bütün sync.js-i işlədir, onun ilk sətri isə engine.js-i require edir. Engine əvvəlki kimi ready-dən əvvəl yüklənir. Engine-i run()-ın içində require et və açılış log-unu yoxla."
          />
          <Quiz
            filename="predict.js"
            question="main.js əvvəlcə ready handler-i qeydiyyatdan keçirir, sonra top level-də bir az iş görür. Sətirlər hansı sırada çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="ready yalnız main.js, require etdiyi bütün modullar daxil, işini bitirdikdən sonra deyilə bilər. Handler-i tez qeydiyyatdan keçirmək onu tez işlətmir."
          />
          <Quiz
            filename="predict.js"
            question="getCsv hər çağırılanda csv.js-i require edir, üç dəfə. Modul neçə dəfə yüklənir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Bir dəfə. require modulu yoluna görə cache-də saxlayır, ona görə lazy require ilk çağırışdan sonra bir axtarış qədər başa gəlir. Buna görə handler-in içində require sərbəst işlətmək üçün kifayət qədər ucuzdur."
          />
        </div>
      </Section>
    </Article>
  )
}
