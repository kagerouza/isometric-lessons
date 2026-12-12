import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Parallel and intercepting routes". Technical terms (slot, layout, page,
 * default.tsx, soft navigation, hard load, RSC payload, router cache, build, route…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir layout, iki slot',
    caption:
      '@modal adlı folder URL segment-i deyil, slot-dur. Root layout onu children-in yanında prop kimi alır və hər ikisini yerləşdirir. Hər slot cari URL üçün öz faylını özü seçir.',
  },
  {
    title: 'Build iki route görür',
    caption:
      'next build intercepting route /(.)photo/[id]-i əsl /photo/[id]-in yanında göstərir. (.) eyni route səviyyəsi deməkdir: @modal URL segment-i deyil, ona görə (.)photo /photo/[id]-i tutur.',
  },
  {
    title: '/ ünvanının hard load-u',
    caption:
      'children page.tsx-i, yəni prerender olunmuş feed-i alır. @modal-ın / üçün page-i yoxdur, ona görə onu default.tsx doldurur və o null render edir. Brauzer yalnız feed-i göstərir.',
  },
  {
    title: 'Klik soft navigation-dır',
    caption:
      'Link-ə klik yeni document yükləmir. Router /photo/1 üçün RSC payload istəyir və Next-Url: / göndərir ki, server hansı səhifədən gəldiyini bilsin.',
  },
  {
    title: 'Server intercept edir',
    caption:
      'Naviqasiya @modal-ın sahibi olan layout-un içindən başladığı üçün server request-i /(.)photo/1-ə rewrite edir. Modal page @modal slot-una render olunur.',
  },
  {
    title: 'Feed üzərində modal',
    caption:
      'URL artıq /photo/1-dir, amma children əlindəki feed-i saxlayır: soft navigation yalnız dəyişən slot-ları əvəz edir. Dialog eyni DOM-da feed-in üstündə durur.',
  },
  {
    title: 'Back modal-ı bağlayır',
    caption:
      "Back /-ə qaytarır. Router əvvəlki slot vəziyyətini öz cache-indən bərpa edir: @modal default-a qayıdır, feed heç yerə getməmişdi. Heç bir request getmir.",
  },
  {
    title: 'Forward onu yenidən açır',
    caption: 'Forward intercept olunmuş vəziyyəti yenə router cache-dən qaytarır. Modal başqa səhifələr kimi history entry-sidir.',
  },
  {
    title: 'Reload: tam səhifə',
    caption:
      'Reload Next-Url-suz adi document request-idir, ona görə heç nə onu intercept etmir. children əsl photo/[id] page-ini alır, hər request-də render olunur. Feed DOM-da ümumiyyətlə yoxdur.',
  },
  {
    title: 'default.tsx boş slot-u doldurur',
    caption:
      'Bu hard load-da @modal-ın /photo/1 üçün page-i yoxdur, ona görə default.tsx render olunur. Payload slot-u __DEFAULT__ kimi qeyd edir. / və /photo/1-in birbaşa açılmasını bu fayl təmin edir.',
  },
  {
    title: 'default.tsx-i sil: build sınır',
    caption:
      'Next 16.5 slot-ları build vaxtı yoxlayır. Bir slot-un uyğun gəldiyi hər URL üçün qonşu slot-larda page və ya default.tsx olmalıdır, ona görə build dayanır və hər iki URL-i adlandırır.',
  },
  {
    title: 'Köhnə davranış: 404',
    caption:
      'deprecated.looseRouteMatching: true ilə build, köhnə versiyalardakı kimi, keçir və hər iki URL hard load-da 404 qaytarır. Soft navigation yenə işləyərdi, bu bug-ın əvvəllər gizlənməsinin səbəbi də budur.',
  },
]

