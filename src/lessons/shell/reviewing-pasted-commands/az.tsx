import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Reviewing a pasted command". Technical terms (script, install, download, eval, sudo, root,
 * input, syntax, trace, review, PATH…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Script sadəcə mətndir',
    caption:
      'curl-un yükləyəcəyi şey əmrlərdən ibarət mətn faylıdır. Diskə yazılanda, heç nə işləməzdən əvvəl onu oxuya bilərsən: nəyi silir, sudo-dan nə istəyir, shell ayarlarına nə əlavə edir.',
  },
  {
    title: 'Şəbəkəsiz curl | sh',
    caption:
      'curl … | sh script-i birbaşa şəbəkədən, gəldikcə sətir-sətir işlədir. Burada install.sh yükləmənin yerini tutur. Üç addımın üçü də gəlir, üçü də işləyir.',
  },
  {
    title: 'Yarımçıq kəsilmiş yükləmə',
    caption:
      'Connection 40 baytdan sonra kəsilir. sh qalanın olmadığını bilmir: addım 1-i, sonra kəsilmiş addım 2-ni işlədir. O sətir rm -rf /tmp/app_old olsaydı, rm -rf /-da dayana bilərdi.',
  },
  {
    title: 'main ən son sətirdə',
    caption:
      'Diqqətli installer-lər hər şeyi funksiyaya qoyur və onu ən son sətirdə çağırır. Kəsilmiş yükləmə indi bitməmiş funksiyadır: sh onu parse edə bilmir və heç nə işlətmir.',
  },
  {
    title: 'eval: data koda çevrilir',
    caption:
      'eval argument-lərini string-ə birləşdirir və əmr kimi işlədir. Adın içində ; echo PWNED var, ona görə salamdan sonra ikinci əmr işləyir. eval-a çatan istənilən input hər şeyi işlədə bilər.',
  },
  {
    title: 'Əvəzinə data kimi ötür',
    caption:
      '"$name" argument kimi verilən printf mətni nöqtəli vergülü ilə birlikdə çap edir. Heç nə iki dəfə parse olunmur. Demək olar ki, həmişə eval-sız yol var.',
  },
  {
    title: 'Hər işləmədə əlavə etmək',
    caption:
      'Install script-lər çox vaxt ~/.bashrc-yə PATH sətri əlavə edir. Installer-i iki dəfə işlət, sətir iki dəfə olacaq. Hər update bir dənə də əlavə edir və hər biri hər yeni terminalda işləyir.',
  },
  {
    title: 'Yalnız yoxdursa əlavə et',
    caption:
      'grep -qxF əvvəlcə dəqiq sətri yoxlayır və onu yalnız orada olmayanda əlavə edir. Installer-i iki dəfə işlətmək indi bir nüsxə qoyur. Təkrar işlətdiyin script-lər təkrar işləməyə təhlükəsiz olmalıdır.',
  },
]

