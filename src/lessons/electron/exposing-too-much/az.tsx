import type { StepCopy } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  LessonLink,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Exposing too much". Technical terms (preload, contextBridge, IPC, channel, handler, invoke,
 * ipcRenderer, callback, XSS, path…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Main-də üç handler',
    caption:
      'Main səhifə üçün orders-ə, admin ekranı üçün admin:reset-ə və templates/ fayllarını oxumaq üçün read-ə cavab verir. Main hər birini yalnız düzgün ekranın çağırdığına güvənir.',
  },
  {
    title: 'Hər şeyi ötürən preload',
    caption:
      'wide.js orders() və ümumi invoke(channel, ...args) açır. Bu hər çağırış üçün ayrıca funksiya yazmağa qənaət edir və səhifəyə main-in bütün channel-larını verir.',
  },
  {
    title: 'Nəzərdə tutulan çağırış',
    caption: 'Səhifə orders istəyir və alır. Hələlik geniş preload ehtiyatlı preload-dan fərqlənmir.',
  },
  {
    title: 'İstənilən channel',
    caption:
      "Səhifədəki istənilən script, inject olunmuşlar da daxil, invoke('admin:reset') çağırır. Main hansı ekranın soruşduğunu bilmir, ona görə bütün sifarişləri silir.",
  },
  {
    title: 'İstənilən yol',
    caption:
      'read adı templates/-ə birləşdirir, ona görə ../main.js qovluqdan çıxır. Səhifə tətbiqin öz mənbə kodunu oxudu. Real hücum başqa şey istəyərdi.',
  },
  {
    title: 'Dar preload',
    caption:
      'narrow.js məhz bu səhifəyə lazım olanı açır: orders() və done(). Hər funksiya öz channel-ını özü adlandırır; səhifə onu seçə bilmir.',
  },
  {
    title: 'Səhifə hələ də işləyir',
    caption: 'orders() əvvəlki kimi işləyir. Səhifənin qanuni etdiyi heç bir şeyə ümumi invoke lazım deyildi.',
  },
  {
    title: 'Çağırılacaq başqa heç nə',
    caption:
      'api.invoke yoxdur, ona görə eyni script admin:reset-ə və ya read-ə çata bilmir. Handler-lər hələ də main-dədir; sadəcə bu pəncərənin onlara yolu yoxdur.',
  },
  {
    title: 'Main-də də yoxla',
    caption:
      'Başqa pəncərə sonra read-i aça bilər. Main arqumentləri yenə özü yoxlamalıdır: report.html kimi adlara icazə ver, ../-i rədd et (quiz 2). Preload kimin çağırdığını, main isə nə aldıqlarını məhdudlaşdırır.',
  },
]

