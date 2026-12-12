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
 * Azerbaijani copy for "Read-modify-write and lost updates". Technical terms (request, store, await, get, set, incr,
 * update, lock, row, cache…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir səhifəyə beş baxış',
    caption:
      'home səhifəsi üçün beş request birlikdə gəlir. Hər biri viewSlow işlədir: counter-i oxu, bir əlavə et, geri yaz. Store başqa prosesdir, ona görə hər çağırış await-dir.',
  },
  {
    title: 'Yolda beş oxuma',
    caption:
      'Hər request get göndərir və gözləyir. Beşi də ilk cavab qayıtmazdan əvvəl göndərilir: biri gözləyəndə event loop növbəti request-i işlədir.',
  },
  {
    title: 'Hər request 0 oxuyur',
    caption:
      'Store hər get-ə indi saxladığı dəyərlə cavab verir, hər dəfə 0, çünki hələ heç bir set gəlməyib. İndi hər request 1 yazmağı planlayır.',
  },
  {
    title: 'r1 1 yazır',
    caption: 'r1 set(home, 0 + 1) göndərir. Counter 1-dir, bu bir baxış üçün düzdür.',
  },
  {
    title: 'Daha dörd dəfə 1 yazılır',
    caption:
      'r2–r5 də 0 + 1 hesablayıb, ona görə hər biri 1-in üstünə 1 yazır. Beş baxış, counter isə 1 deyir. Heç bir çağırış xəta vermədi; dörd artım sadəcə itdi.',
  },
  {
    title: 'Dəyər gələndə artıq köhnə idi',
    caption:
      'Oxu, kodunda hesabla, geri yaz: yazı çatanda dəyər köhnədir. Bu yenə check-then-act boşluğudur, sadəcə if əvəzinə hesab var.',
  },
  {
    title: 'Beş incr əmri',
    caption:
      'viewAtomic bir əmr, incr göndərir və özü heç nə hesablamır. Beş request beş əmr göndərir, hamısı eyni anda yoldadır, get-lər kimi.',
  },
  {
    title: 'Store əmrləri bir-bir artırır',
    caption:
      'Store hər incr-i bütöv işlədir: oxu, əlavə et, yaz, arada heç nə olmadan, çünki onu heç bir await bölmür. Hər request öz artımının yaratdığı dəyəri geri alır.',
  },
  {
    title: 'Beş baxış, beş say',
    caption:
      'Heç nə itmədi və heç nə lock gözləmədi. Hesab datanı saxlayan yerə köçdü, ona görə oxumaqla yazmaq arasında boşluq yoxdur.',
  },
  {
    title: 'Nəticəni yox, dəyişikliyi göndər',
    caption:
      'Redis INCR, SQL set n = n + 1, MongoDB $inc, Atomics.add: hər biri datada bir addımdır. Kodun növbəti dəyəri hesablamaq üçün dəyəri oxuyursa, arada başqası yaza bilər.',
  },
]

