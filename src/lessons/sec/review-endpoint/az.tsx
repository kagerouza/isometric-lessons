import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Reviewing an AI-written endpoint". Technical terms (endpoint, handler, request, body, query,
 * parameter, owner, row, UNION, catch, rate limit, review…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İnandırıcı endpoint',
    caption:
      'Bu share handler-ini AI yazıb və o işləyir: note-u yüklə, body-ni tətbiq et, saxla, cavab ver. Onu işləyib-işləmədiyini soruşaraq yox, hər input-u (id, body, xətalar) getdiyi yerə qədər izləyərək review et.',
  },
  {
    title: 'Xoşbəxt yol',
    caption:
      'ana öz note 1-ini cara ilə paylaşır. Cavab düzdür və AI-ın yazdığı test keçərdi. Beş request sonra o, ben-in datasını və database parolunu paylamış olacaq.',
  },
  {
    title: '1. id SQL-ə yapışdırılıb',
    caption:
      'Sətir 11 id-ni query mətninə yapışdırır. UNION ben-in note body-sini row-a oxuyur və cavab onu çap edir. Ən pisi birinci: bu, tətbiqin oxuya bildiyi istənilən cədvəli oxuyur.',
  },
  {
    title: '2. Owner-i heç kim yoxlamır',
    caption:
      'user parameter-dir və heç işlənmir. Adi id 2 ilə ana ben-in note-unu özü ilə paylaşır, cavab isə onun body-sini də göstərir.',
  },
  {
    title: '3. Body row-un üstünə spread olunur',
    caption:
      'Sətir 12 body-yə istənilən sütunu, id və owner da daxil, əvəzləməyə imkan verir. ana body-də id: 2, owner: ana ilə öz id 1-ini göndərir və note 2-ni götürür. Cavab normal görünür.',
  },
  {
    title: '4. Xəta çox şey deyir',
    caption:
      'id x query-ni sındırır, catch isə mesajı və DB_URL-i qaytarır: pis id göndərən hər kəsə database istifadəçisi və parolu. Bu, id-nin yapışdırıldığını da təsdiq edir.',
  },
  {
    title: '5. Ölçüyə limit yoxdur',
    caption:
      '5 MB-lıq reader olduğu kimi saxlanır. Heç nə body-ni, field-i və ya kiminsə nə qədər tez-tez çağıra biləcəyini məhdudlaşdırmır: bunlardan ibarət loop diski və ya hesabı doldurur.',
  },
  {
    title: 'Zərər',
    caption:
      'Note 2 indi ana-nındır, note 1-də 5 milyon simvol var, ben-in maaşı və database parolu cavablarda getdi. Hər request adi POST idi.',
  },
  {
    title: '1 və 2-ni bir query-də düzəlt',
    caption:
      'id-ni parameter et və çağırana görə scope et: where id = $1 and owner = $2, $2 session-dakı user-dir, row qayıtmayanda 404 cavab ver. UNION indi sadəcə qəribə id-dir.',
  },
  {
    title: '3, 4 və 5-i düzəlt',
    caption:
      'Body-dən yalnız reader-i götür və onu validate et. Xətaları tam log-a yaz; 500 internal error cavab ver. Ölçüləri məhdudlaşdır və route-u rate-limit et. Düzəldilmiş handler-ə qarşı altı request bunları alır: shared, 400, 404, 400, 400, 413.',
  },
  {
    title: 'Checklist',
    caption:
      'Hər endpoint üçün, AI yazsa da, yazmasa da: hər input hara gedir, bu record-a bunu kim edə bilər, client hansı field-ləri təyin edə bilər, xəta nəyi açır, nə qədər böyük və nə qədər tez-tez.',
  },
]

