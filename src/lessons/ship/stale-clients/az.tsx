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
 * Azerbaijani copy for "Stale clients after a deploy". Technical terms (tab, chunk, asset, hash, cache, deploy,
 * endpoint, ChunkLoadError, service worker, CDN, build…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Məzmununa görə adlanan fayllar',
    caption:
      'Build hər faylı içindəkinin hash-inə görə adlandırır, ona görə yeni versiya yeni ad alır. v1-i deploy et: server-də index.html və bir chunk var, istifadəçi səbəti açanda yüklənən cart.',
  },
  {
    title: 'Tab səhifəni açır',
    caption:
      'Tab 1 index.html-i yükləyir, o da sonra yüklənməli olan cart chunk-ının adını verir. Tab açıq qaldığı müddətcə bu adı saxlayır: saatlarla, bəzən günlərlə.',
  },
  {
    title: 'İki cache qaydası',
    caption:
      'index.html no-cache-dir: browser hər dəfə server-dən yoxlayır, ona görə deploy-lardan xəbər tutur. Hash-li chunk immutable-dır: o dəyişəndə adı da dəyişir, ona görə bir il cache oluna bilər.',
  },
  {
    title: 'v2-ni deploy et',
    caption:
      'Deploy qovluğu əvəz edir: yeni index.html, yeni chunk, köhnə chunk isə yoxdur. Tab 1 bundan xəbərsizdir. O, hələ v1-in kodunu işlədir.',
  },
  {
    title: 'Yeni tab-lar qaydasındadır',
    caption:
      'Tab 2 deploy-dan sonra açılır. O, yeni index.html-i alır, çünki index heç vaxt yoxlanmadan cache olunmur, və yeni chunk adını.',
  },
  {
    title: 'Köhnə tab Cart-a klikləyir',
    caption:
      'Tab 1 artıq olmayan cart-3bfc26.js-i istəyir: 404. Browser-də bu ChunkLoadError-dur və cart düyməsi sadəcə heç nə etmir. Server-in log-larında heç nə səhv görünmür.',
  },
  {
    title: 'Köhnə asset-ləri saxla',
    caption:
      'v3-ü başqa cür deploy et: yeni faylları əlavə et və əvvəlkiləri saxla. Hash-li adlar heç vaxt toqquşmur, ona görə köhnə və yeni chunk-lar yan-yana dura bilər. Bir neçə gündən sonra təmizlə.',
  },
  {
    title: 'Köhnə tab-lar işləməyə davam edir',
    caption:
      'Tab 2 v2 altında açılıb və v3 deploy-undan sonra v2-nin chunk-ını istəyir: 200. Köhnə asset-ləri saxlamaq son deploy-ların tab-larını əhatə edir; ChunkLoadError-da reload qalanını (quiz 3).',
  },
  {
    title: 'API-lər üçün də eynidir',
    caption:
      'Köhnə tab-lar API-ni də köhnə qaydada çağırır. Dəyişiklikdən sonra köhnə endpoint-ləri bir müddət işlək saxla və client-lərə cari build-i de ki, köhnəlmiş tab özünü reload edə bilsin (quiz 2).',
  },
]