export const legend = [
  'yoldakı əmr / oxunub istifadə olunan dəyər',
  'store-u gözləyir',
  'saxlanılıb / cavablanıb',
  'başqasının üstünə yazılan yazı',
  'boşdadır',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Read-modify-write</Term> üç addımdır: dəyəri oxu, kodunda yenisini hesabla, geri yaz. Oxuma və yazma
          ayrı çağırışlar olanda arada başqa request yaza bilər və sənin yazın onunkunu artıq köhnə datadan hesablanmış
          dəyərlə əvəz edir. Heç nə xəta atmır. Say sadəcə olmalı olduğundan azdır və rəqəmlər müqayisə olunana qədər
          heç kim fərq etmir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="İtirilmiş update">
            iki request 0 oxuyur, ikisi də 1 yazır. Hər yazı o request-in gördüyünə görə düzdür; birlikdə bir artımı
            itirirlər. Beş request ilə dördü yox olur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Nəticəni yox, dəyişikliyi göndər">
            <Code>INCR</Code>, <Code>set n = n + 1</Code>, <Code>$inc</Code>, <Code>array_append</Code>: store
            dəyişikliyi indi saxladığı dəyərə bir addımda tətbiq edir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Dəyişiklik hesab olmayanda">
            row-u lock et (<Code>select … for update</Code>), version yoxlaması işlət (optimistic locking dərsi) və ya
            məntiqi datanın olduğu yerdə işlət (Redis-də Lua script, SQL function).
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Kodun növbəti dəyəri hesablamaq üçün dəyəri oxuyursa, arada başqa yazının düşə biləcəyini qəbul et.',
            'Datada atomic əmrə üstünlük ver: artım, əlavə, şərtli set, upsert.',
            'Nəticəni sonrakı ikinci oxumadan yox, əmrin özündən oxu (RETURNING, INCR-in cavabı).',
            'Bütöv update olunan JSON blob ona edilən hər paralel dəyişikliyi itirir: elementləri row kimi saxla və ya store-un list əmrlərini işlət.',
            'Yaddaşda n++ təhlükəsizdir, çünki onda await yoxdur; dəyər başqa yerdə yaşayanda eyni sətir yarışa çevrilir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="ORM-lər oxumanı gizlədir">
            <Code>post.views += 1; await post.save()</Code> bir query-də oxuyur, rəqəmi isə başqasında yazır. ORM-in
            increment metodunu axtar və ya update-i SQL ilə yaz.
          </Trap>
          <Trap title="Counter-in qarşısında cache">
            Sayı cache-dən oxumaq, bir əlavə etmək və həm cache-ə, həm database-ə yazmaq update-ləri iki dəfə itirir.
            Həqiqətin yaşadığı yerdə artır və cache-in vaxtının keçməsinə icazə ver.
          </Trap>
          <Trap title="Yalnız yük altında görünür">
            Eyni anda bir request heç nə itirmir, ona görə testlər və demo-lar keçir. Görmək üçün çağırışları{' '}
            <Code>Promise.all</Code> ilə birlikdə başlat.
          </Trap>
          <Trap title="Console nə göstərir">
            Store simulyasiyadır: hər çağırışı bir <Code>setImmediate</Code> gözləyən <Code>Map</Code>, Redis-ə və ya
            database-ə çağırışın round trip gözlədiyi kimi. Beş get-in hamısı hər hansı cavab qayıtmazdan əvvəl gedir,
            məşğul server-də beş request belə davranır. PostgreSQL eyni şeyi{' '}
            <LessonLink course="pg" slug="lost-updates">
              itirilmiş update-lər
            </LessonLink>{' '}
            dərsində göstərir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Eyni artım, hamısı bir prosesdə. Nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="slow() n-i await-dən əvvəl kopyalayır və kopyanı sonra geri yazır, ona görə üçü də 0 + 1 yazır. fast() n++-ı await-dən əvvəl edir və bir statement-in oxuması ilə yazması arasında heç nə işləyə bilməz, ona görə üçü də sayılır."
          />
          <Quiz
            filename="predict.js"
            question="Bu cart endpoint-ini təsdiqləyərdinmi? Eyni anda iki element əlavə olunur."
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. İki çağırış da boş cart-ı oxuyur, hər biri elementini öz kopyasına push edir və ikinci set birincini əvəz edir. Cart elementlərini row kimi saxla (hər element üçün bir insert) və ya store-un list əmrini işlət (RPUSH, array_append)."
          />
          <Quiz
            filename="predict.js"
            question="İki connection artımı eyni anda işlədir. Nə geri alırlar?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="set n = n + 1 row-u bir statement-də oxuyur və yazır. İkinci update birincinin row lock-unu gözləyir, sonra commit olunmuş 1-in üstünə əlavə edir. RETURNING hər çağırana öz artımının yaratdığı dəyəri verir."
          />
        </div>
      </Section>
    </Article>
  )
}
