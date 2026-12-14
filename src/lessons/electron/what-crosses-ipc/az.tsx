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
 * Azerbaijani copy for "What crosses IPC". Technical terms (main, renderer, process, IPC, structured clone, class,
 * prototype, getter, handler, preload, Buffer, Date, Map…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Main-də class',
    caption:
      'Main data və total() metodu olan Order class-ı təyin edir. Main üçün order hər ikisidir: field-lər və prototype-dakı davranış.',
  },
  {
    title: 'Göndəriləcək dörd dəyər',
    caption: 'get handler-i order, Date, Map və Buffer qaytarır. Main-də bunlar adi Node dəyərləridir.',
  },
  {
    title: 'Səhifə soruşur',
    caption:
      'Səhifə api.get()-i çağırır, preload onu ipcRenderer.invoke-a çevirib. Səhifə başqa process-dir: geri aldığı heç nə eyni object ola bilməz.',
  },
  {
    title: 'Paylaşılmır, kopyalanır',
    caption:
      'Cavab structured clone-dan keçir, postMessage-in işlətdiyi alqoritmdən. O, öz data field-lərini kopyalayır. Class-lar, prototype-lar və metodlar data deyil.',
  },
  {
    title: 'Metod yoxa çıxıb',
    caption:
      'typeof s.order.total undefined-dır. Səhifə id və cents olan adi object aldı. order.total()-u çağıran kod main-də yox, səhifədə xəta atır.',
  },
  {
    title: 'Bəzi tiplər sağ qalır',
    caption:
      'Date və Map clone siyahısındadır, ona görə real Date və real Map kimi gəlir. JSON hər ikisini başqa bir şeyə çevirərdi.',
  },
  {
    title: 'Buffer Uint8Array olur',
    caption:
      'Buffer Uint8Array üzərində qurulmuş Node class-ıdır. Səhifədə Buffer yoxdur, ona görə byte-lar altındakı adi typed array kimi gəlir.',
  },
  {
    title: 'Funksiya bütün cavabı dayandırır',
    caption:
      'watch metodu olan object qaytarır. Funksiyalar clone oluna bilmir, ona görə bütün cavab uğursuz olur: main xəta log edir, səhifə isə rejection alır.',
  },
  {
    title: 'Xətalar tipini itirir',
    caption:
      'buy RangeError atır. Səhifə mesajında orijinal cümlənin içində olan adi Error tutur. instanceof RangeError və xüsusi field-lər itir.',
  },
  {
    title: 'Adi data göndər',
    caption:
      'IPC-ni şəbəkə API-si kimi qur: içəri adi object-lər, çölə adi object-lər, uğursuzluqlar isə { ok: false, code } kimi dəyər. Lazımdırsa class-ları o biri tərəfdə yenidən qur.',
  },
]

