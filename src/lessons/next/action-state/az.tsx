import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "useActionState and useOptimistic". Technical terms (hook, transition, state,
 * prop, optimistic, isPending, Server Action, response, revalidate, form, reset, digest…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Form-u iki hook bürüyür',
    caption:
      'Səhifə todos-u server-dən ötürür. useOptimistic hələlik onları olduğu kimi qaytarır, useActionState isə ilkin state { error: null }, form üçün run funksiyası və isPending = false qaytarır.',
  },
  {
    title: 'Submit run-ı çağırır',
    caption:
      '"walk dog" yaz və Add-ə bas. Form-un action-u run-dır, ona görə React wrapper-i transition içində əvvəlki state və FormData ilə çağırır.',
  },
  {
    title: 'Optimistic item birinci çəkilir',
    caption:
      'addShown todos prop-unun üstünə "walk dog (saving)" qoyur və isPending true olur. Hər ikisi eyni paint-də, klikdən təxminən 30 ms sonra, server-ə bir bayt da çatmamış görünür.',
  },
  {
    title: 'Action-ı çağırmaq POST-dur',
    caption:
      'Client-dəki addTodo(prev, form) stub-dır: arqumentləri Next-Action header-ində action id ilə səhifənin URL-inə post edir və cavabı gözləyir.',
  },
  {
    title: 'Server bir saniyə çəkir',
    caption:
      'Qəsdən qoyulmuş wait(1000) yavaş database-i əvəz edir. Bütün o saniyə ərzində siyahı təxmini göstərir, button isə disabled qalır.',
  },
  {
    title: 'Düzgündür: saxla və revalidate et',
    caption: '"walk dog" uzunluq yoxlamasından keçir. Action onu push edir, log yazır və /-i revalidate edir, ona görə response yeni todos prop-u daşıyacaq.',
  },
  {
    title: 'Bir cavab, iki nəticə',
    caption:
      'Tək RSC response hər ikisini gətirir: useActionState üçün qaytarılan { error: null } dəyərini və iki todo ilə yenidən render olunmuş səhifəni.',
  },
  {
    title: 'Transition bitir',
    caption:
      'React hər şeyi birdən commit edir: yeni prop gəlir, optimistic qat atılır, isPending false olur və form reset olunur. "walk dog" artıq realdır və arada heç nə yanıb-sönmədi.',
  },
  {
    title: 'İndi "ok" göndər',
    caption: 'Eyni yol: "ok (saving)" dərhal görünür və button disabled olur. Client hələ server-in onu rədd edəcəyini bilə bilməz.',
  },
  {
    title: 'Server error qaytarır',
    caption:
      'İki simvol yoxlamadan keçmir, ona görə action push və revalidate etmədən { error } qaytarır. Response body yalnız o dəyərdir: yeni ağac yox, x-action-revalidated yox.',
  },
  {
    title: 'Geri qaytarıldı, error göstərildi',
    caption:
      'Transition todos prop-u dəyişmədən bitir, ona görə optimistic item sadəcə yox olur. state.error mesajı render edir, input isə boşdur: action uğursuz olsa da React form-u reset etdi.',
  },
]

