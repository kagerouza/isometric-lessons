import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Buffers and encodings". Technical terms (Buffer, byte, encoding, UTF-8,
 * string, chunk, decoder, stream, socket, heap, code unit…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'Byte yox, string',
    caption:
      'JS string-i UTF-16 code unit-lərin siyahısıdır. Fayllar və socket-lər yalnız byte daşıyır, ona görə bu mətn process-dən çıxmazdan əvvəl encode olunmalıdır.',
  },
  {
    title: 'Buffer.from UTF-8 ilə encode edir',
    caption:
      'Buffer.from hər simvolu UTF-8 byte-larına çevirir və onları V8 heap-indən kənarda bir sabit yaddaş blokunda saxlayır. Hər byte qrupu encode etdiyi simvolun üstündə durur.',
  },
  {
    title: 'buf.length byte sayır',
    caption: 'Buffer-in length-i onun byte ölçüsüdür: 10. Fayl, socket və ya Content-Length header-i məhz bununla maraqlanır.',
  },
  {
    title: 'string.length code unit sayır',
    caption:
      'Eyni mətn string kimi 7 uzunluqdadır. String length-ini heç vaxt byte sayı kimi işlətmə; Buffer.byteLength(str) buffer yaratmadan 10 verir.',
  },
  {
    title: 'Hex görünüşü',
    caption:
      "toString('hex') hər byte üçün iki hex rəqəm çap edir. Onu qruplarla oxu: 68 · c3a9 · 6c 6c 6f · 20 · e282ac. Adi ASCII hərflər bir byte tutur.",
  },
  {
    title: 'é iki byte-dır',
    caption:
      'Buffer-i index-ləsən 0-dan 255-ə qədər ədəd alırsan. c3 110 00011-dir: başdakı 110 “iki byte-lıq simvol” deyir. a9 10 ilə başlayır, bu, continuation byte-ın nişanıdır.',
  },
  {
    title: '€ üç byte-dır',
    caption:
      'e2 1110 ilə başlayır, ona görə € üç byte tutur: e2 82 ac. UTF-8 ASCII üçün bir, digər mətnlərin çoxu üçün iki-üç, 😀 kimi emoji üçün isə dörd byte (lead 11110) işlədir.',
  },
  {
    title: 'İki chunk-a böl',
    caption:
      'subarray eyni yaddaşa iki baxış yaradır, kopya yoxdur. Kəsik e2-dən sonra, €-nun ortasına düşür. Fayl və ya socket sənə data-nı chunk-larla verəndə məhz bu baş verir.',
  },
  {
    title: 'a chunk-ını tək decode et',
    caption:
      'toString yalnız ona verilən byte-ları decode edir. e2 daha iki byte vəd edir, amma onlar gəlmir, ona görə U+FFFD, yəni replacement character olur.',
  },
  {
    title: 'b chunk-ını tək decode et',
    caption:
      '82 və ac lead byte-ı olmayan continuation byte-lardır, ona görə hər biri ayrıca �-ya çevrilir. Bir € üç replacement character oldu və string-ləri birləşdirmək onu geri qaytarmır.',
  },
  {
    title: 'StringDecoder',
    caption: 'StringDecoder hələ bitməmiş simvolun byte-ları üçün kiçik cib saxlayır. Əvvəlcə cib boşdur.',
  },
  {
    title: 'write(a) e2-ni saxlayır',
    caption:
      'write(a) yalnız tam simvolları qaytarır: "héllo ". Lead byte e2 daha ikisinin gələcəyini deyir, ona görə decoder təxmin etmək əvəzinə onu cibinə kopyalayır.',
  },
  {
    title: 'write(b) €-nu tamamlayır',
    caption:
      'write(b) saxlanmış e2-ni 82 ac-nin önünə qoyur və tam € alınır. Decode olunmuş mətn indi, kəsilsə də, orijinal string-in eynidir.',
  },
  {
    title: 'end() cibi boşaldır',
    caption:
      'end() hələ saxlanan nə varsa qaytarır. Cib boşdur, ona görə "" qaytarır. e2 hələ gözləsəydi, end() "�" qaytarardı. Stream-in setEncoding-i və {stream: true} ilə TextDecoder da eyni cür işləyir.',
  },
]