export const legend = ['indi keçir', 'main-də saxlanır', 'tam çatıb / düzəliş', 'itib, dəyişib və ya rədd olunub', 'boş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Main və səhifə fərqli yaddaşı olan fərqli process-lərdir. Aralarında heç nə paylaşılmır: hər arqument və hər
          cavab <Term>structured clone ilə kopyalanır</Term>, worker-lər üçün <Code>postMessage</Code>-in işlətdiyi eyni
          alqoritmlə. Kopya data-nı saxlayır, davranışı atır. IPC-yə eyni proqramda funksiya çağırışı kimi yox, iki
          proqram arasında şəbəkə çağırışı kimi bax.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Sağ qalır">
            adi object və array-lər, string, number, boolean, <Code>null</Code>, <Code>undefined</Code>,{' '}
            <Code>Date</Code>, <Code>Map</Code>, <Code>Set</Code>, <Code>RegExp</Code>, typed array-lər və dövrlər
            (özünə istinad edən object).
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="İtir">
            prototype-lar, yəni class metodları və getter-lər; property descriptor-lar; symbol key-lər.{' '}
            <Code>Buffer</Code> <Code>Uint8Array</Code> kimi gəlir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Rədd olunur">
            funksiyalar, DOM node-ları və native resurs saxlayan object-lər. Cavabın hər hansı yerində onlardan biri
            olsa, bütün cavab “An object could not be cloned” ilə uğursuz olur.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Xətalar">
            xəta atan handler səhifəyə mesajı orijinalı əhatə edən adi <Code>Error</Code> kimi çatır. Class,{' '}
            <Code>code</Code> və digər field-lər main-də qalır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'IPC ilə adi data göndər: object, array, string, number. Metodları lazımdırsa, class-ı o biri tərəfdə yenidən qur.',
            'Səhifə uğursuzluğun növünə reaksiya verməlidirsə, xəta atmaq əvəzinə uğursuzluğu dəyər kimi qaytar ({ ok: false, code }).',
            'Cavaba heç vaxt funksiya qoyma. Callback-lər üçün main kanalda event göndərsin, preload isə subscribe funksiyası açsın.',
            'Səhifənin nə aldığını handler-i main-də birbaşa çağıraraq yox, real IPC-dən keçən test ilə yoxla.',
            'Cavabları kiçik saxla. Hər cavab kopyalanır: böyük object-i təkrar-təkrar göndərmək hər iki process-də vaxt aparır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Handler-i çağıran testlər">
            Main-də handler funksiyasını çağıran unit test real class-ı metodları ilə birlikdə geri alır. Bug yalnız dəyər
            IPC-dən keçəndə görünür. IPC ilə test et və ya cavabın <Code>structuredClone(reply)</Code>-ə bərabər olduğunu
            yoxla.
          </Trap>
          <Trap title="TypeScript “olar” deyir">
            Hər iki tərəfdə <Code>Promise&lt;Order&gt;</Code> kimi ortaq tip rahat compile olunur, amma səhifə heç vaxt{' '}
            <Code>Order</Code> almır. IPC cavablarını adi data kimi tiplə (yalnız field-ləri olan interface).
          </Trap>
          <Trap title="Bu JSON da deyil">
            <Code>JSON.stringify</Code>-dan fərqli olaraq structured clone <Code>Date</Code>, <Code>Map</Code>,{' '}
            <Code>undefined</Code> və dövrləri saxlayır. JSON qaydalarını fərz edən kod (tarix string kimi) əks tərəfdən
            sınır.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə bir gizli pəncərəsi olan real Electron 39 tətbiqidir. <Code>page · </Code> sətirləri səhifənin
            console-u, <Code>main · </Code> sətirləri main process-dir. Electron main-in xəta sətirlərinin altında stack
            trace çap edir; o çıxarılıb. Web worker-lər data-nı eyni cür kopyalayır:{' '}
            <LessonLink course="web" slug="web-workers">
              Web workers
            </LessonLink>{' '}
            dərsinə bax.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? Handler User model-ini olduğu kimi qaytarır ki, səhifə user.fullName-i göstərə bilsin. Səhifə nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. fullName User-in prototype-ındakı getter-dir, clone isə yalnız öz data field-lərini kopyalayır: first və last gəlir, fullName gəlmir. Handler-dən { first, last, fullName: user.fullName } qaytar və ya adı səhifədə qur."
          />
          <Quiz
            filename="predict.js"
            question="Handler code field-i olan Error atır. İkinci handler code-u dəyər kimi qaytarır. Səhifə nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Main atılan xətanı log edir, səhifənin xətasında isə yalnız yenidən yazılmış mesaj var: code undefined-dır. Qaytarılan object adi data-dır, ona görə code-u gəlir. Səhifənin ayırd etməli olduğu uğursuzluqları qaytar."
          />
          <Quiz
            filename="predict.js"
            question="Cavab özünə istinad edir, Set saxlayır və undefined-a bərabər field-i var. Səhifə nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Structured clone dövrləri saxlayır, ona görə c.self c-dir. Set-ləri Set kimi kopyalayır və dəyəri undefined olan field-i saxlayır. JSON.stringify dövrdə xəta atardı, Set-i {}-ə çevirərdi və note-u atardı."
          />
        </div>
      </Section>
    </Article>
  )
}
