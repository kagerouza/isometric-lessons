import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Broken authorization". Technical terms (handler, session, query, parameter, row, owner,
 * middleware, record, endpoint, body…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İki invoice, iki owner',
    caption:
      'Invoice 1 ana-nındır, invoice 2 ben-in. ana login olub: session kimin soruşduğunu artıq sübut edib və handler bunu user kimi alır.',
  },
  {
    title: 'ana öz invoice-unu açır',
    caption:
      'GET /invoices/1. Handler row-u id ilə, düzgün parameter ilə tapır və qaytarır. ana öz 120-sini görür. Hər testin keçdiyi yol budur.',
  },
  {
    title: 'ana 1-i 2-yə dəyişir',
    caption:
      'Eyni handler, eyni session, URL-də başqa rəqəm. Query yalnız id 2-ni soruşur, ona görə ben-in invoice-unu alır və qaytarır. ana indi ben-in məbləğini bilir.',
  },
  {
    title: 'Login olmaq icazə demək deyil',
    caption:
      'Handler kimin soruşduğunu bilirdi (user onun birinci argument-idir) və onu heç işlətmədi. Authentication kim sualına cavab verdi; icazəsi varmı sualına heç nə. URL-dəki id-lər təxmin olunur, onları saymaq isə çox asandır.',
  },
  {
    title: 'Owner-i query-yə qoy',
    caption:
      'invoiceSafe session-dakı user ilə and owner = $2 əlavə edir. Database indi əsl suala cavab verir: bu id ilə bu çağırana aid invoice varmı?',
  },
  {
    title: 'Başqasının id-si: 404',
    caption:
      'id 2 üçün row var, amma owner = ana şərtindən keçmir, ona görə heç bir row qayıtmır və handler 404 cavab verir. ben-in invoice-u database-dən heç çıxmır.',
  },
  {
    title: 'Olmayan id: yenə 404',
    caption:
      'Invoice 3 yoxdur və cavab eyni 404-dür. “Var, amma sənin deyil” üçün 403 hər kəsə hansı id-lərin real olduğunu xəritələməyə imkan verərdi. Hər ikisi üçün eyni status, eyni body.',
  },
  {
    title: 'id qəbul edən hər query',
    caption:
      'Oxuma, update, delete, export, siyahı endpoint-i: hər biri çağıranı eyni statement-də scope edir. Ayrı addımdakı yoxlama unudula bilər; WHERE şərti query ilə birlikdə gedir.',
  },
]

