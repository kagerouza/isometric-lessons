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
 * Azerbaijani copy for "Config that fails late". Technical terms (environment variable, config, deploy, handler,
 * request, health check, truthy, template string, load balancer, startup…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Deploy nə qoyub',
    caption:
      'Yeni release-in üç ayarı var. PORT boş gəlib, PAYMENTS_ON "false" mətnidir, PAYMENTS_URL-i isə heç kim əlavə etməyib. Environment-dəki hər dəyər ya string-dir, ya da yoxdur.',
  },
  {
    title: 'İstifadə olunduğu yerdə oxunur',
    caption:
      'Handler env.PAYMENTS_ON və env.PAYMENTS_URL-i request gələndə oxuyur. Startup-da onlara heç kim baxmır, ona görə pis dəyər bir müştəri onu tapana qədər gözləyir.',
  },
  {
    title: 'Boş port 0-dır',
    caption:
      'Number("") NaN yox, 0-dır. listen(0) OS-dən istənilən boş port-u istəyir, ona görə app load balancer-in bilmədiyi port-da rahatca başlayır.',
  },
  {
    title: 'Deploy yaşıl olur',
    caption:
      'Process işləyir və sadə health check cavab verir. Pipeline-ın bütün yoxlamaları keçir, çünki heç biri payment ayarlarını oxumur.',
  },
  {
    title: '"false" true-dur',
    caption:
      'İlk sifariş gəlir. Boş olmayan hər string truthy-dir, "false" və "0" da, ona görə komanda söndürdüyü halda payments branch-i işləyir.',
  },
  {
    title: 'URL-də undefined',
    caption:
      'Olmayan dəyişən undefined kimi oxunur, template string onu "undefined" mətninə çevirir. App charge-ı undefined/charge-a göndərir: bug-ı deploy uğurlu olandan dəqiqələr sonra ilk müştəri tapır.',
  },
  {
    title: 'Bir dəfə, startup-da yoxla',
    caption:
      'Düzəliş server başlamazdan əvvəl bütün ayarları bir function-da oxuyur. Config səhvdirsə, yeni versiya heç vaxt traffic almır və köhnəsi xidmət etməyə davam edir.',
  },
  {
    title: 'Hər problemi topla',
    caption:
      'Hər yoxlama ilk səhvdə throw etmək əvəzinə mesaj əlavə edir. Sınıq deploy-u düzəldən adam bütün siyahını istəyir, hər cəhddə bir xəta yox.',
  },
  {
    title: 'Başlamaqdan imtina et',
    caption:
      'İki problem, bir xəta. Process listen-dən əvvəl çıxır, ona görə deploy müştərinin qarşısında yox, köhnə versiyanın hələ işlədiyi pipeline-da uğursuz olur.',
  },
  {
    title: 'Bundan sonra tipli',
    caption:
      'Düzgün dəyərlərlə loadConfig number və əsl boolean qaytarır. Kodun qalanı process.env-i yox, config.paymentsOn-u oxuyur, ona görə string qaydaları bu bir function-da qalır.',
  },
]

