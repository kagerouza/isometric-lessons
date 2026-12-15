import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Exit codes". Technical terms (exit status, exit code, pipe, pipeline, script, set -e, pipefail,
 * CI, deploy…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Hər əmr rəqəm qaytarır',
    caption:
      'Əmr bitəndə 0-dan 255-ə qədər exit status qaytarır, bash isə onu $?-də saxlayır. 0 uğur deməkdir. Qalan hər şey fail deməkdir: true 0, false 1 qaytarır.',
  },
  {
    title: 'Rəqəm nəyin səhv getdiyini deyir',
    caption:
      'Proqramlar öz kodlarını seçir: ls “belə fayl yoxdur” üçün 2 işlədir. bash tapa bilmədiyi əmr üçün 127, tapıb işlədə bilmədiyi üçün 126 işlədir.',
  },
  {
    title: '&& və || ona görə budaqlanır',
    caption:
      'a && b b-ni yalnız a 0 qaytaranda işlədir. a || b b-ni yalnız a fail olanda işlədir. false && … echo-nu buraxır; false || … onu işlədir. Bunlar bir sətirlik if-dir.',
  },
  {
    title: '$? yalnız sonuncunu xatırlayır',
    caption:
      'false fail oldu, amma ondan sonra echo "checking..." işlədi və uğurlu oldu, ona görə oxunanda $? 0-dır. Lazımdırsa dərhal saxla: false; rc=$?.',
  },
  {
    title: 'Pipe sonuncu əmrini bildirir',
    caption:
      'a | b-nin status-u b-ninkidir. false fail oldu, true uğurlu oldu, pipe isə 0 qaytarır. cmd | tee log fail olan cmd-ni belə gizlədir.',
  },
  {
    title: 'pipefail fail-i saxlayır',
    caption:
      'set -o pipefail ilə pipe öz əmrlərindən hər hansı birinin sonuncu sıfır olmayan status-unu qaytarır. İndi eyni pipe 1 qaytarır. Bunu hər script-də aç.',
  },
  {
    title: 'set -e şərtlərdə söndürülür',
    caption:
      'set -e fail olan əmrdə çıxır, şərtin içi istisna olmaqla: || və ya &&-dən əvvəl, if və ya while-dan sonra. check ||-dən əvvəl çağırılıb, ona görə içindəki false nəzərə alınmır və check davam edir.',
  },
  {
    title: 'if və while da',
    caption:
      'if false da şərtdir, ona görə set -e işə düşmür. Bu qəsdəndir: script açıq-aydın nəticəni yoxlayır. set -e-nin real yoxlamaları əvəz edə bilməməsinin səbəbi də budur.',
  },
  {
    title: 'Çılpaq fail script-i dayandırır',
    caption:
      'Öz sətrində fail olan əmr heç bir şərtin içində deyil, ona görə set -e script-i elə orada öz status-u, 1 ilə bitirir. Sonuncu echo heç vaxt işləmir.',
  },
]

