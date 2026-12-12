import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Blocking the loop". Technical terms (event loop, main thread, callback, timer,
 * phase, I/O, threadpool, request, slice, CPU…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'Timer A 0 ms-ə qurulur',
    caption: 'setTimeout timer A-nı timers phase-inə qoyur. Gecikmə 1 ms olur, yəni onun vaxtı demək olar dərhal çatır.',
  },
  {
    title: 'Fayl oxuması başlayır',
    caption: 'fs.readFile oxumanı libuv-nin threadpool-una verir. Bu kiçik faylı oxumaq OS-ə bir neçə millisaniyə çəkir.',
  },
  {
    title: 'busy(500) thread-i tutur',
    caption:
      'while dövrü 500 ms fırlanır. JavaScript işləyən funksiyanı heç vaxt dayandırmır, ona görə o qayıdana qədər main thread-i başqa heç nə ala bilməz.',
  },
  {
    title: 'İş yığılır',
    caption:
      'Oxuma çoxdan bitib və onun callback-i poll-da hazır oturur. Timer A-nın vaxtı 1 ms-dən bəri çatıb. Hər ikisi while dövrünün bitməsini gözləyir.',
  },
  {
    title: 'Script bitir',
    caption:
      'busy qayıdır və son sətir çap olunur. Real işlətmələr 501 ms, 504 ms və s. çap edir; burada console yuvarlaqlaşdırılmış dəyərləri ~ ilə göstərir.',
  },
  {
    title: 'Phase: timers, 500 ms gecikmə',
    caption: 'Loop nəhayət başlayır. Timer A 1 ms istəmişdi, ~500 ms sonra işlədi. Gecikmə zəmanət deyil, minimumdur.',
  },
  {
    title: 'Phase: poll, oxuma',
    caption: 'I/O callback-i data gəldikdən ~500 ms sonra işləyir. Server-də bu, boş yerə gözləyən request olardı.',
  },
  {
    title: 'İndi eyni iş, hissələrlə',
    caption:
      'Timer B yenə 0 ms-ə qurulur. İş birbaşa çağırışla yox, setImmediate ilə başlayır, ona görə check-də, hər dövrədə bir slice işləyir.',
  },
  {
    title: 'Phase: check, slice 1',
    caption: 'slice 1 100 ms yandırır, sonra setImmediate ilə slice 2-ni qoyur və qayıdır. Main thread yenə boşdur.',
  },
  {
    title: 'Phase: timers, B içəri girir',
    caption:
      'check zamanı qoyulan immediate növbəti dövrəni gözləyir, ona görə loop dövrə vurub timers-ə çatır. Timer B bütün işi yox, bir slice-ı, ~100 ms gözlədi.',
  },
  {
    title: 'Phase: check, slice 2',
    caption: 'Növbəti dövrənin check phase-i slice 2-ni işlədir. İstənilən iki slice arasında timer-lər, I/O callback-ləri və yeni request-lər növbə alır.',
  },
  {
    title: 'Slice 3-dən 5-ə',
    caption:
      'Daha üç dövrə, hər birində bir slice. İş yenə ~500 ms CPU tutur və daha gec, ~1000 ms-də bitir, amma heç nə bir slice-dan çox gözləmir.',
  },
  {
    title: 'Eyni iş, fərqli gözləmələr',
    caption:
      'Bir 500 ms-lik blok hər şeyi 500 ms gözlətdi. Beş 100 ms-lik slice timer B-ni ~100 ms gözlətdi. Ən pis gözləmə ən uzun sinxron iş parçasına bərabərdir.',
  },
]