export const legend = [
  'request, gəldiyi kimi',
  'review olunan handler',
  'düzəldilib / nəzərdə tutulduğu kimi işlənib',
  'deşik, sübut olunub / sızıb',
  'hələ yoxlanmayıb / toxunulmayıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          AI-ın yazdığı kod adətən işləyir, yaxşı oxunur və özü üçün yazdığı testdən keçir. Deşiklər onun heç düşünməli
          olmadığı yerlərdədir: kim çağırır, input başqa nə ola bilər, xəta nə deyir. Ona görə yuxarıdan aşağı oxuyub
          başını tərpətməklə review etmə. <Term>Hər input-u izlə</Term> (URL, body, header-lər, xəta yolu) işləndiyi
          yerə qədər və aşağıdakı beş sualı ver. Hər deşiyi bir request ilə sübut et, sonra onları zərər sırası ilə
          düzəlt.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Hara gedir?">
            SQL-ə, HTML-ə, path-ə, shell-ə, obyekt merge-inə: <LessonLink course="sec" slug="sql-injection">injection</LessonLink>{' '}
            orada baş verir. Value-lar mətnə yox, parameter-lərə gedir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Bu record-a bunu kim edə bilər?">
            session kimin olduğunu deyir; query kimə aid olduğunu deməlidir. Owner-ə görə scope et, body-yə isə merge
            ediləcək record kimi yox, seçiləcək field-lər siyahısı kimi bax (
            <LessonLink course="sec" slug="broken-authorization">pozulmuş avtorizasiya</LessonLink>).
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Nə çıxır və nə qədər girir?">
            xətalar, log-lar və cavablar yalnız çağıranın görə biləcəyini daşıyır. Input-ların ölçü limiti, route-ların
            isə <LessonLink course="sec" slug="rate-limiting">rate limit</LessonLink>-i var.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Request-dən gələn hər value SQL-ə parameter kimi girir. Diff-də query( yanındakı template string-ləri axtar.',
            'id qəbul edən hər query session-dakı user-ə görə scope olunur və heç nə uyğun gəlməyəndə 404 cavab verir.',
            'İcazəli field-ləri body-dən adla kopyala və validate et; body-ni heç vaxt spread və ya Object.assign etmə.',
            'Catch et, detalları server-də log-a yaz, sabit mesajla cavab ver. Cavablarda stack trace, SQL və ya config olmasın.',
            'Body ölçüsünü və field uzunluqlarını məhdudlaşdır, yazan, göndərən və ya secret yoxlayan hər şeyi rate-limit et.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Test keçir">
            AI-ın testi endpoint-i bir dəfə, owner kimi, düzgün input ilə çağırır. Bu, heç nəyi sübut etməyən yeganə
            request-dir. Hər deşik üçün bir test əlavə et: başqasının id-si, artıq field, dırnaq, nəhəng body.
          </Trap>
          <Trap title="Cavab normal görünür">
            Mass assignment request-i note 2-ni götürərkən note 1 haqqında şən mesaj qaytardı. Yalnız cavabı yox,
            database-i yoxla.
          </Trap>
          <Trap title="Səhv sıra ilə düzəltmək">
            Əvvəlcə xəta mesajını gizlətmək SQL injection-u görməyi çətinləşdirir, amma onu bağlamır. Əvvəl başqalarının
            datasını oxuyan və ya dəyişəni, sonra sızdıranı, sonra tükədəni düzəlt.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə PostgreSQL 18-də təzə database-də işləyir. share() router-in çağıracağı handler-dir; hər cavab 50
            simvola qədər kəsilir. Addım 10-da təsvir olunan düzəldilmiş handler eyni altı request-ə qarşı işlədilib;
            nəticələri həmin caption-da verilib.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="AI-ın ikinci cəhdini approve edərdinmi? İndi SELECT owner-ə görə scope olunub."
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. SELECT note 1-in ana-nın olduğunu yoxlayır, amma body hələ də row-un üstünə spread olunur, ona görə onun id: 2-si UPDATE-i ben-in note-una göndərir. Yoxlama və yazma fərqli id-lər işlədir. Body-dən reader-i seç və UPDATE-in özünü id və owner ilə scope et."
          />
          <Quiz
            filename="predict.js"
            question="Server 1 MB-dan böyük body-ləri content-length header-inə görə rədd edir. İki 5 MB-lıq upload. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Stream olunan body-nin content-length-i yoxdur, ona görə Number(undefined) NaN-dır, NaN > 1e6 false-dur və bütün 5 MB oxunur. Header nə deyirsə desin, byte-ları gəldikcə say və limitdə dayan (və ya limitli body parser işlət)."
          />
          <Quiz
            filename="predict.js"
            question="Handler stack trace-ləri gizli saxlamaq üçün yalnız e.message ilə cavab verir. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Node-un fetch-i içində credential olan URL-ləri rədd edir və xəta mesajı bütün URL-i, parol da daxil, sitat gətirir. Kitabxanaların mesajlarında hər şey ola bilər: sabit mətnlə cavab ver və detalları server-də log-a yaz. Credential-ları URL-lərdən də kənarda saxla."
          />
        </div>
      </Section>
    </Article>
  )
}
