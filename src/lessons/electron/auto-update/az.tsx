import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Auto-update". Technical terms (updater, feed, state machine, download, install, sha512, hash,
 * signature, version, semver, guard, idle, checking, downloading, downloaded…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Feed və fayl',
    caption:
      'Update server-i kiçik feed (latest.json) dərc edir: yeni versiya və installer-in sha512 hash-i. Bir də installer-in özünü.',
  },
  {
    title: 'checking',
    caption:
      'Updater feed-i istəyir. O, eyni anda bir state saxlayır: idle, checking, downloading, downloaded. Qalan hər şey bundan irəli gəlir.',
  },
  {
    title: 'Daha yenidir, yüklə',
    caption:
      'Feed 1.5.0 deyir, tətbiq isə 1.4.0-dır, ona görə updater yükləməyə başlayır. Bu müddətdə tətbiq köhnə versiyanı işlətməyə davam edir.',
  },
  {
    title: 'Bağlantı kəsilir',
    caption:
      'Server ilk yükləməni 65 536 byte-dan 30 000-də kəsir, qatarda noutbukun qapağını bağlamaq kimi. Fetch uğursuz olur.',
  },
  {
    title: 'Yenidən idle',
    caption:
      'Uğursuz yükləmə quraşdırmaq üçün heç nə qoymur. State idle-a qayıdır və tətbiq heç nə olmamış kimi hələ də 1.4.0 işlədir.',
  },
  {
    title: 'Sonra yenidən cəhd et',
    caption:
      'Növbəti yoxlama, bir saat sonra və ya növbəti açılışda, eyni versiyanı tapır və onu yenidən, bu dəfə tam yükləyir.',
  },
  {
    title: 'Hash-i yoxla',
    caption:
      'Updater faylın hash-ini hesablayıb feed-dəki sha512 ilə müqayisə edir. Kəsilmiş, xarab və ya dəyişdirilmiş fayl burada uğursuz olur və heç vaxt quraşdırılmır.',
  },
  {
    title: 'downloaded',
    caption:
      'Yoxlanmış installer gözləyir. Tətbiqlərin çoxu istifadəçini restart etmir: növbəti çıxışda quraşdırır və ya restart düyməsi təklif edir.',
  },
  {
    title: 'Çıxışda quraşdır',
    caption:
      'Yalnız downloaded state quraşdırır. İstifadəçi yükləmənin ortasında çıxsa, state hələ downloading-dir və heç nə quraşdırılmır.',
  },
]

