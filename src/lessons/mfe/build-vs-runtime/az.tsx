import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Joining at build time or runtime". Technical terms (package, remote, host, build, deploy, chunk,
 * runtime, bundle…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Package kod qovluğudur',
    caption:
      'pkg/ app deyil: config-i, server-i yoxdur. O, başqa komandanın dərc etdiyi npm package-in yerini tutur. Onu import edən hər kəs build zamanı kodunun nüsxəsini alır.',
  },
  {
    title: 'Header remote-dur',
    caption:
      'Header komandası öz app-ini build edir və Header.js-i remoteEntry.js vasitəsilə açır. Kodu öz server-ində, :3001-də qalır və yalnız səhifə istəyəndə fetch olunur.',
  },
  {
    title: 'Build zamanı birləşir',
    caption:
      'Nisbi import-u webpack host-u build edərkən həll edir. Footer mətni host-un öz output-una kopyalanır, ona görə host-un dist-i indi footer v1 saxlayır.',
  },
  {
    title: 'Runtime-da birləşir',
    caption:
      'header/Header həll olunmamış qalır. Host-un build-ində yalnız remoteEntry.js-in ünvanı var; Header.js-in nə dediyini səhifə yüklənəndə :3001-in verdiyi fayl həll edir.',
  },
  {
    title: '1-ci gün: ikisi də v1',
    caption:
      'Səhifə main.js-i host-dan, Header chunk-ını header-in server-indən yükləyir. Hər iki hissə v1-dədir, ona görə birləşmənin iki yolunu hələ heç nə ayırmır.',
  },
  {
    title: 'Hər iki komanda kodunu dəyişir',
    caption:
      'write() mənbə fayllarını dəyişir: package indi footer v2, Header.js header v2 deyir. Hələ heç nə build olunmayıb, ona görə hər iki dist hələ v1 verir.',
  },
  {
    title: 'Yalnız header redeploy olunur',
    caption:
      "build('header') yalnız header app-ini yenidən build edir, komandası release edəndə olduğu kimi. Onun remoteEntry.js-i və chunk-ı indi v2 verir. Host-a toxunulmur.",
  },
  {
    title: 'Remote dəyişdi, package yox',
    caption:
      'Reload-dan sonra header v2 deyir: səhifə yeni chunk-ı fetch etdi. Footer isə hələ v1 deyir, çünki köhnə nüsxə host-un main.js-inin içindədir və onu yalnız host build-i əvəz edir.',
  },
  {
    title: 'Host build-i package-i götürür',
    caption:
      'Host-un yenidən build-i footer v2-ni output-una kopyalayır və səhifə hər ikisini v2-də göstərir. Package onu işlədən hər app-in build-ini tələb edir; remote-a isə yalnız öz deploy-u lazımdır.',
  },
]

