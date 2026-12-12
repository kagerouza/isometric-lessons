import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "The client boundary in Next". Technical terms (Server Component, client component,
 * bundle, chunk, payload, props, children, hydration, build, directive…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir directive, bir sərhəd',
    caption:
      "page.tsx və stock.tsx-də directive yoxdur: Server Component-lərdir. toggle.tsx 'use client' ilə başlayır, ona görə onu page.tsx-dən import etmək server ağacının client koduna təhvil verdiyi yerdir.",
  },
  {
    title: 'Build Page-i render edir',
    caption: 'Burada heç nə dinamik deyil, ona görə next build /-i prerender edir. Page bir dəfə, build prosesində işləyir və build output-una log yazır.',
  },
  {
    title: 'Stock da server-də render olunur',
    caption:
      'Page <Stock />-u Toggle-ın child-ı kimi yazıb, amma o element-i yaradan Page-dir, ona görə onu server render edir. Toggle Stock-un özünü yox, nəticəsini alacaq.',
  },
  {
    title: 'Toggle da build vaxtı işləyir',
    caption:
      "“client: Toggle false” build log-undadır. Client component HTML çıxarmaq üçün yenə bir dəfə server-də render olunur. 'use client' “yalnız orada işləyir” yox, “brauzerə də göndərilir” deməkdir.",
  },
  {
    title: 'Statik route',
    caption: 'Route cədvəli /-i ○ ilə işarələyir: HTML və payload build zamanı fayllara yazılıb. Request-lər onlardan veriləcək.',
  },
  {
    title: 'Brauzer bundle-ına nə düşdü',
    caption:
      '.next/static-də, brauzer JS chunk-larının hamısının olduğu yerdə, hər faylın log sətrini axtar. Page və Stock: heç nə. Toggle: 372 byte-lıq bir chunk. Server kodu minify ilə silinməyib; heç daxil edilməyib.',
  },
  {
    title: 'O chunk sadəcə Toggle-dır',
    caption: 'Minify olunmuş chunk “Toggle” export-unu qeyd edir: useState, log, onClick. Ekranda Stock Toggle-ın içində render olunsa da, Stock-dan iz yoxdur.',
  },
  {
    title: 'Props data kimi keçir',
    caption:
      "Payload-da 7-ci sətir Toggle-ın chunk-ını göstərir. Element label-i string, children-ı $L8 kimi ötürür, 8-ci sətir isə Stock-un nəticəsidir: component yox, hazır <p>.",
  },
  {
    title: 'Build-dən verilir',
    caption:
      '/ üçün request prerender olunmuş HTML-i alır. Server heç nə çap etmir: heç bir component işləmədi. <p> markup-da yoxdur, çünki open false-dur, amma daxili payload-dadır.',
  },
  {
    title: 'Hydration Toggle-ı işlədir',
    caption: 'Brauzer Toggle-ın chunk-ını yükləyir və hydrate edir. Toggle yenidən, bu dəfə brauzerdə işləyir və orada log yazır. Page və Stock işləmir: nəticələri artıq payload-dadır.',
  },
  {
    title: 'Klik: children görünür, request yoxdur',
    caption:
      'setOpen(true) Toggle-ı yenidən render edir və {open && children} indi 8-ci sətirdəki <p>-ni göstərir. Heç bir request getmir, server-də heç nə log olunmur: Stock bir dəfə, build vaxtı render olunub.',
  },
  {
    title: 'Funksiya keçə bilmir',
    caption:
      "5-ci sətirdə <Toggle>-a onOpen={() => console.log('hi')} əlavə et və yenidən build et. Funksiyanın payload forması yoxdur, on* props bu mesajı alır. Build dayanır: route prerender oluna bilmir.",
  },
]

