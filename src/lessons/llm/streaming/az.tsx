import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Streaming". Technical terms (stream, chunk, async generator, handler, buffer, JSON.parse,
 * SyntaxError, byte, UTF-8, TextDecoder, tool input, partial_json, stop_reason…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Stream async generator-dır',
    caption:
      'Saxta model cavabını chunk-larla yield edir, hər biri SDK-nın içində text_delta olan content_block_delta event-i formasındadır. Hər birinə saxta saat möhür vurur: birincisi 400 ms-dən sonra, sonra hər 300 ms-dən bir.',
  },
  {
    title: 'Mətni ilk chunk-da göstər',
    caption:
      'for await hər chunk-ı gəldiyi kimi götürür. Handler onu mətnə əlavə edir və dərhal render edir: 400 ms-dən sonra istifadəçi artıq "Your order" oxuyur.',
  },
  {
    title: 'Sonra yerində böyüt',
    caption:
      'Hər növbəti chunk eyni mətni uzadır: 700 ms-də " ships", 1000 ms-də " today". Real UI-da bir mesaja əlavə et və onu yenidən render et; hər chunk üçün yeni sətir çap etmə.',
  },
  {
    title: 'İlk chunk və son',
    caption:
      'Streaming olmasa, istifadəçi 1000 ms boş ekrana baxır və hər şeyi birdən alır. Streaming ilə mətn 400 ms-də görünür. Ümumi vaxt eynidir; gözləmə isə xeyli qısa hiss olunur.',
  },
  {
    title: 'JSON da hissə-hissə gəlir',
    caption:
      'İndi cavab JSON-dur. Chunk sərhədləri token-lər harada düşürsə, orada düşür: birinci chunk {"qty":-dir, ikincisi "size" key-inin ortasında bitir.',
  },
  {
    title: 'Hər chunk-ı parse et: throw edir',
    caption:
      'Bu handler hər chunk-dan sonra JSON.parse çağırır. Yarım obyekt JSON deyil, ona görə ilk iki cəhd SyntaxError throw edir. try olmasaydı, birinci chunk handler-i çökdürərdi.',
  },
  {
    title: 'Buffer-ə yığ, bir dəfə parse et',
    caption:
      'Yalnız tam buffer parse olunur. Əlavə etməyə davam et və stream block-un bitdiyini deyəndə parse et (dövr bitir və ya content_block_stop gəlir), chunk sadəcə bitmiş kimi görünəndə yox.',
  },
  {
    title: 'Byte-lar hərfi bölə bilər',
    caption:
      'Şəbəkədə stream byte-lardır. "ş" UTF-8-də iki byte-dır, C5 9F, burada kəsik onların arasına düşür: birinci chunk yarım hərflə bitir.',
  },
  {
    title: 'Hər chunk-ı ayrıca decode et: zibil',
    caption:
      'naive += p hər chunk-ı təkbaşına string-ə çevirir. Yarım hərf decode oluna bilmir, ona görə hər yarı əvəzləmə simvoluna çevrilir: "Sifari�� hazırdır". Xəta yoxdur, sadəcə xarab mətn.',
  },
  {
    title: 'stream: true ilə TextDecoder',
    caption:
      'decode(p, { stream: true }) bitməmiş hərfi növbəti chunk onu tamamlayana qədər saxlayır, sondakı decode() isə qalanını çıxarır. SDK bunu sənin yerinə edir; öz fetch reader-in isə etməlidir.',
  },
]

