import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Plugins". Technical terms (plugin, request, server, browser, hydration, provide, setup, bundle,
 * module scope…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Plugin-lər istənilən səhifədən əvvəl işləyir',
    caption:
      'app/plugins-dəki hər fayl Nuxt-un app-i yaradarkən, səhifənin setup-ından əvvəl çağırdığı funksiyadır. Onları heç kim import etmir: qovluqda olmaq kifayətdir.',
  },
  {
    title: 'Request onları fayl adı sırası ilə işlədir',
    caption:
      'İlk ziyarətçinin request-i server-də app yaradır: 01, sonra 03, sonra səhifə. Sıranı adın önündəki rəqəm müəyyən edir.',
  },
  {
    title: '.client plugin-ləri server-i buraxır',
    caption:
      '02.analytics.client.ts server-də heç işləmədi: .client suffix-i onu server bundle-ından kənarda saxlayır. .server bunun əksini edir.',
  },
  {
    title: 'provide səhifəyə helper verir',
    caption:
      '{ provide: { money } } qaytarmaq app-ə $money qoyur. Səhifə onu useNuxtApp()-dan götürür və 450 senti 4.50 € kimi formatlayır.',
  },
  {
    title: 'Hər request təzə app alır',
    caption:
      'İkinci ziyarətçinin request-i 01 və 03-ü yenidən işlədir. Server-də plugin-lər hər request-də bir dəfə işləyir, ona görə yaratdıqları state yalnız o request-ə aiddir.',
  },
  {
    title: 'Səhifəni açmaq onu server-də render edir',
    caption:
      'Brauzerin ziyarəti üçüncü request-dir, ona görə server HTML göndərməzdən əvvəl plugin-ləri və səhifəni bir daha işlədir.',
  },
  {
    title: 'Sonra hamısı brauzerdə işləyir',
    caption:
      'Hydration app-i brauzerdə yenidən qurur və hər plugin orada bir dəfə işləyir, 02 də daxil: window var, ona görə typeof window object-dir.',
  },
  {
    title: 'Yalnız brauzer üçün kod guard istəyir',
    caption:
      '03.theme hər iki tərəfdə işləyir, ona görə localStorage-i yalnız import.meta.client true olanda oxuyur. Guard olmasa server throw edir və səhifə 500 cavabı verir.',
  },
  {
    title: 'Link onları yenidən işlətmir',
    caption:
      '/b-yə linkə klik yeni səhifəni brauzerdə render edir: page /b çap olunur, heç bir plugin isə yox. Brauzerin app-i tab qədər yaşayır.',
  },
  {
    title: 'Server: hər request-də. Brauzer: bir dəfə.',
    caption:
      'Bütün qayda budur. Plugin hər request-in ehtiyac duyduğu quruluş üçün yerdir (fetch client, formatter), request-lər arasında yaşamalı olan dəyərlər üçün isə heç vaxt.',
  },
]

