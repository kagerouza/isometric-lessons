import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Server Actions". Technical terms (Server Action, action id, form, POST,
 * header, FormData, RSC payload, revalidatePath, cache, render, endpoint…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Build / səhifəsini bir dəfə render edir',
    caption:
      'Page todos-u oxuyur, request-ə aid heç nə oxumur, ona görə next build /-i static (○) kimi prerender edir. Render log-u kimsə daxil olanda yox, build zamanı çap olunur.',
  },
  {
    title: 'Form id-yə işarə edir',
    caption:
      'Brauzer prerender olunmuş HTML-i alır. addTodo server-dən çıxmır: form yalnız ona reference daşıyır, Next-in build vaxtı funksiyadan çıxardığı action id-ni.',
  },
  {
    title: 'Submit POST-a çevrilir',
    caption:
      '"walk dog" yaz və Add-ə bas. React brauzerin öz submit-ini dayandırır və fetch göndərir: eyni URL-ə POST, Next-Action header-ində action id, sahələr FormData kimi.',
  },
  {
    title: 'Action server-də işləyir',
    caption:
      'Next id-ni tapır və addTodo-nu FormData ilə çağırır. O mətni yoxlayır, push edir və log yazır. Bu adi server kodudur: database-ə sorğu göndərə və ya cookie oxuya bilər.',
  },
  {
    title: 'revalidatePath / -i stale edir',
    caption:
      "revalidatePath('/') özü heç nə render etmir. O cache-dəki /-i stale kimi işarələyir və Next-ə deyir ki, bu action-ın response-u səhifənin təzə render-ini daşımalıdır.",
  },
  {
    title: 'Eyni request /-i render edir',
    caption:
      'Hələ POST-un içində Next Page-i yeni array ilə yenidən render edir. Server log-u ardıcıllığı göstərir: əvvəl action, sonra onun yaratdığı render.',
  },
  {
    title: 'Bir response, içində RSC',
    caption:
      'Cavab text/x-component-dir: action-ın qaytardığı dəyəri və / üçün yeni ağacı daşıyan RSC payload. x-action-revalidated: 1 router-ə ağacın dəyişdiyini deyir.',
  },
  {
    title: 'Siyahı yenilənir, ikinci request yoxdur',
    caption:
      'Router yeni ağacı yerləşdirir: "walk dog" görünür və React form-u reset edir, input boşalır. Playwright bütün submit üçün bir request saydı.',
  },
  {
    title: 'JavaScript söndürülüb: stale səhifə yenidən render olur',
    caption:
      "/-i JavaScript-i söndürülmüş brauzerdə aç. Cache-dəki səhifə stale idi, ona görə bu GET onu yenidən render edir. HTML form-un method-u POST-dur və gizli $ACTION_ID_ input-u var.",
  },
  {
    title: 'Adi HTML form post-u',
    caption:
      '"feed cat" göndər. Nə React, nə fetch: brauzer form-u document naviqasiyası kimi post edir. Next-Action header-i yoxdur; action id gizli sahənin adında gedir.',
  },
  {
    title: 'Eyni action, geri HTML',
    caption:
      'Server eyni addTodo-nu işlədir, səhifəni render edir və RSC payload əvəzinə tam HTML document qaytarır. Form hələ heç bir JavaScript yüklənməmiş işləyir.',
  },
  {
    title: 'Onu hər kəs çağıra bilər',
    caption:
      'curl /-i GET edir (stale olduğu üçün yenidən render olur) və action id-ni HTML-dən götürür. Onu text=spam ilə, Origin header-i olmadan post edir: Next yalnız warning yazır, addTodo-nu işlədir, 200 qaytarır.',
  },
  {
    title: 'Yoxlamalar içəridə olmalıdır',
    caption:
      'Qapı form deyil, funksiyadır. Hər action-ın əvvəlində input-u, session-u və istifadəçinin bu dəyişikliyə haqqını yoxla, 8-ci sətrin boş mətn üçün etdiyi kimi.',
  },
]