export const legend = [
  'deploy addımı və ya yolda olan request',
  'deploy olunduğu kimi ayar: string',
  'sağlam, xidmət edildi, yoxlamadan keçən dəyər',
  'pis dəyər / uğursuz request',
  'olmayan ayar',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Environment variable <Term>ya string-dir, ya da heç nə</Term>. Number yoxdur, boolean yoxdur, heç kimin
          qoymadığı ad üçün xəta da yoxdur. Handler-in içində <Code>process.env.X</Code> oxuyan kod hər ayarı sonra,
          ona ehtiyacı olan ilk request-in verəcəyi sual edir. O vaxta deploy artıq yaşıl olub, çünki process-i
          başlatmaq və <Code>/health</Code>-ə cavab vermək bu dəyərlərə toxunmayıb. Düzəliş hər sualı server listen
          etməzdən əvvəl bir dəfə vermək və hər hansı cavab səhvdirsə başlamaqdan imtina etməkdir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="String-lər">
            <Code>"false"</Code> və <Code>"0"</Code> truthy-dir. <Code>Number("")</Code> 0-dır,{' '}
            <Code>Number(" 8080")</Code> isə 8080. <Code>parseInt("30s")</Code> 30-dur. JavaScript demək olar hər
            şeyi şikayətsiz çevirir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Olmayan">
            qoyulmamış dəyişən <Code>undefined</Code>-dır və template string onu “undefined” mətni kimi çap edir: xəta
            yox, heç yerə aparmayan URL.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Gec uğursuz olur">
            tənbəl oxunan dəyəri o koda ilk çatan müştəri yoxlayır, deploy uğurlu sayılandan dəqiqələr və ya günlər
            sonra.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Tez uğursuz olur">
            startup-da bir <Code>loadConfig()</Code> hər dəyəri parse edir, hər problemi toplayır və listen-dən əvvəl
            çıxır. Orchestrator crash görür, rollout dayanır, köhnə versiya xidmət etməyə davam edir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'process.env-i bir yerdə, startup-da oxu. Qalan hər şey parse olunmuş config object-ini import edir.',
            'Boolean-ları truthiness ilə yox, açıq siyahıya ("true" / "false") qarşı parse et, qalanını rədd et.',
            'Number-ləri pattern və ya Number.isInteger və aralıqla yoxla; boş string sıfır deyil.',
            'Boş dəyəri olmayan say, tələb olunan dəyərləri tələb et: URL və ya key üçün səssiz default olmasın.',
            'Hər problemi topla, hamısını bir xətada çap et və listen-dən əvvəl sıfırdan fərqli kodla çıx.',
            'Adlara vahid əlavə et (TIMEOUT_MS, MAX_BODY_KB) ki, 30-un nə demək olduğunu heç kim təxmin etməsin.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="|| və ?? ilə default-lar">
            <Code>Number(env.X) || 3</Code> qəsdən qoyulmuş 0-ı 3-ə çevirir, <Code>env.X ?? 5000</Code> isə boş
            string-i saxlayır və o sonra 0 olur (quiz 1). “Qoyulmayıb”-ın nə demək olduğunu bir dəfə, loader-də qərara al.
          </Trap>
          <Trap title="Heç nə oxumayan health check">
            Yalnız process-in işlədiyini sübut edən check sınıq config ilə keçir. Onu startup yoxlaması tutur; readiness
            check run time-da dəyişən şeyləri, məsələn database-i əlavə edə bilər (bax:{' '}
            <LessonLink course="ship" slug="health-checks">
              Health checks that lie
            </LessonLink>
            ).
          </Trap>
          <Trap title="Validation kitabxanaları">
            zod, envalid və convict <Code>loadConfig</Code>-un etdiyini daha az yazı ilə edir. Əsas məsələ onların harada
            işləməsidir: startup-da, bütün dəyişənlər üzərində, başqa hər şey import olunmazdan əvvəl.
          </Trap>
          <Trap title="Console nəyi göstərir">
            Deploy-un environment-i sample-da <Code>process.env</Code> yox, object-dir, “ilk sifariş” isə sample-ın
            127.0.0.1-də özünə göndərdiyi request-dir. Server və parse əsl Node-dur. Environment-ə görə dəyişən ayarlar{' '}
            <LessonLink course="ship" slug="one-build-many-envs">
              One build, many environments
            </LessonLink>{' '}
            dərsində yenə çıxır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? O, hər ayar üçün ağlabatan default vəd edir. Komanda retry-ları söndürmək üçün RETRIES=0 qoyub, default qalsın deyə TIMEOUT_MS-i boş saxlayıb. App nəyi istifadə edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Retry-lar yalnız təsadüfən düz çıxır: '0' boş olmayan string-dir, ona görə || onu saxlayır. Bug timeout-dadır: ?? yalnız null və undefined-ı əvəz edir, ona görə boş string qalır və Number('') 0-dır. İndi hər çıxan call dərhal timeout olur. Boşu olmayan say və aralığı yoxla."
          />
          <Quiz
            filename="predict.js"
            question="Kiminsə '0', başqasının 'False' qoyduğu flag-ı oxumağın üç yolu. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Boolean('0') true-dur: boş olmayan hər string truthy-dir. '0' == false da true-dur, çünki loose equality hər iki tərəfi number-ə çevirir. JSON.parse yalnız kiçik hərfli true və false bilir, ona görə 'False' throw edir. Boolean-ları açıq siyahıya qarşı parse et, qalanını rədd et."
          />
          <Quiz
            filename="predict.js"
            question="Environment-ə əllə köçürülmüş dəyərlər. Hər çevirmə nə verir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Number boşluqları kəsir, ona görə ' 8080' keçir. parseInt ilk rəqəm olmayan simvolda dayanır, ona görə '30s' 30 olur və millisaniyə gözləyən kod 30 ms gözləyir. '4.5' worker number-dir, amma say deyil. Tam ədədləri pattern ilə yoxla və vahidi ada yaz."
          />
        </div>
      </Section>
    </Article>
  )
}
