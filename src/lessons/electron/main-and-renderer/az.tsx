import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Main and renderer". Technical terms (main, renderer, process, preload, IPC, DOM, Node,
 * Chromium, global, pid…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Main Node proqramıdır',
    caption:
      'Electron əvvəlcə main.js-i main process-də işə salır. process.type browser deyir: bu, tətbiqə, onun pəncərələrinə və əməliyyat sisteminə sahib olan process-dir.',
  },
  {
    title: 'Node var, səhifə yox',
    caption:
      'Main-də require və bütün Node var: fayllar, şəbəkə, child process-lər. window object-i və DOM yoxdur. Özü heç nə çəkmir.',
  },
  {
    title: 'Main tətbiqin harada olduğunu bilir',
    caption:
      '__dirname tətbiq qovluğudur, ona görə main yanındakı preload.js və index.html-i tapa bilir. main.js-in başında təyin olunmuş secret global-ı da main-dədir.',
  },
  {
    title: 'Pəncərə yeni process-dir',
    caption:
      'new BrowserWindow renderer process işə salır, browser tab-ı kimi ayrı Chromium process-i, loadFile isə index.html-i ona yükləyir.',
  },
  {
    title: 'Səhifədə Node yoxdur',
    caption:
      'Səhifədə require və process undefined-dır. Electron 5-dən bəri nodeIntegration default olaraq sönülüdür, ona görə səhifə kodu adi browser kodudur.',
  },
  {
    title: 'Səhifədə DOM var',
    caption: 'Səhifədə olan isə browser tab-ında olan hər şeydir: document, fetch, localStorage, DOM.',
  },
  {
    title: 'Global-lar evdə qalır',
    caption:
      'secret main-də global-dır və səhifə onu görə bilmir. İki process heç bir dəyişəni paylaşmır: səhifəyə lazım olan hər şey ona göndərilməlidir.',
  },
  {
    title: 'Diskdən yüklənib, yenə web səhifədir',
    caption:
      'Səhifə server-dən yox, file: URL-dən gəlib. Haradan yükləndiyi ona Node vermir; səhifə yenə də sandbox-dakı web məzmunudur.',
  },
  {
    title: 'Main-dən soruşmaq',
    caption:
      'Main-dən nəsə öyrənmək üçün səhifə preload-un qurduğu körpü ilə soruşur. Main öz Chromium versiyası ilə cavab verir: səhifəninki ilə eynidir, çünki hər ikisi bir Electron build-ində işləyir.',
  },
  {
    title: 'İki pid',
    caption:
      'Səhifə done deyəndə main göndərənin process id-sini özününkü ilə müqayisə edir: fərqlidir. Səhifədəki crash və ya sonsuz dövr main-in yaddaşını korlaya bilməz.',
  },
]

export const legend = ['indi baş verir', 'main-də var', 'səhifədə var', 'səhifədə yoxdur', 'boş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Electron tətbiqi <Term>bir Node process və bir browser-dir</Term>. Main process bütün Node ilə sənin{' '}
          <Code>main.js</Code>-ini işlədir və tətbiqə sahibdir: pəncərələr, menyular, fayllar, əməliyyat sistemi. Hər
          pəncərə renderer process-dir, DOM-u olan və Node-u olmayan, tam browser tab-ı kimi Chromium səhifəsi. Onlar
          yaddaş paylaşmır. Birinin digərindən istədiyi hər şey IPC ilə, mesaj kimi keçir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Main process">
            tətbiqə bir dənə, <Code>process.type === 'browser'</Code>. Node API-ləri, Electron-un app və pəncərə
            API-ləri, DOM yoxdur. Bloklansa, bütün pəncərələr cavab verməyi dayandırır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Renderer process">
            təxminən hər pəncərəyə bir dənə, browser tab-ı kimi sandbox-da. Yalnız web API-ləri; <Code>require</Code>{' '}
            və <Code>process</Code> default olaraq undefined-dır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Preload">
            renderer-də səhifədən əvvəl bir neçə Electron API-si ilə işləyən script. Səhifənin main-dən nə istəyə
            biləcəyinə o qərar verir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Node tələb edən işi (fayllar, database-lər, secret-li şəbəkə) main-də və ya utility process-də saxla, heç vaxt səhifədə yox.',
            'nodeIntegration-u sönülü, contextIsolation-u açıq saxla (default-lar). Xətanı yox etmək üçün onları geri açma.',
            'Səhifəyə veb sayt kimi bax: o, şeyləri göstərir və ehtiyacı olanı kiçik API ilə main-dən istəyir.',
            'State-i göndərərək paylaş. Main-dəki global heç bir pəncərəyə görünmür.',
            'Main-i yüngül saxla: o, tətbiqin event loop-unu bütün pəncərələr üçün birdən işlədir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="“require is not defined”">
            İnternetdə tapılan adi tələsik düzəliş <Code>nodeIntegration: true</Code> və{' '}
            <Code>contextIsolation: false</Code>-dur. İşləyir və səhifəyə inject olunmuş istənilən script-i main qədər
            güclü edir.{' '}
            <LessonLink course="electron" slug="node-in-the-page">
              Səhifədə Node
            </LessonLink>{' '}
            dərsinə bax.
          </Trap>
          <Trap title="Köhnə tutorial-lar">
            Electron 5-dən əvvəl səhifələrdə default olaraq Node var idi və bir çox nümunə hələ də səhifədə{' '}
            <Code>require</Code> və ya Electron 14-də silinmiş <Code>remote</Code> modulunu işlədir. Onlardan yazılan kod
            bu gün işləmir və ya yalnız kimsə default-ları zəiflətdiyi üçün işləyir.
          </Trap>
          <Trap title="Səhifəni reload etmək">
            Reload və ya crash renderer-i yenidən başladır: onun dəyişənləri sıfırdan başlayır, main isə state-ini
            saxlayır (quiz 3). Sağ qalmalı olan state-i main-də və ya diskdə saxla.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə bir gizli pəncərəsi olan real Electron 39 tətbiqidir. <Code>main · </Code> sətirləri main process,{' '}
            <Code>page · </Code> sətirləri səhifənin console-udur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? O, settings faylını birbaşa səhifədən yükləyir, çünki Electron tətbiqində Node var. Səhifə nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Səhifədə require yoxdur, ona görə heç nə oxumadan xəta atır. Faylı main-də oxu və preload ilə getSettings() aç. Bunu işlətmək üçün nodeIntegration-u yenidən açma."
          />
          <Quiz
            filename="predict.js"
            question="İki pəncərə eyni səhifəni yükləyir və hər biri global-da sayır. Main nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Hər pəncərə öz window object-i olan ayrı renderer-dir, ona görə hər biri sıfırdan sayır. Bir tətbiqin iki pəncərəsi main aralarında ötürmədikcə heç nə paylaşmır."
          />
          <Quiz
            filename="predict.js"
            question="Səhifə global-da sayır və main-ə deyir; main də sayır, sonra səhifəni bir dəfə reload edir. Main nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Reload səhifənin global-larını atdı, ona görə yenə 1 sayır. Reload main-ə toxunmur, ona görə onun sayı 2-yə çatır."
          />
        </div>
      </Section>
    </Article>
  )
}
