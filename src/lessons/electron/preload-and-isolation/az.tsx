import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Preload and context isolation". Technical terms (preload, context isolation, contextBridge,
 * sandbox, renderer, built-in, proxy, IPC, DOM…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Preload-u olan pəncərə',
    caption:
      'Main preload script-i və contextIsolation açıq (default) olan pəncərə açır. Preload renderer-də səhifənin öz kodundan əvvəl işləyir.',
  },
  {
    title: 'Kiçik require',
    caption:
      'Preload-da require var, amma Electron 20-dən bəri pəncərələr default olaraq sandbox-dadır, ona görə o yalnız electron və bir neçə modul alır. require("fs") burada uğursuz olur.',
  },
  {
    title: 'Preload-un öz dünyası',
    caption:
      'Preload window.token-i təyin edir və Array.prototype.join işlədən tag() yazır. Isolation açıq olanda onun window-u və built-in-ləri özünün nüsxəsidir.',
  },
  {
    title: 'Körpüdən keçmək',
    caption:
      'exposeInMainWorld api-nin nüsxəsini səhifənin dünyasına qoyur. Funksiyalar preload-a geri çağıran proxy-lərə çevrilir; səhifənin aldığı object frozen-dir.',
  },
  {
    title: 'Səhifə token-i görmür',
    caption:
      'Səhifə və preload DOM-u paylaşır, JavaScript-i yox. Preload-un dünyasında təyin olunmuş window.token səhifənin dünyasında undefined-dır.',
  },
  {
    title: 'Built-in-i sındırmaq',
    caption:
      'Səhifə, düşmən script-in edə biləcəyi kimi, Array.prototype.join-i dəyişir. Onun öz array-ləri sınıb, amma tag() hələ də preload-un join-i ilə işləyir və [ok] qaytarır.',
  },
  {
    title: 'Funksiyanı əvəz etmək',
    caption:
      'Səhifə api.tag-ı öz funksiyası ilə dəyişməyə çalışır. Açılmış object frozen-dir, ona görə mənimsətmə nəzərə alınmır və real tag() cavab verməyə davam edir.',
  },
  {
    title: 'Bir DOM, iki dünya',
    caption:
      'Preload səhifəni yenə oxuya bilir: DOMContentLoaded-da h1-i tapır. Isolation sənədi yox, JavaScript object-lərini ayırır.',
  },
  {
    title: 'Isolation sönülü',
    caption:
      'Main contextIsolation: false ilə ikinci pəncərə açır. İndi preload və səhifə bir dünyada işləyir və preload api-ni birbaşa window-a qoyur.',
  },
  {
    title: 'Hər şey o tərəfə çatır',
    caption:
      'Eyni səhifə indi token-i oxuyur, ortaq join vasitəsilə preload-un tag()-ını sındırır və api.tag-ı əvəz edir. Preload-un saxladığı hər şeyi səhifənin script-ləri də saxlayır.',
  },
]