export const legend = ['bu sətir bura baxır', 'byte / simvol', 'decoder-də saxlanır', 'decode olunub', 'qırıq (U+FFFD)']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Buffer</Term> sabit ölçülü byte ardıcıllığıdır, hər biri 0-dan 255-ə qədər ədəddir və JavaScript
          heap-indən kənarda saxlanır. Byte-ların nə demək olduğunu bilmir. Mətn yalnız onları oxumaq üçün{' '}
          <Term>encoding</Term> seçəndə yaranır və UTF-8-də bir simvol bir-dörd byte tutur. Byte-ları hissələrə bölən hər
          şey (fayl oxuma, socket, stream) simvolu yarıya kəsə bilər.
        </p>
        <KeyList>
          <KeyItem swatch="bg-neutral" name="Byte-lar">
            Buffer-in saxladığı və <Code>buf.length</Code>-in saydığı şey. Index-ləsən ədəd alırsan.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Simvollar">
            decode-dan sonra aldığın şey. <Code>string.length</Code> UTF-16 code unit-ləri sayır, bu nə byte-dır, nə də
            həmişə simvol (😀 2-dir).
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Decoder cibi">
            <Code>StringDecoder</Code> və <Code>{'{ stream: true }'}</Code> ilə <Code>TextDecoder</Code> bitməmiş
            simvolun byte-larını növbəti chunk gələnə qədər saxlayır.
          </KeyItem>
          <KeyItem swatch="border-2 border-webapi bg-transparent" name="U+FFFD">
            replacement character �. Decoder onu düzgün simvol yaratmayan byte-ların yerinə yazır. Orijinal byte-lar
            string-də artıq yoxdur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            <>
              Başqa encoding göstərməsən, <Code>Buffer.from(str)</Code> UTF-8 ilə encode edir;{' '}
              <Code>buf.toString()</Code> da eyni cür UTF-8 ilə decode edir.
            </>,
            'UTF-8 lead byte-ları simvolun uzunluğunu deyir: 0xxxxxxx bir byte, 110xxxxx iki, 1110xxxx üç, 11110xxx dörd. Continuation byte-lar 10 ilə başlayır.',
            <>
              <Code>buf.length</Code> və <Code>Buffer.byteLength(str)</Code> byte sayıdır. Content-Length, fayl offset-ləri
              və protokol framing üçün bunları işlət, heç vaxt <Code>str.length</Code>-i yox.
            </>,
            <>
              <Code>subarray</Code> (və deprecated <Code>slice</Code>) eyni yaddaşa baxış qaytarır. Baxışa yazmaq
              orijinala yazmaqdır. Kopya üçün <Code>Buffer.from(buf)</Code> işlət.
            </>,
            "Chunk-larla gələn mətni chunk-lar arasında vəziyyət saxlayan alətlə decode et: StringDecoder, stream: true ilə TextDecoder və ya səninçün StringDecoder işlədən stream.setEncoding('utf8').",
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title={<>'data' handler-ində chunk.toString()</>}>
            <Code>body += chunk.toString()</Code> ASCII ilə hər testdə işləyir və chunk sərhədi é və ya emoji-nin içinə
            düşdüyü gün production-da sınır. Buffer-ləri topla və bir dəfə <Code>Buffer.concat</Code> çağır, ya da
            stream-də <Code>setEncoding('utf8')</Code> çağır.
          </Trap>
          <Trap title="Data-dakı � həmişəlikdir">
            String U+FFFD saxlayan kimi orijinal byte-lar itir. Qırıq hissələri birləşdirmək onları bərpa etmir: yuxarıda
            ikiyə kəsilmiş bir € üç replacement character oldu.
          </Trap>
          <Trap title="Buffer.allocUnsafe həqiqətən təhlükəlidir">
            O, sıfırla doldurmanı ötürür, ona görə yaddaşda process-inin köhnə data-sı, məsələn başqa request-in body-si
            qala bilər. Onu yalnız oxumazdan əvvəl hər byte-ı üzərinə yazanda işlət; əks halda <Code>Buffer.alloc</Code>{' '}
            işlət.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Length və byte length: bu nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="String-də 'naïve ' üçün 6 code unit və emoji üçün 2 var, çünki o surrogate pair-dir: 8. UTF-8-də ï 2 byte, 😀 4 byte tutur, ona görə qalan altı simvol üstəgəl 2 üstəgəl 4 11 byte edir."
          />
          <Quiz
            question="Stream edən TextDecoder: | hara düşür?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="ü c3 bc-dir. Birinci decode çağırışı yalnız c3-ü alır; stream: true ilə '' qaytarır və c3-ü saxlayır. Xətt əlavə olunur, sonra ikinci çağırış ü-nü tamamlayır və !-i əlavə edir."
          />
          <Quiz
            question="subarray və yaddaş: bu nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="subarray kopyalamır. head buf-un birinci byte-ına açılan pəncərədir, ona görə onun üzərindən 0x62 ('b') yazmaq buf-u da dəyişir."
          />
        </div>
      </Section>
    </Article>
  )
}