export const legend = ['diqqətdəki əmr', 'sakit duran status', 'uğur və ya istənildiyi kimi idarə olunub', 'itirilmiş və ya nəzərə alınmamış fail', 'buraxılıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Hər əmr bir rəqəm qaytararaq bitir, onun <Term>exit status</Term>-u: uğur üçün 0, hansısa fail üçün 1-dən
          255-ə qədər. bash sonuncunu <Code>$?</Code>-də saxlayır, script-in qərar verdiyi hər yol (<Code>&amp;&amp;</Code>,{' '}
          <Code>||</Code>, <Code>if</Code>, <Code>set -e</Code>) isə yalnız bu rəqəmə baxır. Ekrandakı output onlar üçün
          heç nə demək deyil.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="0 uğurdur">
            çox dillərin əksinə: shell-də 0 true-dur. Tez-tez rast gəlinən kodlar: 1 ümumi fail, 2 səhv istifadə, 126
            icra olunmur, 127 tapılmadı, 128 + n n signal-ı ilə öldürülüb.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="$? üzərinə yazılır">
            hər əmr, hətta <Code>echo</Code> da onu əvəz edir. Onu elə növbəti sətirdə oxu və ya saxla.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Pipe sonuncu əmridir">
            <Code>set -o pipefail</Code> açıq deyilsə. <Code>{'${PIPESTATUS[@]}'}</Code> hər hissənin status-unu saxlayır.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="set -e-nin deşikləri var">
            şərtlərin içində, <Code>&amp;&amp;</Code> və ya <Code>||</Code>-dən əvvəl və bu yerlərdən çağırılan
            funksiyada nəzərə alınmır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Script-ləri set -euo pipefail ilə başlat, vacib əmrləri isə yenə açıq yoxla.',
            '$?-i əmrdən dərhal sonrakı sətirdə oxu və ya saxla: cmd; rc=$?.',
            'cmd-nin status-u lazımdırsa, heç vaxt local x=$(cmd) və ya export x=$(cmd) yazma: local və ya export-un status-u onu əvəz edir. Əvvəlcə elan et, növbəti sətirdə dəyər ver.',
            'Öz script və funksiyalarından fail olanda sıfır olmayan status qaytar (exit 1, return 1) və səbəbi stderr-ə çap et.',
            'Exit code-lar yalnız 255-ə qədərdir: exit 256 0 olur. Öz kodlarını kiçik saxla.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="cmd | tee log fail-i gizlədir">
            Pipe tee-nin status-unu qaytarır, o da log-u yaza bildisə 0-dır. Sonra CI fail olan addımı yaşıl işarələyir.{' '}
            <Code>set -o pipefail</Code> işlət və ya <Code>{'${PIPESTATUS[0]}'}</Code>-ı yoxla.
          </Trap>
          <Trap title="grep uyğunluq olmayanda 1 qaytarır">
            <Code>set -e</Code> altında heç nə tapmayan <Code>grep</Code> heç nə səhv getməsə də script-i dayandırır.
            Uyğunluğun olmaması normaldırsa <Code>grep … || true</Code> yaz və bunu qeyd et.
          </Trap>
          <Trap title="Şərtdən çağırılan funksiyada set -e">
            Funksiya <Code>f || handle</Code> kimi və ya <Code>if</Code>-in içində çağırılırsa, <Code>set -e</Code> bütün
            funksiya gövdəsi üçün sönülüdür, ona görə ortadakı fail nəzərə alınmır. Bu, script-lər üçün köməkçi funksiya
            yazanları təəccübləndirir.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Hər script real Linux-da (GitHub Actions-da Ubuntu) təzə, boş qovluqda bash ilə işləyir. Sondakı{' '}
            <Code>(exit 1)</Code> checker-in bütün script-in necə bitdiyini bildirməsidir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu deploy addımını approve edərdinmi? Test-lər fail olur. Deploy işləyirmi?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Pipe-ın status-u tee-ninkidir, tee isə log-u problemsiz yazdı, ona görə && 0 görür və fail olan test-lərin üstündən deploy edir. Yuxarıya set -o pipefail əlavə et və ya ${PIPESTATUS[0]}-ı yoxla."
          />
          <Quiz
            filename="predict.sh"
            question="Hər iki funksiya fail olan command substitution işlədir. Hər biri hansı status-u çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="f-də $? local-ın status-udur, o da dəyişəni yaratmaqda uğurlu oldu, ona görə fail itir. g-də öz sətrindəki təyinat command substitution-ın status-unu saxlayır: 1."
          />
          <Quiz
            filename="predict.sh"
            question="İki child shell bu kodlarla çıxır. Parent nə görür?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Exit status bir baytdır, ona görə 256-ya görə qalıq götürülür. exit 256 0 kimi gəlir, bu da uğur kimi oxunur. Exit code-ları 0 ilə 125 arasında saxla; daha yuxarıların xüsusi mənası var."
          />
        </div>
      </Section>
    </Article>
  )
}