export const legend = [
  'diqqətdəki input',
  'sakit duran mətn',
  'istədiyin kimi işlədi, təhlükəsizdir',
  'işləməməli ikən işlədi, inject olundu, təkrarlandı',
  'heç işləməyib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Yapışdırdığın əmr bütün hüquqlarınla işləyir: faylların, SSH key-lərin, cloud credential-ların. Onu kod kimi
          review et, çünki koddur. README-lərdə, install təlimatlarında və AI-ın yazdığı cavablarda dörd forma təkrar-təkrar
          çıxır: yükləməni shell-ə pipe etmək, <Code>sudo</Code>, <Code>eval</Code> və shell ayarlarına əlavə olunan
          sətirlər. Hər biri bəzən qaydasındadır; sual əlindəki sübutdur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="curl | sh">
            gələni, gəldiyi kimi, diskdə nüsxəsi olmadan işlədir. Kəsilmiş yükləmə script-in yarısını işlədir; ələ
            keçirilmiş server başqa şey göndərir. Yüklə, oxu, sonra işlət.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Lazım olmayan sudo">
            <Code>sudo npm install -g</Code> və ya <Code>sudo pip install</Code> paketin install script-lərini root kimi
            işlədir və qovluqlarında root-a məxsus fayllar qoyur. Addımın niyə root istədiyini soruş; əksəriyyətinə
            lazım deyil.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="eval">
            input-unu ikinci dəfə shell kodu kimi parse edir. Kənardan gələn hər şey (branch adı, fayl adı, form sahəsi)
            onda əmr işlədə bilər.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="~/.bashrc-yə dəyişikliklər">
            bundan sonra açdığın hər terminalda işləyir. Nə əlavə olunduğunu və ikinci işləmənin onu yenidən əlavə
            etmədiyini yoxla.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Install script-i fayla yüklə, oxu (sudo, rm, eval, curl və >> ~/ axtar), sonra həmin faylı işlət.',
            'Sintaksisi yoxlamaq üçün bash -n file, hər əmri işləyərkən görmək üçün set -x işlət; heç biri script-in təhlükəsiz olduğunu demir.',
            'Öz qovluqlarına paket quraşdırmaq üçün sudo-nu qəbul etmə və heç vaxt curl … | sudo sh işlətmə.',
            'eval-ı array-lər, case ifadələri və ya "$var" argument-ləri ilə əvəz et; bacarmırsansa, input sabit siyahıdan gəlməlidir.',
            'Config fayllarını dəyişən script-lər əlavə etməzdən əvvəl yoxlamalıdır (grep -qxF … || echo … >>) ki, təkrar işlətmək təhlükəsiz olsun.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Server fərqi görə bilər">
            Server script-i oxumaq üçün açan browser ilə onu shell-ə pipe edən <Code>curl</Code> arasındakı fərqi görə və
            fərqli məzmun göndərə bilər. Browser-də oxuduğun şey işləyəcək şeyin sübutu deyil. Bir dəfə yüklə, sonra eyni
            faylı oxu və işlət.
          </Trap>
          <Trap title="AI cavabları da yapışdırılmış əmrlərdir">
            Chat cavabından gələn əmrin hüquqları hər hansı digəri ilə eynidir. İşlətməzdən əvvəl bilmədiyin flag-lərə
            bax, məsələn <Code>--force</Code>, <Code>-rf</Code>, <Code>--no-verify</Code> və ya{' '}
            <Code>chmod -R 777</Code>. Dependency quraşdırmaq{' '}
            <LessonLink course="sec" slug="dependencies">dependency-lər</LessonLink> dərsindəki riski daşıyır.
          </Trap>
          <Trap title="Təkrar işlətmək normaldır">
            Installer-lər, setup script-ləri və CI addımları fail-dən və ya update-dən sonra yenidən işləyir. Əlavə edən,
            yaradan və ya user qoşan hər şey əvvəlcə yoxlamalıdır, yoxsa hər təkrar işləmə bir nüsxə də yığır.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Script real Linux-da (GitHub Actions-da Ubuntu) təzə, boş qovluqda və birdəfəlik HOME ilə bash-də işləyir.
            Heç nə yüklənmir: <Code>install.sh</Code> curl-un gətirəcəyi şeyin yerini tutan lokal fayldır və onun
            addımları yalnız echo edir. <Code>head -c 40</Code> kəsilmiş connection-ın yerini tutur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu deploy köməkçisini approve edərdinmi? Branch adı chat əmrindən gəlir. Qovluqda nə qalır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation={
              'Xeyr. eval branch adını shell kodu kimi işlədir, ona görə "; touch owned.txt" də işlədi. İstifadəçidən gələn real branch adı ilə bu, onun istədiyi istənilən əmrdir. deploy "$branch"-i birbaşa çağır və adı ^[A-Za-z0-9._/-]+$ kimi pattern ilə yoxla.'
            }
          />
          <Quiz
            filename="predict.sh"
            question="bash -n script-i işlətmədən yoxlayır. Bu barədə nə deyir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation={
              'Sintaksis qaydasındadır, ona görə syntax ok çap edir. Boş APP_DIR-in ikinci sətri rm -rf "/" etdiyini görmür. -n review deyil, parse yoxlamasıdır.'
            }
          />
          <Quiz
            filename="predict.sh"
            question="set -x hər əmri işləməzdən əvvəl çap edir. Trace nə göstərir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Trace əmrləri expansion-dan sonra göstərir, ona görə ls $f ls a b kimi görünür: iki argument. Yapışdırılmış sətrin əslində nə işlətdiyini görməyin ən tez yolu budur. Trace stderr-ə gedir, ona görə ls-dəki 2>/dev/null onu gizlətmir."
          />
        </div>
      </Section>
    </Article>
  )
}
