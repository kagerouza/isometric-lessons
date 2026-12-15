import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "A minimal environment". Technical terms (environment, PATH, cron, CI, profile, script, shell,
 * export, env file, job…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Terminalında işləyir',
    caption:
      'Terminalında ./bin-i daxil edən PATH və export olunmuş API_URL var, onları sən və ya profile-ın qurub. deploy tapılır və URL-i görür.',
  },
  {
    title: 'cron job-u necə başladır',
    caption:
      'cron login olmur və profile-ını oxumur. Sətri demək olar ki, boş environment ilə başladır: env -i hər şeyi silir, sonra cron PATH, HOME, SHELL və LOGNAME əlavə edir.',
  },
  {
    title: 'İki qovluqluq PATH',
    caption:
      'cron-un PATH-i sadəcə /usr/bin:/bin-dir. /usr/local/bin yox, ~/bin yox, nvm və ya pyenv qovluqları yox. Başqa yerə quraşdırılmış heç nə adla tapıla bilməz.',
  },
  {
    title: 'deploy: not found',
    caption:
      'Bir an əvvəl işləyən əmr fail olur: sh /usr/bin və /bin-də axtarır, deploy tapmır və 127 ilə çıxır. cron-da bu mail-ə gedir, ya da heç yerə.',
  },
  {
    title: 'Dəyişənlərin yoxdur',
    caption:
      'API_URL sənin shell-indən gəlmişdi, ona görə burada yoxdur. Export olunmuş dəyişənlər yalnız parent-dən child-a keçir, cron isə heç vaxt terminalının child-ı olmayıb.',
  },
  {
    title: 'sh bash deyil',
    caption:
      'cron sətirləri /bin/sh ilə işlədir, Ubuntu və Debian-da bu, daha kiçik shell olan dash-dır. [[ … ]] kimi yalnız bash-ə məxsus sintaksis orada sadəcə naməlum əmrdir.',
  },
  {
    title: 'source yox, profile yox',
    caption:
      'dash-da source da yoxdur; POSIX yazılışı nöqtədir: . file. Heç bir profile da oxunmayıb, ona görə ~/.profile-ın qurduğu hər şey də yoxdur.',
  },
  {
    title: 'Tam path işləyir, yarımçıq',
    caption:
      'deploy-u tam path ilə çağırmaq onu tapır, ona görə işləyir. Amma hələ də API_URL yoxdur və boş URL-ə deploy edir. İşləyib səhv iş görən job fail olandan da pisdir.',
  },
  {
    title: 'Job-a lazım olan hər şeyi de',
    caption:
      'Düzəliş: tam path-lar və job-un özünün yüklədiyi env faylı (set -a . ilə oxunanları export edir). İndi cron sətri terminalından heç nəyə bağlı deyil.',
  },
]

