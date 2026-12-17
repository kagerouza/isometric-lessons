import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "React DevTools: the Profiler". Technical terms (Profiler, commit, render, memo, props, hook,
 * state, flame chart, effect…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir state, dörd uşaq',
    caption: 'App sayğac saxlayır. Count onu göstərir; Footer onu işlətmir. Logo və Ad memo ilə bükülüb, ona görə props-ları əvvəlki ilə eynidirsə React onları ötürə bilər.',
  },
  {
    title: 'Bir click-i yaz',
    caption: 'Profiler-də record-a bas, +-a klik et, stop-a bas. Bu vaxt React hər commit-i DevTools hook-una bildirir; page.react.profile() click ətrafında eyni bildirişləri yazır.',
  },
  {
    title: 'Bir commit',
    caption: 'Bir click, bir state yeniləməsi, bir commit: Profiler-in yuxarısındakı qrafikdə bir sütun var. Bir click üçün bir neçə sütun adətən effect-in render-dən sonra state təyin etdiyini bildirir.',
  },
  {
    title: 'App: hook 0 dəyişib',
    caption: 'Component-i seç, “Why did this render?” cavab verir. App-in ilk hook-u, useState, yeni dəyər alıb. Yeniləmə buradan başladı; qalan hər şey bundan irəli gəlir.',
  },
  {
    title: 'Count: props dəyişib',
    caption: 'Count 0 əvəzinə n = 1 aldı. Bu render lazım idi: ekrandakı rəqəm dəyişdi. Dəyişmiş prop ilə render Profiler-in “gözlənildiyi kimi işləyir” deməsidir.',
  },
  {
    title: 'Logo: siyahıda yoxdur',
    caption: 'memo Logo-nun props-unu (yoxdur) əvvəlki ilə müqayisə etdi, bərabər tapdı və onu ötürdü. Profiler onu boz çəkir: “did not render”. Düzəltməli heç nə yoxdur.',
  },
  {
    title: 'Ad: memo, məğlub',
    caption: 'Ad da memo olunub, amma render oldu: props changed: onClose. () => setN(0) arrow-u App-in hər render-ində yeni funksiyadır, memo isə reference ilə müqayisə edir.',
  },
  {
    title: 'Footer: parent render oldu',
    caption: 'Footer-in nə props-u, nə state-i var; yalnız App render olduğu üçün işlədi. Burada zərərsizdir. Belə sətir yavaş olanda memo(Footer) onu silir; Ad üçün handler-i useCallback et.',
  },
]

