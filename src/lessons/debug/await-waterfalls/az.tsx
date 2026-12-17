import type { StepCopy } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
  LessonLink,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Accidental waterfalls in code". Technical terms (await, promise, request, loop, waterfall,
 * Promise.all, forEach, callback, timeline…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Hər biri 100 ms olan üç request',
    caption:
      'getUser fetch-i əvəz edir: log yazır, 100 ms gözləyir və resolve olur. main a, b və c user-lərini iki dəfə yükləyir: əvvəlcə for loop ilə, sonra Promise.all ilə.',
  },
  {
    title: 'Loop a-nı başladır və gözləyir',
    caption:
      'İlk keçid getUser("a")-nı çağırır və await-ə çatır. oneByOne a resolve olana qədər dayanır. b və c hələ başlamayıb da: loop onlara çatmayıb.',
  },
  {
    title: 'b yalnız a bitəndə başlayır',
    caption:
      '~100 ms-də a resolve olur, loop irəli gedir və b yalnız indi başlayır. b-yə a heç lazım deyildi. O, 100 ms boş yerə gözlədi.',
  },
  {
    title: 'Hər request özündən əvvəlkilərin hamısını gözləyir',
    caption:
      'c ~200 ms-də, a və b-dən sonra başlayır. Zolaqlar şəlalə kimi aşağı və sağa enir: timeline-da bu forma request-lərin bir-birinin ardınca işlədiyini göstərir.',
  },
  {
    title: 'Üç 100 ms-lik request üçün 300 ms',
    caption:
      'c ~300 ms-də resolve olur və loop bitir. Ümumi vaxt bütün request-lərin cəmidir. 20 user ilə bu iki saniyə olardı, hamısı gözləməyə sərf olunan.',
  },
  {
    title: 'map üçünü birdən başladır',
    caption:
      'together map-in içində getUser-i ardıcıl üç dəfə çağırır və heç birini await etmir. Üçü də ~0 ms-də başlayır. map üç pending promise qaytarır.',
  },
  {
    title: 'Promise.all ən yavaşını gözləyir',
    caption:
      'Promise.all üçünün sonuncusu resolve olanda resolve olur. Hamısı ~100 ms-də bitir, ona görə ümumi vaxt ~100 ms-dir: cəm yox, ən uzun request.',
  },
  {
    title: 'Eyni iş, üç dəfə az vaxt',
    caption:
      'Heç bir request sürətlənmədi; sadəcə bir-birini gözləməyi dayandırdılar. Loop içində await-i yalnız hər request-ə əvvəlkinin nəticəsi lazım olanda işlət.',
  },
]

export const legend = ['yolda olan request', 'resolve olub / sürətli cəm', 'boş yerə gözləmə vaxtı', 'timeline']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>await</Code> içində olduğu funksiyanı bir promise settle olana qədər dayandırır. Loop içində bu o
          deməkdir ki, növbəti request əvvəlki bitənə qədər heç başlamır da. Request-lər <Term>waterfall</Term> əmələ
          gətirir: hər zolaq əvvəlkinin bitdiyi yerdə başlayır və ümumi vaxt cəmdir. Düzəliş: başqasından asılı olmayan
          hər request-i əvvəlcə başlat, sonra hamısını birlikdə await et.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Waterfall: loop içində await">
            ümumi vaxt = bütün request-lərin cəmi. Yalnız hər request-ə əvvəlkinin nəticəsi lazım olanda düzgündür (2-ci
            səhifəyə 1-ci səhifənin cursor-u lazımdır).
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Paralel: hamısını başlat, sonra await et">
            <Code>Promise.all(ids.map(get))</Code> və ya promise-ləri await etməzdən əvvəl başlatmaq. Ümumi vaxt = ən
            yavaş request.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Qarışıq: yalnız real asılılıqları await et">
            əvvəlcə user-i al, sonra onun post-larını və dostlarını birlikdə. Asılılıq qrafını çək və yalnız onun
            kənarları boyunca await et.
          </KeyItem>
        </KeyList>
        <p>
          Eyni pilləkən brauzerin network panelində də görünür və orada onu tapmaq asandır: bax{' '}
          <LessonLink course="debug" slug="network-waterfall">
            Şəbəkə waterfall-unu oxumaq
          </LessonLink>
          .
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Promise işini await olunanda yox, yarananda başlayır. await yalnız nə vaxt gözləyəcəyini həll edir.',
            'for loop içində await request-ləri bir-birinin ardınca işlədir. Onu yalnız hər birinə əvvəlkinin nəticəsi lazım olanda işlət.',
            'Promise.all ən yavaş promise qədər çəkir və hər hansı biri reject olan kimi reject olur.',
            'forEach callback-inin qaytardığı promise-lərə məhəl qoymur: heç nə onları gözləmir.',
            'Çoxlu paralel request server-i yükləyə və ya rate limit-ə dəyə bilər: siyahı uzundursa, batch-lərlə məhdudlaşdır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="async callback ilə forEach">
            <Code>ids.forEach(async (id) =&gt; await save(id))</Code> hər save-i başladır və dərhal qayıdır. Ondan
            sonrakı kod heç bir save bitməzdən əvvəl işləyir, error-lar isə unhandled rejection olur. Bir-bir üçün{' '}
            <Code>for…of</Code>, birlikdə üçün <Code>map</Code> ilə <Code>Promise.all</Code> işlət.
          </Trap>
          <Trap title="Promise.all tez uğursuz olur">
            Bir reject bütün <Code>Promise.all</Code>-u reject edir, digər request-lər isə işləməyə davam edir. Hər
            nəticəni, uğursuzluqlar daxil, istəyirsənsə <Code>Promise.allSettled</Code> işlət.
          </Trap>
          <Trap title="Limitsiz paralellik">
            10 000 id üzərində <Code>Promise.all</Code> eyni anda 10 000 request açır. Onları hissə-hissə və ya kiçik
            pool ilə emal et ki, outage-ə səbəb olan sən olmayasan.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə hər vaxtı ən yaxın 100 ms-ə yuvarlaqlaşdırır, ona görə çıxış hər işə salmada eynidir. Real vaxtların
            üstündə bir neçə millisaniyə əlavə xərc olur. Node 26.15 ilə işlət.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Hər get 100 ms çəkir. Post-lara user lazımdır, dostlara yox. Profil nə vaxt hazır olur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Əvvəlcə user await olunur: 100 ms. Sonra post-lar və dostlar heç nə await olunmazdan əvvəl başlayır və Promise.all ikisini də gözləyir: daha 100 ms. friends 0-da başlaya bilərdi, yenə 200 ms olardı, çünki post-lar hər halda user-i gözləməlidir."
          />
          <Quiz
            filename="predict.js"
            question="saveAll-u təsdiqləyərdinmi? O, ikisini saxlayıb sonra 'all saved' yazmalıdır. Nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. forEach async callback-i iki dəfə çağırır və qaytardığı promise-ləri atır, ona görə saveAll dərhal 'all saved' yazır və heç nə saxlanmamış resolve olur. Əvəzinə await Promise.all(ids.map((id) => save(id))) yaz."
          />
          <Quiz
            filename="predict.js"
            question="Eyni üç gözləmə (300, 100 və 200 ms), əvvəlcə Promise.all ilə, sonra loop-da. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Promise.all ən yavaş promise qədər çəkir: 300 ms. Loop hər birini növbə ilə gözləyir, ona görə cəm qədər çəkir: 300 + 100 + 200 = 600 ms."
          />
        </div>
      </Section>
    </Article>
  )
}
