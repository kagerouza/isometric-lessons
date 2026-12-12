import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Prototype pollution". Technical terms (prototype, merge, key, property, object, request,
 * body, schema, Map, process…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Settings endpoint-i',
    caption:
      'PATCH /settings request body-ni saxlanmış settings-ə merge edir, iç-içə object-lər də daxil. Belə rekursiv merge saysız codebase-də var.',
  },
  {
    title: '__proto__ adlı key',
    caption:
      'JSON.parse() "__proto__"-nu theme kimi adi own key-ə çevirir. Özlüyündə bu zərərsizdir: parse olunmuş object sadəcə datadır.',
  },
  {
    title: 'theme kopyalanır',
    caption: 'Merge key-ləri gəzir. theme string-dir, ona görə settings object-inə yazılır. Hələlik qaydasındadır.',
  },
  {
    title: 'target["__proto__"]',
    caption:
      'Növbəti key: __proto__. Adi object-də target["__proto__"] oxumaq own key tapmır; object-in prototype-ını, Object.prototype-ı qaytarır. O mövcuddur, ona görə merge onun içinə enir.',
  },
  {
    title: 'isAdmin prototype-a düşür',
    caption:
      'İçəridə merge isAdmin = true-nu Object.prototype-a yazır: demək olar ki, hər digər object-in miras aldığı object-ə. Saxlanmış settings hələ də təmiz görünür.',
  },
  {
    title: 'Hər object admin-dir',
    caption:
      'ana-nın heç vaxt isAdmin-i olmayıb, ona görə onu oxumaq prototype-a düşür: true. Hər yeni {} də elə. Process-dəki hər if (user.isAdmin) indi keçir, restart olunana qədər.',
  },
  {
    title: 'Demo üçün geri al',
    caption:
      'Nümunə property-ni silir ki, 2-ci hissə təmiz başlasın. Real server-də belə sətir yoxdur: pollution process yaşadıqca qalır, hər request və istifadəçi üçün.',
  },
  {
    title: 'Təhlükəli key-ləri atla',
    caption:
      'mergeSafe() Object.keys()-i gəzir və __proto__, constructor və prototype-ı atlayır: adi object-dən prototype-a aparan key-ləri. Own key-ləri də Object.hasOwn() ilə yoxlayır.',
  },
  {
    title: 'Heç nə sızmır',
    caption:
      'Eyni body theme-i saxlayır, qalanını atır. Object.prototype-a toxunulmayıb, ona görə ana.isAdmin yenə undefined-dır.',
  },
  {
    title: 'Data, səlahiyyətli object yox',
    caption:
      'Daha yaxşısı: body-ni qəbul etdiyin key-ləri sadalayan schema ilə yoxla, lookup-ları isə çatmağa prototype-ı olmayan Map və ya Object.create(null)-da saxla.',
  },
]