export const legend = ['işlədilən sətir', 'dəyişən və ya ayar', 'tapıldı, istədiyin kimi işlədi', 'yoxdur, tapılmadı, səhvdir', 'silinib, yüklənməyib']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Terminalın zəngin <Term>environment</Term>-dir: uzun PATH, sənin və profile-ının export etdiyi dəyişənlər,
          alias-lar və funksiyalar, bash-in özü. cron, systemd, CI runner-lər və Docker entrypoint-ləri əmrini təzədən,
          yalnız özlərinin qurduğu şeylərlə başladır. "Mənim maşınımda işləyir" deyilən script çox vaxt həmin
          environment-də heç vaxt adını çəkmədiyi bir şeyə görə işləyir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="PATH qısadır">
            cron <Code>/usr/bin:/bin</Code> işlədir. <Code>/usr/local/bin</Code>, <Code>~/bin</Code> və ya version
            manager qovluğundakı alətlər adla tapılmır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Dəyişənlərin səyahət etmir">
            export-lar yalnız process-dən onun child-larına keçir. cron və CI heç vaxt terminalının child-ı olmayıb, ona
            görə orada export etdiyin heç nə onlara çatmır.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Profile yox, bəlkə bash da yox">
            heç bir <Code>~/.bashrc</Code> və ya <Code>~/.profile</Code> oxunmur. cron sətirləri <Code>/bin/sh</Code>{' '}
            ilə işləyir, Debian və Ubuntu-da dash ilə, ona görə <Code>[[</Code>, array-lər və <Code>source</Code> yoxdur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Job-a nə lazımdırsa, de">
            tam path-lar, <Code>#!/usr/bin/env bash</Code> və ya açıq <Code>bash script.sh</Code>, job-un özünün
            yüklədiyi env faylı.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Job-u necə işləyəcəksə elə test et: env -i PATH=/usr/bin:/bin HOME="$HOME" sh -c \'sətrin\'.',
            'Crontab-da script-i tam path ilə çağır və qoy script PATH-i ilk sətirlərində özü qursun.',
            'Hər bash script-inə #!/usr/bin/env bash sətri ver və onu sh script.sh ilə yox, proqram kimi işlət.',
            'Konfiqurasiyanı açıq yüklə (set -a; . /etc/app.env; set +a) və ya service manager vasitəsilə (systemd EnvironmentFile=), heç vaxt shell profile-ından yox.',
            'Job-un output-unu oxuyacağın yerə göndər: log faylına və ya journal-a. Heç kimin oxumadığı cron error-u səssiz fail-dir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Crontab sətrində %">
            cron escape olunmamış <Code>%</Code>-i yeni sətrə çevirir, ona görə crontab sətrində{' '}
            <Code>{'date +%F'}</Code> sınır. Onu <Code>\%</Code> kimi escape et və ya sətri script-ə köçür.
          </Trap>
          <Trap title="CI da təzə maşındır">
            CI runner-in öz PATH-i var və noutbukundan heç bir fayl yoxdur: elan etməyi unutduğun secret,{' '}
            <Code>.env</Code> və ya qlobal alət ilk orada fail olur. Konfiqurasiya yoxdursa tez fail ol, necə ki{' '}
            <LessonLink course="ship" slug="config-fails-late">gec fail olan config</LessonLink>-də.
          </Trap>
          <Trap title="Locale və saat qurşağı">
            Minimal environment-də çox vaxt <Code>LANG</Code> yoxdur və saat qurşağı UTC-dir. Sıralama, tarix parse etmə
            və ASCII olmayan fayl adları terminalındakından fərqli davrana bilər.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Script real Linux-da (GitHub Actions-da Ubuntu) bash ilə işləyir, orada <Code>/bin/sh</Code> dash-dır.{' '}
            <Code>cron</Code> funksiyası hər sətri cron kimi başladır: <Code>env -i</Code>, sonra cron-un qurduğu bir
            neçə dəyişən, sonra <Code>sh -c</Code>. Windows-da Git Bash dash error-larını gizlədir, çünki onun sh-i
            bash-dir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu cron job-unu approve edərdinmi? Müəllifin terminalında işləyirdi. cron onu işlədəndə nə olur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. backup müəllifin terminalında export etdiyi PATH elementi sayəsində tapılırdı. cron-un PATH-i /usr/bin:/bin-dir, ona görə sh onu tapa bilmir və hər beş dəqiqədən bir 127 ilə çıxır. Crontab sətrində tam path işlət."
          />
          <Quiz
            filename="predict.sh"
            question="env -i hər dəyişəni silir. bash nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="HOME və USER yoxdur; onları heç nə geri qurmur. TERM dumb göstərir, çünki TERM olmayanda bash özü TERM=dumb yazır. Bunu real terminal kimi oxuma."
          />
          <Quiz
            filename="predict.sh"
            question="sh ilə işlədilən sətirdə bash array-i. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="dash heç nəyi işlətməzdən əvvəl bütün sətri oxuyur və array-in ( simvolunda fail olur, ona görə echo start da heç vaxt işləmir. Exit 2 syntax error-dur. Kodu #! sətri olan bash script-inə qoy."
          />
        </div>
      </Section>
    </Article>
  )
}
