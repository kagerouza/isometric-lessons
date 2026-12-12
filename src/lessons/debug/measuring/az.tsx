import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Measuring properly". Technical terms (benchmark, warm-up, JIT, interpreter, heap, garbage
 * collection, median, cache, performance.now…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir funksiyanın iki nüsxəsi',
    caption:
      'a və b hərfi-hərfinə eyni koddur. Timer onlar arasında hansı fərqi göstərsə, bu onların necə ölçüldüyündən gəlir.',
  },
  {
    title: 'Input-u əvvəlcədən qur',
    caption:
      '100 000 string ölçmə başlamazdan əvvəl düzəldilir. Onları ölçülən loop-un içində düzəltmək garbage collector-u da ölçərdi, o isə adətən növbəti işləyənin üstünə düşür.',
  },
  {
    title: 'Ən birinci çağırış',
    caption:
      'time(a, ["id0"]) bir çağırışı ölçür. V8 a-nı heç vaxt işlətməyib: onu parse edir və hələ type feedback olmadan interpreter-də işlədir. Bu zolaqda hər sütun tək çağırışdır.',
  },
  {
    title: '100 000 çağırışlıq ilk run',
    caption:
      'İndi bütöv run. O, interpreter-də başlayır; V8 a-nın isti olduğunu görür və yolun ortasında optimize olunmuş kod compile edir. Bunların hamısını bu run ödəyir.',
  },
  {
    title: 'Doqquz isti run',
    caption:
      'Eyni işin daha doqquz run-ı. Çoxu təxminən eyni vaxt çəkir; birini maşındakı başqa bir şey yavaşladır. Səs-küy həmişə yalnız vaxt əlavə edir, ona görə ən sürətli run real xərcə ən yaxındır.',
  },
  {
    title: 'İsti çağırış yüz dəfələrlə sürətlidir',
    caption:
      'Ən sürətli run 100 000-ə bölünəndə bir isti çağırış alınır. Ən birinci çağırış bundan 100 dəfədən çox çəkdi. Funksiyanı bir dəfə ölçmək sabit rejim haqqında yox, startup haqqında danışır.',
  },
  {
    title: 'İlk run da yavaşdır',
    caption:
      '100 000 çağırışlıq ilk run ən sürətli isti run-dan iki-üç dəfə uzun çəkdi. Bir dəfə işləyən benchmark əsasən warm-up-ı ölçür.',
  },
  {
    title: 'b-nin öz warm-up-ı lazımdır',
    caption:
      'b öz feedback-i olan ayrı funksiyadır, ona görə onun ilk run-ı da eyni dərəcədə yavaşdır. Onu isti a ilə müqayisə etmək eyni kodu iki dəfə yavaş göstərərdi. time(b) işləyir və atılır.',
  },
  {
    title: 'Növbə ilə',
    caption:
      'İndi a və b növbə ilə, hər biri doqquz dəfə işləyir. Maşını bir müddət yavaşladan hər şey təsadüfən həmin an işləyənə yox, hər ikisinə təsir edir.',
  },
  {
    title: 'Ədalətli: eyni sürət',
    caption:
      'Ən sürətli a-nın ən sürətli b-yə nisbəti 1-dən bir neçə faiz fərqlənir, nümunənin səs-küy saydığı ±15%-in içində. Eyni cür ölçüləndə eyni kod eyni sürətdədir.',
  },
  {
    title: 'Ədalətli rəqəmə nə lazımdır',
    caption:
      'Əvvəlcədən qurulmuş input, saxlanan nəticələr, atılan warm-up, çoxlu run, iki versiya növbə ilə. Sonra bir maşının millisaniyələrini yox, nisbəti bildir.',
  },
]