export const legend = ['updater-in indiki state-i', 'dərc olunub / işləyir', 'yoxlanıb, quraşdırmağa hazır', 'uğursuz', 'boş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Updater kiçik <Term>state machine</Term>-dir: idle → checking → downloading → downloaded → çıxışda
          quraşdırılır, hər uğursuzluq isə idle-a qaytarır. O, həm də tətbiqindəki ən güclü koddur: nə quraşdırırsa,
          növbəti açılışda istifadəçinin bütün hüquqları ilə işləyir. Ona görə onun iki işi var: heç vaxt ilişib qalmamaq
          və eyni işi iki dəfə görməmək, bir də heç vaxt sənin dərc etmədiyin faylı quraşdırmamaq.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Feed">
            versiyanı, faylı və onun sha512-ni göstərən kiçik fayl (electron-updater üçün <Code>latest.yml</Code>,
            Squirrel üçün JSON). Sənin idarə etdiyin server-dən HTTPS ilə serve olunur.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Eyni anda bir state">
            yükləmə gedərkən ikinci yoxlama heç nə etməməlidir. State üzərində guard iki yükləmənin və iki quraşdırmanın
            yarışmasının qarşısını alır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Quraşdırmadan əvvəl yoxla">
            faylın sha512-ni feed ilə müqayisə et, Windows və macOS-da isə code signature-u da yoxla. Ölçü yoxlaması heç
            nəyi sübut etmir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Uğursuz olanda idle-a qayıt">
            kəsilmiş yükləmə, pis hash və ya olmayan feed işləyən versiyaya toxunmur və sonra yenidən cəhd edir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Yükləməni və quraşdırmanı özün yazmaq əvəzinə dəstəklənən updater işlət (electron-updater, update.electronjs.org, Squirrel).',
            'Feed və faylları yalnız HTTPS ilə serve et və build-lərini imzala: macOS imzasız update-ləri rədd edir, Windows isə xəbərdarlıq edir.',
            'Yalnız sha512-si (və imzası) dərc etdiyinə uyğun gələn faylı quraşdır.',
            'Checker-i guard ilə qoru ki, timer və menyu klik-i iki yükləmə başlatmasın.',
            'Versiyaları heç vaxt string kimi yox, semver kitabxanası ilə müqayisə et.',
            'Çıxışda və ya açıq “İndi restart et” ilə quraşdır və yadda saxla ki, rollback daha yüksək versiya dərc etmək deməkdir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Hədəf feed-dir">
            Feed-i dəyişə bilən hər kəs hər istifadəçinin nə quraşdıracağını həll edir. Server-i və publish addımını
            signing key qədər diqqətlə qoru. Shipping kursundakı{' '}
            <LessonLink course="ship" slug="rollback">
              Rollback
            </LessonLink>{' '}
            dərsi ilə müqayisə et: desktop tətbiqi təkcə server-dən rollback oluna bilmir.
          </Trap>
          <Trap title="İstifadəçilər köhnə versiyalarda qalır">
            Bəzi istifadəçilər tətbiqdən heç çıxmır, bəziləri update-ləri bloklayır, bəziləri həftələrlə offline olur.
            Tətbiqinin danışdığı server aylar əvvəl göndərdiyin versiyalarla işləməyə davam etməlidir.
          </Trap>
          <Trap title="Yeni versiyanın yazdığı data">
            Update-dən sonra userData-da yeni versiyanın yazdığı data olur. Nə vaxtsa köhnə build-i yenidən göndərsən, o
            həmin data-nı oxumalıdır:{' '}
            <LessonLink course="electron" slug="where-data-lives">
              Data harada yaşayır
            </LessonLink>{' '}
            dərsinə bax.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə updater-i modelləşdirən real Electron 39 tətbiqidir: update server-i 127.0.0.1-də lokal http
            server-dir, installer 64 KB byte-dır, ilk yükləmə isə qəsdən kəsilir. İnternetdən heç nə yüklənmir və heç nə
            quraşdırılmır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? O, yükləməni ölçüsünün feed-ə uyğun gəldiyini yoxlamaqla təsdiqləyir. Eyni uzunluqda dəyişdirilmiş fayl haqqında iki yoxlama nə deyir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Byte-ları dəyişə bilən hər kəs uzunluğu saxlaya bilər. Faylı dərc etdiyinə yalnız hash (və code signature) bağlayır. sha512 yoxlamasından keçməyən heç nəyi quraşdırma."
          />
          <Quiz
            filename="predict.js"
            question="Saatlıq yoxlama və menyu klik-i eyni anda başlayır. Guard olmadan və guard ilə neçə yükləmə baş verir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Guard olmadan hər iki çağırış yükləyir. Guard ilə birinci çağırış await etməzdən əvvəl state-i downloading edir, ona görə ikinci onun idle olmadığını görüb qayıdır. Yoxlama və state dəyişikliyi eyni sinxron addımda olmalıdır."
          />
          <Quiz
            filename="predict.js"
            question="Tətbiq 1.9.0 işlədir, feed isə 1.10.0 deyir. String kimi və number kimi müqayisə edəndə daha yenidirmi?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="String kimi '1.10.0' kiçikdir, çünki üçüncü simvolda '1' '9'-dan əvvəl gəlir, ona görə tətbiq heç vaxt 1.9-dan o yana update olunmazdı. Hər hissəni number kimi müqayisə et və ya semver paketini işlət."
          />
        </div>
      </Section>
    </Article>
  )
}