export const legend = ['indi işdədir', 'sakit duran component və ya sətir', 'memo ilə ötürülüb, təkrar istifadə olunub', 'boş yerə render olunub', 'bu commit-in hissəsi deyil']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          React hər dəfə yeniləməni səhifəyə tətbiq edəndə <Term>commit</Term> edir və hər commit-i DevTools hook-una
          bildirir. <Term>Profiler</Term> sən klik edərkən bu bildirişləri yazır, sonra onları bir-bir commit-lərlə
          göstərir: hansı component-lər render oldu, hər biri nə qədər çəkdi və settings-də “Record why each component
          rendered” açıq olanda <Term>niyə</Term>. Təxmin etmir: hər component-in props və hook-larını əvvəlki
          commit-dəki dəyərləri ilə müqayisə edir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="hook N changed">
            bu component-in öz state-i dəyişib. Yeniləmə buradan başlayır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="props changed: x">
            parent x üçün başqa dəyər ötürüb. x həqiqətən dəyişibsə lazımdır; x eyni məzmunlu yeni obyekt və ya
            funksiyadırsa, boş yerədir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="parent rendered">
            onunla bağlı heç nə dəyişməyib: yuxarıdakı component render olduğu üçün işləyib. Ucuzdursa normaldır; sətir
            yavaşdırsa memo üçün namizəddir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="mounted / did not render">
            ilk render, ya da ötürülüb: memo props-u bərabər tapıb, ona görə sətir bozdur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Yazını oxumaq">
        <p>
          Yavaş hiss olunan ən kiçik qarşılıqlı əlaqəni yaz, bütöv sessiyanı yox, bir click-i. Yuxarı sağdakı commit
          sütunları hər commit üçün biridir; hündürlükləri vaxtdır. Ən hündürünü seç, sonra flame chart-ı (kim render oldu,
          iç-içə) və ya ranked chart-ı (ən yavaşı birinci) oxu. Niyə render olduğunu görmək üçün component-ə klik et. Sonra
          qərar ver: lazımi, amma yavaş render render xərci problemidir; lazımsız render props və ya struktur problemidir.
          React-in nə vaxt yenidən render etdiyinin qaydaları{' '}
          <LessonLink course="react" slug="why-rerender">
            component-lər niyə yenidən render olunur
          </LessonLink>{' '}
          dərsində, düzəlişlər isə{' '}
          <LessonLink course="react" slug="memoization">
            memoization
          </LessonLink>{' '}
          dərsindədir; bu dərs Profiler-in artıq hesabladığı cavabı oxumaq haqqındadır.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Yazmazdan əvvəl Profiler settings-də “Record why each component rendered”-i aç.',
            'Bir qarşılıqlı əlaqə yaz, sonra ən hündür commit sütunundan başla.',
            'memo əlavə etməzdən əvvəl səbəbi oxu: memo olunmuş component-də “props changed” hər render-də yeni obyekt və ya funksiya ötürüldüyünü bildirir.',
            '“props changed: onX”-i memo-nu silməklə yox, sabit funksiya ilə (useCallback və ya onu kənara çıxarmaqla) düzəlt.',
            'Heç nəyə başa gəlməyən “parent rendered” sətirlərinin arxasınca qaçma; düzəlişdən sonra yenidən yaz və müqayisə et.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Heç vaxt ötürməyən memo">
            memo hər prop-u <Code>Object.is</Code> ilə müqayisə edir. Inline <Code>{'() => …'}</Code>, <Code>{'{…}'}</Code>{' '}
            və ya <Code>[…]</Code> hər render-də yenidir, ona görə Profiler hər dəfə “props changed” göstərir və memo yalnız
            bir müqayisə əlavə edir. Quiz 3 məhz bu PR-dır.
          </Trap>
          <Trap title="Development build-lər daha yavaşdır">
            Development build-dən gələn vaxtlara React-in dev yoxlamaları daxildir. Hansı component-lərin render olduğuna
            və niyə olduğuna inan; rəqəm deməzdən əvvəl müddətləri production build-də (react-dom-un profiling build-i ilə)
            yenidən ölç.
          </Trap>
          <Trap title="Bir click üçün iki commit">
            Render-dən sonra state təyin edən effect birincidən dərhal sonra ikinci commit yaradır. Profiler iki sütun
            göstərir; ikincinin səbəbi effect-in təyin etdiyi hook-u adlandırır.
          </Trap>
          <Trap title="Console-un göstərdiyi">
            Nümunə headless Edge-də localhost:5300-də işləyir. <Code>open(…, {'{ react: true }'})</Code>{' '}
            <Code>__REACT_DEVTOOLS_GLOBAL_HOOK__</Code>-a, extension-ın işlətdiyi global-a stand-in qurur; bu extension-ın
            özü deyil. React hər commit-də stand-in-in <Code>onCommitFiberRoot</Code>-unu çağırır;{' '}
            <Code>page.react.profile()</Code> callback zamanı edilən commit-ləri saxlayır və render olunan hər fiber-i
            əvvəlki versiyası ilə müqayisə edir. Müddət çap etmir, yalnız kimin render olduğunu və niyə.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="İki click yazılıb. Profiler hər commit üçün nə deyir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="İki click, iki commit. Badge birincidə görünür, ona görə səbəbi mounted-dir; ikincidə o artıq var və yalnız App render olduğu üçün render olur."
          />
          <Quiz
            filename="predict.js"
            question="Footer indi memo olunub, onClose isə useCallback-dən gəlir. Click-də hansı component-lər render olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Yalnız yeniləmənin özü və rəqəmi göstərən component. MemoFooter-in props-u yoxdur, close isə hər render-də eyni funksiyadır, ona görə memo həm Ad-ı, həm Footer-i ötürür: onların sətirləri bozdur."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiq edərdinmi? Footer-i yenidən render olmasın deyə memo ilə bükür."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. links hər render-də yeni array literal-dır, ona görə memo dəyişmiş prop görür və Footer yenə render olur. Array-i App-dən kənara (modul sabitinə) çıxar və Footer sətri yox olur."
          />
        </div>
      </Section>
    </Article>
  )
}