export const legend = [
  'request, gəldiyi kimi',
  'şərt / session',
  'ownership yoxlaması / owner-inə qaytarılıb',
  'olmayan yoxlama / sızıb',
  'toxunulmayıb / tapılmayıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Authentication</Term> kimin soruşduğuna cavab verir: login, session cookie, token.{' '}
          <Term>Authorization</Term> isə bu adamın bu record-a toxuna bilib-bilməyəcəyinə. Birincini adətən middleware
          hər route üçün edir. İkincisi record-dan asılıdır, ona görə onu yalnız handler edə bilər, etməyəndə isə login
          olmuş istənilən istifadəçi URL-dəki rəqəmi dəyişib hər şeyi oxuya bilər. Bu, web tətbiqlərindəki ən çox
          rast gəlinən ciddi deşikdir (OWASP onu broken access control adlandırır; id versiyası <Term>IDOR</Term>-dur,
          insecure direct object reference). Parameter-lər kömək etmir: nümunədəki query-yə injection olunmur, sadəcə
          həddən artıq səxavətlidir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Query-də scope">
            session-dakı user ilə <Code>where id = $1 and owner = $2</Code>: database yalnız çağıranın sahib olduğu
            row-ları qaytara bilər. Eyni scope-u <Code>update</Code> və <Code>delete</Code>-də də işlət və{' '}
            <Code>rowCount</Code>-u yoxla.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Hər ikisi üçün 404">
            “sənin deyil” və “yoxdur” eyni cavabı alır, ona görə id-ləri yoxlamaq olmur. 403-ü yalnız record-un mövcud
            olduğunu bilməyin zərərsiz olduğu yerdə işlət.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Mass assignment">
            içəri girişdə eyni səhv: request body-ni record-a spread etmək çağırana olmamalı field-ləri təyin etməyə
            imkan verir (<Code>role</Code>, <Code>owner</Code>, <Code>id</Code>). İcazəli field-ləri adla seç.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'id qəbul edən hər handler query-ni çağırana görə scope edir: owner, tenant və ya team, WHERE şərtində.',
            'Çağıranı yoxlanılmış session-dan götür, heç vaxt URL-dən, body-dən və ya client-in təyin etdiyi header-dən yox.',
            'Mövcud olan, amma çağırana aid olmayan record-lar üçün 404 cavab ver; eyni status, eyni body, oxşar vaxt.',
            'İcazəli field-ləri body-dən adla kopyala (const { name } = body); onu heç vaxt record-a və ya update-ə spread etmə.',
            'Təsadüfi id-lər (UUID) təxmini çətinləşdirir, girişi təhlükəsiz etmir: id-lər link-lər, log-lar və email-lər vasitəsilə sızır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Frontend-dəki yoxlamalar">
            Edit düyməsini owner olmayanlardan gizlətmək rahatlıqdır. API-yə curl ilə çatmaq olur; sayılan yoxlama
            query-dəkidir.
          </Trap>
          <Trap title="Əvvəl yüklə, sonra müqayisə et">
            Yükləmədən sonra <Code>if (row.owner !== user)</Code> işləyir, amma növbəti handler-də unutmaq asandır və
            adətən id-nin mövcud olduğunu təsdiq edən 403 ilə bitir. Query-ni scope etmək təhlükəsiz versiyanı qısa
            edir.
          </Trap>
          <Trap title="İç-içə resource-lar">
            <Code>/invoices/1/lines/77</Code> invoice 1-in sənin olduğunu yoxlayır, sonra line 77-ni öz id-si ilə
            yükləyir, o isə başqa invoice-a aid ola bilər. Daxili axtarışı da xarici id ilə scope et.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə PostgreSQL 18-də təzə database-də işləyir. Handler-lər adi funksiyalardır; <Code>user</Code>{' '}
            session middleware-in artıq yoxladığı id-ni təmsil edir. id-lər{' '}
            <LessonLink course="sec" slug="sql-injection">SQL injection</LessonLink> dərsindəki kimi parameter kimi
            gedir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bunu approve edərdinmi? PATCH /me çağıranın row-unu yükləyir və body-ni onun üstünə yazır."
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Spread body-dəki hər key-i kopyalayır, role da daxil, beləcə ana özünü admin etdi. WHERE şərti düzgün scope olunub; deşik body-nin hansı sütunları təyin edə bilməsindədir. Yalnız formun dəyişdiyini götür: const { name } = body."
          />
          <Quiz
            filename="predict.js"
            question="Bu versiya row-u yükləyir və owner-i müqayisə edir. ana id 1, 2 və 3-ü soruşur. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="ben-in invoice-u gizli qalır, amma id 2 üçün 403 və id 3 üçün 404 ana-ya hansı id-lərin mövcud olduğunu deyir. Hər ikisi üçün 404 qaytar; query-ni scope etmək bunu pulsuz verir."
          />
          <Quiz
            filename="predict.js"
            question="DELETE owner ilə scope olunub. ana ben-in invoice 2-sini silir. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Scope işləyir: heç bir row uyğun gəlmir, heç nə silinmir, iki invoice qalır. Amma handler yenə də silmiş kimi 204 cavab verir. rowCount-u yoxla və 0 olanda 404 qaytar ki, client-lər və log-lar həqiqətən nə baş verdiyini görsün."
          />
        </div>
      </Section>
    </Article>
  )
}
