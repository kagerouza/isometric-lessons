import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Permissions". Technical terms (umask, owner, group, others, mode, script, kernel, root,
 * chmod…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'umask bit-ləri götürür',
    caption:
      'Yeni fayl 666-dan (hamı üçün oxuma və yazma), qovluq isə 777-dən başlayır. umask bundan bit-ləri çıxarır. 022 group və others üçün yazmanı götürür.',
  },
  {
    title: 'Mode sətrini oxumaq',
    caption:
      'Tip hərfindən sonra üç üçlük gəlir: owner, group, others. notes.txt rw- r-- r---dir: sən yaza bilərsən, hamı oxuya bilər. Qovluqda x da var, o da içəri girməyə icazə verir.',
  },
  {
    title: 'x yoxdursa, işləmir',
    caption:
      'deploy.sh düzgün script-dir, amma ./deploy.sh kernel-dən faylın özünü işə salmağı istəyir, bunun üçün x bit-i lazımdır. Onda yoxdur, ona görə: Permission denied.',
  },
  {
    title: 'bash-ə oxumaq kifayətdir',
    caption:
      'bash deploy.sh işləyir: burada işləyən proqram bash-dir və faylı adi mətn kimi oxuyur. x bit-i yalnız faylın özü icra olunanda vacibdir.',
  },
  {
    title: 'chmod +x',
    caption: 'chmod +x icra bit-ini əlavə edir və indi ./deploy.sh işləyir. CI-da Permission denied deyən script üçün adi düzəliş budur.',
  },
  {
    title: '+x umask-a tabe olur',
    caption:
      'Sadə +x umask-ın icazə verdiyi yerə x əlavə edir: owner, group və others, amma yazma səndə qalır. rwxr-xr-x script üçün normal mode-dur.',
  },
  {
    title: 'Owner-ə də rədd',
    caption:
      'chmod 200 owner-ə yazmanı saxlayır, oxumanı yox. Kernel sənə aid olan üçlüyü, owner-inkini yoxlayır və orada r yoxdur. Faylın sahibi olmaq yoxlamanı ötürmür.',
  },
  {
    title: 'Secret-lər üçün 600',
    caption:
      '600 owner üçün rw-, başqa heç kim üçün heç nə deməkdir. Rəqəmlər hər üçlükdə r=4, w=2, x=1-in cəmidir. SSH bundan açıq olan private key-ləri qəbul etmir.',
  },
  {
    title: '777 onu hamıya açır',
    caption:
      '777 maşındakı hər hesaba oxuma, yazma və işə salma verir. Başqa istənilən istifadəçi və ya service deploy.sh-i yenidən yaza bilər, onu işə salan növbəti adam isə onların kodunu işlədir.',
  },
  {
    title: 'Daha sərt umask',
    caption:
      'umask 077 group və others-dən hər şeyi götürür, ona görə yeni fayllar private başlayır. Key və ya token yazan script-lərdə onu fayl yaranmazdan əvvəl təyin et.',
  },
]

