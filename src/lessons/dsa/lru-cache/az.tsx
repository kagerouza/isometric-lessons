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
 * Azerbaijani copy for "LRU cache". Technical terms (LRU cache, Map, key, hit, miss, eviction, cap, O(1)…) stay in
 * English.
 */

export const steps: StepCopy = [
  {
    title: 'Üç yerlik Map',
    caption:
      'LRU cache ən son istifadə olunan entry-ləri saxlayır və ən çox vaxtdır toxunulmayanı atır. Burada bütün uçot bir Map-dir: o, insert sırası ilə iterate edir, ona görə ilk key ən köhnəsidir.',
  },
  {
    title: 'put a, b, c: Map sıra ilə dolur',
    caption:
      'Hər put key-i silir (burada heç nə etmir) və set edir, bu da onu sona əlavə edir. Üç put-dan sonra sıra a b c-dir: a ən az bu yaxınlarda istifadə olunan, c isə ən təzəsidir.',
  },
  {
    title: 'get a: onu çıxar…',
    caption:
      'get("a") hit-dir. Map key-i yerindən tərpədə bilmir, ona görə get onu silir. İndi b və c ilk iki key-dir. Silmək O(1)-dir: V8 digərlərini sürüşdürmür, entry-ni silinmiş kimi işarələyir.',
  },
  {
    title: '…və yenidən set et: ən təzə',
    caption:
      'Map-də olmayan key-i set etmək onu sona əlavə edir. a iki O(1) çağırışla ən köhnədən ən təzəyə keçir, b isə ən köhnə olur. Bu delete + set cütü LRU-nun bütün "öndə saxla" hissəsidir.',
  },
  {
    title: 'put d: bir key artıq',
    caption:
      'd sona əlavə olunur və size 4 olur, cap 3-dən çox. Hansı key gedir? Map-in verdiyi birinci key: cache.keys().next().value b-dir, ən çox vaxtdır heç kimin toxunmadığı key.',
  },
  {
    title: 'b-ni evict et',
    caption:
      'cache.delete("b") onu atır və size yenə 3 olur. Nə tarama, nə sıralama, nə timestamp: Map-in onsuz da saxladığı sıra istifadə sırasıdır, ona görə ən köhnəni tapmaq bir addımdır.',
  },
  {
    title: 'get b: miss',
    caption:
      'b artıq yoxdur, ona görə has("b") false-dur və get miss bildirir. Çağıran indi b-ni yavaş mənbədən gətirib yenidən put edəcək, bu da növbəti ən köhnəni, c-ni evict edəcək.',
  },
  {
    title: 'Array versiyası: key-i tap',
    caption:
      'Map sırası olmasa, key-ləri array-də, ən köhnəsi birinci olmaqla saxlayardın. 1000 key-lik cache-də 0 key-inə toxunmaq onu tapmaqla başlayır: burada index 0-da, bir slot-dan sonra.',
  },
  {
    title: '…sonra ondan sonrakı hər şeyi sürüşdür',
    caption:
      '0-ı sona keçirmək üçün ondan sonrakı 999 key-in hamısı bir slot sola sürüşür. Sona yaxın key əks haldır: uzun axtarış, qısa sürüşmə. Hər halda cəm 1000 slot-dur, hər dəfə.',
  },
  {
    title: 'Hər hit üçün O(1) və O(n)',
    caption:
      'Cache hər request-də hit olunur, ona görə vacib olan hər hit-in qiymətidir. Map: has, get, delete, set, hamısı O(1). Array: hər toxunuşda n slot, n isə cache-in ölçüsüdür.',
  },
]

