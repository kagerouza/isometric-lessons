import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Readable streams". Technical terms (stream, Readable, buffer, chunk,
 * highWaterMark, push, read, listener, paused/flowing mode, tick, source, objectMode…) stay in
 * English, as do code, console output and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'Hələ başlamamış stream',
    caption:
      'objectMode-da highWaterMark 2 “2 chunk-a qədər hazır saxla” deməkdir. Stream-i yaratmaq heç nə çağırmır: _read yalnız kimsə data istəyəndə işləyir.',
  },
  {
    title: "'readable' listener-i",
    caption:
      "'readable' listener-i əlavə etmək stream-i paused mode-a keçirir: Node buffer-i doldurur və oxumağa nəsə olanda sənə xəbər verir, amma hər chunk-ı özün çəkirsən. Bu script bitənə qədər heç nə işləmir.",
  },
  {
    title: '_read c1-i push edir',
    caption:
      'Növbəti tick-də Node _read-i çağırır. push(c1) chunk-ı daxili buffer-ə qoyur və true qaytarır: 1 highWaterMark 2-dən aşağıdır, yəni “daha göndər”.',
  },
  {
    title: "'readable' işə düşür",
    caption:
      "Buffer-də data var, ona görə 'readable' işə düşür. Bu listener yalnız log yazır; read() çağırmır, ona görə c1 yerində qalır.",
  },
  {
    title: 'Read-ahead hədəfə çatır',
    caption:
      'Buffer hələ highWaterMark-dan aşağıdır, ona görə Node _read-i özü yenidən çağırır. push(c2) onu 2-yə çatdırır və false qaytarır: “hələlik bəsdir”.',
  },
  {
    title: 'Dolu: source dincəlir',
    caption:
      "Yeni chunk üçün 'readable' yenə işə düşür. Sonra 10 ms heç nə baş vermir. Buffer highWaterMark-dadır, ona görə Node aşağı düşənə qədər _read-i çağırmır.",
  },
  {
    title: 'read() əvvəl doldurur',
    caption:
      'Timer read() çağırır. Bir chunk götürmək 1 qoyardı, bu da hədəfdən aşağıdır, ona görə read() qayıtmazdan əvvəl _read-i çağırır. push(c3) 3 edir və false qaytarır.',
  },
  {
    title: 'read() c1-i qaytarır',
    caption:
      'İndi read() ən köhnə chunk-ı götürür və sənə verir. Buffer yenə 2-dədir. Paused mode-da read() çağırmasan, buffer-dən heç nə çıxmır.',
  },
  {
    title: "'data'-ya keç",
    caption:
      "'readable' listener-ini sil və 'data' listener-i əlavə et: stream flowing mode-a keçir. Növbəti tick-dən Node səninçün dövrdə read() çağırır və hər chunk-ı emit edir.",
  },
  {
    title: 'Flowing: doldurma',
    caption:
      'Flowing mode eyni read()-i işlədir, ona görə ritm də eynidir: əvvəl _read-dən c4-ü istəyir. Buffer 3 saxladığı üçün push false qaytarır.',
  },
  {
    title: "Flowing: 'data' c2",
    caption: "Sonra ən köhnə chunk, c2, birbaşa 'data' listener-inə gedir. read() heç vaxt çağırmırsan; chunk-lar sənə itələnir.",
  },
  {
    title: 'Yenə: c5 girir, c3 çıxır',
    caption:
      'Dövr təkrarlanır: _read c5-i push edir, sonra c3 emit olunur. Consumer ayaqlaşdıqca buffer highWaterMark ətrafında qalır.',
  },
  {
    title: 'push(null): data bitdi',
    caption:
      'Altıncı çağırışda source-da heç nə qalmayıb və null push edir. Bu, stream-in sonunu bildirir; chunk deyil və _read bir daha çağırılmır.',
  },
  {
    title: 'Buffer boşalır',
    caption: 'Artıq buffer-də olan chunk-lar yenə ardıcıllıqla çatdırılır: c4, sonra c5. Source-un bitməsi heç nəyi atmır.',
  },
  {
    title: "'end'",
    caption:
      "Source bitib, buffer boşdur: 'end' yalnız indi işə düşür. Son chunk-ları heç kim oxumasa, 'end' ümumiyyətlə işə düşmür.",
  },
]

