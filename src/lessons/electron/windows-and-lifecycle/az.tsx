import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Windows and lifecycle". Technical terms (window-all-closed, before-quit, will-quit, quit,
 * close, closed, preventDefault, MessageChannelMain, port, tray, dock…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Pəncərələr bağlananda nə etməli',
    caption:
      'Main window-all-closed-u dinləyir. Dinləmək default-u əvəz edir, ona görə handler qərar verir: tətbiqlərin dock-da qaldığı macOS-dan başqa hər yerdə quit.',
  },
  {
    title: 'Quit event-ləri',
    caption:
      'Çıxışın öz event-ləri var: before-quit, hər pəncərə bağlanandan sonra will-quit, sonra quit. Main hər birini log edir.',
  },
  {
    title: 'İki pəncərə, birində saxlanmamış iş',
    caption:
      'Main editor və tools pəncərəsi açır. Editor-un close handler-i saxlanmamış dəyişikliklər varkən preventDefault çağırır və bağlanmanı ləğv edir.',
  },
  {
    title: 'Pəncərələr arasında birbaşa xətt',
    caption:
      'MessageChannelMain bir-birinə bağlı iki port yaradır. Main hər pəncərəyə birini göndərir; bundan sonra onlar main-dən keçmədən danışa bilər.',
  },
  {
    title: 'Tools editor ilə danışır',
    caption:
      'Tools pəncərəsi öz portuna bold göndərir, editor-un portu onu alır. Main mesajı heç görmür, ona görə bu main-ə heç nəyə başa gəlmir.',
  },
  {
    title: 'Close bir xahişdir',
    caption:
      'Hər iki pəncərədən bağlanması istənilir. Editor-un handler-i iş saxlanmadığı üçün onu bloklayır; tətbiq “Dəyişiklikləri saxlayaq?” sualını məhz burada verir.',
  },
  {
    title: 'Bir pəncərə getdi',
    caption:
      'closed pəncərə həqiqətən gedəndə işə düşür. Tools bağlandı; editor hələ açıqdır, ona görə window-all-closed işə düşməyib.',
  },
  {
    title: 'Saxlandı, sonra bağlandı',
    caption: 'İstifadəçi saxlayır, dirty false olur və ikinci close keçir. Editor bağlıdır.',
  },
  {
    title: 'Pəncərə qalmadı',
    caption:
      'Son pəncərə bağlananda window-all-closed işə düşür və handler app.quit() çağırır, çünki bu macOS deyil.',
  },
  {
    title: 'Ardıcıllıqla çıxış',
    caption:
      'app.quit() before-quit, sonra will-quit, sonra quit event-lərini işə salır və process çıxır. State-i before-quit-də saxla; will-quit-ə qədər pəncərə çıxışı hələ ləğv edə bilər.',
  },
]

export const legend = ['indi işə düşür və ya göndərir', 'dinləyir / açıqdır', 'çatdırılıb / təmiz bağlanıb', 'bloklanıb', 'boş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Pəncərələr gəlib-gedir; tətbiq main-dir və nəsə <Code>app.quit()</Code> çağırana qədər yaşayır. Bağlanma{' '}
          <Term>pəncərənin rədd edə biləcəyi xahişdir</Term> (<Code>preventDefault</Code> ilə <Code>close</Code>),
          çıxış isə əvvəlcə bütün pəncərələri bağlayan event-lər ardıcıllığıdır. Pəncərələr bir cüt message port
          vasitəsilə bir-biri ilə birbaşa danışa bilər, ona görə main hər mesajı ötürmək məcburiyyətində deyil.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="window-all-closed">
            listener olmadan Electron son pəncərə bağlananda çıxır. Listener olanda qərarı sənin handler-in verir. Adi
            qayda: macOS-dan başqa hər yerdə quit.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="close / closed">
            <Code>close</Code> əvvəl işə düşür və ləğv oluna bilər; <Code>closed</Code> pəncərə gedəndə işə düşür.{' '}
            <Code>destroy()</Code> <Code>close</Code>-u tamamilə ötürür.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Çıxış">
            <Code>before-quit</Code>, sonra hər pəncərənin <Code>close</Code>-u, sonra <Code>will-quit</Code> və{' '}
            <Code>quit</Code>. Bağlanmağı rədd edən pəncərə bütün çıxışı ləğv edir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="MessageChannelMain">
            bağlı iki port; main <Code>webContents.postMessage</Code> ilə hər pəncərəyə birini verir və pəncərələr
            main-siz danışır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'window-all-closed-u açıq şəkildə emal et: Windows və Linux-da quit, macOS-da açıq qal və activate-də pəncərəni yenidən yarat.',
            'Saxlanmamış işi pəncərənin close event-ində qoru, sağ qalmalı olan state-i before-quit-də saxla.',
            'Tətbiq pəncərəsiz işləməyə davam edirsə, istifadəçiyə geri qayıtmaq və çıxmaq yolu ver (Quit-i olan tray ikonu).',
            'destroy()-u yalnız işi atmaq istəyəndə işlət; o, close handler-lərini ötürür.',
            'Pəncərələr arasında çox mesaj gedirsə, main-dən ötürmək əvəzinə onlara MessageChannelMain ver.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Heç vaxt çıxmayan tətbiq">
            Boş window-all-closed listener-i process-i pəncərəsiz və tray-siz yaşadır (quiz 1). Windows-da o yalnız Task
            Manager-də görünür və növbəti açılış köhnəsinin hələ də faylları tutduğunu görə bilər.
          </Trap>
          <Trap title="Heç nə etməyən quit">
            Həmişə preventDefault çağıran close handler-i app.quit()-i də səssizcə ləğv edir, sistemin söndürülməsi və ya
            çıxış isə onu gözləyir (quiz 2). İstifadəçidən soruş, sonra həqiqətən bağla.
          </Trap>
          <Trap title="Platforma fərqləri">
            macOS-da son pəncərəni bağlamaq adətən tətbiqi işlək saxlayır və dock ikonu onu <Code>activate</Code> ilə
            yenidən açır. Hər ikisinə göndərirsənsə, hər iki yolu test et.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Windows-da iki gizli pəncərəsi olan real Electron 39 tətbiqidir; bağlama və saxlama nümunədəki
            çağırışlardır. macOS-da son üç sətir görünməzdi, çünki handler orada quit etmir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? O, pəncərə bağlananda tətbiqin çıxmasının qarşısını alır ki, fonda sinxronizasiya etməyə davam etsin. Nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Process sıfır pəncərə və tray ikonu olmadan işləməyə davam edir, ona görə istifadəçi onu görə, yenidən aça və ya ondan çıxa bilmir. Open və Quit olan tray əlavə et və ya pəncərə bağlananda çıx."
          />
          <Quiz
            filename="predict.js"
            question="Pəncərə həmişə bağlanmanı bloklayır və istifadəçi Quit seçir. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="before-quit işə düşür, sonra çıxış pəncərədən bağlanmağı istəyir, pəncərə rədd edir və çıxış ləğv olunur: will-quit heç vaxt işə düşmür və pəncərə qalır. Save dialoqu göstər, sonra bağla."
          />
          <Quiz
            filename="predict.js"
            question="Pəncərə saxlanmamış işi close-da qoruyur, “force close” düyməsi isə destroy() çağırır. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="destroy() close event-ini ötürür, ona görə qoruyucu heç vaxt işləmir və qaralama itir. Yalnız closed işə düşür. Onu saxlamağa dəyər heç nə saxlamayan pəncərələr üçün işlət."
          />
        </div>
      </Section>
    </Article>
  )
}
