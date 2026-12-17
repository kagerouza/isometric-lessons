import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Child processes". Technical terms (child process, spawn, exec, fork, pipe,
 * stream, chunk, stdout, stderr, stdin, exit code, signal, shell, buffer, event loop, IPC channel…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'spawn ikinci process başladır',
    caption:
      "spawn OS-dən yeni process istəyir: -e script-ini işlədən başqa bir node. O, dərhal ChildProcess qaytarır. Üç pipe child-ın stdin, stdout və stderr-ini parent-ə bağlayır.",
  },
  {
    title: 'İki Readable stream',
    caption:
      "child.stdout və child.stderr parent tərəfdə iki ayrı pipe-ın ucundakı Readable stream-lərdir. 'data' listener-i hər birini flowing mode-a keçirir.",
  },
  {
    title: 'Birinci chunk: one',
    caption:
      "Child-ın console.log-u \"one\\n\"-i stdout pipe-ına yazır. Parent onu 'data'-da Buffer kimi alır; show onu string-ə çevirir və sondakı newline-ı kəsir.",
  },
  {
    title: 'stderr-in öz pipe-ı var',
    caption:
      '50 ms sonra console.error başqa pipe-a yazır. Parent iki pipe-ı bir-birindən asılı olmadan oxuyur; burada sıra yalnız timer-lər yazıları aralı saldığı üçün sabitdir.',
  },
  {
    title: 'Sonrakı yazı, yeni chunk',
    caption:
      "Chunk-lar sətirlərin bitdiyi yerə yox, byte-ların gəldiyi vaxta görə bölünür. 100 ms aralı iki yazı iki chunk verir; tez-tez yazılar bir chunk-da birləşə və ya sətri ikiyə bölə bilər.",
  },
  {
    title: "Code 3 ilə 'exit'",
    caption:
      "process.exitCode = 3 child-a öz loop-unu bitirib normal çıxmağa imkan verir. 'exit' (code, signal) alır: 3 və null, çünki onu heç nə öldürməyib.",
  },
  {
    title: 'exec shell işlədir',
    caption:
      'exec bütün string-i shell-ə verir: Linux və macOS-da /bin/sh, Windows-da cmd.exe. Path məhz buna görə dırnaq içindədir. Shell node-u başladır, o da 42 çap edir.',
  },
  {
    title: 'exec output-u buffer-ə yığır',
    caption:
      "exec sənin yerinə pipe-lara qulaq asır və hər chunk-ı string-ə əlavə edir. Callback-in hələ heç nə almır. maxBuffer (default 1 MiB) cəmi məhdudlaşdırır; onu keçəndə child öldürülür.",
  },
  {
    title: 'Bir callback, hamısı birdən',
    caption:
      'Child çıxıb pipe-ları bağlananda callback bir dəfə işləyir: err, bütöv stdout və bütöv stderr ilə. Sıfırdan fərqli exit code err kimi gələrdi.',
  },
  {
    title: 'Heç bitməyən child',
    caption:
      'Bu child interval başladır, ona görə onun loop-unda həmişə gözləyən timer var. Toxunmasan, heç vaxt çıxmaz, açıq child isə parent-i də canlı saxlayar.',
  },
  {
    title: 'kill() SIGTERM göndərir',
    caption:
      "Arqumentsiz kill() SIGTERM göndərir. Linux və macOS-da child onu process.on('SIGTERM') ilə tuta bilərdi. Windows-da belə signal-lar yoxdur: Node process-i birbaşa bitirir.",
  },
  {
    title: "'exit' signal-ın adını deyir",
    caption:
      'code null-dır, çünki child heç bir code təyin etmədi; signal onu nəyin bitirdiyini deyir. Windows da eyni cütü qaytarır, halbuki child-da heç bir handler işləyə bilməzdi.',
  },
  {
    title: 'Heç nə qalmadı: parent çıxır',
    caption:
      "Üç child-ın hamısı gedib, pipe-ları bağlanıb. Parent-in loop-unda heç bir handle qalmayıb, ona görə script exit code 0 ilə bitir.",
  },
]

