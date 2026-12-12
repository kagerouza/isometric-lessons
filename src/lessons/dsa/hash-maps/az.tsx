import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Hash maps". Technical terms (hash map, hash function, bucket, key, entry, collision,
 * load factor, resize, rehash, Map, Set, O(1)…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Dörd boş bucket',
    caption:
      'Hash map bucket-lərdən ibarət array-dir. Hər bucket [key, value] entry-lərinin qısa list-idir. Bu map dörd bucket ilə başlayır və hələ heç birində heç nə yoxdur.',
  },
  {
    title: 'Key-i ədədə çevir',
    caption:
      'set("cat") əvvəlcə string-i ədədə çevirir. Eyni key həmişə eyni ədədi verir: 98262. Hash function-ın bütün işi budur.',
  },
  {
    title: 'Modulo bucket-i seçir',
    caption:
      '98262 % 4 = 2. Qalıq həmişə 0-dan 3-ə qədərdir, ona görə istənilən ədəd real bucket-ə düşür. Axtarış yoxdur: index hesablanır.',
  },
  {
    title: 'cat 2-ci bucket-ə düşür',
    caption: 'Entry 2-ci bucket-ə push olunur. Bir hash, bir modulo, bir push: qiymət map-də neçə key olmasından asılı deyil.',
  },
  {
    title: 'dog 0-cı bucket-ə düşür',
    caption: 'hash("dog") 99644-dür, 99644 % 4 isə 0. Başqa key, adətən başqa bucket.',
  },
  {
    title: 'bee cat ilə toqquşur',
    caption:
      '97410 % 4 də 2-dir. İki key, bir bucket: collision. Heç nə sınmır. bee cat-in üstünə push olunur və 2-ci bucket indi iki entry-lik list-dir.',
  },
  {
    title: 'get eyni bucket-ə hash edir',
    caption:
      'get("bee") hash-i və modulo-nu təkrarlayır, ona görə başqa heç yerə baxmadan 2-ci bucket-ə düşür. Sonra key-ləri bir-bir müqayisə etməli olur.',
  },
  {
    title: 'Birinci yoxlama: cat, tutmadı',
    caption: '2-ci bucket-də birinci entry cat-dir. "cat" === "bee" false-dur, ona görə get növbəti entry-yə keçir.',
  },
  {
    title: 'İkinci yoxlama: bee, tapıldı',
    caption:
      'Bir yox, iki yoxlama. Collision-ın qiyməti budur. Bütün key-lər bir bucket-ə düşsəydi, get onların hamısı ilə müqayisə edərdi: O(n).',
  },
  {
    title: 'ant load-u 0.75-dən yuxarı qaldırır',
    caption:
      'ant 3-cü bucket-ə düşür. İndi 4 entry 4 bucket-i paylaşır: load factor 1.00-dır, 0.75 limitindən yuxarı. Bucket başına çox entry uzun list deməkdir, ona görə map böyüyür.',
  },
  {
    title: 'grow() array-i ikiqat edir',
    caption:
      'grow() bütün entry-ləri çıxarır və 8 boş bucket qurur. Köhnə bucket nömrələri artıq yararsızdır: onlar 4-ə bölmənin qalıqları idi.',
  },
  {
    title: 'Rehash: dog 4-ə keçir',
    caption: 'Hər entry yenidən set()-dən keçir. Hash 99644 olaraq qalır, amma 99644 % 8 artıq 0 yox, 4-dür.',
  },
  {
    title: 'cat 6-ya keçir',
    caption: '98262 % 8 = 6. cat bee-ni arxada qoyur: 2-ci bucket-dəki collision 4-ə bölmədən gəlirdi.',
  },
  {
    title: 'bee 2-də qalır, ant 7-yə keçir',
    caption:
      'bee 2-ci bucket-də qalır, ant isə 7-yə keçir. İndi hər bucket-də ən çoxu bir entry var. Rehash bütün n entry-yə toxundu, resize-ın O(n) olmasının səbəbi budur.',
  },
  {
    title: 'get bee: bir yoxlama',
    caption: 'Eyni key, eyni hash, yeni modulo: 2-ci bucket-də indi yalnız bee var və get onu ilk müqayisədə tapır.',
  },
  {
    title: 'Niyə orta hesabla O(1)-dir',
    caption:
      'İkiqat artırmaq load factor-u aşağı saxlayır, ona görə bucket-lər qısa qalır. Resize O(n)-dir, amma n insert-dən sonra baş verir, ona görə hər insert orta hesabla O(1) ödəyir. Map və Set də belə işləyir.',
  },
]

