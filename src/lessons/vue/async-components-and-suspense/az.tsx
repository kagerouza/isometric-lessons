import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Async components and Suspense". Technical terms (async component, Suspense, setup, loader,
 * fallback, slot, render, promise, chunk…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Komponent yox, wrapper',
    caption:
      "defineAsyncComponent ilk dəfə render olunanda loader-i çağıracaq kiçik komponent qaytarır. Hələ heç nə yüklənmir. Real app-da loader () => import('./Chart.vue')-dur, öz chunk-ı.",
  },
  {
    title: 'Async setup',
    caption:
      'Stats-ın async setup()-ı var: promise qaytarır, ona görə Vue promise resolve olana qədər onu render edə bilmir. Bunu gözləməyi yalnız yuxarıdakı Suspense bilir.',
  },
  {
    title: 'Suspense ekrandan kənarda render edir',
    caption:
      'Mount zamanı Suspense default slot-unu yaddaşda render edir. Stats setup-ına başlayır, Chart loader-ini çağırır. Hər resolve olmamış hissə pending sayılır; səhifə bu müddətdə #fallback slot-unu alır.',
  },
  {
    title: 'Səhifə fallback-i göstərir',
    caption: 'html() real DOM-u oxuyur: yalnız spinner. Default slot var, amma ondan heç nə səhifəyə qoyulmayıb.',
  },
  {
    title: 'Bir hissə hazırdır, hələ gözləyir',
    caption:
      'Stats-ın await-i bitir və setup-ı render funksiyası qaytarır. Chart hələ yüklənir, ona görə Suspense spinner-i saxlayır. O birincini yox, içindəki hər async hissəni gözləyir.',
  },
  {
    title: 'Loader resolve olur',
    caption:
      'finish() loader-in promise-ini komponentlə resolve edir. Chunk gələndə import() məhz bunu edir. Wrapper onu cache-də saxlayır: sonrakı Chart-lar loader-i bir daha çağırmır.',
  },
  {
    title: 'Hər şey birdən yerinə keçir',
    caption:
      'Pending heç nə qalmayanda Suspense hazır ağacı bir dəfəyə səhifəyə köçürür, fallback-i silir və resolve emit edir. İstifadəçi heç vaxt yarım səhifə görmür.',
  },
  {
    title: 'Hazır səhifə',
    caption: 'Hər iki hissə DOM-dadır. Suspense fallback-i yalnız root məzmunu suspend olan yeni bir şeylə əvəz olunsa yenidən göstərərdi.',
  },
]

export const legend = ['indi işləyir', 'gözləyir, pending', 'resolve olub, göstərilir', 'yer tutan əvəzedici', 'hələ yüklənməyib']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Komponenti iki şey gözlədə bilər. <Code>defineAsyncComponent(loader)</Code> kodu hələ yüklənməmiş komponenti
          bükür: wrapper ilk render-də loader-i çağırır və qaytardığını cache-də saxlayır. <Code>async setup()</Code>{' '}
          render state-i yerinə promise qaytarır. <Term>Suspense</Term> hər ikisini gözləyən sərhəddir: default slot-unu
          ekrandan kənarda render edir, içindəki hər resolve olmamış hissəni sayır, bu müddətdə <Code>#fallback</Code>{' '}
          göstərir və say sıfıra çatanda bütün ağacı yerinə qoyur. React-in <Code>Suspense</Code>-i eyni rolu oynayır;
          Vue-da o hələ experimental kimi işarələnib.
        </p>
        <KeyList>
          <KeyItem swatch="bg-neutral" name="Lazy">
            loader komponent ilk dəfə render olunanda bir dəfə işləyir; sonrakı hər instance nəticəni təkrar işlədir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Ya hamısı, ya heç nə">
            Suspense slot-undakı hər async hissəni gözləyir, sonra onları birlikdə göstərir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Fallback">
            o vaxta qədər yer tutur. Suspense olmadan async komponent öz loadingComponent-ini göstərir, ya da heç nə.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Xətalar">
            reject olan setup və ya loader adi xətadır: onu sərhəddən yuxarıda <Code>onErrorCaptured</Code> ilə tut, yoxsa
            istifadəçi boş yer görür.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Ağır, nadir göstərilən komponentləri defineAsyncComponent(() => import(...)) ilə ayır; kiçikləri əsas bundle-da saxla.',
            'async setup()-ı olan hər komponenti Suspense altına qoy və Suspense-ə #fallback ver.',
            'Xətaları idarə et: async komponentdə errorComponent və timeout, və ya error state render edən parent-də onErrorCaptured.',
            'Suspense-i gözləmənin istifadəçi üçün mənalı olduğu yerə qoy: bütün app-ın ətrafına bir dənə yox, hər panelə bir.',
            'Suspense-ə experimental kimi bax: development-də bildiriş çap edir və API-si dəyişə bilər.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Suspense-siz async setup">
            Vue Suspense sərhədi tapılmadığını xəbərdar edir və komponentin yerində boş comment render edir. Səhifədə heç
            nə istifadəçiyə bunu demir.
          </Trap>
          <Trap title="Uğursuz yükləmə uğursuz qalır">
            Loader reject olarsa (deploy-dan sonra 404 verən chunk), həmin instance errorComponent-ində qalır, ya da boş.
            Loader-i yalnız növbəti mount yenidən çağırır. Yerində yenidən cəhd üçün options-da{' '}
            <Code>onError(err, retry, fail)</Code> işlət.
          </Trap>
          <Trap title="await-dən sonra hook-lar">
            <Code>async setup()</Code>-da hook və watcher-ləri ilk <Code>await</Code>-dən əvvəl qeyd et. Await-dən sonra cari komponenti
            yalnız <Code>{'<script setup>'}</Code> bərpa edir: onun compiler-i hər await-i bükür.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node-da real Vue 3.5 ilə, səhifə kimi jsdom ilə işləyir. Vue-nun Suspense-in experimental olduğu
            barədə bir dəfəlik bildirişi burada console-dan çıxarılıb. Loader-in promise-i <Code>import()</Code>-u əvəz etmək üçün əl ilə resolve olunur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bunu approve edərdinmi? User API 503 cavab verir. Səhifə nə göstərir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Reject olan await setup-ı xəta atmağa məcbur edir. Onu heç nə tutmur, ona görə Vue onu log edir və slot boş comment render edir: spinner yox olur və istifadəçi boş yer görür. Onu onErrorCaptured ilə tut və error state render et."
          />
          <Quiz
            filename="predict.js"
            question="Üç MapView komponenti bir async tərifi bölüşür. Nə çap olunur və loader neçə dəfə işləyir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Suspense və loadingComponent olmadan hər wrapper yüklənərkən boş comment render edir. Loader bir dəfə işləyir; digər ikisi eyni promise-i gözləyir. Sonra üçü də yüklənmiş komponenti render edir."
          />
          <Quiz
            filename="predict.js"
            question="Feed-in setup-ı await-dən sonra xəta atır. Parent-də onErrorCaptured var. Səhifə nə göstərir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xəta parent-in onErrorCaptured-ına qədər qalxır, o mesajı saxlayır və onu orada dayandırmaq üçün false qaytarır. err indi doludur, ona görə v-if Suspense-i xəta mesajı ilə əvəz edir."
          />
        </div>
      </Section>
    </Article>
  )
}
