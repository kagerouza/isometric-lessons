import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Transactions across services". Technical terms (transaction, service, pool, connection, client,
 * commit, rollback, begin, query, insert, update…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Stock qalmayıb',
    caption:
      'İki table. stock-da n = 0 olan bir sətir var və check n-in sıfırdan aşağı düşməsinə icazə vermir. Deməli istənilən checkout stock addımında fail olacaq. Sual ondan dərhal əvvəl yazılan order-in başına nə gələcəyidir.',
  },
  {
    title: 'İki service, hərəsinin öz pool-u',
    caption:
      'Orders və Stock query-lərini db üzərində işlədir, db isə default olaraq paylaşılan pool-dur. pool.query bir statement üçün istənilən boş connection-ı götürür və geri qaytarır. Hər statement özü commit olur.',
  },
  {
    title: 'Order commit olunur',
    caption:
      'buy() əvvəl Orders.add-i çağırır. Insert hansısa pool connection-ında işləyir və bitən kimi commit olur. Onu sonrakı addımla heç nə bağlamır.',
  },
  {
    title: 'Stock update-i fail olur',
    caption:
      'Sonra Stock.take ayrıca statement kimi işləyir. n - 1 −1 olardı, ona görə check onu rədd edir və buy() throw edir: failed: stock_n_check.',
  },
  {
    title: 'Yarım checkout',
    caption:
      'Error çağırana çatdı, amma order qalır: orders: 1. Müştərinin heç vaxt götürülməmiş stock üçün order-i var. Hər service öz hissəsini düzgün etdi; onları bir vahid edən heç nə yox idi.',
  },
  {
    title: 'Bir client, bir transaction',
    caption:
      'Order-siz yenidən başla. Bu dəfə çağıran pool-dan bir client götürür və onda begin göndərir. c üzərində göndərilən hər şey indi commit və ya rollback-ə qədər bir transaction-a aiddir.',
  },
  {
    title: 'Eyni service-lər, client ötürülür',
    caption:
      'buy(c) client-i aşağı ötürür və hər iki service pool yerinə onu işlədir. Insert açıq transaction-ın içində işləyir: yazılıb, amma commit olunmayıb və başqa heç kimə görünmür.',
  },
  {
    title: 'Update yenə fail olur',
    caption: 'Stock.take eyni client-də, eyni səbəbdən fail olur. Transaction indi aborted-dir: Postgres c-də rollback-dən başqa heç nə qəbul etmir.',
  },
  {
    title: 'Rollback ikisini də geri qaytarır',
    caption:
      'Error handler rollback göndərir. Insert onunla birlikdə yox olur, çünki heç vaxt commit olunmayıb. Sonra client release() ilə pool-a qayıdır: onu unutsan, pool quruyur.',
  },
  {
    title: 'Ya hamısı, ya heç nə',
    caption:
      'orders: 0. Checkout bütöv fail oldu və yarımçıq heç nə qalmadı. Service-lər dəyişmədi; dəyişən odur ki, hər ikisi bir transaction içində bir client üzərində işlədi.',
  },
]