export const legend = ['optimistic / indi işləyir', 'təsdiqlənib / brauzerdə', 'şəbəkədə', 'boş', 'geri qaytarıldı']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Server Action çağırışı gediş-gəliş tələb edir və bu iki hook onun ərzində istifadəçinin nə gördüyünü həll edir.
          Hər ikisi eyni <Term>transition</Term>-dan asılıdır: o form action-ı çağıranda başlayır və response tətbiq
          olunanda bitir. Optimistic olan hər şey yalnız o pəncərənin içində yaşayır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="useOptimistic">
            öz input-unu (burada <Code>todos</Code> prop-u) və transition zamanı əlavə olunan təxminləri qaytarır.
            Transition bitəndə təxminlər atılır və prop-un indiki halını görürsən, təsdiqlənib-təsdiqlənməməsindən asılı
            olmayaraq.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="useActionState">
            action-ı bürüyür ki, o əvvəlki state-i alsın, <Code>{'<form action>'}</Code> üçün <Code>run</Code>{' '}
            funksiyası verir və server-in qaytardığını saxlayır: validation error-ları üçün yer.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="isPending">
            klikdən response tətbiq olunana qədər true. Bu vaxt köhnə state ekranda qalır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Optimistic setter-i action-ın (və ya başqa transition-ın) içində çağır; təxmin isPending = true ilə eyni paint-də görünür.',
            'Transition bitəndə optimistic dəyərlər atılır. Action revalidate edibsə, yeni prop artıq real item-i saxlayır; etməyibsə, təxmin sadəcə yox olur.',
            <>
              Gözlənilən error-ları data kimi qaytar (<Code>{'{ error }'}</Code>). Onda response yalnız o dəyəri daşıyır,{' '}
              <Code>state</Code> isə onu göstərir.
            </>,
            'state növbəti action işləyəndə son dəyərini saxlayır; yalnız action qayıdanda dəyişir.',
            'React işlətdiyi hər action-dan sonra form-u reset edir, action uğurlu olsun və ya error qaytarsın.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Throw etmək qaytarmaq deyil">
            Production build-də throw olunan error brauzerə mesajsız, yalnız digest ilə çatır. <Code>error.tsx</Code>{' '}
            olmadığı üçün bütün səhifə “This page couldn’t load” oldu. Bug-lar üçün throw et; istifadəçinin düzəldə
            biləcəyi hər şey üçün <Code>{'{ error }'}</Code> qaytar.
          </Trap>
          <Trap title="Rədd olunan input silinir">
            Avtomatik form reset error qaytaranda da istifadəçinin yazdığını təmizləyir. Göndərilən dəyəri də qaytar və
            onu input-un <Code>defaultValue</Code>-su kimi işlət; üçüncü quiz bunun işlədiyini göstərir.
          </Trap>
          <Trap title="Optimistic key-lər əvəzlənmədən sağ çıxmalıdır">
            Təxmin və təsdiqlənmiş item fərqli array elementləridir. Burada hər <Code>{'<li>'}</Code> mətni ilə key
            alır, təxminin mətninə isə “ (saving)” əlavə olunub, ona görə real item gələndə React yeni element mount
            edir. Element state saxlayırsa və ya animasiya olunursa, təxminlərə server-in işlədəcəyi id-ni ver.
          </Trap>
        </Traps>
        <p className="mt-6 text-muted">
          Output-dakı vaxtlar playwright run-larından yuvarlaqlaşdırılıb: təxmin klikdən təxminən 30 ms sonra, nəticə
          1010–1060 ms sonra çəkildi.
        </p>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Əvvəl error, sonra düzgün submit. Köhnə error qalırmı?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="useActionState state-i yalnız action qayıdanda əvəz edir. Qeydə alınan state-lər: walk dog (saving), Adding… və Too short birlikdə, sonra error-suz walk dog."
            filename="TodoForm.tsx"
          />
          <Quiz
            question="Action qaytarmaq əvəzinə throw edir. İstifadəçi nə görür?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Response 500-dür. Client onu render zamanı yenidən throw edir, production React mesajı atır, error.tsx olmadığı üçün root boundary səhifəni əvəz edir. Optimistic item da qalan hər şeylə birlikdə gedir."
            filename="actions.ts"
          />
          <Quiz
            question="Mətni də qaytar və defaultValue kimi işlət. Input-da nə olur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Form yenə reset olunur, amma reset hər input-u defaultValue-suna qaytarır, o isə indi rədd olunan mətndir. Error-dan sonra qeydə alınan state: input ok, p Too short."
            filename="TodoForm.tsx"
          />
        </div>
      </Section>
    </Article>
  )
}