export const legend = ['parent-də işləyir', 'pipe-da gözləyən byte-lar', 'çatdırılıb, çıxıb', 'child process, OS signal-ı', 'boş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Child process öz yaddaşı, öz event loop-u və öz PID-i olan ayrıca proqramdır. Onu sənin script-inə bağlayan
          yeganə şeylər OS-in onun stdin, stdout və stderr-i üçün qurduğu <Term>pipe</Term>-lar və o bitəndə OS-in geri
          verdiyi <Term>exit status</Term>-dur. Parent-də hər pipe bir stream-dir, ona görə output sətir-sətir və ya
          birdən yox, child yazdıqca chunk-larla gəlir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="spawn">
            proqramı birbaşa (shell-siz) başladır və dərhal ChildProcess qaytarır. <Code>child.stdout</Code> və{' '}
            <Code>child.stderr</Code>-i Readable stream kimi oxuyursan, <Code>child.stdin</Code>-ə yazırsan.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="exec">
            command string-ini shell vasitəsilə işlədir, bütün output-u string-lərə yığır və sonda səni bir dəfə çağırır.
            Qısa output üçün rahatdır; <Code>maxBuffer</Code> (default 1 MiB) ilə məhduddur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Exit status">
            <Code>'exit'</Code> <Code>(code, signal)</Code> alır: child özü çıxanda rəqəm və null, onu nəsə öldürəndə null
            və signal adı.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="fork">
            başqa Node script-inin əlavə <Term>IPC channel</Term> ilə spawn-ı: <Code>child.send()</Code> və{' '}
            <Code>process.send()</Code> serialize olunmuş mesajları hər iki tərəfə ötürür.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'spawn, exec və fork dərhal qayıdır; child sənin script-inlə paralel işləyir.',
            'stdout və stderr ayrı pipe-lardır. Onların chunk-ları sənə bir-birindən asılı olmadan çatır, ona görə aralarındakı sıra zəmanətli deyil.',
            'Chunk birlikdə gələn byte-lardır. Sətirlər lazımdırsa, newline-a görə özün böl.',
            "'exit' (code, signal) ötürür; onlardan dəqiq biri null-dır.",
            "Bütün output lazımdırsa, 'exit' əvəzinə 'close' işlət: 'close' child-ın stdio stream-ləri də bağlanana qədər gözləyir.",
            'İşləyən child parent-i canlı saxlayır. Parent çıxa bilməlidirsə, onu kill et və ya unref() çağır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Windows-da əsl signal-lar yoxdur">
            Linux və macOS-da <Code>kill()</Code> SIGTERM göndərir və child təmizlik üçün onu{' '}
            <Code>process.on('SIGTERM')</Code> ilə tuta bilər. Windows-da SIGTERM, SIGINT və ya SIGKILL ilə{' '}
            <Code>kill()</Code> child-ı birbaşa bitirir və heç bir handler işləmir, amma <Code>'exit'</Code> yenə də{' '}
            <Code>null</Code> və göndərdiyin signal-ın adını qaytarır (Node 26.15 ilə yoxlanılıb). Windows-un emulyasiya edə
            bilmədiyi signal-lar, məsələn SIGUSR1, <Code>ERR_UNKNOWN_SIGNAL</Code> throw edir.
          </Trap>
          <Trap title="exec və istifadəçi input-u">
            exec string-ini shell-ə verir, ona görə istifadəçi input-undakı dırnaqlar, <Code>;</Code>, <Code>&amp;</Code>{' '}
            və <Code>$( )</Code> command-a çevrilir. Argument array-i ilə <Code>spawn</Code> və ya <Code>execFile</Code>{' '}
            işlət; onları heç bir shell parse etmir.
          </Trap>
          <Trap title="Child-da process.exit() output-u kəsə bilər">
            Bəzi platformalarda pipe-a yazmaq asinxrondur, ona görə <Code>process.exit()</Code> işləyəndə output hələ
            növbədə ola bilər. Nümunədəki kimi <Code>process.exitCode</Code> təyin edib child-ın özü bitməsinə imkan
            versən, əvvəlcə hər şey flush olunur.
          </Trap>
          <Trap title="Dolu pipe child-ı dayandırır">
            <Code>child.stdout</Code>-u heç kim oxumursa, OS pipe-ı dolur və child növbəti yazıda bloklanır. spawn ilə
            lazım olmayan stream-ləri həmişə oxu və ya ignore et (<Code>stdio: 'ignore'</Code>).
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Child code 7 ilə çıxır. exec-in callback-i nə alır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="exec sıfırdan fərqli istənilən exit code-u uğursuzluq sayır: err code property-si exit code olan Error-dur, yəni 7. Child heç nə çap etmədi, ona görə buffer-ə yığılan stdout boş string-dir."
          />
          <Quiz
            question="Child-ın stdin-inə yaz. Nə çap olunur, hansı sıra ilə?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="child.stdin child-ın stdin pipe-ının parent ucundakı Writable-dır. end('hello') byte-ları növbəyə qoyub qayıdır, ona görə əvvəl 'sent' çap olunur. Child onları oxuyur, HELLO-nu stdout pipe-ına yazır və o, sonra 'data' chunk-ı kimi gəlir."
          />
          <Quiz
            question="Eyni faylı fork et və mesaj dəyiş. Output nədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="fork bu faylı işlədən başqa Node process-i başladır, stdio pipe-larının yanında IPC channel ilə. send(21) asinxrondur, ona görə əvvəl 'sent 21' çap olunur. Child process.send(42) ilə cavab verir, sonra disconnect() channel-ı bağlayır, loop-u boşalır və code 0 ilə çıxır."
          />
        </div>
      </Section>
    </Article>
  )
}
