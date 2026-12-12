import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Dependencies and the supply chain". Technical terms (package, dependency, install script,
 * lockfile, registry, build, CI, flag, release…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Install script-i olan package',
    caption:
      'color-utils registry-dən gələn package-i əvəz edir. Onun package.json-u postinstall script-i adlandırır, npm onu package-i quraşdırandan sonra işlədir. Bu, yalnız boş fayl yaradır.',
  },
  {
    title: 'Install, script-lər atlanır',
    caption:
      '--ignore-scripts ilə npm package-i resolve və link edir, lockfile-ı yazır, amma onun heç bir lifecycle script-ini işlətmir. Fayl yaranmır.',
  },
  {
    title: 'Adi install onu işlədir',
    caption:
      'Flag olmadan npm script-i install-ın bir hissəsi kimi, heç nə soruşmadan işlədir. Fayl yaranır: bu maşında üçüncü tərəfin kodu işlədi.',
  },
  {
    title: 'Sənin istifadəçinlə',
    caption:
      'Script sənin icazələrin və environment-inlə işləyir: ~/.npmrc-ni, SSH key-ləri və CI token-lərini oxuya, şəbəkəyə müraciət edə bilər. Populyar package-lərin ələ keçirilmiş release-ləri məhz bunu edib.',
  },
  {
    title: 'package.json irəli gedir',
    caption:
      'Kimsə package.json-a left-pad əlavə edir, amma lockfile-ı yeniləmir. Lockfile hələ də əvvəl quraşdırılanı dəqiq sadalayır.',
  },
  {
    title: 'npm ci rədd edir',
    caption:
      'npm ci yalnız lockfile-ın dediyini quraşdırır. package.json lockfile-da olmayan nəsə istəyəndə, öz-özünə təzə versiyalar resolve etmək əvəzinə xəta ilə çıxır.',
  },
  {
    title: 'Az, sabitlənmiş, review olunmuş',
    caption:
      'Hər dependency işlətdiyin koddur. Onu lockfile və npm ci ilə sabitlə, lockfile dəyişikliklərini kod kimi review et, bacardığın yerdə install script-lərini söndür və package-ə ümumiyyətlə ehtiyacın olub-olmadığını soruş.',
  },
]

export const legend = [
  'işlətdiyin əmr',
  'npm-in öz işi',
  'elan olunduğu kimi package / nəzərdə tutulduğu kimi yazılıb',
  'işləyən üçüncü tərəf kodu / onun təsiri',
  'atlanıb, rədd olunub / toxunulmayıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>npm install</Code> heç vaxt tanımadığın yüzlərlə adamın yazdığı kodu yükləyir və bir hissəsini dərhal
          işlədir: <Term>install script</Term>-ləri install zamanı işləyir, hər package-in öz kodu isə nəsə onu ilk
          dəfə yükləyəndə. Hər müəllif, onların hər hesabı və hər dependency-si sənin <Term>supply chain</Term>-inin
          hissəsidir. Hücumlar nadir hallarda sənin kodunu sındırır; onlar sənin özünün quraşdırdığın update kimi
          gəlir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Üçüncü tərəf kodu nə vaxt işləyir">
            install zamanı (<Code>preinstall</Code>, <Code>install</Code>, <Code>postinstall</Code>, transitive
            dependency-lərdə də), build zamanı alət onu yükləyəndə və runtime-da. Hər biri sənin istifadəçinin
            faylları, environment-i və şəbəkəsi ilə işləyir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Review etdiyini sabitlə">
            lockfile hər package-in dəqiq versiyasını və integrity hash-ini qeyd edir. <Code>npm ci</Code> yalnız onu
            quraşdırır və <Code>package.json</Code> razılaşmasa, xəta verir, beləcə CI heç vaxt öz-özünə yeni release
            götürmür.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Səthi kiçilt">
            daha az dependency, düzgün yazılmış tanınmış adlar, mümkün yerdə söndürülmüş install script-ləri və kod kimi
            review olunan lockfile diff-ləri.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Lockfile-ı commit et, CI və deploy-da npm ci ilə quraşdır.',
            'Pull request-lərdə lockfile dəyişikliklərini review et: yeni package-lər, yeni install script-ləri (hasInstallScript), dəyişmiş resolved URL-lər.',
            '--ignore-scripts-ə (və ya .npmrc-də ignore-scripts=true) üstünlük ver, build addımı lazım olan az sayda package-ə icazə ver.',
            'Yeni package-i əlavə etməzdən əvvəl yoxla: dəqiq ad, publisher, yükləmə sayı, repository, son dəfə nə vaxt publish olunub, neçə dependency gətirir.',
            'CI-da npm audit və ya oxşarını işlət və şüurlu şəkildə update et; bildiyin zəif versiya gözlənilməz update-dən yaxşıdır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Typosquat-lar və oxşar adlar">
            Populyar addan bir hərf fərqlənən və ya inandırıcı scope-u olan package-lər səhv yazılışı və ya təxmini
            gözləyir. Package adı uyduran AI assistant səni belə birinə göndərə bilər; onun mövcud və əsl olduğunu
            yoxla.
          </Trap>
          <Trap title="npx nə yükləsə onu işlədir">
            <Code>npx some-tool</Code> quraşdırılmayıbsa, son versiyanı yükləyib işlədir. Versiyanı sabitlə və ya əvvəlcə
            dev dependency kimi quraşdır.
          </Trap>
          <Trap title="Range-lər hərəkət edir">
            <Code>^1.2.0</Code> istənilən 1.x release-i qəbul edir. Lockfile olmadan və ya CI-da{' '}
            <Code>npm install</Code> ilə yeni minor release publish olunan kimi quraşdırılır.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə npm 10 ilə offline işləyir: package-lər temp qovluqdakı folder-lərdir, <Code>file:</Code>{' '}
            dependency-ləri kimi quraşdırılır, install script-i isə yalnız boş fayl yazır. npm ci EUSAGE ilə, yəni
            lockfile yoxlaması ilə düşür.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu məntiqi approve edərdinmi? CI --ignore-scripts ilə quraşdırır, sonra build edir."
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. --ignore-scripts yalnız install hook-larını dayandırır. Package-in öz kodu build, test və ya tətbiq onu require edən kimi eyni səlahiyyətlə işləyir. Bu riski azaldır; quraşdırdığına etibar etmək ehtiyacını aradan qaldırmır."
          />
          <Quiz
            filename="predict.js"
            question="Yoxlama populyar package-dən iki redaktə məsafəsində olan adları işarələyir. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="lodahs lodash-dan iki redaktə uzaqdır (burada yerdəyişmə iki sayılır), expresss express-dən bir. react-dom real package-dir, amma react-dan dörd redaktə uzaqdır, chalk isə siyahıdakı heç nəyə yaxın deyil. Real alətlər həm də çox daha böyük siyahılarla müqayisə edir və scope-ları yoxlayır."
          />
          <Quiz
            filename="predict.js"
            question="Script-ləri olmayan ui-kit əlavə edirsən. Lockfile-da hansı package-lərin install script-i var?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="tiny-dep ui-kit vasitəsilə gəlir və npm onun install script-ini də işlədir. Lockfile install script-i olan hər package-i hasInstallScript kimi işarələyir, bu da yeniləri review-da asan görməyə imkan verir."
          />
        </div>
      </Section>
    </Article>
  )
}
