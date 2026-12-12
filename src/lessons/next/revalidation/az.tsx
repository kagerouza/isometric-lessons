import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Revalidation". Technical terms (cache, tag, entry, stale, expire, revalidate, route
 * handler, Server Action, render, request, prerender, webhook…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Build iki entry doldurur',
    caption:
      "next build /-i prerender edir. getPosts işləyir və cacheTag('posts') onun entry-sinə etiket yapışdırır. Prerender olunmuş səhifə ikinci entry-dir və içində işlənən hər cache-in tag-larını miras alır.",
  },
  {
    title: 'Ziyarətçilər saxlanmış səhifəni alır',
    caption: 'GET / route cache-dən cavablanır: x-nextjs-cache: HIT. Heç nə render olunmur və getPosts işləmir.',
  },
  {
    title: "revalidateTag('posts', 'max')",
    caption:
      "Route handler db-ni v2-yə qaldırır və tag-ı stale işarələyir. Next 16-da ikinci arqument məcburidir: 'max' yenilənmə gedərkən stale content-in bir ilə qədər verilməsinə icazə verir. Hələ heç nə yenidən işləmir.",
  },
  {
    title: 'Növbəti ziyarətçi hələ v1 görür',
    caption:
      'Stale-while-revalidate: GET / köhnə səhifəni dərhal alır, x-nextjs-cache: STALE ilə. Həmin request arxa planda render də başladır və getPosts db v2 ilə işləyir.',
  },
  {
    title: 'Ondan sonrakı v2 görür',
    caption: 'Arxa plandakı render hər iki entry-ni əvəz etdi. Bundan sonra yenə HIT-dir, yeni data ilə.',
  },
  {
    title: "revalidatePath('/')",
    caption:
      'İndi db v3-ə qalxır və handler tag yox, path invalidate edir. / üçün render olunan hər şey expire olur, o render zamanı doldurulan getPosts entry-si də. Heç bir stale nüsxə verilə bilməz.',
  },
  {
    title: 'Ona görə növbəti ziyarətçi gözləyir',
    caption: 'GET / MISS-dir: səhifə request zamanı render olunur, getPosts db v3 ilə işləyir və bu ziyarətçi artıq v3 alır.',
  },
  {
    title: 'Brauzer səhifəni açır',
    caption: 'Headless Edge /-i route cache-dən yükləyir və posts v3 göstərir; add düyməsi addPost Server Action-ına bağlıdır.',
  },
  {
    title: "Klik: updateTag('posts')",
    caption:
      'Klik next-action header-i ilə /-ə POST göndərir. addPost db-ni v4-ə qaldırır və updateTag çağırır; o, tag-ı dərhal expire edir: heç bir stale pəncərə yoxdur.',
  },
  {
    title: 'Öz yazdığını oxu',
    caption:
      'updateTag Server Action-da işlədiyi üçün Next cari səhifəni elə həmin response-un içində yenidən render edir. getPosts v4 ilə işləyir və RSC payload posts v4-ü geri gətirir. Klikləyən dəyişikliyi dərhal görür.',
  },
  {
    title: 'Digər ziyarətçilər də v4 alır',
    caption:
      'Səhifə entry-si expire olub, ona görə növbəti GET / MISS-dir və render olunur. Amma getPosts işləmir: action-ın render-i artıq təzə v4 entry-si saxlayıb və bu render ona hit edir.',
  },
  {
    title: 'Hansını çağırmalı',
    caption:
      "İstifadəçisi dəyişikliyi görməli olan Server Action-da: updateTag (başqa yerdə throw edir). Webhook və ya route handler-dən: revalidateTag(tag, 'max'), bloklamaq üçün { expire: 0 }. Data yox, URL-lərlə düşünəndə revalidatePath.",
  },
]