export const legend = [
  'diqqətdəki chunk və ya stream',
  'sakit duran request-lər və chunk-lar',
  'render, parse və ya decode olunan',
  'throw edən və ya xarab olan',
  'əvvəlki nəticə',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Model cavabını token-token yazır, streaming request isə hissələri hamısını sonda birdən yox, yazıldıqca sənə
          verir. Ümumi vaxt dəyişmir; dəyişən istifadəçinin ilk nəsə gördüyü andır. Bunun qiyməti odur ki, handler-in indi{' '}
          <Term>partial</Term> data ilə işləyir: yarım cümlə, yarım JSON obyekti, xam şəbəkədə isə hətta yarım hərf. Hər
          chunk hələ bitməmiş bir şeyin parçasıdır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="İlk chunk-a qədər vaxt">
            Streaming mətni bütün cavabdan sonra (1000 ms) yox, ilk chunk-dan sonra (nümunədə 400 ms) ekrana çıxarır.
            Chat üçün bu “işləyir” ilə “donub” arasındakı fərqdir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Mətn: əlavə et və render et">
            Mətni gəldikcə göstərmək təhlükəsizdir: hər delta-nı bir string-ə əlavə et və onu yenidən render et. Chunk sözün
            ortasında bitə bilər, ona görə söz axtaran hər şey tam mətni gözləyir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="JSON: heç vaxt parçanı parse etmə">
            Yarım obyekt ya throw edir, ya da daha pisi, modelin nəzərdə tutduğundan kiçik bir şeyə parse olunur (quiz 2).
            Buffer-ə yığ və block tamamlananda parse et.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Byte-lar: state ilə decode et">
            Çox byte-lı hərf iki chunk arasında kəsilə bilər. Bitməmiş byte-ları saxlayan decoder (<Code>stream: true</Code> ilə <Code>TextDecoder</Code>) onu yenidən birləşdirir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'İnsanın gözlədiyi hər şeyi stream et. Ümumi vaxtla yanaşı ilk chunk-a qədər vaxtı da ölç.',
            'Text delta-larını bir buffer-ə əlavə et və onu render et; söz səviyyəli məntiqi (filter, highlight, sayma) hər chunk üçün işlətmə.',
            'Heç vaxt parçanı JSON.parse etmə və block-u tamamlanmamış tool input-u ilə iş görmə. Qərarlar üçün final message-i işlət.',
            'Xam byte-ları özün oxuyursansa, bir TextDecoder və stream: true ilə decode et, sonda bir dəfə decode() çağır.',
            'Final message-də stop_reason-u yoxla: stream max_tokens-də, JSON bitməmiş halda dayana bilər.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Chunk sərhədləri söz sərhədləri deyil">
            “Your ref” və “und is on its way” iki chunk, bir sözdür. Chunk-chunk axtarış onu qaçırır (quiz 1). Belə
            yoxlamaları yığılmış mətndə və ya final message-də işlət.
          </Trap>
          <Trap title="Partial tool input">
            Tool çağırışları da stream olunur: input <Code>partial_json</Code> parçaları daşıyan{' '}
            <Code>input_json_delta</Code> event-ləri ilə gəlir. Parçanı tez parse olunsun deyə “təmir etmək” 100 məbləğini
            1-ə çevirə bilər (quiz 2). SDK parçaları sənin üçün yığır; tool-u final <Code>tool_use</Code> block-undan
            işlət.
          </Trap>
          <Trap title="Stream-lər yarı yolda fail olur">
            Stream cavabın ortasında dayana bilər: kəsilən bağlantı, timeout, error event-i. Gələni göstər, bitməmiş kimi
            işarələ və iki yarım cavabı bir-birinə yapışdırmaq əvəzinə request-i təkrarla. Bax{' '}
            <LessonLink course="conc" slug="timeouts">timeout-lar</LessonLink>.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunədəki model simulyasiyadır: hazır chunk-lar üzərində saxta saatlı async generator, ona görə vaxtlar
            təsviri xarakter daşıyır və hər dəfə eynidir. <Code>@anthropic-ai/sdk</Code> ilə real stream:{' '}
            <Code>
              const stream = client.messages.stream(&#123; model: 'claude-opus-5-5', max_tokens: 1024, messages &#125;)
            </Code>
            , sonra <Code>stream.on('text', (delta) =&gt; render(delta))</Code>, bütün mesaj, onun{' '}
            <Code>stop_reason</Code>-u və tam tool input-ları üçün isə{' '}
            <Code>const msg = await stream.finalMessage()</Code>.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Filter cavabda “refund” sözünün neçə dəfə keçdiyini sayır: hər chunk-da bir dəfə və bütün mətndə bir dəfə. Nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Birinci “refund” iki chunk-a bölünüb, “Your ref” və “und is on its way.”, ona görə chunk-chunk sayma yalnız ikincini tapır. Birləşmiş mətndə hər ikisi var. Söz və ya pattern axtaran hər şey yığılmış mətndə işləməlidir."
          />
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? Köçürməni tez başlatmaq üçün o, partial tool input-u } ilə bağlayır və parse olunan kimi iş görür. Nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. İkinci parçadan sonra buffer amount: 1 ilə bitir, } əlavə olunanda bu keçərli JSON-dur, ona görə 100 yox, 1 köçürür. Parse olunan parça yenə parçadır. Tool input ilə iş görməzdən əvvəl block-un bitməsini gözlə (content_block_stop və ya final message)."
          />
          <Quiz
            filename="predict.js"
            question="şəkər 5 hərf və 8 byte-dır, hər chunk-da 3 byte göndərilir. Neçə chunk var, hər decode olunmuş string nə uzunluqdadır və TextDecoder versiyası düzdürmü?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="3-lük chunk-larla 8 byte 3 chunk edir. Hər chunk-ı ayrıca decode etmək hər yarım hərfi əvəzləmə simvoluna çevirir: 7 simvol zibil. Streaming decoder ə-nin birinci byte-ını növbəti chunk onu tamamlayana qədər saxlayır, ona görə dəqiq şəkər qurur, 5 simvol."
          />
        </div>
      </Section>
    </Article>
  )
}
