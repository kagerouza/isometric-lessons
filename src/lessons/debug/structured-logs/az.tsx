import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Logs that help". Technical terms (log, structured log, request, request id, store,
 * AsyncLocalStorage, await, timer, field, JSON…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Eyni anda iki request',
    caption:
      'both() iki request başladır: ann (20 ms iş) və bo (10 ms). Hələlik log adi mətndir. Əvvəl r1 işləyir və "charging card" yazır.',
  },
  {
    title: 'İki eyni sətir',
    caption:
      'r1 indi öz timer-ini await edir, ona görə r2 işləyir və eyni mətni yazır. İki sətir var, hansını hansı request-in yazdığını bilmək mümkün deyil.',
  },
  {
    title: 'Kart rədd edilir',
    caption:
      '10 ms sonra r2 davam edir və "declined" yazır. r1 hələ gözləyir. Sətir eyni axına, digər ikisinin düz altına düşür.',
  },
  {
    title: 'Kimin kartı idi?',
    caption:
      'r1 davam edir və "paid" yazır. İndi log-u kənar adam kimi oxu: ann-in, yoxsa bo-nun kartı rədd edildi? Sıra kömək etmir. Eyni anda yüz request olanda bu ümidsizdir.',
  },
  {
    title: 'Hər request-in store-u olur',
    caption:
      'İkinci tur, plain = false. als.run({ id }) charge-i bu request-ə aid store-un içində işlədir. charge-in başlatdığı hər şey, timer-lər və await-lər də daxil, onu özü ilə aparır.',
  },
  {
    title: 'log kimin işlədiyini soruşur',
    caption:
      'log als.getStore() çağırır və { id: "r1" } alır. Hər sətrə bir JSON obyekti yazır: request id, mesaj və istənilən field-lər. Heç kim id-ni log-a ötürmədi.',
  },
  {
    title: 'r2-nin öz store-u var',
    caption:
      'r1 await edir və gözləyərkən store-unu saxlayır. r2 ikinci store-un içində işləyir və req "r2" ilə yazır. İki request, iki store, ortaq dəyişən yoxdur.',
  },
  {
    title: 'Store await-dən sağ çıxır',
    caption:
      'r2 timer-indən sonra davam edir. getStore() hələ də r2 qaytarır: store await-dən keçərək async zənciri izlədi. Rədd düzgün request ilə işarələnib.',
  },
  {
    title: '"Sonuncu təyin olunan" yox',
    caption:
      'r1 sonuncu davam edir. getStore() r2 yox, r1 qaytarır, halbuki r2 daha yaxında işləmişdi. İndi hər sətir öz request-ini adlandırır.',
  },
  {
    title: 'Bir hekayəyə filter et',
    caption:
      'Hər sətir req olan obyekt olduğu üçün log aləti req = "r2" filter edib bo-nun request-ini tək göstərə bilir: əvvəl charge, sonra declined. Adi log-u heç vaxt belə bölmək olmaz.',
  },
]

export const legend = [
  'indi işləyir / təzə yazılıb',
  'request və ya gözləyən',
  'request store-u / işarələnmiş sətir',
  'heç kimə aid edilə bilməyən sətir',
  'adi və ya filter-dən çıxmış',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Server eyni anda çoxlu request işlədir və hər await başqasına işləmək imkanı verir. Onların log sətirləri
          bir axına qarışıq düşür. <Code>declined</Code> kimi adi sətir sahibi olmayan faktdır.{' '}
          <Term>Structured log</Term> hər sətri obyekt kimi yazır və ən vacib field <Term>request id</Term>-dir
          (correlation id da deyilir): onunla log aləti bir request-in hekayəsini axından geri çıxara bilir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="AsyncLocalStorage">
            <Code>als.run(store, fn)</Code> <Code>fn</Code>-i store ilə işlədir və <Code>fn</Code>-in başlatdığı hər
            callback, timer və await onu saxlayır. <Code>als.getStore()</Code> indi işləyənin store-unu qaytarır, ona
            görə logger id-ni heç kim ötürmədən tapır.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Adi mətn">
            tək iş gedən script üçün yaxşıdır. İşlər üst-üstə düşən kimi hansı sətrin hansı request-ə aid olduğunu
            yalnız təxmin edə bilərsən.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Cümlə yox, field">
            dəyərləri mesajın içinə yox, field-lərə qoy (<Code>{'{ user, ms }'}</Code>). Onda onlara görə filter
            edə, saya və qrafik qura bilərsən.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər sətrə bir JSON obyekti, həmişə request id, mesaj və vacib dəyərlərlə.',
            'id-ni request-in daxil olduğu yerdə bir dəfə təyin et (handler-də və ya middleware-də als.run), logger isə onu oxusun.',
            'Cari request-i heç vaxt module dəyişənində saxlama: növbəti request ilk await-də onu üstündən yazır.',
            'Mesajı sabit saxla ("declined"), dəyişən hissələri field-lərə qoy ki, sətirləri qruplaşdırmaq olsun.',
            'Gələn id-ni çağırdığın service-lərə ötür (x-request-id kimi header), ki bir id bütün yolu əhatə etsin.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="JSON.stringify Error detallarını atır">
            <Code>message</Code> və <Code>stack</Code> enumerable deyil, ona görə Error <Code>{'{}'}</Code> kimi
            serialize olunur. Onları özün field-lərə köçür və ya bunu edən logger istifadə et.
          </Trap>
          <Trap title="Secret-ləri log etmək">
            Structured logger bütöv obyekti log etməyi asanlaşdırır. Request body və header-lərində parol, token və
            kart nömrələri olur. Seçilmiş field-ləri log et və ya yazmazdan əvvəl redact et.
          </Trap>
          <Trap title="Request-dən kənarda store yoxdur">
            Startup zamanı və ya qlobal timer-dən işləyən kod <Code>getStore()</Code>-dan <Code>undefined</Code>{' '}
            alır. Nümunədəki <Code>ctx.id</Code> orada throw edərdi; real logger-lər <Code>getStore()?.id</Code>{' '}
            istifadə edir.
          </Trap>
          <Trap title="Console nə göstərir">
            10 ms və 20 ms timer-lər qarışma sırasını hər run-da eyni edir. Real yük altında sıra run-dan run-a
            dəyişir, məhz buna görə id sətirdə olmalıdır. Node 26.15 ilə işlət.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu logger-i təsdiqləyərdinmi? Nə yazır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="current bütün process üçün bir dəyişəndir. r1 davam etməzdən əvvəl r2 onu üstündən yazır, ona görə r1-in end sətri r2 kimi işarələnir. Yük altında bu sətirləri səssizcə səhv işarələyir. Təsdiqləmə: id-ni AsyncLocalStorage-dən oxu."
          />
          <Quiz
            filename="predict.js"
            question="getStore() als.run-dan kənarda və onun içində başladılan timer-də nə qaytarır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Son sətir heç bir store-un içində işləmir, ona görə undefined alır. Timer als.run-ın içində yaradılıb, ona görə callback-i sonra eyni store ilə işləyir, halbuki run çoxdan qayıdıb."
          />
          <Quiz
            filename="predict.js"
            question="Error field kimi, sonra yalnız message-i log olunur. Log-a nə düşür?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Error-un message və stack-i own property-dir, amma enumerable deyil, JSON.stringify isə yalnız enumerable olanları yazır. Birinci sətir error-u tamamilə itirir. Lazım olan field-ləri ikinci sətirdəki kimi köçür."
          />
        </div>
      </Section>
    </Article>
  )
}
