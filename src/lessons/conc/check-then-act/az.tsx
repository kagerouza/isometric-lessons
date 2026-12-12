import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Check-then-act across an await". Technical terms (await, request, query, insert, select,
 * transaction, lock, unique constraint, promise, cache…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İki signup, bir email',
    caption:
      'ana@x üçün demək olar ki, eyni anda iki request gəlir: ikiqat klik və ya iki tab. Hər biri signup() çağırır: email-i yoxlayır və boşdursa hesab yaradır.',
  },
  {
    title: 'a yoxlayır',
    caption:
      'a SELECT-ini göndərir və await-ə çatır. Funksiyası orada dayanır, JavaScript isə cavab gələnə qədər başqa şey işlətməkdə sərbəstdir.',
  },
  {
    title: 'b də yoxlayır',
    caption:
      'Həmin başqa şey b-dir. O, a cavabını almamış eyni SELECT-i göndərir. Heç biri hələ heç nə insert etməyib, ona görə hər iki sual boş cədvəl haqqındadır.',
  },
  {
    title: 'İkisi də hesab görmür',
    caption:
      'Hər iki cavab 0 row ilə qayıdır. İndi hər request email-in boş olduğuna inanır. Bu inam artıq ortaqdır və heç nə onların heç birini yenidən yoxlamağa məcbur etməyəcək.',
  },
  {
    title: 'a hesabı yaradır',
    caption: 'a ana@x-i insert edir və created qaytarır. Hələlik düzdür: a yoxlayanda email həqiqətən boş idi.',
  },
  {
    title: 'b onu yenidən yaradır',
    caption:
      'b artıq doğru olmayan yoxlamaya əsasən hərəkət edir. ana@x-i ikinci dəfə insert edir və o da created qaytarır. Heç nə xəta vermədi, ona görə heç nə log olunmur.',
  },
  {
    title: 'İki hesab',
    caption:
      'Yoxlama ilə əməl arasındakı boşluq bir await uzunluğunda idi. Oradakı istənilən await, query, fetch və ya fayl oxuma başqa request-i içəri buraxır. Tək request-li testlər bunu heç vaxt görmür.',
  },
  {
    title: 'Yoxlamanı bazaya burax',
    caption:
      'Eyni yarış, email-in unique olduğu cədvəldə. signupSafe SELECT-i atlayır: ON CONFLICT DO NOTHING ilə insert edir, beləcə yoxlama və əməl bir statement olur.',
  },
  {
    title: 'Row a-ya düşür',
    caption:
      'a-nın INSERT-i birinci çatır və ana@x-i cədvələ və onun unique index-inə əlavə edir. rowCount 1-dir, ona görə a created qaytarır.',
  },
  {
    title: 'b rədd olunur',
    caption:
      'b-nin INSERT-i ana@x-i artıq index-də tapır. ON CONFLICT DO NOTHING xəta atmaq əvəzinə row-u buraxır, rowCount 0-dır və b taken qaytarır.',
  },
  {
    title: 'Yoxlamanı əməlin bir hissəsi et',
    caption:
      'Datanı saxlayan yoxlamanı və əməli bir addımda etməlidir: unique constraint, atomic update, lock. Kodundakı yoxlama sadəcə işarədir: işləyəndə doğru idi, sonra olmaya da bilər.',
  },
]

