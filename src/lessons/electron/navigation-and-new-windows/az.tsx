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
 * Azerbaijani copy for "Navigation and new windows". Technical terms (will-navigate, will-redirect,
 * setWindowOpenHandler, shell.openExternal, URL, scheme, host, redirect, allowlist, preload…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Tətbiqin heç vaxt göstərməməli olduğu sayt',
    caption:
      'Lokal server saxta sign-in səhifəsi olan hücumçu saytını oynayır. Tətbiq pəncərəsi tətbiqin öz səhifəsini göstərir və hələ guard-ı yoxdur.',
  },
  {
    title: 'window.open',
    caption:
      'target=_blank olan link və ya inject olunmuş script window.open çağırır. Electron real yeni pəncərə açır və server onu serve edir: tətbiqin indi başqasının səhifəsini göstərən pəncərəsi var.',
  },
  {
    title: 'Pəncərənin özü naviqasiya edir',
    caption:
      'location.href-i təyin etmək tətbiqin öz pəncərəsini hücumçunun sign-in səhifəsinə aparır. Dəyişikliyi göstərən ünvan sətri yoxdur, ona görə istifadəçi parol istəyən tətbiq görür.',
  },
  {
    title: 'İki guard',
    caption:
      'İkinci pəncərə hər hansı səhifə script-i işləməmişdən əvvəl iki guard alır: pəncərənin özü üçün will-navigate və yeni pəncərələr üçün setWindowOpenHandler.',
  },
  {
    title: 'Yeni pəncərə rədd olunur',
    caption:
      "window.open indi əvvəlcə main-dən soruşur. Handler URL-i log edir və { action: 'deny' } qaytarır: pəncərə yoxdur və server-ə heç bir request çatmır.",
  },
  {
    title: 'Naviqasiya bloklanır',
    caption:
      'will-navigate pəncərə səhifəsini tərk etməmişdən əvvəl işə düşür. preventDefault() onu dayandırır, ona görə pəncərə tətbiqi göstərməyə davam edir və server /login barədə heç nə eşitmir.',
  },
  {
    title: 'Yalnız tətbiqə lazım olana icazə ver',
    caption:
      'Bu guard hər şeyi bloklayır. Real tətbiq parse olunmuş URL-i qısa allowlist ilə müqayisə edir (quiz 2) və will-redirect-ə də baxır, çünki icazəli səhifədən redirect will-navigate-i işə salmır (quiz 3).',
  },
  {
    title: 'Çölə linklər, yoxlanılmış',
    caption:
      'İstifadəçinin browser-ində açmalı olduğu linklər üçün open handler-dən shell.openExternal çağır, amma yalnız gözlədiyin https URL-ləri üçün. O, istənilən scheme-i əməliyyat sisteminə verir (quiz 1).',
  },
]