export const legend = ['indi baş verir', 'preload-un özününkü', 'ayrı saxlanılıb / təhlükəsiz', 'o tərəfə çatıb və ya korlanıb', 'boş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Preload renderer-in içində, səhifədən əvvəl, səhifədən bir az artıq güclə işləyir: IPC ilə main-lə danışa
          bilir. <Term>Context isolation</Term> ona öz JavaScript dünyasını verir: öz <Code>window</Code>-u,{' '}
          <Code>Array.prototype</Code> kimi öz built-in-ləri. Səhifə və preload DOM-u paylaşır, başqa heç nəyi yox,{' '}
          <Code>contextBridge.exposeInMainWorld</Code>-un o tərəfə ötürdüyündən başqa.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="contextBridge">
            adi dəyərləri kopyalayır, funksiyaları isə preload-a gedən proxy-lərə bükür. Açılmış object səhifədə
            frozen-dir və səhifənin etdiyi dəyişikliklər preload-un nüsxəsinə çatmır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Sandbox">
            Electron 20-dən bəri default olaraq açıqdır: Electron 45-də preload-un <Code>require</Code>-ı yalnız{' '}
            <Code>electron</Code>-u alır (köhnə versiyalar <Code>events</Code>, <Code>timers</Code> və <Code>url</Code>-ə
            də icazə verirdi), <Code>fs</Code> və ya <Code>path</Code>-i heç vaxt. Node işi main-ə aiddir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Isolation sönülü">
            hər ikisi üçün bir dünya. Səhifə preload-un <Code>window</Code>-a qoyduğu hər şeyi oxuya və preload-un
            kodunun çağırdığı built-in-ləri yenidən təyin edə bilər.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'contextIsolation və sandbox-u açıq saxla. Tutorial onlardan birini söndürməyi deyirsə, başqa tutorial tap.',
            'contextBridge ilə funksiyalar aç, heç vaxt səhifənin dəyişməli olduğu state-i olan object-lər yox.',
            'Secret-ləri və Node işini main-də saxla; preload yalnız çağırışları IPC ilə ötürməlidir.',
            'Səhifənin açılmış funksiyaya ötürdüyü arqumentlərə etibarsız input kimi bax.',
            'process.contextIsolated-i test-də və ya açılışda yoxla ki, onu söndürən config dəyişikliyi görünsün.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Açılmış object-ə yazmaq">
            Səhifədə <Code>api.config.debug</Code>-a mənimsətmə strict mode-dan kənarda səssizcə uğursuz olur və preload
            onu heç vaxt görmür (quiz 1). Əvəzinə <Code>setDebug(on)</Code> kimi funksiya aç.
          </Trap>
          <Trap title="Callback-lər burada işləyir, IPC-də yox">
            contextBridge funksiyaları proxy edir, ona görə <Code>api.onTick(cb)</Code> işləyir. Eyni funksiya{' '}
            <Code>ipcRenderer.invoke</Code> ilə ötürüləndə uğursuz olur, çünki IPC structured clone ilə kopyalayır (quiz
            3 və{' '}
            <LessonLink course="electron" slug="what-crosses-ipc">
              IPC-dən nə keçir
            </LessonLink>
            ).
          </Trap>
          <Trap title="“module not found: path”">
            Sandbox-dakı preload-da <Code>path</Code> və <Code>fs</Code> yoxdur. Onları geri almaq üçün sandbox-u
            söndürmək preload-a çatan hücumçuya bütün Node-u verir. İşi main-də et.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə növbə ilə iki gizli pəncərə açan real Electron 39 tətbiqidir. Həm preload, həm səhifə pəncərənin
            console-una yazır, ona görə hər ikisi <Code>page · </Code> kimi çap olunur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? Səhifə api.config.debug-ı təyin edərək debug log-u açır, preload isə onu oxuyur. Nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Səhifə config-in frozen nüsxəsini aldı, ona görə mənimsətmə nəzərə alınmır və preload-un öz config-i heç vaxt dəyişmir. setDebug(on) funksiyası aç və arqumentini yoxla."
          />
          <Quiz
            filename="predict.js"
            question="Sandbox-dakı preload (default) üç modulu require etməyə çalışır. Nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Electron 45-də sandbox-dakı preload yalnız electron-u require edə bilir. events (köhnə versiyalarda icazəli idi) və fs ikisi də xəta atır, ona görə qalan hər şey IPC ilə main-dən gəlməlidir."
          />
          <Quiz
            filename="predict.js"
            question="Səhifə iki açılmış funksiyaya callback ötürür: biri onu preload-da çağırır, digəri main-ə göndərir. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="contextBridge funksiyaları dünyalar arasında proxy edir, ona görə callback iki dəfə işləyir. IPC arqumentləri funksiyaları rədd edən structured clone ilə kopyalayır, ona görə invoke reject olur."
          />
        </div>
      </Section>
    </Article>
  )
}