export const legend = ['indi işləyir', 'build vaxtı render olunub', 'göndərilib / hydrate olunub', 'göndərilməyib, boş', 'keçə bilmir']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>'use client'</Code> brauzer bundle-ına <Term>giriş nöqtəsini</Term> işarələyir: o fayl və import etdiyi
          hər şey JS chunk-larına çevrilir. Server-in belə component-ə göndərdiyi <Term>RSC payload-dakı data-dır</Term>:
          chunk-ına pointer və props-u. Ona görə props payload-un kodlaya bildiyi dəyərlər olmalıdır, server-də
          yaradılan <Code>children</Code> isə component kimi yox, hazır nəticə kimi gəlir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Server Component-lər">
            server-də (burada build vaxtı) işləyir və <Code>.next/static</Code>-də yoxdur. Yalnız nəticələri gedir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Client component-lər">
            iki dəfə işləyir: bir dəfə HTML üçün server-də, sonra brauzerdə hydrate üçün və hər state dəyişəndə.
          </KeyItem>
          <KeyItem swatch="border-2 border-webapi bg-transparent" name="Sərhəd">
            hər prop payload data-sı kimi keçir: string, number, Date, adi obyekt, array, JSX. Funksiyalar keçmir,
            Server Action deyillərsə.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            "'use client' faylın başına yazılır və o modulu, import etdiyi hər şeylə birlikdə əhatə edir.",
            'Server Component client component-i import edə bilər; import reference-ə çevrilir, client faylı isə göndərilir.',
            'Client component-ə props serializable olmalıdır. Funksiya render-i yıxır; bu prerender olunan səhifədə build-i.',
            'Server hissələrini children və ya başqa JSX props kimi ötür: server onları render edir, client component nəticəni alır.',
            'Nəyin göndərildiyini import-ları oxumaqla yox, .next/static-də fayldakı sətri axtarmaqla yoxla.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="'use client' yalnız brauzer demək deyil">
            <Code>client: Toggle false</Code> <Code>next build</Code> zamanı çap olundu. Client component gövdəsindəki
            kod server-də də işləyir, orada <Code>window</Code> yoxdur. Yalnız brauzerlik işi effect-lərə və ya event
            handler-lərə qoy.
          </Trap>
          <Trap title="Server component-i client faylına import etmək">
            toggle.tsx Stock-u özü import etsəydi, Stock client kodu olardı. Yoxlanıb: build keçir,{' '}
            <Code>server: Stock</Code> <Code>.next/static</Code>-ə düşür və brauzer console-u onu çap edir. Server
            hissələrini children kimi ötür.
          </Trap>
          <Trap title="Helper-lər import edəninin ardınca gedir">
            Directive-siz utility faylı hansısa client modulu onu import edirsə, sirləri ilə birlikdə göndərilir. Heç
            vaxt göndərilməməli faylların başına <Code>import 'server-only'</Code> yaz: onda build “'server-only' cannot
            be imported from a Client Component module” ilə dayanır.
          </Trap>
          <Trap title="Bu output-dakı adlar dəyişir">
            Chunk fayl adları, <Code>44270</Code> module id-si və error digest-ləri build-lər arasında dəyişir; ya
            qısaldılıb, ya da bir işləmədə göründüyü kimi göstərilib.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="page.tsx"
            question="Event handler olmayan funksiya prop-u: build olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Yalnız on* handler-lər yox, istənilən funksiya prop-u yıxılır; bu sadəcə ümumi mesajı alır. Funksiyanı server-də çağır və nəticəsini ötür, ya da format-ı toggle.tsx-ə köçür."
          />
          <Quiz
            filename="page.tsx"
            question="Brauzer bundle-ına hansı fayllar düşdü?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="shout.ts-də directive yoxdur, amma onu client modulu import edir, ona görə o da client kodudur: 'use client' giriş nöqtəsini işarələyir və oradan çatılan hər şey bundle olunur. tax.ts-i yalnız server page-i import edir; yalnız onun dəyəri, 0.2, keçir."
          />
          <Quiz
            filename="page.tsx"
            question="Badge brauzerdə nə log edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Payload JSON-dan çoxunu daşıya bilir: Date əsl Date kimi gəlir, ona görə instanceof Date true-dur, number isə number qalır. shout.ts brauzer onun chunk-ını yükləyəndə bir dəfə işləyir."
          />
        </div>
      </Section>
    </Article>
  )
}
