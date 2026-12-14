import type { StepCopy } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  LessonLink,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "file:// and custom protocols". Technical terms (file://, scheme, origin, protocol handler,
 * fetch, path, separator, CSP, header, Response…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'file://-dan səhifə',
    caption:
      'Pəncərə ui/index.html-i loadFile ilə yükləyir, ona görə səhifənin ünvanı file:// URL-dir. Burada main səhifədə fetch işlədir, oradakı istənilən script-in edə biləcəyi kimi.',
  },
  {
    title: 'Öz qovluğundan kənarı oxuyur',
    caption:
      '../main.js-in fetch-i uğurlu olur. Bütün file:// səhifələri bir origin-i paylaşır və Electron onlara istifadəçinin oxuya bildiyi istənilən faylı oxumağa imkan verir. Bir XSS bug-ı diski oxuya bilər.',
  },
  {
    title: 'app:// scheme-i',
    caption:
      'ready-dən əvvəl çağırılan registerSchemesAsPrivileged app://-u standard, secure scheme edir: səhifələr real origin (app://ui) alır və fetch işlədə bilir.',
  },
  {
    title: 'Handler qovluğu serve edir',
    caption:
      'protocol.handle hər app:// request-inə cavab verir. O, yolu ui/ altında fayla çevirir və net.fetch ilə serve edir. Hansı fayllara çata biləcəyi indi bu koddan asılıdır.',
  },
  {
    title: 'Öz faylları işləyir',
    caption: 'Səhifə /app.css-i fetch edir və alır. Sadəlövh handler hər normal testdə düzgün görünür.',
  },
  {
    title: 'Kodlaşdırılmış slash',
    caption:
      'URL parser-i %2f-ə toxunmur, ona görə yol /..%2fmain.js olur. Handler birləşdirməzdən əvvəl onu /../main.js-ə decode edir və path.join ui/-dan çölə çıxır.',
  },
  {
    title: 'Resolve et, sonra yoxla',
    caption:
      'safe() decode olunmuş yolu resolve edir və nəticənin hələ də ui qovluğu üstəgəl ayırıcı ilə başladığını yoxlayır. Qalan hər şey null və 404 alır.',
  },
  {
    title: 'Eyni request-lər',
    caption:
      'safe() ilə /app.css yenə serve olunur, /..%2fmain.js isə 404 alır. Səhifə məhz tətbiqin göndərdiyi qovluğa çata bilir.',
  },
  {
    title: 'Niyə ayırıcı',
    caption:
      'path.sep olmadan ui-private kimi qonşu qovluq da "ui" ilə başlayır (quiz 1). UI-ı custom protocol-dan serve et, yolları belə yoxla və hər səhifə ilə CSP header-i göndər.',
  },
]

