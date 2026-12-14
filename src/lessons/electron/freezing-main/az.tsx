import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Freezing the main process". Technical terms (main process, thread, event loop, handler,
 * utility process, ping, sendSync, worker, timer…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Sinxron iş',
    caption:
      'busy() böyük hesabatı əvəz edir: heç vaxt yol vermədən dönən dövr, böyük faylı parse etmək və ya sinxron çağırışlarla şəkilləri kiçiltmək kimi.',
  },
  {
    title: 'a pəncərəsi hesabat istəyir',
    caption:
      'a pəncərəsi report-u invoke edir. Handler log edir, sonra b pəncərəsinə main-ə ping göndərməyi deyir, sanki istifadəçi həmin an o biri pəncərəyə klik edib.',
  },
  {
    title: 'Main ilişib qalıb',
    caption:
      'busy(300) main-in yeganə thread-ində işləyir. b-nin ping-i gəlib, amma dövr bitməyincə main onun handler-ini, ya da başqa heç nəyi işlədə bilmir.',
  },
  {
    title: 'Nəhayət, bitdi',
    caption:
      'Hesabat bitir və main yenə boşdur. Bütün pəncərələrin request-ləri, menyu klikləri və ölçü dəyişiklikləri bütün bu müddət onun arxasında növbədə idi.',
  },
  {
    title: 'Ping, gecikmiş',
    caption:
      'Main b-nin ping-inə yalnız indi cavab verir. Ekranda b hesabatla heç bir əlaqəsi olmasa da bütün müddət dondu. macOS-da bu fırlanan rəngli topdur.',
  },
  {
    title: 'Eyni klik, başqa process',
    caption: 'İkinci run işi main-dən çıxarır: handler utility process fork edir və onun mesajını gözləyir.',
  },
  {
    title: 'Utility process',
    caption:
      'utilityProcess.fork öz thread-i olan ayrıca Node process-i işə salır. Handler promise qaytarır və main öz event loop-una qayıdır.',
  },
  {
    title: 'b-yə dərhal cavab verilir',
    caption:
      'Utility process dövr edərkən main b-nin ping-inə dərhal cavab verir. Tətbiq cavab verməyə davam edir; yalnız a öz hesabatını gözləyir.',
  },
  {
    title: 'Nəticə geri gəlir',
    caption:
      'work.js nəticəsini parentPort ilə göndərir; handler-in promise-i resolve olur və a cavabını alır. İşin ardıcıllığı eynidir, başqa heç kim gözləmədi.',
  },
  {
    title: 'Main yüngül qalır',
    caption:
      'Main yalnız koordinasiya etməlidir: pəncərələr yaratmaq, mesajları yönləndirmək, işi başqa yerdə başlatmaq. Bir neçə millisaniyədən çox çəkən hər şey utility process-ə aiddir.',
  },
]

export const legend = ['indi işləyir', 'gözləyir', 'vaxtında cavab verilib', 'ilişib və ya gec cavab verilib', 'boş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Main process-in <Term>bütün tətbiq üçün bir thread-i və bir event loop-u var</Term>. Hər pəncərənin IPC
          çağırışları, hər menyu kliki, hər ölçü və fokus dəyişikliyi ondan keçir. Main-dəki sinxron iş, test-də nə qədər
          qısa görünsə də, bütün pəncərələri gözlədir. Hər pəncərənin səhifəsinin öz thread-i var, ona görə məşğul
          səhifə yalnız özünü dondurur; məşğul main isə hər şeyi.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Main-i bloklayır">
            böyük data üzərində dövrlər, böyük faylların <Code>JSON.parse</Code>-ı, <Code>fs.readFileSync</Code>, sinxron
            crypto, şəkil işi və await-ləri arasında bunlardan birini edən <Code>async</Code> handler.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="utilityProcess">
            <Code>utilityProcess.fork(file)</Code> main ilə <Code>parentPort</Code> mesajları vasitəsilə danışan ayrı
            Node process-i işə salır. O, main-i yıxmadan crash ola bilər.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="sendSync">
            <Code>ipcRenderer.sendSync</Code> main cavab verənə qədər səhifəni bloklayır. Main məşğuldursa, səhifə də
            donub. <Code>invoke</Code> işlət.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Main-də yalnız koordinasiya saxla: pəncərələr, menyular, mesajların yönləndirilməsi. Ağır işi utility process-ə köçür.',
            'Main-də async API-lər işlət (fs.promises, stream-lər) və unutma ki, async yalnız await-lər arasında kömək edir.',
            'Səhifədən heç vaxt sendSync və ya remote tipli sinxron çağırışlar işlətmə.',
            'Utility process-in çıxışını emal et: uğursuzluğu pəncərəyə bildir və onu yenidən başladıb-başlatmamağa qərar ver.',
            'Tətbiq ilişəndə əvvəlcə main-i profile et: bir yavaş handler bütün pəncərələrdəki donmaları izah edir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="async thread deyil">
            Handler-i <Code>async</Code> etmək onun nə qaytardığını dəyişir, harada işlədiyini yox. İçindəki sinxron dövr
            yenə main-i bloklayır (quiz 1).
          </Trap>
          <Trap title="Timer-lər kəsə bilmir">
            Main-dəki <Code>setInterval</Code> məşğul iş zamanı işləmir və sonra da çatışmayanları tamamlamır (quiz 3).
            Main-dəki heartbeat-lər, autosave və yeniləmə yoxlamaları hamısı dayanır.
          </Trap>
          <Trap title="Main-də worker thread-lər">
            Node-un{' '}
            <LessonLink course="node" slug="worker-threads">
              worker thread-ləri
            </LessonLink>{' '}
            main-də də işləyir, amma oradakı native kodda crash yenə main-i yıxa bilər. Utility process əməliyyat sistemi
            tərəfindən ayrılıb.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə iki gizli pəncərəsi olan real Electron 39 tətbiqidir. 300 ms-lik iş məşğul dövrdür, a-nın kliki isə{' '}
            <Code>executeJavaScript</Code> ilə simulyasiya olunur. Sətirlər yalnız ardıcıllığı göstərir; heç bir vaxt
            çap olunmur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? Import handler-i indi async-dir, ona görə artıq tətbiqi bloklamır. Main hansı ardıcıllıqla çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Handler heç nəyi await etmir, ona görə parse main-in thread-ində birbaşa işləyir və b-nin ping-i o bitənə qədər gözləyir. Parse-ı utility process-ə köçür və ya faylı stream et."
          />
          <Quiz
            filename="predict.js"
            question="Utility process parse edərkən uğursuz olur və 1 kodu ilə çıxır. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Worker-in çıxışı main-də sadəcə çıxış kodu olan event-dir. Main işləməyə davam edir və pəncərəyə deyə, yenidən cəhd edə və ya yeni worker başlada bilər."
          />
          <Quiz
            filename="predict.js"
            question="Main 50 ms-lik interval başladır, sonra 300 ms iş görür. İşdən dərhal sonra və bir az sonra neçə tick işləyib?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Main məşğul olanda heç bir tick işləyə bilmir və buraxılmış tick-lər tamamlanmır: interval sonra altı dəfə yox, bir dəfə işləyir. Main-də planlaşdırılan hər şey işin uzunluğu qədər sürüşür."
          />
        </div>
      </Section>
    </Article>
  )
}