export const legend = [
  'yoldakı statement / verilmiş qərar',
  'gözləyir, request-in öyrəndiyi, index',
  'saxlanılıb / cavablanıb',
  'dublikat / rədd olunub',
  'boşdadır',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          JavaScript eyni anda bir iş görür, amma <Code>async</Code> funksiya hissə-hissə işləyir. Hər{' '}
          <Code>await</Code> bir hissəni bitirir və növbəti başlayana qədər başqa request-lər işləyir.{' '}
          <Term>Check-then-act</Term> yarışı bir hissədə verilən və sonrakı hissədə icra olunan qərardır: əməl
          edəndə yoxlama artıq doğru olmaya bilər. Bunun üçün thread-lər, iki server və ya pis bəxt lazım deyil. Bir
          server və bir-birinə yaxın gələn iki request kifayətdir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Boşluq">
            faktı oxumaqla ona görə hərəkət etmək arasındakı hər şey: query, <Code>fetch</Code>, fayl oxuma, hətta{' '}
            <Code>await null</Code>. Yoxlama ilə əməl arasındakı await-ləri say; hər biri bir qapıdır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Onu datanın olduğu yerdə bağla">
            <Code>ON CONFLICT</Code> ilə unique constraint, şərtli <Code>UPDATE … WHERE</Code>, row lock. Database
            bütün server-lər üçün eyni anda bir addımda yoxlayır və hərəkət edir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Onu yaddaşda bağla">
            key-i ilk await-dən əvvəl tut (promise-i saxla, pending kimi işarələ). Bu yalnız bir proses daxilində
            işləyir; iki server olanda yenə database-ə qayıdırsan.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Ardınca await gələn yoxlama zəmanət yox, işarədir. await qayıdanda onu köhnəlmiş say.',
            'Unikallığı INSERT-dən əvvəlki SELECT ilə yox, həmişə unique constraint ilə təmin et.',
            'Transaction boşluğu özü bağlamır: Read Committed altında SELECT lock götürmür.',
            'Yaddaşda dəyəri yox, promise-i cache et ki, yükləmə zamanı gələn çağıranlar onu paylaşsın.',
            'Birdən çox prosesdə (server-lər, worker-lər, lambda-lar) işləyən hər şeyə yoxlama ortaq store-da lazımdır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Database-ə query göndərən validator-lar">
            “Email tutulmayıb” yoxlayan form validator-u dost mesaj üçün faydalıdır, amma o, kodundakı yoxlamadır.
            Unique constraint-i saxla və onun xətasını da emal et.
          </Trap>
          <Trap title="Testlər gözlədikləri üçün keçir">
            Hər çağırışı növbətidən əvvəl await edən test onları heç vaxt qarışdırmır. Yarışa şans vermək üçün
            çağırışları <Code>Promise.all</Code> ilə başlat, nümunədəki kimi.
          </Trap>
          <Trap title="Upsert-lər kimin qalib gəldiyini gizlədir">
            <Code>ON CONFLICT DO NOTHING</Code> səssizcə buraxır; <Code>rowCount</Code>-u yoxla.{' '}
            <Code>DO UPDATE</Code> ilə indi nəyin saxlandığını öyrənmək üçün <Code>RETURNING</Code> əlavə et.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə PostgreSQL 18-də təzə database-də işləyir. Bir client query-ləri sıra ilə göndərir, ona görə hər
            iki SELECT istənilən INSERT-dən əvvəl bitir: iki server-in yük altında yaratdığı eyni ardıcıllıq,
            təkrarlana bilən şəkildə. PostgreSQL kursundakı{' '}
            <LessonLink course="pg" slug="lost-updates">itirilmiş update-lər</LessonLink> dərsinə də bax.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Üç çağıran eyni anda cache-dən eyni key-i istəyir. Nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Üçü də hər hansı load bitməzdən əvvəl has() işlədir, ona görə üçü də yükləyir. Həll promise-i saxlamaqdır: cache.set(key, load(key)) onu await etməzdən əvvəl, beləcə sonrakı çağıranlar eyni promise-i await edir."
          />
          <Quiz
            filename="predict.js"
            question="Bu həlli təsdiqləyərdinmi? İki session eyni anda eyni email ilə qeydiyyatdan keçir."
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. Hər iki transaction hər hansı INSERT commit olmazdan əvvəl öz SELECT-ini işlədir, adi SELECT isə lock götürmür, ona görə ikisi də 0 row görür və ikisi də insert edir. Transaction hər signup-ı ya hamısı, ya heç biri edir; ikisinin üst-üstə düşməsini dayandırmır. Unique constraint əlavə et."
          />
          <Quiz
            filename="predict.js"
            question="Bu versiya email-i ilk await-dən əvvəl işarələyir. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="İkinci çağırış yoxlamasını birincinin add()-ından sonra işlədir, çünki arada heç nə await etmir, ona görə taken qaytarır. Bu yalnız bir prosesdə işləyir: ikinci server-in öz Set-i var."
          />
        </div>
      </Section>
    </Article>
  )
}