export const legend = ['indi baş verir', 'sakit vəziyyətdə', 'nəzərdə tutulduğu kimi serve və ya rədd olunub', 'tətbiqin qovluğundan kənar fayl', 'boş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>loadFile</Code> tətbiqin səhifələrini göstərməyin asan yoludur və onlara <Code>file://</Code> ünvanı
          verir. Hər <Code>file://</Code> səhifəsi bir origin-i paylaşır və Electron-da{' '}
          <Term>istifadəçinin oxuya bildiyi istənilən faylı</Term> oxuya bilir. <Code>app://</Code> kimi custom scheme
          səhifələrinə öz origin-ini verir və yüklədikləri hər faylı bir funksiyaya tapşırır: sənin protocol handler-inə.
          Həmin handler indi sərhəddir, ona görə yolları web server kimi yoxlamalıdır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="file://">
            hər lokal fayl üçün bir origin, istənilən file:// səhifəsindən fetch və XHR ilə oxunur. Demo üçün normaldır,
            səhifəyə hər hansı etibarsız mətn çatan kimi risklidir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="registerSchemesAsPrivileged">
            <Code>ready</Code>-dən əvvəl çağırılır: <Code>standard</Code> scheme-ə real origin və nisbi URL-lər verir,{' '}
            <Code>secure</Code> onu https kimi sayır, <Code>supportFetchAPI</Code> səhifələrə onu fetch etməyə imkan verir
            (quiz 3).
          </KeyItem>
          <KeyItem swatch="bg-macro" name="protocol.handle">
            scheme-dəki hər request-ə Response ilə cavab verir, çox vaxt fayl URL-inin <Code>net.fetch</Code>-i ilə.
            Content-Security-Policy kimi header-lər əlavə edə bilər.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Yol yoxlaması">
            decode et, qovluğa nisbətən resolve et, sonra nəticənin qovluq üstəgəl <Code>path.sep</Code> ilə
            başlamasını tələb et. Qalan hər şeyi rədd et.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Tətbiqin səhifələrini file://-dan yox, standard və secure kimi qeyd olunmuş custom scheme-dən serve et.',
            'Handler-də yolu decode et, tətbiq qovluğuna nisbətən resolve et və qovluq üstəgəl path.sep ilə başlamayan hər şeyi rədd et.',
            'Xam string-də heç vaxt ".." yoxlama: əvvəl decode et, resolve et, sonra müqayisə et.',
            "Handler-də script-src 'self' olan və unsafe-inline olmayan Content-Security-Policy header-i əlavə et.",
            'Secret-ləri, ayarları və ya istifadəçi data-sını da saxlayan qovluğu heç vaxt serve etmə; yalnız UI-ın göndərildiyi qovluğu serve et.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Join-dən əvvəl decode">
            URL parser-i <Code>%2e</Code>-ni nöqtəyə çevirir, amma <Code>%2f</Code> və <Code>%5c</Code>-ni kodlaşdırılmış
            saxlayır. Yoxlamalarından sonra decode edən və ya decode etdikdən sonra yoxlamadan birləşdirən handler{' '}
            <Code>..%2f</Code>-i buraxır.
          </Trap>
          <Trap title="Ayırıcısız startsWith">
            <Code>/app/ui-private/key.txt</Code> <Code>/app/ui</Code> ilə başlayır. <Code>root + path.sep</Code> ilə
            müqayisə et və ya <Code>path.relative</Code> işlət və <Code>..</Code> ilə başlayan nəticələri rədd et (quiz 1).
          </Trap>
          <Trap title="Qeyd olunmamış scheme-lər">
            <Code>registerSchemesAsPrivileged</Code> olmadan app:// səhifəsinin origin-i <Code>null</Code>-dır və öz
            scheme-ində fetch işlədə bilmir (quiz 3). <Code>app.whenReady</Code>-dən əvvəl qeyd et.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə bir gizli pəncərəsi olan real Electron 39 tətbiqidir; səhifənin fetch-ləri main-dən executeJavaScript
            ilə işlədilir və yalnız nümunənin öz fayllarının status və uzunluğunu çap edir. Script-in əvvəlcə səhifəyə
            necə düşdüyü:{' '}
            <LessonLink course="electron" slug="node-in-the-page">
              Node in the page
            </LessonLink>
            .
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? Handler yolu resolve edir və ui qovluğu ilə başladığını yoxlayır. Səhifə ../ui-private/key.txt istəyir. İki yoxlama nə qaytarır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Resolve olunmuş yol ui-private/key.txt ilə bitir və ui qovluğunun yolu ilə başlayır, ona görə PR-ın yoxlaması onu serve edir. path.sep əlavə olunanda ui-private artıq uyğun gəlmir və request 404 alır."
          />
          <Quiz
            filename="predict.js"
            question="Eyni pəncərə əvvəl file:// səhifəsini, sonra app:// səhifəsini yükləyir. Hər biri nümunənin main.js-ini fayl URL-i ilə fetch etməyə çalışır. Nə baş verir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="file:// səhifəsi onu oxuyur (200). app:// səhifəsinin öz origin-i var və Chromium ondan lokal faylı yükləməyi rədd edir. UI-ı app://-a köçürmək yalnız bir yolu yox, bütün diski bağlayır."
          />
          <Quiz
            filename="predict.js"
            question="app:// scheme-i handle olunur, amma heç vaxt privileged kimi qeyd olunmayıb. Səhifənin origin-i nədir və öz CSS-ini fetch edə bilərmi?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Origin null-dır və fetch scheme-i rədd edir. standard və supportFetchAPI olmadan custom scheme səhifə yükləmək üçün işləyir, başqa çox şey üçün yox. Onu tətbiq hazır olmazdan əvvəl qeyd et."
          />
        </div>
      </Section>
    </Article>
  )
}