export const legend = ['render olunur / indi işləyir', 'cache-də', 'verilir / brauzerə göndərilir', 'request / invalidation', 'stale / boş', 'expire olub']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>cacheTag('posts')</Code> cache entry-sinə və render-ində o entry işlənən hər səhifəyə etiket yazır.
          Revalidation özü heç nəyi yenidən işlətmir: etiketli entry üçün <Term>növbəti request</Term>-in nə ala biləcəyini
          dəyişir. Üç funksiya hansı entry-lərə toxunduğu və növbəti request-ə köhnə nüsxənin hələ verilə bilib-bilməməsi ilə
          fərqlənir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-neutral" name="Stale">
            <Code>revalidateTag(tag, 'max')</Code>. Növbəti request köhnə nüsxəni dərhal alır (
            <Code>x-nextjs-cache: STALE</Code>) və arxa planda yenilənməni başladır; ondan sonrakı yeni datanı görür.
          </KeyItem>
          <KeyItem swatch="border-2 border-webapi bg-transparent" name="Expire olub">
            <Code>updateTag(tag)</Code>, <Code>revalidateTag(tag, {'{ expire: 0 }'})</Code> və{' '}
            <Code>revalidatePath(path)</Code>. Köhnə heç nə verilə bilməz, ona görə növbəti request render edir və gözləyir (
            <Code>MISS</Code>).
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Öz yazdığını oxu">
            Server Action içindəki <Code>updateTag</Code> cari səhifəni action-ın response-unda da yenidən render edir, ona
            görə klikləyən adam əlavə request olmadan dəyişikliyi görür.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            <>
              <Code>cacheTag</Code> <Code>'use cache'</Code> scope-unun içində yazılır. Prerender olunmuş səhifə işlətdiyi
              cache-lərin tag-larını miras alır, ona görə tag-ı revalidate etmək səhifəyə də çatır.
            </>,
            <>
              Next 16-da <Code>revalidateTag(tag, profile)</Code> ikinci arqument alır: <Code>'max'</Code> (yenilənərkən
              stale ver), başqa profile adı və ya <Code>{'{ expire: saniyə }'}</Code>. Bir arqumentli forma deprecated-dir
              və <Code>{'{ expire: 0 }'}</Code> kimi işləyir.
            </>,
            <>
              <Code>updateTag(tag)</Code> yalnız Server Action-larda işləyir. Tag-ı expire edir, cari route-u action
              response-una render edir və brauzerin prefetch olunmuş route-larını təmizləyir.
            </>,
            <>
              <Code>revalidatePath('/')</Code> həmin path üçün render olunan hər şeyi expire edir, render zamanı doldurulan{' '}
              <Code>'use cache'</Code> entry-ləri də. Route-un fayl path-ini ver (rewrite-larda destination-ı), və{' '}
              <Code>/blog/[slug]</Code> kimi pattern üçün <Code>'page'</Code> və ya <Code>'layout'</Code> əlavə et.
            </>,
            'Yenilənmə funksiyanı çağırdığın anda yox, hər entry üçün növbəti request-də baş verir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Action-dakı revalidateTag istifadəçinin öz yazdığını gizlədir">
            <Code>'max'</Code> ilə Server Action-ın response-u yenidən render olunmuş səhifə gətirmir, ona görə klikləyən
            köhnə datanı görməyə davam edir, növbəti ziyarətçi də <Code>STALE</Code> alır (2-ci quiz). Orada{' '}
            <Code>updateTag</Code> çağır.
          </Trap>
          <Trap title="Modul state-i route ilə səhifə arasında paylaşılmır">
            <Code>next start</Code>-da route handler və səhifə ayrı bundle-lardır, hər birində module-level dəyişənin öz
            nüsxəsi var. <Code>/write</Code>-ın artırdığı adi <Code>export const db = {'{ v: 1 }'}</Code> səhifənin içində v1
            qalır. Dərs saxta bazasını <Code>globalThis</Code>-də saxlayır; real tətbiq real baza işlədir.
          </Trap>
          <Trap title="Route handler read-your-writes verə bilmir">
            Orada <Code>updateTag</Code> throw edir və 500 qaytarır, sənin yazın isə artıq baş verib (3-cü quiz). Webhook-a
            köhnə data dərhal getməlidirsə, <Code>revalidateTag(tag, {'{ expire: 0 }'})</Code> işlət.
          </Trap>
          <Trap title="Invalidation hər server instance üçün ayrıdır">
            Default handler-lər tag state-ini yaddaşda saxlayır. Load balancer arxasında bir instance-dakı{' '}
            <Code>revalidateTag</Code> digərlərini köhnə entry-lərlə qoyur, əgər cache handler tag-ları paylaşmırsa.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Webhook { expire: 0 } ilə revalidate edir. Ondan sonrakı iki GET nə qaytarır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="expire 0 stale pəncərə yoxdur deməkdir, ona görə etiketli səhifə verilə bilmir: növbəti GET request zamanı render edir (MISS) və artıq v2 göstərir. İkincisi HIT-dir."
            filename="route.ts"
          />
          <Quiz
            question="Server Action updateTag əvəzinə revalidateTag(…, 'max') işlədir. Klikləyən nə görür, növbəti ziyarətçi nə?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Sıfırdan fərqli expire ilə revalidateTag tag-ı yalnız stale işarələyir: action response-unda yenidən render qayıtmır, ona görə səhifə v1 qalır. Növbəti ziyarətçi yenilənmə gedərkən stale səhifə alır; yalnız ondan sonrakı ziyarət v2 görür."
            filename="page.tsx"
          />
          <Quiz
            question="Route handler-dən updateTag: nə baş verir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="updateTag yalnız Server Action-ların içində icazəlidir. O, heç nə invalidate olunmamış throw edir, ona görə handler 500 ilə yıxılır və ziyarətçilər cache-dəki v1-i almağa davam edir, halbuki db.v++ artıq işləyib."
            filename="route.ts"
          />
        </div>
      </Section>
    </Article>
  )
}