export const legend = [
  'indi işləyir',
  'sakit, açıq transaction-ın içində',
  'commit olunub, geri qaytarılıb, həll',
  'fail olub və ya qalmamalı ikən qalıb',
  'boş, release olunub',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Transaction</Term> bir database connection-ına aiddir. Nest tətbiqində service-lər adətən paylaşılan{' '}
          <Term>pool</Term> inject edir, <Code>pool.query</Code> isə hər statement-i hansı connection boşdursa onda
          işlədir və dərhal commit edir. Ona görə pool üzərindən yazan iki service, çağıran onları nə qədər diqqətlə
          sıralasa da, iki ayrı iş vahididir. Onları bir etmək üçün çağıran bir client götürür, <Code>begin</Code>{' '}
          göndərir və <Code>commit</Code> və ya <Code>rollback</Code>-ə qədər hər yazı həmin client-dən keçməlidir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Pool query-ləri tək commit olur">
            hər <Code>pool.query</Code> öz transaction-ıdır. İkinci service-dəki error birincini geri qaytara bilmir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Transaction client-dir">
            c client-indəki <Code>begin</Code> yalnız c-də göndərilən statement-ləri əhatə edir. Ortada pool üzərindən
            göndərilən statement kənarda qalır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Client-i aşağı ötür">
            service-lər pool-a əl uzatmaq əvəzinə client-i alır (və ya context-dən oxuyur), beləcə bir iş vahidinin nə
            olduğunu çağıran həll edir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Release et">
            götürülmüş client <Code>finally</Code>-də <Code>release()</Code> ilə qayıdır. Unudulmuş release hər error-da
            bir connection sızdırır, pool boşalana qədər.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'İş vahidinin harada başlayıb bitdiyini həll et (adətən use case: buy, transfer, sign up) və transaction-ı hər repository-nin içində yox, orada aç.',
            'Həmin vahiddəki hər yazı transaction-ın client-ini işlətməlidir. Onu parametr kimi ötür və ya AsyncLocalStorage-də saxla; service-in səssizcə pool-a qayıtmasına heç vaxt icazə vermə.',
            'begin/commit-i try/catch/finally ilə bük: error-da rollback, həmişə release. Daha yaxşısı, bunu callback qəbul edən helper kimi bir dəfə yaz.',
            'Transaction-ları qısa saxla. İçində yavaş xarici API-ləri çağırma: connection və onun lock-ları bütün müddət ərzində tutulur.',
            'Transaction zamanı pool üzərindən oxumalar onun commit olunmamış yazılarını görmür. Addım əvvəlki addımın yazdığını oxumalıdırsa, eyni client-i işlətməlidir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="ORM-lərdə də eyni qayda var">
            TypeORM-un <Code>dataSource.transaction(manager =&gt; …)</Code>, Prisma-nın{' '}
            <Code>$transaction(tx =&gt; …)</Code> və MikroORM-un <Code>em.transactional</Code>-ı sənə transaction-a
            bağlı object verir. Adi qaydada inject olunmuş repository, onu həmin object-dən keçirməsən, yenə qlobal
            connection-ı işlədir.
          </Trap>
          <Trap title="Parametr əvəzinə context">
            Client-i hər method-dan ötürmək səs-küylü olur. <Code>@nestjs-cls/transactional</Code> kimi library-lər aktiv
            transaction-ı AsyncLocalStorage-də saxlayır (bax:{' '}
            <LessonLink course="nest" slug="request-context">request context</LessonLink>) və service-lərə ona avtomatik
            qoşulan client verir.
          </Trap>
          <Trap title="Service-lər arası, sistemlər arası yox">
            Bu yalnız bir database-i əhatə edir. Email, payment API və ya başqa service-ə mesaj onunla birlikdə rollback
            oluna bilməz. Eyni transaction-da outbox sətri yaz və sonra göndər.{' '}
            <LessonLink course="pg" slug="lost-updates">PostgreSQL kursu</LessonLink> database-in özünün nəyə zəmanət
            verdiyini izah edir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real NestJS 12 ilə təzə PostgreSQL 18 database-inə qarşı işləyir. Check constraint stock addımını
            qəsdən fail edir. Birinci sətirdəki <Code>@ts-expect-error</Code> bu checker-də olmayan{' '}
            <Code>@types/pg</Code> paketini əvəz edir; real layihə onu quraşdırır. Quiz-lər Nest import-larını və{' '}
            <Code>opts</Code>-u buraxır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.ts"
            question="Bu pull request-i approve edərdinmi? Stock update-i fail olur. Neçə order qalır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. begin və rollback c client-ində göndərilir, amma hər iki yazı pool.query-dən keçir, o da onları başqa connection-larda işlədib hər birini commit edir. Rollback heç nəyi geri qaytarmır. try-ın içindəki hər statement c-ni işlətməlidir."
          />
          <Quiz
            filename="predict.ts"
            question="Pool bir connection-a icazə verir. İkinci query-yə nə olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="report() yeganə connection-ı götürdü və heç vaxt release etmədi, ona görə növbəti query boş connection gözləyir və 200 ms sonra təslim olur. Default 10-luq pool-da belə on error lazımdır, sonra tətbiqdəki hər request ilişib qalır."
          />
          <Quiz
            filename="predict.ts"
            question="Açıq transaction-ın içində insert. Client və pool hər biri nə sayır, commit-dən sonra nə?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Client öz commit olunmamış insert-ini görür: 1. Pool query-si commit olunmamış sətirləri görə bilməyən başqa connection-da işləyir: 0. Commit-dən sonra hamı görür: 1."
          />
        </div>
      </Section>
    </Article>
  )
}