export const legend = ['set və ya get olunan key', 'bucket / saxlanan entry', 'tapıldı', 'collision / resize']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Hash map</Term> key-i heç vaxt axtarmır. O, key-in harada olmalı olduğunu <em>hesablayır</em>:{' '}
          <Term>hash function</Term> key-i ədədə çevirir, <Code>hash % buckets.length</Code> isə həmin ədədi array
          index-inə çevirir. Key-i oxumaq eyni hesabı təkrarlayır və eyni bucket-ə düşür. Qalan yeganə axtarış həmin
          bir bucket-in içindədir, map isə bucket-lər dolmamış böyüyərək onları qısa saxlayır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Hash">
            eyni key girir, hər dəfə eyni ədəd çıxır. Yaxşı hash oxşar key-ləri (<Code>cat</Code>, <Code>bat</Code>)
            bir-birindən uzağa səpələyir. Unikal olmalı deyil.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Collision">
            hash-ləri eyni index verən iki key. Onlar bucket-i qısa list kimi paylaşır, axtarış isə key-ləri{' '}
            <Code>===</Code> ilə bir-bir müqayisə edir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Load factor">
            entry-lərin sayı bölünsün bucket-lərin sayına. Limiti (burada 0.75) keçəndə map bucket-ləri ikiqat edir və
            hər entry-ni rehash edir, çünki hər index köhnə uzunluğa bölmənin qalığı idi.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'get, set, has və delete orta hesabla O(1)-dir: bir hash, bir index, qısa bucket.',
            'Ən pis hal O(n)-dir: bütün key-lər toqquşsa, bir bucket hər şeyi saxlayır və list-ə çevrilir.',
            'Resize O(n)-dir, amma ikiqat artırma onu elə nadir edir ki, hər insert yenə orta hesabla O(1) olur (amortised).',
            'Map və Set key-ləri SameValueZero ilə müqayisə edir: NaN NaN-a bərabərdir, obyektlər isə yalnız reference ilə uyğun gəlir.',
            'V8 Map entry-lərini ayrıca cədvəldə insert sırası ilə saxlayır, bucket-lər isə ona işarə edir. Iteration-ın hash sırası ilə yox, insert sırası ilə getməsinin səbəbi budur.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Adi obyektlər key-ləri string-ə çevirir">
            <Code>{'obj[{ id: 1 }]'}</Code> key-i <Code>"[object Object]"</Code> kimi saxlayır, ona görə hər obyekt
            key-i digər hər biri ilə toqquşur. Key-lər string deyilsə, <Code>Map</Code> istifadə et.
          </Trap>
          <Trap title="Eyni görünən obyekt başqa key-dir">
            <Code>{'map.get({ id: 1 })'}</Code> yeni obyekt yaradır, yeni obyekt isə heç vaxt saxladığın obyekt deyil.
            Orijinal reference-ı saxla və ya map-i id kimi string ilə key-lə.
          </Trap>
          <Trap title="Bu nümunə sadələşdirilib">
            O, artıq mövcud olan key-i heç vaxt üzərinə yazmır, hash-i isə limitsiz böyüyür. Real hash 32 bit
            daxilində qalır; V8 string-in hash-ini bir dəfə hesablayır və string-in özündə cache edir.
          </Trap>
          <Trap title="Milyonda bir yavaş insert">
            Amortised O(1) o deməkdir ki, insert-lərin çoxu ucuzdur, resize-ı işə salan isə yox. Gecikmə büdcəsi
            dardırsa, map-i əvvəlcədən qur və ya onun pis anda resize həddini keçməsinin qarşısını al.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="İki sətir nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Map NaN-ı NaN-a bərabər sayır, ona görə birinci get 'a'-nı tapır. { id: 1 } yeni obyektdir, saxlanan key deyil, ona görə get undefined qaytarır. Adi obyekt hər iki obyekt key-ini eyni string-ə, '[object Object]'-ə çevirir, ona görə o[{ id: 2 }] 'c'-ni tapır."
          />
          <Quiz
            question="Hash key-in uzunluğudur. Hər axtarış neçə yoxlama aparır və neçə bucket istifadə olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Hər üçhərfli söz 3-ə, hər dördhərfli söz 4-ə hash olunur, ona görə red, tan və sky 3-cü bucket-i, jade və mint isə 4-cü bucket-i paylaşır. sky öz bucket-ində üçüncüdür, mint ikinci. Səkkiz bucket, ikisi istifadədə: pis hash map-i bir neçə list-ə çevirir."
          />
          <Quiz
            question="Key-lər hansı sıra ilə çıxır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Map insert sırası ilə iterate edir. a-nı silib yenidən set etmək onu sona əlavə edir. b-ni yenidən set etmək yalnız dəyərini dəyişir, ona görə b öz ilkin yerini saxlayır."
          />
        </div>
      </Section>
    </Article>
  )
}