export const legend = [
  'indi ölçülür',
  'ölçülmüş run (hündürlük = vaxt)',
  'ən sürətli run: sayılan',
  'soyuq: ilk çağırış və ya ilk run',
  'warm-up, atılır',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          JavaScript engine kodun işlədiyi müddətdə dəyişir. V8 funksiyaları interpreter-də başladır, hansılarının
          isti olduğunu izləyir və onları indiyə qədər gördüklərinə əsasən optimizing compiler-lərlə compile edir.
          Heap böyüyür, cache-lər dolur, arabir garbage collection hər şeyi dayandırır. Ona görə ölçmə heç vaxt təkcə
          sənin kodun haqqında deyil: sənin kodun <em>və</em> engine-in olduğu vəziyyət haqqındadır.{' '}
          <Term>Benchmark</Term> o zaman ədalətlidir ki, hər iki tərəf engine-lə eyni vəziyyətdə qarşılaşsın.
        </p>
        <KeyList>
          <KeyItem swatch="bg-neutral" name="Warm-up">
            ilk run-lar parse, compile və heap-in böyüməsi üçün ödəyir. Kodu əvvəlcə işlət və həmin ölçməni at, əgər
            ölçmək istədiyin startup deyilsə.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Çoxlu run, ən sürətlisi və ya median">
            tək run garbage collection-a və ya məşğul CPU-ya düşə bilər. Səs-küy yalnız vaxt əlavə edir, ona görə bir
            neçə run-ın ən sürətlisi real xərcə ən yaxındır; median da kənar dəyərlərə məhəl qoymur. Mean isə qoyur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Dead code">
            nəticə heç vaxt istifadə olunmursa, optimizer onu yaradan işi ata bilər və benchmark boş loop-u ölçər.
            Nəticələri saxla (nümunədəki <Code>sink</Code>).
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Eyni cür, eyni process-də ölçülmüş versiyaları müqayisə et və xam millisaniyə yox, nisbəti bildir.',
            'Hər versiyanı əvvəlcə warm-up et, sonra növbə ilə çoxlu run ölç və ən sürətlisini (və ya median-ı) saxla.',
            'Real input istifadə et: bir cache-lənmiş key üzərində benchmark kodu yox, cache-i ölçür.',
            'Input-u ölçmədən əvvəl qur və nəticələri istifadə et ki, rəqəmə nə garbage collector, nə də dead code elimination düşsün.',
            'Date.now() yox, performance.now() ilə ölç: onun millisaniyədən kiçik dəqiqliyi var və divar saatı ilə sıçramır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Micro-benchmark-lar real kod haqqında yalan deyir">
            Bir funksiya üzərində sıx loop V8-ə onu məhz həmin input üçün xüsusiləşdirməyə imkan verir. Tətbiqdə eyni
            funksiya qarışıq tiplər və soyuq cache-lər görür. Qazancı real iş yükünün profile-ı ilə təsdiqlə.
          </Trap>
          <Trap title="Maşın səs-küylüdür">
            Başqa process-lər, CPU tezliyinin dəyişməsi və istiləşmə rəqəmləri tərpədir. Eyni maşında, bir run-da
            müqayisə et və təxminən 10%-dən kiçik fərqlərə inanma.
          </Trap>
          <Trap title="Startup da real xərcdir">
            Bir dəfə işləyən CLI aləti və ya serverless funksiya üçün istifadəçinin hiss etdiyi rəqəm soyuq çağırışdır.
            Kodun necə istifadə olunduğuna uyğun olanı ölç.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə millisaniyə yox, hökm yazır, ona görə hər maşında eyni oxunur. Arxasında, bir laptop-da: ilk çağırış
            isti çağırışın 400–700 qatı, ilk run ən sürətlinin təxminən 3 qatı, a/b isə 0.95 ilə 1.07 arası. Node 20 ilə
            işlət.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question={'PR bu benchmark-dan "price() 0.02 µs çəkir" deyir. Bu iddianı təsdiqləyərdinmi? Neçə real lookup işlədi?'}
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Hər çağırış id 42 istəyir, ona görə birincidən sonra hər çağırış Map hit-dir. Benchmark price()-ı yox, cache-i ölçdü. Rəqəmə inanmazdan əvvəl miss-lər də daxil real id-lərlə run istə."
          />
          <Quiz
            filename="predict.js"
            question="Yeddi run, biri GC pauzasına düşüb. Mean və median nədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Mean 50 ms-lik kənar dəyəri cəmə qatır və iki dəfədən çox artır. Median sıralanmış run-ların ortasıdır, 5, və kənar dəyərin nə qədər böyük olması onu maraqlandırmır."
          />
          <Quiz
            filename="predict.js"
            question="Hər saat dəyişənə qədər fırlan. Date.now-un bir addımı nə qədərdir, performance.now-un isə?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Date.now() tam millisaniyələri sayır, ona görə 1 ms-dən sürətli hər şey 0 və ya 1 kimi ölçülür. performance.now() millisaniyənin hissələrini qaytarır (Node mikrosaniyə və daha kiçiyini verir), benchmark-lar buna görə onu istifadə edir."
          />
        </div>
      </Section>
    </Article>
  )
}
