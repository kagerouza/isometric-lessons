import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "invoke vs send". Technical terms (invoke, handle, send, on, handler, listener, channel,
 * promise, reply, IPC…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Cavab verən handler',
    caption:
      'ipcMain.handle save kanalında invoke çağırışlarına cavab verən yeganə funksiyanı qeyd edir. Onun qaytardığı dəyər və ya promise cavab olur.',
  },
  {
    title: 'Kanala yalnız bir dənə',
    caption:
      'Eyni kanal üçün ikinci handle dərhal xəta atır. invoke-un tam bir cavabı var, ona görə yalnız bir handler-i ola bilər.',
  },
  {
    title: 'Mesajlar üçün listener-lər',
    caption:
      'ipcMain.on birtərəfli mesajları dinləyir. Bu event-dir: çoxlu listener əlavə edə bilərsən və heç biri göndərənə heç nə qaytarmır.',
  },
  {
    title: 'send heç nə qaytarmır',
    caption:
      'Səhifə ipcRenderer.send olan api.log("hi")-ni çağırır. O, dərhal undefined qaytarır: göndər və unut. Main mesajı alır və log edir.',
  },
  {
    title: 'Başqa kanalda cavab',
    caption:
      'send-ə cavab lazımdırsa, main onu event.reply ilə ayrı kanalda geri göndərməlidir və səhifə artıq onu dinləməlidir.',
  },
  {
    title: 'invoke cavabı gözləyir',
    caption:
      'api.save(7) ipcRenderer.invoke-dur. O, handler-in qaytardığı dəyərlə resolve olan promise qaytarır: request və response bir çağırışda.',
  },
  {
    title: 'Handler yoxdur, rejection',
    caption:
      'nope-u heç nə handle etmir, ona görə main xəta log edir və səhifənin promise-i reject olur. Kanal adındakı səhv invoke ilə yüksək səslə, send ilə isə səssizcə itir.',
  },
  {
    title: 'Əvvəl dinlə, sonra soruş',
    caption:
      'Main-dən başlamağı istəməzdən əvvəl səhifə progress-ə subscribe olur. Heç kim dinləməzdən əvvəl gələn mesaj həmişəlik itir (quiz 1).',
  },
  {
    title: 'Main birinci danışır',
    caption:
      'Main webContents.send ilə (burada soruşan səhifə olan event.sender) səhifəyə mesaj göndərir. Main progress-i, yeniləmələri və ya menyu kliklərini belə bildirir.',
  },
  {
    title: 'Hansını işlətməli',
    caption:
      'Səhifəyə cavab lazımdırsa və ya uğursuzluğu bilməlidirsə, invoke və handle işlət. Heç kimin gözləmədiyi bildirişlər üçün hər iki istiqamətdə send və on işlət.',
  },
]

export const legend = ['indi keçir', 'main-də qeyd olunub', 'cavab verilib', 'rədd olunub və ya uğursuz', 'geri heç nə gəlmədi']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          IPC-nin iki forması var. <Term>invoke və handle</Term> tam bir cavabı olan request-dir: səhifə handler-in
          qaytardığı dəyərlə resolve olan və ya onun xətası ilə reject olan promise alır. <Term>send və on</Term>{' '}
          birtərəfli mesajdır, event: istənilən sayda listener, cavab yoxdur, xəta geri gəlmir. Bir bağlantıdakı
          mesajlar göndərildiyi ardıcıllıqla çatır, amma hələ olmayan listener-i heç nə gözləmir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="invoke / handle">
            kanala bir handler (ikinci <Code>handle</Code> xəta atır). Cavab qaytarılan dəyərdir. Olmayan handler
            çağırışı reject edir: səhvlər görünür.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="send / on">
            <Code>send</Code> <Code>undefined</Code> qaytarır. Hər <Code>on</Code> listener-i işləyir. Cavaba ayrı kanal
            lazımdır (<Code>event.reply</Code>), heç kimin dinləmədiyi mesaj isə səssizcə atılır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Main-dən səhifəyə">
            <Code>webContents.send</Code> bir pəncərəyə mesaj göndərir. Səhifə onu preload-un qurduğu listener ilə alır;
            bu istiqamətdə invoke yoxdur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Səhifəyə nəticə lazım olanda və ya çağırışın uğursuz olduğunu bilməli olanda invoke və handle işlət.',
            'Heç kimin gözləmədiyi bildirişlər üçün send işlət: log-lar, analitika, main-in göndərdiyi progress.',
            'Soruşmazdan əvvəl subscribe ol: listener-i qeyd et, sonra cavabı başladan mesajı göndər.',
            'Səhifəyə açılışda lazım olan data üçün main-in onu load-da göndərməsi əvəzinə səhifə invoke ilə istəsin.',
            'Hər handle-ı açılışda bir dəfə qeyd et və pəncərə və ya komponent gedəndə listener-ləri sil (removeListener, once).',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Çox tez göndərmək">
            <Code>loadFile</Code> səhifə yüklənəndə resolve olur, onun kodu subscribe olanda yox. O an göndərilən mesaj
            səhifə bir az gec subscribe olarsa itir (quiz 1). Qoy səhifə özü soruşsun.
          </Trap>
          <Trap title="Handler-lər üst-üstə düşür">
            Async handler digər mesajları bloklamır: o await edərkən main növbəti mesajları emal etməyə davam edir (quiz
            3). Eyni data-nı dəyişən iki invoke bir-birinə qarışa bilər, eynən{' '}
            <LessonLink course="conc" slug="check-then-act">
              Check, then act
            </LessonLink>{' '}
            dərsindəki kimi.
          </Trap>
          <Trap title="Listener sızmaları">
            Komponent hər mount olanda <Code>ipcRenderer.on</Code> çağıran preload hər dəfə yeni listener əlavə edir.
            Açılmış API-dən unsubscribe funksiyası qaytar və onu çağır.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə bir gizli pəncərəsi olan real Electron 39 tətbiqidir. <Code>main · </Code> sətirləri main process,{' '}
            <Code>page · </Code> sətirləri səhifədir. Main-in xəta sətrinin altındakı stack frame-lər çıxarılıb.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? Main səhifə yüklənən kimi istifadəçinin settings-ini göndərir, səhifə isə öz açılış işindən sonra subscribe olur. Səhifə nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Mesaj heç kim dinləməzdən əvvəl gəldi və atıldı, ona görə səhifə default-unu saxlayır. Yavaş və ya sürətli maşında nəticə dəyişir. Səhifə hazır olanda invoke('settings') çağırsın."
          />
          <Quiz
            filename="predict.js"
            question="Main log üçün iki listener, get üçün iki handler qeyd edir. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="on event-dir, ona görə hər iki listener işləyir. handle kanala bir cavaba icazə verir, ona görə ikinci qeydiyyat xəta atır və birinci handler cavab verir."
          />
          <Quiz
            filename="predict.js"
            question="Səhifə a göndərir, yavaş handler-i b ilə invoke edir, sonra gözləmədən c göndərir. Main nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Mesajlar ardıcıllıqla çatır: a, sonra b, sonra c. Amma yavaş handler await edir və main b hələ işləyərkən c-ni emal edir. Çatma ardıcıllığı qorunur; bitmə ardıcıllığı yox."
          />
        </div>
      </Section>
    </Article>
  )
}
