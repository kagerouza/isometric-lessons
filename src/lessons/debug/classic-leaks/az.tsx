import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "The classic leaks". Technical terms (leak, listener, timer, closure, cache, GC, WeakRef,
 * emitter, callback, Map, task…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İzləniləcək page',
    caption:
      'check() böyük page obyekti və onu saxlamadan izləyən WeakRef yaradır. Page-i use-a ötürür, sonra öz reference-ini buraxır.',
  },
  {
    title: 'Heç kim saxlamır: freed',
    caption:
      'Birinci use page-i yalnız oxuyur və heç nə saxlamır. Bir task-dan sonra gc() işləyir, WeakRef boş qayıdır və check() freed çap edir. Sağlam hal budur.',
  },
  {
    title: 'Listener page-i closure ilə tutur',
    caption:
      'Arrow function p-ni istifadə edir, ona görə page-i yaşadır. bus.on funksiyanı emitter-in listener siyahısında saxlayır, bus isə bütün tətbiq boyu yaşayır.',
  },
  {
    title: 'Listener: kept',
    caption:
      'check() öz reference-ini buraxdı, amma bus → listener → page zənciri hələ də root-dan page-ə çatır. bus.off olmadan hər mount daha birini əlavə edir.',
  },
  {
    title: 'Interval heç vaxt buraxmır',
    caption:
      'Node hər aktiv timer-i və onun callback-ini təmizlənənə qədər saxlayır. unref() yalnız process-in çıxmasına imkan verir; page timer siyahısı vasitəsilə çatıla bilən qalır.',
  },
  {
    title: 'Saxlanmış closure bütün p-ni tutur',
    caption:
      'Callback-ə bir rəqəm lazımdır, rows.length, amma o bütün page üzərində closure yaradır. Uzunömürlü array-ə əlavə olunanda, bu cavab üçün 100 000 sətir saxlayır.',
  },
  {
    title: 'Limitsiz cache',
    caption:
      'Hər page Map-ə yeni açarla düşür və heç nə onu silmir. Ölçü limiti və ya müddəti olmayan cache yaxşı adı olan leak-dir.',
  },
  {
    title: 'Saylar ucuz sübutdur',
    caption:
      'listenerCount və cache.size log edə və ya export edə biləcəyin rəqəmlərdir. Trafiklə artıb heç vaxt azalmırsa, leak-i hələ snapshot çəkməmiş tapmısan.',
  },
  {
    title: 'Dörd holder, bir forma',
    caption:
      'Buradakı hər leak qısaömürlü obyektə işarə edən uzunömürlü obyektdir (emitter, timer siyahısı, array, Map). Holder-i tap və iş bitəndə işarəni sil.',
  },
]

export const legend = ['yeni yaradılıb / diqqətdə', 'uzunömürlü holder', 'kept: leak', 'GC tərəfindən azad olunub', 'bir check() çağırışı']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Hər leak-in eyni forması var: bütün tətbiq boyu yaşayan nəsə bir request, bir page və ya bir component qədər
          yaşamalı olan şeyə işarə edir. Garbage collector işini görür; sadəcə hələ çatıla bilən şeyi azad edə bilmir.
          Ona görə review-da sual həmişə eynidir: <Term>bunu kim saxlayır və kim buraxır?</Term>
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Listener-lər">
            <Code>emitter.on</Code>, <Code>addEventListener</Code>, store subscription-ları. Emitter funksiyanı saxlayır,
            funksiya isə closure ilə tutduğu hər şeyi. Eyni funksiya ilə <Code>off</Code>, ya <Code>once</Code>, ya da{' '}
            <Code>AbortSignal</Code> lazımdır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Timer-lər">
            <Code>setInterval</Code> callback-ini <Code>clearInterval</Code>-a qədər saxlayır. <Code>setTimeout</Code>{' '}
            işə düşəndən sonra buraxır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Harasa saxlanmış closure-lar">
            queue-dakı callback, retry siyahısı, log buffer. O, istifadə etdiyi hər dəyişəni, bütöv obyektlər daxil,
            saxlayır, hətta bir field lazım olanda belə.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Cache-lər">
            yalnız böyüyən Map. Ona ölçü limiti və ya müddət ver, ya da WeakMap ilə obyekt üzrə açarla.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Uzunömürlü bir şeyə hər on, add, set və ya push üçün uyğun off, remove, delete və ya clear-i tap.',
            'Listener-i əlavə etdiyin eyni funksiya obyekti ilə sil. Yeni arrow function başqa funksiyadır.',
            'Saxlanan callback-ə lazım olan field-ləri bütün obyekt üzərində closure yaratmaq əvəzinə local-lara köçür.',
            'Hər cache-in sərhədi olmalıdır: ölçü limiti, müddət və ya weak açarlar.',
            'Sayları (listenerCount, cache.size, aktiv handle-lar) zamanla izlə; yalnız artan say leak-dir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="unref() təmizləmə deyil">
            <Code>timer.unref()</Code> timer gözləyərkən Node-un çıxmasına imkan verir. Timer, onun callback-i və
            closure ilə tutduğu hər şey yaddaşda qalır.
          </Trap>
          <Trap title="Node xəbərdarlıq edir, amma gec">
            Bir event üçün 10 listener-dən sonra Node <Code>MaxListenersExceededWarning</Code> çap edir. Limiti qaldırmaq
            xəbərdarlığı susdurur, leak-i yox.
          </Trap>
          <Trap title="Leak-lər əvvəlcə yavaşlıq kimi görünür">
            Böyüyən heap nəsə çökməzdən çox əvvəl hər GC fasiləsini uzadır. Saatlar ərzində artan p99 latency çox vaxt
            leak-dir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real GC-ni çağırır (<Code>--expose-gc</Code> script-in içindən yandırılır) və{' '}
            <Code>WeakRef</Code>-i oxuyur. WeakRef hədəfini cari job bitənə qədər saxlayır, ona görə check() gc()-ni
            çağırmazdan əvvəl bir task gözləyir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu cleanup-ı təsdiqləyərdinmi? Üç mount və unmount-dan sonra neçə listener qalır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. bus.off yalnız əlavə olunmuş dəqiq funksiyanı silir, cleanup isə heç vaxt əlavə olunmamış yeni arrow function yaradır. Handler-i const-da saxla və eyni const-u həm on-a, həm off-a ötür."
          />
          <Quiz
            filename="predict.js"
            question="a page-i setTimeout-a, b page-i setInterval-a gedir. İkisi də buraxılandan sonra GC-dən hansı sağ çıxır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Timeout işə düşəndən sonra callback-ini buraxır, ona görə a azad olunur. Interval callback-ini clearInterval-a qədər saxlayır, ona görə b kept-dir."
          />
          <Quiz
            filename="predict.js"
            question="remember() Map-i 100 entry ilə məhdudlaşdırır. 1000 page-dən sonra ölçü nədir və birinci page azad olunubmu?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Map insertion order ilə iterate edir, ona görə keys().next() ən köhnə açardır və 100-dən sonrakı hər insert onu çıxarır. Birinci page çoxdan çıxarılıb, başqa heç nə onu saxlamır və gc() onu azad edir."
          />
        </div>
      </Section>
    </Article>
  )
}