export const legend = ['indi render olunur', 'prerender olunub', 'brauzerdə / saxlanılıb', 'hər request-də', 'boş / null', 'build error']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Layout-un birdən çox boşluğu ola bilər. <Code>children</Code> gizli olanıdır; yanındakı hər{' '}
          <Code>@folder</Code> başqa bir boşluqdur və layout-a eyni adlı prop kimi ötürülür. Hər URL üçün hər slot
          faylını ayrıca seçir: uyğun <Code>page.tsx</Code>, heç nə uyğun gəlmirsə isə <Code>default.tsx</Code>.{' '}
          <Code>(.)photo/[id]</Code> kimi <Term>intercepting route</Term> mövcud URL üçün ikinci page-dir və yalnız
          layout-un içindən edilən soft navigation-da işlənir. Hard load həmişə əsl page-i alır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Slot">
            <Code>@</Code> ilə başlayan folder. URL-də heç vaxt görünmür, harada render olunacağını layout həll edir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="default.tsx">
            slot-un URL üçün page-i olmayanda hard load-da göstərdiyi şey. Modal slot-u üçün <Code>null</Code> qaytarır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Interception">
            router RSC request-i ilə <Code>Next-Url</Code> (olduğun səhifə) göndərir; server onunla <Code>/photo/1</Code>
            -i <Code>/(.)photo/1</Code>-ə rewrite edir. Response bunu <Code>x-nextjs-rewritten-path</Code>-də deyir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər @slot folder-i yanındakı layout-un prop-una çevrilir. Slot-lar URL segment-i deyil.',
            'Soft navigation-da uyğunluğu olmayan slot-lar əvvəl göstərdiklərini saxlayır. Hard load-da default.tsx render edirlər.',
            'Bir slot-un uyğun gəldiyi URL üçün qonşu slot-da nə page, nə də default.tsx yoxdursa, Next 16.5 build-i sındırır.',
            '(.) eyni route səviyyəsində, (..) bir səviyyə yuxarıda, (...) app root-dan intercept edir. Səviyyələr @slot folder-lərini yox, URL segment-lərini sayır.',
            'Interception yalnız layout daxilindəki client naviqasiyalarında (Link, router.push) baş verir. Reload, yeni tab və adi <a> link-ləri əsl page-i alır.',
            'Intercepting route-a əsl route da lazımdır: build canonical page-i olmayanı rədd edir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Köhnə tutorial-lar 404 vəd edir, Next 16.5 build-i dayandırır">
            <Code>default.tsx</Code> olmadan köhnə versiyalar normal build edirdi və hard load-da <Code>/</Code> və{' '}
            <Code>/photo/1</Code> üçün 404 qaytarırdı, kliklə gəzmək isə işləyirdi. 16.5 bunu build error-a çevirir.{' '}
            <Code>deprecated.looseRouteMatching: true</Code> köhnə davranışı qaytarır; onu müvəqqəti çıxış yolu say.
          </Trap>
          <Trap title="Modal-ı bağlamaq naviqasiyadır">
            Modal history entry-sidir. <Code>router.back()</Code> onu back düyməsi kimi bağlayır; <Code>/</Code>-ə Link
            də işləyir, amma yeni entry əlavə edir. Dialog-u state ilə gizlətsən, URL <Code>/photo/1</Code>-də qalır.
          </Trap>
          <Trap title="Intercept olunmuş payload Next-Url-a görə cache olunur">
            Response <Code>Vary: …, next-url</Code> daşıyır. Eyni URL haradan gəldiyindən asılı olaraq fərqli RSC payload
            verir, ona görə səninlə server arasındakı cache-lər bu header-ə hörmət etməlidir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="page.tsx"
            question="Feed Link əvəzinə adi <a> işlədir. Klik nə göstərir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Adi anchor brauzerə yeni document yüklətdirir. RSC request-i və Next-Url header-i yoxdur, ona görə heç nə intercept etmir: server əsl photo/[id] page-ini render edir, @modal isə default.tsx-ə düşür."
          />
          <Quiz
            filename="page.tsx"
            question="Tam photo səhifəsindən /photo/2-yə Link-ə klikləyirsən. Ekranda nə var?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Interception feed-ə bağlı deyil. Root layout daxilində /photo/[id]-yə hər soft navigation intercept olunur: router Next-Url: /photo/1 göndərdi, children əlindəki tam səhifəni saxlayır, @modal isə photo 2 üçün modal-ı göstərir."
          />
          <Quiz
            filename="terminal"
            question="default.tsx-i sil və build et. Next 16.5-də nə olur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Strict route matching default olaraq açıqdır: root layout-un hər iki slot-u istənilən birinin uyğun gəldiyi hər URL-i render edə bilməlidir. Köhnə versiyalar bunu build edir, əvəzində hard load-da 404 qaytarırdı."
          />
        </div>
      </Section>
    </Article>
  )
}
