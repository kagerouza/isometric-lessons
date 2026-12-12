import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Anatomy of a request". Technical terms (request, response, header, body, status code,
 * chunked, Content-Length, CRLF, socket, TCP, framing…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'HTTP TCP socket üzərində mətndir',
    caption:
      'Burada http modulu yoxdur: node:net xam TCP connection verir və hər iki tərəf HTTP-ni əllə yazır. Hər sətir \\r\\n (CRLF) ilə bitir. HTTP/1.1 şəbəkədə məhz budur.',
  },
  {
    title: 'Request sətri',
    caption:
      'Birinci sətir nə etmək lazım olduğunu deyir: method (POST), path (/notes) və protokol versiyası. Server hər üçünü öyrənmək üçün ilk CRLF-ə qədər oxuyur.',
  },
  {
    title: 'Header-lər, hər sətirdə bir',
    caption:
      'Hər header ad, iki nöqtə və dəyərdir. HTTP/1.1-də Host mütləqdir: bir server çox sayt saxlaya bilər. Content-Length body-nin nə qədər böyük olacağını deyir.',
  },
  {
    title: 'Boş sətir header-ləri bitirir',
    caption:
      'Boş sətir, yəni ardıcıl iki CRLF, qəbul edənə header-lərin bitdiyini bildirir. Ondan sonra gələn hər şey body-dir.',
  },
  {
    title: 'Body: düz 5 byte',
    caption:
      'hello-dan sonra CRLF yoxdur. Server onu axtarmır: Content-Length: 5 ona düz beş byte oxuyub dayanmağı demişdi.',
  },
  {
    title: 'Server eyni mətni görür',
    caption:
      'Byte-lar connection-u dəyişmədən keçir. Server onları CRLF-ə görə bölür və hər sətri çap edir: request sətri, iki header, boş sətir, body.',
  },
  {
    title: 'Status sətri',
    caption:
      'Response də eyni cür, bir sətirlə başlayır: versiya, status code və reason phrase. 201 yeni resursun yaradıldığını bildirir.',
  },
  {
    title: 'Əvvəlcədən uzunluq yoxdur: chunked',
    caption:
      'Content-Length əvəzinə server Transfer-Encoding: chunked deyir. O, ümumi ölçünü bilmədən göndərməyə başlaya bilər, stream olunan response-lar belə işləyir.',
  },
  {
    title: 'Boş sətir, sonra ilk chunk',
    caption:
      'Boş sətirdən sonra body chunk-larla gəlir. Hər chunk bir sətirdə hex ilə öz ölçüsü, sonra o qədər byte-dır: 5, sonra saved.',
  },
  {
    title: 'İkinci chunk',
    caption:
      '6, sonra altı byte: boşluq və notes. Ölçülər onaltılıq say sistemindədir, ona görə 26 byte-lıq chunk 1a ilə başlayardı.',
  },
  {
    title: 'Sıfır ölçülü chunk body-ni bitirir',
    caption:
      'Ölçüsü 0 olan chunk və ardınca boş sətir body-nin tamamlandığını bildirir. Onsuz client bitmiş response-u yavaş response-dan ayıra bilməzdi.',
  },
  {
    title: 'Client xam response-u oxuyur',
    caption:
      'Client gələni olduğu kimi, sətir-sətir çap edir: status sətri, header-lər, boş sətir, sonra ölçü, data, ölçü, data, 0 və son boş sətir.',
  },
  {
    title: 'node:http sənin üçün nə edir',
    caption:
      'Bu parsing-i http modulu edir: start sətrini və header-ləri oxuyur, Content-Length və ya chunked framing-ə əməl edir və sənə saved notes body-sini verir. Şəbəkədə isə yenə bu sətirlərdir.',
  },
]