export const legend = ['main thread-də işləyir', 'gözləyir', 'timer çatdırıldı', 'libuv / OS işi', 'bitmiş iş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Event loop yalnız callback-lər arasında hərəkət edir. Bir callback işləyəndə loop onun içində ilişib qalır:
          heç bir timer işə düşmür, heç bir I/O callback-i işləmir, heç bir yeni bağlantı qəbul olunmur. Hər callback
          başqa heç nəyin istifadə edə bilmədiyi bir zaman parçasıdır, ona görə ən uzun sinxron parça qalan hər şey
          üçün ən pis gecikməni təyin edir. <Term>Loop-u bloklamaq</Term> elə budur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Sinxron iş">
            main thread-də işləyən callback və ya main script. O, qayıdana qədər thread onundur.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Gözləyən iş">
            vaxtı çatmış timer-lər və datası gəlmiş I/O callback-ləri. libuv öz işini görüb; onlara main thread
            lazımdır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Çatdırıldı">
            callback nəhayət işlədi. "Vaxtı çatdı" ilə "çatdırıldı" arasındakı boşluq istifadəçilərinin hiss etdiyi
            gecikmədir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'İşləyən funksiya heç vaxt kəsilmir. Loop onun qayıtmasını gözləyir.',
            'Vaxtı çatmış hər timer və bitmiş hər I/O callback-i cari callback-in bitməsini gözləyir.',
            'Hər hansı bir şeyin gördüyü ən pis əlavə gecikmə ən uzun sinxron iş parçasına bərabərdir.',
            <>
              İşi <Code>setImmediate</Code> ilə bölmək hər slice-ı loop-un bir dövrəsi ilə bitirir: növbəti slice-dan
              əvvəl timer-lər, I/O və yeni request-lər növbə alır.
            </>,
            <>
              <Code>process.nextTick</Code>, promise-lər və <Code>async</Code> işi bölmür: onlar loop tərpənməzdən əvvəl
              boşaldılır.
            </>,
            'Bölmək üçün çox böyük olan iş başqa thread-ə aiddir: worker thread və ya child process.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Bu dərsdəki vaxtlar təxminidir">
            Real işlətmələr 501 ms, 504 ms, 1006 ms və s. çap edir; dəqiq rəqəmlər hər işlətmədə və hər maşında
            dəyişir. Yuxarıdakı console yuvarlaqlaşdırılmış dəyərləri <Code>~</Code> ilə göstərir. Sətirlərin
            ardıcıllığı isə hər işlətmədə eyni idi.
          </Trap>
          <Trap title="async non-blocking demək deyil">
            <Code>async</Code> funksiya ilk <Code>await</Code>-ə qədər sinxron işləyir. Onun içindəki CPU dövrü eyni
            dərəcədə bloklayır və çağıran tərəf dövr bitməyincə idarəni geri almır. Üçüncü quiz bunu göstərir.
          </Trap>
          <Trap title="Gizli bloklayanlar">
            Böyük body üzərində <Code>JSON.parse</Code>, backtracking edən regular expression,{' '}
            <Code>fs.readFileSync</Code>, <Code>crypto.pbkdf2Sync</Code>, nəhəng array-i sort etmək: hər biri bir
            sinxron çağırışdır. Server-də qalan bütün request-lər onu gözləyir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="300 ms-lik blok zamanı hər 10 ms-dən bir interval: neçə tick?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Buraxılmış interval-lar yığılmır. Loop başlayanda timers interval-ın vaxtının bir dəfə çatdığını görür, onu bir dəfə işlədir və 10 ms irəli planlaşdırır. Sonra check immediate-i işlədir və interval-ı silir."
          />
          <Quiz
            question="setImmediate əvəzinə nextTick ilə bölmək: timer gecikir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="nextTick queue loop tərpənməzdən əvvəl boşaldılır, ona görə beş slice ard-arda, bir dəfəyə 250 ms işləyir. Timer hamısını gözləyir. setImmediate onu birinci slice-dan sonra içəri buraxardı."
          />
          <Quiz
            question="async funksiyada CPU işi: ardıcıllıq necədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="heavy() çağırışı onun gövdəsini dərhal, 200 ms-lik dövrlə birlikdə işlədir; async yalnız qaytarılan dəyəri promise-ə bükür. Ona görə after call dövrdən sonra çap olunur, sonra promise callback-i microtask kimi işləyir, timer isə ən sonda."
          />
        </div>
      </Section>
    </Article>
  )
}