export const legend = [
  'fokusdakı key',
  'cache-dəki key, ən köhnəsi slot 0-da',
  'hit',
  'növbəti evict olunan / sürüşən slot-lar',
  'evict olunub',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>LRU cache</Term> (least recently used) ən çoxu <Code>cap</Code> qədər entry saxlayır. Hər hit entry-ni
          ən təzə edir; yeni entry yerləşməyəndə ən köhnəsi gedir. Sürətli olmaq üçün ona iki şey lazımdır: key-i
          O(1)-də tapmaq və entry-ləri istifadə sırası ilə saxlayıb O(1)-də yerini dəyişmək. JavaScript-in{' '}
          <Code>Map</Code>-i hər ikisini edir, çünki insert sırası ilə iterate edir (bax:{' '}
          <LessonLink course="dsa" slug="hash-maps">
            Hash map-lər
          </LessonLink>
          ).
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Hit">
            <Code>delete</Code>, sonra <Code>set</Code>: key yerini tərk edir və sona əlavə olunur, indi ən təzədir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Eviction">
            Map-in verdiyi birinci key ən köhnədir: <Code>cache.keys().next().value</Code>. Onu sil.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Sıranın özü uçotdur">
            timestamp yoxdur, sıralama yoxdur. delete + set ilə təzə saxlanan insert sırası istifadə sırasının özüdür.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'get və put O(1)-dir: has, get, delete və set hər biri orta hesabla O(1)-dir.',
            'Artıq olan key-i set etmək onun köhnə yerini saxlayır. Əvvəlcə onu sil, yoxsa cache onun istifadə olunduğunu unudur.',
            'İstifadə sırası ilə saxlanan array hər hit-də O(n) tutur: key-i tapmaq və ondan sonrakı hər şeyi sürüşdürmək cəmi n slot edir.',
            'Dərslikdəki LRU hash map və doubly linked list-dir; Map artıq bu cütdür, ona görə JavaScript-də onu pulsuz alırsan.',
            'Cap-siz cache kimi işlədilən Map ancaq böyüyür. Eviction olmasa, bu, gözəl adlı memory leak-dir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Tək set təzələmir">
            Mövcud key üçün <Code>{"cache.set('a', 10)"}</Code> yalnız dəyəri dəyişir. a olduğu yerdə qalır və növbəti
            eviction indicə yazdığın key-i ata bilər. 2-ci quiz bunu göstərir.
          </Trap>
          <Trap title="Silinmiş entry-lər bir müddət yer tutur">
            V8 Map entry-sini silinmiş kimi işarələyərək silir; cədvəl yenidən qurulanda sıxlaşdırılır. Çox dəyişən
            cache yenə amortised O(1)-də işləyir, bu,{' '}
            <LessonLink course="dsa" slug="hash-maps">
              Hash map-lər
            </LessonLink>{' '}
            dərsindəki resize ilə eyni arqumentdir.
          </Trap>
          <Trap title="Array versiyası test-lərdə yaxşı görünür">
            3 key ilə <Code>indexOf</Code> + <Code>splice</Code> + <Code>push</Code> 3 slot-a toxunur. 100 000 key-lik
            cache-də isə hər hit 100 000 slot-a toxunur. Bu,{' '}
            <LessonLink course="dsa" slug="arrays-memory">
              Yaddaşda array-lər
            </LessonLink>{' '}
            dərsindəki sürüşmə qiymətidir, ən isti yolda ödənilir.
          </Trap>
          <Trap title="Obyekt key-lər reference ilə müqayisə olunur">
            <Code>{'{ id: 1 }'}</Code> ilə key-lənmiş Map yeni <Code>{'{ id: 1 }'}</Code> üçün heç vaxt hit vermir.
            Cache-i URL və ya id kimi string ilə key-lə.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Cap 2-dir. Son sətir nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="put x, put y-dən sonra sıra x y-dir. get('x') x-i sona keçirir: y x. put('z') onu y x z edir, üç key, ona görə ən köhnəsi, y, evict olunur. get('y') miss-dir, qalan key-lər isə x z-dir."
          />
          <Quiz
            question="put set-dən əvvəl silməyi unudur. Hansı key-lər qalır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="put('a', 10) a-nı yerində yeniləyir, ona görə sıra a b olaraq qalır. put('c') onu a b c edir və birinci key-i evict edir: a-nı, ən son yazılanı. Əvvəlcə delete olsaydı, sıra b a c olardı və b gedərdi."
          />
          <Quiz
            question="5 key-lik array-də hər toxunuş neçə slot tutur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="a-ya toxunmaq 1 slot tarayır və 4-ü sürüşdürür. Index 1-dəki c-yə toxunmaq 2-ni tarayır və 3-ü sürüşdürür. Artıq sonda olan c-yə yenə toxunmaq 5-i tarayır və heç nəyi sürüşdürmür. Həmişə 5: array key harada olursa olsun, hər hit-də n slot ödəyir."
          />
        </div>
      </Section>
    </Article>
  )
}