export const legend = ['diqqətdəki əmr və ya fayl', 'sakit duran mode və ya qayda', 'icazə var və ya düzgün mode', 'rədd edilib və ya hamıya açıqdır', 'işlədilmir']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Hər faylda doqquz bit var: <Term>owner</Term>, <Term>group</Term> və <Term>others</Term> üçün oxuma, yazma və
          icra (<Code>rwx</Code>). Process faylı açanda və ya işə salanda kernel ona aid olan bir üçlüyü seçir (faylın
          sahibidirsə owner, yoxsa group, yoxsa others) və yalnız o üçlüyü yoxlayır. Yeni fayllar bit-lərini default
          dəyərdən <Term>umask</Term> çıxılmaqla alır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Üç üçlük">
            <Code>-rwxr-xr-x</Code>: tip hərfi (<Code>-</Code> fayl, <Code>d</Code> qovluq, <Code>l</Code> link), sonra
            owner, group, others. Octal-da hər üçlük r=4 + w=2 + x=1-dir, deməli bu 755-dir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="x fərqli şeylər deməkdir">
            faylda x kernel-ə onu işə salmağa icazə verir (<Code>./deploy.sh</Code>). Qovluqda x içəri girib fayllara
            çatmağa icazə verir; r isə yalnız adları siyahıya almağa.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="umask">
            fayllar 666-dan, qovluqlar 777-dən başlayır və umask-ın bit-ləri çıxarılır. 022 644 və 755 verir; 077 isə
            600 və 700.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Həddən artıq açıq olmaq deşikdir">
            script, config və ya PATH-dəki qovluq üçün others-ə yazma icazəsi maşındakı istənilən hesaba sənin növbəti
            işə salacağın şeyi dəyişməyə imkan verir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Permission denied deyən script-ə chmod +x lazımdır (və ya bash script.sh kimi işə sal). Ona heç vaxt 777 lazım deyil.',
            'Key-lər, token-lər və .env faylları: 600, onları oxuyan hesaba məxsus. Onları saxlayan qovluqlar: 700.',
            'Secret yaradan script-in əvvəlində umask 077 təyin et ki, onlar heç vaxt, bir anlıq da oxuna bilən olmasın.',
            'Mode sətirlərini yaddaşdan təxmin etmək əvəzinə stat -c "%A %n" və ya ls -l ilə, octal-ı stat -c %a ilə yaz.',
            'Review-da chmod -R 777, config-ə chmod 666 və mode-dan yan keçmək üçün sudo-nu qırmızı bayraq say: hansı hesaba hansı bit lazım olduğunu tap.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="root oxuma və yazma yoxlamasını keçir">
            Superuser r və w bit-lərinə məhəl qoymur (faylı işə salmaq üçün yenə ən azı bir x lazımdır).{' '}
            <Code>sudo</Code> ilə işləyib onsuz fail olan script-də adətən bug yox, mode problemi var.
          </Trap>
          <Trap title="Git yalnız x bit-ini saxlayır">
            Git faylı yalnız 644 və ya 755 kimi saxlayır. Windows-dan commit olunmuş script-də{' '}
            <Code>git update-index --chmod=+x script.sh</Code> işlətməsən x bit-i olmur, ona görə Linux CI-da
            Permission denied ilə fail olur.
          </Trap>
          <Trap title="Windows və Git Bash">
            NTFS-də rwx bit-ləri yoxdur. Git Bash-də <Code>chmod</Code> heç nə etmir, <Code>stat</Code> isə mode-u fayl
            adından təxmin edir, ona görə icazə problemləri yalnız script Linux-a çatanda üzə çıxır.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Hər script real Linux-da (GitHub Actions-da Ubuntu) root yox, adi istifadəçi kimi, təzə, boş qovluqda bash
            ilə işləyir. Error-lar script-i <Code>script.sh</Code> kimi göstərir. Key saxtadır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu CI düzəlişini approve edərdinmi? Script və .env faylı hansı mode-larla qalır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Job-a yalnız chmod +x app/run.sh lazım idi. -R 777 secret faylını da runner-dəki və ya server-dəki hər hesab üçün oxuna və yazıla bilən etdi, script-i isə hər kəs üçün yazıla bilən."
          />
          <Quiz
            filename="predict.sh"
            question="umask 027. Yeni fayl və qovluq hansı mode-ları alır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="027 group-dan yazmanı, others-dən isə hər şeyi götürür. Fayl 666-dan başlayıb 640 olur; qovluq 777-dən başlayıb 750 olur."
          />
          <Quiz
            filename="predict.sh"
            question="Qovluqda r var, x yoxdur. ls və cat nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Qovluqda r adlar siyahısını oxumağa icazə verir, ona görə ls note.txt çap edir. İçəridəki faylı açmaq üçün qovluqda x lazımdır, ona görə faylın özü oxuna bilən olsa da cat rədd edilir."
          />
        </div>
      </Section>
    </Article>
  )
}