export const legend = ['indi baş verir', 'sakit guard', 'bloklanıb / tətbiqin öz səhifəsi', 'ekranda hücumçunun səhifəsi', 'boş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Electron pəncərəsi ünvan sətri və tab-ları olmayan, üstündə tətbiqin adı yazılmış browser-dir. O nə göstərirsə,
          istifadəçi onun tətbiq olduğuna inanır. Default olaraq o, browser kimi linklərə keçir və yeni pəncərələr açır,
          ona görə bir link və ya bir inject olunmuş script <Term>başqasının səhifəsini tətbiqinin çərçivəsinə</Term>{' '}
          qoya bilər, parol istəməyə hazır. Hər ikisindən əvvəl main-in söz haqqı var.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="will-navigate">
            pəncərə link, form və ya <Code>location.href</Code> üçün səhifəsini tərk etməzdən əvvəl işə düşür. Qalmaq
            üçün <Code>preventDefault()</Code> çağır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="setWindowOpenHandler">
            <Code>window.open</Code> və <Code>target=_blank</Code> üçün işləyir.{' '}
            <Code>{'{ action: \'deny\' }'}</Code> qaytar və ya tətbiqin həqiqətən açdığı pəncərələr üçün təhlükəsiz
            ayarlarla <Code>allow</Code>.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="will-redirect">
            icazəli naviqasiya zamanı server redirect-i will-navigate-i yenidən işə salmır (quiz 3). Burada da yoxla.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="shell.openExternal">
            URL-i əməliyyat sisteminə verir, o da scheme-in sahibi olan tətbiqi açır: https üçün browser, amma həm də
            fayl menecerləri, şəbəkə paylaşımları və başqa tətbiqlər (quiz 1).
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər pəncərəyə will-navigate və will-redirect guard-ları əlavə et və yalnız tətbiqin öz səhifələrinə icazə ver.',
            'Hər pəncərəyə URL tətbiqin özünün açdığı olmadıqca deny qaytaran window open handler qoy.',
            'shell.openExternal-dan əvvəl URL-i parse et və yalnız https və gözlədiyin host-lara icazə ver.',
            'Parse olunmuş URL-in protocol və hostname-ini allowlist ilə müqayisə et; URL-i heç vaxt string kimi uyğunlaşdırma.',
            "Guard-ları app.on('web-contents-created')-də qeyd et ki, sonra əlavə olunan pəncərələr də onları alsın.",
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Oxşar host-lar">
            <Code>https://docs.example.com.evil.test</Code> sənin host-unla başlayır,{' '}
            <Code>https://docs.example.com@evil.test</Code>-də isə sənin host-un yalnız istifadəçi adıdır.{' '}
            <Code>new URL</Code> ilə parse olunanda hər ikisinin hostname-i <Code>evil.test</Code>-dir (quiz 2).
          </Trap>
          <Trap title="Yeni pəncərələrə icazə vermək">
            <Code>allow</Code> ilə açılan pəncərə ayarları <Code>overrideBrowserWindowOptions</Code>-dan və onu açandan
            alır. Onları açıq şəkildə ötür, paylaşmaq istəmədiyin preload olmadan.
          </Trap>
          <Trap title="Naviqasiya IPC-ni kimin göndərdiyini də dəyişir">
            Main frame başqa sayta naviqasiya edərsə, o saytın səhifəsi indi main frame-dir və preload-unun api-sini
            çağıra bilər. Naviqasiyanı bloklamaq{' '}
            <LessonLink course="electron" slug="checking-the-sender">
              sender yoxlamasını
            </LessonLink>{' '}
            da qoruyur.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə gizli pəncərələri olan real Electron 39 tətbiqidir; hücumçunun saytı onun içindəki 127.0.0.1 lokal
            server-idir. Quiz 1-də <Code>openExternal</Code> yalnız log edir: nümunə heç vaxt{' '}
            <Code>shell.openExternal</Code>-ı çağırmır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? Yeni pəncərə açan hər link indi shell.openExternal ilə istifadəçinin browser-ində açılır (burada log edən əvəzedici). Hansı URL-ləri açardı?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Üçü də əməliyyat sisteminə gedir: help səhifəsi ilə yanaşı lokal script və şəbəkə paylaşımı da. URL-i parse et və yalnız gözlədiyin host-lara https linklərini aç; qalan hər şeyi rədd et."
          />
          <Quiz
            filename="predict.js"
            question="allowed() URL-i parse edir və protocol ilə host-u yoxlayır. Dörd URL-dən hansıları keçir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Yalnız birincisi. Parse olunanda oxşarların hostname-i evil.test-dir, sonuncu isə http-dir. startsWith('https://docs.example.com') kimi string yoxlaması birinci oxşarı buraxardı."
          />
          <Quiz
            filename="predict.js"
            question="will-navigate yalnız /ok-a icazə verir. Server /ok-a /evil-ə redirect ilə cavab verir. Pəncərə harada qalır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="/evil-də. will-navigate /ok-u gördü və icazə verdi; redirect eyni naviqasiyanın hissəsidir və əvəzində will-redirect-i işə salır. Hər iki event-i qoru."
          />
        </div>
      </Section>
    </Article>
  )
}