export const legend = ['indi işləyir', 'sakit duran fayl və ya nəticə', 'lazım olan yerdə işlədi', 'yenidən işlədi', 'bu tərəfdə buraxıldı']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Plugin</Term> <Code>app/plugins</Code>-dəki funksiyadır və Nuxt onu app-i yaradarkən, istənilən səhifənin
          setup-ından əvvəl çağırır. Server-də Nuxt <em>hər request</em> üçün yeni app yaradır, ona görə hər plugin hər
          request-də bir dəfə işləyir. Brauzerdə app-i hydration zamanı bir dəfə yaradır, ona görə hər plugin hər tab-da
          bir dəfə işləyir və linklər onları heç vaxt yenidən işlətmir. Plugin-in <Code>provide</Code> altında qaytardığı{' '}
          <Code>useNuxtApp()</Code>-da <Code>$name</Code> olur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Fayl adına görə sıra">
            plugin-lər fayl adına görə, string kimi sıralanıb işləyir: <Code>01.</Code>, <Code>02.</Code> prefiksləri sıranı
            sabitləyir. <Code>10.x</Code> <Code>2.x</Code>-dən əvvəl gəlir, ona görə rəqəmləri sıfırla doldur.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Suffix tərəfi seçir">
            <Code>.client.ts</Code> yalnız brauzerdə, <Code>.server.ts</Code> yalnız server-də işləyir; suffix olmasa hər
            ikisində işləyir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="provide">
            <Code>{'{ provide: { money } }'}</Code> qaytar və hər komponent <Code>$money</Code> işlədə bilər. Yalnız{' '}
            <Code>.server</Code> plugin-in provide etdiyi dəyər brauzerdə yoxdur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Module scope paylaşılır">
            funksiyanın içindəki kod hər request-də işləyir; ondan kənardakı dəyişən server qədər yaşayır və hər ziyarətçi
            tərəfindən paylaşılır.{' '}
            <LessonLink course="nuxt" slug="state-and-payload">
              State dərsi
            </LessonLink>{' '}
            eyni sızmanı ref ilə göstərir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Request-ə aid state-i plugin funksiyasının içində (və ya useState-də) saxla, heç vaxt module scope-dakı dəyişəndə yox.',
            'Sıra vacib olanda plugin-ləri sıfırla doldurulmuş rəqəmlərlə adlandır (01, 02, 10).',
            'window, document və ya localStorage-ə toxunan kod .client plugin-ə və ya import.meta.client arxasına gedir.',
            'Komponentin brauzerdə də işlətdiyi heç nəyi .server plugin-dən provide etmə.',
            'Plugin-ləri ucuz saxla: server-də onlar hər request üçün, səhifə başlamazdan əvvəl işləyir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Adi plugin-də localStorage">
            Server-də <Code>window</Code> və işlək <Code>localStorage</Code> yoxdur. Onu guard-sız oxuyan plugin request
            zamanı throw edir və səhifə hər ziyarətçiyə <Code>500</Code> cavabı verir. Onu <Code>.client.ts</Code> adlandır
            və ya <Code>import.meta.client</Code>-i yoxla.
          </Trap>
          <Trap title="Async plugin-lər səhifəni saxlayır">
            Nəyisə await edən plugin (config fetch) hər request-də hər səhifəni o bitənə qədər gecikdirir. Bunun əvəzinə
            səhifədə <Code>useFetch</Code> ilə fetch et və ya müstəqil plugin-ləri <Code>parallel: true</Code> ilə işarələ.
          </Trap>
          <Trap title="Plugin faylında module scope">
            Faylın yuxarısındakı <Code>let user</Code> hər server prosesində bir dəfə yaradılır. İlk ziyarətçi onu doldurur,
            sonrakı hər ziyarətçi onun dəyərini oxuyur. Plugin-lər hər request-də yenidən işləyir; faylın yuxarı səviyyəsi
            isə yox.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real Nuxt 4.7 ilə build olunur (production build), Node server-i ilə verilir və headless Edge-də açılır.
            Sətirlər harada işlədiyinə görə işarələnib: <Code>server · </Code>, <Code>browser · </Code>; qalanını səhifəni
            iki dəfə request edən, açan və linkə klikləyən driver, <Code>run.js</Code> çap edir. Məqalədəki localStorage
            çökməsi də işlədildi: server 500 cavabı verdi.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu plugin-i approve edərdinmi? Əvvəl Ana, sonra Ben gəlir. Hər biri nə görür?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. user server-in bir dəfə yaratdığı module scope-da yaşayır. Ana-nın request-i onu doldurur, ??= onu saxlayır və Ben Ana-nın adını görür. Cookie-ni plugin funksiyasının içində oxu (və ya useState işlət) ki, hər request öz dəyərini alsın."
          />
          <Quiz
            filename="predict.js"
            question="Üç nömrələnmiş plugin. Hansı sıra ilə işləyirlər?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Nuxt plugin fayllarını adlarına görə rəqəm kimi yox, string kimi sıralayır: 1.config, 10.api, 2.auth. İstədiyin sıranı almaq üçün rəqəmləri doldur (01, 02, 10)."
          />
          <Quiz
            filename="predict.js"
            question="Region .server plugin-dən gəlir. Səhifə hər tərəfdə nə log edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="db.server.ts yalnız server-də işləyir, ona görə $region orada var. Brauzerdə plugin bundle-da belə yoxdur, ona görə hydration zamanı $region undefined-dir. Dəyəri useState və ya runtime config ilə göndər."
          />
        </div>
      </Section>
    </Article>
  )
}