export const legend = [
  'təzə deploy olunub / yoldadır',
  'açıq tab və ya fayl',
  'serve olunub, işləyir',
  'yoxdur: köhnə tab üçün 404',
  'boşda',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Deploy server-i əvəz edir, insanların browser-lərində artıq işləyən kodu yox. Dünən açılmış tab dünənki
          JavaScript-i işlədir və o, <Term>hələ dünənki faylları və endpoint-ləri istəyir</Term>. Bölünmüş bundle-lar
          bunu pisləşdirir: səhifənin chunk-ı yalnız istifadəçi oraya gedəndə, səhifə yükləndikdən xeyli sonra gətirilir.
          Ona görə hər deploy-un köhnə client-lərdən ibarət quyruğu var və server onlara cavab verməlidir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Məzmun hash-li adlar">
            <Code>cart-3bfc26.js</Code>: məzmun dəyişəndə ad da dəyişir. Bu, faylı əbədi cache etməyi təhlükəsiz edir
            və köhnə ilə yeni versiyalar heç vaxt bir-birinin üstünə yazılmır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="İki cache qaydası">
            HTML giriş nöqtəsi <Code>no-cache</Code>-dir (hər dəfə revalidate), hash-li asset-lər isə{' '}
            <Code>max-age=31536000, immutable</Code>.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="ChunkLoadError">
            köhnə tab deploy-un sildiyi chunk-ı istəyir. Düymə heç nə etmir, server isə yalnız artıq heç kimin link
            vermədiyi fayl üçün 404 görür.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Köhnə API-lər">
            köhnə kod tab reload olunana qədər endpoint-ləri köhnə adları və formaları ilə çağırır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Build olunan asset-ləri məzmun hash-i ilə adlandır, immutable kimi cache et və onları adlandıran HTML-i heç vaxt cache etmə.',
            'Qovluğu əvəz etməklə yox, fayl əlavə etməklə deploy et. Əvvəlki release-lərin asset-lərini günlərlə saxla, sonra sil.',
            'Chunk yükləmə xətalarını tut və səhifəni bir dəfə reload et, guard ilə ki, real outage dövrə girməsin.',
            'Endpoint-in adını və ya formasını dəyişəndən sonra onu ən azı köhnə tab-lar yaşadığı qədər işlək saxla.',
            'Cavablarla cari build id-ni göndər ki, client köhnəldiyini görüb sakit anda reload etsin.',
            'Deploy-dan sonra /assets/ üçün 404-lərə bax: bunlar sınıq link-lər yox, fail olan köhnə client-lərdir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="HTML-i cache etmək">
            index.html-ə “sürət üçün” max-age vermək o deməkdir ki, browser-lər deploy-dan sonra köhnə chunk-ları istəməyə
            davam edir (quiz 1). Köhnə fayllar yoxdursa, bütün səhifə o qədər müddət sınıq qalır.
          </Trap>
          <Trap title="CDN-lər də saxlayır">
            Server-in qarşısındakı CDN nə desən onu cache edir. Deploy-da HTML-i purge et və ya version-la, CDN-in hansı
            cache header-lərini ötürdüyünü yoxla. Web kursundakı{' '}
            <LessonLink course="web" slug="caching">
              HTTP caching
            </LessonLink>{' '}
            dərsinə bax.
          </Trap>
          <Trap title="Service worker-lər köhnə versiyanı saxlayır">
            Cache-lənmiş app shell-i serve edən service worker worker yenilənənə qədər tab-ı reload-lar boyu köhnə
            versiyada saxlaya bilər. Onun yenilənmə axınını deploy ilə birlikdə planla.
          </Trap>
          <Trap title="Console nə göstərir">
            Server real lokal HTTP server-dir, request-lər real fetch çağırışlarıdır; “tab-lar” isə səhifənin onlara
            verdiyi chunk adını yadda saxlayan dəyişənlərdir. Quiz-lər browser cache-ini və server-i saxta saat ilə adi
            funksiyalar kimi modelləşdirir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? O, index.html-i asset-lər kimi bir gün cache edir. Bir saat sonra v2 deploy olunur. Browser nə edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Browser index.html-i soruşmadan cache-dən verir, ona görə o hələ deploy-un sildiyi v1 chunk-ını adlandırır. Geri qayıdan hər ziyarətçi bir günə qədər sınıq səhifə alır. HTML-i no-cache ilə cache et."
          />
          <Quiz
            filename="predict.js"
            question="v2 endpoint-in adını dəyişdi. Deploy-dan əvvəl açılmış tab köhnəsini çağırır. O, nə alır və köhnəldiyini bilə bilərmi?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Köhnə path 404-dür, amma x-build header-i tab-a daha yeni build-in cavab verdiyini deyir, ona görə o, səssizcə fail olmaq əvəzinə reload edə bilər. Daha yaxşısı, köhnə tab-lar gedənə qədər /api/cart-ı alias kimi saxla."
          />
          <Quiz
            filename="predict.js"
            question="Köhnə tab v1-in chunk-ını silən deploy-dan sonra cart-ı açır. Tətbiq chunk yükləmə xətasında bir dəfə reload edir. Nə baş verir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="İlk yükləmə 404-dür, reload v2-nin chunk adı olan yeni index.html-i gətirir və cart açılır. Yeni chunk da fail olsa, reloaded flag-i sonsuz reload dövrəsini dayandırır."
          />
        </div>
      </Section>
    </Article>
  )
}