export const legend = ['yazılan və ya oxunan sətir', 'connection-u indicə keçdi', 'client-ə çatdı', 'mesaj sətri']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          HTTP/1.1 mesajı <Term>framing qaydaları olan mətndir</Term>. Start sətri, header sətirləri, boş sətir, sonra
          body. Hər sətir <Code>\r\n</Code> ilə bitir. Yeganə çətin hissə body-nin harada bitdiyini bilməkdir, çünki
          connection növbəti mesaj üçün açıq qalır: ya <Code>Content-Length</Code> neçə byte oxumaq lazım olduğunu deyir,
          ya da <Code>Transfer-Encoding: chunked</Code> body-ni hissə-hissə, hər birinin əvvəlində ölçüsü ilə, ölçüsü 0
          olan hissəyə qədər göndərir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Start sətri">
            request <Code>METHOD path HTTP/1.1</Code> deyir; response isə <Code>HTTP/1.1 code reason</Code>. Reason
            phrase bəzəkdir: client-lər code-a görə hərəkət edir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Header-lər">
            <Code>name: value</Code>, hər sətirdə bir, adlar böyük-kiçik hərfə həssas deyil. Boş sətir onları bitirir.
            HTTP/1.1 <Code>Host</Code> tələb edir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Body framing">
            ölçü əvvəlcədən bilinəndə <Code>Content-Length</Code>; bilinməyəndə (streaming, server-də render olunan
            səhifələr) <Code>chunked</Code>. HTTP/2 və 3 bu mətn formatını binary frame-lərlə əvəz edir, amma eyni
            method-ları, status code-ları və header-ləri saxlayır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Sətirlər CRLF (\\r\\n) ilə bitir. Ardıcıl iki CRLF header-ləri bitirir.',
            'Qəbul edən body-dən düz Content-Length qədər byte oxuyur; ondan sonrakı hər şey connection-dakı növbəti mesajdır.',
            'Chunk onaltılıq ölçü, CRLF, byte-lar, CRLF-dir. Ölçüsü 0 olan chunk və boş sətir body-ni bitirir.',
            'Header adları böyük-kiçik hərfə həssas deyil. Node onları req.headers-də kiçik hərflə yazır, orijinalı isə req.rawHeaders-də saxlayır.',
            'Nə Content-Length, nə də chunked framing olan response server connection-u bağlayanda bitir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Səhv Content-Length növbəti request-i pozur">
            Uzunluq çox qısadırsa, artıq qalan byte-lar başqa mesajın başlanğıcı kimi parse olunur. Proxy ilə server
            arasında uyğunsuz framing HTTP request smuggling-in kökündədir.
          </Trap>
          <Trap title="Heç vaxt hər ikisini təyin etmə">
            Həm <Code>Content-Length</Code>, həm də <Code>Transfer-Encoding: chunked</Code> olan mesaj qeyri-müəyyəndir;
            server-lər uzunluğu rədd etməli və ya nəzərə almamalıdır. Qoy framework-ün birini seçsin.
          </Trap>
          <Trap title="Təkrarlanan header-lər birləşir">
            İki <Code>X-Note</Code> sətri Node-un <Code>req.headers</Code>-ində bir dəyərə, <Code>a, b</Code>-yə çevrilir.{' '}
            <Code>Set-Cookie</Code> istisnadır: o, array olaraq qalır, çünki cookie-nin içində vergül ola bilər.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            Nümunə alınan hər sətri etiket və xətt arasında çap edir, boş sətir üçün isə <Code>(blank)</Code> yazır. O,
            localhost-da real socket-lərlə işləyir; port heç vaxt çap olunmur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Request Content-Length: 3 deyir, amma hello göndərir. Server nəyi oxuyur və nə geri qayıdır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Server body kimi düz 3 byte oxuyur: hel. Artıq qalan lo eyni connection-dakı növbəti request-in başlanğıcı sayılır, etibarlı request sətri deyil və server 400 Bad Request ilə cavab verib socket-i bağlayır."
          />
          <Quiz
            question="Xam server iki chunk göndərir: 3 və a. http.get sənə nə verir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="a onaltılıq say sistemində 10-dur, ona görə ikinci chunk on byte-dır. node:http framing-i çıxarır və chunk-ları 13 byte-lıq bir body-də birləşdirir. Chunked response-da Content-Length yoxdur, ona görə həmin header undefined-dir."
          />
          <Quiz
            question="Request HOST, X-Note və x-note yazır. req.headers və req.rawHeaders nə göstərir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Header adları böyük-kiçik hərfə həssas deyil, ona görə req.headers onları kiçik hərflə yazır və iki x-note sətrini a, b kimi birləşdirir. req.rawHeaders isə hər adı və dəyəri göndərildiyi kimi, sırası ilə saxlayır."
          />
        </div>
      </Section>
    </Article>
  )
}