export const legend = [
  'request body, gəldiyi kimi',
  'Object.prototype, toxunulmayıb',
  'data kimi kopyalanan key / nəzərdə tutulduğu kimi saxlanıb',
  'prototype-a çatan key / onu miras alır',
  'atlanıb / toxunulmayıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Object-in olmayan property-sini oxumaq onun prototype-ına düşür və demək olar ki, hər object birini paylaşır:{' '}
          <Code>Object.prototype</Code>. Request-dən key-ləri object-lərə kopyalayan kodu ora yönəltmək olar, çünki adi
          object-də <Code>obj['__proto__']</Code> own key yox, həmin ortaq prototype-ı qaytarır. Ondan bir dəfə yaz və
          process-dəki hər object yeni property-ni miras alır. Bu <Term>prototype pollution</Term>-dır: bir request
          sonrakı hər <Code>if</Code>-in gördüyünü dəyişir. Lookup-ın necə işlədiyi üçün{' '}
          <LessonLink course="js" slug="prototypes">prototype chain</LessonLink>-ə bax.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Giriş yolu">
            rekursiv merge, deep set (<Code>{"set(obj, 'a.b.c', v)"}</Code>), iç-içə object quran query-string parser.
            Hər biri hücumçunun seçdiyi key adlarını property yazılışına çevirir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Yolu bağla">
            <Code>__proto__</Code>, <Code>constructor</Code> və <Code>prototype</Code>-ı atla,{' '}
            <Code>Object.keys</Code>-i gəz (yalnız own key-lər) və enməzdən əvvəl <Code>Object.hasOwn</Code>-u yoxla.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Prototype-ı çıxar">
            <Code>Object.create(null)</Code> və <Code>Map</Code>-in çatmaq və ya miras almaq üçün prototype-ı yoxdur;
            naməlum key-ləri rədd edən schema validator adı heç içəri buraxmır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Request body-lərini icazə verilən key-ləri sadalayan schema ilə yoxla; qalan hər şeyi rədd et və ya at.',
            'Request body-ni saxladığın object-ə heç vaxt deep-merge və ya deep-set etmə. Gözlədiyin field-ləri adı ilə kopyala.',
            'İstənilən rekursiv merge-də __proto__, constructor və prototype-ı atla və yalnız own property-lərə en.',
            'İstifadəçi input-u ilə açarlanan lookup-lar üçün (icazələr, cache-lər, sayğaclar) Map və ya Object.create(null) işlət.',
            'Səlahiyyəti Object.hasOwn(user, "isAdmin") və ya database-dən gələn real field ilə yoxla, miras ala bilən property ilə yox.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Request-dən uzun yaşayır">
            Çirklənmiş property process restart olunana qədər qalır. Hər istifadəçinin sonrakı request-ləri onu görür,
            bu da onu hücum yox, təsadüfi bug kimi göstərir.
          </Trap>
          <Trap title="Library-lərdə də olub">
            lodash-ın köhnə versiyaları (<Code>merge</Code>, <Code>set</Code>), jQuery <Code>extend</Code> və bir neçə
            query-string parser zəif idi. Onları yenilə; AI-ın yazdığı “deep merge” helper-ini sətir-sətir yoxla.
          </Trap>
          <Trap title="Pollution-dan koda">
            Template engine-lər və child_process option-ları miras ala bilən property-ləri oxuyur. Çirklənmiş option
            əmr işlətməyə çevrilə bilər; buna görə bu, sadəcə səhv boolean yox, ciddi məsələ sayılır.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node 20-də bir process-də işləyir. <Code>Object.prototype.isAdmin</Code>-i 1-ci hissədən sonra yalnız
            2-ci hissə təmiz başlasın deyə silir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bunu approve edərdinmi? Merge __proto__ key-ini rədd edir."
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. target.constructor Object-dir, mövcud funksiyadır, ona görə merge onun içinə enir; Object.prototype isə onun prototype key-idir və isAdmin ora yazılır. constructor və prototype-ı da blokla, daha yaxşısı body-ni schema ilə yoxla."
          />
          <Quiz
            filename="predict.js"
            question="Üç icazə cədvəli, constructor adlı action haqqında soruşulur. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="plain['constructor'] prototype vasitəsilə Object-i tapır, o da truthy-dir, ona görə adi object heç kimin yazmadığı icazəni verir. Null-prototype object və Map yalnız öz entry-lərini görür."
          />
          <Quiz
            filename="predict.js"
            question="Eyni parse olunmuş body, iki üsulla kopyalanır. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Spread own property-lər təyin edir, ona görə spread __proto__ adlı adi own key alır. Object.assign property-ləri set edir, __proto__-nu set etmək isə həmin bir object-in prototype-ını dəyişir: assigned isAdmin-i miras alır. Object.prototype-ın özünə toxunulmayıb, ona görə yeni {} hələ də təmizdir."
          />
        </div>
      </Section>
    </Article>
  )
}