export const legend = ['indi işdədir', 'sakit duran fayl və ya ayar', 'build olundu, yükləndi, göründü', 'app-lar arasında keçir və ya köhnədir', 'build olunub, heç yüklənmir']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Başqa komandanın kodu səhifənə iki yolla çata bilər. <Term>Package</Term> (npm package, workspace qovluğu, nisbi
          import) <Term>build zamanı</Term> birləşir: bundler onun kodunu sənin output-una kopyalayır və bu nüsxə yenidən
          build edənə qədər dəyişmir. <Term>Federated remote</Term> isə <Term>runtime</Term>-da birləşir: build-ində yalnız
          ünvan olur və brauzer səhifə hər yüklənəndə o ünvanın verdiyini fetch edir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Build zamanı">
            package-in kodu sənin <Code>main.js</Code>-inin içindədir. Yeni versiya istifadəçilərə yalnız onu işlədən hər
            app yeniləyib yenidən build edəndə çatır. Test etdiyin şey məhz release olunan şeydir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Runtime">
            remote-un kodu öz server-indədir. Komandası deploy edəndə onu yükləyən hər səhifə növbəti yüklənmədə yeni
            versiyanı alır, sənin tərəfində heç bir build olmadan.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Release-i kim idarə edir">
            package-də yeni versiyanı nə vaxt götürməyi istifadəçi tərəf həll edir. Remote-da isə istehsalçı həll edir,
            hamı üçün birdən.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Aralarında seçim">
        <p>
          Heç biri daha yaxşı deyil; release qərarını fərqli əllərə verirlər. Design system, tarix library-si və ya
          helper-lər dəsti package-ə uyğundur: istifadəçilər nə vaxt yeniləyəcəklərini özləri seçmək istəyir, sınıq
          release isə heç kimin yenidən build etmədiyi səhifəyə çatmamalıdır. Bir komandanın başdan-başa sahib olduğu
          hissə, məsələn header, checkout və ya axtarış qutusu, remote-a uyğundur: o komanda beş başqa komandadan rebuild
          istəmədən düzəlişi bu gün release etmək istəyir. Remote-un qiyməti odur ki, birləşməni istifadəçilər görməzdən
          əvvəl heç nə yoxlamır, ona görə host ilə remote arasındakı müqaviləni əl ilə qorumaq lazımdır, pis remote
          deploy-u isə bütün səhifələrə birdən çatır.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'İstifadəçilər yeniləmə vaxtını seçməlidirsə package, sahib öz başına release etməlidirsə remote işlət.',
            'Package düzəlişi istifadəçilərə yalnız onu bundle edən hər app yenidən build və deploy olunandan sonra çatır.',
            'Remote deploy-u növbəti yüklənmədə hər səhifəyə çatır: release etməzdən əvvəl onu işlədən host-larla test et.',
            'Remote komandanın source-unu path ilə import etmə: onların kodunu build-ində dondurursan, onlar isə deploy-larını itirir.',
            'Hər iki app-in bundle etdiyi kod səhifədə iki dəfə olur, bəlkə də iki fərqli versiyada.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyər tələlər">
        <Traps>
          <Trap title="Eyni package-in iki nüsxəsi">
            Host və remote eyni package-i bundle edirsə, səhifədə iki nüsxə olur və bir tərəf yenidən build olunandan
            sonra onlar fərqlənə bilər, quiz 1-də göründüyü kimi. React kimi state saxlayan kod üçün iki nüsxə hər şeyi
            sındırır; federation-un <Code>shared</Code> seçimi bunu düzəldir,{' '}
            <LessonLink course="mfe" slug="shared-singletons">
              növbəti dərslərdə
            </LessonLink>
            .
          </Trap>
          <Trap title="Host build-i remote-u yeniləmir">
            Host-u yenidən build etmək package-in ən yeni kodunu götürür, amma remote hələ öz dist-ində nə varsa onu
            verir. Quiz 2 header-in source-u dəyişəndən sonra host-u build edir: səhifə yenə header v1 deyir.
          </Trap>
          <Trap title="Brauzer cache-i də remote-u gecikdirə bilər">
            Nümunə hər faylı <Code>Cache-Control: no-store</Code> ilə verir. Real server-də cache-lənmiş{' '}
            <Code>remoteEntry.js</Code> köhnə versiyanı bir müddət yaşada bilər;{' '}
            <LessonLink course="mfe" slug="deploys-and-caching">
              deploy-lar və caching dərsi
            </LessonLink>{' '}
            bunu göstərir.
          </Trap>
          <Trap title="Console nəyi göstərir">
            Nümunə real webpack 5 və <Code>@module-federation/enhanced</Code> ilə build olunur, :3000 (host) və :3001
            (header) üzərində verilir və headless Edge-də açılır. <Code>write()</Code> listing-dəki faylı dəyişir,{' '}
            <Code>build()</Code> isə bir app-i yerində yenidən build edir, deploy da məhz bunu edir;{' '}
            <Code>page.reload()</Code> istifadəçinin səhifəni yenidən açmasıdır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Header indi pkg/footer.js-i də import edir. Package v2 olur və yalnız header yenidən build olunur. Səhifə nə göstərir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Header-in yeni build-i footer v2-ni öz chunk-ına kopyaladı; host-un main.js-i isə hələ footer v1 saxlayır. Bir səhifə, bir package-in iki nüsxəsi, iki versiyada."
          />
          <Quiz
            filename="predict.js"
            question="Hər iki source v2-yə dəyişir, amma bu dəfə yalnız host yenidən build olunur. Səhifə nə göstərir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Host build-i package-in yeni kodunu götürür, ona görə footer v2-dir. Header isə header-in heç kimin yenidən build etmədiyi öz dist-indən gəlir, ona görə v1 qalır."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiqləyərdinmi? Host Header.js-i remote-dan yox, header-in source qovluğundan import edir. Header komandası deploy edəndə nə olur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. Path ilə import remote-u package-ə çevirir: header host-un build-ində donur, ona görə header komandasının deploy-u host yenidən build olunana qədər heç nəyi dəyişmir. Remote olmağın səbəbini itirdilər."
          />
        </div>
      </Section>
    </Article>
  )
}