export const legend = ['indi çağırılır', 'sakit handler', 'nəzərdə tutulduğu kimi icazəli / bloklanıb', 'çatmamalı olduğu yerə çatıb', 'boş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Context isolation açıq olanda səhifə yalnız preload-un <Code>contextBridge.exposeInMainWorld</Code>-ə ötürdüyü
          şeyə toxuna bilir. Həmin object səhifənin bütün <Term>attack surface</Term>-idir: fərz et ki, hücumçunun
          script-i onun hər funksiyasını istənilən arqumentlə çağıracaq, çünki bir XSS bug-ından sonra məhz bu baş verir.
          Səhifənin seçdiyi channel adını və ya yolu ötürən preload səhifəyə main-in edə bildiyi hər şeyi verib.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Çox geniş">
            <Code>invoke(channel, ...args)</Code>, <Code>on(channel, cb)</Code>, <Code>send(channel)</Code> və ya{' '}
            <Code>ipcRenderer</Code>-in özü. Channel-ı səhifə seçir, ona görə başqa ekranlar üçün handler-lərə və preload
            üçün nəzərdə tutulan mesajlara çatır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Dar">
            hər hərəkət üçün bir funksiya, channel-ı içində yazılmış: <Code>orders()</Code>,{' '}
            <Code>saveDraft(text)</Code>, <Code>onCartChange(cb)</Code>.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Main-də yoxlanılır">
            handler-lər öz arqumentlərini yoxlayır: icazəli adlar, tiplər, aralıqlar. Yol öz qovluğunun içində qalır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Bridge sənin üçün nə edir">
            açılan object frozen-dir (quiz 3), səhifəyə ötürdüyü object-lər isə prototype metodlarını itirir, ona
            görə Electron 39-da event-in <Code>sender</Code>-i səhifəyə işləyən <Code>invoke</Code> olmadan çatır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər hərəkət üçün bir funksiya aç, channel adı preload-un içində sabit olsun. Channel adını heç vaxt səhifədən götürmə.',
            'Heç vaxt ipcRenderer-i və ya istənilən channel-ı qəbul edən invoke, send, on bükücüsünü açma.',
            'Main-dən gələn event-lər üçün yalnız o event-ə subscribe funksiyası aç və callback-ə event-i yox, yalnız data-nı ötür.',
            'Main-də hər arqumenti internetdən gəlmiş kimi yoxla: tiplər, icazəli dəyərlər və öz qovluğunun içində resolve olunan yollar.',
            'Hər pəncərəyə yalnız ona lazım olanı verən öz preload-unu ver; admin hərəkətləri admin pəncərəsinin preload-unda olmalıdır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="“Səhifə bizimdir”">
            Preload-un API-sinə səhifədə işləyən istənilən script çata bilər: XSS bug-ı, renderer bundle-ındakı ələ
            keçirilmiş npm paketi, reklam və ya analytics script-i. Onu ən pisi üçün dizayn et.
          </Trap>
          <Trap title="Yalnız preload-da allowlist">
            Channel-ı preload-da siyahı ilə yoxlamaq heç nədən yaxşıdır, amma işi görən main-dir. Yoxlamaları main-də
            saxla ki, yeni preload onları unuda bilməsin.
          </Trap>
          <Trap title="path.join sərhəd deyil">
            <Code>path.join(dir, name)</Code> <Code>../</Code> ilə rahatca çölə çıxır. Sadə adlara pattern ilə icazə ver
            və ya yolu resolve edib hələ də qovluq üstəgəl ayırıcı ilə başladığını yoxla.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real Electron 39 tətbiqidir; inject olunmuş script səhifənin öz kodudur. read nümunənin öz main.js-inin
            ölçüsünü çap edir, admin:reset isə yalnız string qaytarır. Səhifəyə script-in necə düşə biləcəyi:{' '}
            <LessonLink course="electron" slug="node-in-the-page">
              Node in the page
            </LessonLink>
            .
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? O, ümumi on() açır ki, səhifələr istənilən event-ə subscribe ola bilsin. Preload session token-i özü üçün saxlayır. Səhifə nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Channel-ı səhifə seçir, ona görə session-a subscribe olur və preload-un saxlamaq istədiyi token-i alır. Səhifəyə lazım olan tək event üçün onCartChange(cb) aç və cb-ni yalnız data ilə çağır."
          />
          <Quiz
            filename="predict.js"
            question="Hər iki handler template-i adla oxuyur. Səhifə hər birinə ../main.js ötürür. Nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Birinci handler adı templates/-ə birləşdirir, qovluqdan çıxır və main.js-in ölçüsünü qaytarır. İkincisi yalnız report.html kimi adları qəbul edir, ona görə rədd edir. Yoxlama main-dədir, orada hər preload onu alır."
          />
          <Quiz
            filename="predict.js"
            question="Inject olunmuş script api.pay-i öz funksiyası ilə əvəz etməyə çalışır. Səhifə nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="contextBridge açdığı object-i freeze edir. Module-da (strict mode) mənimsətmə TypeError atır və pay yenə main-i çağırır. Hücumçu API-ni dəyişə bilmir; onu yenə çağıra bilir, ona görə o dar olmalıdır."
          />
        </div>
      </Section>
    </Article>
  )
}