export const legend = ['indi işləyir', 'prerender / cache', 'təzə / brauzerdə', 'şəbəkədə', 'boş / stale', 'yoxlanmamış çağıran']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>'use server'</Code> ilə başlayan fayl export etdiyi hər async funksiyanı <Term>action id</Term>-yə
          çevirir. Server Component o funksiyanı <Code>{'<form action>'}</Code>-a verə bilər, amma brauzerə yalnız id
          çatır. Submit id-ni səhifənin öz URL-inə POST ilə çağırır, action və render bir request-də baş verdiyi üçün
          cavab artıq yenilənmiş səhifəni daşıya bilir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Request">
            JavaScript ilə fetch: <Code>POST</Code>, <Code>Next-Action: &lt;id&gt;</Code> header-i,{' '}
            <Code>Accept: text/x-component</Code>, body <Code>FormData</Code>. JavaScript olmadan id-si gizli sahədə
            olan adi form post-u.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Action">
            FormData alan adi server kodu. Cookie oxuya, database-ə yaza və <Code>revalidatePath</Code> və ya{' '}
            <Code>updateTag</Code> çağıra bilər.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Response">
            qaytarılan dəyəri və, action bu səhifədə nəyisə revalidate edibsə, onun təzə render-ini daşıyan RSC payload
            (<Code>x-action-revalidated: 1</Code>). JavaScript olmadan tam HTML səhifə.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            <>
              Faylın başındakı <Code>'use server'</Code> hər export-u action edir; Server Component funksiyasının
              gövdəsində isə yalnız o funksiyanı.
            </>,
            'action-u action olan form-u submit etmək cari URL-ə bir POST göndərir. JavaScript ilə response text/x-component, onsuz text/html olur.',
            <>
              <Code>revalidatePath</Code> və ya <Code>updateTag</Code> olmadan response yalnız qaytarılan dəyəri daşıyır.
              Static səhifə reload-dan sonra da build vaxtının datasını göstərir.
            </>,
            'Uğurlu action-dan sonra React form-un uncontrolled input-larını reset edir.',
            'Hər action public endpoint-dir: id-ni bilən hər kəs ona istənilən body ilə POST göndərə bilər.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Form təhlükəsizlik sərhədi deyil">
            id səhifənin HTML-ində və onu işlədən hər form-un gizli input-undadır. Next <Code>Origin</Code>-i host-a
            uyğun gəlməyən post-ları rədd edir; bu başqa saytları dayandırır, script-ləri yox: Origin header-siz curl
            warning və 200 aldı. Input-u, session-u və icazələri action-ın içində yoxla.
          </Trap>
          <Trap title="id-lər ad deyil, hash-dir">
            Burada id 42 simvolluq hex string idi (<Code>&lt;action-id&gt;</Code> kimi göstərilib). Build vaxtı
            çıxarılır, ona görə onu hard-code etmə; dəyişməyən kodun yenidən build-lərində də eyni qaldı, ona görə onu
            sirr də sayma.
          </Trap>
          <Trap title="revalidatePath başqa tab-ları yenidən render etmir">
            O cache-dəki route-u stale edir və bu response-un təzə ağac daşımasını təmin edir. Artıq /-ə baxan kəs yeni
            item-i yalnız növbəti naviqasiya və ya reload-dan sonra, stale səhifə yenidən render olanda görür.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Action revalidate etməyi unudur. Siyahı nə göstərir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="push server yaddaşında baş verir, amma heç nə Next-ə /-in dəyişdiyini demədi. Action response-u yalnız qaytarılan dəyəri daşıyır, ona görə brauzer öz ağacını saxlayır, reload isə build vaxtı prerender olunmuş HTML-i alır."
            filename="actions.ts"
          />
          <Quiz
            question="Birbaşa action-a iki post. Hər birinə nə olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Next cross-site form post-larını bloklamaq üçün Origin header-ini host ilə müqayisə edir. Script Origin-i sadəcə göndərməyə bilər: Next header-in olmaması barədə warning yazır və action-ı işlədir. Onu yalnız addTodo-nun içindəki yoxlamalar qoruyur."
            filename="terminal"
          />
          <Quiz
            question="Action tez qayıdır. Səhifə server-də render olurmu?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="JavaScript ilə heç nə revalidate olunmadı, ona görə RSC response yalnız qaytarılan dəyəri daşıyır və Page işləmir. JavaScript olmadan brauzerə tam document lazımdır, ona görə Next hər halda response üçün səhifəni render edir."
            filename="page.tsx"
          />
        </div>
      </Section>
    </Article>
  )
}
