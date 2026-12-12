import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "N+1 queries". Technical terms (query, round trip, join, batch, loop, ORM, pool, connection,
 * row…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Post-lar və onların müəllifləri',
    caption:
      "Dörd müəllif, iyirmi post. Səhifəyə hər post müəllifinin adı ilə lazımdır. q() göndərilən hər query-ni sayır, bu da server-ə gedib-qayıdan bir round trip-dir.",
  },
  {
    title: 'Əvvəlcə siyahı',
    caption:
      'Bir query bütün 20 post-u gətirir. İndiyə qədər bir round trip. Hər post-da yalnız author_id var; adlar başqa cədvəldədir.',
  },
  {
    title: 'Sonra hər post üçün bir query',
    caption:
      'Loop hər post-un müəllifi üçün query-ni await edir: bir-birinin ardınca daha 20 round trip. Bu N+1-dir: siyahı üçün bir query, üstəlik içindəki N row üçün N.',
  },
  {
    title: 'Data ilə böyüyür',
    caption:
      'Cəmi 4 fərqli müəllif, amma 20 axtarış: eyni müəllif təkrar-təkrar gətirilir. 1000 post-luq səhifə 1001 query göndərərdi. Hər biri tam şəbəkə round trip-ini gözləyir.',
  },
  {
    title: 'Join: bir round trip',
    caption:
      'Join bazadan post-ları müəlliflərlə özü uyğunlaşdırmağı və hazır row-ları geri göndərməyi istəyir. Eyni 20 post, eyni birinci müəllif, bir round trip.',
  },
  {
    title: 'Batch: əvvəlcə siyahı',
    caption:
      'Join əlverişsiz olanda (başqa service, ORM relation-ı, cache), siyahını əvvəlki kimi əvvəlcə gətir.',
  },
  {
    title: 'Sonra bütün müəllifləri birdən',
    caption:
      'Müəllif id-lərini topla və bir array kimi göndər: where id = any($1). Post-ların sayından asılı olmayaraq bir query 4 müəllifin hamısını qaytarır.',
  },
  {
    title: 'Onları yaddaşda birləşdir',
    caption:
      'id-dən ada Map iki siyahını JavaScript-də birləşdirir. İki round trip, və bu rəqəm 20 post üçün də, 20 000 üçün də ikidə qalır.',
  },
  {
    title: 'Row-ları yox, query-ləri say',
    caption:
      'Üçü də eyni datanı qaytarır. Data yükləyən kodu review edəndə loop içindəki query-ni axtar, o cümlədən relation-a toxunanda ORM-in işlətdiyi gizli query-ni.',
  },
]

export const legend = [
  'bu addımdakı round trip',
  'cədvəllər, tətbiqdəki data',
  'az round trip / hazır row-lar',
  'hər row üçün bir round trip',
  'şəbəkə',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Hər query bir <Term>round trip</Term>-dir: tətbiq onu göndərir, server parse edir, plan qurur və işlədir,
          row-lar geri qayıdır. Real şəbəkədə bu, hər hansı iş görülməzdən əvvəl təxminən bir millisaniyə aparır, loop
          içindəki <Code>await</Code> isə bunu hər row üçün ödəyir. <Term>N+1</Term> pattern-i siyahı üçün bir query,
          üstəlik içindəki hər element üçün bir query-dir. Development-də on row ilə zərərsiz görünür, production-da isə
          min query-yə çevrilir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="N+1">
            query nəticələri üzərindəki loop içində query, o cümlədən kod <Code>post.author</Code> kimi relation-ı
            oxuyanda ORM-in işlətdiyi gizli query. Round trip-lər row-ların sayı ilə böyüyür.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Join">
            row-ları baza uyğunlaşdırsın və hazır nəticələri qaytarsın: bir round trip, planner isə ən yaxşı join metodunu
            seçə bilir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="= any($1) ilə batch">
            siyahını gətir, sonra id-lər array-i ilə bütün əlaqəli row-ları bir query-də gətir və Map ilə birləşdir.
            Siyahı nə qədər uzun olsa da, iki round trip. DataLoader və ORM-lərin "include" və ya "preload" seçimləri
            məhz bunu edir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Row-ları yox, hər request üzrə query-ləri say: bu rəqəm data ilə böyüməməlidir.',
            'Query nəticələri üzərindəki loop içində query N+1-dir, onu sən yazmısan ya ORM.',
            'Data eyni bazadadırsa join üstün tut; deyilsə və ya ORM join-i çətinləşdirirsə, = any($1) ilə batch et.',
            'Promise.all round trip-ləri aradan qaldırmır: eyni query-ləri göndərir, sadəcə eyni anda, və daha çox connection götürür.',
            'ORDER BY olmadan row-ların sırasına zəmanət yoxdur. Row-ları mövqeyə görə uyğunlaşdıran kod qırılacaq.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Lazy loading loop-u gizlədir">
            ORM-də <Code>post.author</Code> property kimi görünüb yenə də query işlədə bilər. Development-də query
            logging-i aç və hər request üzrə sayı izlə.
          </Trap>
          <Trap title="Join row-ları çoxalda bilər">
            Post-u onun 50 comment-i ilə join etmək post-u 50 dəfə qaytarır. One-to-many data üçün iki batch query çox
            vaxt bir geniş join-dən az data göndərir.
          </Trap>
          <Trap title="Nəhəng IN siyahıları">
            Bir array parametri ilə <Code>= any($1)</Code> minlərlə id üçün yaxşıdır. String birləşdirməsi ilə{' '}
            <Code>in (1, 2, 3, …)</Code> qurmaq isə yox: hər dəfə yeni statement-dir və injection riskidir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə <Code>db.query</Code> çağırışlarını sayır, ona görə rəqəmlər hər işlədəndə eynidir. Localhost-da round
            trip çox kiçikdir; şəbəkə üzərində isə adətən ən böyük xərcdir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiqləyərdinmi? Neçə round trip edir və neçə connection götürür?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Promise.all yenə 21 query göndərir; sadəcə hamısını birdən göndərir. Bunun üçün pool bir request üçün 10 connection-unun hamısını açır, digər request-lər isə gözləyir. Təsdiqləmə: = any($1) ilə bir batch query və ya join eyni işi bir connection-da bir-iki round trip-də görür."
          />
          <Quiz
            filename="predict.js"
            question="= any($1)-ə təkrarlarla və mövcud olmayan biri ilə altı id gedir. Nə qayıdır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="= any($1) axtarışlar siyahısı yox, hər row üzərində şərtdir: hər hansı id-yə uyğun gələn hər author row-u bir dəfə qaytarılır. Təkrar id-lər heç nəyə başa gəlmir, 9 isə heç nəyə uyğun gəlmir. Hər id üçün bir nəticə gözləyən kod onları id-yə görə geri uyğunlaşdırmalıdır."
          />
          <Quiz
            filename="predict.sql"
            question="Post 3 mövcud olmayan müəllifə işarə edir. Join və left join nə qaytarır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Inner join yalnız uyğunluğu olan row-ları qaytarır, ona görə post 3 xətasız yoxa çıxır. Left join hər post-u saxlayır və olmayan müəllifin sütunlarını NULL ilə doldurur. N+1 kodunu join ilə əvəz edəndə hansının əvvəlki davranışı saxladığını yoxla."
          />
        </div>
      </Section>
    </Article>
  )
}