export const legend = ['indi işləyir', 'buffer-də gözləyir', 'koduna verildi', 'boş dayanır', 'highWaterMark-da']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Readable <Term>iki sürət arasındakı buffer-dir</Term>. Bir tərəfdə source <Code>_read</Code> vasitəsilə
          chunk-ları içəri push edir; o biri tərəfdə kodun onları çıxarır. <Term>highWaterMark</Term> stream-in hazır
          saxlamağa çalışdığı səviyyədir: ondan aşağı olanda Node source-dan daha çox istəyir; ona çatanda və ya keçəndə
          istəməyi dayandırır. İki mode yalnız chunk-ları kimin çıxardığını dəyişir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="_read və push">
            source tərəfi. Node data istəyəndə <Code>_read</Code>-i çağırır; sən <Code>push(chunk)</Code> ilə, “daha yoxdur”
            üçün isə <Code>push(null)</Code> ilə cavab verirsən.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Daxili buffer">
            push olunmuş, amma hələ oxunmamış chunk-lar. <Code>readableLength</Code> onun ölçüsüdür: objectMode-da chunk,
            əks halda byte sayı.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Paused mode">
            <Code>'readable'</Code> listener-i “data var” deyir; hər chunk-ı götürmək üçün <Code>read()</Code>-i sən
            çağırırsan.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Flowing mode">
            <Code>'data'</Code> listener-i (və ya <Code>pipe</Code>, ya da <Code>resume()</Code>): Node <Code>read()</Code>-i
            səninçün çağırır və hər chunk-ı imkan olan kimi emit edir.
          </KeyItem>
          <KeyItem swatch="border-2 border-webapi bg-transparent" name="Dolu">
            buffer highWaterMark və ya daha çox saxlayır. <Code>push</Code> false qaytarır və <Code>_read</Code> aşağı
            düşənə qədər yenidən çağırılmır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Kimsə istəməyənə qədər heç nə oxunmur: listener-i olmayan yeni Readable heç vaxt _read çağırmır.',
            <>
              Buffer highWaterMark-dan aşağı olduqca <Code>push()</Code> <Code>true</Code>, ona çatanda isə{' '}
              <Code>false</Code> qaytarır. Chunk hər iki halda buffer-ə düşür; false “hələlik dayan” deməkdir.
            </>,
            'Node _read-i yalnız buffer highWaterMark-dan aşağı olanda və ya aşağı düşmək üzrə olanda yenidən çağırır. read() bunu qaytaracağı chunk-ı çıxarmazdan əvvəl yoxlayır, ona görə buffer qısa müddət hədəfdən bir artıq saxlaya bilər.',
            "'readable' listener-i 'data'-dan üstündür: o qoşulu olduqca stream paused qalır və 'data' yalnız özün read() etdiyin chunk-lar üçün işə düşür.",
            "push(null) source-u bitirir, amma 'end' yalnız buffer-dəki hər chunk istehlak olunandan sonra işə düşür.",
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="highWaterMark tövsiyədir, limit yox">
            <Code>push</Code> heç vaxt chunk-ı rədd etmir. <Code>false</Code>-u saymayıb push etməyə davam edən source
            buffer-i limitsiz böyüdür. <Code>_read</Code> yenidən çağırılana qədər push etməyi dayandır.
          </Trap>
          <Trap title="Heç kimin oxumadığı stream heç vaxt bitmir">
            Paused stream buffer-i dolu halda gözləyir, ona görə gec qoşulan listener hər chunk-ı alır. Amma heç kimin
            istehlak etmədiyi stream bitmir: nə <Code>'end'</Code>, nə <Code>'close'</Code> olur, fayl və ya socket açıq
            qalır.
          </Trap>
          <Trap title="Async iteration ən sadə consumer-dir">
            <Code>for await (const chunk of stream)</Code> arxada <Code>read()</Code> ilə çəkir, highWaterMark-a əməl edir
            və stream-in <Code>'error'</Code>-unu throw olunan exception-a çevirir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Heç vaxt oxumayan listener: _read neçə dəfə çağırıldı?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="'readable' listener-i stream-i paused mode-da başladır. Node buffer highWaterMark-a (3) çatana qədər özü qabaqcadan oxuyur, sonra heç kim chunk çıxarmadığı üçün _read-i çağırmağı dayandırır."
          />
          <Quiz
            question="false chunk-ın rədd olunması deməkdir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Hər push highWaterMark 1-də və ya ondan yuxarıdadır, ona görə hər biri false qaytarır. Amma üç chunk-ın hamısı buffer-dədir: false source-a məsləhətdir, rədd yox."
          />
          <Quiz
            question="'readable' və 'data' birlikdə: nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="'readable' listener-i qoşulu olduqca stream paused qalır (readableFlowing false-dur). 'data' listener-i axını başlatmır və bu 'readable' handler-i read() çağırmadığı üçün heç bir 'data' event-i işə düşmür."
          />
        </div>
      </Section>
    </Article>
  )
}
